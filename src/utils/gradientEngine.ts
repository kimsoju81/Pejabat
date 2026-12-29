import {
  LukisGradientConfig,
  LukisGradientStop,
  LukisGradientStyle,
} from '../types/pejabat';

export interface LukisGradientPresetDef {
  id: string;
  label: string;
  config: LukisGradientConfig;
}

export const DEFAULT_GRADIENT_CONFIG: LukisGradientConfig = {
  style: 'linear',
  angle: 135,
  scale: 100,
  reverse: false,
  repeating: false,
  stops: [
    { id: 'stop-1', position: 0, color: '#7C3AED', opacity: 100 },
    { id: 'stop-2', position: 100, color: '#EC4899', opacity: 100 },
  ],
};

export const LUKIS_GRADIENT_PRESETS: LukisGradientPresetDef[] = [
  {
    id: 'topeng-lutsinar',
    label: 'Topeng Lutsinar',
    config: {
      style: 'linear',
      angle: 180,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'tl-1', position: 0, color: '#000000', opacity: 100 },
        { id: 'tl-2', position: 100, color: '#000000', opacity: 0 },
      ],
    },
  },
  {
    id: 'putih-hitam',
    label: 'Putih ke Hitam',
    config: {
      style: 'linear',
      angle: 90,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'ph-1', position: 0, color: '#FFFFFF', opacity: 100 },
        { id: 'ph-2', position: 100, color: '#000000', opacity: 100 },
      ],
    },
  },
  {
    id: 'cahaya-bulatan',
    label: 'Cahaya Bulatan',
    config: {
      style: 'radial',
      angle: 0,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'cb-1', position: 0, color: '#FFFFFF', opacity: 100 },
        { id: 'cb-2', position: 65, color: '#FFFFFF', opacity: 35 },
        { id: 'cb-3', position: 100, color: '#FFFFFF', opacity: 0 },
      ],
    },
  },
  {
    id: 'langit-senja',
    label: 'Langit Senja',
    config: {
      style: 'linear',
      angle: 165,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'ls-1', position: 0, color: '#FF7A18', opacity: 100 },
        { id: 'ls-2', position: 52, color: '#AF002D', opacity: 100 },
        { id: 'ls-3', position: 100, color: '#581C87', opacity: 100 },
      ],
    },
  },
  {
    id: 'lautan',
    label: 'Lautan',
    config: {
      style: 'linear',
      angle: 180,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'la-1', position: 0, color: '#38BDF8', opacity: 100 },
        { id: 'la-2', position: 48, color: '#0284C7', opacity: 100 },
        { id: 'la-3', position: 100, color: '#1E3A8A', opacity: 100 },
      ],
    },
  },
  {
    id: 'neon',
    label: 'Neon',
    config: {
      style: 'linear',
      angle: 135,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'ne-1', position: 0, color: '#FF2E93', opacity: 100 },
        { id: 'ne-2', position: 50, color: '#9333EA', opacity: 100 },
        { id: 'ne-3', position: 100, color: '#06B6D4', opacity: 100 },
      ],
    },
  },
  {
    id: 'pelangi',
    label: 'Pelangi',
    config: {
      style: 'linear',
      angle: 90,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'pe-1', position: 0, color: '#EF4444', opacity: 100 },
        { id: 'pe-2', position: 25, color: '#F59E0B', opacity: 100 },
        { id: 'pe-3', position: 50, color: '#10B981', opacity: 100 },
        { id: 'pe-4', position: 75, color: '#3B82F6', opacity: 100 },
        { id: 'pe-5', position: 100, color: '#8B5CF6', opacity: 100 },
      ],
    },
  },
  {
    id: 'emas-metalik',
    label: 'Emas / Metalik',
    config: {
      style: 'linear',
      angle: 120,
      scale: 100,
      reverse: false,
      repeating: false,
      stops: [
        { id: 'em-1', position: 0, color: '#451A03', opacity: 100 },
        { id: 'em-2', position: 32, color: '#D97706', opacity: 100 },
        { id: 'em-3', position: 54, color: '#FFFBEB', opacity: 100 },
        { id: 'em-4', position: 78, color: '#F59E0B', opacity: 100 },
        { id: 'em-5', position: 100, color: '#78350F', opacity: 100 },
      ],
    },
  },
  {
    id: 'jalur',
    label: 'Jalur',
    config: {
      style: 'linear',
      angle: 45,
      scale: 35,
      reverse: false,
      repeating: true,
      stops: [
        { id: 'ja-1', position: 0, color: '#7C3AED', opacity: 100 },
        { id: 'ja-2', position: 48, color: '#7C3AED', opacity: 100 },
        { id: 'ja-3', position: 52, color: '#FFFFFF', opacity: 100 },
        { id: 'ja-4', position: 100, color: '#FFFFFF', opacity: 100 },
      ],
    },
  },
];

export const parseHexColorRgb = (
  hex: string
): { r: number; g: number; b: number } => {
  const clean = (hex || '#000000').trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  } else if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 0, g: 0, b: 0 };
};

export const normalizeGradientStops = (
  stops: LukisGradientStop[],
  reverse = false
): LukisGradientStop[] => {
  const safe =
    stops && stops.length > 0
      ? stops
      : DEFAULT_GRADIENT_CONFIG.stops;
  const mapped = safe.map((s, idx) => ({
    id: s.id || `stop-${idx}`,
    position: Math.max(
      0,
      Math.min(100, reverse ? 100 - s.position : s.position)
    ),
    color: s.color || '#000000',
    opacity: Math.max(0, Math.min(100, s.opacity ?? 100)),
  }));
  return mapped.sort((a, b) => a.position - b.position);
};

export const sampleGradientRgbaAt = (
  sortedStops: Array<{ pos: number; r: number; g: number; b: number; a: number }>,
  tRaw: number
): { r: number; g: number; b: number; a: number } => {
  if (sortedStops.length === 0) return { r: 0, g: 0, b: 0, a: 255 };
  if (sortedStops.length === 1) return sortedStops[0];
  const t = Math.max(0, Math.min(1, tRaw));
  if (t <= sortedStops[0].pos) return sortedStops[0];
  const last = sortedStops[sortedStops.length - 1];
  if (t >= last.pos) return last;

  for (let i = 0; i < sortedStops.length - 1; i++) {
    const a = sortedStops[i];
    const b = sortedStops[i + 1];
    if (t >= a.pos && t <= b.pos) {
      const span = Math.max(1e-5, b.pos - a.pos);
      const mix = (t - a.pos) / span;
      return {
        r: Math.round(a.r + (b.r - a.r) * mix),
        g: Math.round(a.g + (b.g - a.g) * mix),
        b: Math.round(a.b + (b.b - a.b) * mix),
        a: Math.round(a.a + (b.a - a.a) * mix),
      };
    }
  }
  return last;
};

export const sampleColorFromConfigAt = (
  config: LukisGradientConfig,
  posPct: number
): { color: string; opacity: number } => {
  const norm = normalizeGradientStops(config.stops, false).map((s) => {
    const rgb = parseHexColorRgb(s.color);
    return {
      pos: s.position / 100,
      r: rgb.r,
      g: rgb.g,
      b: rgb.b,
      a: (s.opacity / 100) * 255,
    };
  });
  const rgba = sampleGradientRgbaAt(norm, posPct / 100);
  const hex =
    '#' +
    [rgba.r, rgba.g, rgba.b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  return {
    color: hex,
    opacity: Math.round((rgba.a / 255) * 100),
  };
};

export const buildGradientCssString = (
  config: LukisGradientConfig,
  forceLinearPreview = false
): string => {
  const ordered = normalizeGradientStops(config.stops, Boolean(config.reverse));
  const stopParts = ordered.map((s) => {
    const { r, g, b } = parseHexColorRgb(s.color);
    const alpha = Math.max(0, Math.min(1, s.opacity / 100));
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)}) ${s.position}%`;
  });

  if (forceLinearPreview) {
    return `linear-gradient(90deg, ${stopParts.join(', ')})`;
  }

  const style: LukisGradientStyle = config.style || 'linear';
  const angle = Math.round(config.angle ?? 135);
  const scale = Math.max(10, Math.min(200, config.scale ?? 100));
  const repeating = Boolean(config.repeating);

  if (style === 'radial') {
    if (repeating) {
      const limit = Math.max(8, Math.round(scale * 0.5));
      const repParts = ordered.map((s) => {
        const { r, g, b } = parseHexColorRgb(s.color);
        const alpha = Math.max(0, Math.min(1, s.opacity / 100));
        return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)}) ${Math.round(
          (s.position / 100) * limit
        )}%`;
      });
      return `repeating-radial-gradient(circle at center, ${repParts.join(', ')})`;
    }
    return `radial-gradient(circle at center, ${stopParts.join(', ')})`;
  }

  if (style === 'conic') {
    return `conic-gradient(from ${angle}deg at center, ${stopParts.join(', ')})`;
  }

  if (style === 'reflected') {
    const mirrored = [
      ...ordered.map((s) => {
        const { r, g, b } = parseHexColorRgb(s.color);
        const alpha = Math.max(0, Math.min(1, s.opacity / 100));
        return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)}) ${Math.round(
          50 - (s.position / 2)
        )}%`;
      }).reverse(),
      ...ordered.map((s) => {
        const { r, g, b } = parseHexColorRgb(s.color);
        const alpha = Math.max(0, Math.min(1, s.opacity / 100));
        return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)}) ${Math.round(
          50 + s.position / 2
        )}%`;
      }),
    ];
    return `linear-gradient(${angle}deg, ${mirrored.join(', ')})`;
  }

  if (repeating) {
    const spanPx = Math.max(8, Math.round((scale / 100) * 60));
    const repParts = ordered.map((s) => {
      const { r, g, b } = parseHexColorRgb(s.color);
      const alpha = Math.max(0, Math.min(1, s.opacity / 100));
      return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)}) ${Math.round(
        (s.position / 100) * spanPx
      )}px`;
    });
    return `repeating-linear-gradient(${angle}deg, ${repParts.join(', ')})`;
  }

  return `linear-gradient(${angle}deg, ${stopParts.join(', ')})`;
};

export const renderGradientToCanvas = (
  targetCanvas: HTMLCanvasElement,
  config: LukisGradientConfig
) => {
  const w = Math.max(1, targetCanvas.width);
  const h = Math.max(1, targetCanvas.height);
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  const LUT_SIZE = 512;
  const ordered = normalizeGradientStops(config.stops, Boolean(config.reverse)).map(
    (s) => {
      const rgb = parseHexColorRgb(s.color);
      return {
        pos: s.position / 100,
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
        a: Math.round((s.opacity / 100) * 255),
      };
    }
  );

  const lutR = new Uint8ClampedArray(LUT_SIZE);
  const lutG = new Uint8ClampedArray(LUT_SIZE);
  const lutB = new Uint8ClampedArray(LUT_SIZE);
  const lutA = new Uint8ClampedArray(LUT_SIZE);
  for (let i = 0; i < LUT_SIZE; i++) {
    const sample = sampleGradientRgbaAt(ordered, i / (LUT_SIZE - 1));
    lutR[i] = sample.r;
    lutG[i] = sample.g;
    lutB[i] = sample.b;
    lutA[i] = sample.a;
  }

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;

  const style: LukisGradientStyle = config.style || 'linear';
  const scaleFactor = Math.max(0.1, Math.min(2.0, (config.scale ?? 100) / 100));
  const repeating = Boolean(config.repeating);

  const hasCustomVec =
    typeof config.startX === 'number' &&
    typeof config.startY === 'number' &&
    typeof config.endX === 'number' &&
    typeof config.endY === 'number' &&
    Math.hypot(
      (config.endX - config.startX) * w,
      (config.endY - config.startY) * h
    ) >= 6;

  // Compute CSS-angle-aligned unit vector (0deg = up, 90deg = right, 180deg = down)
  const rad = ((config.angle ?? 135) * Math.PI) / 180;
  let ux = Math.sin(rad);
  let uy = -Math.cos(rad);

  let ox = w * 0.5;
  let oy = h * 0.5;
  let span = Math.max(
    1,
    (Math.abs(ux) * w + Math.abs(uy) * h) * scaleFactor
  );
  let sx = ox - (ux * span) / 2;
  let sy = oy - (uy * span) / 2;
  let radiusSpan = Math.max(1, (Math.hypot(w, h) * 0.5) * scaleFactor);

  if (hasCustomVec) {
    const p0x = config.startX! * w;
    const p0y = config.startY! * h;
    const p1x = config.endX! * w;
    const p1y = config.endY! * h;
    const vx = p1x - p0x;
    const vy = p1y - p0y;
    const vLen = Math.max(1, Math.hypot(vx, vy));
    ux = vx / vLen;
    uy = vy / vLen;
    sx = p0x;
    sy = p0y;
    ox = p0x;
    oy = p0y;
    span = vLen * scaleFactor;
    radiusSpan = span;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let t = 0;

      if (style === 'linear') {
        t = ((x - sx) * ux + (y - sy) * uy) / Math.max(1, span);
      } else if (style === 'reflected') {
        const half = Math.max(1, span * 0.5);
        t = Math.abs(((x - ox) * ux + (y - oy) * uy) / half);
      } else if (style === 'radial') {
        const dist = Math.hypot(x - ox, y - oy);
        t = dist / Math.max(1, radiusSpan);
      } else if (style === 'diamond') {
        const dx = x - ox;
        const dy = y - oy;
        const rx = dx * ux + dy * uy;
        const ry = -dx * uy + dy * ux;
        t = (Math.abs(rx) + Math.abs(ry)) / Math.max(1, radiusSpan);
      } else if (style === 'conic') {
        let ang = Math.atan2(x - ox, -(y - oy));
        if (ang < 0) ang += Math.PI * 2;
        const startOffset = (((config.angle ?? 0) % 360 + 360) % 360) * (Math.PI / 180);
        let rel = ang - startOffset;
        if (rel < 0) rel += Math.PI * 2;
        t = rel / (Math.PI * 2);
        if (repeating) {
          t = t / Math.max(0.1, scaleFactor);
        }
      }

      if (repeating) {
        t = t - Math.floor(t);
      } else {
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
      }

      const lutIdx = Math.min(LUT_SIZE - 1, Math.max(0, Math.round(t * (LUT_SIZE - 1))));
      const p = (y * w + x) * 4;
      data[p] = lutR[lutIdx];
      data[p + 1] = lutG[lutIdx];
      data[p + 2] = lutB[lutIdx];
      data[p + 3] = lutA[lutIdx];
    }
  }

  ctx.putImageData(imgData, 0, 0);
};

export const renderGradientShapeFillDataUrl = (
  config: LukisGradientConfig,
  widthPx = 220,
  heightPx = 220
): string => {
  if (typeof document === 'undefined') return '';
  const maxDim = 260;
  const aspect = Math.max(0.1, widthPx) / Math.max(1, heightPx);
  const w =
    aspect >= 1
      ? Math.max(48, Math.min(maxDim, Math.round(widthPx)))
      : Math.max(48, Math.round(Math.min(maxDim, Math.round(heightPx)) * aspect));
  const h =
    aspect >= 1
      ? Math.max(48, Math.round(w / aspect))
      : Math.max(48, Math.min(maxDim, Math.round(heightPx)));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  renderGradientToCanvas(canvas, config);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
};
