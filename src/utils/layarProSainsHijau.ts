export type LayarProEffectId =
  | 'pro-speed-ramp'
  | 'pro-chroma-key'
  | 'pro-vhs-grain'
  | 'pro-camera-shake'
  | 'pro-glitch-datamosh'
  | 'pro-cinematic-lut'
  | 'pro-halation-glow'
  | 'pro-ai-bg-replace'
  | 'pro-ken-burns'
  | 'pro-reverse-motion';

export type LayarSainsEffectId =
  | 'sains-disintegration'
  | 'sains-hologram'
  | 'sains-teleport-warp'
  | 'sains-energy-lasers'
  | 'sains-cyberpunk-hud'
  | 'sains-alien-sky'
  | 'sains-time-freeze'
  | 'sains-force-field'
  | 'sains-telekinesis'
  | 'sains-anamorphic-grade';

export type LayarExtendedEffectId = LayarProEffectId | LayarSainsEffectId;

export interface LayarExtendedEffectItem {
  id: LayarExtendedEffectId;
  group: 'pro' | 'sains';
  label: string;
  shortLabel: string;
  desc: string;
  accent: string;
}

export const LAYAR_PRO_EFFECTS: LayarExtendedEffectItem[] = [
  {
    id: 'pro-speed-ramp',
    group: 'pro',
    label: 'Speed Ramping',
    shortLabel: 'Speed Ramp',
    desc: 'Lengkung kelajuan dinamik lancar (perlahan ke laju)',
    accent: '#38BDF8',
  },
  {
    id: 'pro-chroma-key',
    group: 'pro',
    label: 'Chroma Key (Green Screen)',
    shortLabel: 'Chroma Key',
    desc: 'Penyingkiran skrin hijau profesional tanpa bintik',
    accent: '#22C55E',
  },
  {
    id: 'pro-vhs-grain',
    group: 'pro',
    label: 'VHS & Retro Film Grain',
    shortLabel: 'VHS Grain',
    desc: 'Tekstur butiran filem analog & jalur imbasan VHS',
    accent: '#FB923C',
  },
  {
    id: 'pro-camera-shake',
    group: 'pro',
    label: 'Camera Shake',
    shortLabel: 'Cam Shake',
    desc: 'Gegaran kamera aksi realistik berbilang paksi',
    accent: '#EF4444',
  },
  {
    id: 'pro-glitch-datamosh',
    group: 'pro',
    label: 'Glitch & Datamoshing',
    shortLabel: 'Datamosh',
    desc: 'Herotan blok datamosh & pergeseran saluran RGB',
    accent: '#F43F5E',
  },
  {
    id: 'pro-cinematic-lut',
    group: 'pro',
    label: 'Cinematic Color Grading (LUTs)',
    shortLabel: 'Cinema LUT',
    desc: 'Gred warna filem pawagam Teal & Orange',
    accent: '#F59E0B',
  },
  {
    id: 'pro-halation-glow',
    group: 'pro',
    label: 'Halation Glow',
    shortLabel: 'Halation',
    desc: 'Cahaya halo filem 35mm lembut di sekeliling sorotan',
    accent: '#F97316',
  },
  {
    id: 'pro-ai-bg-replace',
    group: 'pro',
    label: 'Penggantian Latar Pintar',
    shortLabel: 'Latar Pintar',
    desc: 'Pemisahan subjek pintar dengan latar bokeh studio',
    accent: '#A855F7',
  },
  {
    id: 'pro-ken-burns',
    group: 'pro',
    label: 'Keyframe Zoom & Pan (Ken Burns)',
    shortLabel: 'Ken Burns',
    desc: 'Zum perlahan & sorotan kamera sinematik automatik',
    accent: '#14B8A6',
  },
  {
    id: 'pro-reverse-motion',
    group: 'pro',
    label: 'Reverse Motion',
    shortLabel: 'Reverse',
    desc: 'Mainan gerakan undur masa secara langsung',
    accent: '#6366F1',
  },
];

export const LAYAR_SAINS_EFFECTS: LayarExtendedEffectItem[] = [
  {
    id: 'sains-disintegration',
    group: 'sains',
    label: 'Disintegration / Particle Dust',
    shortLabel: 'Particle Dust',
    desc: 'Kesan zarah debu kosmik terurai ke udara',
    accent: '#F59E0B',
  },
  {
    id: 'sains-hologram',
    group: 'sains',
    label: 'Hologram Projections',
    shortLabel: 'Hologram',
    desc: 'Unjuran hologram biru sian dengan garis imbasan',
    accent: '#06B6D4',
  },
  {
    id: 'sains-teleport-warp',
    group: 'sains',
    label: 'Teleportation / Warp Flash',
    shortLabel: 'Warp Flash',
    desc: 'Kilatan tenaga teleportasi & lengkungan ruang masa',
    accent: '#A855F7',
  },
  {
    id: 'sains-energy-lasers',
    group: 'sains',
    label: 'Energy Blasts & Lasers',
    shortLabel: 'Energy Laser',
    desc: 'Pancaran laser tenaga & percikan plasma terang',
    accent: '#EC4899',
  },
  {
    id: 'sains-cyberpunk-hud',
    group: 'sains',
    label: 'Cyberpunk Glitch & HUD',
    shortLabel: 'Cyber HUD',
    desc: 'Paparan HUD futuristik, radar & telemetri siber',
    accent: '#22D3EE',
  },
  {
    id: 'sains-alien-sky',
    group: 'sains',
    label: 'Alien Sky / World Replacement',
    shortLabel: 'Alien Sky',
    desc: 'Langit planet asing berkembar & awan nebula',
    accent: '#8B5CF6',
  },
  {
    id: 'sains-time-freeze',
    group: 'sains',
    label: 'Time Freeze',
    shortLabel: 'Time Freeze',
    desc: 'Pembekuan masa dengan riak kromatik & bingkai ais',
    accent: '#60A5FA',
  },
  {
    id: 'sains-force-field',
    group: 'sains',
    label: 'Force Fields & Magic Shields',
    shortLabel: 'Force Field',
    desc: 'Perisai tenaga heksagon & aura perlindungan magis',
    accent: '#34D399',
  },
  {
    id: 'sains-telekinesis',
    group: 'sains',
    label: 'Telekinesis / Floating Objects',
    shortLabel: 'Telekinesis',
    desc: 'Apungan telekinesis lembut & zarah graviti sifar',
    accent: '#C084FC',
  },
  {
    id: 'sains-anamorphic-grade',
    group: 'sains',
    label: 'Anamorphic Sci-Fi Color Grade',
    shortLabel: 'Anamorphic',
    desc: 'Suar lensa anamorfik biru & palet fiksyen sains',
    accent: '#0EA5E9',
  },
];

export const ALL_EXTENDED_EFFECTS: LayarExtendedEffectItem[] = [
  ...LAYAR_PRO_EFFECTS,
  ...LAYAR_SAINS_EFFECTS,
];

export function isExtendedEffectId(id?: string): id is LayarExtendedEffectId {
  return Boolean(id && (id.startsWith('pro-') || id.startsWith('sains-')));
}

export function getExtendedEffectLabel(id?: string): string | null {
  if (!id) return null;
  const found = ALL_EXTENDED_EFFECTS.find((e) => e.id === id);
  return found ? found.shortLabel : null;
}

export type LayarSpeedRampPreset = 'montage' | 'hero' | 'jumpcut';

export interface SpeedRampPresetMeta {
  id: LayarSpeedRampPreset;
  label: string;
  desc: string;
}

export const SPEED_RAMP_PRESETS: SpeedRampPresetMeta[] = [
  { id: 'montage', label: 'Montage / Bullet', desc: '2.0x → 0.4x → 2.0x' },
  { id: 'hero', label: 'Hero', desc: '1.0x → 0.3x → 2.0x' },
  { id: 'jumpcut', label: 'Jump Cut / Flash', desc: 'Pecutan mendadak' },
];

/**
 * Computes instantaneous playbackRate multiplier for a Speed Ramp preset
 * at normalized clip progress p (0..1).
 */
export function evaluateSpeedRampRate(
  preset: LayarSpeedRampPreset | undefined,
  progress: number
): number {
  const p = Math.max(0, Math.min(1, progress));
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const smooth = (t: number) => t * t * (3 - 2 * t);

  switch (preset || 'montage') {
    case 'hero': {
      // Normal 1.0x (0..0.22) -> Ultra slow 0.3x (0.28..0.64) -> Fast 2.0x (0.76..1.0)
      if (p < 0.22) return 1.0;
      if (p < 0.32) return lerp(1.0, 0.3, smooth((p - 0.22) / 0.1));
      if (p < 0.64) return 0.3;
      if (p < 0.78) return lerp(0.3, 2.0, smooth((p - 0.64) / 0.14));
      return 2.0;
    }
    case 'jumpcut': {
      // Sharp acceleration flashes inside the clip
      if (p < 0.18) return 1.0;
      if (p < 0.28) return lerp(1.0, 2.8, smooth((p - 0.18) / 0.1));
      if (p < 0.36) return lerp(2.8, 0.45, smooth((p - 0.28) / 0.08));
      if (p < 0.58) return 0.45;
      if (p < 0.7) return lerp(0.45, 2.6, smooth((p - 0.58) / 0.12));
      if (p < 0.84) return lerp(2.6, 1.0, smooth((p - 0.7) / 0.14));
      return 1.0;
    }
    case 'montage':
    default: {
      // Fast 2.0x start -> Slow 0.4x middle -> Fast 2.0x end
      if (p < 0.2) return 2.0;
      if (p < 0.34) return lerp(2.0, 0.4, smooth((p - 0.2) / 0.14));
      if (p < 0.66) return 0.4;
      if (p < 0.8) return lerp(0.4, 2.0, smooth((p - 0.66) / 0.14));
      return 2.0;
    }
  }
}

/**
 * Integrates the Speed Ramp curve from 0..progress (normalized 0..1) so
 * scrubbing and export map cleanly to exact source video time without jumps.
 */
export function integrateSpeedRampOffset(
  preset: LayarSpeedRampPreset | undefined,
  progress: number,
  steps = 24
): number {
  const p = Math.max(0, Math.min(1, progress));
  if (p === 0) return 0;
  const n = Math.max(4, steps);
  const dt = p / n;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += evaluateSpeedRampRate(preset, (i + 0.5) * dt) * dt;
  }
  return acc;
}

export interface LayarChromaKeyConfig {
  enabled: boolean;
  color: string; // hex e.g. '#00b140'
  similarity: number; // 0..100 (default 35)
  smoothness: number; // 0..100 (default 15)
}

export const DEFAULT_CHROMA_KEY_CONFIG: LayarChromaKeyConfig = {
  enabled: true,
  color: '#00b140',
  similarity: 35,
  smoothness: 15,
};

export const CHROMA_KEY_SWATCHES = [
  { hex: '#00b140', label: 'Hijau' },
  { hex: '#0047bb', label: 'Biru' },
  { hex: '#ffffff', label: 'Putih' },
  { hex: '#000000', label: 'Hitam' },
];

export interface ExtendedEffectOverlayOptions {
  srcX?: number;
  srcY?: number;
  srcW?: number;
  srcH?: number;
  clipProgress?: number; // 0..1 inside the clip
}

/**
 * Computes real-time spatial/transform offsets for effects that physically move,
 * zoom, shake, stretch, or float the clip on the timeline canvas.
 */
export interface ExtendedEffectTransform {
  offsetX: number;
  offsetY: number;
  scaleMult: number;
  scaleXMult: number;
  scaleYMult: number;
  rotationRad: number;
  opacityMult: number;
}

export function computeExtendedEffectTransform(
  effectId: string | undefined,
  timeSec: number,
  clipStart: number,
  clipEnd: number,
  canvasW: number,
  canvasH: number
): ExtendedEffectTransform {
  const base: ExtendedEffectTransform = {
    offsetX: 0,
    offsetY: 0,
    scaleMult: 1,
    scaleXMult: 1,
    scaleYMult: 1,
    rotationRad: 0,
    opacityMult: 1,
  };
  if (!effectId) return base;

  const duration = Math.max(0.2, clipEnd - clipStart);
  const progress = Math.max(0, Math.min(1, (timeSec - clipStart) / duration));

  switch (effectId) {
    case 'pro-camera-shake': {
      const shakeX =
        (Math.sin(timeSec * 41.3) * 0.65 + Math.sin(timeSec * 19.7) * 0.35) * canvasW * 0.014;
      const shakeY =
        (Math.cos(timeSec * 37.1) * 0.65 + Math.sin(timeSec * 23.9) * 0.35) * canvasH * 0.014;
      return {
        ...base,
        offsetX: shakeX,
        offsetY: shakeY,
        scaleMult: 1.045,
        rotationRad: Math.sin(timeSec * 29.4) * 0.018,
      };
    }
    case 'pro-ken-burns': {
      // Smooth Ken Burns zoom 1.0 -> 1.18 with subtle diagonal pan
      const eased = progress * progress * (3 - 2 * progress);
      return {
        ...base,
        scaleMult: 1 + eased * 0.18,
        offsetX: (eased - 0.5) * canvasW * 0.055,
        offsetY: (0.5 - eased) * canvasH * 0.035,
      };
    }
    case 'pro-speed-ramp': {
      // Real playback rate curve runs on video.playbackRate — no decorative zoom/lines
      return base;
    }
    case 'sains-telekinesis': {
      // Zero-gravity floating bob + gentle tilt
      return {
        ...base,
        offsetY: Math.sin(timeSec * 2.4) * canvasH * 0.028,
        offsetX: Math.cos(timeSec * 1.5) * canvasW * 0.012,
        rotationRad: Math.sin(timeSec * 1.8) * 0.028,
        scaleMult: 1.02 + Math.sin(timeSec * 2.4) * 0.012,
      };
    }
    case 'sains-teleport-warp': {
      // Dynamic X/Y stretch warp + flash fade out/in inside clip bounds
      const cycle = (timeSec * 0.85) % 1;
      if (cycle > 0.72 && cycle < 0.96) {
        const p = (cycle - 0.72) / 0.24;
        const burst = Math.sin(p * Math.PI);
        return {
          ...base,
          scaleXMult: 1 + burst * 0.32,
          scaleYMult: Math.max(0.18, 1 - burst * 0.42),
          opacityMult: Math.max(0.12, 1 - burst * 0.72),
        };
      }
      return base;
    }
    case 'sains-hologram': {
      // Translucent hologram opacity + subtle glitch jitter on X axis
      const jitterX =
        Math.sin(timeSec * 57) > 0.88
          ? Math.sin(timeSec * 131) * canvasW * 0.01
          : 0;
      return {
        ...base,
        offsetX: jitterX,
        opacityMult: 0.76 + Math.sin(timeSec * 18) * 0.08,
      };
    }
    default:
      return base;
  }
}

/**
 * Computes effective playback time inside a video clip when Speed Ramping,
 * Reverse Motion, or Time Freeze is active on that clip.
 */
export function computeExtendedEffectMediaTime(
  effectId: string | undefined,
  localElapsedSec: number,
  clipDurationSec: number,
  baseSpeed: number,
  mediaOffset: number,
  videoDuration: number
): { targetTime: number; isFrozen: boolean; effectiveRate: number } {
  const safeDur = Math.max(0.2, clipDurationSec);
  const safeVidDur = Math.max(0.2, videoDuration || safeDur);
  const norm = Math.max(0, Math.min(1, localElapsedSec / safeDur));

  if (effectId === 'sains-time-freeze') {
    // Freeze cleanly on the mid-point/first-third frame of the clip
    const freezeTime = Math.min(safeVidDur - 0.05, mediaOffset + Math.min(0.6, safeDur * 0.25));
    return { targetTime: Math.max(0, freezeTime), isFrozen: true, effectiveRate: 0.01 };
  }

  if (effectId === 'pro-speed-ramp') {
    const rateMult = evaluateSpeedRampRate('montage', norm);
    const integrated = integrateSpeedRampOffset('montage', norm);
    const target = mediaOffset + integrated * safeDur * baseSpeed;
    return {
      targetTime: Math.max(0, Math.min(safeVidDur - 0.04, target)),
      isFrozen: false,
      effectiveRate: Math.max(0.25, Math.min(4, baseSpeed * rateMult)),
    };
  }

  if (effectId === 'pro-reverse-motion') {
    const rev = mediaOffset + Math.max(0, (safeDur - localElapsedSec) * baseSpeed);
    return {
      targetTime: Math.max(0, Math.min(safeVidDur - 0.04, rev)),
      isFrozen: false,
      effectiveRate: baseSpeed,
    };
  }

  return {
    targetTime: Math.max(0, Math.min(safeVidDur - 0.04, mediaOffset + localElapsedSec * baseSpeed)),
    isFrozen: false,
    effectiveRate: baseSpeed,
  };
}

/**
 * Returns CSS filter string for the 20 Pro & Sains effects.
 */
export function getExtendedEffectCssFilter(
  effectId: string | undefined,
  timeSec: number
): string {
  if (!effectId) return '';
  switch (effectId) {
    case 'pro-vhs-grain':
      return 'contrast(118%) saturate(132%) sepia(20%) brightness(98%)';
    case 'pro-glitch-datamosh':
      return 'contrast(130%) saturate(155%)';
    case 'pro-cinematic-lut':
      return 'contrast(122%) saturate(118%) sepia(14%) hue-rotate(-8deg) brightness(96%)';
    case 'pro-halation-glow':
      return 'contrast(110%) saturate(126%) brightness(106%)';
    case 'pro-ai-bg-replace':
      return 'contrast(108%) saturate(112%)';
    case 'pro-speed-ramp':
      return '';
    case 'sains-hologram':
      return 'hue-rotate(168deg) saturate(185%) contrast(128%) brightness(112%)';
    case 'sains-teleport-warp': {
      const cycle = (timeSec * 0.85) % 1;
      const flash = cycle > 0.82 && cycle < 0.92 ? 175 : 108;
      return `brightness(${flash}%) contrast(122%) saturate(140%)`;
    }
    case 'sains-cyberpunk-hud':
      return 'contrast(126%) saturate(155%) hue-rotate(-14deg)';
    case 'sains-alien-sky':
      return 'hue-rotate(42deg) saturate(145%) contrast(116%)';
    case 'sains-time-freeze':
      return 'saturate(38%) contrast(124%) brightness(108%) hue-rotate(185deg)';
    case 'sains-force-field':
      return 'contrast(115%) saturate(128%)';
    case 'sains-disintegration':
      return 'contrast(118%) sepia(22%) saturate(115%)';
    case 'sains-anamorphic-grade':
      return 'contrast(128%) saturate(124%) hue-rotate(10deg) brightness(94%)';
    default:
      return '';
  }
}

let cachedDisintCanvas: HTMLCanvasElement | null = null;
let cachedDisintCtx: CanvasRenderingContext2D | null = null;

function sampleClipPixelGrid(
  sourceEl: CanvasImageSource | undefined,
  opts: ExtendedEffectOverlayOptions | undefined,
  cols: number,
  rows: number
): Uint8ClampedArray | null {
  if (!sourceEl || typeof document === 'undefined') return null;
  if (!cachedDisintCanvas) {
    cachedDisintCanvas = document.createElement('canvas');
    cachedDisintCtx = cachedDisintCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (!cachedDisintCanvas || !cachedDisintCtx) return null;
  if (cachedDisintCanvas.width !== cols || cachedDisintCanvas.height !== rows) {
    cachedDisintCanvas.width = cols;
    cachedDisintCanvas.height = rows;
  }
  try {
    cachedDisintCtx.clearRect(0, 0, cols, rows);
    const hasCrop =
      opts &&
      typeof opts.srcW === 'number' &&
      opts.srcW > 0 &&
      typeof opts.srcH === 'number' &&
      opts.srcH > 0;
    if (hasCrop) {
      cachedDisintCtx.drawImage(
        sourceEl,
        opts!.srcX || 0,
        opts!.srcY || 0,
        opts!.srcW!,
        opts!.srcH!,
        0,
        0,
        cols,
        rows
      );
    } else {
      cachedDisintCtx.drawImage(sourceEl, 0, 0, cols, rows);
    }
    return cachedDisintCtx.getImageData(0, 0, cols, rows).data;
  } catch {
    return null;
  }
}

/**
 * Renders rich real-time Canvas 2D overlays strictly clipped inside the clip's own frame.
 */
export function drawExtendedEffectOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  effectId: string | undefined,
  timeSec: number,
  sourceEl?: CanvasImageSource,
  opts?: ExtendedEffectOverlayOptions
): void {
  if (!effectId || !isExtendedEffectId(effectId)) return;
  if (w < 2 || h < 2) return;

  const hasCrop =
    opts &&
    typeof opts.srcW === 'number' &&
    opts.srcW > 0 &&
    typeof opts.srcH === 'number' &&
    opts.srcH > 0;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  switch (effectId) {
    case 'pro-speed-ramp': {
      // Real playbackRate curve handles Speed Ramp — NO static decorative speed lines
      break;
    }

    case 'pro-chroma-key': {
      // Real per-pixel alpha keying runs directly in the clip compositor
      break;
    }

    case 'pro-vhs-grain': {
      // Subtle RGB ghosting on the clip itself + scanlines + rolling VHS tracking bar + grain
      if (sourceEl) {
        const rgbShift = Math.max(1.5, w * 0.004) * Math.sin(timeSec * 29);
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.globalCompositeOperation = 'screen';
        if (hasCrop) {
          ctx.drawImage(sourceEl, opts!.srcX || 0, opts!.srcY || 0, opts!.srcW!, opts!.srcH!, x + rgbShift, y, w, h);
        } else {
          ctx.drawImage(sourceEl, x + rgbShift, y, w, h);
        }
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      for (let sy = y; sy < y + h; sy += 4) {
        ctx.fillRect(x, sy, w, 1.4);
      }
      const trackY = y + ((timeSec * 105) % Math.max(1, h));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(x, trackY, w, 7);
      const frame = Math.floor(timeSec * 24);
      ctx.fillStyle = 'rgba(255, 248, 232, 0.18)';
      for (let i = 0; i < 42; i++) {
        const gx = x + (((frame * 97 + i * 211) % 997) / 997) * w;
        const gy = y + (((frame * 53 + i * 331) % 991) / 991) * h;
        ctx.fillRect(gx, gy, 2, 2);
      }
      ctx.font = `bold ${Math.max(10, Math.round(h * 0.032))}px monospace`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillText('VHS · SP', x + w * 0.04, y + h * 0.08);
      break;
    }

    case 'pro-camera-shake': {
      // Edge motion vignette strictly inside the shaken clip frame
      const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.3, x + w / 2, y + h / 2, w * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      break;
    }

    case 'pro-glitch-datamosh': {
      // Datamosh horizontal macroblock displacement + RGB ghosting cropped to the clip
      const tick = Math.floor(timeSec * 15);
      if (sourceEl) {
        const shift = Math.sin(timeSec * 42) * w * 0.018;
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.globalCompositeOperation = 'screen';
        if (hasCrop) {
          ctx.drawImage(sourceEl, opts!.srcX || 0, opts!.srcY || 0, opts!.srcW!, opts!.srcH!, x + shift, y, w, h);
          ctx.drawImage(sourceEl, opts!.srcX || 0, opts!.srcY || 0, opts!.srcW!, opts!.srcH!, x - shift, y + 2, w, h);
        } else {
          ctx.drawImage(sourceEl, x + shift, y, w, h);
          ctx.drawImage(sourceEl, x - shift, y + 2, w, h);
        }
        ctx.restore();
      }
      for (let i = 0; i < 5; i++) {
        const by = y + (((tick * 83 + i * 173) % 100) / 100) * h;
        const bh = Math.max(4, h * (0.015 + ((i * 7) % 4) * 0.008));
        ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.28)' : 'rgba(6, 182, 212, 0.28)';
        ctx.fillRect(x, by, w, bh);
      }
      break;
    }

    case 'pro-cinematic-lut': {
      // Teal shadows + warm golden highlights + cinema letterbox bars
      const lutGrad = ctx.createLinearGradient(x, y, x + w, y + h);
      lutGrad.addColorStop(0, 'rgba(13, 148, 136, 0.16)');
      lutGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      lutGrad.addColorStop(1, 'rgba(245, 158, 11, 0.18)');
      ctx.fillStyle = lutGrad;
      ctx.fillRect(x, y, w, h);

      const barH = h * 0.085;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.fillRect(x, y, w, barH);
      ctx.fillRect(x, y + h - barH, w, barH);
      break;
    }

    case 'pro-halation-glow': {
      // Warm crimson-amber 35mm film halation bloom
      ctx.globalCompositeOperation = 'screen';
      const glow = ctx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.45,
        w * 0.08,
        x + w * 0.5,
        y + h * 0.45,
        w * 0.65
      );
      glow.addColorStop(0, 'rgba(255, 140, 66, 0.26)');
      glow.addColorStop(0.45, 'rgba(239, 68, 68, 0.16)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, w, h);
      break;
    }

    case 'pro-ai-bg-replace': {
      // Depth-of-field studio halo vignette around center subject
      const depthGrad = ctx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.48,
        Math.min(w, h) * 0.24,
        x + w * 0.5,
        y + h * 0.48,
        Math.max(w, h) * 0.68
      );
      depthGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      depthGrad.addColorStop(0.7, 'rgba(30, 58, 138, 0.22)');
      depthGrad.addColorStop(1, 'rgba(15, 23, 42, 0.62)');
      ctx.fillStyle = depthGrad;
      ctx.fillRect(x, y, w, h);
      // Soft studio bokeh orbs in periphery
      for (let i = 0; i < 8; i++) {
        const bx = x + ((i * 0.14 + 0.05) % 0.92) * w;
        const by = y + (i % 2 === 0 ? 0.14 : 0.84) * h + Math.sin(timeSec + i) * 8;
        const r = Math.min(w, h) * (0.03 + (i % 3) * 0.015);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(168, 85, 247, 0.18)' : 'rgba(56, 189, 248, 0.18)';
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'pro-ken-burns': {
      // Gentle filmic vignette to accentuate slow zoom
      const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.28, x + w / 2, y + h / 2, w * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      break;
    }

    case 'pro-reverse-motion': {
      // Clean cinema rewind indicator badge at top-right
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.beginPath();
      ctx.roundRect(x + w - 92, y + 14, 78, 24, 6);
      ctx.fill();
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#A5B4FC';
      ctx.fillText('◀◀ REV', x + w - 80, y + 30);
      break;
    }

    case 'sains-disintegration': {
      // Progressive pixel disintegration using REAL colors sampled from the clip frame!
      const prog =
        typeof opts?.clipProgress === 'number'
          ? Math.max(0.08, Math.min(0.96, opts.clipProgress))
          : 0.2 + 0.65 * ((timeSec * 0.35) % 1);
      const cols = 18;
      const rows = 12;
      const cellW = w / cols;
      const cellH = h / rows;
      const pixels = sampleClipPixelGrid(sourceEl, opts, cols, rows);

      // Erase right side of the clip progressively so particles visibly break off the subject
      const edgeX = x + w * (1 - prog * 0.62);
      const fadeGrad = ctx.createLinearGradient(edgeX - w * 0.14, y, edgeX + w * 0.18, y);
      fadeGrad.addColorStop(0, 'rgba(0,0,0,0)');
      fadeGrad.addColorStop(1, 'rgba(15,23,42,0.88)');
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = fadeGrad;
      ctx.fillRect(edgeX - w * 0.14, y, w - (edgeX - x) + w * 0.2, h);
      ctx.restore();

      // Emit pixel shards carrying the clip's exact sampled RGB color
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const normX = c / cols;
          const threshold = 1 - prog * 0.68;
          if (normX < threshold - 0.18) continue;
          const seed = (r * 31 + c * 73) % 97;
          const localLife = Math.max(
            0,
            Math.min(1, (normX - (threshold - 0.22)) / 0.42 + (seed % 11) * 0.04)
          );
          const driftX = localLife * w * (0.14 + (seed % 7) * 0.03) + Math.sin(timeSec * 4 + seed) * 4;
          const driftY = -localLife * h * (0.06 + (seed % 5) * 0.028) + Math.cos(timeSec * 3.5 + seed) * 5;
          const px = x + c * cellW + driftX;
          const py = y + r * cellH + driftY;
          const sz = Math.max(2, Math.min(cellW, cellH) * (0.72 - localLife * 0.48));
          const alpha = Math.max(0, 1 - localLife * 0.92);
          if (pixels) {
            const idx = (r * cols + c) * 4;
            const pa = pixels[idx + 3];
            if (pa < 25) continue;
            ctx.fillStyle = `rgba(${pixels[idx]}, ${pixels[idx + 1]}, ${pixels[idx + 2]}, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(2)})`;
          }
          ctx.fillRect(px, py, sz, sz);
        }
      }
      break;
    }

    case 'sains-hologram': {
      // Cyan hologram tint + moving horizontal scanlines strictly inside the clip frame
      ctx.fillStyle = 'rgba(6, 182, 212, 0.20)';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.28)';
      for (let sy = y + ((timeSec * 44) % 6); sy < y + h; sy += 6) {
        ctx.fillRect(x, sy, w, 1.5);
      }
      // Animated hologram sweep bar clipped strictly to the clip bounds
      const sweepY = y + ((timeSec * 140) % Math.max(1, h));
      const sweepGrad = ctx.createLinearGradient(x, sweepY - 22, x, sweepY + 22);
      sweepGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      sweepGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.42)');
      sweepGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(x, sweepY - 22, w, 44);
      break;
    }

    case 'sains-teleport-warp': {
      // Energy warp rings + bright flash strictly inside the stretched clip frame
      const cx = x + w / 2;
      const cy = y + h / 2;
      const phase = (timeSec * 0.85) % 1;
      ctx.globalCompositeOperation = 'screen';
      for (let r = 0; r < 3; r++) {
        const rp = (phase + r * 0.33) % 1;
        const radX = rp * w * 0.62;
        const radY = rp * h * 0.56;
        ctx.strokeStyle = `rgba(192, 132, 252, ${((1 - rp) * 0.65).toFixed(2)})`;
        ctx.lineWidth = Math.max(1.5, (1 - rp) * 5);
        ctx.beginPath();
        ctx.ellipse(cx, cy, radX, radY, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (phase > 0.72 && phase < 0.96) {
        const b = Math.sin(((phase - 0.72) / 0.24) * Math.PI);
        const flash = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.52);
        flash.addColorStop(0, `rgba(255, 255, 255, ${(b * 0.9).toFixed(2)})`);
        flash.addColorStop(0.45, `rgba(168, 85, 247, ${(b * 0.55).toFixed(2)})`);
        flash.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = flash;
        ctx.fillRect(x, y, w, h);
      }
      break;
    }

    case 'sains-energy-lasers': {
      // Dynamic plasma energy beams crossing strictly inside the subject clip area
      ctx.globalCompositeOperation = 'screen';
      const beamCycle = (timeSec * 1.45) % 1;
      const bx1 = x + w * 0.08;
      const by1 = y + h * (0.28 + Math.sin(timeSec * 2.4) * 0.16);
      const bx2 = x + w * 0.92;
      const by2 = y + h * (0.68 + Math.cos(timeSec * 1.9) * 0.16);

      ctx.strokeStyle = 'rgba(236, 72, 153, 0.58)';
      ctx.lineWidth = Math.max(8, h * 0.024);
      ctx.shadowColor = '#EC4899';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(bx1, by1);
      ctx.lineTo(bx2, by2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.5, h * 0.008);
      ctx.beginPath();
      ctx.moveTo(bx1, by1);
      ctx.lineTo(bx2, by2);
      ctx.stroke();

      const lx = bx1 + beamCycle * (bx2 - bx1);
      const ly = by1 + (by2 - by1) * beamCycle;
      const orbR = Math.min(w, h) * 0.12;
      const orb = ctx.createRadialGradient(lx, ly, 2, lx, ly, orbR);
      orb.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      orb.addColorStop(0.35, 'rgba(56, 189, 248, 0.72)');
      orb.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(lx, ly, orbR, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sains-cyberpunk-hud': {
      // Futuristic HUD corners, target reticle, telemetry bars
      const pad = Math.min(w, h) * 0.05;
      const len = Math.min(w, h) * 0.08;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 2.5;
      // 4 HUD corner brackets
      const corners = [
        [x + pad, y + pad, 1, 1],
        [x + w - pad, y + pad, -1, 1],
        [x + pad, y + h - pad, 1, -1],
        [x + w - pad, y + h - pad, -1, -1],
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx * len, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * len);
        ctx.stroke();
      });
      // Rotating center reticle
      const rcx = x + w * 0.5;
      const rcy = y + h * 0.5;
      const rRad = Math.min(w, h) * 0.14;
      ctx.save();
      ctx.translate(rcx, rcy);
      ctx.rotate(timeSec * 0.9);
      ctx.setLineDash([12, 8]);
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, rRad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Live telemetry text
      ctx.font = `bold ${Math.max(10, Math.round(h * 0.025))}px monospace`;
      ctx.fillStyle = 'rgba(34, 211, 238, 0.9)';
      ctx.fillText(`SYS // ${(timeSec * 10).toFixed(1)}Hz`, x + pad + 10, y + pad + 20);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.88)';
      ctx.fillText('SCAN ACTIVE', x + w - pad - 96, y + pad + 20);
      break;
    }

    case 'sains-alien-sky': {
      // Cosmic aurora nebula gradient + twin alien moons in upper sky
      ctx.globalCompositeOperation = 'screen';
      const sky = ctx.createLinearGradient(x, y, x, y + h * 0.65);
      sky.addColorStop(0, 'rgba(139, 92, 246, 0.52)');
      sky.addColorStop(0.45, 'rgba(6, 182, 212, 0.26)');
      sky.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(x, y, w, h * 0.65);

      // Ringed alien planet
      const px = x + w * 0.76;
      const py = y + h * 0.22;
      const pr = Math.min(w, h) * 0.11;
      const pGrad = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
      pGrad.addColorStop(0, 'rgba(216, 180, 254, 0.85)');
      pGrad.addColorStop(1, 'rgba(76, 29, 149, 0.75)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
      ctx.lineWidth = Math.max(2, pr * 0.12);
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 1.85, pr * 0.38, -0.26, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary moon
      ctx.fillStyle = 'rgba(244, 114, 182, 0.65)';
      ctx.beginPath();
      ctx.arc(x + w * 0.22, y + h * 0.2, pr * 0.45, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sains-time-freeze': {
      // Frosted cyan ice vignette + suspended crystalline sparkles + time ripple
      const frost = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.22, x + w / 2, y + h / 2, w * 0.7);
      frost.addColorStop(0, 'rgba(147, 197, 253, 0.04)');
      frost.addColorStop(0.7, 'rgba(59, 130, 246, 0.18)');
      frost.addColorStop(1, 'rgba(224, 242, 254, 0.48)');
      ctx.fillStyle = frost;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 2;
      const ringR = Math.min(w, h) * (0.28 + Math.sin(timeSec * 1.5) * 0.02);
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Frozen dust crystals (stationary!)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (let i = 0; i < 24; i++) {
        const cx = x + (((i * 197) % 97) / 97) * w;
        const cy = y + (((i * 263) % 93) / 93) * h;
        ctx.fillRect(cx, cy, 3, 3);
      }
      break;
    }

    case 'sains-force-field': {
      // Translucent pulsing hexagonal energy dome
      const cx = x + w / 2;
      const cy = y + h / 2;
      const domeR = Math.min(w, h) * 0.42;
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.5);

      const domeGrad = ctx.createRadialGradient(cx, cy, domeR * 0.6, cx, cy, domeR);
      domeGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
      domeGrad.addColorStop(0.82, `rgba(52, 211, 153, ${(0.22 * pulse).toFixed(2)})`);
      domeGrad.addColorStop(1, `rgba(110, 231, 183, ${(0.68 * pulse).toFixed(2)})`);
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, domeR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(52, 211, 153, ${(0.82 * pulse).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, domeR, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating inner magic glyph ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-timeSec * 0.7);
      ctx.strokeStyle = `rgba(167, 243, 208, ${(0.55 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const hx = Math.cos(a) * domeR * 0.86;
        const hy = Math.sin(a) * domeR * 0.86;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'sains-telekinesis': {
      // Levitating glowing aura rings & floating geometric debris shards
      const aura = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.15, x + w / 2, y + h / 2, w * 0.62);
      aura.addColorStop(0, 'rgba(192, 132, 252, 0.08)');
      aura.addColorStop(1, 'rgba(139, 92, 246, 0.26)');
      ctx.fillStyle = aura;
      ctx.fillRect(x, y, w, h);

      for (let i = 0; i < 14; i++) {
        const ang = timeSec * (0.6 + (i % 3) * 0.25) + i * 0.9;
        const orbitX = x + w / 2 + Math.cos(ang) * w * (0.28 + (i % 4) * 0.05);
        const orbitY =
          y +
          h / 2 +
          Math.sin(ang * 1.3) * h * (0.22 + (i % 3) * 0.06) +
          Math.sin(timeSec * 3 + i) * 10;
        const size = Math.max(4, Math.min(w, h) * (0.012 + (i % 3) * 0.005));
        ctx.save();
        ctx.translate(orbitX, orbitY);
        ctx.rotate(timeSec * 1.4 + i);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(216, 180, 254, 0.78)' : 'rgba(56, 189, 248, 0.72)';
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.restore();
      }
      break;
    }

    case 'sains-anamorphic-grade': {
      // Intense blue/cyan horizontal anamorphic lens flare + widescreen cinema bars
      ctx.globalCompositeOperation = 'screen';
      const flareY = y + h * (0.48 + Math.sin(timeSec * 0.9) * 0.04);
      const flare = ctx.createLinearGradient(x, flareY, x + w, flareY);
      flare.addColorStop(0, 'rgba(14, 165, 233, 0)');
      flare.addColorStop(0.25, 'rgba(56, 189, 248, 0.34)');
      flare.addColorStop(0.5, 'rgba(224, 242, 254, 0.72)');
      flare.addColorStop(0.75, 'rgba(56, 189, 248, 0.34)');
      flare.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = flare;
      ctx.fillRect(x, flareY - h * 0.018, w, h * 0.036);

      ctx.globalCompositeOperation = 'source-over';
      const barH = h * 0.1;
      ctx.fillStyle = '#020617';
      ctx.fillRect(x, y, w, barH);
      ctx.fillRect(x, y + h - barH, w, barH);
      break;
    }
  }

  ctx.restore();
}

/* ============================================================================
 * TAB "HIJAU" — GLITCH-FREE GREEN SCREEN ENGINE & MULTI-LAYER BACKGROUNDS
 * ============================================================================ */

export type HijauBgSourceMode =
  | 'empty-green'
  | 'templat'
  | 'sains'
  | 'pro'
  | 'image'
  | 'movie';

export interface LayarHijauConfig {
  enabled: boolean;
  sensitivity: number; // 10..95 (default 52)
  smoothness: number; // 4..55 (default 22)
  spillSuppression: number; // 0..100 (default 75)
  bgMode: HijauBgSourceMode;
  bgPresetId: string;
  bgMediaUrl: string | null;
  bgMediaBlobKey?: string | null;
  bgMediaName: string | null;
}

export const DEFAULT_HIJAU_CONFIG: LayarHijauConfig = {
  enabled: false,
  sensitivity: 52,
  smoothness: 22,
  spillSuppression: 75,
  bgMode: 'empty-green',
  bgPresetId: 'studio-berita',
  bgMediaUrl: null,
  bgMediaBlobKey: null,
  bgMediaName: null,
};

export interface HijauBackdropPreset {
  id: string;
  mode: 'templat' | 'sains' | 'pro';
  label: string;
  accent: string;
}

export const HIJAU_BACKDROP_PRESETS: HijauBackdropPreset[] = [
  // Templat backdrops
  { id: 'studio-berita', mode: 'templat', label: 'Studio Berita', accent: '#1E3A8A' },
  { id: 'pejabat-moden', mode: 'templat', label: 'Pejabat Moden', accent: '#3B82F6' },
  { id: 'pentas-korporat', mode: 'templat', label: 'Pentas Korporat', accent: '#6366F1' },
  { id: 'alam-gunung', mode: 'templat', label: 'Alam Gunung', accent: '#10B981' },
  { id: 'pantai-tropika', mode: 'templat', label: 'Pantai Tropika', accent: '#0EA5E9' },
  // Sains backdrops
  { id: 'planet-asing', mode: 'sains', label: 'Planet Asing', accent: '#8B5CF6' },
  { id: 'stesen-hologram', mode: 'sains', label: 'Dek Hologram', accent: '#06B6D4' },
  { id: 'terowong-warp', mode: 'sains', label: 'Terowong Warp', accent: '#A855F7' },
  { id: 'bandar-siber', mode: 'sains', label: 'Bandar Siber', accent: '#EC4899' },
  { id: 'medan-kuantum', mode: 'sains', label: 'Medan Kuantum', accent: '#22D3EE' },
  // Pro backdrops
  { id: 'bokeh-sinematik', mode: 'pro', label: 'Bokeh Sinematik', accent: '#F59E0B' },
  { id: 'studio-minimal', mode: 'pro', label: 'Studio Minimal', accent: '#64748B' },
  { id: 'senja-emas', mode: 'pro', label: 'Senja Emas', accent: '#F97316' },
  { id: 'pentas-noir', mode: 'pro', label: 'Pentas Noir', accent: '#334155' },
  { id: 'gradien-teal', mode: 'pro', label: 'Gradien Teal', accent: '#14B8A6' },
];

export interface ChromaScratchBuffer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

export function createChromaScratchBuffer(): ChromaScratchBuffer | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  return { canvas, ctx };
}

/**
 * Glitch-free, zero-allocation-per-frame Chroma Key (Green Screen) processor.
 * Uses smooth Hermite edge matting + green spill desaturation so hair/clothing
 * edges remain crisp and flicker-free across video playback & export.
 */
export function processChromaKeyFrame(
  scratch: ChromaScratchBuffer,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  sensitivity: number,
  smoothness: number,
  spillSuppression: number,
  isExporting = false
): HTMLCanvasElement {
  // Keep preview fast & 60fps smooth while preserving full clarity during export
  const maxDim = isExporting ? 1280 : 640;
  const scale = Math.min(1, maxDim / Math.max(1, targetW, targetH));
  const rw = Math.max(32, Math.round(targetW * scale));
  const rh = Math.max(32, Math.round(targetH * scale));

  if (scratch.canvas.width !== rw || scratch.canvas.height !== rh) {
    scratch.canvas.width = rw;
    scratch.canvas.height = rh;
  }

  const sctx = scratch.ctx;
  sctx.clearRect(0, 0, rw, rh);
  sctx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, rw, rh);

  try {
    const imgData = sctx.getImageData(0, 0, rw, rh);
    const data = imgData.data;

    // Smooth thresholds tuned for studio chroma green screens (#00B140 / #00FF00 / lit green cloth)
    const low = Math.max(6, 74 - sensitivity * 0.66);
    const high = low + Math.max(6, smoothness * 1.15);
    const invRange = 1 / Math.max(1, high - low);
    const spillFactor = Math.max(0, Math.min(1, spillSuppression / 100));

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Only key pixels where green is noticeably brighter than red & blue
      const maxRB = r > b ? r : b;
      const greenExcess = g - maxRB;

      if (g > 36 && greenExcess > low) {
        if (greenExcess >= high) {
          data[i + 3] = 0;
        } else {
          // Smooth Hermite alpha transition (zero hard jagged flicker)
          const t = (greenExcess - low) * invRange;
          const smoothAlpha = 1 - t * t * (3 - 2 * t);
          data[i + 3] = Math.round(a * smoothAlpha);

          // Despill green reflection on semi-transparent edges
          if (spillFactor > 0) {
            data[i + 1] = Math.round(g - greenExcess * spillFactor * 0.85);
          }
        }
      } else if (spillFactor > 0 && g > 48 && greenExcess > low * 0.45) {
        // Gentle green spill suppression on near-green clothing/skin fringes
        data[i + 1] = Math.round(g - greenExcess * spillFactor * 0.42);
      }
    }

    sctx.putImageData(imgData, 0, 0);
  } catch {
    // Tainted cross-origin media fallback: return drawn canvas gracefully without throwing/glitching
  }

  return scratch.canvas;
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = (hex || '#00b140').replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 0,
      parseInt(clean[1] + clean[1], 16) || 177,
      parseInt(clean[2] + clean[2], 16) || 64,
    ];
  }
  const n = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0, 177, 64];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * True per-pixel RGB-distance Chroma Key processor (supports any key color:
 * Hijau #00b140, Biru #0047bb, Putih #ffffff, Hitam #000000, or custom hex).
 * Sets alpha = 0 within `similarity` (0..100%) and applies smooth Hermite fade
 * across `similarity..similarity + smoothness` so underlying clips show cleanly.
 */
export function processGenericChromaKeyFrame(
  scratch: ChromaScratchBuffer,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  keyColor: string,
  similarityPct: number,
  smoothnessPct: number,
  isExporting = false
): HTMLCanvasElement {
  const maxDim = isExporting ? 1280 : 640;
  const scale = Math.min(1, maxDim / Math.max(1, targetW, targetH));
  const rw = Math.max(32, Math.round(targetW * scale));
  const rh = Math.max(32, Math.round(targetH * scale));

  if (scratch.canvas.width !== rw || scratch.canvas.height !== rh) {
    scratch.canvas.width = rw;
    scratch.canvas.height = rh;
  }

  const sctx = scratch.ctx;
  sctx.clearRect(0, 0, rw, rh);
  sctx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, rw, rh);

  try {
    const imgData = sctx.getImageData(0, 0, rw, rh);
    const data = imgData.data;
    const [kr, kg, kb] = parseHexToRgb(keyColor);

    // Normalized RGB distance range (max distance sqrt(255^2 * 3) = 441.673)
    const maxDist = 441.67295593;
    const sim = Math.max(0, Math.min(1, similarityPct / 100));
    const smooth = Math.max(0.005, Math.min(1, smoothnessPct / 100));
    const lowDist = sim * maxDist;
    const highDist = (sim + smooth) * maxDist;
    const invRange = 1 / Math.max(1, highDist - lowDist);

    const isGreenKey = kg > kr + 35 && kg > kb + 35;
    const isBlueKey = kb > kr + 35 && kb > kg + 35;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;

      const dr = data[i] - kr;
      const dg = data[i + 1] - kg;
      const db = data[i + 2] - kb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);

      if (dist <= lowDist) {
        data[i + 3] = 0;
      } else if (dist < highDist) {
        const t = (dist - lowDist) * invRange;
        const smoothAlpha = t * t * (3 - 2 * t);
        data[i + 3] = Math.round(a * smoothAlpha);

        // Gentle spill suppression on feathered green/blue borders
        if (isGreenKey && data[i + 1] > Math.max(data[i], data[i + 2])) {
          const maxRB = Math.max(data[i], data[i + 2]);
          data[i + 1] = Math.round(data[i + 1] - (data[i + 1] - maxRB) * (1 - smoothAlpha) * 0.75);
        } else if (isBlueKey && data[i + 2] > Math.max(data[i], data[i + 1])) {
          const maxRG = Math.max(data[i], data[i + 1]);
          data[i + 2] = Math.round(data[i + 2] - (data[i + 2] - maxRG) * (1 - smoothAlpha) * 0.75);
        }
      }
    }

    sctx.putImageData(imgData, 0, 0);
  } catch {
    // Tainted cross-origin media fallback
  }

  return scratch.canvas;
}

/**
 * Draws the replacement background layer underneath a Green Screen ("Hijau") keyed subject.
 * Supports Empty Green backdrop, Templat, Sains, Pro, Image, and Movie layers smoothly.
 */
export function drawHijauBackgroundLayer(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  config: LayarHijauConfig,
  timeSec: number,
  bgImageEl: HTMLImageElement | null,
  bgVideoCanvasOrEl: CanvasImageSource | null
): void {
  ctx.save();

  // 1. User Image background layer
  if (config.bgMode === 'image' && bgImageEl && bgImageEl.complete && bgImageEl.naturalWidth > 0) {
    drawCoverSource(ctx, bgImageEl, bgImageEl.naturalWidth, bgImageEl.naturalHeight, W, H);
    ctx.restore();
    return;
  }

  // 2. User Movie background layer
  if (config.bgMode === 'movie' && bgVideoCanvasOrEl) {
    const bw =
      bgVideoCanvasOrEl instanceof HTMLVideoElement
        ? bgVideoCanvasOrEl.videoWidth
        : bgVideoCanvasOrEl instanceof HTMLCanvasElement
        ? bgVideoCanvasOrEl.width
        : W;
    const bh =
      bgVideoCanvasOrEl instanceof HTMLVideoElement
        ? bgVideoCanvasOrEl.videoHeight
        : bgVideoCanvasOrEl instanceof HTMLCanvasElement
        ? bgVideoCanvasOrEl.height
        : H;
    if (bw > 0 && bh > 0) {
      drawCoverSource(ctx, bgVideoCanvasOrEl, bw, bh, W, H);
      ctx.restore();
      return;
    }
  }

  // 3. Clean Empty Green Screen backdrop (default when no background replacement is layered yet)
  if (config.bgMode === 'empty-green') {
    ctx.fillStyle = '#00B140';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return;
  }

  // 4. Procedural Templat / Sains / Pro layered backdrops (high-res, smooth 60fps, zero glitch)
  const preset = config.bgPresetId;

  if (config.bgMode === 'templat') {
    switch (preset) {
      case 'pejabat-moden': {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#0F172A');
        g.addColorStop(0.5, '#1E3A8A');
        g.addColorStop(1, '#334155');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Clean architectural glass panels
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(i * (W / 6) + 12, H * 0.08, W / 6 - 24, H * 0.72);
        }
        ctx.fillStyle = 'rgba(255,255,255,0.09)';
        ctx.fillRect(0, H * 0.82, W, H * 0.18);
        break;
      }
      case 'pentas-korporat': {
        const g = ctx.createRadialGradient(W * 0.5, H * 0.25, W * 0.05, W * 0.5, H * 0.4, W * 0.8);
        g.addColorStop(0, '#312E81');
        g.addColorStop(0.55, '#1E1B4B');
        g.addColorStop(1, '#090D1F');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Spotlights
        for (let i = 0; i < 3; i++) {
          const sx = W * (0.2 + i * 0.3);
          const beam = ctx.createLinearGradient(sx, 0, sx, H * 0.85);
          beam.addColorStop(0, 'rgba(129, 140, 248, 0.32)');
          beam.addColorStop(1, 'rgba(129, 140, 248, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(sx - 20, 0);
          ctx.lineTo(sx + 20, 0);
          ctx.lineTo(sx + W * 0.18, H * 0.85);
          ctx.lineTo(sx - W * 0.18, H * 0.85);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'alam-gunung': {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#0284C7');
        sky.addColorStop(0.55, '#7DD3FC');
        sky.addColorStop(1, '#FEF3C7');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
        // Distant mountains
        ctx.fillStyle = '#1E3A8A';
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, H * 0.65);
        ctx.lineTo(W * 0.28, H * 0.36);
        ctx.lineTo(W * 0.56, H * 0.58);
        ctx.lineTo(W * 0.82, H * 0.32);
        ctx.lineTo(W, H * 0.55);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#065F46';
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, H * 0.78);
        ctx.quadraticCurveTo(W * 0.5, H * 0.66, W, H * 0.78);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'pantai-tropika': {
        const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
        sky.addColorStop(0, '#0369A1');
        sky.addColorStop(1, '#BAE6FD');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H * 0.62);
        const sea = ctx.createLinearGradient(0, H * 0.6, 0, H * 0.82);
        sea.addColorStop(0, '#0284C7');
        sea.addColorStop(1, '#2DD4BF');
        ctx.fillStyle = sea;
        ctx.fillRect(0, H * 0.6, W, H * 0.24);
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(0, H * 0.82, W, H * 0.18);
        break;
      }
      default: {
        // studio-berita
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#0B1F4B');
        g.addColorStop(0.5, '#1E3A8A');
        g.addColorStop(1, '#0F172A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Subtle world grid arcs
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.5;
        for (let i = 1; i <= 5; i++) {
          ctx.beginPath();
          ctx.arc(W * 0.5, H * 0.52, Math.min(W, H) * i * 0.14, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Studio ticker ribbon
        ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
        ctx.fillRect(0, H * 0.84, W, H * 0.08);
        break;
      }
    }
    ctx.restore();
    return;
  }

  if (config.bgMode === 'sains') {
    switch (preset) {
      case 'stesen-hologram': {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#020617');
        g.addColorStop(0.6, '#082F49');
        g.addColorStop(1, '#0E7490');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Perspective cyber grid floor
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 10; i++) {
          const gy = H * 0.58 + (i / 10) * H * 0.42;
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(W, gy);
          ctx.stroke();
        }
        for (let i = -5; i <= 5; i++) {
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + i * 36, H * 0.58);
          ctx.lineTo(W * 0.5 + i * 190, H);
          ctx.stroke();
        }
        break;
      }
      case 'terowong-warp': {
        ctx.fillStyle = '#050214';
        ctx.fillRect(0, 0, W, H);
        const cx = W / 2;
        const cy = H / 2;
        for (let i = 0; i < 14; i++) {
          const p = ((timeSec * 0.5 + i / 14) % 1);
          const r = p * Math.max(W, H) * 0.65;
          ctx.strokeStyle = i % 2 === 0 ? `rgba(168, 85, 247, ${(1 - p) * 0.7})` : `rgba(56, 189, 248, ${(1 - p) * 0.65})`;
          ctx.lineWidth = 2 + p * 4;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'bandar-siber': {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#13072E');
        g.addColorStop(0.55, '#3B0764');
        g.addColorStop(1, '#0F172A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Neon skyline silhouettes
        for (let i = 0; i < 16; i++) {
          const bw = W / 16;
          const bh = H * (0.28 + ((i * 37) % 35) / 100);
          ctx.fillStyle = '#090D1F';
          ctx.fillRect(i * bw, H - bh, bw - 3, bh);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 72, 153, 0.55)' : 'rgba(34, 211, 238, 0.55)';
          ctx.fillRect(i * bw + 4, H - bh + 8, bw - 11, 4);
        }
        break;
      }
      case 'medan-kuantum': {
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 28; i++) {
          const px = ((i * 97 + timeSec * 28) % W);
          const py = ((i * 151 + Math.sin(timeSec + i) * 35) % H + H) % H;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.6)' : 'rgba(129, 140, 248, 0.6)';
          ctx.beginPath();
          ctx.arc(px, py, 3 + (i % 4), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      default: {
        // planet-asing
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#090422');
        g.addColorStop(0.5, '#2E1065');
        g.addColorStop(1, '#0F172A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Stars
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 40; i++) {
          ctx.fillRect(((i * 193) % 100) / 100 * W, ((i * 271) % 75) / 100 * H, 2, 2);
        }
        // Giant ringed planet
        const px = W * 0.72;
        const py = H * 0.3;
        const pr = Math.min(W, H) * 0.18;
        const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 4, px, py, pr);
        pg.addColorStop(0, '#C084FC');
        pg.addColorStop(1, '#3B0764');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.7)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(px, py, pr * 1.9, pr * 0.38, -0.22, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
    return;
  }

  // Pro cinematic backdrops
  switch (preset) {
    case 'studio-minimal': {
      const g = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.05, W * 0.5, H * 0.45, W * 0.75);
      g.addColorStop(0, '#F1F5F9');
      g.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'senja-emas': {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#7C2D12');
      g.addColorStop(0.45, '#EA580C');
      g.addColorStop(1, '#FDE047');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'pentas-noir': {
      const g = ctx.createRadialGradient(W * 0.5, H * 0.35, W * 0.04, W * 0.5, H * 0.5, W * 0.72);
      g.addColorStop(0, '#475569');
      g.addColorStop(0.55, '#1E293B');
      g.addColorStop(1, '#020617');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    case 'gradien-teal': {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#042F2E');
      g.addColorStop(0.5, '#0F766E');
      g.addColorStop(1, '#1E3A8A');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      break;
    }
    default: {
      // bokeh-sinematik
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0F172A');
      g.addColorStop(0.5, '#1E1B4B');
      g.addColorStop(1, '#312E81');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) {
        const bx = ((i * 113 + Math.sin(timeSec * 0.4 + i) * 18) % W + W) % W;
        const by = ((i * 197 + Math.cos(timeSec * 0.35 + i) * 14) % H + H) % H;
        const br = Math.min(W, H) * (0.04 + (i % 4) * 0.022);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 158, 11, 0.22)' : 'rgba(56, 189, 248, 0.2)';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();
}

function drawCoverSource(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  W: number,
  H: number
): void {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const fitScale = Math.min(W / Math.max(1, srcW), H / Math.max(1, srcH));
  const dw = srcW * fitScale;
  const dh = srcH * fitScale;
  const dx = (W - dw) / 2;
  const dy = (H - dh) / 2;
  ctx.drawImage(source, dx, dy, dw, dh);
}
