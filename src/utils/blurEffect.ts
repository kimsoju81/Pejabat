/**
 * Pure client-side HTML5 Canvas Blur Engine for Modul Lukis.
 * Supports 4 modes:
 * - Gaussian Blur (edge-clamped ctx.filter blur)
 * - Motion Blur (multi-pass directional averaging along cos/sin angle)
 * - Iris / Radial Blur (sharp circular focus zone with feathered radial fade)
 * - Brush Blur (spot blur brush with adjustable size, strength & hardness)
 *
 * Also supports non-destructive compositing with Layer Mask (luminance -> alpha,
 * destination-in) and active Lorek selection masks.
 */

export type KaburMode = 'gaussian' | 'brush' | 'motion' | 'iris';

export interface KaburSettings {
  mode: KaburMode;
  gaussianRadius: number; // 0..50 px (default 8)
  motionAngle: number; // -180..180 deg (default 0)
  motionDistance: number; // 0..80 px (default 15)
  irisStrength: number; // 0..100 % (default 50)
  irisRadius: number; // 10..90 % (default 35)
  irisFeather: number; // 0..100 % (default 40)
  irisCenterX: number; // normalized 0..1 (default 0.5)
  irisCenterY: number; // normalized 0..1 (default 0.5)
  brushSize: number; // 4..100 px (default 24)
  brushStrength: number; // 5..100 % (default 55)
  brushHardness: number; // 0..100 % (default 45)
}

export const DEFAULT_KABUR_SETTINGS: KaburSettings = {
  mode: 'gaussian',
  gaussianRadius: 8,
  motionAngle: 0,
  motionDistance: 15,
  irisStrength: 50,
  irisRadius: 35,
  irisFeather: 40,
  irisCenterX: 0.5,
  irisCenterY: 0.5,
  brushSize: 24,
  brushStrength: 55,
  brushHardness: 45,
};

function releaseTmpCanvas(c: HTMLCanvasElement | null | undefined) {
  if (!c) return;
  c.width = 0;
  c.height = 0;
}

/**
 * Check whether the current blur settings produce zero visible change.
 */
export function isKaburNeutral(settings: KaburSettings): boolean {
  if (settings.mode === 'gaussian') return settings.gaussianRadius <= 0.1;
  if (settings.mode === 'motion') return settings.motionDistance <= 0.5;
  if (settings.mode === 'iris') return settings.irisStrength <= 0.5;
  return false;
}

/**
 * Pad canvas by clamping border pixels outward so blur kernels never create
 * transparent or white halos along the canvas perimeter.
 */
function createEdgeClampedCanvas(
  src: HTMLCanvasElement,
  pad: number
): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const safePad = Math.max(0, Math.round(pad));
  const out = document.createElement('canvas');
  out.width = w + safePad * 2;
  out.height = h + safePad * 2;
  const ctx = out.getContext('2d');
  if (!ctx || w <= 0 || h <= 0) return out;

  if (safePad > 0) {
    // Edges
    ctx.drawImage(src, 0, 0, w, 1, safePad, 0, w, safePad);
    ctx.drawImage(src, 0, h - 1, w, 1, safePad, safePad + h, w, safePad);
    ctx.drawImage(src, 0, 0, 1, h, 0, safePad, safePad, h);
    ctx.drawImage(src, w - 1, 0, 1, h, safePad + w, safePad, safePad, h);
    // Corners
    ctx.drawImage(src, 0, 0, 1, 1, 0, 0, safePad, safePad);
    ctx.drawImage(src, w - 1, 0, 1, 1, safePad + w, 0, safePad, safePad);
    ctx.drawImage(src, 0, h - 1, 1, 1, 0, safePad + h, safePad, safePad);
    ctx.drawImage(
      src,
      w - 1,
      h - 1,
      1,
      1,
      safePad + w,
      safePad + h,
      safePad,
      safePad
    );
  }
  ctx.drawImage(src, safePad, safePad);
  return out;
}

/**
 * Detect whether a source canvas contains significant transparency so we know
 * whether to edge-clamp (good for opaque backgrounds/photos) or keep transparent
 * outer padding (good for cutouts, vector shapes, text, and sparse paint layers).
 */
function hasTransparentBorder(src: HTMLCanvasElement): boolean {
  const w = src.width;
  const h = src.height;
  if (w <= 2 || h <= 2) return true;
  const ctx = src.getContext('2d', { willReadFrequently: true });
  if (!ctx) return true;
  try {
    const sampleStepX = Math.max(1, Math.floor(w / 12));
    const sampleStepY = Math.max(1, Math.floor(h / 12));
    const top = ctx.getImageData(0, 0, w, 1).data;
    const bottom = ctx.getImageData(0, h - 1, w, 1).data;
    for (let x = 0; x < w; x += sampleStepX) {
      if (top[x * 4 + 3] < 245 || bottom[x * 4 + 3] < 245) return true;
    }
    const left = ctx.getImageData(0, 0, 1, h).data;
    const right = ctx.getImageData(w - 1, 0, 1, h).data;
    for (let y = 0; y < h; y += sampleStepY) {
      if (left[y * 4 + 3] < 245 || right[y * 4 + 3] < 245) return true;
    }
    return false;
  } catch {
    return true;
  }
}

/**
 * Render full-layer Gaussian Blur onto a new offscreen canvas using ctx.filter.
 */
export function renderGaussianBlurCanvas(
  srcCanvas: HTMLCanvasElement,
  radiusPx: number
): HTMLCanvasElement {
  const w = Math.max(1, srcCanvas.width);
  const h = Math.max(1, srcCanvas.height);
  const safeRadius = Math.max(0, Math.min(80, radiusPx));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (!oCtx) return out;

  if (safeRadius <= 0.1) {
    oCtx.drawImage(srcCanvas, 0, 0, w, h);
    return out;
  }

  const transparentEdges = hasTransparentBorder(srcCanvas);
  if (transparentEdges) {
    oCtx.save();
    oCtx.filter = `blur(${safeRadius.toFixed(1)}px)`;
    oCtx.drawImage(srcCanvas, 0, 0, w, h);
    oCtx.restore();
    return out;
  }

  const pad = Math.min(120, Math.ceil(safeRadius * 2.5));
  const padded = createEdgeClampedCanvas(srcCanvas, pad);
  try {
    oCtx.save();
    oCtx.filter = `blur(${safeRadius.toFixed(1)}px)`;
    oCtx.drawImage(padded, pad, pad, w, h, 0, 0, w, h);
    oCtx.restore();
  } finally {
    releaseTmpCanvas(padded);
  }
  return out;
}

/**
 * Pure client-side Frequency Separation / Skin Smoothing helper:
 * 1. Invert source RGB (preserving alpha)
 * 2. High Pass (~18px radius) against edge-clamped Gaussian Blur
 * 3. Gaussian Blur (~3px radius) to soften spots/blemishes gently
 * Designed to be composited with Vivid Light blend mode + Black Layer Mask.
 */
export function renderHighPassSkinSmoothCanvas(
  srcCanvas: HTMLCanvasElement,
  highPassRadiusPx = 18,
  smoothBlurRadiusPx = 3
): HTMLCanvasElement {
  const w = Math.max(1, srcCanvas.width);
  const h = Math.max(1, srcCanvas.height);

  const maxSafeHp = Math.max(1, Math.min(highPassRadiusPx, Math.floor(Math.min(w, h) * 0.25)));
  const maxSafeSmooth = Math.max(0, Math.min(smoothBlurRadiusPx, Math.floor(Math.min(w, h) * 0.1)));

  // Step 1: Invert RGB on an offscreen copy
  const invCanvas = document.createElement('canvas');
  invCanvas.width = w;
  invCanvas.height = h;
  const invCtx = invCanvas.getContext('2d', { willReadFrequently: true });
  if (!invCtx) return invCanvas;

  invCtx.drawImage(srcCanvas, 0, 0, w, h);
  let invImg: ImageData;
  try {
    invImg = invCtx.getImageData(0, 0, w, h);
  } catch {
    return invCanvas;
  }

  const invData = invImg.data;
  for (let i = 0; i < invData.length; i += 4) {
    if (invData[i + 3] === 0) continue;
    invData[i] = 255 - invData[i];
    invData[i + 1] = 255 - invData[i + 1];
    invData[i + 2] = 255 - invData[i + 2];
  }
  invCtx.putImageData(invImg, 0, 0);

  // Step 2: Blur inverted image and compute High Pass (128 + inv - blurredInv)
  const blurredInv = renderGaussianBlurCanvas(invCanvas, maxSafeHp);
  const blurCtx = blurredInv.getContext('2d', { willReadFrequently: true });
  const hpCanvas = document.createElement('canvas');
  hpCanvas.width = w;
  hpCanvas.height = h;
  const hpCtx = hpCanvas.getContext('2d', { willReadFrequently: true });

  try {
    if (blurCtx && hpCtx) {
      const blurImg = blurCtx.getImageData(0, 0, w, h);
      const blurData = blurImg.data;
      const hpImg = hpCtx.createImageData(w, h);
      const hpData = hpImg.data;

      for (let i = 0; i < invData.length; i += 4) {
        const alpha = invData[i + 3];
        if (alpha === 0) {
          hpData[i] = 128;
          hpData[i + 1] = 128;
          hpData[i + 2] = 128;
          hpData[i + 3] = 0;
          continue;
        }
        hpData[i] = Math.max(0, Math.min(255, 128 + invData[i] - blurData[i]));
        hpData[i + 1] = Math.max(0, Math.min(255, 128 + invData[i + 1] - blurData[i + 1]));
        hpData[i + 2] = Math.max(0, Math.min(255, 128 + invData[i + 2] - blurData[i + 2]));
        hpData[i + 3] = alpha;
      }
      hpCtx.putImageData(hpImg, 0, 0);
    }
  } catch {
    releaseTmpCanvas(blurredInv);
    releaseTmpCanvas(hpCanvas);
    return invCanvas;
  } finally {
    releaseTmpCanvas(invCanvas);
    releaseTmpCanvas(blurredInv);
  }

  // Step 3: Soft Gaussian Blur (~3px) on High Pass result to gently melt blemishes
  if (maxSafeSmooth <= 0.1) {
    return hpCanvas;
  }
  const finalCanvas = renderGaussianBlurCanvas(hpCanvas, maxSafeSmooth);
  releaseTmpCanvas(hpCanvas);
  return finalCanvas;
}

/**
 * Render Motion Blur using multi-pass directional averaging along (cos(angle), sin(angle)).
 * Uses exact uniform progressive averaging (globalAlpha = 1 / (i + 1)) so brightness
 * remains faithful without darkening or blowing out.
 */
export function renderMotionBlurCanvas(
  srcCanvas: HTMLCanvasElement,
  angleDeg: number,
  distancePx: number
): HTMLCanvasElement {
  const w = Math.max(1, srcCanvas.width);
  const h = Math.max(1, srcCanvas.height);
  const safeDist = Math.max(0, Math.min(120, distancePx));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (!oCtx) return out;

  if (safeDist <= 0.5) {
    oCtx.drawImage(srcCanvas, 0, 0, w, h);
    return out;
  }

  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);

  // Number of passes balances smoothness and mobile performance
  const passes = Math.max(7, Math.min(25, Math.round(safeDist / 2.6) * 2 + 1));
  const halfDist = safeDist / 2;
  const transparentEdges = hasTransparentBorder(srcCanvas);
  const pad = transparentEdges ? 0 : Math.ceil(halfDist) + 2;
  const sampleSrc = transparentEdges
    ? srcCanvas
    : createEdgeClampedCanvas(srcCanvas, pad);

  try {
    oCtx.save();
    if (transparentEdges) {
      // Accumulate additive-safe weighted transparent blur by averaging premultiplied passes
      const acc = document.createElement('canvas');
      acc.width = w;
      acc.height = h;
      const aCtx = acc.getContext('2d');
      if (aCtx) {
        for (let i = 0; i < passes; i++) {
          const t = passes === 1 ? 0 : i / (passes - 1) - 0.5;
          const ox = dx * t * safeDist;
          const oy = dy * t * safeDist;
          aCtx.save();
          aCtx.globalAlpha = 1 / passes;
          aCtx.drawImage(sampleSrc, ox, oy);
          aCtx.restore();
        }
        oCtx.drawImage(acc, 0, 0);
        releaseTmpCanvas(acc);
      } else {
        oCtx.drawImage(srcCanvas, 0, 0);
      }
    } else {
      for (let i = 0; i < passes; i++) {
        const t = passes === 1 ? 0 : i / (passes - 1) - 0.5;
        const ox = dx * t * safeDist;
        const oy = dy * t * safeDist;
        oCtx.globalAlpha = 1 / (i + 1);
        oCtx.drawImage(
          sampleSrc,
          pad + ox,
          pad + oy,
          w,
          h,
          0,
          0,
          w,
          h
        );
      }
    }
    oCtx.restore();
  } finally {
    if (!transparentEdges) releaseTmpCanvas(sampleSrc);
  }
  return out;
}

/**
 * Render Iris / Radial Blur:
 * - Produces a full Gaussian-blurred offscreen canvas based on strengthPct
 * - Uses a radial gradient mask (destination-out) centered at (centerX, centerY)
 *   to keep the inner circle sharp and smoothly fade into blur outward.
 */
export function renderIrisBlurCanvas(
  srcCanvas: HTMLCanvasElement,
  strengthPct: number,
  focusRadiusPct: number,
  featherPct: number,
  centerX: number,
  centerY: number
): HTMLCanvasElement {
  const w = Math.max(1, srcCanvas.width);
  const h = Math.max(1, srcCanvas.height);
  const safeStrength = Math.max(0, Math.min(100, strengthPct));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (!oCtx) return out;

  // Sharp base
  oCtx.drawImage(srcCanvas, 0, 0, w, h);
  if (safeStrength <= 0.5) return out;

  const blurRadiusPx = Math.max(1, (safeStrength / 100) * 32);
  const blurredFull = renderGaussianBlurCanvas(srcCanvas, blurRadiusPx);
  const bCtx = blurredFull.getContext('2d');

  try {
    if (bCtx) {
      const cx = Math.max(0, Math.min(1, centerX)) * w;
      const cy = Math.max(0, Math.min(1, centerY)) * h;
      const minDim = Math.min(w, h);
      const rInner = Math.max(4, (Math.max(5, Math.min(95, focusRadiusPct)) / 100) * (minDim * 0.5));
      const featherPx = Math.max(
        2,
        (Math.max(0, Math.min(100, featherPct)) / 100) * (minDim * 0.45)
      );
      const rOuter = rInner + featherPx;

      // Cut out sharp circular focus zone from the blurred canvas
      bCtx.save();
      bCtx.globalCompositeOperation = 'destination-out';
      const grad = bCtx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      bCtx.fillStyle = grad;
      bCtx.fillRect(0, 0, w, h);
      bCtx.restore();

      oCtx.drawImage(blurredFull, 0, 0, w, h);
    }
  } finally {
    releaseTmpCanvas(blurredFull);
  }
  return out;
}

/**
 * Convert a Layer Mask source (white = show effect, black = hide effect/keep sharp)
 * into a white alpha-mask canvas suitable for destination-in compositing.
 */
export function buildBlurAlphaMaskCanvas(
  maskSource: HTMLImageElement | HTMLCanvasElement,
  w: number,
  h: number,
  density = 100,
  feather = 0
): HTMLCanvasElement {
  const safeW = Math.max(1, w);
  const safeH = Math.max(1, h);
  const out = document.createElement('canvas');
  out.width = safeW;
  out.height = safeH;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return out;

  ctx.clearRect(0, 0, safeW, safeH);
  ctx.drawImage(maskSource, 0, 0, safeW, safeH);
  try {
    const imgData = ctx.getImageData(0, 0, safeW, safeH);
    const d = imgData.data;
    const safeDensity = Math.max(0, Math.min(100, density)) / 100;
    for (let i = 0; i < d.length; i += 4) {
      const srcA = d[i + 3];
      if (srcA === 0) {
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = 0;
        continue;
      }
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      // White luminance = reveal blur, Black luminance = keep original sharp
      const rawMaskAlpha = (lum / 255) * (srcA / 255);
      // Lower density lets more effect bleed through black areas (matches standard mask density)
      const effectiveAlpha = 1 - (1 - rawMaskAlpha) * safeDensity;
      d[i] = 255;
      d[i + 1] = 255;
      d[i + 2] = 255;
      d[i + 3] = Math.max(0, Math.min(255, Math.round(effectiveAlpha * 255)));
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Ignore CORS-tainted canvas gracefully
  }

  const safeFeather = Math.max(0, Math.min(100, feather));
  if (safeFeather > 0.5) {
    const feathered = document.createElement('canvas');
    feathered.width = safeW;
    feathered.height = safeH;
    const fCtx = feathered.getContext('2d');
    if (fCtx) {
      fCtx.filter = `blur(${(safeFeather * 0.25).toFixed(1)}px)`;
      fCtx.drawImage(out, 0, 0, safeW, safeH);
      releaseTmpCanvas(out);
      return feathered;
    }
    releaseTmpCanvas(feathered);
  }
  return out;
}

export interface MaskedBlurOptions {
  /** Active layer's Layer Mask (white = blur, black = keep sharp). */
  maskSource?: HTMLImageElement | HTMLCanvasElement | null;
  maskDensity?: number;
  maskFeather?: number;
  /** Active Lorek selection alpha mask canvas (opaque = selected, transparent = untouched). */
  lorekMaskCanvas?: HTMLCanvasElement | null;
}

/**
 * Compute non-destructive composited blur result for Gaussian, Motion, or Iris modes,
 * respecting both Layer Mask (destination-in) and active Lorek selection.
 */
export function renderKaburCompositeCanvas(
  origCanvas: HTMLCanvasElement,
  settings: KaburSettings,
  options: MaskedBlurOptions = {}
): HTMLCanvasElement {
  const w = Math.max(1, origCanvas.width);
  const h = Math.max(1, origCanvas.height);

  if (isKaburNeutral(settings) || settings.mode === 'brush') {
    const copy = document.createElement('canvas');
    copy.width = w;
    copy.height = h;
    copy.getContext('2d')?.drawImage(origCanvas, 0, 0, w, h);
    return copy;
  }

  // Scale blur radius gracefully relative to reference 1000px canvas if preview is downscaled
  let blurred: HTMLCanvasElement;
  if (settings.mode === 'gaussian') {
    blurred = renderGaussianBlurCanvas(origCanvas, settings.gaussianRadius);
  } else if (settings.mode === 'motion') {
    blurred = renderMotionBlurCanvas(
      origCanvas,
      settings.motionAngle,
      settings.motionDistance
    );
  } else {
    blurred = renderIrisBlurCanvas(
      origCanvas,
      settings.irisStrength,
      settings.irisRadius,
      settings.irisFeather,
      settings.irisCenterX,
      settings.irisCenterY
    );
  }

  const bCtx = blurred.getContext('2d');
  if (bCtx && options.maskSource) {
    const alphaMask = buildBlurAlphaMaskCanvas(
      options.maskSource,
      w,
      h,
      options.maskDensity ?? 100,
      options.maskFeather ?? 0
    );
    bCtx.save();
    bCtx.globalCompositeOperation = 'destination-in';
    bCtx.drawImage(alphaMask, 0, 0, w, h);
    bCtx.restore();
    releaseTmpCanvas(alphaMask);
  }

  if (bCtx && options.lorekMaskCanvas) {
    bCtx.save();
    bCtx.globalCompositeOperation = 'destination-in';
    bCtx.drawImage(options.lorekMaskCanvas, 0, 0, w, h);
    bCtx.restore();
  }

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    // Sharp base layer first, then masked blur on top so unblurred areas stay 100% crisp
    oCtx.drawImage(origCanvas, 0, 0, w, h);
    oCtx.drawImage(blurred, 0, 0, w, h);
  }
  releaseTmpCanvas(blurred);
  return out;
}

/**
 * Paint a soft manual blur dab at `pt` using adjustable size, strength, and hardness.
 */
export function applyKaburBrushDab(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  pt: { x: number; y: number },
  brushSize: number,
  strengthPct: number,
  hardnessPct: number,
  lorekMaskCanvas?: HTMLCanvasElement | null
) {
  const r = Math.max(4, Math.round(brushSize * 1.6));
  const d = r * 2;
  const sx = Math.max(0, Math.round(pt.x - r));
  const sy = Math.max(0, Math.round(pt.y - r));
  const sw = Math.min(canvas.width - sx, d);
  const sh = Math.min(canvas.height - sy, d);
  if (sw <= 2 || sh <= 2) return;

  const blurPx = Math.max(1.2, (Math.max(5, Math.min(100, strengthPct)) / 100) * 10);
  const strengthAlpha = Math.max(
    0.15,
    Math.min(1, 0.25 + (strengthPct / 100) * 0.75)
  );
  const hardnessStop = Math.max(
    0.05,
    Math.min(0.92, (Math.max(0, Math.min(100, hardnessPct)) / 100) * 0.88)
  );

  const patch = document.createElement('canvas');
  patch.width = sw;
  patch.height = sh;
  const pCtx = patch.getContext('2d');
  if (!pCtx) {
    releaseTmpCanvas(patch);
    return;
  }

  try {
    pCtx.filter = `blur(${blurPx.toFixed(1)}px)`;
    pCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);

    pCtx.filter = 'none';
    pCtx.globalCompositeOperation = 'destination-in';
    const localCx = pt.x - sx;
    const localCy = pt.y - sy;
    const grad = pCtx.createRadialGradient(
      localCx,
      localCy,
      r * hardnessStop,
      localCx,
      localCy,
      r
    );
    grad.addColorStop(0, `rgba(0,0,0,${strengthAlpha.toFixed(2)})`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, sw, sh);

    if (lorekMaskCanvas) {
      pCtx.drawImage(lorekMaskCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(patch, sx, sy);
    ctx.restore();
  } finally {
    releaseTmpCanvas(patch);
  }
}
