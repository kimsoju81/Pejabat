// Dedicated Text Layer Style, Template, Font & Animation Engine for Modul Layar

export type LayarTextAnimInType =
  | 'none'
  | 'fade'
  | 'typewriter'
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'sequential-drop'
  | 'gradual-reveal'
  | 'roll-in'
  | 'spin-zoom'
  | 'soft-flash'
  | 'glow-type-in';

export type LayarTextAnimOutType =
  | 'none'
  | 'fade'
  | 'typewriter'
  | 'slide-up'
  | 'slide-down'
  | 'slide-left'
  | 'slide-right'
  | 'roll-out'
  | 'spin-zoom'
  | 'soft-flash';

export type LayarTextAnimLoopType =
  | 'none'
  | 'wave'
  | 'pulse'
  | 'bounce'
  | 'soft-flash';

export interface LayarTextAnimationConfig {
  in: { type: LayarTextAnimInType; duration: number };
  out: { type: LayarTextAnimOutType; duration: number };
  loop: { type: LayarTextAnimLoopType; speed: number };
}

export type LayarTextAlign = 'left' | 'center' | 'right';

export interface LayarTextStyleConfig {
  fontFamily: string;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  fontSize: number; // Logical px in 640x220 text box coordinate space
  color: string;
  strokeEnabled: boolean;
  strokeColor: string;
  strokeWidth: number;
  shadowEnabled: boolean;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetY: number;
  bgEnabled: boolean;
  bgColor: string;
  bgOpacity: number; // 0..1
  bgRadius: number;
  align: LayarTextAlign;
  letterSpacing: number; // px
  lineHeight: number; // multiplier e.g. 1.18
  opacity: number; // 0..1
}

export const DEFAULT_TEXT_STYLE: LayarTextStyleConfig = {
  fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
  fontWeight: 800,
  fontStyle: 'normal',
  fontSize: 64,
  color: '#FFFFFF',
  strokeEnabled: true,
  strokeColor: '#0F172A',
  strokeWidth: 6,
  shadowEnabled: true,
  shadowColor: 'rgba(15,23,42,0.55)',
  shadowBlur: 12,
  shadowOffsetY: 5,
  bgEnabled: false,
  bgColor: '#7C3AED',
  bgOpacity: 0.9,
  bgRadius: 20,
  align: 'center',
  letterSpacing: 0,
  lineHeight: 1.18,
  opacity: 1,
};

export const DEFAULT_TEXT_ANIMATION: LayarTextAnimationConfig = {
  in: { type: 'none', duration: 0.6 },
  out: { type: 'none', duration: 0.5 },
  loop: { type: 'none', speed: 1.0 },
};

export function cloneTextStyle(style?: LayarTextStyleConfig): LayarTextStyleConfig | undefined {
  return style ? { ...style } : undefined;
}

export function cloneTextAnimation(
  anim?: LayarTextAnimationConfig
): LayarTextAnimationConfig | undefined {
  if (!anim) return undefined;
  return {
    in: { ...anim.in },
    out: { ...anim.out },
    loop: { ...anim.loop },
  };
}

export interface LayarTextFontOption {
  id: string;
  label: string;
  sample: string;
  fontFamily: string;
  fontWeight: number;
  fontStyle?: 'normal' | 'italic';
}

export const TEXT_FONTS: LayarTextFontOption[] = [
  {
    id: 'sans',
    label: 'Sans Moden',
    sample: 'Aa',
    fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
    fontWeight: 700,
  },
  {
    id: 'bold',
    label: 'Tebal Padat',
    sample: 'AA',
    fontFamily: '"Arial Black", "Helvetica Neue", sans-serif',
    fontWeight: 900,
  },
  {
    id: 'impact',
    label: 'Display / Tajuk',
    sample: 'Ab',
    fontFamily: 'Impact, "Arial Narrow", sans-serif',
    fontWeight: 900,
  },
  {
    id: 'serif',
    label: 'Serif Klasik',
    sample: 'Aa',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontWeight: 700,
  },
  {
    id: 'italic-serif',
    label: 'Serif Elegan',
    sample: 'Aa',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontWeight: 700,
    fontStyle: 'italic',
  },
  {
    id: 'handwriting',
    label: 'Tulisan Tangan',
    sample: 'Aa',
    fontFamily: '"Segoe Script", "Bradley Hand", "Brush Script MT", cursive',
    fontWeight: 700,
  },
  {
    id: 'rounded',
    label: 'Bulat Mesra',
    sample: 'Aa',
    fontFamily: '"Trebuchet MS", "Nunito", ui-rounded, sans-serif',
    fontWeight: 800,
  },
  {
    id: 'mono',
    label: 'Monospace',
    sample: '01',
    fontFamily: '"JetBrains Mono", "Courier New", monospace',
    fontWeight: 700,
  },
];

export interface LayarTextTemplate {
  id: string;
  label: string;
  category: string;
  sampleText: string;
  style: Partial<LayarTextStyleConfig>;
  animation?: Partial<LayarTextAnimationConfig>;
}

export const TEXT_TEMPLATES: LayarTextTemplate[] = [
  {
    id: 'tajuk-utama',
    label: 'Tajuk Utama',
    category: 'Tajuk',
    sampleText: 'TAJUK UTAMA',
    style: {
      fontFamily: '"Arial Black", "Helvetica Neue", sans-serif',
      fontWeight: 900,
      fontSize: 68,
      color: '#FFFFFF',
      strokeEnabled: true,
      strokeColor: '#4C1D95',
      strokeWidth: 7,
      shadowEnabled: true,
      shadowColor: 'rgba(76,29,149,0.55)',
      shadowBlur: 16,
      shadowOffsetY: 6,
      bgEnabled: false,
      align: 'center',
      letterSpacing: 1.5,
    },
    animation: {
      in: { type: 'spin-zoom', duration: 0.6 },
    },
  },
  {
    id: 'sari-kata-bersih',
    label: 'Sari Kata Bersih',
    category: 'Sari Kata',
    sampleText: 'Sari kata video',
    style: {
      fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      fontWeight: 700,
      fontSize: 48,
      color: '#FFFFFF',
      strokeEnabled: false,
      shadowEnabled: true,
      shadowColor: 'rgba(15,23,42,0.5)',
      shadowBlur: 8,
      shadowOffsetY: 3,
      bgEnabled: true,
      bgColor: '#0F172A',
      bgOpacity: 0.78,
      bgRadius: 16,
      align: 'center',
    },
    animation: {
      in: { type: 'fade', duration: 0.35 },
    },
  },
  {
    id: 'promosi-ungu',
    label: 'Promosi Ungu',
    category: 'Promosi',
    sampleText: 'DISKAUN 50%',
    style: {
      fontFamily: 'Impact, "Arial Narrow", sans-serif',
      fontWeight: 900,
      fontSize: 70,
      color: '#FEF08A',
      strokeEnabled: true,
      strokeColor: '#4C1D95',
      strokeWidth: 5,
      shadowEnabled: true,
      shadowColor: 'rgba(15,23,42,0.45)',
      shadowBlur: 10,
      shadowOffsetY: 4,
      bgEnabled: true,
      bgColor: '#7C3AED',
      bgOpacity: 0.96,
      bgRadius: 22,
      align: 'center',
      letterSpacing: 2,
    },
    animation: {
      in: { type: 'slide-up', duration: 0.45 },
      loop: { type: 'pulse', speed: 1.0 },
    },
  },
  {
    id: 'berita-ringkas',
    label: 'Berita Terkini',
    category: 'Berita',
    sampleText: 'BERITA TERKINI',
    style: {
      fontFamily: '"Arial Black", "Helvetica Neue", sans-serif',
      fontWeight: 900,
      fontSize: 52,
      color: '#FFFFFF',
      strokeEnabled: false,
      shadowEnabled: false,
      bgEnabled: true,
      bgColor: '#DC2626',
      bgOpacity: 0.95,
      bgRadius: 8,
      align: 'left',
      letterSpacing: 1.5,
    },
    animation: {
      in: { type: 'slide-right', duration: 0.45 },
    },
  },
  {
    id: 'label-minimal',
    label: 'Label Minimal',
    category: 'Minimal',
    sampleText: 'Edisi Khas 2026',
    style: {
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontWeight: 700,
      fontStyle: 'italic',
      fontSize: 52,
      color: '#1E293B',
      strokeEnabled: false,
      shadowEnabled: false,
      bgEnabled: true,
      bgColor: '#FFFFFF',
      bgOpacity: 0.92,
      bgRadius: 14,
      align: 'center',
      letterSpacing: 0.5,
    },
    animation: {
      in: { type: 'gradual-reveal', duration: 0.7 },
    },
  },
  {
    id: 'kuning-tegas',
    label: 'Kuning Tegas',
    category: 'Tajuk',
    sampleText: 'PERHATIAN!',
    style: {
      fontFamily: 'Impact, "Arial Narrow", sans-serif',
      fontWeight: 900,
      fontSize: 72,
      color: '#FACC15',
      strokeEnabled: true,
      strokeColor: '#0F172A',
      strokeWidth: 9,
      shadowEnabled: true,
      shadowColor: 'rgba(15,23,42,0.75)',
      shadowBlur: 10,
      shadowOffsetY: 6,
      bgEnabled: false,
      align: 'center',
      letterSpacing: 1.5,
    },
    animation: {
      in: { type: 'sequential-drop', duration: 0.75 },
    },
  },
  {
    id: 'nota-pastel',
    label: 'Nota Pastel',
    category: 'Sari Kata',
    sampleText: 'Tip Pantas Hari Ini',
    style: {
      fontFamily: '"Trebuchet MS", "Nunito", ui-rounded, sans-serif',
      fontWeight: 800,
      fontSize: 48,
      color: '#4C1D95',
      strokeEnabled: false,
      shadowEnabled: true,
      shadowColor: 'rgba(124,58,237,0.18)',
      shadowBlur: 10,
      shadowOffsetY: 4,
      bgEnabled: true,
      bgColor: '#EDE9FE',
      bgOpacity: 0.95,
      bgRadius: 24,
      align: 'center',
    },
    animation: {
      in: { type: 'typewriter', duration: 0.9 },
    },
  },
  {
    id: 'neon-malam',
    label: 'Neon Glow',
    category: 'Promosi',
    sampleText: 'MALAM KREATIF',
    style: {
      fontFamily: '"Arial Black", "Helvetica Neue", sans-serif',
      fontWeight: 900,
      fontSize: 60,
      color: '#F5D0FE',
      strokeEnabled: true,
      strokeColor: '#A855F7',
      strokeWidth: 5,
      shadowEnabled: true,
      shadowColor: '#C084FC',
      shadowBlur: 24,
      shadowOffsetY: 0,
      bgEnabled: false,
      align: 'center',
      letterSpacing: 2,
    },
    animation: {
      in: { type: 'glow-type-in', duration: 0.9 },
      loop: { type: 'soft-flash', speed: 1.0 },
    },
  },
];

export const TEXT_ANIM_IN_PRESETS: Array<{
  type: LayarTextAnimInType;
  label: string;
  short: string;
}> = [
  { type: 'none', label: 'Tiada', short: 'Tiada' },
  { type: 'fade', label: 'Pudar Masuk', short: 'Pudar' },
  { type: 'typewriter', label: 'Taip / Typewriter', short: 'Taip' },
  { type: 'slide-up', label: 'Gelongsor Atas', short: 'Atas' },
  { type: 'slide-down', label: 'Gelongsor Bawah', short: 'Bawah' },
  { type: 'slide-left', label: 'Gelongsor Kiri', short: 'Kiri' },
  { type: 'slide-right', label: 'Gelongsor Kanan', short: 'Kanan' },
  { type: 'sequential-drop', label: 'Jatuh Berurutan', short: 'Jatuh' },
  { type: 'gradual-reveal', label: 'Muncul Berperingkat', short: 'Muncul' },
  { type: 'roll-in', label: 'Golek Masuk', short: 'Golek' },
  { type: 'spin-zoom', label: 'Putar & Zum', short: 'Putar' },
  { type: 'soft-flash', label: 'Kilat Lembut', short: 'Kilat' },
  { type: 'glow-type-in', label: 'Cahaya Taip', short: 'Cahaya' },
];

export const TEXT_ANIM_OUT_PRESETS: Array<{
  type: LayarTextAnimOutType;
  label: string;
  short: string;
}> = [
  { type: 'none', label: 'Tiada', short: 'Tiada' },
  { type: 'fade', label: 'Pudar Keluar', short: 'Pudar' },
  { type: 'typewriter', label: 'Padam Taip', short: 'Taip' },
  { type: 'slide-up', label: 'Gelongsor Atas', short: 'Atas' },
  { type: 'slide-down', label: 'Gelongsor Bawah', short: 'Bawah' },
  { type: 'slide-left', label: 'Gelongsor Kiri', short: 'Kiri' },
  { type: 'slide-right', label: 'Gelongsor Kanan', short: 'Kanan' },
  { type: 'roll-out', label: 'Golek Keluar', short: 'Golek' },
  { type: 'spin-zoom', label: 'Putar & Kecil', short: 'Putar' },
  { type: 'soft-flash', label: 'Kilat Keluar', short: 'Kilat' },
];

export const TEXT_ANIM_LOOP_PRESETS: Array<{
  type: LayarTextAnimLoopType;
  label: string;
  short: string;
}> = [
  { type: 'none', label: 'Tiada', short: 'Tiada' },
  { type: 'wave', label: 'Ombak Teks', short: 'Ombak' },
  { type: 'pulse', label: 'Denyut / Pulse', short: 'Denyut' },
  { type: 'bounce', label: 'Lantun / Bounce', short: 'Lantun' },
  { type: 'soft-flash', label: 'Kilat Lembut', short: 'Kilat' },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const k = 1 - clamp01(t);
  return 1 - k * k * k;
}

function easeInCubic(t: number): number {
  const k = clamp01(t);
  return k * k * k;
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export interface TextAnimEnvelope {
  opacityMult: number;
  offsetXNorm: number; // relative to text box width
  offsetYNorm: number; // relative to text box height
  scaleMult: number;
  rotationRad: number;
  wipeProgress: number; // 0..1 left-to-right clip reveal
  glowBoost: number; // 0..1
  wavePhase: number;
  inProgress: number; // 0..1 (1 when finished)
  outProgress: number; // 0..1 (0 before out starts, 1 at end)
  activeIn: LayarTextAnimInType;
  activeOut: LayarTextAnimOutType;
  activeLoop: LayarTextAnimLoopType;
  timeInClip: number;
  loopSpeed: number;
}

export function computeTextAnimEnvelope(
  anim: LayarTextAnimationConfig | undefined,
  timeInClip: number,
  clipDuration: number
): TextAnimEnvelope {
  const cfg = anim || DEFAULT_TEXT_ANIMATION;
  const safeDur = Math.max(0.25, clipDuration);
  const t = Math.max(0, Math.min(safeDur, timeInClip));
  const inDur = Math.min(Math.max(0.15, cfg.in.duration || 0.6), safeDur * 0.75);
  const outDur = Math.min(Math.max(0.15, cfg.out.duration || 0.5), safeDur * 0.75);
  const loopSpeed = Math.max(0.3, Math.min(3, cfg.loop.speed || 1));

  let opacityMult = 1;
  let offsetXNorm = 0;
  let offsetYNorm = 0;
  let scaleMult = 1;
  let rotationRad = 0;
  let wipeProgress = 1;
  let glowBoost = 0;

  const inProgress = cfg.in.type === 'none' ? 1 : clamp01(t / inDur);
  const outStart = safeDur - outDur;
  const outProgress =
    cfg.out.type === 'none' || t < outStart ? 0 : clamp01((t - outStart) / outDur);

  // IN phase
  if (cfg.in.type !== 'none' && inProgress < 1) {
    const e = easeOutCubic(inProgress);
    switch (cfg.in.type) {
      case 'fade':
        opacityMult *= e;
        break;
      case 'typewriter':
        wipeProgress = Math.min(wipeProgress, inProgress);
        break;
      case 'slide-up':
        offsetYNorm += (1 - e) * 0.85;
        opacityMult *= Math.min(1, inProgress * 1.4);
        break;
      case 'slide-down':
        offsetYNorm -= (1 - e) * 0.85;
        opacityMult *= Math.min(1, inProgress * 1.4);
        break;
      case 'slide-left':
        offsetXNorm += (1 - e) * 0.65;
        opacityMult *= Math.min(1, inProgress * 1.4);
        break;
      case 'slide-right':
        offsetXNorm -= (1 - e) * 0.65;
        opacityMult *= Math.min(1, inProgress * 1.4);
        break;
      case 'sequential-drop':
        // Whole-envelope mild cue (per-character drop handled inside renderTextLayerOnCanvas)
        offsetYNorm -= (1 - e) * 0.14;
        opacityMult *= Math.min(1, inProgress * 1.8);
        break;
      case 'gradual-reveal':
        wipeProgress = Math.min(wipeProgress, e);
        opacityMult *= 0.25 + 0.75 * e;
        break;
      case 'roll-in':
        offsetXNorm -= (1 - e) * 0.55;
        rotationRad -= (1 - e) * 0.42;
        opacityMult *= Math.min(1, inProgress * 1.6);
        break;
      case 'spin-zoom': {
        const eb = easeOutBack(inProgress);
        scaleMult *= Math.max(0.05, 0.25 + 0.75 * eb);
        rotationRad -= (1 - e) * Math.PI * 0.45;
        opacityMult *= Math.min(1, inProgress * 2.0);
        break;
      }
      case 'soft-flash': {
        const pulse = Math.abs(Math.sin(inProgress * Math.PI * 2.5));
        opacityMult *= Math.min(1, e * (0.55 + 0.65 * pulse));
        glowBoost = Math.max(glowBoost, (1 - inProgress) * 0.9);
        break;
      }
      case 'glow-type-in':
        wipeProgress = Math.min(wipeProgress, inProgress);
        glowBoost = Math.max(glowBoost, 0.45 + 0.55 * (1 - inProgress));
        break;
    }
  }

  // OUT phase
  if (cfg.out.type !== 'none' && outProgress > 0) {
    const eo = easeInCubic(outProgress);
    const rem = 1 - eo;
    switch (cfg.out.type) {
      case 'fade':
        opacityMult *= rem;
        break;
      case 'typewriter':
        wipeProgress = Math.min(wipeProgress, 1 - outProgress);
        break;
      case 'slide-up':
        offsetYNorm -= eo * 0.85;
        opacityMult *= rem;
        break;
      case 'slide-down':
        offsetYNorm += eo * 0.85;
        opacityMult *= rem;
        break;
      case 'slide-left':
        offsetXNorm -= eo * 0.65;
        opacityMult *= rem;
        break;
      case 'slide-right':
        offsetXNorm += eo * 0.65;
        opacityMult *= rem;
        break;
      case 'roll-out':
        offsetXNorm += eo * 0.55;
        rotationRad += eo * 0.42;
        opacityMult *= rem;
        break;
      case 'spin-zoom':
        scaleMult *= Math.max(0.04, 1 - eo * 0.88);
        rotationRad += eo * Math.PI * 0.45;
        opacityMult *= rem;
        break;
      case 'soft-flash': {
        const pulse = Math.abs(Math.sin(outProgress * Math.PI * 2.5));
        opacityMult *= Math.max(0, rem * (0.5 + 0.7 * pulse));
        glowBoost = Math.max(glowBoost, outProgress * 0.85);
        break;
      }
    }
  }

  // LOOP phase
  const wavePhase = t * loopSpeed * Math.PI * 2;
  if (cfg.loop.type !== 'none') {
    switch (cfg.loop.type) {
      case 'wave':
        // mild envelope tilt for TextArt SVG layers; plain text does true per-char sine wave
        offsetYNorm += Math.sin(wavePhase * 0.85) * 0.045;
        rotationRad += Math.cos(wavePhase * 0.85) * 0.025;
        break;
      case 'pulse':
        scaleMult *= 1 + Math.sin(wavePhase) * 0.065;
        break;
      case 'bounce':
        offsetYNorm -= Math.abs(Math.sin(wavePhase * 0.9)) * 0.14;
        break;
      case 'soft-flash':
        opacityMult *= 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(wavePhase * 1.15));
        glowBoost = Math.max(glowBoost, 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(wavePhase * 1.15)));
        break;
    }
  }

  return {
    opacityMult: clamp01(opacityMult),
    offsetXNorm,
    offsetYNorm,
    scaleMult,
    rotationRad,
    wipeProgress: clamp01(wipeProgress),
    glowBoost: clamp01(glowBoost),
    wavePhase,
    inProgress,
    outProgress,
    activeIn: cfg.in.type,
    activeOut: cfg.out.type,
    activeLoop: cfg.loop.type,
    timeInClip: t,
    loopSpeed,
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r},${g},${b},${alpha})`;
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r},${g},${b},${alpha})`;
    }
  }
  return hex;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Renders a plain/template styled text layer directly onto Canvas 2D centered at (0,0)
 * within box dimensions (boxW x boxH), with TRUE per-character animations.
 */
export function renderTextLayerOnCanvas(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  styleInput: LayarTextStyleConfig | undefined,
  env: TextAnimEnvelope,
  boxW: number,
  boxH: number
) {
  const s: LayarTextStyleConfig = { ...DEFAULT_TEXT_STYLE, ...(styleInput || {}) };
  const text = (rawText || 'Teks Anda').replace(/\r/g, '');
  const lines = text.split('\n');
  // Coordinate scale relative to standard 640x220 box
  const scaleRatio = Math.min(boxW / 640, boxH / 220);
  const fontSize = Math.max(12, s.fontSize * scaleRatio);
  const letterSpacing = s.letterSpacing * scaleRatio;
  const lineH = fontSize * (s.lineHeight || 1.18);

  ctx.save();
  ctx.font = `${s.fontStyle} ${s.fontWeight} ${fontSize}px ${s.fontFamily}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  // Measure lines accurately with letterSpacing
  const lineMeta = lines.map((line) => {
    const chars = Array.from(line);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW =
      widths.reduce((acc, w) => acc + w, 0) +
      Math.max(0, chars.length - 1) * letterSpacing;
    return { chars, widths, totalW };
  });

  const maxLineW = Math.max(fontSize, ...lineMeta.map((l) => l.totalW));
  const totalH = lineMeta.length * lineH;
  const totalChars = Math.max(
    1,
    lineMeta.reduce((acc, l) => acc + l.chars.length, 0)
  );

  // Auto-fit if text overflows box slightly
  const fitScale = Math.min(
    1,
    (boxW * 0.94) / Math.max(1, maxLineW + (s.bgEnabled ? 48 * scaleRatio : 16 * scaleRatio)),
    (boxH * 0.92) / Math.max(1, totalH + (s.bgEnabled ? 30 * scaleRatio : 16 * scaleRatio))
  );

  ctx.scale(fitScale, fitScale);

  // Background pill/box behind entire text block
  if (s.bgEnabled) {
    const padX = 28 * scaleRatio;
    const padY = 16 * scaleRatio;
    const bgW = maxLineW + padX * 2;
    const bgH = totalH + padY * 2;
    ctx.save();
    ctx.globalAlpha = ctx.globalAlpha * s.bgOpacity * (s.opacity ?? 1);
    ctx.fillStyle = s.bgColor;
    drawRoundedRectPath(ctx, -bgW / 2, -bgH / 2, bgW, bgH, s.bgRadius * scaleRatio);
    ctx.fill();
    ctx.restore();
  }

  // Decide per-character animation modes
  const isCharTypewriterIn = env.activeIn === 'typewriter' && env.inProgress < 1;
  const isCharTypewriterOut = env.activeOut === 'typewriter' && env.outProgress > 0;
  const isGlowTypeIn = env.activeIn === 'glow-type-in' && env.inProgress < 1;
  const isSequentialDrop = env.activeIn === 'sequential-drop' && env.inProgress < 1;
  const isGradualReveal = env.activeIn === 'gradual-reveal' && env.inProgress < 1;
  const isWaveLoop = env.activeLoop === 'wave';

  const baseAlpha = ctx.globalAlpha * (s.opacity ?? 1);
  let globalCharIdx = 0;

  // Apply gentle horizontal clip if gradual-reveal without per-char override
  if (isGradualReveal) {
    ctx.save();
    const revealW = (maxLineW + 80 * scaleRatio) * easeOutCubic(env.inProgress);
    const leftEdge = -maxLineW / 2 - 40 * scaleRatio;
    ctx.beginPath();
    ctx.rect(leftEdge, -totalH, revealW, totalH * 2);
    ctx.clip();
  }

  const startY = -totalH / 2 + lineH / 2;

  lineMeta.forEach((lm, lineIdx) => {
    const lineY = startY + lineIdx * lineH;
    let cursorX = -lm.totalW / 2;
    if (s.align === 'left') cursorX = -maxLineW / 2;
    else if (s.align === 'right') cursorX = maxLineW / 2 - lm.totalW;

    lm.chars.forEach((ch, cIdx) => {
      const chW = lm.widths[cIdx];
      const cx = cursorX + chW / 2;
      const charIdx = globalCharIdx++;
      cursorX += chW + letterSpacing;

      if (ch === ' ') return;

      // Visibility & per-char offsets
      let chAlpha = 1;
      let chOffY = 0;
      let chScale = 1;
      let chRot = 0;
      let chGlow = env.glowBoost;

      if (isCharTypewriterIn) {
        const visibleCount = Math.floor(env.inProgress * totalChars + 0.999);
        if (charIdx >= visibleCount) return;
      }
      if (isCharTypewriterOut) {
        const visibleCount = Math.ceil((1 - env.outProgress) * totalChars);
        if (charIdx >= visibleCount) return;
      }
      if (isGlowTypeIn) {
        const span = 1 / Math.max(1, totalChars);
        const p = clamp01((env.inProgress - charIdx * span * 0.72) / Math.max(0.18, span * 2.2));
        if (p <= 0.01) return;
        chAlpha *= p;
        chGlow = Math.max(chGlow, (1 - p) * 1.4 + 0.3);
        chScale *= 0.85 + 0.15 * easeOutBack(p);
      }
      if (isSequentialDrop) {
        const stagger = totalChars > 1 ? (charIdx / (totalChars - 1)) * 0.55 : 0;
        const p = clamp01((env.inProgress - stagger) / Math.max(0.25, 1 - stagger * 0.75));
        if (p <= 0.001) return;
        const eb = easeOutBack(p);
        chOffY -= (1 - eb) * fontSize * 1.25;
        chAlpha *= Math.min(1, p * 2.2);
        chRot += (1 - easeOutCubic(p)) * ((charIdx % 2 === 0 ? -1 : 1) * 0.18);
      }
      if (isWaveLoop) {
        chOffY += Math.sin(env.wavePhase + charIdx * 0.52) * (fontSize * 0.16);
      }

      ctx.save();
      ctx.globalAlpha = clamp01(baseAlpha * chAlpha);
      ctx.translate(cx, lineY + chOffY);
      if (chRot !== 0) ctx.rotate(chRot);
      if (chScale !== 1) ctx.scale(chScale, chScale);

      // Shadow / glow pass
      if (chGlow > 0.05) {
        ctx.shadowColor = s.strokeEnabled ? s.strokeColor : '#C084FC';
        ctx.shadowBlur = Math.max(8, 26 * chGlow * scaleRatio);
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      } else if (s.shadowEnabled) {
        ctx.shadowColor = s.shadowColor;
        ctx.shadowBlur = s.shadowBlur * scaleRatio;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = s.shadowOffsetY * scaleRatio;
      } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }

      if (s.strokeEnabled && s.strokeWidth > 0) {
        ctx.strokeStyle = s.strokeColor;
        ctx.lineWidth = s.strokeWidth * scaleRatio;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(ch, -chW / 2, 0);
      }

      ctx.fillStyle = s.color;
      ctx.fillText(ch, -chW / 2, 0);
      ctx.restore();
    });
  });

  if (isGradualReveal) {
    ctx.restore();
  }

  // Optional subtle typewriter caret during active typing
  if ((isCharTypewriterIn || isGlowTypeIn) && Math.floor(env.timeInClip * 6) % 2 === 0) {
    const visibleCount = Math.min(totalChars, Math.floor(env.inProgress * totalChars + 0.999));
    let rem = visibleCount;
    for (let li = 0; li < lineMeta.length; li++) {
      const lm = lineMeta[li];
      if (rem <= lm.chars.length || li === lineMeta.length - 1) {
        let xStart = -lm.totalW / 2;
        if (s.align === 'left') xStart = -maxLineW / 2;
        else if (s.align === 'right') xStart = maxLineW / 2 - lm.totalW;
        const idx = Math.max(0, Math.min(lm.chars.length, rem));
        let caretX = xStart;
        for (let k = 0; k < idx; k++) caretX += lm.widths[k] + letterSpacing;
        const caretY = startY + li * lineH;
        ctx.save();
        ctx.globalAlpha = baseAlpha * 0.9;
        ctx.fillStyle = s.color;
        ctx.fillRect(caretX + 2 * scaleRatio, caretY - fontSize * 0.44, Math.max(2, 4 * scaleRatio), fontSize * 0.88);
        ctx.restore();
        break;
      }
      rem -= lm.chars.length;
    }
  }

  ctx.restore();
}

/**
 * Generates a crisp SVG data URL representing a plain/template styled text layer.
 * Used as the layer's `src` so drag/resize/rotate hit-testing, thumbnails, and fallback rendering always work.
 */
export function buildPlainTextDataUrl(
  rawText: string,
  styleInput?: LayarTextStyleConfig
): string {
  const s: LayarTextStyleConfig = { ...DEFAULT_TEXT_STYLE, ...(styleInput || {}) };
  const clean = (rawText || 'Teks Anda').trim() || 'Teks Anda';
  const lines = clean.split('\n').slice(0, 4);
  const esc = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const maxLen = Math.max(1, ...lines.map((l) => l.length));
  const autoFontSize =
    lines.length === 1
      ? Math.min(s.fontSize, Math.max(28, Math.floor(540 / Math.max(1, maxLen * 0.62))))
      : Math.min(s.fontSize, Math.max(26, Math.floor(170 / lines.length)));
  const lineH = autoFontSize * (s.lineHeight || 1.18);
  const startY = 110 - ((lines.length - 1) * lineH) / 2;
  const anchor = s.align === 'left' ? 'start' : s.align === 'right' ? 'end' : 'middle';
  const textX = s.align === 'left' ? 48 : s.align === 'right' ? 592 : 320;
  const strokeAttrs =
    s.strokeEnabled && s.strokeWidth > 0
      ? `stroke="${esc(s.strokeColor)}" stroke-width="${s.strokeWidth}" stroke-linejoin="round" paint-order="stroke fill"`
      : '';
  const bgEl = s.bgEnabled
    ? `<rect x="28" y="${Math.max(8, startY - autoFontSize * 0.78)}" width="584" height="${Math.min(
        204,
        lines.length * lineH + autoFontSize * 0.56
      )}" rx="${s.bgRadius}" fill="${esc(hexToRgba(s.bgColor, s.bgOpacity))}"/>`
    : '';
  const fontAttr = esc(s.fontFamily);
  const textEls = lines
    .map(
      (line, idx) =>
        `<text x="${textX}" y="${startY + idx * lineH}" dominant-baseline="middle" text-anchor="${anchor}" font-family="${fontAttr}" font-weight="${s.fontWeight}" font-style="${s.fontStyle}" font-size="${autoFontSize}" letter-spacing="${s.letterSpacing}" fill="${esc(
          s.color
        )}" ${strokeAttrs} opacity="${s.opacity}">${esc(line)}</text>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" width="640" height="220">${bgEl}${textEls}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
