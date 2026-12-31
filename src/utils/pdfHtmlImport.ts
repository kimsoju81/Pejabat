import {
  PaperSizeFormat,
  PdfPageItem,
  SavedPdfWork,
} from '../types/pejabat';
import { splitHtmlIntoA4PageChunks } from './fileOperations';
import {
  createBlankPdfPage,
  getPdfPaperDimensions,
  importPdfFileToPages,
  resolvePdfFontCss,
} from './pdfModuleUtils';

export interface HtmlOrPdfImportOptions {
  paperSize?: PaperSizeFormat;
  orientation?: 'portrait' | 'landscape';
  fontFamily?: string;
  fontSizePt?: number;
  lineSpacing?: '1.15' | '1.5' | '2.0';
  onStatus?: (message: string) => void;
}

export interface HtmlOrPdfImportResult {
  work: SavedPdfWork;
  sourceKind: 'pdf' | 'html';
  pageCount: number;
  title: string;
}

const ALLOWED_TAGS = new Set([
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'P',
  'DIV',
  'SPAN',
  'B',
  'STRONG',
  'I',
  'EM',
  'U',
  'S',
  'STRIKE',
  'DEL',
  'MARK',
  'SUB',
  'SUP',
  'CODE',
  'PRE',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
  'TH',
  'TD',
  'HR',
  'BR',
  'A',
  'IMG',
  'FIGURE',
  'FIGCAPTION',
]);

const STRIP_COMPLETELY_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'APPLET',
  'FORM',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'BUTTON',
  'SVG',
  'CANVAS',
  'VIDEO',
  'AUDIO',
  'SOURCE',
  'TRACK',
  'LINK',
  'META',
  'BASE',
  'TITLE',
  'HEAD',
  'TEMPLATE',
  'DIALOG',
]);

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

export function normalizeHttpOrHttpsUrl(rawInput: string): string {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    throw new Error('Sila masukkan pautan URL PDF atau halaman web HTML terlebih dahulu.');
  }
  if (/^(javascript|vbscript|data|file|about|blob):/i.test(trimmed)) {
    throw new Error('Protokol URL tidak disokong. Sila gunakan pautan http:// atau https:// sahaja.');
  }
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/+/, '')}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Format pautan URL tidak sah. Contoh: https://contoh.com/dokumen.pdf');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Hanya pautan http:// atau https:// dibenarkan.');
  }
  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    if (parsed.hostname !== 'localhost') {
      throw new Error('Alamat laman web URL tidak lengkap atau tidak sah.');
    }
  }
  return parsed.toString();
}

function isSafeLinkHref(rawHref: string, baseUrl?: string): string | null {
  const val = (rawHref || '').trim();
  if (!val || val.startsWith('#')) return null;
  if (/^(javascript|vbscript|data|file):/i.test(val)) return null;
  try {
    const resolved = baseUrl ? new URL(val, baseUrl) : new URL(val);
    if (
      resolved.protocol === 'http:' ||
      resolved.protocol === 'https:' ||
      resolved.protocol === 'mailto:'
    ) {
      return resolved.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function isSafeImageSrc(rawSrc: string, baseUrl?: string): string | null {
  const val = (rawSrc || '').trim();
  if (!val) return null;
  if (/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(val)) {
    return val;
  }
  if (/^(javascript|vbscript|data|file):/i.test(val)) return null;
  try {
    const resolved = baseUrl ? new URL(val, baseUrl) : new URL(val);
    if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
      return resolved.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function isSafeCssColor(val: string): boolean {
  const v = val.trim();
  if (!v || v.length > 48) return false;
  if (/url\s*\(|expression\s*\(|javascript:|import|;/i.test(v)) return false;
  return (
    /^#[0-9a-f]{3,8}$/i.test(v) ||
    /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(
      v
    ) ||
    /^[a-z]{3,20}$/i.test(v)
  );
}

function deriveTitleFromUrl(urlStr: string, fallback = 'Dokumen Web'): string {
  try {
    const u = new URL(urlStr);
    const lastSeg = u.pathname.split('/').filter(Boolean).pop() || '';
    const decoded = decodeURIComponent(lastSeg).replace(/\.[^/.]+$/, '').trim();
    if (decoded && decoded.length >= 2 && decoded.toLowerCase() !== 'index') {
      return decoded.slice(0, 80);
    }
    return u.hostname.replace(/^www\./i, '') || fallback;
  } catch {
    return fallback;
  }
}

function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  // Allow optional BOM / whitespace before %PDF-
  const scanLimit = Math.min(bytes.length - 4, 64);
  for (let i = 0; i <= scanLimit; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

function findEmbeddedPdfUrlInHtml(doc: Document, baseUrl?: string): string | null {
  const candidates: string[] = [];

  const metaRefresh = doc.querySelector('meta[http-equiv="refresh" i]');
  if (metaRefresh) {
    const content = metaRefresh.getAttribute('content') || '';
    const match = content.match(/url\s*=\s*['"]?([^'";\s]+)/i);
    if (match?.[1]) candidates.push(match[1]);
  }

  const embeds = Array.from(
    doc.querySelectorAll('iframe[src], embed[src], object[data]')
  );
  for (const el of embeds) {
    const attr = el.getAttribute('src') || el.getAttribute('data') || '';
    if (attr) candidates.push(attr);
  }

  for (const raw of candidates) {
    const safe = isSafeLinkHref(raw, baseUrl);
    if (safe && /\.pdf(?:$|[?#])/i.test(safe)) {
      return safe;
    }
  }
  return null;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 22000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      redirect: 'follow',
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

async function tryInlineImageAsDataUrl(
  src: string,
  timeoutMs = 4500
): Promise<string> {
  if (!src || src.startsWith('data:image/')) return src;
  try {
    const res = await fetchWithTimeout(src, timeoutMs);
    if (!res.ok) return src;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (
      !contentType.startsWith('image/') ||
      contentType.includes('svg')
    ) {
      return src;
    }
    const blob = await res.blob();
    if (blob.size > 4 * 1024 * 1024) return src;

    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('read error'));
      reader.readAsDataURL(blob);
    });
    if (!rawDataUrl) return src;

    // Downscale oversized images so pages & PDF export stay snappy
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = rawDataUrl;
    });
    if (!img) return rawDataUrl;
    const maxDim = 1000;
    if (img.naturalWidth <= maxDim && img.naturalHeight <= maxDim) {
      return rawDataUrl;
    }
    const scale = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const out = canvas.toDataURL('image/jpeg', 0.85);
    canvas.width = 0;
    canvas.height = 0;
    return out || rawDataUrl;
  } catch {
    return src;
  }
}

async function sanitizeHtmlToCleanBodyHtml(
  rawHtml: string,
  baseUrl?: string,
  onStatus?: (msg: string) => void
): Promise<{
  title: string;
  bodyHtml: string;
  embeddedPdfUrl: string | null;
}> {
  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(rawHtml, 'text/html');

  const rawTitle =
    (parsedDoc.querySelector('title')?.textContent || '').trim() ||
    (parsedDoc.querySelector('h1')?.textContent || '').trim();

  const embeddedPdfUrl = findEmbeddedPdfUrlInHtml(parsedDoc, baseUrl);

  // Choose primary content root if clearly available, else cleaned body
  const bodyEl = parsedDoc.body;
  if (!bodyEl) {
    return {
      title: rawTitle,
      bodyHtml: '<p></p>',
      embeddedPdfUrl,
    };
  }

  let workingRoot: HTMLElement = bodyEl.cloneNode(true) as HTMLElement;
  const bodyTextLen = (bodyEl.textContent || '').replace(/\s+/g, ' ').trim().length;
  const candidateMain =
    (parsedDoc.querySelector('main') as HTMLElement | null) ||
    (parsedDoc.querySelector('article') as HTMLElement | null) ||
    (parsedDoc.querySelector('[role="main"]') as HTMLElement | null);

  if (candidateMain) {
    const mainTextLen = (candidateMain.textContent || '').replace(/\s+/g, ' ').trim().length;
    if (mainTextLen >= 180 || mainTextLen >= bodyTextLen * 0.45) {
      workingRoot = candidateMain.cloneNode(true) as HTMLElement;
    }
  }

  // Strip obvious non-document noise elements before walk
  workingRoot
    .querySelectorAll(
      'script, style, noscript, iframe, object, embed, form, input, button, select, textarea, svg, canvas, nav, aside, [hidden], [aria-hidden="true"]'
    )
    .forEach((n) => n.remove());

  const imageElementsToInline: Array<{ imgEl: HTMLImageElement; safeSrc: string }> = [];

  const sanitizeNode = (node: Node, outDoc: Document): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.textContent || '';
      if (!txt) return null;
      return outDoc.createTextNode(txt);
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return null;

    const srcEl = node as HTMLElement;
    const rawTag = srcEl.tagName.toUpperCase();

    if (STRIP_COMPLETELY_TAGS.has(rawTag)) return null;
    if (srcEl.style?.display === 'none' || srcEl.style?.visibility === 'hidden') {
      return null;
    }

    // Recurse transparently for unknown container tags (e.g. SECTION, HEADER, MAIN, ARTICLE, CENTER, FONT)
    if (!ALLOWED_TAGS.has(rawTag)) {
      const frag = outDoc.createDocumentFragment();
      let hasChild = false;
      Array.from(srcEl.childNodes).forEach((child) => {
        const cleanChild = sanitizeNode(child, outDoc);
        if (cleanChild) {
          frag.appendChild(cleanChild);
          hasChild = true;
        }
      });
      return hasChild ? frag : null;
    }

    let targetTag = rawTag.toLowerCase();
    if (rawTag === 'H5' || rawTag === 'H6') targetTag = 'h4';
    if (rawTag === 'FIGURE') targetTag = 'div';
    if (rawTag === 'FIGCAPTION') targetTag = 'p';

    if (rawTag === 'BR' || rawTag === 'HR') {
      return outDoc.createElement(targetTag);
    }

    if (rawTag === 'IMG') {
      const rawSrc =
        srcEl.getAttribute('src') ||
        srcEl.getAttribute('data-src') ||
        '';
      const safeSrc = isSafeImageSrc(rawSrc, baseUrl);
      if (!safeSrc) return null;
      const wAttr = parseInt(srcEl.getAttribute('width') || '', 10);
      const hAttr = parseInt(srcEl.getAttribute('height') || '', 10);
      if ((wAttr > 0 && wAttr <= 16) || (hAttr > 0 && hAttr <= 16)) {
        return null;
      }
      const imgOut = outDoc.createElement('img');
      imgOut.setAttribute('src', safeSrc);
      const alt = (srcEl.getAttribute('alt') || '').trim();
      if (alt) imgOut.setAttribute('alt', alt.slice(0, 120));
      imgOut.style.maxWidth = '100%';
      imgOut.style.height = 'auto';
      imgOut.style.display = 'block';
      imgOut.style.margin = '8px 0';
      if (imageElementsToInline.length < 12 && !safeSrc.startsWith('data:')) {
        imageElementsToInline.push({ imgEl: imgOut, safeSrc });
      }
      return imgOut;
    }

    if (rawTag === 'A') {
      const safeHref = isSafeLinkHref(srcEl.getAttribute('href') || '', baseUrl);
      const childrenNodes: Node[] = [];
      Array.from(srcEl.childNodes).forEach((child) => {
        const c = sanitizeNode(child, outDoc);
        if (c) childrenNodes.push(c);
      });
      if (childrenNodes.length === 0) return null;
      if (!safeHref) {
        const span = outDoc.createElement('span');
        childrenNodes.forEach((c) => span.appendChild(c));
        return span;
      }
      const aOut = outDoc.createElement('a');
      aOut.setAttribute('href', safeHref);
      aOut.setAttribute('target', '_blank');
      aOut.setAttribute('rel', 'noopener noreferrer');
      aOut.style.color = '#1D4ED8';
      aOut.style.textDecoration = 'underline';
      childrenNodes.forEach((c) => aOut.appendChild(c));
      return aOut;
    }

    const elOut = outDoc.createElement(targetTag);

    // Copy safe inline styles only
    if (srcEl.style) {
      if (srcEl.style.color && isSafeCssColor(srcEl.style.color)) {
        elOut.style.color = srcEl.style.color;
      }
      if (
        srcEl.style.backgroundColor &&
        isSafeCssColor(srcEl.style.backgroundColor) &&
        srcEl.style.backgroundColor.toLowerCase() !== 'transparent'
      ) {
        elOut.style.backgroundColor = srcEl.style.backgroundColor;
      }
      if (
        ['left', 'center', 'right', 'justify'].includes(srcEl.style.textAlign)
      ) {
        elOut.style.textAlign = srcEl.style.textAlign;
      }
      if (srcEl.style.fontWeight === 'bold' || Number(srcEl.style.fontWeight) >= 600) {
        elOut.style.fontWeight = 'bold';
      }
      if (srcEl.style.fontStyle === 'italic') {
        elOut.style.fontStyle = 'italic';
      }
    }

    if (rawTag === 'MARK' && !elOut.style.backgroundColor) {
      elOut.style.backgroundColor = '#FEF08A';
    }

    if (rawTag === 'TD' || rawTag === 'TH') {
      const colspan = parseInt(srcEl.getAttribute('colspan') || '', 10);
      const rowspan = parseInt(srcEl.getAttribute('rowspan') || '', 10);
      if (colspan > 1 && colspan <= 20) elOut.setAttribute('colspan', String(colspan));
      if (rowspan > 1 && rowspan <= 50) elOut.setAttribute('rowspan', String(rowspan));
    }

    Array.from(srcEl.childNodes).forEach((child) => {
      const cleanChild = sanitizeNode(child, outDoc);
      if (cleanChild) elOut.appendChild(cleanChild);
    });

    // Drop completely empty inline/block noise nodes except cells
    if (
      !['TD', 'TH', 'TR', 'TABLE', 'THEAD', 'TBODY', 'TFOOT'].includes(rawTag) &&
      !elOut.querySelector('img, hr, table') &&
      !(elOut.textContent || '').trim()
    ) {
      return null;
    }

    return elOut;
  };

  const outDoc = document.implementation.createHTMLDocument('');
  const outContainer = outDoc.createElement('div');
  Array.from(workingRoot.childNodes).forEach((child) => {
    const clean = sanitizeNode(child, outDoc);
    if (clean) outContainer.appendChild(clean);
  });

  if (imageElementsToInline.length > 0) {
    onStatus?.(`Memuatkan ${imageElementsToInline.length} gambar daripada HTML...`);
    await Promise.all(
      imageElementsToInline.map(async ({ imgEl, safeSrc }) => {
        const inlined = await tryInlineImageAsDataUrl(safeSrc);
        imgEl.setAttribute('src', inlined);
      })
    );
  }

  let finalHtml = outContainer.innerHTML.trim();
  if (!finalHtml) {
    const plainFallback = (workingRoot.textContent || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (plainFallback) {
      const safeP = outDoc.createElement('p');
      safeP.textContent = plainFallback;
      finalHtml = safeP.outerHTML;
    } else {
      finalHtml = '<p></p>';
    }
  }

  return {
    title: rawTitle,
    bodyHtml: finalHtml,
    embeddedPdfUrl,
  };
}

function htmlChunkToPlainText(html: string): string {
  if (!html) return '';
  if (typeof document !== 'undefined') {
    const div = document.createElement('div');
    div.innerHTML = html;
    return (div.innerText || div.textContent || '').replace(/\s+/g, ' ').trim();
  }
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function paginateSanitizedHtmlToPdfPages(
  bodyHtml: string,
  options?: HtmlOrPdfImportOptions
): PdfPageItem[] {
  const paperSize: PaperSizeFormat = options?.paperSize || 'a4';
  const orientation = options?.orientation || 'portrait';
  const fontFamily = options?.fontFamily || 'arial';
  const fontSizePt = options?.fontSizePt || 12;
  const lineSpacing = options?.lineSpacing || '1.5';

  const dims = getPdfPaperDimensions(paperSize, orientation);
  const marginTopMm = Math.round(dims.heightMm * 0.07 * 10) / 10;
  const marginBottomMm = Math.round(dims.heightMm * 0.07 * 10) / 10;
  const marginLeftMm = Math.round(dims.widthMm * 0.085 * 10) / 10;
  const marginRightMm = Math.round(dims.widthMm * 0.085 * 10) / 10;

  const chunks = splitHtmlIntoA4PageChunks(bodyHtml, {
    paperWidthMm: dims.widthMm,
    paperHeightMm: dims.heightMm,
    marginTopMm,
    marginBottomMm,
    marginLeftMm,
    marginRightMm,
    fontFamilyCss: resolvePdfFontCss(fontFamily),
    fontSize: `${fontSizePt}pt`,
    lineHeight: lineSpacing,
  });

  const nonEmptyChunks = chunks.filter((c) => c.trim().length > 0);
  if (nonEmptyChunks.length === 0) {
    return [createBlankPdfPage(1, paperSize, orientation, '#FFFFFF')];
  }

  const ts = Date.now();
  return nonEmptyChunks.map((chunk, idx) => ({
    id: `pdf-html-page-${ts}-${idx + 1}`,
    pageNumber: idx + 1,
    bodyHtml: chunk,
    backgroundColor: '#FFFFFF',
    textBoxes: [],
    images: [],
    widthPx: dims.widthPx,
    heightPx: dims.heightPx,
    extractedText: htmlChunkToPlainText(chunk),
  }));
}

async function importPdfBytesToResult(
  bytes: Uint8Array,
  title: string,
  options?: HtmlOrPdfImportOptions
): Promise<HtmlOrPdfImportResult> {
  const safeBuffer = new Uint8Array(bytes).buffer;
  const safeFile = new File([safeBuffer], `${title || 'Dokumen_Web'}.pdf`, {
    type: 'application/pdf',
  });
  options?.onStatus?.('Membaca semua halaman PDF...');
  const { pages, orientation, sourcePdfId } = await importPdfFileToPages(safeFile);
  const work: SavedPdfWork = {
    id: `pdf-${Date.now()}`,
    type: 'pdf',
    title: title || 'Dokumen PDF Web',
    fileFormat: 'pdf',
    updatedAt: formatCurrentTimestamp(),
    paperSize: options?.paperSize || 'a4',
    orientation,
    fontFamily: options?.fontFamily || 'arial',
    fontSizePt: options?.fontSizePt || 12,
    lineSpacing: options?.lineSpacing || '1.5',
    pageColor: '#FFFFFF',
    pages,
    activePageIndex: 0,
    isBlankDocument: false,
    sourcePdfId,
  };
  return {
    work,
    sourceKind: 'pdf',
    pageCount: pages.length,
    title: work.title,
  };
}

export async function importPdfOrHtmlFromUrl(
  rawUrl: string,
  options?: HtmlOrPdfImportOptions
): Promise<HtmlOrPdfImportResult> {
  const normalizedUrl = normalizeHttpOrHttpsUrl(rawUrl);
  options?.onStatus?.('Memuat turun kandungan daripada pautan URL...');

  let response: Response;
  try {
    response = await fetchWithTimeout(normalizedUrl, 24000);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'Sambungan masa tamat semasa memuatkan URL. Sila semak sambungan internet atau gunakan "Pilih Fail HTML".'
      );
    }
    throw new Error(
      'Gagal memuatkan URL kerana pelayan luar menyekat akses silang (CORS) atau pautan tidak dapat dicapai. Muat turun fail tersebut ke peranti dan buka melalui "Pilih Fail HTML" atau Fail > Buka PDF.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Pelayan memulangkan ralat HTTP ${response.status} (${response.statusText || 'Tidak dapat diakses'}). Sila semak pautan atau muat turun fail ke peranti.`
    );
  }

  const finalUrl = response.url || normalizedUrl;
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  const looksLikePdfByHeader =
    contentType.includes('application/pdf') ||
    contentType.includes('application/x-pdf');
  const looksLikePdfByUrl = /\.pdf(?:$|[?#])/i.test(finalUrl);
  const hasPdfSignature = hasPdfMagicBytes(bytes);

  const fallbackTitle = deriveTitleFromUrl(finalUrl, 'Dokumen Web');

  if (hasPdfSignature || (looksLikePdfByHeader && bytes.length > 0)) {
    return importPdfBytesToResult(bytes, fallbackTitle, options);
  }

  if (looksLikePdfByUrl && bytes.length > 0 && !contentType.includes('text/html')) {
    try {
      return await importPdfBytesToResult(bytes, fallbackTitle, options);
    } catch {
      throw new Error(
        'Pautan kelihatan seperti fail PDF, tetapi kandungannya tidak sah atau disekat oleh pelayan luar.'
      );
    }
  }

  // Decode as HTML
  options?.onStatus?.('Menukar halaman HTML ke kanvas PDF...');
  const htmlText = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  const cleaned = await sanitizeHtmlToCleanBodyHtml(
    htmlText,
    finalUrl,
    options?.onStatus
  );

  const visibleTextCount = htmlChunkToPlainText(cleaned.bodyHtml).length;

  // If HTML page is primarily an embed/redirect wrapper to a .pdf file, try fetching that PDF
  if (cleaned.embeddedPdfUrl && visibleTextCount < 240) {
    try {
      options?.onStatus?.('Mengesan pautan PDF terbenam, memuatkan PDF...');
      const pdfRes = await fetchWithTimeout(cleaned.embeddedPdfUrl, 20000);
      if (pdfRes.ok) {
        const pdfBytes = new Uint8Array(await pdfRes.arrayBuffer());
        if (hasPdfMagicBytes(pdfBytes)) {
          const pdfTitle =
            cleaned.title ||
            deriveTitleFromUrl(cleaned.embeddedPdfUrl, fallbackTitle);
          return await importPdfBytesToResult(pdfBytes, pdfTitle, options);
        }
      }
    } catch {
      // Fall back to HTML conversion below if embedded PDF is CORS-blocked
      if (visibleTextCount < 10) {
        throw new Error(
          'Halaman ini membenamkan fail PDF yang disekat akses silang (CORS) oleh pelayan luar. Muat turun fail PDF ke peranti dan buka melalui Fail > Buka PDF.'
        );
      }
    }
  }

  const finalTitle = (cleaned.title || fallbackTitle).slice(0, 90);
  const pages = paginateSanitizedHtmlToPdfPages(cleaned.bodyHtml, options);
  const work: SavedPdfWork = {
    id: `pdf-${Date.now()}`,
    type: 'pdf',
    title: finalTitle,
    fileFormat: 'pdf',
    updatedAt: formatCurrentTimestamp(),
    paperSize: options?.paperSize || 'a4',
    orientation: options?.orientation || 'portrait',
    fontFamily: options?.fontFamily || 'arial',
    fontSizePt: options?.fontSizePt || 12,
    lineSpacing: options?.lineSpacing || '1.5',
    pageColor: '#FFFFFF',
    pages,
    activePageIndex: 0,
    isBlankDocument: false,
  };

  return {
    work,
    sourceKind: 'html',
    pageCount: pages.length,
    title: finalTitle,
  };
}

export async function importLocalHtmlFileToPdfWork(
  file: File,
  options?: HtmlOrPdfImportOptions
): Promise<HtmlOrPdfImportResult> {
  if (!file) {
    throw new Error('Tiada fail HTML dipilih.');
  }
  const lowerName = (file.name || '').toLowerCase();
  if (
    !lowerName.endsWith('.html') &&
    !lowerName.endsWith('.htm') &&
    file.type !== 'text/html'
  ) {
    throw new Error('Sila pilih fail berformat .html atau .htm sahaja.');
  }

  options?.onStatus?.(`Membaca fail ${file.name}...`);
  const rawHtml = await file.text();
  const baseTitle = file.name.replace(/\.[^/.]+$/, '').trim() || 'Dokumen HTML';
  const cleaned = await sanitizeHtmlToCleanBodyHtml(
    rawHtml,
    undefined,
    options?.onStatus
  );

  // If the local HTML file wraps a direct online .pdf URL with little body text, try fetching it
  const visibleTextCount = htmlChunkToPlainText(cleaned.bodyHtml).length;
  if (cleaned.embeddedPdfUrl && visibleTextCount < 200) {
    try {
      options?.onStatus?.('Mengesan pautan PDF dalam fail HTML, memuatkan PDF...');
      const pdfRes = await fetchWithTimeout(cleaned.embeddedPdfUrl, 20000);
      if (pdfRes.ok) {
        const pdfBytes = new Uint8Array(await pdfRes.arrayBuffer());
        if (hasPdfMagicBytes(pdfBytes)) {
          return await importPdfBytesToResult(
            pdfBytes,
            cleaned.title || baseTitle,
            options
          );
        }
      }
    } catch {
      // Fall back to HTML conversion
    }
  }

  options?.onStatus?.('Menukar kandungan HTML ke halaman kanvas PDF...');
  const finalTitle = (cleaned.title || baseTitle).slice(0, 90);
  const pages = paginateSanitizedHtmlToPdfPages(cleaned.bodyHtml, options);
  const work: SavedPdfWork = {
    id: `pdf-${Date.now()}`,
    type: 'pdf',
    title: finalTitle,
    fileFormat: 'pdf',
    updatedAt: formatCurrentTimestamp(),
    paperSize: options?.paperSize || 'a4',
    orientation: options?.orientation || 'portrait',
    fontFamily: options?.fontFamily || 'arial',
    fontSizePt: options?.fontSizePt || 12,
    lineSpacing: options?.lineSpacing || '1.5',
    pageColor: '#FFFFFF',
    pages,
    activePageIndex: 0,
    isBlankDocument: false,
  };

  return {
    work,
    sourceKind: 'html',
    pageCount: pages.length,
    title: finalTitle,
  };
}
