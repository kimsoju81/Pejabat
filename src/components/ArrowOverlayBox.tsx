import React, { useEffect, useRef, useState } from 'react';
import { Check, Move, RotateCw, Trash2 } from 'lucide-react';
import { LayerLarasAdjustments, LukisBlendMode } from '../types/pejabat';
import {
  LayerLarasDomWrapper,
  blendModeToCssMixBlend,
} from '../utils/layerLarasStyle';

export interface ArrowPresetDef {
  id: string;
  label: string;
}

export const ARROW_PRESETS: ArrowPresetDef[] = [
  // Baris 1
  { id: 'arrow-r-long', label: 'Anak Panah Kanan Panjang' },
  { id: 'arrow-down-up', label: 'Anak Panah Bawah & Atas' },
  { id: 'arrow-lr-stack', label: 'Anak Panah Kiri & Kanan Bertingkat' },
  { id: 'arrow-up-left', label: 'Anak Panah Penjuru Kiri Atas' },
  { id: 'arrow-up-right', label: 'Anak Panah Penjuru Kanan Atas' },
  // Baris 2
  { id: 'arrow-r-short', label: 'Anak Panah Kanan Pendek' },
  { id: 'arrow-expand-diag', label: 'Kembang Penjuru (2 Arah)' },
  { id: 'arrow-compress-diag', label: 'Kuncup Penjuru (2 Arah)' },
  { id: 'arrow-expand-4', label: 'Kembang 4 Penjuru' },
  { id: 'arrow-left-bar', label: 'Anak Panah Kiri Dari Garis' },
  // Baris 3
  { id: 'arrow-bend-up-right', label: 'Belok Atas ke Kanan' },
  { id: 'arrow-split-horiz', label: 'Pisah Kiri-Kanan Dari Garis' },
  { id: 'arrow-merge-horiz', label: 'Cantum ke Garis Tengah' },
  { id: 'arrow-compress-4', label: 'Kuncup 4 Penjuru' },
  { id: 'arrow-double-horiz', label: 'Anak Panah Dua Hala Melintang' },
  // Baris 4
  { id: 'arrow-bend-down-right', label: 'Belok Bawah ke Kanan' },
  { id: 'arrow-cw', label: 'Putar Ikut Jam' },
  { id: 'arrow-ccw', label: 'Putar Lawan Jam' },
  { id: 'arrow-cycle', label: 'Kitaran 2 Anak Panah' },
  { id: 'arrow-4way', label: 'Anak Panah 4 Arah' },
];

export const ArrowSvg: React.FC<{
  presetId: string;
  color?: string;
  className?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  nonScalingStroke?: boolean;
}> = ({
  presetId,
  color = '#000000',
  className = 'w-full h-full',
  strokeWidth = 6.5,
  strokeDasharray,
  nonScalingStroke = false,
}) => {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...(strokeDasharray ? { strokeDasharray } : {}),
    ...(nonScalingStroke ? { vectorEffect: 'non-scaling-stroke' as const } : {}),
  };

  const renderGlyph = () => {
    switch (presetId) {
      case 'arrow-r-long':
        return (
          <g {...common}>
            <line x1="12" y1="50" x2="86" y2="50" />
            <polyline points="68,32 86,50 68,68" />
          </g>
        );
      case 'arrow-down-up':
        return (
          <g {...common}>
            <line x1="33" y1="16" x2="33" y2="82" />
            <polyline points="17,64 33,82 49,64" />
            <line x1="67" y1="84" x2="67" y2="18" />
            <polyline points="51,36 67,18 83,36" />
          </g>
        );
      case 'arrow-lr-stack':
        return (
          <g {...common}>
            <line x1="82" y1="32" x2="18" y2="32" />
            <polyline points="35,16 18,32 35,48" />
            <line x1="18" y1="68" x2="82" y2="68" />
            <polyline points="65,52 82,68 65,84" />
          </g>
        );
      case 'arrow-up-left':
        return (
          <g {...common}>
            <line x1="80" y1="80" x2="22" y2="22" />
            <polyline points="22,52 22,22 52,22" />
          </g>
        );
      case 'arrow-up-right':
        return (
          <g {...common}>
            <line x1="20" y1="80" x2="78" y2="22" />
            <polyline points="48,22 78,22 78,52" />
          </g>
        );
      case 'arrow-r-short':
        return (
          <g {...common}>
            <line x1="28" y1="50" x2="74" y2="50" />
            <polyline points="56,34 74,50 56,66" />
          </g>
        );
      case 'arrow-expand-diag':
        return (
          <g {...common}>
            <line x1="20" y1="80" x2="38" y2="62" />
            <polyline points="20,60 20,80 40,80" />
            <line x1="80" y1="20" x2="62" y2="38" />
            <polyline points="60,20 80,20 80,40" />
          </g>
        );
      case 'arrow-compress-diag':
        return (
          <g {...common}>
            <line x1="18" y1="82" x2="40" y2="60" />
            <polyline points="22,60 40,60 40,78" />
            <line x1="82" y1="18" x2="60" y2="40" />
            <polyline points="60,22 60,40 78,40" />
          </g>
        );
      case 'arrow-expand-4':
        return (
          <g {...common}>
            <line x1="38" y1="38" x2="18" y2="18" />
            <polyline points="18,36 18,18 36,18" />
            <line x1="62" y1="38" x2="82" y2="18" />
            <polyline points="64,18 82,18 82,36" />
            <line x1="38" y1="62" x2="18" y2="82" />
            <polyline points="18,64 18,82 36,82" />
            <line x1="62" y1="62" x2="82" y2="82" />
            <polyline points="64,82 82,82 82,64" />
          </g>
        );
      case 'arrow-left-bar':
        return (
          <g {...common}>
            <line x1="82" y1="18" x2="82" y2="82" />
            <line x1="64" y1="50" x2="20" y2="50" />
            <polyline points="38,32 20,50 38,68" />
          </g>
        );
      case 'arrow-bend-up-right':
        return (
          <g {...common}>
            <path d="M 22 82 L 22 48 Q 22 34 36 34 L 80 34" />
            <polyline points="62,18 80,34 62,50" />
          </g>
        );
      case 'arrow-split-horiz':
        return (
          <g {...common}>
            <line x1="50" y1="18" x2="50" y2="82" />
            <line x1="36" y1="50" x2="14" y2="50" />
            <polyline points="26,38 14,50 26,62" />
            <line x1="64" y1="50" x2="86" y2="50" />
            <polyline points="74,38 86,50 74,62" />
          </g>
        );
      case 'arrow-merge-horiz':
        return (
          <g {...common}>
            <line x1="50" y1="18" x2="50" y2="82" />
            <line x1="12" y1="50" x2="36" y2="50" />
            <polyline points="25,38 36,50 25,62" />
            <line x1="88" y1="50" x2="64" y2="50" />
            <polyline points="75,38 64,50 75,62" />
          </g>
        );
      case 'arrow-compress-4':
        return (
          <g {...common}>
            <line x1="18" y1="18" x2="38" y2="38" />
            <polyline points="20,38 38,38 38,20" />
            <line x1="82" y1="18" x2="62" y2="38" />
            <polyline points="62,20 62,38 80,38" />
            <line x1="18" y1="82" x2="38" y2="62" />
            <polyline points="20,62 38,62 38,80" />
            <line x1="82" y1="82" x2="62" y2="62" />
            <polyline points="62,80 62,62 80,62" />
          </g>
        );
      case 'arrow-double-horiz':
        return (
          <g {...common}>
            <line x1="16" y1="50" x2="84" y2="50" />
            <polyline points="32,35 16,50 32,65" />
            <polyline points="68,35 84,50 68,65" />
          </g>
        );
      case 'arrow-bend-down-right':
        return (
          <g {...common}>
            <path d="M 22 18 L 22 52 Q 22 66 36 66 L 80 66" />
            <polyline points="62,50 80,66 62,82" />
          </g>
        );
      case 'arrow-cw':
        return (
          <g {...common}>
            <path d="M 54 26 A 27 27 0 1 1 25 42" />
            <polyline points="42,14 56,26 42,38" />
          </g>
        );
      case 'arrow-ccw':
        return (
          <g {...common}>
            <path d="M 46 26 A 27 27 0 1 0 75 42" />
            <polyline points="58,14 44,26 58,38" />
          </g>
        );
      case 'arrow-cycle':
        return (
          <g {...common}>
            <path d="M 23 44 A 28 28 0 0 1 77 44" />
            <polygon points="65,42 82,47 80,29" fill={color} stroke={color} strokeWidth={2} />
            <path d="M 77 56 A 28 28 0 0 1 23 56" />
            <polygon points="35,58 18,53 20,71" fill={color} stroke={color} strokeWidth={2} />
          </g>
        );
      case 'arrow-4way':
        return (
          <g {...common}>
            <line x1="50" y1="36" x2="50" y2="14" />
            <polyline points="37,27 50,14 63,27" />
            <line x1="50" y1="64" x2="50" y2="86" />
            <polyline points="37,73 50,86 63,73" />
            <line x1="36" y1="50" x2="14" y2="50" />
            <polyline points="27,37 14,50 27,63" />
            <line x1="64" y1="50" x2="86" y2="50" />
            <polyline points="73,37 86,50 73,63" />
          </g>
        );
      default:
        return (
          <g {...common}>
            <line x1="12" y1="50" x2="86" y2="50" />
            <polyline points="68,32 86,50 68,68" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid meet"
      className={className}
    >
      {renderGlyph()}
    </svg>
  );
};

export interface ArrowRectBox {
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number; // 0, 30, 60, ..., 330
}

type ResizeHandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface ArrowCanvasBoxProps {
  id: string;
  presetId: string;
  color: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  featherPx?: number;
  opacityPct?: number;
  box: ArrowRectBox;
  isSelected: boolean;
  onSelect: () => void;
  onChangeBox: (next: ArrowRectBox) => void;
  onStampToCanvas?: () => void;
  onDelete?: () => void;
  minWidthPx?: number;
  minHeightPx?: number;
  zIndex?: number;
  locked?: boolean;
  animClassName?: string;
  animStyleVars?: React.CSSProperties;
  laras?: LayerLarasAdjustments;
  hideBottomMicroControls?: boolean;
  blendMode?: LukisBlendMode;
  hideVisualContent?: boolean;
  passthroughPointerEvents?: boolean;
}

export const ArrowCanvasBox: React.FC<ArrowCanvasBoxProps> = ({
  id: _id,
  presetId,
  color,
  strokeWidth = 6,
  strokeDasharray,
  featherPx = 0,
  opacityPct = 0,
  box,
  isSelected,
  onSelect,
  onChangeBox,
  onStampToCanvas,
  onDelete,
  minWidthPx = 40,
  minHeightPx = 40,
  zIndex,
  locked = false,
  animClassName,
  animStyleVars,
  laras,
  hideBottomMicroControls = false,
  blendMode = 'normal',
  hideVisualContent = false,
  passthroughPointerEvents = false,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);

  const boxRef = useRef(box);
  boxRef.current = box;
  const onChangeBoxRef = useRef(onChangeBox);
  onChangeBoxRef.current = onChangeBox;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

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

  const getLiveBadgeOffsetClass = (dir: string): string => {
    switch (dir) {
      case 'nw':
      case 'n':
      case 'ne':
      case 's':
        return '-top-9 left-0';
      case 'e':
        return 'top-1/2 -right-28 -translate-y-1/2';
      case 'se':
        return '-bottom-9 right-0';
      case 'sw':
        return '-bottom-9 left-0';
      case 'w':
        return 'top-1/2 -left-28 -translate-y-1/2';
      default:
        return '-top-9 left-0';
    }
  };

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
      if (target?.closest('[data-ar-handle], button')) return;
      e.preventDefault();
      e.stopPropagation();
      onSelectRef.current();
      active = true;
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
        const dx = (t0.clientX - startX) / scale;
        const dy = (t0.clientY - startY) / scale;
        onChangeBoxRef.current({
          ...boxRef.current,
          leftPx: Math.round(origBox.leftPx + dx),
          topPx: Math.round(origBox.topPx + dy),
        });
      } else if (e.touches.length >= 2) {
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

  const handleMovePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (locked) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-ar-handle], button')) return;
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = box.leftPx;
    const origTop = box.topPx;
    const scale = getParentScale();

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      onChangeBox({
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

  const handleResizePointerDown = (
    dir: ResizeHandleDir,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { ...box };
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
      onChangeBox({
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

  const handleRotatePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const elRect = rootRef.current?.getBoundingClientRect();
    const cx = elRect ? elRect.left + elRect.width / 2 : startX;
    const cy = elRect ? elRect.top + elRect.height / 2 : startY - 60;
    const origRot = ((box.rotation || 0) % 360 + 360) % 360;
    const startAngle = Math.atan2(startY - cy, startX - cx);
    let movedFar = false;

    const handleMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist > 3) {
        movedFar = true;
        const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        const deltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
        const freeDeg = ((Math.round(origRot + deltaDeg)) % 360 + 360) % 360;
        onChangeBox({ ...boxRef.current, rotation: freeDeg });
      }
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (!movedFar) {
        const nextDeg = (origRot + 15) % 360;
        onChangeBox({ ...boxRef.current, rotation: nextDeg });
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleMicroMovePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const origLeft = box.leftPx;
    const origTop = box.topPx;
    const scale = getParentScale();

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      onChangeBox({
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
      data-arrow-box="true"
      data-layer-id={_id}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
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
      <div
        style={{
          opacity: hideVisualContent
            ? 0
            : Math.max(0, Math.min(1, 1 - (opacityPct ?? 0) / 100)),
          filter: featherPx > 0 ? `blur(${featherPx.toFixed(2)}px)` : undefined,
        }}
        className="w-full h-full pointer-events-none"
      >
        <div
          style={animStyleVars}
          className={`w-full h-full ${animClassName || ''}`}
        >
          <LayerLarasDomWrapper id={_id} laras={laras} widthPx={box.widthPx} heightPx={box.heightPx}>
            <ArrowSvg
              presetId={presetId}
              color={color}
              strokeWidth={Math.max(1.5, strokeWidth || 6)}
              strokeDasharray={strokeDasharray}
              nonScalingStroke={true}
              className="w-full h-full pointer-events-none"
            />
          </LayerLarasDomWrapper>
        </div>
      </div>

      {isSelected && (
        <>
          {liveResizeBadge && (
            <div
              data-ar-handle="live-resize-badge"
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

          {!hideBottomMicroControls && (
            /* Bottom-center outside micro controls: (1) Rotate Icon on left, (2) Move Icon on right */
            <div
              data-ar-handle="micro-controls"
              className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-50"
            >
              <button
                type="button"
                data-ar-handle="rotate-btn"
                onPointerDown={handleRotatePointerDown}
                onClick={(e) => e.stopPropagation()}
                title="Seret untuk putar objek secara bebas"
                aria-label="Putar Anak Panah"
                className="w-5 h-5 rounded-full bg-white border border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
              >
                <RotateCw className="w-2.5 h-2.5" />
              </button>
              <button
                type="button"
                data-ar-handle="move-btn"
                onPointerDown={handleMicroMovePointerDown}
                onClick={(e) => e.stopPropagation()}
                title="Seret untuk alih kedudukan objek"
                aria-label="Gerak Anak Panah"
                className="w-5 h-5 rounded-full bg-white border border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-move transition-colors touch-none"
              >
                <Move className="w-2.5 h-2.5" />
              </button>
            </div>
          )}

          {hideBottomMicroControls && (
            /* Top-center reachable rotation stem & handle for Bentang */
            <div
              data-ar-handle="top-rotate-wrap"
              className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center z-50 pointer-events-auto"
            >
              <button
                type="button"
                data-ar-handle="rotate-btn"
                onPointerDown={handleRotatePointerDown}
                onClick={(e) => e.stopPropagation()}
                title={`Seret untuk putar bebas (${Math.round(currentDeg)}°)`}
                aria-label="Putar Anak Panah"
                className="w-5 h-5 rounded-full bg-white border-2 border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
              >
                <RotateCw className="w-2.5 h-2.5" />
              </button>
              <div className="w-0.5 h-2 bg-[#9333EA]/80 pointer-events-none" />
            </div>
          )}

          {/* Compact Tampal / Delete mini actions at top-right outer corner */}
          <div
            data-ar-handle="actions"
            className="absolute -top-7 right-0 flex items-center gap-1 z-50"
          >
            {onStampToCanvas && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onStampToCanvas();
                }}
                title="Tampal Anak Panah ke Atas Kanvas"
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
                title="Padam Anak Panah"
                className="h-5 w-5 bg-white text-red-600 border border-red-200 rounded-md shadow-sm flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Resize Handles (4 corners in Bentang mode, 8 handles elsewhere) */}
          {(hideBottomMicroControls
            ? handlePositions.filter((h) => h.dir.length === 2)
            : handlePositions
          ).map((h) => (
            <div
              key={h.dir}
              data-ar-handle={`resize-${h.dir}`}
              onPointerDown={(e) => handleResizePointerDown(h.dir, e)}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: h.cursor }}
              className={`absolute ${h.cls} w-3 h-3 bg-white border-2 border-[#9333EA] rounded-sm z-50 touch-none hover:bg-[#C026D3]`}
            />
          ))}
        </>
      )}
    </div>
  );
};
