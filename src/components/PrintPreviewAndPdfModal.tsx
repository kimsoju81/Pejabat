import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  PAPER_SIZE_OPTIONS,
  PaperSizeFormat,
  SavedLembarWork,
  SavedSuratWork,
  SavedBentangWork,
  resolvePejabatFontCss,
} from '../types/pejabat';
import { evaluateCell, ALL_COLUMN_LETTERS } from '../utils/spreadsheet';
import { TextArtSvg } from './TextArtStudio';
import { sanitizePrintChromeText } from '../utils/printSanitizer';
import { computeLembarPageBreaks } from '../utils/lembarPageBreaks';

export type PrintModalMode = 'preview' | 'pdf-size-picker';
export type LembarPrintFitMode = 'fit-page' | 'fit-width' | 'actual';

function isLembarNoWrapCell(val: string, numericValue: number | null): boolean {
  if (numericValue !== null) return true;
  const s = val.trim();
  if (!s) return true;
  if (s.includes('\n')) return false;
  if (
    /^(?:RM\s*|USD\s*|\$\s*|€\s*|£\s*|MYR\s*)?[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?$/i.test(
      s
    )
  ) {
    return true;
  }
  if (/^\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}$/.test(s)) {
    return true;
  }
  return s.length <= 16;
}

interface PrintPreviewAndPdfModalProps {
  isOpen: boolean;
  mode: PrintModalMode;
  moduleType: 'lembar' | 'surat' | 'bentang' | 'lukis';
  title: string;
  defaultPaperSize?: PaperSizeFormat;
  defaultOrientation?: 'portrait' | 'landscape';
  defaultFitMode?: LembarPrintFitMode;
  margins?: { top: number; bottom: number; left: number; right: number };
  headerText?: string;
  footerText?: string;
  showPageNumber?: boolean;
  lembarWork?: SavedLembarWork;
  suratWork?: SavedSuratWork;
  bentangWork?: SavedBentangWork;
  lukisDataUrl?: string;
  onClose: () => void;
  onConfirmSavePdf: (
    paperSize: PaperSizeFormat,
    orientation: 'portrait' | 'landscape',
    options?: { showGridHeaders?: boolean; fitMode?: LembarPrintFitMode }
  ) => void;
  onSwitchMode?: (nextMode: PrintModalMode) => void;
}

export const PrintPreviewAndPdfModal: React.FC<PrintPreviewAndPdfModalProps> = ({
  isOpen,
  mode,
  moduleType,
  title,
  defaultPaperSize = 'a4',
  defaultOrientation = 'portrait',
  defaultFitMode = 'fit-page',
  margins = { top: 20, bottom: 20, left: 20, right: 20 },
  headerText = '',
  footerText = '',
  showPageNumber = false,
  lembarWork,
  suratWork,
  bentangWork,
  lukisDataUrl,
  onClose,
  onConfirmSavePdf,
  onSwitchMode,
}) => {
  const [selectedSize, setSelectedSize] =
    useState<PaperSizeFormat>(defaultPaperSize);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    defaultOrientation
  );
  const [showMarginGuides, setShowMarginGuides] = useState(true);
  const [previewZoom, setPreviewZoom] = useState(85);
  const [activePreviewPage, setActivePreviewPage] = useState(0);
  // Modul Lembar compact Google Sheets print options (column/row headers OFF by default)
  const [showLembarGridHeaders, setShowLembarGridHeaders] = useState(false);
  const [lembarFitMode, setLembarFitMode] =
    useState<LembarPrintFitMode>(defaultFitMode);
  const [lembarScaleMetrics, setLembarScaleMetrics] = useState<{
    printScale: number;
    naturalW: number;
    naturalH: number;
  }>({ printScale: 1, naturalW: 0, naturalH: 0 });
  const lembarFrameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedSize(defaultPaperSize);
      setOrientation(defaultOrientation);
      setLembarFitMode(defaultFitMode);
      setActivePreviewPage(0);
    }
  }, [isOpen, defaultPaperSize, defaultOrientation, defaultFitMode]);

  useEffect(() => {
    if (isOpen && mode === 'preview') {
      document.body.classList.add('pejabat-print-modal-open');
      return () => {
        document.body.classList.remove('pejabat-print-modal-open');
      };
    }
    document.body.classList.remove('pejabat-print-modal-open');
    return undefined;
  }, [isOpen, mode]);

  // Measure natural Lembar table width/height and compute proportional Fit-to-Width / Fit-to-Page print scale
  useLayoutEffect(() => {
    if (!isOpen || mode !== 'preview' || moduleType !== 'lembar') return;
    const frameEl = lembarFrameRef.current;
    if (!frameEl) return;

    const measure = () => {
      const tableEl = frameEl.querySelector('table');
      const spec =
        PAPER_SIZE_OPTIONS.find((s) => s.id === selectedSize) ||
        PAPER_SIZE_OPTIONS[2];
      const effW = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
      const effH = orientation === 'landscape' ? spec.widthMm : spec.heightMm;
      const pxPerMm = 96 / 25.4;
      const pageMarginMm = lembarFitMode === 'actual' ? Math.max(6, margins?.left ?? 12) : 6;
      const printableW = Math.max(220, (effW - pageMarginMm * 2) * pxPerMm);
      const printableH = Math.max(220, (effH - pageMarginMm * 2) * pxPerMm);

      const naturalW = Math.max(
        tableEl ? tableEl.scrollWidth : 0,
        frameEl.scrollWidth,
        1
      );
      const naturalH = Math.max(frameEl.scrollHeight, 1);

      const scaleW = Math.min(1, printableW / naturalW);
      const scaleH = Math.min(1, printableH / naturalH);

      let nextScale = 1;
      if (lembarFitMode === 'fit-page') {
        const effScaleH = scaleH >= 0.45 ? scaleH : 1;
        nextScale = Math.max(0.38, Math.min(1, scaleW, effScaleH));
      } else if (lembarFitMode === 'fit-width') {
        nextScale = Math.max(0.38, Math.min(1, scaleW));
      }

      const roundedScale = Math.round(nextScale * 1000) / 1000;
      setLembarScaleMetrics((prev) =>
        Math.abs(prev.printScale - roundedScale) < 0.002 &&
        Math.abs(prev.naturalW - naturalW) < 2 &&
        Math.abs(prev.naturalH - naturalH) < 2
          ? prev
          : { printScale: roundedScale, naturalW, naturalH }
      );
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('beforeprint', measure);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      window.removeEventListener('beforeprint', measure);
    };
  }, [
    isOpen,
    mode,
    moduleType,
    lembarWork,
    selectedSize,
    orientation,
    showLembarGridHeaders,
    lembarFitMode,
    margins,
  ]);

  // Inject dynamic TOP-LEVEL @page rule into document.head so browsers & Android Print Spooler honor exact margins & scaling
  useEffect(() => {
    const styleId = 'pejabat-dynamic-page-style';
    if (!isOpen || mode !== 'preview') {
      const stale = document.getElementById(styleId);
      if (stale) stale.remove();
      return undefined;
    }

    const spec =
      PAPER_SIZE_OPTIONS.find((s) => s.id === selectedSize) ||
      PAPER_SIZE_OPTIONS[2];
    const effW = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
    const effH = orientation === 'landscape' ? spec.widthMm : spec.heightMm;

    const namedSizeMap: Record<string, string> = {
      a4: `A4 ${orientation}`,
      a3: `A3 ${orientation}`,
      a5: `A5 ${orientation}`,
      letter: `letter ${orientation}`,
      legal: `legal ${orientation}`,
    };
    const cssPageSize =
      moduleType === 'lembar'
        ? orientation === 'landscape'
          ? 'landscape'
          : 'auto'
        : namedSizeMap[selectedSize] || `${effW}mm ${effH}mm`;
    const cssPageMargin = moduleType === 'lembar' ? '6mm' : '0';
    const safeInnerPaddingCss =
      moduleType === 'surat'
        ? `${margins?.top ?? 20}mm ${margins?.right ?? 20}mm ${margins?.bottom ?? 20}mm ${margins?.left ?? 20}mm`
        : moduleType === 'lembar'
        ? '0'
        : '12mm';
    const suratPrintFontSize = suratWork?.fontSize || '12pt';
    const suratPrintLineHeight =
      suratWork?.lineSpacing === '1.0'
        ? '1.25'
        : suratWork?.lineSpacing === '1.15'
        ? '1.375'
        : suratWork?.lineSpacing === '2.0'
        ? '2'
        : '1.625';

    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      @page {
        size: ${cssPageSize};
        margin: ${cssPageMargin};
      }
      @media print {
        .pejabat-print-controls,
        .print-header,
        .print-footer,
        .pejabat-print-header,
        .pejabat-print-footer,
        .pejabat-print-watermark,
        .pejabat-watermark {
          display: none !important;
        }
        html,
        body,
        #pejabat-print-portal,
        #pejabat-print-portal .pejabat-print-shell,
        #pejabat-print-portal .pejabat-print-scroll-area,
        #pejabat-print-portal .pejabat-print-page,
        #pejabat-print-portal #pejabat-print-sheet,
        #pejabat-print-portal .pejabat-print-margin-box {
          position: static !important;
          width: 100% !important;
          max-width: none !important;
          min-width: 0 !important;
          height: auto !important;
          min-height: auto !important;
          overflow: visible !important;
          transform: none !important;
          zoom: 1 !important;
          margin: 0 !important;
          box-sizing: border-box !important;
        }
        #pejabat-print-portal .pejabat-print-margin-box {
          padding: ${safeInnerPaddingCss} !important;
          box-sizing: border-box !important;
        }
        #pejabat-print-portal .pejabat-print-page.surat-page {
          width: ${effW}mm !important;
          min-width: ${effW}mm !important;
          max-width: ${effW}mm !important;
          height: ${effH}mm !important;
          min-height: ${effH}mm !important;
          max-height: ${effH}mm !important;
          overflow: hidden !important;
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
          page-break-after: always !important;
          break-after: page !important;
        }
        #pejabat-print-portal .pejabat-print-page.surat-page:last-child {
          page-break-after: auto !important;
          break-after: auto !important;
        }
        #pejabat-print-portal .pejabat-print-page.surat-page .pejabat-print-margin-box {
          height: 100% !important;
          min-height: 100% !important;
          max-height: 100% !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
        }
        #pejabat-print-portal .pejabat-surat-print-root,
        #pejabat-print-portal .pejabat-surat-print-body {
          position: static !important;
          width: 100% !important;
          max-width: none !important;
          min-height: auto !important;
          height: auto !important;
          overflow: visible !important;
          transform: none !important;
          zoom: 1 !important;
        }
        #pejabat-print-portal .pejabat-surat-print-body {
          font-size: ${suratPrintFontSize} !important;
          line-height: ${suratPrintLineHeight} !important;
        }
        #pejabat-print-portal .pejabat-surat-print-root img,
        #pejabat-print-portal .pejabat-surat-print-root table,
        #pejabat-print-portal .pejabat-surat-print-root tr {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root,
        #pejabat-print-portal .pejabat-lembar-print-root .pejabat-lembar-table-wrap {
          position: static !important;
          width: 100% !important;
          max-width: none !important;
          height: auto !important;
          overflow: visible !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root .pejabat-lembar-scale-outer {
          position: relative !important;
          width: 100% !important;
          height: var(--lembar-scaled-height, auto) !important;
          overflow: visible !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root .pejabat-lembar-scale-frame {
          position: static !important;
          width: var(--lembar-natural-width, 100%) !important;
          max-width: none !important;
          transform: scale(var(--lembar-print-scale, 1)) !important;
          transform-origin: top left !important;
          zoom: 1 !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root table {
          width: auto !important;
          min-width: 100% !important;
          max-width: none !important;
          height: auto !important;
          table-layout: auto !important;
          border-collapse: collapse !important;
          line-height: 1.1 !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root thead {
          display: table-header-group !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root tfoot {
          display: table-footer-group !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root tr {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root th,
        #pejabat-print-portal .pejabat-lembar-print-root td {
          padding: 1px 3px !important;
          line-height: 1.1 !important;
          vertical-align: middle !important;
          word-break: normal !important;
          overflow-wrap: break-word !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root .pejabat-lembar-cell-nowrap {
          white-space: nowrap !important;
          word-break: normal !important;
          overflow-wrap: normal !important;
        }
        #pejabat-print-portal .pejabat-lembar-print-root svg,
        #pejabat-print-portal .pejabat-lembar-print-root canvas,
        #pejabat-print-portal .pejabat-lembar-print-root .pejabat-lembar-kpi,
        #pejabat-print-portal .pejabat-lembar-print-root .pejabat-lembar-chart {
          width: 100% !important;
          max-width: none !important;
          height: auto !important;
          overflow: visible !important;
          position: static !important;
          transform: none !important;
          zoom: 1 !important;
        }
      }
    `;

    // Temporarily clear document.title during native printing so browsers never print the tab title
    const handleBeforePrint = () => {
      document.documentElement.dataset.pejabatSavedTitle = document.title;
      document.title = '';
    };
    const handleAfterPrint = () => {
      if (document.documentElement.dataset.pejabatSavedTitle !== undefined) {
        document.title = document.documentElement.dataset.pejabatSavedTitle;
        delete document.documentElement.dataset.pejabatSavedTitle;
      }
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      handleAfterPrint();
      const existing = document.getElementById(styleId);
      if (existing) existing.remove();
    };
  }, [isOpen, mode, selectedSize, orientation, moduleType, margins, suratWork]);

  if (!isOpen) return null;

  const currentSpec =
    PAPER_SIZE_OPTIONS.find((s) => s.id === selectedSize) ||
    PAPER_SIZE_OPTIONS[2]; // default A4

  const effectiveWidthMm =
    orientation === 'landscape' ? currentSpec.heightMm : currentSpec.widthMm;
  const effectiveHeightMm =
    orientation === 'landscape' ? currentSpec.widthMm : currentSpec.heightMm;

  const mmToPxBase =
    selectedSize === 'a2'
      ? 1.35
      : selectedSize === 'a3'
      ? 1.75
      : selectedSize === 'a5' || selectedSize === 'a6'
      ? 2.8
      : 2.35;
  const scale = (previewZoom / 100) * mmToPxBase;
  const sheetW = Math.round(effectiveWidthMm * scale);
  const sheetH = Math.round(effectiveHeightMm * scale);

  const effectiveMargins =
    moduleType === 'lembar' && lembarFitMode !== 'actual'
      ? { top: 6, bottom: 6, left: 6, right: 6 }
      : margins;

  const mTopPx = Math.round((effectiveMargins?.top ?? 20) * scale);
  const mBottomPx = Math.round((effectiveMargins?.bottom ?? 20) * scale);
  const mLeftPx = Math.round((effectiveMargins?.left ?? 20) * scale);
  const mRightPx = Math.round((effectiveMargins?.right ?? 20) * scale);

  const moduleNameMap = {
    lembar: 'LEMBAR 2.0 (HAMPARAN JADUAL)',
    surat: 'SURAT 2.0 (DOKUMEN TEKS)',
    bentang: 'BENTANG 2.0 (SLAID PEMBENTANGAN)',
    lukis: 'LUKIS 2.0 (IMEJ & KOLAJ KANVAS)',
  };

  // Mode 1: Paper Size Format Selection Modal before saving PDF ("Print as PDF")
  if (mode === 'pdf-size-picker') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040D54]/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-2xl rounded-[26px] overflow-hidden border border-indigo-200 bg-white/95 shadow-[0_24px_60px_rgba(4,13,84,0.28)]">
          <div className="flex items-center justify-between bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] px-5 py-3.5 text-white">
            <div>
              <p className="text-[10px] font-extrabold tracking-widest uppercase text-indigo-100">
                PILIHAN FORMAT SAIZ KERTAS SEBELUM SIMPAN PDF · {moduleNameMap[moduleType]}
              </p>
              <h3 className="text-sm font-extrabold tracking-wide uppercase">
                🖨️ Print as PDF — Pilih Saiz Format Kertas (A2, A3, A4, A5, A6, Letter, dll.)
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white uppercase hover:bg-white hover:text-[#040D54] transition-colors cursor-pointer"
            >
              ✕ Tutup
            </button>
          </div>

          <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="rounded-2xl border border-indigo-200 bg-[#EEF2FF] p-3.5">
              <p className="text-xs font-bold text-[#040D54]">
                Sila pilih saiz format kertas cetakan di bawah terlebih dahulu. Selepas memilih saiz kertas dan orientasi, klik butang{' '}
                <span className="font-extrabold underline text-[#2952C2]">
                  "Sahkan Saiz & Simpan PDF"
                </span>{' '}
                untuk memuat turun fail PDF anda.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-extrabold tracking-widest uppercase text-[#040D54]">
                1. Pilih Saiz Format Kertas:
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PAPER_SIZE_OPTIONS.map((opt) => {
                  const isSelected = selectedSize === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedSize(opt.id)}
                      className={`flex flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#3B71F6] bg-[#3B71F6] text-white shadow-[0_8px_20px_rgba(59,113,246,0.28)]'
                          : 'border-indigo-200 bg-white text-[#1E293B] hover:border-[#3B71F6]/60 hover:bg-[#EEF2FF]/60'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-extrabold uppercase">
                          {opt.code}
                        </span>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                            isSelected
                              ? 'bg-white text-[#2952C2]'
                              : 'bg-[#EEF2FF] text-[#2952C2]'
                          }`}
                        >
                          {opt.widthMm}×{opt.heightMm}mm
                        </span>
                      </div>
                      <span
                        className={`mt-1.5 text-[10px] font-semibold ${
                          isSelected ? 'text-indigo-100' : 'text-slate-600'
                        }`}
                      >
                        {opt.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-indigo-100 pt-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-extrabold tracking-widest uppercase text-[#040D54]">
                  2. Orientasi Kertas:
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOrientation('portrait')}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-extrabold uppercase transition-colors cursor-pointer ${
                      orientation === 'portrait'
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white shadow-sm'
                        : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    ▯ Potret (Menegak)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientation('landscape')}
                    className={`flex-1 rounded-xl border px-3 py-2 text-xs font-extrabold uppercase transition-colors cursor-pointer ${
                      orientation === 'landscape'
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white shadow-sm'
                        : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    ▭ Landskap (Melintang)
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-indigo-200 bg-[#EEF2FF]/70 p-3">
                <span className="text-[10px] font-extrabold uppercase text-[#2952C2]">
                  Ringkasan Pilihan Semasa:
                </span>
                <p className="text-xs font-extrabold text-[#040D54]">
                  Saiz: {currentSpec.label} ({effectiveWidthMm}mm ×{' '}
                  {effectiveHeightMm}mm) ·{' '}
                  {orientation === 'portrait' ? 'Potret' : 'Landskap'}
                </p>
                <p className="text-[10px] font-bold text-slate-600 truncate">
                  Fail: {title || 'Dokumen_Pejabat'}_{selectedSize.toUpperCase()}.pdf
                </p>
              </div>
            </div>

            {moduleType === 'lembar' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 border-t border-indigo-100 pt-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-extrabold tracking-widest uppercase text-[#040D54]">
                    3. Skala Cetakan Padat:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'fit-page', label: 'Muat 1 Muka' },
                        { id: 'fit-width', label: 'Muat Lebar' },
                        { id: 'actual', label: 'Saiz Asal' },
                      ] as Array<{ id: LembarPrintFitMode; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLembarFitMode(opt.id)}
                        className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                          lembarFitMode === opt.id
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white shadow-sm'
                            : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center">
                  <label className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-[#040D54] cursor-pointer select-none w-full">
                    <input
                      type="checkbox"
                      checked={showLembarGridHeaders}
                      onChange={(e) => setShowLembarGridHeaders(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#3B71F6] cursor-pointer"
                    />
                    <span>Cetak tajuk lajur &amp; nombor baris (A, B, C...)</span>
                  </label>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-indigo-100 pt-3">
              {onSwitchMode ? (
                <button
                  type="button"
                  onClick={() => onSwitchMode('preview')}
                  className="rounded-xl border border-indigo-200 bg-[#EEF2FF] px-3.5 py-2 text-xs font-extrabold text-[#040D54] uppercase hover:bg-indigo-100 transition-colors cursor-pointer"
                >
                  👁️ Buka Pratonton Dahulu (Semak Margin & Teks)
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-extrabold text-[#1E293B] uppercase hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmSavePdf(selectedSize, orientation, {
                      showGridHeaders: showLembarGridHeaders,
                      fitMode: lembarFitMode,
                    });
                    onClose();
                  }}
                  className="rounded-xl bg-[#3B71F6] px-5 py-2 text-xs font-extrabold text-white uppercase shadow-[0_6px_16px_rgba(59,113,246,0.32)] hover:bg-[#2952C2] transition-colors cursor-pointer"
                >
                  🖨️ Sahkan Saiz ({selectedSize.toUpperCase()}) & Simpan PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: Full Print Preview ("Pratonton") Modal (Without the bottom 6 save buttons bar)
  const suratPages = suratWork?.pages?.length
    ? suratWork.pages
    : [
        {
          id: 'p1',
          pageNumber: 1,
          bodyHtml: suratWork?.bodyHtml || '<p>Tiada kandungan teks.</p>',
          textArtItems: suratWork?.textArtItems,
        },
      ];

  const bentangSlides = bentangWork?.slides || [];

  // Precompute exact Page Break tiles for Modul Lembar when printing at 100% scale ("Ikut Garisan Halaman")
  const lembarActualPageBreakInfo = (() => {
    if (moduleType !== 'lembar' || !lembarWork || lembarFitMode !== 'actual') {
      return null;
    }
    const fullColCount = Math.min(
      ALL_COLUMN_LETTERS.length,
      Math.max(1, lembarWork.columnCount || 5)
    );
    const candidateCols = ALL_COLUMN_LETTERS.slice(0, fullColCount);
    const lStyles = lembarWork.cellStyles || {};
    const lColWidths = lembarWork.colWidths || {};
    const lRowHeights = lembarWork.rowHeights || {};
    const defaultRowH = lembarWork.rowHeight || 25;

    let lastUsedColIdx = 0;
    for (let ci = 0; ci < candidateCols.length; ci++) {
      const colKey = candidateCols[ci];
      const hasContent = lembarWork.rows.some(
        (row) =>
          String(row[colKey] ?? '').trim() !== '' ||
          Boolean(lStyles[`${colKey}${row.id}`]?.bgColor)
      );
      if (hasContent) lastUsedColIdx = ci;
    }
    const activeCols = candidateCols.slice(0, Math.max(1, lastUsedColIdx + 1));

    let lastUsedRowIdx = -1;
    for (let ri = 0; ri < lembarWork.rows.length; ri++) {
      const row = lembarWork.rows[ri];
      const hasContent = activeCols.some(
        (colKey) =>
          String(row[colKey] ?? '').trim() !== '' ||
          Boolean(lStyles[`${colKey}${row.id}`]?.bgColor)
      );
      if (hasContent) lastUsedRowIdx = ri;
    }
    const activeRows =
      lastUsedRowIdx >= 0
        ? lembarWork.rows.slice(0, lastUsedRowIdx + 1)
        : lembarWork.rows.slice(0, 1);

    const layout = computeLembarPageBreaks({
      columns: activeCols.map((c) => ({
        key: c,
        widthPx: lColWidths[c] || (lembarWork.isBlankSheet ? 80 : 120),
      })),
      rows: activeRows.map((r) => ({
        id: r.id,
        heightPx: lRowHeights[r.id] || defaultRowH,
      })),
      paperSize: selectedSize,
      orientation,
      margins,
      gridZoom: 1,
    });
    return { activeCols, activeRows, layout };
  })();

  const totalPreviewPages =
    moduleType === 'surat'
      ? suratPages.length
      : moduleType === 'bentang'
      ? Math.max(1, bentangSlides.length)
      : lembarActualPageBreakInfo
      ? Math.max(1, lembarActualPageBreakInfo.layout.tiles.length)
      : 1;

  const safePreviewPageIdx = Math.min(
    Math.max(0, activePreviewPage),
    totalPreviewPages - 1
  );

  const colCount = Math.min(8, lembarWork?.columnCount || 6);
  const colLetters = Array.from({ length: colCount }, (_, i) =>
    String.fromCharCode(65 + i)
  );

  return createPortal(
    <div
      id="pejabat-print-portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040D54]/65 backdrop-blur-sm p-2 sm:p-4 print:static print:block print:p-0 print:m-0 print:bg-white print:w-full print:h-auto print:overflow-visible"
    >
      <div className="pejabat-print-shell flex h-[92vh] w-full max-w-6xl flex-col rounded-[26px] overflow-hidden border border-indigo-200 bg-[#EEF2FF] shadow-[0_24px_64px_rgba(4,13,84,0.34)] print:static print:block print:h-auto print:max-w-none print:w-full print:rounded-none print:border-none print:bg-white print:shadow-none print:overflow-visible">
        {/* Top Modal Header */}
        <div className="pejabat-print-controls flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] px-5 py-3 text-white print:hidden">
          <span className="text-xs font-bold uppercase tracking-wide text-indigo-100">
            Pratonton Cetakan · {moduleNameMap[moduleType]}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-white/30 bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-extrabold text-white uppercase transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
              title="Cetak terus melalui dialog pencetak peranti"
            >
              <span>🖨️ Cetak</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white uppercase hover:bg-white hover:text-[#040D54] transition-colors cursor-pointer"
            >
              ✕ Tutup Pratonton
            </button>
          </div>
        </div>

        {/* Control Toolbar */}
        <div className="pejabat-print-controls flex flex-wrap items-center justify-between gap-3 border-b border-indigo-200 bg-white/95 px-4 py-2.5 text-xs print:hidden">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-extrabold uppercase text-[#040D54]">
              Uji Saiz Kertas:
            </span>
            {PAPER_SIZE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedSize(opt.id)}
                className={`rounded-lg border px-2.5 py-1 text-[10px] font-extrabold uppercase transition-colors cursor-pointer ${
                  selectedSize === opt.id
                    ? 'border-[#3B71F6] bg-[#3B71F6] text-white shadow-sm'
                    : 'border-indigo-200 bg-[#EEF2FF]/60 text-[#040D54] hover:bg-indigo-100'
                }`}
                title={`${opt.label}: ${opt.desc}`}
              >
                {opt.code}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setOrientation((prev) =>
                  prev === 'portrait' ? 'landscape' : 'portrait'
                )
              }
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#040D54] uppercase hover:bg-[#EEF2FF] transition-colors cursor-pointer"
            >
              Orientasi: {orientation === 'portrait' ? '▯ Potret' : '▭ Landskap'}
            </button>

            {moduleType === 'lembar' && (
              <>
                <div className="flex items-center gap-1 rounded-lg border border-indigo-200 bg-[#EEF2FF]/70 p-0.5">
                  {(
                    [
                      { id: 'fit-page', label: 'Muat 1 Muka' },
                      { id: 'fit-width', label: 'Muat Lebar' },
                      { id: 'actual', label: '100%' },
                    ] as Array<{ id: LembarPrintFitMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLembarFitMode(opt.id)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer ${
                        lembarFitMode === opt.id
                          ? 'bg-[#3B71F6] text-white shadow-xs'
                          : 'text-[#040D54] hover:bg-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <span className="px-1.5 font-mono text-[10px] font-extrabold text-[#2952C2]">
                    {Math.round(lembarScaleMetrics.printScale * 100)}%
                  </span>
                </div>

                <label className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#040D54] cursor-pointer select-none hover:bg-[#EEF2FF]">
                  <input
                    type="checkbox"
                    checked={showLembarGridHeaders}
                    onChange={(e) => setShowLembarGridHeaders(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#3B71F6] cursor-pointer"
                  />
                  <span>Cetak tajuk lajur &amp; nombor baris</span>
                </label>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowMarginGuides((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 text-[10px] font-extrabold uppercase transition-colors cursor-pointer ${
                showMarginGuides
                  ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                  : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
              }`}
            >
              {showMarginGuides ? '✓ Sempadan' : 'Sempadan'}
            </button>

            <div className="flex items-center gap-1 rounded-lg border border-indigo-200 bg-[#EEF2FF]/60 px-2 py-0.5">
              <span className="text-[10px] font-extrabold text-[#040D54]">
                Zum: {previewZoom}%
              </span>
              <button
                type="button"
                onClick={() => setPreviewZoom((z) => Math.max(45, z - 15))}
                className="rounded border border-indigo-200 bg-white px-1.5 text-[10px] font-extrabold text-[#040D54] hover:bg-indigo-100 cursor-pointer"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setPreviewZoom(85)}
                className="rounded border border-indigo-200 bg-white px-1.5 text-[10px] font-extrabold text-[#040D54] hover:bg-indigo-100 cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setPreviewZoom((z) => Math.min(150, z + 15))}
                className="rounded border border-indigo-200 bg-white px-1.5 text-[10px] font-extrabold text-[#040D54] hover:bg-indigo-100 cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Multi-Page Navigation Strip */}
        {totalPreviewPages > 1 && (
          <div className="pejabat-print-controls flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 bg-[#EEF2FF] px-4 py-1.5 text-xs print:hidden">
            <span className="font-extrabold uppercase text-[#040D54]">
              📄 Semakan Helaian: Helaian {safePreviewPageIdx + 1} daripada{' '}
              {totalPreviewPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePreviewPageIdx <= 0}
                onClick={() =>
                  setActivePreviewPage((p) => Math.max(0, p - 1))
                }
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#040D54] uppercase hover:bg-indigo-50 disabled:opacity-40 cursor-pointer"
              >
                ◀ Helaian Sebelum
              </button>
              <span className="px-2 font-mono text-xs font-extrabold text-[#040D54]">
                {safePreviewPageIdx + 1} / {totalPreviewPages}
              </span>
              <button
                type="button"
                disabled={safePreviewPageIdx >= totalPreviewPages - 1}
                onClick={() =>
                  setActivePreviewPage((p) =>
                    Math.min(totalPreviewPages - 1, p + 1)
                  )
                }
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#040D54] uppercase hover:bg-indigo-50 disabled:opacity-40 cursor-pointer"
              >
                Helaian Seterusnya ▶
              </button>
            </div>
          </div>
        )}

        {/* Main Preview Canvas Area */}
        <div
          className="pejabat-print-scroll-area flex-1 overflow-auto p-6 flex flex-col items-center gap-6 print:static print:block print:p-0 print:m-0 print:gap-0 print:w-full print:max-w-none print:overflow-visible print:bg-white"
          style={{
            background:
              'linear-gradient(180deg, rgba(123,155,250,0.28) 0%, rgba(237,242,255,0.85) 55%, rgba(250,213,205,0.45) 100%)',
          }}
        >
          {(() => {
            const pageIndicesToRender =
              moduleType === 'surat' && suratPages.length > 1
                ? suratPages.map((_, i) => i)
                : moduleType === 'bentang' && bentangSlides.length > 1
                ? bentangSlides.map((_, i) => i)
                : [safePreviewPageIdx];

            return pageIndicesToRender.map((renderIdx) => {
              const isActiveOnScreen = renderIdx === safePreviewPageIdx;
              const suratPageObj =
                moduleType === 'surat' ? suratPages[renderIdx] : undefined;
              const bentangSlideObj =
                moduleType === 'bentang' ? bentangSlides[renderIdx] : undefined;

              const sheetBgColor =
                moduleType === 'surat'
                  ? suratPageObj?.pageColor || suratWork?.pageColor || '#FFFFFF'
                  : moduleType === 'lembar'
                  ? lembarWork?.pageColor || '#FFFFFF'
                  : '#FFFFFF';
              const sheetBgImage =
                moduleType === 'surat'
                  ? suratPageObj?.backgroundImageUrl ||
                    suratWork?.backgroundImageUrl
                    ? `url(${
                        suratPageObj?.backgroundImageUrl ||
                        suratWork?.backgroundImageUrl
                      })`
                    : suratPageObj?.backgroundGradient ||
                      suratWork?.backgroundGradient ||
                      undefined
                  : undefined;

              return (
                <div
                  key={`sheet-${renderIdx}`}
                  id={isActiveOnScreen ? 'pejabat-print-sheet' : undefined}
                  className={`pejabat-print-page ${
                    moduleType === 'surat' ? 'surat-page overflow-hidden' : ''
                  } relative border border-indigo-200 shadow-[0_18px_45px_rgba(4,13,84,0.18)] transition-all print:border-none print:shadow-none print:w-full print:min-h-0 ${
                    isActiveOnScreen ? '' : 'pejabat-print-only'
                  }`}
                  style={{
                    width: `${sheetW}px`,
                    minHeight: `${sheetH}px`,
                    height: moduleType === 'surat' ? `${sheetH}px` : undefined,
                    maxHeight: moduleType === 'surat' ? `${sheetH}px` : undefined,
                    backgroundColor: sheetBgColor,
                    backgroundImage: sheetBgImage,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {showMarginGuides && isActiveOnScreen && (
                    <div
                      className="pointer-events-none absolute z-20 border-2 border-dashed border-rose-600/80 print:hidden"
                      style={{
                        top: `${mTopPx}px`,
                        bottom: `${mBottomPx}px`,
                        left: `${mLeftPx}px`,
                        right: `${mRightPx}px`,
                      }}
                    >
                      <span className="absolute -top-4 left-1 bg-rose-600 px-1.5 py-0.2 text-[8px] font-mono font-bold text-white uppercase">
                        Sempadan Margin Cetakan ({effectiveMargins.left}mm, {effectiveMargins.top}mm)
                      </span>
                    </div>
                  )}

                  <div
                    className="pejabat-print-margin-box relative z-10 flex flex-col justify-between"
                    style={{
                      paddingTop: `${mTopPx}px`,
                      paddingBottom: `${mBottomPx}px`,
                      paddingLeft: `${mLeftPx}px`,
                      paddingRight: `${mRightPx}px`,
                      minHeight: `${sheetH}px`,
                    }}
                  >
                    {(() => {
                      const cleanHeaderText = sanitizePrintChromeText(headerText);
                      if (!cleanHeaderText) return null;
                      if (moduleType === 'surat' || moduleType === 'lembar') {
                        return (
                          <div className="mb-3 w-full text-center text-[11px] font-medium text-slate-700">
                            {cleanHeaderText}
                          </div>
                        );
                      }
                      return (
                        <div className="pejabat-print-header mb-3 flex items-center justify-between border-b border-slate-300 pb-1 text-[10px] font-bold text-slate-600 print:hidden">
                          <span>{cleanHeaderText}</span>
                        </div>
                      );
                    })()}

                    <div className="flex-1">
                      {moduleType === 'surat' && (
                        <div
                          className="pejabat-surat-print-root space-y-3"
                          style={{
                            fontFamily: suratWork?.fontFamily
                              ? resolvePejabatFontCss(suratWork.fontFamily)
                              : undefined,
                            color: suratWork?.fontColor || '#0A0A0A',
                          }}
                        >
                          {!suratWork?.isBlankSheet && renderIdx === 0 && (
                            <div className="mb-3 space-y-1.5 text-[11px] print:text-[11pt] print:leading-[1.45]">
                              {(suratWork?.senderName ||
                                suratWork?.senderAddress) && (
                                <div className="border-b border-[#0A0A0A] pb-2">
                                  {suratWork?.senderName && (
                                    <p className="font-bold">
                                      {suratWork.senderName}
                                    </p>
                                  )}
                                  {suratWork?.senderAddress && (
                                    <p className="whitespace-pre-line text-[10px] print:text-[10.5pt]">
                                      {suratWork.senderAddress}
                                    </p>
                                  )}
                                </div>
                              )}
                              {(suratWork?.recipientTitle ||
                                suratWork?.recipientAddress ||
                                suratWork?.dateText) && (
                                <div className="flex items-end justify-between gap-2 pt-1">
                                  <div>
                                    {suratWork?.recipientTitle && (
                                      <p className="font-bold">
                                        {suratWork.recipientTitle}
                                      </p>
                                    )}
                                    {suratWork?.recipientAddress && (
                                      <p className="whitespace-pre-line text-[10px] print:text-[10.5pt]">
                                        {suratWork.recipientAddress}
                                      </p>
                                    )}
                                  </div>
                                  {suratWork?.dateText && (
                                    <p className="font-bold text-[10px] print:text-[10.5pt] whitespace-nowrap">
                                      Tarikh: {suratWork.dateText}
                                    </p>
                                  )}
                                </div>
                              )}
                              {suratWork?.salutation && (
                                <p className="pt-1">{suratWork.salutation}</p>
                              )}
                              {suratWork?.subject && (
                                <p className="pt-1 font-bold underline">
                                  {suratWork.subject}
                                </p>
                              )}
                            </div>
                          )}
                          <div
                            className="pejabat-surat-print-body prose prose-sm max-w-none leading-relaxed print:w-full print:max-w-none"
                            style={{
                              fontSize: `${Math.max(
                                9,
                                Math.round(12 * (scale / 2.2))
                              )}px`,
                              color: suratWork?.fontColor || '#0A0A0A',
                            }}
                            dangerouslySetInnerHTML={{
                              __html:
                                suratPageObj?.bodyHtml ||
                                '<p>(Helaian kosong)</p>',
                            }}
                          />
                          {(suratPageObj?.textArtItems || []).length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-3">
                              {(suratPageObj?.textArtItems || []).map((ta) => (
                                <div
                                  key={ta.id}
                                  style={{
                                    width: `${Math.round(ta.widthPx * 0.55)}px`,
                                    height: `${Math.round(ta.heightPx * 0.55)}px`,
                                    transform: ta.rotation
                                      ? `rotate(${ta.rotation}deg)`
                                      : undefined,
                                    transformOrigin: 'center center',
                                  }}
                                >
                                  <TextArtSvg
                                    presetId={ta.presetId}
                                    text={ta.text}
                                    fillColor={ta.fillColor}
                                    strokeColor={ta.strokeColor}
                                    strokeWidth={ta.strokeWidth}
                                    opacityPct={ta.opacityPct}
                                    className="w-full h-full"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                          {(suratPageObj?.drawingDataUrl ||
                            (renderIdx === 0 && suratWork?.drawingDataUrl)) && (
                            <img
                              src={
                                suratPageObj?.drawingDataUrl ||
                                suratWork?.drawingDataUrl
                              }
                              alt="Lukisan Surat"
                              className="mt-2 max-w-full object-contain"
                            />
                          )}
                          {(suratWork?.attachedImages || []).length > 0 &&
                            renderIdx === 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {(suratWork?.attachedImages || []).map((img) => (
                                  <img
                                    key={img.id}
                                    src={img.dataUrl}
                                    alt={img.title || 'Gambar Surat'}
                                    className="max-h-28 border border-[#0A0A0A] object-contain"
                                  />
                                ))}
                              </div>
                            )}
                          {!suratWork?.isBlankSheet &&
                            renderIdx === suratPages.length - 1 &&
                            (suratWork?.motto ||
                              suratWork?.signOffName ||
                              suratWork?.signOffRole) && (
                              <div className="mt-4 space-y-1 text-[11px]">
                                {suratWork?.motto && (
                                  <p className="font-bold">"{suratWork.motto}"</p>
                                )}
                                {(suratWork?.signOffName ||
                                  suratWork?.signOffRole) && (
                                  <div className="pt-2 space-y-0.5">
                                    <p>Saya yang menjalankan amanah,</p>
                                    <p className="pt-5">
                                      ..................................................
                                    </p>
                                    {suratWork?.signOffName && (
                                      <p className="font-bold">
                                        ({suratWork.signOffName})
                                      </p>
                                    )}
                                    {suratWork?.signOffRole && (
                                      <p className="text-[10px]">
                                        {suratWork.signOffRole}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                        </div>
                      )}

                      {moduleType === 'lembar' &&
                        lembarWork &&
                        (() => {
                          const fullColCount = Math.min(
                            ALL_COLUMN_LETTERS.length,
                            Math.max(1, lembarWork.columnCount || 5)
                          );
                          const candidateCols = ALL_COLUMN_LETTERS.slice(
                            0,
                            fullColCount
                          );
                          const lMerges = lembarWork.merges || [];
                          const lStyles = lembarWork.cellStyles || {};
                          const lRowHeights = lembarWork.rowHeights || {};
                          const startMergeMap = new Map<
                            string,
                            { rowSpan: number; colSpan: number }
                          >();
                          const coveredMergeSet = new Set<string>();

                          for (const m of lMerges) {
                            const scIdx = ALL_COLUMN_LETTERS.indexOf(m.startCol);
                            if (scIdx < 0) continue;
                            const rs = Math.max(1, m.rowSpan);
                            const cs = Math.max(1, m.colSpan);
                            if (rs <= 1 && cs <= 1) continue;
                            const sk = `${m.startCol}${m.startRow}`;
                            startMergeMap.set(sk, { rowSpan: rs, colSpan: cs });
                            for (let rr = m.startRow; rr < m.startRow + rs; rr++) {
                              for (let cc = scIdx; cc < scIdx + cs; cc++) {
                                const cl = ALL_COLUMN_LETTERS[cc];
                                if (cl && `${cl}${rr}` !== sk) {
                                  coveredMergeSet.add(`${cl}${rr}`);
                                }
                              }
                            }
                          }

                          const cellImgMap = new Map<
                            string,
                            typeof lembarWork.attachedImages
                          >();
                          for (const img of lembarWork.attachedImages || []) {
                            if (img.cellKey) {
                              const arr = cellImgMap.get(img.cellKey) || [];
                              arr.push(img);
                              cellImgMap.set(img.cellKey, arr);
                            }
                          }

                          // Trim completely unused trailing columns & rows so blank cells never bloat print pages
                          let lastUsedColIdx = 0;
                          for (let ci = 0; ci < candidateCols.length; ci++) {
                            const colKey = candidateCols[ci];
                            const hasContent = lembarWork.rows.some(
                              (row) =>
                                String(row[colKey] ?? '').trim() !== '' ||
                                Boolean(lStyles[`${colKey}${row.id}`]?.bgColor) ||
                                (cellImgMap.get(`${colKey}${row.id}`)?.length ?? 0) > 0
                            );
                            if (hasContent) lastUsedColIdx = ci;
                          }
                          const fullActiveCols = candidateCols.slice(
                            0,
                            Math.max(1, lastUsedColIdx + 1)
                          );

                          let lastUsedRowIdx = -1;
                          for (let ri = 0; ri < lembarWork.rows.length; ri++) {
                            const row = lembarWork.rows[ri];
                            const hasContent = fullActiveCols.some(
                              (colKey) =>
                                String(row[colKey] ?? '').trim() !== '' ||
                                Boolean(lStyles[`${colKey}${row.id}`]?.bgColor) ||
                                (cellImgMap.get(`${colKey}${row.id}`)?.length ?? 0) > 0
                            );
                            if (hasContent) lastUsedRowIdx = ri;
                          }
                          const fullActiveRows =
                            lastUsedRowIdx >= 0
                              ? lembarWork.rows.slice(0, lastUsedRowIdx + 1)
                              : lembarWork.rows.slice(0, 1);

                          // When printing at 100% scale ("Ikut Garisan Halaman"), slice columns & rows by exact Page Break tile
                          const activeTile =
                            lembarActualPageBreakInfo?.layout.tiles[renderIdx] ||
                            null;
                          const activeCols = activeTile
                            ? fullActiveCols.slice(
                                activeTile.colStartIdx,
                                activeTile.colEndIdx + 1
                              )
                            : fullActiveCols;
                          const activeRows = activeTile
                            ? fullActiveRows.slice(
                                activeTile.rowStartIdx,
                                activeTile.rowEndIdx + 1
                              )
                            : fullActiveRows;

                          const floatingChartsAndImgs = (
                            lembarWork.attachedImages || []
                          ).filter(
                            (im) =>
                              !im.cellKey &&
                              im.dataUrl &&
                              (!activeTile || renderIdx === 0)
                          );

                          // Promote Row 1 into <thead> when grid headers are hidden & Row 1 has no vertical rowSpan,
                          // so thead { display: table-header-group; } cleanly repeats the table header on overflow pages.
                          const firstRowHasRowSpan =
                            activeRows.length > 0 &&
                            activeCols.some(
                              (colKey) =>
                                (startMergeMap.get(`${colKey}${activeRows[0].id}`)
                                  ?.rowSpan ?? 1) > 1
                            );
                          const promoteFirstRowToThead =
                            !showLembarGridHeaders &&
                            activeRows.length >= 2 &&
                            !firstRowHasRowSpan;
                          const theadDataRows = promoteFirstRowToThead
                            ? [activeRows[0]]
                            : [];
                          const tbodyDataRows = promoteFirstRowToThead
                            ? activeRows.slice(1)
                            : activeRows;

                          const renderLembarDataRow = (
                            row: SavedLembarWork['rows'][number],
                            rIdx: number,
                            isHeaderRow = false
                          ) => {
                            const rh = lRowHeights[row.id]
                              ? Math.max(16, Math.round(lRowHeights[row.id] * 0.65))
                              : undefined;
                            return (
                              <tr
                                key={row.id || rIdx}
                                style={rh ? { height: `${rh}px` } : undefined}
                                className="break-inside-avoid"
                              >
                                {showLembarGridHeaders && (
                                  <td className="pejabat-lembar-cell-nowrap border border-slate-300 bg-slate-100 px-[3px] py-[1px] text-center font-mono text-[9px] font-bold text-slate-700 whitespace-nowrap leading-[1.1]">
                                    {row.id}
                                  </td>
                                )}
                                {activeCols.map((colKey) => {
                                  const ck = `${colKey}${row.id}`;
                                  if (coveredMergeSet.has(ck)) return null;
                                  const mSpan = startMergeMap.get(ck);
                                  const st = lStyles[ck] || {};
                                  const rawV = String(row[colKey] ?? '');
                                  const cachedV =
                                    row[`__cached_${colKey}`] !== undefined
                                      ? String(row[`__cached_${colKey}`])
                                      : undefined;
                                  const ev = evaluateCell(
                                    rawV,
                                    lembarWork.rows,
                                    new Set(),
                                    cachedV
                                  );
                                  const cImgs = cellImgMap.get(ck) || [];
                                  const noWrap =
                                    cImgs.length === 0 &&
                                    isLembarNoWrapCell(ev.display, ev.numericValue);
                                  const CellTag = isHeaderRow ? 'th' : 'td';
                                  return (
                                    <CellTag
                                      key={colKey}
                                      colSpan={mSpan?.colSpan}
                                      rowSpan={mSpan?.rowSpan}
                                      style={{
                                        backgroundColor: st.bgColor || undefined,
                                        color: st.textColor || '#0A0A0A',
                                        borderTop: st.borderTop || undefined,
                                        borderRight: st.borderRight || undefined,
                                        borderBottom: st.borderBottom || undefined,
                                        borderLeft: st.borderLeft || undefined,
                                        textAlign:
                                          st.align ||
                                          (ev.numericValue !== null
                                            ? 'right'
                                            : 'left'),
                                        fontFamily: st.fontFamily
                                          ? resolvePejabatFontCss(st.fontFamily)
                                          : undefined,
                                        fontSize: st.fontSizePt
                                          ? `${Math.max(
                                              7.5,
                                              Math.min(
                                                12,
                                                Math.round(
                                                  st.fontSizePt * 0.8 * 10
                                                ) / 10
                                              )
                                            )}pt`
                                          : undefined,
                                      }}
                                      className={`border border-slate-300 px-[3px] py-[1px] text-[9pt] leading-[1.1] align-middle ${
                                        noWrap
                                          ? 'pejabat-lembar-cell-nowrap whitespace-nowrap'
                                          : 'whitespace-pre-wrap break-words'
                                      } ${
                                        st.bold
                                          ? 'font-bold'
                                          : isHeaderRow
                                          ? 'font-semibold'
                                          : 'font-normal'
                                      } ${st.italic ? 'italic' : ''} ${
                                        st.underline ? 'underline' : ''
                                      }`}
                                    >
                                      {cImgs.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mb-0.5">
                                          {cImgs.map((im) => (
                                            <img
                                              key={im.id}
                                              src={im.dataUrl}
                                              alt={im.title}
                                              style={{
                                                maxHeight: im.heightPx
                                                  ? `${Math.round(
                                                      im.heightPx * 0.65
                                                    )}px`
                                                  : '56px',
                                              }}
                                              className="object-contain"
                                            />
                                          ))}
                                        </div>
                                      )}
                                      {ev.display}
                                    </CellTag>
                                  );
                                })}
                              </tr>
                            );
                          };

                          // Compute screen preview scale matching exact printed paper ratio
                          const pxPerMm = 96 / 25.4;
                          const printableWMm = Math.max(
                            40,
                            effectiveWidthMm -
                              effectiveMargins.left -
                              effectiveMargins.right
                          );
                          const printableWPx = printableWMm * pxPerMm;
                          const sheetInnerWPx = Math.max(
                            120,
                            sheetW - mLeftPx - mRightPx
                          );
                          const printScale = lembarScaleMetrics.printScale;
                          const screenScale =
                            printScale * (sheetInnerWPx / Math.max(1, printableWPx));
                          const naturalWPx =
                            lembarScaleMetrics.naturalW || printableWPx;
                          const naturalHPx = lembarScaleMetrics.naturalH || 0;
                          const scaledScreenH =
                            naturalHPx > 0
                              ? Math.ceil(naturalHPx * screenScale)
                              : undefined;
                          const scaledPrintH =
                            naturalHPx > 0 && printScale < 0.999
                              ? `${Math.ceil(naturalHPx * printScale)}px`
                              : 'auto';

                          return (
                            <div
                              className="pejabat-lembar-print-root w-full space-y-2 print:static print:w-full print:max-w-none print:overflow-visible"
                              style={
                                {
                                  '--lembar-print-scale': String(printScale),
                                  '--lembar-natural-width': `${Math.ceil(
                                    naturalWPx
                                  )}px`,
                                  '--lembar-scaled-height': scaledPrintH,
                                } as React.CSSProperties
                              }
                            >
                              <div
                                className="pejabat-lembar-scale-outer relative w-full overflow-hidden print:overflow-visible"
                                style={{
                                  height: scaledScreenH
                                    ? `${scaledScreenH}px`
                                    : undefined,
                                }}
                              >
                                <div
                                  ref={lembarFrameRef}
                                  className="pejabat-lembar-scale-frame"
                                  style={{
                                    width: `${Math.ceil(naturalWPx)}px`,
                                    transform: `scale(${screenScale})`,
                                    transformOrigin: 'top left',
                                  }}
                                >
                                  <div className="pejabat-lembar-table-wrap w-full overflow-visible">
                                    <table className="w-auto min-w-full border-collapse border border-[#0A0A0A] text-[9pt] leading-[1.1]">
                                      {(showLembarGridHeaders ||
                                        theadDataRows.length > 0) && (
                                        <thead className="table-header-group">
                                          {showLembarGridHeaders && (
                                            <tr className="bg-[#0B1D3A] text-white break-inside-avoid">
                                              <th className="pejabat-lembar-cell-nowrap border border-[#0A0A0A] px-[3px] py-[1px] text-center font-mono text-[8.5pt] font-bold whitespace-nowrap leading-[1.1]">
                                                #
                                              </th>
                                              {activeCols.map((colKey) => (
                                                <th
                                                  key={colKey}
                                                  className="pejabat-lembar-cell-nowrap border border-[#0A0A0A] px-[3px] py-[1px] text-center font-mono text-[8.5pt] font-bold whitespace-nowrap leading-[1.1]"
                                                >
                                                  {colKey}
                                                </th>
                                              ))}
                                            </tr>
                                          )}
                                          {theadDataRows.map((row, idx) =>
                                            renderLembarDataRow(row, idx, true)
                                          )}
                                        </thead>
                                      )}
                                      <tbody>
                                        {tbodyDataRows.map((row, rIdx) =>
                                          renderLembarDataRow(row, rIdx, false)
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                  {floatingChartsAndImgs.length > 0 && (
                                    <div className="pejabat-lembar-chart w-full space-y-2 pt-2 print:w-full print:max-w-none print:overflow-visible">
                                      {floatingChartsAndImgs.map((im) => (
                                        <img
                                          key={im.id}
                                          src={im.dataUrl}
                                          alt={im.title || 'Graf / Visual Lembar'}
                                          className="pejabat-lembar-floating-img w-full max-w-full h-auto object-contain border border-slate-200 print:border-none"
                                        />
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                      {moduleType === 'bentang' && bentangSlideObj && (() => {
                        const ps = bentangSlideObj;
                        const slideFont = ps.fontFamily
                          ? resolvePejabatFontCss(ps.fontFamily)
                          : undefined;
                        const slideBgColor =
                          ps.pageColor ||
                          (ps.theme === 'navy'
                            ? '#0B1D3A'
                            : ps.theme === 'black' || ps.theme === 'hitam'
                            ? '#0A0A0A'
                            : ps.theme === 'slate' || ps.theme === 'kelabu'
                            ? '#F1F5F9'
                            : '#FFFFFF');
                        const isDarkSlide =
                          ps.theme === 'navy' ||
                          ps.theme === 'black' ||
                          ps.theme === 'hitam';
                        const slideTextColor =
                          ps.fontColor || (isDarkSlide ? '#FFFFFF' : '#0A0A0A');
                        const hasUserTitle = Boolean(
                          ps.title &&
                            ps.title.trim() &&
                            !/^Slaid\s+\d+$/i.test(ps.title.trim())
                        );
                        const hasUserSubtitle = Boolean(
                          ps.subtitle && ps.subtitle.trim()
                        );
                        const hasBodyContent = Boolean(
                          (ps.bodyHtml && ps.bodyHtml.trim()) ||
                            (ps.bodyText && ps.bodyText.trim())
                        );

                        return (
                          <div className="space-y-3">
                            <div
                              style={{
                                fontFamily: slideFont,
                                backgroundColor: slideBgColor,
                                backgroundImage: ps.backgroundImageUrl
                                  ? `url(${ps.backgroundImageUrl})`
                                  : ps.backgroundGradient || undefined,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                color: slideTextColor,
                              }}
                              className="relative overflow-hidden min-h-[340px] border border-slate-200 print:border-none p-4"
                            >
                              {(hasUserTitle || hasUserSubtitle) && (
                                <div className="mb-2 pb-1 relative z-10">
                                  {hasUserTitle && (
                                    <h4 className="text-sm font-bold">
                                      {ps.title}
                                    </h4>
                                  )}
                                  {hasUserSubtitle && (
                                    <p className="text-xs opacity-85">
                                      {ps.subtitle}
                                    </p>
                                  )}
                                </div>
                              )}

                              {hasBodyContent && (
                                <div
                                  style={{
                                    fontSize: ps.fontSizePt
                                      ? `${Math.max(
                                          8,
                                          Math.round(ps.fontSizePt * 0.85)
                                        )}pt`
                                      : undefined,
                                  }}
                                  className="prose prose-sm max-w-none text-xs relative z-10"
                                  dangerouslySetInnerHTML={{
                                    __html: ps.bodyHtml || ps.bodyText || '',
                                  }}
                                />
                              )}

                              {ps.drawingDataUrl && (
                                <img
                                  src={ps.drawingDataUrl}
                                  alt=""
                                  className="pointer-events-none absolute inset-0 w-full h-full object-contain z-10"
                                />
                              )}

                              {(ps.visualElements || [])
                                .filter((ve) => ve.visible !== false)
                                .map((ve) => {
                                  if (ve.kind === 'image' && ve.imageDataUrl) {
                                    return (
                                      <div
                                        key={ve.id}
                                        style={{
                                          position: 'absolute',
                                          left: `${ve.xPct}%`,
                                          top: `${ve.yPct}%`,
                                          width: `${ve.wPct}%`,
                                          height: `${ve.hPct}%`,
                                          transform: ve.rotation
                                            ? `rotate(${ve.rotation}deg)`
                                            : undefined,
                                          opacity: ve.opacity ?? 1,
                                          zIndex: ve.zIndex ?? 15,
                                        }}
                                      >
                                        <img
                                          src={ve.imageDataUrl}
                                          alt={ve.name || ''}
                                          className="w-full h-full"
                                          style={{
                                            objectFit: ve.objectFit || 'contain',
                                          }}
                                        />
                                      </div>
                                    );
                                  }
                                  if (ve.kind === 'textart') {
                                    return (
                                      <div
                                        key={ve.id}
                                        style={{
                                          position: 'absolute',
                                          left: `${ve.xPct}%`,
                                          top: `${ve.yPct}%`,
                                          width: `${ve.wPct}%`,
                                          height: `${ve.hPct}%`,
                                          transform: ve.rotation
                                            ? `rotate(${ve.rotation}deg)`
                                            : undefined,
                                          opacity: ve.opacity ?? 1,
                                          zIndex: ve.zIndex ?? 15,
                                        }}
                                      >
                                        <TextArtSvg
                                          presetId={ve.textArtPresetId || 'r1c1'}
                                          text={ve.text || ''}
                                          className="w-full h-full"
                                        />
                                      </div>
                                    );
                                  }
                                  if (
                                    ve.kind === 'textbox' ||
                                    ve.kind === 'shape'
                                  ) {
                                    return (
                                      <div
                                        key={ve.id}
                                        style={{
                                          position: 'absolute',
                                          left: `${ve.xPct}%`,
                                          top: `${ve.yPct}%`,
                                          width: `${ve.wPct}%`,
                                          height: `${ve.hPct}%`,
                                          transform: ve.rotation
                                            ? `rotate(${ve.rotation}deg)`
                                            : undefined,
                                          opacity: ve.opacity ?? 1,
                                          zIndex: ve.zIndex ?? 15,
                                          backgroundColor:
                                            ve.fillColor || 'transparent',
                                          backgroundImage:
                                            ve.fillGradient || undefined,
                                          border: ve.borderWidth
                                            ? `${ve.borderWidth}px solid ${
                                                ve.borderColor || '#0A0A0A'
                                              }`
                                            : undefined,
                                          borderRadius:
                                            ve.shapeType === 'ellipse'
                                              ? '9999px'
                                              : ve.shapeType === 'roundRect'
                                              ? '10px'
                                              : undefined,
                                          color: ve.textColor || slideTextColor,
                                          fontSize: ve.fontSizePt
                                            ? `${Math.max(
                                                8,
                                                Math.round(ve.fontSizePt * 0.75)
                                              )}pt`
                                            : undefined,
                                          fontWeight: ve.bold ? 700 : undefined,
                                          fontStyle: ve.italic
                                            ? 'italic'
                                            : undefined,
                                          textDecorationLine: ve.underline
                                            ? 'underline'
                                            : undefined,
                                          textAlign: ve.textAlign || 'left',
                                        }}
                                        className="p-1 overflow-hidden"
                                      >
                                        {ve.text || ''}
                                      </div>
                                    );
                                  }
                                  return null;
                                })}

                              {ps.tableData && ps.tableData.length > 0 && (
                                <div
                                  className="slide-table-wrapper bg-transparent text-[#0A0A0A] overflow-hidden"
                                  style={{
                                    position: 'absolute',
                                    top: `${ps.tablePosY ?? 15}%`,
                                    left: `${ps.tablePosX ?? 5}%`,
                                    width: `${ps.tableWidthPct ?? 90}%`,
                                    zIndex: 20,
                                    fontFamily: slideFont,
                                  }}
                                >
                                  <table className="w-full border-collapse text-[10px] bg-transparent text-[#0A0A0A]">
                                    <tbody>
                                      {ps.tableData.map((row, rIdx) => (
                                        <tr key={rIdx}>
                                          {row.map((cell, cIdx) => {
                                            const cellFill =
                                              ps.tableCellColors?.[
                                                `${rIdx}-${cIdx}`
                                              ];
                                            const cellBorder =
                                              ps.tableCellBorders?.[
                                                `${rIdx}-${cIdx}`
                                              ];
                                            return (
                                              <td
                                                key={cIdx}
                                                style={{
                                                  borderTop:
                                                    cellBorder?.borderTop ??
                                                    '1px solid #0A0A0A',
                                                  borderRight:
                                                    cellBorder?.borderRight ??
                                                    '1px solid #0A0A0A',
                                                  borderBottom:
                                                    cellBorder?.borderBottom ??
                                                    '1px solid #0A0A0A',
                                                  borderLeft:
                                                    cellBorder?.borderLeft ??
                                                    '1px solid #0A0A0A',
                                                  backgroundColor:
                                                    cellFill || 'transparent',
                                                  color: '#0A0A0A',
                                                }}
                                                className="px-1.5 py-1 min-h-[18px]"
                                              >
                                                {cell || '\u00A0'}
                                              </td>
                                            );
                                          })}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}

                              {ps.extraTables &&
                                ps.extraTables.map((extraTbl, tIdx) => (
                                  <table
                                    key={tIdx}
                                    className="w-full border-collapse text-[10px] bg-transparent text-[#0A0A0A] mt-2 relative z-20"
                                  >
                                    <tbody>
                                      {extraTbl.map((row, rIdx) => (
                                        <tr key={rIdx}>
                                          {row.map((cell, cIdx) => (
                                            <td
                                              key={cIdx}
                                              className="border border-[#0A0A0A] px-1.5 py-1 bg-transparent"
                                            >
                                              {cell || '\u00A0'}
                                            </td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                ))}

                              {ps.imageDataUrl && (
                                <img
                                  src={ps.imageDataUrl}
                                  alt="Imej Slaid"
                                  className="mt-3 max-h-40 border border-[#0A0A0A] object-contain relative z-10"
                                />
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {moduleType === 'lukis' && (
                        <div className="flex flex-col items-center justify-center w-full">
                          <h4 className="mb-2 self-start text-xs font-black uppercase text-[#0B1D3A] print:hidden">
                            {title} [{selectedSize.toUpperCase()}]
                          </h4>
                          {lukisDataUrl ? (
                            <img
                              src={lukisDataUrl}
                              alt="Pratonton Kanvas Lukis"
                              className="border border-[#0A0A0A] print:border-none print-canvas-image"
                              style={{
                                maxWidth: '100%',
                                maxHeight: '100vh',
                                width: 'auto',
                                height: 'auto',
                                objectFit: 'contain',
                                pageBreakInside: 'avoid',
                              }}
                            />
                          ) : (
                            <p className="text-xs text-slate-500">
                              Tiada imej kanvas.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {(() => {
                      const cleanFooterText = sanitizePrintChromeText(footerText);
                      if (moduleType === 'surat' || moduleType === 'lembar') {
                        if (!cleanFooterText && !showPageNumber) return null;
                        return (
                          <div className="mt-4 flex w-full flex-col items-center justify-center gap-1 pt-2 text-center">
                            {cleanFooterText && (
                              <div className="w-full text-center text-[10px] font-medium text-slate-700">
                                {cleanFooterText}
                              </div>
                            )}
                            {showPageNumber && (
                              <div className="w-full text-center font-mono text-[10px] font-bold text-[#0A0A0A]">
                                {renderIdx + 1}
                              </div>
                            )}
                          </div>
                        );
                      }
                      if (!cleanFooterText) return null;
                      return (
                        <div className="pejabat-print-footer mt-4 flex items-center justify-between pt-1 text-[10px] font-bold text-slate-600 print:hidden">
                          <span>{cleanFooterText}</span>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>
    </div>,
    document.body
  );
};
