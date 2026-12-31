import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  FileText,
  FolderOpen,
  Save,
  Download,
  Printer,
  Trash2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Type,
  RotateCw,
  Copy,
  X,
  Check,
  FilePlus2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Search,
  ScanText,
  Link2,
  PenTool,
  Sparkles,
  Layers,
  LayoutGrid,
  GripVertical,
  Pencil,
  Scissors,
  ClipboardPaste,
  Globe,
} from 'lucide-react';
import {
  CLIPBOARD_BLOCKED_TOAST,
  buildTableHtmlFromData,
  detectSelectedTableInEditor,
  extractTableDataFromElement,
  insertTableHtmlIntoActiveEditor,
  insertTextIntoActiveEditor,
  performEditorTextClipboardAction,
  readPejabatClipboard,
  sanitizeTableHtml,
  writePejabatClipboard,
  writePejabatTableClipboard,
} from '../utils/pejabatClipboard';
import {
  PEJABAT_FONT_OPTIONS,
  PdfImageItem,
  PdfPageItem,
  PdfTextBoxItem,
  SavedLukisWork,
  SavedPdfWork,
  SavedWork,
} from '../types/pejabat';
import { saveModuleIsolatedDraft } from '../utils/offlineStorage';
import {
  isLowMemoryDevice,
  loadImageFileToDataUrl,
} from '../utils/imageOperations';
import {
  ACCEPT_IMAGE_FILES,
  ACCEPT_PDF_OR_IMAGE_FILES,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import { PdfOcrLangMode } from '../utils/multiFormatAndOcr';
import {
  PdfSelectionRectPct,
  copyImageDataUrlToClipboardReliable,
  copyTextToClipboardReliable,
  createBlankPdfPage,
  createFreshSavedPdfWork,
  cropPdfRegionToCanvasAndDataUrl,
  ensurePdfPageRendered,
  exportSavedPdfWorkToDocx,
  exportSavedPdfWorkToFile,
  exportSavedPdfWorkToPng,
  extractPdfTextFromSessionPages,
  getPdfOcrLangLabel,
  getPdfPaperDimensions,
  importPdfFileToPages,
  renderSinglePdfPageToDataUrl,
  resolvePdfFontCss,
  runPdfPageBilingualOcr,
  runPdfRegionOcrFromCanvas,
} from '../utils/pdfModuleUtils';
import {
  importLocalHtmlFileToPdfWork,
  importPdfOrHtmlFromUrl,
} from '../utils/pdfHtmlImport';
import { PautanDialogModal } from './TextCaseAndLinkControls';
import {
  TANDA_LINK_META,
  TandaStudioModals,
  isSafeTandaHref,
} from './LukisTandaModals';
import {
  applyHyperlinkToDomRange,
  getExistingLinkFromRange,
  normalizeManualHttpUrl,
} from '../utils/textTransformAndLink';
import {
  applyInlineStyleToRange,
  getValidCaretOrRange,
  getValidNonCollapsedRange,
  insertStyledCaretSpan,
  isRangeAllStyledWith,
  plainTextToRichHtml,
  sanitizeRichTextHtml,
} from '../utils/richTextSelection';

export interface PdfModuleProps {
  activeWork: SavedPdfWork;
  savedWorks: SavedWork[];
  onSaveToLaci: (work: SavedPdfWork) => void;
  onOpenWork: (work: SavedWork) => void;
  undoSignal?: number;
  redoSignal?: number;
  onUndoAvailabilityChange?: (canUndo: boolean) => void;
  onRedoAvailabilityChange?: (canRedo: boolean) => void;
  initialDeviceFiles?: File[] | null;
  onClearInitialDeviceFiles?: () => void;
}

type PdfRibbonTab = 'fail' | 'tulis' | 'foto' | 'bubuh';

const PDF_FONT_CHOICES: Array<{ val: string; label: string }> = [
  { val: 'arial', label: 'Arial (Piawai)' },
  ...PEJABAT_FONT_OPTIONS.map((f) => ({ val: f.val, label: f.label })),
];

const PDF_FONT_SIZES = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48, 54, 60,
];

const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.2;

function clampZoom(val: number): number {
  return Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, val)) * 100) / 100;
}

function formatCurrentTimestamp(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('ms-MY', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export const PdfModule: React.FC<PdfModuleProps> = ({
  activeWork,
  savedWorks,
  onSaveToLaci,
  onOpenWork,
  undoSignal = 0,
  redoSignal = 0,
  onUndoAvailabilityChange,
  onRedoAvailabilityChange,
  initialDeviceFiles = null,
  onClearInitialDeviceFiles,
}) => {
  const normalizedInitialDoc = useMemo<SavedPdfWork>(() => {
    const pages =
      activeWork.pages && activeWork.pages.length > 0
        ? activeWork.pages
        : [
            createBlankPdfPage(
              1,
              activeWork.paperSize || 'a4',
              activeWork.orientation || 'portrait',
              activeWork.pageColor || '#FFFFFF'
            ),
          ];
    return {
      ...activeWork,
      paperSize: activeWork.paperSize || 'a4',
      orientation: activeWork.orientation || 'portrait',
      fontFamily: activeWork.fontFamily || 'arial',
      fontSizePt: activeWork.fontSizePt || 12,
      lineSpacing: activeWork.lineSpacing || '1.5',
      pageColor: activeWork.pageColor || '#FFFFFF',
      pages,
      activePageIndex: Math.min(
        Math.max(0, activeWork.activePageIndex || 0),
        pages.length - 1
      ),
    };
  }, [activeWork]);

  const [doc, setDoc] = useState<SavedPdfWork>(normalizedInitialDoc);
  const [activeTab, setActiveTab] = useState<PdfRibbonTab | null>(null);
  const [textColor, setTextColor] = useState<string>('#000000');
  const [highlightColor, setHighlightColor] = useState<string>('#FEF08A');
  const [zoom, setZoom] = useState<number>(0.85);
  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;

  const [selectedItem, setSelectedItem] = useState<{
    kind: 'textbox' | 'image';
    id: string;
  } | null>(null);
  const [focusedTextBoxId, setFocusedTextBoxId] = useState<string | null>(null);
  const freeTextEditRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const savedPdfTextBoxSelectionRef = useRef<{
    textBoxId: string;
    el: HTMLElement;
    range: Range;
    hasHighlight: boolean;
  } | null>(null);
  const lastTapRef = useRef<{ id: string; time: number }>({ id: '', time: 0 });
  const dragMovedRef = useRef<boolean>(false);

  useEffect(() => {
    const handlePdfTextBoxSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const anchorEl =
        range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement;
      const editableTbEl = anchorEl?.closest(
        '[data-pdf-textbox-id][contenteditable="true"]'
      ) as HTMLElement | null;
      if (editableTbEl && editableTbEl.contains(range.endContainer)) {
        const tbId = editableTbEl.getAttribute('data-pdf-textbox-id') || '';
        if (tbId) {
          const hasHighlight =
            !range.collapsed &&
            range.toString().replace(/\u200B/g, '').length > 0;
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: tbId,
            el: editableTbEl,
            range: range.cloneRange(),
            hasHighlight,
          };
          if (hasHighlight) {
            setActiveTab('tulis');
          }
        }
      }
    };
    document.addEventListener('selectionchange', handlePdfTextBoxSelectionChange);
    return () =>
      document.removeEventListener(
        'selectionchange',
        handlePdfTextBoxSelectionChange
      );
  }, []);

  // Modals & status notices
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [busyStatusMessage, setBusyStatusMessage] = useState<string>('');
  const [isCurrentPageLoading, setIsCurrentPageLoading] = useState<boolean>(false);
  const [isPageJumpOpen, setIsPageJumpOpen] = useState<boolean>(false);
  const [pageJumpInput, setPageJumpInput] = useState<string>('');
  const [isLaciPdfModalOpen, setIsLaciPdfModalOpen] = useState<boolean>(false);
  const [isBaharuChoiceOpen, setIsBaharuChoiceOpen] = useState<boolean>(false);
  const [isSaveLaciModalOpen, setIsSaveLaciModalOpen] = useState<boolean>(false);
  const [saveLaciName, setSaveLaciName] = useState<string>('');
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState<boolean>(false);
  const [printFileName, setPrintFileName] = useState<string>('');
  const [previewPageMap, setPreviewPageMap] = useState<Record<number, string>>(
    {}
  );
  const [previewPageIndex, setPreviewPageIndex] = useState<number>(0);
  const [previewZoom, setPreviewZoom] = useState<number>(100);
  const [isRenderingPreview, setIsRenderingPreview] = useState<boolean>(false);

  // Bubuh: Cari Teks (Keyword Search), Pengecaman Teks (OCR Arab, Inggeris & BM), Pautan, Tanda, Susunan, Foto
  const [isSearchBarOpen, setIsSearchBarOpen] = useState<boolean>(false);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [activeMatchIdx, setActiveMatchIdx] = useState<number>(0);
  const searchIndexCancelRef = useRef<boolean>(false);

  const [isOcrModalOpen, setIsOcrModalOpen] = useState<boolean>(false);
  const [ocrLangMode, setOcrLangMode] = useState<PdfOcrLangMode>('eng+msa+ara');
  const [ocrIsRunning, setOcrIsRunning] = useState<boolean>(false);
  const [ocrProgressPct, setOcrProgressPct] = useState<number>(0);
  const [ocrStatusText, setOcrStatusText] = useState<string>('');
  const [ocrResultText, setOcrResultText] = useState<string>('');
  const [ocrSummaryBadge, setOcrSummaryBadge] = useState<string>('');

  const [pautanDialogState, setPautanDialogState] = useState<{
    open: boolean;
    selectedText: string;
    initialUrl: string;
    targetMode: 'textbox-range' | 'textbox' | 'body' | 'new';
  }>({ open: false, selectedText: '', initialUrl: '', targetMode: 'new' });
  const pautanSavedRangeRef = useRef<Range | null>(null);
  const pautanSavedTextBoxIdRef = useRef<string | null>(null);

  const [isTandaMenuOpen, setIsTandaMenuOpen] = useState<boolean>(false);
  const [isLukisPhotoModalOpen, setIsLukisPhotoModalOpen] = useState<boolean>(false);

  // HTML / Pautan Web PDF Modal
  const [isHtmlImportModalOpen, setIsHtmlImportModalOpen] = useState<boolean>(false);
  const [htmlUrlInput, setHtmlUrlInput] = useState<string>('');
  const [htmlModalError, setHtmlModalError] = useState<string | null>(null);
  const [isHtmlLoading, setIsHtmlLoading] = useState<boolean>(false);
  const [htmlStatusText, setHtmlStatusText] = useState<string>('');

  // Susunan Muka Surat (Swipe/Drag Page Reordering & Page Deletion)
  const [isPageReorderOpen, setIsPageReorderOpen] = useState<boolean>(false);
  const [reorderDraftPages, setReorderDraftPages] = useState<
    Array<{ page: PdfPageItem; thumbUrl: string }>
  >([]);
  const [selectedReorderPageIds, setSelectedReorderPageIds] = useState<string[]>(
    []
  );
  const [isLoadingReorderThumbs, setIsLoadingReorderThumbs] = useState<boolean>(false);
  const [draggingPageIdx, setDraggingPageIdx] = useState<number | null>(null);
  const draggingPageIdxRef = useRef<number | null>(null);
  const reorderCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reorderThumbCancelRef = useRef<boolean>(false);

  // 1.5s Long-Press + Drag PDF Text & Photo Selection (Powered by OCR)
  const [holdIndicator, setHoldIndicator] = useState<{
    xPct: number;
    yPct: number;
    progress: number;
  } | null>(null);
  const [isLongPressDragging, setIsLongPressDragging] = useState<boolean>(false);
  const [pdfSelectionRect, setPdfSelectionRect] =
    useState<PdfSelectionRectPct | null>(null);
  const [livePdfResizeBadge, setLivePdfResizeBadge] = useState<{
    kind: 'image' | 'selection';
    id?: string;
    w: number;
    h: number;
    dir?: string;
  } | null>(null);
  const [selectionOcrLoading, setSelectionOcrLoading] = useState<boolean>(false);
  const [selectionOcrProgress, setSelectionOcrProgress] = useState<number>(0);
  const [selectionOcrStatus, setSelectionOcrStatus] = useState<string>('');
  const [selectionExtractedText, setSelectionExtractedText] = useState<string>('');
  const [selectionPhotoDataUrl, setSelectionPhotoDataUrl] = useState<string | null>(
    null
  );
  const copiedPdfPhotoRef = useRef<string | null>(null);
  const suppressNextWorkspaceClickRef = useRef<boolean>(false);
  const selectionRunIdRef = useRef<number>(0);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressProgressIntervalRef = useRef<number | null>(null);
  const longPressStateRef = useRef<{
    holding: boolean;
    isSelecting: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startXPct: number;
    startYPct: number;
    startedAt: number;
    currentRect: PdfSelectionRectPct | null;
  }>({
    holding: false,
    isSelecting: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startXPct: 0,
    startYPct: 0,
    startedAt: 0,
    currentRect: null,
  });

  // History for Undo / Redo
  const [historyStack, setHistoryStack] = useState<PdfPageItem[][]>([
    normalizedInitialDoc.pages,
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const historyIndexRef = useRef<number>(0);
  historyIndexRef.current = historyIndex;

  // Refs
  const pdfFileInputRef = useRef<HTMLInputElement>(null);
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const htmlFileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const workspaceScrollRef = useRef<HTMLDivElement>(null);
  const pageSheetRef = useRef<HTMLDivElement>(null);
  const bodyEditorRef = useRef<HTMLDivElement>(null);

  // Workspace Gesture Refs (Pinch Zoom & Swipe Page Navigation)
  const pinchStateRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
  }>({ active: false, startDist: 0, startZoom: 1 });

  const swipeStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startScrollLeft: number;
    startScrollTop: number;
  }>({ active: false, startX: 0, startY: 0, startScrollLeft: 0, startScrollTop: 0 });

  const pointerSwipeRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startScrollLeft: number;
    startScrollTop: number;
    hasPanned: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startScrollLeft: 0,
    startScrollTop: 0,
    hasPanned: false,
  });

  // Drag / Resize state for floating images & text boxes
  const dragOpRef = useRef<{
    kind: 'textbox' | 'image';
    id: string;
    mode: 'move' | 'resize';
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const docRef = useRef<SavedPdfWork>(doc);
  docRef.current = doc;

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  // Re-sync when activeWork changes (e.g., opened a different PDF from Laci)
  useEffect(() => {
    setDoc(normalizedInitialDoc);
    setHistoryStack([normalizedInitialDoc.pages]);
    setHistoryIndex(0);
    setSelectedItem(null);
    setFocusedTextBoxId(null);
  }, [normalizedInitialDoc.id]);

  // Fit PDF page cleanly into viewport width on initial mount & window resize
  const fitPageToViewport = useCallback(() => {
    const scroller = workspaceScrollRef.current;
    if (!scroller) return;
    const activePg = docRef.current.pages[docRef.current.activePageIndex] || docRef.current.pages[0];
    const dims = getPdfPaperDimensions(
      docRef.current.paperSize,
      docRef.current.orientation
    );
    const pageW = activePg?.widthPx || dims.widthPx;
    const availW = Math.max(280, scroller.clientWidth - 28);
    const fitted = Math.min(1.05, Math.max(MIN_ZOOM, availW / pageW));
    setZoom(clampZoom(fitted));
  }, []);

  useEffect(() => {
    fitPageToViewport();
    const onResize = () => fitPageToViewport();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitPageToViewport, normalizedInitialDoc.id]);

  // Isolated draft auto-save (debounced) so "Buka yang Lalu" works seamlessly
  // For large lazy-session PDFs (> 30 pages), strip transient backgroundImageUrl on non-first pages
  // to stay well within offline browser storage quotas.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const payloadToSave: SavedPdfWork =
        doc.sourcePdfId && doc.pages.length > 30
          ? {
              ...doc,
              pages: doc.pages.map((pg, idx) =>
                idx === 0 || !pg.sourcePdfId
                  ? pg
                  : { ...pg, backgroundImageUrl: undefined }
              ),
            }
          : doc;
      void saveModuleIsolatedDraft('pdf', payloadToSave);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [doc]);

  // On-demand lazy rendering for large PDFs (400+ pages):
  // Hydrates the active page + prefetches adjacent pages while keeping memory bounded.
  useEffect(() => {
    const latestDoc = docRef.current;
    const activeIdx = latestDoc.activePageIndex || 0;
    const activePg = latestDoc.pages[activeIdx];
    if (!activePg || !activePg.sourcePdfId) {
      setIsCurrentPageLoading(false);
      return;
    }

    let cancelled = false;
    const hydratePageAt = async (idx: number, isPrimary: boolean) => {
      const targetPg = docRef.current.pages[idx];
      if (!targetPg || !targetPg.sourcePdfId || targetPg.backgroundImageUrl) {
        if (isPrimary && !cancelled) setIsCurrentPageLoading(false);
        return;
      }
      if (isPrimary) setIsCurrentPageLoading(true);
      const rendered = await ensurePdfPageRendered(targetPg);
      if (cancelled) return;
      if (rendered) {
        setDoc((prev) => {
          if (!prev.pages[idx] || prev.pages[idx].id !== targetPg.id) {
            return prev;
          }
          const hydratedCount = prev.pages.reduce(
            (acc, p) => acc + (p.sourcePdfId && p.backgroundImageUrl ? 1 : 0),
            0
          );
          const shouldPrune = hydratedCount > 45;
          const nextPages = prev.pages.map((p, pIdx) => {
            if (pIdx === idx) {
              return {
                ...p,
                widthPx: rendered.widthPx,
                heightPx: rendered.heightPx,
                backgroundImageUrl: rendered.backgroundImageUrl,
                extractedText: p.extractedText || rendered.extractedText,
                extractedTextSpans:
                  p.extractedTextSpans && p.extractedTextSpans.length > 0
                    ? p.extractedTextSpans
                    : rendered.extractedTextSpans,
              };
            }
            if (
              shouldPrune &&
              p.sourcePdfId &&
              p.backgroundImageUrl &&
              Math.abs(pIdx - activeIdx) > 22
            ) {
              return { ...p, backgroundImageUrl: undefined };
            }
            return p;
          });
          return { ...prev, pages: nextPages };
        });
      }
      if (isPrimary && !cancelled) {
        setIsCurrentPageLoading(false);
      }
    };

    void (async () => {
      await hydratePageAt(activeIdx, true);
      if (cancelled) return;
      if (activeIdx + 1 < docRef.current.pages.length) {
        void hydratePageAt(activeIdx + 1, false);
      }
      if (activeIdx - 1 >= 0) {
        void hydratePageAt(activeIdx - 1, false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [doc.activePageIndex, doc.sourcePdfId, doc.id]);

  // On-demand Print Preview page rendering (renders only the visible page so 400+ pages never freeze)
  useEffect(() => {
    if (!isPrintPreviewOpen) return;
    const latestDoc = docRef.current;
    const safeIdx = Math.min(
      Math.max(0, previewPageIndex),
      Math.max(0, latestDoc.pages.length - 1)
    );
    if (previewPageMap[safeIdx]) {
      setIsRenderingPreview(false);
      return;
    }
    const targetPg = latestDoc.pages[safeIdx];
    if (!targetPg) return;

    let cancelled = false;
    setIsRenderingPreview(true);
    void (async () => {
      try {
        const url = await renderSinglePdfPageToDataUrl(
          targetPg,
          latestDoc,
          1.4,
          'image/jpeg',
          0.86
        );
        if (cancelled) return;
        setPreviewPageMap((prev) => ({ ...prev, [safeIdx]: url }));
      } catch {
        if (!cancelled) {
          showToast('Gagal menjana pratonton halaman ini.');
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPreview(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isPrintPreviewOpen, previewPageIndex, previewPageMap, showToast]);

  // Background text extraction for Cari Teks on large lazy PDFs (400+ pages)
  useEffect(() => {
    if (!isSearchBarOpen || !searchKeyword.trim() || !doc.sourcePdfId) return;
    const unextractedPageNumbers = docRef.current.pages
      .filter((pg) => pg.sourcePdfId && pg.sourcePageNumber && !pg.extractedText)
      .map((pg) => pg.sourcePageNumber as number);
    if (unextractedPageNumbers.length === 0) return;

    searchIndexCancelRef.current = false;
    void extractPdfTextFromSessionPages(
      doc.sourcePdfId,
      unextractedPageNumbers,
      (batch) => {
        if (searchIndexCancelRef.current) return;
        const byPageNum = new Map(batch.map((b) => [b.pageNumber, b]));
        setDoc((prev) => ({
          ...prev,
          pages: prev.pages.map((pg) => {
            if (!pg.sourcePageNumber) return pg;
            const hit = byPageNum.get(pg.sourcePageNumber);
            if (!hit) return pg;
            return {
              ...pg,
              extractedText: pg.extractedText || hit.extractedText,
              extractedTextSpans:
                pg.extractedTextSpans && pg.extractedTextSpans.length > 0
                  ? pg.extractedTextSpans
                  : hit.extractedTextSpans,
            };
          }),
        }));
      },
      () => searchIndexCancelRef.current
    );

    return () => {
      searchIndexCancelRef.current = true;
    };
  }, [isSearchBarOpen, searchKeyword, doc.sourcePdfId]);

  // =========================================================================
  // WORKSPACE GESTURES: PINCH IN/OUT ZOOM & SWIPE LEFT/RIGHT PAGE NAVIGATION
  // Supports Touchscreens + ChromeOS 103 Trackpad Pinch (ctrlKey wheel)
  // =========================================================================

  const handleSelectPdfPage = useCallback(
    (targetIdx: number) => {
      const current = docRef.current;
      const safeIdx = Math.min(
        current.pages.length - 1,
        Math.max(0, targetIdx)
      );
      if (safeIdx === current.activePageIndex) return;
      setSelectedItem(null);
      setFocusedTextBoxId(null);
      setDoc((prev) => ({
        ...prev,
        activePageIndex: safeIdx,
      }));
      showToast(`Helaian ${safeIdx + 1} / ${current.pages.length}`);
    },
    [showToast]
  );

  const navigatePageByDelta = useCallback(
    (delta: number) => {
      const current = docRef.current;
      if (current.pages.length <= 1) return;
      const nextIdx = Math.min(
        current.pages.length - 1,
        Math.max(0, current.activePageIndex + delta)
      );
      if (nextIdx === current.activePageIndex) return;
      handleSelectPdfPage(nextIdx);
    },
    [handleSelectPdfPage]
  );

  useEffect(() => {
    const el = workspaceScrollRef.current;
    if (!el) return;

    const getTouchDistance = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const handleTouchStart = (e: TouchEvent) => {
      if (dragOpRef.current) return;
      if (e.touches.length === 2) {
        swipeStateRef.current.active = false;
        // Cancel any pending 1.5s long-press hold when user starts pinch zoom
        if (longPressTimerRef.current) {
          window.clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }
        if (longPressProgressIntervalRef.current) {
          window.clearInterval(longPressProgressIntervalRef.current);
          longPressProgressIntervalRef.current = null;
        }
        longPressStateRef.current.holding = false;
        longPressStateRef.current.isSelecting = false;
        setHoldIndicator(null);
        setIsLongPressDragging(false);
        const dist = getTouchDistance(e.touches[0], e.touches[1]);
        pinchStateRef.current = {
          active: true,
          startDist: Math.max(10, dist),
          startZoom: zoomRef.current,
        };
      } else if (e.touches.length === 1) {
        const target = e.target as HTMLElement | null;
        // Avoid interfering with direct inline text editing or dragging free text
        if (
          target &&
          (target.tagName === 'TEXTAREA' ||
            target.isContentEditable ||
            Boolean(target.closest('[data-pdf-free-text="true"]')))
        ) {
          swipeStateRef.current.active = false;
          return;
        }
        pinchStateRef.current.active = false;
        swipeStateRef.current = {
          active: true,
          startX: e.touches[0].clientX,
          startY: e.touches[0].clientY,
          startScrollLeft: el.scrollLeft,
          startScrollTop: el.scrollTop,
        };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (longPressStateRef.current.isSelecting) {
        e.preventDefault();
        return;
      }
      if (e.touches.length === 2 && pinchStateRef.current.active) {
        e.preventDefault();
        const dist = getTouchDistance(e.touches[0], e.touches[1]);
        const scaleRatio = dist / pinchStateRef.current.startDist;
        setZoom(clampZoom(pinchStateRef.current.startZoom * scaleRatio));
        return;
      }
      // Single-finger 2D pan (left/right & up/down) when document is zoomed/spread wider or taller than viewport
      if (e.touches.length === 1 && swipeStateRef.current.active) {
        const maxSL = Math.max(0, el.scrollWidth - el.clientWidth);
        const maxST = Math.max(0, el.scrollHeight - el.clientHeight);
        if (maxSL > 2 || maxST > 2) {
          const dx = e.touches[0].clientX - swipeStateRef.current.startX;
          const dy = e.touches[0].clientY - swipeStateRef.current.startY;
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            if (maxSL > 2) {
              el.scrollLeft = Math.max(
                0,
                Math.min(maxSL, swipeStateRef.current.startScrollLeft - dx)
              );
            }
            if (maxST > 2) {
              el.scrollTop = Math.max(
                0,
                Math.min(maxST, swipeStateRef.current.startScrollTop - dy)
              );
            }
          }
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (longPressStateRef.current.isSelecting) {
        swipeStateRef.current.active = false;
        return;
      }
      if (pinchStateRef.current.active) {
        if (e.touches.length < 2) {
          pinchStateRef.current.active = false;
        }
        return;
      }
      if (swipeStateRef.current.active && e.changedTouches.length === 1) {
        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const dx = endX - swipeStateRef.current.startX;
        const dy = endY - swipeStateRef.current.startY;
        const startSL = swipeStateRef.current.startScrollLeft;
        swipeStateRef.current.active = false;

        // Only trigger page turn swipe if the document is NOT horizontally scrollable,
        // or if the user started the swipe already at the extreme left/right edge without panning inward
        const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
        const didHorizontalPan = Math.abs(el.scrollLeft - startSL) > 10;
        if (
          !didHorizontalPan &&
          Math.abs(dx) > 56 &&
          Math.abs(dx) > Math.abs(dy) * 1.35
        ) {
          if (dx < 0 && startSL >= maxScrollLeft - 4) {
            // Swipe left -> next page
            navigatePageByDelta(1);
          } else if (dx > 0 && startSL <= 4) {
            // Swipe right -> previous page
            navigatePageByDelta(-1);
          }
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // ChromeOS 103 trackpad pinch-to-zoom & Ctrl+Wheel
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = Math.exp(-e.deltaY * 0.0055);
        setZoom((prev) => clampZoom(prev * factor));
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    el.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
      el.removeEventListener('wheel', handleWheel);
    };
  }, [navigatePageByDelta]);

  const currentPage =
    doc.pages[doc.activePageIndex] ||
    doc.pages[0] ||
    createBlankPdfPage(1, doc.paperSize, doc.orientation, doc.pageColor);

  const defaultPaperDims = getPdfPaperDimensions(doc.paperSize, doc.orientation);
  const pageWidthPx = currentPage.widthPx || defaultPaperDims.widthPx;
  const pageHeightPx = currentPage.heightPx || defaultPaperDims.heightPx;

  // Push pages snapshot into history stack
  const commitPages = useCallback(
    (
      updater: (prevPages: PdfPageItem[]) => PdfPageItem[],
      nextActiveIdx?: number
    ) => {
      setDoc((prev) => {
        const updatedPages = updater(prev.pages);
        const safeIdx =
          nextActiveIdx !== undefined
            ? Math.min(Math.max(0, nextActiveIdx), updatedPages.length - 1)
            : Math.min(prev.activePageIndex, updatedPages.length - 1);

        const maxPdfHistory = isLowMemoryDevice() ? 10 : 18;
        setHistoryStack((hPrev) => {
          const sliced = hPrev.slice(0, historyIndexRef.current + 1);
          const nextStack = [...sliced, updatedPages].slice(-maxPdfHistory);
          setHistoryIndex(nextStack.length - 1);
          return nextStack;
        });

        return {
          ...prev,
          pages: updatedPages,
          activePageIndex: safeIdx,
          isBlankDocument: false,
          updatedAt: formatCurrentTimestamp(),
        };
      });
    },
    []
  );

  const updateCurrentPage = useCallback(
    (updater: (pg: PdfPageItem) => PdfPageItem, recordHistory = true) => {
      if (recordHistory) {
        commitPages((pages) =>
          pages.map((pg, idx) =>
            idx === docRef.current.activePageIndex ? updater(pg) : pg
          )
        );
      } else {
        setDoc((prev) => ({
          ...prev,
          pages: prev.pages.map((pg, idx) =>
            idx === prev.activePageIndex ? updater(pg) : pg
          ),
          isBlankDocument: false,
          updatedAt: formatCurrentTimestamp(),
        }));
      }
    },
    [commitPages]
  );

  // Wire Undo / Redo availability up to App.tsx top bar
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < historyStack.length - 1;

  useEffect(() => {
    onUndoAvailabilityChange?.(canUndo);
  }, [canUndo, onUndoAvailabilityChange]);

  useEffect(() => {
    onRedoAvailabilityChange?.(canRedo);
  }, [canRedo, onRedoAvailabilityChange]);

  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    const snapshot = historyStack[nextIdx];
    if (!snapshot) return;
    setHistoryIndex(nextIdx);
    setDoc((prev) => ({
      ...prev,
      pages: snapshot,
      activePageIndex: Math.min(prev.activePageIndex, snapshot.length - 1),
    }));
  }, [historyIndex, historyStack]);

  const handleRedo = useCallback(() => {
    if (historyIndex >= historyStack.length - 1) return;
    const nextIdx = historyIndex + 1;
    const snapshot = historyStack[nextIdx];
    if (!snapshot) return;
    setHistoryIndex(nextIdx);
    setDoc((prev) => ({
      ...prev,
      pages: snapshot,
      activePageIndex: Math.min(prev.activePageIndex, snapshot.length - 1),
    }));
  }, [historyIndex, historyStack]);

  const lastUndoSigRef = useRef<number>(undoSignal);
  useEffect(() => {
    if (undoSignal !== lastUndoSigRef.current) {
      lastUndoSigRef.current = undoSignal;
      handleUndo();
    }
  }, [undoSignal, handleUndo]);

  const lastRedoSigRef = useRef<number>(redoSignal);
  useEffect(() => {
    if (redoSignal !== lastRedoSigRef.current) {
      lastRedoSigRef.current = redoSignal;
      handleRedo();
    }
  }, [redoSignal, handleRedo]);

  // Sync contentEditable DOM when switching pages or undoing/redoing
  useEffect(() => {
    const el = bodyEditorRef.current;
    if (!el) return;
    if (el.innerHTML !== (currentPage.bodyHtml || '')) {
      el.innerHTML = currentPage.bodyHtml || '';
    }
  }, [currentPage.id, currentPage.bodyHtml]);

  // =========================================================================
  // TOOLBAR "FAIL" ACTIONS (Baharu, Buka PDF, Laci, Simpan Laci, Simpan PDF, Cetak)
  // =========================================================================

  const insertImageDataUrl = useCallback(
    (
      dataUrl: string,
      title = 'Gambar',
      defaultWPct = 38,
      hyperlinkUrl?: string
    ) => {
      const probe = new Image();
      probe.onload = () => {
        const natW = Math.max(1, probe.naturalWidth);
        const natH = Math.max(1, probe.naturalHeight);
        const aspect = natH / natW;
        let wPct = defaultWPct;
        let hPx = (wPct / 100) * pageWidthPx * aspect;
        let hPct = (hPx / pageHeightPx) * 100;
        if (hPct > 68) {
          hPct = 68;
          const adjustedWPx = ((hPct / 100) * pageHeightPx) / Math.max(0.01, aspect);
          wPct = Math.max(8, (adjustedWPx / pageWidthPx) * 100);
        } else if (hPct < 6) {
          hPct = 6;
          const adjustedWPx = ((hPct / 100) * pageHeightPx) / Math.max(0.01, aspect);
          wPct = Math.min(88, Math.max(8, (adjustedWPx / pageWidthPx) * 100));
        }
        const newImg: PdfImageItem = {
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl,
          title,
          xPct: Math.min(55, 14 + ((currentPage.images.length * 5) % 30)),
          yPct: Math.min(62, 16 + ((currentPage.images.length * 6) % 35)),
          wPct,
          hPct,
          rotation: 0,
          opacity: 1,
          hyperlinkUrl:
            hyperlinkUrl && isSafeTandaHref(hyperlinkUrl)
              ? hyperlinkUrl
              : undefined,
        };
        updateCurrentPage((pg) => ({
          ...pg,
          images: [...pg.images, newImg],
        }));
        setSelectedItem({ kind: 'image', id: newImg.id });
        setActiveTab('foto');
        showToast(`"${title}" dimasukkan ke halaman PDF.`);
      };
      probe.onerror = () => {
        showToast('Gagal memuatkan gambar.');
      };
      probe.src = dataUrl;
    },
    [
      currentPage.images.length,
      pageHeightPx,
      pageWidthPx,
      showToast,
      updateCurrentPage,
    ]
  );

  const handleUploadPhotoFromDevice = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validatePejabatFileForContext(file, 'image');
    if (!check.valid) {
      showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      if (imageFileInputRef.current) imageFileInputRef.current.value = '';
      return;
    }
    const baseTitle = file.name.replace(/\.[^/.]+$/, '') || 'Foto';
    if (imageFileInputRef.current) imageFileInputRef.current.value = '';
    void loadImageFileToDataUrl(file, { maxDimension: 1600, quality: 0.88 })
      .then((loaded) => {
        if (loaded.dataUrl) {
          insertImageDataUrl(loaded.dataUrl, baseTitle, 38);
        }
      })
      .catch(() => {
        showToast('Gagal memuatkan gambar. Cuba fail imej yang lebih kecil.');
      });
  };

  const handleCreateFreshPdf = () => {
    const fresh = createFreshSavedPdfWork('');
    setDoc(fresh);
    setHistoryStack([fresh.pages]);
    setHistoryIndex(0);
    setSelectedItem(null);
    setFocusedTextBoxId(null);
    setIsBaharuChoiceOpen(false);
    showToast('Dokumen PDF kosong baharu dicipta.');
  };

  const handleInsertNewPageAtNext = () => {
    const currentIdx = docRef.current.activePageIndex;
    const insertAtIdx = currentIdx + 1;
    const currentPg =
      docRef.current.pages[currentIdx] || docRef.current.pages[0];
    const newBlankPg = createBlankPdfPage(
      insertAtIdx + 1,
      docRef.current.paperSize,
      docRef.current.orientation,
      docRef.current.pageColor || '#FFFFFF'
    );
    if (currentPg?.widthPx && currentPg?.heightPx) {
      newBlankPg.widthPx = currentPg.widthPx;
      newBlankPg.heightPx = currentPg.heightPx;
    }

    commitPages((prevPages) => {
      const nextPages = [
        ...prevPages.slice(0, insertAtIdx),
        newBlankPg,
        ...prevPages.slice(insertAtIdx),
      ].map((pg, idx) => ({
        ...pg,
        pageNumber: idx + 1,
      }));
      return nextPages;
    }, currentIdx);

    setIsBaharuChoiceOpen(false);
    showToast(
      `Muka surat baru ditambah (Helaian ${insertAtIdx + 1}/${
        docRef.current.pages.length + 1
      }). Leret (swipe) kiri/kanan atau guna penunjuk Helaian di bawah.`
    );
  };

  const openPdfOrImageFile = async (file: File) => {
    const check = validatePejabatFileForContext(file, 'pdfOrImage');
    if (!check.valid) {
      if (pdfFileInputRef.current) pdfFileInputRef.current.value = '';
      showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    setIsBusy(true);
    try {
      const ext = check.ext;
      const baseTitle = file.name.replace(/\.[^/.]+$/, '');
      if (ext === 'pdf') {
        setBusyStatusMessage('Membuka semua halaman PDF...');
        const { pages, orientation, sourcePdfId } = await importPdfFileToPages(
          file
        );
        const imported: SavedPdfWork = {
          id: `pdf-${Date.now()}`,
          type: 'pdf',
          title: baseTitle,
          fileFormat: 'pdf',
          updatedAt: formatCurrentTimestamp(),
          paperSize: 'a4',
          orientation,
          fontFamily: doc.fontFamily || 'arial',
          fontSizePt: doc.fontSizePt || 12,
          lineSpacing: doc.lineSpacing || '1.5',
          pageColor: '#FFFFFF',
          pages,
          activePageIndex: 0,
          isBlankDocument: false,
          sourcePdfId,
        };
        setDoc(imported);
        setPreviewPageMap({});
        setHistoryStack([pages]);
        setHistoryIndex(0);
        setSelectedItem(null);
        setFocusedTextBoxId(null);
        showToast(
          `Berjaya membuka ${file.name} (${pages.length} halaman penuh).`
        );
      } else {
        const loaded = await loadImageFileToDataUrl(file, {
          maxDimension: 1600,
          quality: 0.88,
        });
        if (loaded.dataUrl) {
          insertImageDataUrl(loaded.dataUrl, baseTitle);
        }
      }
    } catch {
      showToast('Gagal membuka fail PDF. Pastikan fail sah dan tidak berkunci.');
    } finally {
      setIsBusy(false);
      setBusyStatusMessage('');
      if (pdfFileInputRef.current) pdfFileInputRef.current.value = '';
    }
  };

  const handleOpenDevicePdfFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await openPdfOrImageFile(file);
  };

  const handleOpenHtmlModal = () => {
    setActiveTab(null);
    setHtmlModalError(null);
    setHtmlStatusText('');
    setIsHtmlImportModalOpen(true);
  };

  const applyImportedHtmlOrPdfResult = (
    result: Awaited<ReturnType<typeof importPdfOrHtmlFromUrl>>
  ) => {
    setDoc(result.work);
    setPreviewPageMap({});
    setHistoryStack([result.work.pages]);
    setHistoryIndex(0);
    setSelectedItem(null);
    setFocusedTextBoxId(null);
    setIsSearchBarOpen(false);
    setSearchKeyword('');
    setIsHtmlImportModalOpen(false);
    setHtmlModalError(null);
    setHtmlStatusText('');
    setHtmlUrlInput('');
    showToast(
      result.sourceKind === 'pdf'
        ? `Berjaya memuatkan PDF "${result.title}" (${result.pageCount} halaman).`
        : `Berjaya menukar HTML "${result.title}" ke kanvas PDF (${result.pageCount} halaman).`
    );
  };

  const handleLoadHtmlOrPdfUrl = async () => {
    if (isHtmlLoading) return;
    setHtmlModalError(null);
    setIsHtmlLoading(true);
    setHtmlStatusText('Menyemak pautan URL...');
    try {
      const result = await importPdfOrHtmlFromUrl(htmlUrlInput, {
        paperSize: doc.paperSize || 'a4',
        orientation: doc.orientation || 'portrait',
        fontFamily: doc.fontFamily || 'arial',
        fontSizePt: doc.fontSizePt || 12,
        lineSpacing: doc.lineSpacing || '1.5',
        onStatus: (msg) => setHtmlStatusText(msg),
      });
      applyImportedHtmlOrPdfResult(result);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal memuatkan pautan HTML atau PDF. Sila cuba lagi.';
      setHtmlModalError(msg);
    } finally {
      setIsHtmlLoading(false);
      setHtmlStatusText('');
    }
  };

  const handleLoadLocalHtmlFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (htmlFileInputRef.current) htmlFileInputRef.current.value = '';
    if (!file || isHtmlLoading) return;
    setHtmlModalError(null);
    setIsHtmlLoading(true);
    setHtmlStatusText(`Membuka fail ${file.name}...`);
    try {
      const result = await importLocalHtmlFileToPdfWork(file, {
        paperSize: doc.paperSize || 'a4',
        orientation: doc.orientation || 'portrait',
        fontFamily: doc.fontFamily || 'arial',
        fontSizePt: doc.fontSizePt || 12,
        lineSpacing: doc.lineSpacing || '1.5',
        onStatus: (msg) => setHtmlStatusText(msg),
      });
      applyImportedHtmlOrPdfResult(result);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal membaca fail HTML tempatan.';
      setHtmlModalError(msg);
    } finally {
      setIsHtmlLoading(false);
      setHtmlStatusText('');
    }
  };

  const processedDeviceBatchRef = useRef<File[] | null>(null);
  useEffect(() => {
    if (!initialDeviceFiles || initialDeviceFiles.length === 0) return;
    if (processedDeviceBatchRef.current === initialDeviceFiles) return;
    processedDeviceBatchRef.current = initialDeviceFiles;
    const filesToOpen = [...initialDeviceFiles];
    onClearInitialDeviceFiles?.();
    void (async () => {
      for (const f of filesToOpen) {
        await openPdfOrImageFile(f);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDeviceFiles]);

  const handleOpenSaveLaciDialog = () => {
    setSaveLaciName((doc.title || '').trim() || 'Dokumen PDF Tanpa Tajuk');
    setIsSaveLaciModalOpen(true);
  };

  const handleConfirmSaveToLaci = () => {
    const cleanTitle = saveLaciName.trim() || 'Dokumen PDF Tanpa Tajuk';
    const finalDoc: SavedPdfWork = {
      ...doc,
      title: cleanTitle,
      updatedAt: formatCurrentTimestamp(),
      fileFormat: 'pdf',
    };
    setDoc(finalDoc);
    onSaveToLaci(finalDoc);
    setIsSaveLaciModalOpen(false);
    showToast(`"${finalDoc.title}.pdf" disimpan ke Laci.`);
  };

  const handleExportPdf = async () => {
    setIsBusy(true);
    setBusyStatusMessage('Menjana fail PDF...');
    try {
      const cleanName = (doc.title || '').trim() || 'Dokumen_PDF';
      const finalDoc: SavedPdfWork = {
        ...doc,
        title: cleanName,
      };
      await exportSavedPdfWorkToFile(finalDoc, cleanName, (_pct, status) => {
        setBusyStatusMessage(status);
      });
      showToast(`Fail ${cleanName}.pdf dimuat turun ke peranti.`);
    } catch {
      showToast('Gagal menjana fail PDF. Sila cuba lagi.');
    } finally {
      setIsBusy(false);
      setBusyStatusMessage('');
    }
  };

  const handleExportDocx = async () => {
    setIsBusy(true);
    setBusyStatusMessage(
      `Menyediakan eksport DOCX (OCR ${getPdfOcrLangLabel(ocrLangMode)})...`
    );
    try {
      const cleanName = (doc.title || '').trim() || 'Dokumen_PDF';
      const finalDoc: SavedPdfWork = {
        ...doc,
        title: cleanName,
      };
      const summary = await exportSavedPdfWorkToDocx(finalDoc, cleanName, {
        ocrLang: ocrLangMode,
        autoOcrScannedPages: true,
        onProgress: (pct, status) => {
          setBusyStatusMessage(`${status} (${pct}%)`);
        },
      });
      showToast(
        summary.ocrPagesCount > 0
          ? `Fail ${cleanName}.docx berjaya dimuat turun (${summary.ocrPagesCount} hal. OCR, ${summary.textPagesCount} hal. teks).`
          : `Fail ${cleanName}.docx berjaya dimuat turun ke peranti.`
      );
    } catch {
      showToast('Gagal menukar PDF ke DOCX. Sila cuba lagi.');
    } finally {
      setIsBusy(false);
      setBusyStatusMessage('');
    }
  };

  const handleOpenPrintPreview = () => {
    setSelectedItem(null);
    setFocusedTextBoxId(null);
    setPrintFileName((doc.title || '').trim() || 'Dokumen_PDF');
    setPreviewPageMap({});
    setPreviewPageIndex(doc.activePageIndex || 0);
    setPreviewZoom(100);
    setIsPrintPreviewOpen(true);
  };

  const handlePrintPreviewOutput = async (
    format: 'pdf' | 'docx' | 'png'
  ) => {
    const cleanName = printFileName.trim() || 'Dokumen_PDF';
    const updatedDoc: SavedPdfWork = {
      ...doc,
      title: cleanName,
      updatedAt: formatCurrentTimestamp(),
    };
    setDoc(updatedDoc);
    setIsBusy(true);
    setBusyStatusMessage(`Menyediakan ${format.toUpperCase()}...`);
    try {
      if (format === 'pdf') {
        await exportSavedPdfWorkToFile(updatedDoc, cleanName, (_pct, status) => {
          setBusyStatusMessage(status);
        });
        showToast(`Fail ${cleanName}.pdf berjaya dicetak/dimuat turun.`);
      } else if (format === 'docx') {
        const summary = await exportSavedPdfWorkToDocx(updatedDoc, cleanName, {
          ocrLang: ocrLangMode,
          autoOcrScannedPages: true,
          onProgress: (pct, status) => {
            setBusyStatusMessage(`${status} (${pct}%)`);
          },
        });
        showToast(
          summary.ocrPagesCount > 0
            ? `Fail ${cleanName}.docx berjaya dijana (${summary.ocrPagesCount} hal. OCR Arab/Inggeris/BM).`
            : `Fail ${cleanName}.docx berjaya dicetak/dimuat turun.`
        );
      } else {
        await exportSavedPdfWorkToPng(updatedDoc, cleanName, previewPageIndex);
        showToast(
          updatedDoc.pages.length > 1
            ? `Halaman ${previewPageIndex + 1} (${cleanName}.png) dimuat turun.`
            : `Fail ${cleanName}.png berjaya dicetak/dimuat turun.`
        );
      }
    } catch {
      showToast(`Gagal mencetak ke format ${format.toUpperCase()}. Sila cuba lagi.`);
    } finally {
      setIsBusy(false);
      setBusyStatusMessage('');
    }
  };

  // =========================================================================
  // SUSUNAN MUKA SURAT (SWIPE / DRAG PAGE REORDERING — TOUCH & CHROMEOS 103)
  // =========================================================================

  const handleOpenPageReorderModal = async () => {
    setActiveTab(null);
    setSelectedItem(null);
    setFocusedTextBoxId(null);
    setIsPageReorderOpen(true);
    setSelectedReorderPageIds([]);
    setDraggingPageIdx(null);
    draggingPageIdxRef.current = null;
    reorderThumbCancelRef.current = false;

    const latestDoc = docRef.current;
    const initialDraft = latestDoc.pages.map((page) => ({
      page,
      thumbUrl: page.backgroundImageUrl || '',
    }));
    setReorderDraftPages(initialDraft);
    setIsLoadingReorderThumbs(false);

    // Progressively render missing thumbnails in small chunks so 400+ page PDFs open instantly
    const maxProgressiveThumbs = Math.min(latestDoc.pages.length, 80);
    for (let i = 0; i < maxProgressiveThumbs; i++) {
      if (reorderThumbCancelRef.current) break;
      const pg = latestDoc.pages[i];
      if (!pg || pg.backgroundImageUrl) continue;
      try {
        const thumbUrl = await renderSinglePdfPageToDataUrl(
          pg,
          latestDoc,
          0.35,
          'image/jpeg',
          0.72
        );
        if (reorderThumbCancelRef.current) break;
        const pageId = pg.id;
        setReorderDraftPages((prev) =>
          prev.map((item) =>
            item.page.id === pageId ? { ...item, thumbUrl } : item
          )
        );
      } catch {
        // leave text placeholder
      }
      if (i % 4 === 3) {
        await new Promise<void>((r) => window.setTimeout(r, 0));
      }
    }
  };

  const toggleReorderPageSelection = (pageId: string) => {
    setSelectedReorderPageIds((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  };

  const handleDeleteSelectedReorderPages = () => {
    if (selectedReorderPageIds.length === 0) {
      showToast('Sila tandakan kotak semak (checkbox) muka surat yang ingin dipadam.');
      return;
    }
    const remaining = reorderDraftPages.filter(
      (item) => !selectedReorderPageIds.includes(item.page.id)
    );
    if (remaining.length === 0) {
      showToast('Sekurang-kurangnya 1 muka surat mesti dikekalkan dalam dokumen PDF.');
      return;
    }
    const deletedCount = reorderDraftPages.length - remaining.length;
    setReorderDraftPages(remaining);
    setSelectedReorderPageIds([]);

    // Also commit directly so if user closes or saves, the deletion is immediately reflected in the PDF
    const currentActiveId = docRef.current.pages[docRef.current.activePageIndex]?.id;
    const updatedPages = remaining.map((item, idx) => ({
      ...item.page,
      pageNumber: idx + 1,
    }));
    const foundActiveIdx = updatedPages.findIndex((p) => p.id === currentActiveId);
    const nextActiveIdx =
      foundActiveIdx >= 0
        ? foundActiveIdx
        : Math.min(docRef.current.activePageIndex, updatedPages.length - 1);
    commitPages(() => updatedPages, nextActiveIdx);
    showToast(`${deletedCount} muka surat telah dipadam.`);
  };

  const moveReorderPageItem = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= reorderDraftPages.length ||
      toIdx >= reorderDraftPages.length
    ) {
      return;
    }
    setReorderDraftPages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleReorderPointerDown = (e: React.PointerEvent, idx: number) => {
    // Do not intercept clicks on quick-move arrow buttons or checkboxes
    if ((e.target as HTMLElement)?.closest('button, input, label')) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    draggingPageIdxRef.current = idx;
    setDraggingPageIdx(idx);
  };

  const handleReorderPointerMove = (e: React.PointerEvent) => {
    const activeIdx = draggingPageIdxRef.current;
    if (activeIdx === null) return;
    e.stopPropagation();

    const cx = e.clientX;
    const cy = e.clientY;
    let targetIdx = -1;

    for (let i = 0; i < reorderCardRefs.current.length; i++) {
      const cardEl = reorderCardRefs.current[i];
      if (!cardEl) continue;
      const rect = cardEl.getBoundingClientRect();
      if (cx >= rect.left && cx <= rect.right && cy >= rect.top && cy <= rect.bottom) {
        targetIdx = i;
        break;
      }
    }

    if (targetIdx !== -1 && targetIdx !== activeIdx) {
      setReorderDraftPages((prev) => {
        if (activeIdx >= prev.length || targetIdx >= prev.length) return prev;
        const next = [...prev];
        const [moved] = next.splice(activeIdx, 1);
        next.splice(targetIdx, 0, moved);
        return next;
      });
      draggingPageIdxRef.current = targetIdx;
      setDraggingPageIdx(targetIdx);
    }
  };

  const handleReorderPointerUp = () => {
    draggingPageIdxRef.current = null;
    setDraggingPageIdx(null);
  };

  const handleSavePageReorder = () => {
    if (reorderDraftPages.length === 0) {
      setIsPageReorderOpen(false);
      return;
    }
    const currentActiveId = doc.pages[doc.activePageIndex]?.id;
    const reorderedPages = reorderDraftPages.map((item, idx) => ({
      ...item.page,
      pageNumber: idx + 1,
    }));
    const nextActiveIdx = Math.max(
      0,
      reorderedPages.findIndex((p) => p.id === currentActiveId)
    );
    commitPages(() => reorderedPages, nextActiveIdx);
    setIsPageReorderOpen(false);
    showToast('Susunan muka surat berjaya dikemas kini.');
  };

  // =========================================================================
  // TOOLBAR "TULIS" ACTIONS (Kotak Teks + Rich Text Formatting)
  // =========================================================================

  const selectedTextBox = useMemo(() => {
    if (selectedItem?.kind !== 'textbox') return null;
    return (
      currentPage.textBoxes.find((tb) => tb.id === selectedItem.id) || null
    );
  }, [currentPage.textBoxes, selectedItem]);

  const updateSelectedTextBox = useCallback(
    (patch: Partial<PdfTextBoxItem>) => {
      if (selectedItem?.kind !== 'textbox') return;
      updateCurrentPage((pg) => ({
        ...pg,
        textBoxes: pg.textBoxes.map((tb) =>
          tb.id === selectedItem.id ? { ...tb, ...patch } : tb
        ),
      }));
    },
    [selectedItem, updateCurrentPage]
  );

  const resolveActivePdfTextBoxSelection = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.rangeCount > 0) {
      const liveRange = sel.getRangeAt(0);
      const anchorEl =
        liveRange.startContainer.nodeType === Node.ELEMENT_NODE
          ? (liveRange.startContainer as HTMLElement)
          : liveRange.startContainer.parentElement;
      const editableTbEl = anchorEl?.closest(
        '[data-pdf-textbox-id][contenteditable="true"]'
      ) as HTMLElement | null;
      if (editableTbEl && editableTbEl.contains(liveRange.endContainer)) {
        const tbId = editableTbEl.getAttribute('data-pdf-textbox-id') || '';
        if (tbId) {
          return {
            textBoxId: tbId,
            el: editableTbEl,
            range: liveRange.cloneRange(),
          };
        }
      }
    }

    const saved = savedPdfTextBoxSelectionRef.current;
    if (
      saved &&
      saved.el.isConnected &&
      (!selectedTextBox || saved.textBoxId === selectedTextBox.id)
    ) {
      return {
        textBoxId: saved.textBoxId,
        el: saved.el,
        range: saved.range.cloneRange(),
      };
    }

    return null;
  };

  const commitPdfTextBoxRichDom = (textBoxId: string, el: HTMLElement) => {
    const cleanText = (el.innerText || '')
      .replace(/\u200B/g, '')
      .replace(/\r\n/g, '\n');
    const nextHtml = el.innerHTML;
    updateCurrentPage((pg) => ({
      ...pg,
      textBoxes: pg.textBoxes.map((tb) =>
        tb.id === textBoxId ? { ...tb, text: cleanText, html: nextHtml } : tb
      ),
    }));
  };

  const execBodyCommand = (command: string, value?: string) => {
    if (bodyEditorRef.current) {
      bodyEditorRef.current.focus();
      try {
        document.execCommand(command, false, value);
        const nextHtml = bodyEditorRef.current.innerHTML;
        updateCurrentPage((pg) => ({ ...pg, bodyHtml: nextHtml }));
      } catch {
        // ignore unsupported execCommand in strict browsers
      }
    }
  };

  const handlePdfClipboardAction = async (action: 'cut' | 'copy' | 'paste') => {
    const activeTbSel = resolveActivePdfTextBoxSelection();
    const fallbackEl = activeTbSel?.el || bodyEditorRef.current;

    if (action === 'cut' || action === 'copy') {
      // 1. Detect if a <table> element inside the PDF editor/text box is targeted
      const targetTableEl = detectSelectedTableInEditor(fallbackEl, {
        savedRange: activeTbSel?.range || null,
      });
      if (targetTableEl) {
        const extracted = extractTableDataFromElement(targetTableEl, 'pdf');
        await writePejabatTableClipboard({
          type: 'table',
          html: extracted.html,
          plainText: extracted.plainText,
          tableData: extracted.tableData,
        });
        if (action === 'cut') {
          targetTableEl.remove();
          if (activeTbSel) {
            commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
          } else if (bodyEditorRef.current) {
            const nextHtml = bodyEditorRef.current.innerHTML;
            updateCurrentPage((pg) => ({ ...pg, bodyHtml: nextHtml }));
          }
          showToast('Jadual dipotong');
        } else {
          showToast('Jadual disalin');
        }
        return;
      }

      // 2. Normal text Cut / Copy
      const res = await performEditorTextClipboardAction(action, {
        savedRange: activeTbSel?.range || null,
        fallbackEditableEl: fallbackEl,
      });
      if (res.ok) {
        if (action === 'cut') {
          if (activeTbSel) {
            commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
          } else if (bodyEditorRef.current) {
            const nextHtml = bodyEditorRef.current.innerHTML;
            updateCurrentPage((pg) => ({ ...pg, bodyHtml: nextHtml }));
          }
        }
        showToast(action === 'cut' ? 'Dipotong' : 'Disalin');
        return;
      }

      // 3. If a whole text annotation box is selected without highlighted substring
      if (selectedTextBox) {
        if (selectedTextBox.html && /<table[\s>]/i.test(selectedTextBox.html)) {
          const temp = document.createElement('div');
          temp.innerHTML = selectedTextBox.html;
          const tbl = temp.querySelector('table') as HTMLTableElement | null;
          if (tbl) {
            const extracted = extractTableDataFromElement(tbl, 'pdf');
            await writePejabatTableClipboard({
              type: 'table',
              html: extracted.html,
              plainText: extracted.plainText,
              tableData: extracted.tableData,
            });
            if (action === 'cut') {
              updateCurrentPage((pg) => ({
                ...pg,
                textBoxes: pg.textBoxes.map((tb) =>
                  tb.id === selectedTextBox.id
                    ? { ...tb, text: '', html: '' }
                    : tb
                ),
              }));
              showToast('Jadual dipotong');
            } else {
              showToast('Jadual disalin');
            }
            return;
          }
        }
        if (selectedTextBox.text.trim()) {
          await writePejabatClipboard(
            selectedTextBox.text,
            selectedTextBox.html
          );
          if (action === 'cut') {
            updateCurrentPage((pg) => ({
              ...pg,
              textBoxes: pg.textBoxes.map((tb) =>
                tb.id === selectedTextBox.id
                  ? { ...tb, text: '', html: '' }
                  : tb
              ),
            }));
          }
          showToast(action === 'cut' ? 'Dipotong' : 'Disalin');
          return;
        }
      }

      showToast(
        'Sila pilih (sorot) teks atau jadual dalam editor atau kotak teks PDF.'
      );
      return;
    }

    // Paste action: detect tables first, then plain text
    const clip = await readPejabatClipboard();
    const isTablePayload =
      clip.type === 'table' ||
      clip.type === 'cells' ||
      Boolean(clip.html && /<table[\s>]/i.test(clip.html));

    if (isTablePayload) {
      const tableHtml =
        (clip.html ? sanitizeTableHtml(clip.html) : '') ||
        (clip.tableData ? buildTableHtmlFromData(clip.tableData) : '');
      if (tableHtml) {
        const pasteHost = activeTbSel?.el || bodyEditorRef.current;
        if (pasteHost) {
          const res = insertTableHtmlIntoActiveEditor(tableHtml, {
            savedRange: activeTbSel?.range || null,
            fallbackEditableEl: pasteHost,
          });
          if (res.ok) {
            if (activeTbSel) {
              commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
            } else if (bodyEditorRef.current) {
              const nextHtml = bodyEditorRef.current.innerHTML;
              updateCurrentPage((pg) => ({ ...pg, bodyHtml: nextHtml }));
            }
            showToast('Jadual ditampal');
            return;
          }
        }
        if (selectedTextBox) {
          const nextHtml = selectedTextBox.html
            ? `${selectedTextBox.html}${tableHtml}`
            : tableHtml;
          const nextText = selectedTextBox.text
            ? `${selectedTextBox.text}\n${clip.text}`
            : clip.text;
          updateCurrentPage((pg) => ({
            ...pg,
            textBoxes: pg.textBoxes.map((tb) =>
              tb.id === selectedTextBox.id
                ? { ...tb, text: nextText, html: nextHtml }
                : tb
            ),
          }));
          showToast('Jadual ditampal');
          return;
        }
      }
    }

    if (!clip.text) {
      showToast(
        clip.blocked ? CLIPBOARD_BLOCKED_TOAST : 'Papan keratan kosong.'
      );
      return;
    }

    const inserted = insertTextIntoActiveEditor(clip.text, {
      savedRange: activeTbSel?.range || null,
      fallbackEditableEl: fallbackEl,
    });
    if (inserted) {
      if (activeTbSel) {
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
      } else if (bodyEditorRef.current) {
        const nextHtml = bodyEditorRef.current.innerHTML;
        updateCurrentPage((pg) => ({ ...pg, bodyHtml: nextHtml }));
      }
      showToast('Ditampal');
      return;
    }

    if (selectedTextBox) {
      const appended = selectedTextBox.text
        ? `${selectedTextBox.text}\n${clip.text}`
        : clip.text;
      updateCurrentPage((pg) => ({
        ...pg,
        textBoxes: pg.textBoxes.map((tb) =>
          tb.id === selectedTextBox.id
            ? { ...tb, text: appended, html: plainTextToRichHtml(appended) }
            : tb
        ),
      }));
      showToast('Ditampal');
      return;
    }

    showToast('Sila klik dalam kotak teks atau halaman PDF sebelum Tampal.');
  };

  const handleToggleFormat = (
    fmt: 'bold' | 'italic' | 'underline' | 'strikeThrough'
  ) => {
    const activeTbSel = resolveActivePdfTextBoxSelection();
    if (activeTbSel) {
      const prop =
        fmt === 'bold'
          ? 'bold'
          : fmt === 'italic'
          ? 'italic'
          : fmt === 'underline'
          ? 'underline'
          : 'strike';
      const highlightedRange = getValidNonCollapsedRange(
        activeTbSel.el,
        activeTbSel.range
      );
      if (highlightedRange) {
        const currentlyStyled = isRangeAllStyledWith(
          activeTbSel.el,
          highlightedRange,
          prop
        );
        const patch =
          prop === 'bold'
            ? { fontWeight: currentlyStyled ? 'normal' : 'bold' }
            : prop === 'italic'
            ? { fontStyle: currentlyStyled ? 'normal' : 'italic' }
            : prop === 'underline'
            ? { textDecoration: currentlyStyled ? 'no-underline' : 'underline' }
            : { textDecoration: currentlyStyled ? 'no-line-through' : 'line-through' };

        const nextRange = applyInlineStyleToRange(
          activeTbSel.el,
          highlightedRange,
          patch
        );
        if (nextRange) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTbSel.el,
        activeTbSel.range
      );
      const fieldHasText =
        activeTbSel.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const elAtCaret =
          caretRange.startContainer.nodeType === Node.ELEMENT_NODE
            ? (caretRange.startContainer as HTMLElement)
            : caretRange.startContainer.parentElement || activeTbSel.el;
        const computed = window.getComputedStyle(elAtCaret);
        const currentlyOn =
          prop === 'bold'
            ? computed.fontWeight === 'bold' || Number(computed.fontWeight) >= 600
            : prop === 'italic'
            ? computed.fontStyle === 'italic'
            : prop === 'underline'
            ? (computed.textDecorationLine || computed.textDecoration || '').includes('underline')
            : (computed.textDecorationLine || computed.textDecoration || '').includes('line-through');

        const patch =
          prop === 'bold'
            ? { fontWeight: currentlyOn ? 'normal' : 'bold' }
            : prop === 'italic'
            ? { fontStyle: currentlyOn ? 'normal' : 'italic' }
            : prop === 'underline'
            ? { textDecoration: currentlyOn ? 'no-underline' : 'underline' }
            : { textDecoration: currentlyOn ? 'no-line-through' : 'line-through' };

        const nextCaret = insertStyledCaretSpan(activeTbSel.el, caretRange, patch);
        if (nextCaret) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }
    }

    if (selectedTextBox) {
      if (fmt === 'bold') updateSelectedTextBox({ bold: !selectedTextBox.bold });
      if (fmt === 'italic')
        updateSelectedTextBox({ italic: !selectedTextBox.italic });
      if (fmt === 'underline')
        updateSelectedTextBox({ underline: !selectedTextBox.underline });
      if (fmt === 'strikeThrough')
        updateSelectedTextBox({ strike: !selectedTextBox.strike });
      return;
    }
    execBodyCommand(fmt);
  };

  const handleApplyPdfFontFamily = (nextFont: string) => {
    const cssFont = resolvePdfFontCss(nextFont);
    const activeTbSel = resolveActivePdfTextBoxSelection();
    if (activeTbSel) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTbSel.el,
        activeTbSel.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTbSel.el,
          highlightedRange,
          { fontFamily: cssFont }
        );
        if (nextRange) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTbSel.el,
        activeTbSel.range
      );
      const fieldHasText =
        activeTbSel.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTbSel.el, caretRange, {
          fontFamily: cssFont,
        });
        if (nextCaret) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }
    }

    if (selectedTextBox) {
      updateSelectedTextBox({ fontFamily: nextFont });
    } else {
      setDoc((prev) => ({ ...prev, fontFamily: nextFont }));
    }
  };

  const handleApplyPdfFontSize = (pt: number) => {
    const activeTbSel = resolveActivePdfTextBoxSelection();
    if (activeTbSel) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTbSel.el,
        activeTbSel.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTbSel.el,
          highlightedRange,
          { fontSize: `${pt}pt` }
        );
        if (nextRange) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTbSel.el,
        activeTbSel.range
      );
      const fieldHasText =
        activeTbSel.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTbSel.el, caretRange, {
          fontSize: `${pt}pt`,
        });
        if (nextCaret) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }
    }

    if (selectedTextBox) {
      updateSelectedTextBox({ fontSizePt: pt });
    } else {
      setDoc((prev) => ({ ...prev, fontSizePt: pt }));
    }
  };

  const handleAlignCommand = (
    align: 'left' | 'center' | 'right' | 'justify'
  ) => {
    if (selectedTextBox) {
      updateSelectedTextBox({
        align: align === 'justify' ? 'left' : align,
      });
      return;
    }
    const map = {
      left: 'justifyLeft',
      center: 'justifyCenter',
      right: 'justifyRight',
      justify: 'justifyFull',
    };
    execBodyCommand(map[align]);
  };

  const handleApplyTextColor = (hex: string) => {
    setTextColor(hex);
    const activeTbSel = resolveActivePdfTextBoxSelection();
    if (activeTbSel) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTbSel.el,
        activeTbSel.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTbSel.el,
          highlightedRange,
          { color: hex }
        );
        if (nextRange) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTbSel.el,
        activeTbSel.range
      );
      const fieldHasText =
        activeTbSel.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTbSel.el, caretRange, {
          color: hex,
        });
        if (nextCaret) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }
    }

    if (selectedTextBox) {
      updateSelectedTextBox({ color: hex });
      return;
    }
    execBodyCommand('foreColor', hex);
  };

  const handleApplyHighlightColor = (hex: string) => {
    setHighlightColor(hex);
    const activeTbSel = resolveActivePdfTextBoxSelection();
    if (activeTbSel) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTbSel.el,
        activeTbSel.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTbSel.el,
          highlightedRange,
          { backgroundColor: hex }
        );
        if (nextRange) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTbSel.el,
        activeTbSel.range
      );
      const fieldHasText =
        activeTbSel.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTbSel.el, caretRange, {
          backgroundColor: hex,
        });
        if (nextCaret) {
          savedPdfTextBoxSelectionRef.current = {
            textBoxId: activeTbSel.textBoxId,
            el: activeTbSel.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        commitPdfTextBoxRichDom(activeTbSel.textBoxId, activeTbSel.el);
        return;
      }
    }

    if (selectedTextBox) {
      updateSelectedTextBox({ bgColor: hex });
      return;
    }
    execBodyCommand('hiliteColor', hex);
  };

  const activateInlineTextEdit = useCallback(
    (id: string, selectAll = false) => {
      setSelectedItem({ kind: 'textbox', id });
      setFocusedTextBoxId(id);
      setActiveTab('tulis');
      window.requestAnimationFrame(() => {
        const el = freeTextEditRefs.current[id];
        if (!el) return;
        el.focus();
        try {
          const sel = window.getSelection();
          if (!sel) return;
          const range = document.createRange();
          range.selectNodeContents(el);
          if (!selectAll) {
            range.collapse(false);
          }
          sel.removeAllRanges();
          sel.addRange(range);
        } catch {
          // ignore selection errors
        }
      });
    },
    []
  );

  const handleInsertTextBox = () => {
    const newBox: PdfTextBoxItem = {
      id: `tb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: 'Taip teks...',
      xPct: 38,
      yPct: 45,
      wPct: 0,
      hPct: 0,
      fontSizePt: doc.fontSizePt || 14,
      fontFamily: doc.fontFamily || 'arial',
      color: textColor || '#000000',
      bgColor: 'transparent',
      borderColor: 'transparent',
      bold: false,
      italic: false,
      underline: false,
      align: 'left',
    };
    updateCurrentPage((pg) => ({
      ...pg,
      textBoxes: [...pg.textBoxes, newBox],
    }));
    setActiveTab('tulis');
    activateInlineTextEdit(newBox.id, true);
  };

  // =========================================================================
  // 1.5-SECOND LONG-PRESS + DRAG SELECTION (OCR TEXT & PHOTO COPY IN PDF)
  // =========================================================================

  const clearLongPressTimers = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (longPressProgressIntervalRef.current !== null) {
      window.clearInterval(longPressProgressIntervalRef.current);
      longPressProgressIntervalRef.current = null;
    }
    setHoldIndicator(null);
  }, []);

  const clearPdfSelection = useCallback(() => {
    selectionRunIdRef.current += 1;
    clearLongPressTimers();
    longPressStateRef.current.holding = false;
    longPressStateRef.current.isSelecting = false;
    longPressStateRef.current.pointerId = null;
    longPressStateRef.current.currentRect = null;
    setIsLongPressDragging(false);
    setPdfSelectionRect(null);
    setSelectionOcrLoading(false);
    setSelectionOcrProgress(0);
    setSelectionOcrStatus('');
    setSelectionExtractedText('');
    setSelectionPhotoDataUrl(null);
  }, [clearLongPressTimers]);

  // Clear active OCR drag selection when switching pages
  useEffect(() => {
    clearPdfSelection();
  }, [doc.activePageIndex, clearPdfSelection]);

  const extractPdfSelectionWithOcr = useCallback(
    async (rect: PdfSelectionRectPct) => {
      const runId = ++selectionRunIdRef.current;
      const latestDoc = docRef.current;
      const activePg =
        latestDoc.pages[latestDoc.activePageIndex] || latestDoc.pages[0];
      if (!activePg) return;

      setPdfSelectionRect(rect);
      setSelectionOcrLoading(true);
      setSelectionOcrProgress(8);
      setSelectionOcrStatus('Memotong kawasan pilihan & memulakan OCR...');
      setSelectionExtractedText('');
      setSelectionPhotoDataUrl(null);

      try {
        const { cropCanvas, photoDataUrl } =
          await cropPdfRegionToCanvasAndDataUrl(activePg, latestDoc, rect);
        if (selectionRunIdRef.current !== runId) return;
        setSelectionPhotoDataUrl(photoDataUrl);

        const ocrRes = await runPdfRegionOcrFromCanvas(
          cropCanvas,
          activePg,
          rect,
          (pct, status) => {
            if (selectionRunIdRef.current !== runId) return;
            setSelectionOcrProgress(pct);
            setSelectionOcrStatus(status);
          },
          ocrLangMode
        );
        if (selectionRunIdRef.current !== runId) return;
        setSelectionExtractedText(ocrRes.text || '');
        setSelectionOcrProgress(100);
        setSelectionOcrStatus(
          ocrRes.text
            ? `Teks (${ocrRes.detectedLangLabel}) & foto sedia untuk disalin.`
            : 'Kawasan imej dipilih. Tiada teks dikesan — anda boleh salin atau tampal foto.'
        );
      } catch {
        if (selectionRunIdRef.current !== runId) return;
        setSelectionOcrStatus('Pengecaman OCR tidak dapat dilengkapkan.');
      } finally {
        if (selectionRunIdRef.current === runId) {
          setSelectionOcrLoading(false);
        }
      }
    },
    [ocrLangMode]
  );

  const handleCopySelectedPdfText = async () => {
    const textToCopy = selectionExtractedText.trim();
    if (!textToCopy) {
      showToast('Tiada teks untuk disalin di kawasan ini.');
      return;
    }
    const ok = await copyTextToClipboardReliable(textToCopy);
    if (ok) {
      showToast('Teks PDF berjaya disalin ke papan klip!');
    } else {
      showToast('Sila tekan lama teks di kotak hasil untuk salin.');
    }
  };

  const handleCopySelectedPdfPhoto = async () => {
    if (!selectionPhotoDataUrl) {
      showToast('Foto kawasan pilihan masih dijana.');
      return;
    }
    copiedPdfPhotoRef.current = selectionPhotoDataUrl;
    const copiedToSystem = await copyImageDataUrlToClipboardReliable(
      selectionPhotoDataUrl
    );
    if (copiedToSystem) {
      showToast('Foto PDF berjaya disalin ke papan klip!');
    } else {
      showToast('Foto PDF disimpan — tekan "Tampal Foto" untuk letak ke kanvas.');
    }
  };

  const handlePasteSelectedPdfPhotoToCanvas = () => {
    const imgUrl = selectionPhotoDataUrl || copiedPdfPhotoRef.current;
    if (!imgUrl) return;
    const targetW = pdfSelectionRect
      ? Math.max(16, Math.min(70, Math.round(pdfSelectionRect.wPct)))
      : 38;
    insertImageDataUrl(imgUrl, 'Salinan Foto PDF', targetW);
    clearPdfSelection();
  };

  const handleSelectEntirePdfPageOcr = () => {
    const fullRect: PdfSelectionRectPct = {
      xPct: 1,
      yPct: 1,
      wPct: 98,
      hPct: 98,
    };
    void extractPdfSelectionWithOcr(fullRect);
  };

  const handlePageLongPressPointerDown = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (dragOpRef.current) return;
    const targetEl = e.target as HTMLElement | null;
    if (
      targetEl &&
      (targetEl.closest('[data-pdf-free-text="true"]') ||
        targetEl.closest('[data-pdf-placed-image="true"]') ||
        targetEl.closest('[data-pdf-selection-ui="true"]'))
    ) {
      return;
    }

    const sheet = pageSheetRef.current;
    if (!sheet) return;
    const rect = sheet.getBoundingClientRect();
    const startXPct = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100)
    );
    const startYPct = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100)
    );

    clearLongPressTimers();
    const startedAt = Date.now();
    longPressStateRef.current = {
      holding: true,
      isSelecting: false,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startXPct,
      startYPct,
      startedAt,
      currentRect: null,
    };

    // Show gentle circular progress indicator between 250ms and 1500ms
    longPressProgressIntervalRef.current = window.setInterval(() => {
      const st = longPressStateRef.current;
      if (!st.holding || st.isSelecting) return;
      const elapsed = Date.now() - st.startedAt;
      if (elapsed >= 240) {
        const progress = Math.min(1, (elapsed - 240) / (1500 - 240));
        setHoldIndicator({ xPct: st.startXPct, yPct: st.startYPct, progress });
      }
    }, 50);

    // Activate PDF OCR drag-selection at exactly 1.5 seconds (1500ms)
    longPressTimerRef.current = window.setTimeout(() => {
      const st = longPressStateRef.current;
      if (!st.holding) return;
      clearLongPressTimers();
      st.isSelecting = true;
      swipeStateRef.current.active = false;
      pointerSwipeRef.current.active = false;
      setSelectedItem(null);
      setFocusedTextBoxId(null);
      setActiveTab(null);

      // Clear native browser selection & blur editor so mobile keyboard won't block dragging
      try {
        window.getSelection()?.removeAllRanges();
        bodyEditorRef.current?.blur();
      } catch {
        // ignore
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(35);
        } catch {
          // ignore
        }
      }

      const initRect: PdfSelectionRectPct = {
        xPct: st.startXPct,
        yPct: st.startYPct,
        wPct: 1,
        hPct: 1,
      };
      st.currentRect = initRect;
      setIsLongPressDragging(true);
      setPdfSelectionRect(initRect);
      showToast('Mod Pilih PDF Aktif — Seret untuk pilih teks atau foto.');
    }, 1500);
  };

  // Window-level pointermove / pointerup listeners for smooth 1.5s hold + drag selection
  useEffect(() => {
    const handleWindowPointerMove = (e: PointerEvent) => {
      const st = longPressStateRef.current;
      if (!st.holding && !st.isSelecting) return;
      if (st.pointerId !== null && e.pointerId !== st.pointerId) return;

      if (st.holding && !st.isSelecting) {
        const dist = Math.hypot(
          e.clientX - st.startClientX,
          e.clientY - st.startClientY
        );
        if (dist > 14) {
          st.holding = false;
          st.pointerId = null;
          clearLongPressTimers();
        }
        return;
      }

      if (st.isSelecting) {
        const sheet = pageSheetRef.current;
        if (!sheet) return;
        const rect = sheet.getBoundingClientRect();
        const curXPct = Math.max(
          0,
          Math.min(100, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100)
        );
        const curYPct = Math.max(
          0,
          Math.min(100, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100)
        );
        const nextRect: PdfSelectionRectPct = {
          xPct: Math.min(st.startXPct, curXPct),
          yPct: Math.min(st.startYPct, curYPct),
          wPct: Math.max(1, Math.abs(curXPct - st.startXPct)),
          hPct: Math.max(1, Math.abs(curYPct - st.startYPct)),
        };
        st.currentRect = nextRect;
        setPdfSelectionRect(nextRect);
        const rw = Math.round((nextRect.wPct / 100) * rect.width);
        const rh = Math.round((nextRect.hPct / 100) * rect.height);
        setLivePdfResizeBadge((prev) =>
          prev && prev.kind === 'selection' && prev.w === rw && prev.h === rh
            ? prev
            : { kind: 'selection', w: rw, h: rh, dir: 'se' }
        );
      }
    };

    const handleWindowPointerUp = (e: PointerEvent) => {
      const st = longPressStateRef.current;
      if (!st.holding && !st.isSelecting) return;
      if (st.pointerId !== null && e.pointerId !== st.pointerId) return;

      const wasSelecting = st.isSelecting;
      const finalRawRect = st.currentRect;
      st.holding = false;
      st.isSelecting = false;
      st.pointerId = null;
      clearLongPressTimers();
      setIsLongPressDragging(false);
      setLivePdfResizeBadge(null);

      if (wasSelecting) {
        suppressNextWorkspaceClickRef.current = true;
        window.setTimeout(() => {
          suppressNextWorkspaceClickRef.current = false;
        }, 120);

        // If user held 1.5s without dragging a box, select entire page automatically
        const isTinyTap =
          !finalRawRect || (finalRawRect.wPct < 2.5 && finalRawRect.hPct < 2.5);
        const targetRect: PdfSelectionRectPct = isTinyTap
          ? { xPct: 1, yPct: 1, wPct: 98, hPct: 98 }
          : finalRawRect;
        void extractPdfSelectionWithOcr(targetRect);
      }
    };

    const handleWindowBlur = () => setLivePdfResizeBadge(null);

    window.addEventListener('pointermove', handleWindowPointerMove, {
      passive: true,
    });
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [clearLongPressTimers, extractPdfSelectionWithOcr]);

  // =========================================================================
  // DRAG & RESIZE FOR FLOATING IMAGES & TEXT BOXES
  // =========================================================================

  const startItemDrag = (
    e: React.PointerEvent,
    kind: 'textbox' | 'image',
    id: string,
    mode: 'move' | 'resize',
    orig: { xPct: number; yPct: number; wPct: number; hPct: number },
    resizeDir: 'nw' | 'ne' | 'se' | 'sw' = 'se'
  ) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedItem({ kind, id });
    setActiveTab(kind === 'textbox' ? 'tulis' : 'foto');
    dragMovedRef.current = false;
    dragOpRef.current = {
      kind,
      id,
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: orig.xPct,
      origY: orig.yPct,
      origW: orig.wPct,
      origH: orig.hPct,
      resizeDir,
    } as typeof dragOpRef.current & { resizeDir?: 'nw' | 'ne' | 'se' | 'sw' };
    if (mode === 'resize' && pageSheetRef.current) {
      const rect = pageSheetRef.current.getBoundingClientRect();
      setLivePdfResizeBadge({
        kind: 'image',
        id,
        w: Math.round((orig.wPct / 100) * rect.width),
        h: Math.round((orig.hPct / 100) * rect.height),
        dir: resizeDir,
      });
    }
  };

  const handleItemPointerMove = (e: React.PointerEvent) => {
    const op = dragOpRef.current as (typeof dragOpRef.current & {
      resizeDir?: 'nw' | 'ne' | 'se' | 'sw';
    }) | null;
    const sheet = pageSheetRef.current;
    if (!op || !sheet) return;
    e.stopPropagation();
    if (
      Math.abs(e.clientX - op.startClientX) > 3 ||
      Math.abs(e.clientY - op.startClientY) > 3
    ) {
      dragMovedRef.current = true;
    }
    const rect = sheet.getBoundingClientRect();
    const dxPct =
      ((e.clientX - op.startClientX) / Math.max(1, rect.width)) * 100;
    const dyPct =
      ((e.clientY - op.startClientY) / Math.max(1, rect.height)) * 100;

    let resizedW = 0;
    let resizedH = 0;
    const dir = op.resizeDir || 'se';

    updateCurrentPage((pg) => {
      if (op.kind === 'textbox') {
        return {
          ...pg,
          textBoxes: pg.textBoxes.map((tb) => {
            if (tb.id !== op.id) return tb;
            if (op.mode === 'move') {
              const maxXPct = tb.isStamp ? Math.max(0, 100 - tb.wPct) : 95;
              const maxYPct = tb.isStamp ? Math.max(0, 100 - tb.hPct) : 95;
              return {
                ...tb,
                xPct: Math.max(0, Math.min(maxXPct, op.origX + dxPct)),
                yPct: Math.max(0, Math.min(maxYPct, op.origY + dyPct)),
              };
            }
            return tb;
          }),
        };
      }
      return {
        ...pg,
        images: pg.images.map((im) => {
          if (im.id !== op.id) return im;
          if (op.mode === 'move') {
            return {
              ...im,
              xPct: Math.max(0, Math.min(100 - im.wPct, op.origX + dxPct)),
              yPct: Math.max(0, Math.min(100 - im.hPct, op.origY + dyPct)),
            };
          }
          let nextX = op.origX;
          let nextY = op.origY;
          let nextW = op.origW;
          let nextH = op.origH;
          if (dir.includes('e')) {
            nextW = Math.max(6, Math.min(100 - op.origX, op.origW + dxPct));
          }
          if (dir.includes('s')) {
            nextH = Math.max(5, Math.min(100 - op.origY, op.origH + dyPct));
          }
          if (dir.includes('w')) {
            const proposedW = Math.max(6, Math.min(op.origX + op.origW, op.origW - dxPct));
            nextX = op.origX + (op.origW - proposedW);
            nextW = proposedW;
          }
          if (dir.includes('n')) {
            const proposedH = Math.max(5, Math.min(op.origY + op.origH, op.origH - dyPct));
            nextY = op.origY + (op.origH - proposedH);
            nextH = proposedH;
          }
          resizedW = Math.round((nextW / 100) * rect.width);
          resizedH = Math.round((nextH / 100) * rect.height);
          return {
            ...im,
            xPct: nextX,
            yPct: nextY,
            wPct: nextW,
            hPct: nextH,
          };
        }),
      };
    }, false);

    if (op.mode === 'resize' && op.kind === 'image' && resizedW > 0) {
      setLivePdfResizeBadge((prev) =>
        prev &&
        prev.kind === 'image' &&
        prev.id === op.id &&
        prev.w === resizedW &&
        prev.h === resizedH &&
        prev.dir === dir
          ? prev
          : { kind: 'image', id: op.id, w: resizedW, h: resizedH, dir }
      );
    }
  };

  const handleItemPointerUp = () => {
    setLivePdfResizeBadge(null);
    if (!dragOpRef.current) return;
    dragOpRef.current = null;
    commitPages((prev) => prev);
  };

  const handleDeleteSelectedItem = () => {
    if (!selectedItem) return;
    if (selectedItem.kind === 'textbox') {
      updateCurrentPage((pg) => ({
        ...pg,
        textBoxes: pg.textBoxes.filter((tb) => tb.id !== selectedItem.id),
      }));
    } else {
      updateCurrentPage((pg) => ({
        ...pg,
        images: pg.images.filter((im) => im.id !== selectedItem.id),
      }));
    }
    setSelectedItem(null);
    setFocusedTextBoxId(null);
  };

  const handleDuplicateSelectedItem = () => {
    if (!selectedItem) return;
    if (selectedItem.kind === 'textbox') {
      const target = currentPage.textBoxes.find(
        (t) => t.id === selectedItem.id
      );
      if (!target) return;
      const copy: PdfTextBoxItem = {
        ...target,
        id: `tb-${Date.now()}`,
        xPct: Math.min(85, target.xPct + 4),
        yPct: Math.min(88, target.yPct + 4),
      };
      updateCurrentPage((pg) => ({
        ...pg,
        textBoxes: [...pg.textBoxes, copy],
      }));
      setSelectedItem({ kind: 'textbox', id: copy.id });
    } else {
      const target = currentPage.images.find((i) => i.id === selectedItem.id);
      if (!target) return;
      const copy: PdfImageItem = {
        ...target,
        id: `img-${Date.now()}`,
        xPct: Math.min(85, target.xPct + 4),
        yPct: Math.min(88, target.yPct + 4),
      };
      updateCurrentPage((pg) => ({ ...pg, images: [...pg.images, copy] }));
      setSelectedItem({ kind: 'image', id: copy.id });
    }
  };

  const handleRotateSelectedItem = () => {
    if (!selectedItem) return;
    if (selectedItem.kind === 'image') {
      updateCurrentPage((pg) => ({
        ...pg,
        images: pg.images.map((im) =>
          im.id === selectedItem.id
            ? { ...im, rotation: ((im.rotation || 0) + 90) % 360 }
            : im
        ),
      }));
    } else {
      updateCurrentPage((pg) => ({
        ...pg,
        textBoxes: pg.textBoxes.map((tb) =>
          tb.id === selectedItem.id
            ? { ...tb, rotation: ((tb.rotation || 0) + 15) % 360 }
            : tb
        ),
      }));
    }
  };

  const savedPdfWorks = useMemo(
    () => savedWorks.filter((w): w is SavedPdfWork => w.type === 'pdf'),
    [savedWorks]
  );

  const lukisWorks = useMemo(
    () =>
      savedWorks.filter(
        (w): w is SavedLukisWork =>
          w.type === 'lukis' && Boolean(w.imageDataUrl || w.canvasDataUrl)
      ),
    [savedWorks]
  );

  const selectedImageItem = useMemo(() => {
    if (selectedItem?.kind !== 'image') return null;
    return (
      (currentPage.images || []).find((im) => im.id === selectedItem.id) || null
    );
  }, [currentPage.images, selectedItem]);

  const handleUpdateSelectedImageOpacity = (opacity: number) => {
    if (selectedItem?.kind !== 'image') {
      showToast('Sila pilih gambar di kanvas terlebih dahulu.');
      return;
    }
    updateCurrentPage((pg) => ({
      ...pg,
      images: pg.images.map((im) =>
        im.id === selectedItem.id ? { ...im, opacity } : im
      ),
    }));
  };

  // =========================================================================
  // TOOLBAR "BUBUH": CARI TEKS (KEYWORD), PENGECAMAN TEKS (OCR BM & EN),
  // PAUTAN (SURAT), & TANDA (SURAT)
  // =========================================================================

  interface PdfSearchMatch {
    pageIndex: number;
    source: 'textbox' | 'body' | 'extracted' | 'ocr';
    targetId?: string;
    snippet: string;
  }

  const searchMatches = useMemo<PdfSearchMatch[]>(() => {
    const q = searchKeyword.trim().toLowerCase();
    if (!q) return [];
    const matches: PdfSearchMatch[] = [];
    const buildSnippet = (fullText: string, idx: number): string => {
      const start = Math.max(0, idx - 26);
      const end = Math.min(fullText.length, idx + q.length + 34);
      const prefix = start > 0 ? '…' : '';
      const suffix = end < fullText.length ? '…' : '';
      return `${prefix}${fullText.slice(start, end).replace(/\s+/g, ' ')}${suffix}`;
    };

    doc.pages.forEach((pg, pageIndex) => {
      // 1. Floating Taip Teks elements
      (pg.textBoxes || []).forEach((tb) => {
        const txt = tb.text || '';
        const low = txt.toLowerCase();
        let pos = low.indexOf(q);
        while (pos !== -1) {
          matches.push({
            pageIndex,
            source: 'textbox',
            targetId: tb.id,
            snippet: buildSnippet(txt, pos),
          });
          pos = low.indexOf(q, pos + Math.max(1, q.length));
        }
      });

      // 2. Direct body HTML layer
      if (pg.bodyHtml) {
        const plainBody = pg.bodyHtml
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const low = plainBody.toLowerCase();
        let pos = low.indexOf(q);
        while (pos !== -1) {
          matches.push({
            pageIndex,
            source: 'body',
            snippet: buildSnippet(plainBody, pos),
          });
          pos = low.indexOf(q, pos + Math.max(1, q.length));
        }
      }

      // 3. Embedded PDF text or OCR recognized text
      const searchableExtra = [pg.ocrText || '', pg.extractedText || '']
        .filter(Boolean)
        .join('\n');
      if (searchableExtra) {
        const low = searchableExtra.toLowerCase();
        let pos = low.indexOf(q);
        while (pos !== -1) {
          matches.push({
            pageIndex,
            source: pg.ocrText ? 'ocr' : 'extracted',
            snippet: buildSnippet(searchableExtra, pos),
          });
          pos = low.indexOf(q, pos + Math.max(1, q.length));
        }
      }
    });

    return matches;
  }, [doc.pages, searchKeyword]);

  useEffect(() => {
    setActiveMatchIdx(0);
  }, [searchKeyword]);

  const jumpToSearchMatch = useCallback(
    (nextIndex: number) => {
      if (searchMatches.length === 0) return;
      const wrapped =
        ((nextIndex % searchMatches.length) + searchMatches.length) %
        searchMatches.length;
      setActiveMatchIdx(wrapped);
      const match = searchMatches[wrapped];
      if (!match) return;
      if (match.pageIndex !== docRef.current.activePageIndex) {
        setDoc((prev) => ({ ...prev, activePageIndex: match.pageIndex }));
      }
      if (match.source === 'textbox' && match.targetId) {
        setSelectedItem({ kind: 'textbox', id: match.targetId });
      }
    },
    [searchMatches]
  );

  const escapeSearchRegExp = (raw: string): string =>
    raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const renderBoldYellowKeywordNodes = useCallback(
    (text: string, rawQuery: string): React.ReactNode => {
      const q = rawQuery.trim();
      if (!q || !text) return text;
      const regex = new RegExp(`(${escapeSearchRegExp(q)})`, 'gi');
      const parts = text.split(regex);
      if (parts.length <= 1) return text;
      return parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            style={{
              backgroundColor: '#FACC15',
              color: '#000000',
              fontWeight: 900,
              padding: '0 3px',
              borderRadius: '3px',
              boxShadow: '0 0 0 1px #CA8A04',
            }}
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      );
    },
    []
  );

  const highlightHtmlWithBoldYellowKeyword = useCallback(
    (html: string, rawQuery: string): string => {
      const q = rawQuery.trim();
      if (!q || !html) return html;
      const regex = new RegExp(`(${escapeSearchRegExp(q)})`, 'gi');
      // Split by HTML tags so we only highlight text nodes, never tag attributes
      return html
        .split(/(<[^>]+>)/g)
        .map((chunk) => {
          if (chunk.startsWith('<') && chunk.endsWith('>')) return chunk;
          // Also avoid replacing inside HTML entity names like &nbsp;
          return chunk
            .split(/(&[a-zA-Z0-9#]+;)/g)
            .map((sub) => {
              if (sub.startsWith('&') && sub.endsWith(';')) return sub;
              return sub.replace(
                regex,
                '<mark style="background-color:#FACC15;color:#000000;font-weight:900;padding:0 3px;border-radius:3px;box-shadow:0 0 0 1px #CA8A04;">$1</mark>'
              );
            })
            .join('');
        })
        .join('');
    },
    []
  );

  const handleOpenSearchBar = () => {
    setIsSearchBarOpen((prev) => {
      const next = !prev;
      if (next) {
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }
      return next;
    });
  };

  const handleRunOcrCurrentPage = async (overrideLang?: PdfOcrLangMode) => {
    const activeLang = overrideLang || ocrLangMode;
    setIsOcrModalOpen(true);
    setOcrIsRunning(true);
    setOcrProgressPct(5);
    setOcrStatusText(
      `Memulakan Pengecaman Aksara Optik (${getPdfOcrLangLabel(activeLang)})...`
    );
    setOcrResultText('');
    setOcrSummaryBadge('');
    try {
      const pgIdx = docRef.current.activePageIndex;
      const targetPage = docRef.current.pages[pgIdx] || docRef.current.pages[0];
      const res = await runPdfPageBilingualOcr(
        targetPage,
        docRef.current,
        (pct, status) => {
          setOcrProgressPct(pct);
          setOcrStatusText(status);
        },
        activeLang
      );
      setOcrResultText(res.text);
      setOcrSummaryBadge(
        res.text
          ? `${res.detectedLangLabel} · Halaman ${pgIdx + 1} · ${res.text.split(/\s+/).filter(Boolean).length} patah perkataan`
          : 'Tiada teks imej dikesan pada halaman ini.'
      );
      if (res.text) {
        updateCurrentPage((pg) => ({ ...pg, ocrText: res.text }), false);
        showToast('Pengecaman Teks (OCR) selesai & sedia untuk carian / DOCX.');
      }
    } catch {
      setOcrStatusText('Gagal menjalankan pengecaman teks OCR.');
      showToast('Gagal menjalankan Pengecaman Teks (OCR).');
    } finally {
      setOcrIsRunning(false);
    }
  };

  const handleRunOcrAllPages = async () => {
    setOcrIsRunning(true);
    setOcrProgressPct(5);
    const total = docRef.current.pages.length;
    const allTexts: string[] = [];
    const updatedOcrMap: Record<string, string> = {};
    try {
      for (let i = 0; i < total; i++) {
        const pg = docRef.current.pages[i];
        const res = await runPdfPageBilingualOcr(
          pg,
          docRef.current,
          (pct, status) => {
            const overall = Math.round(((i + pct / 100) / Math.max(1, total)) * 100);
            setOcrProgressPct(overall);
            setOcrStatusText(`Halaman ${i + 1}/${total}: ${status}`);
          },
          ocrLangMode
        );
        if (res.text) {
          updatedOcrMap[pg.id] = res.text;
          allTexts.push(`--- Halaman ${i + 1} ---\n${res.text}`);
        }
      }
      setDoc((prev) => ({
        ...prev,
        pages: prev.pages.map((pg) =>
          updatedOcrMap[pg.id] ? { ...pg, ocrText: updatedOcrMap[pg.id] } : pg
        ),
      }));
      const combined = allTexts.join('\n\n');
      setOcrResultText(combined);
      setOcrSummaryBadge(
        combined
          ? `Semua ${total} halaman diimbas (${getPdfOcrLangLabel(ocrLangMode)})`
          : 'Tiada teks imej dikesan pada dokumen ini.'
      );
      showToast(`Pengecaman Teks (OCR) bagi ${total} halaman selesai.`);
    } catch {
      showToast('Gagal menjalankan OCR semua halaman.');
    } finally {
      setOcrIsRunning(false);
    }
  };

  const handleCopyOcrText = async () => {
    if (!ocrResultText.trim()) return;
    try {
      await navigator.clipboard.writeText(ocrResultText);
      showToast('Teks OCR berjaya disalin ke papan keratan.');
    } catch {
      showToast('Sila salin teks secara manual daripada kotak teks.');
    }
  };

  const handleInsertOcrTextToCanvas = () => {
    const text = ocrResultText.trim();
    if (!text) return;
    const newBox: PdfTextBoxItem = {
      id: `tb-ocr-${Date.now()}`,
      text,
      xPct: 8,
      yPct: 12,
      wPct: 0,
      hPct: 0,
      fontSizePt: doc.fontSizePt || 12,
      fontFamily: doc.fontFamily || 'arial',
      color: '#000000',
      bgColor: 'rgba(255,255,255,0.92)',
      borderColor: 'transparent',
      bold: false,
      italic: false,
      underline: false,
      align: 'left',
    };
    updateCurrentPage((pg) => ({
      ...pg,
      textBoxes: [...pg.textBoxes, newBox],
    }));
    setSelectedItem({ kind: 'textbox', id: newBox.id });
    setIsOcrModalOpen(false);
    showToast('Teks OCR dimasukkan ke kanvas PDF untuk disunting.');
  };

  const handleOpenPdfPautanDialog = () => {
    // 0. If user highlighted a text substring inside a Taip Teks item, link ONLY that range
    const activeTbSel = resolveActivePdfTextBoxSelection();
    if (activeTbSel) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTbSel.el,
        activeTbSel.range
      );
      if (highlightedRange) {
        pautanSavedRangeRef.current = highlightedRange.cloneRange();
        pautanSavedTextBoxIdRef.current = activeTbSel.textBoxId;
        setPautanDialogState({
          open: true,
          selectedText: highlightedRange.toString().trim() || 'Teks Dipilih',
          initialUrl: getExistingLinkFromRange(highlightedRange),
          targetMode: 'textbox-range',
        });
        return;
      }
    }

    // 1. If a Taip Teks item is selected without substring highlight, link that item
    if (selectedTextBox) {
      pautanSavedRangeRef.current = null;
      pautanSavedTextBoxIdRef.current = selectedTextBox.id;
      setPautanDialogState({
        open: true,
        selectedText: selectedTextBox.text || 'Teks PDF',
        initialUrl: selectedTextBox.hyperlinkUrl || '',
        targetMode: 'textbox',
      });
      return;
    }

    // 2. If user highlighted text inside the body contentEditable editor
    const sel = window.getSelection();
    if (
      sel &&
      sel.rangeCount > 0 &&
      !sel.getRangeAt(0).collapsed &&
      bodyEditorRef.current &&
      bodyEditorRef.current.contains(sel.getRangeAt(0).commonAncestorContainer)
    ) {
      const range = sel.getRangeAt(0).cloneRange();
      pautanSavedRangeRef.current = range;
      pautanSavedTextBoxIdRef.current = null;
      setPautanDialogState({
        open: true,
        selectedText: sel.toString().trim() || 'Teks Dipilih',
        initialUrl: getExistingLinkFromRange(range),
        targetMode: 'body',
      });
      return;
    }

    // 3. Otherwise insert a new clickable linked Taip Teks element on the canvas
    pautanSavedRangeRef.current = null;
    pautanSavedTextBoxIdRef.current = null;
    setPautanDialogState({
      open: true,
      selectedText: 'Pautan Baharu pada Kanvas PDF',
      initialUrl: '',
      targetMode: 'new',
    });
  };

  const handleConfirmPdfPautan = (url: string) => {
    const normalized = url ? normalizeManualHttpUrl(url) : '';
    if (pautanDialogState.targetMode === 'textbox-range') {
      const tbId = pautanSavedTextBoxIdRef.current;
      const tbEl = tbId ? freeTextEditRefs.current[tbId] : null;
      const res = applyHyperlinkToDomRange(pautanSavedRangeRef.current, normalized);
      if (res.applied && tbId && tbEl) {
        commitPdfTextBoxRichDom(tbId, tbEl);
        showToast(
          res.finalUrl
            ? `Pautan dipautkan ke ${res.finalUrl}`
            : 'Pautan telah dibuang.'
        );
      }
    } else if (pautanDialogState.targetMode === 'textbox' && selectedTextBox) {
      updateSelectedTextBox({
        hyperlinkUrl: normalized || undefined,
        color: normalized ? '#1D4ED8' : '#000000',
        underline: Boolean(normalized),
      });
      showToast(
        normalized ? `Pautan dipautkan ke ${normalized}` : 'Pautan telah dibuang.'
      );
    } else if (pautanDialogState.targetMode === 'body') {
      const res = applyHyperlinkToDomRange(pautanSavedRangeRef.current, normalized);
      if (res.applied && bodyEditorRef.current) {
        const nextHtml = bodyEditorRef.current.innerHTML;
        updateCurrentPage((pg) => ({ ...pg, bodyHtml: nextHtml }));
        showToast(
          res.finalUrl
            ? `Pautan dipautkan ke ${res.finalUrl}`
            : 'Pautan telah dibuang.'
        );
      }
    } else if (normalized) {
      const newBox: PdfTextBoxItem = {
        id: `tb-link-${Date.now()}`,
        text: normalized,
        xPct: 24,
        yPct: 45,
        wPct: 0,
        hPct: 0,
        fontSizePt: doc.fontSizePt || 14,
        fontFamily: doc.fontFamily || 'arial',
        color: '#1D4ED8',
        bgColor: 'transparent',
        borderColor: 'transparent',
        bold: false,
        italic: false,
        underline: true,
        align: 'left',
        hyperlinkUrl: normalized,
      };
      updateCurrentPage((pg) => ({
        ...pg,
        textBoxes: [...pg.textBoxes, newBox],
      }));
      setSelectedItem({ kind: 'textbox', id: newBox.id });
      showToast(`Pautan "${normalized}" dimasukkan ke kanvas PDF.`);
    }

    pautanSavedRangeRef.current = null;
    pautanSavedTextBoxIdRef.current = null;
    setPautanDialogState({
      open: false,
      selectedText: '',
      initialUrl: '',
      targetMode: 'new',
    });
  };

  const fontCss = resolvePdfFontCss(doc.fontFamily);

  // =========================================================================
  // RENDER:
  //   1. Center Interactive PDF Canvas Workspace (Swipe left/right + Pinch zoom)
  //   2. Bottom Docked Toolbar (Fail & Tulis only)
  // =========================================================================

  return (
    <div
      className="flex flex-col h-full w-full min-h-0 overflow-hidden bg-[#ECFDF5] text-black select-none"
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
    >
      {/* Hidden device file inputs */}
      <input
        ref={pdfFileInputRef}
        type="file"
        accept={ACCEPT_PDF_OR_IMAGE_FILES}
        onChange={handleOpenDevicePdfFile}
        className="hidden"
      />
      <input
        ref={imageFileInputRef}
        type="file"
        accept={ACCEPT_IMAGE_FILES}
        onChange={handleUploadPhotoFromDevice}
        className="hidden"
      />
      <input
        ref={htmlFileInputRef}
        type="file"
        accept=".html,.htm,text/html"
        onChange={handleLoadLocalHtmlFile}
        className="hidden"
      />

      {/* Floating Kotak Carian Teks (Cari Teks daripada Toolbar Bubuh) */}
      {isSearchBarOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 bg-[#ECFDF5] border-b-2 border-[#059669]/40 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-sm z-30"
        >
          <div className="flex items-center gap-1.5 flex-1 min-w-[200px] max-w-md">
            <Search className="w-4 h-4 text-[#047857] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  jumpToSearchMatch(e.shiftKey ? activeMatchIdx - 1 : activeMatchIdx + 1);
                } else if (e.key === 'Escape') {
                  setIsSearchBarOpen(false);
                }
              }}
              placeholder="Masukkan kata kunci carian teks..."
              aria-label="Kotak Carian Teks PDF"
              className="flex-1 min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-[#059669]/60 text-xs sm:text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#0f1c30]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {searchKeyword.trim() ? (
              searchMatches.length > 0 ? (
                <>
                  <span className="text-xs font-bold text-[#047857] bg-[#D1FAE5] px-2 py-1 rounded-lg">
                    {activeMatchIdx + 1} / {searchMatches.length} (Hal.{' '}
                    {(searchMatches[activeMatchIdx]?.pageIndex ?? 0) + 1})
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToSearchMatch(activeMatchIdx - 1)}
                    title="Padanan Sebelumnya"
                    className="p-1.5 rounded-lg bg-white hover:bg-[#D1FAE5] border border-[#059669]/50 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 text-black" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToSearchMatch(activeMatchIdx + 1)}
                    title="Padanan Seterusnya"
                    className="p-1.5 rounded-lg bg-white hover:bg-[#D1FAE5] border border-[#059669]/50 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-black" />
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg">
                    Tiada padanan
                  </span>
                  {currentPage.backgroundImageUrl && !currentPage.ocrText && (
                    <button
                      type="button"
                      onClick={() => void handleRunOcrCurrentPage()}
                      className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ScanText className="w-3.5 h-3.5" />
                      <span>Imbas OCR</span>
                    </button>
                  )}
                </div>
              )
            ) : (
              <span className="text-[11px] font-bold text-slate-600">
                Taip kata kunci untuk mencari dalam PDF
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsSearchBarOpen(false)}
              title="Tutup Carian"
              className="p-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-black cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {searchKeyword.trim() && searchMatches[activeMatchIdx] && (
            <div className="w-full text-[11px] text-slate-800 bg-white/90 border border-[#059669]/30 rounded-lg px-2.5 py-1 truncate">
              <strong className="text-[#047857] mr-1.5">
                Halaman {searchMatches[activeMatchIdx].pageIndex + 1}:
              </strong>
              <span>
                {renderBoldYellowKeywordNodes(
                  searchMatches[activeMatchIdx].snippet,
                  searchKeyword
                )}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          CENTER INTERACTIVE PDF CANVAS WORKSPACE
          Supports swipe left/right (page navigation) & pinch in/out (zoom)
          + Surat-style Floating Page Indicator Pill ("Helaian X/Y")
         =================================================================== */}
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        <div
          ref={workspaceScrollRef}
          onClick={() => {
            if (suppressNextWorkspaceClickRef.current) return;
            setSelectedItem(null);
            setFocusedTextBoxId(null);
            setActiveTab(null);
            if (pdfSelectionRect) clearPdfSelection();
          }}
        onPointerDown={(e) => {
          if (e.pointerType === 'touch') return;
          if (e.button !== 0) return;
          const targetEl = e.target as HTMLElement | null;
          if (
            targetEl &&
            (targetEl.closest('[data-pdf-free-text="true"]') ||
              targetEl.closest('[data-pdf-placed-image="true"]') ||
              targetEl.closest('[data-pdf-selection-ui="true"]'))
          ) {
            return;
          }
          const scroller = workspaceScrollRef.current;
          if (!scroller) return;
          pointerSwipeRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            startScrollLeft: scroller.scrollLeft,
            startScrollTop: scroller.scrollTop,
            hasPanned: false,
          };
        }}
        onPointerMove={(e) => {
          if (!pointerSwipeRef.current.active) return;
          if (longPressStateRef.current.isSelecting) return;
          const scroller = workspaceScrollRef.current;
          if (!scroller) return;
          const maxSL = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
          const maxST = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
          if (maxSL <= 2 && maxST <= 2) return;
          const dx = e.clientX - pointerSwipeRef.current.startX;
          const dy = e.clientY - pointerSwipeRef.current.startY;
          if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
            pointerSwipeRef.current.hasPanned = true;
            if (maxSL > 2) {
              scroller.scrollLeft = Math.max(
                0,
                Math.min(maxSL, pointerSwipeRef.current.startScrollLeft - dx)
              );
            }
            if (maxST > 2) {
              scroller.scrollTop = Math.max(
                0,
                Math.min(maxST, pointerSwipeRef.current.startScrollTop - dy)
              );
            }
          }
        }}
        onPointerUp={(e) => {
          if (!pointerSwipeRef.current.active) return;
          const dx = e.clientX - pointerSwipeRef.current.startX;
          const dy = e.clientY - pointerSwipeRef.current.startY;
          const wasPanned = pointerSwipeRef.current.hasPanned;
          const startSL = pointerSwipeRef.current.startScrollLeft;
          pointerSwipeRef.current.active = false;
          pointerSwipeRef.current.hasPanned = false;

          const scroller = workspaceScrollRef.current;
          const maxSL = scroller
            ? Math.max(0, scroller.scrollWidth - scroller.clientWidth)
            : 0;
          if (wasPanned && scroller && Math.abs(scroller.scrollLeft - startSL) > 10) {
            suppressNextWorkspaceClickRef.current = true;
            window.setTimeout(() => {
              suppressNextWorkspaceClickRef.current = false;
            }, 90);
            return;
          }
          if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0 && startSL >= maxSL - 4) {
              navigatePageByDelta(1);
            } else if (dx > 0 && startSL <= 4) {
              navigatePageByDelta(-1);
            }
          }
        }}
        style={{ touchAction: 'pan-x pan-y' }}
        className="flex-1 min-h-0 overflow-auto overscroll-contain bg-[#DCFCE7]/70 px-3 sm:px-6 py-4 sm:py-6 block"
      >
        {/* Scaled Page Wrapper (margin: 0 auto allows full left-to-right horizontal scrolling when zoomed out/in without flex-center clipping) */}
        <div
          style={{
            width: Math.round(pageWidthPx * zoom),
            height: Math.round(pageHeightPx * zoom),
            position: 'relative',
            margin: '0 auto',
          }}
          className="shadow-[0_12px_36px_rgba(6,78,59,0.20)] rounded-sm"
        >
          <div
            ref={pageSheetRef}
            onPointerDown={handlePageLongPressPointerDown}
            onContextMenu={(e) => {
              if (
                longPressStateRef.current.holding ||
                longPressStateRef.current.isSelecting ||
                isLongPressDragging
              ) {
                e.preventDefault();
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (suppressNextWorkspaceClickRef.current) return;
              setActiveTab(null);
              if (pdfSelectionRect) clearPdfSelection();
            }}
            style={{
              width: pageWidthPx,
              height: pageHeightPx,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              backgroundColor:
                currentPage.backgroundColor || doc.pageColor || '#FFFFFF',
              position: 'relative',
              overflow: 'hidden',
              touchAction: isLongPressDragging ? 'none' : undefined,
            }}
            className="border border-slate-400"
          >
            {/* Layer 1: Imported PDF Page Image (if opened from .pdf) */}
            {currentPage.backgroundImageUrl ? (
              <img
                src={currentPage.backgroundImageUrl}
                alt={`Halaman PDF ${currentPage.pageNumber}`}
                draggable={false}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
              />
            ) : (
              isCurrentPageLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 text-[#0f1c30] pointer-events-none z-10">
                  <Loader2 className="w-7 h-7 animate-spin text-[#059669]" />
                  <span className="text-xs font-bold">
                    Memuatkan Halaman {doc.activePageIndex + 1} /{' '}
                    {doc.pages.length}...
                  </span>
                </div>
              )
            )}

            {/* Layer 1b: Positional Embedded PDF Text Spans — Bold Yellow Highlight when Cari Teks is active */}
            {isSearchBarOpen &&
              searchKeyword.trim().length > 0 &&
              (currentPage.extractedTextSpans || []).map((span, sIdx) => {
                const q = searchKeyword.trim().toLowerCase();
                if (!span.str || !span.str.toLowerCase().includes(q)) {
                  return null;
                }
                return (
                  <div
                    key={`pdf-span-hit-${sIdx}`}
                    style={{
                      position: 'absolute',
                      left: `${span.xPct}%`,
                      top: `${span.yPct}%`,
                      minWidth: `${span.wPct}%`,
                      minHeight: `${span.hPct}%`,
                      fontSize: `${Math.max(
                        9,
                        Math.round((span.hPct / 100) * pageHeightPx * 0.78)
                      )}px`,
                      lineHeight: 1.15,
                      backgroundColor: 'rgba(250, 204, 21, 0.38)',
                      border: '1.5px solid #CA8A04',
                      borderRadius: '3px',
                      padding: '0 2px',
                      pointerEvents: 'none',
                    }}
                    className="z-15 flex items-center whitespace-pre overflow-visible"
                  >
                    {renderBoldYellowKeywordNodes(span.str, searchKeyword)}
                  </div>
                );
              })}

            {/* Layer 1c: On-Canvas Bold Yellow Match Highlight Banner for OCR / Extracted PDF Text */}
            {isSearchBarOpen &&
              searchKeyword.trim().length > 0 &&
              (() => {
                const q = searchKeyword.trim().toLowerCase();
                const hasSpanMatch = (currentPage.extractedTextSpans || []).some(
                  (sp) => (sp.str || '').toLowerCase().includes(q)
                );
                if (hasSpanMatch) return null;
                const ocrOrExtractedMatches = searchMatches.filter(
                  (m) =>
                    m.pageIndex === doc.activePageIndex &&
                    (m.source === 'ocr' || m.source === 'extracted')
                );
                if (ocrOrExtractedMatches.length === 0) return null;
                return (
                  <div
                    style={{ pointerEvents: 'none' }}
                    className="absolute top-3 left-3 right-3 z-25 bg-white/95 border-2 border-[#CA8A04] rounded-xl px-3 py-2 shadow-lg flex flex-col gap-1"
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#854D0E]">
                      Padanan Teks PDF / OCR ({ocrOrExtractedMatches.length})
                    </span>
                    <div className="flex flex-col gap-1 max-h-28 overflow-hidden">
                      {ocrOrExtractedMatches.slice(0, 4).map((m, mIdx) => (
                        <div
                          key={mIdx}
                          className="text-xs text-black leading-snug truncate"
                        >
                          {renderBoldYellowKeywordNodes(m.snippet, searchKeyword)}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

            {/* Layer 2: Direct Rich-Text Typing Layer on PDF Page */}
            <div
              ref={bodyEditorRef}
              contentEditable={!isLongPressDragging}
              suppressContentEditableWarning
              onClick={() => {
                if (suppressNextWorkspaceClickRef.current) return;
                setSelectedItem(null);
                setFocusedTextBoxId(null);
                setActiveTab(null);
                if (pdfSelectionRect) clearPdfSelection();
              }}
              onInput={(e) => {
                const html = e.currentTarget.innerHTML;
                updateCurrentPage((pg) => ({ ...pg, bodyHtml: html }), false);
              }}
              onBlur={(e) => {
                const html = e.currentTarget.innerHTML;
                updateCurrentPage((pg) => ({ ...pg, bodyHtml: html }), true);
              }}
              data-placeholder={
                currentPage.backgroundImageUrl
                  ? ''
                  : 'Mula menaip teks PDF di sini...'
              }
              style={{
                position: 'absolute',
                inset: 0,
                padding: `${Math.round(pageHeightPx * 0.07)}px ${Math.round(
                  pageWidthPx * 0.085
                )}px`,
                fontFamily: fontCss,
                fontSize: `${doc.fontSizePt || 12}pt`,
                lineHeight: doc.lineSpacing || '1.5',
                color: '#000000',
                outline: 'none',
                overflowY: 'auto',
                userSelect: 'text',
                opacity:
                  isSearchBarOpen &&
                  searchKeyword.trim().length > 0 &&
                  Boolean(currentPage.bodyHtml)
                    ? 0
                    : 1,
              }}
              className="pdf-rich-content empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:pointer-events-none"
            />

            {/* Layer 2b: Bold Yellow Highlight Overlay for Direct Rich-Text Typing Layer when Cari Teks is open */}
            {isSearchBarOpen &&
              searchKeyword.trim().length > 0 &&
              Boolean(currentPage.bodyHtml) && (
                <div
                  aria-hidden="true"
                  className="pdf-rich-content"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    padding: `${Math.round(pageHeightPx * 0.07)}px ${Math.round(
                      pageWidthPx * 0.085
                    )}px`,
                    fontFamily: fontCss,
                    fontSize: `${doc.fontSizePt || 12}pt`,
                    lineHeight: doc.lineSpacing || '1.5',
                    color: '#000000',
                    pointerEvents: 'none',
                    overflowY: 'hidden',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: highlightHtmlWithBoldYellowKeyword(
                      currentPage.bodyHtml,
                      searchKeyword
                    ),
                  }}
                />
              )}

            {/* Layer 3: Existing saved drawing overlay (preserved read-only if present in saved PDF) */}
            {currentPage.drawingDataUrl && (
              <img
                src={currentPage.drawingDataUrl}
                alt=""
                draggable={false}
                className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
              />
            )}

            {/* Layer 4: Draggable & Resizable Placed Images */}
            {(currentPage.images || []).map((imgItem) => {
              const isSelected =
                selectedItem?.kind === 'image' &&
                selectedItem.id === imgItem.id;
              return (
                <div
                  key={imgItem.id}
                  data-pdf-placed-image="true"
                  onPointerDown={(e) =>
                    startItemDrag(e, 'image', imgItem.id, 'move', imgItem)
                  }
                  onPointerMove={handleItemPointerMove}
                  onPointerUp={handleItemPointerUp}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedItem({ kind: 'image', id: imgItem.id });
                    setActiveTab('foto');
                  }}
                  style={{
                    position: 'absolute',
                    left: `${imgItem.xPct}%`,
                    top: `${imgItem.yPct}%`,
                    width: `${imgItem.wPct}%`,
                    height: `${imgItem.hPct}%`,
                    opacity: imgItem.opacity ?? 1,
                    transform: imgItem.rotation
                      ? `rotate(${imgItem.rotation}deg)`
                      : undefined,
                    touchAction: 'none',
                  }}
                  className={`cursor-move ${
                    isSelected
                      ? 'ring-2 ring-[#0f1c30] shadow-md'
                      : 'hover:ring-1 hover:ring-[#059669]'
                  }`}
                >
                  <img
                    src={imgItem.dataUrl}
                    alt={imgItem.title || 'Gambar PDF'}
                    draggable={false}
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />

                  {isSelected && (
                    <>
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute -top-9 left-0 flex items-center gap-1 bg-[#0f1c30] text-white px-1.5 py-1 rounded-lg shadow-md z-20"
                      >
                        <button
                          type="button"
                          onClick={handleRotateSelectedItem}
                          title="Pusing 90°"
                          className="p-1 hover:bg-white/20 rounded cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleDuplicateSelectedItem}
                          title="Salin"
                          className="p-1 hover:bg-white/20 rounded cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteSelectedItem}
                          title="Padam"
                          className="p-1 hover:bg-rose-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {livePdfResizeBadge?.kind === 'image' &&
                        livePdfResizeBadge.id === imgItem.id && (
                          <div
                            className={`absolute ${
                              livePdfResizeBadge.dir === 'se'
                                ? '-bottom-9 right-0'
                                : livePdfResizeBadge.dir === 'sw'
                                ? '-bottom-9 left-0'
                                : '-top-14 left-0'
                            } bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]`}
                          >
                            {livePdfResizeBadge.w} × {livePdfResizeBadge.h} px
                          </div>
                        )}
                      {(
                        [
                          { dir: 'nw', cls: '-left-2 -top-2', cursor: 'nwse-resize' },
                          { dir: 'ne', cls: '-right-2 -top-2', cursor: 'nesw-resize' },
                          { dir: 'se', cls: '-right-2 -bottom-2', cursor: 'nwse-resize' },
                          { dir: 'sw', cls: '-left-2 -bottom-2', cursor: 'nesw-resize' },
                        ] as const
                      ).map((h) => (
                        <div
                          key={h.dir}
                          onPointerDown={(e) =>
                            startItemDrag(
                              e,
                              'image',
                              imgItem.id,
                              'resize',
                              imgItem,
                              h.dir
                            )
                          }
                          onPointerMove={handleItemPointerMove}
                          onPointerUp={handleItemPointerUp}
                          onPointerCancel={handleItemPointerUp}
                          style={{ cursor: h.cursor }}
                          title="Seret untuk ubah saiz"
                          className={`absolute ${h.cls} w-3.5 h-3.5 bg-[#0f1c30] border-2 border-white rounded-xs z-20 touch-none`}
                        />
                      ))}
                    </>
                  )}
                </div>
              );
            })}

            {/* Layer 5: Auto-Sized Free-Floating Inline Text Elements (Taip Teks — no fixed box, no corner dot) */}
            {(currentPage.textBoxes || []).map((tb) => {
              const isSelected =
                selectedItem?.kind === 'textbox' && selectedItem.id === tb.id;
              const isEditing = focusedTextBoxId === tb.id;
              const isStamp = Boolean(tb.isStamp);
              const isSearchHit =
                isSearchBarOpen &&
                searchKeyword.trim().length > 0 &&
                (tb.text || '')
                  .toLowerCase()
                  .includes(searchKeyword.trim().toLowerCase());
              return (
                <div
                  key={tb.id}
                  data-pdf-free-text="true"
                  onPointerDown={(e) => {
                    if (isEditing) return;
                    startItemDrag(e, 'textbox', tb.id, 'move', tb);
                  }}
                  onPointerMove={handleItemPointerMove}
                  onPointerUp={(e) => {
                    const wasDragged = dragMovedRef.current;
                    handleItemPointerUp();
                    if (!wasDragged && !isEditing) {
                      e.stopPropagation();
                      const now = Date.now();
                      const isDoubleTap =
                        lastTapRef.current.id === tb.id &&
                        now - lastTapRef.current.time < 380;
                      lastTapRef.current = { id: tb.id, time: now };
                      if (isDoubleTap) {
                        activateInlineTextEdit(tb.id, false);
                      } else {
                        setSelectedItem({ kind: 'textbox', id: tb.id });
                        setActiveTab('tulis');
                      }
                    }
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    activateInlineTextEdit(tb.id, false);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab('tulis');
                    if (!isEditing) {
                      setSelectedItem({ kind: 'textbox', id: tb.id });
                    }
                  }}
                  style={{
                    position: 'absolute',
                    left: `${tb.xPct}%`,
                    top: `${tb.yPct}%`,
                    width: isStamp ? `${tb.wPct}%` : 'fit-content',
                    height: isStamp ? `${tb.hPct}%` : 'auto',
                    backgroundColor: isSearchHit
                      ? 'rgba(254, 240, 138, 0.78)'
                      : tb.bgColor || 'transparent',
                    border: isStamp
                      ? `2.5px solid ${tb.borderColor || '#0f1c30'}`
                      : isEditing
                      ? '1.5px solid #89CFF0'
                      : isSearchHit
                      ? '1.5px solid #D97706'
                      : 'none',
                    borderRadius: isEditing || isSearchHit ? '4px' : undefined,
                    transform: tb.rotation
                      ? `rotate(${tb.rotation}deg)`
                      : undefined,
                    touchAction: isEditing ? 'auto' : 'none',
                  }}
                  className={`flex flex-col ${
                    isSelected || isEditing ? 'z-20' : 'z-10'
                  } ${isEditing ? 'cursor-text' : 'cursor-move'}`}
                >
                  {/* Floating Mini Control Bar: Always stays visible when selected or editing (even with mobile keyboard open) */}
                  {(isSelected || isEditing) && (
                    <div
                      onPointerDown={(e) => {
                        e.preventDefault();
                        startItemDrag(e, 'textbox', tb.id, 'move', tb);
                      }}
                      onPointerMove={handleItemPointerMove}
                      onPointerUp={handleItemPointerUp}
                      style={{ touchAction: 'none' }}
                      className="absolute -top-9 left-0 flex items-center gap-1 bg-[#0f1c30] text-white px-2 py-1 rounded-lg shadow-md cursor-move z-30 whitespace-nowrap select-none"
                    >
                      <span className="text-[10px] font-bold mr-1">Seret</span>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          updateSelectedTextBox({
                            bgColor:
                              tb.bgColor === 'transparent'
                                ? 'rgba(255,255,255,0.92)'
                                : 'transparent',
                          });
                        }}
                        title="Tukar Latar Telus / Putih"
                        className="px-1.5 py-0.5 text-[10px] font-bold bg-white/15 hover:bg-white/25 rounded cursor-pointer"
                      >
                        {tb.bgColor === 'transparent' ? 'Telus' : 'Latar'}
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateSelectedItem();
                        }}
                        title="Salin"
                        className="p-1 hover:bg-white/20 rounded cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSelectedItem();
                        }}
                        title="Padam"
                        className="p-1 hover:bg-rose-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {isEditing ? (
                    <div
                      ref={(el) => {
                        freeTextEditRefs.current[tb.id] = el;
                        if (el && document.activeElement !== el) {
                          const targetHtml = tb.html
                            ? sanitizeRichTextHtml(tb.html)
                            : plainTextToRichHtml(tb.text || '');
                          if (el.innerHTML !== targetHtml) {
                            el.innerHTML = targetHtml;
                          }
                        }
                      }}
                      data-pdf-textbox-id={tb.id}
                      contentEditable
                      suppressContentEditableWarning
                      onPointerDown={(e) => e.stopPropagation()}
                      onFocus={() => setActiveTab('tulis')}
                      onInput={(e) => {
                        const val = (e.currentTarget.innerText || '')
                          .replace(/\u200B/g, '')
                          .replace(/\r\n/g, '\n');
                        const nextHtml = e.currentTarget.innerHTML;
                        updateCurrentPage(
                          (pg) => ({
                            ...pg,
                            textBoxes: pg.textBoxes.map((item) =>
                              item.id === tb.id
                                ? { ...item, text: val, html: nextHtml }
                                : item
                            ),
                          }),
                          false
                        );
                      }}
                      onBlur={(e) => {
                        const rel = e.relatedTarget as HTMLElement | null;
                        if (rel && rel.closest('[data-pdf-tulis-toolbar="true"]')) {
                          return;
                        }
                        commitPages((prev) => prev);
                      }}
                      style={{
                        width: 'fit-content',
                        minWidth: '1ch',
                        height: 'auto',
                        whiteSpace: 'pre',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        padding: '3px 6px',
                        fontFamily: resolvePdfFontCss(
                          tb.fontFamily || doc.fontFamily
                        ),
                        fontSize: `${tb.fontSizePt || 14}pt`,
                        fontWeight: tb.bold ? 'bold' : 'normal',
                        fontStyle: tb.italic ? 'italic' : 'normal',
                        textDecoration:
                          [
                            tb.underline ? 'underline' : '',
                            tb.strike ? 'line-through' : '',
                          ]
                            .filter(Boolean)
                            .join(' ') || 'none',
                        color: tb.color || '#000000',
                        textAlign: tb.align || 'left',
                        lineHeight: 1.3,
                        userSelect: 'text',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 'fit-content',
                        minWidth: '1ch',
                        height: 'auto',
                        whiteSpace: 'pre',
                        padding: '3px 6px',
                        fontFamily: resolvePdfFontCss(
                          tb.fontFamily || doc.fontFamily
                        ),
                        fontSize: `${tb.fontSizePt || 14}pt`,
                        fontWeight: tb.bold ? 'bold' : 'normal',
                        fontStyle: tb.italic ? 'italic' : 'normal',
                        textDecoration:
                          [
                            tb.underline ? 'underline' : '',
                            tb.strike ? 'line-through' : '',
                          ]
                            .filter(Boolean)
                            .join(' ') || 'none',
                        color: tb.color || '#000000',
                        textAlign: tb.align || 'left',
                        lineHeight: 1.3,
                        userSelect: 'none',
                      }}
                      {...(!isSearchBarOpen || !searchKeyword.trim()
                        ? tb.html
                          ? {
                              dangerouslySetInnerHTML: {
                                __html: sanitizeRichTextHtml(tb.html),
                              },
                            }
                          : { children: tb.text || 'Taip teks...' }
                        : {
                            children: renderBoldYellowKeywordNodes(
                              tb.text || 'Taip teks...',
                              searchKeyword
                            ),
                          })}
                    />
                  )}
                </div>
              );
            })}

            {/* Layer 6: 1.5s Long-Press Hold Charging Ring */}
            {holdIndicator && (
              <div
                style={{
                  left: `${holdIndicator.xPct}%`,
                  top: `${holdIndicator.yPct}%`,
                  transform: 'translate(-50%, -125%)',
                }}
                className="absolute z-40 pointer-events-none flex flex-col items-center gap-1"
              >
                <div className="w-11 h-11 rounded-full bg-[#0f1c30]/90 shadow-lg flex items-center justify-center relative">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth="3.2"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray={88}
                      strokeDashoffset={88 * (1 - holdIndicator.progress)}
                    />
                  </svg>
                  <ScanText className="w-4 h-4 text-[#86EFAC] absolute" />
                </div>
                <span className="px-2 py-0.5 rounded-md bg-[#0f1c30]/90 text-white text-[10px] font-bold whitespace-nowrap shadow-sm">
                  Tahan 1.5s untuk pilih...
                </span>
              </div>
            )}

            {/* Layer 7: Active OCR Drag-Selection Marquee Overlay */}
            {pdfSelectionRect && (
              <div
                data-pdf-selection-ui="true"
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  left: `${pdfSelectionRect.xPct}%`,
                  top: `${pdfSelectionRect.yPct}%`,
                  width: `${pdfSelectionRect.wPct}%`,
                  height: `${pdfSelectionRect.hPct}%`,
                  backgroundColor: 'rgba(56, 189, 248, 0.22)',
                  border: '2px solid #0284C7',
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.85)',
                  pointerEvents: 'none',
                }}
                className="z-30 rounded-[3px]"
              >
                <div className="absolute -top-1.5 -left-1.5 w-3 h-3 rounded-full bg-[#0284C7] border-2 border-white shadow-xs" />
                <div className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#0284C7] border-2 border-white shadow-xs" />
                <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-full bg-[#0284C7] border-2 border-white shadow-xs" />
                <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#0284C7] border-2 border-white shadow-xs" />
                {isLongPressDragging && livePdfResizeBadge?.kind === 'selection' && (
                  <div className="absolute -bottom-8 right-0 bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]">
                    {livePdfResizeBadge.w} × {livePdfResizeBadge.h} px
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        </div>

        {/* Surat-Style Horizontal Carousel Page Indicator Pill (Matching Modul Surat) */}
        <div
          data-no-pan="true"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full bg-[#040D54]/80 backdrop-blur-md text-white px-2.5 py-1 shadow-[0_6px_18px_rgba(4,13,84,0.28)] border border-white/20 select-none"
        >
          <button
            type="button"
            disabled={doc.activePageIndex <= 0}
            onClick={() =>
              handleSelectPdfPage(Math.max(0, doc.activePageIndex - 1))
            }
            aria-label="Helaian Sebelumnya"
            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/20 disabled:opacity-35 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {isPageJumpOpen ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = parseInt(pageJumpInput, 10);
                if (!Number.isNaN(parsed)) {
                  const clamped = Math.min(
                    doc.pages.length,
                    Math.max(1, parsed)
                  );
                  handleSelectPdfPage(clamped - 1);
                }
                setIsPageJumpOpen(false);
              }}
              className="flex items-center gap-1 px-1"
            >
              <input
                type="number"
                min={1}
                max={doc.pages.length}
                autoFocus
                value={pageJumpInput}
                onChange={(e) => setPageJumpInput(e.target.value)}
                onBlur={() => setIsPageJumpOpen(false)}
                aria-label="Lompat ke nombor helaian"
                className="w-12 px-1.5 py-0.5 rounded bg-white text-[#0f1c30] text-[11px] font-mono font-bold text-center focus:outline-none"
              />
              <span className="text-[11px] font-mono font-bold text-white/80">
                /{doc.pages.length}
              </span>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPageJumpInput(String(doc.activePageIndex + 1));
                setIsPageJumpOpen(true);
              }}
              title="Klik untuk lompat terus ke mana-mana halaman"
              className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full hover:bg-white/20 whitespace-nowrap cursor-pointer transition-colors"
            >
              Helaian {doc.activePageIndex + 1}/{doc.pages.length}
            </button>
          )}

          {doc.pages.length > 1 && doc.pages.length <= 8 && (
            <div className="flex items-center gap-1 px-0.5">
              {Array.from({ length: doc.pages.length }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPdfPage(idx)}
                  aria-label={`Pergi ke Helaian ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === doc.activePageIndex
                      ? 'w-4 bg-white'
                      : 'w-1.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={doc.activePageIndex >= doc.pages.length - 1}
            onClick={() =>
              handleSelectPdfPage(
                Math.min(doc.pages.length - 1, doc.activePageIndex + 1)
              )
            }
            aria-label="Helaian Seterusnya"
            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/20 disabled:opacity-35 cursor-pointer transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ===================================================================
          FLOATING OCR SELECTION & COPY BAR (TEXT + PHOTO COPY)
         =================================================================== */}
      {pdfSelectionRect && !isLongPressDragging && (
        <div
          data-pdf-selection-ui="true"
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 bg-[#0f1c30] text-white border-t-2 border-[#38BDF8] px-3 py-2.5 shadow-[0_-8px_24px_rgba(15,28,48,0.3)] z-40"
        >
          <div className="max-w-4xl mx-auto flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ScanText className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span className="text-xs font-bold truncate">
                  {selectionOcrLoading
                    ? `${selectionOcrStatus} (${selectionOcrProgress}%)`
                    : selectionOcrStatus || 'Kawasan PDF Dipilih (OCR)'}
                </span>
              </div>
              <button
                type="button"
                onClick={clearPdfSelection}
                title="Tutup Pilihan"
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectionOcrLoading && (
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  style={{ width: `${Math.max(8, selectionOcrProgress)}%` }}
                  className="h-full bg-[#86EFAC] transition-all duration-150"
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Cropped Photo Preview */}
              {selectionPhotoDataUrl && (
                <div className="w-20 h-14 sm:w-24 sm:h-16 rounded-lg overflow-hidden border border-white/25 bg-white shrink-0 flex items-center justify-center">
                  <img
                    src={selectionPhotoDataUrl}
                    alt="Pratonton Pilihan PDF"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              {/* Extracted Editable OCR Text Box */}
              <textarea
                dir="auto"
                value={selectionExtractedText}
                onChange={(e) => setSelectionExtractedText(e.target.value)}
                rows={2}
                placeholder={
                  selectionOcrLoading
                    ? 'Sedang mengecam teks PDF melalui OCR (Arab/Inggeris/BM)...'
                    : 'Tiada teks dikesan di kawasan ini. Anda masih boleh menyalin foto.'
                }
                className="flex-1 min-w-0 rounded-xl bg-white/95 text-[#0f1c30] text-xs font-medium px-2.5 py-1.5 border border-sky-300 focus:outline-none focus:ring-2 focus:ring-[#38BDF8] resize-none"
              />

              {/* Action Buttons: Salin Teks, Salin Foto, Tampal Foto, Pilih Semua */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={selectionOcrLoading || !selectionExtractedText.trim()}
                  onClick={() => void handleCopySelectedPdfText()}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Teks</span>
                </button>
                <button
                  type="button"
                  disabled={!selectionPhotoDataUrl}
                  onClick={() => void handleCopySelectedPdfPhoto()}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#38BDF8] hover:bg-[#0284C7] text-[#0f1c30] hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Salin Foto</span>
                </button>
                <button
                  type="button"
                  disabled={!selectionPhotoDataUrl}
                  onClick={handlePasteSelectedPdfPhotoToCanvas}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  <span>Tampal Foto</span>
                </button>
                <button
                  type="button"
                  disabled={selectionOcrLoading}
                  onClick={handleSelectEntirePdfPageOcr}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#0f1c30] text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  <span>Semua Teks</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          BOTTOM DOCKED TOOLBAR (Auto-hide + ✅ Done Button + Susunan in Bubuh)
         =================================================================== */}
      <div className="shrink-0 bg-[#D1FAE5] border-t-2 border-[#0f1c30]/25 shadow-[0_-4px_16px_rgba(6,78,59,0.12)] z-30">
        {/* Sub-Row 1: Active Tab Ribbon Controls (Auto-hides when activeTab is null) */}
        {activeTab !== null && (
          <div className="px-2 sm:px-4 py-2 bg-[#ECFDF5]/95 border-b border-[#059669]/25 flex items-center gap-2">
            <div className="flex-1 min-w-0 overflow-x-auto scrollbar-none">
              {/* TAB 1: FAIL (Auto-hide sebaik sahaja butang dipilih) */}
              {activeTab === 'fail' && (
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(null);
                      setIsBaharuChoiceOpen(true);
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FilePlus2 className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="leading-none">Baharu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(null);
                      pdfFileInputRef.current?.click();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FolderOpen className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="leading-none">Buka PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(null);
                      setIsLaciPdfModalOpen(true);
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="leading-none">Buka Laci ({savedPdfWorks.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(null);
                      handleOpenSaveLaciDialog();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 rounded-xl bg-[#A7F3D0] hover:bg-[#6EE7B7] border border-[#047857] text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Save className="w-4 h-4 text-[#0f1c30] shrink-0" />
                    <span className="leading-none">Simpan Laci</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setActiveTab(null);
                      void handleExportPdf();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Export PDF</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setActiveTab(null);
                      void handleExportDocx();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Export DOCX</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setActiveTab(null);
                      handleOpenPrintPreview();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-[#0f1c30] hover:bg-[#1e293b] text-white text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Cetak</span>
                  </button>
                </div>
              )}

              {/* TAB 2: TULIS (Kekal terbuka sehingga klik workspace / tab / butang ✅) */}
              {activeTab === 'tulis' && (
                <div
                  data-pdf-tulis-toolbar="true"
                  className="flex items-center gap-1.5 sm:gap-2 min-w-max"
                >
                  {/* Font Family */}
                  <select
                    value={selectedTextBox?.fontFamily || doc.fontFamily}
                    onChange={(e) => {
                      handleApplyPdfFontFamily(e.target.value);
                    }}
                    aria-label="Jenis Fon"
                    className="min-h-[52px] px-2.5 py-1.5 rounded-xl bg-white border border-[#059669]/50 text-[13px] font-bold text-black max-w-[155px] cursor-pointer shrink-0"
                  >
                    {PDF_FONT_CHOICES.map((f) => (
                      <option key={f.val} value={f.val}>
                        {f.label}
                      </option>
                    ))}
                  </select>

                  {/* Font Size (8 pt hingga 60 pt) */}
                  <select
                    value={selectedTextBox?.fontSizePt || doc.fontSizePt}
                    onChange={(e) => {
                      const pt = Number(e.target.value) || 12;
                      handleApplyPdfFontSize(pt);
                    }}
                    aria-label="Saiz Teks"
                    className="min-h-[52px] px-2.5 py-1.5 rounded-xl bg-white border border-[#059669]/50 text-[13px] font-bold text-black cursor-pointer shrink-0"
                  >
                    {PDF_FONT_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz} pt
                      </option>
                    ))}
                  </select>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  {/* Potong / Salin / Tampal + Divider */}
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => void handlePdfClipboardAction('cut')}
                    title="Potong (Ctrl+X)"
                    aria-label="Potong (Ctrl+X)"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50"
                  >
                    <Scissors className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Potong</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => void handlePdfClipboardAction('copy')}
                    title="Salin (Ctrl+C)"
                    aria-label="Salin (Ctrl+C)"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50"
                  >
                    <Copy className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Salin</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => void handlePdfClipboardAction('paste')}
                    title="Tampal (Ctrl+V)"
                    aria-label="Tampal (Ctrl+V)"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50"
                  >
                    <ClipboardPaste className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tampal</span>
                  </button>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  {/* B / I / U / S */}
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleToggleFormat('bold')}
                    title="Tebal (Bold)"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTextBox?.bold
                        ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                        : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50'
                    }`}
                  >
                    <Bold className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tebal</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleToggleFormat('italic')}
                    title="Condong (Italic)"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTextBox?.italic
                        ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                        : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50'
                    }`}
                  >
                    <Italic className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Condong</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleToggleFormat('underline')}
                    title="Garis Bawah"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTextBox?.underline
                        ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                        : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50'
                    }`}
                  >
                    <Underline className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Garis</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleToggleFormat('strikeThrough')}
                    title="Garis Tengah"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl border text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTextBox?.strike
                        ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                        : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black border-[#059669]/50'
                    }`}
                  >
                    <Strikethrough className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Coret</span>
                  </button>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  {/* Alignment */}
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleAlignCommand('left')}
                    title="Jajar Kiri"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[46px] px-2 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <AlignLeft className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Kiri</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleAlignCommand('center')}
                    title="Jajar Tengah"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[46px] px-2 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <AlignCenter className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tengah</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleAlignCommand('right')}
                    title="Jajar Kanan"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[46px] px-2 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <AlignRight className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Kanan</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleAlignCommand('justify')}
                    title="Jajar Penuh"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[46px] px-2 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <AlignJustify className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Penuh</span>
                  </button>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  {/* Lists & Line Spacing */}
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execBodyCommand('insertUnorderedList')}
                    title="Senarai Bullet"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[46px] px-2 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <List className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Bullet</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => execBodyCommand('insertOrderedList')}
                    title="Senarai Nombor"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ListOrdered className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Nombor</span>
                  </button>

                  <select
                    value={doc.lineSpacing}
                    onChange={(e) =>
                      setDoc((prev) => ({
                        ...prev,
                        lineSpacing: e.target.value as '1.15' | '1.5' | '2.0',
                      }))
                    }
                    aria-label="Jarak Baris"
                    className="min-h-[52px] px-2.5 py-1.5 rounded-xl bg-white border border-[#059669]/50 text-[13px] font-bold text-black cursor-pointer shrink-0"
                  >
                    <option value="1.15">Baris 1.15</option>
                    <option value="1.5">Baris 1.5</option>
                    <option value="2.0">Baris 2.0</option>
                  </select>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  {/* Text Color & Highlight */}
                  <label
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2.5 py-1.5 rounded-xl bg-white border border-[#059669]/50 text-[11.5px] font-bold leading-none text-black flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <input
                      type="color"
                      value={selectedTextBox?.color || textColor}
                      onChange={(e) => handleApplyTextColor(e.target.value)}
                      className="w-5 h-5 border-0 bg-transparent cursor-pointer shrink-0"
                    />
                    <span className="leading-none">Teks</span>
                  </label>

                  <label
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2.5 py-1.5 rounded-xl bg-white border border-[#059669]/50 text-[11.5px] font-bold leading-none text-black flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <input
                      type="color"
                      value={highlightColor}
                      onChange={(e) => handleApplyHighlightColor(e.target.value)}
                      className="w-5 h-5 border-0 bg-transparent cursor-pointer shrink-0"
                    />
                    <span className="leading-none">Latar</span>
                  </label>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  {/* Butang Pautan di sebelah kanan hujung toolbar Tulis */}
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleOpenPdfPautanDialog();
                    }}
                    title="Masukkan atau Sunting Pautan"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Link2 className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="leading-none">Pautan</span>
                  </button>
                </div>
              )}

              {/* TAB 3: FOTO (Kekal terbuka sehingga klik workspace / tab / butang ✅) */}
              {activeTab === 'foto' && (
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
                  <button
                    type="button"
                    onClick={() => imageFileInputRef.current?.click()}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Dari Peranti</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsLukisPhotoModalOpen(true)}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="leading-none">Dari Lukis ({lukisWorks.length})</span>
                  </button>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  <div className="min-h-[52px] flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#059669]/50 shrink-0">
                    <div className="flex items-center gap-1">
                      {[1, 0.75, 0.5, 0.25].map((op) => (
                        <button
                          key={op}
                          type="button"
                          onClick={() => handleUpdateSelectedImageOpacity(op)}
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                            (selectedImageItem?.opacity ?? 1) === op && selectedImageItem
                              ? 'bg-[#0f1c30] text-white'
                              : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black'
                          }`}
                        >
                          {Math.round(op * 100)}%
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-bold leading-none text-black">
                      <Layers className="w-3 h-3 text-[#047857] shrink-0" />
                      <span className="leading-none">Tembus</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!selectedImageItem}
                    onClick={handleRotateSelectedItem}
                    title="Pusing 90°"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <RotateCw className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Pusing</span>
                  </button>

                  <button
                    type="button"
                    disabled={!selectedImageItem}
                    onClick={handleDuplicateSelectedItem}
                    title="Salin Gambar"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Salin</span>
                  </button>

                  <button
                    type="button"
                    disabled={!selectedImageItem}
                    onClick={handleDeleteSelectedItem}
                    title="Padam Gambar"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Padam</span>
                  </button>
                </div>
              )}

              {/* TAB 4: BUBUH (Cari Teks, Cam Teks OCR, Tanda, Susunan — Auto-hide sebaik sahaja dipilih) */}
              {activeTab === 'bubuh' && (
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(null);
                      handleOpenSearchBar();
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      isSearchBarOpen
                        ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                        : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] border-[#059669]/50 text-black'
                    }`}
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Cari Teks</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(null);
                      void handleRunOcrCurrentPage();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-[#A7F3D0] hover:bg-[#6EE7B7] border border-[#047857] text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ScanText className="w-4 h-4 text-[#0f1c30] shrink-0" />
                    <span className="leading-none">Cam Teks</span>
                  </button>

                  <div className="h-9 w-px bg-[#059669]/30 mx-0.5 shrink-0" />

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setActiveTab(null);
                      setIsTandaMenuOpen(true);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                      isTandaMenuOpen
                        ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                        : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] border-[#059669]/50 text-black'
                    }`}
                  >
                    <PenTool className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tanda</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void handleOpenPageReorderModal();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#059669]/50 text-black text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LayoutGrid className="w-4 h-4 text-[#047857] shrink-0" />
                    <span className="leading-none">Susunan</span>
                  </button>
                </div>
              )}
            </div>

            {/* Butang ✅ di sebelah kanan apabila toolbar Tulis, Bubuh, atau Foto terbuka */}
            {(activeTab === 'tulis' || activeTab === 'bubuh' || activeTab === 'foto') && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setActiveTab(null)}
                title="Selesai — Tutup Bar Alat"
                aria-label="Selesai dan tutup bar alat"
                className="shrink-0 w-8 h-8 rounded-full bg-[#059669] hover:bg-[#047857] text-white border border-[#047857] shadow-sm flex items-center justify-center cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            )}
          </div>
        )}

        {/* Sub-Row 2: Bottom Tab Bar — Fail, + Taip Teks, Tulis, Foto, Bubuh */}
        <div className="flex items-center gap-1.5 px-2 sm:px-4 py-1.5 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab((prev) => (prev === 'fail' ? null : 'fail'))}
            style={{ flexDirection: 'column' }}
            className={`min-h-[52px] min-w-[56px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              activeTab === 'fail'
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-sm'
                : 'bg-[#ECFDF5] text-black border-[#34D399] hover:bg-[#A7F3D0]'
            }`}
          >
            <FolderOpen className="w-4 h-4 shrink-0" />
            <span className="leading-none">Fail</span>
          </button>

          {/* Butang Taip Teks di sebelah kanan butang Fail */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleInsertTextBox}
            style={{ flexDirection: 'column' }}
            className="min-h-[52px] min-w-[60px] px-3 py-1.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white border border-[#047857] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Type className="w-4 h-4 shrink-0" />
            <span className="leading-none">Taip Teks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab((prev) => (prev === 'tulis' ? null : 'tulis'))}
            style={{ flexDirection: 'column' }}
            className={`min-h-[52px] min-w-[56px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              activeTab === 'tulis'
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-sm'
                : 'bg-[#ECFDF5] text-black border-[#34D399] hover:bg-[#A7F3D0]'
            }`}
          >
            <Pencil className="w-4 h-4 shrink-0" />
            <span className="leading-none">Tulis</span>
          </button>

          {/* Butang Icon Foto (dari Modul Surat Toolbar Icon Foto) */}
          <button
            type="button"
            title="Foto"
            aria-label="Foto"
            onClick={() => setActiveTab((prev) => (prev === 'foto' ? null : 'foto'))}
            style={{ flexDirection: 'column' }}
            className={`min-h-[52px] min-w-[56px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              activeTab === 'foto'
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-sm'
                : 'bg-[#ECFDF5] text-black border-[#34D399] hover:bg-[#A7F3D0]'
            }`}
          >
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span className="leading-none">Foto</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab((prev) => (prev === 'bubuh' ? null : 'bubuh'))}
            style={{ flexDirection: 'column' }}
            className={`min-h-[52px] min-w-[56px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              activeTab === 'bubuh'
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-sm'
                : 'bg-[#ECFDF5] text-black border-[#34D399] hover:bg-[#A7F3D0]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="leading-none">Bubuh</span>
          </button>

          <button
            type="button"
            onClick={handleOpenHtmlModal}
            title="Buka Pautan PDF / Fail HTML"
            aria-label="Buka Pautan PDF atau Fail HTML"
            style={{ flexDirection: 'column' }}
            className={`min-h-[52px] min-w-[56px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
              isHtmlImportModalOpen
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-sm'
                : 'bg-[#ECFDF5] text-black border-[#34D399] hover:bg-[#A7F3D0]'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span className="leading-none">HTML</span>
          </button>
        </div>
      </div>

      {/* Floating Busy Progress Notification (e.g., 400-page PDF / DOCX OCR export) */}
      {isBusy && busyStatusMessage && !isPrintPreviewOpen && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#0f1c30] text-white text-xs font-bold shadow-xl border border-[#86EFAC]/60 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#86EFAC] shrink-0" />
          <span>{busyStatusMessage}</span>
        </div>
      )}

      {/* Floating Toast Notification */}
      {statusToast && !(isBusy && busyStatusMessage && !isPrintPreviewOpen) && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#0f1c30] text-white text-xs font-bold shadow-xl border border-[#86EFAC]/60 flex items-center gap-2">
          <Check className="w-4 h-4 text-[#86EFAC] shrink-0" />
          <span>{statusToast}</span>
        </div>
      )}

      {/* ===================================================================
          MODAL 1: BUKA PDF DARI LACI
         =================================================================== */}
      {isLaciPdfModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-bold">
                Buka Dokumen PDF dari Laci
              </span>
              <button
                type="button"
                onClick={() => setIsLaciPdfModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto space-y-2">
              {savedPdfWorks.length === 0 ? (
                <p className="text-xs text-slate-700 text-center py-6">
                  Belum ada fail PDF tersimpan dalam Laci. Gunakan butang{' '}
                  <strong>Simpan Laci</strong> untuk menyimpan dokumen semasa.
                </p>
              ) : (
                savedPdfWorks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsLaciPdfModalOpen(false);
                      onOpenWork(item);
                    }}
                    className="w-full p-3 rounded-xl bg-white hover:bg-[#D1FAE5] border border-[#059669]/50 text-left flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-black truncate">
                        {item.title || 'Tanpa Tajuk'}.pdf
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {item.pages?.length || 1} halaman · {item.updatedAt}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#047857] shrink-0">
                      Buka →
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 2: DIALOG KECIL SIMPAN LACI (UBAH NAMA DAHULU)
         =================================================================== */}
      {isSaveLaciModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0f1c30] text-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-sm font-bold">Simpan ke Laci</span>
              <button
                type="button"
                onClick={() => setIsSaveLaciModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmSaveToLaci();
              }}
              className="p-4 space-y-3"
            >
              <div>
                <label
                  htmlFor="pdf-save-laci-name"
                  className="block text-xs font-bold text-black mb-1"
                >
                  Nama Fail Dokumen PDF
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="pdf-save-laci-name"
                    type="text"
                    autoFocus
                    value={saveLaciName}
                    onChange={(e) => setSaveLaciName(e.target.value)}
                    placeholder="Masukkan nama dokumen..."
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#059669]/60 text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#0f1c30]"
                  />
                  <span className="px-2 py-2 rounded-xl bg-[#D1FAE5] border border-[#059669]/40 text-xs font-bold text-[#047857]">
                    .pdf
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsSaveLaciModalOpen(false)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-black cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 3: PRATONTON CETAK & UBAH NAMA (PDF / DOCX / PNG / CETAK)
         =================================================================== */}
      {isPrintPreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
        >
          <div className="w-full max-w-4xl h-[90vh] bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Printer className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span className="text-sm font-bold truncate">
                  Pratonton Cetak Dokumen
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPrintPreviewOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rename Bar & Preview Zoom / Page Controls */}
            <div className="px-4 py-2.5 bg-[#D1FAE5] border-b border-[#059669]/30 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                <label
                  htmlFor="pdf-print-filename"
                  className="text-xs font-bold text-black whitespace-nowrap"
                >
                  Nama Fail:
                </label>
                <input
                  id="pdf-print-filename"
                  type="text"
                  value={printFileName}
                  onChange={(e) => setPrintFileName(e.target.value)}
                  placeholder="Nama dokumen untuk dicetak..."
                  className="flex-1 min-h-[34px] px-3 py-1 rounded-xl bg-white border border-[#059669]/60 text-xs sm:text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#0f1c30]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {doc.pages.length > 1 && (
                  <div className="flex items-center gap-1 bg-white border border-[#059669]/40 rounded-xl px-1.5 py-0.5">
                    <button
                      type="button"
                      disabled={previewPageIndex <= 0}
                      onClick={() =>
                        setPreviewPageIndex((p) => Math.max(0, p - 1))
                      }
                      className="p-1 rounded-lg hover:bg-[#D1FAE5] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5 text-black" />
                    </button>
                    <span className="text-xs font-bold text-black px-1">
                      {previewPageIndex + 1} / {doc.pages.length}
                    </span>
                    <button
                      type="button"
                      disabled={previewPageIndex >= doc.pages.length - 1}
                      onClick={() =>
                        setPreviewPageIndex((p) =>
                          Math.min(doc.pages.length - 1, p + 1)
                        )
                      }
                      className="p-1 rounded-lg hover:bg-[#D1FAE5] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-black" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-white border border-[#059669]/40 rounded-xl px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setPreviewZoom((z) => Math.max(50, z - 15))}
                    className="px-1.5 text-xs font-bold text-black hover:bg-[#D1FAE5] rounded cursor-pointer"
                  >
                    −
                  </button>
                  <span className="text-xs font-bold text-black min-w-[38px] text-center">
                    {previewZoom}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewZoom((z) => Math.min(160, z + 15))}
                    className="px-1.5 text-xs font-bold text-black hover:bg-[#D1FAE5] rounded cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Live Page Preview Viewport */}
            <div className="flex-1 min-h-0 overflow-auto bg-[#DCFCE7]/80 p-4 sm:p-6 flex flex-col items-center">
              {isRenderingPreview ? (
                <div className="my-auto flex flex-col items-center gap-2 text-[#0f1c30]">
                  <Loader2 className="w-7 h-7 animate-spin text-[#059669]" />
                  <span className="text-xs font-bold">
                    Menjana pratonton halaman {previewPageIndex + 1}...
                  </span>
                </div>
              ) : previewPageMap[previewPageIndex] ? (
                <div
                  style={{
                    width: `${Math.round(540 * (previewZoom / 100))}px`,
                    maxWidth: 'none',
                  }}
                  className="bg-white border border-slate-400 shadow-[0_12px_32px_rgba(6,78,59,0.22)] rounded-xs overflow-hidden shrink-0"
                >
                  <img
                    src={previewPageMap[previewPageIndex]}
                    alt={`Pratonton Halaman ${previewPageIndex + 1}`}
                    className="w-full h-auto block select-none"
                    draggable={false}
                  />
                </div>
              ) : (
                <p className="my-auto text-xs font-bold text-slate-600">
                  Tiada pratonton halaman tersedia.
                </p>
              )}
            </div>

            {/* Output Format Action Bar: PDF, DOCX (with Arabic/English/BM OCR), PNG */}
            <div className="px-4 py-3 bg-[#D1FAE5] border-t border-[#059669]/35 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPrintPreviewOpen(false)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-black cursor-pointer"
                >
                  Tutup
                </button>
                {isBusy && busyStatusMessage && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f1c30]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#059669]" />
                    <span>{busyStatusMessage}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={ocrLangMode}
                  onChange={(e) =>
                    setOcrLangMode(e.target.value as PdfOcrLangMode)
                  }
                  disabled={isBusy}
                  aria-label="Bahasa OCR untuk eksport DOCX"
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white border border-[#059669]/50 text-xs font-bold text-black cursor-pointer"
                >
                  <option value="eng+msa+ara">OCR: Arab + EN + BM</option>
                  <option value="ara+eng">OCR: Arab + Inggeris</option>
                  <option value="ara">OCR: Bahasa Arab</option>
                  <option value="eng+msa">OCR: BM + Inggeris</option>
                  <option value="eng">OCR: English</option>
                </select>

                <button
                  type="button"
                  disabled={isBusy || isRenderingPreview}
                  onClick={() => handlePrintPreviewOutput('pdf')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Cetak PDF</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy || isRenderingPreview}
                  onClick={() => handlePrintPreviewOutput('docx')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Cetak DOCX</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy || isRenderingPreview}
                  onClick={() => handlePrintPreviewOutput('png')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>
                    {doc.pages.length > 1
                      ? `Cetak PNG (Hal. ${previewPageIndex + 1})`
                      : 'Cetak PNG'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 4: PENGECAMAN TEKS (OCR · BAHASA ARAB, INGGERIS & BM)
         =================================================================== */}
      {isOcrModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div className="w-full max-w-2xl bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <ScanText className="w-4 h-4 text-[#86EFAC]" />
                <span className="text-sm font-bold">
                  Pengecaman Teks (OCR · Arab, Inggeris &amp; BM)
                </span>
              </div>
              <button
                type="button"
                disabled={ocrIsRunning}
                onClick={() => setIsOcrModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* OCR Language Selector Bar */}
            <div className="px-4 py-2 bg-[#D1FAE5] border-b border-[#059669]/30 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <label
                htmlFor="pdf-ocr-lang-select"
                className="text-xs font-bold text-[#0f1c30]"
              >
                Bahasa OCR:
              </label>
              <select
                id="pdf-ocr-lang-select"
                value={ocrLangMode}
                disabled={ocrIsRunning}
                onChange={(e) => {
                  const nextLang = e.target.value as PdfOcrLangMode;
                  setOcrLangMode(nextLang);
                }}
                className="min-h-[32px] px-2.5 py-1 rounded-xl bg-white border border-[#059669]/50 text-xs font-bold text-black cursor-pointer disabled:opacity-50"
              >
                <option value="eng+msa+ara">Arab + Inggeris + BM (Disyorkan)</option>
                <option value="ara+eng">Arab + Inggeris</option>
                <option value="ara">Bahasa Arab Sahaja</option>
                <option value="eng+msa">Bahasa Malaysia + Inggeris</option>
                <option value="eng">English Sahaja</option>
              </select>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto flex-1">
              {ocrIsRunning ? (
                <div className="py-10 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#059669]" />
                  <p className="text-xs font-bold text-[#0f1c30] text-center">
                    {ocrStatusText || 'Menjalankan Pengecaman Aksara Optik...'}
                  </p>
                  <div className="w-full max-w-sm h-2.5 bg-[#D1FAE5] rounded-full overflow-hidden border border-[#059669]/40">
                    <div
                      className="h-full bg-[#059669] transition-all duration-200"
                      style={{ width: `${ocrProgressPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-[#047857]">
                    {ocrProgressPct}%
                  </span>
                </div>
              ) : (
                <>
                  {ocrSummaryBadge && (
                    <div className="px-3 py-2 rounded-xl bg-[#D1FAE5] border border-[#059669]/40 text-xs font-bold text-[#0f1c30] flex items-center justify-between gap-2">
                      <span>{ocrSummaryBadge}</span>
                      <span className="text-[10px] text-[#047857]">
                        Sedia dicari &amp; eksport DOCX
                      </span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="pdf-ocr-result-textarea"
                      className="block text-xs font-bold text-black mb-1"
                    >
                      Hasil Pengecaman Teks (Boleh disunting / disalin):
                    </label>
                    <textarea
                      id="pdf-ocr-result-textarea"
                      dir="auto"
                      value={ocrResultText}
                      onChange={(e) => setOcrResultText(e.target.value)}
                      rows={10}
                      placeholder="Tiada teks imej dikesan. Pastikan halaman PDF mengandungi imej teks yang jelas."
                      className="w-full p-3 rounded-xl bg-white border border-[#059669]/50 text-xs sm:text-sm text-black font-medium focus:outline-none focus:ring-2 focus:ring-[#0f1c30] select-text"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="px-4 py-3 bg-[#D1FAE5] border-t border-[#059669]/35 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={ocrIsRunning}
                  onClick={() => void handleRunOcrCurrentPage()}
                  className="min-h-[34px] px-3 py-1 rounded-xl bg-white hover:bg-[#ECFDF5] border border-[#059669]/50 text-xs font-bold text-black cursor-pointer disabled:opacity-40"
                >
                  Imbas Semula
                </button>
                {doc.pages.length > 1 && (
                  <button
                    type="button"
                    disabled={ocrIsRunning}
                    onClick={handleRunOcrAllPages}
                    className="min-h-[34px] px-3 py-1 rounded-xl bg-white hover:bg-[#ECFDF5] border border-[#059669]/50 text-xs font-bold text-black cursor-pointer disabled:opacity-40"
                  >
                    Imbas Semua ({doc.pages.length} Hal.)
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={ocrIsRunning || !ocrResultText.trim()}
                  onClick={handleCopyOcrText}
                  className="min-h-[34px] px-3 py-1 rounded-xl bg-[#0f1c30] hover:bg-[#1e293b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Teks</span>
                </button>
                <button
                  type="button"
                  disabled={ocrIsRunning || !ocrResultText.trim()}
                  onClick={handleInsertOcrTextToCanvas}
                  className="min-h-[34px] px-3.5 py-1 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>Masukkan ke Kanvas</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 5: PILIH GAMBAR / KOLAJ DARI LUKIS (TOOLBAR ICON FOTO)
         =================================================================== */}
      {isLukisPhotoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-bold">
                Pilih Gambar / Kolaj dari Lukis
              </span>
              <button
                type="button"
                onClick={() => setIsLukisPhotoModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto">
              {lukisWorks.length === 0 ? (
                <p className="text-xs text-slate-700 text-center py-6">
                  Belum ada gambar atau kolaj tersimpan dari modul Lukis.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {lukisWorks.map((lw) => {
                    const src = lw.imageDataUrl || lw.canvasDataUrl || '';
                    return (
                      <button
                        key={lw.id}
                        type="button"
                        onClick={() => {
                          if (src) {
                            insertImageDataUrl(src, lw.title || 'Gambar Lukis', 40);
                            setIsLukisPhotoModalOpen(false);
                          }
                        }}
                        className="p-2 rounded-xl bg-white hover:bg-[#D1FAE5] border border-[#059669]/50 flex flex-col items-center gap-1.5 cursor-pointer"
                      >
                        <img
                          src={src}
                          alt={lw.title}
                          className="w-full h-24 object-contain rounded-lg bg-slate-50"
                        />
                        <span className="text-[11px] font-bold text-black truncate w-full text-center">
                          {lw.title || 'Karya Lukis'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 6: PAUTAN (HTTP HYPERLINK DARI MODUL SURAT)
         =================================================================== */}
      <PautanDialogModal
        isOpen={pautanDialogState.open}
        selectedText={pautanDialogState.selectedText}
        initialUrl={pautanDialogState.initialUrl}
        accentButtonClass="bg-[#059669] hover:bg-[#047857]"
        onConfirm={handleConfirmPdfPautan}
        onRemove={() => handleConfirmPdfPautan('')}
        onClose={() => {
          pautanSavedRangeRef.current = null;
          setPautanDialogState({
            open: false,
            selectedText: '',
            initialUrl: '',
            targetMode: 'new',
          });
        }}
      />

      {/* ===================================================================
          MODAL 7: TANDA (TANDATANGAN & PAUTAN INTERAKTIF DARI MODUL SURAT)
         =================================================================== */}
      <TandaStudioModals
        isMenuOpen={isTandaMenuOpen}
        onCloseMenu={() => setIsTandaMenuOpen(false)}
        onInsertSignature={(dataUrl) => {
          insertImageDataUrl(dataUrl, 'Tandatangan', 28);
        }}
        onInsertHyperlink={(payload) => {
          insertImageDataUrl(
            payload.dataUrl,
            payload.label || TANDA_LINK_META[payload.linkType].label,
            30,
            payload.url
          );
        }}
      />

      {/* ===================================================================
          MODAL 8: SUSUNAN MUKA SURAT (SWIPE / DRAG PAGE REORDERING)
         =================================================================== */}
      {isPageReorderOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
        >
          <div className="w-full max-w-4xl max-h-[90vh] bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <LayoutGrid className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span className="text-sm font-bold truncate">
                  Susunan Muka Surat ({reorderDraftPages.length} Halaman)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  reorderThumbCancelRef.current = true;
                  setIsPageReorderOpen(false);
                }}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-2 bg-[#D1FAE5] border-b border-[#059669]/30 text-xs font-bold text-[#0f1c30] shrink-0 flex flex-wrap items-center justify-between gap-2">
              <span>
                Sentuh &amp; seret kad untuk susun semula, atau tandakan kotak semak (checkbox) untuk padam muka surat.
              </span>
              {selectedReorderPageIds.length > 0 && (
                <span className="px-2 py-0.5 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-extrabold">
                  {selectedReorderPageIds.length} dipilih untuk dipadam
                </span>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-[#ECFDF5]">
              {isLoadingReorderThumbs ? (
                <div className="py-16 flex flex-col items-center gap-2 text-[#0f1c30]">
                  <Loader2 className="w-7 h-7 animate-spin text-[#059669]" />
                  <span className="text-xs font-bold">
                    Memuatkan pratonton muka surat...
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                  {reorderDraftPages.map((item, idx) => {
                    const isDragging = draggingPageIdx === idx;
                    const isChecked = selectedReorderPageIds.includes(
                      item.page.id
                    );
                    return (
                      <div
                        key={item.page.id}
                        ref={(el) => {
                          reorderCardRefs.current[idx] = el;
                        }}
                        data-reorder-idx={idx}
                        onPointerDown={(e) => handleReorderPointerDown(e, idx)}
                        onPointerMove={handleReorderPointerMove}
                        onPointerUp={handleReorderPointerUp}
                        onPointerCancel={handleReorderPointerUp}
                        style={{ touchAction: 'none' }}
                        className={`rounded-2xl border-2 p-2 bg-white flex flex-col gap-1.5 select-none transition-transform cursor-grab active:cursor-grabbing ${
                          isDragging
                            ? 'border-[#059669] ring-4 ring-[#86EFAC]/80 scale-[1.03] shadow-xl z-20'
                            : isChecked
                            ? 'border-rose-500 ring-2 ring-rose-200 bg-rose-50/30 shadow-xs'
                            : 'border-[#059669]/40 hover:border-[#0f1c30] shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 px-1">
                          <div className="inline-flex items-center gap-1.5 min-w-0">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={isChecked}
                              aria-label={`Pilih Muka Surat ${idx + 1}`}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleReorderPageSelection(item.page.id);
                              }}
                              className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                                isChecked
                                  ? 'bg-rose-600 border-rose-600 text-white'
                                  : 'bg-white border-[#0f1c30]/60 hover:border-[#059669]'
                              }`}
                            >
                              {isChecked && (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              )}
                            </button>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#0f1c30] truncate">
                              <GripVertical className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                              <span>Muka {idx + 1}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => moveReorderPageItem(idx, idx - 1)}
                              title="Alih ke Sebelumnya"
                              className="p-1 rounded bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === reorderDraftPages.length - 1}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => moveReorderPageItem(idx, idx + 1)}
                              title="Alih ke Seterusnya"
                              className="p-1 rounded bg-[#D1FAE5] hover:bg-[#A7F3D0] text-black disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="aspect-[210/297] w-full rounded-xl overflow-hidden border border-slate-300 bg-slate-50 flex items-center justify-center">
                          {item.thumbUrl ? (
                            <img
                              src={item.thumbUrl}
                              alt={`Muka Surat ${idx + 1}`}
                              draggable={false}
                              className="w-full h-full object-contain pointer-events-none select-none"
                            />
                          ) : (
                            <span className="text-xs font-bold text-slate-400">
                              Halaman {idx + 1}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="px-4 py-3 bg-[#D1FAE5] border-t border-[#059669]/35 flex flex-wrap items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  reorderThumbCancelRef.current = true;
                  setIsPageReorderOpen(false);
                }}
                className="min-h-[36px] px-4 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-black cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={
                  isLoadingReorderThumbs ||
                  selectedReorderPageIds.length === 0 ||
                  reorderDraftPages.length <= 1
                }
                onClick={handleDeleteSelectedReorderPages}
                className="min-h-[36px] px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  Padam
                  {selectedReorderPageIds.length > 0
                    ? ` (${selectedReorderPageIds.length})`
                    : ''}
                </span>
              </button>
              <button
                type="button"
                disabled={isLoadingReorderThumbs}
                onClick={handleSavePageReorder}
                className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-4 h-4 stroke-[2.75]" />
                <span>Simpan Susunan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 9: DIALOG KECIL PILIHAN "BAHARU" (BUAT BAHARU vs MUKA SURAT BARU)
         =================================================================== */}
      {isBaharuChoiceOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsBaharuChoiceOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FilePlus2 className="w-4 h-4 text-[#86EFAC]" />
                <span className="text-sm font-bold">Pilihan Baharu PDF</span>
              </div>
              <button
                type="button"
                onClick={() => setIsBaharuChoiceOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#0f1c30]">
                Sila pilih tindakan yang ingin dilakukan:
              </p>

              <button
                type="button"
                onClick={handleCreateFreshPdf}
                className="w-full p-3 rounded-xl bg-white hover:bg-[#D1FAE5] border-2 border-[#059669]/50 hover:border-[#0f1c30] text-left flex items-center gap-3 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] border border-[#059669]/40 flex items-center justify-center shrink-0">
                  <FilePlus2 className="w-5 h-5 text-[#047857]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-extrabold text-[#0f1c30]">
                    Buat Baharu
                  </div>
                  <div className="text-[11px] font-medium text-slate-600">
                    Mulakan dokumen PDF kosong yang baharu
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleInsertNewPageAtNext}
                className="w-full p-3 rounded-xl bg-white hover:bg-[#D1FAE5] border-2 border-[#059669]/50 hover:border-[#0f1c30] text-left flex items-center gap-3 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#A7F3D0] border border-[#059669]/50 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 text-[#0f1c30]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-extrabold text-[#0f1c30]">
                    Muka Surat Baru
                  </div>
                  <div className="text-[11px] font-medium text-slate-600">
                    Tambah muka surat baharu di halaman seterusnya (Halaman{' '}
                    {doc.activePageIndex + 2}) — swipe kiri/kanan untuk lihat
                  </div>
                </div>
              </button>
            </div>

            <div className="px-4 py-2.5 bg-[#D1FAE5] border-t border-[#059669]/35 flex justify-end">
              <button
                type="button"
                onClick={() => setIsBaharuChoiceOpen(false)}
                className="min-h-[32px] px-3.5 py-1 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-black cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 10: BUKA PAUTAN PDF / FAIL HTML KE KANVAS PDF
         =================================================================== */}
      {isHtmlImportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!isHtmlLoading) setIsHtmlImportModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#ECFDF5] border-2 border-[#0f1c30] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-[#0f1c30] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Globe className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span className="text-sm font-bold truncate">
                  Buka Pautan PDF / Fail HTML
                </span>
              </div>
              <button
                type="button"
                disabled={isHtmlLoading}
                onClick={() => setIsHtmlImportModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleLoadHtmlOrPdfUrl();
              }}
              className="p-4 space-y-3"
            >
              <div>
                <label
                  htmlFor="pdf-html-url-input"
                  className="block text-xs font-bold text-[#0f1c30] mb-1"
                >
                  Pautan URL Fail PDF atau Halaman HTML:
                </label>
                <input
                  id="pdf-html-url-input"
                  type="text"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoFocus
                  disabled={isHtmlLoading}
                  value={htmlUrlInput}
                  onChange={(e) => {
                    setHtmlUrlInput(e.target.value);
                    if (htmlModalError) setHtmlModalError(null);
                  }}
                  placeholder="https://contoh.com/dokumen.pdf atau halaman web..."
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white border border-[#059669]/60 text-xs sm:text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-[#0f1c30] disabled:opacity-60"
                />
                <p className="mt-1.5 text-[11px] font-medium text-slate-600 leading-snug">
                  Tampal pautan <code className="font-bold">.pdf</code> terus atau URL halaman HTML. Kandungan akan ditukar ke halaman kanvas PDF yang boleh disunting sepenuhnya.
                </p>
              </div>

              {isHtmlLoading && htmlStatusText && (
                <div className="px-3 py-2 rounded-xl bg-[#D1FAE5] border border-[#059669]/50 text-xs font-bold text-[#0f1c30] flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#059669] shrink-0" />
                  <span>{htmlStatusText}</span>
                </div>
              )}

              {htmlModalError && (
                <div
                  role="alert"
                  className="px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-800 leading-snug"
                >
                  {htmlModalError}
                </div>
              )}

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <button
                  type="button"
                  disabled={isHtmlLoading}
                  onClick={() => htmlFileInputRef.current?.click()}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#D1FAE5] border border-[#059669]/60 text-xs font-bold text-[#0f1c30] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                  <span>Pilih Fail HTML</span>
                </button>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isHtmlLoading}
                    onClick={() => setIsHtmlImportModalOpen(false)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-black cursor-pointer disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isHtmlLoading}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isHtmlLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>Buka</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
