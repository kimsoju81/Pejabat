import type {
  LayarMotionBlurConfig,
  LayarMotionBlurTimes,
  LayarOpticalFlowValue,
  LayarStabilizeLevel,
} from './layarEngine';

export const OPTICAL_FLOW_STEPS: readonly LayarOpticalFlowValue[] = [0, 30, 50, 60, 80] as const;

export function normalizeOpticalFlowValue(val: unknown): LayarOpticalFlowValue {
  const num = Number(val);
  if (num >= 70) return 80;
  if (num >= 55) return 60;
  if (num >= 40) return 50;
  if (num >= 15) return 30;
  return 0;
}

export interface LayarStabilizeProfile {
  level: LayarStabilizeLevel;
  label: string;
  cropZoom: number;
  cropPercentLabel: string;
  compensation: number; // 0..1 strength of inverse shake compensation
  emaAlpha: number; // smoothing factor (smaller = stronger temporal smoothing)
  maxRotRad: number; // maximum counter-rotation in radians
}

export const LAYAR_STABILIZE_PROFILES: readonly LayarStabilizeProfile[] = [
  {
    level: 0,
    label: 'Tiada',
    cropZoom: 1.0,
    cropPercentLabel: '0%',
    compensation: 0,
    emaAlpha: 1.0,
    maxRotRad: 0,
  },
  {
    level: 1,
    label: 'Sikit',
    cropZoom: 1.04,
    cropPercentLabel: '4%',
    compensation: 0.45,
    emaAlpha: 0.24,
    maxRotRad: 0.014,
  },
  {
    level: 2,
    label: 'Disaran',
    cropZoom: 1.09,
    cropPercentLabel: '9%',
    compensation: 0.78,
    emaAlpha: 0.14,
    maxRotRad: 0.028,
  },
  {
    level: 3,
    label: 'Stabil',
    cropZoom: 1.15,
    cropPercentLabel: '15%',
    compensation: 0.96,
    emaAlpha: 0.07,
    maxRotRad: 0.044,
  },
] as const;

export interface ResolvedClipStabilDeblur {
  stabilizeLevel: LayarStabilizeLevel;
  deblurAmount: number; // 0..100
  blendAmount: number; // 0..100
  timesCount: LayarMotionBlurTimes; // 1 | 2 | 3 | 4 | 6 | 8
}

const VALID_TIMES: LayarMotionBlurTimes[] = [1, 2, 3, 4, 6, 8];

export function normalizeTimesCount(val: unknown): LayarMotionBlurTimes {
  const num = Number(val);
  if ((VALID_TIMES as number[]).includes(num)) {
    return num as LayarMotionBlurTimes;
  }
  return 1;
}

export function resolveClipStabilDeblur(clip?: {
  stabilizeLevel?: LayarStabilizeLevel;
  deblurAmount?: number;
  blendAmount?: number;
  timesCount?: LayarMotionBlurTimes;
  motionBlur?: LayarMotionBlurConfig;
} | null): ResolvedClipStabilDeblur {
  if (!clip) {
    return {
      stabilizeLevel: 0,
      deblurAmount: 0,
      blendAmount: 100,
      timesCount: 1,
    };
  }
  const rawLevel = Number(clip.stabilizeLevel ?? 0);
  const stabilizeLevel: LayarStabilizeLevel =
    rawLevel >= 3 ? 3 : rawLevel >= 2 ? 2 : rawLevel >= 1 ? 1 : 0;

  const rawDeblur =
    typeof clip.deblurAmount === 'number' && Number.isFinite(clip.deblurAmount)
      ? clip.deblurAmount
      : typeof clip.motionBlur?.blur === 'number' && Number.isFinite(clip.motionBlur.blur)
      ? clip.motionBlur.blur
      : 0;

  const rawBlend =
    typeof clip.blendAmount === 'number' && Number.isFinite(clip.blendAmount)
      ? clip.blendAmount
      : typeof clip.motionBlur?.blend === 'number' && Number.isFinite(clip.motionBlur.blend)
      ? clip.motionBlur.blend
      : 100;

  const timesCount = normalizeTimesCount(
    clip.timesCount !== undefined ? clip.timesCount : clip.motionBlur?.times
  );

  return {
    stabilizeLevel,
    deblurAmount: Math.max(0, Math.min(100, Math.round(rawDeblur))),
    blendAmount: Math.max(0, Math.min(100, Math.round(rawBlend))),
    timesCount,
  };
}

export interface StabilizationFrameResult {
  offsetX: number; // px in target canvas coordinates
  offsetY: number; // px in target canvas coordinates
  rotationRad: number; // counter-rotation in radians
  scale: number; // >= 1.0 auto-crop scale guaranteed to hide black edges
  motionDxNorm: number; // frame-to-frame motion in analysis-grid pixels
  motionDyNorm: number; // frame-to-frame motion in analysis-grid pixels
}

const ANALYSIS_W = 96;
const ANALYSIS_H = 54;
const ANALYSIS_PIXELS = ANALYSIS_W * ANALYSIS_H;
const SEARCH_R = 6;

interface ClipTemporalTrackState {
  prevLuma: Uint8Array | null;
  currLuma: Uint8Array;
  lastTimeSec: number;
  rawPosX: number;
  rawPosY: number;
  rawAngle: number;
  smoothPosX: number;
  smoothPosY: number;
  smoothAngle: number;
  lastMotionDxPx: number;
  lastMotionDyPx: number;
  lastOutX: number;
  lastOutY: number;
  lastOutRot: number;
}

interface ClipDeblurScratchState {
  workCanvas: HTMLCanvasElement;
  workCtx: CanvasRenderingContext2D | null;
  origCopy: Uint8ClampedArray | null;
  bufA: Uint8ClampedArray | null;
  bufB: Uint8ClampedArray | null;
  prevFrameCopy: Uint8ClampedArray | null;
  prevW: number;
  prevH: number;
  prevTimeSec: number;
}

interface ClipOpticalFlowScratchState {
  prevCanvas: HTMLCanvasElement;
  prevCtx: CanvasRenderingContext2D | null;
  outCanvas: HTMLCanvasElement;
  outCtx: CanvasRenderingContext2D | null;
  prevTimeSec: number;
  hasPrev: boolean;
}

export interface LayarStabilDeblurEngine {
  analysisCanvas: HTMLCanvasElement;
  analysisCtx: CanvasRenderingContext2D | null;
  tracks: Map<string, ClipTemporalTrackState>;
  deblurScratch: Map<string, ClipDeblurScratchState>;
  opticalFlowScratch: Map<string, ClipOpticalFlowScratchState>;
}

export function createLayarStabilDeblurEngine(): LayarStabilDeblurEngine {
  const analysisCanvas = document.createElement('canvas');
  analysisCanvas.width = ANALYSIS_W;
  analysisCanvas.height = ANALYSIS_H;
  const analysisCtx = analysisCanvas.getContext('2d', { willReadFrequently: true });
  return {
    analysisCanvas,
    analysisCtx,
    tracks: new Map(),
    deblurScratch: new Map(),
    opticalFlowScratch: new Map(),
  };
}

export function resetLayarStabilDeblurEngine(engine: LayarStabilDeblurEngine | null): void {
  if (!engine) return;
  for (const track of engine.tracks.values()) {
    track.prevLuma = null;
    track.lastTimeSec = -9999;
    track.rawPosX = 0;
    track.rawPosY = 0;
    track.rawAngle = 0;
    track.smoothPosX = 0;
    track.smoothPosY = 0;
    track.smoothAngle = 0;
    track.lastMotionDxPx = 0;
    track.lastMotionDyPx = 0;
    track.lastOutX = 0;
    track.lastOutY = 0;
    track.lastOutRot = 0;
  }
  for (const scratch of engine.deblurScratch.values()) {
    scratch.prevFrameCopy = null;
    scratch.prevW = 0;
    scratch.prevH = 0;
    scratch.prevTimeSec = -9999;
  }
  for (const flow of engine.opticalFlowScratch.values()) {
    flow.hasPrev = false;
    flow.prevTimeSec = -9999;
  }
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function getOrCreateTrack(
  engine: LayarStabilDeblurEngine,
  clipKey: string
): ClipTemporalTrackState {
  let track = engine.tracks.get(clipKey);
  if (!track) {
    track = {
      prevLuma: null,
      currLuma: new Uint8Array(ANALYSIS_PIXELS),
      lastTimeSec: -9999,
      rawPosX: 0,
      rawPosY: 0,
      rawAngle: 0,
      smoothPosX: 0,
      smoothPosY: 0,
      smoothAngle: 0,
      lastMotionDxPx: 0,
      lastMotionDyPx: 0,
      lastOutX: 0,
      lastOutY: 0,
      lastOutRot: 0,
    };
    engine.tracks.set(clipKey, track);
  }
  return track;
}

function computeRoiSad(
  prev: Uint8Array,
  curr: Uint8Array,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  dx: number,
  dy: number
): number {
  let sum = 0;
  for (let y = y0; y < y1; y += 2) {
    const rowPrev = y * ANALYSIS_W;
    const rowCurr = (y + dy) * ANALYSIS_W;
    for (let x = x0; x < x1; x += 2) {
      const diff = prev[rowPrev + x] - curr[rowCurr + x + dx];
      sum += diff < 0 ? -diff : diff;
    }
  }
  return sum;
}

/**
 * Fast 2-stage coarse-to-fine block matching with parabolic sub-pixel refinement
 * on a region of interest inside the 96x54 luma buffer.
 */
function estimateRoiMotion(
  prev: Uint8Array,
  curr: Uint8Array,
  x0: number,
  x1: number,
  y0: number,
  y1: number
): { dx: number; dy: number; confidence: number } {
  // Check local contrast / texture energy so flat/solid frames never drift
  let edgeEnergy = 0;
  let samples = 0;
  for (let y = y0; y < y1; y += 3) {
    const row = y * ANALYSIS_W;
    for (let x = x0; x < x1 - 2; x += 3) {
      const d = curr[row + x + 2] - curr[row + x];
      edgeEnergy += d < 0 ? -d : d;
      samples++;
    }
  }
  if (samples === 0 || edgeEnergy / samples < 2.2) {
    return { dx: 0, dy: 0, confidence: 0 };
  }

  const zeroSad = computeRoiSad(prev, curr, x0, x1, y0, y1, 0, 0);
  if (zeroSad === 0) {
    return { dx: 0, dy: 0, confidence: 1 };
  }

  // Stage 1: Coarse search (step 2)
  let bestDx = 0;
  let bestDy = 0;
  let bestSad = zeroSad;
  for (let dy = -SEARCH_R; dy <= SEARCH_R; dy += 2) {
    for (let dx = -SEARCH_R; dx <= SEARCH_R; dx += 2) {
      if (dx === 0 && dy === 0) continue;
      const sad = computeRoiSad(prev, curr, x0, x1, y0, y1, dx, dy);
      if (sad < bestSad) {
        bestSad = sad;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  // Stage 2: Fine search (+-1 around best coarse candidate)
  const coarseDx = bestDx;
  const coarseDy = bestDy;
  for (let dy = Math.max(-SEARCH_R, coarseDy - 1); dy <= Math.min(SEARCH_R, coarseDy + 1); dy++) {
    for (let dx = Math.max(-SEARCH_R, coarseDx - 1); dx <= Math.min(SEARCH_R, coarseDx + 1); dx++) {
      if (dx === coarseDx && dy === coarseDy) continue;
      const sad = computeRoiSad(prev, curr, x0, x1, y0, y1, dx, dy);
      if (sad < bestSad) {
        bestSad = sad;
        bestDx = dx;
        bestDy = dy;
      }
    }
  }

  // Require real improvement over zero-shift to reject static noise
  if (bestDx !== 0 || bestDy !== 0) {
    if (bestSad > zeroSad * 0.94) {
      return { dx: 0, dy: 0, confidence: 0.4 };
    }
  }

  // Parabolic sub-pixel refinement along X and Y
  let subDx = bestDx;
  let subDy = bestDy;
  if (bestDx > -SEARCH_R && bestDx < SEARCH_R) {
    const sL = computeRoiSad(prev, curr, x0, x1, y0, y1, bestDx - 1, bestDy);
    const sR = computeRoiSad(prev, curr, x0, x1, y0, y1, bestDx + 1, bestDy);
    const denom = 2 * (sL - 2 * bestSad + sR);
    if (denom > 1) {
      subDx += clamp((sL - sR) / denom, -0.5, 0.5);
    }
  }
  if (bestDy > -SEARCH_R && bestDy < SEARCH_R) {
    const sU = computeRoiSad(prev, curr, x0, x1, y0, y1, bestDx, bestDy - 1);
    const sD = computeRoiSad(prev, curr, x0, x1, y0, y1, bestDx, bestDy + 1);
    const denom = 2 * (sU - 2 * bestSad + sD);
    if (denom > 1) {
      subDy += clamp((sU - sD) / denom, -0.5, 0.5);
    }
  }

  return { dx: subDx, dy: subDy, confidence: 1 };
}

/**
 * Estimates frame-to-frame translational and rotational shake on the clip's source
 * and computes damped inverse compensation + guaranteed zero-black-edge auto-crop zoom.
 */
export function computeRealTimeStabilization(
  engine: LayarStabilDeblurEngine,
  clipKey: string,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  timeSec: number,
  stabilizeLevel: LayarStabilizeLevel,
  blendAmount: number,
  needsMotionForDeblur: boolean
): StabilizationFrameResult {
  const profile = LAYAR_STABILIZE_PROFILES[stabilizeLevel] || LAYAR_STABILIZE_PROFILES[0];
  const blendNorm = clamp(blendAmount / 100, 0, 1);

  if (stabilizeLevel === 0 && !needsMotionForDeblur) {
    return {
      offsetX: 0,
      offsetY: 0,
      rotationRad: 0,
      scale: 1,
      motionDxNorm: 0,
      motionDyNorm: 0,
    };
  }

  const track = getOrCreateTrack(engine, clipKey);
  const dt = Math.abs(timeSec - track.lastTimeSec);
  const isSameTimestamp = dt < 0.0005;
  const isDiscontinuousJump = dt > 0.45 || track.prevLuma === null;

  if (!isSameTimestamp && engine.analysisCtx && srcW > 0 && srcH > 0) {
    try {
      engine.analysisCtx.drawImage(
        source,
        srcX,
        srcY,
        srcW,
        srcH,
        0,
        0,
        ANALYSIS_W,
        ANALYSIS_H
      );
      const imgData = engine.analysisCtx.getImageData(0, 0, ANALYSIS_W, ANALYSIS_H).data;
      const currLuma = track.currLuma;
      for (let i = 0, p = 0; i < ANALYSIS_PIXELS; i++, p += 4) {
        currLuma[i] = (77 * imgData[p] + 150 * imgData[p + 1] + 29 * imgData[p + 2]) >> 8;
      }

      if (isDiscontinuousJump) {
        if (!track.prevLuma) {
          track.prevLuma = new Uint8Array(ANALYSIS_PIXELS);
        }
        track.prevLuma.set(currLuma);
        track.rawPosX = 0;
        track.rawPosY = 0;
        track.rawAngle = 0;
        track.smoothPosX = 0;
        track.smoothPosY = 0;
        track.smoothAngle = 0;
        track.lastMotionDxPx = 0;
        track.lastMotionDyPx = 0;
        track.lastOutX = 0;
        track.lastOutY = 0;
        track.lastOutRot = 0;
      } else if (track.prevLuma) {
        // Estimate motion independently on Left & Right halves to extract translation + roll
        const leftEst = estimateRoiMotion(
          track.prevLuma,
          currLuma,
          SEARCH_R + 2,
          Math.floor(ANALYSIS_W * 0.48),
          SEARCH_R + 2,
          ANALYSIS_H - SEARCH_R - 2
        );
        const rightEst = estimateRoiMotion(
          track.prevLuma,
          currLuma,
          Math.floor(ANALYSIS_W * 0.52),
          ANALYSIS_W - SEARCH_R - 2,
          SEARCH_R + 2,
          ANALYSIS_H - SEARCH_R - 2
        );

        let frameDxPx = 0;
        let frameDyPx = 0;
        let frameRotRad = 0;
        if (leftEst.confidence > 0 && rightEst.confidence > 0) {
          frameDxPx = (leftEst.dx + rightEst.dx) * 0.5;
          frameDyPx = (leftEst.dy + rightEst.dy) * 0.5;
          const leverArmPx = ANALYSIS_W * 0.44;
          frameRotRad = clamp(
            Math.atan2(rightEst.dy - leftEst.dy, leverArmPx),
            -0.032,
            0.032
          );
        } else if (leftEst.confidence > 0) {
          frameDxPx = leftEst.dx;
          frameDyPx = leftEst.dy;
        } else if (rightEst.confidence > 0) {
          frameDxPx = rightEst.dx;
          frameDyPx = rightEst.dy;
        }

        track.lastMotionDxPx = frameDxPx;
        track.lastMotionDyPx = frameDyPx;

        // Accumulate high-pass camera trajectory (leaky integrator prevents drift on sustained pans)
        const dxNorm = frameDxPx / ANALYSIS_W;
        const dyNorm = frameDyPx / ANALYSIS_H;
        track.rawPosX = track.rawPosX * 0.92 + dxNorm;
        track.rawPosY = track.rawPosY * 0.92 + dyNorm;
        track.rawAngle = track.rawAngle * 0.9 + frameRotRad;

        // Exponential Moving Average damping governed by selected Stabil stop
        const alpha = profile.emaAlpha;
        track.smoothPosX += (track.rawPosX - track.smoothPosX) * alpha;
        track.smoothPosY += (track.rawPosY - track.smoothPosY) * alpha;
        track.smoothAngle += (track.rawAngle - track.smoothAngle) * alpha;

        // Swap luma buffers
        track.prevLuma.set(currLuma);
      }
      track.lastTimeSec = timeSec;
    } catch {
      // Cross-origin canvas protection fallback — keep safe zoom without crashing
    }
  }

  if (stabilizeLevel === 0) {
    return {
      offsetX: 0,
      offsetY: 0,
      rotationRad: 0,
      scale: 1,
      motionDxNorm: track.lastMotionDxPx,
      motionDyNorm: track.lastMotionDyPx,
    };
  }

  // Inverse corrective transform = (smoothed trajectory - raw jittery trajectory)
  const rawInvX = (track.smoothPosX - track.rawPosX) * profile.compensation * targetW;
  const rawInvY = (track.smoothPosY - track.rawPosY) * profile.compensation * targetH;
  const rawInvRot = clamp(
    (track.smoothAngle - track.rawAngle) * profile.compensation,
    -profile.maxRotRad,
    profile.maxRotRad
  );

  // Guarantee zero black borders/corners under simultaneous rotation + translation
  const absRot = Math.abs(rawInvRot);
  const aspectMax = Math.max(
    targetW / Math.max(1, targetH),
    targetH / Math.max(1, targetW)
  );
  const rotScaleNeeded = Math.cos(absRot) + Math.sin(absRot) * aspectMax;
  const fullScale = Math.max(profile.cropZoom, rotScaleNeeded * 1.006);
  const marginScale = Math.max(1, fullScale / Math.max(1, rotScaleNeeded));
  const safeMaxX = Math.max(0, (marginScale - 1) * targetW * 0.47);
  const safeMaxY = Math.max(0, (marginScale - 1) * targetH * 0.47);

  const boundedX = clamp(rawInvX, -safeMaxX, safeMaxX);
  const boundedY = clamp(rawInvY, -safeMaxY, safeMaxY);

  // Gentle output smoothing to eliminate single-frame snap
  if (!isSameTimestamp) {
    track.lastOutX = track.lastOutX * 0.35 + boundedX * 0.65;
    track.lastOutY = track.lastOutY * 0.35 + boundedY * 0.65;
    track.lastOutRot = track.lastOutRot * 0.35 + rawInvRot * 0.65;
  }

  // Apply Blend weighting cleanly (at default Blend = 100%, full effect is applied)
  const effectiveScale = 1 + (fullScale - 1) * blendNorm;
  return {
    offsetX: track.lastOutX * blendNorm,
    offsetY: track.lastOutY * blendNorm,
    rotationRad: track.lastOutRot * blendNorm,
    scale: effectiveScale,
    motionDxNorm: track.lastMotionDxPx,
    motionDyNorm: track.lastMotionDyPx,
  };
}

function getOrCreateDeblurScratch(
  engine: LayarStabilDeblurEngine,
  clipKey: string
): ClipDeblurScratchState {
  let scratch = engine.deblurScratch.get(clipKey);
  if (!scratch) {
    const workCanvas = document.createElement('canvas');
    const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    scratch = {
      workCanvas,
      workCtx,
      origCopy: null,
      bufA: null,
      bufB: null,
      prevFrameCopy: null,
      prevW: 0,
      prevH: 0,
      prevTimeSec: -9999,
    };
    engine.deblurScratch.set(clipKey, scratch);
  }
  return scratch;
}

/**
 * True Deblur / Motion-Blur Reduction & High-Frequency Edge Sharpening.
 * - Never blurs the image: restores crisp edges using directional motion-smear
 *   deconvolution + 3x3 unsharp masking with noise threshold and anti-ringing halo clamp.
 * - `timesCount` (Once, 2x, 3x, 4x, 6x, 8x) controls iterative filter passes (safely capped
 *   to keep ChromeOS 103 smooth in live preview and full-res export).
 * - `blendAmount` (0..100%) linearly blends the deblurred output with the original clip pixels.
 */
export function processClipDeblurFrame(
  engine: LayarStabilDeblurEngine,
  clipKey: string,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  deblurAmount: number,
  blendAmount: number,
  timesCount: LayarMotionBlurTimes,
  motionDxNorm: number,
  motionDyNorm: number,
  timeSec: number,
  isExporting: boolean
): HTMLCanvasElement | null {
  if (deblurAmount <= 0 || blendAmount <= 0 || srcW <= 0 || srcH <= 0) {
    return null;
  }

  const scratch = getOrCreateDeblurScratch(engine, clipKey);
  if (!scratch.workCtx) return null;

  // Resolution budget: crisp HD in export, super responsive on ChromeOS 103 in live preview
  const maxDim = isExporting
    ? 1280
    : timesCount >= 6
    ? 640
    : timesCount >= 3
    ? 720
    : 854;
  const desiredW = Math.max(16, Math.round(targetW));
  const desiredH = Math.max(16, Math.round(targetH));
  const downScale = Math.min(1, maxDim / Math.max(desiredW, desiredH));
  const w = Math.max(16, Math.round(desiredW * downScale));
  const h = Math.max(16, Math.round(desiredH * downScale));

  if (scratch.workCanvas.width !== w || scratch.workCanvas.height !== h) {
    scratch.workCanvas.width = w;
    scratch.workCanvas.height = h;
  }

  const ctx = scratch.workCtx;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, w, h);

  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }

  const data = imgData.data;
  const byteLen = data.length;

  if (!scratch.origCopy || scratch.origCopy.length !== byteLen) {
    scratch.origCopy = new Uint8ClampedArray(byteLen);
    scratch.bufA = new Uint8ClampedArray(byteLen);
    scratch.bufB = new Uint8ClampedArray(byteLen);
  }

  const orig = scratch.origCopy;
  let cur = scratch.bufA!;
  let next = scratch.bufB!;
  orig.set(data);
  cur.set(data);

  const normAmount = clamp(deblurAmount / 100, 0, 1);
  const blendNorm = clamp(blendAmount / 100, 0, 1);

  // Map Times dropdown ("Once", "2x", "3x", "4x", "6x", "8x") to safely capped iterative passes
  let passes = 1;
  let passGain = 0.95 * normAmount;
  switch (timesCount) {
    case 1:
      passes = 1;
      passGain = 0.95 * normAmount;
      break;
    case 2:
      passes = 2;
      passGain = 0.68 * normAmount;
      break;
    case 3:
      passes = 2;
      passGain = 0.86 * normAmount;
      break;
    case 4:
      passes = 3;
      passGain = 0.72 * normAmount;
      break;
    case 6:
      passes = 3;
      passGain = 0.88 * normAmount;
      break;
    case 8:
      passes = 4;
      passGain = 0.78 * normAmount;
      break;
  }

  // Directional motion-smear kernel offsets when consecutive motion is detected
  const motionMag = Math.hypot(motionDxNorm, motionDyNorm);
  const hasDirectionalMotion = motionMag > 0.35;
  let dirOx1 = 0;
  let dirOy1 = 0;
  let dirOx2 = 0;
  let dirOy2 = 0;
  if (hasDirectionalMotion) {
    const ux = motionDxNorm / motionMag;
    const uy = motionDyNorm / motionMag;
    dirOx1 = Math.round(ux);
    dirOy1 = Math.round(uy);
    dirOx2 = Math.round(ux * 2);
    dirOy2 = Math.round(uy * 2);
  }

  // Noise dead-zone & anti-ringing halo limits
  const noiseThresh = 4 + (1 - normAmount) * 4;
  const noiseRamp = Math.max(4, noiseThresh * 1.6);
  const perPassHalo = 36 + normAmount * 36;
  const totalHaloLimit = 52 + normAmount * 52;
  const rowStride = w * 4;

  // Iterative Deblur Passes (Directional Deconvolution + 3x3 Unsharp Mask)
  for (let pass = 0; pass < passes; pass++) {
    next.set(cur);
    const useWideRadius = pass > 0 && !hasDirectionalMotion;
    const step = useWideRadius ? 2 : 1;
    const margin = Math.max(2, step);
    const gain = passGain * (pass === 0 ? 1.0 : 0.84);

    for (let y = margin; y < h - margin; y++) {
      const rowOff = y * rowStride;
      const upOff = (y - step) * rowStride;
      const dnOff = (y + step) * rowStride;

      for (let x = margin; x < w - margin; x++) {
        const idx = rowOff + (x << 2);
        const r = cur[idx];
        const g = cur[idx + 1];
        const b = cur[idx + 2];

        const leftStep = step << 2;
        const idxUL = upOff + (x << 2) - leftStep;
        const idxU = upOff + (x << 2);
        const idxUR = upOff + (x << 2) + leftStep;
        const idxL = idx - leftStep;
        const idxR = idx + leftStep;
        const idxDL = dnOff + (x << 2) - leftStep;
        const idxD = dnOff + (x << 2);
        const idxDR = dnOff + (x << 2) + leftStep;

        // 3x3 Gaussian low-pass [1 2 1; 2 4 2; 1 2 1] / 16
        let lowR =
          (cur[idxUL] +
            (cur[idxU] << 1) +
            cur[idxUR] +
            (cur[idxL] << 1) +
            (r << 2) +
            (cur[idxR] << 1) +
            cur[idxDL] +
            (cur[idxD] << 1) +
            cur[idxDR]) >>
          4;
        let lowG =
          (cur[idxUL + 1] +
            (cur[idxU + 1] << 1) +
            cur[idxUR + 1] +
            (cur[idxL + 1] << 1) +
            (g << 2) +
            (cur[idxR + 1] << 1) +
            cur[idxDL + 1] +
            (cur[idxD + 1] << 1) +
            cur[idxDR + 1]) >>
          4;
        let lowB =
          (cur[idxUL + 2] +
            (cur[idxU + 2] << 1) +
            cur[idxUR + 2] +
            (cur[idxL + 2] << 1) +
            (b << 2) +
            (cur[idxR + 2] << 1) +
            cur[idxDL + 2] +
            (cur[idxD + 2] << 1) +
            cur[idxDR + 2]) >>
          4;

        // Directional motion-smear inverse filter along detected camera/object motion vector
        if (hasDirectionalMotion) {
          const idxM1 = (y - dirOy1) * rowStride + ((x - dirOx1) << 2);
          const idxP1 = (y + dirOy1) * rowStride + ((x + dirOx1) << 2);
          const idxM2 = (y - dirOy2) * rowStride + ((x - dirOx2) << 2);
          const idxP2 = (y + dirOy2) * rowStride + ((x + dirOx2) << 2);

          const dirR = (cur[idxM2] + (cur[idxM1] << 1) + (r << 1) + (cur[idxP1] << 1) + cur[idxP2]) >> 3;
          const dirG =
            (cur[idxM2 + 1] +
              (cur[idxM1 + 1] << 1) +
              (g << 1) +
              (cur[idxP1 + 1] << 1) +
              cur[idxP2 + 1]) >>
            3;
          const dirB =
            (cur[idxM2 + 2] +
              (cur[idxM1 + 2] << 1) +
              (b << 1) +
              (cur[idxP1 + 2] << 1) +
              cur[idxP2 + 2]) >>
            3;

          // Blend 65% directional smear kernel + 35% isotropic Gaussian kernel
          lowR = (dirR * 13 + lowR * 7) / 20;
          lowG = (dirG * 13 + lowG * 7) / 20;
          lowB = (dirB * 13 + lowB * 7) / 20;
        }

        const dr = r - lowR;
        const dg = g - lowG;
        const db = b - lowB;

        // Luma-based noise threshold prevents grain amplification in flat areas
        const edgeLumaRaw = (77 * dr + 150 * dg + 29 * db) >> 8;
        const edgeLuma = edgeLumaRaw < 0 ? -edgeLumaRaw : edgeLumaRaw;
        if (edgeLuma <= noiseThresh) continue;

        const gate =
          edgeLuma < noiseThresh + noiseRamp
            ? (edgeLuma - noiseThresh) / noiseRamp
            : 1.0;

        const effGain = gain * gate;
        const boostR = clamp(dr * effGain, -perPassHalo, perPassHalo);
        const boostG = clamp(dg * effGain, -perPassHalo, perPassHalo);
        const boostB = clamp(db * effGain, -perPassHalo, perPassHalo);

        // Cumulative halo clamp relative to original pixels prevents ringing across multi-pass Times
        const candR = clamp(r + boostR, orig[idx] - totalHaloLimit, orig[idx] + totalHaloLimit);
        const candG = clamp(
          g + boostG,
          orig[idx + 1] - totalHaloLimit,
          orig[idx + 1] + totalHaloLimit
        );
        const candB = clamp(
          b + boostB,
          orig[idx + 2] - totalHaloLimit,
          orig[idx + 2] + totalHaloLimit
        );

        next[idx] = candR < 0 ? 0 : candR > 255 ? 255 : candR;
        next[idx + 1] = candG < 0 ? 0 : candG > 255 ? 255 : candG;
        next[idx + 2] = candB < 0 ? 0 : candB > 255 ? 255 : candB;
      }
    }

    // Swap buffers for next pass
    const swap = cur;
    cur = next;
    next = swap;
  }

  // Subtle temporal edge alignment reinforcement when consecutive frames are available
  const dt = Math.abs(timeSec - scratch.prevTimeSec);
  const canUseTemporal =
    scratch.prevFrameCopy !== null &&
    scratch.prevW === w &&
    scratch.prevH === h &&
    dt > 0.0005 &&
    dt <= 0.25 &&
    motionMag <= 3.5;

  if (canUseTemporal && scratch.prevFrameCopy) {
    const prevPx = scratch.prevFrameCopy;
    const shiftX = clamp(Math.round((motionDxNorm / ANALYSIS_W) * w), -10, 10);
    const shiftY = clamp(Math.round((motionDyNorm / ANALYSIS_H) * h), -10, 10);
    const temporalWeight = 0.14 * normAmount;

    const minY = Math.max(0, shiftY);
    const maxY = Math.min(h, h + shiftY);
    const minX = Math.max(0, shiftX);
    const maxX = Math.min(w, w + shiftX);

    for (let y = minY; y < maxY; y++) {
      const rowCur = y * rowStride;
      const rowPrev = (y - shiftY) * rowStride;
      for (let x = minX; x < maxX; x++) {
        const idx = rowCur + (x << 2);
        const pIdx = rowPrev + ((x - shiftX) << 2);
        const diffR = cur[idx] - prevPx[pIdx];
        const diffG = cur[idx + 1] - prevPx[pIdx + 1];
        const diffB = cur[idx + 2] - prevPx[pIdx + 2];
        const lumaDiff = Math.abs((77 * diffR + 150 * diffG + 29 * diffB) >> 8);
        // Only reinforce coherent aligned pixels (avoids ghosting on fast moving foregrounds)
        if (lumaDiff < 24) {
          cur[idx] = cur[idx] + (prevPx[pIdx] - cur[idx]) * temporalWeight;
          cur[idx + 1] = cur[idx + 1] + (prevPx[pIdx + 1] - cur[idx + 1]) * temporalWeight;
          cur[idx + 2] = cur[idx + 2] + (prevPx[pIdx + 2] - cur[idx + 2]) * temporalWeight;
        }
      }
    }
  }

  // Save current processed frame for next temporal alignment step (only on new timestamps)
  if (dt > 0.0005 || !scratch.prevFrameCopy || scratch.prevW !== w || scratch.prevH !== h) {
    if (!scratch.prevFrameCopy || scratch.prevFrameCopy.length !== byteLen) {
      scratch.prevFrameCopy = new Uint8ClampedArray(byteLen);
    }
    scratch.prevFrameCopy.set(cur);
    scratch.prevW = w;
    scratch.prevH = h;
    scratch.prevTimeSec = timeSec;
  }

  // Final Blend with original source clip pixels governed by Blend slider (0%..100%)
  if (blendNorm >= 0.999) {
    data.set(cur);
  } else {
    const invBlend = 1 - blendNorm;
    for (let i = 0; i < byteLen; i += 4) {
      data[i] = orig[i] * invBlend + cur[i] * blendNorm;
      data[i + 1] = orig[i + 1] * invBlend + cur[i + 1] * blendNorm;
      data[i + 2] = orig[i + 2] * invBlend + cur[i + 2] * blendNorm;
      data[i + 3] = orig[i + 3];
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return scratch.workCanvas;
}

function getOrCreateOpticalFlowScratch(
  engine: LayarStabilDeblurEngine,
  clipKey: string,
  w: number,
  h: number
): ClipOpticalFlowScratchState {
  let flow = engine.opticalFlowScratch.get(clipKey);
  if (!flow) {
    const prevCanvas = document.createElement('canvas');
    prevCanvas.width = w;
    prevCanvas.height = h;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    flow = {
      prevCanvas,
      prevCtx: prevCanvas.getContext('2d'),
      outCanvas,
      outCtx: outCanvas.getContext('2d'),
      prevTimeSec: -9999,
      hasPrev: false,
    };
    engine.opticalFlowScratch.set(clipKey, flow);
  } else if (flow.prevCanvas.width !== w || flow.prevCanvas.height !== h) {
    flow.prevCanvas.width = w;
    flow.prevCanvas.height = h;
    flow.outCanvas.width = w;
    flow.outCanvas.height = h;
    flow.hasPrev = false;
  }
  return flow;
}

/**
 * Motion-compensated Optical Flow frame interpolation / smoothing for Layar clips.
 * Supports discrete strength presets 0, 30, 50, 60, and 80.
 */
export function processOpticalFlowFrame(
  engine: LayarStabilDeblurEngine,
  clipKey: string,
  source: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetW: number,
  targetH: number,
  opticalFlowAmount: LayarOpticalFlowValue,
  motionDxNorm: number,
  motionDyNorm: number,
  timeSec: number,
  isExporting: boolean
): HTMLCanvasElement | null {
  if (opticalFlowAmount <= 0 || sw <= 0 || sh <= 0) return null;

  const maxDim = isExporting ? 1280 : 720;
  const rawW = Math.max(32, Math.round(targetW || sw));
  const rawH = Math.max(32, Math.round(targetH || sh));
  const downScale = Math.min(1, maxDim / Math.max(rawW, rawH));
  const w = Math.max(32, Math.round(rawW * downScale));
  const h = Math.max(32, Math.round(rawH * downScale));

  const flow = getOrCreateOpticalFlowScratch(engine, clipKey, w, h);
  if (!flow.prevCtx || !flow.outCtx) return null;

  const dt = timeSec - flow.prevTimeSec;
  const isSequential = flow.hasPrev && dt > 0.0005 && dt <= 0.35;

  flow.outCtx.clearRect(0, 0, w, h);
  flow.outCtx.globalCompositeOperation = 'source-over';
  flow.outCtx.globalAlpha = 1;
  flow.outCtx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);

  if (isSequential) {
    const shiftX = clamp((motionDxNorm / ANALYSIS_W) * w * 0.45, -18, 18);
    const shiftY = clamp((motionDyNorm / ANALYSIS_H) * h * 0.45, -18, 18);
    const blendAlpha =
      opticalFlowAmount >= 80
        ? 0.56
        : opticalFlowAmount >= 60
        ? 0.44
        : opticalFlowAmount >= 50
        ? 0.36
        : 0.22;

    flow.outCtx.save();
    flow.outCtx.globalAlpha = blendAlpha;
    flow.outCtx.drawImage(flow.prevCanvas, shiftX, shiftY, w, h);
    flow.outCtx.restore();
  }

  if (!flow.hasPrev || Math.abs(dt) > 0.0005) {
    flow.prevCtx.clearRect(0, 0, w, h);
    flow.prevCtx.drawImage(source, sx, sy, sw, sh, 0, 0, w, h);
    flow.prevTimeSec = timeSec;
    flow.hasPrev = true;
  }

  return isSequential ? flow.outCanvas : null;
}
