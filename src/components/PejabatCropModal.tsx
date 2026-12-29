import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Lock,
  Unlock,
  Move,
  Pencil,
  MoreHorizontal,
  RotateCw,
  RotateCcw,
  FlipHorizontal2,
  FlipVertical2,
  Check,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  PEJABAT_TOOL_THEMES,
  PejabatToolThemeVariant,
} from '../utils/pejabatToolThemes';
import {
  clampCanvasDimensions,
  loadCorsSafeCanvasImage,
  releaseCanvas,
  safeCanvasToDataUrl,
} from '../utils/imageOperations';

export interface PejabatCropNormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PejabatCropResult {
  dataUrl: string;
  width: number;
  height: number;
  /** Normalized crop coordinates (0..1) relative to transformed source */
  normalizedCrop: PejabatCropNormalizedRect;
  /** Additional clockwise rotation applied inside crop tool (0, 90, 180, 270) */
  rotationDeg: number;
  flipH: boolean;
  flipV: boolean;
}

export interface PejabatCropModalProps {
  isOpen: boolean;
  sourceDataUrl: string;
  targetLabel?: string;
  themeVariant?: PejabatToolThemeVariant;
  initialNormalizedCrop?: PejabatCropNormalizedRect;
  onCancel: () => void;
  onApply: (result: PejabatCropResult) => void;
}

type AspectPresetId =
  | 'original'
  | '3:2'
  | '16:9'
  | '1:1'
  | '4:3'
  | '21:9'
  | '9:16'
  | '4:5'
  | '3:4'
  | 'free';

const PRIMARY_PRESETS: { id: AspectPresetId; label: string; ratio: number | null }[] = [
  { id: 'original', label: 'Original', ratio: null },
  { id: '3:2', label: '3 : 2', ratio: 3 / 2 },
  { id: '16:9', label: '16 : 9', ratio: 16 / 9 },
  { id: '1:1', label: '1 : 1', ratio: 1 },
  { id: '4:3', label: '4 : 3', ratio: 4 / 3 },
  { id: '21:9', label: '21 : 9', ratio: 21 / 9 },
];

const EXTRA_PRESETS: { id: AspectPresetId; label: string; ratio: number | null }[] = [
  { id: 'free', label: 'Bebas (Free)', ratio: null },
  { id: '9:16', label: '9 : 16', ratio: 9 / 16 },
  { id: '4:5', label: '4 : 5', ratio: 4 / 5 },
  { id: '3:4', label: '3 : 4', ratio: 3 / 4 },
];

type DragHandle = 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface CropBoxNorm {
  x: number; // 0..1
  y: number; // 0..1
  w: number; // 0.05..1
  h: number; // 0.05..1
}

const MIN_NORM = 0.08;

export const PejabatCropModal: React.FC<PejabatCropModalProps> = ({
  isOpen,
  sourceDataUrl,
  targetLabel = 'Imej Aktif',
  themeVariant = 'lukis',
  initialNormalizedCrop,
  onCancel,
  onApply,
}) => {
  const theme = PEJABAT_TOOL_THEMES[themeVariant];
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const [loadError, setLoadError] = useState<string | null>(null);

  // Transform state (Pencil tool: quick rotate / flip)
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);

  // Aspect ratio & lock state
  const [activePreset, setActivePreset] = useState<AspectPresetId>('original');
  const [isAspectLocked, setIsAspectLocked] = useState<boolean>(false);
  const [lockedRatio, setLockedRatio] = useState<number | null>(null);

  // Right-panel modes & popovers
  const [interactionMode, setInteractionMode] = useState<'crop' | 'pan'>('crop');
  const [openSubMenu, setOpenSubMenu] = useState<'none' | 'more' | 'transform'>('none');

  // Image pan & zoom under crop frame
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Normalized crop rectangle relative to transformed image dimensions
  const [cropBox, setCropBox] = useState<CropBoxNorm>({ x: 0, y: 0, w: 1, h: 1 });

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameWrapRef = useRef<HTMLDivElement | null>(null);

  // Pointer drag state
  const dragStateRef = useRef<{
    type: 'crop' | 'pan';
    handle?: DragHandle;
    startClientX: number;
    startClientY: number;
    startBox: CropBoxNorm;
    startPan: { x: number; y: number };
    boxRectW: number;
    boxRectH: number;
  } | null>(null);

  // Compute effective transformed pixel dimensions
  const isQuarterTurn = rotationDeg % 180 !== 0;
  const effW = Math.max(1, isQuarterTurn ? imgNatural.h : imgNatural.w);
  const effH = Math.max(1, isQuarterTurn ? imgNatural.w : imgNatural.h);

  // Load source image
  useEffect(() => {
    if (!isOpen || !sourceDataUrl) return;
    let cancelled = false;
    setImgEl(null);
    setLoadError(null);
    setRotationDeg(0);
    setFlipH(false);
    setFlipV(false);
    setActivePreset('original');
    setIsAspectLocked(false);
    setLockedRatio(null);
    setInteractionMode('crop');
    setOpenSubMenu('none');
    setZoom(1);
    setPan({ x: 0, y: 0 });

    if (initialNormalizedCrop) {
      setCropBox({
        x: Math.max(0, Math.min(0.9, initialNormalizedCrop.x)),
        y: Math.max(0, Math.min(0.9, initialNormalizedCrop.y)),
        w: Math.max(MIN_NORM, Math.min(1, initialNormalizedCrop.w)),
        h: Math.max(MIN_NORM, Math.min(1, initialNormalizedCrop.h)),
      });
    } else {
      setCropBox({ x: 0, y: 0, w: 1, h: 1 });
    }

    void loadCorsSafeCanvasImage(sourceDataUrl).then((img) => {
      if (cancelled) return;
      if (!img) {
        setLoadError('Gagal memuatkan imej untuk dipangkas.');
        return;
      }
      const nw = Math.max(1, img.naturalWidth || img.width || 640);
      const nh = Math.max(1, img.naturalHeight || img.height || 480);
      setImgNatural({ w: nw, h: nh });
      setImgEl(img);
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, sourceDataUrl, initialNormalizedCrop]);

  // Draw transformed image onto preview canvas whenever image or transform changes
  const buildTransformedCanvas = useCallback((): HTMLCanvasElement | null => {
    if (!imgEl || imgNatural.w <= 0 || imgNatural.h <= 0 || effW <= 0 || effH <= 0) {
      return null;
    }
    const clamped = clampCanvasDimensions(effW, effH);
    const out = document.createElement('canvas');
    out.width = clamped.width;
    out.height = clamped.height;
    const ctx = out.getContext('2d');
    if (!ctx) {
      releaseCanvas(out);
      return null;
    }

    const ratioScale = clamped.scale;
    const drawW = imgNatural.w * ratioScale;
    const drawH = imgNatural.h * ratioScale;

    ctx.save();
    ctx.translate(clamped.width / 2, clamped.height / 2);
    if (rotationDeg !== 0) {
      ctx.rotate((rotationDeg * Math.PI) / 180);
    }
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imgEl, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return out;
  }, [imgEl, imgNatural.w, imgNatural.h, effW, effH, rotationDeg, flipH, flipV]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !imgEl) return;
    const transformed = buildTransformedCanvas();
    if (!transformed) return;
    try {
      canvas.width = transformed.width;
      canvas.height = transformed.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(transformed, 0, 0);
    } finally {
      releaseCanvas(transformed);
    }
  }, [imgEl, buildTransformedCanvas]);

  // Apply an aspect ratio preset cleanly centered inside image bounds
  const applyAspectPreset = useCallback(
    (presetId: AspectPresetId, ratioVal: number | null) => {
      setActivePreset(presetId);

      if (presetId === 'original') {
        setCropBox({ x: 0, y: 0, w: 1, h: 1 });
        setLockedRatio(effW / effH);
        setIsAspectLocked(false);
        return;
      }

      if (presetId === 'free' || ratioVal === null) {
        setIsAspectLocked(false);
        setLockedRatio(null);
        return;
      }

      // Compute largest centered rectangle matching target pixel aspect ratio
      const imgAspect = effW / effH;
      let nextW = 1;
      let nextH = 1;
      if (ratioVal > imgAspect) {
        nextW = 1;
        nextH = imgAspect / ratioVal;
      } else {
        nextH = 1;
        nextW = ratioVal / imgAspect;
      }
      nextW = Math.max(MIN_NORM, Math.min(1, nextW));
      nextH = Math.max(MIN_NORM, Math.min(1, nextH));

      setCropBox({
        x: (1 - nextW) / 2,
        y: (1 - nextH) / 2,
        w: nextW,
        h: nextH,
      });
      setLockedRatio(ratioVal);
      setIsAspectLocked(true);
    },
    [effW, effH]
  );

  const handleToggleLock = () => {
    setIsAspectLocked((prev) => {
      const next = !prev;
      if (next) {
        // Lock to current crop box pixel aspect ratio
        const currentPixelRatio = (cropBox.w * effW) / Math.max(1, cropBox.h * effH);
        setLockedRatio(currentPixelRatio);
      }
      return next;
    });
  };

  const handleResetCrop = () => {
    setRotationDeg(0);
    setFlipH(false);
    setFlipV(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActivePreset('original');
    setIsAspectLocked(false);
    setLockedRatio(null);
    setCropBox({ x: 0, y: 0, w: 1, h: 1 });
    setOpenSubMenu('none');
  };

  // Start dragging crop handle or panning image
  const startCropPointer = (
    e: React.PointerEvent,
    handle: DragHandle
  ) => {
    if (interactionMode === 'pan') return;
    e.preventDefault();
    e.stopPropagation();
    const wrap = frameWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      type: 'crop',
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startBox: { ...cropBox },
      startPan: { ...pan },
      boxRectW: rect.width,
      boxRectH: rect.height,
    };
  };

  const startPanPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactionMode !== 'pan') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      type: 'pan',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startBox: { ...cropBox },
      startPan: { ...pan },
      boxRectW: 1,
      boxRectH: 1,
    };
  };

  const handlePointerMoveGlobal = (e: React.PointerEvent) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    e.preventDefault();

    if (drag.type === 'pan') {
      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;
      setPan({ x: drag.startPan.x + dx, y: drag.startPan.y + dy });
      return;
    }

    const dxNorm = (e.clientX - drag.startClientX) / drag.boxRectW;
    const dyNorm = (e.clientY - drag.startClientY) / drag.boxRectH;
    const { x: sx, y: sy, w: sw, h: sh } = drag.startBox;
    const handle = drag.handle!;

    if (handle === 'move') {
      const nx = Math.max(0, Math.min(1 - sw, sx + dxNorm));
      const ny = Math.max(0, Math.min(1 - sh, sy + dyNorm));
      setCropBox({ x: nx, y: ny, w: sw, h: sh });
      return;
    }

    let left = sx;
    let top = sy;
    let right = sx + sw;
    let bottom = sy + sh;

    if (handle.includes('w')) left = Math.max(0, Math.min(right - MIN_NORM, sx + dxNorm));
    if (handle.includes('e')) right = Math.min(1, Math.max(left + MIN_NORM, sx + sw + dxNorm));
    if (handle.includes('n')) top = Math.max(0, Math.min(bottom - MIN_NORM, sy + dyNorm));
    if (handle.includes('s')) bottom = Math.min(1, Math.max(top + MIN_NORM, sy + sh + dyNorm));

    let nw = right - left;
    let nh = bottom - top;

    // Enforce locked aspect ratio cleanly
    if (isAspectLocked && lockedRatio && lockedRatio > 0) {
      const imgAspect = effW / effH;
      const normRatio = lockedRatio / imgAspect; // required nw / nh

      if (handle === 'n' || handle === 's') {
        nw = nh * normRatio;
        const centerX = sx + sw / 2;
        left = centerX - nw / 2;
        if (left < 0) left = 0;
        if (left + nw > 1) {
          nw = 1 - left;
          nh = nw / normRatio;
          if (handle === 'n') top = bottom - nh;
        }
      } else if (handle === 'e' || handle === 'w') {
        nh = nw / normRatio;
        const centerY = sy + sh / 2;
        top = centerY - nh / 2;
        if (top < 0) top = 0;
        if (top + nh > 1) {
          nh = 1 - top;
          nw = nh * normRatio;
          if (handle === 'w') left = right - nw;
        }
      } else {
        // Corner handle: derive height from width, clamp to bounds
        nh = nw / normRatio;
        if (handle.includes('n')) {
          top = bottom - nh;
          if (top < 0) {
            top = 0;
            nh = bottom;
            nw = nh * normRatio;
            if (handle.includes('w')) left = right - nw;
          }
        } else {
          if (top + nh > 1) {
            nh = 1 - top;
            nw = nh * normRatio;
            if (handle.includes('w')) left = right - nw;
          }
        }
        if (left < 0) {
          left = 0;
          nw = right;
          nh = nw / normRatio;
          if (handle.includes('n')) top = bottom - nh;
        }
        if (left + nw > 1) {
          nw = 1 - left;
          nh = nw / normRatio;
          if (handle.includes('n')) top = bottom - nh;
        }
      }
    }

    nw = Math.max(MIN_NORM, Math.min(1, nw));
    nh = Math.max(MIN_NORM, Math.min(1, nh));
    left = Math.max(0, Math.min(1 - nw, left));
    top = Math.max(0, Math.min(1 - nh, top));

    setCropBox({ x: left, y: top, w: nw, h: nh });
  };

  const handlePointerUpGlobal = (e: React.PointerEvent) => {
    if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
  };

  // Final pixel-accurate offscreen canvas crop
  const handleConfirmApply = () => {
    const transformed = buildTransformedCanvas();
    if (!transformed) return;

    const sx = Math.max(0, Math.round(cropBox.x * transformed.width));
    const sy = Math.max(0, Math.round(cropBox.y * transformed.height));
    const sWidth = Math.max(
      1,
      Math.min(transformed.width - sx, Math.round(cropBox.w * transformed.width))
    );
    const sHeight = Math.max(
      1,
      Math.min(transformed.height - sy, Math.round(cropBox.h * transformed.height))
    );

    const outCanvas = document.createElement('canvas');
    outCanvas.width = sWidth;
    outCanvas.height = sHeight;
    try {
      const oCtx = outCanvas.getContext('2d');
      if (!oCtx) return;

      oCtx.imageSmoothingEnabled = true;
      oCtx.imageSmoothingQuality = 'high';
      oCtx.drawImage(transformed, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);

      const dataUrl = safeCanvasToDataUrl(outCanvas, 'image/png');
      if (!dataUrl) return;

      onApply({
        dataUrl,
        width: sWidth,
        height: sHeight,
        normalizedCrop: {
          x: sx / Math.max(1, transformed.width),
          y: sy / Math.max(1, transformed.height),
          w: sWidth / Math.max(1, transformed.width),
          h: sHeight / Math.max(1, transformed.height),
        },
        rotationDeg,
        flipH,
        flipV,
      });
    } finally {
      releaseCanvas(outCanvas);
      releaseCanvas(transformed);
    }
  };

  if (!isOpen) return null;

  const cropPixelW = Math.max(1, Math.round(cropBox.w * effW));
  const cropPixelH = Math.max(1, Math.round(cropBox.h * effH));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Alat Pangkas (Crop) Pejabat"
      className={`fixed inset-0 z-[1200] ${theme.backdrop} flex items-center justify-center p-2 sm:p-4`}
      style={{ fontFamily: 'Arial, sans-serif' }}
    >
      <div
        className={`w-full max-w-4xl max-h-[94vh] ${theme.shell} flex flex-col overflow-hidden`}
      >
        {/* Header Bar */}
        <div
          className={`${theme.header} px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 shrink-0`}
        >
          <div className="min-w-0">
            <h2 className={`text-sm sm:text-base font-bold ${theme.title} truncate`}>
              Pangkas (Crop) — Grid 3×3 & Nisbah Aspek
            </h2>
            <p className={`text-[11px] ${theme.subtitle} truncate tabular-nums`}>
              Sasaran: {targetLabel}
              {imgEl ? ` · Hasil Pangkas: ${cropPixelW} × ${cropPixelH} px` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className={`min-h-[36px] px-3 py-1 ${theme.secondaryBtn} text-xs font-bold cursor-pointer transition-colors`}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!imgEl}
              onClick={handleConfirmApply}
              className={`min-h-[36px] px-3.5 py-1 ${theme.primaryBtn} disabled:opacity-45 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Selesai / Apply Crop</span>
            </button>
          </div>
        </div>

        {/* Interactive Crop Stage with 3x3 Rule-of-Thirds Overlay */}
        <div
          onPointerDown={startPanPointer}
          onPointerMove={handlePointerMoveGlobal}
          onPointerUp={handlePointerUpGlobal}
          onPointerCancel={handlePointerUpGlobal}
          className={`relative flex-1 min-h-[280px] sm:min-h-[370px] ${theme.stage} overflow-hidden flex items-center justify-center p-4 sm:p-6 select-none ${
            interactionMode === 'pan' ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
          style={{ touchAction: 'none' }}
        >
          {loadError ? (
            <p className={`text-sm font-bold ${theme.title}`}>{loadError}</p>
          ) : !imgEl ? (
            <p className={`text-sm font-bold ${theme.title}`}>Memuatkan imej...</p>
          ) : (
            <div
              ref={frameWrapRef}
              className={`relative inline-block shadow-lg ${theme.canvasFrameBorder}`}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            >
              <canvas
                ref={previewCanvasRef}
                className="block max-w-[82vw] max-h-[48vh] sm:max-h-[54vh] w-auto h-auto pointer-events-none select-none"
              />

              {/* Dimmed Outer Regions (4 crisp rects outside crop frame) */}
              <div
                className="absolute inset-x-0 top-0 bg-black/55 pointer-events-none"
                style={{ height: `${cropBox.y * 100}%` }}
              />
              <div
                className="absolute inset-x-0 bottom-0 bg-black/55 pointer-events-none"
                style={{ height: `${(1 - cropBox.y - cropBox.h) * 100}%` }}
              />
              <div
                className="absolute left-0 bg-black/55 pointer-events-none"
                style={{
                  top: `${cropBox.y * 100}%`,
                  height: `${cropBox.h * 100}%`,
                  width: `${cropBox.x * 100}%`,
                }}
              />
              <div
                className="absolute right-0 bg-black/55 pointer-events-none"
                style={{
                  top: `${cropBox.y * 100}%`,
                  height: `${cropBox.h * 100}%`,
                  width: `${(1 - cropBox.x - cropBox.w) * 100}%`,
                }}
              />

              {/* Interactive 3x3 Rule-of-Thirds Crop Frame */}
              <div
                onPointerDown={(e) => startCropPointer(e, 'move')}
                onPointerMove={handlePointerMoveGlobal}
                onPointerUp={handlePointerUpGlobal}
                onPointerCancel={handlePointerUpGlobal}
                className={`absolute ${theme.cropFrameBorder} ${
                  interactionMode === 'crop' ? 'cursor-move' : 'pointer-events-none'
                }`}
                style={{
                  left: `${cropBox.x * 100}%`,
                  top: `${cropBox.y * 100}%`,
                  width: `${cropBox.w * 100}%`,
                  height: `${cropBox.h * 100}%`,
                  touchAction: 'none',
                }}
              >
                {/* 3x3 Rule-of-Thirds Guidelines */}
                <div className="absolute inset-y-0 left-1/3 w-px bg-white/80 shadow-[0_0_1px_#000] pointer-events-none" />
                <div className="absolute inset-y-0 left-2/3 w-px bg-white/80 shadow-[0_0_1px_#000] pointer-events-none" />
                <div className="absolute inset-x-0 top-1/3 h-px bg-white/80 shadow-[0_0_1px_#000] pointer-events-none" />
                <div className="absolute inset-x-0 top-2/3 h-px bg-white/80 shadow-[0_0_1px_#000] pointer-events-none" />

                {/* Corner Handles (Touch-Friendly Hit Targets) */}
                {interactionMode === 'crop' && (
                  <>
                    {(
                      [
                        { h: 'nw', pos: '-top-2.5 -left-2.5 cursor-nwse-resize' },
                        { h: 'ne', pos: '-top-2.5 -right-2.5 cursor-nesw-resize' },
                        { h: 'sw', pos: '-bottom-2.5 -left-2.5 cursor-nesw-resize' },
                        { h: 'se', pos: '-bottom-2.5 -right-2.5 cursor-nwse-resize' },
                      ] as const
                    ).map(({ h, pos }) => (
                      <div
                        key={h}
                        onPointerDown={(e) => startCropPointer(e, h)}
                        onPointerMove={handlePointerMoveGlobal}
                        onPointerUp={handlePointerUpGlobal}
                        onPointerCancel={handlePointerUpGlobal}
                        className={`absolute w-5 h-5 ${theme.cropHandleCorner} rounded-sm ${pos}`}
                        style={{ touchAction: 'none' }}
                      />
                    ))}

                    {/* Edge Handles */}
                    <div
                      onPointerDown={(e) => startCropPointer(e, 'n')}
                      onPointerMove={handlePointerMoveGlobal}
                      onPointerUp={handlePointerUpGlobal}
                      onPointerCancel={handlePointerUpGlobal}
                      className={`absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3.5 ${theme.cropHandleEdge} rounded-sm cursor-ns-resize`}
                      style={{ touchAction: 'none' }}
                    />
                    <div
                      onPointerDown={(e) => startCropPointer(e, 's')}
                      onPointerMove={handlePointerMoveGlobal}
                      onPointerUp={handlePointerUpGlobal}
                      onPointerCancel={handlePointerUpGlobal}
                      className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-3.5 ${theme.cropHandleEdge} rounded-sm cursor-ns-resize`}
                      style={{ touchAction: 'none' }}
                    />
                    <div
                      onPointerDown={(e) => startCropPointer(e, 'w')}
                      onPointerMove={handlePointerMoveGlobal}
                      onPointerUp={handlePointerUpGlobal}
                      onPointerCancel={handlePointerUpGlobal}
                      className={`absolute top-1/2 -left-2 -translate-y-1/2 w-3.5 h-8 ${theme.cropHandleEdge} rounded-sm cursor-ew-resize`}
                      style={{ touchAction: 'none' }}
                    />
                    <div
                      onPointerDown={(e) => startCropPointer(e, 'e')}
                      onPointerMove={handlePointerMoveGlobal}
                      onPointerUp={handlePointerUpGlobal}
                      onPointerCancel={handlePointerUpGlobal}
                      className={`absolute top-1/2 -right-2 -translate-y-1/2 w-3.5 h-8 ${theme.cropHandleEdge} rounded-sm cursor-ew-resize`}
                      style={{ touchAction: 'none' }}
                    />
                  </>
                )}
              </div>
            </div>
          )}

          {/* Optional Floating Zoom Bar when in Image Pan/Zoom Mode */}
          {interactionMode === 'pan' && imgEl && (
            <div
              className={`absolute bottom-3 left-1/2 -translate-x-1/2 ${theme.floatingZoomBar} px-2.5 py-1.5 flex items-center gap-2 text-xs font-bold`}
            >
              <span>Gerak & Zum Imej:</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
                className={`w-7 h-7 ${theme.secondaryBtn} flex items-center justify-center cursor-pointer transition-colors`}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="tabular-nums min-w-[40px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                className={`w-7 h-7 ${theme.secondaryBtn} flex items-center justify-center cursor-pointer transition-colors`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className={`px-2 py-1 ${theme.secondaryBtn} cursor-pointer transition-colors`}
              >
                100%
              </button>
            </div>
          )}
        </div>

        {/* Sub-menus above bottom bar when "..." or "Pencil" is toggled */}
        {openSubMenu === 'transform' && (
          <div
            className={`${theme.subBar} px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}
          >
            <span className={`font-bold ${theme.labelText}`}>
              Orientasi & Putaran Pantas:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRotationDeg((r) => (r + 90) % 360)}
                className={`min-h-[34px] px-2.5 py-1 ${theme.toolInactiveBtn} font-bold flex items-center gap-1 cursor-pointer transition-colors`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Putar 90°</span>
              </button>
              <button
                type="button"
                onClick={() => setRotationDeg((r) => (r + 270) % 360)}
                className={`min-h-[34px] px-2.5 py-1 ${theme.toolInactiveBtn} font-bold flex items-center gap-1 cursor-pointer transition-colors`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Putar -90°</span>
              </button>
              <button
                type="button"
                onClick={() => setFlipH((v) => !v)}
                className={`min-h-[34px] px-2.5 py-1 font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  flipH ? theme.toolActiveBtn : theme.toolInactiveBtn
                }`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span>Cermin Melintang</span>
              </button>
              <button
                type="button"
                onClick={() => setFlipV((v) => !v)}
                className={`min-h-[34px] px-2.5 py-1 font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                  flipV ? theme.toolActiveBtn : theme.toolInactiveBtn
                }`}
              >
                <FlipVertical2 className="w-3.5 h-3.5" />
                <span>Cermin Menegak</span>
              </button>
            </div>
          </div>
        )}

        {openSubMenu === 'more' && (
          <div
            className={`${theme.subBar} px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`font-bold ${theme.labelText} mr-1`}>
                Nisbah Tambahan:
              </span>
              {EXTRA_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    applyAspectPreset(p.id, p.ratio);
                    setOpenSubMenu('none');
                  }}
                  className={`min-h-[34px] px-2.5 py-1 font-bold cursor-pointer transition-colors ${
                    activePreset === p.id ? theme.toolActiveBtn : theme.toolInactiveBtn
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleResetCrop}
              className={`min-h-[34px] px-3 py-1 ${theme.secondaryBtn} font-bold flex items-center gap-1 cursor-pointer transition-colors`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Set Semula Bingkai</span>
            </button>
          </div>
        )}

        {/* Bottom Control Bar: Left Aspect Ratio Presets + Right 4 Control Buttons */}
        <div
          className={`${theme.footerBar} px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0`}
        >
          {/* Left Panel: Aspect Ratio Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PRIMARY_PRESETS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyAspectPreset(preset.id, preset.ratio)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive ? theme.toolActiveBtn : theme.toolInactiveBtn
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Right Panel: "...", Pencil (Transform), Expand/Move, Lock Ratio */}
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {/* "..." More Options & Reset */}
            <button
              type="button"
              onClick={() =>
                setOpenSubMenu((prev) => (prev === 'more' ? 'none' : 'more'))
              }
              aria-pressed={openSubMenu === 'more'}
              title="Nisbah tambahan & Set Semula Bingkai"
              className={`min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center transition-colors cursor-pointer ${
                openSubMenu === 'more' ? theme.toolActiveBtn : theme.toolInactiveBtn
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {/* Pencil: Quick Rotate / Flip Orientation */}
            <button
              type="button"
              onClick={() =>
                setOpenSubMenu((prev) =>
                  prev === 'transform' ? 'none' : 'transform'
                )
              }
              aria-pressed={openSubMenu === 'transform'}
              title="Putar 90° & Cermin (Orientasi Pantas)"
              className={`min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center transition-colors cursor-pointer ${
                openSubMenu === 'transform'
                  ? theme.toolActiveBtn
                  : theme.toolInactiveBtn
              }`}
            >
              <Pencil className="w-4 h-4" />
            </button>

            {/* Expand / Move Mode Toggle */}
            <button
              type="button"
              onClick={() =>
                setInteractionMode((m) => (m === 'crop' ? 'pan' : 'crop'))
              }
              aria-pressed={interactionMode === 'pan'}
              title={
                interactionMode === 'pan'
                  ? 'Mod Gerak/Zum Imej Aktif (Klik untuk kembali ke Bingkai Pangkas)'
                  : 'Tukar ke Mod Gerak & Zum Imej di bawah bingkai'
              }
              className={`min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center transition-colors cursor-pointer ${
                interactionMode === 'pan'
                  ? theme.toolActiveBtn
                  : theme.toolInactiveBtn
              }`}
            >
              <Move className="w-4 h-4" />
            </button>

            {/* Lock / Unlock Aspect Ratio */}
            <button
              type="button"
              onClick={handleToggleLock}
              aria-pressed={isAspectLocked}
              title={
                isAspectLocked
                  ? 'Nisbah Aspek Dikunci (Klik untuk buka kunci)'
                  : 'Kunci Nisbah Aspek semasa menarik bingkai'
              }
              className={`min-h-[40px] min-w-[40px] px-2.5 flex items-center justify-center transition-colors cursor-pointer ${
                isAspectLocked ? theme.toolActiveBtn : theme.toolInactiveBtn
              }`}
            >
              {isAspectLocked ? (
                <Lock className="w-4 h-4" />
              ) : (
                <Unlock className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
