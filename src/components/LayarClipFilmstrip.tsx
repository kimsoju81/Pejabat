import React, { useEffect, useState } from 'react';
import { Film } from 'lucide-react';

// Lightweight client-side video filmstrip extractor & cache.
// Extracts evenly spaced tiny JPEG frames once per video URL so timeline zooming and trimming stay instant.
const MAX_FILMSTRIP_FRAMES = 12;
const FRAME_W = 96;
const FRAME_H = 54;

const filmstripCache = new Map<string, string[]>();
const filmstripPending = new Set<string>();
const filmstripListeners = new Map<string, Set<() => void>>();

// Simple queue so adding multiple video clips doesn't stall mobile decoders simultaneously
const extractionQueue: Array<{ src: string; durationHint?: number }> = [];
let isExtracting = false;

function notifyFilmstripReady(src: string): void {
  const subs = filmstripListeners.get(src);
  if (!subs) return;
  subs.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
}

function seekVideoOnce(vid: HTMLVideoElement, timeSec: number, timeoutMs = 1500): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      vid.removeEventListener('seeked', onSeeked);
      vid.removeEventListener('error', onError);
      resolve(ok);
    };
    const onSeeked = () => finish(true);
    const onError = () => finish(false);
    const timer = window.setTimeout(() => finish(vid.readyState >= 2), timeoutMs);
    vid.addEventListener('seeked', onSeeked, { once: true });
    vid.addEventListener('error', onError, { once: true });
    try {
      vid.currentTime = timeSec;
    } catch {
      finish(false);
    }
  });
}

async function extractFramesForVideo(src: string, durationHint?: number): Promise<string[]> {
  if (typeof document === 'undefined') return [];
  const vid = document.createElement('video');
  vid.muted = true;
  vid.playsInline = true;
  vid.preload = 'auto';
  if (/^https?:\/\//i.test(src)) {
    vid.crossOrigin = 'anonymous';
  }

  const canvas = document.createElement('canvas');
  canvas.width = FRAME_W;
  canvas.height = FRAME_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  const frames: string[] = [];

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => resolve(), 3500);
      vid.onloadedmetadata = () => {
        window.clearTimeout(timer);
        resolve();
      };
      vid.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('video load failed'));
      };
      vid.src = src;
      vid.load();
    });

    const dur =
      Number.isFinite(vid.duration) && vid.duration > 0.05
        ? vid.duration
        : durationHint && durationHint > 0.05
        ? durationHint
        : 0;

    if (dur <= 0.05 || vid.videoWidth === 0 || vid.videoHeight === 0) {
      return [];
    }

    const frameCount = Math.max(
      2,
      Math.min(MAX_FILMSTRIP_FRAMES, Math.ceil(dur * 1.5))
    );

    const vw = vid.videoWidth;
    const vh = vid.videoHeight;
    const srcAspect = vw / Math.max(1, vh);
    const dstAspect = FRAME_W / FRAME_H;
    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;
    if (srcAspect > dstAspect) {
      sw = vh * dstAspect;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / dstAspect;
      sy = (vh - sh) / 2;
    }

    for (let i = 0; i < frameCount; i++) {
      const t =
        frameCount === 1
          ? Math.min(dur * 0.25, Math.max(0, dur - 0.05))
          : Math.min(Math.max(0, dur - 0.05), (i / Math.max(1, frameCount - 1)) * (dur - 0.05));
      const ok = await seekVideoOnce(vid, t, 1200);
      if (!ok) continue;
      try {
        ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, FRAME_W, FRAME_H);
        const url = canvas.toDataURL('image/jpeg', 0.58);
        if (url && url.length > 64) {
          frames.push(url);
        }
      } catch {
        // tainted canvas or decode error — abort cleanly
        break;
      }
    }
  } catch {
    return [];
  } finally {
    try {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    } catch {
      // ignore
    }
  }

  return frames;
}

async function pumpExtractionQueue(): Promise<void> {
  if (isExtracting) return;
  isExtracting = true;
  while (extractionQueue.length > 0) {
    const job = extractionQueue.shift()!;
    if (filmstripCache.has(job.src)) {
      filmstripPending.delete(job.src);
      continue;
    }
    const frames = await extractFramesForVideo(job.src, job.durationHint);
    if (frames.length > 0) {
      filmstripCache.set(job.src, frames);
      notifyFilmstripReady(job.src);
    }
    filmstripPending.delete(job.src);
  }
  isExtracting = false;
}

function useVideoFilmstripFrames(src?: string | null, durationHint?: number, enabled = true): string[] | null {
  const [frames, setFrames] = useState<string[] | null>(() =>
    enabled && src ? filmstripCache.get(src) || null : null
  );

  useEffect(() => {
    if (!enabled || !src) {
      setFrames(null);
      return;
    }
    const cached = filmstripCache.get(src);
    if (cached && cached.length > 0) {
      setFrames(cached);
      return;
    }

    let subs = filmstripListeners.get(src);
    if (!subs) {
      subs = new Set();
      filmstripListeners.set(src, subs);
    }
    const onReady = () => {
      const next = filmstripCache.get(src);
      if (next && next.length > 0) {
        setFrames(next);
      }
    };
    subs.add(onReady);

    if (!filmstripPending.has(src)) {
      filmstripPending.add(src);
      extractionQueue.push({ src, durationHint });
      void pumpExtractionQueue();
    }

    return () => {
      const curSubs = filmstripListeners.get(src);
      if (curSubs) {
        curSubs.delete(onReady);
        if (curSubs.size === 0) {
          filmstripListeners.delete(src);
        }
      }
    };
  }, [src, durationHint, enabled]);

  return frames;
}

interface LayarClipFilmstripProps {
  src?: string | null;
  thumbnailSrc?: string;
  mediaType?: 'image' | 'video' | 'ppt' | string;
  widthPx: number;
  tileHeightPx?: number;
  mediaOffset?: number;
  clipDurationSec: number;
  videoDurationSec?: number;
  clipSpeed?: number;
  fallbackBgColor?: string;
}

/**
 * Reusable timeline filmstrip rendered identically across Vid and L01/L02/... layer tracks.
 * Dynamically adapts tile count and source frame sampling when zooming or trimming clips.
 */
export const LayarClipFilmstrip: React.FC<LayarClipFilmstripProps> = ({
  src,
  thumbnailSrc,
  mediaType,
  widthPx,
  tileHeightPx = 34,
  mediaOffset = 0,
  clipDurationSec,
  videoDurationSec,
  clipSpeed = 1,
  fallbackBgColor,
}) => {
  const isVideo = mediaType === 'video';
  const frames = useVideoFilmstripFrames(src, videoDurationSec, isVideo);
  const singleThumb = thumbnailSrc || (!isVideo ? src || undefined : undefined);

  const safeW = Math.max(20, widthPx);
  const tileW = Math.max(30, Math.round(tileHeightPx * 1.35));

  // Image/Photo clips: crisp CSS horizontal repeating tiles synced instantaneously with zoom & trim
  if (!isVideo) {
    if (singleThumb) {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url("${singleThumb}")`,
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'left center',
            backgroundSize: `${tileW}px 100%`,
          }}
        />
      );
    }
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: fallbackBgColor || '#E2E8F0' }}
      />
    );
  }

  // Video clips: map tile slots dynamically to extracted source frames accounting for zoom, trim offset & speed
  const tileCount = Math.max(1, Math.min(72, Math.ceil(safeW / tileW)));
  const safeSrcDur = Math.max(0.1, videoDurationSec || clipDurationSec || 1);
  const safeSpeed = Math.max(0.25, clipSpeed || 1);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-nowrap overflow-hidden gap-px bg-slate-900/20 pointer-events-none"
    >
      {Array.from({ length: tileCount }).map((_, idx) => {
        if (frames && frames.length > 0) {
          const sampleTime =
            Math.max(0, mediaOffset) +
            ((idx + 0.5) / tileCount) * Math.max(0.05, clipDurationSec) * safeSpeed;
          const normPos = ((sampleTime % safeSrcDur) + safeSrcDur) % safeSrcDur / safeSrcDur;
          const frameIdx = Math.min(
            frames.length - 1,
            Math.max(0, Math.floor(normPos * frames.length))
          );
          return (
            <img
              key={idx}
              src={frames[frameIdx]}
              alt=""
              draggable={false}
              className="h-full object-cover shrink-0 pointer-events-none"
              style={{ width: `${safeW / tileCount}px` }}
            />
          );
        }
        if (singleThumb) {
          return (
            <img
              key={idx}
              src={singleThumb}
              alt=""
              draggable={false}
              className="h-full object-cover shrink-0 pointer-events-none"
              style={{ width: `${safeW / tileCount}px` }}
            />
          );
        }
        return (
          <div
            key={idx}
            className="h-full bg-gradient-to-b from-slate-500/80 to-slate-700/80 flex items-center justify-center shrink-0"
            style={{ width: `${safeW / tileCount}px` }}
          >
            <Film className="w-3 h-3 text-slate-200/80" />
          </div>
        );
      })}
    </div>
  );
};
