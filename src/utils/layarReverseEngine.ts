export interface ComputedClipSourceTime {
  targetTime: number;
  trimStart: number;
  trimEnd: number;
  shouldLoop: boolean;
  vidDur: number;
}

/**
 * Single source of truth for forward & reverse (`Undur`) source timestamps on Layar video clips.
 * When `isReversed` is true:
 *  - Starts at `trimEnd` (end of the clip's active range) at `globalTimeSec === clipStart`
 *  - Decreases linearly backward toward `trimStart` (`mediaOffset`) as `globalTimeSec` approaches `clipEnd`.
 */
export function computeClipSourceTime(params: {
  clipStart: number;
  clipEnd: number;
  mediaOffset: number;
  globalTimeSec: number;
  videoDuration: number;
  clipSpeed: number;
  isReversed: boolean;
}): ComputedClipSourceTime {
  const {
    clipStart,
    clipEnd,
    mediaOffset,
    globalTimeSec,
    videoDuration,
    clipSpeed,
    isReversed,
  } = params;

  const vidDur =
    Number.isFinite(videoDuration) && videoDuration > 0.05 ? videoDuration : 0;
  const safeSpeed = Math.max(0.25, Math.min(8, clipSpeed || 1));
  const clipTimelineDur = Math.max(0.01, clipEnd - clipStart);
  const rawElapsedMedia = Math.max(0, (globalTimeSec - clipStart) * safeSpeed);
  const rawTrimStart = Math.max(0, mediaOffset || 0);

  if (vidDur > 0.05) {
    // Keep 40ms safety margin before EOF so Chromium / ChromeOS 103 decoders never stall at vid.duration
    const maxSafe = Math.max(0, vidDur - 0.04);
    const trimStart = Math.min(rawTrimStart, maxSafe);
    const requiredMediaDur = clipTimelineDur * safeSpeed + trimStart;
    const shouldLoop = requiredMediaDur > vidDur + 0.05;

    if (shouldLoop) {
      const trimEnd = maxSafe;
      const loopSpan = Math.max(0.04, maxSafe);
      const targetTime = isReversed
        ? Math.max(0, loopSpan - (rawElapsedMedia % loopSpan))
        : (trimStart + rawElapsedMedia) % Math.max(0.04, vidDur);
      return { targetTime, trimStart, trimEnd, shouldLoop: true, vidDur };
    }

    const trimEnd = Math.min(maxSafe, trimStart + clipTimelineDur * safeSpeed);
    const targetTime = isReversed
      ? Math.max(trimStart, trimEnd - rawElapsedMedia)
      : Math.min(trimEnd, trimStart + rawElapsedMedia);
    return { targetTime, trimStart, trimEnd, shouldLoop: false, vidDur };
  }

  const trimStart = rawTrimStart;
  const trimEnd = rawTrimStart + clipTimelineDur * safeSpeed;
  const targetTime = isReversed
    ? Math.max(trimStart, trimEnd - rawElapsedMedia)
    : trimStart + rawElapsedMedia;
  return { targetTime, trimStart, trimEnd, shouldLoop: false, vidDur: 0 };
}

/**
 * Seeks an HTMLVideoElement cleanly to `targetTimeSec`, awaits `seeked` + `readyState >= 2`,
 * and returns true once a decoded video frame is ready to draw onto canvas.
 */
export async function seekVideoElementAndWait(
  vid: HTMLVideoElement,
  targetTimeSec: number,
  timeoutMs = 380
): Promise<boolean> {
  if (!vid || vid.getAttribute('data-failed') === 'true') return false;

  if (!vid.paused) {
    try {
      vid.pause();
    } catch {
      // ignore
    }
  }

  // Wait briefly for metadata if needed
  if (vid.readyState < 1) {
    await new Promise<void>((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        vid.removeEventListener('loadedmetadata', finish);
        vid.removeEventListener('canplay', finish);
        vid.removeEventListener('error', finish);
        resolve();
      };
      vid.addEventListener('loadedmetadata', finish, { once: true });
      vid.addEventListener('canplay', finish, { once: true });
      vid.addEventListener('error', finish, { once: true });
      window.setTimeout(finish, timeoutMs);
    });
  }

  const hasDur = Number.isFinite(vid.duration) && vid.duration > 0.05;
  const maxSeek = hasDur ? Math.max(0, vid.duration - 0.03) : targetTimeSec;
  const clamped = Math.max(0, Math.min(maxSeek, targetTimeSec));

  if (
    Math.abs(vid.currentTime - clamped) <= 0.005 &&
    !vid.seeking &&
    vid.readyState >= 2 &&
    vid.videoWidth > 0
  ) {
    return true;
  }

  await new Promise<void>((resolve) => {
    let settled = false;
    let timerId = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      vid.removeEventListener('seeked', onSeeked);
      vid.removeEventListener('error', finish);
      resolve();
    };
    const onSeeked = () => {
      // Yield one micro-tick/frame so Chromium commits decoded texture before drawImage
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => finish());
      } else {
        finish();
      }
    };
    timerId = window.setTimeout(finish, timeoutMs);
    vid.addEventListener('seeked', onSeeked, { once: true });
    vid.addEventListener('error', finish, { once: true });
    try {
      vid.currentTime = clamped;
    } catch {
      finish();
    }
  });

  return vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0;
}

export interface ReverseFrameItem {
  time: number;
  canvas: HTMLCanvasElement;
}

export interface ReverseClipCacheEntry {
  clipId: string;
  cacheKey: string;
  trimStart: number;
  trimEnd: number;
  stepSec: number;
  maxDim: number;
  frames: ReverseFrameItem[]; // sorted ascending by time
  extracting: boolean;
  complete: boolean;
  aborted: boolean;
  promise: Promise<void> | null;
}

export function buildReverseCacheKey(
  clipId: string,
  src: string,
  trimStart: number,
  trimEnd: number
): string {
  return `${clipId}|${src}|${trimStart.toFixed(2)}|${trimEnd.toFixed(2)}`;
}

export class LayarReverseFrameCacheManager {
  private entries = new Map<string, ReverseClipCacheEntry>();

  public getEntry(clipId: string): ReverseClipCacheEntry | undefined {
    return this.entries.get(clipId);
  }

  public clearClip(clipId: string): void {
    const existing = this.entries.get(clipId);
    if (existing) {
      existing.aborted = true;
      existing.frames = [];
      this.entries.delete(clipId);
    }
  }

  public clearAll(): void {
    for (const entry of this.entries.values()) {
      entry.aborted = true;
      entry.frames = [];
    }
    this.entries.clear();
  }

  /**
   * Binary-searches cached frames (sorted ascending by source time) for the closest decoded frame.
   */
  public lookupFrame(
    clipId: string,
    cacheKey: string,
    sourceTime: number
  ): { canvas: HTMLCanvasElement; time: number; diff: number } | null {
    const entry = this.entries.get(clipId);
    if (!entry || entry.cacheKey !== cacheKey || entry.frames.length === 0) {
      return null;
    }
    const frames = entry.frames;
    let lo = 0;
    let hi = frames.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].time < sourceTime) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    let best = frames[lo];
    if (lo > 0) {
      const prev = frames[lo - 1];
      if (Math.abs(prev.time - sourceTime) < Math.abs(best.time - sourceTime)) {
        best = prev;
      }
    }
    const diff = Math.abs(best.time - sourceTime);
    const maxAllowedDiff = Math.max(0.09, entry.stepSec * 1.8);
    if (diff > maxAllowedDiff) return null;
    return { canvas: best.canvas, time: best.time, diff };
  }

  /**
   * Starts (or awaits) background extraction of reversed clip frames from `trimEnd` down to `trimStart`
   * using a dedicated hidden <video> element so live scrubbing/playback on the main cached <video> is never disrupted.
   */
  public ensureExtracted(params: {
    clipId: string;
    src: string;
    trimStart: number;
    trimEnd: number;
    targetFps: number | 'unlimited';
    maxDim?: number;
    maxFrames?: number;
    onFrameChunk?: () => void;
  }): Promise<void> {
    const {
      clipId,
      src,
      trimStart,
      trimEnd,
      targetFps,
      maxDim = 480,
      maxFrames = 160,
      onFrameChunk,
    } = params;

    const cacheKey = buildReverseCacheKey(clipId, src, trimStart, trimEnd);
    const existing = this.entries.get(clipId);

    if (
      existing &&
      existing.cacheKey === cacheKey &&
      !existing.aborted &&
      existing.maxDim >= maxDim &&
      (existing.complete || existing.extracting)
    ) {
      return existing.promise ?? Promise.resolve();
    }

    if (existing) {
      existing.aborted = true;
    }

    const span = Math.max(0.05, trimEnd - trimStart);
    const desiredFps =
      targetFps === 'unlimited' ? 24 : Math.min(30, Math.max(12, targetFps));
    const stepSec = Math.max(1 / desiredFps, span / Math.max(10, maxFrames));

    const entry: ReverseClipCacheEntry = {
      clipId,
      cacheKey,
      trimStart,
      trimEnd,
      stepSec,
      maxDim,
      frames: [],
      extracting: true,
      complete: false,
      aborted: false,
      promise: null,
    };
    this.entries.set(clipId, entry);

    const run = (async () => {
      const vid = document.createElement('video');
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      if (!src.startsWith('blob:') && !src.startsWith('data:')) {
        vid.crossOrigin = 'anonymous';
      }
      vid.style.position = 'fixed';
      vid.style.left = '-9999px';
      vid.style.top = '-9999px';
      vid.style.width = '1px';
      vid.style.height = '1px';
      vid.style.opacity = '0';
      vid.style.pointerEvents = 'none';
      vid.src = src;
      document.body.appendChild(vid);

      try {
        await new Promise<void>((resolve) => {
          if (vid.readyState >= 1) {
            resolve();
            return;
          }
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            vid.removeEventListener('loadedmetadata', finish);
            vid.removeEventListener('canplay', finish);
            vid.removeEventListener('error', finish);
            resolve();
          };
          vid.addEventListener('loadedmetadata', finish, { once: true });
          vid.addEventListener('canplay', finish, { once: true });
          vid.addEventListener('error', finish, { once: true });
          window.setTimeout(finish, 3000);
        });

        if (entry.aborted || vid.videoWidth <= 0 || vid.videoHeight <= 0) {
          return;
        }

        const scale = Math.min(1, maxDim / Math.max(vid.videoWidth, vid.videoHeight));
        const frameW = Math.max(16, Math.round(vid.videoWidth * scale));
        const frameH = Math.max(16, Math.round(vid.videoHeight * scale));

        const durLimit =
          Number.isFinite(vid.duration) && vid.duration > 0.05
            ? Math.max(0, vid.duration - 0.04)
            : trimEnd;
        const safeEnd = Math.min(durLimit, Math.max(trimStart, trimEnd));
        const safeStart = Math.max(0, Math.min(safeEnd, trimStart));

        // Build sample times from trimEnd down to trimStart so the start of reverse playback is cached FIRST
        const sampleTimes: number[] = [];
        for (let t = safeEnd; t >= safeStart + 0.002; t -= stepSec) {
          sampleTimes.push(Number(t.toFixed(4)));
        }
        sampleTimes.push(Number(safeStart.toFixed(4)));

        for (let i = 0; i < sampleTimes.length; i++) {
          if (entry.aborted) break;
          const sampleT = sampleTimes[i];
          const ok = await seekVideoElementAndWait(vid, sampleT, 320);
          if (entry.aborted) break;
          if (!ok) continue;

          const frameCanvas = document.createElement('canvas');
          frameCanvas.width = frameW;
          frameCanvas.height = frameH;
          const fctx = frameCanvas.getContext('2d', { alpha: false });
          if (fctx) {
            fctx.imageSmoothingEnabled = true;
            try {
              fctx.drawImage(vid, 0, 0, frameW, frameH);
              // Insert sorted ascending by `time`
              entry.frames.unshift({ time: vid.currentTime, canvas: frameCanvas });
            } catch {
              // ignore transient draw error
            }
          }

          if (i === 0 || i % 6 === 0) {
            onFrameChunk?.();
            // Yield cleanly to UI thread on ChromeOS 103
            await new Promise((r) => window.setTimeout(r, 0));
          }
        }

        // Ensure strict ascending sort order by actual decoded `vid.currentTime`
        entry.frames.sort((a, b) => a.time - b.time);
        entry.complete = !entry.aborted && entry.frames.length > 0;
        if (!entry.aborted) {
          onFrameChunk?.();
        }
      } finally {
        entry.extracting = false;
        try {
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
          if (vid.parentNode) vid.parentNode.removeChild(vid);
        } catch {
          // ignore
        }
      }
    })();

    entry.promise = run;
    return run;
  }
}
