import React, { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Link2, Move, RotateCw, Trash2 } from 'lucide-react';
import { LukisBlendMode } from '../types/pejabat';
import { blendModeToCssMixBlend } from '../utils/layerLarasStyle';

const isSafeOverlayHref = (url?: string): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) || /^tel:\+?[0-9]{5,20}$/i.test(trimmed);
};

export interface PhotoOverlayRectBox {
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number; // 0, 30, 60, ..., 330
}

type ResizeHandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

const getLiveBadgeOffsetClass = (dir: string): string => {
  switch (dir) {
    case 'nw':
      return '-top-9 left-0';
    case 'n':
      return '-top-9 left-0';
    case 'ne':
      return '-top-9 left-0';
    case 'e':
      return 'top-1/2 -right-28 -translate-y-1/2';
    case 'se':
      return '-bottom-9 right-0';
    case 's':
      return '-top-9 left-0';
    case 'sw':
      return '-bottom-9 left-0';
    case 'w':
      return 'top-1/2 -left-28 -translate-y-1/2';
    default:
      return '-top-9 left-0';
  }
};

interface PhotoOverlayBoxProps {
  id: string;
  imageDataUrl: string;
  label?: string;
  opacityPct?: number;
  box: PhotoOverlayRectBox;
  isSelected: boolean;
  onSelect: () => void;
  onChangeBox: (next: PhotoOverlayRectBox) => void;
  onStampToCanvas?: () => void;
  onDelete?: () => void;
  minWidthPx?: number;
  minHeightPx?: number;
  onDoubleTapGimbal?: () => void;
  zIndex?: number;
  locked?: boolean;
  hyperlinkUrl?: string;
  onEditHyperlink?: () => void;
  blendMode?: LukisBlendMode;
  hideVisualContent?: boolean;
  passthroughPointerEvents?: boolean;
}

export const PhotoOverlayBox: React.FC<PhotoOverlayBoxProps> = ({
  id: _id,
  imageDataUrl,
  label,
  opacityPct = 0,
  box,
  isSelected,
  onSelect,
  onChangeBox,
  onStampToCanvas,
  onDelete,
  minWidthPx = 44,
  minHeightPx = 44,
  onDoubleTapGimbal,
  zIndex,
  locked = false,
  hyperlinkUrl,
  onEditHyperlink,
  blendMode = 'normal',
  hideVisualContent = false,
  passthroughPointerEvents = false,
}) => {
  const safeHref = isSafeOverlayHref(hyperlinkUrl) ? hyperlinkUrl!.trim() : null;
  const rootRef = useRef<HTMLDivElement>(null);
  const lastTapTimeRef = useRef<number>(0);
  const [liveResizeBadge, setLiveResizeBadge] = useState<{
    w: number;
    h: number;
    dir: string;
  } | null>(null);

  const updateLiveResizeBadge = (w: number, h: number, dir: string) => {
    const rw = Math.round(w);
    const rh = Math.round(h);
    setLiveResizeBadge((prev) =>
      prev && prev.w === rw && prev.h === rh && prev.dir === dir
        ? prev
        : { w: rw, h: rh, dir }
    );
  };

  useEffect(() => {
    if (!isSelected) setLiveResizeBadge(null);
  }, [isSelected]);

  useEffect(() => {
    const clearStuckBadge = () => setLiveResizeBadge(null);
    window.addEventListener('blur', clearStuckBadge);
    return () => window.removeEventListener('blur', clearStuckBadge);
  }, []);

  const boxRef = useRef(box);
  boxRef.current = box;
  const onChangeBoxRef = useRef(onChangeBox);
  onChangeBoxRef.current = onChangeBox;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onDoubleTapRef = useRef(onDoubleTapGimbal);
  onDoubleTapRef.current = onDoubleTapGimbal;

  const getParentScale = () => {
    const parent = rootRef.current?.offsetParent as HTMLElement | null;
    if (!parent || !parent.offsetWidth) return 1;
    const rect = parent.getBoundingClientRect();
    const s = rect.width / parent.offsetWidth;
    return s > 0.05 ? s : 1;
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el || locked) return;

    let active = false;
    let lastTouchCount = 0;
    let startX = 0;
    let startY = 0;
    let startMidX = 0;
    let startMidY = 0;
    let startDist = 1;
    let startAngle = 0;
    let origBox = { ...boxRef.current };
    let movedAny = false;

    const syncBaseline = (touches: TouchList) => {
      origBox = { ...boxRef.current };
      lastTouchCount = touches.length;
      if (touches.length === 1) {
        startX = touches[0].clientX;
        startY = touches[0].clientY;
      } else if (touches.length >= 2) {
        const t0 = touches[0];
        const t1 = touches[1];
        startMidX = (t0.clientX + t1.clientX) / 2;
        startMidY = (t0.clientY + t1.clientY) / 2;
        startDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        startAngle = Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-po-handle], button, a')) return;
      e.preventDefault();
      e.stopPropagation();
      onSelectRef.current();
      active = true;
      if (e.touches.length === 1) movedAny = false;
      else movedAny = true;
      syncBaseline(e.touches);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.touches.length !== lastTouchCount) {
        syncBaseline(e.touches);
      }
      const scale = getParentScale();
      if (e.touches.length === 1) {
        const t0 = e.touches[0];
        const rawDx = t0.clientX - startX;
        const rawDy = t0.clientY - startY;
        if (Math.hypot(rawDx, rawDy) >= 6) movedAny = true;
        const dx = rawDx / scale;
        const dy = rawDy / scale;
        onChangeBoxRef.current({
          ...boxRef.current,
          leftPx: Math.round(origBox.leftPx + dx),
          topPx: Math.round(origBox.topPx + dy),
        });
      } else if (e.touches.length >= 2) {
        movedAny = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const curMidX = (t0.clientX + t1.clientX) / 2;
        const curMidY = (t0.clientY + t1.clientY) / 2;
        const curDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        const curAngle = Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX);
        const angleDeltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
        const nextRot = ((Math.round((origBox.rotation || 0) + angleDeltaDeg)) % 360 + 360) % 360;
        const ratio = Math.max(0.15, Math.min(8, curDist / startDist));
        const dx = (curMidX - startMidX) / scale;
        const dy = (curMidY - startMidY) / scale;
        const nextW = Math.max(minWidthPx, Math.round(origBox.widthPx * ratio));
        const nextH = Math.max(minHeightPx, Math.round(origBox.heightPx * ratio));
        const nextLeft = Math.round(origBox.leftPx + (origBox.widthPx - nextW) / 2 + dx);
        const nextTop = Math.round(origBox.topPx + (origBox.heightPx - nextH) / 2 + dy);
        onChangeBoxRef.current({
          ...boxRef.current,
          leftPx: nextLeft,
          topPx: nextTop,
          widthPx: nextW,
          heightPx: nextH,
          rotation: nextRot,
        });
        updateLiveResizeBadge(nextW, nextH, 'pinch');
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!active) return;
      if (e.touches.length > 0) {
        if (e.touches.length < 2) setLiveResizeBadge(null);
        syncBaseline(e.touches);
        return;
      }
      active = false;
      lastTouchCount = 0;
      setLiveResizeBadge(null);
      if (!movedAny) {
        const now = Date.now();
        if (now - lastTapTimeRef.current < 320) {
          lastTapTimeRef.current = 0;
          onSelectRef.current();
          onDoubleTapRef.current?.();
        } else {
          lastTapTimeRef.current = now;
        }
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [locked, minWidthPx, minHeightPx]);

  // Drag-to-move overlay anywhere on stage/corners
  const handleMovePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (locked) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-po-handle], button, a')) return;
    e.preventDefault();
    e.stopPropagation();
    onSelectRef.current();

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = boxRef.current.leftPx;
    const origTop = boxRef.current.topPx;
    const scale = getParentScale();

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      onChangeBoxRef.current({
        ...boxRef.current,
        leftPx: Math.round(origLeft + dx),
        topPx: Math.round(origTop + dy),
      });
    };

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 6) {
        const now = Date.now();
        if (now - lastTapTimeRef.current < 320) {
          lastTapTimeRef.current = 0;
          onSelectRef.current();
          onDoubleTapRef.current?.();
        } else {
          lastTapTimeRef.current = now;
        }
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // 8-handle resize (smooth enlarge & shrink; Shift keeps aspect ratio)
  const handleResizePointerDown = (
    dir: ResizeHandleDir,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectRef.current();

    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...boxRef.current };
    const scale = getParentScale();
    updateLiveResizeBadge(orig.widthPx, orig.heightPx, dir);

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;

      let nextLeft = orig.leftPx;
      let nextTop = orig.topPx;
      let nextW = orig.widthPx;
      let nextH = orig.heightPx;

      if (dir.includes('e')) {
        nextW = Math.max(minWidthPx, orig.widthPx + dx);
      }
      if (dir.includes('s')) {
        nextH = Math.max(minHeightPx, orig.heightPx + dy);
      }
      if (dir.includes('w')) {
        const proposedW = Math.max(minWidthPx, orig.widthPx - dx);
        nextLeft = orig.leftPx + (orig.widthPx - proposedW);
        nextW = proposedW;
      }
      if (dir.includes('n')) {
        const proposedH = Math.max(minHeightPx, orig.heightPx - dy);
        nextTop = orig.topPx + (orig.heightPx - proposedH);
        nextH = proposedH;
      }

      if (
        ev.shiftKey &&
        (dir === 'nw' || dir === 'ne' || dir === 'se' || dir === 'sw')
      ) {
        const aspect = Math.max(0.2, orig.widthPx / Math.max(1, orig.heightPx));
        nextH = Math.max(minHeightPx, Math.round(nextW / aspect));
        if (dir.includes('n')) {
          nextTop = orig.topPx + (orig.heightPx - nextH);
        }
      }

      const rw = Math.round(nextW);
      const rh = Math.round(nextH);
      onChangeBoxRef.current({
        ...boxRef.current,
        leftPx: Math.round(nextLeft),
        topPx: Math.round(nextTop),
        widthPx: rw,
        heightPx: rh,
      });
      updateLiveResizeBadge(rw, rh, dir);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      setLiveResizeBadge(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Smooth free-rotation via micro Rotate icon at bottom-center left
  const handleRotatePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectRef.current();

    const startX = e.clientX;
    const startY = e.clientY;
    const elRect = rootRef.current?.getBoundingClientRect();
    const cx = elRect ? elRect.left + elRect.width / 2 : startX;
    const cy = elRect ? elRect.top + elRect.height / 2 : startY - 60;
    const origRot = ((boxRef.current.rotation || 0) % 360 + 360) % 360;
    const startAngle = Math.atan2(startY - cy, startX - cx);
    let movedFar = false;

    const handleMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist > 3) {
        movedFar = true;
        const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        const deltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
        const freeDeg = ((Math.round(origRot + deltaDeg)) % 360 + 360) % 360;
        onChangeBoxRef.current({ ...boxRef.current, rotation: freeDeg });
      }
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (!movedFar) {
        const nextDeg = (origRot + 15) % 360;
        onChangeBoxRef.current({ ...boxRef.current, rotation: nextDeg });
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Smooth drag-move via micro Move icon at bottom-center right
  const handleMicroMovePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectRef.current();

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = boxRef.current.leftPx;
    const origTop = boxRef.current.topPx;
    const scale = getParentScale();

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      onChangeBoxRef.current({
        ...boxRef.current,
        leftPx: Math.round(origLeft + dx),
        topPx: Math.round(origTop + dy),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handlePositions: Array<{
    dir: ResizeHandleDir;
    cls: string;
    cursor: string;
  }> = [
    { dir: 'nw', cls: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
    { dir: 'n', cls: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
    { dir: 'ne', cls: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
    { dir: 'e', cls: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize' },
    { dir: 'se', cls: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
    { dir: 's', cls: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize' },
    { dir: 'sw', cls: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
    { dir: 'w', cls: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize' },
  ];

  const currentDeg = ((box.rotation || 0) % 360 + 360) % 360;

  return (
    <div
      ref={rootRef}
      data-photo-overlay="true"
      data-layer-id={_id}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onSelect();
        onDoubleTapGimbal?.();
      }}
      onPointerDown={handleMovePointerDown}
      style={{
        left: `${box.leftPx}px`,
        top: `${box.topPx}px`,
        width: `${box.widthPx}px`,
        height: `${box.heightPx}px`,
        transform: `rotate(${currentDeg}deg)`,
        transformOrigin: 'center center',
        zIndex: zIndex !== undefined ? zIndex : undefined,
        mixBlendMode: !hideVisualContent
          ? blendModeToCssMixBlend(blendMode)
          : undefined,
      }}
      className={`absolute select-none touch-none ${
        locked || passthroughPointerEvents
          ? 'pointer-events-none'
          : isSelected
          ? 'cursor-move border-2 border-dashed border-[#9333EA] shadow-[0_0_0_1px_rgba(255,255,255,0.75)]'
          : 'cursor-pointer hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#9333EA]/60'
      } ${zIndex === undefined ? (isSelected ? 'z-40' : 'z-30') : ''}`}
    >
      <img
        src={imageDataUrl}
        alt={label || 'Tindih Foto'}
        draggable={false}
        style={{
          opacity: hideVisualContent
            ? 0
            : Math.max(0, Math.min(1, 1 - (opacityPct ?? 0) / 100)),
        }}
        className="w-full h-full object-contain pointer-events-none select-none block"
      />

      {isSelected && (
        <>
          {liveResizeBadge && (
            <div
              data-po-handle="live-resize-badge"
              style={{
                transform: currentDeg ? `rotate(${-currentDeg}deg)` : undefined,
              }}
              className={`absolute ${getLiveBadgeOffsetClass(
                liveResizeBadge.dir
              )} bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]`}
            >
              {liveResizeBadge.w} × {liveResizeBadge.h} px
            </div>
          )}

          {/* Bottom-center outside micro controls: (1) Rotate Icon on left, (2) Move Icon on right */}
          <div
            data-po-handle="micro-controls"
            className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-50"
          >
            <button
              type="button"
              data-po-handle="rotate-btn"
              onPointerDown={handleRotatePointerDown}
              onClick={(e) => e.stopPropagation()}
              title="Seret untuk putar objek secara bebas"
              aria-label="Putar Objek"
              className="w-5 h-5 rounded-full bg-white border border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
            >
              <RotateCw className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              data-po-handle="move-btn"
              onPointerDown={handleMicroMovePointerDown}
              onClick={(e) => e.stopPropagation()}
              title="Seret untuk alih kedudukan objek"
              aria-label="Gerak Objek"
              className="w-5 h-5 rounded-full bg-white border border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-move transition-colors touch-none"
            >
              <Move className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Compact Hyperlink / Stamp ("Tampal") / Delete mini actions at top-right outer corner */}
          <div
            data-po-handle="actions"
            className="absolute -top-7 right-0 flex items-center gap-1 z-50"
          >
            {safeHref && (
              <a
                href={safeHref}
                target={safeHref.startsWith('tel:') ? undefined : '_blank'}
                rel={safeHref.startsWith('tel:') ? undefined : 'noopener noreferrer'}
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                title={`Buka Pautan: ${safeHref}`}
                className="h-5 px-2 bg-[#0f1c30] text-white border border-black rounded-md shadow-sm text-[10px] font-bold flex items-center gap-0.5 hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-2.5 h-2.5" />
                <span>Buka</span>
              </a>
            )}
            {onEditHyperlink && safeHref && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditHyperlink();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                title="Sunting Pautan / Nombor"
                className="h-5 px-1.5 bg-white text-[#0f1c30] border border-black rounded-md shadow-sm text-[10px] font-bold flex items-center gap-0.5 hover:bg-[#DBEAFE] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Link2 className="w-2.5 h-2.5" />
                <span>Pautan</span>
              </button>
            )}
            {onStampToCanvas && !safeHref && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onStampToCanvas();
                }}
                title="Tampal Foto ke Atas Kanvas"
                className="h-5 px-2 bg-white text-[#581C87] border border-fuchsia-300 rounded-md shadow-sm text-[10px] font-black flex items-center gap-0.5 hover:bg-[#C026D3] hover:text-white transition-colors"
              >
                <Check className="w-2.5 h-2.5" />
                <span>Tampal</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                title="Padam Tindihan"
                className="h-5 w-5 bg-white text-red-600 border border-red-200 rounded-md shadow-sm flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* 8 Square White Resize Handles */}
          {handlePositions.map((h) => (
            <div
              key={h.dir}
              data-po-handle={`resize-${h.dir}`}
              onPointerDown={(e) => handleResizePointerDown(h.dir, e)}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: h.cursor }}
              className={`absolute ${h.cls} w-3 h-3 bg-white border-2 border-[#9333EA] rounded-sm z-50 hover:bg-[#C026D3]`}
            />
          ))}
        </>
      )}
    </div>
  );
};
