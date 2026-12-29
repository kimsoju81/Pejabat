import React, { useEffect, useMemo, useState } from 'react';
import { Film, Play, Layers, Image as ImageIcon, Presentation, FileText, Table2, FileSpreadsheet, Heart } from 'lucide-react';
import {
  BentangSlide,
  SavedBentangWork,
  SavedKadJemputanWork,
  SavedLayarWork,
  SavedLembarWork,
  SavedLukisWork,
  SavedPdfWork,
  SavedSuratWork,
  SavedWork,
  SlideThemeVariant,
} from '../types/pejabat';
import {
  loadLayarMediaBlob,
  loadLayarProjectIsolated,
} from '../utils/offlineStorage';

interface LaciWorkThumbnailProps {
  work: SavedWork;
  variant?: 'compact' | 'gallery';
}

const layarThumbMemoryCache = new Map<string, string | null>();
const layarMetaMemoryCache = new Map<
  string,
  { subtitle?: string; clipCount?: number; layerCount?: number }
>();

function stripHtmlToText(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function isRenderableImageUrl(src?: string | null): src is string {
  if (!src || typeof src !== 'string') return false;
  return (
    src.startsWith('data:image/') ||
    src.startsWith('blob:') ||
    src.startsWith('http://') ||
    src.startsWith('https://')
  );
}

async function extractThumbnailFromBlob(blob: Blob): Promise<string | null> {
  if (!blob || blob.size === 0) return null;

  // Image blob -> scale down to compact JPEG
  if (blob.type.startsWith('image/')) {
    return new Promise((resolve) => {
      const objUrl = URL.createObjectURL(blob);
      const img = new Image();
      const timer = window.setTimeout(() => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      }, 3000);
      img.onload = () => {
        window.clearTimeout(timer);
        try {
          const maxW = 320;
          const scale = Math.min(1, maxW / (img.naturalWidth || 320));
          const w = Math.max(80, Math.round((img.naturalWidth || 320) * scale));
          const h = Math.max(60, Math.round((img.naturalHeight || 180) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          try {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, w, h);
              const url = canvas.toDataURL('image/jpeg', 0.72);
              img.src = '';
              URL.revokeObjectURL(objUrl);
              resolve(url);
              return;
            }
          } finally {
            canvas.width = 0;
            canvas.height = 0;
          }
        } catch {
          // ignore
        }
        img.src = '';
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    });
  }

  // Video blob -> capture first decodable frame onto compact offscreen canvas
  if (blob.type.startsWith('video/')) {
    return new Promise((resolve) => {
      const objUrl = URL.createObjectURL(blob);
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      let settled = false;

      const finish = (result: string | null) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        try {
          video.pause();
          video.removeAttribute('src');
          video.load();
        } catch {
          // ignore
        }
        URL.revokeObjectURL(objUrl);
        resolve(result);
      };

      const captureFrame = () => {
        try {
          const vw = video.videoWidth || 320;
          const vh = video.videoHeight || 180;
          const maxW = 320;
          const scale = Math.min(1, maxW / vw);
          const cw = Math.max(100, Math.round(vw * scale));
          const ch = Math.max(60, Math.round(vh * scale));
          const canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          try {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#0F172A';
              ctx.fillRect(0, 0, cw, ch);
              ctx.drawImage(video, 0, 0, cw, ch);
              const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
              if (dataUrl && dataUrl.startsWith('data:image/')) {
                finish(dataUrl);
                return;
              }
            }
          } finally {
            canvas.width = 0;
            canvas.height = 0;
          }
        } catch {
          // ignore
        }
        finish(null);
      };

      const timer = window.setTimeout(() => finish(null), 4000);

      video.onloadeddata = () => {
        if (video.duration && Number.isFinite(video.duration) && video.duration > 0.25) {
          try {
            video.currentTime = Math.min(0.2, video.duration * 0.1);
            return;
          } catch {
            // fallback directly
          }
        }
        captureFrame();
      };
      video.onseeked = captureFrame;
      video.onerror = () => finish(null);
      video.src = objUrl;
    });
  }

  return null;
}

interface ParsedLayarStateLite {
  thumbnailDataUrl?: string;
  baseClips?: Array<{
    thumbnailSrc?: string;
    src?: string;
    mediaType?: string;
    mediaBlobKey?: string;
  }>;
  layers?: Array<{
    thumbnailSrc?: string;
    src?: string;
    mediaType?: string;
    mediaBlobKey?: string;
  }>;
  hijauConfig?: {
    bgMediaUrl?: string;
    bgMediaBlobKey?: string;
  };
  subtitles?: Array<{ text?: string }>;
}

function extractDirectThumbFromLayarState(state?: ParsedLayarStateLite | null): {
  thumb: string | null;
  blobKey: string | null;
  subtitle?: string;
  clipCount?: number;
  layerCount?: number;
} {
  if (!state) return { thumb: null, blobKey: null };

  const subtitle = state.subtitles?.find((s) => s.text?.trim())?.text?.trim();
  const clipCount = Array.isArray(state.baseClips) ? state.baseClips.length : undefined;
  const layerCount = Array.isArray(state.layers) ? state.layers.length : undefined;

  if (isRenderableImageUrl(state.thumbnailDataUrl)) {
    return { thumb: state.thumbnailDataUrl, blobKey: null, subtitle, clipCount, layerCount };
  }

  if (Array.isArray(state.baseClips)) {
    for (const clip of state.baseClips) {
      if (isRenderableImageUrl(clip.thumbnailSrc)) {
        return { thumb: clip.thumbnailSrc, blobKey: null, subtitle, clipCount, layerCount };
      }
      if (clip.mediaType !== 'video' && isRenderableImageUrl(clip.src)) {
        return { thumb: clip.src, blobKey: null, subtitle, clipCount, layerCount };
      }
    }
  }

  if (Array.isArray(state.layers)) {
    for (const layer of state.layers) {
      if (isRenderableImageUrl(layer.thumbnailSrc)) {
        return { thumb: layer.thumbnailSrc, blobKey: null, subtitle, clipCount, layerCount };
      }
      if (layer.mediaType !== 'video' && isRenderableImageUrl(layer.src)) {
        return { thumb: layer.src, blobKey: null, subtitle, clipCount, layerCount };
      }
    }
  }

  if (state.hijauConfig && isRenderableImageUrl(state.hijauConfig.bgMediaUrl)) {
    return {
      thumb: state.hijauConfig.bgMediaUrl,
      blobKey: null,
      subtitle,
      clipCount,
      layerCount,
    };
  }

  // Fallback: locate a mediaBlobKey to extract a real frame from IndexedDB
  const firstClipBlobKey =
    state.baseClips?.find((b) => b.mediaBlobKey)?.mediaBlobKey ||
    state.layers?.find((l) => l.mediaBlobKey)?.mediaBlobKey ||
    state.hijauConfig?.bgMediaBlobKey ||
    null;

  return { thumb: null, blobKey: firstClipBlobKey, subtitle, clipCount, layerCount };
}

function getBentangThemeColors(theme: SlideThemeVariant): {
  bg: string;
  fg: string;
  muted: string;
  accent: string;
} {
  if (theme === 'navy') {
    return { bg: '#0B1D3A', fg: '#FFFFFF', muted: '#CBD5E1', accent: '#FA5500' };
  }
  if (theme === 'hitam' || theme === 'black') {
    return { bg: '#0A0A0A', fg: '#FFFFFF', muted: '#94A3B8', accent: '#F97316' };
  }
  if (theme === 'kelabu' || theme === 'slate') {
    return { bg: '#F1F5F9', fg: '#0F172A', muted: '#475569', accent: '#FA5500' };
  }
  return { bg: '#FFFFFF', fg: '#0F172A', muted: '#64748B', accent: '#FA5500' };
}

// ============================================================================
// PRIORITY 1: BENTANG SLIDE MINIATURE THUMBNAIL
// ============================================================================
const BentangThumbnailPreview: React.FC<{
  work: SavedBentangWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const slides = Array.isArray(work.slides) ? work.slides : [];
  const slide: BentangSlide | undefined =
    slides[work.activeSlideIndex ?? 0] || slides[0];
  const slideCount = slides.length;

  const themeColors = getBentangThemeColors(slide?.theme || 'putih');
  const bgOpacity = Math.max(
    0,
    Math.min(1, 1 - (slide?.backgroundTransparency ?? 0) / 100)
  );
  const visualElements = (slide?.visualElements || [])
    .filter((el) => el.visible !== false)
    .slice()
    .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
  const hasVisualTextBoxes = visualElements.some(
    (el) => el.kind === 'textbox' || el.kind === 'textart'
  );
  const bodySnippet = stripHtmlToText(slide?.bodyHtml) || slide?.bodyText || '';
  const slideImages = [
    ...(slide?.imageDataUrl ? [slide.imageDataUrl] : []),
    ...(slide?.extraImages || []),
  ].filter(Boolean);
  const visiblePaintLayers = (slide?.slideLayers || []).filter(
    (l) => l.visible !== false && Boolean(l.dataUrl)
  );

  return (
    <div
      style={{
        backgroundColor: themeColors.bg,
        color: slide?.fontColor || themeColors.fg,
      }}
      className="relative w-full h-full overflow-hidden select-none"
    >
      {/* Background color / gradient / image */}
      {(slide?.pageColor || slide?.backgroundGradient || slide?.backgroundImageUrl) && (
        <div
          style={{
            backgroundColor: slide.pageColor || undefined,
            backgroundImage: slide.backgroundImageUrl
              ? `url(${slide.backgroundImageUrl})`
              : slide.backgroundGradient || undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: bgOpacity,
          }}
          className="absolute inset-0 pointer-events-none"
        />
      )}

      {/* Visual elements positioned accurately by percentage */}
      {visualElements.map((el) => {
        const style: React.CSSProperties = {
          left: `${el.xPct}%`,
          top: `${el.yPct}%`,
          width: `${el.wPct}%`,
          height: `${el.hPct}%`,
          transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
          opacity: el.opacity ?? 1,
        };
        if (el.kind === 'image' && el.imageDataUrl) {
          return (
            <img
              key={el.id}
              src={el.imageDataUrl}
              alt=""
              draggable={false}
              style={{ ...style, objectFit: el.objectFit || 'contain' }}
              className="absolute pointer-events-none"
            />
          );
        }
        if (el.kind === 'shape') {
          const isEllipse = el.shapeType === 'ellipse';
          const isRound = el.shapeType === 'roundRect';
          return (
            <div
              key={el.id}
              style={{
                ...style,
                backgroundColor: el.fillColor || 'rgba(250, 85, 0, 0.25)',
                backgroundImage: el.fillGradient || undefined,
                borderColor: el.borderColor || 'transparent',
                borderWidth: el.borderWidth ? Math.max(1, el.borderWidth * 0.35) : 0,
                borderStyle: el.borderWidth ? 'solid' : 'none',
                borderRadius: isEllipse ? '9999px' : isRound ? '4px' : '1px',
              }}
              className="absolute pointer-events-none flex items-center justify-center overflow-hidden"
            >
              {el.text && (
                <span
                  style={{ color: el.textColor || themeColors.fg }}
                  className="text-[6px] font-bold leading-tight text-center px-0.5 truncate"
                >
                  {el.text}
                </span>
              )}
            </div>
          );
        }
        const txt = stripHtmlToText(el.html) || el.text || '';
        return (
          <div
            key={el.id}
            style={{
              ...style,
              color: el.textColor || slide?.fontColor || themeColors.fg,
              backgroundColor: el.fillColor || 'transparent',
              textAlign: el.textAlign || 'left',
            }}
            className={`absolute pointer-events-none overflow-hidden leading-tight ${
              isGallery ? 'text-[8px]' : 'text-[5.5px]'
            } ${el.bold ? 'font-bold' : 'font-semibold'}`}
          >
            {txt}
          </div>
        );
      })}

      {/* Slide standard text / image / table content */}
      {!hasVisualTextBoxes && slide && (
        <div
          className={`relative z-10 w-full h-full flex flex-col justify-between ${
            isGallery ? 'p-3.5' : 'p-2'
          }`}
        >
          {/* Top accent bar */}
          <div className="space-y-0.5 min-w-0">
            <div
              style={{ backgroundColor: themeColors.accent }}
              className={`${isGallery ? 'w-7 h-1 mb-1' : 'w-4 h-0.5 mb-0.5'} rounded-full`}
            />
            <div
              className={`font-extrabold leading-tight line-clamp-2 ${
                isGallery ? 'text-[11px]' : 'text-[7px]'
              }`}
            >
              {slide.title || work.title || 'Slaid 1'}
            </div>
            {slide.subtitle && (
              <div
                style={{ color: slide.fontColor ? undefined : themeColors.muted }}
                className={`leading-tight truncate opacity-85 ${
                  isGallery ? 'text-[8.5px]' : 'text-[5.5px]'
                }`}
              >
                {slide.subtitle}
              </div>
            )}
          </div>

          {/* Middle content: body + image or mini table */}
          <div className="flex-1 flex items-center gap-1.5 min-h-0 mt-1 overflow-hidden">
            {slide.tableData && slide.tableData.length > 0 ? (
              <div className="w-full overflow-hidden rounded border border-current/20">
                {slide.tableData.slice(0, isGallery ? 3 : 2).map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className={`grid grid-cols-3 border-b border-current/15 last:border-b-0 ${
                      rIdx === 0 ? 'bg-orange-500/20 font-bold' : ''
                    }`}
                  >
                    {row.slice(0, 3).map((cell, cIdx) => (
                      <div
                        key={cIdx}
                        className={`px-1 py-0.5 truncate border-r border-current/15 last:border-r-0 ${
                          isGallery ? 'text-[7px]' : 'text-[5px]'
                        }`}
                      >
                        {cell}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <>
                {bodySnippet && (
                  <p
                    className={`flex-1 opacity-85 leading-snug overflow-hidden ${
                      isGallery ? 'text-[8px] line-clamp-4' : 'text-[5px] line-clamp-3'
                    }`}
                  >
                    {bodySnippet}
                  </p>
                )}
                {slideImages.length > 0 && (
                  <div
                    className={`${
                      isGallery ? 'w-2/5 h-16' : 'w-2/5 h-9'
                    } shrink-0 rounded overflow-hidden border border-white/30 bg-black/10`}
                  >
                    <img
                      src={slideImages[0]}
                      alt=""
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Slide paint layers & freehand drawing */}
      {visiblePaintLayers.map((layer) => (
        <img
          key={layer.id}
          src={layer.dataUrl}
          alt=""
          draggable={false}
          style={{ opacity: (layer.opacityPct ?? 100) / 100 }}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20"
        />
      ))}
      {slide?.drawingDataUrl && (
        <img
          src={slide.drawingDataUrl}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20"
        />
      )}

      {/* Subtle corner badge: Slide count */}
      <div className="absolute bottom-1.5 right-1.5 z-30 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9px] font-bold tracking-tight backdrop-blur-[2px]">
        {slideCount} {slideCount === 1 ? 'slaid' : 'slaid'}
      </div>
    </div>
  );
};

// ============================================================================
// PRIORITY 2: LUKIS ARTWORK / COLLAGE MINIATURE THUMBNAIL
// ============================================================================
const LukisThumbnailPreview: React.FC<{
  work: SavedLukisWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const primaryImage = work.imageDataUrl || work.canvasDataUrl || '';
  const collageImages = useMemo(
    () =>
      (work.collageSlots || [])
        .map((s) => s.imageDataUrl || s.dataUrl || '')
        .filter((u): u is string => Boolean(u))
        .slice(0, 4),
    [work.collageSlots]
  );
  const visibleLayers = useMemo(
    () =>
      (work.paintLayers || [])
        .filter((l) => l.visible !== false && Boolean(l.dataUrl))
        .slice()
        .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0)),
    [work.paintLayers]
  );
  const visibleOverlays = useMemo(
    () =>
      (work.photoOverlays || [])
        .filter((o) => o.visible !== false && Boolean(o.imageDataUrl))
        .slice(0, 4),
    [work.photoOverlays]
  );

  // Subtle transparency checkerboard compatible with ChromeOS 103
  const checkerBgStyle: React.CSSProperties = {
    backgroundColor: '#F8FAFC',
    backgroundImage:
      'linear-gradient(45deg, #E2E8F0 25%, transparent 25%), linear-gradient(-45deg, #E2E8F0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E2E8F0 75%), linear-gradient(-45deg, transparent 75%, #E2E8F0 75%)',
    backgroundSize: '12px 12px',
    backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
  };

  const fmtLabel = (work.fileFormat || 'png').toUpperCase();

  return (
    <div
      style={checkerBgStyle}
      className="relative w-full h-full overflow-hidden flex items-center justify-center select-none"
    >
      {primaryImage ? (
        <img
          src={primaryImage}
          alt={work.title || 'Lukis'}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-contain"
        />
      ) : collageImages.length > 0 ? (
        <div
          className={`w-full h-full grid gap-0.5 p-0.5 bg-white ${
            collageImages.length === 1
              ? 'grid-cols-1'
              : collageImages.length === 2
              ? 'grid-cols-2'
              : 'grid-cols-2 grid-rows-2'
          }`}
        >
          {collageImages.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt=""
              loading="lazy"
              draggable={false}
              className="w-full h-full object-cover rounded-[2px]"
            />
          ))}
        </div>
      ) : visibleLayers.length > 0 || visibleOverlays.length > 0 ? (
        <div className="relative w-full h-full bg-white">
          {visibleLayers.map((l) => (
            <img
              key={l.id}
              src={l.dataUrl}
              alt=""
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain"
            />
          ))}
          {visibleOverlays.map((o) => (
            <img
              key={o.id}
              src={o.imageDataUrl}
              alt=""
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain"
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 text-[#C026D3]/70">
          <ImageIcon className={isGallery ? 'w-8 h-8' : 'w-5 h-5'} />
          <span className="text-[9px] font-bold">Kanvas Lukis</span>
        </div>
      )}

      {/* Subtle corner badge: Format / dimensions */}
      <div className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[9px] font-bold tracking-tight backdrop-blur-[2px]">
        {isGallery && work.width && work.height
          ? `${fmtLabel} · ${work.width}×${work.height}`
          : fmtLabel}
      </div>
    </div>
  );
};

// ============================================================================
// PRIORITY 3: LAYAR VIDEO PROJECT MINIATURE THUMBNAIL
// ============================================================================
const LayarThumbnailPreview: React.FC<{
  work: SavedLayarWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const cacheKey = `${work.id}|${work.updatedAt || ''}`;

  const immediateParsed = useMemo(() => {
    if (isRenderableImageUrl(work.thumbnailDataUrl)) {
      return {
        thumb: work.thumbnailDataUrl,
        blobKey: null as string | null,
        subtitle: undefined as string | undefined,
        clipCount: work.clipCount,
        layerCount: work.layerCount,
      };
    }
    if (work.projectDataJson) {
      try {
        const parsed = JSON.parse(work.projectDataJson);
        const state: ParsedLayarStateLite = parsed?.projectState || parsed;
        return extractDirectThumbFromLayarState(state);
      } catch {
        // ignore invalid json
      }
    }
    return {
      thumb: null as string | null,
      blobKey: null as string | null,
      subtitle: undefined as string | undefined,
      clipCount: work.clipCount,
      layerCount: work.layerCount,
    };
  }, [work.thumbnailDataUrl, work.projectDataJson, work.clipCount, work.layerCount]);

  const [resolvedThumb, setResolvedThumb] = useState<string | null>(() => {
    if (immediateParsed.thumb) return immediateParsed.thumb;
    if (layarThumbMemoryCache.has(cacheKey)) {
      return layarThumbMemoryCache.get(cacheKey) ?? null;
    }
    return null;
  });

  const [metaInfo, setMetaInfo] = useState<{
    subtitle?: string;
    clipCount?: number;
    layerCount?: number;
  }>(() => {
    const cachedMeta = layarMetaMemoryCache.get(cacheKey);
    return {
      subtitle: immediateParsed.subtitle || cachedMeta?.subtitle,
      clipCount: immediateParsed.clipCount ?? cachedMeta?.clipCount ?? work.clipCount,
      layerCount: immediateParsed.layerCount ?? cachedMeta?.layerCount ?? work.layerCount,
    };
  });

  useEffect(() => {
    if (immediateParsed.thumb) {
      layarThumbMemoryCache.set(cacheKey, immediateParsed.thumb);
      setResolvedThumb(immediateParsed.thumb);
      return;
    }

    if (layarThumbMemoryCache.has(cacheKey)) {
      setResolvedThumb(layarThumbMemoryCache.get(cacheKey) ?? null);
      return;
    }

    let cancelled = false;

    void (async () => {
      let thumb: string | null = null;
      let blobKey: string | null = immediateParsed.blobKey;
      let subtitle = immediateParsed.subtitle;
      let clipCount = immediateParsed.clipCount;
      let layerCount = immediateParsed.layerCount;

      if (!thumb && !blobKey) {
        try {
          const isolated = await loadLayarProjectIsolated<ParsedLayarStateLite>(work.id);
          if (isolated) {
            const extracted = extractDirectThumbFromLayarState(isolated);
            thumb = extracted.thumb;
            blobKey = extracted.blobKey;
            subtitle = extracted.subtitle || subtitle;
            clipCount = extracted.clipCount ?? clipCount;
            layerCount = extracted.layerCount ?? layerCount;
          }
        } catch {
          // ignore
        }
      }

      if (!thumb && blobKey) {
        try {
          const blob = await loadLayarMediaBlob(blobKey);
          if (blob) {
            thumb = await extractThumbnailFromBlob(blob);
          }
        } catch {
          // ignore
        }
      }

      if (!cancelled) {
        layarThumbMemoryCache.set(cacheKey, thumb);
        layarMetaMemoryCache.set(cacheKey, { subtitle, clipCount, layerCount });
        setResolvedThumb(thumb);
        setMetaInfo({ subtitle, clipCount, layerCount });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    cacheKey,
    work.id,
    immediateParsed.thumb,
    immediateParsed.blobKey,
    immediateParsed.subtitle,
    immediateParsed.clipCount,
    immediateParsed.layerCount,
  ]);

  const ratioLabel = work.aspectRatio || '16:9';
  const clips = metaInfo.clipCount ?? work.clipCount ?? 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0F172A] flex items-center justify-center select-none">
      {resolvedThumb ? (
        <img
          src={resolvedThumb}
          alt={work.title || 'Layar'}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#111827] via-[#1E293B] to-[#064E3B]/70 flex flex-col items-center justify-center p-2 text-center">
          {/* Aspect stage frame guide */}
          <div className="px-2 py-1 rounded-lg border border-[#2ECC71]/40 bg-black/35 flex flex-col items-center gap-0.5 max-w-[90%]">
            <Film
              className={`${isGallery ? 'w-6 h-6' : 'w-4 h-4'} text-[#2ECC71]`}
            />
            {metaInfo.subtitle ? (
              <span
                className={`text-white/90 font-semibold truncate max-w-full ${
                  isGallery ? 'text-[10px]' : 'text-[7px]'
                }`}
              >
                {metaInfo.subtitle}
              </span>
            ) : (
              <span
                className={`text-[#86EFAC] font-bold ${
                  isGallery ? 'text-[10px]' : 'text-[7px]'
                }`}
              >
                Projek Video {ratioLabel}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Center subtle Play badge */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none ${
          resolvedThumb ? 'bg-black/15' : ''
        }`}
      >
        <div
          className={`${
            isGallery ? 'w-10 h-10' : 'w-7 h-7'
          } rounded-full bg-black/65 border border-[#2ECC71]/80 flex items-center justify-center shadow-md backdrop-blur-[2px]`}
        >
          <Play
            className={`${
              isGallery ? 'w-4 h-4 ml-0.5' : 'w-3 h-3 ml-0.5'
            } text-[#2ECC71] fill-[#2ECC71]`}
          />
        </div>
      </div>

      {/* Bottom-right video metadata badge */}
      <div className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-black/75 text-[#86EFAC] text-[9px] font-bold tracking-tight backdrop-blur-[2px] flex items-center gap-1">
        <span>{ratioLabel}</span>
        {clips > 0 && (
          <>
            <span className="opacity-50">·</span>
            <span>{clips} klip</span>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// PDF DOCUMENT MINIATURE THUMBNAIL
// ============================================================================
const PdfThumbnailPreview: React.FC<{
  work: SavedPdfWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const pages = Array.isArray(work.pages) ? work.pages : [];
  const firstPage = pages[0];
  const bgColor = firstPage?.backgroundColor || work.pageColor || '#FFFFFF';
  const bodySnippet = stripHtmlToText(firstPage?.bodyHtml || '');

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#DCFCE7] flex items-center justify-center p-1.5 select-none">
      {/* Miniature PDF sheet */}
      <div
        style={{ backgroundColor: bgColor }}
        className="relative h-full aspect-[210/297] max-w-full rounded-[3px] shadow-sm border border-emerald-300/80 overflow-hidden"
      >
        {firstPage?.backgroundImageUrl && (
          <img
            src={firstPage.backgroundImageUrl}
            alt=""
            loading="lazy"
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain"
          />
        )}

        {firstPage?.images?.slice(0, 4).map((img) => (
          <img
            key={img.id}
            src={img.dataUrl}
            alt=""
            draggable={false}
            style={{
              left: `${img.xPct}%`,
              top: `${img.yPct}%`,
              width: `${img.wPct}%`,
              height: `${img.hPct}%`,
              opacity: img.opacity ?? 1,
            }}
            className="absolute object-contain pointer-events-none"
          />
        ))}

        {firstPage?.textBoxes?.slice(0, 6).map((tb) => (
          <div
            key={tb.id}
            style={{
              left: `${tb.xPct}%`,
              top: `${tb.yPct}%`,
              color: tb.color || '#0F172A',
            }}
            className={`absolute pointer-events-none font-semibold leading-tight truncate max-w-[90%] ${
              isGallery ? 'text-[7px]' : 'text-[4.5px]'
            }`}
          >
            {tb.text}
          </div>
        ))}

        {!firstPage?.backgroundImageUrl && (
          <div className={`relative z-10 p-1.5 space-y-0.5 text-[#0F172A]`}>
            <div
              className={`font-bold truncate ${
                isGallery ? 'text-[7.5px]' : 'text-[5px]'
              }`}
            >
              {work.title || 'Dokumen PDF'}
            </div>
            {bodySnippet ? (
              <p
                className={`opacity-75 leading-tight overflow-hidden ${
                  isGallery ? 'text-[6px] line-clamp-6' : 'text-[4px] line-clamp-4'
                }`}
              >
                {bodySnippet}
              </p>
            ) : (
              <div className="space-y-1 pt-1 opacity-30">
                <div className="h-0.5 bg-slate-500 rounded w-4/5" />
                <div className="h-0.5 bg-slate-500 rounded w-full" />
                <div className="h-0.5 bg-slate-500 rounded w-2/3" />
              </div>
            )}
          </div>
        )}

        {firstPage?.drawingDataUrl && (
          <img
            src={firstPage.drawingDataUrl}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none z-20"
          />
        )}
      </div>

      {/* Page count badge */}
      <div className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-[#064E3B]/85 text-[#86EFAC] text-[9px] font-bold tracking-tight">
        {Math.max(1, pages.length)} ms
      </div>
    </div>
  );
};

// ============================================================================
// SURAT DOCUMENT MINIATURE THUMBNAIL
// ============================================================================
const SuratThumbnailPreview: React.FC<{
  work: SavedSuratWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const firstPage = work.pages?.[0];
  const bgColor = firstPage?.pageColor || work.pageColor || '#FFFFFF';
  const bgGrad = firstPage?.backgroundGradient || work.backgroundGradient;
  const bgImg = firstPage?.backgroundImageUrl || work.backgroundImageUrl;
  const bodySnippet = stripHtmlToText(firstPage?.bodyHtml || work.bodyHtml || '');
  const attachedThumb = work.attachedImages?.[0]?.dataUrl;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#EFF6FF] flex items-center justify-center p-1.5 select-none">
      <div
        style={{
          backgroundColor: bgColor,
          backgroundImage: bgImg ? `url(${bgImg})` : bgGrad || undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        className="relative h-full aspect-[210/297] max-w-full rounded-[3px] shadow-sm border border-blue-200 overflow-hidden p-1.5 flex flex-col justify-between text-[#0F172A]"
      >
        <div className="space-y-0.5 overflow-hidden">
          {work.senderName && (
            <div
              className={`font-semibold text-slate-600 truncate ${
                isGallery ? 'text-[6px]' : 'text-[4px]'
              }`}
            >
              {work.senderName}
            </div>
          )}
          <div className="w-full h-[1px] bg-blue-900/20 my-0.5" />
          <div
            className={`font-extrabold leading-tight line-clamp-2 ${
              isGallery ? 'text-[7px]' : 'text-[4.5px]'
            }`}
          >
            {work.subject || work.title || 'Surat Rasmi'}
          </div>
          {bodySnippet ? (
            <p
              className={`text-slate-700 leading-tight overflow-hidden ${
                isGallery ? 'text-[5.5px] line-clamp-5' : 'text-[3.8px] line-clamp-4'
              }`}
            >
              {bodySnippet}
            </p>
          ) : (
            <div className="space-y-0.5 pt-1 opacity-30">
              <div className="h-[2px] bg-slate-500 rounded w-full" />
              <div className="h-[2px] bg-slate-500 rounded w-5/6" />
              <div className="h-[2px] bg-slate-500 rounded w-3/4" />
            </div>
          )}
        </div>

        {attachedThumb && (
          <img
            src={attachedThumb}
            alt=""
            draggable={false}
            className="w-full h-4 object-cover rounded-[2px] mt-0.5 opacity-90"
          />
        )}

        {work.signOffName && (
          <div
            className={`font-bold text-slate-700 truncate border-t border-slate-200 pt-0.5 ${
              isGallery ? 'text-[5px]' : 'text-[3.5px]'
            }`}
          >
            {work.signOffName}
          </div>
        )}
      </div>

      <div className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-[#1D4ED8]/85 text-white text-[9px] font-bold tracking-tight uppercase">
        {work.fileFormat || 'DOCX'}
      </div>
    </div>
  );
};

// ============================================================================
// LEMBAR SPREADSHEET MINIATURE THUMBNAIL
// ============================================================================
const LembarThumbnailPreview: React.FC<{
  work: SavedLembarWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const activeSheet = work.sheets?.[work.activeSheetIndex ?? 0];
  const rows = activeSheet?.rows || work.rows || [];
  const cellStyles = activeSheet?.cellStyles || work.cellStyles || {};
  const previewRows = rows.slice(0, isGallery ? 6 : 4);
  const cols = isGallery ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C'];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#ECFDF5] p-1.5 flex flex-col select-none">
      <div className="w-full h-full rounded-md border border-emerald-300/90 bg-white overflow-hidden flex flex-col shadow-2xs">
        {/* Column Header Bar */}
        <div
          style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}
          className="grid bg-[#179448] text-white font-bold text-center shrink-0"
        >
          {cols.map((c) => (
            <div
              key={c}
              className={`border-r border-white/25 last:border-r-0 ${
                isGallery ? 'text-[7px] py-0.5' : 'text-[5px] py-[1px]'
              }`}
            >
              {c}
            </div>
          ))}
        </div>

        {/* Data Cells */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {previewRows.length > 0 ? (
            previewRows.map((row, idx) => (
              <div
                key={row.id ?? idx}
                style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}
                className={`grid flex-1 border-b border-emerald-100 last:border-b-0 ${
                  idx % 2 === 1 ? 'bg-emerald-50/40' : 'bg-white'
                }`}
              >
                {cols.map((c) => {
                  const key = `${c}${row.id ?? idx + 1}`;
                  const cellBg = cellStyles[key]?.bgColor;
                  const val = String(row[c] ?? '');
                  return (
                    <div
                      key={c}
                      style={{ backgroundColor: cellBg || undefined }}
                      className={`px-1 flex items-center truncate border-r border-emerald-100 last:border-r-0 text-[#0F172A] ${
                        isGallery ? 'text-[7px]' : 'text-[5px]'
                      } ${c === 'A' ? 'font-semibold' : 'font-normal'}`}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            ))
          ) : (
            <div className="flex-1 flex items-center justify-center text-emerald-600/60">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-[#15803D]/90 text-white text-[9px] font-bold tracking-tight uppercase">
        {work.fileFormat || 'XLSX'}
      </div>
    </div>
  );
};

// ============================================================================
// KAD JEMPUTAN MINIATURE THUMBNAIL
// ============================================================================
const KadThumbnailPreview: React.FC<{
  work: SavedKadJemputanWork;
  isGallery: boolean;
}> = ({ work, isGallery }) => {
  const data = work.kadData;
  const accent = data?.accentColor || '#8D3DF8';
  const bg = data?.backgroundColor || '#FAF7F2';
  const frameStyle = data?.frameStyle || 'arch';
  const frameLayout = data?.frameLayout || 'penuh-rapat';
  const isDarkBg = (() => {
    const clean = bg.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.48;
  })();
  const coverPhoto =
    (!data?.hideHeroImage && data?.heroImageUrl?.trim()) ||
    data?.galleryUrls?.find((u) => Boolean(u && u.trim())) ||
    '';

  const frameClass =
    frameLayout === 'medallion-bulat' || frameStyle === 'circle'
      ? 'rounded-full'
      : frameLayout === 'medallion-lengkung' || frameStyle === 'arch'
        ? 'rounded-t-full rounded-b-md'
        : frameLayout === 'medallion-bujur'
          ? 'rounded-[50%/42%]'
          : frameStyle === 'none'
            ? 'rounded-md'
            : frameStyle === 'bold-offset'
              ? 'rounded-md border-2 border-[#111] shadow-[2px_2px_0_#111]'
              : 'rounded-xl';

  return (
    <div
      className="relative w-full h-full overflow-hidden p-1.5 flex items-center justify-center select-none"
      style={{ backgroundColor: bg }}
    >
      <div
        className={`relative h-full aspect-[3/4] max-w-full ${frameClass} shadow-xs overflow-hidden flex flex-col items-center justify-center text-center px-1.5 pt-2 pb-1`}
        style={{
          backgroundColor: isDarkBg ? 'rgba(255,255,255,0.08)' : '#ffffff',
          borderColor: frameStyle === 'bold-offset' ? '#111111' : accent,
          borderWidth:
            frameStyle === 'none'
              ? 0
              : frameLayout === 'asimetri-l'
                ? '0 0 2.5px 2.5px'
                : frameStyle === 'bold-offset'
                  ? 2
                  : 1.5,
          borderStyle:
            frameStyle === 'vintaj-setem' || frameStyle === 'bermusim-konfeti'
              ? 'dashed'
              : frameStyle === 'vintaj-renda' || frameStyle === 'bermusim-salji'
                ? 'dotted'
                : 'solid',
        }}
      >
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
          />
        ) : null}
        <div
          className={`relative z-10 font-semibold uppercase tracking-widest opacity-90 truncate max-w-full ${
            isGallery ? 'text-[6px]' : 'text-[4px]'
          }`}
          style={{ color: accent }}
        >
          {data?.title || 'Jemputan'}
        </div>
        <div
          className={`relative z-10 font-serif font-bold leading-tight line-clamp-2 mt-0.5 ${
            isGallery ? 'text-[10px]' : 'text-[6.5px]'
          }`}
          style={{ color: isDarkBg ? '#F8FAFC' : '#1E1B4B' }}
        >
          {data?.shortCoupleName || work.title || 'Kad'}
        </div>
        <div
          className={`relative z-10 mt-1 rounded-full px-1.5 py-[1px] font-bold ${
            isGallery ? 'text-[5.5px]' : 'text-[3.5px]'
          }`}
          style={{
            backgroundColor: accent,
            color:
              accent.toLowerCase() === '#fbbf24' ||
              accent.toLowerCase() === '#d4af37'
                ? '#111827'
                : '#ffffff',
          }}
        >
          OPEN
        </div>
      </div>

      <div className="absolute bottom-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-[#6D28D9]/90 text-white text-[9px] font-bold tracking-tight uppercase">
        {work.fileFormat || 'HTML'}
      </div>
    </div>
  );
};

// ============================================================================
// MODULE CORNER BADGE
// ============================================================================
const ModuleCornerBadge: React.FC<{ type: SavedWork['type'] }> = ({ type }) => {
  const cfg: Record<
    SavedWork['type'],
    { label: string; bg: string; icon: React.ReactNode }
  > = {
    bentang: {
      label: 'Bentang',
      bg: 'bg-[#FA5500] text-white',
      icon: <Presentation className="w-2.5 h-2.5" />,
    },
    lukis: {
      label: 'Lukis',
      bg: 'bg-[#C026D3] text-white',
      icon: <ImageIcon className="w-2.5 h-2.5" />,
    },
    layar: {
      label: 'Layar',
      bg: 'bg-[#1E2229] text-[#2ECC71] border border-[#2ECC71]/70',
      icon: <Film className="w-2.5 h-2.5" />,
    },
    pdf: {
      label: 'PDF',
      bg: 'bg-[#10B981] text-white',
      icon: <Layers className="w-2.5 h-2.5" />,
    },
    surat: {
      label: 'Surat',
      bg: 'bg-[#3B71F6] text-white',
      icon: <FileText className="w-2.5 h-2.5" />,
    },
    lembar: {
      label: 'Lembar',
      bg: 'bg-[#179448] text-white',
      icon: <Table2 className="w-2.5 h-2.5" />,
    },
    kad: {
      label: 'Kad',
      bg: 'bg-[#7C3AED] text-white',
      icon: <Heart className="w-2.5 h-2.5" />,
    },
  };

  const item = cfg[type];
  return (
    <div
      className={`absolute top-1.5 left-1.5 z-30 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold tracking-tight flex items-center gap-1 shadow-xs ${item.bg}`}
    >
      {item.icon}
      <span>{item.label}</span>
    </div>
  );
};

// ============================================================================
// MAIN EXPORT: LaciWorkThumbnail
// ============================================================================
export const LaciWorkThumbnail: React.FC<LaciWorkThumbnailProps> = ({
  work,
  variant = 'compact',
}) => {
  const isGallery = variant === 'gallery';

  const borderByType: Record<SavedWork['type'], string> = {
    bentang: 'border-orange-200/90',
    lukis: 'border-fuchsia-200/90',
    layar: 'border-[#2ECC71]/60',
    pdf: 'border-emerald-200/90',
    surat: 'border-blue-200/90',
    lembar: 'border-green-200/90',
    kad: 'border-purple-200/90',
  };

  return (
    <div
      className={`relative overflow-hidden border shadow-2xs shrink-0 ${
        borderByType[work.type]
      } ${
        isGallery
          ? 'w-full aspect-[16/10] rounded-2xl'
          : 'w-[108px] h-[72px] sm:w-[136px] sm:h-[88px] rounded-xl'
      }`}
    >
      <ModuleCornerBadge type={work.type} />

      {work.type === 'bentang' && (
        <BentangThumbnailPreview work={work} isGallery={isGallery} />
      )}
      {work.type === 'lukis' && (
        <LukisThumbnailPreview work={work} isGallery={isGallery} />
      )}
      {work.type === 'layar' && (
        <LayarThumbnailPreview work={work} isGallery={isGallery} />
      )}
      {work.type === 'pdf' && (
        <PdfThumbnailPreview work={work} isGallery={isGallery} />
      )}
      {work.type === 'surat' && (
        <SuratThumbnailPreview work={work} isGallery={isGallery} />
      )}
      {work.type === 'lembar' && (
        <LembarThumbnailPreview work={work} isGallery={isGallery} />
      )}
      {work.type === 'kad' && (
        <KadThumbnailPreview work={work} isGallery={isGallery} />
      )}
    </div>
  );
};
