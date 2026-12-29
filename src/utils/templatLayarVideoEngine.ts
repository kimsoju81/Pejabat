import { exportCanvasToMp4WebCodecs } from './layarMp4Exporter';
import {
  getTemplateSceneMediaUrl,
  getTemplateSceneMediaUrls,
} from './templatLayarUniqueArt';
import type {
  LayarAudioPresetId,
  LayarAnimationType,
  LayarColorAdjustments,
  LayarFilterId,
  LayarStickerMeta,
  LayarTransitionType,
} from './layarEngine';

export type VideoSegmentType = 'Intro' | 'Isi Utama' | 'Transisi' | 'Outro';
export type VideoTransitionStyle = 'slide-left' | 'zoom-in' | 'fade-through-black' | 'flash-white' | 'wipe-right' | 'iris-circle';
export type BgmStyle = 'vlogger-pop' | 'lofi-chill' | 'tiktok-bass' | 'tropical-island' | 'acoustic-santai';
export type LayarLayoutVariant = 'top-left' | 'split-diag' | 'bottom-pop' | 'center-hero' | 'frame-polaroid';

export interface VideoSceneSegment {
  id: string;
  segmentType: VideoSegmentType;
  title: string;
  locationBadge: string;
  durationSec: number; // constrained so total is strictly 10s..20s
  captionScript: string; // Bahasa Melayu Malaysian influencer script
  highlightWords: string[]; // Words rendered in bold yellow #FACC15
  photoAssetIndex: 0 | 1 | 2 | 3; // Index within THIS template's OWN 4 disjoint assets
  humanCharacterName: string;
  humanRole: string;
  animalName: string;
  animalSpecies: string;
  cartoonMascotName: string;
  cartoonMood: 'happy' | 'excited' | 'wink' | 'cool';
  natureSetting: string;
  transitionIn: VideoTransitionStyle;
  sfxTriggerId: string;
  floatingEmojis: string[];
}

export interface LayarVideoTemplateSpec {
  templateId: string;
  title: string;
  subtitle: string;
  creatorHandle: string;
  categoryLabel: string;
  aspectRatio: '9:16' | '16:9';
  bgmStyle: BgmStyle;
  accentColor: string;
  secondaryColor: string;
  totalDefaultDurationSec: number; // STRICTLY 10 to 20 seconds
  // Unique Layar Toolbar configuration per template (≥5 features varied for learning)
  bgmPresetId: LayarAudioPresetId;
  sfxPresetId: LayarAudioPresetId;
  filterId: LayarFilterId;
  colorAdjustments: LayarColorAdjustments;
  textArtPresetId: string;
  stickerType: LayarStickerMeta['id'];
  stickerLabel: string;
  titleAnimation: LayarAnimationType[];
  stickerAnimation: LayarAnimationType[];
  pipAnimation: LayarAnimationType[];
  transitionType: LayarTransitionType;
  layoutVariant: LayarLayoutVariant;
  toolbarHighlights: string[];
  scenes: [VideoSceneSegment, VideoSceneSegment, VideoSceneSegment, VideoSceneSegment];
}

export interface InfluencerSfxItem {
  id: string;
  name: string;
  category: 'Peralihan' | 'Reaksi' | 'Komedi' | 'Notifikasi' | 'Alam & Bass' | 'Sinematik';
  freqStart: number;
  freqEnd: number;
  durationMs: number;
  waveType: OscillatorType;
  modFreq?: number;
  noiseBurst?: boolean;
}

// 56 Sound Effects (SFX) typical of Malaysian TikTok / Reels / Vlogger edits
export const INFLUENCER_55_SFX_LIST: InfluencerSfxItem[] = [
  { id: 'sfx-01', name: 'Pop Bubble Ceria', category: 'Peralihan', freqStart: 320, freqEnd: 980, durationMs: 140, waveType: 'sine' },
  { id: 'sfx-02', name: 'Whoosh Laju Kanan', category: 'Peralihan', freqStart: 780, freqEnd: 140, durationMs: 260, waveType: 'triangle', noiseBurst: true },
  { id: 'sfx-03', name: 'Click Kamera DSLR', category: 'Notifikasi', freqStart: 1400, freqEnd: 420, durationMs: 90, waveType: 'square', noiseBurst: true },
  { id: 'sfx-04', name: 'Ding Like & Subscribe', category: 'Notifikasi', freqStart: 880, freqEnd: 1760, durationMs: 380, waveType: 'sine' },
  { id: 'sfx-05', name: 'Swoosh Angin Tropika', category: 'Peralihan', freqStart: 520, freqEnd: 180, durationMs: 320, waveType: 'sine', noiseBurst: true },
  { id: 'sfx-06', name: 'Boing Kartun Melompat', category: 'Komedi', freqStart: 220, freqEnd: 660, durationMs: 310, waveType: 'triangle', modFreq: 18 },
  { id: 'sfx-07', name: 'Bass Drop Padu', category: 'Alam & Bass', freqStart: 160, freqEnd: 42, durationMs: 480, waveType: 'sawtooth' },
  { id: 'sfx-08', name: 'Chime Bintang Berkelip', category: 'Reaksi', freqStart: 1046, freqEnd: 2093, durationMs: 340, waveType: 'sine' },
  { id: 'sfx-09', name: 'Whip Pan Pantas', category: 'Peralihan', freqStart: 920, freqEnd: 210, durationMs: 180, waveType: 'sawtooth', noiseBurst: true },
  { id: 'sfx-10', name: 'Pop Up Kapsyen Kuning', category: 'Notifikasi', freqStart: 480, freqEnd: 860, durationMs: 120, waveType: 'sine' },
  { id: 'sfx-11', name: 'Slide Masuk Halus', category: 'Peralihan', freqStart: 340, freqEnd: 680, durationMs: 220, waveType: 'triangle' },
  { id: 'sfx-12', name: 'Slide Keluar Laju', category: 'Peralihan', freqStart: 680, freqEnd: 280, durationMs: 220, waveType: 'triangle' },
  { id: 'sfx-13', name: 'Zoom In Sinematik', category: 'Sinematik', freqStart: 180, freqEnd: 540, durationMs: 360, waveType: 'sawtooth' },
  { id: 'sfx-14', name: 'Zoom Out Santai', category: 'Sinematik', freqStart: 540, freqEnd: 180, durationMs: 350, waveType: 'sine' },
  { id: 'sfx-15', name: 'Glitch Digital TikTok', category: 'Peralihan', freqStart: 940, freqEnd: 310, durationMs: 150, waveType: 'square', modFreq: 45 },
  { id: 'sfx-16', name: 'Kicauan Burung Enggang', category: 'Alam & Bass', freqStart: 1200, freqEnd: 1650, durationMs: 290, waveType: 'sine', modFreq: 24 },
  { id: 'sfx-17', name: 'Meow Kucing Oyen Manja', category: 'Reaksi', freqStart: 720, freqEnd: 480, durationMs: 380, waveType: 'triangle', modFreq: 8 },
  { id: 'sfx-18', name: 'Air Terjun Hutan Rimba', category: 'Alam & Bass', freqStart: 420, freqEnd: 390, durationMs: 420, waveType: 'sine', noiseBurst: true },
  { id: 'sfx-19', name: 'Level Up Game Retro', category: 'Notifikasi', freqStart: 523, freqEnd: 1046, durationMs: 280, waveType: 'square' },
  { id: 'sfx-20', name: 'Tadaa Kejutan Vlog', category: 'Reaksi', freqStart: 440, freqEnd: 880, durationMs: 400, waveType: 'triangle' },
  { id: 'sfx-21', name: 'Buzzer Salah Kelakar', category: 'Komedi', freqStart: 150, freqEnd: 110, durationMs: 350, waveType: 'sawtooth' },
  { id: 'sfx-22', name: 'Correct Jawapan Tepat', category: 'Notifikasi', freqStart: 660, freqEnd: 1320, durationMs: 260, waveType: 'sine' },
  { id: 'sfx-23', name: 'Heartbeat Suspen', category: 'Sinematik', freqStart: 95, freqEnd: 55, durationMs: 300, waveType: 'sine' },
  { id: 'sfx-24', name: 'Coin Masuk Tabung', category: 'Notifikasi', freqStart: 987, freqEnd: 1318, durationMs: 240, waveType: 'square' },
  { id: 'sfx-25', name: 'Laser Zapp Masa Depan', category: 'Komedi', freqStart: 1600, freqEnd: 220, durationMs: 210, waveType: 'sawtooth' },
  { id: 'sfx-26', name: 'Bubble Pecah Berganda', category: 'Peralihan', freqStart: 410, freqEnd: 1120, durationMs: 160, waveType: 'sine', modFreq: 32 },
  { id: 'sfx-27', name: 'Tap Jari Skrin Sentuh', category: 'Notifikasi', freqStart: 800, freqEnd: 300, durationMs: 75, waveType: 'triangle' },
  { id: 'sfx-28', name: 'Keystroke Taip Kapsyen', category: 'Notifikasi', freqStart: 1100, freqEnd: 500, durationMs: 65, waveType: 'square', noiseBurst: true },
  { id: 'sfx-29', name: 'Bell Loceng Kedai Kopi', category: 'Notifikasi', freqStart: 1567, freqEnd: 1567, durationMs: 420, waveType: 'sine' },
  { id: 'sfx-30', name: 'Whistle Wisel Santai', category: 'Reaksi', freqStart: 900, freqEnd: 1450, durationMs: 330, waveType: 'sine' },
  { id: 'sfx-31', name: 'Record Scratch Berhenti', category: 'Komedi', freqStart: 620, freqEnd: 140, durationMs: 250, waveType: 'sawtooth', noiseBurst: true },
  { id: 'sfx-32', name: ' Cinematic Riser Naik', category: 'Sinematik', freqStart: 140, freqEnd: 960, durationMs: 520, waveType: 'sawtooth' },
  { id: 'sfx-33', name: 'Impact Boom Drama', category: 'Sinematik', freqStart: 120, freqEnd: 38, durationMs: 500, waveType: 'triangle', noiseBurst: true },
  { id: 'sfx-34', name: 'Sparkle Kilauan Daun', category: 'Alam & Bass', freqStart: 1400, freqEnd: 2400, durationMs: 300, waveType: 'sine', modFreq: 28 },
  { id: 'sfx-35', name: 'Ombak Pantai Pulau', category: 'Alam & Bass', freqStart: 310, freqEnd: 260, durationMs: 460, waveType: 'sine', noiseBurst: true },
  { id: 'sfx-36', name: 'Horn Honk Kereta Vlog', category: 'Komedi', freqStart: 380, freqEnd: 380, durationMs: 240, waveType: 'sawtooth' },
  { id: 'sfx-37', name: 'Pluck Gitar Akustik', category: 'Alam & Bass', freqStart: 330, freqEnd: 328, durationMs: 310, waveType: 'triangle' },
  { id: 'sfx-38', name: 'Synth Chord Segar', category: 'Sinematik', freqStart: 523, freqEnd: 659, durationMs: 390, waveType: 'triangle' },
  { id: 'sfx-39', name: 'Wobble Kartun Pening', category: 'Komedi', freqStart: 360, freqEnd: 520, durationMs: 370, waveType: 'sine', modFreq: 14 },
  { id: 'sfx-40', name: 'Slide Whistle Naik', category: 'Komedi', freqStart: 300, freqEnd: 1200, durationMs: 360, waveType: 'sine' },
  { id: 'sfx-41', name: 'Slide Whistle Turun', category: 'Komedi', freqStart: 1200, freqEnd: 300, durationMs: 360, waveType: 'sine' },
  { id: 'sfx-42', name: 'Shutter Burst Paparazzi', category: 'Notifikasi', freqStart: 1300, freqEnd: 600, durationMs: 130, waveType: 'square', noiseBurst: true },
  { id: 'sfx-43', name: 'Notification Ping Live', category: 'Notifikasi', freqStart: 1174, freqEnd: 1760, durationMs: 220, waveType: 'sine' },
  { id: 'sfx-44', name: 'Sub Bass Punch', category: 'Alam & Bass', freqStart: 110, freqEnd: 45, durationMs: 320, waveType: 'sine' },
  { id: 'sfx-45', name: 'Magic Wand Tukar Baju', category: 'Peralihan', freqStart: 800, freqEnd: 2200, durationMs: 380, waveType: 'sine', modFreq: 35 },
  { id: 'sfx-46', name: 'Page Flip Buku Nota', category: 'Peralihan', freqStart: 640, freqEnd: 320, durationMs: 160, waveType: 'triangle', noiseBurst: true },
  { id: 'sfx-47', name: 'Cheer Sorakan Penonton', category: 'Reaksi', freqStart: 540, freqEnd: 820, durationMs: 450, waveType: 'triangle', noiseBurst: true },
  { id: 'sfx-48', name: 'Aww Comelnya Haiwan', category: 'Reaksi', freqStart: 620, freqEnd: 440, durationMs: 360, waveType: 'sine' },
  { id: 'sfx-49', name: 'Wow Kagum Pemandangan', category: 'Reaksi', freqStart: 420, freqEnd: 760, durationMs: 390, waveType: 'triangle' },
  { id: 'sfx-50', name: 'Tick Tock Jam Masa', category: 'Notifikasi', freqStart: 950, freqEnd: 480, durationMs: 90, waveType: 'square' },
  { id: 'sfx-51', name: 'Countdown Beep Mula', category: 'Sinematik', freqStart: 880, freqEnd: 880, durationMs: 190, waveType: 'sine' },
  { id: 'sfx-52', name: 'Countdown Go Mula Rakam', category: 'Sinematik', freqStart: 1760, freqEnd: 1760, durationMs: 360, waveType: 'sine' },
  { id: 'sfx-53', name: 'Angin Bukit Cameron', category: 'Alam & Bass', freqStart: 360, freqEnd: 290, durationMs: 410, waveType: 'sine', noiseBurst: true },
  { id: 'sfx-54', name: 'Katak Hujan Tropika', category: 'Alam & Bass', freqStart: 260, freqEnd: 380, durationMs: 240, waveType: 'square', modFreq: 16 },
  { id: 'sfx-55', name: 'Flash Kamera Putih', category: 'Peralihan', freqStart: 1500, freqEnd: 520, durationMs: 150, waveType: 'sawtooth', noiseBurst: true },
  { id: 'sfx-56', name: 'Outro Jingle Terima Kasih', category: 'Sinematik', freqStart: 587, freqEnd: 1174, durationMs: 480, waveType: 'triangle' },
];

import { LAYAR_VIDEO_TEMPLATES } from './templatLayarSpecs';
export { LAYAR_VIDEO_TEMPLATES };

// Preloaded HTMLImageElement cache keyed strictly by `${templateId}:${sceneIndex}`
// Guaranteeing ZERO cross-template image leaks (40 completely disjoint cached images).
const loadedImagesByKey: Record<string, HTMLImageElement | null> = {};
let preloadPromise: Promise<void> | null = null;

export function preloadLayarTemplateImages(): Promise<void> {
  if (preloadPromise) return preloadPromise;
  const tasks: Promise<void>[] = [];
  for (const tmpl of LAYAR_VIDEO_TEMPLATES) {
    const urls = getTemplateSceneMediaUrls(tmpl.templateId);
    urls.forEach((url, idx) => {
      const key = `${tmpl.templateId}:${idx}`;
      tasks.push(
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            loadedImagesByKey[key] = img;
            resolve();
          };
          img.onerror = () => {
            resolve();
          };
          img.src = url;
        })
      );
    });
  }
  preloadPromise = Promise.all(tasks).then(() => undefined);
  return preloadPromise;
}

export function getScenePhotoUrl(index: 0 | 1 | 2 | 3, templateId = 'layar-1'): string {
  return getTemplateSceneMediaUrl(templateId, index);
}

export function clampTotalVideoDuration(sec: number): number {
  return Math.max(10, Math.min(20, Math.round(sec)));
}

export function formatTimeMMSS(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Plays any of the 56 Influencer Sound Effects using Web Audio API.
 * Can optionally connect to a recording destination node for WebM/MP4 export.
 */
export function playInfluencerSfx(
  sfxId: string,
  existingCtx?: AudioContext,
  destNode?: AudioNode,
  volume = 0.28
): void {
  const item = INFLUENCER_55_SFX_LIST.find((s) => s.id === sfxId) || INFLUENCER_55_SFX_LIST[0];
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = existingCtx || new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const durSec = Math.max(0.06, item.durationMs / 1000);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(volume, now + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + durSec);

    if (destNode) {
      masterGain.connect(destNode);
    }
    masterGain.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = item.waveType;
    osc.frequency.setValueAtTime(item.freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, item.freqEnd), now + durSec);

    if (item.modFreq) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = item.modFreq;
      lfoGain.gain.value = 65;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + durSec);
    }

    osc.connect(masterGain);
    osc.start(now);
    osc.stop(now + durSec);

    if (item.noiseBurst) {
      const bufferSize = Math.floor(ctx.sampleRate * durSec);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(item.freqStart, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(120, item.freqEnd), now + durSec);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(volume * 0.55, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      if (destNode) {
        noiseGain.connect(destNode);
      }
      noiseGain.connect(ctx.destination);
      whiteNoise.start(now);
      whiteNoise.stop(now + durSec);
    }

    if (!existingCtx) {
      setTimeout(() => {
        void ctx.close().catch(() => {});
      }, item.durationMs + 250);
    }
  } catch {
    // ignore audio autoplay restriction errors
  }
}

/**
 * Starts a continuous procedural background music synthesizer loop for preview or MediaRecorder export
 */
export function startBgmSynthLoop(
  ctx: AudioContext,
  bgmStyle: BgmStyle,
  destNode?: AudioNode,
  volume = 0.14
): { stop: () => void } {
  let active = true;
  const masterGain = ctx.createGain();
  masterGain.gain.value = volume;
  masterGain.connect(ctx.destination);
  if (destNode) {
    masterGain.connect(destNode);
  }

  const scales: Record<BgmStyle, number[]> = {
    'vlogger-pop': [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66],
    'lofi-chill': [220.0, 261.63, 329.63, 392.0, 349.23, 293.66, 261.63, 246.94],
    'tiktok-bass': [130.81, 164.81, 196.0, 261.63, 196.0, 220.0, 164.81, 146.83],
    'tropical-island': [293.66, 369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 329.63],
    'acoustic-santai': [196.0, 246.94, 293.66, 392.0, 329.63, 293.66, 246.94, 220.0]
  };

  const notes = scales[bgmStyle] || scales['vlogger-pop'];
  let step = 0;

  const triggerStep = () => {
    if (!active || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    const freq = notes[step % notes.length];

    // Melody pluck
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.type = bgmStyle === 'tiktok-bass' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(0.32, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(noteGain);
    noteGain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.4);

    // Warm bass pulse on even steps
    if (step % 2 === 0) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(freq * 0.5, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.42, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      bassOsc.connect(bassGain);
      bassGain.connect(masterGain);
      bassOsc.start(now);
      bassOsc.stop(now + 0.48);
    }

    step++;
  };

  triggerStep();
  const intervalId = window.setInterval(triggerStep, 420);

  return {
    stop: () => {
      active = false;
      window.clearInterval(intervalId);
      try {
        masterGain.disconnect();
      } catch {
        // ignore
      }
    }
  };
}

function drawRoundedRect(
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
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws a rich animated Cartoon Mascot character + Cute Animal Companion vector illustration
 * so every scene simultaneously displays Cartoon + Real Human + Real Animal + Nature Environment.
 */
function drawCartoonAndAnimalCompanions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: VideoSceneSegment,
  timeSec: number,
  accentColor: string
) {
  const bounceY = Math.sin(timeSec * 4.2) * (h * 0.012);
  const waveAngle = Math.sin(timeSec * 6.5) * 0.35;

  // 1. Cartoon Mascot Badge Card on Left-Middle
  const cx = w * 0.16;
  const cy = h * 0.56 + bounceY;
  const radius = Math.min(w, h) * 0.085;

  ctx.save();
  // Glowing aura behind cartoon mascot
  const auraGrad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.45);
  auraGrad.addColorStop(0, accentColor + 'CC');
  auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Cartoon body
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2.5, w * 0.005);
  drawRoundedRect(ctx, cx - radius * 0.65, cy + radius * 0.45, radius * 1.3, radius * 0.95, radius * 0.35);
  ctx.fill();
  ctx.stroke();

  // Waving cartoon arm
  ctx.save();
  ctx.translate(cx + radius * 0.6, cy + radius * 0.65);
  ctx.rotate(waveAngle);
  ctx.fillStyle = '#FDE047';
  drawRoundedRect(ctx, 0, -radius * 0.15, radius * 0.65, radius * 0.3, radius * 0.14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Cartoon head
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cartoon ears / hat
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.arc(cx - radius * 0.55, cy - radius * 0.58, radius * 0.28, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.55, cy - radius * 0.58, radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cartoon eyes
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(cx - radius * 0.26, cy - radius * 0.08, radius * 0.11, 0, Math.PI * 2);
  if (scene.cartoonMood === 'wink') {
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.beginPath();
    ctx.moveTo(cx + radius * 0.14, cy - radius * 0.08);
    ctx.lineTo(cx + radius * 0.38, cy - radius * 0.08);
    ctx.stroke();
  } else {
    ctx.arc(cx + radius * 0.26, cy - radius * 0.08, radius * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
  ctx.beginPath();
  ctx.arc(cx - radius * 0.42, cy + radius * 0.1, radius * 0.12, 0, Math.PI * 2);
  ctx.arc(cx + radius * 0.42, cy + radius * 0.1, radius * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Happy smile
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = Math.max(2.5, w * 0.0045);
  ctx.beginPath();
  ctx.arc(cx, cy + radius * 0.08, radius * 0.28, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Cartoon Name Tag
  const tagW = radius * 2.35;
  const tagH = radius * 0.52;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cx - tagW / 2, cy + radius * 1.25, tagW, tagH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FACC15';
  ctx.font = `800 ${Math.round(radius * 0.26)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🎨 ${scene.cartoonMascotName}`, cx, cy + radius * 1.51);
  ctx.restore();
}

/**
 * Renders a complete frame of the Layar Video Template onto the target 2D canvas.
 * Guaranteed non-empty with full nature + human + animal photo, PIP card, cartoon mascot,
 * scene transition effects, live viewfinder HUD, Like & Follow badge, and TikTok kinetic captions.
 */
export function renderLayarTemplateFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  template: LayarVideoTemplateSpec,
  currentTimeSec: number,
  options?: {
    showLikeFollowBadge?: boolean;
    showViewfinderFrame?: boolean;
    showFloatingEmojis?: boolean;
  }
): { activeSceneIndex: number; activeScene: VideoSceneSegment } {
  const showLikeFollow = options?.showLikeFollowBadge ?? true;
  const showViewfinder = options?.showViewfinderFrame ?? true;
  const showEmojis = options?.showFloatingEmojis ?? true;

  const totalDur = Math.max(
    1,
    template.scenes.reduce((acc, s) => acc + s.durationSec, 0)
  );
  const clampedT = Math.max(0, Math.min(totalDur - 0.001, currentTimeSec));

  // Determine active scene and local scene progress
  let accumulated = 0;
  let activeIdx = 0;
  let sceneElapsed = 0;
  for (let i = 0; i < template.scenes.length; i++) {
    const segDur = template.scenes[i].durationSec;
    if (clampedT < accumulated + segDur || i === template.scenes.length - 1) {
      activeIdx = i;
      sceneElapsed = Math.max(0, clampedT - accumulated);
      break;
    }
    accumulated += segDur;
  }

  const activeScene = template.scenes[activeIdx];
  const prevScene = activeIdx > 0 ? template.scenes[activeIdx - 1] : null;
  const transitionWindowSec = Math.min(0.85, activeScene.durationSec * 0.25);
  const inTransition = sceneElapsed < transitionWindowSec;
  const transProgress = inTransition ? sceneElapsed / Math.max(0.01, transitionWindowSec) : 1;

  ctx.save();

  // Helper to draw a scene's background & main photographic visual (Human + Animal + Nature)
  const drawSceneBackgroundVisual = (
    scene: VideoSceneSegment,
    offsetX = 0,
    scaleMultiplier = 1,
    alpha = 1
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Rich sky & nature fallback gradient (never black/blank)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    bgGrad.addColorStop(0, '#0F4C81');
    bgGrad.addColorStop(0.48, '#0D9488');
    bgGrad.addColorStop(1, '#064E3B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 2. Draw preloaded UNIQUE per-template visual (zero cross-template reuse) with Ken Burns slow motion
    const imgKey = `${template.templateId}:${scene.photoAssetIndex}`;
    const img = loadedImagesByKey[imgKey];
    const kenBurnsScale = (1.03 + Math.sin(currentTimeSec * 0.65) * 0.03) * scaleMultiplier;

    if (img && img.complete && img.naturalWidth > 0) {
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = canvasWidth / canvasHeight;
      let drawW = canvasWidth;
      let drawH = canvasHeight;
      if (imgAspect > canvasAspect) {
        drawH = canvasHeight;
        drawW = canvasHeight * imgAspect;
      } else {
        drawW = canvasWidth;
        drawH = canvasWidth / imgAspect;
      }
      drawW *= kenBurnsScale;
      drawH *= kenBurnsScale;
      const drawX = (canvasWidth - drawW) / 2 + offsetX;
      const drawY = (canvasHeight - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else {
      // Immediate procedural nature landscape (mountains, sun, river, trees) while image decodes
      ctx.fillStyle = template.accentColor || '#FDE047';
      ctx.beginPath();
      ctx.arc(canvasWidth * 0.78, canvasHeight * 0.2, canvasWidth * 0.09, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = template.secondaryColor || '#047857';
      ctx.beginPath();
      ctx.moveTo(0, canvasHeight * 0.65);
      ctx.lineTo(canvasWidth * 0.35, canvasHeight * 0.38);
      ctx.lineTo(canvasWidth * 0.72, canvasHeight * 0.65);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Subtle cinematic vignette for legibility of HUD and captions
    const vigGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    vigGrad.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
    vigGrad.addColorStop(0.28, 'rgba(15, 23, 42, 0.08)');
    vigGrad.addColorStop(0.65, 'rgba(15, 23, 42, 0.18)');
    vigGrad.addColorStop(1, 'rgba(15, 23, 42, 0.82)');
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.restore();
  };

  // Apply Dynamic Scene Transition
  if (inTransition && prevScene) {
    const ease = 1 - Math.pow(1 - transProgress, 3);
    if (activeScene.transitionIn === 'slide-left' || activeScene.transitionIn === 'wipe-right') {
      const dir = activeScene.transitionIn === 'slide-left' ? 1 : -1;
      drawSceneBackgroundVisual(prevScene, -dir * ease * canvasWidth, 1, 1);
      drawSceneBackgroundVisual(activeScene, dir * (1 - ease) * canvasWidth, 1, 1);
    } else if (activeScene.transitionIn === 'zoom-in' || activeScene.transitionIn === 'iris-circle') {
      drawSceneBackgroundVisual(prevScene, 0, 1 + ease * 0.25, 1 - ease);
      drawSceneBackgroundVisual(activeScene, 0, 0.82 + ease * 0.18, ease);
    } else if (activeScene.transitionIn === 'fade-through-black') {
      if (ease < 0.5) {
        drawSceneBackgroundVisual(prevScene, 0, 1, 1);
        ctx.fillStyle = `rgba(10, 14, 24, ${ease * 1.7})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      } else {
        drawSceneBackgroundVisual(activeScene, 0, 1, 1);
        ctx.fillStyle = `rgba(10, 14, 24, ${(1 - ease) * 1.7})`;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      }
    } else if (activeScene.transitionIn === 'flash-white') {
      drawSceneBackgroundVisual(activeScene, 0, 1, 1);
      const flashAlpha = Math.max(0, 1 - ease * 1.4) * 0.75;
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    } else {
      drawSceneBackgroundVisual(activeScene, 0, 1, 1);
    }
  } else {
    drawSceneBackgroundVisual(activeScene, 0, 1, 1);
  }

  // 4. Framed Picture-in-Picture (PiP) from THIS template's OWN next disjoint visual
  const pipW = canvasWidth * 0.27;
  const pipH = canvasHeight * 0.17;
  const pipX = canvasWidth - pipW - canvasWidth * 0.045;
  const pipY = canvasHeight * 0.15;
  const secondaryImgIdx = (activeScene.photoAssetIndex + 1) % 4;
  const pipImg = loadedImagesByKey[`${template.templateId}:${secondaryImgIdx}`];

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = template.accentColor;
  ctx.lineWidth = Math.max(2.5, canvasWidth * 0.005);
  drawRoundedRect(ctx, pipX, pipY, pipW, pipH, 12);
  ctx.fill();
  ctx.clip();
  if (pipImg && pipImg.complete && pipImg.naturalWidth > 0) {
    ctx.drawImage(pipImg, pipX, pipY, pipW, pipH);
  }
  // Label inside PiP frame
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.fillRect(pipX, pipY + pipH - 24, pipW, 24);
  ctx.fillStyle = '#FACC15';
  ctx.font = `700 ${Math.max(9, Math.round(canvasWidth * 0.021))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🐾 ${activeScene.animalName}`, pipX + pipW / 2, pipY + pipH - 12);
  ctx.restore();

  // Re-stroke PiP border
  ctx.save();
  ctx.strokeStyle = template.accentColor;
  ctx.lineWidth = Math.max(2.5, canvasWidth * 0.005);
  drawRoundedRect(ctx, pipX, pipY, pipW, pipH, 12);
  ctx.stroke();
  ctx.restore();

  // 5. Draw Cartoon Mascot Character simultaneously with Human + Animal + Nature
  drawCartoonAndAnimalCompanions(ctx, canvasWidth, canvasHeight, activeScene, currentTimeSec, template.accentColor);

  // 6. Info Pill Cards showing Human Character, Animal & Nature Environment
  const infoX = canvasWidth * 0.045;
  const infoY = canvasHeight * 0.15;
  const pillW = canvasWidth * 0.58;
  const pillH = Math.max(26, canvasHeight * 0.042);

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, infoX, infoY, pillW, pillH * 2.25, 10);
  ctx.fill();
  ctx.stroke();

  const smallFont = Math.max(10, Math.round(canvasWidth * 0.024));
  ctx.font = `700 ${smallFont}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FACC15';
  ctx.fillText(`📍 ${activeScene.locationBadge}`, infoX + 10, infoY + pillH * 0.52);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 ${Math.max(9, Math.round(canvasWidth * 0.021))}px sans-serif`;
  ctx.fillText(`👤 ${activeScene.humanCharacterName} • 🌿 ${activeScene.natureSetting.slice(0, 26)}`, infoX + 10, infoY + pillH * 1.52);
  ctx.restore();

  // 7. Top Segment Progress Bar (Intro | Isi Utama | Transisi | Outro)
  const barMarginX = canvasWidth * 0.045;
  const barY = canvasHeight * 0.032;
  const barTotalW = canvasWidth - barMarginX * 2;
  const gap = 6;
  let cursorX = barMarginX;

  template.scenes.forEach((seg, idx) => {
    const segFraction = seg.durationSec / totalDur;
    const segW = Math.max(18, barTotalW * segFraction - gap);
    // Background track
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    drawRoundedRect(ctx, cursorX, barY, segW, 6, 3);
    ctx.fill();

    // Fill progress
    let fillFraction = 0;
    if (idx < activeIdx) fillFraction = 1;
    else if (idx === activeIdx) fillFraction = Math.min(1, sceneElapsed / Math.max(0.1, seg.durationSec));

    if (fillFraction > 0) {
      ctx.fillStyle = template.accentColor;
      drawRoundedRect(ctx, cursorX, barY, segW * fillFraction, 6, 3);
      ctx.fill();
    }
    cursorX += segW + gap;
  });

  // 8. Top Header Creator Handle, Segment Badge & Timecode
  const headerY = canvasHeight * 0.062;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  drawRoundedRect(ctx, barMarginX, headerY, canvasWidth * 0.56, Math.max(28, canvasHeight * 0.045), 8);
  ctx.fill();

  ctx.fillStyle = '#FACC15';
  ctx.font = `800 ${Math.max(11, Math.round(canvasWidth * 0.026))}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `${template.creatorHandle} • [${activeScene.segmentType.toUpperCase()}]`,
    barMarginX + 10,
    headerY + Math.max(14, canvasHeight * 0.0225)
  );
  ctx.restore();

  // 9. Live-Streaming Corner Viewfinder Frame (REC • LIVE)
  if (showViewfinder) {
    ctx.save();
    const vfMargin = canvasWidth * 0.028;
    const cornerLen = Math.min(canvasWidth, canvasHeight) * 0.055;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.5;

    // Top-left corner bracket
    ctx.beginPath();
    ctx.moveTo(vfMargin, vfMargin + cornerLen);
    ctx.lineTo(vfMargin, vfMargin);
    ctx.lineTo(vfMargin + cornerLen, vfMargin);
    // Top-right corner bracket
    ctx.moveTo(canvasWidth - vfMargin - cornerLen, vfMargin);
    ctx.lineTo(canvasWidth - vfMargin, vfMargin);
    ctx.lineTo(canvasWidth - vfMargin, vfMargin + cornerLen);
    // Bottom-left corner bracket
    ctx.moveTo(vfMargin, canvasHeight - vfMargin - cornerLen);
    ctx.lineTo(vfMargin, canvasHeight - vfMargin);
    ctx.lineTo(vfMargin + cornerLen, canvasHeight - vfMargin);
    // Bottom-right corner bracket
    ctx.moveTo(canvasWidth - vfMargin - cornerLen, canvasHeight - vfMargin);
    ctx.lineTo(canvasWidth - vfMargin, canvasHeight - vfMargin);
    ctx.lineTo(canvasWidth - vfMargin, canvasHeight - vfMargin - cornerLen);
    ctx.stroke();

    // LIVE REC indicator top-right
    const recW = canvasWidth * 0.31;
    const recH = Math.max(28, canvasHeight * 0.045);
    const recX = canvasWidth - barMarginX - recW;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    drawRoundedRect(ctx, recX, headerY, recW, recH, 8);
    ctx.fill();

    const blinkOn = Math.floor(currentTimeSec * 2) % 2 === 0;
    ctx.fillStyle = blinkOn ? '#EF4444' : '#991B1B';
    ctx.beginPath();
    ctx.arc(recX + 14, headerY + recH / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.max(10, Math.round(canvasWidth * 0.023))}px monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`REC ${formatTimeMMSS(clampedT)}/${formatTimeMMSS(totalDur)}`, recX + 24, headerY + recH / 2);
    ctx.restore();
  }

  // 10. Floating Emojis Animation
  if (showEmojis && activeScene.floatingEmojis.length > 0) {
    ctx.save();
    const emojiFontSize = Math.max(18, Math.round(canvasWidth * 0.055));
    ctx.font = `${emojiFontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    activeScene.floatingEmojis.forEach((emoji, idx) => {
      const cycle = (currentTimeSec * 0.55 + idx * 0.25) % 1;
      const ex = canvasWidth * 0.86 + Math.sin(currentTimeSec * 2.5 + idx) * (canvasWidth * 0.045);
      const ey = canvasHeight * 0.68 - cycle * (canvasHeight * 0.28);
      ctx.globalAlpha = Math.sin(cycle * Math.PI);
      ctx.fillText(emoji, ex, ey);
    });
    ctx.restore();
  }

  // 11. Interactive "Like & Follow" Vlogger Badge
  if (showLikeFollow) {
    const pulse = 1 + Math.sin(currentTimeSec * 5) * 0.045;
    const badgeW = canvasWidth * 0.44 * pulse;
    const badgeH = Math.max(32, canvasHeight * 0.052) * pulse;
    const badgeX = canvasWidth - badgeW - canvasWidth * 0.045;
    const badgeY = canvasHeight * 0.63;

    ctx.save();
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.max(11, Math.round(canvasWidth * 0.026))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❤️ LIKE & FOLLOW +', badgeX + badgeW / 2, badgeY + badgeH / 2);
    ctx.restore();
  }

  // 12. TikTok / Reels Animated Kinetic Typography Captions at Bottom-Center
  // Semi-transparent black background + bold yellow (#FACC15) & white (#FFFFFF) text
  const words = activeScene.captionScript.trim().split(/\s+/);
  const activeWordIdx = Math.floor((sceneElapsed / Math.max(0.5, activeScene.durationSec)) * words.length);

  const capBoxW = canvasWidth * 0.91;
  const capBoxH = Math.max(76, canvasHeight * 0.165);
  const capBoxX = (canvasWidth - capBoxW) / 2;
  const capBoxY = canvasHeight - capBoxH - canvasHeight * 0.048;

  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.80)';
  ctx.strokeStyle = template.accentColor;
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, capBoxX, capBoxY, capBoxW, capBoxH, 14);
  ctx.fill();
  ctx.stroke();

  // Scene Title header inside caption bar
  ctx.fillStyle = '#38BDF8';
  const subFont = Math.max(10, Math.round(canvasWidth * 0.024));
  ctx.font = `800 ${subFont}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `${activeScene.title.toUpperCase()} • TRANSISI: ${activeScene.transitionIn.toUpperCase()}`,
    canvasWidth / 2,
    capBoxY + 9
  );

  // Word-wrapped kinetic typography lines
  const capFontSize = Math.max(13, Math.round(canvasWidth * 0.036));
  ctx.font = `900 ${capFontSize}px sans-serif`;
  const maxLineWidth = capBoxW - 28;

  const lines: { text: string; wordIndices: number[] }[] = [];
  let currentLineWords: string[] = [];
  let currentIndices: number[] = [];

  words.forEach((word, wIdx) => {
    const testLine = [...currentLineWords, word].join(' ');
    if (ctx.measureText(testLine).width > maxLineWidth && currentLineWords.length > 0) {
      lines.push({ text: currentLineWords.join(' '), wordIndices: currentIndices });
      currentLineWords = [word];
      currentIndices = [wIdx];
    } else {
      currentLineWords.push(word);
      currentIndices.push(wIdx);
    }
  });
  if (currentLineWords.length > 0) {
    lines.push({ text: currentLineWords.join(' '), wordIndices: currentIndices });
  }

  const displayLines = lines.slice(0, 3);
  const lineHeight = capFontSize * 1.28;
  const startTextY = capBoxY + 30 + (capBoxH - 34 - displayLines.length * lineHeight) / 2;

  displayLines.forEach((lineObj, lineIdx) => {
    const lineWords = lineObj.text.split(' ');
    const totalLineWidth = ctx.measureText(lineObj.text).width;
    let wordX = (canvasWidth - totalLineWidth) / 2;
    const wordY = startTextY + lineIdx * lineHeight;

    lineWords.forEach((wText, idxInLine) => {
      const globalWordIdx = lineObj.wordIndices[idxInLine];
      const cleanW = wText.replace(/[.,!?]/g, '').toLowerCase();
      const isHighlightedKeyword = activeScene.highlightWords.some(
        (hw) => hw.replace(/[.,!?]/g, '').toLowerCase() === cleanW
      );
      const isCurrentlySpoken = globalWordIdx === activeWordIdx;

      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      // Black stroke outline for crisp TikTok caption readability
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 4;
      ctx.strokeText(wText, wordX, isCurrentlySpoken ? wordY - 2 : wordY);

      if (isCurrentlySpoken || isHighlightedKeyword) {
        ctx.fillStyle = '#FACC15'; // Bold yellow highlight
      } else {
        ctx.fillStyle = '#FFFFFF'; // Bold white
      }
      ctx.fillText(wText, wordX, isCurrentlySpoken ? wordY - 2 : wordY);
      ctx.restore();

      wordX += ctx.measureText(wText + ' ').width;
    });
  });

  ctx.restore();
  ctx.restore();

  return { activeSceneIndex: activeIdx, activeScene };
}

export interface VideoExportResult {
  blob: Blob;
  url: string;
  mimeType: string;
  fileExtension: 'webm' | 'mp4';
}

async function renderTemplateBgmOffline(
  bgmStyle: BgmStyle,
  totalDurSec: number,
  sampleRate: number = 48_000
): Promise<AudioBuffer | null> {
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) return null;

  const totalSamples = Math.max(1, Math.ceil(Math.max(1, totalDurSec) * sampleRate));
  const offlineCtx = new OfflineCtx(2, totalSamples, sampleRate);

  const scales: Record<BgmStyle, number[]> = {
    'vlogger-pop': [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66],
    'lofi-chill': [220.0, 261.63, 329.63, 392.0, 349.23, 293.66, 261.63, 246.94],
    'tiktok-bass': [130.81, 164.81, 196.0, 261.63, 196.0, 220.0, 164.81, 146.83],
    'tropical-island': [293.66, 369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 329.63],
    'acoustic-santai': [196.0, 246.94, 293.66, 392.0, 329.63, 293.66, 246.94, 220.0],
  };

  const masterGain = offlineCtx.createGain();
  masterGain.gain.value = 0.16;
  masterGain.connect(offlineCtx.destination);

  const notes = scales[bgmStyle] || scales['vlogger-pop'];
  const stepSec = 0.42;
  let step = 0;
  for (let t = 0; t < totalDurSec - 0.1; t += stepSec) {
    const freq = notes[step % notes.length];

    const osc = offlineCtx.createOscillator();
    const noteGain = offlineCtx.createGain();
    osc.type = bgmStyle === 'tiktok-bass' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    noteGain.gain.setValueAtTime(0.001, t);
    noteGain.gain.linearRampToValueAtTime(0.32, t + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(noteGain);
    noteGain.connect(masterGain);
    osc.start(t);
    osc.stop(Math.min(totalDurSec, t + 0.4));

    if (step % 2 === 0) {
      const bassOsc = offlineCtx.createOscillator();
      const bassGain = offlineCtx.createGain();
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(freq * 0.5, t);
      bassGain.gain.setValueAtTime(0.001, t);
      bassGain.gain.linearRampToValueAtTime(0.42, t + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      bassOsc.connect(bassGain);
      bassGain.connect(masterGain);
      bassOsc.start(t);
      bassOsc.stop(Math.min(totalDurSec, t + 0.48));
    }
    step++;
  }

  return await offlineCtx.startRendering();
}

/**
 * Generates and records a complete video file (WebM with VP9/Opus or true MP4 via WebCodecs + mp4-muxer)
 * with high bitrate, synthesized background audio + scene SFX, and zero black frames.
 */
export async function exportLayarTemplateVideo(
  canvas: HTMLCanvasElement,
  template: LayarVideoTemplateSpec,
  preferredFormat: 'webm' | 'mp4',
  onProgress: (percent: number, currentSec: number, totalSec: number) => void,
  options?: {
    showLikeFollowBadge?: boolean;
    showViewfinderFrame?: boolean;
    showFloatingEmojis?: boolean;
    fastRenderMultiplier?: number;
  }
): Promise<VideoExportResult> {
  await preloadLayarTemplateImages();

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Konteks Canvas 2D tidak tersedia.');
  }

  const totalDurSec = clampTotalVideoDuration(
    template.scenes.reduce((acc, s) => acc + s.durationSec, 0)
  );

  // Primary genuine MP4 path via WebCodecs + mp4-muxer
  if (preferredFormat === 'mp4') {
    let offlineBgm: AudioBuffer | null = null;
    try {
      offlineBgm = await renderTemplateBgmOffline(template.bgmStyle, totalDurSec);
    } catch {
      offlineBgm = null;
    }

    try {
      const mp4Res = await exportCanvasToMp4WebCodecs({
        canvas,
        totalDurationSec: totalDurSec,
        fps: 30,
        hasLiveVideoClips: false,
        bitrate: 8_000_000,
        renderFrameAt: (t) => {
          renderLayarTemplateFrame(ctx, canvas.width, canvas.height, template, t, options);
        },
        audioBuffer: offlineBgm,
        onProgress: (pct) => {
          onProgress(pct, (pct / 100) * totalDurSec, totalDurSec);
        },
        isAborted: () => false,
      });

      if (mp4Res && mp4Res.blob.size > 0) {
        const strictMp4Blob = new Blob([mp4Res.blob], { type: 'video/mp4' });
        const url = URL.createObjectURL(strictMp4Blob);
        return {
          blob: strictMp4Blob,
          url,
          mimeType: 'video/mp4',
          fileExtension: 'mp4',
        };
      }
    } catch {
      // Fall through cleanly to MediaRecorder fallback
    }
  }

  // Set up Web Audio API stream for MediaRecorder
  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  let bgmLoop: { stop: () => void } | null = null;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') {
      await Promise.race([
        audioCtx.resume(),
        new Promise<void>((r) => setTimeout(r, 1200)),
      ]);
    }
    audioDest = audioCtx.createMediaStreamDestination();
    bgmLoop = startBgmSynthLoop(audioCtx, template.bgmStyle, audioDest, 0.16);
  } catch {
    audioCtx = null;
    audioDest = null;
    bgmLoop = null;
  }

  // Draw initial frame before starting MediaRecorder to guarantee zero black first frame
  renderLayarTemplateFrame(ctx, canvas.width, canvas.height, template, 0, options);

  const canvasStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...(audioDest ? audioDest.stream.getAudioTracks() : []),
  ]);

  const mp4Candidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=avc1,opus',
    'video/mp4;codecs=vp9,opus',
    'video/mp4',
  ];
  const webmCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];

  const findSupportedMimes = (list: string[]) =>
    list.filter(
      (c) =>
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c)
    );

  const supportedMimes =
    preferredFormat === 'mp4'
      ? findSupportedMimes(mp4Candidates)
      : findSupportedMimes(webmCandidates);
  let selectedMime = supportedMimes[0] || '';
  if (!selectedMime && preferredFormat === 'webm') {
    selectedMime = 'video/webm';
  }

  if (preferredFormat === 'mp4' && !selectedMime) {
    bgmLoop?.stop();
    combinedStream.getTracks().forEach((t) => t.stop());
    canvasStream.getTracks().forEach((t) => t.stop());
    void audioCtx?.close().catch(() => {});
    throw new Error('Pengekod video MP4 tidak disokong pada pelayar ini.');
  }

  let recorder: MediaRecorder | null = null;
  const candidateMimes = Array.from(
    new Set([
      ...supportedMimes,
      selectedMime,
      ...(preferredFormat === 'webm' ? ['video/webm', ''] : []),
    ])
  );
  for (const mime of candidateMimes) {
    try {
      recorder = new MediaRecorder(combinedStream, {
        ...(mime ? { mimeType: mime } : {}),
        videoBitsPerSecond: 8_000_000,
        ...(combinedStream.getAudioTracks().length > 0
          ? { audioBitsPerSecond: 192_000 }
          : {}),
      });
      break;
    } catch {
      try {
        recorder = new MediaRecorder(combinedStream, {
          ...(mime ? { mimeType: mime } : {}),
          videoBitsPerSecond: 8_000_000,
        });
        break;
      } catch {
        // try next mime on combinedStream
      }
    }
  }
  if (!recorder) {
    try {
      recorder = new MediaRecorder(canvasStream, {
        ...(selectedMime ? { mimeType: selectedMime } : {}),
        videoBitsPerSecond: 8_000_000,
      });
    } catch {
      recorder = new MediaRecorder(canvasStream);
    }
  }

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  return new Promise<VideoExportResult>((resolve, reject) => {
    let lastSceneIdx = -1;
    const speedMult = options?.fastRenderMultiplier ?? 1;
    const startWallMs = performance.now();

    recorder.onerror = () => {
      bgmLoop?.stop();
      combinedStream.getTracks().forEach((t) => t.stop());
      canvasStream.getTracks().forEach((t) => t.stop());
      void audioCtx?.close().catch(() => {});
      reject(new Error('Ralat semasa merakam fail video MediaRecorder.'));
    };

    recorder.onstop = () => {
      bgmLoop?.stop();
      combinedStream.getTracks().forEach((t) => t.stop());
      canvasStream.getTracks().forEach((t) => t.stop());
      void audioCtx?.close().catch(() => {});

      const strictMime = preferredFormat === 'mp4' ? 'video/mp4' : 'video/webm';
      const resolvedExt: 'mp4' | 'webm' = preferredFormat === 'mp4' ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: strictMime });
      if (blob.size === 0) {
        reject(new Error(`Ralat: Fail video .${resolvedExt} menghasilkan 0-bait.`));
        return;
      }
      const url = URL.createObjectURL(blob);
      resolve({
        blob,
        url,
        mimeType: strictMime,
        fileExtension: resolvedExt,
      });
    };

    recorder.start(200);

    const stepFrame = () => {
      const elapsedSimSec = ((performance.now() - startWallMs) / 1000) * speedMult;
      if (elapsedSimSec >= totalDurSec) {
        renderLayarTemplateFrame(ctx, canvas.width, canvas.height, template, totalDurSec - 0.05, options);
        onProgress(100, totalDurSec, totalDurSec);
        if (recorder.state === 'recording') {
          recorder.stop();
        }
        return;
      }

      const { activeSceneIndex, activeScene } = renderLayarTemplateFrame(
        ctx,
        canvas.width,
        canvas.height,
        template,
        elapsedSimSec,
        options
      );

      if (activeSceneIndex !== lastSceneIdx && audioCtx && audioDest) {
        lastSceneIdx = activeSceneIndex;
        playInfluencerSfx(activeScene.sfxTriggerId, audioCtx, audioDest, 0.28);
      }

      const pct = Math.min(99, Math.round((elapsedSimSec / totalDurSec) * 100));
      onProgress(pct, elapsedSimSec, totalDurSec);
      requestAnimationFrame(stepFrame);
    };

    requestAnimationFrame(stepFrame);
  });
}
