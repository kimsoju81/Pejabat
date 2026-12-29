// 100% Client-Side / Offline Background Removal Engine for Modul Layar
// Supports:
//  - 'auto': MediaPipe Tasks Vision (ImageSegmenter · SelfieSegmentation), cached once in browser CacheStorage
//  - 'chroma': Pure zero-network local perceptual YCbCr/RGB Chroma Key with spill suppression

export type LayarBgRemovalMode = 'auto' | 'chroma';

export interface LayarBgRemovalConfig {
  enabled: boolean;
  mode: LayarBgRemovalMode;
  threshold: number; // 0..100 (default 50)
  feather: number; // 0..100 (default 20)
  chromaColor: string; // hex e.g. '#00B140'
}

export const DEFAULT_BG_REMOVAL_CONFIG: LayarBgRemovalConfig = {
  enabled: false,
  mode: 'auto',
  threshold: 50,
  feather: 20,
  chromaColor: '#00B140',
};

export const BG_REMOVAL_CHROMA_PRESETS: { label: string; hex: string }[] = [
  { label: 'Hijau', hex: '#00B140' },
  { label: 'Biru', hex: '#0047AB' },
  { label: 'Putih', hex: '#FFFFFF' },
  { label: 'Hitam', hex: '#000000' },
  { label: 'Merah', hex: '#DC2626' },
];

export type LayarBgModelStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface LayarBgModelState {
  status: LayarBgModelStatus;
  message: string;
  cached: boolean;
}

const BG_MODEL_CACHE_NAME = 'pejabat-layar-bg-model-v1';
const MEDIAPIPE_VISION_VERSION = '0.10.18';
const MEDIAPIPE_ESM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VISION_VERSION}/vision_bundle.mjs`;
const MEDIAPIPE_WASM_ROOT = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VISION_VERSION}/wasm`;
const SELFIE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

const MAX_INFERENCE_DIM = 384;

export interface CachedConfidenceMask {
  width: number;
  height: number;
  data: Float32Array;
  key: string;
  updatedAt: number;
}

interface MediaPipeConfidenceMaskLike {
  width: number;
  height: number;
  getAsFloat32Array: () => Float32Array;
  close?: () => void;
}

interface MediaPipeSegmentResultLike {
  confidenceMasks?: MediaPipeConfidenceMaskLike[];
  close?: () => void;
}

interface MediaPipeImageSegmenterLike {
  segment: (image: HTMLCanvasElement) => MediaPipeSegmentResultLike;
  close?: () => void;
}

interface MediaPipeTasksVisionModule {
  FilesetResolver: {
    forVisionTasks: (basePath: string) => Promise<unknown>;
  };
  ImageSegmenter: {
    createFromOptions: (
      wasmFileset: unknown,
      options: {
        baseOptions: {
          modelAssetBuffer: Uint8Array;
          delegate?: 'GPU' | 'CPU';
        };
        runningMode: 'IMAGE';
        outputCategoryMask: boolean;
        outputConfidenceMasks: boolean;
      }
    ) => Promise<MediaPipeImageSegmenterLike>;
  };
}

export function cloneBgRemovalConfig(cfg?: Partial<LayarBgRemovalConfig>): LayarBgRemovalConfig {
  return {
    enabled: Boolean(cfg?.enabled ?? DEFAULT_BG_REMOVAL_CONFIG.enabled),
    mode: cfg?.mode === 'chroma' ? 'chroma' : 'auto',
    threshold: clamp(Math.round(cfg?.threshold ?? DEFAULT_BG_REMOVAL_CONFIG.threshold), 0, 100),
    feather: clamp(Math.round(cfg?.feather ?? DEFAULT_BG_REMOVAL_CONFIG.feather), 0, 100),
    chromaColor:
      typeof cfg?.chromaColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(cfg.chromaColor)
        ? cfg.chromaColor.toUpperCase()
        : DEFAULT_BG_REMOVAL_CONFIG.chromaColor,
  };
}

export function resolveClipBgRemovalConfig(
  clip?: { bgRemoval?: LayarBgRemovalConfig } | null
): LayarBgRemovalConfig {
  return cloneBgRemovalConfig(clip?.bgRemoval);
}

export function hasActiveBgRemoval(clip?: { bgRemoval?: LayarBgRemovalConfig } | null): boolean {
  return Boolean(clip?.bgRemoval?.enabled);
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge0 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const safe = clean.length === 6 ? clean : '00B140';
  return [
    parseInt(safe.slice(0, 2), 16) || 0,
    parseInt(safe.slice(2, 4), 16) || 0,
    parseInt(safe.slice(4, 6), 16) || 0,
  ];
}

function rgbToYCbCr(r: number, g: number, b: number): [number, number, number] {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return [y, cb, cr];
}

// Check if the MediaPipe model binary is already stored locally in CacheStorage
export async function isBgModelCached(): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;
  try {
    const cache = await window.caches.open(BG_MODEL_CACHE_NAME);
    const match = await cache.match(SELFIE_MODEL_URL);
    return Boolean(match);
  } catch {
    return false;
  }
}

export interface LayarBgRemovalEngine {
  segmenter: MediaPipeImageSegmenterLike | null;
  status: LayarBgModelStatus;
  message: string;
  cached: boolean;
  loadPromise: Promise<boolean> | null;
  maskCache: Map<string, CachedConfidenceMask>;
  inFlightClips: Set<string>;
  pendingLiveClips: Map<
    string,
    {
      canvas: HTMLCanvasElement;
      key: string;
      onReady: () => void;
    }
  >;
  listeners: Set<(state: LayarBgModelState) => void>;
  // Reusable offscreen scratch canvases
  inferCanvas: HTMLCanvasElement | null;
  maskSmallCanvas: HTMLCanvasElement | null;
  maskOutCanvas: HTMLCanvasElement | null;
  chromaOutCanvas: HTMLCanvasElement | null;
  checkerPatternCanvas: HTMLCanvasElement | null;
}

let singletonEngine: LayarBgRemovalEngine | null = null;

export function getLayarBgRemovalEngine(): LayarBgRemovalEngine {
  if (!singletonEngine) {
    singletonEngine = {
      segmenter: null,
      status: 'idle',
      message: '',
      cached: false,
      loadPromise: null,
      maskCache: new Map(),
      inFlightClips: new Set(),
      pendingLiveClips: new Map(),
      listeners: new Set(),
      inferCanvas: null,
      maskSmallCanvas: null,
      maskOutCanvas: null,
      chromaOutCanvas: null,
      checkerPatternCanvas: null,
    };
  }
  return singletonEngine;
}

function emitModelState(engine: LayarBgRemovalEngine): void {
  const snapshot: LayarBgModelState = {
    status: engine.status,
    message: engine.message,
    cached: engine.cached,
  };
  engine.listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // ignore listener error
    }
  });
}

export function subscribeBgModelState(listener: (state: LayarBgModelState) => void): () => void {
  const engine = getLayarBgRemovalEngine();
  engine.listeners.add(listener);
  listener({
    status: engine.status,
    message: engine.message,
    cached: engine.cached,
  });
  return () => {
    engine.listeners.delete(listener);
  };
}

async function fetchAndCacheModelBytes(engine: LayarBgRemovalEngine): Promise<Uint8Array> {
  const canCache = typeof window !== 'undefined' && 'caches' in window;
  if (canCache) {
    try {
      const cache = await window.caches.open(BG_MODEL_CACHE_NAME);
      const cachedResp = await cache.match(SELFIE_MODEL_URL);
      if (cachedResp) {
        engine.cached = true;
        const ab = await cachedResp.arrayBuffer();
        return new Uint8Array(ab);
      }
      engine.cached = false;
      engine.message = 'Memuat turun model tempatan (sekali sahaja)...';
      emitModelState(engine);
      const networkResp = await fetch(SELFIE_MODEL_URL, { mode: 'cors' });
      if (!networkResp.ok) {
        throw new Error(`HTTP ${networkResp.status}`);
      }
      try {
        await cache.put(SELFIE_MODEL_URL, networkResp.clone());
        engine.cached = true;
      } catch {
        // storage quota fallback: still usable in memory this session
      }
      const ab = await networkResp.arrayBuffer();
      return new Uint8Array(ab);
    } catch (err) {
      // Retry direct fetch if CacheStorage threw before network
      const directResp = await fetch(SELFIE_MODEL_URL, { mode: 'cors' });
      if (!directResp.ok) throw err;
      const ab = await directResp.arrayBuffer();
      return new Uint8Array(ab);
    }
  }

  engine.message = 'Memuat turun model tempatan (sekali sahaja)...';
  emitModelState(engine);
  const resp = await fetch(SELFIE_MODEL_URL, { mode: 'cors' });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }
  const ab = await resp.arrayBuffer();
  return new Uint8Array(ab);
}

/**
 * Loads MediaPipe Tasks Vision + selfie_segmenter.tflite once and caches it locally.
 * Safe to call repeatedly; concurrent calls share the same promise.
 */
export async function ensureBgModelLoaded(): Promise<boolean> {
  const engine = getLayarBgRemovalEngine();
  if (engine.segmenter && engine.status === 'ready') return true;
  if (engine.loadPromise) return engine.loadPromise;

  engine.loadPromise = (async () => {
    try {
      engine.status = 'loading';
      const alreadyCached = await isBgModelCached();
      engine.cached = alreadyCached;
      engine.message = alreadyCached
        ? 'Memulakan enjin tempatan...'
        : 'Memuat turun model tempatan (sekali sahaja)...';
      emitModelState(engine);

      // Dynamic CDN import with vite-ignore so Vite does not fail bundling optional runtime WASM wrapper
      const visionMod = (await import(
        /* @vite-ignore */ MEDIAPIPE_ESM_URL
      )) as unknown as MediaPipeTasksVisionModule;

      if (!visionMod?.FilesetResolver || !visionMod?.ImageSegmenter) {
        throw new Error('Modul MediaPipe tidak lengkap.');
      }

      const [modelBytes, wasmFileset] = await Promise.all([
        fetchAndCacheModelBytes(engine),
        visionMod.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT),
      ]);

      let seg: MediaPipeImageSegmenterLike | null = null;
      try {
        seg = await visionMod.ImageSegmenter.createFromOptions(wasmFileset, {
          baseOptions: {
            modelAssetBuffer: modelBytes,
            delegate: 'GPU',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        // Automatic fallback to CPU delegate for devices without WebGL2 acceleration
        seg = await visionMod.ImageSegmenter.createFromOptions(wasmFileset, {
          baseOptions: {
            modelAssetBuffer: modelBytes,
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      }

      engine.segmenter = seg;
      engine.status = 'ready';
      engine.cached = true;
      engine.message = 'Model tempatan sedia (100% lokal).';
      emitModelState(engine);
      return true;
    } catch {
      engine.segmenter = null;
      engine.status = 'error';
      engine.message =
        'Model automatik gagal dimuat turun (tiada rangkaian?). Guna mod Chroma Key untuk 100% luar talian.';
      emitModelState(engine);
      return false;
    } finally {
      engine.loadPromise = null;
    }
  })();

  return engine.loadPromise;
}

function drawSourceToInferCanvas(
  engine: LayarBgRemovalEngine,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || srcW <= 0 || srcH <= 0) return null;
  const maxSide = Math.max(srcW, srcH);
  const scale = maxSide > MAX_INFERENCE_DIM ? MAX_INFERENCE_DIM / maxSide : 1;
  const iw = Math.max(32, Math.round(srcW * scale));
  const ih = Math.max(32, Math.round(srcH * scale));
  if (!engine.inferCanvas) {
    engine.inferCanvas = document.createElement('canvas');
  }
  const canvas = engine.inferCanvas;
  if (canvas.width !== iw || canvas.height !== ih) {
    canvas.width = iw;
    canvas.height = ih;
  }
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.clearRect(0, 0, iw, ih);
  try {
    ctx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, iw, ih);
  } catch {
    return null;
  }
  return canvas;
}

function runSegmentationOnCanvas(
  engine: LayarBgRemovalEngine,
  clipId: string,
  canvas: HTMLCanvasElement,
  key: string
): CachedConfidenceMask | null {
  if (!engine.segmenter) return null;
  let result: MediaPipeSegmentResultLike | null = null;
  try {
    result = engine.segmenter.segment(canvas);
    const masks = result?.confidenceMasks;
    if (!masks || masks.length === 0) return null;
    // Selfie segmenter outputs 1 mask (foreground confidence) or 2 masks ([bg, fg])
    const fgMask = masks.length >= 2 ? masks[1] : masks[0];
    const mw = fgMask.width;
    const mh = fgMask.height;
    const raw = fgMask.getAsFloat32Array();
    const copy = new Float32Array(raw.length);
    copy.set(raw);
    const entry: CachedConfidenceMask = {
      width: mw,
      height: mh,
      data: copy,
      key,
      updatedAt: Date.now(),
    };
    engine.maskCache.set(clipId, entry);
    return entry;
  } catch {
    return null;
  } finally {
    try {
      result?.confidenceMasks?.forEach((m) => m.close?.());
      result?.close?.();
    } catch {
      // ignore close errors
    }
  }
}

export function getCachedBgMask(clipId: string): CachedConfidenceMask | null {
  return getLayarBgRemovalEngine().maskCache.get(clipId) || null;
}

export function clearClipBgMaskCache(clipId?: string): void {
  const engine = getLayarBgRemovalEngine();
  if (clipId) {
    engine.maskCache.delete(clipId);
    engine.pendingLiveClips.delete(clipId);
  } else {
    engine.maskCache.clear();
    engine.pendingLiveClips.clear();
  }
}

/**
 * Deterministic async segmentation used during fixed-timestep video export (.mp4 / .webm).
 * Ensures the exact frame's confidence mask is ready before renderCanvasFrame draws it.
 */
export async function segmentClipFrameForExport(
  clipId: string,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  key: string
): Promise<boolean> {
  const engine = getLayarBgRemovalEngine();
  const existing = engine.maskCache.get(clipId);
  if (existing && existing.key === key) {
    return true;
  }
  const ok = await ensureBgModelLoaded();
  if (!ok || !engine.segmenter) return false;
  const inferCanvas = drawSourceToInferCanvas(engine, source, srcX, srcY, srcW, srcH);
  if (!inferCanvas) return false;
  return Boolean(runSegmentationOnCanvas(engine, clipId, inferCanvas, key));
}

/**
 * Non-blocking coalesced segmentation scheduler for real-time canvas preview.
 * Keeps the most recent valid mask displayed while computing the next frame in the background.
 */
export function requestLiveBgSegmentation(
  clipId: string,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  key: string,
  onReady: () => void
): void {
  const engine = getLayarBgRemovalEngine();
  const existing = engine.maskCache.get(clipId);
  if (existing && existing.key === key) return;

  if (engine.status === 'idle') {
    void ensureBgModelLoaded().then((ok) => {
      if (ok) onReady();
    });
    return;
  }
  if (engine.status !== 'ready' || !engine.segmenter) return;

  // Snapshot source into a private per-clip canvas so video playback advancing doesn't corrupt it
  const maxSide = Math.max(srcW, srcH);
  const scale = maxSide > MAX_INFERENCE_DIM ? MAX_INFERENCE_DIM / maxSide : 1;
  const iw = Math.max(32, Math.round(srcW * scale));
  const ih = Math.max(32, Math.round(srcH * scale));
  let snap = engine.pendingLiveClips.get(clipId)?.canvas;
  if (!snap) {
    snap = document.createElement('canvas');
  }
  if (snap.width !== iw || snap.height !== ih) {
    snap.width = iw;
    snap.height = ih;
  }
  const sctx = snap.getContext('2d');
  if (!sctx) return;
  try {
    sctx.clearRect(0, 0, iw, ih);
    sctx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, iw, ih);
  } catch {
    return;
  }

  engine.pendingLiveClips.set(clipId, { canvas: snap, key, onReady });
  if (engine.inFlightClips.has(clipId)) return;

  const pump = () => {
    const job = engine.pendingLiveClips.get(clipId);
    if (!job || !engine.segmenter) {
      engine.inFlightClips.delete(clipId);
      return;
    }
    engine.pendingLiveClips.delete(clipId);
    engine.inFlightClips.add(clipId);

    const run = () => {
      const updated = runSegmentationOnCanvas(engine, clipId, job.canvas, job.key);
      if (updated) {
        job.onReady();
      }
      if (engine.pendingLiveClips.has(clipId)) {
        setTimeout(pump, 0);
      } else {
        engine.inFlightClips.delete(clipId);
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.setTimeout(run, 0);
    } else {
      run();
    }
  };

  pump();
}

/**
 * Composites a cached raw float confidence mask over the source frame using smooth Threshold & Feather.
 * Re-evaluating Threshold or Feather sliders is instant (no model re-inference needed!).
 */
export function applyCachedMaskToCanvas(
  clipId: string,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  cfg: LayarBgRemovalConfig
): HTMLCanvasElement | null {
  const engine = getLayarBgRemovalEngine();
  const mask = engine.maskCache.get(clipId);
  if (!mask || srcW <= 0 || srcH <= 0) return null;

  const mw = mask.width;
  const mh = mask.height;
  if (!engine.maskSmallCanvas) {
    engine.maskSmallCanvas = document.createElement('canvas');
  }
  const mCanvas = engine.maskSmallCanvas;
  if (mCanvas.width !== mw || mCanvas.height !== mh) {
    mCanvas.width = mw;
    mCanvas.height = mh;
  }
  const mCtx = mCanvas.getContext('2d');
  if (!mCtx) return null;

  const thresholdNorm = clamp(cfg.threshold / 100, 0.02, 0.98);
  const featherHalf = clamp((cfg.feather / 100) * 0.35 + 0.01, 0.005, 0.45);
  const edge0 = Math.max(0, thresholdNorm - featherHalf);
  const edge1 = Math.min(1, thresholdNorm + featherHalf);

  const imgData = mCtx.createImageData(mw, mh);
  const out = imgData.data;
  const data = mask.data;
  const total = mw * mh;
  for (let i = 0; i < total; i++) {
    const a = smoothstep(edge0, edge1, data[i] ?? 0);
    const px = i * 4;
    out[px] = 255;
    out[px + 1] = 255;
    out[px + 2] = 255;
    out[px + 3] = Math.round(a * 255);
  }
  mCtx.putImageData(imgData, 0, 0);

  const ow = Math.max(32, Math.round(dstW));
  const oh = Math.max(32, Math.round(dstH));
  if (!engine.maskOutCanvas) {
    engine.maskOutCanvas = document.createElement('canvas');
  }
  const outCanvas = engine.maskOutCanvas;
  if (outCanvas.width !== ow || outCanvas.height !== oh) {
    outCanvas.width = ow;
    outCanvas.height = oh;
  }
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) return null;

  oCtx.save();
  oCtx.globalCompositeOperation = 'source-over';
  oCtx.filter = 'none';
  oCtx.clearRect(0, 0, ow, oh);
  oCtx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, ow, oh);

  oCtx.globalCompositeOperation = 'destination-in';
  const blurPx = cfg.feather > 8 ? ((cfg.feather - 8) / 92) * 5.5 : 0;
  oCtx.filter = blurPx > 0.25 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
  oCtx.drawImage(mCanvas, 0, 0, ow, oh);
  oCtx.restore();

  return outCanvas;
}

/**
 * 100% offline zero-network perceptual YCbCr + RGB Chroma Key with Threshold (similarity),
 * Feather (edge softness), and automatic green/blue spill suppression.
 */
export function applyBgRemovalChromaKeyToCanvas(
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  cfg: LayarBgRemovalConfig,
  isExport = false
): HTMLCanvasElement | null {
  if (srcW <= 0 || srcH <= 0) return null;
  const engine = getLayarBgRemovalEngine();

  // Keep live preview fast on phones while rendering crisp full resolution during export
  const maxDim = isExport ? 1280 : 720;
  const scale = Math.max(dstW, dstH) > maxDim ? maxDim / Math.max(dstW, dstH) : 1;
  const ow = Math.max(32, Math.round(dstW * scale));
  const oh = Math.max(32, Math.round(dstH * scale));

  if (!engine.chromaOutCanvas) {
    engine.chromaOutCanvas = document.createElement('canvas');
  }
  const canvas = engine.chromaOutCanvas;
  if (canvas.width !== ow || canvas.height !== oh) {
    canvas.width = ow;
    canvas.height = oh;
  }
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, ow, oh);
  try {
    ctx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, ow, oh);
  } catch {
    return null;
  }

  const imgData = ctx.getImageData(0, 0, ow, oh);
  const px = imgData.data;

  const [tr, tg, tb] = hexToRgb(cfg.chromaColor);
  const [ty, tcb, tcr] = rgbToYCbCr(tr, tg, tb);
  const isNeutralKey = Math.max(tr, tg, tb) - Math.min(tr, tg, tb) < 28;
  const isGreenKey = !isNeutralKey && tg > tr && tg > tb;
  const isBlueKey = !isNeutralKey && tb > tr && tb > tg;

  // Map 0..100 threshold & feather to intuitive perceptual distance bands
  const tol = 10 + (clamp(cfg.threshold, 0, 100) / 100) * (isNeutralKey ? 150 : 105);
  const soft = 4 + (clamp(cfg.feather, 0, 100) / 100) * (isNeutralKey ? 90 : 65);
  const outer = tol + soft;

  for (let i = 0; i < px.length; i += 4) {
    const r = px[i];
    const g = px[i + 1];
    const b = px[i + 2];
    const aOrig = px[i + 3];
    if (aOrig === 0) continue;

    let dist: number;
    if (isNeutralKey) {
      const dr = r - tr;
      const dg = g - tg;
      const db = b - tb;
      dist = Math.sqrt(dr * dr + dg * dg + db * db);
    } else {
      const [y, cb, cr] = rgbToYCbCr(r, g, b);
      const dcb = cb - tcb;
      const dcr = cr - tcr;
      const dy = (y - ty) * 0.25;
      dist = Math.sqrt(dcb * dcb + dcr * dcr + dy * dy);
    }

    if (dist <= tol) {
      px[i + 3] = 0;
    } else if (dist < outer) {
      const alphaFactor = smoothstep(tol, outer, dist);
      px[i + 3] = Math.round(aOrig * alphaFactor);
      // Despill green/blue halo on semi-transparent edge pixels
      if (isGreenKey && g > Math.max(r, b)) {
        const spill = (1 - alphaFactor) * 0.85;
        px[i + 1] = Math.round(g * (1 - spill) + Math.max(r, b) * spill);
      } else if (isBlueKey && b > Math.max(r, g)) {
        const spill = (1 - alphaFactor) * 0.85;
        px[i + 2] = Math.round(b * (1 - spill) + Math.max(r, g) * spill);
      }
    } else if (isGreenKey && g > Math.max(r, b) * 1.15 && dist < outer + 28) {
      // Subtle spill cleanup near edges
      const spillAmt = (1 - (dist - outer) / 28) * 0.45;
      px[i + 1] = Math.round(g * (1 - spillAmt) + Math.max(r, b) * spillAmt);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Draws a subtle transparent checkerboard on the preview canvas whenever Hapus Latar
 * exposes empty canvas background (never drawn over custom Latar colors/images).
 */
export function drawCheckerboardBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tileSize = 16
): void {
  const engine = getLayarBgRemovalEngine();
  if (!engine.checkerPatternCanvas) {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = tileSize * 2;
    pCanvas.height = tileSize * 2;
    const pCtx = pCanvas.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = '#E2E8F0';
      pCtx.fillRect(0, 0, tileSize * 2, tileSize * 2);
      pCtx.fillStyle = '#CBD5E1';
      pCtx.fillRect(0, 0, tileSize, tileSize);
      pCtx.fillRect(tileSize, tileSize, tileSize, tileSize);
    }
    engine.checkerPatternCanvas = pCanvas;
  }
  const pat = ctx.createPattern(engine.checkerPatternCanvas, 'repeat');
  if (pat) {
    ctx.save();
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

export function getBgModelCacheClear(): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return Promise.resolve(false);
  return window.caches.delete(BG_MODEL_CACHE_NAME);
}
