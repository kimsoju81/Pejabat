import type {
  LukisWarpAxis,
  LukisWarpBounds,
  LukisWarpSettings,
  LukisWarpStyle,
} from '../types/pejabat';

export interface WarpStyleMeta {
  id: LukisWarpStyle;
  label: string;
  shortLabel: string;
  /** Compact SVG silhouette path rendered in a 0 0 36 24 viewBox */
  previewPath: string;
}

export const DEFAULT_WARP_SETTINGS: LukisWarpSettings = {
  style: 'arc',
  axis: 'horizontal',
  bend: 50,
  hDistort: 0,
  vDistort: 0,
};

export const WARP_STYLES: WarpStyleMeta[] = [
  {
    id: 'arc',
    label: 'Arc (Lengkok)',
    shortLabel: 'Lengkok',
    previewPath: 'M 4 17 Q 18 5 32 17 L 30 20 Q 18 11 6 20 Z',
  },
  {
    id: 'arc-lower',
    label: 'Arc Lower (Lengkok Bawah)',
    shortLabel: 'L. Bawah',
    previewPath: 'M 4 6 L 32 6 L 32 14 Q 18 22 4 14 Z',
  },
  {
    id: 'arc-upper',
    label: 'Arc Upper (Lengkok Atas)',
    shortLabel: 'L. Atas',
    previewPath: 'M 4 10 Q 18 2 32 10 L 32 18 L 4 18 Z',
  },
  {
    id: 'arch',
    label: 'Arch (Gerbang)',
    shortLabel: 'Gerbang',
    previewPath: 'M 4 18 Q 18 2 32 18 L 28 20 Q 18 10 8 20 Z',
  },
  {
    id: 'bulge',
    label: 'Bulge (Kembung)',
    shortLabel: 'Kembung',
    previewPath: 'M 4 9 Q 18 2 32 9 L 32 15 Q 18 22 4 15 Z',
  },
  {
    id: 'shell-lower',
    label: 'Shell Lower (Kerang Bawah)',
    shortLabel: 'K. Bawah',
    previewPath: 'M 4 7 L 32 7 L 28 15 Q 18 22 8 15 Z',
  },
  {
    id: 'shell-upper',
    label: 'Shell Upper (Kerang Atas)',
    shortLabel: 'K. Atas',
    previewPath: 'M 8 9 Q 18 2 28 9 L 32 17 L 4 17 Z',
  },
  {
    id: 'flag',
    label: 'Flag (Bendera)',
    shortLabel: 'Bendera',
    previewPath: 'M 4 9 Q 11 4 18 9 T 32 9 L 32 17 Q 25 22 18 17 T 4 17 Z',
  },
  {
    id: 'wave',
    label: 'Wave (Ombak)',
    shortLabel: 'Ombak',
    previewPath: 'M 4 8 Q 11 13 18 8 T 32 8 L 32 15 Q 25 20 18 15 T 4 15 Z',
  },
  {
    id: 'fish',
    label: 'Fish (Ikan)',
    shortLabel: 'Ikan',
    previewPath: 'M 4 12 Q 14 2 24 10 L 32 6 L 32 18 L 24 14 Q 14 22 4 12 Z',
  },
  {
    id: 'rise',
    label: 'Rise (Menaik)',
    shortLabel: 'Menaik',
    previewPath: 'M 4 12 Q 18 12 32 5 L 32 13 Q 18 20 4 20 Z',
  },
  {
    id: 'fisheye',
    label: 'Fisheye (Mata Ikan)',
    shortLabel: 'Mata Ikan',
    previewPath: 'M 6 6 Q 18 1 30 6 Q 34 12 30 18 Q 18 23 6 18 Q 2 12 6 6 Z',
  },
  {
    id: 'inflate',
    label: 'Inflate (Gelembung)',
    shortLabel: 'Gelembung',
    previewPath: 'M 4 7 Q 18 2 32 7 Q 34 12 32 17 Q 18 22 4 17 Q 2 12 4 7 Z',
  },
  {
    id: 'squeeze',
    label: 'Squeeze (Picit)',
    shortLabel: 'Picit',
    previewPath: 'M 4 5 Q 18 11 32 5 L 28 12 L 32 19 Q 18 13 4 19 L 8 12 Z',
  },
  {
    id: 'twist',
    label: 'Twist (Pulas)',
    shortLabel: 'Pulas',
    previewPath: 'M 6 6 Q 20 3 28 10 Q 33 15 24 19 Q 12 21 8 13 Q 5 9 6 6 Z',
  },
];

export function isWarpNeutral(settings: LukisWarpSettings | null | undefined): boolean {
  if (!settings) return true;
  return (
    Math.abs(settings.bend) < 0.1 &&
    Math.abs(settings.hDistort) < 0.1 &&
    Math.abs(settings.vDistort) < 0.1
  );
}

/**
 * Maps normalized source coordinates (u, v) in [-1, 1] x [-1, 1]
 * to warped normalized destination coordinates (x, y) using standard vector-style
 * 15 warp formulas + Horizontal & Vertical Distortion perspective modifiers.
 */
export function computeWarpNormalized(
  uRaw: number,
  vRaw: number,
  settings: LukisWarpSettings
): [number, number] {
  const b = Math.max(-1, Math.min(1, settings.bend / 100));
  const hd = Math.max(-1, Math.min(1, settings.hDistort / 100));
  const vd = Math.max(-1, Math.min(1, settings.vDistort / 100));

  // Swap axes when Vertical warp is active
  let u = settings.axis === 'vertical' ? vRaw : uRaw;
  let v = settings.axis === 'vertical' ? uRaw : vRaw;

  let x = u;
  let y = v;

  switch (settings.style) {
    case 'arc': {
      // Pure fan-arc bend so top & bottom edges remain curved & parallel
      const arcAngle = b * Math.PI * 0.55;
      if (Math.abs(arcAngle) > 0.001) {
        const radius = 1 / Math.sin(Math.min(Math.PI * 0.48, Math.abs(arcAngle)));
        const sign = arcAngle >= 0 ? 1 : -1;
        const theta = u * arcAngle;
        const rLocal = radius - sign * v * 0.45;
        x = Math.sin(theta) * rLocal;
        y = sign * (radius - Math.cos(theta) * rLocal) * 0.92;
      }
      break;
    }
    case 'arc-lower': {
      // Top edge flat, bottom edge curved
      const factor = (v + 1) * 0.5; // 0 at top, 1 at bottom
      const curve = 1 - u * u;
      y = v + b * 0.85 * curve * factor;
      break;
    }
    case 'arc-upper': {
      // Bottom edge flat, top edge curved
      const factor = (1 - v) * 0.5; // 1 at top, 0 at bottom
      const curve = 1 - u * u;
      y = v - b * 0.85 * curve * factor;
      break;
    }
    case 'arch': {
      // Smooth arch preserving vertical edges
      const curve = Math.cos((u * Math.PI) / 2);
      y = v - b * 0.9 * curve;
      break;
    }
    case 'bulge': {
      // Symmetrical bulge outward (positive) or pinch inward (negative)
      const curve = 1 - u * u;
      y = v * (1 + b * 0.72 * curve);
      x = u * (1 + b * 0.14 * (1 - v * v));
      break;
    }
    case 'shell-lower': {
      const factor = (v + 1) * 0.5;
      const curve = 1 - u * u;
      y = v + b * 0.82 * curve * factor;
      x = u * (1 - b * 0.25 * factor);
      break;
    }
    case 'shell-upper': {
      const factor = (1 - v) * 0.5;
      const curve = 1 - u * u;
      y = v - b * 0.82 * curve * factor;
      x = u * (1 - b * 0.25 * factor);
      break;
    }
    case 'flag': {
      // S-curve vertical displacement (classic waving flag)
      y = v - Math.sin(u * Math.PI) * b * 0.6;
      break;
    }
    case 'wave': {
      // Flowing horizontal & vertical wave
      y = v - Math.sin(u * Math.PI * 1.5) * b * 0.42;
      x = u + Math.sin(v * Math.PI) * b * 0.1;
      break;
    }
    case 'fish': {
      // Wide nose on left, pinched tail on right (flips when bend < 0)
      const envelope = Math.sin((u + 1) * Math.PI * 0.5);
      const waveTail = Math.cos((u + 1) * Math.PI * 0.65);
      y = v * (1 + b * 0.7 * (waveTail * 0.85 - (1 - envelope) * 0.18));
      x = u + b * 0.08 * (1 - v * v);
      break;
    }
    case 'rise': {
      // Smooth diagonal rise (S-ease slope)
      const riseCurve = Math.sin((u * Math.PI) / 2);
      y = v - b * 0.62 * riseCurve;
      break;
    }
    case 'fisheye': {
      // Radial fisheye lens distortion
      const r = Math.min(1.42, Math.hypot(u, v));
      if (r > 0.0001) {
        const rn = r / 1.42;
        const k = b * 0.85;
        const rWarped =
          k >= 0
            ? r * (1 + k * (1 - rn * rn))
            : r * (1 + k * (1 - rn * 0.75) * 0.65);
        const scale = rWarped / r;
        x = u * scale;
        y = v * scale;
      }
      break;
    }
    case 'inflate': {
      // Balloon inflation across both axes
      const cosU = Math.cos((u * Math.PI) / 2);
      const cosV = Math.cos((v * Math.PI) / 2);
      x = u * (1 + b * 0.36 * cosV);
      y = v * (1 + b * 0.58 * cosU);
      break;
    }
    case 'squeeze': {
      // Hourglass waist pinch
      const waistX = Math.cos((v * Math.PI) / 2);
      const waistY = Math.cos((u * Math.PI) / 2);
      x = u * (1 - b * 0.52 * waistX);
      y = v * (1 - b * 0.32 * waistY);
      break;
    }
    case 'twist': {
      // Smooth radial spiral twist
      const r = Math.hypot(u, v);
      const maxAngle = b * Math.PI * 0.95;
      const angle = maxAngle * Math.max(0, 1 - r * 0.68);
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      x = u * ca - v * sa;
      y = u * sa + v * ca;
      break;
    }
  }

  // Unswap back to image space
  let outX = settings.axis === 'vertical' ? y : x;
  let outY = settings.axis === 'vertical' ? x : y;

  // Apply Horizontal Distortion (taper width left↔right + subtle perspective pull)
  if (Math.abs(hd) > 0.001) {
    const scaleY = Math.max(0.22, 1 + hd * 0.55 * outX);
    outY *= scaleY;
    outX += hd * 0.14 * outX * outX;
  }

  // Apply Vertical Distortion (taper width top↔bottom + subtle perspective pull)
  if (Math.abs(vd) > 0.001) {
    const scaleX = Math.max(0.22, 1 + vd * 0.55 * outY);
    outX *= scaleX;
    outY += vd * 0.14 * outY * outY;
  }

  return [outX, outY];
}

/**
 * Draws a textured triangle onto a 2D canvas context via affine transform.
 * Uses a tiny outward expansion (0.55px) to prevent hairline anti-aliasing seams between mesh quads.
 */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  u2: number,
  v2: number
) {
  const denom = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
  if (Math.abs(denom) < 1e-4) return;

  // Slightly expand triangle from centroid to eliminate sub-pixel seams
  const cx = (x0 + x1 + x2) / 3;
  const cy = (y0 + y1 + y2) / 3;
  const expand = (px: number, py: number): [number, number] => {
    const dx = px - cx;
    const dy = py - cy;
    const len = Math.hypot(dx, dy);
    if (len < 0.001) return [px, py];
    return [px + (dx / len) * 0.55, py + (dy / len) * 0.55];
  };
  const [ex0, ey0] = expand(x0, y0);
  const [ex1, ey1] = expand(x1, y1);
  const [ex2, ey2] = expand(x2, y2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();

  const a = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / denom;
  const b = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / denom;
  const c = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / denom;
  const d = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / denom;
  const e =
    (x0 * (u1 * v2 - u2 * v1) +
      x1 * (u2 * v0 - u0 * v2) +
      x2 * (u0 * v1 - u1 * v0)) /
    denom;
  const f =
    (y0 * (u1 * v2 - u2 * v1) +
      y1 * (u2 * v0 - u0 * v2) +
      y2 * (u0 * v1 - u1 * v0)) /
    denom;

  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

export interface WarpRenderResult {
  canvas: HTMLCanvasElement;
  /** Offset relative to source center/origin in pixels (for expanding bounds without clipping). */
  offsetX: number;
  offsetY: number;
  /** Original source width & height. */
  srcW: number;
  srcH: number;
}

/**
 * Renders any source canvas/image onto a new transparent offscreen canvas
 * using smooth 2D mesh triangle warping for all 15 Warp styles.
 *
 * `quality`: `'preview'` uses faster ~24–28 grid for instant 60fps dragging;
 * `'final'` uses fine ~40–52 grid for crisp exported edges.
 */
export function renderWarpedCanvas(
  source: HTMLCanvasElement | HTMLImageElement,
  settings: LukisWarpSettings,
  options?: {
    quality?: 'preview' | 'final';
    /** If true, keeps the exact original canvas dimensions (e.g., full paint/background layer warp). */
    preserveDimensions?: boolean;
  }
): WarpRenderResult {
  const srcW = Math.max(
    1,
    source instanceof HTMLCanvasElement
      ? source.width
      : source.naturalWidth || source.width
  );
  const srcH = Math.max(
    1,
    source instanceof HTMLCanvasElement
      ? source.height
      : source.naturalHeight || source.height
  );

  // Neutral warp fast path: direct copy
  if (isWarpNeutral(settings)) {
    const out = document.createElement('canvas');
    out.width = srcW;
    out.height = srcH;
    const oCtx = out.getContext('2d');
    oCtx?.drawImage(source, 0, 0, srcW, srcH);
    return { canvas: out, offsetX: 0, offsetY: 0, srcW, srcH };
  }

  const quality = options?.quality || 'final';
  const preserveDimensions = Boolean(options?.preserveDimensions);

  // Determine grid subdivisions (~3px–6px slices scaled reasonably for smooth performance)
  const targetStepPx = quality === 'preview' ? 14 : 8;
  const maxCols = quality === 'preview' ? 30 : 48;
  const maxRows = quality === 'preview' ? 24 : 38;
  const cols = Math.max(12, Math.min(maxCols, Math.round(srcW / targetStepPx)));
  const rows = Math.max(10, Math.min(maxRows, Math.round(srcH / targetStepPx)));

  const halfW = srcW / 2;
  const halfH = srcH / 2;

  // Build vertex lattice
  const ptsX = new Float32Array((rows + 1) * (cols + 1));
  const ptsY = new Float32Array((rows + 1) * (cols + 1));

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let r = 0; r <= rows; r++) {
    const vNorm = (r / rows) * 2 - 1;
    for (let c = 0; c <= cols; c++) {
      const uNorm = (c / cols) * 2 - 1;
      const [wx, wy] = computeWarpNormalized(uNorm, vNorm, settings);
      const px = wx * halfW + halfW;
      const py = wy * halfH + halfH;
      const idx = r * (cols + 1) + c;
      ptsX[idx] = px;
      ptsY[idx] = py;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }

  let outW: number;
  let outH: number;
  let offsetX: number;
  let offsetY: number;

  if (preserveDimensions) {
    outW = srcW;
    outH = srcH;
    offsetX = 0;
    offsetY = 0;
  } else {
    const margin = 4;
    const clampedMinX = Math.floor(minX - margin);
    const clampedMinY = Math.floor(minY - margin);
    const clampedMaxX = Math.ceil(maxX + margin);
    const clampedMaxY = Math.ceil(maxY + margin);
    const maxDim = 2400;
    outW = Math.max(1, Math.min(maxDim, clampedMaxX - clampedMinX));
    outH = Math.max(1, Math.min(maxDim, clampedMaxY - clampedMinY));
    offsetX = -clampedMinX;
    offsetY = -clampedMinY;
  }

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');
  if (!ctx) {
    return { canvas: out, offsetX: 0, offsetY: 0, srcW, srcH };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = quality === 'final' ? 'high' : 'medium';

  // Ensure crisp source reference for drawImage
  const srcDu = srcW / cols;
  const srcDv = srcH / rows;

  for (let r = 0; r < rows; r++) {
    const v0 = r * srcDv;
    const v1 = (r + 1) * srcDv;
    for (let c = 0; c < cols; c++) {
      const u0 = c * srcDu;
      const u1 = (c + 1) * srcDu;

      const i00 = r * (cols + 1) + c;
      const i10 = i00 + 1;
      const i01 = i00 + (cols + 1);
      const i11 = i01 + 1;

      const x00 = ptsX[i00] + offsetX;
      const y00 = ptsY[i00] + offsetY;
      const x10 = ptsX[i10] + offsetX;
      const y10 = ptsY[i10] + offsetY;
      const x01 = ptsX[i01] + offsetX;
      const y01 = ptsY[i01] + offsetY;
      const x11 = ptsX[i11] + offsetX;
      const y11 = ptsY[i11] + offsetY;

      drawTexturedTriangle(ctx, source, x00, y00, x10, y10, x11, y11, u0, v0, u1, v0, u1, v1);
      drawTexturedTriangle(ctx, source, x00, y00, x11, y11, x01, y01, u0, v0, u1, v1, u0, v1);
    }
  }

  return { canvas: out, offsetX, offsetY, srcW, srcH };
}

/**
 * Finds the tight alpha bounding box of non-transparent pixels inside a canvas.
 * Returns null if the canvas is completely transparent.
 */
export function findOpaqueAlphaBounds(
  canvas: HTMLCanvasElement,
  alphaThreshold = 8
): LukisWarpBounds | null {
  const w = canvas.width;
  const h = canvas.height;
  if (w <= 0 || h <= 0) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return { x: 0, y: 0, w, h };
  }

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    const rowOff = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (data[rowOff + x * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  const pad = 2;
  const bx = Math.max(0, minX - pad);
  const by = Math.max(0, minY - pad);
  const bw = Math.min(w - bx, maxX - minX + 1 + pad * 2);
  const bh = Math.min(h - by, maxY - minY + 1 + pad * 2);
  return { x: bx, y: by, w: bw, h: bh };
}

export function normalizeWarpAxis(axis: string | undefined): LukisWarpAxis {
  return axis === 'vertical' ? 'vertical' : 'horizontal';
}
