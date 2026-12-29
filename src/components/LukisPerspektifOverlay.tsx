import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PerspectiveQuadCorners } from '../types/pejabat';
import {
  clampCornerPoint,
  drawPerspectiveMeshPreview,
  Point2D,
  projectPointWithHomography,
  solveHomography3x3,
  warpCanvasByPerspectiveCorners,
} from '../utils/perspectiveHomography';

export type PerspektifHandleKind =
  | 'tl'
  | 'tr'
  | 'bl'
  | 'br'
  | 'top'
  | 'right'
  | 'bottom'
  | 'left';

export interface LukisPerspektifOverlayProps {
  stageWidth: number;
  stageHeight: number;
  targetRect: { x: number; y: number; width: number; height: number };
  targetKind: 'background' | 'paint' | 'photo' | 'shape' | 'arrow' | 'textart';
  corners: PerspectiveQuadCorners;
  sourceCanvas: HTMLCanvasElement | null;
  onChangeCorners: (next: PerspectiveQuadCorners, isDragging: boolean) => void;
}

const HANDLE_LABELS: Record<PerspektifHandleKind, string> = {
  tl: 'Kiri Atas',
  tr: 'Kanan Atas',
  bl: 'Kiri Bawah',
  br: 'Kanan Bawah',
  top: 'Tepi Atas',
  right: 'Tepi Kanan',
  bottom: 'Tepi Bawah',
  left: 'Tepi Kiri',
};

export const LukisPerspektifOverlay: React.FC<LukisPerspektifOverlayProps> = ({
  stageWidth,
  stageHeight,
  targetRect,
  targetKind,
  corners,
  sourceCanvas,
  onChangeCorners,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeHandle, setActiveHandle] = useState<PerspektifHandleKind | null>(
    null
  );
  const dragSessionRef = useRef<{
    handle: PerspektifHandleKind;
    pointerId: number;
    startNormX: number;
    startNormY: number;
    startCorners: PerspectiveQuadCorners;
  } | null>(null);

  const safeStageW = Math.max(1, stageWidth);
  const safeStageH = Math.max(1, stageHeight);
  const safeRectW = Math.max(16, targetRect.width);
  const safeRectH = Math.max(16, targetRect.height);

  // Convert normalized corners (relative to targetRect) to stage pixels
  const stageCorners = useMemo(() => {
    const toStage = (pt: Point2D): Point2D => ({
      x: targetRect.x + pt.x * safeRectW,
      y: targetRect.y + pt.y * safeRectH,
    });
    return {
      tl: toStage(corners.tl),
      tr: toStage(corners.tr),
      bl: toStage(corners.bl),
      br: toStage(corners.br),
    };
  }, [corners, targetRect.x, targetRect.y, safeRectW, safeRectH]);

  // Compute projective grid lines (4x4 interior dashed guides) via Homography
  const gridLines = useMemo(() => {
    const H = solveHomography3x3(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 },
        { x: 1, y: 1 },
      ],
      [stageCorners.tl, stageCorners.tr, stageCorners.bl, stageCorners.br]
    );

    const evalUV = (u: number, v: number): Point2D => {
      if (H) {
        const p = projectPointWithHomography(H, u, v);
        if (
          p &&
          Number.isFinite(p.x) &&
          Number.isFinite(p.y) &&
          Math.abs(p.x) < safeStageW * 6 &&
          Math.abs(p.y) < safeStageH * 6
        ) {
          return p;
        }
      }
      const omt = 1 - u;
      const oms = 1 - v;
      return {
        x:
          omt * oms * stageCorners.tl.x +
          u * oms * stageCorners.tr.x +
          omt * v * stageCorners.bl.x +
          u * v * stageCorners.br.x,
        y:
          omt * oms * stageCorners.tl.y +
          u * oms * stageCorners.tr.y +
          omt * v * stageCorners.bl.y +
          u * v * stageCorners.br.y,
      };
    };

    const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const divs = [0.25, 0.5, 0.75];
    for (const u of divs) {
      const a = evalUV(u, 0);
      const b = evalUV(u, 1);
      lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    for (const v of divs) {
      const a = evalUV(0, v);
      const b = evalUV(1, v);
      lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    return lines;
  }, [stageCorners, safeStageW, safeStageH]);

  // Render live warped raster preview onto previewCanvasRef
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !sourceCanvas) return;

    const isDragging = Boolean(activeHandle);
    const maxPreviewDim = isDragging ? 760 : 1600;
    const scale = Math.min(
      1,
      maxPreviewDim / Math.max(safeStageW, safeStageH)
    );
    const pw = Math.max(1, Math.round(safeStageW * scale));
    const ph = Math.max(1, Math.round(safeStageH * scale));

    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, pw, ph);

    const dstQuadPx: [Point2D, Point2D, Point2D, Point2D] = [
      { x: stageCorners.tl.x * scale, y: stageCorners.tl.y * scale },
      { x: stageCorners.tr.x * scale, y: stageCorners.tr.y * scale },
      { x: stageCorners.bl.x * scale, y: stageCorners.bl.y * scale },
      { x: stageCorners.br.x * scale, y: stageCorners.br.y * scale },
    ];

    if (isDragging) {
      drawPerspectiveMeshPreview(ctx, sourceCanvas, dstQuadPx, 10);
    } else {
      warpCanvasByPerspectiveCorners(sourceCanvas, canvas, corners, dstQuadPx);
    }
  }, [
    sourceCanvas,
    corners,
    stageCorners,
    safeStageW,
    safeStageH,
    activeHandle,
  ]);

  const clientToNormalizedTarget = (
    clientX: number,
    clientY: number
  ): Point2D => {
    const el = overlayRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const scaleX = rect.width > 0 ? safeStageW / rect.width : 1;
    const scaleY = rect.height > 0 ? safeStageH / rect.height : 1;
    const stageX = (clientX - rect.left) * scaleX;
    const stageY = (clientY - rect.top) * scaleY;
    return {
      x: (stageX - targetRect.x) / safeRectW,
      y: (stageY - targetRect.y) / safeRectH,
    };
  };

  const handlePointerDown = (
    handle: PerspektifHandleKind,
    e: React.PointerEvent<Element>
  ) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Abaikan jika browser tidak menyokong pointer capture pada elemen SVG
    }
    const norm = clientToNormalizedTarget(e.clientX, e.clientY);
    dragSessionRef.current = {
      handle,
      pointerId: e.pointerId,
      startNormX: norm.x,
      startNormY: norm.y,
      startCorners: {
        tl: { ...corners.tl },
        tr: { ...corners.tr },
        bl: { ...corners.bl },
        br: { ...corners.br },
      },
    };
    setActiveHandle(handle);
  };

  const handlePointerMove = (e: React.PointerEvent<Element>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;
    e.stopPropagation();
    e.preventDefault();

    const norm = clientToNormalizedTarget(e.clientX, e.clientY);
    const dx = norm.x - sess.startNormX;
    const dy = norm.y - sess.startNormY;
    const base = sess.startCorners;

    const next: PerspectiveQuadCorners = {
      tl: { ...base.tl },
      tr: { ...base.tr },
      bl: { ...base.bl },
      br: { ...base.br },
    };

    if (sess.handle === 'tl') {
      next.tl = clampCornerPoint({ x: base.tl.x + dx, y: base.tl.y + dy });
    } else if (sess.handle === 'tr') {
      next.tr = clampCornerPoint({ x: base.tr.x + dx, y: base.tr.y + dy });
    } else if (sess.handle === 'bl') {
      next.bl = clampCornerPoint({ x: base.bl.x + dx, y: base.bl.y + dy });
    } else if (sess.handle === 'br') {
      next.br = clampCornerPoint({ x: base.br.x + dx, y: base.br.y + dy });
    } else if (sess.handle === 'top') {
      next.tl = clampCornerPoint({ x: base.tl.x + dx, y: base.tl.y + dy });
      next.tr = clampCornerPoint({ x: base.tr.x + dx, y: base.tr.y + dy });
    } else if (sess.handle === 'bottom') {
      next.bl = clampCornerPoint({ x: base.bl.x + dx, y: base.bl.y + dy });
      next.br = clampCornerPoint({ x: base.br.x + dx, y: base.br.y + dy });
    } else if (sess.handle === 'left') {
      next.tl = clampCornerPoint({ x: base.tl.x + dx, y: base.tl.y + dy });
      next.bl = clampCornerPoint({ x: base.bl.x + dx, y: base.bl.y + dy });
    } else if (sess.handle === 'right') {
      next.tr = clampCornerPoint({ x: base.tr.x + dx, y: base.tr.y + dy });
      next.br = clampCornerPoint({ x: base.br.x + dx, y: base.br.y + dy });
    }

    onChangeCorners(next, true);
  };

  const endDragSession = (e: React.PointerEvent<Element>) => {
    const sess = dragSessionRef.current;
    if (!sess || sess.pointerId !== e.pointerId) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Abaikan
    }
    dragSessionRef.current = null;
    setActiveHandle(null);
    onChangeCorners(corners, false);
  };

  const midTop: Point2D = {
    x: (stageCorners.tl.x + stageCorners.tr.x) / 2,
    y: (stageCorners.tl.y + stageCorners.tr.y) / 2,
  };
  const midRight: Point2D = {
    x: (stageCorners.tr.x + stageCorners.br.x) / 2,
    y: (stageCorners.tr.y + stageCorners.br.y) / 2,
  };
  const midBottom: Point2D = {
    x: (stageCorners.bl.x + stageCorners.br.x) / 2,
    y: (stageCorners.bl.y + stageCorners.br.y) / 2,
  };
  const midLeft: Point2D = {
    x: (stageCorners.tl.x + stageCorners.bl.x) / 2,
    y: (stageCorners.tl.y + stageCorners.bl.y) / 2,
  };

  const cornerEntries: Array<{ key: 'tl' | 'tr' | 'bl' | 'br'; pt: Point2D }> = [
    { key: 'tl', pt: stageCorners.tl },
    { key: 'tr', pt: stageCorners.tr },
    { key: 'bl', pt: stageCorners.bl },
    { key: 'br', pt: stageCorners.br },
  ];

  const edgeEntries: Array<{
    key: 'top' | 'right' | 'bottom' | 'left';
    pt: Point2D;
    angleDeg: number;
  }> = [
    {
      key: 'top',
      pt: midTop,
      angleDeg:
        (Math.atan2(
          stageCorners.tr.y - stageCorners.tl.y,
          stageCorners.tr.x - stageCorners.tl.x
        ) *
          180) /
        Math.PI,
    },
    {
      key: 'right',
      pt: midRight,
      angleDeg:
        (Math.atan2(
          stageCorners.br.y - stageCorners.tr.y,
          stageCorners.br.x - stageCorners.tr.x
        ) *
          180) /
        Math.PI,
    },
    {
      key: 'bottom',
      pt: midBottom,
      angleDeg:
        (Math.atan2(
          stageCorners.br.y - stageCorners.bl.y,
          stageCorners.br.x - stageCorners.bl.x
        ) *
          180) /
        Math.PI,
    },
    {
      key: 'left',
      pt: midLeft,
      angleDeg:
        (Math.atan2(
          stageCorners.bl.y - stageCorners.tl.y,
          stageCorners.bl.x - stageCorners.tl.x
        ) *
          180) /
        Math.PI,
    },
  ];

  // Visual scaling factor so handles remain crisp regardless of canvas px size
  const handleScale = Math.max(0.7, Math.min(2.2, Math.max(safeStageW, safeStageH) / 720));
  const cornerSize = 16 * handleScale;
  const hitRadius = 26 * handleScale;
  const strokeMain = 2 * handleScale;

  const polygonPoints = `${stageCorners.tl.x},${stageCorners.tl.y} ${stageCorners.tr.x},${stageCorners.tr.y} ${stageCorners.br.x},${stageCorners.br.y} ${stageCorners.bl.x},${stageCorners.bl.y}`;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: targetKind === 'photo' ? 96 : 95,
        touchAction: 'none',
        fontFamily: 'Arial, sans-serif',
      }}
      className="select-none overflow-visible"
    >
      {/* Live Warped Raster Preview Canvas (for background, paint layer, or photo overlay) */}
      {sourceCanvas && (
        <canvas
          ref={previewCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}

      {/* Interactive 4-Corner & Dashed Grid SVG */}
      <svg
        viewBox={`0 0 ${safeStageW} ${safeStageH}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full overflow-visible"
        style={{ touchAction: 'none' }}
      >
        {/* Interior dashed perspective grid lines */}
        {gridLines.map((ln, idx) => (
          <g key={idx} className="pointer-events-none">
            <line
              x1={ln.x1}
              y1={ln.y1}
              x2={ln.x2}
              y2={ln.y2}
              stroke="#ffffff"
              strokeOpacity={0.85}
              strokeWidth={strokeMain * 1.4}
              strokeDasharray={`${5 * handleScale} ${4 * handleScale}`}
            />
            <line
              x1={ln.x1}
              y1={ln.y1}
              x2={ln.x2}
              y2={ln.y2}
              stroke="#0f1c30"
              strokeWidth={strokeMain * 0.85}
              strokeDasharray={`${5 * handleScale} ${4 * handleScale}`}
            />
          </g>
        ))}

        {/* Outer Perspective Quad Border */}
        <polygon
          points={polygonPoints}
          fill="none"
          stroke="#ffffff"
          strokeWidth={strokeMain * 1.8}
          className="pointer-events-none"
        />
        <polygon
          points={polygonPoints}
          fill="none"
          stroke="#0f1c30"
          strokeWidth={strokeMain}
          className="pointer-events-none"
        />

        {/* 4 Edge Midpoint Handles */}
        {edgeEntries.map(({ key, pt, angleDeg }) => {
          const isActive = activeHandle === key;
          const barW = 22 * handleScale;
          const barH = 9 * handleScale;
          return (
            <g
              key={key}
              transform={`translate(${pt.x}, ${pt.y}) rotate(${angleDeg})`}
              onPointerDown={(e) => handlePointerDown(key, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDragSession}
              onPointerCancel={endDragSession}
              style={{ cursor: 'grab', touchAction: 'none' }}
            >
              <circle r={hitRadius * 0.85} fill="transparent" />
              <rect
                x={-barW / 2}
                y={-barH / 2}
                width={barW}
                height={barH}
                fill={isActive ? '#0f1c30' : '#ffffff'}
                stroke="#000000"
                strokeWidth={strokeMain * 0.9}
              />
            </g>
          );
        })}

        {/* 4 Corner Handles (Top-Left, Top-Right, Bottom-Left, Bottom-Right) */}
        {cornerEntries.map(({ key, pt }) => {
          const isActive = activeHandle === key;
          return (
            <g
              key={key}
              transform={`translate(${pt.x}, ${pt.y})`}
              onPointerDown={(e) => handlePointerDown(key, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDragSession}
              onPointerCancel={endDragSession}
              style={{
                cursor: isActive ? 'grabbing' : 'grab',
                touchAction: 'none',
              }}
              aria-label={`Pemegang ${HANDLE_LABELS[key]}`}
            >
              <circle r={hitRadius} fill="transparent" />
              <rect
                x={-cornerSize / 2}
                y={-cornerSize / 2}
                width={cornerSize}
                height={cornerSize}
                fill={isActive ? '#0f1c30' : '#ffffff'}
                stroke="#000000"
                strokeWidth={strokeMain}
              />
              <rect
                x={-cornerSize * 0.22}
                y={-cornerSize * 0.22}
                width={cornerSize * 0.44}
                height={cornerSize * 0.44}
                fill={isActive ? '#ffffff' : '#0f1c30'}
              />
            </g>
          );
        })}
      </svg>

      {/* Active Corner Readout Badge (Pejabat Theme: Navy Blue #0f1c30, White text, Arial) */}
      {activeHandle && (
        <div
          style={{ fontFamily: 'Arial, sans-serif' }}
          className="absolute top-2 left-2 pointer-events-none bg-[#0f1c30] text-[#ffffff] border border-[#000000] px-2.5 py-1 text-[11px] font-bold shadow-md"
        >
          {HANDLE_LABELS[activeHandle]}
        </div>
      )}
    </div>
  );
};
