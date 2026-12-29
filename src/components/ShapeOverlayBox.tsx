import React, { useState, useEffect, useRef, useId } from 'react';
import { Check, Move, Play, RotateCw, Trash2 } from 'lucide-react';
import { LayerLarasAdjustments, LukisBlendMode } from '../types/pejabat';
import {
  LayerLarasDomWrapper,
  blendModeToCssMixBlend,
} from '../utils/layerLarasStyle';

export interface ShapePresetDef {
  id: string;
  label: string;
}

// 12 Bentuk (3 baris × 4 lajur) mengikut gambar rujukan
export const SHAPE_PRESETS: ShapePresetDef[] = [
  // Baris 1
  { id: 'shape-circle', label: 'Bulatan' },
  { id: 'shape-oval', label: 'Bujur' },
  { id: 'shape-triangle', label: 'Segitiga' },
  { id: 'shape-square', label: 'Segi Empat Sama' },
  // Baris 2
  { id: 'shape-rectangle', label: 'Segi Empat Tepat' },
  { id: 'shape-heart', label: 'Hati' },
  { id: 'shape-star', label: 'Bintang' },
  { id: 'shape-diamond', label: 'Berlian (Rombus)' },
  // Baris 3
  { id: 'shape-octagon', label: 'Oktagon' },
  { id: 'shape-pentagon', label: 'Pentagon' },
  { id: 'shape-hexagon', label: 'Heksagon' },
  { id: 'shape-crescent', label: 'Bulan Sabit' },
];

const pointInPoly = (x: number, y: number, pts: Array<[number, number]>): boolean => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

/**
 * Hit-tests normalized 0..100 coordinates (inside a possibly rotated ShapeBox)
 * against the exact geometry of the 12 ShapeSvg presets.
 */
export const isPointInsideShapePreset = (
  presetId: string,
  nx: number,
  ny: number
): boolean => {
  if (nx < 0 || nx > 100 || ny < 0 || ny > 100) return false;
  switch (presetId) {
    case 'shape-circle':
      return (nx - 50) * (nx - 50) + (ny - 50) * (ny - 50) <= 42 * 42;
    case 'shape-oval':
      return ((nx - 50) / 30) ** 2 + ((ny - 50) / 44) ** 2 <= 1;
    case 'shape-triangle':
      return pointInPoly(nx, ny, [
        [50, 10],
        [92, 88],
        [8, 88],
      ]);
    case 'shape-square':
      return nx >= 12 && nx <= 88 && ny >= 12 && ny <= 88;
    case 'shape-rectangle':
      return nx >= 8 && nx <= 92 && ny >= 22 && ny <= 78;
    case 'shape-heart': {
      const inLeft = (nx - 31) ** 2 + (ny - 34) ** 2 <= 22 ** 2;
      const inRight = (nx - 69) ** 2 + (ny - 34) ** 2 <= 22 ** 2;
      const inTri = pointInPoly(nx, ny, [
        [10, 36],
        [90, 36],
        [50, 88],
      ]);
      return inLeft || inRight || inTri;
    }
    case 'shape-star':
      return pointInPoly(nx, ny, [
        [50, 12],
        [59.4, 39.1],
        [88, 39.6],
        [65.2, 56.9],
        [73.5, 84.4],
        [50, 68],
        [26.5, 84.4],
        [34.8, 56.9],
        [12, 39.6],
        [40.6, 39.1],
      ]);
    case 'shape-diamond':
      return pointInPoly(nx, ny, [
        [50, 8],
        [84, 50],
        [50, 92],
        [16, 50],
      ]);
    case 'shape-octagon':
      return pointInPoly(nx, ny, [
        [33, 10],
        [67, 10],
        [90, 33],
        [90, 67],
        [67, 90],
        [33, 90],
        [10, 67],
        [10, 33],
      ]);
    case 'shape-pentagon':
      return pointInPoly(nx, ny, [
        [50, 13],
        [88, 40.6],
        [73.5, 85.4],
        [26.5, 85.4],
        [12, 40.6],
      ]);
    case 'shape-hexagon':
      return pointInPoly(nx, ny, [
        [30, 15],
        [70, 15],
        [90, 50],
        [70, 85],
        [30, 85],
        [10, 50],
      ]);
    case 'shape-crescent': {
      const inOuter = (nx - 50.5) ** 2 + (ny - 50) ** 2 <= 42 ** 2;
      const inInner = ((nx - 84) / 38) ** 2 + ((ny - 50) / 36) ** 2 < 1;
      return inOuter && !inInner;
    }
    default:
      return nx >= 6 && nx <= 94 && ny >= 6 && ny <= 94;
  }
};

export const ShapeSvg: React.FC<{
  presetId: string;
  color?: string;
  fillColor?: string;
  fillGradientDataUrl?: string;
  className?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  stretchable?: boolean;
  nonScalingStroke?: boolean;
}> = ({
  presetId,
  color = '#000000',
  fillColor = 'none',
  fillGradientDataUrl,
  className = 'w-full h-full',
  strokeWidth = 4.5,
  strokeDasharray,
  stretchable = false,
  nonScalingStroke = false,
}) => {
  const reactUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipId = `shape-grad-clip-${reactUid}`;

  const renderShapeGeometry = (props: React.SVGProps<SVGElement>) => {
    switch (presetId) {
      case 'shape-circle':
        return <circle cx="50" cy="50" r="40" {...(props as React.SVGProps<SVGCircleElement>)} />;
      case 'shape-oval':
        return <ellipse cx="50" cy="50" rx="28" ry="42" {...(props as React.SVGProps<SVGEllipseElement>)} />;
      case 'shape-triangle':
        return <polygon points="50,12 90,86 10,86" {...(props as React.SVGProps<SVGPolygonElement>)} />;
      case 'shape-square':
        return <rect x="14" y="14" width="72" height="72" {...(props as React.SVGProps<SVGRectElement>)} />;
      case 'shape-rectangle':
        return <rect x="10" y="24" width="80" height="52" {...(props as React.SVGProps<SVGRectElement>)} />;
      case 'shape-heart':
        return (
          <path
            d="M 50 86 C 50 86 12 58 12 34 C 12 20 23 12 35 12 C 43 12 48 17 50 22 C 52 17 57 12 65 12 C 77 12 88 20 88 34 C 88 58 50 86 50 86 Z"
            {...(props as React.SVGProps<SVGPathElement>)}
          />
        );
      case 'shape-star':
        return (
          <polygon
            points="50,12 59.4,39.1 88,39.6 65.2,56.9 73.5,84.4 50,68 26.5,84.4 34.8,56.9 12,39.6 40.6,39.1"
            {...(props as React.SVGProps<SVGPolygonElement>)}
          />
        );
      case 'shape-diamond':
        return <polygon points="50,10 82,50 50,90 18,50" {...(props as React.SVGProps<SVGPolygonElement>)} />;
      case 'shape-octagon':
        return (
          <polygon
            points="33,10 67,10 90,33 90,67 67,90 33,90 10,67 10,33"
            {...(props as React.SVGProps<SVGPolygonElement>)}
          />
        );
      case 'shape-pentagon':
        return (
          <polygon
            points="50,13 88,40.6 73.5,85.4 26.5,85.4 12,40.6"
            {...(props as React.SVGProps<SVGPolygonElement>)}
          />
        );
      case 'shape-hexagon':
        return (
          <polygon
            points="30,15 70,15 90,50 70,85 30,85 10,50"
            {...(props as React.SVGProps<SVGPolygonElement>)}
          />
        );
      case 'shape-crescent':
        return (
          <path
            d="M 68 14 A 40 40 0 1 0 68 86 A 46 38 0 0 1 68 14 Z"
            {...(props as React.SVGProps<SVGPathElement>)}
          />
        );
      default:
        return <circle cx="50" cy="50" r="40" {...(props as React.SVGProps<SVGCircleElement>)} />;
    }
  };

  const hasGradientFill = Boolean(fillGradientDataUrl);
  const strokeProps: React.SVGProps<SVGElement> = {
    fill: hasGradientFill ? 'none' : fillColor || 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    ...(strokeDasharray ? { strokeDasharray } : {}),
    ...(nonScalingStroke ? { vectorEffect: 'non-scaling-stroke' as const } : {}),
  };

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio={stretchable ? 'none' : 'xMidYMid meet'}
      className={className}
    >
      {hasGradientFill && (
        <>
          <defs>
            <clipPath id={clipId}>
              {renderShapeGeometry({ fill: '#000000' })}
            </clipPath>
          </defs>
          <image
            href={fillGradientDataUrl}
            x="0"
            y="0"
            width="100"
            height="100"
            preserveAspectRatio="none"
            clipPath={`url(#${clipId})`}
          />
        </>
      )}
      {renderShapeGeometry(strokeProps)}
    </svg>
  );
};

export interface ShapeRectBox {
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number; // 0, 30, 60, ..., 330
}

type ResizeHandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface ShapeCanvasBoxProps {
  id: string;
  presetId: string;
  color: string;
  fillColor?: string;
  fillGradientDataUrl?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  featherPx?: number;
  opacityPct?: number;
  box: ShapeRectBox;
  isSelected: boolean;
  onSelect: () => void;
  onChangeBox: (next: ShapeRectBox) => void;
  onStampToCanvas?: () => void;
  onDelete?: () => void;
  minWidthPx?: number;
  minHeightPx?: number;
  onDoubleTapGimbal?: () => void;
  zIndex?: number;
  locked?: boolean;
  laras?: LayerLarasAdjustments;
  blendMode?: LukisBlendMode;
  hideVisualContent?: boolean;
  passthroughPointerEvents?: boolean;
  labelText?: string;
  macroBadgeName?: string;
  onRunMacro?: () => void;
}

export const ShapeCanvasBox: React.FC<ShapeCanvasBoxProps> = ({
  id: _id,
  presetId,
  color,
  fillColor,
  fillGradientDataUrl,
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
  onDoubleTapGimbal,
  zIndex,
  locked = false,
  laras,
  blendMode = 'normal',
  hideVisualContent = false,
  passthroughPointerEvents = false,
  labelText,
  macroBadgeName,
  onRunMacro,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const badgeTimerRef = useRef<number | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const [liveAngleBadge, setLiveAngleBadge] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (badgeTimerRef.current) window.clearTimeout(badgeTimerRef.current);
    };
  }, []);

  const flashAngleBadge = (deg: number) => {
    setLiveAngleBadge(deg);
    if (badgeTimerRef.current) window.clearTimeout(badgeTimerRef.current);
    badgeTimerRef.current = window.setTimeout(() => {
      setLiveAngleBadge(null);
    }, 1500);
  };

  const boxRef = useRef(box);
  boxRef.current = box;
  const onChangeBoxRef = useRef(onChangeBox);
  onChangeBoxRef.current = onChangeBox;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onDoubleTapRef = useRef(onDoubleTapGimbal);
  onDoubleTapRef.current = onDoubleTapGimbal;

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
      if (target?.closest('[data-sh-handle], button')) return;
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

  const handleMovePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (locked) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-sh-handle], button')) return;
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

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 6) {
        const now = Date.now();
        if (now - lastTapTimeRef.current < 320) {
          lastTapTimeRef.current = 0;
          onSelect();
          onDoubleTapGimbal?.();
        } else {
          lastTapTimeRef.current = now;
        }
      }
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
  const effectiveStroke = Math.max(1.5, strokeWidth || 6);

  return (
    <div
      ref={rootRef}
      data-shape-box="true"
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
      <div
        style={{
          opacity: hideVisualContent
            ? 0
            : Math.max(0, Math.min(1, 1 - (opacityPct ?? 0) / 100)),
          filter: featherPx > 0 ? `blur(${featherPx.toFixed(2)}px)` : undefined,
        }}
        className="w-full h-full pointer-events-none"
      >
        <LayerLarasDomWrapper id={_id} laras={laras} widthPx={box.widthPx} heightPx={box.heightPx}>
          <ShapeSvg
            presetId={presetId}
            color={color}
            fillColor={fillColor || 'none'}
            fillGradientDataUrl={fillGradientDataUrl}
            strokeWidth={effectiveStroke}
            strokeDasharray={strokeDasharray}
            stretchable={true}
            nonScalingStroke={true}
            className="w-full h-full pointer-events-none"
          />
        </LayerLarasDomWrapper>
      </div>

      {!hideVisualContent && (labelText || macroBadgeName) && (
        <div className="absolute inset-0 flex items-center justify-center px-3 pointer-events-none select-none overflow-hidden">
          <span
            className="text-[11px] font-extrabold text-center leading-tight line-clamp-2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]"
            style={{
              color:
                fillColor &&
                fillColor !== 'none' &&
                fillColor.toLowerCase() !== '#ffffff' &&
                fillColor.toLowerCase() !== '#fff'
                  ? '#FFFFFF'
                  : '#064E3B',
            }}
          >
            {labelText || macroBadgeName}
          </span>
        </div>
      )}

      {onRunMacro && !locked && !passthroughPointerEvents && !isSelected && (
        <button
          type="button"
          data-sh-handle="run-macro-badge"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRunMacro();
          }}
          title={
            macroBadgeName
              ? `Jalankan Makro: ${macroBadgeName}`
              : 'Jalankan Makro'
          }
          aria-label={
            macroBadgeName
              ? `Jalankan Makro ${macroBadgeName}`
              : 'Jalankan Makro'
          }
          className="absolute -top-2.5 -right-2.5 z-50 h-6 px-2 rounded-full bg-[#179448] hover:bg-[#0F6B33] text-white border-2 border-white shadow-md text-[10px] font-extrabold flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
        >
          <Play className="w-2.5 h-2.5 fill-current" />
          <span>Main</span>
        </button>
      )}

      {isSelected && (
        <>
          {liveResizeBadge && (
            <div
              data-sh-handle="live-resize-badge"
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
            data-sh-handle="micro-controls"
            className="absolute -bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-50"
          >
            <button
              type="button"
              data-sh-handle="rotate-btn"
              onPointerDown={handleRotatePointerDown}
              onClick={(e) => e.stopPropagation()}
              title="Seret untuk putar bentuk secara bebas"
              aria-label="Putar Bentuk"
              className="w-5 h-5 rounded-full bg-white border border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
            >
              <RotateCw className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              data-sh-handle="move-btn"
              onPointerDown={handleMicroMovePointerDown}
              onClick={(e) => e.stopPropagation()}
              title="Seret untuk alih kedudukan bentuk"
              aria-label="Gerak Bentuk"
              className="w-5 h-5 rounded-full bg-white border border-[#9333EA] text-[#9333EA] shadow-md flex items-center justify-center hover:bg-[#9333EA] hover:text-white cursor-move transition-colors touch-none"
            >
              <Move className="w-2.5 h-2.5" />
            </button>
          </div>

          {/* Compact Run Macro / Tampal / Delete mini actions at top-right outer corner */}
          <div
            data-sh-handle="actions"
            className="absolute -top-7 right-0 flex items-center gap-1 z-50"
          >
            {onRunMacro && (
              <button
                type="button"
                data-sh-handle="run-macro-btn"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onRunMacro();
                }}
                title={
                  macroBadgeName
                    ? `Jalankan Makro: ${macroBadgeName}`
                    : 'Jalankan Makro'
                }
                className="h-5 px-2 bg-[#179448] text-white border border-[#064E3B] rounded-md shadow-sm text-[10px] font-black flex items-center gap-0.5 hover:bg-[#0F6B33] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Jalankan</span>
              </button>
            )}
            {onStampToCanvas && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onStampToCanvas();
                }}
                title="Tampal Bentuk ke Atas Kanvas"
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
                title="Padam Bentuk"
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
              data-sh-handle={`resize-${h.dir}`}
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
