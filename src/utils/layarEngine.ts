import type { BentangSlide } from '../types/pejabat';
import {
  LayarExtendedEffectId,
  isExtendedEffectId,
  getExtendedEffectCssFilter,
  drawExtendedEffectOverlay,
} from './layarProSainsHijau';

export type LayarAspectRatio = '16:9' | '9:16' | '4:5' | '1:1' | '4:3' | '21:9';

export type LayarFilterId =
  | 'normal'
  | 'vivid'
  | 'cinematic'
  | 'noir'
  | 'warm'
  | 'cool';

export interface LayarFilterPresetMeta {
  id: LayarFilterId;
  label: string;
  cssFilter: string;
}

export const LAYAR_FILTER_PRESETS: LayarFilterPresetMeta[] = [
  { id: 'normal', label: 'Asal', cssFilter: 'none' },
  { id: 'vivid', label: 'Vivid', cssFilter: 'saturate(1.45) contrast(1.08)' },
  { id: 'cinematic', label: 'Sinematik', cssFilter: 'contrast(1.18) saturate(0.88) sepia(0.14)' },
  { id: 'noir', label: 'Noir B&W', cssFilter: 'grayscale(1) contrast(1.3)' },
  { id: 'warm', label: 'Hangat', cssFilter: 'sepia(0.28) saturate(1.2) brightness(1.04)' },
  { id: 'cool', label: 'Sejuk', cssFilter: 'hue-rotate(12deg) saturate(1.1) contrast(1.05)' },
];

export interface LayarColorAdjustments {
  brightness: number; // 50..150 (%)
  contrast: number; // 50..150 (%)
  saturation: number; // 0..200 (%)
}

export const DEFAULT_COLOR_ADJUSTMENTS: LayarColorAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
};

export interface LayarSubtitleCue {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
}

export type LayarAnimationCategory = 'masuk' | 'keluar' | 'kekombo';

export type LayarAnimationType =
  | 'fade-in-out'
  | 'slide-up-down'
  | 'zoom-in-out'
  | 'pop-bounce'
  | 'pan-zoom'
  | 'spin'
  | 'shake'
  | 'pendulum'
  | 'wave'
  | 'typewriter'
  | 'glitch-in'
  | 'neon-pulse'
  | 'flip-3d'
  | 'blur-in'
  | 'slide-left-right'
  // Exit & legacy aliases
  | 'fade-out'
  | 'slide-down-out'
  | 'zoom-out'
  | 'spin-out'
  | 'slide-right-out'
  | 'fade-in'
  | 'slide-up'
  | 'zoom-pulse'
  | 'spin-in'
  | 'wipe-right'
  | 'slide-left'
  | 'ken-burns'
  | 'bounce-pop';

export interface LayarAnimationPresetMeta {
  type: LayarAnimationType;
  label: string;
  shortLabel: string;
  description: string;
  category: LayarAnimationCategory;
}

export const LAYAR_ANIMATION_PRESETS: LayarAnimationPresetMeta[] = [
  // 15 Primary Interactive Presets categorized into Masuk (In), Keluar (Out), and Kekombo (Combo)
  {
    type: 'fade-in-out',
    label: 'Fade In/Out',
    shortLabel: 'Fade',
    description: 'Pudar masuk & keluar licin',
    category: 'masuk',
  },
  {
    type: 'slide-up-down',
    label: 'Slide Up/Down',
    shortLabel: 'Slide ↕',
    description: 'Luncur menegak atas/bawah',
    category: 'masuk',
  },
  {
    type: 'zoom-in-out',
    label: 'Zoom In/Out',
    shortLabel: 'Zoom',
    description: 'Zum masuk & keluar dinamik',
    category: 'masuk',
  },
  {
    type: 'pop-bounce',
    label: 'Pop/Bounce',
    shortLabel: 'Pop',
    description: 'Lantunan spring anjal',
    category: 'masuk',
  },
  {
    type: 'spin',
    label: 'Spin',
    shortLabel: 'Spin',
    description: 'Putaran masuk 360°',
    category: 'masuk',
  },
  {
    type: 'typewriter',
    label: 'Typewriter',
    shortLabel: 'Type',
    description: 'Dedahan jalur demi jalur',
    category: 'masuk',
  },
  {
    type: 'glitch-in',
    label: 'Glitch In',
    shortLabel: 'Glitch',
    description: 'Kemasukan herotan siber',
    category: 'masuk',
  },
  {
    type: 'blur-in',
    label: 'Blur In',
    shortLabel: 'Blur',
    description: 'Kabur ke fokus tajam',
    category: 'masuk',
  },
  {
    type: 'slide-left-right',
    label: 'Slide Left/Right',
    shortLabel: 'Slide ↔',
    description: 'Luncur mendatar kiri/kanan',
    category: 'masuk',
  },
  // Keluar (Out)
  {
    type: 'fade-out',
    label: 'Fade Out',
    shortLabel: 'Out Fade',
    description: 'Pudar keluar di hujung klip',
    category: 'keluar',
  },
  {
    type: 'slide-down-out',
    label: 'Slide Down Out',
    shortLabel: 'Out ↓',
    description: 'Luncur turun ketika keluar',
    category: 'keluar',
  },
  {
    type: 'zoom-out',
    label: 'Zoom Out',
    shortLabel: 'Out Zoom',
    description: 'Kecilkan zum keluar',
    category: 'keluar',
  },
  {
    type: 'spin-out',
    label: 'Spin Out',
    shortLabel: 'Out Spin',
    description: 'Putar keluar pantas',
    category: 'keluar',
  },
  {
    type: 'slide-right-out',
    label: 'Slide Right Out',
    shortLabel: 'Out →',
    description: 'Luncur keluar ke kanan',
    category: 'keluar',
  },
  // Kekombo (Combo)
  {
    type: 'pan-zoom',
    label: 'Pan & Zoom',
    shortLabel: 'PanZoom',
    description: 'Gerakan sinematik Ken Burns',
    category: 'kekombo',
  },
  {
    type: 'shake',
    label: 'Shake',
    shortLabel: 'Shake',
    description: 'Gegaran tenaga berterusan',
    category: 'kekombo',
  },
  {
    type: 'pendulum',
    label: 'Pendulum',
    shortLabel: 'Pendulum',
    description: 'Ayunan bandul berirama',
    category: 'kekombo',
  },
  {
    type: 'wave',
    label: 'Wave',
    shortLabel: 'Wave',
    description: 'Alunan gelombang lembut',
    category: 'kekombo',
  },
  {
    type: 'neon-pulse',
    label: 'Neon Pulse',
    shortLabel: 'Neon',
    description: 'Denyutan cahaya & skala neon',
    category: 'kekombo',
  },
  {
    type: 'flip-3d',
    label: '3D Flip',
    shortLabel: '3D Flip',
    description: 'Kilasan perspektif 3D',
    category: 'kekombo',
  },
];

export type LayarTransitionType =
  | 'none'
  | 'crossfade'
  | 'fade-to-black'
  | 'fade-to-white'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'wipe'
  | 'zoom-in'
  | 'blur-dissolve';

export interface LayarTransitionConfig {
  type: LayarTransitionType;
  duration: number; // 0.2s .. 2.0s (default 0.5s)
}

export interface LayarTransitionPresetMeta {
  type: LayarTransitionType;
  label: string;
  shortLabel: string;
  description: string;
}

export const DEFAULT_LAYAR_TRANSITION_DURATION = 0.5;

export const LAYAR_TRANSITION_PRESETS: LayarTransitionPresetMeta[] = [
  {
    type: 'none',
    label: 'Tiada',
    shortLabel: 'Cut',
    description: 'Potongan terus tanpa peralihan',
  },
  {
    type: 'crossfade',
    label: 'Pudar Silang',
    shortLabel: 'Silang',
    description: 'Crossfade / Dissolve licin antara klip',
  },
  {
    type: 'fade-to-black',
    label: 'Pudar ke Hitam',
    shortLabel: 'Hitam',
    description: 'Pudar ke hitam kemudian muncul klip baharu',
  },
  {
    type: 'fade-to-white',
    label: 'Pudar ke Putih',
    shortLabel: 'Putih',
    description: 'Pudar ke putih kemudian muncul klip baharu',
  },
  {
    type: 'slide-left',
    label: 'Gelongsor Kiri',
    shortLabel: '← Kiri',
    description: 'Klip keluar & masuk ke kiri',
  },
  {
    type: 'slide-right',
    label: 'Gelongsor Kanan',
    shortLabel: 'Kanan →',
    description: 'Klip keluar & masuk ke kanan',
  },
  {
    type: 'slide-up',
    label: 'Gelongsor Atas',
    shortLabel: '↑ Atas',
    description: 'Klip keluar & masuk ke atas',
  },
  {
    type: 'wipe',
    label: 'Sapu',
    shortLabel: 'Sapu',
    description: 'Dedahan mendatar menggunakan topeng klip',
  },
  {
    type: 'zoom-in',
    label: 'Zum Masuk',
    shortLabel: 'Zum',
    description: 'Klip A membesar & memudar ke Klip B',
  },
  {
    type: 'blur-dissolve',
    label: 'Kabur',
    shortLabel: 'Kabur',
    description: 'Pudar silang bersama efek kabur halus',
  },
];

export interface LayarTransitionPairLike {
  id: string;
  startTime: number;
  endTime: number;
  transitionOut?: LayarTransitionConfig;
}

export interface LayarActiveTransitionInfo<T extends LayarTransitionPairLike = LayarTransitionPairLike> {
  clipA: T;
  clipB: T;
  seamTime: number;
  duration: number;
  startTime: number;
  endTime: number;
  progress: number; // 0..1
  config: LayarTransitionConfig;
}

export function getMaxTransitionDuration(clipADur: number, clipBDur: number): number {
  const shortest = Math.max(0.1, Math.min(clipADur, clipBDur));
  const halfShortest = Math.floor((shortest * 0.5) * 10) / 10;
  return Math.max(0.2, Math.min(2.0, halfShortest || 0.2));
}

export function clampTransitionDuration(
  requestedSec: number,
  clipADur: number,
  clipBDur: number
): number {
  const maxAllowed = Math.min(2.0, Math.max(0.05, Math.min(clipADur, clipBDur) * 0.5));
  const minAllowed = Math.min(0.2, maxAllowed);
  const clamped = Math.max(minAllowed, Math.min(maxAllowed, Number(requestedSec) || DEFAULT_LAYAR_TRANSITION_DURATION));
  return Number(clamped.toFixed(2));
}

export function areBaseClipsAdjacent(
  clipA: Pick<LayarTransitionPairLike, 'startTime' | 'endTime'>,
  clipB: Pick<LayarTransitionPairLike, 'startTime' | 'endTime'>,
  toleranceSec = 0.2
): boolean {
  return Math.abs(clipB.startTime - clipA.endTime) <= toleranceSec;
}

export function findActiveTransitionAtTime<T extends LayarTransitionPairLike>(
  clips: T[],
  timeSec: number
): LayarActiveTransitionInfo<T> | null {
  const valid = clips
    .filter((c) => c.endTime > c.startTime)
    .sort((a, b) => a.startTime - b.startTime);

  for (let i = 0; i < valid.length - 1; i++) {
    const clipA = valid[i];
    const clipB = valid[i + 1];
    const tr = clipA.transitionOut;
    if (!tr || tr.type === 'none') continue;
    if (!areBaseClipsAdjacent(clipA, clipB)) continue;

    const clipADur = Math.max(0.1, clipA.endTime - clipA.startTime);
    const clipBDur = Math.max(0.1, clipB.endTime - clipB.startTime);
    const dur = clampTransitionDuration(tr.duration, clipADur, clipBDur);
    const seamTime = (clipA.endTime + clipB.startTime) * 0.5;
    const startTime = seamTime - dur * 0.5;
    const endTime = seamTime + dur * 0.5;

    if (timeSec >= startTime && timeSec <= endTime && endTime > startTime) {
      const progress = Math.max(0, Math.min(1, (timeSec - startTime) / (endTime - startTime)));
      return {
        clipA,
        clipB,
        seamTime,
        duration: dur,
        startTime,
        endTime,
        progress,
        config: { type: tr.type, duration: dur },
      };
    }
  }
  return null;
}

export function mapBentangAnimStyleToLayarAnim(styleId: string): LayarAnimationType | null {
  switch (styleId) {
    case 'tiada':
      return null;
    case 'pudar':
    case 'lenyap':
    case 'muncul':
      return 'fade-in-out';
    case 'terbang_masuk':
    case 'naik':
    case 'kuali':
    case 'terapung_masuk':
    case 'baselines':
      return 'slide-up-down';
    case 'drift':
    case 'tectonik':
    case 'tarik':
      return 'slide-left-right';
    case 'pop':
    case 'lantun':
    case 'lantun_masuk':
    case 'sukses':
      return 'pop-bounce';
    case 'zum':
    case 'zoom_masuk':
    case 'bentuk':
      return 'zoom-in-out';
    case 'kabur':
      return 'blur-in';
    case 'pusing':
    case 'roda':
    case 'membesar_pusing':
    case 'pusing_pivot':
      return 'spin';
    case 'gegar':
    case 'kilat':
      return 'shake';
    case 'ayun':
    case 'jongkang_jongket':
      return 'pendulum';
    case 'ombak':
      return 'wave';
    case 'sapu':
    case 'belah':
    case 'tiris':
    case 'bar_rawak':
      return 'typewriter';
    case 'balik':
    case 'swivel':
      return 'flip-3d';
    case 'denyut':
    case 'denyut_warna':
    case 'kilat_tebal':
      return 'neon-pulse';
    case 'pudar_keluar':
    case 'hilang':
    case 'ketelusan':
      return 'fade-out';
    case 'terbang_keluar':
    case 'terapung_keluar':
      return 'slide-down-out';
    case 'zum_keluar':
    case 'membesar_kecut':
      return 'zoom-out';
    case 'kecut_pusing':
    case 'pusing_pivot_keluar':
    case 'roda_keluar':
      return 'spin-out';
    case 'sapu_keluar':
    case 'belah_keluar':
    case 'bar_rawak_keluar':
      return 'slide-right-out';
    default:
      return 'fade-in-out';
  }
}

export type LayarVisualEffectCategory = 'Basic' | 'Retro/Vibe' | 'Glitch' | 'Cinematic' | 'Pro' | 'Sains';

export type LayarVisualEffectId =
  | 'none'
  | 'blur'
  | 'edge-glow'
  | 'dreamy'
  | 'retro-vhs'
  | 'rgb-glitch'
  | 'camera-shake'
  | 'strobe-flash'
  | 'negative'
  | 'pixelate'
  | 'bw-film'
  | 'neon-border'
  | 'old-film-scratches'
  | 'radial-blur'
  | 'split-screen'
  | 'cinema-vignette'
  | 'photochrom'
  | LayarExtendedEffectId;

export interface LayarVisualEffectMeta {
  id: LayarVisualEffectId;
  label: string;
  category: LayarVisualEffectCategory;
  desc: string;
  accent: string;
}

export const LAYAR_VISUAL_EFFECT_PRESETS: LayarVisualEffectMeta[] = [
  // Basic
  { id: 'blur', label: 'Blur', category: 'Basic', desc: 'Kabur lembut fokus Gaussian', accent: '#38BDF8' },
  { id: 'edge-glow', label: 'Edge Glow', category: 'Basic', desc: 'Sinaran tepi bercahaya', accent: '#22D3EE' },
  { id: 'negative', label: 'Negative', category: 'Basic', desc: 'Songsangan warna negatif', accent: '#F472B6' },
  { id: 'bw-film', label: 'B&W Film', category: 'Basic', desc: 'Filem monokrom kontras tinggi', accent: '#94A3B8' },
  // Retro/Vibe
  { id: 'dreamy', label: 'Dreamy', category: 'Retro/Vibe', desc: 'Kabus pastel & cahaya hangat', accent: '#C084FC' },
  { id: 'retro-vhs', label: 'Retro VHS', category: 'Retro/Vibe', desc: 'Jalur imbasan pita analog 90an', accent: '#FB923C' },
  { id: 'pixelate', label: 'Pixelate', category: 'Retro/Vibe', desc: 'Mozek piksel arked 8-bit', accent: '#4ADE80' },
  { id: 'old-film-scratches', label: 'Old Film Scratches', category: 'Retro/Vibe', desc: 'Calar projektor vintaj & debu', accent: '#FBBF24' },
  { id: 'photochrom', label: 'Photochrom', category: 'Retro/Vibe', desc: 'Warna poskad litograf vintaj hangat & kontras kaya', accent: '#E07A5F' },
  // Glitch
  { id: 'rgb-glitch', label: 'RGB Glitch', category: 'Glitch', desc: 'Pemisahan saluran merah/sian', accent: '#F43F5E' },
  { id: 'camera-shake', label: 'Camera Shake', category: 'Glitch', desc: 'Hentakan kamera aksi', accent: '#EF4444' },
  { id: 'strobe-flash', label: 'Strobe Flash', category: 'Glitch', desc: 'Kelipan strob kelab malam', accent: '#E879F9' },
  { id: 'neon-border', label: 'Neon Border', category: 'Glitch', desc: 'Bingkai neon siber berdenyut', accent: '#06B6D4' },
  // Cinematic
  { id: 'radial-blur', label: 'Radial Blur', category: 'Cinematic', desc: 'Kabur zum memusat sinematik', accent: '#818CF8' },
  { id: 'split-screen', label: 'Split Screen', category: 'Cinematic', desc: 'Klon skrin kembar 2-panel', accent: '#34D399' },
  { id: 'cinema-vignette', label: 'Cinema Vignette', category: 'Cinematic', desc: 'Suar lensa & vinyet pawagam', accent: '#F59E0B' },
];

export interface LayarCropRect {
  x: number; // 0..1
  y: number; // 0..1
  w: number; // 0.05..1
  h: number; // 0.05..1
}

export type LayarMediaType = 'image' | 'video' | 'ppt';

export interface LayarPhotoLayer {
  id: string;
  name: string;
  layerKind?: 'photo' | 'video' | 'ppt' | 'text' | 'sticker';
  mediaType?: LayarMediaType;
  src: string;
  originalSrc: string;
  mediaBlobKey?: string;
  thumbnailSrc?: string;
  videoDuration?: number;
  mediaOffset?: number; // seconds offset into video when split (Kerat/Pisah)
  x: number; // normalized 0..1 canvas center X
  y: number; // normalized 0..1 canvas center Y
  scale: number; // relative base size factor (0.1..3.0)
  rotation: number; // degrees (-180..180)
  opacity: number; // 0..1
  visible: boolean;
  locked: boolean;
  crop: LayarCropRect;
  bgRemoved: boolean;
  bgThreshold: number;
  startTime: number; // seconds
  endTime: number; // seconds
  animations: LayarAnimationType[]; // max 3 simultaneous
  accentColor: string;
  textContent?: string;
  stabilizeLevel?: LayarStabilizeLevel;
  deblurAmount?: number; // 0..100 (%)
  blendAmount?: number; // 0..100 (%, default 100)
  timesCount?: LayarMotionBlurTimes; // 1 | 2 | 3 | 4 | 6 | 8 (default 1)
  motionBlur?: LayarMotionBlurConfig; // backward-compatible mirror
  kaburConfig?: LayarKaburConfig;
  opticalFlow?: LayarOpticalFlowValue; // 0 | 30 | 50 | 60 | 80
  isFreezeFrame?: boolean;
  freeze?: boolean;
}

export type LayarOpticalFlowValue = 0 | 30 | 50 | 60 | 80;

export type LayarStabilizeLevel = 0 | 1 | 2 | 3;

export type LayarMotionBlurTimes = 1 | 2 | 3 | 4 | 6 | 8;

export type LayarKaburMode = 'deblur' | 'motion' | 'blur';

export type LayarDeblurAlgorithm = 'unsharp' | 'wiener' | 'richardson-lucy';

export type LayarDeblurIterations = 2 | 4 | 8 | 12;

export interface LayarKaburConfig {
  activeMode: LayarKaburMode;
  // Tab 1: Deblur (sharpness & blur restoration)
  deblurAlgorithm: LayarDeblurAlgorithm;
  deblurAmount: number; // 0..100 (%)
  deblurBlend: number; // 0..100 (%)
  deblurIterations: LayarDeblurIterations; // 2 | 4 | 8 | 12 (Richardson-Lucy)
  // Tab 2: Motion Blur Reduction (directional linear PSF deconvolution)
  motionEnabled: boolean;
  motionAutoAngle: boolean;
  motionAngleDeg: number; // 0..180 deg
  motionLengthPx: number; // 1..24 px
  motionStrength: number; // 0..100 (%)
  motionBlend: number; // 0..100 (%)
  // Tab 3: Kabur / True Gaussian Blur (separate from Deblur)
  blurAmount: number; // 0..100 (%)
}

export const DEFAULT_LAYAR_KABUR_CONFIG: LayarKaburConfig = {
  activeMode: 'deblur',
  deblurAlgorithm: 'unsharp',
  deblurAmount: 0,
  deblurBlend: 100,
  deblurIterations: 4,
  motionEnabled: false,
  motionAutoAngle: true,
  motionAngleDeg: 0,
  motionLengthPx: 6,
  motionStrength: 0,
  motionBlend: 100,
  blurAmount: 0,
};

export interface LayarMotionBlurConfig {
  blur: number; // 0..100 (%) — legacy mirror of deblurAmount
  blend: number; // 0..100 (%)
  times: LayarMotionBlurTimes; // 1 = Once, 2 = 2x, 3 = 3x, 4 = 4x, 6 = 6x, 8 = 8x
}

export const DEFAULT_MOTION_BLUR_CONFIG: LayarMotionBlurConfig = {
  blur: 0,
  blend: 100,
  times: 1,
};

export const MAX_LAYER_SLOTS = 10;
export const MAX_AUDIO_SLOTS = 7;

export type LayarLayerSlotIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type LayarAudioSlotIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type LayarAudioPresetId =
  // 12 BGM Tracks
  | 'bgm-vlogger-pop'
  | 'bgm-lofi-healing'
  | 'bgm-jungle-expedition'
  | 'bgm-tropical-island'
  | 'bgm-cameron-acoustic'
  | 'bgm-camping-indie'
  | 'bgm-family-cheerful'
  | 'bgm-oyen-comedy'
  | 'bgm-eco-cinematic'
  | 'bgm-foodie-ukulele'
  | 'corporate-beat'
  | 'reels-groove'
  // 12 SFX Tracks
  | 'sfx-birds-chirp'
  | 'sfx-coffee-bell'
  | 'sfx-hornbill-call'
  | 'sfx-ocean-waves'
  | 'sfx-wind-mist'
  | 'sfx-campfire-crackle'
  | 'sfx-crowd-cheer'
  | 'sfx-cat-meow'
  | 'sfx-water-splash'
  | 'sfx-camera-shutter'
  | 'sfx-boing-comedy'
  | 'voice-chime';

export interface LayarAudioLibraryItem {
  id: LayarAudioPresetId;
  label: string;
  category: 'bgm' | 'sfx';
  mood: string;
  bpmOrNote: string;
  templateHint?: string;
}

export const LAYAR_AUDIO_LIBRARY: LayarAudioLibraryItem[] = [
  // 12 Lagu Latar (BGM)
  { id: 'bgm-vlogger-pop', label: 'Pop Ceria Hujung Minggu', category: 'bgm', mood: 'Ceria', bpmOrNote: '124 BPM', templateHint: 'Vlog Santai' },
  { id: 'bgm-lofi-healing', label: 'Lo-Fi Kafe & Hujan', category: 'bgm', mood: 'Tenang', bpmOrNote: '82 BPM', templateHint: 'Port Healing' },
  { id: 'bgm-jungle-expedition', label: 'Rentak Rimba & Dram', category: 'bgm', mood: 'Pengembaraan', bpmOrNote: '108 BPM', templateHint: 'Khazanah Hutan' },
  { id: 'bgm-tropical-island', label: 'Tropika Pulau Ukulele', category: 'bgm', mood: 'Musim Panas', bpmOrNote: '116 BPM', templateHint: 'Kembara Pulau' },
  { id: 'bgm-cameron-acoustic', label: 'Akustik Bukit Teh', category: 'bgm', mood: 'Damai', bpmOrNote: '92 BPM', templateHint: 'Cameron Highland' },
  { id: 'bgm-camping-indie', label: 'Indie Unggun Malam', category: 'bgm', mood: 'Hangat', bpmOrNote: '96 BPM', templateHint: 'Camping Sungai' },
  { id: 'bgm-family-cheerful', label: 'Marimba Keluarga Ceria', category: 'bgm', mood: 'Riang', bpmOrNote: '118 BPM', templateHint: 'Taman Haiwan' },
  { id: 'bgm-oyen-comedy', label: 'Funky Komedi Si Oyen', category: 'bgm', mood: 'Kelakar', bpmOrNote: '132 BPM', templateHint: 'Komedi Si Oyen' },
  { id: 'bgm-eco-cinematic', label: 'Sinematik Alam & Harapan', category: 'bgm', mood: 'Inspirasi', bpmOrNote: '90 BPM', templateHint: 'Cintai Alam' },
  { id: 'bgm-foodie-ukulele', label: 'Bossa Piknik Santai', category: 'bgm', mood: 'Sedap', bpmOrNote: '112 BPM', templateHint: 'Makanan & Piknik' },
  { id: 'corporate-beat', label: 'Korporat Moden', category: 'bgm', mood: 'Profesional', bpmOrNote: '120 BPM' },
  { id: 'reels-groove', label: 'Reels Groove Energetik', category: 'bgm', mood: 'Trending', bpmOrNote: '128 BPM' },
  // 12 Kesan Bunyi (SFX)
  { id: 'sfx-birds-chirp', label: 'Kicauan Burung Pagi', category: 'sfx', mood: 'Alam', bpmOrNote: 'Ambien', templateHint: 'Vlog Santai' },
  { id: 'sfx-coffee-bell', label: 'Loceng Kafe & Cawan', category: 'sfx', mood: 'Kafe', bpmOrNote: 'Kesan', templateHint: 'Port Healing' },
  { id: 'sfx-hornbill-call', label: 'Seruan Enggang Hutan', category: 'sfx', mood: 'Hutan', bpmOrNote: 'Hidupan Liar', templateHint: 'Khazanah Hutan' },
  { id: 'sfx-ocean-waves', label: 'Ombak Pantai Tropika', category: 'sfx', mood: 'Pantai', bpmOrNote: 'Ambien', templateHint: 'Kembara Pulau' },
  { id: 'sfx-wind-mist', label: 'Angin Kabus Sejuk', category: 'sfx', mood: 'Bukit', bpmOrNote: 'Ambien', templateHint: 'Cameron Highland' },
  { id: 'sfx-campfire-crackle', label: 'Unggun Api & Cengkerik', category: 'sfx', mood: 'Malam', bpmOrNote: 'Ambien', templateHint: 'Camping Sungai' },
  { id: 'sfx-crowd-cheer', label: 'Sorakan & Tepukan Ceria', category: 'sfx', mood: 'Reaksi', bpmOrNote: 'Kesan', templateHint: 'Taman Haiwan' },
  { id: 'sfx-cat-meow', label: 'Meow Si Oyen Manja', category: 'sfx', mood: 'Komedi', bpmOrNote: 'Haiwan', templateHint: 'Komedi Si Oyen' },
  { id: 'sfx-water-splash', label: 'Aliran & Percikan Sungai', category: 'sfx', mood: 'Air', bpmOrNote: 'Ambien', templateHint: 'Cintai Alam' },
  { id: 'sfx-camera-shutter', label: 'Shutter Kamera & Pop', category: 'sfx', mood: 'Transisi', bpmOrNote: 'Kesan', templateHint: 'Makanan & Piknik' },
  { id: 'sfx-boing-comedy', label: 'Boing Kartun Melompat', category: 'sfx', mood: 'Komedi', bpmOrNote: 'Kesan' },
  { id: 'voice-chime', label: 'Chime Suara & Petikan', category: 'sfx', mood: 'Notifikasi', bpmOrNote: 'Kesan' },
];

export interface LayarAudioTrack {
  id: string;
  slotIndex: LayarAudioSlotIndex;
  name: string;
  sourceLabel: string;
  volume: number; // 0..1
  muted: boolean;
  trimStart: number; // seconds
  trimEnd: number; // seconds
  duration: number; // buffer duration seconds
  waveformPeaks: number[]; // normalized 0..1
  buffer: AudioBuffer | null;
  bufferOffset?: number; // seconds offset into buffer when split
  synthPresetId?: LayarAudioPresetId;
  speed?: number; // per-clip playback rate (0.5..8)
  noiseReduction?: number; // 0..100 (%)
  volumeBoostPct?: number; // 100..300 (%) audio boost gain
  mediaBlobKey?: string;
}

export const ASPECT_RATIO_DIMENSIONS: Record<
  LayarAspectRatio,
  { width: number; height: number; label: string; shortLabel: string }
> = {
  '16:9': {
    width: 1280,
    height: 720,
    label: '16:9',
    shortLabel: '16:9',
  },
  '9:16': {
    width: 720,
    height: 1280,
    label: '9:16',
    shortLabel: '9:16',
  },
  '4:5': {
    width: 1080,
    height: 1350,
    label: '4:5',
    shortLabel: '4:5',
  },
  '1:1': {
    width: 1080,
    height: 1080,
    label: '1:1',
    shortLabel: '1:1',
  },
  '4:3': {
    width: 1200,
    height: 900,
    label: '4:3',
    shortLabel: '4:3',
  },
  '21:9': {
    width: 1680,
    height: 720,
    label: '21:9',
    shortLabel: '21:9',
  },
};

export const TIMELINE_DURATION_SEC = 15;

export const LAYER_ACCENT_COLORS = [
  '#FDBA74', // L01
  '#F9A8D4', // L02
  '#7DD3FC', // L03
  '#C4B5FD', // L04
  '#FDE68A', // L05
  '#86EFAC', // L06
  '#FDA4AF', // L07
  '#5EEAD4', // L08
  '#A5B4FC', // L09
  '#FCD34D', // L10
];

export interface SampleAssetDefinition {
  id: string;
  name: string;
  category: string;
  dataUrl: string;
  defaultScale: number;
  defaultX: number;
  defaultY: number;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

let cachedSampleAssets: SampleAssetDefinition[] | null = null;

export function getBuiltInSampleAssets(): SampleAssetDefinition[] {
  if (cachedSampleAssets) return cachedSampleAssets;
  if (typeof document === 'undefined') return [];

  const assets: SampleAssetDefinition[] = [];

  // 1. Studio Metallic Backdrop (16:9 presentation stage)
  {
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 540;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(0.55, '#1E293B');
    grad.addColorStop(1, '#312E81');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    // Subtle geometric studio grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 960; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 540);
      ctx.stroke();
    }
    for (let y = 0; y <= 540; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(960, y);
      ctx.stroke();
    }

    // Glowing architectural studio rings
    const rad = ctx.createRadialGradient(720, 140, 20, 720, 140, 320);
    rad.addColorStop(0, 'rgba(79, 70, 229, 0.45)');
    rad.addColorStop(1, 'rgba(79, 70, 229, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 960, 540);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('ANNUAL KEYNOTE 2026', 64, 120);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('Digital Media & Strategic Growth Briefing', 64, 162);

    ctx.fillStyle = '#4F46E5';
    drawRoundedRectPath(ctx, 64, 192, 160, 8, 4);
    ctx.fill();

    assets.push({
      id: 'sample-backdrop',
      name: 'Keynote Stage Backdrop',
      category: 'Presentation',
      dataUrl: c.toDataURL('image/png'),
      defaultScale: 1.55,
      defaultX: 0.5,
      defaultY: 0.5,
    });
  }

  // 2. Creator Portrait Card (white background — ideal for Remove Background!)
  {
    const c = document.createElement('canvas');
    c.width = 520;
    c.height = 520;
    const ctx = c.getContext('2d')!;
    // Solid white background so Smart Remove Background can strip it cleanly
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 520, 520);

    // Circular studio badge + stylized presenter portrait
    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.arc(260, 260, 185, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(260, 260, 168, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders / blazer
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(260, 385, 115, 78, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Collar & tie
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(222, 315);
    ctx.lineTo(260, 375);
    ctx.lineTo(298, 315);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4F46E5';
    ctx.beginPath();
    ctx.moveTo(250, 330);
    ctx.lineTo(270, 330);
    ctx.lineTo(266, 385);
    ctx.lineTo(254, 385);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(260, 222, 68, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(260, 200, 70, Math.PI, Math.PI * 2);
    ctx.fill();

    // Glasses
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    drawRoundedRectPath(ctx, 212, 206, 40, 26, 6);
    ctx.stroke();
    drawRoundedRectPath(ctx, 268, 206, 40, 26, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(252, 218);
    ctx.lineTo(268, 218);
    ctx.stroke();

    // Studio microphone icon at bottom right of badge
    ctx.fillStyle = '#0F172A';
    drawRoundedRectPath(ctx, 355, 290, 36, 64, 18);
    ctx.fill();
    ctx.strokeStyle = '#4F46E5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(373, 335, 28, 0, Math.PI);
    ctx.stroke();

    assets.push({
      id: 'sample-presenter',
      name: 'Presenter Cutout (White BG)',
      category: 'Influencer',
      dataUrl: c.toDataURL('image/png'),
      defaultScale: 0.72,
      defaultX: 0.25,
      defaultY: 0.56,
    });
  }

  // 3. Q4 Growth Analytics Card
  {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 420;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#F8FAFC';
    drawRoundedRectPath(ctx, 12, 12, 616, 396, 28);
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Audience Engagement Growth', 48, 72);
    ctx.fillStyle = '#4F46E5';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('+184.6%', 48, 130);

    const bars = [110, 145, 130, 195, 235, 290];
    const barColors = ['#CBD5E1', '#94A3B8', '#64748B', '#6366F1', '#4F46E5', '#312E81'];
    bars.forEach((h, i) => {
      const bx = 54 + i * 90;
      const by = 355 - h * 0.65;
      ctx.fillStyle = barColors[i];
      drawRoundedRectPath(ctx, bx, by, 64, h * 0.65, 10);
      ctx.fill();
    });

    assets.push({
      id: 'sample-chart',
      name: 'Growth Metrics Card',
      category: 'Business',
      dataUrl: c.toDataURL('image/png'),
      defaultScale: 0.85,
      defaultX: 0.68,
      defaultY: 0.54,
    });
  }

  // 4. Studio Product Camera / Gadget on White Background (Great for Remove BG + Crop)
  {
    const c = document.createElement('canvas');
    c.width = 500;
    c.height = 400;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 500, 400);

    // Camera body
    ctx.fillStyle = '#334155';
    drawRoundedRectPath(ctx, 90, 110, 320, 210, 26);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    drawRoundedRectPath(ctx, 185, 76, 130, 46, 14);
    ctx.fill();

    // Brushed aluminum top plate
    const plateGrad = ctx.createLinearGradient(90, 110, 410, 110);
    plateGrad.addColorStop(0, '#CBD5E1');
    plateGrad.addColorStop(0.5, '#F8FAFC');
    plateGrad.addColorStop(1, '#94A3B8');
    ctx.fillStyle = plateGrad;
    drawRoundedRectPath(ctx, 90, 110, 320, 42, 16);
    ctx.fill();

    // Lens
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(250, 222, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 8;
    ctx.stroke();

    const lensGrad = ctx.createRadialGradient(232, 204, 8, 250, 222, 60);
    lensGrad.addColorStop(0, '#6366F1');
    lensGrad.addColorStop(0.5, '#1E1B4B');
    lensGrad.addColorStop(1, '#020617');
    ctx.fillStyle = lensGrad;
    ctx.beginPath();
    ctx.arc(250, 222, 56, 0, Math.PI * 2);
    ctx.fill();

    // Red record dot
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(368, 178, 10, 0, Math.PI * 2);
    ctx.fill();

    assets.push({
      id: 'sample-camera',
      name: 'Studio Camera Gear (White BG)',
      category: 'Influencer',
      dataUrl: c.toDataURL('image/png'),
      defaultScale: 0.62,
      defaultX: 0.78,
      defaultY: 0.25,
    });
  }

  // 5. Lower-Third Callout Banner
  {
    const c = document.createElement('canvas');
    c.width = 760;
    c.height = 140;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 760, 140);

    const grad = ctx.createLinearGradient(0, 0, 760, 0);
    grad.addColorStop(0, '#4F46E5');
    grad.addColorStop(1, '#1E293B');
    ctx.fillStyle = grad;
    drawRoundedRectPath(ctx, 10, 14, 740, 112, 24);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('SUBSCRIBE & FOLLOW FOR MORE', 48, 68);
    ctx.fillStyle = '#C7D2FE';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('@layar.studio · Business & Creator Suite', 48, 104);

    assets.push({
      id: 'sample-banner',
      name: 'Creator Callout Banner',
      category: 'Overlay',
      dataUrl: c.toDataURL('image/png'),
      defaultScale: 0.9,
      defaultX: 0.5,
      defaultY: 0.86,
    });
  }

  cachedSampleAssets = assets;
  return assets;
}

/**
 * Smart Background Removal (Flood-fill from edges + threshold color distance)
 * Removes white/solid edge-connected backgrounds immediately on an offscreen canvas.
 */
export function removeBackgroundSmart(
  srcDataUrl: string,
  threshold = 42
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(srcDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Sample 4 corners to determine dominant background color
      const cornerCoords = [
        [0, 0],
        [w - 1, 0],
        [0, h - 1],
        [w - 1, h - 1],
      ];
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let count = 0;
      for (const [cx, cy] of cornerCoords) {
        const idx = (cy * w + cx) * 4;
        if (data[idx + 3] > 20) {
          sumR += data[idx];
          sumG += data[idx + 1];
          sumB += data[idx + 2];
          count++;
        }
      }
      if (count === 0) {
        resolve(srcDataUrl);
        return;
      }

      const bgR = sumR / count;
      const bgG = sumG / count;
      const bgB = sumB / count;
      const distLimit = threshold * 1.9;
      const featherBand = 22;

      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const colorDist = (pixelIdx: number) => {
        const i = pixelIdx * 4;
        const dr = data[i] - bgR;
        const dg = data[i + 1] - bgG;
        const db = data[i + 2] - bgB;
        return Math.sqrt(dr * dr + dg * dg + db * db);
      };

      const pushIfBg = (x: number, y: number) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        const p = y * w + x;
        if (visited[p]) return;
        if (colorDist(p) <= distLimit + featherBand) {
          visited[p] = 1;
          queue[tail++] = p;
        }
      };

      // Seed BFS flood-fill around entire perimeter
      for (let x = 0; x < w; x++) {
        pushIfBg(x, 0);
        pushIfBg(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        pushIfBg(0, y);
        pushIfBg(w - 1, y);
      }

      while (head < tail) {
        const p = queue[head++];
        const i = p * 4;
        const d = colorDist(p);
        if (d <= distLimit) {
          data[i + 3] = 0;
        } else {
          const alphaRatio = Math.min(1, Math.max(0, (d - distLimit) / featherBand));
          data[i + 3] = Math.round(data[i + 3] * alphaRatio);
        }

        const x = p % w;
        const y = (p - x) / w;
        if (d <= distLimit) {
          if (x > 0) pushIfBg(x - 1, y);
          if (x < w - 1) pushIfBg(x + 1, y);
          if (y > 0) pushIfBg(x, y - 1);
          if (y < h - 1) pushIfBg(x, y + 1);
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (err) => reject(err);
    img.src = srcDataUrl;
  });
}

export function extractWaveformPeaks(
  buffer: AudioBuffer,
  numBars = 64
): number[] {
  const chData = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(chData.length / numBars));
  const peaks: number[] = [];
  let maxVal = 0.001;
  for (let i = 0; i < numBars; i++) {
    const start = i * blockSize;
    const end = Math.min(chData.length, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j += Math.max(1, Math.floor(blockSize / 32))) {
      const v = Math.abs(chData[j]);
      if (v > peak) peak = v;
    }
    if (peak > maxVal) maxVal = peak;
    peaks.push(peak);
  }
  return peaks.map((p) => Math.max(0.12, p / maxVal));
}

export function generateSynthAudioBuffer(
  ctx: BaseAudioContext,
  presetId: LayarAudioPresetId,
  durationSec = TIMELINE_DURATION_SEC
): AudioBuffer {
  const sampleRate = ctx.sampleRate || 44100;
  const safeDur = Math.max(1, durationSec);
  const length = Math.floor(sampleRate * safeDur);
  const buffer = ctx.createBuffer(2, length, sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  // Deterministic pseudo-noise helper so offline & preview exports stay consistent
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647) * 2 - 1;
  };
  let lpL = 0;
  let lpR = 0;
  const clamp = (v: number) => Math.max(-0.85, Math.min(0.85, v));

  // Helper for melodic BGM tracks with unique scale, tempo, bassline & waveform character
  const renderMelodyBgm = (
    bpm: number,
    scale: number[],
    wave: 'sine' | 'triangle' | 'sawtooth' | 'square',
    kickStrength: number,
    padLevel: number,
    arpMult: number
  ) => {
    const bps = bpm / 60;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const beat = t * bps;
      const beatPhase = beat % 1;
      const stepIdx = Math.floor(beat * arpMult);
      const stepPhase = (beat * arpMult) % 1;
      const note = scale[stepIdx % scale.length];
      const bassNote = scale[Math.floor(beat / 2) % 4] * 0.5;
      const chordRoot = scale[Math.floor(beat / 4) % 4];

      const oscVal = (f: number, phaseT: number) => {
        const ph = (f * phaseT) % 1;
        if (wave === 'sine') return Math.sin(2 * Math.PI * ph);
        if (wave === 'triangle') return 1 - 4 * Math.abs(Math.round(ph - 0.25) - (ph - 0.25));
        if (wave === 'sawtooth') return 2 * ph - 1;
        return ph < 0.5 ? 0.65 : -0.65;
      };

      const kick =
        kickStrength > 0
          ? Math.sin(2 * Math.PI * (52 + 78 * Math.exp(-beatPhase * 20)) * t) *
            Math.exp(-beatPhase * 10) *
            kickStrength
          : 0;
      const melody = oscVal(note, t) * Math.exp(-stepPhase * 5.2) * 0.16;
      const bass = Math.sin(2 * Math.PI * bassNote * t) * Math.exp(-beatPhase * 4.5) * 0.18;
      const pad =
        (Math.sin(2 * Math.PI * chordRoot * t) +
          Math.sin(2 * Math.PI * chordRoot * 1.25 * t) +
          Math.sin(2 * Math.PI * chordRoot * 1.5 * t)) *
        0.33 *
        padLevel;
      const hat =
        stepPhase < 0.08 && kickStrength > 0.12 && stepIdx % 2 === 1
          ? rand() * Math.exp(-stepPhase * 48) * 0.08
          : 0;

      const sL = clamp(kick + melody + bass + pad + hat);
      const sR = clamp(kick + melody * (stepIdx % 2 === 0 ? 0.92 : 1.05) + bass + pad * 0.95 + hat);
      left[i] = sL;
      right[i] = sR;
    }
  };

  switch (presetId) {
    // ── 12 UNIQUE BGM ──
    case 'bgm-vlogger-pop':
      renderMelodyBgm(124, [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33], 'triangle', 0.24, 0.08, 2);
      break;
    case 'bgm-lofi-healing': {
      // Soft Rhodes-like chord loop + gentle rain noise bed
      const chords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 392.0],
      ];
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const c = chords[Math.floor(t / 2.9) % chords.length];
        const env = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.34 * t);
        let pad = 0;
        for (const f of c) pad += Math.sin(2 * Math.PI * f * t) * 0.14;
        const beatPh = (t * (82 / 60)) % 1;
        const softKick = Math.sin(2 * Math.PI * 56 * t) * Math.exp(-beatPh * 14) * 0.14;
        lpL = lpL * 0.94 + rand() * 0.06;
        lpR = lpR * 0.93 + rand() * 0.07;
        left[i] = clamp(pad * env * 0.42 + softKick + lpL * 0.08);
        right[i] = clamp(pad * env * 0.4 + softKick + lpR * 0.08);
      }
      break;
    }
    case 'bgm-jungle-expedition':
      renderMelodyBgm(108, [293.66, 349.23, 440, 523.25, 440, 392, 349.23, 261.63], 'triangle', 0.3, 0.07, 2);
      break;
    case 'bgm-tropical-island':
      renderMelodyBgm(116, [392, 493.88, 587.33, 659.25, 783.99, 659.25, 587.33, 493.88], 'sine', 0.18, 0.09, 2);
      break;
    case 'bgm-cameron-acoustic':
      renderMelodyBgm(92, [329.63, 392, 493.88, 587.33, 493.88, 392, 329.63, 293.66], 'triangle', 0.08, 0.11, 2);
      break;
    case 'bgm-camping-indie':
      renderMelodyBgm(96, [246.94, 329.63, 392, 493.88, 440, 392, 329.63, 293.66], 'sine', 0.14, 0.12, 1.5);
      break;
    case 'bgm-family-cheerful':
      renderMelodyBgm(118, [587.33, 659.25, 739.99, 880, 987.77, 880, 739.99, 659.25], 'sine', 0.16, 0.06, 2);
      break;
    case 'bgm-oyen-comedy':
      renderMelodyBgm(132, [330, 440, 494, 523, 440, 392, 587, 330], 'square', 0.22, 0.04, 2);
      break;
    case 'bgm-eco-cinematic':
      renderMelodyBgm(90, [261.63, 329.63, 392, 523.25, 493.88, 392, 329.63, 261.63], 'sine', 0.12, 0.16, 1);
      break;
    case 'bgm-foodie-ukulele':
      renderMelodyBgm(112, [349.23, 440, 523.25, 659.25, 587.33, 523.25, 440, 392], 'triangle', 0.15, 0.07, 2);
      break;
    case 'corporate-beat': {
      const chords = [
        [261.63, 329.63, 392.0],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66],
      ];
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const chord = chords[Math.floor(t / 2) % chords.length];
        const beatPhase = (t * 2) % 1;
        const kick = Math.sin(2 * Math.PI * (55 + 65 * Math.exp(-beatPhase * 22)) * t) * Math.exp(-beatPhase * 11) * 0.25;
        const padEnv = 0.09 + 0.04 * Math.sin(2 * Math.PI * 0.5 * t);
        let pad = 0;
        for (const n of chord) pad += Math.sin(2 * Math.PI * n * t) * 0.33;
        left[i] = clamp(kick + pad * padEnv);
        right[i] = clamp(kick + pad * padEnv * 0.95);
      }
      break;
    }
    case 'reels-groove': {
      const arpNotes = [440, 523.25, 659.25, 783.99, 659.25, 523.25];
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const step = Math.floor(t * 4);
        const stepPhase = (t * 4) % 1;
        const freq = arpNotes[step % arpNotes.length];
        const pluck = Math.sin(2 * Math.PI * freq * t) * Math.exp(-stepPhase * 6.5) * 0.16;
        const bassFreq = step % 8 < 4 ? 110 : 130.81;
        const bass = Math.sin(2 * Math.PI * bassFreq * t) * Math.exp(-((t * 2) % 1) * 4) * 0.22;
        const val = clamp(pluck + bass);
        left[i] = val;
        right[i] = val * (step % 2 === 0 ? 1 : 0.85);
      }
      break;
    }

    // ── 12 UNIQUE SFX ──
    case 'sfx-birds-chirp':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const cycle = t % 2.4;
        let s = 0;
        if (cycle < 0.18 || (cycle > 0.28 && cycle < 0.44)) {
          const lt = cycle < 0.18 ? cycle : cycle - 0.28;
          const f = 1900 + Math.sin(lt * 52) * 520 + lt * 1200;
          s = Math.sin(2 * Math.PI * f * lt) * Math.sin((lt / 0.18) * Math.PI) * 0.26;
        }
        left[i] = clamp(s);
        right[i] = clamp(s * 0.85);
      }
      break;
    case 'sfx-coffee-bell':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const lt = t % 3.2;
        const s =
          lt < 1.1
            ? (Math.sin(2 * Math.PI * 1396.9 * lt) + 0.45 * Math.sin(2 * Math.PI * 2793.8 * lt) + 0.2 * Math.sin(2 * Math.PI * 4190 * lt)) *
              Math.exp(-lt * 4.2) *
              0.24
            : 0;
        left[i] = clamp(s);
        right[i] = clamp(s);
      }
      break;
    case 'sfx-hornbill-call':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const lt = t % 3.0;
        let s = 0;
        if (lt < 0.45) {
          const f = 540 - lt * 260 + Math.sin(lt * 34) * 45;
          s = (Math.sin(2 * Math.PI * f * lt) * 0.65 + Math.sin(4 * Math.PI * f * lt) * 0.35) * Math.sin((lt / 0.45) * Math.PI) * 0.3;
        }
        lpL = lpL * 0.92 + rand() * 0.08;
        left[i] = clamp(s + lpL * 0.05);
        right[i] = clamp(s * 0.9 + lpL * 0.06);
      }
      break;
    case 'sfx-ocean-waves':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const swell = 0.28 + 0.72 * Math.pow((Math.sin(2 * Math.PI * 0.22 * t) + 1) * 0.5, 1.8);
        lpL = lpL * 0.96 + rand() * 0.04;
        lpR = lpR * 0.955 + rand() * 0.045;
        left[i] = clamp(lpL * swell * 0.7);
        right[i] = clamp(lpR * swell * 0.72);
      }
      break;
    case 'sfx-wind-mist':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const gust = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.19 * t) * Math.cos(2 * Math.PI * 0.07 * t));
        lpL = lpL * 0.98 + rand() * 0.02;
        lpR = lpR * 0.975 + rand() * 0.025;
        left[i] = clamp(lpL * gust * 0.75);
        right[i] = clamp(lpR * gust * 0.7);
      }
      break;
    case 'sfx-campfire-crackle':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        lpL = lpL * 0.95 + rand() * 0.05;
        const pop = Math.abs(rand()) > 0.996 ? rand() * 0.65 : 0;
        const cricket = Math.sin(2 * Math.PI * 3900 * t) * (Math.sin(2 * Math.PI * 3.8 * t) > 0.4 ? 0.035 : 0);
        left[i] = clamp(lpL * 0.28 + pop + cricket);
        right[i] = clamp(lpL * 0.25 + pop * 0.8 + cricket);
      }
      break;
    case 'sfx-crowd-cheer':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const lt = t % 3.5;
        const env = lt < 1.8 ? Math.sin((lt / 1.8) * Math.PI) : 0;
        lpL = lpL * 0.85 + rand() * 0.15;
        lpR = lpR * 0.84 + rand() * 0.16;
        const clap = Math.sin(2 * Math.PI * 9 * lt) > 0.78 ? rand() * 0.22 : 0;
        left[i] = clamp((lpL * 0.45 + clap) * env);
        right[i] = clamp((lpR * 0.45 + clap * 0.9) * env);
      }
      break;
    case 'sfx-cat-meow':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const lt = t % 2.8;
        let s = 0;
        if (lt < 0.62) {
          const p = lt / 0.62;
          const freq = p < 0.35 ? 460 + p * 850 : 758 - (p - 0.35) * 520;
          const env = Math.sin(p * Math.PI);
          s = (Math.sin(2 * Math.PI * freq * lt) * 0.65 + Math.sin(4 * Math.PI * freq * lt) * 0.28) * env * 0.3;
        }
        left[i] = clamp(s);
        right[i] = clamp(s);
      }
      break;
    case 'sfx-water-splash':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const bubble = 0.45 + 0.55 * Math.abs(Math.sin(2 * Math.PI * 1.4 * t));
        lpL = lpL * 0.91 + rand() * 0.09;
        lpR = lpR * 0.9 + rand() * 0.1;
        left[i] = clamp(lpL * bubble * 0.55);
        right[i] = clamp(lpR * bubble * 0.55);
      }
      break;
    case 'sfx-camera-shutter':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const lt = t % 2.5;
        let s = 0;
        if (lt < 0.05) s = rand() * Math.exp(-lt * 85) * 0.55;
        else if (lt > 0.08 && lt < 0.14) s = rand() * Math.exp(-(lt - 0.08) * 70) * 0.45;
        else if (lt > 0.22 && lt < 0.45) {
          s = Math.sin(2 * Math.PI * (620 + (lt - 0.22) * 1800) * lt) * Math.exp(-(lt - 0.22) * 14) * 0.22;
        }
        left[i] = clamp(s);
        right[i] = clamp(s);
      }
      break;
    case 'sfx-boing-comedy':
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const lt = t % 2.2;
        let s = 0;
        if (lt < 0.55) {
          const freq = 210 + 260 * Math.sin(2 * Math.PI * 7.5 * lt) * Math.exp(-lt * 2.4) + lt * 220;
          s = Math.sin(2 * Math.PI * freq * lt) * Math.exp(-lt * 3.8) * 0.34;
        }
        left[i] = clamp(s);
        right[i] = clamp(s);
      }
      break;
    case 'voice-chime':
    default:
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const phrase = Math.floor(t / 3);
        const localT = t % 3;
        let sample = 0;
        if (localT < 0.7) {
          const bellFreq = phrase % 2 === 0 ? 587.33 : 659.25;
          sample =
            (Math.sin(2 * Math.PI * bellFreq * localT) +
              0.4 * Math.sin(2 * Math.PI * bellFreq * 2 * localT)) *
            Math.exp(-localT * 4.5) *
            0.24;
        }
        left[i] = sample;
        right[i] = sample;
      }
      break;
  }

  return buffer;
}

let activeAudioPreviewSource: AudioBufferSourceNode | null = null;
let activeAudioPreviewCtx: AudioContext | null = null;

export function stopLayarAudioPreview(): void {
  try {
    activeAudioPreviewSource?.stop();
  } catch {
    // ignore already stopped
  }
  activeAudioPreviewSource = null;
}

/**
 * Audition any of the 24 synthesized BGM/SFX tracks directly from Toolbar Audio.
 */
export function previewLayarAudioPreset(
  presetId: LayarAudioPresetId,
  durationSec = 3.2
): { stop: () => void } {
  stopLayarAudioPreview();
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!activeAudioPreviewCtx || activeAudioPreviewCtx.state === 'closed') {
      activeAudioPreviewCtx = new AudioCtx();
    }
    const ctx = activeAudioPreviewCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const buf = generateSynthAudioBuffer(ctx, presetId, durationSec);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    activeAudioPreviewSource = src;
    src.onended = () => {
      if (activeAudioPreviewSource === src) activeAudioPreviewSource = null;
    };
  } catch {
    // ignore audio errors
  }
  return { stop: stopLayarAudioPreview };
}

export interface ComputedAnimTransform {
  offsetX: number; // fraction of canvas width
  offsetY: number; // fraction of canvas height
  scaleMult: number;
  scaleXMult: number;
  scaleYMult: number;
  rotationDeg: number;
  opacityMult: number;
  wipeProgress: number; // 0..1 horizontal clip
  blurPx: number;
  neonGlow: boolean;
  glitchShiftPx: number;
}

export function computeLayerAnimationTransform(
  animations: LayarAnimationType[],
  timeInClip: number,
  clipDuration: number,
  customAnimDurationSec?: number
): ComputedAnimTransform {
  const result: ComputedAnimTransform = {
    offsetX: 0,
    offsetY: 0,
    scaleMult: 1,
    scaleXMult: 1,
    scaleYMult: 1,
    rotationDeg: 0,
    opacityMult: 1,
    wipeProgress: 1,
    blurPx: 0,
    neonGlow: false,
    glitchShiftPx: 0,
  };

  if (!animations || animations.length === 0) return result;

  const safeDur = Math.max(0.25, clipDuration);
  const rawEntryDur =
    typeof customAnimDurationSec === 'number' && Number.isFinite(customAnimDurationSec) && customAnimDurationSec > 0
      ? customAnimDurationSec
      : Math.min(1.2, Math.max(0.4, safeDur * 0.32));
  const entryDur = Math.min(safeDur * 0.9, Math.max(0.15, rawEntryDur));
  const exitStart = Math.max(0, safeDur - entryDur);
  const pIn = Math.min(1, Math.max(0, timeInClip / entryDur));
  const pOut = timeInClip >= exitStart ? Math.min(1, Math.max(0, (timeInClip - exitStart) / Math.max(0.1, entryDur))) : 0;
  const easeOut = 1 - Math.pow(1 - pIn, 3);
  const easeInExit = Math.pow(pOut, 2.5);

  for (const anim of animations.slice(0, 3)) {
    switch (anim) {
      case 'fade-in':
        result.opacityMult *= easeOut;
        break;
      case 'fade-in-out':
        result.opacityMult *= easeOut * (1 - easeInExit);
        break;
      case 'fade-out':
        result.opacityMult *= 1 - easeInExit;
        break;
      case 'slide-up':
        result.offsetY += (1 - easeOut) * 0.18;
        result.opacityMult *= Math.min(1, pIn * 1.6);
        break;
      case 'slide-up-down':
        result.offsetY += (1 - easeOut) * 0.18 + easeInExit * 0.18;
        result.opacityMult *= Math.min(1, pIn * 1.6) * (1 - easeInExit * 0.85);
        break;
      case 'slide-down-out':
        result.offsetY += easeInExit * 0.22;
        result.opacityMult *= 1 - easeInExit;
        break;
      case 'slide-left':
      case 'slide-left-right':
        result.offsetX += (1 - easeOut) * -0.22 + easeInExit * 0.22;
        result.opacityMult *= Math.min(1, pIn * 1.6) * (1 - easeInExit * 0.85);
        break;
      case 'slide-right-out':
        result.offsetX += easeInExit * 0.24;
        result.opacityMult *= 1 - easeInExit;
        break;
      case 'zoom-in-out':
        result.scaleMult *= (0.45 + 0.55 * easeOut) * (1 - easeInExit * 0.45);
        result.opacityMult *= Math.min(1, pIn * 1.8) * (1 - easeInExit * 0.9);
        break;
      case 'zoom-out':
        result.scaleMult *= 1 - easeInExit * 0.55;
        result.opacityMult *= 1 - easeInExit;
        break;
      case 'zoom-pulse': {
        const pulse = 1 + 0.06 * Math.sin(timeInClip * Math.PI * 2.5);
        result.scaleMult *= pulse;
        break;
      }
      case 'spin':
      case 'spin-in':
        result.rotationDeg += (1 - easeOut) * -360;
        result.scaleMult *= 0.55 + 0.45 * easeOut;
        result.opacityMult *= Math.min(1, pIn * 1.5);
        break;
      case 'spin-out':
        result.rotationDeg += easeInExit * 270;
        result.scaleMult *= 1 - easeInExit * 0.6;
        result.opacityMult *= 1 - easeInExit;
        break;
      case 'typewriter':
      case 'wipe-right':
        result.wipeProgress = Math.min(result.wipeProgress, easeOut);
        break;
      case 'pan-zoom':
      case 'ken-burns': {
        const totalP = Math.min(1, Math.max(0, timeInClip / safeDur));
        result.scaleMult *= 1 + totalP * 0.16;
        result.offsetX += (totalP - 0.5) * 0.04;
        result.offsetY += (0.5 - totalP) * 0.02;
        break;
      }
      case 'pop-bounce':
      case 'bounce-pop': {
        const t = pIn;
        const spring =
          t >= 1
            ? 1
            : 1 - Math.pow(2, -7 * t) * Math.cos(t * Math.PI * 3.5);
        result.scaleMult *= Math.max(0.2, spring);
        result.opacityMult *= Math.min(1, t * 2.5);
        break;
      }
      case 'shake': {
        result.offsetX += Math.sin(timeInClip * 42) * 0.012;
        result.offsetY += Math.cos(timeInClip * 37) * 0.012;
        result.rotationDeg += Math.sin(timeInClip * 30) * 1.8;
        break;
      }
      case 'pendulum': {
        result.rotationDeg += Math.sin(timeInClip * Math.PI * 2.2) * 12;
        result.offsetX += Math.sin(timeInClip * Math.PI * 2.2) * 0.025;
        break;
      }
      case 'wave': {
        result.offsetY += Math.sin(timeInClip * Math.PI * 3) * 0.03;
        result.rotationDeg += Math.cos(timeInClip * Math.PI * 3) * 3.5;
        break;
      }
      case 'glitch-in': {
        if (pIn < 1) {
          const jitter = (1 - pIn) * 18;
          result.glitchShiftPx = jitter;
          result.offsetX += (Math.sin(timeInClip * 90) * (1 - pIn)) * 0.035;
          result.scaleYMult *= 1 + Math.cos(timeInClip * 70) * (1 - pIn) * 0.08;
        }
        break;
      }
      case 'neon-pulse': {
        result.neonGlow = true;
        result.scaleMult *= 1 + 0.045 * Math.sin(timeInClip * Math.PI * 4);
        break;
      }
      case 'flip-3d': {
        const flipCos = Math.cos((1 - easeOut) * Math.PI);
        result.scaleXMult *= Math.abs(flipCos) < 0.08 ? 0.08 : flipCos;
        result.opacityMult *= Math.min(1, pIn * 1.4);
        break;
      }
      case 'blur-in': {
        result.blurPx = Math.max(result.blurPx, (1 - easeOut) * 14);
        result.opacityMult *= Math.min(1, pIn * 1.5);
        break;
      }
    }
  }

  return result;
}

export function getVisualEffectCssFilter(
  effectId: LayarVisualEffectId | undefined,
  timeSec: number
): string {
  if (!effectId || effectId === 'none') return '';
  if (isExtendedEffectId(effectId)) {
    return getExtendedEffectCssFilter(effectId, timeSec);
  }
  switch (effectId) {
    case 'blur':
      return 'blur(4px)';
    case 'edge-glow':
      return 'contrast(135%) saturate(165%) brightness(110%)';
    case 'dreamy':
      return 'brightness(112%) contrast(92%) saturate(135%) blur(0.8px)';
    case 'retro-vhs':
      return 'contrast(118%) saturate(135%) sepia(18%)';
    case 'rgb-glitch':
      return 'contrast(125%) saturate(145%)';
    case 'negative':
      return 'invert(100%) hue-rotate(180deg)';
    case 'bw-film':
      return 'grayscale(100%) contrast(140%) brightness(105%)';
    case 'old-film-scratches':
      return 'sepia(55%) contrast(120%) brightness(95%)';
    case 'photochrom':
      return 'contrast(120%) saturate(132%) sepia(22%) brightness(103%)';
    case 'strobe-flash': {
      const flash = Math.sin(timeSec * 28) > 0.35 ? 165 : 90;
      return `brightness(${flash}%) contrast(125%)`;
    }
    default:
      return '';
  }
}

export function applyCanvasVisualEffectOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  effectId: LayarVisualEffectId | undefined,
  timeSec: number,
  sourceEl?: CanvasImageSource,
  opts?: {
    srcX?: number;
    srcY?: number;
    srcW?: number;
    srcH?: number;
    clipProgress?: number;
  }
): void {
  if (!effectId || effectId === 'none') return;
  if (isExtendedEffectId(effectId)) {
    drawExtendedEffectOverlay(ctx, x, y, w, h, effectId, timeSec, sourceEl, opts);
    return;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  switch (effectId) {
    case 'edge-glow': {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = Math.max(3, w * 0.008);
      ctx.shadowColor = '#22D3EE';
      ctx.shadowBlur = 18;
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      break;
    }
    case 'dreamy': {
      const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.1, x + w / 2, y + h / 2, w * 0.65);
      grad.addColorStop(0, 'rgba(244, 114, 182, 0.12)');
      grad.addColorStop(0.6, 'rgba(192, 132, 252, 0.18)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      break;
    }
    case 'retro-vhs': {
      // Horizontal VHS scanlines + tracking bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      for (let sy = y; sy < y + h; sy += 4) {
        ctx.fillRect(x, sy, w, 1.5);
      }
      const barY = y + ((timeSec * 120) % h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(x, barY, w, 8);
      ctx.fillStyle = 'rgba(251, 146, 60, 0.08)';
      ctx.fillRect(x, y, w, h);
      break;
    }
    case 'rgb-glitch': {
      const shift = Math.sin(timeSec * 36) * (w * 0.014);
      if (sourceEl) {
        ctx.globalAlpha = 0.35;
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(sourceEl, x + shift, y, w, h);
        ctx.drawImage(sourceEl, x - shift, y + 2, w, h);
      }
      // Glitch slices
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.28;
      const sliceY = y + ((Math.floor(timeSec * 19) * 47) % Math.max(10, h - 16));
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(x, sliceY, w, 5);
      ctx.fillStyle = '#06B6D4';
      ctx.fillRect(x, sliceY + 8, w, 4);
      break;
    }
    case 'strobe-flash': {
      if (Math.sin(timeSec * 28) > 0.5) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.fillRect(x, y, w, h);
      }
      break;
    }
    case 'pixelate': {
      if (sourceEl && typeof document !== 'undefined') {
        const tinyW = Math.max(24, Math.round(w / 14));
        const tinyH = Math.max(16, Math.round(h / 14));
        const off = document.createElement('canvas');
        off.width = tinyW;
        off.height = tinyH;
        const octx = off.getContext('2d');
        if (octx) {
          octx.imageSmoothingEnabled = false;
          octx.drawImage(sourceEl, 0, 0, tinyW, tinyH);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(off, x, y, w, h);
          ctx.imageSmoothingEnabled = true;
        }
      }
      break;
    }
    case 'neon-border': {
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 8);
      ctx.strokeStyle = `rgba(6, 182, 212, ${pulse})`;
      ctx.lineWidth = Math.max(4, w * 0.012);
      ctx.shadowColor = '#06B6D4';
      ctx.shadowBlur = 22;
      ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
      ctx.strokeStyle = `rgba(236, 72, 153, ${pulse})`;
      ctx.lineWidth = Math.max(2, w * 0.005);
      ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
      break;
    }
    case 'old-film-scratches': {
      // Vignette + vertical film scratches
      const seed = Math.floor(timeSec * 14);
      ctx.strokeStyle = 'rgba(255, 250, 230, 0.35)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        const sx = x + (((seed * 73 + i * 139) % 100) / 100) * w;
        ctx.beginPath();
        ctx.moveTo(sx, y);
        ctx.lineTo(sx + ((i % 2 === 0 ? 1 : -1) * 3), y + h);
        ctx.stroke();
      }
      const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.25, x + w / 2, y + h / 2, w * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(20, 12, 4, 0.55)');
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      break;
    }
    case 'radial-blur': {
      if (sourceEl) {
        ctx.globalAlpha = 0.22;
        const s1 = 1.04;
        ctx.drawImage(sourceEl, x - (w * (s1 - 1)) / 2, y - (h * (s1 - 1)) / 2, w * s1, h * s1);
        const s2 = 1.08;
        ctx.drawImage(sourceEl, x - (w * (s2 - 1)) / 2, y - (h * (s2 - 1)) / 2, w * s2, h * s2);
      }
      break;
    }
    case 'split-screen': {
      if (sourceEl) {
        ctx.clearRect(x, y, w, h);
        ctx.drawImage(sourceEl, x, y, w / 2, h);
        ctx.drawImage(sourceEl, x + w / 2, y, w / 2, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y);
        ctx.lineTo(x + w / 2, y + h);
        ctx.stroke();
      }
      break;
    }
    case 'cinema-vignette': {
      const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.2, x + w / 2, y + h / 2, w * 0.7);
      vig.addColorStop(0, 'rgba(245, 158, 11, 0.06)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      // Anamorphic horizontal streak
      const flareGrad = ctx.createLinearGradient(x, y + h * 0.5, x + w, y + h * 0.5);
      flareGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      flareGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.22)');
      flareGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = flareGrad;
      ctx.fillRect(x, y + h * 0.48, w, h * 0.04);
      break;
    }
    case 'photochrom': {
      // Vintage lithograph warm peach-amber highlight glaze
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255, 196, 128, 0.34)';
      ctx.fillRect(x, y, w, h);
      // Cool teal-cyan shadow depth
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(220, 242, 246, 0.28)';
      ctx.fillRect(x, y, w, h);
      // Warm postcard edge vignette
      ctx.globalCompositeOperation = 'source-over';
      const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.24, x + w / 2, y + h / 2, w * 0.72);
      vig.addColorStop(0, 'rgba(255, 224, 178, 0.05)');
      vig.addColorStop(1, 'rgba(38, 22, 12, 0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      break;
    }
  }

  ctx.restore();
}

export function buildCanvasFilterString(
  filterId: LayarFilterId,
  adj: LayarColorAdjustments
): string {
  const parts: string[] = [];
  const preset = LAYAR_FILTER_PRESETS.find((f) => f.id === filterId);
  if (preset && preset.cssFilter !== 'none') {
    parts.push(preset.cssFilter);
  }
  if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
  if (adj.saturation !== 100) parts.push(`saturate(${adj.saturation}%)`);
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function createTextOverlayDataUrl(
  text: string,
  style: 'bold-gold' | 'indigo-badge' | 'clean-white' = 'bold-gold'
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 760;
  c.height = 200;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  const label = (text || 'TEKS LAYAR').trim();
  if (style === 'indigo-badge') {
    const grad = ctx.createLinearGradient(0, 0, c.width, 0);
    grad.addColorStop(0, '#4F46E5');
    grad.addColorStop(1, '#1E293B');
    ctx.fillStyle = grad;
    drawRoundedRectPath(ctx, 20, 32, 720, 136, 26);
    ctx.fill();
    ctx.strokeStyle = '#C7D2FE';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (style === 'clean-white') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    drawRoundedRectPath(ctx, 24, 38, 712, 124, 20);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 54px sans-serif';

  if (style === 'bold-gold') {
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0F172A';
    ctx.strokeText(label, c.width / 2, c.height / 2, 700);
    const tGrad = ctx.createLinearGradient(0, 50, 0, 150);
    tGrad.addColorStop(0, '#FEF08A');
    tGrad.addColorStop(1, '#F59E0B');
    ctx.fillStyle = tGrad;
    ctx.fillText(label, c.width / 2, c.height / 2, 700);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, c.width / 2, c.height / 2, 680);
  }

  return c.toDataURL('image/png');
}

export interface LayarStickerMeta {
  id: 'live-rec' | 'subscribe' | 'star-burst' | 'arrow-cta' | 'verified';
  label: string;
}

export const LAYAR_STICKER_PRESETS: LayarStickerMeta[] = [
  { id: 'live-rec', label: 'REC Live' },
  { id: 'subscribe', label: 'Subscribe' },
  { id: 'star-burst', label: 'Promo Hit' },
  { id: 'arrow-cta', label: 'Focus Arrow' },
  { id: 'verified', label: 'Verified Pro' },
];

export function createStickerDataUrl(id: LayarStickerMeta['id']): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 180;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  if (id === 'live-rec') {
    ctx.fillStyle = '#0F172A';
    drawRoundedRectPath(ctx, 30, 42, 360, 96, 48);
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(92, 90, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px sans-serif';
    ctx.fillText('LIVE REC', 142, 104);
  } else if (id === 'subscribe') {
    ctx.fillStyle = '#DC2626';
    drawRoundedRectPath(ctx, 20, 36, 380, 108, 22);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUBSCRIBE NOW', 210, 104);
  } else if (id === 'star-burst') {
    ctx.fillStyle = '#4F46E5';
    drawRoundedRectPath(ctx, 25, 36, 370, 108, 24);
    ctx.fill();
    ctx.strokeStyle = '#2ECC71';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW LAUNCH 2026', 210, 104);
  } else if (id === 'arrow-cta') {
    ctx.fillStyle = '#2ECC71';
    ctx.beginPath();
    ctx.moveTo(40, 66);
    ctx.lineTo(280, 66);
    ctx.lineTo(280, 28);
    ctx.lineTo(390, 90);
    ctx.lineTo(280, 152);
    ctx.lineTo(280, 114);
    ctx.lineTo(40, 114);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1E293B';
    drawRoundedRectPath(ctx, 24, 38, 372, 104, 52);
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(82, 90, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('VERIFIED PRO', 128, 102);
  }

  return c.toDataURL('image/png');
}

let liveBgCanvas: HTMLCanvasElement | null = null;

/**
 * Real-time edge-connected background removal for live <video> frames or images
 */
export function removeBackgroundFromDrawable(
  source: CanvasImageSource,
  sourceW: number,
  sourceH: number,
  threshold = 42
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || sourceW <= 0 || sourceH <= 0) return null;
  // Downscale slightly if huge so 30fps live video keying stays smooth
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(sourceW, sourceH));
  const w = Math.max(16, Math.round(sourceW * scale));
  const h = Math.max(16, Math.round(sourceH * scale));

  if (!liveBgCanvas) {
    liveBgCanvas = document.createElement('canvas');
  }
  if (liveBgCanvas.width !== w || liveBgCanvas.height !== h) {
    liveBgCanvas.width = w;
    liveBgCanvas.height = h;
  }
  const ctx = liveBgCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const corners = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
  ];
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let count = 0;
  for (const [cx, cy] of corners) {
    const idx = (cy * w + cx) * 4;
    if (data[idx + 3] > 20) {
      sumR += data[idx];
      sumG += data[idx + 1];
      sumB += data[idx + 2];
      count++;
    }
  }
  if (count === 0) return liveBgCanvas;

  const bgR = sumR / count;
  const bgG = sumG / count;
  const bgB = sumB / count;
  const distLimit = threshold * 1.85;
  const feather = 20;

  for (let i = 0; i < data.length; i += 4) {
    const dr = data[i] - bgR;
    const dg = data[i + 1] - bgG;
    const db = data[i + 2] - bgB;
    const d = Math.sqrt(dr * dr + dg * dg + db * db);
    if (d <= distLimit) {
      data[i + 3] = 0;
    } else if (d < distLimit + feather) {
      data[i + 3] = Math.round(data[i + 3] * ((d - distLimit) / feather));
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return liveBgCanvas;
}

/**
 * Generates a high-contrast studio placeholder frame Data URL so that if a video is still buffering
 * or fails to decode, the canvas renders a rich visual frame instead of a black/blank screen.
 */
export function createVideoPlaceholderDataUrl(
  label = 'Klip Video Studio',
  width = 1280,
  height = 720
): string {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(0.5, '#1E1B4B');
  grad.addColorStop(1, '#064E3B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Ambient studio glow
  const rad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    20,
    width * 0.5,
    height * 0.45,
    width * 0.45
  );
  rad.addColorStop(0, 'rgba(46, 204, 113, 0.28)');
  rad.addColorStop(0.6, 'rgba(79, 70, 229, 0.16)');
  rad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  // Viewfinder corner brackets
  ctx.strokeStyle = 'rgba(46, 204, 113, 0.7)';
  ctx.lineWidth = 4;
  const pad = Math.round(Math.min(width, height) * 0.06);
  const arm = Math.round(Math.min(width, height) * 0.07);
  // Top-left
  ctx.beginPath();
  ctx.moveTo(pad, pad + arm);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + arm, pad);
  ctx.stroke();
  // Top-right
  ctx.beginPath();
  ctx.moveTo(width - pad - arm, pad);
  ctx.lineTo(width - pad, pad);
  ctx.lineTo(width - pad, pad + arm);
  ctx.stroke();
  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(pad, height - pad - arm);
  ctx.lineTo(pad, height - pad);
  ctx.lineTo(pad + arm, height - pad);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(width - pad - arm, height - pad);
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(width - pad, height - pad - arm);
  ctx.stroke();

  // Center play emblem
  const cx = width / 2;
  const cy = height * 0.43;
  const r = Math.round(Math.min(width, height) * 0.09);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2ECC71';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#2ECC71';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.28, cy - r * 0.42);
  ctx.lineTo(cx - r * 0.28, cy + r * 0.42);
  ctx.lineTo(cx + r * 0.46, cy);
  ctx.closePath();
  ctx.fill();

  // Label text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(Math.min(width, height) * 0.05)}px sans-serif`;
  ctx.fillText(label.slice(0, 38), cx, height * 0.64);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 ${Math.round(Math.min(width, height) * 0.03)}px sans-serif`;
  ctx.fillText(' Trek Video Layar · Sedia Dipaparkan & Dieksport (WebM / MP4)', cx, height * 0.73);

  return c.toDataURL('image/jpeg', 0.88);
}

/**
 * Extracts video duration, dimensions, and a thumbnail frame data URL from a video source URL.
 * Uses preload="auto", muted, playsInline, and waits for loadeddata / canplaythrough with readyState >= 2.
 * Gracefully falls back to createVideoPlaceholderDataUrl if the video fails to decode.
 */
export function captureVideoMetadataAndThumbnail(
  videoUrl: string,
  fallbackLabel = 'Klip Video'
): Promise<{ duration: number; width: number; height: number; thumbnailUrl: string }> {
  return new Promise((resolve) => {
    const vid = document.createElement('video');
    vid.preload = 'auto';
    vid.muted = true;
    vid.playsInline = true;
    if (!videoUrl.startsWith('blob:') && !videoUrl.startsWith('data:')) {
      vid.crossOrigin = 'anonymous';
    }
    vid.style.position = 'fixed';
    vid.style.left = '-9999px';
    vid.style.top = '-9999px';
    vid.style.width = '1px';
    vid.style.height = '1px';
    vid.style.opacity = '0';
    vid.style.pointerEvents = 'none';
    document.body.appendChild(vid);

    let settled = false;
    let detectedDuration = 0;
    const cleanup = () => {
      try {
        if (vid.parentNode) vid.parentNode.removeChild(vid);
      } catch {
        // ignore
      }
    };

    const resolveSafeDuration = (rawDuration: number) => {
      const candidate =
        Number.isFinite(rawDuration) && rawDuration > 0
          ? rawDuration
          : Number.isFinite(detectedDuration) && detectedDuration > 0
          ? detectedDuration
          : TIMELINE_DURATION_SEC;
      return Math.max(0.5, Number(candidate.toFixed(2)));
    };

    const finish = (duration: number, width: number, height: number, thumbnailUrl: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      const safeW = width || 1280;
      const safeH = height || 720;
      const finalThumb =
        thumbnailUrl && thumbnailUrl.length > 32
          ? thumbnailUrl
          : createVideoPlaceholderDataUrl(fallbackLabel, safeW, safeH);
      resolve({
        duration: resolveSafeDuration(duration),
        width: safeW,
        height: safeH,
        thumbnailUrl: finalThumb,
      });
    };

    const drawThumb = () => {
      if (vid.readyState < 2) return;
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        detectedDuration = vid.duration;
      }
      try {
        const w = vid.videoWidth || 1280;
        const h = vid.videoHeight || 720;
        const scale = Math.min(1, 1280 / Math.max(1, w, h));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * scale));
        c.height = Math.max(1, Math.round(h * scale));
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(vid, 0, 0, c.width, c.height);
          finish(vid.duration, w, h, c.toDataURL('image/png'));
          return;
        }
      } catch {
        // fallback below
      }
      finish(
        vid.duration,
        vid.videoWidth || 1280,
        vid.videoHeight || 720,
        createVideoPlaceholderDataUrl(fallbackLabel)
      );
    };

    const handleLoadedMetadata = () => {
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        detectedDuration = vid.duration;
      }
    };

    const handleReady = () => {
      if (settled || vid.readyState < 2) return;
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        detectedDuration = vid.duration;
      }
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 1;
      const targetSeek = Math.min(0.25, Math.max(0, dur * 0.1));
      if (targetSeek > 0 && vid.currentTime === 0) {
        try {
          vid.currentTime = targetSeek;
        } catch {
          drawThumb();
        }
      } else {
        drawThumb();
      }
    };

    vid.addEventListener('loadedmetadata', handleLoadedMetadata);
    vid.addEventListener('loadeddata', handleReady);
    vid.addEventListener('canplaythrough', handleReady);
    vid.addEventListener('seeked', () => {
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        detectedDuration = vid.duration;
      }
      if (vid.readyState >= 2) drawThumb();
    });

    vid.addEventListener('error', () => {
      finish(
        detectedDuration || TIMELINE_DURATION_SEC,
        1280,
        720,
        createVideoPlaceholderDataUrl(fallbackLabel, 1280, 720)
      );
    });

    setTimeout(() => {
      if (!settled) {
        if (vid.readyState >= 2) {
          drawThumb();
        } else {
          finish(
            detectedDuration || vid.duration || TIMELINE_DURATION_SEC,
            vid.videoWidth || 1280,
            vid.videoHeight || 720,
            createVideoPlaceholderDataUrl(fallbackLabel, 1280, 720)
          );
        }
      }
    }, 3500);

    vid.src = videoUrl;
    vid.load();
  });
}

/**
 * Renders a parsed presentation (.ppt / .pptx) slide object into a high-resolution 16:9 PNG Data URL
 * so presentation slides can be manipulated as visual layers in Layar.
 */
export async function renderSlideToLayerDataUrl(
  slide: BentangSlide,
  index: number,
  total: number
): Promise<string> {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 720;
  const ctx = c.getContext('2d')!;

  const isDark =
    slide.theme === 'navy' ||
    slide.theme === 'black' ||
    slide.theme === 'hitam' ||
    Boolean(slide.pageColor && /^#(0|1|2|3)/i.test(slide.pageColor.trim()));

  if (slide.pageColor) {
    ctx.fillStyle = slide.pageColor;
  } else if (isDark) {
    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = grad;
  } else {
    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, '#F8FAFC');
    grad.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = grad;
  }
  ctx.fillRect(0, 0, 1280, 720);

  const loadImg = (url: string): Promise<HTMLImageElement | null> =>
    new Promise((res) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = url;
    });

  if (slide.backgroundImageUrl) {
    const bgImg = await loadImg(slide.backgroundImageUrl);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, 1280, 720);
    }
  }

  if (slide.visualElements && slide.visualElements.length > 0) {
    for (const el of slide.visualElements.slice(0, 24)) {
      if (el.visible === false) continue;
      const ex = ((el.xPct ?? 0) / 100) * 1280;
      const ey = ((el.yPct ?? 0) / 100) * 720;
      const ew = Math.max(12, ((el.wPct ?? 20) / 100) * 1280);
      const eh = Math.max(12, ((el.hPct ?? 12) / 100) * 720);

      if (el.imageDataUrl) {
        const eImg = await loadImg(el.imageDataUrl);
        if (eImg) {
          ctx.drawImage(eImg, ex, ey, ew, eh);
        }
      } else {
        if (el.fillColor && el.fillColor !== 'transparent') {
          ctx.fillStyle = el.fillColor;
          drawRoundedRectPath(ctx, ex, ey, ew, eh, 12);
          ctx.fill();
        }
        if (el.text) {
          ctx.fillStyle = el.textColor || (isDark ? '#F8FAFC' : '#0F172A');
          const px = Math.max(16, Math.min(64, Math.round((el.fontSizePt || 20) * 1.45)));
          ctx.font = `${el.bold ? 'bold' : '600'} ${px}px sans-serif`;
          ctx.textBaseline = 'top';
          const lines = el.text.split(/\r?\n/).slice(0, 6);
          lines.forEach((ln, li) => {
            ctx.fillText(ln.trim(), ex + 12, ey + 10 + li * (px * 1.25), ew - 24);
          });
        }
      }
    }
  } else {
    // Standard title + body layout
    ctx.fillStyle = '#4F46E5';
    drawRoundedRectPath(ctx, 72, 64, 140, 10, 5);
    ctx.fill();

    ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
    ctx.font = 'bold 52px sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText((slide.title || `Slaid ${index + 1}`).slice(0, 48), 72, 96, 1136);

    if (slide.subtitle) {
      ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
      ctx.font = '600 28px sans-serif';
      ctx.fillText(slide.subtitle.slice(0, 70), 72, 168, 1136);
    }

    const lines = (slide.bodyText || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 7);

    ctx.fillStyle = isDark ? '#E2E8F0' : '#1E293B';
    ctx.font = '500 26px sans-serif';
    const maxTextW = slide.imageDataUrl ? 640 : 1120;
    lines.forEach((line, i) => {
      ctx.fillText(`• ${line}`, 80, 236 + i * 48, maxTextW);
    });

    if (slide.imageDataUrl) {
      const sImg = await loadImg(slide.imageDataUrl);
      if (sImg) {
        drawRoundedRectPath(ctx, 760, 210, 448, 380, 20);
        ctx.save();
        ctx.clip();
        ctx.drawImage(sImg, 760, 210, 448, 380);
        ctx.restore();
      }
    }
  }

  // Slide badge footer
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,42,0.55)';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`SLAID ${index + 1} / ${total}`, 72, 676);

  return c.toDataURL('image/png');
}

