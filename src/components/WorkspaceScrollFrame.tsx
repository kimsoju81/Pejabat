import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

interface WorkspaceScrollFrameProps {
  children: React.ReactNode;
  minContentWidth?: number;
  minContentHeight?: number;
  className?: string;
  contentClassName?: string;
  /** Minimum auto-fit initial scale (e.g. 0.72 for dense spreadsheets) */
  minInitialScale?: number;
  /** Override interactive minimum zoom scale (default 0.1) */
  minScale?: number;
  /** Override interactive maximum zoom scale (default 3.0) */
  maxScale?: number;
  /** Show floating Fit / 100% reset button when zoom !== 1 */
  showZoomResetButton?: boolean;
  /** Reset view to centered 100% on empty-area double-tap or two-finger double-tap */
  enableDoubleTapReset?: boolean;
  /** Align initial horizontal pan left-aligned instead of centered */
  alignLeftInitially?: boolean;
  /** Multi-page horizontal carousel support */
  pageCount?: number;
  activePageIndex?: number;
  onChangePage?: (nextIndex: number) => void;
  pageLabelPrefix?: string;
  /** Optional key to re-center/reset pan on document switch */
  resetKey?: string | number;
  externalScrollY?: number | null;
  onScrollChange?: (scrollX: number, scrollY: number) => void;
  /** Optional override for the viewport container height/styling */
  viewportClassName?: string;
  /** When true, initial auto-fit scales to show the entire sheet height from top to bottom as well as width */
  fitFullHeightInitially?: boolean;
  /** Native overflow:auto scrollable & pinch-to-zoom mode (PDF-style spacious workspace with breathing room) */
  scrollableMode?: boolean;
  /** Optional external controlled scale (e.g. from toolbar +/- buttons) */
  externalScale?: number | null;
  /** Callback whenever active zoom scale changes */
  onScaleChange?: (scale: number) => void;
  /** Increment to trigger an imperative Fit-to-Screen recalculation */
  fitSignal?: number;
  /** Extra padding / breathing room classes around the scaled canvas in scrollableMode */
  breathingClassName?: string;
  /** Placement of floating Fit / 100% button (default bottom-left in scrollableMode to avoid right-side docks) */
  zoomResetPosition?: 'bottom-left' | 'bottom-right';
}

interface TransformState {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.1;
const MAX_SCALE = 3.0;

/**
 * Mobile-Style Canvas Viewport for Surat, Lembar, Bentang, and Lukis.
 * - Supports smooth two-finger pinch-to-zoom anywhere inside canvas-viewport around finger midpoint.
 * - Supports free 4-direction touch-drag & mouse-drag panning directly on the canvas.
 * - Supports left/right horizontal swipe to switch between pages in multi-page documents.
 */
export const WorkspaceScrollFrame: React.FC<WorkspaceScrollFrameProps> = ({
  children,
  minContentWidth = 920,
  minContentHeight = 720,
  className = '',
  contentClassName = '',
  minInitialScale = 0.4,
  minScale,
  maxScale,
  showZoomResetButton = false,
  enableDoubleTapReset = false,
  alignLeftInitially = false,
  pageCount = 1,
  activePageIndex = 0,
  onChangePage,
  pageLabelPrefix = 'Helaian',
  resetKey,
  viewportClassName,
  fitFullHeightInitially = false,
  scrollableMode = false,
  externalScale = null,
  onScaleChange,
  fitSignal = 0,
  breathingClassName,
  zoomResetPosition,
}) => {
  const effectiveMinScale = typeof minScale === 'number' ? minScale : MIN_SCALE;
  const effectiveMaxScale = typeof maxScale === 'number' ? maxScale : MAX_SCALE;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef<number>(1);
  const fitScaleRef = useRef<number>(1);
  const onScaleChangeRef = useRef(onScaleChange);
  onScaleChangeRef.current = onScaleChange;
  const scrollPaddingRef = useRef<{ left: number; top: number; right: number; bottom: number }>({
    left: 24,
    top: 24,
    right: 24,
    bottom: 24,
  });

  const transformRef = useRef<TransformState>({ x: 12, y: 12, scale: 1 });
  const [currentScale, setCurrentScale] = useState<number>(1);
  const hasUserTransformedRef = useRef<boolean>(false);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 800,
    h: 560,
  });
  const [contentNaturalSize, setContentNaturalSize] = useState<{
    w: number;
    h: number;
  }>({
    w: minContentWidth,
    h: minContentHeight,
  });

  // Subtle horizontal rubber-band offset during swipe-to-change-page
  const [swipeOffsetX, setSwipeOffsetX] = useState<number>(0);

  const gestureRef = useRef<{
    mode: 'none' | 'pan' | 'pinch' | 'mouse-pan';
    startX: number;
    startY: number;
    startTime: number;
    startPanX: number;
    startPanY: number;
    hasMovedPastTap: boolean;
    wasAtLeftEdge: boolean;
    wasAtRightEdge: boolean;
    // Pinch state
    startDist: number;
    startScale: number;
    startMidX: number;
    startMidY: number;
    worldMidX: number;
    worldMidY: number;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    startTime: 0,
    startPanX: 0,
    startPanY: 0,
    hasMovedPastTap: false,
    wasAtLeftEdge: false,
    wasAtRightEdge: false,
    startDist: 1,
    startScale: 1,
    startMidX: 0,
    startMidY: 0,
    worldMidX: 0,
    worldMidY: 0,
  });

  const getPanBounds = useCallback(
    (scale: number, vpW: number, vpH: number, natW: number, natH: number) => {
      const scaledW = natW * scale;
      const scaledH = natH * scale;
      const edgeMargin = 80;

      // Allow generous free panning in all 4 directions while keeping canvas reachable
      let minX: number;
      let maxX: number;
      if (scaledW <= vpW) {
        const centeredX = (vpW - scaledW) / 2;
        minX = Math.min(centeredX - 40, vpW - scaledW - 16);
        maxX = Math.max(centeredX + 40, 16);
      } else {
        minX = vpW - scaledW - edgeMargin;
        maxX = edgeMargin;
      }

      let minY: number;
      let maxY: number;
      if (scaledH <= vpH) {
        const centeredY = (vpH - scaledH) / 2;
        minY = Math.min(-24, centeredY - 40);
        maxY = Math.max(36, vpH - scaledH + 24);
      } else {
        minY = vpH - scaledH - edgeMargin;
        maxY = edgeMargin;
      }

      return { minX, maxX, minY, maxY, scaledW, scaledH };
    },
    []
  );

  const applyTransform = useCallback(
    (nextX: number, nextY: number, nextScale: number, smooth = false) => {
      const clampedScale = Math.max(
        effectiveMinScale,
        Math.min(effectiveMaxScale, nextScale)
      );
      const { minX, maxX, minY, maxY } = getPanBounds(
        clampedScale,
        viewportSize.w,
        viewportSize.h,
        contentNaturalSize.w,
        contentNaturalSize.h
      );
      const clampedX = Math.max(minX, Math.min(maxX, nextX));
      const clampedY = Math.max(minY, Math.min(maxY, nextY));

      transformRef.current = { x: clampedX, y: clampedY, scale: clampedScale };
      setCurrentScale((prev) =>
        Math.abs(prev - clampedScale) > 0.002 ? clampedScale : prev
      );
      if (contentRef.current) {
        contentRef.current.style.transition = smooth
          ? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'none';
        contentRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) scale(${clampedScale})`;
      }
    },
    [
      viewportSize,
      contentNaturalSize,
      getPanBounds,
      effectiveMinScale,
      effectiveMaxScale,
    ]
  );

  const computeFitScaleForViewport = useCallback(
    (vpW: number, vpH: number, natW: number, natH: number) => {
      if (scrollableMode) {
        const vp = viewportRef.current;
        let padX = 48;
        let padY = 48;
        if (vp) {
          const cs = window.getComputedStyle(vp);
          const pl = parseFloat(cs.paddingLeft) || 20;
          const pr = parseFloat(cs.paddingRight) || 20;
          const pt = parseFloat(cs.paddingTop) || 20;
          const pb = parseFloat(cs.paddingBottom) || 20;
          scrollPaddingRef.current = { left: pl, top: pt, right: pr, bottom: pb };
          // Keep generous horizontal clearance on mobile while fitting comfortably
          padX = Math.min(vpW * 0.35, pl + Math.min(pr, 40));
          padY = Math.min(vpH * 0.35, pt + Math.min(pb, 48));
        }
        const availW = Math.max(160, vpW - padX);
        const availH = Math.max(160, vpH - padY);
        const widthScale = availW / Math.max(1, natW);
        const heightScale = fitFullHeightInitially
          ? availH / Math.max(1, natH)
          : 1;
        return Math.max(
          effectiveMinScale,
          minInitialScale,
          Math.min(1, effectiveMaxScale, widthScale, heightScale)
        );
      }
      const availW = Math.max(240, vpW - 20);
      const availH = Math.max(240, vpH - 20);
      const widthScale = availW / Math.max(1, natW);
      const heightScale = fitFullHeightInitially
        ? availH / Math.max(1, natH)
        : 1;
      return Math.max(
        effectiveMinScale,
        minInitialScale,
        Math.min(1, effectiveMaxScale, widthScale, heightScale)
      );
    },
    [
      scrollableMode,
      minInitialScale,
      effectiveMinScale,
      effectiveMaxScale,
      fitFullHeightInitially,
    ]
  );

  const fitContentToViewport = useCallback(
    (vpW: number, vpH: number, natW: number, natH: number, smooth = false) => {
      const fitScale = computeFitScaleForViewport(vpW, vpH, natW, natH);
      fitScaleRef.current = fitScale;
      scaleRef.current = fitScale;

      if (scrollableMode) {
        transformRef.current = { x: 0, y: 0, scale: fitScale };
        setCurrentScale((prev) =>
          Math.abs(prev - fitScale) > 0.002 ? fitScale : prev
        );
        onScaleChangeRef.current?.(fitScale);
        const vp = viewportRef.current;
        if (vp) {
          vp.scrollLeft = 0;
          vp.scrollTop = 0;
        }
        return;
      }

      const scaledW = natW * fitScale;
      const scaledH = natH * fitScale;
      const initialX = alignLeftInitially
        ? 10
        : scaledW < vpW
        ? Math.round((vpW - scaledW) / 2)
        : 10;
      const initialY =
        fitFullHeightInitially && scaledH < vpH
          ? Math.max(8, Math.round((vpH - scaledH) / 2))
          : 8;

      transformRef.current = { x: initialX, y: initialY, scale: fitScale };
      setCurrentScale((prev) =>
        Math.abs(prev - fitScale) > 0.002 ? fitScale : prev
      );
      onScaleChangeRef.current?.(fitScale);
      if (contentRef.current) {
        contentRef.current.style.transition = smooth
          ? 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'none';
        contentRef.current.style.transform = `translate3d(${initialX}px, ${initialY}px, 0) scale(${fitScale})`;
      }
    },
    [
      computeFitScaleForViewport,
      scrollableMode,
      alignLeftInitially,
      fitFullHeightInitially,
    ]
  );

  const applyScrollableZoomAroundPoint = useCallback(
    (nextScaleRaw: number, focalClientX?: number, focalClientY?: number) => {
      const vp = viewportRef.current;
      const prevScale = scaleRef.current || 1;
      const nextScale = Math.max(
        effectiveMinScale,
        Math.min(effectiveMaxScale, nextScaleRaw)
      );
      if (Math.abs(nextScale - prevScale) < 0.001) return;

      scaleRef.current = nextScale;
      transformRef.current = { ...transformRef.current, scale: nextScale };
      setCurrentScale(nextScale);
      onScaleChangeRef.current?.(nextScale);

      if (!vp) return;
      const rect = vp.getBoundingClientRect();
      const focalX =
        typeof focalClientX === 'number' ? focalClientX - rect.left : vp.clientWidth / 2;
      const focalY =
        typeof focalClientY === 'number' ? focalClientY - rect.top : vp.clientHeight / 2;

      const ratio = nextScale / prevScale;
      const nextScrollLeft = Math.max(0, (vp.scrollLeft + focalX) * ratio - focalX);
      const nextScrollTop = Math.max(0, (vp.scrollTop + focalY) * ratio - focalY);

      window.requestAnimationFrame(() => {
        if (viewportRef.current) {
          viewportRef.current.scrollLeft = nextScrollLeft;
          viewportRef.current.scrollTop = nextScrollTop;
        }
      });
    },
    [effectiveMinScale, effectiveMaxScale]
  );

  const resetViewToFitOr100 = useCallback(() => {
    const vp = viewportRef.current;
    const vpW = vp?.clientWidth || viewportSize.w;
    const vpH = vp?.clientHeight || viewportSize.h;
    const natW = scrollableMode ? minContentWidth : contentNaturalSize.w;
    const natH = scrollableMode ? minContentHeight : contentNaturalSize.h;

    if (scrollableMode) {
      const fitScale = computeFitScaleForViewport(vpW, vpH, natW, natH);
      const isCurrentlyNearFit = Math.abs(scaleRef.current - fitScale) < 0.025;
      if (isCurrentlyNearFit && Math.abs(fitScale - 1) > 0.03) {
        hasUserTransformedRef.current = true;
        applyScrollableZoomAroundPoint(1);
      } else {
        hasUserTransformedRef.current = false;
        fitContentToViewport(vpW, vpH, natW, natH, true);
      }
      setSwipeOffsetX(0);
      return;
    }

    const targetScale = Math.max(
      effectiveMinScale,
      Math.min(effectiveMaxScale, 1)
    );
    const centeredX = Math.round((vpW - natW * targetScale) / 2);
    const centeredY = Math.round((vpH - natH * targetScale) / 2);
    hasUserTransformedRef.current = true;
    setSwipeOffsetX(0);
    applyTransform(centeredX, centeredY, targetScale, true);
  }, [
    scrollableMode,
    minContentWidth,
    minContentHeight,
    computeFitScaleForViewport,
    applyScrollableZoomAroundPoint,
    fitContentToViewport,
    effectiveMinScale,
    effectiveMaxScale,
    viewportSize.w,
    viewportSize.h,
    contentNaturalSize.w,
    contentNaturalSize.h,
    applyTransform,
  ]);

  const resetViewTo100 = resetViewToFitOr100;

  // Measure viewport & content dimensions cleanly
  const measureDimensions = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const vpW = vp.clientWidth || 800;
    const vpH = vp.clientHeight || 560;
    const ct = contentRef.current;
    const natW = scrollableMode
      ? Math.max(120, minContentWidth)
      : Math.max(minContentWidth, ct?.scrollWidth || minContentWidth);
    const natH = scrollableMode
      ? Math.max(120, minContentHeight)
      : Math.max(minContentHeight, ct?.scrollHeight || minContentHeight);

    setViewportSize((prev) =>
      prev.w === vpW && prev.h === vpH ? prev : { w: vpW, h: vpH }
    );
    setContentNaturalSize((prev) =>
      prev.w === natW && prev.h === natH ? prev : { w: natW, h: natH }
    );

    if (!hasUserTransformedRef.current) {
      fitContentToViewport(vpW, vpH, natW, natH, false);
    }
  }, [scrollableMode, minContentWidth, minContentHeight, fitContentToViewport]);

  useEffect(() => {
    measureDimensions();
    const ro = new ResizeObserver(() => measureDimensions());
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (!scrollableMode && contentRef.current) ro.observe(contentRef.current);
    window.addEventListener('resize', measureDimensions);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureDimensions);
    };
  }, [measureDimensions, scrollableMode]);

  // Sync external controlled scale (e.g. Bentang +/- zoom buttons)
  useEffect(() => {
    if (!scrollableMode || typeof externalScale !== 'number' || !Number.isFinite(externalScale)) {
      return;
    }
    const clamped = Math.max(effectiveMinScale, Math.min(effectiveMaxScale, externalScale));
    if (Math.abs(clamped - scaleRef.current) > 0.005) {
      hasUserTransformedRef.current = true;
      applyScrollableZoomAroundPoint(clamped);
    }
  }, [
    scrollableMode,
    externalScale,
    effectiveMinScale,
    effectiveMaxScale,
    applyScrollableZoomAroundPoint,
  ]);

  // Imperative Fit-to-Screen trigger (when fitSignal increments)
  useEffect(() => {
    if (fitSignal <= 0) return;
    const vp = viewportRef.current;
    const vpW = vp?.clientWidth || viewportSize.w;
    const vpH = vp?.clientHeight || viewportSize.h;
    const natW = scrollableMode ? Math.max(120, minContentWidth) : contentNaturalSize.w;
    const natH = scrollableMode ? Math.max(120, minContentHeight) : contentNaturalSize.h;
    hasUserTransformedRef.current = false;
    fitContentToViewport(vpW, vpH, natW, natH, true);
  }, [
    fitSignal,
    scrollableMode,
    minContentWidth,
    minContentHeight,
    viewportSize.w,
    viewportSize.h,
    contentNaturalSize.w,
    contentNaturalSize.h,
    fitContentToViewport,
  ]);

  // Reset pan/fit cleanly when switching document or page in carousel
  useEffect(() => {
    hasUserTransformedRef.current = false;
    const vp = viewportRef.current;
    const vpW = vp?.clientWidth || viewportSize.w;
    const vpH = vp?.clientHeight || viewportSize.h;
    const natW = scrollableMode ? Math.max(120, minContentWidth) : contentNaturalSize.w;
    const natH = scrollableMode ? Math.max(120, minContentHeight) : contentNaturalSize.h;
    fitContentToViewport(vpW, vpH, natW, natH, true);
  }, [
    resetKey,
    activePageIndex,
    scrollableMode,
    minContentWidth,
    minContentHeight,
    fitContentToViewport,
    viewportSize.w,
    viewportSize.h,
    contentNaturalSize.w,
    contentNaturalSize.h,
  ]);

  // Attach non-passive wheel listener for smooth trackpad pan & Ctrl/pinch zoom
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const handleWheel = (e: WheelEvent) => {
      if (scrollableMode) {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          hasUserTransformedRef.current = true;
          const zoomFactor = Math.exp(-e.deltaY * 0.0045);
          applyScrollableZoomAroundPoint(
            scaleRef.current * zoomFactor,
            e.clientX,
            e.clientY
          );
        }
        // Regular wheel scrolls natively inside overflow:auto viewport!
        return;
      }

      e.preventDefault();
      hasUserTransformedRef.current = true;
      const cur = transformRef.current;

      if (e.ctrlKey || e.metaKey) {
        const rect = vp.getBoundingClientRect();
        const cursorX = e.clientX - rect.left;
        const cursorY = e.clientY - rect.top;
        const zoomFactor = Math.exp(-e.deltaY * 0.004);
        const nextScale = Math.max(
          effectiveMinScale,
          Math.min(effectiveMaxScale, cur.scale * zoomFactor)
        );
        const worldX = (cursorX - cur.x) / cur.scale;
        const worldY = (cursorY - cur.y) / cur.scale;
        const nextX = cursorX - worldX * nextScale;
        const nextY = cursorY - worldY * nextScale;
        applyTransform(nextX, nextY, nextScale, false);
      } else {
        applyTransform(cur.x - e.deltaX, cur.y - e.deltaY, cur.scale, false);
      }
    };

    vp.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      vp.removeEventListener('wheel', handleWheel);
    };
  }, [
    scrollableMode,
    applyScrollableZoomAroundPoint,
    applyTransform,
    effectiveMinScale,
    effectiveMaxScale,
  ]);

  const lastSingleTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const lastTwoFingerTapTimeRef = useRef<number>(0);
  const twoFingerTapRef = useRef<{
    active: boolean;
    startTime: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    moved: boolean;
  }>({
    active: false,
    startTime: 0,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    moved: false,
  });

  // Native non-passive touch listeners on canvas-viewport so 2-finger pinch works anywhere (including over images/canvas) and never fights browser scroll
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const isDedicatedTouchElement = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest(
          'canvas.touch-none, [data-photo-overlay="true"], [data-shape-box="true"], [data-textart-box="true"], [data-arrow-box="true"], [data-bentang-ve="true"], [data-bentang-taip-teks="true"], [data-ve-handle], [data-ta-handle], [data-lembar-img-id], [data-surat-img="true"], img, [data-no-pan="true"], input[type="range"], select, button'
        )
      );
    };

    const isUiControlElement = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest('[data-no-pan="true"], input[type="range"], select, button'));
    };

    const getTouchDistance = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const handleTouchStart = (e: TouchEvent) => {
      // Allow UI overlay buttons (e.g. Fit/100%, carousel dots) to handle clicks normally
      if (isUiControlElement(e.target)) {
        gestureRef.current.mode = 'none';
        return;
      }

      const rect = vp.getBoundingClientRect();

      // Always bind 2-finger pinch-to-zoom at the outer canvas-viewport container level,
      // even when fingers start over a canvas or image layer.
      if (e.touches.length === 2) {
        e.preventDefault();
        hasUserTransformedRef.current = true;
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.max(10, getTouchDistance(t1, t2));
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
        const cur = transformRef.current;

        twoFingerTapRef.current = {
          active: true,
          startTime: Date.now(),
          x1: t1.clientX,
          y1: t1.clientY,
          x2: t2.clientX,
          y2: t2.clientY,
          moved: false,
        };

        gestureRef.current = {
          ...gestureRef.current,
          mode: 'pinch',
          hasMovedPastTap: true,
          startDist: dist,
          startScale: scrollableMode ? scaleRef.current : cur.scale,
          startMidX: midX,
          startMidY: midY,
          worldMidX: scrollableMode
            ? (vp.scrollLeft + midX) / Math.max(0.05, scaleRef.current)
            : (midX - cur.x) / cur.scale,
          worldMidY: scrollableMode
            ? (vp.scrollTop + midY) / Math.max(0.05, scaleRef.current)
            : (midY - cur.y) / cur.scale,
        };
        setSwipeOffsetX(0);
        return;
      }

      if (e.touches.length === 1) {
        if (isDedicatedTouchElement(e.target)) {
          gestureRef.current.mode = 'none';
          return;
        }
        const t = e.touches[0];
        if (scrollableMode) {
          // Track single-finger start for optional edge page-swipe (native overflow:auto handles 2D scrolling!)
          const maxSL = Math.max(0, vp.scrollWidth - vp.clientWidth);
          gestureRef.current = {
            ...gestureRef.current,
            mode: 'pan',
            startX: t.clientX,
            startY: t.clientY,
            startTime: Date.now(),
            startPanX: vp.scrollLeft,
            startPanY: vp.scrollTop,
            hasMovedPastTap: false,
            wasAtLeftEdge: vp.scrollLeft <= 4 || maxSL <= 4,
            wasAtRightEdge: vp.scrollLeft >= maxSL - 4 || maxSL <= 4,
          };
          return;
        }
        const cur = transformRef.current;
        const bounds = getPanBounds(
          cur.scale,
          viewportSize.w,
          viewportSize.h,
          contentNaturalSize.w,
          contentNaturalSize.h
        );
        gestureRef.current = {
          ...gestureRef.current,
          mode: 'pan',
          startX: t.clientX,
          startY: t.clientY,
          startTime: Date.now(),
          startPanX: cur.x,
          startPanY: cur.y,
          hasMovedPastTap: false,
          wasAtLeftEdge: cur.x >= bounds.maxX - 10 || bounds.scaledW <= viewportSize.w + 24,
          wasAtRightEdge: cur.x <= bounds.minX + 10 || bounds.scaledW <= viewportSize.w + 24,
        };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isUiControlElement(e.target) && gestureRef.current.mode === 'none') {
        return;
      }

      const rect = vp.getBoundingClientRect();

      if (e.touches.length === 2) {
        e.preventDefault();
        hasUserTransformedRef.current = true;
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.max(10, getTouchDistance(t1, t2));
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;

        if (twoFingerTapRef.current.active) {
          const d1 = Math.hypot(
            t1.clientX - twoFingerTapRef.current.x1,
            t1.clientY - twoFingerTapRef.current.y1
          );
          const d2 = Math.hypot(
            t2.clientX - twoFingerTapRef.current.x2,
            t2.clientY - twoFingerTapRef.current.y2
          );
          if (d1 > 12 || d2 > 12) {
            twoFingerTapRef.current.moved = true;
          }
        }

        if (gestureRef.current.mode !== 'pinch') {
          const cur = transformRef.current;
          const baseS = scrollableMode ? scaleRef.current : cur.scale;
          gestureRef.current = {
            ...gestureRef.current,
            mode: 'pinch',
            hasMovedPastTap: true,
            startDist: dist,
            startScale: baseS,
            startMidX: midX,
            startMidY: midY,
            worldMidX: scrollableMode
              ? (vp.scrollLeft + midX) / Math.max(0.05, baseS)
              : (midX - cur.x) / cur.scale,
            worldMidY: scrollableMode
              ? (vp.scrollTop + midY) / Math.max(0.05, baseS)
              : (midY - cur.y) / cur.scale,
          };
          return;
        }

        const scaleRatio = dist / gestureRef.current.startDist;
        const nextScale = Math.max(
          effectiveMinScale,
          Math.min(effectiveMaxScale, gestureRef.current.startScale * scaleRatio)
        );

        if (scrollableMode) {
          scaleRef.current = nextScale;
          transformRef.current = { ...transformRef.current, scale: nextScale };
          setCurrentScale(nextScale);
          onScaleChangeRef.current?.(nextScale);
          const nextSL = Math.max(0, gestureRef.current.worldMidX * nextScale - midX);
          const nextST = Math.max(0, gestureRef.current.worldMidY * nextScale - midY);
          vp.scrollLeft = nextSL;
          vp.scrollTop = nextST;
          return;
        }

        const nextX = midX - gestureRef.current.worldMidX * nextScale;
        const nextY = midY - gestureRef.current.worldMidY * nextScale;
        applyTransform(nextX, nextY, nextScale, false);
        return;
      }

      if (e.touches.length === 1 && gestureRef.current.mode === 'pan') {
        if (isDedicatedTouchElement(e.target)) {
          return;
        }
        const t = e.touches[0];
        const dx = t.clientX - gestureRef.current.startX;
        const dy = t.clientY - gestureRef.current.startY;
        const distMoved = Math.hypot(dx, dy);

        if (!gestureRef.current.hasMovedPastTap && distMoved < 7) {
          return;
        }
        gestureRef.current.hasMovedPastTap = true;

        if (scrollableMode) {
          // Native overflow:auto handles smooth 2-way scrolling cleanly!
          return;
        }

        hasUserTransformedRef.current = true;
        e.preventDefault();

        const cur = transformRef.current;
        const bounds = getPanBounds(
          cur.scale,
          viewportSize.w,
          viewportSize.h,
          contentNaturalSize.w,
          contentNaturalSize.h
        );

        const isHorizontalCarouselGesture =
          pageCount > 1 &&
          Boolean(onChangePage) &&
          Math.abs(dx) > Math.abs(dy) * 1.45 &&
          ((dx < 0 && gestureRef.current.wasAtRightEdge && activePageIndex < pageCount - 1) ||
            (dx > 0 && gestureRef.current.wasAtLeftEdge && activePageIndex > 0));

        if (isHorizontalCarouselGesture && bounds.scaledW <= viewportSize.w + 24) {
          const damped = Math.max(-110, Math.min(110, dx * 0.45));
          setSwipeOffsetX(damped);
          applyTransform(
            gestureRef.current.startPanX,
            gestureRef.current.startPanY + dy,
            cur.scale,
            false
          );
        } else {
          setSwipeOffsetX(0);
          applyTransform(
            gestureRef.current.startPanX + dx,
            gestureRef.current.startPanY + dy,
            cur.scale,
            false
          );
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (gestureRef.current.mode === 'pinch') {
        if (e.touches.length === 1) {
          if (scrollableMode || isDedicatedTouchElement(e.target)) {
            gestureRef.current.mode = 'none';
            setSwipeOffsetX(0);
            return;
          }
          const t = e.touches[0];
          const cur = transformRef.current;
          gestureRef.current = {
            ...gestureRef.current,
            mode: 'pan',
            startX: t.clientX,
            startY: t.clientY,
            startTime: Date.now(),
            startPanX: cur.x,
            startPanY: cur.y,
            hasMovedPastTap: true,
          };
          return;
        }
        if (
          enableDoubleTapReset &&
          e.touches.length === 0 &&
          twoFingerTapRef.current.active &&
          !twoFingerTapRef.current.moved &&
          Date.now() - twoFingerTapRef.current.startTime < 280
        ) {
          const now = Date.now();
          if (now - lastTwoFingerTapTimeRef.current < 400) {
            lastTwoFingerTapTimeRef.current = 0;
            twoFingerTapRef.current.active = false;
            gestureRef.current.mode = 'none';
            setSwipeOffsetX(0);
            resetViewTo100();
            return;
          }
          lastTwoFingerTapTimeRef.current = now;
        }
        twoFingerTapRef.current.active = false;
        gestureRef.current.mode = 'none';
        setSwipeOffsetX(0);
        return;
      }

      if (gestureRef.current.mode === 'pan') {
        const wasMoved = gestureRef.current.hasMovedPastTap;
        const lastTouch = e.changedTouches[0];

        if (
          enableDoubleTapReset &&
          !wasMoved &&
          e.touches.length === 0 &&
          lastTouch &&
          !isDedicatedTouchElement(e.target) &&
          Date.now() - gestureRef.current.startTime < 260
        ) {
          const now = Date.now();
          const prev = lastSingleTapRef.current;
          if (
            prev &&
            now - prev.time < 340 &&
            Math.hypot(lastTouch.clientX - prev.x, lastTouch.clientY - prev.y) < 26
          ) {
            lastSingleTapRef.current = null;
            gestureRef.current.mode = 'none';
            setSwipeOffsetX(0);
            resetViewTo100();
            return;
          }
          lastSingleTapRef.current = {
            time: now,
            x: lastTouch.clientX,
            y: lastTouch.clientY,
          };
        }

        if (wasMoved && lastTouch && pageCount > 1 && onChangePage) {
          const dx = lastTouch.clientX - gestureRef.current.startX;
          const dy = lastTouch.clientY - gestureRef.current.startY;
          const elapsed = Math.max(1, Date.now() - gestureRef.current.startTime);
          const velocityX = Math.abs(dx) / elapsed;
          const horizontalDominant = Math.abs(dx) > Math.abs(dy) * 1.4;
          const passedThreshold = Math.abs(dx) > 58 || (Math.abs(dx) > 34 && velocityX > 0.35);
          const didNativeHorizontalScroll =
            scrollableMode && Math.abs(vp.scrollLeft - gestureRef.current.startPanX) > 10;

          if (!didNativeHorizontalScroll && horizontalDominant && passedThreshold) {
            if (
              dx < 0 &&
              gestureRef.current.wasAtRightEdge &&
              activePageIndex < pageCount - 1
            ) {
              setSwipeOffsetX(0);
              gestureRef.current.mode = 'none';
              onChangePage(activePageIndex + 1);
              return;
            }
            if (
              dx > 0 &&
              gestureRef.current.wasAtLeftEdge &&
              activePageIndex > 0
            ) {
              setSwipeOffsetX(0);
              gestureRef.current.mode = 'none';
              onChangePage(activePageIndex - 1);
              return;
            }
          }
        }
      }

      setSwipeOffsetX(0);
      if (e.touches.length === 0) {
        gestureRef.current.mode = 'none';
        twoFingerTapRef.current.active = false;
      }
    };

    vp.addEventListener('touchstart', handleTouchStart, { passive: false });
    vp.addEventListener('touchmove', handleTouchMove, { passive: false });
    vp.addEventListener('touchend', handleTouchEnd, { passive: true });
    vp.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      vp.removeEventListener('touchstart', handleTouchStart);
      vp.removeEventListener('touchmove', handleTouchMove);
      vp.removeEventListener('touchend', handleTouchEnd);
      vp.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [
    scrollableMode,
    applyTransform,
    getPanBounds,
    resetViewTo100,
    effectiveMinScale,
    effectiveMaxScale,
    enableDoubleTapReset,
    viewportSize,
    contentNaturalSize,
    pageCount,
    activePageIndex,
    onChangePage,
  ]);

  // Desktop mouse drag panning (when dragging background or middle-mouse button)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const isMiddle = e.button === 1;
    if (!isMiddle && e.button !== 0) return;

    if (
      !isMiddle &&
      target?.closest(
        'input, textarea, select, button, [contenteditable="true"], canvas.touch-none, [data-photo-overlay="true"], [data-shape-box="true"], [data-textart-box="true"], [data-bentang-ve="true"], [data-bentang-taip-teks="true"], [data-ve-handle], [data-ta-handle], [data-no-pan="true"]'
      )
    ) {
      return;
    }

    const vp = viewportRef.current;
    if (isMiddle) e.preventDefault();
    const cur = transformRef.current;
    gestureRef.current = {
      ...gestureRef.current,
      mode: 'mouse-pan',
      startX: e.clientX,
      startY: e.clientY,
      startPanX: scrollableMode && vp ? vp.scrollLeft : cur.x,
      startPanY: scrollableMode && vp ? vp.scrollTop : cur.y,
      hasMovedPastTap: false,
    };

    const handleWinMove = (ev: MouseEvent) => {
      if (gestureRef.current.mode !== 'mouse-pan') return;
      const dx = ev.clientX - gestureRef.current.startX;
      const dy = ev.clientY - gestureRef.current.startY;
      if (!gestureRef.current.hasMovedPastTap && Math.hypot(dx, dy) < 4) return;
      gestureRef.current.hasMovedPastTap = true;
      if (scrollableMode && viewportRef.current) {
        viewportRef.current.scrollLeft = Math.max(0, gestureRef.current.startPanX - dx);
        viewportRef.current.scrollTop = Math.max(0, gestureRef.current.startPanY - dy);
        return;
      }
      hasUserTransformedRef.current = true;
      applyTransform(
        gestureRef.current.startPanX + dx,
        gestureRef.current.startPanY + dy,
        transformRef.current.scale,
        false
      );
    };

    const handleWinUp = () => {
      gestureRef.current.mode = 'none';
      window.removeEventListener('mousemove', handleWinMove);
      window.removeEventListener('mouseup', handleWinUp);
    };

    window.addEventListener('mousemove', handleWinMove);
    window.addEventListener('mouseup', handleWinUp);
  };

  const resolvedZoomBtnPos =
    zoomResetPosition || (scrollableMode ? 'bottom-left' : 'bottom-right');
  const isNearFit = Math.abs(currentScale - fitScaleRef.current) < 0.025;
  const scaledW = Math.max(1, Math.round(minContentWidth * currentScale));
  const scaledH = Math.max(1, Math.round(minContentHeight * currentScale));

  return (
    <div
      className={`relative rounded-2xl border border-indigo-200/80 bg-[#EEF2FF]/70 shadow-[0_8px_24px_rgba(30,41,59,0.06)] ${
        scrollableMode ? 'overflow-visible' : 'overflow-hidden'
      } select-none ${className}`}
    >
      {scrollableMode ? (
        /* Native 2-Way Scrollable & Pinch-to-Zoom Canvas Viewport (PDF-style smooth scrolling + breathing room) */
        <div
          ref={viewportRef}
          onMouseDown={handleMouseDown}
          onDoubleClick={(e) => {
            if (!enableDoubleTapReset) return;
            const target = e.target as HTMLElement | null;
            if (
              target?.closest(
                'canvas.touch-none, [data-photo-overlay="true"], [data-shape-box="true"], [data-textart-box="true"], [data-arrow-box="true"], [data-bentang-ve="true"], [data-bentang-taip-teks="true"], [data-ve-handle], [data-ta-handle], [data-lembar-img-id], [data-surat-img="true"], img, [data-no-pan="true"], input, textarea, select, button'
              )
            ) {
              return;
            }
            resetViewTo100();
          }}
          style={{ touchAction: 'pan-x pan-y', overscrollBehavior: 'contain' }}
          className={`pejabat-scroll-viewport canvas-viewport relative ${
            viewportClassName || 'h-[66vh] sm:h-[74vh] min-h-[400px]'
          } w-full overflow-auto overscroll-contain bg-gradient-to-br from-[#EDF2FF] via-[#F8FAFF] to-[#FCE7F3]/50 select-text block print:static print:h-auto print:overflow-visible print:bg-white print:p-0 ${
            breathingClassName || 'p-6 pb-24 pr-16 sm:p-10'
          }`}
        >
          {/* Scaled Sizer Box (margin: 0 auto centers when smaller than viewport and allows full left-to-right scrolling when zoomed!) */}
          <div
            className="pejabat-scroll-sizer print:static print:w-full print:h-auto print:m-0 print:overflow-visible"
            style={{
              width: `${scaledW}px`,
              height: `${scaledH}px`,
              margin: '0 auto',
              position: 'relative',
              overflow: 'visible',
            }}
          >
            <div
              ref={contentRef}
              className={`pejabat-scroll-content will-change-transform origin-top-left print:static print:w-full print:min-h-0 print:p-0 print:overflow-visible ${contentClassName}`}
              style={{
                width: `${minContentWidth}px`,
                minHeight: `${minContentHeight}px`,
                transform: `scale(${currentScale})`,
                transformOrigin: 'top left',
                position: 'relative',
                overflow: 'visible',
              }}
            >
              {children}
            </div>
          </div>
        </div>
      ) : (
        /* Transform-Based Canvas Viewport (Preserved for Surat) */
        <div
          ref={viewportRef}
          onMouseDown={handleMouseDown}
          onDoubleClick={(e) => {
            if (!enableDoubleTapReset) return;
            const target = e.target as HTMLElement | null;
            if (
              target?.closest(
                'canvas.touch-none, [data-photo-overlay="true"], [data-shape-box="true"], [data-textart-box="true"], [data-arrow-box="true"], [data-bentang-ve="true"], [data-bentang-taip-teks="true"], [data-ve-handle], [data-ta-handle], [data-lembar-img-id], [data-surat-img="true"], img, [data-no-pan="true"], input, textarea, select, button'
              )
            ) {
              return;
            }
            resetViewTo100();
          }}
          onScroll={() => {
            if (viewportRef.current) {
              if (viewportRef.current.scrollTop !== 0) viewportRef.current.scrollTop = 0;
              if (viewportRef.current.scrollLeft !== 0) viewportRef.current.scrollLeft = 0;
            }
          }}
          style={{ touchAction: 'none', overscrollBehavior: 'none' }}
          className={`pejabat-scroll-viewport canvas-viewport touch-none overscroll-none relative ${
            viewportClassName || 'h-[58vh] sm:h-[64vh] min-h-[390px]'
          } w-full overflow-hidden bg-gradient-to-br from-[#EDF2FF] via-[#F8FAFF] to-[#FCE7F3]/50 select-text print:static print:h-auto print:overflow-visible print:bg-white`}
        >
          <div
            ref={contentRef}
            className={`pejabat-scroll-content will-change-transform origin-top-left print:static print:w-full print:min-w-0 print:min-h-0 print:p-0 print:overflow-visible ${contentClassName}`}
            style={{
              transform: `translate3d(${transformRef.current.x}px, ${transformRef.current.y}px, 0) scale(${transformRef.current.scale})`,
              transformOrigin: '0 0',
              minWidth: `${minContentWidth}px`,
              minHeight: `${minContentHeight}px`,
            }}
          >
            <div
              className="pejabat-scroll-carousel print:static print:w-full"
              style={
                swipeOffsetX !== 0
                  ? {
                      transform: `translateX(${swipeOffsetX}px)`,
                      transition: 'none',
                    }
                  : {
                      transform: 'translateX(0px)',
                      transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }
              }
            >
              {children}
            </div>
          </div>
        </div>
      )}

      {/* Unified Non-Overlapping Bottom Overlay Bar (Fit / 100% Pill + Slide/Page Navigation Pill) */}
      {(() => {
        const shouldShowZoomBtn =
          showZoomResetButton &&
          (scrollableMode
            ? Math.abs(currentScale - 1) > 0.01 || !isNearFit
            : Math.abs(currentScale - 1) > 0.01);
        const shouldShowPageNav = pageCount > 1 && Boolean(onChangePage);
        if (!shouldShowZoomBtn && !shouldShowPageNav) return null;

        const zoomButtonNode = shouldShowZoomBtn ? (
          <button
            type="button"
            data-no-pan="true"
            onClick={(e) => {
              e.stopPropagation();
              resetViewTo100();
            }}
            title={
              scrollableMode && !isNearFit
                ? 'Sesuaikan kanvas mengikut skrin (Fit)'
                : 'Kembalikan paparan kanvas ke saiz asal (100%)'
            }
            className="pointer-events-auto shrink-0 flex items-center gap-1 sm:gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#040D54]/85 hover:bg-[#040D54] active:scale-95 text-white text-[10px] sm:text-[11px] font-bold shadow-[0_4px_14px_rgba(4,13,84,0.3)] border border-white/25 backdrop-blur-sm transition-all cursor-pointer touch-manipulation"
          >
            <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>{scrollableMode ? (isNearFit ? '100%' : 'Fit') : 'Fit / 100%'}</span>
            <span className="text-[10px] font-mono text-indigo-200 tabular-nums">
              {Math.round(currentScale * 100)}%
            </span>
          </button>
        ) : null;

        return (
          <div
            data-no-pan="true"
            className={`print:hidden absolute bottom-2.5 inset-x-2.5 z-30 flex items-center gap-1.5 sm:gap-2 pointer-events-none ${
              scrollableMode ? 'pr-16 md:pr-0' : ''
            }`}
          >
            {resolvedZoomBtnPos === 'bottom-left' && zoomButtonNode}

            {shouldShowPageNav && onChangePage && (
              <div
                data-no-pan="true"
                className="pointer-events-auto shrink-0 mx-auto flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#040D54]/80 backdrop-blur-md text-white px-2 sm:px-2.5 py-1 shadow-[0_6px_18px_rgba(4,13,84,0.28)] border border-white/20"
              >
                <button
                  type="button"
                  disabled={activePageIndex <= 0}
                  onClick={() => onChangePage(Math.max(0, activePageIndex - 1))}
                  aria-label={`${pageLabelPrefix} Sebelumnya`}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center hover:bg-white/20 disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <span className="text-[10px] sm:text-[11px] font-mono font-bold px-0.5 sm:px-1 whitespace-nowrap">
                  {pageLabelPrefix} {activePageIndex + 1}/{pageCount}
                </span>

                {pageCount <= 8 && (
                  <div className="hidden sm:flex items-center gap-1 px-0.5">
                    {Array.from({ length: pageCount }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onChangePage(idx)}
                        aria-label={`Pergi ke ${pageLabelPrefix} ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === activePageIndex
                            ? 'w-4 bg-white'
                            : 'w-1.5 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={activePageIndex >= pageCount - 1}
                  onClick={() =>
                    onChangePage(Math.min(pageCount - 1, activePageIndex + 1))
                  }
                  aria-label={`${pageLabelPrefix} Seterusnya`}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center hover:bg-white/20 disabled:opacity-35 cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {resolvedZoomBtnPos === 'bottom-right' && (
              <div className="ml-auto shrink-0">{zoomButtonNode}</div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
