import React from 'react';
import {
  LayerLarasAdjustments,
  LukisBlendMode,
  LukisCurvesConfig,
  LukisFrameType,
  LukisKesanEffectId,
  PerspectiveQuadCorners,
} from '../types/pejabat';
import {
  buildCombinedCurveLuts,
  cloneCurvePoints,
  hasActiveCurves,
} from './curvesEngine';
import {
  computeCssMatrix3dFromCorners,
  isIdentityPerspectiveCorners,
  warpCanvasByPerspectiveCorners,
} from './perspectiveHomography';

export const LUKIS_KESAN_EFFECT_LIST: Array<{
  id: LukisKesanEffectId;
  label: string;
}> = [
  { id: 'vibrance', label: 'Vibrance' },
  { id: 'gamma', label: 'Gamma' },
  { id: 'vivid', label: 'Vivid' },
  { id: 'grayscale', label: 'Skala Kelabu' },
  { id: 'invert', label: 'Songsang' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'sketch', label: 'Sketch' },
  { id: 'posterize', label: 'Posterize' },
  { id: 'blurry', label: 'Blurry' },
  { id: 'infrared', label: 'Infrared' },
  { id: 'nvg', label: 'NVG' },
  { id: 'negatif', label: 'Negatif' },
  { id: 'photochrom', label: 'Photochrom' },
];

export const DEFAULT_LAYER_LARAS: Required<
  Omit<
    LayerLarasAdjustments,
    'kesanValues' | 'activeKesanEffect' | 'frameType' | 'perspCorners' | 'curves'
  >
> & {
  curves: LukisCurvesConfig | null;
  kesanValues: Partial<Record<LukisKesanEffectId, number>>;
  activeKesanEffect: LukisKesanEffectId | null;
  bakedKesanStack: Array<{ id: LukisKesanEffectId; pct: number }>;
  frameType: LukisFrameType | null;
  perspCorners: PerspectiveQuadCorners | null;
  blendMode: LukisBlendMode;
  clippingMask: boolean;
  isClipped: boolean;
} = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blue: 0,
  red: 0,
  green: 0,
  curves: null,
  kesanValues: {},
  activeKesanEffect: null,
  bakedKesanStack: [],
  flipX: false,
  flipY: false,
  frameType: null,
  frameThickness: 28,
  cropAspect: 'bebas',
  cropTopPct: 0,
  cropBottomPct: 0,
  cropLeftPct: 0,
  cropRightPct: 0,
  perspVertical: 0,
  perspHorizontal: 0,
  perspTilt: 0,
  perspCorners: null,
  lensDistortion: 0,
  lensVignette: 0,
  lensZoom: 100,
  resolusiPct: 100,
  blendMode: 'normal',
  clippingMask: false,
  isClipped: false,
  maskDensity: 100,
  maskFeather: 0,
};

export const normalizeBlendMode = (mode?: string | null): LukisBlendMode => {
  if (
    mode === 'multiply' ||
    mode === 'screen' ||
    mode === 'overlay' ||
    mode === 'soft-light' ||
    mode === 'hard-light' ||
    mode === 'vivid-light'
  ) {
    return mode;
  }
  return 'normal';
};

export const blendModeToCanvasComposite = (
  mode?: LukisBlendMode | null
): GlobalCompositeOperation => {
  switch (mode) {
    case 'multiply':
      return 'multiply';
    case 'screen':
      return 'screen';
    case 'overlay':
      return 'overlay';
    case 'soft-light':
      return 'soft-light';
    case 'hard-light':
      return 'hard-light';
    case 'vivid-light':
      // Fallback high-contrast native composite when pixel-level blending is unavailable
      return 'hard-light';
    default:
      return 'source-over';
  }
};

export const blendModeToCssMixBlend = (
  mode?: LukisBlendMode | null
): React.CSSProperties['mixBlendMode'] | undefined => {
  if (!mode || mode === 'normal') return undefined;
  if (mode === 'vivid-light') return 'hard-light';
  return mode;
};

const vividLightChannel = (d: number, s: number): number => {
  if (s <= 0.5) {
    const s2 = 2 * s;
    return s2 <= 0 ? 0 : Math.max(0, 1 - (1 - d) / s2);
  }
  const d2 = 2 * (1 - s);
  return d2 <= 0 ? 1 : Math.min(1, d / d2);
};

export const drawCanvasWithBlendMode = (
  dstCtx: CanvasRenderingContext2D,
  srcCanvas: HTMLCanvasElement,
  dx: number,
  dy: number,
  mode?: LukisBlendMode | null,
  alpha = 1
): void => {
  const clampedAlpha = Math.max(0, Math.min(1, alpha));
  if (clampedAlpha <= 0) return;

  const resolvedMode = normalizeBlendMode(mode);
  if (resolvedMode !== 'vivid-light') {
    dstCtx.save();
    dstCtx.globalAlpha = clampedAlpha;
    dstCtx.globalCompositeOperation = blendModeToCanvasComposite(resolvedMode);
    dstCtx.drawImage(srcCanvas, dx, dy);
    dstCtx.restore();
    dstCtx.globalCompositeOperation = 'source-over';
    return;
  }

  const dstCanvas = dstCtx.canvas;
  const rx = Math.round(dx);
  const ry = Math.round(dy);
  const ix = Math.max(0, rx);
  const iy = Math.max(0, ry);
  const ixEnd = Math.min(dstCanvas.width, rx + srcCanvas.width);
  const iyEnd = Math.min(dstCanvas.height, ry + srcCanvas.height);
  const iw = ixEnd - ix;
  const ih = iyEnd - iy;
  if (iw <= 0 || ih <= 0) return;

  const srcCtx = srcCanvas.getContext('2d');
  if (!srcCtx) return;

  try {
    const dstImg = dstCtx.getImageData(ix, iy, iw, ih);
    const srcImg = srcCtx.getImageData(ix - rx, iy - ry, iw, ih);
    const dst = dstImg.data;
    const src = srcImg.data;

    for (let i = 0; i < dst.length; i += 4) {
      const sA = (src[i + 3] / 255) * clampedAlpha;
      if (sA <= 0) continue;

      const dA = dst[i + 3] / 255;
      if (dA <= 0) {
        dst[i] = src[i];
        dst[i + 1] = src[i + 1];
        dst[i + 2] = src[i + 2];
        dst[i + 3] = Math.round(sA * 255);
        continue;
      }

      const outA = sA + dA * (1 - sA);
      const invSA = 1 - sA;
      const invDA = 1 - dA;
      const sAdA = sA * dA;

      const sr = src[i] / 255;
      const sg = src[i + 1] / 255;
      const sb = src[i + 2] / 255;

      const dr = dst[i] / 255;
      const dg = dst[i + 1] / 255;
      const db = dst[i + 2] / 255;

      const br = vividLightChannel(dr, sr);
      const bg = vividLightChannel(dg, sg);
      const bb = vividLightChannel(db, sb);

      const or = (invSA * dA * dr + invDA * sA * sr + sAdA * br) / outA;
      const og = (invSA * dA * dg + invDA * sA * sg + sAdA * bg) / outA;
      const ob = (invSA * dA * db + invDA * sA * sb + sAdA * bb) / outA;

      dst[i] = Math.max(0, Math.min(255, Math.round(or * 255)));
      dst[i + 1] = Math.max(0, Math.min(255, Math.round(og * 255)));
      dst[i + 2] = Math.max(0, Math.min(255, Math.round(ob * 255)));
      dst[i + 3] = Math.max(0, Math.min(255, Math.round(outA * 255)));
    }

    dstCtx.putImageData(dstImg, ix, iy);
  } catch {
    // Fallback to high-contrast native blend if canvas is tainted or unreadable
    dstCtx.save();
    dstCtx.globalAlpha = clampedAlpha;
    dstCtx.globalCompositeOperation = 'hard-light';
    dstCtx.drawImage(srcCanvas, dx, dy);
    dstCtx.restore();
    dstCtx.globalCompositeOperation = 'source-over';
  }
};

export const normalizeLayerLaras = (
  laras?: LayerLarasAdjustments
): typeof DEFAULT_LAYER_LARAS => ({
  ...DEFAULT_LAYER_LARAS,
  ...(laras || {}),
  curves:
    laras?.curves && hasActiveCurves(laras.curves)
      ? {
          rgb: cloneCurvePoints(laras.curves.rgb),
          red: cloneCurvePoints(laras.curves.red),
          green: cloneCurvePoints(laras.curves.green),
          blue: cloneCurvePoints(laras.curves.blue),
        }
      : null,
  kesanValues: { ...(laras?.kesanValues || {}) },
  bakedKesanStack: Array.isArray(laras?.bakedKesanStack)
    ? laras.bakedKesanStack.map((item) => ({ ...item }))
    : [],
  perspCorners: laras?.perspCorners
    ? {
        tl: { ...laras.perspCorners.tl },
        tr: { ...laras.perspCorners.tr },
        bl: { ...laras.perspCorners.bl },
        br: { ...laras.perspCorners.br },
      }
    : null,
  blendMode: normalizeBlendMode(laras?.blendMode),
  clippingMask: Boolean(laras?.isClipped ?? laras?.clippingMask),
  isClipped: Boolean(laras?.isClipped ?? laras?.clippingMask),
  maskDensity:
    typeof laras?.maskDensity === 'number' && Number.isFinite(laras.maskDensity)
      ? Math.max(0, Math.min(100, laras.maskDensity))
      : 100,
  maskFeather:
    typeof laras?.maskFeather === 'number' && Number.isFinite(laras.maskFeather)
      ? Math.max(0, Math.min(100, laras.maskFeather))
      : 0,
});

const photochromSmoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

// Soft matte vintage S-curve LUT: lifted blacks (~17) & softened ivory highlights (~243)
const PHOTOCHROM_MATTE_LUT: Uint8Array = (() => {
  const lut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    const s = t * t * (3 - 2 * t);
    const curved = t * 0.52 + s * 0.48;
    lut[i] = Math.max(0, Math.min(255, Math.round(17 + curved * (243 - 17))));
  }
  return lut;
})();

const buildPhotochromSvgTable = (
  shadowVal: number,
  midOffset: number,
  highlightVal: number,
  mix: number
): string => {
  const vals: string[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const l = t * 255;
    const shW = 1 - photochromSmoothstep(45, 115, l);
    const hiW = photochromSmoothstep(145, 210, l);
    const midW = Math.max(0, 1 - shW - hiW);
    const shNorm = Math.min(1, l / 110);
    const hiNorm = Math.max(0, Math.min(1, (l - 140) / 115));
    const shT = shadowVal * 0.65 + (t * (0.35 + shNorm * 0.3)) * 0.55;
    const midT = t + midOffset / 255;
    const hiT = highlightVal * 0.58 * (0.88 + hiNorm * 0.12) + t * 0.42;
    const combined = Math.max(0, Math.min(255, Math.round((shT * shW + midT * midW + hiT * hiW) * 255)));
    const matte = PHOTOCHROM_MATTE_LUT[combined] / 255;
    const blended = Math.max(0, Math.min(1, t * (1 - mix) + matte * mix));
    vals.push(blended.toFixed(4));
  }
  return vals.join(' ');
};

/**
 * Applies all Laras adjustments (Pangkas, Betulkan, Pencahayaan incl. Biru/Merah/Hijau,
 * Kesan -100%..0%..100%, Balikan, Bingkai) from `baseCanvas` onto `targetCanvas`.
 */
export const applyLarasToCanvas = (
  baseCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  rawLaras?: LayerLarasAdjustments
) => {
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;
  const L = normalizeLayerLaras(rawLaras);

  const baseW = Math.max(1, baseCanvas.width);
  const baseH = Math.max(1, baseCanvas.height);

  // 1. PANGKAS (Crop)
  let sx = Math.round((L.cropLeftPct / 100) * baseW);
  let sy = Math.round((L.cropTopPct / 100) * baseH);
  let sw = Math.max(24, baseW - sx - Math.round((L.cropRightPct / 100) * baseW));
  let sh = Math.max(24, baseH - sy - Math.round((L.cropBottomPct / 100) * baseH));

  if (L.cropAspect !== 'bebas') {
    const targetRatio =
      L.cropAspect === '1:1'
        ? 1
        : L.cropAspect === '4:3'
        ? 4 / 3
        : L.cropAspect === '16:9'
        ? 16 / 9
        : 3 / 4;
    const curRatio = sw / sh;
    if (curRatio > targetRatio) {
      const nextW = Math.max(24, Math.round(sh * targetRatio));
      sx += Math.round((sw - nextW) / 2);
      sw = nextW;
    } else {
      const nextH = Math.max(24, Math.round(sw / targetRatio));
      sy += Math.round((sh - nextH) / 2);
      sh = nextH;
    }
  }

  const workCanvas = document.createElement('canvas');
  workCanvas.width = sw;
  workCanvas.height = sh;
  const wCtx = workCanvas.getContext('2d');
  if (!wCtx) return;

  // Apply flipX / flipY + Brightness/Contrast/Saturation + Blurry/Grayscale/Sepia/Invert if needed
  const bVal = L.brightness;
  const cVal = L.contrast;
  const sVal = L.saturation;
  const kv = L.kesanValues || {};
  const blurPct = kv.blurry ?? 0;
  const blurPx = Math.abs(blurPct) > 0 ? (Math.abs(blurPct) / 100) * 8 : 0;

  wCtx.save();
  if (L.flipX || L.flipY) {
    wCtx.translate(L.flipX ? sw : 0, L.flipY ? sh : 0);
    wCtx.scale(L.flipX ? -1 : 1, L.flipY ? -1 : 1);
  }
  const filters: string[] = [];
  if (bVal !== 100) filters.push(`brightness(${bVal}%)`);
  if (cVal !== 100) filters.push(`contrast(${cVal}%)`);
  if (sVal !== 100) filters.push(`saturate(${sVal}%)`);
  if (blurPx > 0.1) filters.push(`blur(${blurPx.toFixed(1)}px)`);
  wCtx.filter = filters.length > 0 ? filters.join(' ') : 'none';
  wCtx.drawImage(baseCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  wCtx.restore();

  // 2. BETULKAN (4-Corner Homography Perspective & Lens)
  const hasCustomPerspCorners = Boolean(
    L.perspCorners && !isIdentityPerspectiveCorners(L.perspCorners)
  );
  if (hasCustomPerspCorners && L.perspCorners) {
    const perspCanvas = document.createElement('canvas');
    perspCanvas.width = sw;
    perspCanvas.height = sh;
    warpCanvasByPerspectiveCorners(workCanvas, perspCanvas, L.perspCorners);
    wCtx.clearRect(0, 0, sw, sh);
    wCtx.drawImage(perspCanvas, 0, 0);
  }

  const hasCorrection =
    (!hasCustomPerspCorners &&
      (L.perspVertical !== 0 ||
        L.perspHorizontal !== 0 ||
        L.perspTilt !== 0)) ||
    L.lensDistortion !== 0 ||
    L.lensVignette !== 0 ||
    L.lensZoom !== 100;

  if (hasCorrection) {
    const srcImg = wCtx.getImageData(0, 0, sw, sh);
    const src = srcImg.data;
    const dstImg = wCtx.createImageData(sw, sh);
    const dst = dstImg.data;

    const cx = sw / 2;
    const cy = sh / 2;
    const zoom = Math.max(0.5, L.lensZoom / 100);
    const k = -L.lensDistortion / 100;
    const tiltRad = hasCustomPerspCorners ? 0 : (-L.perspTilt * Math.PI) / 180;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);
    const pv = hasCustomPerspCorners ? 0 : L.perspVertical / 100;
    const ph = hasCustomPerspCorners ? 0 : L.perspHorizontal / 100;
    const vig = L.lensVignette / 100;

    for (let y = 0; y < sh; y++) {
      const ny0 = (y - cy) / cy;
      for (let x = 0; x < sw; x++) {
        const nx0 = (x - cx) / cx;
        let nx = nx0 / zoom;
        let ny = ny0 / zoom;
        const r2 = nx * nx + ny * ny;
        if (k !== 0) {
          const factor = 1 + k * r2 * 0.45;
          nx *= factor;
          ny *= factor;
        }
        if (!hasCustomPerspCorners && L.perspTilt !== 0) {
          const rx = nx * cosT - ny * sinT;
          const ry = nx * sinT + ny * cosT;
          nx = rx;
          ny = ry;
        }
        if (pv !== 0) {
          const denomV = Math.max(0.25, 1 + pv * ny * 0.7);
          nx = nx / denomV;
          ny = ny / Math.max(0.4, 1 + pv * ny * 0.25);
        }
        if (ph !== 0) {
          const denomH = Math.max(0.25, 1 + ph * nx * 0.7);
          ny = ny / denomH;
          nx = nx / Math.max(0.4, 1 + ph * nx * 0.25);
        }
        const px = nx * cx + cx;
        const py = ny * cy + cy;
        const outIdx = (y * sw + x) * 4;
        if (px >= 0 && px < sw - 1 && py >= 0 && py < sh - 1) {
          const x0 = Math.floor(px);
          const y0 = Math.floor(py);
          const i00 = (y0 * sw + x0) * 4;
          let r = src[i00];
          let g = src[i00 + 1];
          let b = src[i00 + 2];
          const a = src[i00 + 3];
          if (vig !== 0) {
            const vFactor = Math.max(0, 1 + vig * r2 * 0.65);
            r *= vFactor;
            g *= vFactor;
            b *= vFactor;
          }
          dst[outIdx] = Math.max(0, Math.min(255, Math.round(r)));
          dst[outIdx + 1] = Math.max(0, Math.min(255, Math.round(g)));
          dst[outIdx + 2] = Math.max(0, Math.min(255, Math.round(b)));
          dst[outIdx + 3] = a;
        } else {
          dst[outIdx] = 0;
          dst[outIdx + 1] = 0;
          dst[outIdx + 2] = 0;
          dst[outIdx + 3] = 0;
        }
      }
    }
    wCtx.putImageData(dstImg, 0, 0);
  }

  // 3. PIXEL-LEVEL RGB (Biru, Merah, Hijau) & KESAN (-100% .. 0% .. 100%)
  const redShift = Math.round((L.red / 100) * 120);
  const greenShift = Math.round((L.green / 100) * 120);
  const blueShift = Math.round((L.blue / 100) * 120);

  const vibPct = kv.vibrance ?? 0;
  const gammaPct = kv.gamma ?? 0;
  const vividPct = kv.vivid ?? 0;
  const grayPct = kv.grayscale ?? 0;
  const invPct = kv.invert ?? 0;
  const sepiaPct = kv.sepia ?? 0;
  const sketchPct = kv.sketch ?? 0;
  const postPct = kv.posterize ?? 0;
  const infraPct = kv.infrared ?? 0;
  const nvgPct = kv.nvg ?? 0;
  const negPct = kv.negatif ?? 0;
  const photochromPct = kv.photochrom ?? 0;

  const curveLuts = buildCombinedCurveLuts(L.curves);

  const hasPixelOps =
    curveLuts.hasCurves ||
    redShift !== 0 ||
    greenShift !== 0 ||
    blueShift !== 0 ||
    vibPct !== 0 ||
    gammaPct !== 0 ||
    vividPct !== 0 ||
    grayPct !== 0 ||
    invPct !== 0 ||
    sepiaPct !== 0 ||
    sketchPct !== 0 ||
    postPct !== 0 ||
    infraPct !== 0 ||
    nvgPct !== 0 ||
    negPct !== 0 ||
    photochromPct !== 0;

  if (hasPixelOps) {
    const imgData = wCtx.getImageData(0, 0, sw, sh);
    const data = imgData.data;

    // Gamma LUT from gammaPct (-100..100 -> 0.35..1.0..2.8)
    const gVal =
      gammaPct >= 0
        ? 1 + (gammaPct / 100) * 1.8
        : Math.max(0.25, 1 + (gammaPct / 100) * 0.65);
    const gammaLut =
      gammaPct !== 0
        ? Array.from({ length: 256 }, (_, idx) =>
            Math.max(
              0,
              Math.min(255, Math.round(Math.pow(idx / 255, 1 / gVal) * 255))
            )
          )
        : null;

    const vibAmt = vibPct / 100;
    const { hasCurves, finalR, finalG, finalB } = curveLuts;
    const hasPhotochrom = photochromPct !== 0;
    const photochromMix = Math.min(1, Math.abs(photochromPct) / 100);
    const photochromPositive = photochromPct > 0;
    const halfW = sw * 0.5;
    const halfH = sh * 0.5;
    const invHalfW = halfW > 0 ? 1 / halfW : 0;
    const invHalfH = halfH > 0 ? 1 / halfH : 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // RGB Channel shifts (Merah, Hijau, Biru)
      if (redShift !== 0) r = Math.max(0, Math.min(255, r + redShift));
      if (greenShift !== 0) g = Math.max(0, Math.min(255, g + greenShift));
      if (blueShift !== 0) b = Math.max(0, Math.min(255, b + blueShift));

      // Curves 256-entry LUT (RGB Master + Merah/Hijau/Biru)
      if (hasCurves) {
        r = finalR[r];
        g = finalG[g];
        b = finalB[b];
      }

      // Vibrance (-100..100)
      if (vibPct !== 0) {
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const avg = (r + g + b) / 3;
        const sat = (max - min) / 255;
        const scale = vibAmt >= 0 ? vibAmt * (1 - sat * 0.85) : vibAmt;
        r = Math.max(0, Math.min(255, Math.round(avg + (r - avg) * (1 + scale))));
        g = Math.max(0, Math.min(255, Math.round(avg + (g - avg) * (1 + scale))));
        b = Math.max(0, Math.min(255, Math.round(avg + (b - avg) * (1 + scale))));
      }

      // Gamma (-100..100)
      if (gammaLut) {
        r = gammaLut[r];
        g = gammaLut[g];
        b = gammaLut[b];
      }

      // Vivid (saturate(1 + i*0.65) contrast(1 + i*0.25) brightness(1 + i*0.05))
      if (vividPct !== 0) {
        const vInt = vividPct / 100;
        const satFactor = Math.max(0, 1 + vInt * 0.65);
        const conFactor = Math.max(0.2, 1 + vInt * 0.25);
        const briFactor = Math.max(0.3, 1 + vInt * 0.05);
        const vLum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = vLum + (r - vLum) * satFactor;
        g = vLum + (g - vLum) * satFactor;
        b = vLum + (b - vLum) * satFactor;
        r = (r - 127.5) * conFactor + 127.5;
        g = (g - 127.5) * conFactor + 127.5;
        b = (b - 127.5) * conFactor + 127.5;
        r = Math.max(0, Math.min(255, Math.round(r * briFactor)));
        g = Math.max(0, Math.min(255, Math.round(g * briFactor)));
        b = Math.max(0, Math.min(255, Math.round(b * briFactor)));
      }

      // Skala Kelabu (-100..100)
      if (grayPct !== 0) {
        const mix = Math.abs(grayPct) / 100;
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        const targetGray =
          grayPct < 0
            ? Math.max(0, Math.min(255, Math.round((lum - 128) * 1.25 + 128)))
            : lum;
        r = Math.round(r * (1 - mix) + targetGray * mix);
        g = Math.round(g * (1 - mix) + targetGray * mix);
        b = Math.round(b * (1 - mix) + targetGray * mix);
      }

      // Songsang (-100..100)
      if (invPct !== 0) {
        const mix = Math.abs(invPct) / 100;
        r = Math.round(r * (1 - mix) + (255 - r) * mix);
        g = Math.round(g * (1 - mix) + (255 - g) * mix);
        b = Math.round(b * (1 - mix) + (255 - b) * mix);
      }

      // Sepia (-100..100)
      if (sepiaPct !== 0) {
        const mix = Math.abs(sepiaPct) / 100;
        const sr = Math.min(255, Math.round(r * 0.393 + g * 0.769 + b * 0.189));
        const sg = Math.min(255, Math.round(r * 0.349 + g * 0.686 + b * 0.168));
        const sb = Math.min(255, Math.round(r * 0.272 + g * 0.534 + b * 0.131));
        if (sepiaPct > 0) {
          r = Math.round(r * (1 - mix) + sr * mix);
          g = Math.round(g * (1 - mix) + sg * mix);
          b = Math.round(b * (1 - mix) + sb * mix);
        } else {
          // Cool cyan-sepia tone when negative
          r = Math.round(r * (1 - mix) + sb * mix);
          g = Math.round(g * (1 - mix) + sg * mix);
          b = Math.round(b * (1 - mix) + sr * mix);
        }
      }

      // Sketch (-100..100)
      if (sketchPct !== 0) {
        const mix = Math.abs(sketchPct) / 100;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const hi = lum > 118 ? Math.min(255, lum * 1.18) : Math.max(0, lum * 0.42);
        const sk = sketchPct > 0 ? hi : 255 - hi;
        r = Math.round(r * (1 - mix) + sk * mix);
        g = Math.round(g * (1 - mix) + sk * mix);
        b = Math.round(b * (1 - mix) + sk * mix);
      }

      // Posterize (-100..100)
      if (postPct !== 0) {
        const mix = Math.abs(postPct) / 100;
        const levels = Math.max(2, Math.round(8 - mix * 6));
        const step = 255 / (levels - 1);
        const pr = Math.round(Math.round((r / 255) * (levels - 1)) * step);
        const pg = Math.round(Math.round((g / 255) * (levels - 1)) * step);
        const pb = Math.round(Math.round((b / 255) * (levels - 1)) * step);
        r = Math.round(r * (1 - mix) + pr * mix);
        g = Math.round(g * (1 - mix) + pg * mix);
        b = Math.round(b * (1 - mix) + pb * mix);
      }

      // Infrared (-100..100)
      if (infraPct !== 0) {
        const mix = Math.abs(infraPct) / 100;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const ir = Math.min(255, Math.round(Math.pow(lum, 0.7) * 255));
        const ig = Math.round(Math.pow(lum, 1.6) * 180);
        const ib = Math.round((1 - lum) * 190);
        r = Math.round(r * (1 - mix) + (infraPct > 0 ? ir : ib) * mix);
        g = Math.round(g * (1 - mix) + ig * mix);
        b = Math.round(b * (1 - mix) + (infraPct > 0 ? ib : ir) * mix);
      }

      // NVG (-100..100)
      if (nvgPct !== 0) {
        const mix = Math.abs(nvgPct) / 100;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const boosted = Math.min(1, Math.pow(lum, 0.85) * 1.12);
        const nr = Math.round(boosted * 38);
        const ng = Math.round(Math.min(255, 18 + boosted * 237));
        const nb = Math.round(boosted * 52);
        r = Math.round(r * (1 - mix) + nr * mix);
        g = Math.round(g * (1 - mix) + ng * mix);
        b = Math.round(b * (1 - mix) + nb * mix);
      }

      // Negatif (-100..100)
      if (negPct !== 0) {
        const mix = Math.abs(negPct) / 100;
        const invR = Math.max(0, Math.min(255, Math.round(((255 - r) - 128) * 1.14 + 128)));
        const invG = Math.max(0, Math.min(255, Math.round(((255 - g) - 128) * 1.14 + 128)));
        const invB = Math.max(0, Math.min(255, Math.round((((255 - b) - 128) * 1.14 + 128) * 1.04)));
        r = Math.round(r * (1 - mix) + invR * mix);
        g = Math.round(g * (1 - mix) + invG * mix);
        b = Math.round(b * (1 - mix) + invB * mix);
      }

      // Photochrom (-100..100): Vintage color lithographic print (Photochrom Zurich / Detroit Publishing)
      if (hasPhotochrom) {
        // 1. Monochrome luminance foundation
        const L = 0.299 * r + 0.587 * g + 0.114 * b;

        // 2. Desaturated pastel base (~65% original chroma)
        const desatR = L + (r - L) * 0.65;
        const desatG = L + (g - L) * 0.65;
        const desatB = L + (b - L) * 0.65;

        // Smooth luminance zone weights (Shadows < 85, Midtones 85..175, Highlights > 175)
        const shW = 1 - photochromSmoothstep(45, 115, L);
        const hiW = photochromSmoothstep(145, 210, L);
        const midW = Math.max(0, 1 - shW - hiW);

        // Soft warm (skin/ochre/terracotta) vs cool (foliage/sky/muted teal) midtone stone separation
        const warmMask = photochromSmoothstep(8, 52, r - b);
        const coolMask = photochromSmoothstep(8, 48, Math.max(g, b) - r);
        const neutralMask = Math.max(0, 1 - Math.min(1, warmMask + coolMask));

        const shNorm = Math.min(1, L / 110);
        const hiNorm = Math.max(0, Math.min(1, (L - 140) / 115));

        let pr: number;
        let pg: number;
        let pb: number;

        if (photochromPositive) {
          // Shadows: deep blue-green / slate indigo (never reddish or muddy)
          const shR = 14 + shNorm * 58;
          const shG = 32 + shNorm * 72;
          const shB = 48 + shNorm * 82;
          const zoneShR = desatR * 0.35 + shR * 0.65;
          const zoneShG = desatG * 0.35 + shG * 0.65;
          const zoneShB = desatB * 0.35 + shB * 0.65;

          // Midtones: muted teal on greens/blues, soft warm ochre/terracotta on skin/warm tones, cream-stone neutrals
          const stoneR =
            warmMask * (L * 1.07 + 10) +
            coolMask * (L * 0.78 - 2) +
            neutralMask * (L + 3);
          const stoneG =
            warmMask * (L * 0.96 + 5) +
            coolMask * (L * 1.02 + 8) +
            neutralMask * (L + 1);
          const stoneB =
            warmMask * (L * 0.78 - 2) +
            coolMask * (L * 1.04 + 12) +
            neutralMask * (L - 4);
          const maskSum = warmMask + coolMask + neutralMask || 1;
          const zoneMidR = desatR * 0.55 + (stoneR / maskSum) * 0.45;
          const zoneMidG = desatG * 0.55 + (stoneG / maskSum) * 0.45;
          const zoneMidB = desatB * 0.55 + (stoneB / maskSum) * 0.45;

          // Highlights: creamy ivory / warm sepia paper (not stark white or red)
          const ivoryR = 216 + hiNorm * 28;
          const ivoryG = 207 + hiNorm * 25;
          const ivoryB = 185 + hiNorm * 21;
          const zoneHiR = desatR * 0.42 + ivoryR * 0.58;
          const zoneHiG = desatG * 0.42 + ivoryG * 0.58;
          const zoneHiB = desatB * 0.42 + ivoryB * 0.58;

          pr = zoneShR * shW + zoneMidR * midW + zoneHiR * hiW;
          pg = zoneShG * shW + zoneMidG * midW + zoneHiG * hiW;
          pb = zoneShB * shW + zoneMidB * midW + zoneHiB * hiW;
        } else {
          // Negative slider: cool postcard variant (deep umber shadows + pale cerulean-ivory highlights)
          const shR = 38 + shNorm * 68;
          const shG = 28 + shNorm * 58;
          const shB = 20 + shNorm * 48;
          const zoneShR = desatR * 0.38 + shR * 0.62;
          const zoneShG = desatG * 0.38 + shG * 0.62;
          const zoneShB = desatB * 0.38 + shB * 0.62;

          const stoneR =
            warmMask * (L * 0.94 + 2) +
            coolMask * (L * 0.78 + 4) +
            neutralMask * (L - 3);
          const stoneG =
            warmMask * (L * 0.95 + 4) +
            coolMask * (L * 0.98 + 10) +
            neutralMask * (L + 2);
          const stoneB =
            warmMask * (L * 0.96 + 8) +
            coolMask * (L * 1.1 + 14) +
            neutralMask * (L + 8);
          const maskSum = warmMask + coolMask + neutralMask || 1;
          const zoneMidR = desatR * 0.55 + (stoneR / maskSum) * 0.45;
          const zoneMidG = desatG * 0.55 + (stoneG / maskSum) * 0.45;
          const zoneMidB = desatB * 0.55 + (stoneB / maskSum) * 0.45;

          const frostR = 196 + hiNorm * 28;
          const frostG = 214 + hiNorm * 26;
          const frostB = 224 + hiNorm * 24;
          const zoneHiR = desatR * 0.42 + frostR * 0.58;
          const zoneHiG = desatG * 0.42 + frostG * 0.58;
          const zoneHiB = desatB * 0.42 + frostB * 0.58;

          pr = zoneShR * shW + zoneMidR * midW + zoneHiR * hiW;
          pg = zoneShG * shW + zoneMidG * midW + zoneHiG * hiW;
          pb = zoneShB * shW + zoneMidB * midW + zoneHiB * hiW;
        }

        // 3. Soft vintage matte S-curve (lifted blacks ~17, soft paper highlights ~243)
        pr = PHOTOCHROM_MATTE_LUT[Math.max(0, Math.min(255, Math.round(pr)))];
        pg = PHOTOCHROM_MATTE_LUT[Math.max(0, Math.min(255, Math.round(pg)))];
        pb = PHOTOCHROM_MATTE_LUT[Math.max(0, Math.min(255, Math.round(pb)))];

        // 4. Subtle deterministic monochrome paper grain (~5%) + soft corner vignette
        const pIdx = i >> 2;
        const px = pIdx % sw;
        const py = (pIdx - px) / sw;
        let seed = (px * 374761393 + py * 668265263) | 0;
        seed = ((seed ^ (seed >> 13)) * 1274126177) | 0;
        const grain = (((seed ^ (seed >> 16)) & 0xffff) / 65535 - 0.5) * 26;

        const dx = (px - halfW) * invHalfW;
        const dy = (py - halfH) * invHalfH;
        const distSq = dx * dx + dy * dy;
        const vigT = Math.max(0, Math.min(1, (distSq - 0.3) / 1.7));
        const vig = 1 - vigT * vigT * 0.24;

        pr = Math.max(0, Math.min(255, pr * vig + grain));
        pg = Math.max(0, Math.min(255, pg * vig + grain));
        pb = Math.max(0, Math.min(255, pb * vig + grain));

        // 5. Linear intensity blend against original pixel (0%..100%)
        r = Math.round(r * (1 - photochromMix) + pr * photochromMix);
        g = Math.round(g * (1 - photochromMix) + pg * photochromMix);
        b = Math.round(b * (1 - photochromMix) + pb * photochromMix);
      }

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }

    wCtx.putImageData(imgData, 0, 0);
  }

  // 4. BINGKAI (Frame)
  if (targetCanvas.width !== sw || targetCanvas.height !== sh) {
    targetCanvas.width = sw;
    targetCanvas.height = sh;
  }
  ctx.clearRect(0, 0, sw, sh);

  try {
    if (!L.frameType) {
      ctx.drawImage(workCanvas, 0, 0);
      return;
    }

    drawBingkaiFrameOnCanvas(
      ctx,
      workCanvas,
      sw,
      sh,
      L.frameType,
      L.frameThickness || 28
    );
  } finally {
    workCanvas.width = 0;
    workCanvas.height = 0;
  }
};

export const LUKIS_BINGKAI_LIST: Array<{
  id: LukisFrameType;
  label: string;
}> = [
  { id: 'klasik', label: 'Klasik' },
  { id: 'emas', label: 'Emas Diraja' },
  { id: 'kayu', label: 'Kayu Retro' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'filem', label: 'Filem 35mm' },
  { id: 'kaca', label: 'Kaca Moden' },
  { id: 'neon', label: 'Neon Cahaya' },
  { id: 'galeri', label: 'Galeri Minimalis' },
  { id: 'islamic_bintang', label: 'Islam Bintang' },
  { id: 'islamic_andalus', label: 'Islam Andalus' },
  { id: 'islamic_arabes', label: 'Islam Arabes' },
  { id: 'islamic_geometri', label: 'Islam Geometri' },
  { id: 'marmar', label: 'Marmar Putih' },
  { id: 'tembaga', label: 'Tembaga Antik' },
  { id: 'setem', label: 'Setem Pos' },
  { id: 'cat_air', label: 'Cat Air' },
];

// Helper: draw an 8-pointed Islamic star (Rub el Hizb) centered at (cx, cy) with outer radius r
const drawIslamicStar8 = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fillStyle: string,
  strokeStyle?: string,
  lineWidth = 1
) => {
  const half = r * 0.72;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fillStyle;
  ctx.fillRect(-half, -half, half * 2, half * 2);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-half, -half, half * 2, half * 2);
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(-half, -half, half * 2, half * 2);
    ctx.rotate(-Math.PI / 4);
    ctx.strokeRect(-half, -half, half * 2, half * 2);
  }
  ctx.restore();
};

// Helper: walk perimeter centerlines around a frame band of thickness `t`
const forEachBorderMotifCenter = (
  sw: number,
  sh: number,
  t: number,
  step: number,
  cb: (cx: number, cy: number, edge: 'top' | 'bottom' | 'left' | 'right' | 'corner') => void
) => {
  const halfT = t / 2;
  // Corners first
  cb(halfT, halfT, 'corner');
  cb(sw - halfT, halfT, 'corner');
  cb(halfT, sh - halfT, 'corner');
  cb(sw - halfT, sh - halfT, 'corner');

  // Top & Bottom spans between corners
  const spanX = sw - t * 2;
  const countX = Math.max(1, Math.floor(spanX / step));
  if (spanX > step * 0.5) {
    const gapX = spanX / countX;
    for (let i = 0; i < countX; i++) {
      const cx = t + gapX * (i + 0.5);
      cb(cx, halfT, 'top');
      cb(cx, sh - halfT, 'bottom');
    }
  }

  // Left & Right spans between corners
  const spanY = sh - t * 2;
  const countY = Math.max(1, Math.floor(spanY / step));
  if (spanY > step * 0.5) {
    const gapY = spanY / countY;
    for (let i = 0; i < countY; i++) {
      const cy = t + gapY * (i + 0.5);
      cb(halfT, cy, 'left');
      cb(sw - halfT, cy, 'right');
    }
  }
};

/**
 * Draws one of the 8 Bingkai frame styles around `workCanvas` onto `ctx` (size `sw` x `sh`).
 * Supports explicit `overrideThickness` so mini offscreen `<canvas>` previews (e.g. 96x96)
 * scale proportionally with the user's `px` slider.
 */
export const drawBingkaiFrameOnCanvas = (
  ctx: CanvasRenderingContext2D,
  workCanvas: HTMLCanvasElement,
  sw: number,
  sh: number,
  frameType: LukisFrameType,
  frameThickness: number,
  overrideThickness?: number
) => {
  const t =
    typeof overrideThickness === 'number'
      ? Math.max(3, Math.min(Math.floor(Math.min(sw, sh) / 3.4), Math.round(overrideThickness)))
      : Math.max(
          8,
          Math.min(Math.floor(Math.min(sw, sh) / 6), frameThickness || 28)
        );
  const strokeScale = Math.max(0.55, Math.min(1, Math.min(sw, sh) / 180));

  let padTop = t;
  let padBottom = t;
  let padLeft = t;
  let padRight = t;
  if (frameType === 'polaroid') {
    padTop = Math.max(2, Math.round(t * 0.72));
    padLeft = Math.max(2, Math.round(t * 0.72));
    padRight = Math.max(2, Math.round(t * 0.72));
    padBottom = Math.min(
      Math.floor(sh * 0.42),
      Math.max(6, Math.round(t * 1.9))
    );
  } else if (frameType === 'filem') {
    padTop = Math.min(Math.floor(sh * 0.28), Math.max(5, Math.round(t * 1.15)));
    padBottom = padTop;
    padLeft = Math.max(2, Math.round(t * 0.45));
    padRight = padLeft;
  }
  const innerW = Math.max(12, sw - padLeft - padRight);
  const innerH = Math.max(12, sh - padTop - padBottom);

  ctx.save();
  if (frameType === 'klasik') {
    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, sw, sh);
    const outer = Math.max(2, Math.round(t * 0.42));
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(outer, outer, sw - outer * 2, sh - outer * 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#0A0A0A';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(padLeft, padTop, innerW, innerH);
  } else if (frameType === 'emas') {
    const grad = ctx.createLinearGradient(0, 0, sw, sh);
    grad.addColorStop(0, '#8A6218');
    grad.addColorStop(0.35, '#F5D061');
    grad.addColorStop(0.65, '#C5922C');
    grad.addColorStop(1, '#7A5412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, sw, sh);
    const matInset = Math.max(2, Math.round(t * 0.55));
    ctx.fillStyle = '#FAF3E0';
    ctx.fillRect(matInset, matInset, sw - matInset * 2, sh - matInset * 2);
    ctx.strokeStyle = '#6B4C0E';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(matInset, matInset, sw - matInset * 2, sh - matInset * 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'kayu') {
    const woodGrad = ctx.createLinearGradient(0, 0, sw, 0);
    woodGrad.addColorStop(0, '#5C3317');
    woodGrad.addColorStop(0.5, '#8B4513');
    woodGrad.addColorStop(1, '#4A2511');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 0, sw, sh);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#2E1608';
    ctx.lineWidth = Math.max(1, 3 * strokeScale);
    ctx.strokeRect(padLeft, padTop, innerW, innerH);
  } else if (frameType === 'polaroid') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sw, sh);
    ctx.strokeStyle = '#0A0A0A';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(1, 1, sw - 2, sh - 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'kaca') {
    const glassGrad = ctx.createLinearGradient(0, 0, sw, sh);
    glassGrad.addColorStop(0, '#F8FAFC');
    glassGrad.addColorStop(0.5, '#E2E8F0');
    glassGrad.addColorStop(1, '#CBD5E1');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(0, 0, sw, sh);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(1, 1, sw - 2, sh - 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1, 2.5 * strokeScale);
    ctx.strokeRect(padLeft - 1, padTop - 1, innerW + 2, innerH + 2);
  } else if (frameType === 'neon') {
    const neonGrad = ctx.createLinearGradient(0, 0, sw, sh);
    neonGrad.addColorStop(0, '#06B6D4');
    neonGrad.addColorStop(0.5, '#8B5CF6');
    neonGrad.addColorStop(1, '#EC4899');
    ctx.fillStyle = neonGrad;
    ctx.fillRect(0, 0, sw, sh);
    const innerBevel = Math.max(2, Math.round(t * 0.28));
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(
      padLeft - innerBevel,
      padTop - innerBevel,
      innerW + innerBevel * 2,
      innerH + innerBevel * 2
    );
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'galeri') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, sw, sh);
    const outerFrame = Math.max(2, Math.round(t * 0.25));
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(outerFrame, outerFrame, sw - outerFrame * 2, sh - outerFrame * 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = Math.max(1, 1.5 * strokeScale);
    ctx.strokeRect(padLeft, padTop, innerW, innerH);
  } else if (frameType === 'filem') {
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 0, sw, sh);
    const holeW = Math.max(3, Math.round(padTop * 0.46));
    const holeH = Math.max(3, Math.round(padTop * 0.42));
    const step = Math.max(7, Math.round(holeW * 1.9));
    const topY = Math.max(1, Math.round((padTop - holeH) / 2));
    const botY = Math.min(sh - holeH - 1, sh - padBottom + Math.round((padBottom - holeH) / 2));
    ctx.fillStyle = '#FFFFFF';
    const marginX = Math.max(3, Math.round(sw * 0.04));
    for (let hx = marginX; hx < sw - holeW - marginX + 1; hx += step) {
      ctx.fillRect(hx, topY, holeW, holeH);
      ctx.fillRect(hx, botY, holeW, holeH);
    }
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'islamic_bintang') {
    // Islamic Pattern 1: Deep Emerald & Gold 8-Pointed Rub el Hizb Star Tile Frame
    const bgGrad = ctx.createLinearGradient(0, 0, sw, sh);
    bgGrad.addColorStop(0, '#064E3B');
    bgGrad.addColorStop(0.5, '#065F46');
    bgGrad.addColorStop(1, '#022C22');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, sw, sh);

    const step = Math.max(8, Math.round(t * 0.98));
    const starR = Math.max(2.2, t * 0.34);
    forEachBorderMotifCenter(sw, sh, t, step, (cx, cy, edge) => {
      drawIslamicStar8(
        ctx,
        cx,
        cy,
        edge === 'corner' ? starR * 1.15 : starR,
        '#F5D061',
        '#78350F',
        Math.max(0.6, 0.8 * strokeScale)
      );
      ctx.fillStyle = '#064E3B';
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, starR * 0.32), 0, Math.PI * 2);
      ctx.fill();
    });

    // Double gilt filigree borders
    ctx.strokeStyle = '#F5D061';
    ctx.lineWidth = Math.max(1, 1.8 * strokeScale);
    ctx.strokeRect(1.5, 1.5, sw - 3, sh - 3);
    ctx.strokeRect(padLeft - 1.5, padTop - 1.5, innerW + 3, innerH + 3);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'islamic_andalus') {
    // Islamic Pattern 2: Andalusian Royal Navy, Turquoise & Cream Scalloped Lattice
    ctx.fillStyle = '#0F1C30';
    ctx.fillRect(0, 0, sw, sh);

    const step = Math.max(8, Math.round(t * 0.95));
    const r = Math.max(2.5, t * 0.38);
    forEachBorderMotifCenter(sw, sh, t, step, (cx, cy, edge) => {
      // Interlocking diamond tile
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = edge === 'corner' ? '#F5D061' : '#0D9488';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = Math.max(0.7, 1.1 * strokeScale);
      ctx.stroke();

      // Inner scalloped rosette dot
      ctx.fillStyle = edge === 'corner' ? '#0F1C30' : '#FEF3C7';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, r * 0.32), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.strokeStyle = '#FEF3C7';
    ctx.lineWidth = Math.max(1, 1.6 * strokeScale);
    ctx.strokeRect(1, 1, sw - 2, sh - 2);
    ctx.strokeStyle = '#14B8A6';
    ctx.lineWidth = Math.max(1, 1.8 * strokeScale);
    ctx.strokeRect(padLeft - 1, padTop - 1, innerW + 2, innerH + 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'islamic_arabes') {
    // Islamic Pattern 3: Ottoman Manuscript Illumination (Ivory, Burgundy & Gold Arabesque)
    ctx.fillStyle = '#6B1D2C';
    ctx.fillRect(0, 0, sw, sh);

    const bandInset = Math.max(2, Math.round(t * 0.16));
    ctx.fillStyle = '#FAF3E0';
    ctx.fillRect(bandInset, bandInset, sw - bandInset * 2, sh - bandInset * 2);

    const step = Math.max(8, Math.round(t * 0.96));
    const r = Math.max(2.2, t * 0.3);
    forEachBorderMotifCenter(sw, sh, t, step, (cx, cy, edge) => {
      ctx.save();
      ctx.translate(cx, cy);
      if (edge === 'corner') {
        drawIslamicStar8(ctx, 0, 0, r * 1.2, '#C89B3C', '#6B1D2C', Math.max(0.6, 0.8 * strokeScale));
      } else {
        // 4-petal arabesque floral motif
        ctx.fillStyle = '#881337';
        for (let a = 0; a < 4; a++) {
          ctx.save();
          ctx.rotate((a * Math.PI) / 2);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.55, r * 0.32, r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#D4AF37';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, r * 0.34), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(bandInset, bandInset, sw - bandInset * 2, sh - bandInset * 2);
    ctx.strokeStyle = '#6B1D2C';
    ctx.lineWidth = Math.max(1, 1.8 * strokeScale);
    ctx.strokeRect(padLeft - 1, padTop - 1, innerW + 2, innerH + 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'islamic_geometri') {
    // Islamic Pattern 4: Moroccan Zellij Geometric Octagon & Cross Tessellation
    ctx.fillStyle = '#134E4A';
    ctx.fillRect(0, 0, sw, sh);

    const step = Math.max(8, Math.round(t * 0.96));
    const r = Math.max(2.5, t * 0.37);
    forEachBorderMotifCenter(sw, sh, t, step, (cx, cy, edge) => {
      ctx.save();
      ctx.translate(cx, cy);
      // Octagonal Zellij tile
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = edge === 'corner' ? '#D97706' : '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = Math.max(0.7, 1.1 * strokeScale);
      ctx.stroke();

      // Inner geometric cross star
      ctx.fillStyle = edge === 'corner' ? '#134E4A' : '#0F766E';
      const innerR = r * 0.52;
      ctx.beginPath();
      ctx.moveTo(0, -innerR);
      ctx.lineTo(innerR * 0.36, -innerR * 0.36);
      ctx.lineTo(innerR, 0);
      ctx.lineTo(innerR * 0.36, innerR * 0.36);
      ctx.lineTo(0, innerR);
      ctx.lineTo(-innerR * 0.36, innerR * 0.36);
      ctx.lineTo(-innerR, 0);
      ctx.lineTo(-innerR * 0.36, -innerR * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(1, 1, sw - 2, sh - 2);
    ctx.strokeRect(padLeft - 1, padTop - 1, innerW + 2, innerH + 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
  } else if (frameType === 'marmar') {
    // Frame 13: Polished White Carrara Marble with Gold-Gray Veining
    const marbleGrad = ctx.createLinearGradient(0, 0, sw, sh);
    marbleGrad.addColorStop(0, '#FFFFFF');
    marbleGrad.addColorStop(0.45, '#F1F5F9');
    marbleGrad.addColorStop(0.75, '#E2E8F0');
    marbleGrad.addColorStop(1, '#F8FAFC');
    ctx.fillStyle = marbleGrad;
    ctx.fillRect(0, 0, sw, sh);

    // Subtle diagonal Carrara veins
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.32)';
    ctx.lineWidth = Math.max(0.8, 1.5 * strokeScale);
    for (let i = -sh; i < sw + sh; i += Math.max(16, Math.round(t * 1.4))) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.bezierCurveTo(
        i + sw * 0.15,
        sh * 0.32,
        i - sw * 0.1,
        sh * 0.68,
        i + sw * 0.22,
        sh
      );
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(202, 138, 4, 0.35)';
    ctx.lineWidth = Math.max(0.6, 1 * strokeScale);
    for (let i = -sh + 9; i < sw + sh; i += Math.max(24, Math.round(t * 2.1))) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + sw * 0.28, sh);
      ctx.stroke();
    }

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = Math.max(1, 1.8 * strokeScale);
    ctx.strokeRect(1, 1, sw - 2, sh - 2);
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#CA8A04';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(padLeft - 1, padTop - 1, innerW + 2, innerH + 2);
  } else if (frameType === 'tembaga') {
    // Frame 14: Brushed Antique Bronze / Copper with Riveted Corner Studs
    const bronzeGrad = ctx.createLinearGradient(0, 0, sw, sh);
    bronzeGrad.addColorStop(0, '#451A03');
    bronzeGrad.addColorStop(0.28, '#B45309');
    bronzeGrad.addColorStop(0.52, '#F59E0B');
    bronzeGrad.addColorStop(0.76, '#92400E');
    bronzeGrad.addColorStop(1, '#451A03');
    ctx.fillStyle = bronzeGrad;
    ctx.fillRect(0, 0, sw, sh);

    // Outer bevel & engraved groove
    ctx.strokeStyle = '#290F02';
    ctx.lineWidth = Math.max(1, 2 * strokeScale);
    ctx.strokeRect(1, 1, sw - 2, sh - 2);
    const groove = Math.max(2, Math.round(t * 0.36));
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
    ctx.lineWidth = Math.max(0.8, 1.2 * strokeScale);
    ctx.strokeRect(groove, groove, sw - groove * 2, sh - groove * 2);

    // Corner bronze rivets
    const studR = Math.max(1.6, t * 0.18);
    const studPos = t * 0.5;
    const corners: Array<[number, number]> = [
      [studPos, studPos],
      [sw - studPos, studPos],
      [studPos, sh - studPos],
      [sw - studPos, sh - studPos],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(cx, cy, studR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = Math.max(0.6, 1 * strokeScale);
      ctx.stroke();
    }

    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#290F02';
    ctx.lineWidth = Math.max(1, 2.2 * strokeScale);
    ctx.strokeRect(padLeft, padTop, innerW, innerH);
  } else if (frameType === 'setem') {
    // Frame 15: Vintage Perforated Postage Stamp Frame
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, sw, sh);

    const perfR = Math.max(2.2, Math.min(8, Math.round(t * 0.3)));
    const paperInset = Math.max(2, Math.round(perfR * 0.9));
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(
      paperInset,
      paperInset,
      sw - paperInset * 2,
      sh - paperInset * 2
    );

    // Cut semicircular postage stamp perforations along all 4 edges
    ctx.fillStyle = '#1E293B';
    const spacing = Math.max(6, Math.round(perfR * 2.6));
    for (let x = paperInset; x <= sw - paperInset; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, paperInset, perfR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, sh - paperInset, perfR, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = paperInset; y <= sh - paperInset; y += spacing) {
      ctx.beginPath();
      ctx.arc(paperInset, y, perfR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sw - paperInset, y, perfR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = Math.max(1, 1.4 * strokeScale);
    ctx.setLineDash([Math.max(2, Math.round(t * 0.25)), Math.max(2, Math.round(t * 0.2))]);
    ctx.strokeRect(padLeft - 1.5, padTop - 1.5, innerW + 3, innerH + 3);
    ctx.setLineDash([]);
  } else {
    // Frame 16: Cat Air (Soft Pastel Watercolor Wash Frame)
    const wcGrad = ctx.createLinearGradient(0, 0, sw, sh);
    wcGrad.addColorStop(0, '#FBCFE8');
    wcGrad.addColorStop(0.35, '#DDD6FE');
    wcGrad.addColorStop(0.7, '#BAE6FD');
    wcGrad.addColorStop(1, '#A7F3D0');
    ctx.fillStyle = wcGrad;
    ctx.fillRect(0, 0, sw, sh);

    // Translucent layered watercolor blooms in corners
    const blooms: Array<[number, number, string]> = [
      [0, 0, 'rgba(244, 114, 182, 0.38)'],
      [sw, 0, 'rgba(56, 189, 248, 0.36)'],
      [0, sh, 'rgba(167, 139, 250, 0.38)'],
      [sw, sh, 'rgba(52, 211, 153, 0.36)'],
    ];
    for (const [bx, by, col] of blooms) {
      const rGrad = ctx.createRadialGradient(bx, by, 2, bx, by, Math.max(sw, sh) * 0.55);
      rGrad.addColorStop(0, col);
      rGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rGrad;
      ctx.fillRect(0, 0, sw, sh);
    }

    const innerMat = Math.max(2, Math.round(t * 0.22));
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(
      padLeft - innerMat,
      padTop - innerMat,
      innerW + innerMat * 2,
      innerH + innerMat * 2
    );
    ctx.drawImage(workCanvas, padLeft, padTop, innerW, innerH);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = Math.max(0.8, 1.2 * strokeScale);
    ctx.strokeRect(padLeft, padTop, innerW, innerH);
  }
  ctx.restore();
};

/**
 * Wrapper for vector/DOM layers (Shapes, TextArt, Arrows) so they also receive
 * Pencahayaan (incl. Biru, Merah, Hijau), Kesan, Putaran (Balik), Bingkai, Pangkas, and Betulkan.
 */
export const LayerLarasDomWrapper: React.FC<{
  id: string;
  laras?: LayerLarasAdjustments;
  widthPx?: number;
  heightPx?: number;
  children: React.ReactNode;
}> = ({ id, laras, widthPx, heightPx, children }) => {
  if (!laras) {
    return <div className="w-full h-full">{children}</div>;
  }
  const L = normalizeLayerLaras(laras);
  const kv: Partial<Record<LukisKesanEffectId, number>> = { ...(L.kesanValues || {}) };
  if (L.bakedKesanStack && L.bakedKesanStack.length > 0) {
    for (const item of L.bakedKesanStack) {
      kv[item.id] = (kv[item.id] ?? 0) + item.pct;
    }
  }

  const curveLuts = buildCombinedCurveLuts(L.curves);
  const filterId = `lukis-dom-laras-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const photochromPct = kv.photochrom ?? 0;
  const hasRgbOrGamma =
    curveLuts.hasCurves ||
    L.red !== 0 ||
    L.green !== 0 ||
    L.blue !== 0 ||
    (kv.gamma ?? 0) !== 0 ||
    (kv.infrared ?? 0) !== 0 ||
    (kv.nvg ?? 0) !== 0 ||
    photochromPct !== 0;

  const toSvgTableValues = (lut: Uint8Array) => {
    const vals: string[] = [];
    for (let i = 0; i <= 64; i++) {
      const idx = Math.min(255, Math.round((i / 64) * 255));
      vals.push((lut[idx] / 255).toFixed(4));
    }
    return vals.join(' ');
  };

  const rOffset =
    (L.red / 100) * 0.55 + ((kv.infrared ?? 0) / 100) * 0.45;
  const gOffset =
    (L.green / 100) * 0.55 + ((kv.nvg ?? 0) / 100) * 0.55;
  const bOffset =
    (L.blue / 100) * 0.55 - ((kv.infrared ?? 0) / 100) * 0.25;

  const photochromMix = Math.min(1, Math.abs(photochromPct) / 100);
  const photochromPos = photochromPct > 0;

  const gammaPct = kv.gamma ?? 0;
  const gammaExp =
    gammaPct >= 0
      ? 1 / (1 + (gammaPct / 100) * 1.5)
      : 1 / Math.max(0.3, 1 + (gammaPct / 100) * 0.65);

  const vividPct = kv.vivid ?? 0;
  const vividInt = vividPct / 100;
  const cssFilters: string[] = [];
  if (L.brightness !== 100 || vividPct !== 0) {
    const briVal = Math.max(0.3, (L.brightness / 100) * (1 + vividInt * 0.05));
    cssFilters.push(`brightness(${briVal.toFixed(3)})`);
  }
  if (
    L.contrast !== 100 ||
    vividPct !== 0 ||
    (kv.sketch ?? 0) !== 0 ||
    (kv.posterize ?? 0) !== 0
  ) {
    const sketchBoost =
      Math.abs(kv.sketch ?? 0) * 0.8 + Math.abs(kv.posterize ?? 0) * 0.6;
    const conBase = (L.contrast + sketchBoost) / 100;
    const conVal = Math.max(0.2, conBase * (1 + vividInt * 0.25));
    cssFilters.push(`contrast(${conVal.toFixed(3)})`);
  }
  const vibBoost = (kv.vibrance ?? 0) - Math.abs(photochromPct) * 0.35;
  if (L.saturation !== 100 || vibBoost !== 0 || vividPct !== 0) {
    const satBase = Math.max(0, L.saturation + vibBoost) / 100;
    const satVal = Math.max(0, satBase * (1 + vividInt * 0.65));
    cssFilters.push(`saturate(${satVal.toFixed(3)})`);
  }
  if ((kv.grayscale ?? 0) !== 0 || (kv.sketch ?? 0) !== 0) {
    const gAmt = Math.min(100, Math.abs(kv.grayscale ?? 0) + Math.abs(kv.sketch ?? 0));
    cssFilters.push(`grayscale(${gAmt}%)`);
  }
  if ((kv.sepia ?? 0) !== 0) {
    const sepiaAmt = Math.min(100, Math.abs(kv.sepia ?? 0));
    cssFilters.push(`sepia(${Math.round(sepiaAmt)}%)`);
  }
  if ((kv.invert ?? 0) !== 0 || (kv.negatif ?? 0) !== 0) {
    const invAmt = Math.min(100, Math.abs(kv.invert ?? 0) + Math.abs(kv.negatif ?? 0));
    cssFilters.push(`invert(${invAmt}%)`);
  }
  if ((kv.blurry ?? 0) !== 0) {
    const bPx = (Math.abs(kv.blurry ?? 0) / 100) * 5;
    cssFilters.push(`blur(${bPx.toFixed(1)}px)`);
  }
  if (hasRgbOrGamma) {
    cssFilters.push(`url(#${filterId})`);
  }

  const transforms: string[] = [];
  const hasCustomCorners = Boolean(
    L.perspCorners && !isIdentityPerspectiveCorners(L.perspCorners)
  );
  const customMatrix3d =
    hasCustomCorners && L.perspCorners
      ? computeCssMatrix3dFromCorners(
          L.perspCorners,
          widthPx || 240,
          heightPx || 120
        )
      : null;

  if (customMatrix3d) {
    transforms.push(customMatrix3d);
  } else {
    if (L.perspVertical !== 0 || L.perspHorizontal !== 0) {
      transforms.push('perspective(420px)');
      if (L.perspVertical !== 0) transforms.push(`rotateX(${(-L.perspVertical * 0.6).toFixed(1)}deg)`);
      if (L.perspHorizontal !== 0) transforms.push(`rotateY(${(L.perspHorizontal * 0.6).toFixed(1)}deg)`);
    }
    if (L.perspTilt !== 0) {
      transforms.push(`rotateZ(${L.perspTilt}deg)`);
    }
  }
  const sx = (L.flipX ? -1 : 1) * (L.lensZoom / 100);
  const sy = (L.flipY ? -1 : 1) * (L.lensZoom / 100);
  if (sx !== 1 || sy !== 1) {
    transforms.push(`scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`);
  }

  const hasCrop =
    L.cropTopPct > 0 || L.cropBottomPct > 0 || L.cropLeftPct > 0 || L.cropRightPct > 0;
  const clipPath = hasCrop
    ? `inset(${L.cropTopPct}% ${L.cropRightPct}% ${L.cropBottomPct}% ${L.cropLeftPct}%)`
    : undefined;

  const frameBorderStyle: React.CSSProperties =
    L.frameType === 'klasik'
      ? { border: `${Math.max(4, Math.round((L.frameThickness || 24) / 3))}px double #0A0A0A`, backgroundColor: 'rgba(255,255,255,0.25)' }
      : L.frameType === 'emas'
      ? { border: `${Math.max(4, Math.round((L.frameThickness || 24) / 3))}px solid #D4AF37`, boxShadow: 'inset 0 0 0 2px #7A5412' }
      : L.frameType === 'kayu'
      ? { border: `${Math.max(4, Math.round((L.frameThickness || 24) / 3))}px solid #6E3B16` }
      : L.frameType === 'polaroid'
      ? {
          borderTop: '6px solid #FFFFFF',
          borderLeft: '6px solid #FFFFFF',
          borderRight: '6px solid #FFFFFF',
          borderBottom: '18px solid #FFFFFF',
          boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
        }
      : L.frameType === 'kaca'
      ? {
          border: `${Math.max(4, Math.round((L.frameThickness || 24) / 3))}px solid #E2E8F0`,
          boxShadow: 'inset 0 0 0 2px #FFFFFF, 0 4px 12px rgba(15,23,42,0.16)',
        }
      : L.frameType === 'neon'
      ? {
          border: `${Math.max(4, Math.round((L.frameThickness || 24) / 3))}px solid #8B5CF6`,
          boxShadow: '0 0 0 2px #06B6D4, inset 0 0 0 2px #0F172A',
        }
      : L.frameType === 'galeri'
      ? {
          border: `${Math.max(4, Math.round((L.frameThickness || 24) / 3))}px solid #F8FAFC`,
          boxShadow: '0 0 0 2px #0F172A, inset 0 0 0 1.5px #CBD5E1',
        }
      : L.frameType === 'filem'
      ? { borderTop: '8px dashed #111111', borderBottom: '8px dashed #111111' }
      : L.frameType === 'islamic_bintang'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px double #F5D061`,
          boxShadow: 'inset 0 0 0 3px #064E3B',
          backgroundColor: '#064E3B',
        }
      : L.frameType === 'islamic_andalus'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px ridge #0D9488`,
          boxShadow: '0 0 0 2px #0F1C30, inset 0 0 0 2px #FEF3C7',
        }
      : L.frameType === 'islamic_arabes'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px double #C89B3C`,
          boxShadow: '0 0 0 2px #6B1D2C, inset 0 0 0 2px #FAF3E0',
        }
      : L.frameType === 'islamic_geometri'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px groove #D97706`,
          boxShadow: 'inset 0 0 0 3px #134E4A',
        }
      : L.frameType === 'marmar'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px solid #E2E8F0`,
          boxShadow: 'inset 0 0 0 2px #CA8A04',
        }
      : L.frameType === 'tembaga'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px ridge #B45309`,
          boxShadow: 'inset 0 0 0 2px #451A03',
        }
      : L.frameType === 'setem'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px dotted #FFFBEB`,
          boxShadow: '0 0 0 2px #1E293B',
        }
      : L.frameType === 'cat_air'
      ? {
          border: `${Math.max(5, Math.round((L.frameThickness || 24) / 3))}px solid #DDD6FE`,
          boxShadow: 'inset 0 0 0 2px #FFFFFF',
        }
      : {};

  return (
    <div
      style={{
        filter: cssFilters.length > 0 ? cssFilters.join(' ') : undefined,
        transform: transforms.length > 0 ? transforms.join(' ') : undefined,
        transformOrigin: customMatrix3d ? '0 0' : 'center center',
        clipPath,
        ...frameBorderStyle,
      }}
      className="w-full h-full relative"
    >
      {hasRgbOrGamma && (
        <svg className="w-0 h-0 absolute pointer-events-none" aria-hidden="true">
          <defs>
            <filter id={filterId} colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values={`1 0 0 0 ${rOffset.toFixed(3)}  0 1 0 0 ${gOffset.toFixed(3)}  0 0 1 0 ${bOffset.toFixed(3)}  0 0 0 1 0`}
              />
              {curveLuts.hasCurves && (
                <feComponentTransfer>
                  <feFuncR type="table" tableValues={toSvgTableValues(curveLuts.finalR)} />
                  <feFuncG type="table" tableValues={toSvgTableValues(curveLuts.finalG)} />
                  <feFuncB type="table" tableValues={toSvgTableValues(curveLuts.finalB)} />
                </feComponentTransfer>
              )}
              {photochromPct !== 0 && (
                <feComponentTransfer>
                  <feFuncR
                    type="table"
                    tableValues={buildPhotochromSvgTable(
                      photochromPos ? 0.055 : 0.145,
                      photochromPos ? 2 : -2,
                      photochromPos ? 0.955 : 0.88,
                      photochromMix
                    )}
                  />
                  <feFuncG
                    type="table"
                    tableValues={buildPhotochromSvgTable(
                      photochromPos ? 0.125 : 0.11,
                      photochromPos ? 3 : 4,
                      photochromPos ? 0.92 : 0.94,
                      photochromMix
                    )}
                  />
                  <feFuncB
                    type="table"
                    tableValues={buildPhotochromSvgTable(
                      photochromPos ? 0.188 : 0.08,
                      photochromPos ? -2 : 9,
                      photochromPos ? 0.82 : 0.96,
                      photochromMix
                    )}
                  />
                </feComponentTransfer>
              )}
              {gammaPct !== 0 && (
                <feComponentTransfer>
                  <feFuncR type="gamma" amplitude="1" exponent={gammaExp} offset="0" />
                  <feFuncG type="gamma" amplitude="1" exponent={gammaExp} offset="0" />
                  <feFuncB type="gamma" amplitude="1" exponent={gammaExp} offset="0" />
                </feComponentTransfer>
              )}
            </filter>
          </defs>
        </svg>
      )}
      {children}
    </div>
  );
};
