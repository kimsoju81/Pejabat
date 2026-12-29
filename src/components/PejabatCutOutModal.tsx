import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Move,
  Wand2,
  Paintbrush,
  Contrast,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  X,
  Eraser,
  PlusCircle,
} from 'lucide-react';
import {
  PEJABAT_TOOL_THEMES,
  PejabatToolThemeVariant,
} from '../utils/pejabatToolThemes';
import {
  clampCanvasDimensions,
  isLowMemoryDevice,
  loadCorsSafeCanvasImage,
  releaseCanvas,
  safeCanvasToDataUrl,
} from '../utils/imageOperations';

export interface PejabatCutOutResult {
  dataUrl: string;
  /** Optional full-resolution PNG alpha mask so Video/Image clips can resume Cut Out or Pulih later */
  maskDataUrl?: string;
  width: number;
  height: number;
  trimmed: boolean;
  /** Offset of trimmed crop relative to original image (in source px) */
  trimOffsetX: number;
  trimOffsetY: number;
  originalWidth: number;
  originalHeight: number;
}

export interface PejabatCutOutModalProps {
  isOpen: boolean;
  sourceDataUrl: string;
  targetLabel?: string;
  themeVariant?: PejabatToolThemeVariant;
  initialMaskDataUrl?: string;
  onCancel: () => void;
  onApply: (result: PejabatCutOutResult) => void;
}

type CutOutTool = 'pan' | 'wand' | 'brush';

const MAX_UNDO_STEPS = 25;

export const PejabatCutOutModal: React.FC<PejabatCutOutModalProps> = ({
  isOpen,
  sourceDataUrl,
  targetLabel = 'Imej Aktif',
  themeVariant = 'lukis',
  initialMaskDataUrl,
  onCancel,
  onApply,
}) => {
  const theme = PEJABAT_TOOL_THEMES[themeVariant];
  // Baris Atas: Kotak semak pilihan (lalai aktif/ditanda)
  const [antiAlias, setAntiAlias] = useState<boolean>(true);
  const [trimTransparent, setTrimTransparent] = useState<boolean>(true);

  // Baris Bawah: 6 alat Cut Out
  const [activeTool, setActiveTool] = useState<CutOutTool>('wand');
  const [wandTolerance, setWandTolerance] = useState<number>(36);
  const [wandAction, setWandAction] = useState<'erase' | 'keep'>('erase');
  const [brushSize, setBrushSize] = useState<number>(28);
  const [brushAction, setBrushAction] = useState<'erase' | 'keep'>('erase');

  // Viewport pan & zoom
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Klik kawasan warna dengan Magic Wand atau lukis dengan Berus Potongan.'
  );

  // Internal Undo/Redo stacks storing Uint8ClampedArray mask alpha channel
  const undoStackRef = useRef<Uint8Array[]>([]);
  const redoStackRef = useRef<Uint8Array[]>([]);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  // Offscreen source image & non-destructive alpha mask
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sourcePixelsRef = useRef<Uint8ClampedArray | null>(null);
  const maskAlphaRef = useRef<Uint8Array | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Pointer interaction refs
  const isPointerDownRef = useRef<boolean>(false);
  const lastPanPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastBrushPosRef = useRef<{ x: number; y: number } | null>(null);
  const strokeDidModifyRef = useRef<boolean>(false);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  }, []);

  // Render composited preview (source RGB * maskAlpha) onto visible canvas
  const renderPreview = useCallback(() => {
    const display = displayCanvasRef.current;
    const srcPixels = sourcePixelsRef.current;
    const mask = maskAlphaRef.current;
    const srcCanvas = sourceCanvasRef.current;
    if (!display || !srcPixels || !mask || !srcCanvas) return;

    const w = srcCanvas.width;
    const h = srcCanvas.height;
    if (display.width !== w || display.height !== h) {
      display.width = w;
      display.height = h;
    }
    const ctx = display.getContext('2d');
    if (!ctx) return;

    const out = ctx.createImageData(w, h);
    const outData = out.data;
    const total = w * h;
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      outData[idx] = srcPixels[idx];
      outData[idx + 1] = srcPixels[idx + 1];
      outData[idx + 2] = srcPixels[idx + 2];
      // Combine original alpha with non-destructive mask alpha
      outData[idx + 3] = Math.round((srcPixels[idx + 3] * mask[i]) / 255);
    }
    ctx.putImageData(out, 0, 0);
  }, []);

  // Load source image into offscreen canvas & initialize mask (all 255 = fully kept)
  useEffect(() => {
    if (!isOpen || !sourceDataUrl) {
      releaseCanvas(sourceCanvasRef.current);
      sourceCanvasRef.current = null;
      sourcePixelsRef.current = null;
      maskAlphaRef.current = null;
      undoStackRef.current = [];
      redoStackRef.current = [];
      return;
    }

    let cancelled = false;
    setIsLoaded(false);
    setLoadError(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    undoStackRef.current = [];
    redoStackRef.current = [];
    syncHistoryFlags();

    void loadCorsSafeCanvasImage(sourceDataUrl).then((img) => {
      if (cancelled) return;
      if (!img) {
        setLoadError('Gagal memuatkan imej untuk Cut Out.');
        return;
      }
      const rawW = Math.max(1, img.naturalWidth || img.width || 640);
      const rawH = Math.max(1, img.naturalHeight || img.height || 480);
      const lowMem = isLowMemoryDevice();
      const clamped = clampCanvasDimensions(
        rawW,
        rawH,
        lowMem ? 1280 : 1920,
        lowMem ? 1_650_000 : 3_600_000
      );
      const w = clamped.width;
      const h = clamped.height;

      const srcCanvas = document.createElement('canvas');
      srcCanvas.width = w;
      srcCanvas.height = h;
      const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        releaseCanvas(srcCanvas);
        setLoadError('Gagal memulakan kanvas Cut Out.');
        return;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);

      let imgData: ImageData;
      try {
        imgData = ctx.getImageData(0, 0, w, h);
      } catch {
        releaseCanvas(srcCanvas);
        setLoadError('Imej tidak dapat dibaca kerana sekatan keselamatan pelayar.');
        return;
      }

      const finishLoad = (loadedMask: Uint8Array) => {
        if (cancelled) return;
        releaseCanvas(sourceCanvasRef.current);
        sourceCanvasRef.current = srcCanvas;
        sourcePixelsRef.current = new Uint8ClampedArray(imgData.data);
        maskAlphaRef.current = loadedMask;

        setImgSize({ w, h });
        setIsLoaded(true);
        setStatusMessage(
          initialMaskDataUrl
            ? 'Topeng Cut Out terdahulu dimuatkan — sambung menyunting atau guna Pulih.'
            : 'Klik kawasan warna dengan Magic Wand atau lukis dengan Berus Potongan.'
        );
        requestAnimationFrame(() => renderPreview());
      };

      const initialMask = new Uint8Array(w * h);
      initialMask.fill(255);

      if (initialMaskDataUrl) {
        void loadCorsSafeCanvasImage(initialMaskDataUrl).then((maskImg) => {
          if (cancelled) return;
          if (maskImg) {
            const mCanvas = document.createElement('canvas');
            mCanvas.width = w;
            mCanvas.height = h;
            try {
              const mCtx = mCanvas.getContext('2d', { willReadFrequently: true });
              if (mCtx) {
                mCtx.clearRect(0, 0, w, h);
                mCtx.drawImage(maskImg, 0, 0, w, h);
                const mData = mCtx.getImageData(0, 0, w, h).data;
                for (let i = 0; i < w * h; i++) {
                  initialMask[i] = mData[i * 4 + 3];
                }
              }
            } catch {
              // Keep full opaque mask if mask decode fails
            } finally {
              releaseCanvas(mCanvas);
            }
          }
          finishLoad(initialMask);
        });
      } else {
        finishLoad(initialMask);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, sourceDataUrl, initialMaskDataUrl, renderPreview, syncHistoryFlags]);

  // Ensure preview draws once canvas element mounts after isLoaded flips true
  useEffect(() => {
    if (isLoaded) {
      renderPreview();
    }
  }, [isLoaded, renderPreview]);

  const pushMaskUndoSnapshot = useCallback(() => {
    const mask = maskAlphaRef.current;
    if (!mask) return;
    undoStackRef.current.push(new Uint8Array(mask));
    if (undoStackRef.current.length > MAX_UNDO_STEPS) {
      undoStackRef.current.shift();
    }
    redoStackRef.current = [];
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleUndo = useCallback(() => {
    const mask = maskAlphaRef.current;
    if (!mask || undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current.pop()!;
    redoStackRef.current.push(new Uint8Array(mask));
    maskAlphaRef.current = prev;
    syncHistoryFlags();
    renderPreview();
    setStatusMessage('Langkah Cut Out dibatalkan (Undo).');
  }, [renderPreview, syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    const mask = maskAlphaRef.current;
    if (!mask || redoStackRef.current.length === 0) return;
    const next = redoStackRef.current.pop()!;
    undoStackRef.current.push(new Uint8Array(mask));
    maskAlphaRef.current = next;
    syncHistoryFlags();
    renderPreview();
    setStatusMessage('Langkah Cut Out diulangi (Redo).');
  }, [renderPreview, syncHistoryFlags]);

  const handleInvertMask = useCallback(() => {
    const mask = maskAlphaRef.current;
    if (!mask) return;
    pushMaskUndoSnapshot();
    for (let i = 0; i < mask.length; i++) {
      mask[i] = 255 - mask[i];
    }
    renderPreview();
    setStatusMessage('Topeng potongan telah disongsangkan (Invert Mask).');
  }, [pushMaskUndoSnapshot, renderPreview]);

  const handleResetMask = useCallback(() => {
    const mask = maskAlphaRef.current;
    if (!mask) return;
    pushMaskUndoSnapshot();
    mask.fill(255);
    renderPreview();
    setStatusMessage('Semua potongan telah diset semula kepada imej asal.');
  }, [pushMaskUndoSnapshot, renderPreview]);

  // Convert client pointer coordinates to image pixel coordinates
  const clientToImageCoords = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } | null => {
      const display = displayCanvasRef.current;
      if (!display) return null;
      const rect = display.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const x = ((clientX - rect.left) / rect.width) * display.width;
      const y = ((clientY - rect.top) / rect.height) * display.height;
      return { x, y };
    },
    []
  );

  // Magic Wand flood-fill with optional Anti-alias smooth edge feathering
  const applyMagicWandAt = useCallback(
    (startX: number, startY: number) => {
      const srcCanvas = sourceCanvasRef.current;
      const srcPixels = sourcePixelsRef.current;
      const mask = maskAlphaRef.current;
      if (!srcCanvas || !srcPixels || !mask) return;

      const w = srcCanvas.width;
      const h = srcCanvas.height;
      const sx = Math.floor(startX);
      const sy = Math.floor(startY);
      if (sx < 0 || sx >= w || sy < 0 || sy >= h) return;

      pushMaskUndoSnapshot();

      const seedOffset = (sy * w + sx) * 4;
      const sr = srcPixels[seedOffset];
      const sg = srcPixels[seedOffset + 1];
      const sb = srcPixels[seedOffset + 2];

      const tol = Math.max(1, wandTolerance);
      // Euclidean RGB distance threshold (scaled to 0..441 range cleanly)
      const maxDist = tol * 2.15;
      const maxDistSq = maxDist * maxDist;
      const featherBand = antiAlias ? Math.max(14, maxDist * 0.25) : 0;
      const outerMaxDist = maxDist + featherBand;
      const outerMaxDistSq = outerMaxDist * outerMaxDist;

      const visited = new Uint8Array(w * h);
      const selected = new Uint8Array(w * h); // 1 = core match, 2 = feather edge
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const seedIdx = sy * w + sx;
      visited[seedIdx] = 1;
      selected[seedIdx] = 1;
      queue[tail++] = seedIdx;

      let modifiedCount = 0;

      while (head < tail) {
        const curr = queue[head++];
        const cx = curr % w;
        const cy = (curr - cx) / w;

        const targetAlpha = wandAction === 'erase' ? 0 : 255;
        if (mask[curr] !== targetAlpha) {
          mask[curr] = targetAlpha;
          modifiedCount++;
        }

        // 4-connected neighbors
        const neighbors = [
          cx > 0 ? curr - 1 : -1,
          cx < w - 1 ? curr + 1 : -1,
          cy > 0 ? curr - w : -1,
          cy < h - 1 ? curr + w : -1,
        ];

        for (let k = 0; k < 4; k++) {
          const nIdx = neighbors[k];
          if (nIdx < 0 || visited[nIdx]) continue;
          visited[nIdx] = 1;

          const p = nIdx * 4;
          const dr = srcPixels[p] - sr;
          const dg = srcPixels[p + 1] - sg;
          const db = srcPixels[p + 2] - sb;
          const distSq = dr * dr + dg * dg + db * db;

          if (distSq <= maxDistSq) {
            selected[nIdx] = 1;
            queue[tail++] = nIdx;
          } else if (antiAlias && distSq <= outerMaxDistSq) {
            // Soft anti-aliased edge transition right along the boundary
            selected[nIdx] = 2;
            const dist = Math.sqrt(distSq);
            const t = Math.min(1, Math.max(0, (dist - maxDist) / featherBand));
            if (wandAction === 'erase') {
              const softened = Math.round(mask[nIdx] * t);
              if (softened < mask[nIdx]) {
                mask[nIdx] = softened;
                modifiedCount++;
              }
            } else {
              const softened = Math.round(mask[nIdx] + (255 - mask[nIdx]) * (1 - t));
              if (softened > mask[nIdx]) {
                mask[nIdx] = softened;
                modifiedCount++;
              }
            }
          }
        }
      }

      // Extra 1-pass anti-alias smoothing strictly on 1px boundary ring
      if (antiAlias && modifiedCount > 0) {
        const snapshot = new Uint8Array(mask);
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (selected[idx] === 2) {
              const avg =
                (snapshot[idx] * 4 +
                  snapshot[idx - 1] +
                  snapshot[idx + 1] +
                  snapshot[idx - w] +
                  snapshot[idx + w]) /
                8;
              mask[idx] = Math.round(avg);
            }
          }
        }
      }

      renderPreview();
      setStatusMessage(
        wandAction === 'erase'
          ? `Magic Wand memadam ${modifiedCount.toLocaleString()} piksel (Toleransi ${wandTolerance}).`
          : `Magic Wand memulihkan ${modifiedCount.toLocaleString()} piksel.`
      );
    },
    [antiAlias, pushMaskUndoSnapshot, renderPreview, wandAction, wandTolerance]
  );

  // Brush Mask stroke dab (with optional smooth anti-alias falloff)
  const paintBrushDab = useCallback(
    (cx: number, cy: number) => {
      const srcCanvas = sourceCanvasRef.current;
      const mask = maskAlphaRef.current;
      if (!srcCanvas || !mask) return;

      const w = srcCanvas.width;
      const h = srcCanvas.height;
      const radius = Math.max(2, brushSize / 2);
      const innerR = antiAlias ? radius * 0.72 : radius;

      const minX = Math.max(0, Math.floor(cx - radius - 1));
      const maxX = Math.min(w - 1, Math.ceil(cx + radius + 1));
      const minY = Math.max(0, Math.floor(cy - radius - 1));
      const maxY = Math.min(h - 1, Math.ceil(cy + radius + 1));

      for (let y = minY; y <= maxY; y++) {
        const dy = y - cy;
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > radius) continue;

          const idx = y * w + x;
          let strength = 1;
          if (antiAlias && dist > innerR) {
            strength = Math.max(0, 1 - (dist - innerR) / Math.max(0.5, radius - innerR));
          }

          if (brushAction === 'erase') {
            const target = Math.round(mask[idx] * (1 - strength));
            if (target < mask[idx]) {
              mask[idx] = target;
              strokeDidModifyRef.current = true;
            }
          } else {
            const target = Math.round(mask[idx] + (255 - mask[idx]) * strength);
            if (target > mask[idx]) {
              mask[idx] = target;
              strokeDidModifyRef.current = true;
            }
          }
        }
      }
    },
    [antiAlias, brushAction, brushSize]
  );

  const paintBrushLine = useCallback(
    (from: { x: number; y: number }, to: { x: number; y: number }) => {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = Math.hypot(dx, dy);
      const step = Math.max(1.5, brushSize * 0.22);
      const steps = Math.max(1, Math.ceil(dist / step));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        paintBrushDab(from.x + dx * t, from.y + dy * t);
      }
      renderPreview();
    },
    [brushSize, paintBrushDab, renderPreview]
  );

  // Pointer event handlers on stage
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isLoaded) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    isPointerDownRef.current = true;

    if (activeTool === 'pan') {
      lastPanPosRef.current = { x: e.clientX, y: e.clientY };
      return;
    }

    const pt = clientToImageCoords(e.clientX, e.clientY);
    if (!pt) return;

    if (activeTool === 'wand') {
      applyMagicWandAt(pt.x, pt.y);
      isPointerDownRef.current = false;
      return;
    }

    if (activeTool === 'brush') {
      pushMaskUndoSnapshot();
      strokeDidModifyRef.current = false;
      lastBrushPosRef.current = pt;
      paintBrushDab(pt.x, pt.y);
      renderPreview();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || !isLoaded) return;
    e.preventDefault();

    if (activeTool === 'pan' && lastPanPosRef.current) {
      const dx = e.clientX - lastPanPosRef.current.x;
      const dy = e.clientY - lastPanPosRef.current.y;
      lastPanPosRef.current = { x: e.clientX, y: e.clientY };
      setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      return;
    }

    if (activeTool === 'brush') {
      const pt = clientToImageCoords(e.clientX, e.clientY);
      if (!pt) return;
      if (lastBrushPosRef.current) {
        paintBrushLine(lastBrushPosRef.current, pt);
      } else {
        paintBrushDab(pt.x, pt.y);
        renderPreview();
      }
      lastBrushPosRef.current = pt;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (isPointerDownRef.current && activeTool === 'brush' && strokeDidModifyRef.current) {
      setStatusMessage(
        brushAction === 'erase'
          ? 'Berus Potongan memadam kawasan mask.'
          : 'Berus Potongan mengekalkan kawasan mask.'
      );
    }
    isPointerDownRef.current = false;
    lastPanPosRef.current = null;
    lastBrushPosRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!isLoaded) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setZoom((z) => Math.max(0.25, Math.min(4, Number((z + delta).toFixed(2)))));
  };

  // Apply final Cut Out (with optional Trim transparent pixels)
  const handleConfirmApply = () => {
    const srcCanvas = sourceCanvasRef.current;
    const srcPixels = sourcePixelsRef.current;
    const mask = maskAlphaRef.current;
    if (!srcCanvas || !srcPixels || !mask) return;

    const w = srcCanvas.width;
    const h = srcCanvas.height;

    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = w;
    fullCanvas.height = h;
    const fCtx = fullCanvas.getContext('2d');
    if (!fCtx) return;

    const out = fCtx.createImageData(w, h);
    const outData = out.data;

    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const p = i * 4;
        const alpha = Math.round((srcPixels[p + 3] * mask[i]) / 255);
        outData[p] = srcPixels[p];
        outData[p + 1] = srcPixels[p + 1];
        outData[p + 2] = srcPixels[p + 2];
        outData[p + 3] = alpha;

        if (alpha > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    fCtx.putImageData(out, 0, 0);

    // Build portable full-resolution alpha mask PNG (for Video live compositing & resumable editing)
    let maskDataUrl: string | undefined;
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = w;
    maskCanvas.height = h;
    try {
      const mCtx = maskCanvas.getContext('2d');
      if (mCtx) {
        const mOut = mCtx.createImageData(w, h);
        const mData = mOut.data;
        for (let i = 0; i < w * h; i++) {
          const p = i * 4;
          mData[p] = 255;
          mData[p + 1] = 255;
          mData[p + 2] = 255;
          mData[p + 3] = mask[i];
        }
        mCtx.putImageData(mOut, 0, 0);
        maskDataUrl = safeCanvasToDataUrl(maskCanvas, 'image/png') || undefined;
      }
    } finally {
      releaseCanvas(maskCanvas);
    }

    try {
      // Optional Trim transparent pixels
      if (trimTransparent && maxX >= minX && maxY >= minY) {
        const trimW = Math.max(1, maxX - minX + 1);
        const trimH = Math.max(1, maxY - minY + 1);
        const trimmedCanvas = document.createElement('canvas');
        trimmedCanvas.width = trimW;
        trimmedCanvas.height = trimH;
        try {
          const tCtx = trimmedCanvas.getContext('2d');
          if (tCtx) {
            tCtx.drawImage(fullCanvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
            const trimUrl = safeCanvasToDataUrl(trimmedCanvas, 'image/png');
            if (trimUrl) {
              onApply({
                dataUrl: trimUrl,
                maskDataUrl,
                width: trimW,
                height: trimH,
                trimmed: true,
                trimOffsetX: minX,
                trimOffsetY: minY,
                originalWidth: w,
                originalHeight: h,
              });
              return;
            }
          }
        } finally {
          releaseCanvas(trimmedCanvas);
        }
      }

      const fullUrl = safeCanvasToDataUrl(fullCanvas, 'image/png');
      if (!fullUrl) return;
      onApply({
        dataUrl: fullUrl,
        maskDataUrl,
        width: w,
        height: h,
        trimmed: false,
        trimOffsetX: 0,
        trimOffsetY: 0,
        originalWidth: w,
        originalHeight: h,
      });
    } finally {
      releaseCanvas(fullCanvas);
    }
  };

  if (!isOpen) return null;

  const cursorClass =
    activeTool === 'pan'
      ? 'cursor-grab active:cursor-grabbing'
      : activeTool === 'wand'
      ? 'cursor-crosshair'
      : 'cursor-cell';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Cut Out Pejabat"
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
              Cut Out — Potong Imej / Latar Belakang
            </h2>
            <p className={`text-[11px] ${theme.subtitle} truncate`}>
              Sasaran: {targetLabel}
              {imgSize.w > 0 ? ` · ${imgSize.w} × ${imgSize.h} px` : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleResetMask}
              title="Set Semula Potongan"
              className={`min-h-[34px] px-2.5 py-1 ${theme.secondaryBtn} text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Set Semula</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Tutup Cut Out"
              className={`w-9 h-9 ${theme.closeBtn} flex items-center justify-center cursor-pointer transition-colors`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Non-Destructive Mask Canvas Viewport */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className={`relative flex-1 min-h-[260px] sm:min-h-[340px] ${theme.stage} overflow-hidden flex items-center justify-center select-none ${cursorClass}`}
          style={{ touchAction: 'none' }}
        >
          {loadError ? (
            <div className={`p-4 text-center text-sm font-bold ${theme.title}`}>
              {loadError}
            </div>
          ) : !isLoaded ? (
            <div className={`p-4 text-center text-sm font-bold ${theme.title}`}>
              Memuatkan imej ke lapisan topeng...
            </div>
          ) : (
            <div
              className={`relative shadow-lg ${theme.canvasFrameBorder}`}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
                backgroundImage:
                  themeVariant === 'layar'
                    ? 'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)'
                    : 'linear-gradient(45deg, #e2d5eb 25%, transparent 25%), linear-gradient(-45deg, #e2d5eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2d5eb 75%), linear-gradient(-45deg, transparent 75%, #e2d5eb 75%)',
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                backgroundColor: themeVariant === 'layar' ? '#f8fafc' : '#ffffff',
              }}
            >
              <canvas
                ref={displayCanvasRef}
                className="block max-w-[82vw] max-h-[46vh] sm:max-h-[50vh] w-auto h-auto object-contain pointer-events-none"
              />
            </div>
          )}
        </div>

        {/* Contextual Fine Controls for Active Tool */}
        <div
          className={`${theme.subBar} px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}
        >
          {activeTool === 'pan' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-bold ${theme.labelText}`}>Zum & Gerak:</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.2).toFixed(2))))}
                className={`min-h-[32px] px-2 ${theme.secondaryBtn} font-bold flex items-center gap-1 cursor-pointer transition-colors`}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-bold tabular-nums min-w-[46px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(4, Number((z + 0.2).toFixed(2))))}
                className={`min-h-[32px] px-2 ${theme.secondaryBtn} font-bold flex items-center gap-1 cursor-pointer transition-colors`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className={`min-h-[32px] px-2.5 ${theme.secondaryBtn} font-bold cursor-pointer transition-colors`}
              >
                100%
              </button>
            </div>
          )}

          {activeTool === 'wand' && (
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className={`flex items-center ${theme.segmentWrap} shrink-0`}>
                <button
                  type="button"
                  onClick={() => setWandAction('erase')}
                  className={`min-h-[32px] px-2.5 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                    wandAction === 'erase' ? theme.segmentActive : theme.segmentInactive
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Buang</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWandAction('keep')}
                  className={`min-h-[32px] px-2.5 text-xs font-bold flex items-center gap-1 ${theme.segmentDivider} cursor-pointer transition-colors ${
                    wandAction === 'keep' ? theme.segmentActive : theme.segmentInactive
                  }`}
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Pulih</span>
                </button>
              </div>
              <label className="flex items-center gap-2 flex-1 min-w-[170px] max-w-xs">
                <span className="font-bold whitespace-nowrap">Toleransi:</span>
                <input
                  type="range"
                  min={5}
                  max={120}
                  value={wandTolerance}
                  onChange={(e) => setWandTolerance(Number(e.target.value))}
                  className={`flex-1 ${theme.slider} cursor-pointer`}
                />
                <span className="font-bold tabular-nums w-8 text-right">{wandTolerance}</span>
              </label>
            </div>
          )}

          {activeTool === 'brush' && (
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className={`flex items-center ${theme.segmentWrap} shrink-0`}>
                <button
                  type="button"
                  onClick={() => setBrushAction('erase')}
                  className={`min-h-[32px] px-2.5 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                    brushAction === 'erase' ? theme.segmentActive : theme.segmentInactive
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Padam (Erase)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBrushAction('keep')}
                  className={`min-h-[32px] px-2.5 text-xs font-bold flex items-center gap-1 ${theme.segmentDivider} cursor-pointer transition-colors ${
                    brushAction === 'keep' ? theme.segmentActive : theme.segmentInactive
                  }`}
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Kekal (Keep)</span>
                </button>
              </div>
              <label className="flex items-center gap-2 flex-1 min-w-[170px] max-w-xs">
                <span className="font-bold whitespace-nowrap">Saiz Berus:</span>
                <input
                  type="range"
                  min={4}
                  max={80}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className={`flex-1 ${theme.slider} cursor-pointer`}
                />
                <span className="font-bold tabular-nums w-10 text-right">{brushSize}px</span>
              </label>
            </div>
          )}

          <span className={`text-[11px] ${theme.mutedText} truncate max-w-full sm:max-w-[260px]`}>
            {statusMessage}
          </span>
        </div>

        {/* TWO-ROW CUT OUT TOOLBAR (Mengikut Tema Warna Layer Lukis / Layar) */}
        <div className={`${theme.footerBar} px-3 sm:px-4 py-2.5 space-y-2.5 shrink-0`}>
          {/* Baris Atas: Kotak Semak Pilihan (Anti-alias & Trim transparent pixels) */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-2">
            <label
              className={`flex items-center gap-2 text-xs sm:text-sm font-bold ${theme.labelText} cursor-pointer select-none`}
            >
              <input
                type="checkbox"
                checked={antiAlias}
                onChange={(e) => setAntiAlias(e.target.checked)}
                className={`w-4 h-4 ${theme.checkbox} cursor-pointer`}
              />
              <span>Anti-alias</span>
            </label>

            <label
              className={`flex items-center gap-2 text-xs sm:text-sm font-bold ${theme.labelText} cursor-pointer select-none`}
            >
              <input
                type="checkbox"
                checked={trimTransparent}
                onChange={(e) => setTrimTransparent(e.target.checked)}
                className={`w-4 h-4 ${theme.checkbox} cursor-pointer`}
              />
              <span>Trim transparent pixels</span>
            </label>
          </div>

          {/* Baris Bawah: 6 Butang Ikon Alat Cut Out bersebelahan dalam satu baris */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2 w-full sm:w-auto">
              {/* 1) Pan / Gerak & Zum */}
              <button
                type="button"
                onClick={() => setActiveTool('pan')}
                aria-pressed={activeTool === 'pan'}
                title="Gerak & Zum (Pan / Zoom)"
                className={`min-h-[44px] min-w-[44px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  activeTool === 'pan' ? theme.toolActiveBtn : theme.toolInactiveBtn
                }`}
              >
                <Move className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none hidden sm:inline">
                  Gerak
                </span>
              </button>

              {/* 2) Magic Wand / Auto-Select */}
              <button
                type="button"
                onClick={() => setActiveTool('wand')}
                aria-pressed={activeTool === 'wand'}
                title="Magic Wand / Pilih Kawasan Warna Serupa"
                className={`min-h-[44px] min-w-[44px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  activeTool === 'wand' ? theme.toolActiveBtn : theme.toolInactiveBtn
                }`}
              >
                <Wand2 className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none hidden sm:inline">
                  Wand
                </span>
              </button>

              {/* 3) Berus Potongan / Mask Brush */}
              <button
                type="button"
                onClick={() => setActiveTool('brush')}
                aria-pressed={activeTool === 'brush'}
                title="Berus Potongan / Mask Brush"
                className={`min-h-[44px] min-w-[44px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  activeTool === 'brush' ? theme.toolActiveBtn : theme.toolInactiveBtn
                }`}
              >
                <Paintbrush className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none hidden sm:inline">
                  Berus
                </span>
              </button>

              {/* 4) Songsangkan / Invert Mask */}
              <button
                type="button"
                onClick={handleInvertMask}
                title="Songsangkan / Invert Mask"
                className={`min-h-[44px] min-w-[44px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${theme.toolInactiveBtn}`}
              >
                <Contrast className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none hidden sm:inline">
                  Songsang
                </span>
              </button>

              {/* 5) Undo */}
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                title="Undo langkah Cut Out"
                className={`min-h-[44px] min-w-[44px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  canUndo
                    ? `${theme.toolInactiveBtn} cursor-pointer`
                    : theme.toolDisabledBtn
                }`}
              >
                <Undo2 className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none hidden sm:inline">
                  Undo
                </span>
              </button>

              {/* 6) Redo */}
              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                title="Redo langkah Cut Out"
                className={`min-h-[44px] min-w-[44px] px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  canRedo
                    ? `${theme.toolInactiveBtn} cursor-pointer`
                    : theme.toolDisabledBtn
                }`}
              >
                <Redo2 className="w-5 h-5" />
                <span className="text-[10px] font-bold leading-none hidden sm:inline">
                  Redo
                </span>
              </button>
            </div>

            {/* Confirmation Buttons: Batal & Selesai / Apply Cut Out */}
            <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onCancel}
                className={`min-h-[44px] px-4 py-2 ${theme.secondaryBtn} text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors`}
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!isLoaded}
                onClick={handleConfirmApply}
                className={`min-h-[44px] px-4 py-2 ${theme.primaryBtn} disabled:opacity-45 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors`}
              >
                <Check className="w-4 h-4" />
                <span>Selesai / Apply Cut Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
