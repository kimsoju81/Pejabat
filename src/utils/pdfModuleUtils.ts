import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';
import Tesseract from 'tesseract.js';
import {
  AlignmentType,
  Document,
  ImageRun,
  Packer,
  PageOrientation,
  Paragraph,
  TextRun,
} from 'docx';
import {
  PAPER_SIZE_OPTIONS,
  PaperSizeFormat,
  PdfExtractedTextSpan,
  PdfPageItem,
  SavedPdfWork,
  resolvePejabatFontCss,
} from '../types/pejabat';
import {
  sanitizeFileName,
  triggerReliableBlobDownloadAsync,
} from './fileOperations';
import {
  PdfOcrLangMode,
  hasArabicText,
  normalizeBilingualOcrText,
} from './multiFormatAndOcr';
import {
  isLowMemoryDevice,
  releaseCanvas,
  safeCanvasToDataUrl,
} from './imageOperations';

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export interface PdfPageDimensionsPx {
  widthPx: number;
  heightPx: number;
  widthMm: number;
  heightMm: number;
}

export function getPdfPaperDimensions(
  paperSize: PaperSizeFormat = 'a4',
  orientation: 'portrait' | 'landscape' = 'portrait'
): PdfPageDimensionsPx {
  const spec =
    PAPER_SIZE_OPTIONS.find((p) => p.id === paperSize) ||
    PAPER_SIZE_OPTIONS.find((p) => p.id === 'a4')!;
  const widthMm = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const heightMm = orientation === 'landscape' ? spec.widthMm : spec.heightMm;
  // 96 DPI screen baseline: 1 inch = 25.4 mm -> px = mm * (96 / 25.4)
  const pxPerMm = 96 / 25.4;
  return {
    widthPx: Math.round(widthMm * pxPerMm),
    heightPx: Math.round(heightMm * pxPerMm),
    widthMm,
    heightMm,
  };
}

export function resolvePdfFontCss(fontFamily?: string): string {
  if (!fontFamily || fontFamily === 'arial') {
    return 'Arial, Helvetica, sans-serif';
  }
  return resolvePejabatFontCss(fontFamily);
}

export function createBlankPdfPage(
  pageNumber = 1,
  paperSize: PaperSizeFormat = 'a4',
  orientation: 'portrait' | 'landscape' = 'portrait',
  backgroundColor = '#FFFFFF'
): PdfPageItem {
  const dims = getPdfPaperDimensions(paperSize, orientation);
  return {
    id: `pdf-page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pageNumber,
    bodyHtml: '',
    backgroundColor,
    textBoxes: [],
    images: [],
    widthPx: dims.widthPx,
    heightPx: dims.heightPx,
  };
}

export function createFreshSavedPdfWork(title = ''): SavedPdfWork {
  return {
    id: `pdf-${Date.now()}`,
    type: 'pdf',
    title,
    fileFormat: 'pdf',
    updatedAt: 'Dokumen PDF Kosong Baharu',
    paperSize: 'a4',
    orientation: 'portrait',
    fontFamily: 'arial',
    fontSizePt: 12,
    lineSpacing: '1.5',
    pageColor: '#FFFFFF',
    pages: [createBlankPdfPage(1, 'a4', 'portrait', '#FFFFFF')],
    activePageIndex: 0,
    isBlankDocument: true,
  };
}

interface CachedLazyPdfPage {
  backgroundImageUrl: string;
  widthPx: number;
  heightPx: number;
  extractedText: string;
  extractedTextSpans: PdfExtractedTextSpan[];
}

interface PdfLiveSession {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  loadingTask: ReturnType<typeof pdfjsLib.getDocument>;
  numPages: number;
  renderedCache: Map<number, CachedLazyPdfPage>;
  inFlight: Map<number, Promise<CachedLazyPdfPage | null>>;
}

const pdfSessionRegistry = new Map<string, PdfLiveSession>();
const MAX_ACTIVE_PDF_SESSIONS = 3;
const EAGER_RENDER_PAGE_THRESHOLD = 25;

export function hasActivePdfSession(sourcePdfId?: string): boolean {
  return Boolean(sourcePdfId && pdfSessionRegistry.has(sourcePdfId));
}

function evictOldestPdfSessionsIfNeeded(): void {
  while (pdfSessionRegistry.size >= MAX_ACTIVE_PDF_SESSIONS) {
    const oldestKey = pdfSessionRegistry.keys().next().value;
    if (!oldestKey) break;
    const session = pdfSessionRegistry.get(oldestKey);
    pdfSessionRegistry.delete(oldestKey);
    if (session) {
      session.renderedCache.clear();
      session.inFlight.clear();
      void session.pdfDoc.cleanup().catch(() => {});
      void session.loadingTask.destroy().catch(() => {});
    }
  }
}

async function extractTextAndSpansFromPdfPage(
  page: pdfjsLib.PDFPageProxy,
  baseViewport: pdfjsLib.PageViewport
): Promise<{
  extractedText: string;
  extractedTextSpans: PdfExtractedTextSpan[];
}> {
  const extractedTextSpans: PdfExtractedTextSpan[] = [];
  try {
    const textContent = await page.getTextContent();
    const vw = Math.max(1, baseViewport.width);
    const vh = Math.max(1, baseViewport.height);

    interface RawTextItem {
      str: string;
      x: number;
      y: number;
      h: number;
    }
    const itemsForLines: RawTextItem[] = [];

    for (const rawItem of textContent.items || []) {
      if (!('str' in rawItem)) continue;
      const item = rawItem as {
        str?: string;
        width?: number;
        height?: number;
        transform?: number[];
      };
      const str = String(item.str || '');
      if (!str.trim()) continue;
      if (Array.isArray(item.transform) && item.transform.length >= 6) {
        const tx = pdfjsLib.Util.transform(
          baseViewport.transform,
          item.transform
        );
        const fontH = Math.max(
          8,
          Math.hypot(tx[2] || 0, tx[3] || 0) || item.height || 12
        );
        const x = tx[4] || 0;
        const y = (tx[5] || 0) - fontH * 0.85;
        const w = Math.max(
          fontH * 0.6,
          item.width || str.length * fontH * 0.52
        );
        const h = fontH * 1.18;
        itemsForLines.push({ str, x, y, h: fontH });
        extractedTextSpans.push({
          str,
          xPct: Math.max(0, Math.min(99, (x / vw) * 100)),
          yPct: Math.max(0, Math.min(99, (y / vh) * 100)),
          wPct: Math.max(0.8, Math.min(100, (w / vw) * 100)),
          hPct: Math.max(1.2, Math.min(30, (h / vh) * 100)),
        });
      } else {
        itemsForLines.push({ str, x: 0, y: 0, h: 12 });
      }
    }

    // Group items into visual reading lines with Arabic RTL sorting
    const sortedByY = [...itemsForLines].sort((a, b) => a.y - b.y);
    const lineGroups: RawTextItem[][] = [];
    for (const it of sortedByY) {
      const lastLine = lineGroups[lineGroups.length - 1];
      if (!lastLine) {
        lineGroups.push([it]);
      } else {
        const refY = lastLine[0].y;
        const tol = Math.max(6, Math.min(it.h, lastLine[0].h) * 0.6);
        if (Math.abs(it.y - refY) <= tol) {
          lastLine.push(it);
        } else {
          lineGroups.push([it]);
        }
      }
    }

    const lines: string[] = [];
    for (const grp of lineGroups) {
      const combinedProbe = grp.map((g) => g.str).join(' ');
      const isRtlLine = hasArabicText(combinedProbe);
      grp.sort((a, b) => (isRtlLine ? b.x - a.x : a.x - b.x));
      const lineStr = grp
        .map((g) => g.str.trim())
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (lineStr) lines.push(lineStr);
    }

    return {
      extractedText: lines.join('\n').trim(),
      extractedTextSpans,
    };
  } catch {
    return { extractedText: '', extractedTextSpans: [] };
  }
}

async function renderPdfSessionPageInternal(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  options?: { maxDim?: number; maxScale?: number; quality?: number }
): Promise<CachedLazyPdfPage> {
  const lowMem = isLowMemoryDevice();
  const targetMaxDim = options?.maxDim ?? (lowMem ? 1120 : 1400);
  const maxScale = options?.maxScale ?? (lowMem ? 1.45 : 1.75);
  const jpegQuality = options?.quality ?? 0.84;

  const page = await pdfDoc.getPage(pageNumber);
  const canvas = document.createElement('canvas');
  try {
    const baseViewport = page.getViewport({ scale: 1.0 });
    const rawScale = Math.min(
      maxScale,
      targetMaxDim / Math.max(baseViewport.width, baseViewport.height, 1)
    );
    const renderScale = Math.max(0.85, rawScale);
    const viewport = page.getViewport({ scale: renderScale });

    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({
        canvasContext: ctx,
        viewport,
        canvas,
      }).promise;
    }

    const backgroundImageUrl = safeCanvasToDataUrl(
      canvas,
      'image/jpeg',
      jpegQuality
    );
    const { extractedText, extractedTextSpans } =
      await extractTextAndSpansFromPdfPage(page, baseViewport);

    const widthPx = baseViewport.width > baseViewport.height ? 1123 : 794;
    const heightPx = Math.round(
      (baseViewport.height / Math.max(1, baseViewport.width)) * widthPx
    );

    return {
      backgroundImageUrl,
      widthPx,
      heightPx,
      extractedText,
      extractedTextSpans,
    };
  } finally {
    releaseCanvas(canvas);
    try {
      page.cleanup();
    } catch {
      // ignore
    }
  }
}

/**
 * Hydrates a lazy PDF page on demand from the live PDF.js session registry,
 * with bounded LRU caching so 400+ page PDFs stay fast and memory-safe.
 */
export async function ensurePdfPageRendered(
  page: PdfPageItem,
  options?: { maxDim?: number; quality?: number }
): Promise<CachedLazyPdfPage | null> {
  if (!page.sourcePdfId || !page.sourcePageNumber) return null;
  const session = pdfSessionRegistry.get(page.sourcePdfId);
  if (!session) return null;

  const pageNum = page.sourcePageNumber;
  const cached = session.renderedCache.get(pageNum);
  if (cached) {
    // Refresh LRU recency
    session.renderedCache.delete(pageNum);
    session.renderedCache.set(pageNum, cached);
    return cached;
  }

  const existingPromise = session.inFlight.get(pageNum);
  if (existingPromise) return existingPromise;

  const runPromise = (async () => {
    try {
      const rendered = await renderPdfSessionPageInternal(
        session.pdfDoc,
        pageNum,
        options
      );
      const maxCacheEntries = isLowMemoryDevice() ? 24 : 48;
      if (session.renderedCache.size >= maxCacheEntries) {
        const oldestPageNum = session.renderedCache.keys().next().value;
        if (oldestPageNum !== undefined) {
          session.renderedCache.delete(oldestPageNum);
        }
      }
      session.renderedCache.set(pageNum, rendered);
      return rendered;
    } catch {
      return null;
    } finally {
      session.inFlight.delete(pageNum);
    }
  })();

  session.inFlight.set(pageNum, runPromise);
  return runPromise;
}

/**
 * Fast text-only extraction for any lazy PDF page without allocating a canvas.
 */
export async function ensurePdfPageTextExtracted(
  page: PdfPageItem
): Promise<{
  extractedText: string;
  extractedTextSpans: PdfExtractedTextSpan[];
}> {
  if (page.extractedText) {
    return {
      extractedText: page.extractedText,
      extractedTextSpans: page.extractedTextSpans || [],
    };
  }
  if (!page.sourcePdfId || !page.sourcePageNumber) {
    return { extractedText: '', extractedTextSpans: [] };
  }
  const session = pdfSessionRegistry.get(page.sourcePdfId);
  if (!session) {
    return { extractedText: '', extractedTextSpans: [] };
  }
  const cached = session.renderedCache.get(page.sourcePageNumber);
  if (cached) {
    return {
      extractedText: cached.extractedText,
      extractedTextSpans: cached.extractedTextSpans,
    };
  }
  try {
    const pdfPage = await session.pdfDoc.getPage(page.sourcePageNumber);
    try {
      const baseViewport = pdfPage.getViewport({ scale: 1.0 });
      return await extractTextAndSpansFromPdfPage(pdfPage, baseViewport);
    } finally {
      try {
        pdfPage.cleanup();
      } catch {
        // ignore
      }
    }
  } catch {
    return { extractedText: '', extractedTextSpans: [] };
  }
}

/**
 * Background batch text extractor for Cari Teks across 400+ lazy PDF pages.
 */
export async function extractPdfTextFromSessionPages(
  sourcePdfId: string,
  pageNumbers: number[],
  onBatch: (
    batch: Array<{
      pageNumber: number;
      extractedText: string;
      extractedTextSpans: PdfExtractedTextSpan[];
    }>
  ) => void,
  shouldCancel?: () => boolean
): Promise<void> {
  const session = pdfSessionRegistry.get(sourcePdfId);
  if (!session || pageNumbers.length === 0) return;

  const BATCH_SIZE = 18;
  let pending: Array<{
    pageNumber: number;
    extractedText: string;
    extractedTextSpans: PdfExtractedTextSpan[];
  }> = [];

  for (let i = 0; i < pageNumbers.length; i++) {
    if (shouldCancel?.()) break;
    const pn = pageNumbers[i];
    if (pn < 1 || pn > session.numPages) continue;
    try {
      const pdfPage = await session.pdfDoc.getPage(pn);
      try {
        const baseViewport = pdfPage.getViewport({ scale: 1.0 });
        const { extractedText, extractedTextSpans } =
          await extractTextAndSpansFromPdfPage(pdfPage, baseViewport);
        pending.push({ pageNumber: pn, extractedText, extractedTextSpans });
      } finally {
        try {
          pdfPage.cleanup();
        } catch {
          // ignore
        }
      }
    } catch {
      // skip corrupted page
    }

    if (pending.length >= BATCH_SIZE || i === pageNumbers.length - 1) {
      if (pending.length > 0 && !shouldCancel?.()) {
        onBatch(pending);
      }
      pending = [];
      await new Promise<void>((r) => window.setTimeout(r, 0));
    }
  }
}

/**
 * Opens ALL pages of an uploaded .pdf file offline using Mozilla PDF.js with NO 30-page limit.
 * Small PDFs (<= 25 pages) render eagerly; large PDFs (e.g. 400+ pages) open instantaneously
 * via a live PDF.js session registry and render pages on demand without OOM crashes.
 */
export async function importPdfFileToPages(file: File): Promise<{
  pages: PdfPageItem[];
  orientation: 'portrait' | 'landscape';
  sourcePdfId?: string;
}> {
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const loadingTask = pdfjsLib.getDocument({
    data: bytes,
    useSystemFonts: true,
  });
  const pdfDoc = await loadingTask.promise;
  const totalPages = Math.max(1, pdfDoc.numPages || 1);
  const lowMem = isLowMemoryDevice();
  const nowTs = Date.now();

  // Large PDFs (> 25 pages, e.g. 400 pages): open instantaneously via live lazy session
  if (totalPages > EAGER_RENDER_PAGE_THRESHOLD) {
    evictOldestPdfSessionsIfNeeded();
    const sourcePdfId = `pdfsrc-${nowTs}-${Math.random().toString(36).slice(2, 7)}`;
    const session: PdfLiveSession = {
      pdfDoc,
      loadingTask,
      numPages: totalPages,
      renderedCache: new Map(),
      inFlight: new Map(),
    };
    pdfSessionRegistry.set(sourcePdfId, session);

    const firstRendered = await renderPdfSessionPageInternal(pdfDoc, 1, {
      maxDim: lowMem ? 1150 : 1450,
      maxScale: lowMem ? 1.5 : 1.8,
      quality: 0.85,
    });
    session.renderedCache.set(1, firstRendered);

    const detectedOrientation: 'portrait' | 'landscape' =
      firstRendered.widthPx > firstRendered.heightPx ? 'landscape' : 'portrait';

    const pages: PdfPageItem[] = Array.from({ length: totalPages }, (_, idx) => {
      const pageNum = idx + 1;
      if (pageNum === 1) {
        return {
          id: `pdf-page-${nowTs}-1`,
          pageNumber: 1,
          bodyHtml: '',
          backgroundImageUrl: firstRendered.backgroundImageUrl,
          backgroundColor: '#FFFFFF',
          textBoxes: [],
          images: [],
          widthPx: firstRendered.widthPx,
          heightPx: firstRendered.heightPx,
          extractedText: firstRendered.extractedText,
          extractedTextSpans: firstRendered.extractedTextSpans,
          sourcePdfId,
          sourcePageNumber: 1,
        };
      }
      return {
        id: `pdf-page-${nowTs}-${pageNum}`,
        pageNumber: pageNum,
        bodyHtml: '',
        backgroundColor: '#FFFFFF',
        textBoxes: [],
        images: [],
        widthPx: firstRendered.widthPx,
        heightPx: firstRendered.heightPx,
        sourcePdfId,
        sourcePageNumber: pageNum,
      };
    });

    return { pages, orientation: detectedOrientation, sourcePdfId };
  }

  // Standard small/medium PDFs (<= 25 pages): eager render all pages & release PDF.js worker
  const pages: PdfPageItem[] = [];
  let detectedOrientation: 'portrait' | 'landscape' = 'portrait';
  const targetMaxDim =
    totalPages >= 16
      ? lowMem
        ? 1050
        : 1280
      : totalPages >= 6
      ? lowMem
        ? 1280
        : 1550
      : lowMem
      ? 1500
      : 1850;
  const maxScale = totalPages >= 16 ? 1.45 : totalPages >= 6 ? 1.75 : 2.1;
  const jpegQuality = totalPages >= 16 ? 0.82 : 0.88;

  try {
    for (let i = 1; i <= totalPages; i++) {
      const rendered = await renderPdfSessionPageInternal(pdfDoc, i, {
        maxDim: targetMaxDim,
        maxScale,
        quality: jpegQuality,
      });
      if (i === 1 && rendered.widthPx > rendered.heightPx) {
        detectedOrientation = 'landscape';
      }
      pages.push({
        id: `pdf-page-${nowTs}-${i}`,
        pageNumber: i,
        bodyHtml: '',
        backgroundImageUrl: rendered.backgroundImageUrl,
        backgroundColor: '#FFFFFF',
        textBoxes: [],
        images: [],
        widthPx: rendered.widthPx,
        heightPx: rendered.heightPx,
        extractedText: rendered.extractedText,
        extractedTextSpans: rendered.extractedTextSpans,
      });
      if (i < totalPages) {
        await new Promise<void>((r) => window.setTimeout(r, 4));
      }
    }
    return { pages, orientation: detectedOrientation };
  } finally {
    try {
      await pdfDoc.cleanup();
    } catch {
      // ignore
    }
    try {
      await loadingTask.destroy();
    } catch {
      // ignore
    }
  }
}

export interface PdfOcrPageResult {
  text: string;
  malayHits: number;
  englishHits: number;
  arabicHits: number;
  confidencePct: number;
  detectedLangLabel: string;
}

export function getPdfOcrLangFallbackChain(
  mode: PdfOcrLangMode = 'eng+msa+ara'
): string[] {
  if (mode === 'ara+eng') return ['ara+eng', 'ara', 'eng'];
  if (mode === 'eng+msa') return ['eng+msa', 'eng'];
  if (mode === 'ara') return ['ara', 'ara+eng', 'eng'];
  if (mode === 'eng') return ['eng'];
  return ['eng+msa+ara', 'ara+eng', 'eng+msa', 'eng'];
}

export function getPdfOcrLangLabel(mode: PdfOcrLangMode): string {
  switch (mode) {
    case 'ara+eng':
      return 'Arab + Inggeris';
    case 'eng+msa':
      return 'BM + Inggeris';
    case 'ara':
      return 'Bahasa Arab';
    case 'eng':
      return 'English';
    default:
      return 'Arab + Inggeris + BM';
  }
}

function buildDetectedOcrLangLabel(
  malayHits: number,
  englishHits: number,
  arabicHits: number
): string {
  const langs: string[] = [];
  if (arabicHits > 0) langs.push('Bahasa Arab');
  if (malayHits > 0) langs.push('Bahasa Malaysia');
  if (englishHits > 0) langs.push('English');
  return langs.length > 0 ? langs.join(' + ') : 'Arab / English / BM';
}

/**
 * Runs Optical Character Recognition (OCR) on a rendered PDF page canvas
 * supporting Bahasa Arab (ara), English (eng), and Bahasa Malaysia (msa).
 */
export async function runPdfPageBilingualOcr(
  page: PdfPageItem,
  doc: SavedPdfWork,
  onProgress?: (pct: number, status: string) => void,
  ocrLang: PdfOcrLangMode = 'eng+msa+ara'
): Promise<PdfOcrPageResult> {
  const langLabel = getPdfOcrLangLabel(ocrLang);
  onProgress?.(8, 'Menyediakan imej halaman PDF...');
  const canvas = await renderPdfPageToCanvas(page, doc, 2);

  const logger = (m: { status?: string; progress?: number }) => {
    const rawPct =
      typeof m.progress === 'number' ? Math.round(m.progress * 100) : 0;
    const st = m.status || '';
    if (st.includes('loading')) {
      onProgress?.(
        Math.max(10, Math.min(30, 10 + Math.round(rawPct * 0.2))),
        `Memuatkan enjin OCR (${langLabel})...`
      );
    } else if (st.includes('initializing')) {
      onProgress?.(35, `Menyediakan model bahasa ${langLabel}...`);
    } else if (st.includes('recognizing')) {
      onProgress?.(
        Math.max(38, Math.min(96, 38 + Math.round(rawPct * 0.58))),
        `Mengecam teks imej (${langLabel})... ${rawPct}%`
      );
    }
  };

  let rawText = '';
  try {
    const chain = getPdfOcrLangFallbackChain(ocrLang);
    for (let idx = 0; idx < chain.length; idx++) {
      const langCode = chain[idx];
      try {
        if (idx > 0) {
          onProgress?.(38, `Mengecam teks (mod sandaran ${langCode})...`);
        }
        const res = await Tesseract.recognize(canvas, langCode, { logger });
        rawText = res?.data?.text || '';
        break;
      } catch {
        rawText = '';
      }
    }
  } finally {
    releaseCanvas(canvas);
  }

  onProgress?.(98, 'Menyusun teks Arab, Inggeris & BM...');
  const normalized = normalizeBilingualOcrText(rawText);
  const detectedLangLabel = buildDetectedOcrLangLabel(
    normalized.malayHits,
    normalized.englishHits,
    normalized.arabicHits
  );
  onProgress?.(100, 'Pengecaman teks selesai.');
  return {
    text: normalized.cleanedText.trim(),
    malayHits: normalized.malayHits,
    englishHits: normalized.englishHits,
    arabicHits: normalized.arabicHits,
    confidencePct: normalized.confidencePct,
    detectedLangLabel,
  };
}

export interface PdfSelectionRectPct {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

/**
 * Crops the dragged selection region on a PDF page into a crisp offscreen canvas + PNG Data URL.
 */
export async function cropPdfRegionToCanvasAndDataUrl(
  page: PdfPageItem,
  doc: SavedPdfWork,
  rect: PdfSelectionRectPct
): Promise<{ cropCanvas: HTMLCanvasElement; photoDataUrl: string }> {
  const fullCanvas = await renderPdfPageToCanvas(page, doc, 2);
  const fullW = Math.max(1, fullCanvas.width);
  const fullH = Math.max(1, fullCanvas.height);

  const sx = Math.max(0, Math.min(fullW - 1, Math.round((rect.xPct / 100) * fullW)));
  const sy = Math.max(0, Math.min(fullH - 1, Math.round((rect.yPct / 100) * fullH)));
  const sw = Math.max(
    16,
    Math.min(fullW - sx, Math.round((rect.wPct / 100) * fullW))
  );
  const sh = Math.max(
    16,
    Math.min(fullH - sy, Math.round((rect.hPct / 100) * fullH))
  );

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = sw;
  cropCanvas.height = sh;
  const ctx = cropCanvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sw, sh);
    ctx.drawImage(fullCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  }
  releaseCanvas(fullCanvas);

  return {
    cropCanvas,
    photoDataUrl: cropCanvas.toDataURL('image/png'),
  };
}

function stripSimpleHtml(html?: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|pre)>/gi, '\n')
    .replace(/<\/(td|th)>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

/**
 * Runs Arabic, English & Bahasa Malaysia OCR on a cropped PDF selection canvas
 * (with white padding & smart upscaling for crisp line recognition) and merges
 * overlapping editable text elements when present.
 */
export async function runPdfRegionOcrFromCanvas(
  cropCanvas: HTMLCanvasElement,
  page: PdfPageItem,
  rect: PdfSelectionRectPct,
  onProgress?: (pct: number, status: string) => void,
  ocrLang: PdfOcrLangMode = 'eng+msa+ara'
): Promise<PdfOcrPageResult> {
  const isNearFullPage = rect.wPct >= 82 && rect.hPct >= 82;
  const langLabel = getPdfOcrLangLabel(ocrLang);

  // Collect overlapping native editable text boxes inside the selected region
  const nativeBoxTexts = (page.textBoxes || [])
    .filter((tb) => {
      const cx = tb.xPct + Math.max(4, tb.wPct || 12) / 2;
      const cy = tb.yPct + Math.max(2, tb.hPct || 4) / 2;
      return (
        cx >= rect.xPct - 3 &&
        cx <= rect.xPct + rect.wPct + 3 &&
        cy >= rect.yPct - 3 &&
        cy <= rect.yPct + rect.hPct + 3
      );
    })
    .map((tb) => (tb.text || '').trim())
    .filter(Boolean);

  const nativeBodyText = isNearFullPage ? stripSimpleHtml(page.bodyHtml) : '';

  // Fast path: if full-page selection and page has no raster/PDF background, return native text immediately
  if (
    isNearFullPage &&
    !page.backgroundImageUrl &&
    !page.sourcePdfId &&
    (nativeBodyText || nativeBoxTexts.length > 0)
  ) {
    const combined = [nativeBodyText, ...nativeBoxTexts].filter(Boolean).join('\n').trim();
    onProgress?.(100, 'Teks halaman dipilih.');
    return {
      text: combined,
      malayHits: 0,
      englishHits: 0,
      arabicHits: 0,
      confidencePct: 99,
      detectedLangLabel: hasArabicText(combined) ? 'Bahasa Arab' : 'Teks Langsung',
    };
  }

  onProgress?.(12, 'Menyediakan kawasan pilihan untuk OCR...');

  const minTargetW = 640;
  const upscale =
    cropCanvas.width < minTargetW
      ? Math.min(2.5, minTargetW / Math.max(1, cropCanvas.width))
      : 1;
  const pad = 20;
  const ocrCanvas = document.createElement('canvas');
  ocrCanvas.width = Math.round(cropCanvas.width * upscale) + pad * 2;
  ocrCanvas.height = Math.round(cropCanvas.height * upscale) + pad * 2;
  const octx = ocrCanvas.getContext('2d');
  if (octx) {
    octx.fillStyle = '#FFFFFF';
    octx.fillRect(0, 0, ocrCanvas.width, ocrCanvas.height);
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(
      cropCanvas,
      pad,
      pad,
      Math.round(cropCanvas.width * upscale),
      Math.round(cropCanvas.height * upscale)
    );
  }

  const logger = (m: { status?: string; progress?: number }) => {
    const rawPct = typeof m.progress === 'number' ? Math.round(m.progress * 100) : 0;
    const st = m.status || '';
    if (st.includes('loading') || st.includes('initializing')) {
      onProgress?.(25, `Memuatkan enjin OCR (${langLabel})...`);
    } else if (st.includes('recognizing')) {
      onProgress?.(
        Math.max(30, Math.min(96, 30 + Math.round(rawPct * 0.66))),
        `Mengecam teks pilihan (${langLabel})... ${rawPct}%`
      );
    }
  };

  let rawText = '';
  try {
    const chain = getPdfOcrLangFallbackChain(ocrLang);
    for (let idx = 0; idx < chain.length; idx++) {
      const langCode = chain[idx];
      try {
        if (idx > 0) onProgress?.(40, `Mengecam teks (mod sandaran ${langCode})...`);
        const res = await Tesseract.recognize(ocrCanvas, langCode, { logger });
        rawText = res?.data?.text || '';
        break;
      } catch {
        rawText = '';
      }
    }
  } finally {
    releaseCanvas(ocrCanvas);
  }

  const normalized = normalizeBilingualOcrText(rawText);
  let finalText = normalized.cleanedText.trim();

  if (!finalText) {
    const fallbackNative = [
      isNearFullPage ? page.extractedText || '' : '',
      nativeBodyText,
      ...nativeBoxTexts,
    ]
      .filter(Boolean)
      .join('\n')
      .trim();
    finalText = fallbackNative;
  } else {
    const lowerFinal = finalText.toLowerCase();
    const missingNative = nativeBoxTexts.filter(
      (txt) => txt.length > 1 && !lowerFinal.includes(txt.toLowerCase())
    );
    if (missingNative.length > 0) {
      finalText = `${finalText}\n${missingNative.join('\n')}`.trim();
    }
  }

  onProgress?.(100, 'Teks berjaya diekstrak.');
  return {
    text: finalText,
    malayHits: normalized.malayHits,
    englishHits: normalized.englishHits,
    arabicHits: normalized.arabicHits,
    confidencePct: normalized.confidencePct,
    detectedLangLabel: buildDetectedOcrLangLabel(
      normalized.malayHits,
      normalized.englishHits,
      normalized.arabicHits
    ),
  };
}

/**
 * Copies text reliably to clipboard on modern browsers, mobile, and ChromeOS 103 offline.
 */
export async function copyTextToClipboardReliable(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Copies a PNG Data URL image to system clipboard when ClipboardItem is supported.
 */
export async function copyImageDataUrlToClipboardReliable(
  dataUrl: string
): Promise<boolean> {
  if (!dataUrl || typeof window === 'undefined') return false;
  try {
    const ClipboardItemCtor = (window as unknown as {
      ClipboardItem?: new (items: Record<string, Blob>) => ClipboardItem;
    }).ClipboardItem;
    if (
      ClipboardItemCtor &&
      navigator.clipboard &&
      typeof navigator.clipboard.write === 'function'
    ) {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const pngBlob =
        blob.type === 'image/png' ? blob : new Blob([blob], { type: 'image/png' });
      await navigator.clipboard.write([
        new ClipboardItemCtor({ 'image/png': pngBlob }),
      ]);
      return true;
    }
  } catch {
    // Some WebViews / ChromeOS contexts disallow clipboard.write for images
  }
  return false;
}

function loadImageElement(src: string, timeoutMs = 4500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    let settled = false;
    const finish = (res: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(res);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

interface ParsedBlockLine {
  text: string;
  align: 'left' | 'center' | 'right' | 'justify';
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: string;
  bgColor?: string;
  fontSizePx: number;
  isListPrefix?: string;
  isDivider?: boolean;
  tableCells?: string[];
  isTableHeader?: boolean;
  imageSrc?: string;
}

function parseBodyHtmlToBlocks(
  html: string,
  defaultFontSizePx: number
): ParsedBlockLine[] {
  if (!html || !html.trim()) return [];
  if (typeof document === 'undefined') return [];

  const container = document.createElement('div');
  container.innerHTML = html;
  const blocks: ParsedBlockLine[] = [];

  const extractStyleFlags = (el: HTMLElement | null) => {
    let bold = false;
    let italic = false;
    let underline = false;
    let strike = false;
    let color = '#000000';
    let bgColor: string | undefined;
    let align: 'left' | 'center' | 'right' | 'justify' = 'left';
    let fontSizePx = defaultFontSizePx;

    let curr: HTMLElement | null = el;
    while (curr && curr !== container) {
      const tag = curr.tagName.toUpperCase();
      if (tag === 'B' || tag === 'STRONG' || tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4') {
        bold = true;
      }
      if (tag === 'H1') fontSizePx = Math.max(fontSizePx, defaultFontSizePx * 1.55);
      if (tag === 'H2') fontSizePx = Math.max(fontSizePx, defaultFontSizePx * 1.32);
      if (tag === 'H3' || tag === 'H4') fontSizePx = Math.max(fontSizePx, defaultFontSizePx * 1.14);
      if (tag === 'I' || tag === 'EM' || tag === 'BLOCKQUOTE') italic = true;
      if (tag === 'U') underline = true;
      if (tag === 'A') {
        underline = true;
        if (color === '#000000') color = '#1D4ED8';
      }
      if (tag === 'MARK' && !bgColor) {
        bgColor = '#FEF08A';
      }
      if (tag === 'S' || tag === 'STRIKE' || tag === 'DEL') strike = true;

      if (curr.style) {
        if (curr.style.fontWeight === 'bold' || Number(curr.style.fontWeight) >= 600) {
          bold = true;
        }
        if (curr.style.fontStyle === 'italic') italic = true;
        if (curr.style.textDecoration?.includes('underline')) underline = true;
        if (curr.style.textDecoration?.includes('line-through')) strike = true;
        if (curr.style.color && color === '#000000') color = curr.style.color;
        if (
          curr.style.backgroundColor &&
          !bgColor &&
          curr.style.backgroundColor !== 'transparent' &&
          curr.style.backgroundColor !== 'rgba(0, 0, 0, 0)'
        ) {
          bgColor = curr.style.backgroundColor;
        }
        if (
          curr.style.textAlign === 'center' ||
          curr.style.textAlign === 'right' ||
          curr.style.textAlign === 'justify' ||
          curr.style.textAlign === 'left'
        ) {
          align = curr.style.textAlign;
        }
        if (curr.style.fontSize) {
          const parsedPt = parseFloat(curr.style.fontSize);
          if (!Number.isNaN(parsedPt) && parsedPt > 4) {
            fontSizePx = curr.style.fontSize.includes('pt')
              ? parsedPt * (96 / 72)
              : parsedPt;
          }
        }
      }
      const attrColor = curr.getAttribute('color');
      if (attrColor && color === '#000000') color = attrColor;
      const attrAlign = curr.getAttribute('align');
      if (
        attrAlign === 'center' ||
        attrAlign === 'right' ||
        attrAlign === 'justify' ||
        attrAlign === 'left'
      ) {
        align = attrAlign;
      }
      curr = curr.parentElement;
    }

    return { bold, italic, underline, strike, color, bgColor, align, fontSizePx };
  };

  const walk = (node: Node, listIndexRef?: { idx: number; ordered: boolean }) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || '').replace(/\u00A0/g, ' ');
      if (txt.trim()) {
        const flags = extractStyleFlags(node.parentElement);
        blocks.push({ text: txt, ...flags });
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();

    if (tag === 'HR') {
      blocks.push({
        text: '',
        align: 'left',
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        color: '#000000',
        fontSizePx: defaultFontSizePx,
        isDivider: true,
      });
      return;
    }

    if (tag === 'IMG') {
      const src = el.getAttribute('src') || '';
      if (src) {
        blocks.push({
          text: '',
          align: 'left',
          bold: false,
          italic: false,
          underline: false,
          strike: false,
          color: '#000000',
          fontSizePx: defaultFontSizePx,
          imageSrc: src,
        });
      }
      return;
    }

    if (tag === 'TABLE') {
      const rows = Array.from(el.querySelectorAll('tr'));
      for (const tr of rows) {
        const cells = Array.from(tr.querySelectorAll('th, td')).map((c) =>
          (c.textContent || '').replace(/\s+/g, ' ').trim()
        );
        if (cells.length > 0) {
          const isHeaderRow =
            tr.querySelector('th') !== null ||
            tr.parentElement?.tagName.toUpperCase() === 'THEAD';
          blocks.push({
            text: cells.join(' | '),
            align: 'left',
            bold: isHeaderRow,
            italic: false,
            underline: false,
            strike: false,
            color: '#000000',
            fontSizePx: defaultFontSizePx * 0.9,
            tableCells: cells,
            isTableHeader: isHeaderRow,
          });
        }
      }
      return;
    }

    if (tag === 'UL' || tag === 'OL') {
      const ref = { idx: 0, ordered: tag === 'OL' };
      Array.from(el.childNodes).forEach((child) => walk(child, ref));
      return;
    }

    if (tag === 'LI') {
      if (listIndexRef) listIndexRef.idx += 1;
      const prefix = listIndexRef?.ordered ? `${listIndexRef.idx}. ` : '• ';
      const nestedImgs = Array.from(el.querySelectorAll('img'));
      if (nestedImgs.length > 0) {
        Array.from(el.childNodes).forEach((child) => walk(child, listIndexRef));
        return;
      }
      const flags = extractStyleFlags(el);
      const txt = (el.innerText || el.textContent || '').trim();
      blocks.push({ text: txt, ...flags, isListPrefix: prefix });
      return;
    }

    if (['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'PRE'].includes(tag)) {
      const hasNestedBlock = Array.from(el.children).some((c) =>
        ['P', 'DIV', 'UL', 'OL', 'TABLE', 'HR', 'H1', 'H2', 'H3', 'H4', 'IMG', 'BLOCKQUOTE', 'PRE'].includes(
          c.tagName.toUpperCase()
        )
      );
      if (hasNestedBlock) {
        Array.from(el.childNodes).forEach((child) => walk(child));
        return;
      }
      const flags = extractStyleFlags(el);
      const rawText = (el.innerText || el.textContent || '').replace(/\u00A0/g, ' ');
      const lines = rawText.split(/\r?\n/);
      for (const ln of lines) {
        blocks.push({ text: ln, ...flags });
      }
      return;
    }

    if (tag === 'BR') {
      blocks.push({
        text: '',
        align: 'left',
        bold: false,
        italic: false,
        underline: false,
        strike: false,
        color: '#000000',
        fontSizePx: defaultFontSizePx,
      });
      return;
    }

    Array.from(el.childNodes).forEach((child) => walk(child, listIndexRef));
  };

  Array.from(container.childNodes).forEach((child) => walk(child));
  return blocks;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [''];
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      // Break ultra-long single word if needed
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Composites an entire editable PdfPageItem (paper fill, imported PDF image, body text,
 * freehand drawing layer, placed images, and floating text boxes/stamps) onto a crisp canvas.
 */
export async function renderPdfPageToCanvas(
  page: PdfPageItem,
  doc: SavedPdfWork,
  scale = 2
): Promise<HTMLCanvasElement> {
  const defaultDims = getPdfPaperDimensions(doc.paperSize, doc.orientation);
  const pageW = page.widthPx || defaultDims.widthPx;
  const pageH = page.heightPx || defaultDims.heightPx;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(pageW * scale);
  canvas.height = Math.round(pageH * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(scale, scale);

  // 1. Paper background fill
  ctx.fillStyle = page.backgroundColor || doc.pageColor || '#FFFFFF';
  ctx.fillRect(0, 0, pageW, pageH);

  // 2. Imported PDF page background image (either pre-rendered dataUrl or on-demand from live PDF.js session)
  if (page.backgroundImageUrl) {
    const bgImg = await loadImageElement(page.backgroundImageUrl);
    if (bgImg) {
      const bw = Math.max(1, bgImg.naturalWidth || pageW);
      const bh = Math.max(1, bgImg.naturalHeight || pageH);
      const fit = Math.min(pageW / bw, pageH / bh);
      const dw = bw * fit;
      const dh = bh * fit;
      const dx = (pageW - dw) / 2;
      const dy = (pageH - dh) / 2;
      ctx.drawImage(bgImg, dx, dy, dw, dh);
    }
  } else if (page.sourcePdfId && page.sourcePageNumber) {
    const session = pdfSessionRegistry.get(page.sourcePdfId);
    if (session) {
      const cached = session.renderedCache.get(page.sourcePageNumber);
      if (cached?.backgroundImageUrl) {
        const bgImg = await loadImageElement(cached.backgroundImageUrl);
        if (bgImg) {
          const bw = Math.max(1, bgImg.naturalWidth || pageW);
          const bh = Math.max(1, bgImg.naturalHeight || pageH);
          const fit = Math.min(pageW / bw, pageH / bh);
          const dw = bw * fit;
          const dh = bh * fit;
          ctx.drawImage(bgImg, (pageW - dw) / 2, (pageH - dh) / 2, dw, dh);
        }
      } else {
        const srcCanvas = document.createElement('canvas');
        try {
          const pdfPage = await session.pdfDoc.getPage(page.sourcePageNumber);
          try {
            const baseVp = pdfPage.getViewport({ scale: 1.0 });
            const fitScale =
              Math.min(
                (pageW * scale) / Math.max(1, baseVp.width),
                (pageH * scale) / Math.max(1, baseVp.height)
              ) || 1;
            const vp = pdfPage.getViewport({
              scale: Math.max(0.5, Math.min(2.2, fitScale)),
            });
            srcCanvas.width = Math.max(1, Math.round(vp.width));
            srcCanvas.height = Math.max(1, Math.round(vp.height));
            const sctx = srcCanvas.getContext('2d');
            if (sctx) {
              sctx.fillStyle = '#FFFFFF';
              sctx.fillRect(0, 0, srcCanvas.width, srcCanvas.height);
              await pdfPage.render({
                canvasContext: sctx,
                viewport: vp,
                canvas: srcCanvas,
              }).promise;
              const fit = Math.min(
                pageW / Math.max(1, srcCanvas.width),
                pageH / Math.max(1, srcCanvas.height)
              );
              const dw = srcCanvas.width * fit;
              const dh = srcCanvas.height * fit;
              ctx.drawImage(
                srcCanvas,
                (pageW - dw) / 2,
                (pageH - dh) / 2,
                dw,
                dh
              );
            }
          } finally {
            try {
              pdfPage.cleanup();
            } catch {
              // ignore
            }
          }
        } catch {
          // ignore
        } finally {
          releaseCanvas(srcCanvas);
        }
      }
    }
  }

  // 3. Body rich text layer
  const fontCss = resolvePdfFontCss(doc.fontFamily);
  const defaultFontSizePx = (doc.fontSizePt || 12) * (96 / 72);
  const lineSpacingNum = parseFloat(doc.lineSpacing || '1.5') || 1.5;
  const marginX = Math.round(pageW * 0.085);
  const marginY = Math.round(pageH * 0.07);
  const contentMaxW = Math.max(120, pageW - marginX * 2);

  const blocks = parseBodyHtmlToBlocks(page.bodyHtml, defaultFontSizePx);
  let cursorY = marginY;

  for (const blk of blocks) {
    if (cursorY > pageH - marginY) break;

    if (blk.isDivider) {
      ctx.save();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(marginX, cursorY + 8);
      ctx.lineTo(marginX + contentMaxW, cursorY + 8);
      ctx.stroke();
      ctx.restore();
      cursorY += 18;
      continue;
    }

    if (blk.imageSrc) {
      const inlineImg = await loadImageElement(blk.imageSrc, 4000);
      if (inlineImg) {
        const nw = Math.max(1, inlineImg.naturalWidth || 240);
        const nh = Math.max(1, inlineImg.naturalHeight || 160);
        const maxDrawH = Math.max(60, pageH - marginY - cursorY);
        const fit = Math.min(contentMaxW / nw, maxDrawH / nh, 1);
        const dw = Math.max(16, nw * fit);
        const dh = Math.max(16, nh * fit);
        try {
          ctx.drawImage(inlineImg, marginX, cursorY, dw, dh);
        } catch {
          // Ignore tainted external cross-origin image during canvas draw
        }
        cursorY += dh + 10;
      }
      continue;
    }

    if (blk.tableCells && blk.tableCells.length > 0) {
      const colCount = blk.tableCells.length;
      const colW = contentMaxW / colCount;
      const cellFontSize = blk.fontSizePx;
      ctx.save();
      ctx.font = `${blk.bold ? 'bold ' : ''}${cellFontSize}px ${fontCss}`;
      const wrappedCols = blk.tableCells.map((cellTxt) =>
        wrapCanvasText(ctx, cellTxt || '', Math.max(24, colW - 12))
      );
      const maxLines = Math.max(1, ...wrappedCols.map((lines) => lines.length));
      const cellLineH = Math.round(cellFontSize * 1.35);
      const rowH = Math.max(26, maxLines * cellLineH + 10);
      ctx.textBaseline = 'top';
      for (let c = 0; c < colCount; c++) {
        const cx = marginX + c * colW;
        ctx.fillStyle = blk.isTableHeader ? '#D1FAE5' : '#FFFFFF';
        ctx.fillRect(cx, cursorY, colW, rowH);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, cursorY, colW, rowH);
        ctx.fillStyle = '#000000';
        const cellLines = wrappedCols[c] || [''];
        cellLines.forEach((ln, lnIdx) => {
          ctx.fillText(ln, cx + 6, cursorY + 5 + lnIdx * cellLineH, colW - 12);
        });
      }
      ctx.restore();
      cursorY += rowH;
      continue;
    }

    const fontStyle = `${blk.italic ? 'italic ' : ''}${blk.bold ? 'bold ' : ''}${blk.fontSizePx}px ${fontCss}`;
    ctx.font = fontStyle;
    ctx.textBaseline = 'top';

    const prefix = blk.isListPrefix || '';
    const wrapped = wrapCanvasText(ctx, `${prefix}${blk.text}`, contentMaxW);
    const lineHeightPx = blk.fontSizePx * lineSpacingNum;

    for (const lineStr of wrapped) {
      if (cursorY > pageH - marginY) break;
      const measuredW = ctx.measureText(lineStr).width;
      let drawX = marginX;
      if (blk.align === 'center') {
        drawX = marginX + (contentMaxW - measuredW) / 2;
      } else if (blk.align === 'right') {
        drawX = marginX + contentMaxW - measuredW;
      }
      if (blk.bgColor && lineStr.trim()) {
        ctx.save();
        ctx.fillStyle = blk.bgColor;
        ctx.fillRect(drawX - 2, cursorY - 1, measuredW + 4, blk.fontSizePx * 1.18);
        ctx.restore();
      }
      ctx.fillStyle = blk.color || '#000000';
      ctx.fillText(lineStr, drawX, cursorY);

      if (blk.underline && lineStr.trim()) {
        ctx.save();
        ctx.strokeStyle = blk.color || '#000000';
        ctx.lineWidth = Math.max(1, blk.fontSizePx * 0.07);
        ctx.beginPath();
        ctx.moveTo(drawX, cursorY + blk.fontSizePx * 1.05);
        ctx.lineTo(drawX + measuredW, cursorY + blk.fontSizePx * 1.05);
        ctx.stroke();
        ctx.restore();
      }
      if (blk.strike && lineStr.trim()) {
        ctx.save();
        ctx.strokeStyle = blk.color || '#000000';
        ctx.lineWidth = Math.max(1, blk.fontSizePx * 0.07);
        ctx.beginPath();
        ctx.moveTo(drawX, cursorY + blk.fontSizePx * 0.52);
        ctx.lineTo(drawX + measuredW, cursorY + blk.fontSizePx * 0.52);
        ctx.stroke();
        ctx.restore();
      }
      cursorY += lineHeightPx;
    }
    cursorY += Math.round(blk.fontSizePx * 0.25);
  }

  // 4. Freehand / shape drawing overlay
  if (page.drawingDataUrl) {
    const drawImg = await loadImageElement(page.drawingDataUrl);
    if (drawImg) {
      ctx.drawImage(drawImg, 0, 0, pageW, pageH);
    }
  }

  // 5. Placed images (photos, Laci images, signatures) — preserve original aspect ratio without cropping
  for (const imgItem of page.images || []) {
    const el = await loadImageElement(imgItem.dataUrl);
    if (!el) continue;
    const x = (imgItem.xPct / 100) * pageW;
    const y = (imgItem.yPct / 100) * pageH;
    const w = (imgItem.wPct / 100) * pageW;
    const h = (imgItem.hPct / 100) * pageH;
    const nw = Math.max(1, el.naturalWidth || w);
    const nh = Math.max(1, el.naturalHeight || h);
    const fit = Math.min(w / nw, h / nh);
    const dw = nw * fit;
    const dh = nh * fit;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.save();
    ctx.globalAlpha = imgItem.opacity ?? 1;
    if (imgItem.rotation) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate((imgItem.rotation * Math.PI) / 180);
      ctx.drawImage(el, -dw / 2, -dh / 2, dw, dh);
    } else {
      ctx.drawImage(el, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  // 6. Floating free-text elements & stamps
  for (const tb of page.textBoxes || []) {
    const x = (tb.xPct / 100) * pageW;
    const y = (tb.yPct / 100) * pageH;
    const tbFontCss = resolvePdfFontCss(tb.fontFamily || doc.fontFamily);
    const tbFontPx = (tb.fontSizePt || 14) * (96 / 72);
    const lineH = tbFontPx * 1.3;
    const rawParas = (tb.text || '').split(/\r?\n/);

    ctx.save();
    ctx.font = `${tb.italic ? 'italic ' : ''}${tb.bold ? 'bold ' : ''}${tbFontPx}px ${tbFontCss}`;
    ctx.textBaseline = 'top';

    if (tb.isStamp) {
      const w = Math.max(40, (tb.wPct / 100) * pageW);
      const h = Math.max(24, (tb.hPct / 100) * pageH);
      if (tb.rotation) {
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate((tb.rotation * Math.PI) / 180);
        ctx.translate(-(x + w / 2), -(y + h / 2));
      }
      if (tb.bgColor && tb.bgColor !== 'transparent') {
        ctx.fillStyle = tb.bgColor;
        ctx.fillRect(x, y, w, h);
      }
      if (tb.borderColor && tb.borderColor !== 'transparent') {
        ctx.strokeStyle = tb.borderColor;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x, y, w, h);
      }
      ctx.fillStyle = tb.color || '#000000';
      const padX = 8;
      const padY = 6;
      let ty = y + padY;
      for (const para of rawParas) {
        const wrapped = wrapCanvasText(ctx, para, Math.max(24, w - padX * 2));
        for (const ln of wrapped) {
          if (ty > y + h - 4) break;
          const mw = ctx.measureText(ln).width;
          let tx = x + padX;
          if (tb.align === 'center') tx = x + (w - mw) / 2;
          else if (tb.align === 'right') tx = x + w - padX - mw;
          ctx.fillText(ln, tx, ty);
          ty += lineH;
        }
      }
    } else {
      // Auto-sized free text (width: fit-content, height: auto — no fixed box width clipping)
      const padX = 6;
      const padY = 3;
      let maxLineW = 0;
      for (const ln of rawParas) {
        const wMeasure = ctx.measureText(ln).width;
        if (wMeasure > maxLineW) maxLineW = wMeasure;
      }
      const autoW = Math.max(12, maxLineW + padX * 2);
      const autoH = Math.max(lineH, rawParas.length * lineH) + padY * 2;

      if (tb.rotation) {
        ctx.translate(x + autoW / 2, y + autoH / 2);
        ctx.rotate((tb.rotation * Math.PI) / 180);
        ctx.translate(-(x + autoW / 2), -(y + autoH / 2));
      }

      if (tb.bgColor && tb.bgColor !== 'transparent') {
        ctx.fillStyle = tb.bgColor;
        ctx.fillRect(x, y, autoW, autoH);
      }

      ctx.fillStyle = tb.color || '#000000';
      let ty = y + padY;
      for (const ln of rawParas) {
        const mw = ctx.measureText(ln).width;
        let tx = x + padX;
        if (tb.align === 'center') {
          tx = x + (autoW - mw) / 2;
        } else if (tb.align === 'right') {
          tx = x + autoW - padX - mw;
        }
        ctx.fillText(ln, tx, ty);
        if (tb.underline && ln.trim()) {
          ctx.beginPath();
          ctx.strokeStyle = tb.color || '#000000';
          ctx.lineWidth = Math.max(1, tbFontPx * 0.07);
          ctx.moveTo(tx, ty + tbFontPx * 1.05);
          ctx.lineTo(tx + mw, ty + tbFontPx * 1.05);
          ctx.stroke();
        }
        ty += lineH;
      }
    }
    ctx.restore();
  }

  ctx.restore();
  return canvas;
}

/**
 * Renders a single PdfPageItem to a compact data URL and immediately releases canvas memory.
 */
export async function renderSinglePdfPageToDataUrl(
  page: PdfPageItem,
  doc: SavedPdfWork,
  scale = 1.4,
  mime: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.86
): Promise<string> {
  const canvas = await renderPdfPageToCanvas(page, doc, scale);
  try {
    return safeCanvasToDataUrl(canvas, mime, quality);
  } finally {
    releaseCanvas(canvas);
  }
}

/**
 * Renders all pages of SavedPdfWork to data URLs (uses JPEG + canvas release to avoid OOM).
 */
export async function renderAllPdfPagesToDataUrls(
  doc: SavedPdfWork,
  scale = 1.5
): Promise<string[]> {
  const pages =
    doc.pages && doc.pages.length > 0
      ? doc.pages
      : [createBlankPdfPage(1, doc.paperSize, doc.orientation, doc.pageColor)];
  const mime = pages.length > 15 ? 'image/jpeg' : 'image/png';
  const urls: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const url = await renderSinglePdfPageToDataUrl(
      pages[i],
      doc,
      scale,
      mime,
      0.84
    );
    urls.push(url);
    if (i % 6 === 5) {
      await new Promise<void>((r) => window.setTimeout(r, 0));
    }
  }
  return urls;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binStr = window.atob(base64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

/**
 * Exports the entire multi-page SavedPdfWork to a real .pdf file via jsPDF
 * with adaptive resolution & JPEG compression so 400+ page documents export cleanly without OOM.
 */
export async function exportSavedPdfWorkToFile(
  doc: SavedPdfWork,
  customTitle?: string,
  onProgress?: (pct: number, status: string) => void
): Promise<void> {
  const pages =
    doc.pages && doc.pages.length > 0
      ? doc.pages
      : [createBlankPdfPage(1, doc.paperSize, doc.orientation, doc.pageColor)];

  const defaultDims = getPdfPaperDimensions(doc.paperSize, doc.orientation);
  const firstPage = pages[0];
  const firstW = firstPage.widthPx || defaultDims.widthPx;
  const firstH = firstPage.heightPx || defaultDims.heightPx;
  const pxToMm = 25.4 / 96;
  const firstWMm = Math.round(firstW * pxToMm * 10) / 10;
  const firstHMm = Math.round(firstH * pxToMm * 10) / 10;

  const pdf = new jsPDF({
    orientation: firstWMm > firstHMm ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [firstWMm, firstHMm],
    compress: true,
  });

  const lowMem = isLowMemoryDevice();
  const renderScale =
    pages.length > 80
      ? lowMem
        ? 1.05
        : 1.25
      : pages.length > 25
      ? lowMem
        ? 1.25
        : 1.5
      : 2.0;
  const useJpeg = pages.length > 10;

  for (let i = 0; i < pages.length; i++) {
    const pg = pages[i];
    const pgW = pg.widthPx || defaultDims.widthPx;
    const pgH = pg.heightPx || defaultDims.heightPx;
    const pgWMm = Math.round(pgW * pxToMm * 10) / 10;
    const pgHMm = Math.round(pgH * pxToMm * 10) / 10;

    if (i > 0) {
      pdf.addPage([pgWMm, pgHMm], pgWMm > pgHMm ? 'landscape' : 'portrait');
    }

    onProgress?.(
      Math.round(((i + 1) / Math.max(1, pages.length)) * 95),
      `Menjana halaman PDF ${i + 1}/${pages.length}...`
    );

    const canvas = await renderPdfPageToCanvas(pg, doc, renderScale);
    try {
      const dataUrl = safeCanvasToDataUrl(
        canvas,
        useJpeg ? 'image/jpeg' : 'image/png',
        0.85
      );
      pdf.addImage(
        dataUrl,
        useJpeg ? 'JPEG' : 'PNG',
        0,
        0,
        pgWMm,
        pgHMm,
        undefined,
        'FAST'
      );
    } finally {
      releaseCanvas(canvas);
    }

    for (const im of pg.images || []) {
      if (im.hyperlinkUrl) {
        const lx = (im.xPct / 100) * pgWMm;
        const ly = (im.yPct / 100) * pgHMm;
        const lw = Math.max(8, (im.wPct / 100) * pgWMm);
        const lh = Math.max(6, (im.hPct / 100) * pgHMm);
        pdf.link(lx, ly, lw, lh, { url: im.hyperlinkUrl });
      }
    }
    for (const tb of pg.textBoxes || []) {
      if (tb.hyperlinkUrl) {
        const lx = (tb.xPct / 100) * pgWMm;
        const ly = (tb.yPct / 100) * pgHMm;
        const estW = Math.max(
          24,
          Math.min(
            pgWMm - lx,
            (tb.text?.length || 8) * ((tb.fontSizePt || 14) * 0.22)
          )
        );
        const estH = Math.max(8, (tb.fontSizePt || 14) * 0.55);
        pdf.link(lx, ly, estW, estH, { url: tb.hyperlinkUrl });
      }
    }

    if (i % 5 === 4) {
      await new Promise<void>((r) => window.setTimeout(r, 0));
    }
  }

  onProgress?.(100, 'Menyimpan fail PDF...');
  const blob = pdf.output('blob');
  const safeName = sanitizeFileName(customTitle ?? doc.title, 'Dokumen_PDF');
  await triggerReliableBlobDownloadAsync(blob, `${safeName}.pdf`, 20000);
}

export interface PdfToDocxExportOptions {
  ocrLang?: PdfOcrLangMode;
  autoOcrScannedPages?: boolean;
  onProgress?: (pct: number, status: string) => void;
}

const READABLE_TEXT_INCLUDING_ARABIC_REGEX =
  /[a-zA-Z0-9\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;

function buildEditableDocxParagraphsForText(
  rawText: string,
  pageBreakFirst: boolean,
  defaultHalfPtSize = 22
): Paragraph[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((ln) => ln.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const isArabic = hasArabicText(line);
    return new Paragraph({
      pageBreakBefore: pageBreakFirst && idx === 0,
      bidirectional: isArabic,
      alignment: isArabic ? AlignmentType.RIGHT : AlignmentType.LEFT,
      spacing: { before: 40, after: 100, line: 276 },
      children: [
        new TextRun({
          text: line,
          rightToLeft: isArabic,
          size: defaultHalfPtSize,
          font: {
            name: 'Arial',
            cs: 'Arial',
            ascii: 'Arial',
            hAnsi: 'Arial',
          },
          color: '0A0A0A',
        }),
      ],
    });
  });
}

/**
 * Exports all pages of SavedPdfWork to an editable OpenXML .docx file offline.
 * Extracts native selectable text (including Arabic RTL, English & BM), automatically runs
 * Arabic/English/BM OCR via a single reusable Tesseract worker on scanned image-only pages,
 * and falls back to compact JPEG images for pure photo/diagram pages without OOM crashes.
 */
export async function exportSavedPdfWorkToDocx(
  doc: SavedPdfWork,
  customTitle?: string,
  options?: PdfToDocxExportOptions
): Promise<{
  ocrPagesCount: number;
  textPagesCount: number;
  imagePagesCount: number;
}> {
  const pages =
    doc.pages && doc.pages.length > 0
      ? doc.pages
      : [createBlankPdfPage(1, doc.paperSize, doc.orientation, doc.pageColor)];
  const defaultDims = getPdfPaperDimensions(doc.paperSize, doc.orientation);
  const ocrLang: PdfOcrLangMode = options?.ocrLang || 'eng+msa+ara';
  const autoOcrScanned = options?.autoOcrScannedPages !== false;
  const onProgress = options?.onProgress;

  let sharedWorker: Tesseract.Worker | null = null;
  let workerInitFailed = false;

  const getOrCreateSharedWorker = async (): Promise<Tesseract.Worker | null> => {
    if (sharedWorker) return sharedWorker;
    if (workerInitFailed) return null;
    const chain = getPdfOcrLangFallbackChain(ocrLang);
    for (const langCode of chain) {
      try {
        onProgress?.(
          5,
          `Memuatkan enjin OCR (${langCode}) untuk penukaran DOCX...`
        );
        sharedWorker = await Tesseract.createWorker(langCode);
        return sharedWorker;
      } catch {
        sharedWorker = null;
      }
    }
    workerInitFailed = true;
    return null;
  };

  let ocrPagesCount = 0;
  let textPagesCount = 0;
  let imagePagesCount = 0;

  interface DocxSectionBucket {
    key: string;
    widthTwips: number;
    heightTwips: number;
    isLandscape: boolean;
    children: Paragraph[];
  }
  const sectionBuckets: DocxSectionBucket[] = [];

  try {
    for (let i = 0; i < pages.length; i++) {
      const pg = pages[i];
      const pgW = pg.widthPx || defaultDims.widthPx;
      const pgH = pg.heightPx || defaultDims.heightPx;
      const isLandscape = pgW > pgH;
      const widthTwips = Math.round(pgW * 15);
      const heightTwips = Math.round(pgH * 15);
      const secKey = `${widthTwips}x${heightTwips}-${isLandscape ? 'L' : 'P'}`;

      let bucket = sectionBuckets[sectionBuckets.length - 1];
      const isNewSection = !bucket || bucket.key !== secKey;
      if (isNewSection) {
        bucket = {
          key: secKey,
          widthTwips,
          heightTwips,
          isLandscape,
          children: [],
        };
        sectionBuckets.push(bucket);
      }
      const needsPageBreak = !isNewSection && bucket.children.length > 0;

      onProgress?.(
        Math.min(92, Math.round(((i + 0.3) / Math.max(1, pages.length)) * 90)),
        `Memproses halaman ${i + 1} / ${pages.length} ke DOCX...`
      );

      // 1. Gather native editable text (bodyHtml + floating textBoxes + cached OCR + PDF embedded text)
      const bodyPlain = stripSimpleHtml(pg.bodyHtml);
      const boxTexts = (pg.textBoxes || [])
        .map((tb) => (tb.text || '').trim())
        .filter(Boolean);
      let pdfExtracted = (pg.extractedText || '').trim();
      if (!pdfExtracted && pg.sourcePdfId && pg.sourcePageNumber) {
        const fastText = await ensurePdfPageTextExtracted(pg);
        pdfExtracted = fastText.extractedText.trim();
      }
      const existingOcr = (pg.ocrText || '').trim();

      let combinedText = [
        bodyPlain,
        ...boxTexts,
        existingOcr || pdfExtracted,
      ]
        .filter(Boolean)
        .join('\n')
        .trim();

      const readableHits =
        combinedText.match(READABLE_TEXT_INCLUDING_ARABIC_REGEX)?.length || 0;

      // 2. If page is a scanned image-only PDF page (< 8 readable chars), auto-run Arabic/English/BM OCR!
      if (
        readableHits < 8 &&
        autoOcrScanned &&
        (pg.backgroundImageUrl || pg.sourcePdfId)
      ) {
        const worker = await getOrCreateSharedWorker();
        if (worker) {
          onProgress?.(
            Math.min(92, Math.round(((i + 0.6) / Math.max(1, pages.length)) * 90)),
            `OCR (${getPdfOcrLangLabel(ocrLang)}) halaman imbasan ${i + 1}/${pages.length}...`
          );
          const ocrScale = isLowMemoryDevice() ? 1.45 : 1.75;
          const ocrCanvas = await renderPdfPageToCanvas(pg, doc, ocrScale);
          try {
            const ocrRes = await worker.recognize(ocrCanvas);
            const rawOcr = ocrRes?.data?.text || '';
            const norm = normalizeBilingualOcrText(rawOcr);
            const cleanedOcr = norm.cleanedText.trim();
            if (cleanedOcr) {
              combinedText = [combinedText, cleanedOcr]
                .filter(Boolean)
                .join('\n')
                .trim();
              ocrPagesCount += 1;
            }
          } catch {
            // Fall back to visual image below
          } finally {
            releaseCanvas(ocrCanvas);
          }
        }
      }

      const finalReadableHits =
        combinedText.match(READABLE_TEXT_INCLUDING_ARABIC_REGEX)?.length || 0;

      if (finalReadableHits >= 4) {
        const paras = buildEditableDocxParagraphsForText(
          combinedText,
          needsPageBreak,
          Math.max(18, Math.round((doc.fontSizePt || 11) * 2))
        );
        if (paras.length > 0) {
          bucket.children.push(...paras);
          textPagesCount += 1;
        }
      } else {
        // Pure photo/diagram/drawing page: embed compact JPEG so visual content is preserved cleanly
        const imgScale = pages.length > 40 ? 1.1 : 1.5;
        const canvas = await renderPdfPageToCanvas(pg, doc, imgScale);
        let jpgBytes: Uint8Array;
        try {
          const jpgUrl = safeCanvasToDataUrl(canvas, 'image/jpeg', 0.82);
          jpgBytes = dataUrlToUint8Array(jpgUrl);
        } finally {
          releaseCanvas(canvas);
        }

        const availW = Math.max(200, pgW - 120);
        const availH = Math.max(200, pgH - 120);
        const aspect = pgH / Math.max(1, pgW);
        let drawW = availW;
        let drawH = Math.round(drawW * aspect);
        if (drawH > availH) {
          drawH = availH;
          drawW = Math.round(drawH / Math.max(0.01, aspect));
        }

        bucket.children.push(
          new Paragraph({
            pageBreakBefore: needsPageBreak,
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 0 },
            children: [
              new ImageRun({
                type: 'jpg',
                data: jpgBytes,
                transformation: {
                  width: drawW,
                  height: drawH,
                },
              }),
            ],
          })
        );
        imagePagesCount += 1;
      }

      if (i % 4 === 3) {
        await new Promise<void>((r) => window.setTimeout(r, 0));
      }
    }
  } finally {
    const workerToClose = sharedWorker as Tesseract.Worker | null;
    if (workerToClose) {
      try {
        await workerToClose.terminate();
      } catch {
        // ignore
      }
    }
  }

  onProgress?.(96, 'Membina fail Word (.docx)...');
  const marginTwips = 1080; // ~19mm clean Word document margins
  const sections = sectionBuckets.map((b) => ({
    properties: {
      page: {
        size: {
          width: b.widthTwips,
          height: b.heightTwips,
          orientation: b.isLandscape
            ? PageOrientation.LANDSCAPE
            : PageOrientation.PORTRAIT,
        },
        margin: {
          top: marginTwips,
          right: marginTwips,
          bottom: marginTwips,
          left: marginTwips,
        },
      },
    },
    children:
      b.children.length > 0
        ? b.children
        : [new Paragraph({ children: [new TextRun({ text: '' })] })],
  }));

  const docObj = new Document({
    title: customTitle ?? doc.title ?? 'Dokumen PDF',
    sections,
  });

  const blob = await Packer.toBlob(docObj);
  const safeName = sanitizeFileName(customTitle ?? doc.title, 'Dokumen_PDF');
  onProgress?.(100, 'Fail DOCX sedia dimuat turun.');
  await triggerReliableBlobDownloadAsync(blob, `${safeName}.docx`, 20000);
  return { ocrPagesCount, textPagesCount, imagePagesCount };
}

/**
 * Exports the specified (or active) page of SavedPdfWork as a crisp high-res .png file offline.
 */
export async function exportSavedPdfWorkToPng(
  doc: SavedPdfWork,
  customTitle?: string,
  pageIndex?: number
): Promise<void> {
  const pages =
    doc.pages && doc.pages.length > 0
      ? doc.pages
      : [createBlankPdfPage(1, doc.paperSize, doc.orientation, doc.pageColor)];

  const safeIdx = Math.min(
    Math.max(0, pageIndex ?? doc.activePageIndex ?? 0),
    pages.length - 1
  );
  const targetPage = pages[safeIdx];
  const canvas = await renderPdfPageToCanvas(targetPage, doc, 2);

  let blob: Blob;
  try {
    blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('Gagal menjana fail PNG'));
        },
        'image/png'
      );
    });
  } finally {
    releaseCanvas(canvas);
  }

  const safeName = sanitizeFileName(customTitle ?? doc.title, 'Dokumen_PDF');
  const fileName =
    pages.length > 1
      ? `${safeName}_Halaman_${safeIdx + 1}.png`
      : `${safeName}.png`;
  await triggerReliableBlobDownloadAsync(blob, fileName, 20000);
}

/**
 * Prints all pages cleanly via a hidden offscreen iframe (no window.open,
 * works offline inside iframes and on ChromeOS 103).
 */
export async function printSavedPdfWork(
  doc: SavedPdfWork,
  _customTitle?: string
): Promise<void> {
  const pages =
    doc.pages && doc.pages.length > 0
      ? doc.pages
      : [createBlankPdfPage(1, doc.paperSize, doc.orientation, doc.pageColor)];

  const renderedImages: Array<{
    dataUrl: string;
    widthMm: number;
    heightMm: number;
  }> = [];
  const defaultDims = getPdfPaperDimensions(doc.paperSize, doc.orientation);
  const pxToMm = 25.4 / 96;
  const printScale = pages.length > 40 ? 1.2 : pages.length > 15 ? 1.5 : 2;
  const useJpeg = pages.length > 12;

  for (let i = 0; i < pages.length; i++) {
    const pg = pages[i];
    const pgW = pg.widthPx || defaultDims.widthPx;
    const pgH = pg.heightPx || defaultDims.heightPx;
    const dataUrl = await renderSinglePdfPageToDataUrl(
      pg,
      doc,
      printScale,
      useJpeg ? 'image/jpeg' : 'image/png',
      0.86
    );
    renderedImages.push({
      dataUrl,
      widthMm: Math.round(pgW * pxToMm * 10) / 10,
      heightMm: Math.round(pgH * pxToMm * 10) / 10,
    });
    if (i % 6 === 5) {
      await new Promise<void>((r) => window.setTimeout(r, 0));
    }
  }

  const first = renderedImages[0];
  const isLandscape = first && first.widthMm > first.heightMm;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '1px';
  iframe.style.height = '1px';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    return;
  }

  const pagesHtml = renderedImages
    .map(
      (img, idx) => `
      <div class="pdf-print-page" style="page-break-after: ${
        idx < renderedImages.length - 1 ? 'always' : 'auto'
      }; break-after: ${idx < renderedImages.length - 1 ? 'page' : 'auto'};">
        <img src="${img.dataUrl}" alt="Halaman ${idx + 1}" />
      </div>`
    )
    .join('');

  iframeDoc.open();
  iframeDoc.write(`<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="utf-8" />
  <title></title>
  <style>
    @page {
      size: ${isLandscape ? 'landscape' : 'portrait'};
      margin: 0;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      font-family: Arial, Helvetica, sans-serif;
    }
    .pdf-print-page {
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .pdf-print-page img {
      max-width: 100%;
      max-height: 100%;
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`);
  iframeDoc.close();

  // Wait for images inside iframe to finish decoding before printing
  await new Promise<void>((resolve) => {
    const imgs = Array.from(iframeDoc.querySelectorAll('img'));
    if (imgs.length === 0) {
      resolve();
      return;
    }
    let remaining = imgs.length;
    const done = () => {
      remaining -= 1;
      if (remaining <= 0) resolve();
    };
    imgs.forEach((im) => {
      if (im.complete) {
        done();
      } else {
        im.onload = done;
        im.onerror = done;
      }
    });
    window.setTimeout(resolve, 1200);
  });

  try {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  } catch {
    // Fallback to window.print if restricted
    window.print();
  }

  // Clean up hidden print iframe after print dialog finishes
  window.setTimeout(() => {
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  }, 60000);
}
