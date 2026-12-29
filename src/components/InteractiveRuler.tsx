import React, { useRef, useState } from 'react';
import { PageMargins } from '../types/pejabat';

export interface LiveResizeDimensionInfo {
  /** Label of element being resized (e.g., 'Gambar', 'Jadual', 'Kolum', 'Baris', 'Kotak Teks') */
  elementType?: string;
  /** Left & right edges as percentage (0..100) of the horizontal ruler / A4 page width */
  leftPct: number;
  rightPct: number;
  /** Top & bottom edges as percentage (0..100) of the vertical ruler / A4 page height */
  topPct: number;
  bottomPct: number;
  /** Current width & height in A4 page px */
  widthPx: number;
  heightPx: number;
  /** Optional delta width / delta height in px from start of resize */
  deltaWidthPx?: number;
  deltaHeightPx?: number;
  /** Coordinates relative to the canvas viewport container for rendering fine guide lines to the top/bottom horizontal ruler and left vertical ruler */
  guideBox?: {
    leftPx: number;
    rightPx: number;
    topPx: number;
    bottomPx: number;
  };
}

interface InteractiveRulerProps {
  margins: PageMargins;
  onChangeMargins: (next: PageMargins) => void;
  maxWidthClass?: string;
  labelPrefix?: string;
  activeColumnLetter?: string;
  activeColumnWidth?: number;
  onChangeActiveColumnWidth?: (nextWidthPx: number) => void;
  rowHeight?: number;
  onChangeRowHeight?: (nextHeightPx: number) => void;
  zoomScale?: number;
  onChangeZoomScale?: (nextZoom: number) => void;
  onAutoFitAllColumns?: () => void;
  visualOnly?: boolean;
  /** Total ruler width in mm (210 for portrait A4, 297 for landscape A4) */
  totalWidthMm?: number;
  /** First Line Indent in px */
  firstLineIndentPx?: number;
  onChangeFirstLineIndentPx?: (nextPx: number) => void;
  /** Hanging / Left Paragraph Indent in px */
  hangingIndentPx?: number;
  onChangeHangingIndentPx?: (nextPx: number) => void;
  /** Right Paragraph Indent in px */
  rightIndentPx?: number;
  onChangeRightIndentPx?: (nextPx: number) => void;
  /** Custom Tab Stops in mm from left edge */
  tabStopsMm?: number[];
  onChangeTabStopsMm?: (nextStopsMm: number[]) => void;
  /** Live resize dimension indicator state */
  liveResizeInfo?: LiveResizeDimensionInfo | null;
  /** Placement of the horizontal ruler ('top' | 'bottom') to offset live badge without overlapping indent markers */
  rulerPlacement?: 'top' | 'bottom';
}

const PX_PER_MM = 3.7795; // 96 DPI standard: 1mm ≈ 3.78px, 1cm ≈ 37.8px

const formatCmAndPx = (px: number, deltaPx?: number) => {
  const cm = (px / 37.795).toFixed(1);
  const roundedPx = Math.round(px);
  if (typeof deltaPx === 'number' && Math.round(deltaPx) !== 0) {
    const d = Math.round(deltaPx);
    const sign = d > 0 ? '+' : '';
    return `${cm} cm (${roundedPx}px | ${sign}${d}px)`;
  }
  return `${cm} cm (${roundedPx}px)`;
};

/**
 * Interactive Horizontal Margin, Indent, Tab Stop & Live Resize Dimension Ruler
 * Supports:
 * - Left (L) & Right (R) Margin handles
 * - First Line Indent (top triangle ▼), Hanging Indent (bottom triangle ▲), and Right Indent
 * - Interactive Tab Stops (click empty ruler track to add, drag to move, double-click or drag vertically off track to remove)
 * - Live Dimension Indicator (#0f1c30 navy badge with white text) during element resize without overlapping indent/tab controls
 */
export const InteractiveRuler: React.FC<InteractiveRulerProps> = ({
  margins,
  onChangeMargins,
  maxWidthClass = 'w-full',
  labelPrefix = 'Pembaris Halaman A4 (210mm)',
  activeColumnLetter,
  activeColumnWidth,
  onChangeActiveColumnWidth,
  rowHeight,
  onChangeRowHeight,
  zoomScale,
  onChangeZoomScale,
  onAutoFitAllColumns,
  visualOnly = false,
  totalWidthMm = 210,
  firstLineIndentPx = 0,
  onChangeFirstLineIndentPx,
  hangingIndentPx = 0,
  onChangeHangingIndentPx,
  rightIndentPx = 0,
  onChangeRightIndentPx,
  tabStopsMm: externalTabStopsMm,
  onChangeTabStopsMm,
  liveResizeInfo = null,
  rulerPlacement = 'bottom',
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [internalTabStops, setInternalTabStops] = useState<number[]>([35, 70, 105, 140]);
  const tabStops = externalTabStopsMm ?? internalTabStops;
  const setTabStops = (next: number[]) => {
    if (onChangeTabStopsMm) {
      onChangeTabStopsMm(next);
    } else {
      setInternalTabStops(next);
    }
  };

  const [draggingTarget, setDraggingTarget] = useState<
    | { type: 'left' }
    | { type: 'right' }
    | { type: 'firstLine' }
    | { type: 'hanging' }
    | { type: 'rightIndent' }
    | { type: 'tab'; index: number }
    | null
  >(null);

  const clampMargin = (val: number, min = 8, max = 65) =>
    Math.max(min, Math.min(max, Math.round(val)));

  const startDrag = (
    target:
      | { type: 'left' }
      | { type: 'right' }
      | { type: 'firstLine' }
      | { type: 'hanging' }
      | { type: 'rightIndent' }
      | { type: 'tab'; index: number },
    e: React.PointerEvent<HTMLElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
    setDraggingTarget(target);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!draggingTarget || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;

    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const mmFromLeft = Math.max(0, Math.min(totalWidthMm, (relX / rect.width) * totalWidthMm));

    if (draggingTarget.type === 'left') {
      const nextLeft = clampMargin(mmFromLeft, 8, 65);
      onChangeMargins({ ...margins, left: nextLeft });
    } else if (draggingTarget.type === 'right') {
      const mmFromRight = totalWidthMm - mmFromLeft;
      const nextRight = clampMargin(mmFromRight, 8, 65);
      onChangeMargins({ ...margins, right: nextRight });
    } else if (draggingTarget.type === 'firstLine') {
      const deltaMm = Math.max(0, Math.min(95, mmFromLeft - margins.left));
      const nextPx = Math.round(deltaMm * PX_PER_MM);
      onChangeFirstLineIndentPx?.(nextPx);
    } else if (draggingTarget.type === 'hanging') {
      const deltaMm = Math.max(0, Math.min(95, mmFromLeft - margins.left));
      const nextPx = Math.round(deltaMm * PX_PER_MM);
      onChangeHangingIndentPx?.(nextPx);
    } else if (draggingTarget.type === 'rightIndent') {
      const mmFromRight = totalWidthMm - mmFromLeft;
      const deltaMm = Math.max(0, Math.min(85, mmFromRight - margins.right));
      const nextPx = Math.round(deltaMm * PX_PER_MM);
      onChangeRightIndentPx?.(nextPx);
    } else if (draggingTarget.type === 'tab') {
      // Dragging tab stop far outside vertical bounds removes it on release
      if (relY < -28 || relY > rect.height + 28) {
        const filtered = tabStops.filter((_, idx) => idx !== draggingTarget.index);
        setTabStops(filtered);
        setDraggingTarget(null);
        return;
      }
      const minMm = margins.left + 4;
      const maxMm = totalWidthMm - margins.right - 4;
      const clampedMm = Math.round(Math.max(minMm, Math.min(maxMm, mmFromLeft)));
      const next = [...tabStops];
      next[draggingTarget.index] = clampedMm;
      setTabStops(next);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (draggingTarget) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
      setDraggingTarget(null);
    }
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingTarget || !trackRef.current) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = e.clientX - rect.left;
    const mmFromLeft = Math.round((relX / rect.width) * totalWidthMm);
    const minMm = margins.left + 5;
    const maxMm = totalWidthMm - margins.right - 5;
    if (mmFromLeft < minMm || mmFromLeft > maxMm) return;
    // Avoid duplicate tab stop within 3mm
    if (tabStops.some((t) => Math.abs(t - mmFromLeft) <= 3)) return;
    setTabStops([...tabStops, mmFromLeft].sort((a, b) => a - b));
  };

  const leftPercent = (margins.left / totalWidthMm) * 100;
  const rightPercent = (margins.right / totalWidthMm) * 100;
  const printableWidthMm = Math.max(50, totalWidthMm - margins.left - margins.right);

  const firstLineMm = margins.left + firstLineIndentPx / PX_PER_MM;
  const firstLinePercent = Math.min(100 - rightPercent - 2, Math.max(leftPercent, (firstLineMm / totalWidthMm) * 100));

  const hangingMm = margins.left + hangingIndentPx / PX_PER_MM;
  const hangingPercent = Math.min(100 - rightPercent - 2, Math.max(leftPercent, (hangingMm / totalWidthMm) * 100));

  const rightIndentMm = margins.right + rightIndentPx / PX_PER_MM;
  const rightIndentPercent = Math.min(100 - leftPercent - 4, Math.max(rightPercent, (rightIndentMm / totalWidthMm) * 100));

  const cmTicks = totalWidthMm >= 280
    ? [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 29]
    : [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 21];

  const liveLeftPct = liveResizeInfo
    ? Math.max(0, Math.min(100, liveResizeInfo.leftPct))
    : 0;
  const liveRightPct = liveResizeInfo
    ? Math.max(liveLeftPct, Math.min(100, liveResizeInfo.rightPct))
    : 0;
  const liveMidPct = liveResizeInfo
    ? Math.max(12, Math.min(88, (liveLeftPct + liveRightPct) / 2))
    : 50;

  return (
    <div className="bg-[#EEF2FF]/90 px-2 sm:px-3 py-1.5 border-y border-indigo-200 select-none space-y-1.5 relative z-30">
      {/* Top Info & Direct Editable Margin + Column/Row Controls (Hidden when visualOnly) */}
      {!visualOnly && (
        <div
          className={`${maxWidthClass} mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#040D54]`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#2952C2]">
              {labelPrefix} — Seret [L]/[R] (Lebar Cetak: {printableWidthMm}mm):
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
              <span className="font-semibold text-[#2952C2]">Kiri:</span>
              <input
                type="number"
                min={8}
                max={65}
                value={margins.left}
                onChange={(e) =>
                  onChangeMargins({
                    ...margins,
                    left: clampMargin(Number(e.target.value) || 8),
                  })
                }
                className="w-10 text-right font-bold bg-transparent focus:outline-none"
              />
              <span>mm</span>
            </label>

            <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
              <span className="font-semibold text-[#2952C2]">Kanan:</span>
              <input
                type="number"
                min={8}
                max={65}
                value={margins.right}
                onChange={(e) =>
                  onChangeMargins({
                    ...margins,
                    right: clampMargin(Number(e.target.value) || 8),
                  })
                }
                className="w-10 text-right font-bold bg-transparent focus:outline-none"
              />
              <span>mm</span>
            </label>

            <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
              <span className="font-semibold text-[#2952C2]">Atas:</span>
              <input
                type="number"
                min={8}
                max={60}
                value={margins.top}
                onChange={(e) =>
                  onChangeMargins({
                    ...margins,
                    top: clampMargin(Number(e.target.value) || 8, 8, 60),
                  })
                }
                className="w-10 text-right font-bold bg-transparent focus:outline-none"
              />
              <span>mm</span>
            </label>

            <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
              <span className="font-semibold text-[#2952C2]">Bawah:</span>
              <input
                type="number"
                min={8}
                max={60}
                value={margins.bottom}
                onChange={(e) =>
                  onChangeMargins({
                    ...margins,
                    bottom: clampMargin(Number(e.target.value) || 8, 8, 60),
                  })
                }
                className="w-10 text-right font-bold bg-transparent focus:outline-none"
              />
              <span>mm</span>
            </label>

            {onChangeActiveColumnWidth && activeColumnLetter && (
              <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
                <span className="font-semibold text-[#2952C2]">
                  Lebar Lajur {activeColumnLetter}:
                </span>
                <input
                  type="number"
                  min={65}
                  max={480}
                  step={5}
                  value={activeColumnWidth || 150}
                  onChange={(e) =>
                    onChangeActiveColumnWidth(
                      Math.max(65, Math.min(480, Number(e.target.value) || 140))
                    )
                  }
                  className="w-12 text-right font-bold bg-transparent focus:outline-none"
                />
                <span>px</span>
              </label>
            )}

            {onChangeRowHeight && (
              <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
                <span className="font-semibold text-[#2952C2]">Tinggi Baris:</span>
                <input
                  type="number"
                  min={28}
                  max={120}
                  step={2}
                  value={rowHeight || 40}
                  onChange={(e) =>
                    onChangeRowHeight(
                      Math.max(28, Math.min(120, Number(e.target.value) || 40))
                    )
                  }
                  className="w-10 text-right font-bold bg-transparent focus:outline-none"
                />
                <span>px</span>
              </label>
            )}

            {onAutoFitAllColumns && (
              <button
                type="button"
                onClick={onAutoFitAllColumns}
                className="px-2.5 py-0.5 rounded-lg bg-[#3B71F6] text-white font-bold hover:bg-[#2952C2] whitespace-nowrap transition-colors cursor-pointer"
                title="Laraskan lebar semua lajur secara automatik mengikut panjang teks"
              >
                Auto-Fit Lajur
              </button>
            )}

            {onChangeZoomScale && (
              <label className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">
                <span className="font-semibold text-[#2952C2]">Zum:</span>
                <select
                  value={zoomScale || 100}
                  onChange={(e) => onChangeZoomScale(Number(e.target.value) || 100)}
                  className="font-bold bg-transparent focus:outline-none"
                >
                  <option value={75}>75%</option>
                  <option value={85}>85%</option>
                  <option value={100}>100%</option>
                  <option value={115}>115%</option>
                  <option value={125}>125%</option>
                </select>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Interactive Draggable Horizontal Ruler Track */}
      <div
        ref={trackRef}
        onClick={handleTrackClick}
        title="Klik pada trek pembaris untuk menambah Hentian Tab (Tab Stop), atau seret penanda Indent/Margin"
        className={`${maxWidthClass} mx-auto relative h-7 rounded-lg bg-white border border-indigo-200 overflow-visible flex items-center cursor-crosshair`}
      >
        {/* Inner Clipped Track for Margin Zones & Ticks */}
        <div className="absolute inset-0 rounded-lg overflow-hidden flex items-center pointer-events-none">
          {/* Left Shaded Margin Zone */}
          <div
            style={{ width: `${leftPercent}%` }}
            className="h-full bg-indigo-100/80 border-r border-[#3B71F6] transition-none"
          />

          {/* Live Resize Horizontal Span Highlight on Ruler Track */}
          {liveResizeInfo && (
            <div
              style={{
                left: `${liveLeftPct}%`,
                width: `${Math.max(0.5, liveRightPct - liveLeftPct)}%`,
              }}
              className="absolute top-0 bottom-0 bg-[#0f1c30]/15 border-x-2 border-[#0f1c30] transition-none z-[5]"
            />
          )}

          {/* Center Active Printable Area with Centimeter Ticks */}
          <div className="absolute inset-0 flex items-center justify-between px-2 font-mono text-[10px] text-[#040D54]/75 tabular-nums">
            {cmTicks.map((cm, idx) => (
              <React.Fragment key={cm}>
                <span>{cm === 0 ? '0' : `${cm}cm`}</span>
                {idx < cmTicks.length - 1 && <span>·</span>}
              </React.Fragment>
            ))}
          </div>

          {/* Right Shaded Margin Zone */}
          <div
            style={{ width: `${rightPercent}%` }}
            className="ml-auto h-full bg-indigo-100/80 border-l border-[#3B71F6] transition-none"
          />
        </div>

        {/* Interactive Tab Stops (┗) along the bottom edge of the ruler track */}
        {tabStops.map((stopMm, idx) => {
          const stopPct = (stopMm / totalWidthMm) * 100;
          if (stopPct <= leftPercent || stopPct >= 100 - rightPercent) return null;
          return (
            <button
              key={`tab-${idx}-${stopMm}`}
              type="button"
              onPointerDown={(e) => startDrag({ type: 'tab', index: idx }, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setTabStops(tabStops.filter((_, i) => i !== idx));
              }}
              style={{ left: `calc(${stopPct}% - 6px)` }}
              title={`Hentian Tab ${stopMm}mm (Seret untuk ubah, dwi-klik atau seret keluar untuk padam)`}
              aria-label={`Hentian Tab ${stopMm}mm`}
              className="absolute bottom-0.5 w-3 h-3 flex items-end justify-center text-[#040D54] hover:text-[#3B71F6] cursor-ew-resize z-20"
            >
              <span className="block w-2 h-2 border-l-2 border-b-2 border-current" />
            </button>
          );
        })}

        {/* Draggable Left Margin Handle [L] */}
        <button
          type="button"
          onPointerDown={(e) => startDrag({ type: 'left' }, e)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ left: `calc(${leftPercent}% - 9px)` }}
          title={`Seret Margin Kiri (${margins.left}mm)`}
          aria-label="Penanda Margin Kiri"
          className="absolute top-0.5 bottom-0.5 w-4.5 rounded bg-[#3B71F6] text-white font-mono text-[9px] font-bold flex items-center justify-center cursor-ew-resize shadow-sm z-10 hover:bg-[#2952C2]"
        >
          L
        </button>

        {/* Draggable First Line Indent Marker (▼ Top Triangle) */}
        {onChangeFirstLineIndentPx && (
          <button
            type="button"
            onPointerDown={(e) => startDrag({ type: 'firstLine' }, e)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ left: `calc(${firstLinePercent}% - 6px)` }}
            title={`First Line Indent (${Math.round(firstLineIndentPx / PX_PER_MM)}mm / ${firstLineIndentPx}px)`}
            aria-label="Penanda First Line Indent"
            className="absolute -top-1 w-3 h-3 flex items-start justify-center cursor-ew-resize z-20 group"
          >
            <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-[#040D54] group-hover:border-t-[#3B71F6] drop-shadow-sm" />
          </button>
        )}

        {/* Draggable Hanging Indent Marker (▲ Bottom Triangle) */}
        {onChangeHangingIndentPx && (
          <button
            type="button"
            onPointerDown={(e) => startDrag({ type: 'hanging' }, e)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ left: `calc(${hangingPercent}% - 6px)` }}
            title={`Hanging / Left Indent (${Math.round(hangingIndentPx / PX_PER_MM)}mm / ${hangingIndentPx}px)`}
            aria-label="Penanda Hanging Indent"
            className="absolute -bottom-1 w-3 h-3 flex items-end justify-center cursor-ew-resize z-20 group"
          >
            <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-[#040D54] group-hover:border-b-[#3B71F6] drop-shadow-sm" />
          </button>
        )}

        {/* Draggable Right Indent Marker (▲ Bottom Right Triangle) */}
        {onChangeRightIndentPx && (
          <button
            type="button"
            onPointerDown={(e) => startDrag({ type: 'rightIndent' }, e)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ right: `calc(${rightIndentPercent}% - 6px)` }}
            title={`Right Indent (${Math.round(rightIndentPx / PX_PER_MM)}mm / ${rightIndentPx}px)`}
            aria-label="Penanda Right Indent"
            className="absolute -bottom-1 w-3 h-3 flex items-end justify-center cursor-ew-resize z-20 group"
          >
            <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-[#040D54] group-hover:border-b-[#3B71F6] drop-shadow-sm" />
          </button>
        )}

        {/* Draggable Right Margin Handle [R] */}
        <button
          type="button"
          onPointerDown={(e) => startDrag({ type: 'right' }, e)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ right: `calc(${rightPercent}% - 9px)` }}
          title={`Seret Margin Kanan (${margins.right}mm)`}
          aria-label="Penanda Margin Kanan"
          className="absolute top-0.5 bottom-0.5 w-4.5 rounded bg-[#3B71F6] text-white font-mono text-[9px] font-bold flex items-center justify-center cursor-ew-resize shadow-sm z-10 hover:bg-[#2952C2]"
        >
          R
        </button>

        {/* Live Dimension Indicator Badge (#0f1c30 navy background with white text) — Non-overlapping with indent/tab markers */}
        {liveResizeInfo && (
          <div
            aria-live="polite"
            style={{ left: `${liveMidPct}%` }}
            className={`absolute -translate-x-1/2 ${
              rulerPlacement === 'top' ? '-top-6' : '-bottom-6'
            } z-40 pointer-events-none px-2 py-0.5 rounded-md bg-[#0f1c30] text-white font-mono text-[10px] font-bold whitespace-nowrap shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 flex items-center gap-1`}
          >
            <span>
              {liveResizeInfo.elementType ? `${liveResizeInfo.elementType} L: ` : 'L: '}
              {formatCmAndPx(liveResizeInfo.widthPx, liveResizeInfo.deltaWidthPx)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

interface VerticalInteractiveRulerProps {
  margins: PageMargins;
  onChangeMargins: (next: PageMargins) => void;
  /** Total ruler height in mm (297 for portrait A4, 210 for landscape A4) */
  totalHeightMm?: number;
  /** Live resize dimension indicator state */
  liveResizeInfo?: LiveResizeDimensionInfo | null;
}

/**
 * Interactive Vertical Left-Side Ruler (in mm/cm, A4 height = 297mm)
 * Appears simultaneously on the left side of the Surat workspace when Pembaris is enabled.
 * Supports Top (T) & Bottom (B) margin dragging and Live Resize Height Indicator (#0f1c30 navy badge with white text).
 */
export const VerticalInteractiveRuler: React.FC<VerticalInteractiveRulerProps> = ({
  margins,
  onChangeMargins,
  totalHeightMm = 297,
  liveResizeInfo = null,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [draggingSide, setDraggingSide] = useState<'top' | 'bottom' | null>(null);

  const clampVerticalMargin = (val: number, min = 8, max = 60) =>
    Math.max(min, Math.min(max, Math.round(val)));

  const handlePointerDown = (
    side: 'top' | 'bottom',
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    setDraggingSide(side);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingSide || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.height <= 0) return;

    const relY = e.clientY - rect.top;
    const mmFromTop = (relY / rect.height) * totalHeightMm;

    if (draggingSide === 'top') {
      const nextTop = clampVerticalMargin(mmFromTop, 8, 60);
      onChangeMargins({ ...margins, top: nextTop });
    } else if (draggingSide === 'bottom') {
      const mmFromBottom = totalHeightMm - mmFromTop;
      const nextBottom = clampVerticalMargin(mmFromBottom, 8, 60);
      onChangeMargins({ ...margins, bottom: nextBottom });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingSide) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
      setDraggingSide(null);
    }
  };

  const topPercent = (margins.top / totalHeightMm) * 100;
  const bottomPercent = (margins.bottom / totalHeightMm) * 100;

  const cmTicks =
    totalHeightMm >= 280
      ? [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 29]
      : [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 21];

  const liveTopPct = liveResizeInfo
    ? Math.max(0, Math.min(100, liveResizeInfo.topPct))
    : 0;
  const liveBottomPct = liveResizeInfo
    ? Math.max(liveTopPct, Math.min(100, liveResizeInfo.bottomPct))
    : 0;
  const liveMidPct = liveResizeInfo
    ? Math.max(8, Math.min(92, (liveTopPct + liveBottomPct) / 2))
    : 50;

  return (
    <div className="bg-[#EEF2FF]/90 py-2 px-1 sm:px-1.5 border-r border-indigo-200 select-none flex flex-col items-center shrink-0 relative z-30">
      <div
        ref={trackRef}
        className="relative w-6 sm:w-7 h-full min-h-[540px] rounded-lg bg-white border border-indigo-200 overflow-visible flex flex-col items-center"
      >
        {/* Inner Clipped Track for Margin Zones & Ticks */}
        <div className="absolute inset-0 rounded-lg overflow-hidden flex flex-col items-center pointer-events-none">
          {/* Top Shaded Margin Zone */}
          <div
            style={{ height: `${topPercent}%` }}
            className="w-full bg-indigo-100/80 border-b border-[#3B71F6] transition-none"
          />

          {/* Live Resize Vertical Span Highlight on Left Ruler Track */}
          {liveResizeInfo && (
            <div
              style={{
                top: `${liveTopPct}%`,
                height: `${Math.max(0.5, liveBottomPct - liveTopPct)}%`,
              }}
              className="absolute left-0 right-0 bg-[#0f1c30]/15 border-y-2 border-[#0f1c30] transition-none z-[5]"
            />
          )}

          {/* Vertical Centimeter Ticks */}
          <div className="absolute inset-0 flex flex-col items-center justify-between py-2 font-mono text-[9px] text-[#040D54]/75 tabular-nums">
            {cmTicks.map((cm) => (
              <span key={cm} className="leading-none">
                {cm}
              </span>
            ))}
          </div>

          {/* Bottom Shaded Margin Zone */}
          <div
            style={{ height: `${bottomPercent}%` }}
            className="mt-auto w-full bg-indigo-100/80 border-t border-[#3B71F6] transition-none"
          />
        </div>

        {/* Draggable Top Margin Handle [A] */}
        <button
          type="button"
          onPointerDown={(e) => handlePointerDown('top', e)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ top: `calc(${topPercent}% - 9px)` }}
          title={`Seret Margin Atas (${margins.top}mm)`}
          aria-label="Penanda Margin Atas"
          className="absolute left-0.5 right-0.5 h-4.5 rounded bg-[#3B71F6] text-white font-mono text-[9px] font-bold flex items-center justify-center cursor-ns-resize shadow-sm z-10 hover:bg-[#2952C2]"
        >
          A
        </button>

        {/* Draggable Bottom Margin Handle [B] */}
        <button
          type="button"
          onPointerDown={(e) => handlePointerDown('bottom', e)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ bottom: `calc(${bottomPercent}% - 9px)` }}
          title={`Seret Margin Bawah (${margins.bottom}mm)`}
          aria-label="Penanda Margin Bawah"
          className="absolute left-0.5 right-0.5 h-4.5 rounded bg-[#3B71F6] text-white font-mono text-[9px] font-bold flex items-center justify-center cursor-ns-resize shadow-sm z-10 hover:bg-[#2952C2]"
        >
          B
        </button>

        {/* Live Dimension Indicator Badge (#0f1c30 navy background with white text) on Left Vertical Ruler */}
        {liveResizeInfo && (
          <div
            aria-live="polite"
            style={{ top: `${liveMidPct}%` }}
            className="absolute left-full ml-1.5 -translate-y-1/2 z-40 pointer-events-none px-2 py-0.5 rounded-md bg-[#0f1c30] text-white font-mono text-[10px] font-bold whitespace-nowrap shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 flex items-center gap-1"
          >
            <span>
              T: {formatCmAndPx(liveResizeInfo.heightPx, liveResizeInfo.deltaHeightPx)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
