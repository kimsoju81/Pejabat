export type LayarMaskShape =
  | 'none'
  | 'split'
  | 'mirror'
  | 'circle'
  | 'rectangle'
  | 'heart';

export interface LayarMaskConfig {
  type: LayarMaskShape;
  x: number; // normalized 0..1 (0.5 = center)
  y: number; // normalized 0..1 (0.5 = center)
  width: number; // normalized width fraction (e.g., 0.55)
  height: number; // normalized height fraction (e.g., 0.55)
  rotation: number; // degrees (-180..180)
  feather: number; // 0..100 (%)
  radius: number; // 0..100 (%) for rectangle corner radius
  invert: boolean;
}

export interface LayarMaskPresetMeta {
  type: LayarMaskShape;
  label: string;
  shortLabel: string;
  description: string;
}

export const LAYAR_MASK_PRESETS: LayarMaskPresetMeta[] = [
  {
    type: 'none',
    label: 'Tiada',
    shortLabel: 'Tiada',
    description: 'Buang topeng daripada klip',
  },
  {
    type: 'split',
    label: 'Mendatar / Pisah',
    shortLabel: 'Pisah',
    description: 'Garis pembahagi skrin belah / clone',
  },
  {
    type: 'mirror',
    label: 'Cermin',
    shortLabel: 'Cermin',
    description: 'Jaluran selari mendedahkan bahagian tengah',
  },
  {
    type: 'circle',
    label: 'Bulatan',
    shortLabel: 'Bulatan',
    description: 'Topeng elips atau bulatan',
  },
  {
    type: 'rectangle',
    label: 'Segi Empat',
    shortLabel: 'Kotak',
    description: 'Topeng kotak dengan bucu boleh laras',
  },
  {
    type: 'heart',
    label: 'Hati',
    shortLabel: 'Hati',
    description: 'Topeng bentuk hati',
  },
];

export function createDefaultLayarMask(type: LayarMaskShape): LayarMaskConfig {
  switch (type) {
    case 'split':
      return {
        type: 'split',
        x: 0.5,
        y: 0.5,
        width: 1,
        height: 1,
        rotation: 0,
        feather: 0,
        radius: 0,
        invert: false,
      };
    case 'mirror':
      return {
        type: 'mirror',
        x: 0.5,
        y: 0.5,
        width: 0.85,
        height: 0.42,
        rotation: 0,
        feather: 0,
        radius: 0,
        invert: false,
      };
    case 'circle':
      return {
        type: 'circle',
        x: 0.5,
        y: 0.5,
        width: 0.48,
        height: 0.48,
        rotation: 0,
        feather: 0,
        radius: 0,
        invert: false,
      };
    case 'rectangle':
      return {
        type: 'rectangle',
        x: 0.5,
        y: 0.5,
        width: 0.56,
        height: 0.52,
        rotation: 0,
        feather: 0,
        radius: 12,
        invert: false,
      };
    case 'heart':
      return {
        type: 'heart',
        x: 0.5,
        y: 0.5,
        width: 0.46,
        height: 0.5,
        rotation: 0,
        feather: 0,
        radius: 0,
        invert: false,
      };
    case 'none':
    default:
      return {
        type: 'none',
        x: 0.5,
        y: 0.5,
        width: 0.55,
        height: 0.55,
        rotation: 0,
        feather: 0,
        radius: 0,
        invert: false,
      };
  }
}

export function traceLayarMaskPath(
  ctx: CanvasRenderingContext2D,
  canvasW: number,
  canvasH: number,
  mask: LayarMaskConfig
): void {
  const cx = mask.x * canvasW;
  const cy = mask.y * canvasH;
  const rotRad = (mask.rotation * Math.PI) / 180;
  const minDim = Math.min(canvasW, canvasH);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotRad);
  ctx.beginPath();

  if (mask.type === 'split') {
    const extent = Math.hypot(canvasW, canvasH) * 2.5;
    // Keep the top half relative to the rotated dividing line
    ctx.rect(-extent, -extent, extent * 2, extent);
  } else if (mask.type === 'mirror') {
    const extent = Math.hypot(canvasW, canvasH) * 2.5;
    const halfH = Math.max(4, (mask.height * canvasH) * 0.5);
    ctx.rect(-extent, -halfH, extent * 2, halfH * 2);
  } else if (mask.type === 'circle') {
    const rx = Math.max(6, (mask.width * minDim) * 0.5);
    const ry = Math.max(6, (mask.height * minDim) * 0.5);
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  } else if (mask.type === 'rectangle') {
    const rw = Math.max(12, mask.width * canvasW);
    const rh = Math.max(12, mask.height * canvasH);
    const maxR = Math.min(rw, rh) * 0.5;
    const r = Math.max(0, Math.min(maxR, (mask.radius / 100) * maxR));
    const x0 = -rw * 0.5;
    const y0 = -rh * 0.5;
    ctx.moveTo(x0 + r, y0);
    ctx.lineTo(x0 + rw - r, y0);
    ctx.quadraticCurveTo(x0 + rw, y0, x0 + rw, y0 + r);
    ctx.lineTo(x0 + rw, y0 + rh - r);
    ctx.quadraticCurveTo(x0 + rw, y0 + rh, x0 + rw - r, y0 + rh);
    ctx.lineTo(x0 + r, y0 + rh);
    ctx.quadraticCurveTo(x0, y0 + rh, x0, y0 + rh - r);
    ctx.lineTo(x0, y0 + r);
    ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
    ctx.closePath();
  } else if (mask.type === 'heart') {
    const hw = Math.max(14, mask.width * minDim);
    const hh = Math.max(14, mask.height * minDim);
    const topY = -hh * 0.42;
    const bottomY = hh * 0.52;
    ctx.moveTo(0, bottomY);
    ctx.bezierCurveTo(
      -hw * 0.58,
      hh * 0.14,
      -hw * 0.56,
      -hh * 0.44,
      0,
      topY + hh * 0.18
    );
    ctx.bezierCurveTo(
      hw * 0.56,
      -hh * 0.44,
      hw * 0.58,
      hh * 0.14,
      0,
      bottomY
    );
    ctx.closePath();
  }

  ctx.restore();
}

/**
 * Applies a LayarMaskConfig directly to a source RGBA canvas and returns the masked canvas.
 * Supports smooth 0..100% feathering via offscreen blurred alpha mask and invert mode.
 */
export function applyLayarMaskToScratchCanvas(
  sourceCanvas: HTMLCanvasElement,
  maskScratchCanvas: HTMLCanvasElement,
  mask: LayarMaskConfig
): HTMLCanvasElement {
  if (!mask || mask.type === 'none') return sourceCanvas;

  const W = sourceCanvas.width;
  const H = sourceCanvas.height;
  if (W <= 0 || H <= 0) return sourceCanvas;

  if (maskScratchCanvas.width !== W || maskScratchCanvas.height !== H) {
    maskScratchCanvas.width = W;
    maskScratchCanvas.height = H;
  }

  const mctx = maskScratchCanvas.getContext('2d');
  const sctx = sourceCanvas.getContext('2d');
  if (!mctx || !sctx) return sourceCanvas;

  const featherPct = Math.max(0, Math.min(100, mask.feather || 0));
  const minDim = Math.min(W, H);
  const featherPx = (featherPct / 100) * Math.max(24, minDim * 0.18);

  mctx.save();
  mctx.globalCompositeOperation = 'source-over';
  mctx.clearRect(0, 0, W, H);
  if (featherPx > 0.4) {
    mctx.filter = `blur(${featherPx.toFixed(1)}px)`;
  } else {
    mctx.filter = 'none';
  }
  mctx.fillStyle = '#FFFFFF';
  traceLayarMaskPath(mctx, W, H, mask);
  mctx.fill();
  mctx.restore();

  sctx.save();
  sctx.filter = 'none';
  sctx.globalCompositeOperation = mask.invert ? 'destination-out' : 'destination-in';
  sctx.drawImage(maskScratchCanvas, 0, 0, W, H);
  sctx.restore();

  return sourceCanvas;
}

/**
 * Returns the visual SVG outline geometry (in 0..canvasW, 0..canvasH coordinates)
 * for drawing interactive mask guide lines and handles on top of the preview canvas.
 */
export function getMaskHandleGeometry(
  mask: LayarMaskConfig,
  canvasW: number,
  canvasH: number
) {
  const cx = mask.x * canvasW;
  const cy = mask.y * canvasH;
  const rotRad = (mask.rotation * Math.PI) / 180;
  const cos = Math.cos(rotRad);
  const sin = Math.sin(rotRad);
  const minDim = Math.min(canvasW, canvasH);

  const localToWorld = (lx: number, ly: number) => ({
    x: cx + lx * cos - ly * sin,
    y: cy + lx * sin + ly * cos,
  });

  const isCircleLike = mask.type === 'circle' || mask.type === 'heart';
  const boxW =
    mask.type === 'split'
      ? Math.max(120, canvasW * 0.65)
      : mask.type === 'mirror'
      ? Math.max(120, canvasW * 0.72)
      : isCircleLike
      ? Math.max(24, mask.width * minDim)
      : Math.max(24, mask.width * canvasW);
  const boxH =
    mask.type === 'split'
      ? 0
      : mask.type === 'mirror'
      ? Math.max(14, mask.height * canvasH)
      : isCircleLike
      ? Math.max(24, mask.height * minDim)
      : Math.max(24, mask.height * canvasH);

  const rotOffsetDist = Math.max(38, boxH * 0.5 + 32);
  const featherDist =
    (mask.type === 'split' ? 28 : boxH * 0.5 + 24) + (mask.feather / 100) * 58;

  return {
    cx,
    cy,
    boxW,
    boxH,
    rotRad,
    localToWorld,
    rotateHandle: localToWorld(0, -rotOffsetDist),
    featherHandle: localToWorld(0, featherDist),
    resizeRight: localToWorld(boxW * 0.5, 0),
    resizeBottom: localToWorld(0, boxH * 0.5),
    resizeCorner: localToWorld(boxW * 0.5, boxH * 0.5),
  };
}

/** Normalize mask angle cleanly into -180..180 integer degrees */
export function formatMaskAngleDeg(deg: number): string {
  const rounded = Math.round(((deg + 180) % 360 + 360) % 360 - 180);
  return `${rounded}°`;
}
