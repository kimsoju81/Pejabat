import {
  LukisCurveChannel,
  LukisCurvePoint,
  LukisCurvesConfig,
} from '../types/pejabat';

export type LukisCurvePresetId =
  | 'linear'
  | 's-curve'
  | 'lowered-highlights'
  | 'lifted-shadows'
  | 'custom';

export interface LukisCurvePresetMeta {
  id: Exclude<LukisCurvePresetId, 'custom'>;
  label: string;
  points: LukisCurvePoint[];
}

export const DEFAULT_CURVE_POINTS: LukisCurvePoint[] = [
  { x: 0, y: 0 },
  { x: 255, y: 255 },
];

export const CURVE_PRESETS: LukisCurvePresetMeta[] = [
  {
    id: 'linear',
    label: 'Default / Linear',
    points: [
      { x: 0, y: 0 },
      { x: 255, y: 255 },
    ],
  },
  {
    id: 's-curve',
    label: 'S-Curve (Kontras)',
    points: [
      { x: 0, y: 0 },
      { x: 64, y: 42 },
      { x: 128, y: 128 },
      { x: 192, y: 214 },
      { x: 255, y: 255 },
    ],
  },
  {
    id: 'lowered-highlights',
    label: 'Lowered Highlights',
    points: [
      { x: 0, y: 0 },
      { x: 128, y: 122 },
      { x: 255, y: 202 },
    ],
  },
  {
    id: 'lifted-shadows',
    label: 'Lifted Shadows',
    points: [
      { x: 0, y: 42 },
      { x: 96, y: 112 },
      { x: 255, y: 255 },
    ],
  },
];

export const cloneCurvePoints = (
  pts?: LukisCurvePoint[] | null
): LukisCurvePoint[] => {
  if (!Array.isArray(pts) || pts.length < 2) {
    return DEFAULT_CURVE_POINTS.map((p) => ({ ...p }));
  }
  const normalized = pts
    .map((p) => ({
      x: Math.max(0, Math.min(255, Math.round(Number(p.x) || 0))),
      y: Math.max(0, Math.min(255, Math.round(Number(p.y) || 0))),
    }))
    .sort((a, b) => a.x - b.x);

  // Deduplicate identical X coordinates cleanly while keeping endpoints
  const deduped: LukisCurvePoint[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const pt = normalized[i];
    if (deduped.length === 0) {
      deduped.push({ x: 0, y: pt.y });
    } else if (i === normalized.length - 1) {
      if (deduped[deduped.length - 1].x >= 255) {
        deduped[deduped.length - 1] = { x: 255, y: pt.y };
      } else {
        deduped.push({ x: 255, y: pt.y });
      }
    } else {
      const prevX = deduped[deduped.length - 1].x;
      const safeX = Math.min(253, Math.max(prevX + 1, pt.x));
      if (safeX < 255 && safeX > prevX) {
        deduped.push({ x: safeX, y: pt.y });
      }
    }
  }

  if (deduped.length < 2) {
    return DEFAULT_CURVE_POINTS.map((p) => ({ ...p }));
  }
  deduped[0].x = 0;
  deduped[deduped.length - 1].x = 255;
  return deduped;
};

export const normalizeCurvesConfig = (
  curves?: LukisCurvesConfig | null
): Required<LukisCurvesConfig> => ({
  rgb: cloneCurvePoints(curves?.rgb),
  red: cloneCurvePoints(curves?.red),
  green: cloneCurvePoints(curves?.green),
  blue: cloneCurvePoints(curves?.blue),
});

export const isIdentityCurvePoints = (pts?: LukisCurvePoint[] | null): boolean => {
  if (!pts || pts.length < 2) return true;
  if (pts.length === 2) {
    return (
      Math.round(pts[0].x) === 0 &&
      Math.round(pts[0].y) === 0 &&
      Math.round(pts[1].x) === 255 &&
      Math.round(pts[1].y) === 255
    );
  }
  return pts.every((p) => Math.abs(p.x - p.y) <= 0.5);
};

export const hasActiveCurves = (curves?: LukisCurvesConfig | null): boolean => {
  if (!curves) return false;
  return (
    !isIdentityCurvePoints(curves.rgb) ||
    !isIdentityCurvePoints(curves.red) ||
    !isIdentityCurvePoints(curves.green) ||
    !isIdentityCurvePoints(curves.blue)
  );
};

export const detectCurvePresetId = (
  pts: LukisCurvePoint[]
): LukisCurvePresetId => {
  const norm = cloneCurvePoints(pts);
  for (const preset of CURVE_PRESETS) {
    if (norm.length !== preset.points.length) continue;
    const match = norm.every(
      (pt, idx) =>
        Math.abs(pt.x - preset.points[idx].x) <= 1 &&
        Math.abs(pt.y - preset.points[idx].y) <= 1
    );
    if (match) return preset.id;
  }
  return 'custom';
};

/**
 * Fritsch-Carlson Monotone Cubic Hermite Spline Interpolation.
 * Produces smooth C1 curves without overshoot or ringing, returning exact 256-entry LUT.
 */
export const buildChannelLut = (rawPoints?: LukisCurvePoint[] | null): Uint8Array => {
  const lut = new Uint8Array(256);
  const pts = cloneCurvePoints(rawPoints);

  if (isIdentityCurvePoints(pts)) {
    for (let i = 0; i < 256; i++) lut[i] = i;
    return lut;
  }

  const n = pts.length;
  if (n === 2) {
    const x0 = pts[0].x;
    const y0 = pts[0].y;
    const x1 = pts[1].x;
    const y1 = pts[1].y;
    const dx = Math.max(1, x1 - x0);
    for (let i = 0; i < 256; i++) {
      const t = (i - x0) / dx;
      const val = y0 + t * (y1 - y0);
      lut[i] = Math.max(0, Math.min(255, Math.round(val)));
    }
    return lut;
  }

  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const dys: number[] = [];
  const dxs: number[] = [];
  const ms: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const dx = Math.max(1e-6, xs[i + 1] - xs[i]);
    const dy = ys[i + 1] - ys[i];
    dxs.push(dx);
    dys.push(dy);
    ms.push(dy / dx);
  }

  // Compute tangents c1s
  const c1s: number[] = [ms[0]];
  for (let i = 0; i < dxs.length - 1; i++) {
    const m = ms[i];
    const mNext = ms[i + 1];
    if (m * mNext <= 0) {
      c1s.push(0);
    } else {
      const dx = dxs[i];
      const dxNext = dxs[i + 1];
      const common = dx + dxNext;
      c1s.push((3 * common) / ((common + dxNext) / m + (common + dx) / mNext));
    }
  }
  c1s.push(ms[ms.length - 1]);

  // Precompute cubic coefficients
  const c2s: number[] = [];
  const c3s: number[] = [];
  for (let i = 0; i < c1s.length - 1; i++) {
    const c1 = c1s[i];
    const m = ms[i];
    const invDx = 1 / dxs[i];
    const common = c1 + c1s[i + 1] - m - m;
    c2s.push((m - c1 - common) * invDx);
    c3s.push(common * invDx * invDx);
  }

  // Evaluate LUT across 0..255
  let seg = 0;
  for (let x = 0; x < 256; x++) {
    while (seg < n - 2 && x > xs[seg + 1]) {
      seg++;
    }
    if (x <= xs[0]) {
      lut[x] = Math.max(0, Math.min(255, Math.round(ys[0])));
      continue;
    }
    if (x >= xs[n - 1]) {
      lut[x] = Math.max(0, Math.min(255, Math.round(ys[n - 1])));
      continue;
    }
    const diff = x - xs[seg];
    const val =
      ys[seg] + diff * (c1s[seg] + diff * (c2s[seg] + diff * c3s[seg]));
    lut[x] = Math.max(0, Math.min(255, Math.round(val)));
  }

  return lut;
};

export interface CombinedCurveLuts {
  hasCurves: boolean;
  rgbLut: Uint8Array;
  rLut: Uint8Array;
  gLut: Uint8Array;
  bLut: Uint8Array;
  finalR: Uint8Array;
  finalG: Uint8Array;
  finalB: Uint8Array;
}

export const buildCombinedCurveLuts = (
  curves?: LukisCurvesConfig | null
): CombinedCurveLuts => {
  const rgbLut = buildChannelLut(curves?.rgb);
  const rLut = buildChannelLut(curves?.red);
  const gLut = buildChannelLut(curves?.green);
  const bLut = buildChannelLut(curves?.blue);

  const finalR = new Uint8Array(256);
  const finalG = new Uint8Array(256);
  const finalB = new Uint8Array(256);

  for (let i = 0; i < 256; i++) {
    finalR[i] = rgbLut[rLut[i]];
    finalG[i] = rgbLut[gLut[i]];
    finalB[i] = rgbLut[bLut[i]];
  }

  return {
    hasCurves: hasActiveCurves(curves),
    rgbLut,
    rLut,
    gLut,
    bLut,
    finalR,
    finalG,
    finalB,
  };
};

export interface CanvasHistogramData {
  luma: number[];
  red: number[];
  green: number[];
  blue: number[];
  totalSamples: number;
}

export const EMPTY_HISTOGRAM: CanvasHistogramData = {
  luma: new Array(256).fill(0),
  red: new Array(256).fill(0),
  green: new Array(256).fill(0),
  blue: new Array(256).fill(0),
  totalSamples: 0,
};

/**
 * Computes fast 256-bin grayscale + R/G/B histograms from a source canvas.
 * Subsamples large canvases cleanly so computation takes < 2ms.
 */
export const computeCanvasHistogram = (
  canvas: HTMLCanvasElement | null
): CanvasHistogramData => {
  if (!canvas || canvas.width < 1 || canvas.height < 1) {
    return EMPTY_HISTOGRAM;
  }
  try {
    const w = canvas.width;
    const h = canvas.height;
    const maxDim = 256;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const sw = Math.max(1, Math.round(w * scale));
    const sh = Math.max(1, Math.round(h * scale));

    let data: Uint8ClampedArray | null = null;
    if (scale === 1) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        data = ctx.getImageData(0, 0, w, h).data;
      }
    } else {
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = sw;
      sampleCanvas.height = sh;
      const sCtx = sampleCanvas.getContext('2d');
      if (sCtx) {
        sCtx.drawImage(canvas, 0, 0, sw, sh);
        data = sCtx.getImageData(0, 0, sw, sh).data;
      }
      sampleCanvas.width = 0;
      sampleCanvas.height = 0;
    }

    if (!data) return EMPTY_HISTOGRAM;

    const luma = new Array(256).fill(0);
    const red = new Array(256).fill(0);
    const green = new Array(256).fill(0);
    const blue = new Array(256).fill(0);
    let totalSamples = 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 8) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = Math.max(
        0,
        Math.min(255, Math.round(0.299 * r + 0.587 * g + 0.114 * b))
      );
      luma[lum]++;
      red[r]++;
      green[g]++;
      blue[b]++;
      totalSamples++;
    }

    return { luma, red, green, blue, totalSamples };
  } catch {
    return EMPTY_HISTOGRAM;
  }
};

/**
 * Generates balanced Auto-Contrast curve control points for a channel based on its histogram.
 * Gently stretches shadow & highlight percentiles (~0.6%..99.4%) and nudges midtone balance.
 */
export const computeAutoCurvePoints = (
  histogram: CanvasHistogramData,
  channel: LukisCurveChannel
): LukisCurvePoint[] => {
  const bins =
    channel === 'red'
      ? histogram.red
      : channel === 'green'
      ? histogram.green
      : channel === 'blue'
      ? histogram.blue
      : histogram.luma;

  const total = histogram.totalSamples;
  if (!total || total < 10) {
    return cloneCurvePoints(CURVE_PRESETS[1].points); // Subtle S-curve fallback for empty/uniform layer
  }

  const lowTarget = total * 0.008;
  const midTarget = total * 0.5;
  const highTarget = total * 0.992;

  let accum = 0;
  let blackIn = 0;
  let midIn = 128;
  let whiteIn = 255;
  let foundLow = false;
  let foundMid = false;

  for (let i = 0; i < 256; i++) {
    accum += bins[i];
    if (!foundLow && accum >= lowTarget) {
      blackIn = i;
      foundLow = true;
    }
    if (!foundMid && accum >= midTarget) {
      midIn = i;
      foundMid = true;
    }
    if (accum >= highTarget) {
      whiteIn = i;
      break;
    }
  }

  // Clamp gently so we don't over-clip well-exposed images
  const shadowStretch = Math.min(48, Math.max(0, blackIn));
  const highlightStretch = Math.max(207, Math.min(255, whiteIn));

  const points: LukisCurvePoint[] = [];

  if (shadowStretch > 6) {
    points.push({ x: 0, y: 0 });
    points.push({
      x: Math.max(12, Math.min(72, Math.round(shadowStretch * 0.85))),
      y: 8,
    });
  } else {
    points.push({ x: 0, y: 0 });
    points.push({ x: 48, y: 40 });
  }

  // Gentle midtone S-balance toward perceptual center 128
  const clampedMidX = Math.max(88, Math.min(168, midIn));
  const midShift = Math.round((128 - clampedMidX) * 0.25);
  const midOut = Math.max(96, Math.min(164, clampedMidX + midShift + 2));
  points.push({ x: clampedMidX, y: midOut });

  if (highlightStretch < 249) {
    points.push({
      x: Math.min(243, Math.max(184, Math.round(255 - (255 - highlightStretch) * 0.85))),
      y: 247,
    });
    points.push({ x: 255, y: 255 });
  } else {
    points.push({ x: 204, y: 214 });
    points.push({ x: 255, y: 255 });
  }

  return cloneCurvePoints(points);
};
