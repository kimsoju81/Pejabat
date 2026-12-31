import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  AlignmentType,
  BorderStyle,
  ShadingType,
  Header,
  Footer,
  PageNumber,
  PageBreak,
  PageOrientation,
  Table,
  TableRow,
  TableCell,
  WidthType,
  VerticalMergeType,
  VerticalAlign,
} from 'docx';
import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getElementIndentPx } from './richTextSelection';
import { sanitizePrintChromeText } from './printSanitizer';
import {
  SpreadsheetRow,
  SavedLembarWork,
  SavedSuratWork,
  PageMargins,
  PaperSizeFormat,
  PAPER_SIZE_OPTIONS,
  CellFormatting,
  LembarAttachedImage,
  LembarMergedCell,
  LembarSheetData,
  DEFAULT_LEMBAR_MARGINS,
  DEFAULT_SURAT_MARGINS,
} from '../types/pejabat';
import { evaluateCell, ALL_COLUMN_LETTERS } from './spreadsheet';
import {
  buildRichHtmlXlsDocument,
  buildRichWordHtmlDoc,
  hex6ToRgbTuple,
  normalizeCssColorToHex6,
  postProcessXlsxZipWithFullFidelity,
  rasterizeImageSourceToOfficeAsset,
  rasterizeShapeItemToOfficeAsset,
  rasterizeSvgElementToOfficeAsset,
  rasterizeTextArtToOfficeAsset,
  resolveOfficeFontName,
} from './officeExportHelpers';
import {
  CSS_PX_PER_MM,
  computeLembarPageBreaks,
} from './lembarPageBreaks';

export function resolveJsPdfFormat(
  paperSize: PaperSizeFormat = 'a4'
): string | [number, number] {
  const spec = PAPER_SIZE_OPTIONS.find((p) => p.id === paperSize);
  if (!spec) return 'a4';
  return [spec.widthMm, spec.heightMm];
}

/**
 * Sanitize filename for downloads
 */
export function sanitizeFileName(name: string, fallback: string): string {
  const cleaned = (name || fallback)
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '_');
  return cleaned || fallback;
}

export interface TriggerDeviceDownloadResult {
  ok: boolean;
  fileName: string;
  mimeType: string;
  byteSize: number;
  isMedianWebView?: boolean;
  error?: string;
}

/**
 * Detects Median.co (formerly GoNative.io) Android/iOS APK WebView environments.
 */
export function isMedianOrGoNativeWebView(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const w = window as unknown as Record<string, unknown>;
  return (
    /median|gonative/i.test(ua) ||
    (typeof w.median === 'object' && w.median !== null) ||
    (typeof w.gonative === 'object' && w.gonative !== null) ||
    (typeof w.gonative_file_writer_sharer === 'object' &&
      w.gonative_file_writer_sharer !== null) ||
    (typeof w.median_file_writer_sharer === 'object' &&
      w.median_file_writer_sharer !== null)
  );
}

/**
 * Ensures presentation and office filenames never carry an erroneous `.zip` suffix
 * when exported as `.ppt`, `.pptx`, or `.ppsx`.
 */
export function normalizePresentationOrOfficeFileName(
  rawFileName: string,
  rawMimeType?: string
): string {
  let clean = (rawFileName || '').trim();
  if (!clean) return clean;

  // Strip accidental trailing .zip appended after a valid presentation/office extension
  clean = clean.replace(
    /\.(pptx|ppsx|ppt|potx|pot|pps|docx|doc|xlsx|xls)\.zip$/i,
    '.$1'
  );

  const strippedMime = (rawMimeType || '').split(';')[0].trim().toLowerCase();
  if (/\.zip$/i.test(clean)) {
    if (strippedMime === 'application/vnd.ms-powerpoint') {
      clean = clean.replace(/\.zip$/i, '.ppt');
    } else if (
      strippedMime ===
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ) {
      clean = clean.replace(/\.zip$/i, '.pptx');
    } else if (
      strippedMime ===
      'application/vnd.openxmlformats-officedocument.presentationml.slideshow'
    ) {
      clean = clean.replace(/\.zip$/i, '.ppsx');
    }
  }

  return clean;
}

/**
 * Maps a filename extension and raw Blob.type to a strict, bare MIME type
 * (stripping any `;codecs=...` or `;charset=...` parameters so Android MimeTypeMap
 * and Median.co FileWriterSharer never return null or misclassify videos/files as images or .zip).
 */
export function normalizeBareMimeType(
  rawMimeType: string | undefined,
  fileName: string
): string {
  const normalizedName = normalizePresentationOrOfficeFileName(
    fileName,
    rawMimeType
  );
  const lowerName = (normalizedName || '').trim().toLowerCase();
  const extMatch = lowerName.match(/\.([a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : '';

  const extToMime: Record<string, string> = {
    mp4: 'video/mp4',
    webm: 'video/webm',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    tif: 'image/tiff',
    tiff: 'image/tiff',
    bmp: 'image/bmp',
    ico: 'image/x-icon',
    svg: 'image/svg+xml',
    eps: 'application/postscript',
    ai: 'application/postscript',
    heic: 'image/heic',
    heif: 'image/heif',
    json: 'application/json',
    layar: 'application/json',
    html: 'text/html',
    htm: 'text/html',
    csv: 'text/csv',
    txt: 'text/plain',
    pdf: 'application/pdf',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    doc: 'application/msword',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    xls: 'application/vnd.ms-excel',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ppsx: 'application/vnd.openxmlformats-officedocument.presentationml.slideshow',
    ppt: 'application/vnd.ms-powerpoint',
    pps: 'application/vnd.ms-powerpoint',
    potx: 'application/vnd.openxmlformats-officedocument.presentationml.template',
    pot: 'application/vnd.ms-powerpoint',
    odp: 'application/vnd.oasis.opendocument.presentation',
  };

  if (ext && extToMime[ext]) {
    return extToMime[ext];
  }

  const stripped = (rawMimeType || '').split(';')[0].trim().toLowerCase();
  return stripped || 'application/octet-stream';
}

interface PendingMedianDownloadMeta {
  fileName: string;
  mimeType: string;
  byteSize: number;
  blobUrl: string;
  timestamp: number;
}

const pendingMedianDownloads: PendingMedianDownloadMeta[] = [];

function resolvePendingMedianDownload(
  passedFileName: string | null | undefined,
  byteSize: number,
  passedMimeType: string | null | undefined
): { fileName: string; mimeType: string } {
  const now = Date.now();
  // Prune entries older than 120s
  for (let i = pendingMedianDownloads.length - 1; i >= 0; i--) {
    if (now - pendingMedianDownloads[i].timestamp > 120_000) {
      pendingMedianDownloads.splice(i, 1);
    }
  }

  // Match by exact byteSize first (most recent), or fallback to most recent download within 30s
  const matched =
    [...pendingMedianDownloads]
      .reverse()
      .find((item) => item.byteSize === byteSize) ||
    [...pendingMedianDownloads]
      .reverse()
      .find((item) => now - item.timestamp < 30_000);

  const effectiveMimeSeed =
    matched?.mimeType || passedMimeType || undefined;
  const rawCandidateName =
    matched?.fileName ||
    (passedFileName && passedFileName !== 'download' ? passedFileName : '') ||
    `pejabat-export-${now}`;
  const finalFileName = normalizePresentationOrOfficeFileName(
    rawCandidateName,
    effectiveMimeSeed
  );
  const finalMimeType = normalizeBareMimeType(
    effectiveMimeSeed,
    finalFileName
  );
  return { fileName: finalFileName, mimeType: finalMimeType };
}

/**
 * Hooks Median.co / GoNative's Android WebView Blob download bridge (`gonative_file_writer_sharer` / `median_file_writer_sharer`
 * and `gonativeDownloadBlobUrl`) when present so `onFileHeader` always receives the exact filename (e.g. `.mp4`, `.webm`, `.png`,
 * `.ppt`, `.pptx`, `.ppsx`, `.json`, `.html`, `.csv`) and bare MIME type without misclassifying videos as images or presentations as `.zip`.
 */
function ensureMedianBlobDownloadBridgeHooked(): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as Record<string, any>;

  for (const bridgeKey of [
    'gonative_file_writer_sharer',
    'median_file_writer_sharer',
  ]) {
    const rawBridge = w[bridgeKey];
    if (
      !rawBridge ||
      typeof rawBridge !== 'object' ||
      rawBridge.__pejabatBridgeHooked
    ) {
      continue;
    }
    try {
      const origOnFileHeader =
        typeof rawBridge.onFileHeader === 'function'
          ? rawBridge.onFileHeader.bind(rawBridge)
          : null;
      const wrappedBridge = {
        __pejabatBridgeHooked: true,
        onFileHeader(
          id: string,
          filename: string | null | undefined,
          size: number,
          mimetype: string | null | undefined
        ) {
          const resolved = resolvePendingMedianDownload(
            filename,
            size,
            mimetype
          );
          if (origOnFileHeader) {
            return origOnFileHeader(
              id,
              resolved.fileName,
              size,
              resolved.mimeType
            );
          }
        },
        onFileChunk(id: string, base64Chunk: string) {
          return rawBridge.onFileChunk(id, base64Chunk);
        },
        onFileEnd(id: string) {
          return rawBridge.onFileEnd(id);
        },
        onFileError(id: string, err: string) {
          if (typeof rawBridge.onFileError === 'function') {
            return rawBridge.onFileError(id, err);
          }
        },
      };
      w[bridgeKey] = wrappedBridge;
      if (w[bridgeKey] !== wrappedBridge && origOnFileHeader) {
        try {
          rawBridge.onFileHeader = wrappedBridge.onFileHeader;
          rawBridge.__pejabatBridgeHooked = true;
        } catch {
          // Ignore if GinJavaBridge method is read-only
        }
      }
    } catch {
      // Ignore if host object is non-configurable in this WebView build
    }
  }

  for (const fnKey of ['gonativeDownloadBlobUrl', 'medianDownloadBlobUrl']) {
    const origFn = w[fnKey];
    if (typeof origFn === 'function' && !origFn.__pejabatFnHooked) {
      const wrappedFn = function (
        url: string,
        filename?: string | null,
        ...rest: unknown[]
      ) {
        const byUrl = [...pendingMedianDownloads]
          .reverse()
          .find((item) => item.blobUrl === url);
        const rawName =
          byUrl?.fileName ||
          (filename && filename !== 'download' ? filename : undefined) ||
          pendingMedianDownloads[pendingMedianDownloads.length - 1]?.fileName;
        const effectiveName = rawName
          ? normalizePresentationOrOfficeFileName(rawName, byUrl?.mimeType)
          : rawName;
        return origFn.call(window, url, effectiveName, ...rest);
      };
      (wrappedFn as any).__pejabatFnHooked = true;
      try {
        w[fnKey] = wrappedFn;
      } catch {
        // Ignore
      }
    }
  }
}

export interface AndroidDownloadBridge {
  saveBase64File?: (
    dataUrl: string,
    fileName: string,
    mimeType: string
  ) => unknown;
}

function getAndroidDownloadBridge():
  | (AndroidDownloadBridge & {
      saveBase64File: (
        dataUrl: string,
        fileName: string,
        mimeType: string
      ) => unknown;
    })
  | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AndroidDownload?: AndroidDownloadBridge };
  const bridge = w.AndroidDownload;
  if (bridge && typeof bridge.saveBase64File === 'function') {
    return bridge as AndroidDownloadBridge & {
      saveBase64File: (
        dataUrl: string,
        fileName: string,
        mimeType: string
      ) => unknown;
    };
  }
  return null;
}

async function blobToBase64DataUrl(
  blob: Blob,
  mimeType: string
): Promise<string> {
  const cleanMime = (mimeType || blob.type || 'application/octet-stream')
    .split(';')[0]
    .trim();

  if (typeof FileReader === 'function') {
    try {
      const rawDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () =>
          reject(reader.error || new Error('Gagal membaca data fail.'));
        reader.readAsDataURL(blob);
      });
      const commaIdx = rawDataUrl.indexOf(',');
      if (commaIdx !== -1) {
        const base64Payload = rawDataUrl.slice(commaIdx + 1);
        return `data:${cleanMime};base64,${base64Payload}`;
      }
    } catch {
      // Fall through to ArrayBuffer chunked Base64 encoding
    }
  }

  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return `data:${cleanMime};base64,${window.btoa(binary)}`;
}

function dispatchBrowserBlobDownload(
  cleanBlob: Blob,
  fileName: string,
  cleanMime: string,
  revokeDelayMs: number,
  isMedian: boolean
): TriggerDeviceDownloadResult {
  try {
    ensureMedianBlobDownloadBridgeHooked();

    // Create a named File instance so Chromium / WebView BlobDataHandle carries the filename + bare MIME type
    let urlSource: Blob = cleanBlob;
    try {
      if (typeof File === 'function') {
        urlSource = new File([cleanBlob], fileName, {
          type: cleanMime,
          lastModified: Date.now(),
        });
      }
    } catch {
      urlSource = cleanBlob;
    }

    const url = URL.createObjectURL(urlSource);
    pendingMedianDownloads.push({
      fileName,
      mimeType: cleanMime,
      byteSize: cleanBlob.size,
      blobUrl: url,
      timestamp: Date.now(),
    });

    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.setAttribute('download', fileName);
    a.setAttribute('type', cleanMime);
    a.setAttribute('data-filename', fileName);
    a.setAttribute('data-mimetype', cleanMime);
    a.setAttribute('data-downloadurl', `${cleanMime}:${fileName}:${url}`);
    a.rel = 'noopener';
    // Keep offscreen rather than display:none so all Android WebView builds honor programmatic click & DOM queries
    a.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1;';
    document.body.appendChild(a);

    // Ensure bridge hook is active right before click as well
    if (isMedian) {
      ensureMedianBlobDownloadBridgeHooked();
    }

    a.click();

    // Defer BOTH DOM removal and URL.revokeObjectURL so Median.co / GoNative WebView asynchronous
    // onDownloadStart + XHR/FileReader blob streaming can inspect `a[href="blob:..."]` and read all bytes.
    const effectiveDelayMs = isMedian
      ? Math.max(60000, revokeDelayMs)
      : Math.max(15000, revokeDelayMs);

    window.setTimeout(() => {
      try {
        if (a.parentNode) {
          a.parentNode.removeChild(a);
        }
      } catch {
        // ignore
      }
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }, effectiveDelayMs);

    return {
      ok: true,
      fileName,
      mimeType: cleanMime,
      byteSize: cleanBlob.size,
      isMedianWebView: isMedian,
    };
  } catch (err) {
    return {
      ok: false,
      fileName,
      mimeType: cleanMime,
      byteSize: cleanBlob.size,
      isMedianWebView: isMedian,
      error:
        err instanceof Error && err.message
          ? err.message
          : 'Muat turun fail disekat oleh pelayar.',
    };
  }
}

/**
 * Reliable Async Browser, AndroidDownload Bridge & Median.co / WebToAPK WebView Download Trigger.
 * When `window.AndroidDownload.saveBase64File` exists, converts the Blob to a Base64 data URL and sends
 * `(dataUrl, fileName, mimeType)` directly to native Android Downloads storage.
 */
export async function triggerReliableBlobDownloadAsync(
  blob: Blob,
  rawFileName: string,
  revokeDelayMs: number = 15000
): Promise<TriggerDeviceDownloadResult> {
  const fileName = normalizePresentationOrOfficeFileName(
    rawFileName,
    blob?.type
  );
  const cleanMime = normalizeBareMimeType(blob?.type, fileName);
  const isMedian = isMedianOrGoNativeWebView();

  if (!blob || blob.size === 0) {
    return {
      ok: false,
      fileName,
      mimeType: cleanMime,
      byteSize: 0,
      isMedianWebView: isMedian,
      error: 'Fail kosong (0-bait) tidak dapat dimuat turun.',
    };
  }

  const cleanBlob =
    blob.type === cleanMime ? blob : new Blob([blob], { type: cleanMime });

  const androidBridge = getAndroidDownloadBridge();
  if (androidBridge) {
    try {
      const dataUrl = await blobToBase64DataUrl(cleanBlob, cleanMime);
      androidBridge.saveBase64File(dataUrl, fileName, cleanMime);
      return {
        ok: true,
        fileName,
        mimeType: cleanMime,
        byteSize: cleanBlob.size,
        isMedianWebView: isMedian,
      };
    } catch {
      // Fall back to standard browser download if Android bridge throws
    }
  }

  return dispatchBrowserBlobDownload(
    cleanBlob,
    fileName,
    cleanMime,
    revokeDelayMs,
    isMedian
  );
}

/**
 * Reliable Browser, AndroidDownload Bridge & Median.co / WebToAPK WebView Download Trigger.
 * - When `window.AndroidDownload.saveBase64File` exists, encodes the Blob as a Base64 data URL and sends
 *   `(dataUrl, fileName, mimeType)` directly to Android Downloads.
 * - Normalizes Blob MIME type to a clean, bare MIME string (e.g. `video/mp4`, `video/webm`, `image/png`,
 *   `application/vnd.ms-powerpoint`, `application/vnd.openxmlformats-officedocument.presentationml.presentation`,
 *   `application/vnd.openxmlformats-officedocument.presentationml.slideshow`, `application/json`, `text/html`, `text/csv`)
 *   so Android `MimeTypeMap` never fails on `;codecs=...` or `;charset=...` and never renames presentations to `.zip`.
 * - Wraps the Blob in a named `File` object before `URL.createObjectURL` so Chromium/Android WebView associates
 *   both the filename and bare MIME type with the blob handle.
 * - Keeps the temporary `<a download>` element attached to `document.body` and keeps the Object URL alive for the
 *   entire revoke window (60s in Median.co / GoNative WebView, 15s+ in standard browsers) so asynchronous native
 *   WebView `onDownloadStart` / `BlobDownloader` scripts can query `a[href="blob:..."]` and stream the full file.
 */
export function triggerReliableBlobDownload(
  blob: Blob,
  rawFileName: string,
  revokeDelayMs: number = 15000
): TriggerDeviceDownloadResult {
  const fileName = normalizePresentationOrOfficeFileName(
    rawFileName,
    blob?.type
  );
  const cleanMime = normalizeBareMimeType(blob?.type, fileName);
  const isMedian = isMedianOrGoNativeWebView();

  if (!blob || blob.size === 0) {
    return {
      ok: false,
      fileName,
      mimeType: cleanMime,
      byteSize: 0,
      isMedianWebView: isMedian,
      error: 'Fail kosong (0-bait) tidak dapat dimuat turun.',
    };
  }

  const cleanBlob =
    blob.type === cleanMime ? blob : new Blob([blob], { type: cleanMime });

  const androidBridge = getAndroidDownloadBridge();
  if (androidBridge) {
    void blobToBase64DataUrl(cleanBlob, cleanMime)
      .then((dataUrl) => {
        androidBridge.saveBase64File(dataUrl, fileName, cleanMime);
      })
      .catch(() => {
        dispatchBrowserBlobDownload(
          cleanBlob,
          fileName,
          cleanMime,
          revokeDelayMs,
          isMedian
        );
      });

    return {
      ok: true,
      fileName,
      mimeType: cleanMime,
      byteSize: cleanBlob.size,
      isMedianWebView: isMedian,
    };
  }

  return dispatchBrowserBlobDownload(
    cleanBlob,
    fileName,
    cleanMime,
    revokeDelayMs,
    isMedian
  );
}

/**
 * Generates a clean downloadable HTML document Blob for Surat ("Fail -> Simpan" dual-save flow).
 */
export function buildSuratDownloadableHtmlBlob(
  work: SavedSuratWork,
  timestamp: number = Date.now()
): { blob: Blob; fileName: string } {
  const safeSlug = sanitizeFileName(work.title, 'surat').toLowerCase();
  const fileName = `surat-${safeSlug}-${timestamp}.html`;
  const pagesHtml =
    work.pages && work.pages.length > 0
      ? work.pages.map((p) => p.bodyHtml || '').join('<hr data-page-break="true" />')
      : work.bodyHtml || '<p></p>';

  const fullHtml = work.isBlankSheet
    ? `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(work.title || 'Surat Pejabat')}</title>
  <style>
    body { font-family: ${work.fontFamily || 'serif'}; font-size: ${work.fontSize || 12}pt; color: ${work.fontColor || '#0A0A0A'}; background: ${work.pageColor || '#FFFFFF'}; margin: 20mm; line-height: ${work.lineSpacing || '1.5'}; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #0A0A0A; padding: 6px 8px; }
  </style>
</head>
<body>
${pagesHtml}
</body>
</html>`
    : `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(work.title || 'Surat Rasmi Pejabat')}</title>
  <style>
    body { font-family: ${work.fontFamily || 'serif'}; font-size: ${work.fontSize || 12}pt; color: ${work.fontColor || '#0A0A0A'}; background: ${work.pageColor || '#FFFFFF'}; margin: 20mm; line-height: ${work.lineSpacing || '1.5'}; }
    .sender { font-weight: bold; white-space: pre-line; }
    .divider { border-top: 2px solid #0A0A0A; margin: 12px 0; }
    .meta-row { display: flex; justify-content: space-between; margin-bottom: 12px; }
    .subject { font-weight: bold; text-decoration: underline; margin: 14px 0; }
    .motto { font-weight: bold; font-style: italic; margin: 18px 0; }
    .signoff { margin-top: 28px; white-space: pre-line; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #0A0A0A; padding: 6px 8px; }
  </style>
</head>
<body>
  <div class="sender">${escapeHtml(work.senderName || '')}\n${escapeHtml(work.senderAddress || '')}</div>
  <div class="divider"></div>
  <div class="meta-row">
    <div style="white-space: pre-line;"><strong>${escapeHtml(work.recipientTitle || '')}</strong>\n${escapeHtml(work.recipientAddress || '')}</div>
    <div>Tarikh: ${escapeHtml(work.dateText || '')}</div>
  </div>
  <p>${escapeHtml(work.salutation || '')}</p>
  <div class="subject">PER: ${escapeHtml(work.subject || '')}</div>
  <div class="body-content">${pagesHtml}</div>
  <div class="motto">"${escapeHtml(work.motto || '')}"</div>
  <div class="signoff">Saya yang menjalankan amanah,\n\n<strong>(${escapeHtml(work.signOffName || '')})</strong>\n${escapeHtml(work.signOffRole || '')}</div>
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  return { blob, fileName };
}

/**
 * Generates a downloadable CSV Blob for Lembar ("Fail -> Simpan" dual-save flow).
 */
export function buildLembarDownloadableCsvBlob(
  work: SavedLembarWork,
  timestamp: number = Date.now()
): { blob: Blob; fileName: string } {
  const safeSlug = sanitizeFileName(work.title, 'lembar').toLowerCase();
  const fileName = `lembar-${safeSlug}-${timestamp}.csv`;
  const activeCols = getActiveColumnsForWork(work);
  const csvLines: string[] = [];
  csvLines.push(['Baris', ...activeCols].join(','));

  for (const r of work.rows || []) {
    const cells = [
      String(r.id),
      ...activeCols.map((c) => {
        const cached =
          r[`__cached_${c}`] !== undefined ? String(r[`__cached_${c}`]) : undefined;
        const ev = evaluateCell(String(r[c] ?? ''), work.rows, new Set(), cached);
        return `"${String(ev.display ?? '').replace(/"/g, '""')}"`;
      }),
    ];
    csvLines.push(cells.join(','));
  }

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv',
  });
  return { blob, fileName };
}

/**
 * Minimal OLE2 Compound File Binary Format (CFB) stream extractor.
 * Cleanly extracts named streams (e.g. "WordDocument", "PowerPoint Document", "Pictures", "Workbook")
 * so legacy .doc / .ppt / .pot / .xls parsers do not mix raw FAT sectors or deleted edit buffers.
 */
export function parseOle2Streams(buffer: ArrayBuffer): Map<string, Uint8Array> {
  const streams = new Map<string, Uint8Array>();
  try {
    if (buffer.byteLength < 512) return streams;
    const bytes = new Uint8Array(buffer);
    if (
      bytes[0] !== 0xd0 ||
      bytes[1] !== 0xcf ||
      bytes[2] !== 0x11 ||
      bytes[3] !== 0xe0 ||
      bytes[4] !== 0xa1 ||
      bytes[5] !== 0xb1 ||
      bytes[6] !== 0x1a ||
      bytes[7] !== 0xe1
    ) {
      return streams;
    }

    const view = new DataView(buffer);
    const sectorShift = view.getUint16(30, true);
    const sectorSize = 1 << (sectorShift >= 9 && sectorShift <= 12 ? sectorShift : 9);
    const miniSectorShift = view.getUint16(32, true);
    const miniSectorSize = 1 << (miniSectorShift >= 3 && miniSectorShift <= 9 ? miniSectorShift : 6);
    const firstDirSector = view.getUint32(48, true);
    const miniStreamCutoff = view.getUint32(56, true) || 4096;
    const firstMiniFatSector = view.getUint32(60, true);
    const numDifatSectors = view.getUint32(72, true);
    const firstDifatSector = view.getUint32(68, true);

    const ENDOFCHAIN = 0xfffffffe;
    const FREESECT = 0xffffffff;

    const readSector = (secId: number): Uint8Array => {
      const start = (secId + 1) * sectorSize;
      if (start < 0 || start >= bytes.length) return new Uint8Array(0);
      return bytes.subarray(start, Math.min(bytes.length, start + sectorSize));
    };

    // 1. Collect FAT sector indices from header DIFAT[0..108] + DIFAT chain
    const fatSectorIds: number[] = [];
    for (let i = 0; i < 109; i++) {
      const sec = view.getUint32(76 + i * 4, true);
      if (sec < FREESECT - 4) fatSectorIds.push(sec);
    }

    let curDifat = firstDifatSector;
    let difatGuard = 0;
    while (curDifat < ENDOFCHAIN && difatGuard < Math.max(8, numDifatSectors + 2)) {
      difatGuard++;
      const dBytes = readSector(curDifat);
      if (dBytes.length < 4) break;
      const dView = new DataView(dBytes.buffer, dBytes.byteOffset, dBytes.byteLength);
      const entriesPerDifat = Math.floor(dBytes.length / 4) - 1;
      for (let i = 0; i < entriesPerDifat; i++) {
        const sec = dView.getUint32(i * 4, true);
        if (sec < FREESECT - 4) fatSectorIds.push(sec);
      }
      curDifat = dView.getUint32(entriesPerDifat * 4, true);
    }

    // 2. Build FAT table
    const fat: number[] = [];
    for (const fSec of fatSectorIds) {
      const fBytes = readSector(fSec);
      const fView = new DataView(fBytes.buffer, fBytes.byteOffset, fBytes.byteLength);
      for (let off = 0; off + 4 <= fBytes.length; off += 4) {
        fat.push(fView.getUint32(off, true));
      }
    }

    const readChain = (startSec: number, maxLen?: number): Uint8Array => {
      if (startSec >= ENDOFCHAIN || startSec >= fat.length) return new Uint8Array(0);
      const chunks: Uint8Array[] = [];
      let cur = startSec;
      const visited = new Set<number>();
      let total = 0;
      const maxSectors = Math.ceil(bytes.length / sectorSize) + 4;
      while (cur < ENDOFCHAIN && !visited.has(cur) && visited.size < maxSectors) {
        visited.add(cur);
        const chunk = readSector(cur);
        if (chunk.length === 0) break;
        chunks.push(chunk);
        total += chunk.length;
        if (maxLen !== undefined && total >= maxLen) break;
        cur = fat[cur] ?? ENDOFCHAIN;
      }
      const targetLen = maxLen !== undefined ? Math.min(total, maxLen) : total;
      const out = new Uint8Array(targetLen);
      let pos = 0;
      for (const ch of chunks) {
        const take = Math.min(ch.length, targetLen - pos);
        if (take <= 0) break;
        out.set(ch.subarray(0, take), pos);
        pos += take;
      }
      return out;
    };

    // 3. Read directory stream & miniFAT
    const dirBytes = readChain(firstDirSector);
    const miniFatBytes =
      firstMiniFatSector < ENDOFCHAIN ? readChain(firstMiniFatSector) : new Uint8Array(0);
    const miniFat: number[] = [];
    if (miniFatBytes.length >= 4) {
      const mView = new DataView(miniFatBytes.buffer, miniFatBytes.byteOffset, miniFatBytes.byteLength);
      for (let off = 0; off + 4 <= miniFatBytes.length; off += 4) {
        miniFat.push(mView.getUint32(off, true));
      }
    }

    interface DirEntry {
      name: string;
      type: number;
      startSector: number;
      size: number;
    }
    const entries: DirEntry[] = [];
    for (let off = 0; off + 128 <= dirBytes.length; off += 128) {
      const eView = new DataView(dirBytes.buffer, dirBytes.byteOffset + off, 128);
      const nameLen = Math.min(64, eView.getUint16(64, true));
      const objType = dirBytes[off + 66];
      if (objType === 0 || nameLen < 2) continue;
      let name = '';
      for (let n = 0; n + 2 < nameLen; n += 2) {
        const ch = eView.getUint16(n, true);
        if (ch > 0) name += String.fromCharCode(ch);
      }
      const startSector = eView.getUint32(116, true);
      const sizeLow = eView.getUint32(120, true);
      entries.push({ name, type: objType, startSector, size: sizeLow });
    }

    const rootEntry = entries.find((e) => e.type === 5) || entries[0];
    const miniStream =
      rootEntry && rootEntry.startSector < ENDOFCHAIN && rootEntry.size > 0
        ? readChain(rootEntry.startSector, rootEntry.size)
        : new Uint8Array(0);

    const readMiniChain = (startSec: number, size: number): Uint8Array => {
      if (startSec >= ENDOFCHAIN || miniStream.length === 0) return new Uint8Array(0);
      const out = new Uint8Array(size);
      let pos = 0;
      let cur = startSec;
      const visited = new Set<number>();
      while (cur < ENDOFCHAIN && pos < size && !visited.has(cur) && visited.size < miniFat.length + 2) {
        visited.add(cur);
        const start = cur * miniSectorSize;
        if (start >= miniStream.length) break;
        const slice = miniStream.subarray(start, Math.min(miniStream.length, start + miniSectorSize));
        const take = Math.min(slice.length, size - pos);
        out.set(slice.subarray(0, take), pos);
        pos += take;
        cur = miniFat[cur] ?? ENDOFCHAIN;
      }
      return out.subarray(0, pos);
    };

    for (const ent of entries) {
      if (ent.type !== 2 || ent.size <= 0) continue;
      const data =
        ent.size < miniStreamCutoff && miniStream.length > 0 && miniFat.length > 0
          ? readMiniChain(ent.startSector, ent.size)
          : readChain(ent.startSector, ent.size);
      if (data.length > 0) {
        streams.set(ent.name, data);
      }
    }
  } catch {
    // Graceful empty fallback if file is not standard OLE2
  }
  return streams;
}

export interface SuratA4PaginationOptions {
  paperWidthMm?: number;
  paperHeightMm?: number;
  marginTopMm?: number;
  marginBottomMm?: number;
  marginLeftMm?: number;
  marginRightMm?: number;
  fontFamilyCss?: string;
  fontSize?: string;
  lineHeight?: string;
  reservedHeaderFooterMm?: number;
}

/**
 * Shared A4 page chunking helper for Surat 2.0 documents & templates.
 * Uses real offscreen DOM measurement against exact A4 210x297mm (minus top/bottom margins)
 * so every sheet strictly fits within 1 physical A4 page with zero vertical overflow,
 * while keeping images, tables, and table rows intact across page boundaries.
 */
export function splitHtmlIntoA4PageChunks(
  rawHtml: string,
  options?: SuratA4PaginationOptions
): string[] {
  const cleaned = (rawHtml || '').trim();
  if (!cleaned) return ['<p></p>'];

  const explicitParts = cleaned.split(
    /<hr[^>]*data-page-break[^>]*>|<!--\s*PAGE_BREAK\s*-->/i
  );

  // DOM-accurate pagination when running in browser
  if (typeof document !== 'undefined' && document.body) {
    const paperW = options?.paperWidthMm ?? 210;
    const paperH = options?.paperHeightMm ?? 297;
    const mTop = options?.marginTopMm ?? 20;
    const mBottom = options?.marginBottomMm ?? 20;
    const mLeft = options?.marginLeftMm ?? 20;
    const mRight = options?.marginRightMm ?? 20;
    const reservedMm = options?.reservedHeaderFooterMm ?? 0;

    const pxPerMm = 96 / 25.4;
    const contentWidthPx = Math.max(240, Math.floor((paperW - mLeft - mRight) * pxPerMm));
    // Leave a 10px safety buffer so borders/subpixel rounding never push content onto a stray print page
    const maxContentHeightPx = Math.max(
      260,
      Math.floor((paperH - mTop - mBottom - reservedMm) * pxPerMm) - 10
    );

    const measureHost = document.createElement('div');
    measureHost.className = 'surat-rich-content space-y-3';
    measureHost.style.position = 'fixed';
    measureHost.style.left = '-99999px';
    measureHost.style.top = '0';
    measureHost.style.width = `${contentWidthPx}px`;
    measureHost.style.boxSizing = 'border-box';
    measureHost.style.visibility = 'hidden';
    measureHost.style.pointerEvents = 'none';
    measureHost.style.fontFamily =
      options?.fontFamilyCss || 'Georgia, "Times New Roman", serif';
    measureHost.style.fontSize = options?.fontSize || '12pt';
    measureHost.style.lineHeight = options?.lineHeight || '1.625';
    measureHost.style.wordBreak = 'normal';
    measureHost.style.overflowWrap = 'break-word';
    document.body.appendChild(measureHost);

    const pagesOut: string[] = [];

    const flushCurrentPage = () => {
      const html = measureHost.innerHTML.trim();
      if (html) {
        pagesOut.push(html);
      }
      measureHost.innerHTML = '';
    };

    const splitOversizedTable = (tableEl: HTMLTableElement) => {
      const thead = tableEl.querySelector('thead');
      const allRows = Array.from(tableEl.querySelectorAll('tbody > tr, :scope > tr'));
      if (allRows.length <= 1) {
        if (measureHost.childNodes.length > 0) flushCurrentPage();
        measureHost.appendChild(tableEl.cloneNode(true));
        flushCurrentPage();
        return;
      }

      const makeTableShell = () => {
        const clone = tableEl.cloneNode(false) as HTMLTableElement;
        if (thead) clone.appendChild(thead.cloneNode(true));
        const tbody = document.createElement('tbody');
        clone.appendChild(tbody);
        return { clone, tbody };
      };

      let { clone: curTable, tbody: curTbody } = makeTableShell();
      measureHost.appendChild(curTable);

      for (const row of allRows) {
        const rowClone = row.cloneNode(true);
        curTbody.appendChild(rowClone);
        if (measureHost.scrollHeight > maxContentHeightPx) {
          curTbody.removeChild(rowClone);
          if (curTbody.childNodes.length === 0) {
            // Current page had content before the table; move table start to fresh page
            measureHost.removeChild(curTable);
            if (measureHost.childNodes.length > 0) flushCurrentPage();
            ({ clone: curTable, tbody: curTbody } = makeTableShell());
            measureHost.appendChild(curTable);
            curTbody.appendChild(rowClone);
            if (measureHost.scrollHeight > maxContentHeightPx) {
              // Single row itself taller than page: keep it alone and flush
              flushCurrentPage();
              ({ clone: curTable, tbody: curTbody } = makeTableShell());
              measureHost.appendChild(curTable);
            }
          } else {
            flushCurrentPage();
            ({ clone: curTable, tbody: curTbody } = makeTableShell());
            measureHost.appendChild(curTable);
            curTbody.appendChild(rowClone);
          }
        }
      }

      if (curTbody.childNodes.length === 0 && curTable.parentNode === measureHost) {
        measureHost.removeChild(curTable);
      }
    };

    const splitOversizedList = (listEl: HTMLUListElement | HTMLOListElement) => {
      const items = Array.from(listEl.children).filter(
        (c) => c.tagName.toUpperCase() === 'LI'
      );
      if (items.length <= 1) {
        if (measureHost.childNodes.length > 0) flushCurrentPage();
        measureHost.appendChild(listEl.cloneNode(true));
        flushCurrentPage();
        return;
      }

      let curList = listEl.cloneNode(false) as HTMLUListElement | HTMLOListElement;
      measureHost.appendChild(curList);

      for (const li of items) {
        const liClone = li.cloneNode(true);
        curList.appendChild(liClone);
        if (measureHost.scrollHeight > maxContentHeightPx) {
          curList.removeChild(liClone);
          if (curList.childNodes.length === 0) {
            measureHost.removeChild(curList);
            if (measureHost.childNodes.length > 0) flushCurrentPage();
            curList = listEl.cloneNode(false) as HTMLUListElement | HTMLOListElement;
            measureHost.appendChild(curList);
            curList.appendChild(liClone);
          } else {
            flushCurrentPage();
            curList = listEl.cloneNode(false) as HTMLUListElement | HTMLOListElement;
            measureHost.appendChild(curList);
            curList.appendChild(liClone);
          }
        }
      }

      if (curList.childNodes.length === 0 && curList.parentNode === measureHost) {
        measureHost.removeChild(curList);
      }
    };

    const splitOversizedParagraph = (el: HTMLElement) => {
      const text = (el.textContent || '').trim();
      const sentences = text.split(/(?<=[.?!;\n])\s+/).filter(Boolean);
      if (sentences.length <= 1) {
        if (measureHost.childNodes.length > 0) flushCurrentPage();
        measureHost.appendChild(el.cloneNode(true));
        if (measureHost.scrollHeight > maxContentHeightPx) {
          flushCurrentPage();
        }
        return;
      }

      const tag = el.tagName.toLowerCase();
      const safeTag = ['p', 'div', 'blockquote'].includes(tag) ? tag : 'p';
      const makePara = (txt: string) => {
        const p = document.createElement(safeTag);
        if (el.getAttribute('style')) {
          p.setAttribute('style', el.getAttribute('style') || '');
        }
        if (el.className) p.className = el.className;
        p.textContent = txt;
        return p;
      };

      let acc = '';
      for (const sentence of sentences) {
        const candidate = acc ? `${acc} ${sentence}` : sentence;
        const testNode = makePara(candidate);
        measureHost.appendChild(testNode);
        const fits = measureHost.scrollHeight <= maxContentHeightPx;
        measureHost.removeChild(testNode);

        if (fits) {
          acc = candidate;
        } else {
          if (acc) {
            measureHost.appendChild(makePara(acc));
            flushCurrentPage();
            acc = sentence;
          } else {
            // Current page already had prior blocks; flush and retry on fresh page
            if (measureHost.childNodes.length > 0) {
              flushCurrentPage();
              acc = sentence;
            } else {
              // Single giant sentence exceeds 1 page; keep it intact and flush
              measureHost.appendChild(makePara(sentence));
              flushCurrentPage();
              acc = '';
            }
          }
        }
      }

      if (acc) {
        const tailNode = makePara(acc);
        measureHost.appendChild(tailNode);
        if (measureHost.scrollHeight > maxContentHeightPx && measureHost.childNodes.length > 1) {
          measureHost.removeChild(tailNode);
          flushCurrentPage();
          measureHost.appendChild(tailNode);
        }
      }
    };

    try {
      for (const part of explicitParts) {
        if (!part.trim()) continue;
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = part;
        const nodes = Array.from(tempDiv.childNodes);

        for (const rawNode of nodes) {
          let nodeToAdd: HTMLElement | null = null;
          if (rawNode.nodeType === Node.ELEMENT_NODE) {
            nodeToAdd = rawNode.cloneNode(true) as HTMLElement;
          } else if (rawNode.nodeType === Node.TEXT_NODE && (rawNode.textContent || '').trim()) {
            const p = document.createElement('p');
            p.textContent = rawNode.textContent || '';
            nodeToAdd = p;
          }
          if (!nodeToAdd) continue;

          measureHost.appendChild(nodeToAdd);
          if (measureHost.scrollHeight <= maxContentHeightPx) {
            continue;
          }

          // Exceeded 1 A4 page height! Remove and handle cleanly
          measureHost.removeChild(nodeToAdd);

          const tag = nodeToAdd.tagName.toUpperCase();
          const hasHadPriorContent = measureHost.childNodes.length > 0;

          // If current page already has content, first try moving the whole block cleanly to the next page
          if (hasHadPriorContent) {
            flushCurrentPage();
            measureHost.appendChild(nodeToAdd);
            if (measureHost.scrollHeight <= maxContentHeightPx) {
              continue;
            }
            // Still taller than 1 full page by itself — remove and split internally if splittable
            measureHost.removeChild(nodeToAdd);
          }

          if (tag === 'TABLE') {
            splitOversizedTable(nodeToAdd as HTMLTableElement);
          } else if (tag === 'UL' || tag === 'OL') {
            splitOversizedList(nodeToAdd as HTMLUListElement | HTMLOListElement);
          } else if (
            !nodeToAdd.querySelector('img, table, svg, figure') &&
            (nodeToAdd.textContent || '').length > 240
          ) {
            splitOversizedParagraph(nodeToAdd);
          } else {
            // Atomic media/image block larger than a page: keep intact on its own page
            measureHost.appendChild(nodeToAdd);
            flushCurrentPage();
          }
        }

        // End of explicit page-break section: flush remaining content as its own page
        flushCurrentPage();
      }
    } finally {
      if (measureHost.parentNode) {
        measureHost.parentNode.removeChild(measureHost);
      }
    }

    return pagesOut.length > 0 ? pagesOut : ['<p></p>'];
  }

  // Fallback non-DOM heuristic
  const chunks: string[] = [];
  const PAGE_CHAR_LIMIT = 2100;
  const PAGE_BLOCK_LIMIT = 22;

  for (const part of explicitParts) {
    if (!part.trim()) continue;
    const blocks = part.split(/(?=<(?:p|div|h[1-6]|table|ul|ol|blockquote)\b)/i).filter((b) => b.trim());
    let currentHtml = '';
    let currentCharCount = 0;
    let currentBlockCount = 0;

    for (const block of blocks) {
      const textLen = block.replace(/<[^>]+>/g, '').length;
      const isHeavy = /<(table|img)\b/i.test(block);
      const cost = isHeavy ? 4 : 1;
      const effLen = isHeavy ? Math.max(textLen, 480) : textLen;
      if (
        currentCharCount > 0 &&
        (currentCharCount + effLen > PAGE_CHAR_LIMIT ||
          currentBlockCount + cost > PAGE_BLOCK_LIMIT)
      ) {
        chunks.push(currentHtml);
        currentHtml = block;
        currentCharCount = effLen;
        currentBlockCount = cost;
      } else {
        currentHtml += block;
        currentCharCount += effLen;
        currentBlockCount += cost;
      }
    }
    if (currentHtml.trim()) chunks.push(currentHtml);
  }

  return chunks.length > 0 ? chunks : ['<p></p>'];
}

/**
 * Helper to get active column letters for a Lembar work (up to 52 columns A..AZ)
 */
export function getActiveColumnsForWork(work: SavedLembarWork): string[] {
  const count = Math.max(
    1,
    Math.min(ALL_COLUMN_LETTERS.length, work.columnCount || 5)
  );
  return ALL_COLUMN_LETTERS.slice(0, count);
}

/**
 * Format a JS Date object as DD/MM/YYYY (or DD/MM/YYYY HH:mm if time is present)
 */
function formatExcelDate(d: Date): string {
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = d.getHours();
  const mins = d.getMinutes();
  if (hours !== 0 || mins !== 0) {
    return `${day}/${month}/${year} ${String(hours).padStart(2, '0')}:${String(
      mins
    ).padStart(2, '0')}`;
  }
  return `${day}/${month}/${year}`;
}

/**
 * Standard 64-entry BIFF8 Indexed Color Palette (BIFF8 & OpenXML indexed="0..63")
 */
const EXCEL_INDEXED_COLORS: Record<number, string> = {
  0: '#000000',
  1: '#FFFFFF',
  2: '#FF0000',
  3: '#00FF00',
  4: '#0000FF',
  5: '#FFFF00',
  6: '#FF00FF',
  7: '#00FFFF',
  8: '#000000',
  9: '#FFFFFF',
  10: '#FF0000',
  11: '#00FF00',
  12: '#0000FF',
  13: '#FFFF00',
  14: '#FF00FF',
  15: '#00FFFF',
  16: '#800000',
  17: '#008000',
  18: '#000080',
  19: '#808000',
  20: '#800080',
  21: '#008080',
  22: '#C0C0C0',
  23: '#808080',
  24: '#9999FF',
  25: '#993366',
  26: '#FFFFCC',
  27: '#CCFFFF',
  28: '#660066',
  29: '#FF8080',
  30: '#0066CC',
  31: '#CCCCFF',
  32: '#000080',
  33: '#FF00FF',
  34: '#FFFF00',
  35: '#00FFFF',
  36: '#800080',
  37: '#800000',
  38: '#008080',
  39: '#0000FF',
  40: '#00CCFF',
  41: '#CCFFFF',
  42: '#CCFFCC',
  43: '#FFFF99',
  44: '#99CCFF',
  45: '#FF99CC',
  46: '#CC99FF',
  47: '#FFCC99',
  48: '#3366FF',
  49: '#33CCCC',
  50: '#99CC00',
  51: '#FFCC00',
  52: '#FF9900',
  53: '#FF6600',
  54: '#666699',
  55: '#969696',
  56: '#003366',
  57: '#339966',
  58: '#003300',
  59: '#333300',
  60: '#993300',
  61: '#993366',
  62: '#333399',
  63: '#333333',
};

/**
 * Default Office Theme Palette (0: lt1, 1: dk1, 2: lt2, 3: dk2, 4..9: accent1..6, 10: hlink, 11: folHlink)
 */
const DEFAULT_EXCEL_THEME_COLORS: string[] = [
  '#FFFFFF', // 0: lt1
  '#000000', // 1: dk1
  '#E7E6E6', // 2: lt2
  '#44546A', // 3: dk2
  '#4472C4', // 4: accent1
  '#ED7D31', // 5: accent2
  '#A5A5A5', // 6: accent3
  '#FFC000', // 7: accent4
  '#5B9BD5', // 8: accent5
  '#70AD47', // 9: accent6
  '#0563C1', // 10: hlink
  '#954F72', // 11: folHlink
];

function applyExcelTintToHex(hexColor: string, tint: number): string {
  const clean = hexColor.replace(/^#/, '').slice(-6);
  if (!/^[0-9A-Fa-f]{6}$/.test(clean) || !tint || Number.isNaN(tint)) {
    return `#${clean.toUpperCase()}`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);

  const adjustChannel = (c: number): number => {
    if (tint < 0) {
      return Math.max(0, Math.min(255, Math.round(c * (1 + tint))));
    }
    return Math.max(0, Math.min(255, Math.round(c * (1 - tint) + 255 * tint)));
  };

  const nr = adjustChannel(r).toString(16).padStart(2, '0');
  const ng = adjustChannel(g).toString(16).padStart(2, '0');
  const nb = adjustChannel(b).toString(16).padStart(2, '0');
  return `#${nr}${ng}${nb}`.toUpperCase();
}

function resolveExcelColorObject(
  colorObj:
    | {
        rgb?: string;
        theme?: number | string;
        indexed?: number | string;
        tint?: number | string;
      }
    | undefined,
  themePalette: string[] = DEFAULT_EXCEL_THEME_COLORS
): string | undefined {
  if (!colorObj) return undefined;
  const tintNum =
    colorObj.tint !== undefined ? parseFloat(String(colorObj.tint)) : 0;

  if (colorObj.rgb && typeof colorObj.rgb === 'string') {
    const cleanRgb = colorObj.rgb.replace(/^#/, '').trim();
    if (/^[0-9A-Fa-f]{6,8}$/.test(cleanRgb)) {
      const hex6 = `#${cleanRgb.slice(-6).toUpperCase()}`;
      return tintNum ? applyExcelTintToHex(hex6, tintNum) : hex6;
    }
  }

  if (colorObj.theme !== undefined) {
    const themeIdx = parseInt(String(colorObj.theme), 10);
    if (!Number.isNaN(themeIdx) && themeIdx >= 0) {
      const baseHex =
        themePalette[themeIdx] ||
        DEFAULT_EXCEL_THEME_COLORS[themeIdx] ||
        '#000000';
      return tintNum ? applyExcelTintToHex(baseHex, tintNum) : baseHex;
    }
  }

  if (colorObj.indexed !== undefined) {
    const idx = parseInt(String(colorObj.indexed), 10);
    if (!Number.isNaN(idx) && EXCEL_INDEXED_COLORS[idx]) {
      return EXCEL_INDEXED_COLORS[idx];
    }
  }

  return undefined;
}

function mapExcelBorderStyleToCss(
  styleName: string | undefined,
  colorHex: string | undefined
): string | undefined {
  if (!styleName || styleName === 'none') return undefined;
  const color = colorHex || '#0A0A0A';
  const s = styleName.toLowerCase();
  if (s === 'double') return `3px double ${color}`;
  if (s === 'thick') return `2.5px solid ${color}`;
  if (s === 'medium') return `2px solid ${color}`;
  if (s.includes('dash')) return `1px dashed ${color}`;
  if (s.includes('dot') || s === 'hair') return `1px dotted ${color}`;
  return `1px solid ${color}`;
}

interface XlsxSheetOpenXmlExtra {
  cellStyles: Record<string, CellFormatting>;
  rowStyles: Record<number, CellFormatting>;
  colStyles: Record<string, CellFormatting>;
  colWidths: Record<string, number>;
  rowHeights: Record<number, number>;
  merges: LembarMergedCell[];
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
  headerText?: string;
  footerText?: string;
  attachedImages: LembarAttachedImage[];
  maxStyledRowIdx: number;
  maxStyledColIdx: number;
}

function cleanExcelHeaderFooterText(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/&[LCRBUIStrikesc]/g, ' ')
    .replace(/&"[^"]*"/g, '')
    .replace(/&\d+/g, '')
    .replace(/&[PNDFTAZ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Inspects .xlsx OpenXML zip archive directly via JSZip to extract 100% accurate:
 * - Theme colors (xl/theme/theme1.xml) & Styles (xl/styles.xml: fonts, fills, borders, alignments, cellXfs)
 * - Column widths (<cols><col .../></cols>) & Row heights (<row ht="..."/>)
 * - Page margins (<pageMargins .../>) & Page setup (<pageSetup orientation="..."/>)
 * - Embedded worksheet images (xl/drawings/drawing*.xml + xl/media/*) anchored to exact cells!
 */
async function extractXlsxOpenXmlMetadata(
  buffer: ArrayBuffer
): Promise<Map<number, XlsxSheetOpenXmlExtra> | null> {
  try {
    const zip = await JSZip.loadAsync(buffer);
    const workbookXmlFile = zip.file('xl/workbook.xml');
    if (!workbookXmlFile) return null;

    const parser = new DOMParser();

    // 1. Parse Theme Colors (xl/theme/theme1.xml)
    const themePalette = [...DEFAULT_EXCEL_THEME_COLORS];
    const themeFile = zip.file('xl/theme/theme1.xml');
    if (themeFile) {
      const themeXml = await themeFile.async('string');
      const themeDoc = parser.parseFromString(themeXml, 'application/xml');
      const clrScheme =
        themeDoc.getElementsByTagName('a:clrScheme')[0] ||
        themeDoc.getElementsByTagName('clrScheme')[0];
      if (clrScheme) {
        const tagOrder = [
          'lt1',
          'dk1',
          'lt2',
          'dk2',
          'accent1',
          'accent2',
          'accent3',
          'accent4',
          'accent5',
          'accent6',
          'hlink',
          'folHlink',
        ];
        tagOrder.forEach((tagName, idx) => {
          const node =
            clrScheme.getElementsByTagName(`a:${tagName}`)[0] ||
            clrScheme.getElementsByTagName(tagName)[0];
          if (!node) return;
          const srgb =
            node.getElementsByTagName('a:srgbClr')[0] ||
            node.getElementsByTagName('srgbClr')[0];
          const sys =
            node.getElementsByTagName('a:sysClr')[0] ||
            node.getElementsByTagName('sysClr')[0];
          const val =
            srgb?.getAttribute('val') ||
            sys?.getAttribute('lastClr') ||
            sys?.getAttribute('val');
          if (val && /^[0-9A-Fa-f]{6}$/.test(val)) {
            themePalette[idx] = `#${val.toUpperCase()}`;
          }
        });
      }
    }

    const parseXmlColorNode = (el: Element | null | undefined): string | undefined => {
      if (!el) return undefined;
      return resolveExcelColorObject(
        {
          rgb: el.getAttribute('rgb') || undefined,
          theme: el.getAttribute('theme') ?? undefined,
          indexed: el.getAttribute('indexed') ?? undefined,
          tint: el.getAttribute('tint') ?? undefined,
        },
        themePalette
      );
    };

    // 2. Parse Styles (xl/styles.xml)
    const parsedFonts: Array<{
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      fontSizePt?: number;
      textColor?: string;
    }> = [];
    const parsedFills: Array<{ bgColor?: string }> = [];
    const parsedBorders: Array<{
      top?: string;
      right?: string;
      bottom?: string;
      left?: string;
    }> = [];
    const parsedCellXfs: CellFormatting[] = [];

    const stylesFile = zip.file('xl/styles.xml');
    if (stylesFile) {
      const stylesXml = await stylesFile.async('string');
      const stylesDoc = parser.parseFromString(stylesXml, 'application/xml');

      // Fonts
      const fontsRoot = stylesDoc.getElementsByTagName('fonts')[0];
      if (fontsRoot) {
        const fontNodes = Array.from(fontsRoot.getElementsByTagName('font'));
        for (const fNode of fontNodes) {
          const bNode = fNode.getElementsByTagName('b')[0];
          const iNode = fNode.getElementsByTagName('i')[0];
          const uNode = fNode.getElementsByTagName('u')[0];
          const szNode = fNode.getElementsByTagName('sz')[0];
          const colorNode = fNode.getElementsByTagName('color')[0];

          const bold =
            bNode !== undefined && bNode.getAttribute('val') !== '0' && bNode.getAttribute('val') !== 'false';
          const italic =
            iNode !== undefined && iNode.getAttribute('val') !== '0' && iNode.getAttribute('val') !== 'false';
          const underline =
            uNode !== undefined && uNode.getAttribute('val') !== 'none';
          const szVal = szNode ? parseFloat(szNode.getAttribute('val') || '') : NaN;
          const textColor = parseXmlColorNode(colorNode);

          parsedFonts.push({
            ...(bold ? { bold: true } : {}),
            ...(italic ? { italic: true } : {}),
            ...(underline ? { underline: true } : {}),
            ...(!Number.isNaN(szVal) && szVal > 0 ? { fontSizePt: szVal } : {}),
            ...(textColor ? { textColor } : {}),
          });
        }
      }

      // Fills
      const fillsRoot = stylesDoc.getElementsByTagName('fills')[0];
      if (fillsRoot) {
        const fillNodes = Array.from(fillsRoot.getElementsByTagName('fill'));
        for (const flNode of fillNodes) {
          const patNode = flNode.getElementsByTagName('patternFill')[0];
          if (!patNode) {
            parsedFills.push({});
            continue;
          }
          const patternType = (patNode.getAttribute('patternType') || 'none').toLowerCase();
          if (patternType === 'none' || patternType === 'gray125') {
            parsedFills.push({});
            continue;
          }
          const fgNode = patNode.getElementsByTagName('fgColor')[0];
          const bgNode = patNode.getElementsByTagName('bgColor')[0];
          const resolvedColor =
            parseXmlColorNode(fgNode) || parseXmlColorNode(bgNode);
          parsedFills.push(resolvedColor ? { bgColor: resolvedColor } : {});
        }
      }

      // Borders
      const bordersRoot = stylesDoc.getElementsByTagName('borders')[0];
      if (bordersRoot) {
        const borderNodes = Array.from(bordersRoot.getElementsByTagName('border'));
        for (const bNode of borderNodes) {
          const parseSide = (tag: string): string | undefined => {
            const sideEl = bNode.getElementsByTagName(tag)[0];
            if (!sideEl) return undefined;
            const styleAttr = sideEl.getAttribute('style') || undefined;
            const cEl = sideEl.getElementsByTagName('color')[0];
            const cHex = parseXmlColorNode(cEl);
            return mapExcelBorderStyleToCss(styleAttr, cHex);
          };
          parsedBorders.push({
            top: parseSide('top'),
            right: parseSide('right'),
            bottom: parseSide('bottom'),
            left: parseSide('left'),
          });
        }
      }

      const parseXfNodeList = (rootEl: Element | undefined): CellFormatting[] => {
        if (!rootEl) return [];
        const list: CellFormatting[] = [];
        const xfNodes = Array.from(rootEl.children).filter(
          (el) => el.localName === 'xf' || el.tagName === 'xf'
        );
        for (const xf of xfNodes) {
          const fmt: CellFormatting = {};
          const fontId = parseInt(xf.getAttribute('fontId') || '-1', 10);
          const fillId = parseInt(xf.getAttribute('fillId') || '-1', 10);
          const borderId = parseInt(xf.getAttribute('borderId') || '-1', 10);

          if (fontId >= 0 && parsedFonts[fontId]) {
            const f = parsedFonts[fontId];
            if (f.bold) fmt.bold = true;
            if (f.italic) fmt.italic = true;
            if (f.underline) fmt.underline = true;
            if (f.fontSizePt) fmt.fontSizePt = f.fontSizePt;
            if (f.textColor) fmt.textColor = f.textColor;
          }

          if (fillId >= 0 && parsedFills[fillId]?.bgColor) {
            fmt.bgColor = parsedFills[fillId].bgColor;
          }

          if (borderId >= 0 && parsedBorders[borderId]) {
            const bd = parsedBorders[borderId];
            if (bd.top) fmt.borderTop = bd.top;
            if (bd.right) fmt.borderRight = bd.right;
            if (bd.bottom) fmt.borderBottom = bd.bottom;
            if (bd.left) fmt.borderLeft = bd.left;
          }

          const alignNode = xf.getElementsByTagName('alignment')[0];
          if (alignNode) {
            const horiz = (alignNode.getAttribute('horizontal') || '').toLowerCase();
            if (horiz === 'center' || horiz === 'centercontinuous') {
              fmt.align = 'center';
            } else if (horiz === 'right') {
              fmt.align = 'right';
            } else if (horiz === 'left' || horiz === 'general') {
              fmt.align = 'left';
            }
            const vert = (alignNode.getAttribute('vertical') || '').toLowerCase();
            if (vert === 'top') fmt.valign = 'top';
            else if (vert === 'center') fmt.valign = 'middle';
            else if (vert === 'bottom') fmt.valign = 'bottom';

            const wrapAttr = alignNode.getAttribute('wrapText');
            if (wrapAttr === '1' || wrapAttr === 'true') {
              fmt.wrapText = true;
            }
          }

          list.push(fmt);
        }
        return list;
      };

      const cellStyleXfs = parseXfNodeList(stylesDoc.getElementsByTagName('cellStyleXfs')[0]);

      // cellXfs (with inheritance from cellStyleXfs via xfId)
      const cellXfsRoot = stylesDoc.getElementsByTagName('cellXfs')[0];
      if (cellXfsRoot) {
        const xfNodes = Array.from(cellXfsRoot.children).filter(
          (el) => el.localName === 'xf' || el.tagName === 'xf'
        );
        for (const xf of xfNodes) {
          const xfId = parseInt(xf.getAttribute('xfId') || '-1', 10);
          const baseFmt: CellFormatting =
            xfId >= 0 && cellStyleXfs[xfId] ? { ...cellStyleXfs[xfId] } : {};
          const fmt: CellFormatting = { ...baseFmt };

          const fontId = parseInt(xf.getAttribute('fontId') || '-1', 10);
          const fillId = parseInt(xf.getAttribute('fillId') || '-1', 10);
          const borderId = parseInt(xf.getAttribute('borderId') || '-1', 10);

          if (fontId >= 0 && parsedFonts[fontId]) {
            const f = parsedFonts[fontId];
            if (f.bold) fmt.bold = true;
            if (f.italic) fmt.italic = true;
            if (f.underline) fmt.underline = true;
            if (f.fontSizePt) fmt.fontSizePt = f.fontSizePt;
            if (f.textColor) fmt.textColor = f.textColor;
          }

          if (fillId >= 0 && parsedFills[fillId]?.bgColor) {
            fmt.bgColor = parsedFills[fillId].bgColor;
          }

          if (borderId >= 0 && parsedBorders[borderId]) {
            const bd = parsedBorders[borderId];
            if (bd.top) fmt.borderTop = bd.top;
            if (bd.right) fmt.borderRight = bd.right;
            if (bd.bottom) fmt.borderBottom = bd.bottom;
            if (bd.left) fmt.borderLeft = bd.left;
          }

          const alignNode = xf.getElementsByTagName('alignment')[0];
          if (alignNode) {
            const horiz = (alignNode.getAttribute('horizontal') || '').toLowerCase();
            if (horiz === 'center' || horiz === 'centercontinuous') {
              fmt.align = 'center';
            } else if (horiz === 'right') {
              fmt.align = 'right';
            } else if (horiz === 'left' || horiz === 'general') {
              fmt.align = 'left';
            }
            const vert = (alignNode.getAttribute('vertical') || '').toLowerCase();
            if (vert === 'top') fmt.valign = 'top';
            else if (vert === 'center') fmt.valign = 'middle';
            else if (vert === 'bottom') fmt.valign = 'bottom';

            const wrapAttr = alignNode.getAttribute('wrapText');
            if (wrapAttr === '1' || wrapAttr === 'true') {
              fmt.wrapText = true;
            }
          }

          parsedCellXfs.push(fmt);
        }
      }
    }

    // 3. Map workbook sheets to worksheet XML paths via xl/workbook.xml & xl/_rels/workbook.xml.rels
    const wbXml = await workbookXmlFile.async('string');
    const wbDoc = parser.parseFromString(wbXml, 'application/xml');
    const relsMap = new Map<string, string>();
    const wbRelsFile = zip.file('xl/_rels/workbook.xml.rels');
    if (wbRelsFile) {
      const wbRelsXml = await wbRelsFile.async('string');
      const wbRelsDoc = parser.parseFromString(wbRelsXml, 'application/xml');
      const relNodes = Array.from(wbRelsDoc.getElementsByTagName('Relationship'));
      for (const rel of relNodes) {
        const id = rel.getAttribute('Id');
        const target = rel.getAttribute('Target');
        if (id && target) {
          const cleanTarget = target.replace(/^\/+/, '');
          relsMap.set(
            id,
            cleanTarget.startsWith('xl/') ? cleanTarget : `xl/${cleanTarget}`
          );
        }
      }
    }

    const sheetNodes = Array.from(wbDoc.getElementsByTagName('sheet'));
    const result = new Map<number, XlsxSheetOpenXmlExtra>();

    for (let sIdx = 0; sIdx < sheetNodes.length; sIdx++) {
      const shNode = sheetNodes[sIdx];
      const rId =
        shNode.getAttribute('r:id') ||
        shNode.getAttributeNS(
          'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
          'id'
        );
      const sheetPath =
        (rId && relsMap.get(rId)) || `xl/worksheets/sheet${sIdx + 1}.xml`;
      const sheetFile = zip.file(sheetPath);
      if (!sheetFile) continue;

      const sheetXml = await sheetFile.async('string');
      const sheetDoc = parser.parseFromString(sheetXml, 'application/xml');

      const extra: XlsxSheetOpenXmlExtra = {
        cellStyles: {},
        rowStyles: {},
        colStyles: {},
        colWidths: {},
        rowHeights: {},
        merges: [],
        attachedImages: [],
        maxStyledRowIdx: 0,
        maxStyledColIdx: 0,
      };

      // 3a. Parse <cols><col min="..." max="..." width="..." style="..."/></cols>
      const colNodes = Array.from(sheetDoc.getElementsByTagName('col'));
      for (const cNode of colNodes) {
        const minC = parseInt(cNode.getAttribute('min') || '0', 10);
        const maxC = parseInt(cNode.getAttribute('max') || '0', 10);
        const widthVal = parseFloat(cNode.getAttribute('width') || '');
        const hidden = cNode.getAttribute('hidden') === '1';
        const styleIdx = parseInt(cNode.getAttribute('style') || '-1', 10);

        if (minC >= 1 && maxC >= minC) {
          for (
            let col1 = minC;
            col1 <= Math.min(maxC, ALL_COLUMN_LETTERS.length);
            col1++
          ) {
            const colLet = ALL_COLUMN_LETTERS[col1 - 1];
            if (!colLet) continue;
            if (hidden) {
              extra.colWidths[colLet] = 32;
            } else if (!Number.isNaN(widthVal) && widthVal > 0) {
              // Convert spreadsheet character width to accurate pixel width (respecting narrow & wide columns)
              const px = Math.min(520, Math.max(34, Math.round(widthVal * 7.5 + 10)));
              extra.colWidths[colLet] = px;
            }
            if (styleIdx >= 0 && parsedCellXfs[styleIdx]) {
              const st = parsedCellXfs[styleIdx];
              if (Object.keys(st).length > 0) {
                extra.colStyles[colLet] = { ...st };
              }
            }
          }
        }
      }

      // 3b. Parse <sheetData><row r="..." ht="..." s="..."><c r="A1" s="..."/></row></sheetData>
      const rowNodes = Array.from(sheetDoc.getElementsByTagName('row'));
      for (const rNode of rowNodes) {
        const rNum = parseInt(rNode.getAttribute('r') || '0', 10);
        if (rNum <= 0) continue;

        const htVal = parseFloat(rNode.getAttribute('ht') || '');
        if (!Number.isNaN(htVal) && htVal > 0) {
          // Convert points to pixels (1pt ≈ 1.333px)
          const pxHeight = Math.min(360, Math.max(20, Math.round(htVal * 1.35)));
          extra.rowHeights[rNum] = pxHeight;
        }

        const rowStyleIdx = parseInt(rNode.getAttribute('s') || '-1', 10);
        if (rowStyleIdx >= 0 && parsedCellXfs[rowStyleIdx]) {
          const rst = parsedCellXfs[rowStyleIdx];
          if (Object.keys(rst).length > 0) {
            extra.rowStyles[rNum] = { ...rst };
          }
        }

        const cNodes = Array.from(rNode.getElementsByTagName('c'));
        for (const cNode of cNodes) {
          const cellRef = cNode.getAttribute('r');
          const sAttr = cNode.getAttribute('s');
          if (!cellRef || sAttr === null) continue;
          const xfIdx = parseInt(sAttr, 10);
          if (xfIdx >= 0 && parsedCellXfs[xfIdx]) {
            const fmt = parsedCellXfs[xfIdx];
            if (Object.keys(fmt).length > 0) {
              extra.cellStyles[cellRef] = { ...fmt };
              try {
                const decoded = XLSX.utils.decode_cell(cellRef);
                if (decoded.r > extra.maxStyledRowIdx) {
                  extra.maxStyledRowIdx = decoded.r;
                }
                if (decoded.c > extra.maxStyledColIdx) {
                  extra.maxStyledColIdx = decoded.c;
                }
              } catch {
                // ignore
              }
            }
          }
        }
      }

      // 3c. Parse <mergeCells><mergeCell ref="A1:D2"/></mergeCells>
      const mergeNodes = Array.from(sheetDoc.getElementsByTagName('mergeCell'));
      for (const mNode of mergeNodes) {
        const ref = mNode.getAttribute('ref');
        if (!ref) continue;
        try {
          const rng = XLSX.utils.decode_range(ref);
          const startCol = ALL_COLUMN_LETTERS[rng.s.c];
          if (!startCol) continue;
          const rowSpan = Math.max(1, rng.e.r - rng.s.r + 1);
          const colSpan = Math.max(1, rng.e.c - rng.s.c + 1);
          if (rowSpan > 1 || colSpan > 1) {
            extra.merges.push({
              startRow: rng.s.r + 1,
              startCol,
              rowSpan,
              colSpan,
            });
            if (rng.e.r > extra.maxStyledRowIdx) extra.maxStyledRowIdx = rng.e.r;
            if (rng.e.c > extra.maxStyledColIdx) extra.maxStyledColIdx = rng.e.c;
          }
        } catch {
          // ignore
        }
      }

      // 3d. Parse <pageMargins left="..." right="..." top="..." bottom="..."/> (in inches -> mm)
      const pageMarginsNode = sheetDoc.getElementsByTagName('pageMargins')[0];
      if (pageMarginsNode) {
        const toMm = (attr: string, fallbackMm: number): number => {
          const val = parseFloat(pageMarginsNode.getAttribute(attr) || '');
          if (Number.isNaN(val) || val < 0) return fallbackMm;
          return Math.min(65, Math.max(5, Math.round(val * 25.4)));
        };
        extra.margins = {
          top: toMm('top', DEFAULT_LEMBAR_MARGINS.top),
          bottom: toMm('bottom', DEFAULT_LEMBAR_MARGINS.bottom),
          left: toMm('left', DEFAULT_LEMBAR_MARGINS.left),
          right: toMm('right', DEFAULT_LEMBAR_MARGINS.right),
        };
      }

      // 3e. Parse <pageSetup orientation="landscape|portrait"/>
      const pageSetupNode = sheetDoc.getElementsByTagName('pageSetup')[0];
      if (pageSetupNode) {
        const orient = (pageSetupNode.getAttribute('orientation') || '').toLowerCase();
        if (orient === 'landscape' || orient === 'portrait') {
          extra.orientation = orient;
        }
      }

      // 3f. Parse <headerFooter><oddHeader>...</oddHeader><oddFooter>...</oddFooter></headerFooter>
      const hfNode = sheetDoc.getElementsByTagName('headerFooter')[0];
      if (hfNode) {
        const oddH = hfNode.getElementsByTagName('oddHeader')[0]?.textContent;
        const oddF = hfNode.getElementsByTagName('oddFooter')[0]?.textContent;
        const cleanH = cleanExcelHeaderFooterText(oddH);
        const cleanF = cleanExcelHeaderFooterText(oddF);
        if (cleanH) extra.headerText = cleanH;
        if (cleanF) extra.footerText = cleanF;
      }

      // 3g. Parse Worksheet Drawings & Embedded Images (<drawing r:id="..."/>)
      const drawingNode = sheetDoc.getElementsByTagName('drawing')[0];
      if (drawingNode) {
        const drawRId =
          drawingNode.getAttribute('r:id') ||
          drawingNode.getAttributeNS(
            'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
            'id'
          );
        const sheetFileName = sheetPath.split('/').pop() || `sheet${sIdx + 1}.xml`;
        const sheetRelsPath = `xl/worksheets/_rels/${sheetFileName}.rels`;
        const sheetRelsFile = zip.file(sheetRelsPath);

        let drawingXmlPath = `xl/drawings/drawing${sIdx + 1}.xml`;
        if (sheetRelsFile && drawRId) {
          const sRelsXml = await sheetRelsFile.async('string');
          const sRelsDoc = parser.parseFromString(sRelsXml, 'application/xml');
          const rels = Array.from(sRelsDoc.getElementsByTagName('Relationship'));
          const found = rels.find((r) => r.getAttribute('Id') === drawRId);
          const target = found?.getAttribute('Target');
          if (target) {
            const clean = target.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
            drawingXmlPath = clean.startsWith('xl/') ? clean : `xl/${clean}`;
          }
        }

        const drawingFile = zip.file(drawingXmlPath);
        if (drawingFile) {
          const drawingFileName = drawingXmlPath.split('/').pop() || 'drawing1.xml';
          const drawingRelsPath = `xl/drawings/_rels/${drawingFileName}.rels`;
          const drawingRelsFile = zip.file(drawingRelsPath);
          const imgRelsMap = new Map<string, string>();

          if (drawingRelsFile) {
            const dRelsXml = await drawingRelsFile.async('string');
            const dRelsDoc = parser.parseFromString(dRelsXml, 'application/xml');
            const dRels = Array.from(dRelsDoc.getElementsByTagName('Relationship'));
            for (const r of dRels) {
              const id = r.getAttribute('Id');
              const target = r.getAttribute('Target');
              if (id && target) {
                const clean = target.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
                imgRelsMap.set(id, clean.startsWith('xl/') ? clean : `xl/${clean}`);
              }
            }
          }

          const drawingXml = await drawingFile.async('string');
          const drawingDoc = parser.parseFromString(drawingXml, 'application/xml');
          const anchors = [
            ...Array.from(drawingDoc.getElementsByTagName('xdr:twoCellAnchor')),
            ...Array.from(drawingDoc.getElementsByTagName('twoCellAnchor')),
            ...Array.from(drawingDoc.getElementsByTagName('xdr:oneCellAnchor')),
            ...Array.from(drawingDoc.getElementsByTagName('oneCellAnchor')),
            ...Array.from(drawingDoc.getElementsByTagName('xdr:absoluteAnchor')),
            ...Array.from(drawingDoc.getElementsByTagName('absoluteAnchor')),
          ];

          for (let aIdx = 0; aIdx < anchors.length; aIdx++) {
            const anchor = anchors[aIdx];
            const blip =
              anchor.getElementsByTagName('a:blip')[0] ||
              anchor.getElementsByTagName('blip')[0];
            if (!blip) continue;

            const embedId =
              blip.getAttribute('r:embed') ||
              blip.getAttributeNS(
                'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
                'embed'
              );
            if (!embedId) continue;

            const mediaPath = imgRelsMap.get(embedId);
            if (!mediaPath) continue;
            const mediaFile = zip.file(mediaPath);
            if (!mediaFile) continue;

            const extLower = (mediaPath.split('.').pop() || 'png').toLowerCase();
            const mime =
              extLower === 'jpg' || extLower === 'jpeg'
                ? 'image/jpeg'
                : extLower === 'gif'
                ? 'image/gif'
                : extLower === 'webp'
                ? 'image/webp'
                : extLower === 'svg'
                ? 'image/svg+xml'
                : 'image/png';
            const b64 = await mediaFile.async('base64');
            const dataUrl = `data:${mime};base64,${b64}`;

            const fromNode =
              anchor.getElementsByTagName('xdr:from')[0] ||
              anchor.getElementsByTagName('from')[0];
            const toNode =
              anchor.getElementsByTagName('xdr:to')[0] ||
              anchor.getElementsByTagName('to')[0];
            const extNode =
              anchor.getElementsByTagName('xdr:ext')[0] ||
              anchor.getElementsByTagName('a:ext')[0] ||
              anchor.getElementsByTagName('ext')[0];

            const getCoord = (parent: Element | undefined, tag: string): number | undefined => {
              if (!parent) return undefined;
              const el =
                parent.getElementsByTagName(`xdr:${tag}`)[0] ||
                parent.getElementsByTagName(tag)[0];
              if (!el || !el.textContent) return undefined;
              const n = parseInt(el.textContent.trim(), 10);
              return Number.isNaN(n) ? undefined : n;
            };

            const fromColIdx = getCoord(fromNode, 'col') ?? 0;
            const fromRowIdx = getCoord(fromNode, 'row') ?? 0;
            const toColIdx = getCoord(toNode, 'col') ?? fromColIdx;
            const toRowIdx = getCoord(toNode, 'row') ?? fromRowIdx;

            const startCol =
              ALL_COLUMN_LETTERS[
                Math.min(ALL_COLUMN_LETTERS.length - 1, Math.max(0, fromColIdx))
              ] || 'A';
            const endCol =
              ALL_COLUMN_LETTERS[
                Math.min(ALL_COLUMN_LETTERS.length - 1, Math.max(0, toColIdx))
              ] || startCol;
            const startRow = Math.max(1, fromRowIdx + 1);
            const endRow = Math.max(startRow, toRowIdx + 1);
            const cellKey = `${startCol}${startRow}`;

            let widthPx: number | undefined;
            let heightPx: number | undefined;
            if (extNode) {
              const cx = parseInt(extNode.getAttribute('cx') || '0', 10);
              const cy = parseInt(extNode.getAttribute('cy') || '0', 10);
              if (cx > 0) widthPx = Math.min(480, Math.max(36, Math.round(cx / 9525)));
              if (cy > 0) heightPx = Math.min(360, Math.max(28, Math.round(cy / 9525)));
            }

            if (toRowIdx > extra.maxStyledRowIdx) extra.maxStyledRowIdx = toRowIdx;
            if (toColIdx > extra.maxStyledColIdx) extra.maxStyledColIdx = toColIdx;

            const cNvPr =
              anchor.getElementsByTagName('xdr:cNvPr')[0] ||
              anchor.getElementsByTagName('cNvPr')[0];
            const imgName =
              cNvPr?.getAttribute('descr') ||
              cNvPr?.getAttribute('name') ||
              `Imej Sel ${cellKey}`;

            extra.attachedImages.push({
              id: `xlsx-img-${sIdx + 1}-${aIdx + 1}-${Date.now()}`,
              title: `${imgName} (${cellKey})`,
              dataUrl,
              cellKey,
              startRow,
              startCol,
              endRow,
              endCol,
              widthPx,
              heightPx,
            });
          }
        }
      }

      result.set(sIdx, extra);
    }

    return result;
  } catch {
    return null;
  }
}

/**
 * Build a SheetJS worksheet from a single sheet's rows, columns, merges, styles, and margins
 */
function buildSheetJsWorksheet(
  rows: SpreadsheetRow[],
  colCount: number,
  merges?: LembarMergedCell[],
  colWidths?: Record<string, number>,
  rowHeights?: Record<number, number>,
  margins?: PageMargins
): XLSX.WorkSheet {
  const cols = ALL_COLUMN_LETTERS.slice(
    0,
    Math.max(1, Math.min(ALL_COLUMN_LETTERS.length, colCount))
  );

  // Export clean matrix (AOA) so re-opening in spreadsheet viewers or Lembar 2.0 preserves exact A1 coordinates
  const aoa: Array<Array<string | number>> = rows.map((r) =>
    cols.map((c) => {
      const rawVal = String(r[c] ?? '');
      const cached =
        r[`__cached_${c}`] !== undefined
          ? String(r[`__cached_${c}`])
          : undefined;
      const evaluated = evaluateCell(rawVal, rows, new Set(), cached);
      return evaluated.numericValue !== null
        ? evaluated.numericValue
        : evaluated.display;
    })
  );

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);

  // Restore formulas on cells that start with '='
  rows.forEach((r, rIdx) => {
    cols.forEach((c, cIdx) => {
      const rawVal = String(r[c] ?? '').trim();
      if (rawVal.startsWith('=')) {
        const addr = XLSX.utils.encode_cell({ r: rIdx, c: cIdx });
        const cached =
          r[`__cached_${c}`] !== undefined
            ? String(r[`__cached_${c}`])
            : undefined;
        const ev = evaluateCell(rawVal, rows, new Set(), cached);
        worksheet[addr] = {
          t: ev.numericValue !== null ? 'n' : 's',
          f: rawVal.slice(1),
          v: ev.numericValue !== null ? ev.numericValue : ev.display,
        };
      }
    });
  });

  // Set column widths (respecting narrow and wide columns accurately)
  worksheet['!cols'] = cols.map((c) => {
    const px = colWidths?.[c];
    if (px && px >= 30) {
      return { wpx: px, wch: Math.max(4, Math.round((px - 10) / 7.5)) };
    }
    return { wch: c === 'A' ? 26 : 15 };
  });

  // Set row heights if present
  if (rowHeights && Object.keys(rowHeights).length > 0) {
    worksheet['!rows'] = rows.map((r) => {
      const hPx = rowHeights[r.id];
      if (hPx && hPx > 0) {
        return { hpx: hPx, hpt: Math.round(hPx / 1.35) };
      }
      return {};
    });
  }

  // Set page margins in inches if present
  if (margins) {
    worksheet['!margins'] = {
      left: Number((margins.left / 25.4).toFixed(2)),
      right: Number((margins.right / 25.4).toFixed(2)),
      top: Number((margins.top / 25.4).toFixed(2)),
      bottom: Number((margins.bottom / 25.4).toFixed(2)),
      header: 0.3,
      footer: 0.3,
    };
  }

  // Export merged cell ranges if present
  if (merges && merges.length > 0) {
    worksheet['!merges'] = merges
      .map((m) => {
        const sc = ALL_COLUMN_LETTERS.indexOf(m.startCol);
        const sr = m.startRow - 1;
        if (sc < 0 || sr < 0) return null;
        return {
          s: { r: sr, c: sc },
          e: {
            r: sr + Math.max(1, m.rowSpan) - 1,
            c: sc + Math.max(1, m.colSpan) - 1,
          },
        };
      })
      .filter(Boolean) as XLSX.Range[];
  }

  return worksheet;
}

/**
 * Export Lembar to full-fidelity .xlsx (OpenXML with styles, colors, borders, margins, headers/footers & embedded logos/images)
 * or rich .xls (spreadsheet-compatible HTML workbook preserving colors, borders, merges, formulas, margins & embedded logos/images).
 */
export async function downloadLembarAsExcel(
  work: SavedLembarWork,
  extension: 'xlsx' | 'xls' = 'xlsx'
): Promise<void> {
  const fileName = `${sanitizeFileName(work.title, 'Lembar_Pejabat')}.${extension}`;

  if (extension === 'xls') {
    const richXlsHtml = await buildRichHtmlXlsDocument(work);
    const xlsBlob = new Blob(['\uFEFF', richXlsHtml], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    triggerReliableBlobDownload(xlsBlob, fileName, 15000);
    return;
  }

  const workbook = XLSX.utils.book_new();

  if (work.sheets && work.sheets.length > 0) {
    const usedNames = new Set<string>();
    work.sheets.forEach((sh, idx) => {
      const ws = buildSheetJsWorksheet(
        sh.rows,
        sh.columnCount || 5,
        sh.merges,
        sh.colWidths,
        sh.rowHeights,
        sh.margins || work.margins
      );
      let safeSheetName = (sh.name || `Helaian_${idx + 1}`)
        .replace(/[\\/?*[\]:]/g, ' ')
        .trim()
        .slice(0, 31);
      if (!safeSheetName) safeSheetName = `Helaian_${idx + 1}`;
      if (usedNames.has(safeSheetName)) {
        safeSheetName = `${safeSheetName.slice(0, 27)}_${idx + 1}`;
      }
      usedNames.add(safeSheetName);
      XLSX.utils.book_append_sheet(workbook, ws, safeSheetName);
    });
  } else {
    const ws = buildSheetJsWorksheet(
      work.rows,
      work.columnCount || 5,
      work.merges,
      work.colWidths,
      work.rowHeights,
      work.margins
    );
    XLSX.utils.book_append_sheet(workbook, ws, 'Lembar_1');
  }

  const baseXlsxBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
  }) as ArrayBuffer;

  let finalXlsxBuffer: ArrayBuffer = baseXlsxBuffer;
  try {
    finalXlsxBuffer = await postProcessXlsxZipWithFullFidelity(
      baseXlsxBuffer,
      work
    );
  } catch {
    // Fallback to base workbook buffer if post-processing hits unexpected edge case
    finalXlsxBuffer = baseXlsxBuffer;
  }

  const excelMime =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  triggerReliableBlobDownload(
    new Blob([finalXlsxBuffer], { type: excelMime }),
    fileName,
    15000
  );
}

/**
 * Parse a single SheetJS WorkSheet + optional OpenXML deep metadata into full-fidelity LembarSheetData
 */
function parseSingleWorksheet(
  sheet: XLSX.WorkSheet,
  sheetName: string,
  sheetIndex: number,
  openXmlExtra?: XlsxSheetOpenXmlExtra
): LembarSheetData {
  let maxRowIdx = -1;
  let maxColIdx = -1;

  // 1. Scan all populated or styled cells in `sheet`
  const cellAddressRegex = /^[A-Z]{1,3}\d+$/;
  for (const key of Object.keys(sheet)) {
    if (key.startsWith('!')) continue;
    if (cellAddressRegex.test(key)) {
      try {
        const pos = XLSX.utils.decode_cell(key);
        const cellObj = sheet[key] as XLSX.CellObject | undefined;
        const hasVal =
          cellObj &&
          ((cellObj.v !== undefined && String(cellObj.v).trim() !== '') ||
            (cellObj.w !== undefined && String(cellObj.w).trim() !== '') ||
            (cellObj.f !== undefined && String(cellObj.f).trim() !== ''));
        const hasSheetJsStyle =
          cellObj &&
          typeof (cellObj as unknown as { s?: unknown }).s === 'object' &&
          (cellObj as unknown as { s?: unknown }).s !== null;
        if (hasVal || hasSheetJsStyle) {
          if (pos.r > maxRowIdx) maxRowIdx = pos.r;
          if (pos.c > maxColIdx) maxColIdx = pos.c;
        }
      } catch {
        // skip
      }
    }
  }

  // 2. Include OpenXML styled/bordered/image cells
  if (openXmlExtra) {
    if (openXmlExtra.maxStyledRowIdx > maxRowIdx) {
      maxRowIdx = openXmlExtra.maxStyledRowIdx;
    }
    if (openXmlExtra.maxStyledColIdx > maxColIdx) {
      maxColIdx = openXmlExtra.maxStyledColIdx;
    }
  }

  // 3. Also include merged ranges in bounding box
  const rawMerges: XLSX.Range[] = Array.isArray(sheet['!merges'])
    ? sheet['!merges']
    : [];
  for (const m of rawMerges) {
    if (m.e.r > maxRowIdx) maxRowIdx = m.e.r;
    if (m.e.c > maxColIdx) maxColIdx = m.e.c;
  }

  // 4. Fallback to !ref if sheet had no detected cells yet
  if (maxRowIdx < 0 || maxColIdx < 0) {
    if (sheet['!ref']) {
      try {
        const decoded = XLSX.utils.decode_range(sheet['!ref']);
        if (maxRowIdx < 0) maxRowIdx = decoded.e.r;
        if (maxColIdx < 0) maxColIdx = decoded.e.c;
      } catch {
        // ignore
      }
    }
  }

  if (maxRowIdx < 0) maxRowIdx = 9;
  if (maxColIdx < 0) maxColIdx = 4;

  // Preserve exact spreadsheet table dimensions (supports large multi-thousand-row sheets up to 10,000 rows & 52 cols A..AZ)
  const boundedMaxRow = Math.min(9999, Math.max(0, maxRowIdx));
  const boundedMaxCol = Math.min(
    ALL_COLUMN_LETTERS.length - 1,
    Math.max(0, maxColIdx)
  );
  let detectedColCount = boundedMaxCol + 1;

  // Check if row 0 is legacy Pejabat export ("Baris" | "Lajur A" | "Lajur B"...)
  const cellA1 = sheet['A1'] as XLSX.CellObject | undefined;
  const cellB1 = sheet['B1'] as XLSX.CellObject | undefined;
  const a1Str = String(cellA1?.w ?? cellA1?.v ?? '')
    .trim()
    .toLowerCase();
  const b1Str = String(cellB1?.w ?? cellB1?.v ?? '')
    .trim()
    .toLowerCase();
  const isLegacyPejabatFormat =
    a1Str === 'baris' && b1Str.startsWith('lajur ');

  const rowOffset = isLegacyPejabatFormat ? 1 : 0;
  const colOffset = isLegacyPejabatFormat ? 1 : 0;
  if (isLegacyPejabatFormat) {
    detectedColCount = Math.max(1, detectedColCount - 1);
  }

  const cellStyles: Record<string, CellFormatting> = {};
  const parsedRows: SpreadsheetRow[] = [];

  const extractCellTextAndFormula = (
    cell: XLSX.CellObject | undefined,
    openXmlCellStyle: CellFormatting | undefined,
    openXmlRowStyle: CellFormatting | undefined,
    openXmlColStyle: CellFormatting | undefined
  ): {
    rawValue: string;
    cachedDisplay?: string;
    formatting?: CellFormatting;
  } => {
    let formattedDisplay = '';
    if (cell) {
      if (cell.w !== undefined && String(cell.w).trim() !== '') {
        formattedDisplay = String(cell.w);
      } else if (cell.t === 'd' && cell.v instanceof Date) {
        formattedDisplay = formatExcelDate(cell.v);
      } else if (cell.v !== undefined && cell.v !== null) {
        formattedDisplay = String(cell.v);
      }
    }

    const fmt: CellFormatting = {
      ...(openXmlColStyle || {}),
      ...(openXmlRowStyle || {}),
      ...(openXmlCellStyle || {}),
    };

    // Also merge any SheetJS cell.s properties (especially for BIFF8 .xls files!)
    const anyStyle = cell
      ? (cell as unknown as { s?: Record<string, unknown> }).s
      : undefined;
    if (anyStyle && typeof anyStyle === 'object') {
      const font = anyStyle.font as Record<string, unknown> | undefined;
      const alignment = anyStyle.alignment as
        | Record<string, unknown>
        | undefined;
      const fill = anyStyle.fill as Record<string, unknown> | undefined;
      const border = anyStyle.border as Record<string, unknown> | undefined;

      if (font?.bold) fmt.bold = true;
      if (font?.italic) fmt.italic = true;
      if (font?.underline) fmt.underline = true;
      if (typeof font?.sz === 'number' && font.sz > 0 && !fmt.fontSizePt) {
        fmt.fontSizePt = font.sz;
      }
      if (!fmt.textColor && font?.color && typeof font.color === 'object') {
        const tc = resolveExcelColorObject(
          font.color as {
            rgb?: string;
            theme?: number;
            indexed?: number;
            tint?: number;
          }
        );
        if (tc) fmt.textColor = tc;
      }

      if (!fmt.align && alignment?.horizontal) {
        const h = String(alignment.horizontal).toLowerCase();
        if (h === 'center' || h === 'centercontinuous') fmt.align = 'center';
        else if (h === 'right') fmt.align = 'right';
        else if (h === 'left') fmt.align = 'left';
      }
      if (!fmt.valign && alignment?.vertical) {
        const v = String(alignment.vertical).toLowerCase();
        if (v === 'top') fmt.valign = 'top';
        else if (v === 'center') fmt.valign = 'middle';
        else if (v === 'bottom') fmt.valign = 'bottom';
      }
      if (alignment?.wrapText) {
        fmt.wrapText = true;
      }

      // Extract fill color from SheetJS cell.s (for .xls or .xlsx)
      if (!fmt.bgColor) {
        const patternType = String(
          fill?.patternType || anyStyle.patternType || 'solid'
        ).toLowerCase();
        if (patternType !== 'none' && patternType !== 'gray125') {
          const fgObj = (fill?.fgColor ||
            anyStyle.fgColor ||
            fill?.bgColor ||
            anyStyle.bgColor) as
            | {
                rgb?: string;
                theme?: number;
                indexed?: number;
                tint?: number;
              }
            | undefined;
          if (fgObj && fgObj.indexed !== 64 && fgObj.indexed !== 65) {
            const bgHex = resolveExcelColorObject(fgObj);
            // In BIFF8 .xls, SheetJS sometimes reports default unstyled fill as #000000 when patternType is missing
            const hasExplicitFill =
              fill?.patternType === 'solid' ||
              anyStyle.patternType === 'solid' ||
              fgObj.theme !== undefined ||
              (fgObj.indexed !== undefined && fgObj.indexed !== 64);
            if (
              bgHex &&
              (bgHex !== '#000000' || hasExplicitFill) &&
              bgHex !== '#FFFFFF'
            ) {
              fmt.bgColor = bgHex;
            }
          }
        }
      }

      // Extract borders from SheetJS cell.s
      if (border && typeof border === 'object') {
        const parseSjsSide = (
          sideObj: unknown
        ): string | undefined => {
          if (!sideObj || typeof sideObj !== 'object') return undefined;
          const s = sideObj as {
            style?: string;
            color?: { rgb?: string; theme?: number; indexed?: number };
          };
          const cHex = resolveExcelColorObject(s.color);
          return mapExcelBorderStyleToCss(s.style || 'thin', cHex);
        };
        if (!fmt.borderTop) fmt.borderTop = parseSjsSide(border.top);
        if (!fmt.borderRight) fmt.borderRight = parseSjsSide(border.right);
        if (!fmt.borderBottom) fmt.borderBottom = parseSjsSide(border.bottom);
        if (!fmt.borderLeft) fmt.borderLeft = parseSjsSide(border.left);
      }
    }

    // If cell has dark background color and no explicit text color, auto-contrast text to white
    if (fmt.bgColor && !fmt.textColor) {
      const hex = fmt.bgColor.replace(/^#/, '');
      if (hex.length === 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (lum < 0.42) {
          fmt.textColor = '#FFFFFF';
        }
      }
    }

    // Auto-align numbers right if no explicit alignment
    if (
      cell?.t === 'n' &&
      !fmt.align &&
      formattedDisplay.trim() !== ''
    ) {
      fmt.align = 'right';
    }

    const finalFmt = Object.keys(fmt).length > 0 ? fmt : undefined;

    if (cell?.f && String(cell.f).trim() !== '') {
      const cleanFormula = `=${String(cell.f).trim().replace(/^=/, '')}`;
      return {
        rawValue: cleanFormula,
        cachedDisplay: formattedDisplay,
        formatting: finalFmt,
      };
    }

    return {
      rawValue: formattedDisplay,
      formatting: finalFmt,
    };
  };

  for (let rIdx = rowOffset; rIdx <= boundedMaxRow; rIdx++) {
    const rowNumber = parsedRows.length + 1;
    const excelRow1 = rIdx + 1;
    const rowObj: SpreadsheetRow = {
      id: rowNumber,
      A: '',
      B: '',
      C: '',
      D: '',
      E: '',
    };

    for (let cIdx = 0; cIdx < detectedColCount; cIdx++) {
      const colLetter = ALL_COLUMN_LETTERS[cIdx];
      const origColLetter = ALL_COLUMN_LETTERS[cIdx + colOffset] || colLetter;
      const addr = XLSX.utils.encode_cell({
        r: rIdx,
        c: cIdx + colOffset,
      });
      const cell = sheet[addr] as XLSX.CellObject | undefined;
      const { rawValue, cachedDisplay, formatting } =
        extractCellTextAndFormula(
          cell,
          openXmlExtra?.cellStyles[addr],
          openXmlExtra?.rowStyles[excelRow1],
          openXmlExtra?.colStyles[origColLetter]
        );

      rowObj[colLetter] = rawValue;
      if (cachedDisplay !== undefined && cachedDisplay !== '') {
        rowObj[`__cached_${colLetter}`] = cachedDisplay;
      }
      if (formatting) {
        cellStyles[`${colLetter}${rowNumber}`] = formatting;
      }
    }

    parsedRows.push(rowObj);
  }

  // 5. Process Merged Cells (`openXmlExtra.merges` or `sheet['!merges']`)
  const merges: LembarMergedCell[] = [];
  if (!isLegacyPejabatFormat) {
    const sourceMerges: LembarMergedCell[] =
      openXmlExtra && openXmlExtra.merges.length > 0
        ? openXmlExtra.merges
        : rawMerges
            .map((m) => {
              const startColLetter = ALL_COLUMN_LETTERS[m.s.c];
              if (!startColLetter) return null;
              return {
                startRow: m.s.r + 1,
                startCol: startColLetter,
                rowSpan: Math.max(1, m.e.r - m.s.r + 1),
                colSpan: Math.max(1, m.e.c - m.s.c + 1),
              };
            })
            .filter(Boolean) as LembarMergedCell[];

    for (const m of sourceMerges) {
      const srIdx = m.startRow - 1;
      const scIdx = ALL_COLUMN_LETTERS.indexOf(m.startCol);
      if (srIdx < 0 || srIdx >= parsedRows.length || scIdx < 0 || scIdx >= detectedColCount) {
        continue;
      }
      const rowSpan = Math.min(parsedRows.length - srIdx, Math.max(1, m.rowSpan));
      const colSpan = Math.min(detectedColCount - scIdx, Math.max(1, m.colSpan));
      if (rowSpan <= 1 && colSpan <= 1) continue;

      // Ensure if top-left cell is empty but another cell inside the merge has text, move it to top-left
      const topLeftRow = parsedRows[srIdx];
      if (topLeftRow && String(topLeftRow[m.startCol] ?? '').trim() === '') {
        for (let rr = srIdx; rr < srIdx + rowSpan; rr++) {
          for (let cc = scIdx; cc < scIdx + colSpan; cc++) {
            const cLet = ALL_COLUMN_LETTERS[cc];
            const candidate = String(parsedRows[rr]?.[cLet] ?? '').trim();
            if (candidate !== '') {
              topLeftRow[m.startCol] = candidate;
              if (rr !== srIdx || cc !== scIdx) {
                parsedRows[rr][cLet] = '';
              }
              break;
            }
          }
          if (String(topLeftRow[m.startCol] ?? '').trim() !== '') break;
        }
      }

      // Also propagate border/fill from merged cells to top-left cell if top-left lacked bgColor/borders
      const tlKey = `${m.startCol}${m.startRow}`;
      const tlStyle: CellFormatting = { ...(cellStyles[tlKey] || {}) };
      const brColLetter = ALL_COLUMN_LETTERS[scIdx + colSpan - 1] || m.startCol;
      const brKey = `${brColLetter}${m.startRow + rowSpan - 1}`;
      const brStyle = cellStyles[brKey];
      if (brStyle) {
        if (!tlStyle.borderRight && brStyle.borderRight) {
          tlStyle.borderRight = brStyle.borderRight;
        }
        if (!tlStyle.borderBottom && brStyle.borderBottom) {
          tlStyle.borderBottom = brStyle.borderBottom;
        }
      }
      if (Object.keys(tlStyle).length > 0) {
        cellStyles[tlKey] = tlStyle;
      }

      merges.push({
        startRow: m.startRow,
        startCol: m.startCol,
        rowSpan,
        colSpan,
      });
    }
  }

  // Trim completely blank unstyled trailing rows (while keeping at least 1 row)
  const mergedEndRows = merges.reduce(
    (maxR, m) => Math.max(maxR, m.startRow + m.rowSpan - 1),
    0
  );
  const imageEndRows = (openXmlExtra?.attachedImages || []).reduce(
    (maxR, img) => Math.max(maxR, img.endRow || img.startRow || 0),
    0
  );
  const minRequiredRows = Math.max(1, mergedEndRows, imageEndRows);

  while (parsedRows.length > minRequiredRows) {
    const lastRow = parsedRows[parsedRows.length - 1];
    const hasAnyValueOrStyle = ALL_COLUMN_LETTERS.slice(0, detectedColCount).some(
      (col) => {
        if (String(lastRow[col] ?? '').trim() !== '') return true;
        const st = cellStyles[`${col}${lastRow.id}`];
        return Boolean(
          st?.bgColor ||
            st?.borderTop ||
            st?.borderBottom ||
            st?.borderLeft ||
            st?.borderRight
        );
      }
    );
    if (hasAnyValueOrStyle) break;
    parsedRows.pop();
  }

  // 6. Extract or compute accurate Column Widths (`colWidths`)
  const colWidths: Record<string, number> = {};
  const rawCols = sheet['!cols'] as Array<{
    wpx?: number;
    wch?: number;
    width?: number;
    hidden?: boolean;
  }> | undefined;

  // Build set of cells that start a multi-column merge so they don't artificially widen a single column
  const multiColMergedCells = new Set<string>();
  for (const m of merges) {
    if (m.colSpan > 1) {
      for (let r = m.startRow; r < m.startRow + m.rowSpan; r++) {
        const sc = ALL_COLUMN_LETTERS.indexOf(m.startCol);
        for (let c = sc; c < sc + m.colSpan; c++) {
          const cl = ALL_COLUMN_LETTERS[c];
          if (cl) multiColMergedCells.add(`${cl}${r}`);
        }
      }
    }
  }

  for (let cIdx = 0; cIdx < detectedColCount; cIdx++) {
    const colLetter = ALL_COLUMN_LETTERS[cIdx];
    const origColLetter = ALL_COLUMN_LETTERS[cIdx + colOffset] || colLetter;

    // Priority 1: Explicit OpenXML <col width="..."/>
    if (openXmlExtra?.colWidths[origColLetter]) {
      colWidths[colLetter] = openXmlExtra.colWidths[origColLetter];
      continue;
    }

    // Priority 2: Explicit SheetJS sheet['!cols']
    const colMeta = rawCols?.[cIdx + colOffset];
    if (colMeta?.hidden) {
      colWidths[colLetter] = 32;
      continue;
    }
    if (colMeta?.wpx && colMeta.wpx >= 24) {
      colWidths[colLetter] = Math.min(520, Math.max(36, Math.round(colMeta.wpx)));
      continue;
    }
    if (colMeta?.wch && colMeta.wch >= 1) {
      colWidths[colLetter] = Math.min(
        520,
        Math.max(36, Math.round(colMeta.wch * 7.5 + 10))
      );
      continue;
    }
    if (colMeta?.width && colMeta.width >= 1) {
      colWidths[colLetter] = Math.min(
        520,
        Math.max(36, Math.round(colMeta.width * 7.5 + 10))
      );
      continue;
    }

    // Priority 3: Smart content fit (ignoring multi-column merged cells!)
    let maxCharLen = 0;
    for (const r of parsedRows) {
      if (multiColMergedCells.has(`${colLetter}${r.id}`)) continue;
      const cached =
        r[`__cached_${colLetter}`] !== undefined
          ? String(r[`__cached_${colLetter}`])
          : undefined;
      const disp = cached || String(r[colLetter] ?? '');
      const longestLine = disp
        .split(/\r?\n/)
        .reduce((acc, l) => Math.max(acc, l.length), 0);
      if (longestLine > maxCharLen) maxCharLen = longestLine;
    }

    colWidths[colLetter] =
      maxCharLen === 0
        ? 84
        : Math.min(340, Math.max(52, Math.round(maxCharLen * 7.4 + 20)));
  }

  // 7. Extract or compute accurate Row Heights (`rowHeights`)
  const rowHeights: Record<number, number> = {};
  const rawRows = sheet['!rows'] as Array<{
    hpx?: number;
    hpt?: number;
    hidden?: boolean;
  }> | undefined;

  for (let i = 0; i < parsedRows.length; i++) {
    const r = parsedRows[i];
    const origExcelRow1 = i + 1 + rowOffset;

    if (openXmlExtra?.rowHeights[origExcelRow1]) {
      rowHeights[r.id] = openXmlExtra.rowHeights[origExcelRow1];
    } else {
      const rMeta = rawRows?.[i + rowOffset];
      if (rMeta?.hpx && rMeta.hpx >= 16) {
        rowHeights[r.id] = Math.min(360, Math.max(20, Math.round(rMeta.hpx)));
      } else if (rMeta?.hpt && rMeta.hpt >= 10) {
        rowHeights[r.id] = Math.min(
          360,
          Math.max(20, Math.round(rMeta.hpt * 1.35))
        );
      }
    }

    // Ensure multi-line text or large font sizes have sufficient height if not explicitly sized taller
    let maxLinesInRow = 1;
    let maxFontPtInRow = 11;
    for (let cIdx = 0; cIdx < detectedColCount; cIdx++) {
      const colLet = ALL_COLUMN_LETTERS[cIdx];
      const cellKey = `${colLet}${r.id}`;
      const st = cellStyles[cellKey];
      if (st?.fontSizePt && st.fontSizePt > maxFontPtInRow) {
        maxFontPtInRow = st.fontSizePt;
      }
      const val = String(r[colLet] ?? '');
      if (val.includes('\n')) {
        const lineCount = val.split(/\r?\n/).length;
        if (lineCount > maxLinesInRow) maxLinesInRow = lineCount;
      }
    }
    const minNeededHeight = Math.round(
      maxLinesInRow * (maxFontPtInRow * 1.45) + 12
    );
    if (!rowHeights[r.id] && (maxLinesInRow > 1 || maxFontPtInRow > 12)) {
      rowHeights[r.id] = Math.min(280, Math.max(30, minNeededHeight));
    }
  }

  // 8. Extract Page Margins & Orientation
  let margins: PageMargins | undefined = openXmlExtra?.margins;
  if (!margins && sheet['!margins']) {
    const sm = sheet['!margins'] as {
      left?: number;
      right?: number;
      top?: number;
      bottom?: number;
    };
    const conv = (v: number | undefined, fb: number) =>
      typeof v === 'number' && v >= 0
        ? Math.min(65, Math.max(5, Math.round(v * 25.4)))
        : fb;
    margins = {
      top: conv(sm.top, DEFAULT_LEMBAR_MARGINS.top),
      bottom: conv(sm.bottom, DEFAULT_LEMBAR_MARGINS.bottom),
      left: conv(sm.left, DEFAULT_LEMBAR_MARGINS.left),
      right: conv(sm.right, DEFAULT_LEMBAR_MARGINS.right),
    };
  }

  const attachedImages = openXmlExtra?.attachedImages || [];

  // Ensure single-row anchored images expand row height so image fits inside the table naturally
  for (const img of attachedImages) {
    if (
      img.startRow &&
      (!img.endRow || img.endRow === img.startRow) &&
      img.heightPx
    ) {
      const curH = rowHeights[img.startRow] || 34;
      if (img.heightPx + 8 > curH) {
        rowHeights[img.startRow] = Math.min(320, img.heightPx + 8);
      }
    }
  }

  return {
    id: `sheet-${sheetIndex + 1}-${Date.now()}`,
    name: sheetName || `Helaian ${sheetIndex + 1}`,
    rows: parsedRows,
    columnCount: detectedColCount,
    cellStyles,
    merges,
    colWidths,
    rowHeights,
    margins,
    orientation:
      openXmlExtra?.orientation ||
      (detectedColCount > 7 ? 'landscape' : 'portrait'),
    headerText: openXmlExtra?.headerText,
    footerText: openXmlExtra?.footerText,
    attachedImages,
  };
}

/**
 * Fallback parser for HTML-table disguised as .xls (extracts inline styles, colors, borders, widths, heights & images)
 */
function parseHtmlTableXlsFallback(htmlText: string): LembarSheetData[] | null {
  if (!/<table[\s>]/i.test(htmlText)) return null;
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const tables = Array.from(doc.querySelectorAll('table'));
  if (tables.length === 0) return null;

  const normalizeCssColor = (raw: string | null | undefined): string | undefined => {
    if (!raw) return undefined;
    const c = raw.trim();
    if (!c || c === 'transparent' || c === 'inherit' || c === 'initial') {
      return undefined;
    }
    return c;
  };

  return tables.map((tbl, tIdx) => {
    const trList = Array.from(tbl.querySelectorAll('tr'));
    let maxCols = 1;
    const rows: SpreadsheetRow[] = [];
    const merges: LembarMergedCell[] = [];
    const cellStyles: Record<string, CellFormatting> = {};
    const colWidths: Record<string, number> = {};
    const rowHeights: Record<number, number> = {};
    const attachedImages: LembarAttachedImage[] = [];

    // Check <col> elements for column widths
    const colEls = Array.from(tbl.querySelectorAll('col'));
    colEls.forEach((colEl, cIdx) => {
      const colLet = ALL_COLUMN_LETTERS[cIdx];
      if (!colLet) return;
      const wAttr =
        colEl.getAttribute('width') || (colEl as HTMLElement).style?.width;
      const wPx = parseFloat(wAttr || '');
      if (!Number.isNaN(wPx) && wPx > 20) {
        colWidths[colLet] = Math.min(500, Math.max(36, Math.round(wPx)));
      }
    });

    // Track occupied cells from rowSpan/colSpan
    const occupied = new Set<string>();

    trList.forEach((tr, rIdx) => {
      const cells = Array.from(tr.querySelectorAll('th, td'));
      const rowId = rIdx + 1;
      const trEl = tr as HTMLElement;
      const trHeight = parseFloat(
        tr.getAttribute('height') || trEl.style?.height || ''
      );
      if (!Number.isNaN(trHeight) && trHeight > 16) {
        rowHeights[rowId] = Math.min(340, Math.max(22, Math.round(trHeight)));
      }

      const rowObj: SpreadsheetRow = {
        id: rowId,
        A: '',
        B: '',
        C: '',
        D: '',
        E: '',
      };

      let cCursor = 0;
      cells.forEach((cell) => {
        while (
          cCursor < ALL_COLUMN_LETTERS.length &&
          occupied.has(`${ALL_COLUMN_LETTERS[cCursor]}${rowId}`)
        ) {
          cCursor++;
        }
        if (cCursor >= ALL_COLUMN_LETTERS.length) return;
        const colLetter = ALL_COLUMN_LETTERS[cCursor];
        const cellKey = `${colLetter}${rowId}`;
        const htmlCell = cell as HTMLElement;

        const txt = (cell.textContent || '').replace(/\r?\n/g, '\n').trim();
        rowObj[colLetter] = txt;

        // Check for <img> inside cell
        const imgs = Array.from(cell.querySelectorAll('img'));
        imgs.forEach((imgEl, iIdx) => {
          const src = imgEl.getAttribute('src');
          if (src) {
            const w = parseInt(imgEl.getAttribute('width') || '0', 10);
            const h = parseInt(imgEl.getAttribute('height') || '0', 10);
            attachedImages.push({
              id: `xls-html-img-${tIdx + 1}-${rowId}-${cCursor}-${iIdx}`,
              title: imgEl.getAttribute('alt') || `Imej Sel ${cellKey}`,
              dataUrl: src,
              cellKey,
              startRow: rowId,
              startCol: colLetter,
              endRow: rowId,
              endCol: colLetter,
              widthPx: w > 0 ? w : undefined,
              heightPx: h > 0 ? h : undefined,
            });
          }
        });

        // Extract inline style & attributes
        const fmt: CellFormatting = {};
        if (cell.tagName.toLowerCase() === 'th') fmt.bold = true;
        const styleObj = htmlCell.style;
        if (
          styleObj?.fontWeight === 'bold' ||
          parseInt(styleObj?.fontWeight || '0', 10) >= 600 ||
          cell.querySelector('b, strong')
        ) {
          fmt.bold = true;
        }
        if (styleObj?.fontStyle === 'italic' || cell.querySelector('i, em')) {
          fmt.italic = true;
        }
        if (
          styleObj?.textDecoration?.includes('underline') ||
          cell.querySelector('u')
        ) {
          fmt.underline = true;
        }

        const bg =
          normalizeCssColor(styleObj?.backgroundColor) ||
          normalizeCssColor(cell.getAttribute('bgcolor')) ||
          normalizeCssColor(trEl.style?.backgroundColor) ||
          normalizeCssColor(tr.getAttribute('bgcolor'));
        if (bg) fmt.bgColor = bg;

        const fg =
          normalizeCssColor(styleObj?.color) ||
          normalizeCssColor(
            cell.querySelector('font')?.getAttribute('color')
          );
        if (fg) fmt.textColor = fg;

        const alignAttr = (
          styleObj?.textAlign ||
          cell.getAttribute('align') ||
          ''
        ).toLowerCase();
        if (alignAttr === 'center' || alignAttr === ' right' || alignAttr === 'right' || alignAttr === 'left') {
          fmt.align = alignAttr.trim() as 'left' | 'center' | 'right';
        }

        const valignAttr = (
          styleObj?.verticalAlign ||
          cell.getAttribute('valign') ||
          ''
        ).toLowerCase();
        if (valignAttr === 'top') fmt.valign = 'top';
        else if (valignAttr === 'middle' || valignAttr === 'center') fmt.valign = 'middle';
        else if (valignAttr === 'bottom') fmt.valign = 'bottom';

        if (styleObj?.border || styleObj?.borderTop || tbl.getAttribute('border')) {
          const bStr = styleObj?.border || '1px solid #0A0A0A';
          fmt.borderTop = styleObj?.borderTop || bStr;
          fmt.borderRight = styleObj?.borderRight || bStr;
          fmt.borderBottom = styleObj?.borderBottom || bStr;
          fmt.borderLeft = styleObj?.borderLeft || bStr;
        }

        if (Object.keys(fmt).length > 0) {
          cellStyles[cellKey] = fmt;
        }

        const colspan = parseInt(cell.getAttribute('colspan') || '1', 10) || 1;
        const rowspan = parseInt(cell.getAttribute('rowspan') || '1', 10) || 1;

        if (colspan === 1 && !colWidths[colLetter]) {
          const cellW = parseFloat(
            cell.getAttribute('width') || styleObj?.width || ''
          );
          if (!Number.isNaN(cellW) && cellW > 20) {
            colWidths[colLetter] = Math.min(500, Math.max(36, Math.round(cellW)));
          }
        }

        if (colspan > 1 || rowspan > 1) {
          merges.push({
            startRow: rowId,
            startCol: colLetter,
            rowSpan: rowspan,
            colSpan: colspan,
          });
          for (let rr = 0; rr < rowspan; rr++) {
            for (let cc = 0; cc < colspan; cc++) {
              if (rr === 0 && cc === 0) continue;
              const covCol = ALL_COLUMN_LETTERS[cCursor + cc];
              if (covCol) occupied.add(`${covCol}${rowId + rr}`);
            }
          }
        }
        cCursor += Math.max(1, colspan);
      });
      if (cCursor > maxCols) {
        maxCols = Math.min(ALL_COLUMN_LETTERS.length, cCursor);
      }
      rows.push(rowObj);
    });

    return {
      id: `sheet-html-${tIdx + 1}`,
      name: `Jadual ${tIdx + 1}`,
      rows,
      columnCount: Math.max(1, maxCols),
      cellStyles,
      merges,
      colWidths,
      rowHeights,
      attachedImages,
    };
  });
}

/**
 * Fallback parser for SpreadsheetML 2003 XML disguised as .xls (<?mso-application progid="Excel.Sheet"?>)
 */
function parseSpreadsheetMl2003XlsFallback(xmlText: string): LembarSheetData[] | null {
  if (!/<Workbook[\s>]/i.test(xmlText) || !/<Worksheet[\s>]/i.test(xmlText)) {
    return null;
  }
  try {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    const styleMap = new Map<string, CellFormatting>();

    const styleNodes = Array.from(doc.getElementsByTagName('Style'));
    for (const sNode of styleNodes) {
      const id =
        sNode.getAttribute('ss:ID') || sNode.getAttribute('ID') || '';
      if (!id) continue;
      const fmt: CellFormatting = {};
      const fontEl = sNode.getElementsByTagName('Font')[0];
      if (fontEl) {
        if (fontEl.getAttribute('ss:Bold') === '1' || fontEl.getAttribute('Bold') === '1') fmt.bold = true;
        if (fontEl.getAttribute('ss:Italic') === '1' || fontEl.getAttribute('Italic') === '1') fmt.italic = true;
        if (fontEl.getAttribute('ss:Underline')) fmt.underline = true;
        const sz = parseFloat(fontEl.getAttribute('ss:Size') || fontEl.getAttribute('Size') || '');
        if (!Number.isNaN(sz) && sz > 0) fmt.fontSizePt = sz;
        const fColor = fontEl.getAttribute('ss:Color') || fontEl.getAttribute('Color');
        if (fColor && fColor !== 'Automatic') fmt.textColor = fColor;
      }
      const intEl = sNode.getElementsByTagName('Interior')[0];
      if (intEl) {
        const bg = intEl.getAttribute('ss:Color') || intEl.getAttribute('Color');
        const pat = (intEl.getAttribute('ss:Pattern') || intEl.getAttribute('Pattern') || '').toLowerCase();
        if (bg && (!pat || pat === 'solid')) fmt.bgColor = bg;
      }
      const alignEl = sNode.getElementsByTagName('Alignment')[0];
      if (alignEl) {
        const h = (alignEl.getAttribute('ss:Horizontal') || alignEl.getAttribute('Horizontal') || '').toLowerCase();
        if (h === 'center') fmt.align = 'center';
        else if (h === 'right') fmt.align = 'right';
        else if (h === 'left') fmt.align = 'left';
        const v = (alignEl.getAttribute('ss:Vertical') || alignEl.getAttribute('Vertical') || '').toLowerCase();
        if (v === 'top') fmt.valign = 'top';
        else if (v === 'center') fmt.valign = 'middle';
        else if (v === 'bottom') fmt.valign = 'bottom';
        if ((alignEl.getAttribute('ss:WrapText') || alignEl.getAttribute('WrapText')) === '1') {
          fmt.wrapText = true;
        }
      }
      const bEls = Array.from(sNode.getElementsByTagName('Border'));
      for (const bEl of bEls) {
        const pos = (bEl.getAttribute('ss:Position') || bEl.getAttribute('Position') || '').toLowerCase();
        const lineStyle = bEl.getAttribute('ss:LineStyle') || bEl.getAttribute('LineStyle') || 'Continuous';
        const weight = parseInt(bEl.getAttribute('ss:Weight') || bEl.getAttribute('Weight') || '1', 10);
        const clr = bEl.getAttribute('ss:Color') || bEl.getAttribute('Color') || '#0A0A0A';
        if (lineStyle === 'None') continue;
        const css = `${weight >= 3 ? '2.5px' : weight >= 2 ? '2px' : '1px'} ${
          lineStyle === 'Dot' ? 'dotted' : lineStyle === 'Dash' ? 'dashed' : lineStyle === 'Double' ? 'double' : 'solid'
        } ${clr}`;
        if (pos === 'top') fmt.borderTop = css;
        else if (pos === 'right') fmt.borderRight = css;
        else if (pos === 'bottom') fmt.borderBottom = css;
        else if (pos === 'left') fmt.borderLeft = css;
      }
      if (Object.keys(fmt).length > 0) styleMap.set(id, fmt);
    }

    const wsNodes = Array.from(doc.getElementsByTagName('Worksheet'));
    const sheets: LembarSheetData[] = [];

    wsNodes.forEach((wsNode, sIdx) => {
      const sheetName =
        wsNode.getAttribute('ss:Name') || wsNode.getAttribute('Name') || `Helaian ${sIdx + 1}`;
      const tbl = wsNode.getElementsByTagName('Table')[0];
      if (!tbl) return;

      const colWidths: Record<string, number> = {};
      const colEls = Array.from(tbl.children).filter((c) => c.localName === 'Column');
      let colIdx = 0;
      for (const colEl of colEls) {
        const explicitIdx = parseInt(colEl.getAttribute('ss:Index') || colEl.getAttribute('Index') || '0', 10);
        if (explicitIdx > 0) colIdx = explicitIdx - 1;
        const span = parseInt(colEl.getAttribute('ss:Span') || colEl.getAttribute('Span') || '0', 10);
        const wPt = parseFloat(colEl.getAttribute('ss:Width') || colEl.getAttribute('Width') || '0');
        for (let s = 0; s <= span; s++) {
          const lettr = ALL_COLUMN_LETTERS[colIdx];
          if (lettr && wPt > 0) {
            colWidths[lettr] = Math.min(520, Math.max(36, Math.round(wPt * 1.33)));
          }
          colIdx++;
        }
      }

      const rows: SpreadsheetRow[] = [];
      const rowHeights: Record<number, number> = {};
      const cellStyles: Record<string, CellFormatting> = {};
      const merges: LembarMergedCell[] = [];
      let maxColUsed = 5;

      const rowEls = Array.from(tbl.children).filter((c) => c.localName === 'Row');
      let rowCursor = 1;
      for (const rEl of rowEls) {
        const rIdxAttr = parseInt(rEl.getAttribute('ss:Index') || rEl.getAttribute('Index') || '0', 10);
        while (rIdxAttr > rowCursor && rows.length < 250) {
          rows.push({ id: rowCursor, A: '', B: '', C: '', D: '', E: '' });
          rowCursor++;
        }
        const rowId = rowCursor;
        const hPt = parseFloat(rEl.getAttribute('ss:Height') || rEl.getAttribute('Height') || '0');
        if (hPt > 0) rowHeights[rowId] = Math.min(340, Math.max(20, Math.round(hPt * 1.33)));

        const rowStyleId = rEl.getAttribute('ss:StyleID') || rEl.getAttribute('StyleID');
        const rowObj: SpreadsheetRow = { id: rowId, A: '', B: '', C: '', D: '', E: '' };

        const cellEls = Array.from(rEl.children).filter((c) => c.localName === 'Cell');
        let cCursor = 0;
        for (const cEl of cellEls) {
          const cIdxAttr = parseInt(cEl.getAttribute('ss:Index') || cEl.getAttribute('Index') || '0', 10);
          if (cIdxAttr > 0) cCursor = cIdxAttr - 1;
          const colLet = ALL_COLUMN_LETTERS[cCursor];
          if (!colLet) {
            cCursor++;
            continue;
          }
          const cellKey = `${colLet}${rowId}`;
          const dataEl = cEl.getElementsByTagName('Data')[0];
          const formula = cEl.getAttribute('ss:Formula') || cEl.getAttribute('Formula');
          const dataVal = (dataEl?.textContent || '').trim();
          if (formula && formula.startsWith('=')) {
            rowObj[colLet] = formula;
            if (dataVal) rowObj[`__cached_${colLet}`] = dataVal;
          } else {
            rowObj[colLet] = dataVal;
          }

          const sId = cEl.getAttribute('ss:StyleID') || cEl.getAttribute('StyleID') || rowStyleId;
          if (sId && styleMap.get(sId)) {
            cellStyles[cellKey] = { ...styleMap.get(sId)! };
          }

          const mergeAcross = parseInt(cEl.getAttribute('ss:MergeAcross') || cEl.getAttribute('MergeAcross') || '0', 10);
          const mergeDown = parseInt(cEl.getAttribute('ss:MergeDown') || cEl.getAttribute('MergeDown') || '0', 10);
          if (mergeAcross > 0 || mergeDown > 0) {
            merges.push({
              startRow: rowId,
              startCol: colLet,
              rowSpan: mergeDown + 1,
              colSpan: mergeAcross + 1,
            });
          }

          cCursor += Math.max(1, mergeAcross + 1);
          if (cCursor > maxColUsed) maxColUsed = Math.min(ALL_COLUMN_LETTERS.length, cCursor);
        }

        rows.push(rowObj);
        rowCursor++;
      }

      if (rows.length > 0) {
        sheets.push({
          id: `sheet-xml2003-${sIdx + 1}`,
          name: sheetName,
          rows,
          columnCount: maxColUsed,
          cellStyles,
          merges,
          colWidths,
          rowHeights,
          attachedImages: [],
        });
      }
    });

    return sheets.length > 0 ? sheets : null;
  } catch {
    return null;
  }
}

/**
 * Parse an uploaded .xls, .xlsx, .xlsm, .xlsb, or .csv file into full multi-sheet Lembar data
 */
export async function parseExcelFileToRows(
  file: File
): Promise<{
  title: string;
  format: 'xlsx' | 'xls';
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles: Record<string, CellFormatting>;
  merges: LembarMergedCell[];
  colWidths: Record<string, number>;
  rowHeights: Record<number, number>;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
  headerText?: string;
  footerText?: string;
  attachedImages: LembarAttachedImage[];
  sheets: LembarSheetData[];
}> {
  const buffer = await file.arrayBuffer();
  const ext = file.name.toLowerCase().endsWith('.xls') ? 'xls' : 'xlsx';
  const cleanTitle =
    file.name.replace(/\.(xlsx|xls|xlsm|xlsb|csv)$/i, '') || 'Lembar Diimport';

  let parsedSheets: LembarSheetData[] = [];

  // Preserve full styling/colors/logos when re-opening an HTML-based .xls workbook
  if (ext === 'xls') {
    const headBytes = new Uint8Array(buffer.slice(0, Math.min(buffer.byteLength, 2048)));
    const headText = new TextDecoder('utf-8', { fatal: false }).decode(headBytes);
    if (
      /Pejabat-XLS-HTML|urn:schemas-microsoft-com:office:excel|<table[\s>]/i.test(
        headText
      ) &&
      /<html|<table/i.test(headText)
    ) {
      const fullHtmlText = new TextDecoder('utf-8', { fatal: false }).decode(
        new Uint8Array(buffer)
      );
      const htmlSheets = parseHtmlTableXlsFallback(fullHtmlText);
      if (htmlSheets && htmlSheets.length > 0) {
        parsedSheets = htmlSheets;
      }
    }
  }

  // Deep OpenXML inspection for .xlsx/.xlsm files (extracts exact colors, borders, column widths, row heights, margins & images)
  const openXmlMap =
    parsedSheets.length === 0 ? await extractXlsxOpenXmlMetadata(buffer) : null;

  if (parsedSheets.length === 0) try {
    const workbook = XLSX.read(buffer, {
      type: 'array',
      cellFormula: true,
      cellNF: true,
      cellStyles: true,
      cellDates: true,
      WTF: false,
    });

    if (workbook.SheetNames && workbook.SheetNames.length > 0) {
      parsedSheets = workbook.SheetNames.map((sheetName, idx) => {
        const ws = workbook.Sheets[sheetName];
        const extra = openXmlMap?.get(idx);
        return parseSingleWorksheet(ws || {}, sheetName, idx, extra);
      });

      // Filter out completely empty trailing sheets if there is at least one populated sheet
      const nonEmptySheets = parsedSheets.filter(
        (sh) =>
          (sh.attachedImages && sh.attachedImages.length > 0) ||
          sh.rows.some((r) =>
            ALL_COLUMN_LETTERS.slice(0, sh.columnCount).some(
              (c) => String(r[c] ?? '').trim() !== ''
            )
          )
      );
      if (nonEmptySheets.length > 0) {
        parsedSheets = nonEmptySheets;
      }
    }
  } catch {
    // Fallback if file is SpreadsheetML 2003 XML, HTML table, or plain CSV/TSV disguised as .xls
    const textSample = new TextDecoder('utf-8', { fatal: false }).decode(
      new Uint8Array(buffer)
    );
    const xmlSheets = parseSpreadsheetMl2003XlsFallback(textSample);
    if (xmlSheets && xmlSheets.length > 0) {
      parsedSheets = xmlSheets;
    } else {
      const htmlSheets = parseHtmlTableXlsFallback(textSample);
      if (htmlSheets && htmlSheets.length > 0) {
        parsedSheets = htmlSheets;
      }
    }
  }

  // Secondary check: if SheetJS returned empty sheets or XML/HTML table disguised as .xls
  if (
    parsedSheets.length === 0 ||
    parsedSheets.every(
      (sh) =>
        (!sh.attachedImages || sh.attachedImages.length === 0) &&
        sh.rows.every((r) =>
          ALL_COLUMN_LETTERS.slice(0, sh.columnCount).every(
            (c) => String(r[c] ?? '').trim() === ''
          )
        )
    )
  ) {
    const textSample = new TextDecoder('utf-8', { fatal: false }).decode(
      new Uint8Array(buffer)
    );
    const xmlSheets = parseSpreadsheetMl2003XlsFallback(textSample);
    if (xmlSheets && xmlSheets.length > 0) {
      parsedSheets = xmlSheets;
    } else {
      const htmlSheets = parseHtmlTableXlsFallback(textSample);
      if (htmlSheets && htmlSheets.length > 0) {
        parsedSheets = htmlSheets;
      }
    }
  }

  if (parsedSheets.length === 0) {
    const fallbackRows: SpreadsheetRow[] = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      A: '',
      B: '',
      C: '',
      D: '',
      E: '',
    }));
    parsedSheets = [
      {
        id: `sheet-1-${Date.now()}`,
        name: 'Helaian 1',
        rows: fallbackRows,
        columnCount: 5,
        cellStyles: {},
        merges: [],
        colWidths: {},
        rowHeights: {},
        attachedImages: [],
      },
    ];
  }

  const firstSheet = parsedSheets[0];

  return {
    title: cleanTitle,
    format: ext,
    rows: firstSheet.rows,
    columnCount: firstSheet.columnCount,
    cellStyles: firstSheet.cellStyles || {},
    merges: firstSheet.merges || [],
    colWidths: firstSheet.colWidths || {},
    rowHeights: firstSheet.rowHeights || {},
    margins: firstSheet.margins,
    orientation: firstSheet.orientation,
    headerText: firstSheet.headerText,
    footerText: firstSheet.footerText,
    attachedImages: firstSheet.attachedImages || [],
    sheets: parsedSheets,
  };
}

export interface LembarPdfExportOptions {
  showGridHeaders?: boolean;
  fitMode?: 'fit-page' | 'fit-width' | 'actual';
}

function isNumericOrCompactHeaderText(raw: string): boolean {
  const s = raw.trim();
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
  return s.length <= 14;
}

/**
 * Print / Export Lembar as PDF respecting compact 6mm Google Sheets-style scaling,
 * optional grid headers (off by default), numeric nowrap widths, repeating thead, and rowPageBreak avoid.
 */
export function exportLembarToPdf(
  work: SavedLembarWork,
  paperSize: PaperSizeFormat = 'a4',
  overrideOrientation?: 'portrait' | 'landscape',
  options?: LembarPdfExportOptions
): void {
  const showGridHeaders = options?.showGridHeaders ?? false;
  const fitMode = options?.fitMode ?? 'fit-page';
  const rawCols = getActiveColumnsForWork(work);
  const cellStyles = work.cellStyles || {};
  const merges = work.merges || [];

  const startMergeMap = new Map<string, { rowSpan: number; colSpan: number }>();
  const coveredMergeSet = new Set<string>();
  for (const m of merges) {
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
        if (cl && `${cl}${rr}` !== sk) coveredMergeSet.add(`${cl}${rr}`);
      }
    }
  }

  // Trim completely unused trailing columns so empty grid space never shrinks active data
  let lastUsedColIdx = 0;
  for (let ci = 0; ci < rawCols.length; ci++) {
    const colKey = rawCols[ci];
    const hasColContent = work.rows.some(
      (r) =>
        String(r[colKey] ?? '').trim() !== '' ||
        Boolean(cellStyles[`${colKey}${r.id}`]?.bgColor)
    );
    if (hasColContent) lastUsedColIdx = ci;
  }
  const cols = rawCols.slice(0, Math.max(1, lastUsedColIdx + 1));

  // Keep rows up to the last row with data or cell background
  let lastUsedRowIdx = -1;
  for (let ri = 0; ri < work.rows.length; ri++) {
    const r = work.rows[ri];
    const hasContent =
      cols.some((c) => String(r[c] ?? '').trim() !== '') ||
      cols.some((c) => Boolean(cellStyles[`${c}${r.id}`]?.bgColor));
    if (hasContent) lastUsedRowIdx = ri;
  }
  const activeRows =
    lastUsedRowIdx >= 0 ? work.rows.slice(0, lastUsedRowIdx + 1) : work.rows.slice(0, 1);

  const orientation =
    overrideOrientation ||
    work.orientation ||
    (cols.length > 7 ? 'landscape' : 'portrait');
  const spec =
    PAPER_SIZE_OPTIONS.find((p) => p.id === paperSize) ||
    PAPER_SIZE_OPTIONS[2];

  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: resolveJsPdfFormat(paperSize),
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const compactMarginMm = 6;
  const margins: PageMargins =
    fitMode === 'actual'
      ? work.margins || DEFAULT_LEMBAR_MARGINS
      : {
          top: compactMarginMm,
          right: compactMarginMm,
          bottom: compactMarginMm,
          left: compactMarginMm,
        };

  // Fill page background color if non-white
  const lembarPageHex = normalizeCssColorToHex6(work.pageColor);
  if (lembarPageHex && lembarPageHex !== 'FFFFFF') {
    const [pr, pg, pb] = hex6ToRgbTuple(lembarPageHex);
    doc.setFillColor(pr, pg, pb);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  }

  const cleanLembarHeader = sanitizePrintChromeText(work.headerText);
  const cleanLembarFooter = sanitizePrintChromeText(work.footerText);
  const isInternationalPaperSize = PAPER_SIZE_OPTIONS.some(
    (p) => p.id === paperSize
  );
  const hasLembarHeader = isInternationalPaperSize && Boolean(cleanLembarHeader);
  const hasLembarFooter = isInternationalPaperSize && Boolean(cleanLembarFooter);
  const hasLembarPageNum = isInternationalPaperSize && Boolean(work.showPageNumber);

  const usableWidthMm = Math.max(40, pageWidth - margins.left - margins.right);
  const startTop = margins.top + (hasLembarHeader ? 5 : 0);

  // Measure each column's desired single-line width & detect numeric/compact columns
  const colMaxChars = cols.map(() => 2);
  const colIsNumericOrCompact = cols.map(() => true);
  const colUserWeights = cols.map((c) => Math.max(48, work.colWidths?.[c] || 96));

  type AutoTableCell =
    | string
    | {
        content: string;
        colSpan?: number;
        rowSpan?: number;
        styles?: Record<string, unknown>;
      };

  const lastCol = cols[cols.length - 1] || 'E';
  let grandTotal = 0;

  const evaluatedRows: Array<{
    rowId: number;
    hasRowSpan: boolean;
    cells: AutoTableCell[];
  }> = activeRows.map((r) => {
    const cachedLast =
      r[`__cached_${lastCol}`] !== undefined
        ? String(r[`__cached_${lastCol}`])
        : undefined;
    const evalLast = evaluateCell(
      String(r[lastCol] ?? ''),
      work.rows,
      new Set(),
      cachedLast
    );
    if (
      !String(r[lastCol] ?? '').trim().toUpperCase().startsWith('=SUM(') &&
      evalLast.numericValue !== null
    ) {
      grandTotal += evalLast.numericValue;
    }

    const rowCells: AutoTableCell[] = showGridHeaders
      ? [
          {
            content: String(r.id),
            styles: {
              halign: 'center',
              fillColor: [241, 245, 249],
              textColor: [51, 65, 85],
              fontStyle: 'bold',
            },
          },
        ]
      : [];

    let hasRowSpan = false;

    for (let ci = 0; ci < cols.length; ci++) {
      const c = cols[ci];
      const ck = `${c}${r.id}`;
      if (coveredMergeSet.has(ck)) continue;
      const mSpan = startMergeMap.get(ck);
      if ((mSpan?.rowSpan ?? 1) > 1) hasRowSpan = true;
      const st = cellStyles[ck] || {};
      const cached =
        r[`__cached_${c}`] !== undefined
          ? String(r[`__cached_${c}`])
          : undefined;
      const ev = evaluateCell(
        String(r[c] ?? ''),
        work.rows,
        new Set(),
        cached
      );
      const displayVal =
        ev.isFormula && !work.isBlankSheet ? `RM ${ev.display}` : ev.display;

      const trimmed = displayVal.trim();
      const singleSpan = !mSpan || mSpan.colSpan <= 1;
      if (singleSpan && trimmed) {
        const longestLine = trimmed
          .split(/\r?\n/)
          .reduce((mx, ln) => Math.max(mx, ln.length), 0);
        if (longestLine > colMaxChars[ci]) colMaxChars[ci] = longestLine;
        if (ev.numericValue === null && !isNumericOrCompactHeaderText(trimmed)) {
          colIsNumericOrCompact[ci] = false;
        }
      }

      const cellStyleObj: Record<string, unknown> = {};
      const bgHex = normalizeCssColorToHex6(st.bgColor || st.fontBgColor);
      if (bgHex) cellStyleObj.fillColor = hex6ToRgbTuple(bgHex);
      const txtHex = normalizeCssColorToHex6(st.textColor);
      if (txtHex) cellStyleObj.textColor = hex6ToRgbTuple(txtHex);
      if (st.bold && st.italic) cellStyleObj.fontStyle = 'bolditalic';
      else if (st.bold) cellStyleObj.fontStyle = 'bold';
      else if (st.italic) cellStyleObj.fontStyle = 'italic';
      if (st.align === 'center' || st.align === 'right' || st.align === 'left') {
        cellStyleObj.halign = st.align;
      } else if (ev.numericValue !== null) {
        cellStyleObj.halign = 'right';
      }

      rowCells.push({
        content: displayVal,
        colSpan: mSpan?.colSpan,
        rowSpan: mSpan?.rowSpan,
        styles: cellStyleObj,
      });
    }
    return { rowId: r.id, hasRowSpan, cells: rowCells };
  });

  // Render attached logos/images above the table if present
  let tableStartY = startTop;
  if (work.notes) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(80, 80, 80);
    doc.text(`Catatan: ${work.notes}`, margins.left, tableStartY);
    tableStartY += 4.5;
  }

  if (work.attachedImages && work.attachedImages.length > 0) {
    let imgX = margins.left;
    let maxImgH = 0;
    for (const im of work.attachedImages) {
      if (!im.dataUrl || !im.dataUrl.startsWith('data:image/')) continue;
      if (im.dataUrl.includes('svg')) continue;
      try {
        const fmt = im.dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
        const wMm = Math.min(44, Math.max(12, (im.widthPx || 120) * 0.2));
        const hMm = Math.min(24, Math.max(8, (im.heightPx || 72) * 0.2));
        if (imgX + wMm > pageWidth - margins.right) {
          imgX = margins.left;
          tableStartY += maxImgH + 2.5;
          maxImgH = 0;
        }
        doc.addImage(im.dataUrl, fmt, imgX, tableStartY, wMm, hMm);
        imgX += wMm + 3;
        if (hMm > maxImgH) maxImgH = hMm;
      } catch {
        // skip unsupported format
      }
    }
    if (maxImgH > 0) tableStartY += maxImgH + 3;
  }

  const bottomReservedMm =
    margins.bottom +
    (hasLembarFooter && hasLembarPageNum
      ? 10
      : hasLembarFooter || hasLembarPageNum
      ? 6
      : 0);
  const usableHeightMm = Math.max(40, pageHeight - tableStartY - bottomReservedMm);

  // Estimate natural table width in mm to compute proportional fit-to-width & fit-to-page scale
  const rowNumColMm = showGridHeaders ? 8 : 0;
  const desiredColWidthsMm = cols.map((_, ci) => {
    const charBasedMm = Math.max(9, Math.min(58, colMaxChars[ci] * 1.75 + 3.2));
    const userBasedMm = Math.max(10, Math.min(62, colUserWeights[ci] * 0.23));
    return colIsNumericOrCompact[ci]
      ? Math.max(charBasedMm, Math.min(userBasedMm, charBasedMm + 6))
      : Math.max(charBasedMm, userBasedMm);
  });
  const naturalWidthMm =
    rowNumColMm + desiredColWidthsMm.reduce((acc, w) => acc + w, 0);

  const totalRowCount =
    evaluatedRows.length +
    (showGridHeaders ? 1 : 0) +
    (!work.isBlankSheet && cols.length >= 2 ? 1 : 0);
  const naturalRowHeightMm = 5.2;
  const naturalHeightMm = Math.max(1, totalRowCount) * naturalRowHeightMm;

  const widthScale = Math.min(1, usableWidthMm / Math.max(1, naturalWidthMm));
  const heightScale = Math.min(1, usableHeightMm / Math.max(1, naturalHeightMm));

  let autoScale = 1;
  if (fitMode === 'fit-page') {
    // Fit cleanly on 1 page when reasonable; for very tall multi-page datasets stay legible
    const effectiveHeightScale = heightScale >= 0.48 ? heightScale : 1;
    autoScale = Math.max(0.48, Math.min(1, widthScale, effectiveHeightScale));
  } else if (fitMode === 'fit-width') {
    autoScale = Math.max(0.48, Math.min(1, widthScale));
  }

  const tblFontSize = Math.max(5.5, Math.min(8.5, Number((8.2 * autoScale).toFixed(2))));
  const padV = Math.max(0.45, Math.min(1.15, Number((0.95 * autoScale).toFixed(2))));
  const padH = Math.max(0.7, Math.min(1.8, Number((1.4 * autoScale).toFixed(2))));

  // Build proportional column widths that guarantee numeric/compact columns never wrap
  const availableForDataCols = Math.max(30, usableWidthMm - rowNumColMm);
  const minNumericWidthsMm = cols.map((_, ci) => {
    if (!colIsNumericOrCompact[ci]) return 0;
    // Exact single-line width for numeric string at tblFontSize + horizontal padding
    return Math.max(
      7.5,
      colMaxChars[ci] * (tblFontSize * 0.215) + padH * 2 + 1.4
    );
  });
  const sumDesired = desiredColWidthsMm.reduce((a, b) => a + b, 0) || 1;
  const rawFinalColWidths = desiredColWidthsMm.map((w, ci) =>
    Math.max(minNumericWidthsMm[ci], (w / sumDesired) * availableForDataCols)
  );
  const sumFinal = rawFinalColWidths.reduce((a, b) => a + b, 0) || 1;
  const finalColWidths =
    sumFinal > availableForDataCols
      ? rawFinalColWidths.map((w) => (w / sumFinal) * availableForDataCols)
      : rawFinalColWidths;

  const columnStyles: Record<number, Record<string, unknown>> = {};
  if (showGridHeaders) {
    columnStyles[0] = { cellWidth: rowNumColMm, halign: 'center', overflow: 'visible' };
  }
  const colOffset = showGridHeaders ? 1 : 0;
  for (let ci = 0; ci < cols.length; ci++) {
    columnStyles[ci + colOffset] = {
      cellWidth: Number(finalColWidths[ci].toFixed(2)),
      overflow: colIsNumericOrCompact[ci] ? 'ellipsize' : 'linebreak',
    };
  }

  // Decide table head & body:
  // - If showGridHeaders is ON -> dark navy A, B, C... header row in thead.
  // - If showGridHeaders is OFF (default) -> hide dark A, B, C... header; promote row 1 into thead
  //   when it has no vertical rowSpan so it repeats cleanly if multi-page.
  let headRows: AutoTableCell[][] | undefined;
  let bodyRows: AutoTableCell[][];

  if (showGridHeaders) {
    const gridHeadRow: AutoTableCell[] = [
      '#',
      ...cols.map((c) => {
        if (work.isBlankSheet) return c;
        if (c === 'A') return 'A · Perkara';
        if (c === 'B') return 'B · Kategori';
        if (c === 'C') return 'C · Kuantiti';
        if (c === 'D') return 'D · Harga (RM)';
        if (c === 'E') return 'E · Jumlah (RM)';
        return c;
      }),
    ];
    headRows = [gridHeadRow];
    bodyRows = evaluatedRows.map((er) => er.cells);
  } else if (evaluatedRows.length >= 2 && !evaluatedRows[0].hasRowSpan) {
    headRows = [evaluatedRows[0].cells];
    bodyRows = evaluatedRows.slice(1).map((er) => er.cells);
  } else {
    headRows = undefined;
    bodyRows = evaluatedRows.map((er) => er.cells);
  }

  const footRow = [
    ...(showGridHeaders ? ['Σ'] : []),
    `JUMLAH KESELURUHAN (${lastCol})`,
    ...cols.slice(1, -1).map(() => ''),
    `RM ${grandTotal.toLocaleString('en-MY', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
  ];

  // When fitMode === 'actual' (100% scale matching screen Page Breaks), export each Page Break tile
  // onto its exact matching PDF page so column/row boundaries match the on-screen dashed guides 1:1.
  if (fitMode === 'actual') {
    const breakLayout = computeLembarPageBreaks({
      columns: cols.map((c) => ({
        key: c,
        widthPx: work.colWidths?.[c] || (work.isBlankSheet ? 80 : 120),
      })),
      rows: activeRows.map((r) => ({
        id: r.id,
        heightPx: work.rowHeights?.[r.id] || work.rowHeight || 25,
      })),
      paperSize,
      orientation,
      margins,
      gridZoom: 1,
    });

    const allTileEntries = breakLayout.tiles;
    for (let tIdx = 0; tIdx < allTileEntries.length; tIdx++) {
      const tile = allTileEntries[tIdx];
      if (tIdx > 0) {
        doc.addPage();
        if (lembarPageHex && lembarPageHex !== 'FFFFFF') {
          const [pr, pg, pb] = hex6ToRgbTuple(lembarPageHex);
          doc.setFillColor(pr, pg, pb);
          doc.rect(0, 0, pageWidth, pageHeight, 'F');
        }
      }

      const tileCols = cols.slice(tile.colStartIdx, tile.colEndIdx + 1);
      const tileRows = activeRows.slice(tile.rowStartIdx, tile.rowEndIdx + 1);
      const tileColStyles: Record<number, Record<string, unknown>> = {};
      if (showGridHeaders) {
        tileColStyles[0] = { cellWidth: rowNumColMm, halign: 'center' };
      }
      const tileColOffset = showGridHeaders ? 1 : 0;
      const rawTileWidthsMm = tileCols.map((c) =>
        Math.max(
          8,
          (work.colWidths?.[c] || (work.isBlankSheet ? 80 : 120)) / CSS_PX_PER_MM
        )
      );
      const tileSumMm = rawTileWidthsMm.reduce((a, b) => a + b, 0) || 1;
      const tileAvailMm = Math.max(30, usableWidthMm - rowNumColMm);
      const tileScaleDown = tileSumMm > tileAvailMm ? tileAvailMm / tileSumMm : 1;
      tileCols.forEach((_, idx) => {
        tileColStyles[idx + tileColOffset] = {
          cellWidth: Number((rawTileWidthsMm[idx] * tileScaleDown).toFixed(2)),
          overflow: 'linebreak',
        };
      });

      const tileHead: AutoTableCell[][] | undefined = showGridHeaders
        ? [[ '#', ...tileCols ]]
        : undefined;

      const tileBody: AutoTableCell[][] = tileRows.map((r) => {
        const rowOut: AutoTableCell[] = showGridHeaders
          ? [
              {
                content: String(r.id),
                styles: {
                  halign: 'center',
                  fillColor: [241, 245, 249],
                  textColor: [51, 65, 85],
                  fontStyle: 'bold',
                },
              },
            ]
          : [];
        for (const c of tileCols) {
          const ck = `${c}${r.id}`;
          const st = cellStyles[ck] || {};
          const rawV = String(r[c] ?? '');
          const cachedV =
            r[`__cached_${c}`] !== undefined ? String(r[`__cached_${c}`]) : undefined;
          const ev = evaluateCell(rawV, work.rows, new Set(), cachedV);
          const cellStyleObj: Record<string, unknown> = {
            halign: st.align || (ev.numericValue !== null ? 'right' : 'left'),
          };
          const bgHex = normalizeCssColorToHex6(st.bgColor);
          if (bgHex) cellStyleObj.fillColor = hex6ToRgbTuple(bgHex);
          const fgHex = normalizeCssColorToHex6(st.textColor);
          if (fgHex) cellStyleObj.textColor = hex6ToRgbTuple(fgHex);
          if (st.bold && st.italic) cellStyleObj.fontStyle = 'bolditalic';
          else if (st.bold) cellStyleObj.fontStyle = 'bold';
          else if (st.italic) cellStyleObj.fontStyle = 'italic';

          rowOut.push({
            content: ev.display,
            styles: cellStyleObj,
          });
        }
        return rowOut;
      });

      autoTable(doc, {
        startY: tIdx === 0 ? tableStartY : margins.top + (hasLembarHeader ? 5 : 0),
        tableWidth: Math.min(usableWidthMm, rowNumColMm + tileSumMm * tileScaleDown),
        margin: {
          top: margins.top + (hasLembarHeader ? 5 : 0),
          bottom: bottomReservedMm,
          left: margins.left,
          right: margins.right,
        },
        head: tileHead as never,
        body: tileBody as never,
        showHead: 'everyPage',
        rowPageBreak: 'avoid',
        columnStyles: tileColStyles as never,
        headStyles: {
          fillColor: [11, 29, 58],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 8.2,
          cellPadding: { top: 0.9, right: 1.4, bottom: 0.9, left: 1.4 },
        },
        styles: {
          fontSize: 8.2,
          cellPadding: { top: 0.9, right: 1.4, bottom: 0.9, left: 1.4 },
          lineColor: [148, 163, 184],
          lineWidth: 0.15,
          overflow: 'linebreak',
          valign: 'middle',
        },
      });
    }
  } else {
    autoTable(doc, {
      startY: tableStartY,
      tableWidth: usableWidthMm,
      margin: {
        top: margins.top + (hasLembarHeader ? 5 : 0),
        bottom: bottomReservedMm,
        left: margins.left,
        right: margins.right,
      },
      head: headRows as never,
      body: bodyRows as never,
      foot: !work.isBlankSheet && cols.length >= 2 ? [footRow] : undefined,
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      columnStyles: columnStyles as never,
      headStyles: showGridHeaders
        ? {
            fillColor: [11, 29, 58],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: tblFontSize,
            cellPadding: { top: padV, right: padH, bottom: padV, left: padH },
          }
        : {
            fillColor: [255, 255, 255],
            textColor: [10, 10, 10],
            fontStyle: 'bold',
            fontSize: tblFontSize,
            cellPadding: { top: padV, right: padH, bottom: padV, left: padH },
            lineColor: [148, 163, 184],
            lineWidth: 0.15,
          },
      footStyles: {
        fillColor: [11, 29, 58],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: tblFontSize,
        cellPadding: { top: padV, right: padH, bottom: padV, left: padH },
      },
      styles: {
        fontSize: tblFontSize,
        cellPadding: { top: padV, right: padH, bottom: padV, left: padH },
        lineColor: [148, 163, 184],
        lineWidth: 0.15,
        overflow: 'linebreak',
        valign: 'middle',
        minCellHeight: Math.max(3.4, tblFontSize * 0.55),
      },
    });
  }

  if (hasLembarHeader || hasLembarFooter || hasLembarPageNum) {
    const totalPages = doc.getNumberOfPages();
    const pageNumY = pageHeight - 3.5;
    const footerY = hasLembarPageNum ? pageNumY - 4 : pageNumY;
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      if (hasLembarHeader) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(70, 70, 70);
        doc.text(cleanLembarHeader, pageWidth / 2, 4.5, { align: 'center' });
      }
      if (hasLembarFooter) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(70, 70, 70);
        doc.text(cleanLembarFooter, pageWidth / 2, footerY, {
          align: 'center',
        });
      }
      if (hasLembarPageNum) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(10, 10, 10);
        doc.text(String(p), pageWidth / 2, pageNumY, {
          align: 'center',
        });
      }
    }
  }

  const pdfName = `${sanitizeFileName(
    work.title,
    'Lembar_Pejabat'
  )}_${spec.code}.pdf`;
  const pdfBlob = doc.output('blob');
  triggerReliableBlobDownload(
    new Blob([pdfBlob], { type: 'application/pdf' }),
    pdfName,
    15000
  );
}

/**
 * Parse bodyHtml into sequential blocks (paragraphs and tables) so exported DOCX and PDF preserve inserted tables!
 */
interface BodyContentBlock {
  type: 'paragraph' | 'table';
  text?: string;
  indentPx?: number;
  rows?: string[][];
  hasHeader?: boolean;
}

function parseBodyHtmlBlocks(html: string): BodyContentBlock[] {
  const temp = document.createElement('div');
  temp.innerHTML = html || '';
  const blocks: BodyContentBlock[] = [];

  const extractTableRows = (tableEl: HTMLElement): string[][] => {
    const tableRows: string[][] = [];
    const trList = Array.from(tableEl.querySelectorAll('tr'));
    for (const tr of trList) {
      const cells = Array.from(tr.querySelectorAll('th, td')).map((cell) =>
        (cell.textContent || '').trim()
      );
      if (cells.length > 0) tableRows.push(cells);
    }
    return tableRows;
  };

  const walkNodes = (container: Node, inheritedIndentPx = 0) => {
    const children = Array.from(container.childNodes);
    if (children.length === 0) {
      const raw = (container.textContent || '').trim();
      if (raw) {
        blocks.push({
          type: 'paragraph',
          text: raw,
          indentPx: inheritedIndentPx || undefined,
        });
      }
      return;
    }

    for (const node of children) {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = (node.textContent || '').trim();
        if (txt) {
          blocks.push({
            type: 'paragraph',
            text: txt,
            indentPx: inheritedIndentPx || undefined,
          });
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tag = el.tagName.toLowerCase();
        const blockIndent = inheritedIndentPx + getElementIndentPx(el);
        if (tag === 'table') {
          const rows = extractTableRows(el);
          if (rows.length > 0) {
            blocks.push({
              type: 'table',
              rows,
              hasHeader: Boolean(el.querySelector('thead, th')),
            });
          }
        } else if (
          tag === 'div' ||
          tag === 'section' ||
          tag === 'header' ||
          tag === 'footer' ||
          tag === 'article' ||
          tag === 'blockquote' ||
          tag === 'ul' ||
          tag === 'ol'
        ) {
          const listExtra = tag === 'ul' || tag === 'ol' ? 18 : 0;
          const hasNestedBlocks = Array.from(el.children).some((c) =>
            [
              'div',
              'section',
              'p',
              'table',
              'ul',
              'ol',
              'li',
              'h1',
              'h2',
              'h3',
              'h4',
              'h5',
              'h6',
              'blockquote',
            ].includes(c.tagName.toLowerCase())
          );
          if (hasNestedBlocks || tag === 'ul' || tag === 'ol') {
            walkNodes(el, blockIndent + listExtra);
          } else {
            const txt = (el.textContent || '').trim();
            if (txt) {
              blocks.push({
                type: 'paragraph',
                text: txt,
                indentPx: blockIndent || undefined,
              });
            }
          }
        } else {
          const directTables = Array.from(el.querySelectorAll('table'));
          if (directTables.length > 0) {
            walkNodes(el, blockIndent);
          } else {
            const txt = (el.textContent || '').trim();
            if (txt) {
              blocks.push({
                type: 'paragraph',
                text: txt,
                indentPx: blockIndent || undefined,
              });
            }
          }
        }
      }
    }
  };

  walkNodes(temp, 0);
  return blocks;
}

/**
 * Parse inline CSS border shorthand for DOCX table/paragraph borders
 */
function parseDocxBorderFromCss(raw?: string): {
  style: (typeof BorderStyle)[keyof typeof BorderStyle];
  size: number;
  color: string;
} | null {
  if (!raw) return null;
  const low = raw.trim().toLowerCase();
  if (!low || low === 'none' || low === '0' || low.startsWith('0px') || low.startsWith('0pt')) {
    return null;
  }
  const style = low.includes('dashed')
    ? BorderStyle.DASHED
    : low.includes('dotted')
    ? BorderStyle.DOTTED
    : low.includes('double')
    ? BorderStyle.DOUBLE
    : BorderStyle.SINGLE;
  const pxM = low.match(/([\d.]+)\s*(px|pt)/);
  const num = pxM ? parseFloat(pxM[1]) : 1;
  const size = Math.max(4, Math.min(36, Math.round(num * 6)));
  const rgbM = low.match(/rgba?\([^)]+\)/);
  const hexM = low.match(/#[0-9a-f]{3,8}/i);
  let color = '0A0A0A';
  if (rgbM) color = normalizeCssColorToHex6(rgbM[0]) || color;
  else if (hexM) color = normalizeCssColorToHex6(hexM[0]) || color;
  else {
    for (const tk of low.split(/\s+/)) {
      const c = normalizeCssColorToHex6(tk);
      if (c) {
        color = c;
        break;
      }
    }
  }
  return { style, size, color };
}

interface InlineRunContext {
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
  strike?: boolean;
  color?: string;
  shadingFill?: string;
  font?: string;
  sizeHalfPt: number;
  superScript?: boolean;
  subScript?: boolean;
}

function parseCssFontSizeToHalfPt(raw: string | undefined, fallbackHalfPt: number): number {
  if (!raw) return fallbackHalfPt;
  const trimmed = raw.trim().toLowerCase();
  const ptM = trimmed.match(/^([\d.]+)pt$/);
  if (ptM) return Math.max(12, Math.min(144, Math.round(parseFloat(ptM[1]) * 2)));
  const pxM = trimmed.match(/^([\d.]+)px$/);
  if (pxM) return Math.max(12, Math.min(144, Math.round(parseFloat(pxM[1]) * 1.5)));
  const remM = trimmed.match(/^([\d.]+)(rem|em)$/);
  if (remM) return Math.max(12, Math.min(144, Math.round(parseFloat(remM[1]) * 24)));
  return fallbackHalfPt;
}

function resolveDocxAlignment(
  raw?: string | null,
  fallback: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT
): (typeof AlignmentType)[keyof typeof AlignmentType] {
  const v = (raw || '').trim().toLowerCase();
  if (v === 'center') return AlignmentType.CENTER;
  if (v === 'right' || v === 'end') return AlignmentType.RIGHT;
  if (v === 'justify') return AlignmentType.JUSTIFIED;
  if (v === 'left' || v === 'start') return AlignmentType.LEFT;
  return fallback;
}

/**
 * Recursively convert rich HTML (templates, colored banners, styled tables, inline logos/SVGs/images,
 * headings, lists, colors, highlights, bold/italic/underline) into genuine DOCX Paragraphs & Tables.
 */
async function buildRichDocxBlocksFromHtml(
  html: string,
  baseCtx: InlineRunContext,
  lineSpacingTwips: number,
  maxImgWidthPx = 520
): Promise<Array<Paragraph | Table>> {
  const result: Array<Paragraph | Table> = [];
  if (!html || !html.trim()) return result;

  const root = document.createElement('div');
  root.innerHTML = html;

  const collectInlineChildren = async (
    node: Node,
    ctx: InlineRunContext
  ): Promise<Array<TextRun | ImageRun>> => {
    const out: Array<TextRun | ImageRun> = [];
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || '').replace(/\r?\n\s*/g, ' ');
      if (txt) {
        out.push(
          new TextRun({
            text: txt,
            bold: ctx.bold,
            italics: ctx.italics,
            underline: ctx.underline ? {} : undefined,
            strike: ctx.strike,
            color: ctx.color,
            shading: ctx.shadingFill
              ? { type: ShadingType.CLEAR, color: 'auto', fill: ctx.shadingFill }
              : undefined,
            font: ctx.font,
            size: ctx.sizeHalfPt,
            superScript: ctx.superScript,
            subScript: ctx.subScript,
          })
        );
      }
      return out;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return out;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'br') {
      out.push(new TextRun({ break: 1 }));
      return out;
    }

    if (tag === 'img') {
      const src = el.getAttribute('src') || '';
      if (src) {
        const asset = await rasterizeImageSourceToOfficeAsset(src, 1400);
        if (asset) {
          const attrW = parseFloat(el.getAttribute('width') || el.style.width || '0');
          const attrH = parseFloat(el.getAttribute('height') || el.style.height || '0');
          let w = attrW > 8 ? Math.min(maxImgWidthPx, attrW) : Math.min(maxImgWidthPx, asset.width);
          let h =
            attrH > 8
              ? Math.min(680, attrH)
              : Math.max(18, Math.round((w * asset.height) / Math.max(1, asset.width)));
          if (w > maxImgWidthPx) {
            const ratio = maxImgWidthPx / w;
            w = maxImgWidthPx;
            h = Math.max(16, Math.round(h * ratio));
          }
          out.push(
            new ImageRun({
              type: asset.ext,
              data: asset.bytes,
              transformation: { width: Math.round(w), height: Math.round(h) },
            })
          );
        }
      }
      return out;
    }

    if (tag === 'svg') {
      const asset = await rasterizeSvgElementToOfficeAsset(el, 64, 64);
      if (asset) {
        const w = Math.min(maxImgWidthPx, Math.max(16, asset.width));
        const h = Math.max(16, Math.round((w * asset.height) / Math.max(1, asset.width)));
        out.push(
          new ImageRun({
            type: 'png',
            data: asset.bytes,
            transformation: { width: Math.round(w), height: Math.round(h) },
          })
        );
      }
      return out;
    }

    const nextCtx: InlineRunContext = { ...ctx };
    if (tag === 'strong' || tag === 'b' || tag === 'th') nextCtx.bold = true;
    if (tag === 'em' || tag === 'i') nextCtx.italics = true;
    if (tag === 'u' || tag === 'ins') nextCtx.underline = true;
    if (tag === 's' || tag === 'del' || tag === 'strike') nextCtx.strike = true;
    if (tag === 'sup') nextCtx.superScript = true;
    if (tag === 'sub') nextCtx.subScript = true;
    if (tag === 'mark') nextCtx.shadingFill = 'FEF08A';
    if (tag === 'code') nextCtx.font = 'Courier New';

    const st = el.style;
    if (st) {
      if (st.fontWeight) {
        const fw = st.fontWeight.toLowerCase();
        if (fw === 'bold' || fw === 'bolder' || parseInt(fw, 10) >= 600) nextCtx.bold = true;
        else if (fw === 'normal' || parseInt(fw, 10) <= 400) nextCtx.bold = false;
      }
      if (st.fontStyle === 'italic' || st.fontStyle === 'oblique') nextCtx.italics = true;
      if (st.textDecoration?.includes('underline') || st.textDecorationLine?.includes('underline')) {
        nextCtx.underline = true;
      }
      if (st.textDecoration?.includes('line-through') || st.textDecorationLine?.includes('line-through')) {
        nextCtx.strike = true;
      }
      const cHex = normalizeCssColorToHex6(st.color || el.getAttribute('color'));
      if (cHex) nextCtx.color = cHex;
      const bgHex = normalizeCssColorToHex6(st.backgroundColor);
      if (bgHex) nextCtx.shadingFill = bgHex;
      if (st.fontFamily) nextCtx.font = resolveOfficeFontName(st.fontFamily, nextCtx.font);
      if (st.fontSize) nextCtx.sizeHalfPt = parseCssFontSizeToHalfPt(st.fontSize, nextCtx.sizeHalfPt);
    }

    for (const child of Array.from(el.childNodes)) {
      const childRuns = await collectInlineChildren(child, nextCtx);
      out.push(...childRuns);
    }
    return out;
  };

  const buildTableElement = async (
    tableEl: HTMLElement,
    inheritedCtx: InlineRunContext
  ): Promise<Table | null> => {
    const isBorderless =
      tableEl.getAttribute('data-borderless') === 'true' ||
      tableEl.style.border === 'none' ||
      tableEl.style.borderStyle === 'none';

    const trEls = Array.from(tableEl.querySelectorAll(':scope > tr, :scope > thead > tr, :scope > tbody > tr, :scope > tfoot > tr'));
    const allTrs = trEls.length > 0 ? trEls : Array.from(tableEl.querySelectorAll('tr'));
    if (allTrs.length === 0) return null;

    // Build grid accounting for rowSpan / colSpan
    interface GridCell {
      el?: HTMLElement;
      colSpan: number;
      vMerge?: (typeof VerticalMergeType)[keyof typeof VerticalMergeType];
    }
    const grid: GridCell[][] = [];
    const occupied = new Set<string>();

    for (let rIdx = 0; rIdx < allTrs.length; rIdx++) {
      const tr = allTrs[rIdx];
      if (!grid[rIdx]) grid[rIdx] = [];
      let colCursor = 0;
      const cellEls = Array.from(tr.children).filter(
        (c) => c.tagName.toLowerCase() === 'td' || c.tagName.toLowerCase() === 'th'
      ) as HTMLElement[];

      for (const cellEl of cellEls) {
        while (occupied.has(`${rIdx}:${colCursor}`)) colCursor++;
        const colSpan = Math.max(1, parseInt(cellEl.getAttribute('colspan') || '1', 10) || 1);
        const rowSpan = Math.max(1, parseInt(cellEl.getAttribute('rowspan') || '1', 10) || 1);

        grid[rIdx][colCursor] = {
          el: cellEl,
          colSpan,
          vMerge: rowSpan > 1 ? VerticalMergeType.RESTART : undefined,
        };
        for (let rr = rIdx; rr < rIdx + rowSpan; rr++) {
          if (!grid[rr]) grid[rr] = [];
          for (let cc = colCursor; cc < colCursor + colSpan; cc++) {
            occupied.add(`${rr}:${cc}`);
          }
          if (rr > rIdx) {
            grid[rr][colCursor] = {
              colSpan,
              vMerge: VerticalMergeType.CONTINUE,
            };
          }
        }
        colCursor += colSpan;
      }
    }

    const docxRows: TableRow[] = [];
    for (let rIdx = 0; rIdx < grid.length; rIdx++) {
      const rowSlots = grid[rIdx].filter(Boolean);
      if (rowSlots.length === 0) continue;
      const docxCells: TableCell[] = [];

      for (const slot of rowSlots) {
        if (!slot.el) {
          docxCells.push(
            new TableCell({
              columnSpan: slot.colSpan > 1 ? slot.colSpan : undefined,
              verticalMerge: slot.vMerge,
              children: [new Paragraph({ children: [] })],
            })
          );
          continue;
        }

        const cellEl = slot.el;
        const isHeaderCell = cellEl.tagName.toLowerCase() === 'th';
        const trParent = cellEl.parentElement as HTMLElement | null;
        const cellBgHex =
          normalizeCssColorToHex6(cellEl.style.backgroundColor || cellEl.getAttribute('bgcolor')) ||
          normalizeCssColorToHex6(trParent?.style.backgroundColor);
        const cellTextHex =
          normalizeCssColorToHex6(cellEl.style.color) ||
          normalizeCssColorToHex6(trParent?.style.color) ||
          inheritedCtx.color;
        const cellCtx: InlineRunContext = {
          ...inheritedCtx,
          bold: isHeaderCell ? true : inheritedCtx.bold,
          color: cellTextHex,
          font: cellEl.style.fontFamily
            ? resolveOfficeFontName(cellEl.style.fontFamily, inheritedCtx.font)
            : inheritedCtx.font,
          sizeHalfPt: cellEl.style.fontSize
            ? parseCssFontSizeToHalfPt(cellEl.style.fontSize, inheritedCtx.sizeHalfPt)
            : inheritedCtx.sizeHalfPt,
        };

        const cellAlign = resolveDocxAlignment(
          cellEl.style.textAlign || cellEl.getAttribute('align'),
          isHeaderCell ? AlignmentType.CENTER : AlignmentType.LEFT
        );

        const cellChildren: Array<Paragraph | Table> = [];
        const hasBlockKids = Array.from(cellEl.children).some((k) =>
          ['p', 'div', 'ul', 'ol', 'table', 'h1', 'h2', 'h3', 'h4'].includes(
            k.tagName.toLowerCase()
          )
        );
        if (hasBlockKids) {
          const nested = await buildRichDocxBlocksFromHtml(
            cellEl.innerHTML,
            cellCtx,
            lineSpacingTwips,
            Math.max(120, Math.round(maxImgWidthPx / Math.max(1, rowSlots.length)))
          );
          cellChildren.push(...nested);
        } else {
          const runs = await collectInlineChildren(cellEl, cellCtx);
          cellChildren.push(
            new Paragraph({
              alignment: cellAlign,
              spacing: { before: 40, after: 40 },
              children: runs.length > 0 ? runs : [new TextRun({ text: '' })],
            })
          );
        }

        if (cellChildren.length === 0) {
          cellChildren.push(new Paragraph({ children: [] }));
        }

        const defaultBorder = isBorderless
          ? { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
          : { style: BorderStyle.SINGLE, size: 6, color: '94A3B8' };

        const bTop = parseDocxBorderFromCss(cellEl.style.borderTop || cellEl.style.border) || defaultBorder;
        const bBottom = parseDocxBorderFromCss(cellEl.style.borderBottom || cellEl.style.border) || defaultBorder;
        const bLeft = parseDocxBorderFromCss(cellEl.style.borderLeft || cellEl.style.border) || defaultBorder;
        const bRight = parseDocxBorderFromCss(cellEl.style.borderRight || cellEl.style.border) || defaultBorder;

        const vAlignCss = (cellEl.style.verticalAlign || '').toLowerCase();
        const verticalAlign =
          vAlignCss === 'middle'
            ? VerticalAlign.CENTER
            : vAlignCss === 'bottom'
            ? VerticalAlign.BOTTOM
            : VerticalAlign.TOP;

        docxCells.push(
          new TableCell({
            columnSpan: slot.colSpan > 1 ? slot.colSpan : undefined,
            verticalMerge: slot.vMerge,
            verticalAlign,
            shading: cellBgHex
              ? { type: ShadingType.CLEAR, color: 'auto', fill: cellBgHex }
              : undefined,
            borders: {
              top: bTop,
              bottom: bBottom,
              left: bLeft,
              right: bRight,
            },
            margins: { top: 80, bottom: 80, left: 110, right: 110 },
            children: cellChildren,
          })
        );
      }

      docxRows.push(new TableRow({ tableHeader: rIdx === 0 && Boolean(allTrs[0].querySelector('th')), children: docxCells }));
    }

    if (docxRows.length === 0) return null;
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: docxRows,
    });
  };

  const walkBlock = async (container: Element, inheritedCtx: InlineRunContext): Promise<void> => {
    let pendingInline: Array<TextRun | ImageRun> = [];
    const flushInline = () => {
      if (pendingInline.length === 0) return;
      const hasMeaningful = pendingInline.some((item) => {
        if (item instanceof ImageRun) return true;
        return true;
      });
      if (hasMeaningful) {
        result.push(
          new Paragraph({
            spacing: { after: 140, line: lineSpacingTwips },
            children: pendingInline,
          })
        );
      }
      pendingInline = [];
    };

    for (const node of Array.from(container.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = (node.textContent || '').trim();
        if (txt) {
          pendingInline.push(...(await collectInlineChildren(node, inheritedCtx)));
        }
        continue;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      if (tag === 'script' || tag === 'style') continue;

      if (tag === 'table') {
        flushInline();
        const tbl = await buildTableElement(el, inheritedCtx);
        if (tbl) {
          result.push(tbl);
          result.push(new Paragraph({ spacing: { after: 120 } }));
        }
        continue;
      }

      if (tag === 'hr') {
        flushInline();
        const hrColor =
          normalizeCssColorToHex6(el.style.borderColor || el.style.backgroundColor) ||
          '0A0A0A';
        result.push(
          new Paragraph({
            border: {
              bottom: {
                color: hrColor,
                space: 4,
                style: BorderStyle.SINGLE,
                size: 10,
              },
            },
            spacing: { before: 80, after: 160 },
          })
        );
        continue;
      }

      if (tag === 'ul' || tag === 'ol') {
        flushInline();
        const lis = Array.from(el.children).filter(
          (c) => c.tagName.toLowerCase() === 'li'
        ) as HTMLElement[];
        for (let i = 0; i < lis.length; i++) {
          const li = lis[i];
          const liCtx: InlineRunContext = {
            ...inheritedCtx,
            color: normalizeCssColorToHex6(li.style.color) || inheritedCtx.color,
          };
          const prefix = tag === 'ol' ? `${i + 1}. ` : '• ';
          const runs = await collectInlineChildren(li, liCtx);
          const liIndentTwips = Math.round(getElementIndentPx(li) * 15);
          result.push(
            new Paragraph({
              alignment: resolveDocxAlignment(li.style.textAlign, AlignmentType.LEFT),
              indent: { left: 420 + liIndentTwips, hanging: 220 },
              spacing: { after: 100, line: lineSpacingTwips },
              children: [
                new TextRun({
                  text: prefix,
                  bold: tag === 'ol',
                  color: liCtx.color,
                  font: liCtx.font,
                  size: liCtx.sizeHalfPt,
                }),
                ...runs,
              ],
            })
          );
        }
        continue;
      }

      if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
        flushInline();
        const scalePt =
          tag === 'h1' ? 36 : tag === 'h2' ? 30 : tag === 'h3' ? 26 : 24;
        const hCtx: InlineRunContext = {
          ...inheritedCtx,
          bold: true,
          color: normalizeCssColorToHex6(el.style.color) || inheritedCtx.color,
          sizeHalfPt: el.style.fontSize
            ? parseCssFontSizeToHalfPt(el.style.fontSize, scalePt)
            : scalePt,
          font: el.style.fontFamily
            ? resolveOfficeFontName(el.style.fontFamily, inheritedCtx.font)
            : inheritedCtx.font,
        };
        const bgHex = normalizeCssColorToHex6(el.style.backgroundColor);
        const runs = await collectInlineChildren(el, hCtx);
        const hIndentTwips = Math.round(getElementIndentPx(el) * 15);
        if (runs.length > 0) {
          result.push(
            new Paragraph({
              alignment: resolveDocxAlignment(el.style.textAlign, AlignmentType.LEFT),
              indent: hIndentTwips > 0 ? { left: hIndentTwips } : undefined,
              shading: bgHex
                ? { type: ShadingType.CLEAR, color: 'auto', fill: bgHex }
                : undefined,
              spacing: { before: 160, after: 120, line: lineSpacingTwips },
              children: runs,
            })
          );
        }
        continue;
      }

      if (tag === 'p' || tag === 'blockquote') {
        flushInline();
        // If paragraph contains nested table, walk it instead
        if (el.querySelector('table')) {
          await walkBlock(el, inheritedCtx);
          continue;
        }
        const pBg = normalizeCssColorToHex6(el.style.backgroundColor);
        const pCtx: InlineRunContext = {
          ...inheritedCtx,
          color: normalizeCssColorToHex6(el.style.color) || inheritedCtx.color,
          font: el.style.fontFamily
            ? resolveOfficeFontName(el.style.fontFamily, inheritedCtx.font)
            : inheritedCtx.font,
          sizeHalfPt: el.style.fontSize
            ? parseCssFontSizeToHalfPt(el.style.fontSize, inheritedCtx.sizeHalfPt)
            : inheritedCtx.sizeHalfPt,
        };
        const runs = await collectInlineChildren(el, pCtx);
        const bBottom = parseDocxBorderFromCss(el.style.borderBottom);
        const bLeft =
          parseDocxBorderFromCss(el.style.borderLeft) ||
          (tag === 'blockquote'
            ? { style: BorderStyle.SINGLE, size: 18, color: '1D4ED8' }
            : null);

        const pIndentTwips =
          (tag === 'blockquote' ? 360 : 0) +
          Math.round(getElementIndentPx(el) * 15);
        result.push(
          new Paragraph({
            alignment: resolveDocxAlignment(el.style.textAlign, AlignmentType.LEFT),
            indent: pIndentTwips > 0 ? { left: pIndentTwips } : undefined,
            shading: pBg
              ? { type: ShadingType.CLEAR, color: 'auto', fill: pBg }
              : undefined,
            border:
              bBottom || bLeft
                ? {
                    bottom: bBottom || undefined,
                    left: bLeft || undefined,
                  }
                : undefined,
            spacing: { after: 150, line: lineSpacingTwips },
            children: runs.length > 0 ? runs : [new TextRun({ text: '' })],
          })
        );
        continue;
      }

      if (
        ['div', 'section', 'header', 'footer', 'article', 'main', 'figure'].includes(
          tag
        )
      ) {
        flushInline();
        const boxBg = normalizeCssColorToHex6(el.style.backgroundColor);
        const boxBorder =
          parseDocxBorderFromCss(el.style.border) ||
          parseDocxBorderFromCss(el.style.borderLeft) ||
          parseDocxBorderFromCss(el.style.borderBottom);
        const boxCtx: InlineRunContext = {
          ...inheritedCtx,
          color: normalizeCssColorToHex6(el.style.color) || inheritedCtx.color,
          font: el.style.fontFamily
            ? resolveOfficeFontName(el.style.fontFamily, inheritedCtx.font)
            : inheritedCtx.font,
          sizeHalfPt: el.style.fontSize
            ? parseCssFontSizeToHalfPt(el.style.fontSize, inheritedCtx.sizeHalfPt)
            : inheritedCtx.sizeHalfPt,
        };

        // Styled template banner / card / callout box: wrap in a shaded 1x1 table so colors & borders persist cleanly in document viewers!
        if ((boxBg && boxBg !== 'FFFFFF') || boxBorder) {
          const innerBlocks = await buildRichDocxBlocksFromHtml(
            el.innerHTML,
            boxCtx,
            lineSpacingTwips,
            maxImgWidthPx - 40
          );
          if (innerBlocks.length > 0) {
            const noneB = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
            const topB = parseDocxBorderFromCss(el.style.borderTop || el.style.border) || noneB;
            const botB = parseDocxBorderFromCss(el.style.borderBottom || el.style.border) || noneB;
            const leftB = parseDocxBorderFromCss(el.style.borderLeft || el.style.border) || noneB;
            const rightB = parseDocxBorderFromCss(el.style.borderRight || el.style.border) || noneB;
            result.push(
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        shading: boxBg
                          ? { type: ShadingType.CLEAR, color: 'auto', fill: boxBg }
                          : undefined,
                        borders: {
                          top: topB,
                          bottom: botB,
                          left: leftB,
                          right: rightB,
                        },
                        margins: { top: 120, bottom: 120, left: 180, right: 180 },
                        children: innerBlocks,
                      }),
                    ],
                  }),
                ],
              })
            );
            result.push(new Paragraph({ spacing: { after: 120 } }));
          }
          continue;
        }

        const hasDirectBlockChildren = Array.from(el.children).some((c) =>
          [
            'div',
            'section',
            'p',
            'table',
            'ul',
            'ol',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'hr',
            'blockquote',
            'header',
            'footer',
          ].includes(c.tagName.toLowerCase())
        );
        if (hasDirectBlockChildren) {
          await walkBlock(el, boxCtx);
        } else {
          const runs = await collectInlineChildren(el, boxCtx);
          const divIndentTwips = Math.round(getElementIndentPx(el) * 15);
          if (runs.length > 0) {
            result.push(
              new Paragraph({
                alignment: resolveDocxAlignment(el.style.textAlign, AlignmentType.LEFT),
                indent: divIndentTwips > 0 ? { left: divIndentTwips } : undefined,
                spacing: { after: 140, line: lineSpacingTwips },
                children: runs,
              })
            );
          }
        }
        continue;
      }

      // Inline element (span, img, svg, strong, a, etc.)
      pendingInline.push(...(await collectInlineChildren(el, inheritedCtx)));
    }

    flushInline();
  };

  await walkBlock(root, baseCtx);
  return result;
}

/**
 * Export Surat as full-fidelity .docx (OpenXML preserving colors, templates, tables, logos, icons,
 * TextArt, shapes, drawings, headers, footers, page numbers & exact margins)
 * or rich document-compatible .doc preserving 100% of original visual design.
 */
export async function downloadSuratAsDocx(
  work: SavedSuratWork,
  extension: 'docx' | 'doc' = 'docx'
): Promise<void> {
  const fileName = `${sanitizeFileName(work.title, 'Surat_Rasmi')}.${extension}`;

  if (extension === 'doc') {
    const richDocHtml = await buildRichWordHtmlDoc(work);
    const docBlob = new Blob(['\uFEFF', richDocHtml], {
      type: 'application/msword;charset=utf-8',
    });
    await triggerReliableBlobDownloadAsync(docBlob, fileName, 15000);
    return;
  }

  const margins = work.margins || DEFAULT_SURAT_MARGINS;
  const mmToTwips = (mm: number) => Math.round(mm * 56.7);
  const isLandscape = work.orientation === 'landscape';
  const fontName = resolveOfficeFontName(work.fontFamily, 'Georgia');
  const parsedPt = Math.max(
    8,
    Math.min(36, Number.parseInt(work.fontSize || '12pt', 10) || 12)
  );
  const docxBodySize = parsedPt * 2;
  const lineSpacingVal = parseFloat(work.lineSpacing || '1.5') || 1.5;
  const lineSpacingTwips = Math.round(lineSpacingVal * 240);
  const baseTextHex = normalizeCssColorToHex6(work.fontColor) || '0A0A0A';
  const pageBgHex = normalizeCssColorToHex6(work.pageColor);

  const baseCtx: InlineRunContext = {
    font: fontName,
    sizeHalfPt: docxBodySize,
    color: baseTextHex,
  };

  const pages =
    work.pages && work.pages.length > 0
      ? work.pages
      : [
          {
            id: 'surat-page-1',
            pageNumber: 1,
            bodyHtml: work.bodyHtml || '',
            textArtItems: work.textArtItems,
            shapeItems: work.shapeItems,
            drawingDataUrl: work.drawingDataUrl,
          },
        ];

  const allChildren: Array<Paragraph | Table> = [];

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const pg = pages[pIdx];
    if (pIdx > 0) {
      allChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }

    // Formal Letterhead on Page 1 when not blank sheet
    if (pIdx === 0 && !work.isBlankSheet) {
      const senderAddressLines = (work.senderAddress || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const recipientAddressLines = (work.recipientAddress || '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      if (work.senderName) {
        allChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: work.senderName,
                bold: true,
                font: fontName,
                color: baseTextHex,
                size: docxBodySize,
              }),
            ],
          })
        );
      }
      for (const line of senderAddressLines) {
        allChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                font: fontName,
                color: baseTextHex,
                size: Math.max(18, docxBodySize - 2),
              }),
            ],
          })
        );
      }
      if (work.senderName || senderAddressLines.length > 0) {
        allChildren.push(
          new Paragraph({
            border: {
              bottom: {
                color: '0A0A0A',
                space: 4,
                style: BorderStyle.SINGLE,
                size: 12,
              },
            },
            spacing: { after: 220 },
          })
        );
      }

      if (work.recipientTitle) {
        allChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: work.recipientTitle,
                bold: true,
                font: fontName,
                color: baseTextHex,
                size: docxBodySize,
              }),
            ],
          })
        );
      }
      for (const line of recipientAddressLines) {
        allChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                font: fontName,
                color: baseTextHex,
                size: Math.max(18, docxBodySize - 2),
              }),
            ],
          })
        );
      }
      if (work.dateText) {
        allChildren.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { before: 100, after: 180 },
            children: [
              new TextRun({
                text: `Tarikh: ${work.dateText}`,
                bold: true,
                font: fontName,
                color: baseTextHex,
                size: Math.max(18, docxBodySize - 2),
              }),
            ],
          })
        );
      }
      if (work.salutation) {
        allChildren.push(
          new Paragraph({
            spacing: { after: 180 },
            children: [
              new TextRun({
                text: work.salutation,
                font: fontName,
                color: baseTextHex,
                size: docxBodySize,
              }),
            ],
          })
        );
      }
      if (work.subject) {
        allChildren.push(
          new Paragraph({
            spacing: { after: 220 },
            children: [
              new TextRun({
                text: work.subject,
                bold: true,
                underline: {},
                font: fontName,
                color: baseTextHex,
                size: docxBodySize,
              }),
            ],
          })
        );
      }
    }

    // Rich body blocks (tables, colors, logos, SVGs, headings, lists, template cards)
    const bodyBlocks = await buildRichDocxBlocksFromHtml(
      pg.bodyHtml || '',
      baseCtx,
      lineSpacingTwips,
      isLandscape ? 720 : 520
    );
    allChildren.push(...bodyBlocks);

    // TextArt items on this page
    const taItems = pg.textArtItems || (pIdx === 0 ? work.textArtItems || [] : []);
    for (const ta of taItems) {
      if (ta.visible === false) continue;
      const asset = await rasterizeTextArtToOfficeAsset(
        ta.text,
        ta.presetId,
        ta.widthPx,
        ta.heightPx,
        ta.fillColor,
        ta.strokeColor,
        ta.strokeWidth,
        ta.opacityPct
      );
      if (asset) {
        const w = Math.min(500, asset.width);
        const h = Math.max(24, Math.round((w * asset.height) / Math.max(1, asset.width)));
        allChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 100 },
            children: [
              new ImageRun({
                type: 'png',
                data: asset.bytes,
                transformation: { width: w, height: h },
              }),
            ],
          })
        );
      }
    }

    // Shape items on this page
    const shapeItems = pg.shapeItems || (pIdx === 0 ? work.shapeItems || [] : []);
    for (const sh of shapeItems) {
      const asset = await rasterizeShapeItemToOfficeAsset(sh);
      if (asset) {
        const w = Math.min(460, asset.width);
        const h = Math.max(24, Math.round((w * asset.height) / Math.max(1, asset.width)));
        allChildren.push(
          new Paragraph({
            spacing: { before: 80, after: 80 },
            children: [
              new ImageRun({
                type: 'png',
                data: asset.bytes,
                transformation: { width: w, height: h },
              }),
            ],
          })
        );
      }
    }

    // Freehand drawing overlay on this page
    const drawUrl = pg.drawingDataUrl || (pIdx === 0 ? work.drawingDataUrl : undefined);
    if (drawUrl) {
      const asset = await rasterizeImageSourceToOfficeAsset(drawUrl, 1200);
      if (asset) {
        const w = Math.min(500, asset.width);
        const h = Math.max(24, Math.round((w * asset.height) / Math.max(1, asset.width)));
        allChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 100 },
            children: [
              new ImageRun({
                type: asset.ext,
                data: asset.bytes,
                transformation: { width: w, height: h },
              }),
            ],
          })
        );
      }
    }

    // Attached images on page 1
    if (pIdx === 0 && work.attachedImages && work.attachedImages.length > 0) {
      for (const att of work.attachedImages) {
        const asset = await rasterizeImageSourceToOfficeAsset(att.dataUrl, 1400);
        if (asset) {
          const w = Math.min(480, asset.width);
          const h = Math.max(24, Math.round((w * asset.height) / Math.max(1, asset.width)));
          allChildren.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 100, after: 100 },
              children: [
                new ImageRun({
                  type: asset.ext,
                  data: asset.bytes,
                  transformation: { width: w, height: h },
                }),
              ],
            })
          );
        }
      }
    }

    // Motto & Signature block on the final page when not blank sheet
    if (pIdx === pages.length - 1 && !work.isBlankSheet) {
      if (work.motto) {
        allChildren.push(
          new Paragraph({
            spacing: { before: 240, after: 200 },
            children: [
              new TextRun({
                text: `"${work.motto}"`,
                bold: true,
                font: fontName,
                color: baseTextHex,
                size: docxBodySize,
              }),
            ],
          })
        );
      }
      if (work.signOffName || work.signOffRole) {
        allChildren.push(
          new Paragraph({
            spacing: { after: 480 },
            children: [
              new TextRun({
                text: 'Saya yang menjalankan amanah,',
                font: fontName,
                color: baseTextHex,
                size: docxBodySize,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: '..................................................',
                font: fontName,
                color: baseTextHex,
                size: Math.max(18, docxBodySize - 2),
              }),
            ],
          })
        );
        if (work.signOffName) {
          allChildren.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `(${work.signOffName})`,
                  bold: true,
                  font: fontName,
                  color: baseTextHex,
                  size: docxBodySize,
                }),
              ],
            })
          );
        }
        if (work.signOffRole) {
          allChildren.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: work.signOffRole,
                  font: fontName,
                  color: baseTextHex,
                  size: Math.max(18, docxBodySize - 2),
                }),
              ],
            })
          );
        }
      }
    }
  }

  if (allChildren.length === 0) {
    allChildren.push(new Paragraph({ children: [new TextRun({ text: '' })] }));
  }

  const hdrText = (work.headerText || '').trim();
  const ftrText = (work.footerText || '').trim();
  const footerRuns: TextRun[] = [];
  if (ftrText) {
    footerRuns.push(
      new TextRun({ text: ftrText, size: 18, color: '475569', font: fontName })
    );
  }
  if (work.showPageNumber) {
    if (ftrText) {
      footerRuns.push(
        new TextRun({ text: '  ·  ', size: 18, color: '475569', font: fontName })
      );
    }
    footerRuns.push(
      new TextRun({
        children: [PageNumber.CURRENT],
        bold: true,
        size: 18,
        color: '0A0A0A',
        font: fontName,
      })
    );
  }

  const doc = new Document({
    background:
      pageBgHex && pageBgHex !== 'FFFFFF'
        ? { color: pageBgHex }
        : undefined,
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: isLandscape
                ? PageOrientation.LANDSCAPE
                : PageOrientation.PORTRAIT,
              width: mmToTwips(isLandscape ? 297 : 210),
              height: mmToTwips(isLandscape ? 210 : 297),
            },
            margin: {
              top: mmToTwips(margins.top),
              bottom: mmToTwips(margins.bottom),
              left: mmToTwips(margins.left),
              right: mmToTwips(margins.right),
            },
          },
        },
        headers: hdrText
          ? {
              default: new Header({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: hdrText,
                        size: 18,
                        color: '475569',
                        font: fontName,
                      }),
                    ],
                  }),
                ],
              }),
            }
          : undefined,
        footers:
          footerRuns.length > 0
            ? {
                default: new Footer({
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: footerRuns,
                    }),
                  ],
                }),
              }
            : undefined,
        children: allChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  await triggerReliableBlobDownloadAsync(blob, fileName, 15000);
}

/**
 * Escape HTML special characters safely
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Helper to get local tag name from an XML Element (ignoring namespace prefix like w:, a:, v:, mc:)
 */
function getLocalTag(el: Element): string {
  return el.localName || el.tagName.split(':').pop() || '';
}

/**
 * Helper to read an attribute by local name or prefixed name
 */
function getXmlAttr(el: Element, localAttrName: string): string | null {
  if (el.hasAttribute(`w:${localAttrName}`)) {
    return el.getAttribute(`w:${localAttrName}`);
  }
  if (el.hasAttribute(`r:${localAttrName}`)) {
    return el.getAttribute(`r:${localAttrName}`);
  }
  if (el.hasAttribute(localAttrName)) {
    return el.getAttribute(localAttrName);
  }
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    if (attr.localName === localAttrName || attr.name.endsWith(`:${localAttrName}`)) {
      return attr.value;
    }
  }
  return null;
}

/**
 * Find direct child element by local tag name
 */
function findDirectChild(parent: Element | null, localTag: string): Element | null {
  if (!parent) return null;
  for (let i = 0; i < parent.children.length; i++) {
    const ch = parent.children[i];
    if (getLocalTag(ch) === localTag) return ch;
  }
  return null;
}

function applyWordTintShade(
  hex: string,
  tintHex?: string | null,
  shadeHex?: string | null
): string {
  const clean = hex.replace(/^#/, '');
  if (clean.length !== 6) return `#${clean}`;
  let r = parseInt(clean.slice(0, 2), 16);
  let g = parseInt(clean.slice(2, 4), 16);
  let b = parseInt(clean.slice(4, 6), 16);

  if (tintHex && /^[0-9a-fA-F]{2}$/.test(tintHex)) {
    const t = parseInt(tintHex, 16) / 255;
    r = Math.round(r * t + 255 * (1 - t));
    g = Math.round(g * t + 255 * (1 - t));
    b = Math.round(b * t + 255 * (1 - t));
  }
  if (shadeHex && /^[0-9a-fA-F]{2}$/.test(shadeHex)) {
    const s = parseInt(shadeHex, 16) / 255;
    r = Math.round(r * s);
    g = Math.round(g * s);
    b = Math.round(b * s);
  }
  const toH = (n: number) =>
    Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0').toUpperCase();
  return `#${toH(r)}${toH(g)}${toH(b)}`;
}

const WORD_HIGHLIGHT_MAP: Record<string, string> = {
  yellow: '#FEF08A',
  green: '#BBF7D0',
  cyan: '#A5F3FC',
  magenta: '#F5D0FE',
  blue: '#BFDBFE',
  red: '#FECACA',
  darkblue: '#1E3A8A',
  darkcyan: '#0E7490',
  darkgreen: '#15803D',
  darkmagenta: '#86198F',
  darkred: '#991B1B',
  darkyellow: '#CA8A04',
  darkgray: '#64748B',
  lightgray: '#E2E8F0',
  black: '#0A0A0A',
  white: '#FFFFFF',
};

function mapWordBorderToCss(bEl: Element | null, resolveClr: (val?: string | null, theme?: string | null, tint?: string | null, shade?: string | null) => string | undefined): string | undefined {
  if (!bEl) return undefined;
  const val = (getXmlAttr(bEl, 'val') || '').toLowerCase();
  if (!val || val === 'none' || val === 'nil') return undefined;
  const szEighths = parseFloat(getXmlAttr(bEl, 'sz') || '4');
  const px = Math.max(1, Math.min(6, Math.round((szEighths / 8) * 1.33)));
  const color =
    resolveClr(
      getXmlAttr(bEl, 'color'),
      getXmlAttr(bEl, 'themeColor'),
      getXmlAttr(bEl, 'themeTint'),
      getXmlAttr(bEl, 'themeShade')
    ) || '#0A0A0A';
  const style =
    val === 'double'
      ? 'double'
      : val.includes('dash')
      ? 'dashed'
      : val.includes('dot')
      ? 'dotted'
      : 'solid';
  return `${px}px ${style} ${color}`;
}

interface DocxResolvedRunStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  vertAlign?: string;
  colorHex?: string;
  fontSizePt?: number;
  fontFamily?: string;
  highlightBg?: string;
  runBg?: string;
}

interface DocxResolvedParaStyle {
  align?: string;
  leftPx?: number;
  rightPx?: number;
  firstLinePx?: number;
  hangingPx?: number;
  spaceBeforePx?: number;
  spaceAfterPx?: number;
  lineHeight?: string;
  bgHex?: string;
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
  numId?: string;
  ilvl?: number;
  pageBreakBefore?: boolean;
  isHeading?: number;
}

interface DocxParsedResult {
  html: string;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
}

/**
 * Deep OpenXML (.docx) parser using JSZip + DOMParser that preserves:
 * - word/theme/theme1.xml theme color palette & tint/shade resolution
 * - word/styles.xml (docDefaults + style inheritance for headings, paragraphs, runs, tables)
 * - word/numbering.xml (ordered 1., a., i. lists and bulleted lists with exact indentation)
 * - word/document.xml sectPr page margins & landscape/portrait orientation
 * - Document Headers (word/header*.xml) & Footers (word/footer*.xml)
 * - Tables (<w:tbl>) with exact rowspan (<w:vMerge>), colspan (<w:gridSpan>), column widths, borders, valign, shading
 * - Textboxes, Shapes, Content Controls, Font Families, ALL Font Sizes, Colors, Highlights, Spacing, Images (<wp:extent>)
 */
async function parseDocxWithOpenXml(arrayBuffer: ArrayBuffer): Promise<DocxParsedResult | null> {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) return null;

  const domParser = new DOMParser();

  // 0. Parse word/theme/theme1.xml
  const wordThemeColors: Record<string, string> = {
    dark1: '#0A0A0A',
    dk1: '#0A0A0A',
    text1: '#0A0A0A',
    light1: '#FFFFFF',
    lt1: '#FFFFFF',
    background1: '#FFFFFF',
    dark2: '#0B1D3A',
    dk2: '#0B1D3A',
    text2: '#0B1D3A',
    light2: '#F1F5F9',
    lt2: '#F1F5F9',
    background2: '#F1F5F9',
    accent1: '#2563EB',
    accent2: '#EA580C',
    accent3: '#64748B',
    accent4: '#D97706',
    accent5: '#0284C7',
    accent6: '#16A34A',
    hyperlink: '#1D4ED8',
    followedhyperlink: '#6D28D9',
  };

  const themeFile = zip.file('word/theme/theme1.xml');
  if (themeFile) {
    try {
      const tXml = await themeFile.async('string');
      const tDoc = domParser.parseFromString(tXml, 'application/xml');
      const clrScheme = Array.from(tDoc.getElementsByTagName('*')).find(
        (el) => getLocalTag(el) === 'clrScheme'
      );
      if (clrScheme) {
        Array.from(clrScheme.children).forEach((ch) => {
          const slot = getLocalTag(ch).toLowerCase();
          const srgb = Array.from(ch.getElementsByTagName('*')).find(
            (e) => getLocalTag(e) === 'srgbClr'
          );
          const sys = Array.from(ch.getElementsByTagName('*')).find(
            (e) => getLocalTag(e) === 'sysClr'
          );
          const val =
            srgb?.getAttribute('val') ||
            sys?.getAttribute('lastClr') ||
            sys?.getAttribute('val');
          if (val && /^[0-9A-Fa-f]{6}$/.test(val)) {
            wordThemeColors[slot] = `#${val.toUpperCase()}`;
          }
        });
        wordThemeColors.dark1 = wordThemeColors.dk1;
        wordThemeColors.text1 = wordThemeColors.dk1;
        wordThemeColors.light1 = wordThemeColors.lt1;
        wordThemeColors.background1 = wordThemeColors.lt1;
        wordThemeColors.dark2 = wordThemeColors.dk2;
        wordThemeColors.text2 = wordThemeColors.dk2;
        wordThemeColors.light2 = wordThemeColors.lt2;
        wordThemeColors.background2 = wordThemeColors.lt2;
      }
    } catch {
      // ignore malformed theme
    }
  }

  const resolveWordColor = (
    valAttr?: string | null,
    themeAttr?: string | null,
    tintAttr?: string | null,
    shadeAttr?: string | null
  ): string | undefined => {
    if (valAttr && valAttr !== 'auto' && valAttr !== 'none' && /^[0-9A-Fa-f]{6}$/.test(valAttr)) {
      return `#${valAttr.toUpperCase()}`;
    }
    if (themeAttr) {
      const base = wordThemeColors[themeAttr.toLowerCase()];
      if (base) {
        return applyWordTintShade(base, tintAttr, shadeAttr);
      }
    }
    return undefined;
  };

  // Helper to extract rPr & pPr from an element
  const readRPr = (rPr: Element | null | undefined): DocxResolvedRunStyle => {
    const out: DocxResolvedRunStyle = {};
    if (!rPr) return out;
    const bEl = findDirectChild(rPr, 'b') || findDirectChild(rPr, 'bCs');
    if (bEl) {
      const v = getXmlAttr(bEl, 'val');
      out.bold = v !== '0' && v !== 'false';
    }
    const iEl = findDirectChild(rPr, 'i') || findDirectChild(rPr, 'iCs');
    if (iEl) {
      const v = getXmlAttr(iEl, 'val');
      out.italic = v !== '0' && v !== 'false';
    }
    const uEl = findDirectChild(rPr, 'u');
    if (uEl) {
      const v = getXmlAttr(uEl, 'val');
      out.underline = v !== 'none' && v !== '0';
    }
    const sEl = findDirectChild(rPr, 'strike') || findDirectChild(rPr, 'dstrike');
    if (sEl) {
      const v = getXmlAttr(sEl, 'val');
      out.strike = v !== '0' && v !== 'false';
    }
    const vaEl = findDirectChild(rPr, 'vertAlign');
    if (vaEl) {
      out.vertAlign = getXmlAttr(vaEl, 'val') || '';
    }
    const colEl = findDirectChild(rPr, 'color');
    if (colEl) {
      const c = resolveWordColor(
        getXmlAttr(colEl, 'val'),
        getXmlAttr(colEl, 'themeColor'),
        getXmlAttr(colEl, 'themeTint'),
        getXmlAttr(colEl, 'themeShade')
      );
      if (c) out.colorHex = c;
    }
    const szEl = findDirectChild(rPr, 'sz') || findDirectChild(rPr, 'szCs');
    if (szEl) {
      const halfPts = Number(getXmlAttr(szEl, 'val'));
      if (!Number.isNaN(halfPts) && halfPts > 0) {
        out.fontSizePt = halfPts / 2;
      }
    }
    const rFontsEl = findDirectChild(rPr, 'rFonts');
    if (rFontsEl) {
      const fName =
        getXmlAttr(rFontsEl, 'ascii') ||
        getXmlAttr(rFontsEl, 'hAnsi') ||
        getXmlAttr(rFontsEl, 'cs');
      if (fName && !fName.startsWith('+')) {
        out.fontFamily = fName;
      }
    }
    const hlEl = findDirectChild(rPr, 'highlight');
    if (hlEl) {
      const hlVal = (getXmlAttr(hlEl, 'val') || '').toLowerCase();
      if (WORD_HIGHLIGHT_MAP[hlVal]) {
        out.highlightBg = WORD_HIGHLIGHT_MAP[hlVal];
      }
    }
    const shdEl = findDirectChild(rPr, 'shd');
    if (shdEl) {
      const bg = resolveWordColor(
        getXmlAttr(shdEl, 'fill'),
        getXmlAttr(shdEl, 'themeFill'),
        getXmlAttr(shdEl, 'themeFillTint'),
        getXmlAttr(shdEl, 'themeFillShade')
      );
      if (bg && bg !== '#FFFFFF') out.runBg = bg;
    }
    return out;
  };

  const readPPr = (pPr: Element | null | undefined): DocxResolvedParaStyle => {
    const out: DocxResolvedParaStyle = {};
    if (!pPr) return out;
    const jcEl = findDirectChild(pPr, 'jc');
    if (jcEl) {
      const jcVal = getXmlAttr(jcEl, 'val');
      if (jcVal === 'center') out.align = 'center';
      else if (jcVal === 'right' || jcVal === 'end') out.align = 'right';
      else if (jcVal === 'both' || jcVal === 'distribute') out.align = 'justify';
      else if (jcVal === 'left' || jcVal === 'start') out.align = 'left';
    }
    const indEl = findDirectChild(pPr, 'ind');
    if (indEl) {
      const leftTw = Number(getXmlAttr(indEl, 'left') || getXmlAttr(indEl, 'start') || '0');
      const rightTw = Number(getXmlAttr(indEl, 'right') || getXmlAttr(indEl, 'end') || '0');
      const firstTw = Number(getXmlAttr(indEl, 'firstLine') || '0');
      const hangTw = Number(getXmlAttr(indEl, 'hanging') || '0');
      if (leftTw > 0) out.leftPx = Math.min(260, Math.round(leftTw / 15));
      if (rightTw > 0) out.rightPx = Math.min(200, Math.round(rightTw / 15));
      if (firstTw > 0) out.firstLinePx = Math.min(140, Math.round(firstTw / 15));
      if (hangTw > 0) out.hangingPx = Math.min(120, Math.round(hangTw / 15));
    }
    const spacingEl = findDirectChild(pPr, 'spacing');
    if (spacingEl) {
      const bef = Number(getXmlAttr(spacingEl, 'before') || '0');
      const aft = Number(getXmlAttr(spacingEl, 'after') || '0');
      const line = Number(getXmlAttr(spacingEl, 'line') || '0');
      const lineRule = getXmlAttr(spacingEl, 'lineRule') || 'auto';
      if (bef > 0) out.spaceBeforePx = Math.min(72, Math.round(bef / 15));
      if (aft >= 0 && getXmlAttr(spacingEl, 'after') !== null) {
        out.spaceAfterPx = Math.min(72, Math.round(aft / 15));
      }
      if (line > 0 && lineRule === 'auto') {
        const lh = Math.max(1.0, Math.min(2.6, Number((line / 240).toFixed(2))));
        out.lineHeight = String(lh);
      }
    }
    const shdEl = findDirectChild(pPr, 'shd');
    if (shdEl) {
      const bg = resolveWordColor(
        getXmlAttr(shdEl, 'fill'),
        getXmlAttr(shdEl, 'themeFill'),
        getXmlAttr(shdEl, 'themeFillTint'),
        getXmlAttr(shdEl, 'themeFillShade')
      );
      if (bg && bg !== '#FFFFFF') out.bgHex = bg;
    }
    const pBdrEl = findDirectChild(pPr, 'pBdr');
    if (pBdrEl) {
      out.borderTop = mapWordBorderToCss(findDirectChild(pBdrEl, 'top'), resolveWordColor);
      out.borderRight = mapWordBorderToCss(findDirectChild(pBdrEl, 'right'), resolveWordColor);
      out.borderBottom = mapWordBorderToCss(findDirectChild(pBdrEl, 'bottom'), resolveWordColor);
      out.borderLeft = mapWordBorderToCss(findDirectChild(pBdrEl, 'left'), resolveWordColor);
    }
    const numPrEl = findDirectChild(pPr, 'numPr');
    if (numPrEl) {
      const numIdEl = findDirectChild(numPrEl, 'numId');
      const ilvlEl = findDirectChild(numPrEl, 'ilvl');
      const nId = numIdEl ? getXmlAttr(numIdEl, 'val') : null;
      if (nId && nId !== '0') {
        out.numId = nId;
        out.ilvl = Number(ilvlEl ? getXmlAttr(ilvlEl, 'val') || '0' : '0') || 0;
      }
    }
    const pgBrk = findDirectChild(pPr, 'pageBreakBefore');
    if (pgBrk && getXmlAttr(pgBrk, 'val') !== '0') {
      out.pageBreakBefore = true;
    }
    return out;
  };

  // 0b. Parse word/styles.xml (docDefaults + named styles with basedOn resolution)
  let docDefaultRun: DocxResolvedRunStyle = {};
  let docDefaultPara: DocxResolvedParaStyle = {};
  const rawStylesMap = new Map<
    string,
    {
      name?: string;
      type?: string;
      basedOn?: string;
      rPr: DocxResolvedRunStyle;
      pPr: DocxResolvedParaStyle;
      tblBg?: string;
      tblCellBorders?: { top?: string; right?: string; bottom?: string; left?: string };
    }
  >();

  const stylesFile = zip.file('word/styles.xml');
  if (stylesFile) {
    try {
      const sXml = await stylesFile.async('string');
      const sDoc = domParser.parseFromString(sXml, 'application/xml');
      const docDefEl = findDirectChild(sDoc.documentElement, 'docDefaults');
      if (docDefEl) {
        const rPrDef = findDirectChild(docDefEl, 'rPrDefault');
        const pPrDef = findDirectChild(docDefEl, 'pPrDefault');
        docDefaultRun = readRPr(findDirectChild(rPrDef, 'rPr'));
        docDefaultPara = readPPr(findDirectChild(pPrDef, 'pPr'));
      }
      const styleEls = Array.from(sDoc.documentElement.children).filter(
        (c) => getLocalTag(c) === 'style'
      );
      for (const st of styleEls) {
        const styleId = getXmlAttr(st, 'styleId');
        if (!styleId) continue;
        const type = getXmlAttr(st, 'type') || '';
        const nameEl = findDirectChild(st, 'name');
        const basedOnEl = findDirectChild(st, 'basedOn');
        const pPr = readPPr(findDirectChild(st, 'pPr'));
        const rPr = readRPr(findDirectChild(st, 'rPr'));
        const nameVal = nameEl ? getXmlAttr(nameEl, 'val') || '' : '';
        if (/^heading\s*1$/i.test(nameVal) || styleId === 'Heading1' || styleId === 'Title') {
          pPr.isHeading = 1;
        } else if (/^heading\s*2$/i.test(nameVal) || styleId === 'Heading2' || styleId === 'Subtitle') {
          pPr.isHeading = 2;
        } else if (/^heading\s*[3-6]$/i.test(nameVal) || /^Heading[3-6]$/i.test(styleId)) {
          pPr.isHeading = 3;
        }
        rawStylesMap.set(styleId, {
          name: nameVal,
          type,
          basedOn: basedOnEl ? getXmlAttr(basedOnEl, 'val') || undefined : undefined,
          rPr,
          pPr,
        });
      }
    } catch {
      // ignore styles parse error
    }
  }

  const resolveStyleChain = (
    styleId: string | null | undefined,
    visited = new Set<string>()
  ): { rPr: DocxResolvedRunStyle; pPr: DocxResolvedParaStyle } => {
    if (!styleId || visited.has(styleId)) {
      return { rPr: { ...docDefaultRun }, pPr: { ...docDefaultPara } };
    }
    visited.add(styleId);
    const entry = rawStylesMap.get(styleId);
    if (!entry) return { rPr: { ...docDefaultRun }, pPr: { ...docDefaultPara } };
    const parent = entry.basedOn
      ? resolveStyleChain(entry.basedOn, visited)
      : { rPr: { ...docDefaultRun }, pPr: { ...docDefaultPara } };
    return {
      rPr: { ...parent.rPr, ...entry.rPr },
      pPr: { ...parent.pPr, ...entry.pPr },
    };
  };

  // 0c. Parse word/numbering.xml for numbered & bulleted list rendering
  interface NumLevelSpec {
    numFmt: string;
    lvlText: string;
    start: number;
    leftPx?: number;
  }
  const abstractNums = new Map<string, Map<number, NumLevelSpec>>();
  const numIdToAbstract = new Map<string, string>();
  const numberingFile = zip.file('word/numbering.xml');
  if (numberingFile) {
    try {
      const nXml = await numberingFile.async('string');
      const nDoc = domParser.parseFromString(nXml, 'application/xml');
      for (let i = 0; i < nDoc.documentElement.children.length; i++) {
        const ch = nDoc.documentElement.children[i];
        const tag = getLocalTag(ch);
        if (tag === 'abstractNum') {
          const absId = getXmlAttr(ch, 'abstractNumId');
          if (!absId) continue;
          const lvls = new Map<number, NumLevelSpec>();
          for (let j = 0; j < ch.children.length; j++) {
            const sub = ch.children[j];
            if (getLocalTag(sub) !== 'lvl') continue;
            const ilvl = parseInt(getXmlAttr(sub, 'ilvl') || '0', 10) || 0;
            const numFmtEl = findDirectChild(sub, 'numFmt');
            const lvlTextEl = findDirectChild(sub, 'lvlText');
            const startEl = findDirectChild(sub, 'start');
            const pPrEl = findDirectChild(sub, 'pPr');
            const indEl = findDirectChild(pPrEl, 'ind');
            const leftTw = indEl ? Number(getXmlAttr(indEl, 'left') || '0') : 0;
            lvls.set(ilvl, {
              numFmt: (numFmtEl ? getXmlAttr(numFmtEl, 'val') : '') || 'bullet',
              lvlText: (lvlTextEl ? getXmlAttr(lvlTextEl, 'val') : '') || '•',
              start: Number(startEl ? getXmlAttr(startEl, 'val') : '1') || 1,
              leftPx: leftTw > 0 ? Math.min(220, Math.round(leftTw / 15)) : undefined,
            });
          }
          abstractNums.set(absId, lvls);
        } else if (tag === 'num') {
          const numId = getXmlAttr(ch, 'numId');
          const absRefEl = findDirectChild(ch, 'abstractNumId');
          const absRef = absRefEl ? getXmlAttr(absRefEl, 'val') : null;
          if (numId && absRef) numIdToAbstract.set(numId, absRef);
        }
      }
    } catch {
      // ignore numbering parse error
    }
  }

  const numCounters = new Map<string, number[]>();
  const toRoman = (num: number, upper: boolean): string => {
    const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    const syms = ['m', 'cm', 'd', 'cd', 'c', 'xc', 'l', 'xl', 'x', 'ix', 'v', 'iv', 'i'];
    let n = Math.max(1, num);
    let r = '';
    for (let i = 0; i < vals.length; i++) {
      while (n >= vals[i]) {
        r += syms[i];
        n -= vals[i];
      }
    }
    return upper ? r.toUpperCase() : r;
  };
  const toAlpha = (num: number, upper: boolean): string => {
    const code = ((Math.max(1, num) - 1) % 26) + (upper ? 65 : 97);
    return String.fromCharCode(code);
  };
  const nextNumberMarker = (numId: string, ilvl: number): { markerHtml: string; leftPx?: number } => {
    const absId = numIdToAbstract.get(numId);
    const spec = absId ? abstractNums.get(absId)?.get(ilvl) : undefined;
    if (!spec || spec.numFmt === 'bullet') {
      const bulletChar = ilvl === 1 ? '&#9675;' : ilvl >= 2 ? '&#9642;' : '&bull;';
      return { markerHtml: `${bulletChar}&nbsp;`, leftPx: spec?.leftPx };
    }
    let arr = numCounters.get(numId);
    if (!arr) {
      arr = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      numCounters.set(numId, arr);
    }
    arr[ilvl] = (arr[ilvl] || spec.start - 1) + 1;
    for (let k = ilvl + 1; k < arr.length; k++) arr[k] = 0;
    const countVal = arr[ilvl];
    let formattedNum = String(countVal);
    if (spec.numFmt === 'lowerLetter') formattedNum = toAlpha(countVal, false);
    else if (spec.numFmt === 'upperLetter') formattedNum = toAlpha(countVal, true);
    else if (spec.numFmt === 'lowerRoman') formattedNum = toRoman(countVal, false);
    else if (spec.numFmt === 'upperRoman') formattedNum = toRoman(countVal, true);

    const lvlTxt = spec.lvlText || `%${ilvl + 1}.`;
    const rendered = lvlTxt.replace(/%(\d+)/g, (_, d) => {
      const lvlIdx = Math.max(0, Number(d) - 1);
      if (lvlIdx === ilvl) return formattedNum;
      return String(arr![lvlIdx] || 1);
    });
    return { markerHtml: `${escapeHtml(rendered)}&nbsp;`, leftPx: spec.leftPx };
  };

  // 1. Load all media images in word/media/* into base64 data URLs
  const mediaDataUrls: Record<string, string> = {};
  const mediaFiles = Object.keys(zip.files).filter((p) =>
    p.startsWith('word/media/')
  );
  for (const mediaPath of mediaFiles) {
    const f = zip.file(mediaPath);
    if (!f) continue;
    try {
      const b64 = await f.async('base64');
      const lower = mediaPath.toLowerCase();
      const mime = lower.endsWith('.png')
        ? 'image/png'
        : lower.endsWith('.gif')
        ? 'image/gif'
        : lower.endsWith('.svg')
        ? 'image/svg+xml'
        : lower.endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg';
      mediaDataUrls[mediaPath] = `data:${mime};base64,${b64}`;
    } catch {
      // skip unreadable image
    }
  }

  // 2. Parse a .rels file to map rId -> target (media or hyperlink)
  const parseRelsFile = async (relsPath: string): Promise<Record<string, string>> => {
    const relsMap: Record<string, string> = {};
    const rf = zip.file(relsPath);
    if (!rf) return relsMap;
    try {
      const xmlStr = await rf.async('string');
      const xmlDoc = domParser.parseFromString(xmlStr, 'application/xml');
      const relNodes = Array.from(xmlDoc.getElementsByTagName('Relationship'));
      for (const rn of relNodes) {
        const id = rn.getAttribute('Id');
        const target = rn.getAttribute('Target');
        if (id && target) {
          const normalized = target.startsWith('/')
            ? target.replace(/^\//, '')
            : target.startsWith('word/')
            ? target
            : `word/${target.replace(/^\.\.\//, '')}`;
          relsMap[id] = mediaDataUrls[normalized] || target;
        }
      }
    } catch {
      // ignore rels error
    }
    return relsMap;
  };

  // 3. Convert an OpenXML node list into HTML
  const convertNodesToHtml = (
    parentEl: Element,
    relsMap: Record<string, string>
  ): string => {
    const parts: string[] = [];

    const renderInlineChildren = (
      container: Element,
      inheritedRunStyle: DocxResolvedRunStyle = {}
    ): string => {
      let out = '';
      for (let i = 0; i < container.children.length; i++) {
        const child = container.children[i];
        const tag = getLocalTag(child);

        if (tag === 'r') {
          out += renderRun(child, inheritedRunStyle);
        } else if (tag === 'hyperlink') {
          const rId = getXmlAttr(child, 'id');
          const href = (rId && relsMap[rId]) || '#';
          const inner = renderInlineChildren(child, inheritedRunStyle);
          if (href && href !== '#' && !href.startsWith('data:')) {
            out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="color: #1D4ED8; text-decoration: underline;">${inner}</a>`;
          } else {
            out += inner;
          }
        } else if (tag === 'sdt') {
          const sdtContent = findDirectChild(child, 'sdtContent');
          if (sdtContent) {
            out += renderInlineChildren(sdtContent, inheritedRunStyle);
          }
        } else if (
          tag === 'ins' ||
          tag === 'smartTag' ||
          tag === 'fldSimple' ||
          tag === 'customXml'
        ) {
          out += renderInlineChildren(child, inheritedRunStyle);
        } else if (tag === 'AlternateContent') {
          const choice = findDirectChild(child, 'Choice') || findDirectChild(child, 'Fallback');
          if (choice) {
            out += renderInlineChildren(choice, inheritedRunStyle);
          }
        }
      }
      return out;
    };

    const renderDrawingOrPict = (drawingEl: Element): string => {
      let html = '';

      const walkDrawing = (node: Element, activeExtent?: { wPx?: number; hPx?: number }) => {
        const tag = getLocalTag(node);
        if (tag === 'AlternateContent') {
          const choice =
            findDirectChild(node, 'Choice') || findDirectChild(node, 'Fallback');
          if (choice) walkDrawing(choice, activeExtent);
          return;
        }
        let nextExtent = activeExtent;
        if (tag === 'inline' || tag === 'anchor') {
          const extEl = findDirectChild(node, 'extent');
          if (extEl) {
            const cx = Number(getXmlAttr(extEl, 'cx') || '0');
            const cy = Number(getXmlAttr(extEl, 'cy') || '0');
            if (cx > 0 || cy > 0) {
              nextExtent = {
                wPx: cx > 0 ? Math.min(680, Math.max(18, Math.round(cx / 9525))) : undefined,
                hPx: cy > 0 ? Math.min(820, Math.max(18, Math.round(cy / 9525))) : undefined,
              };
            }
          }
        }
        if (tag === 'txbxContent' || tag === 'textbox') {
          const boxHtml = convertNodesToHtml(node, relsMap);
          if (boxHtml.trim()) {
            html += `<div style="border: 1px solid #94A3B8; background-color: #F8FAFC; padding: 8px 12px; margin: 6px 0;">${boxHtml}</div>`;
          }
          return;
        }
        if (tag === 'blip') {
          const embedId = getXmlAttr(node, 'embed') || getXmlAttr(node, 'link');
          if (embedId && relsMap[embedId] && relsMap[embedId].startsWith('data:')) {
            const wCss = nextExtent?.wPx ? `width: ${nextExtent.wPx}px;` : '';
            const hCss = 'height: auto; object-fit: contain;';
            html += `<img src="${relsMap[embedId]}" alt="Imej Dokumen" style="${wCss} max-width: 100%; ${hCss}" />`;
          }
          return;
        }
        if (tag === 'imagedata') {
          const relId = getXmlAttr(node, 'id');
          if (relId && relsMap[relId] && relsMap[relId].startsWith('data:')) {
            html += `<img src="${relsMap[relId]}" alt="Imej Dokumen" style="max-width: 100%; height: auto; object-fit: contain;" />`;
          }
          return;
        }
        for (let i = 0; i < node.children.length; i++) {
          walkDrawing(node.children[i], nextExtent);
        }
      };

      walkDrawing(drawingEl);
      return html;
    };

    const renderRun = (
      runEl: Element,
      paraRunDefaults: DocxResolvedRunStyle = {}
    ): string => {
      const rPrEl = findDirectChild(runEl, 'rPr');
      const rStyleId = rPrEl
        ? getXmlAttr(findDirectChild(rPrEl, 'rStyle') || rPrEl, 'val')
        : null;
      const rStyleNode = rPrEl ? findDirectChild(rPrEl, 'rStyle') : null;
      const charStyle = rStyleNode
        ? resolveStyleChain(getXmlAttr(rStyleNode, 'val')).rPr
        : rStyleId && rStyleId !== 'val'
        ? {}
        : {};
      const explicitRun = readRPr(rPrEl);
      const merged: DocxResolvedRunStyle = {
        ...docDefaultRun,
        ...paraRunDefaults,
        ...charStyle,
        ...explicitRun,
      };

      let runContent = '';
      let hasPageBreak = false;
      for (let i = 0; i < runEl.children.length; i++) {
        const ch = runEl.children[i];
        const cTag = getLocalTag(ch);
        if (cTag === 't') {
          const rawTxt = ch.textContent || '';
          const escaped = escapeHtml(rawTxt).replace(/  +/g, (m) =>
            '&nbsp;'.repeat(m.length)
          );
          runContent += escaped;
        } else if (cTag === 'tab') {
          runContent += '&emsp;&emsp;';
        } else if (cTag === 'br') {
          if (getXmlAttr(ch, 'type') === 'page') {
            hasPageBreak = true;
          } else {
            runContent += '<br/>';
          }
        } else if (cTag === 'cr') {
          runContent += '<br/>';
        } else if (cTag === 'noBreakHyphen') {
          runContent += '&#8209;';
        } else if (cTag === 'softHyphen') {
          runContent += '&shy;';
        } else if (cTag === 'drawing' || cTag === 'pict' || cTag === 'AlternateContent') {
          runContent += renderDrawingOrPict(ch);
        }
      }

      if (hasPageBreak && !runContent) {
        return '<!-- PAGE_BREAK -->';
      }
      if (!runContent) return '';

      if (merged.vertAlign === 'superscript') runContent = `<sup>${runContent}</sup>`;
      if (merged.vertAlign === 'subscript') runContent = `<sub>${runContent}</sub>`;
      if (merged.strike) runContent = `<s>${runContent}</s>`;
      if (merged.underline) runContent = `<u>${runContent}</u>`;
      if (merged.italic) runContent = `<em>${runContent}</em>`;
      if (merged.bold) runContent = `<strong>${runContent}</strong>`;

      const styles: string[] = [];
      if (merged.colorHex) styles.push(`color: ${merged.colorHex}`);
      if (merged.fontSizePt && merged.fontSizePt > 0) {
        styles.push(`font-size: ${merged.fontSizePt}pt`);
      }
      if (merged.fontFamily) {
        styles.push(`font-family: '${merged.fontFamily.replace(/'/g, '')}', sans-serif`);
      }
      const bg = merged.highlightBg || merged.runBg;
      if (bg) styles.push(`background-color: ${bg}`);

      const prefix = hasPageBreak ? '<!-- PAGE_BREAK -->' : '';
      if (styles.length > 0) {
        return `${prefix}<span style="${styles.join('; ')}">${runContent}</span>`;
      }
      return `${prefix}${runContent}`;
    };

    const renderParagraph = (pEl: Element): string => {
      const pPrEl = findDirectChild(pEl, 'pPr');
      const pStyleEl = findDirectChild(pPrEl, 'pStyle');
      const styleId = pStyleEl ? getXmlAttr(pStyleEl, 'val') : null;
      const inherited = resolveStyleChain(styleId);
      const explicitP = readPPr(pPrEl);
      const pRunEl = findDirectChild(pPrEl, 'rPr');
      const mergedPara: DocxResolvedParaStyle = {
        ...inherited.pPr,
        ...explicitP,
      };
      const mergedParaRun: DocxResolvedRunStyle = {
        ...inherited.rPr,
        ...readRPr(pRunEl),
      };

      const styles: string[] = [];
      let prefixMarker = '';

      if (mergedPara.align) styles.push(`text-align: ${mergedPara.align}`);
      if (mergedPara.leftPx) styles.push(`padding-left: ${mergedPara.leftPx}px`);
      if (mergedPara.rightPx) styles.push(`padding-right: ${mergedPara.rightPx}px`);
      if (mergedPara.firstLinePx) styles.push(`text-indent: ${mergedPara.firstLinePx}px`);
      if (mergedPara.spaceBeforePx) styles.push(`margin-top: ${mergedPara.spaceBeforePx}px`);
      if (mergedPara.spaceAfterPx !== undefined) styles.push(`margin-bottom: ${mergedPara.spaceAfterPx}px`);
      if (mergedPara.lineHeight) styles.push(`line-height: ${mergedPara.lineHeight}`);
      if (mergedPara.bgHex) {
        styles.push(`background-color: ${mergedPara.bgHex}`);
        styles.push('padding: 4px 8px');
      }
      if (mergedPara.borderTop) styles.push(`border-top: ${mergedPara.borderTop}; padding-top: 4px`);
      if (mergedPara.borderRight) styles.push(`border-right: ${mergedPara.borderRight}`);
      if (mergedPara.borderBottom) styles.push(`border-bottom: ${mergedPara.borderBottom}; padding-bottom: 4px`);
      if (mergedPara.borderLeft) styles.push(`border-left: ${mergedPara.borderLeft}`);

      if (mergedPara.numId) {
        const markerInfo = nextNumberMarker(mergedPara.numId, mergedPara.ilvl || 0);
        prefixMarker = markerInfo.markerHtml;
        if (!mergedPara.leftPx) {
          styles.push(`padding-left: ${markerInfo.leftPx || 24 + (mergedPara.ilvl || 0) * 16}px`);
        }
      }

      const inner = renderInlineChildren(pEl, mergedParaRun);
      const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : '';
      const breakPrefix = mergedPara.pageBreakBefore ? '<!-- PAGE_BREAK -->' : '';

      if (inner.includes('<!-- PAGE_BREAK -->') && !inner.replace(/<!-- PAGE_BREAK -->/g, '').trim()) {
        return '<!-- PAGE_BREAK -->';
      }

      if (!inner.trim()) {
        if (mergedPara.borderBottom) {
          return `${breakPrefix}<hr style="border: 0; border-top: ${mergedPara.borderBottom}; margin: 6px 0;" />`;
        }
        if (mergedPara.spaceBeforePx || mergedPara.spaceAfterPx || mergedPara.bgHex) {
          return `${breakPrefix}<p${styleAttr}>&nbsp;</p>`;
        }
        return breakPrefix;
      }

      const tagName =
        mergedPara.isHeading === 1
          ? 'h1'
          : mergedPara.isHeading === 2
          ? 'h2'
          : mergedPara.isHeading === 3
          ? 'h3'
          : 'p';

      return `${breakPrefix}<${tagName}${styleAttr}>${prefixMarker}${inner}</${tagName}>`;
    };

    const renderTable = (tblEl: Element): string => {
      // 1. Read table grid column widths (<w:tblGrid><w:gridCol w:w="..."/></w:tblGrid>)
      const gridColWidthsPx: number[] = [];
      const tblGrid = findDirectChild(tblEl, 'tblGrid');
      if (tblGrid) {
        for (let i = 0; i < tblGrid.children.length; i++) {
          const gc = tblGrid.children[i];
          if (getLocalTag(gc) === 'gridCol') {
            const wTw = Number(getXmlAttr(gc, 'w') || '0');
            if (wTw > 0) gridColWidthsPx.push(Math.round(wTw / 15));
          }
        }
      }
      const totalGridPx = gridColWidthsPx.reduce((a, b) => a + b, 0);

      let defaultBorderCss = '1px solid #0A0A0A';
      let hasExplicitBorder = true;
      const tblPr = findDirectChild(tblEl, 'tblPr');
      let tblBgHex: string | undefined;
      if (tblPr) {
        const tblShd = findDirectChild(tblPr, 'shd');
        if (tblShd) {
          tblBgHex = resolveWordColor(
            getXmlAttr(tblShd, 'fill'),
            getXmlAttr(tblShd, 'themeFill'),
            getXmlAttr(tblShd, 'themeFillTint'),
            getXmlAttr(tblShd, 'themeFillShade')
          );
        }
        const tblBorders = findDirectChild(tblPr, 'tblBorders');
        if (tblBorders) {
          const topB = findDirectChild(tblBorders, 'top');
          const insideH = findDirectChild(tblBorders, 'insideH');
          const insideV = findDirectChild(tblBorders, 'insideV');
          const leftB = findDirectChild(tblBorders, 'left');
          if (
            topB &&
            getXmlAttr(topB, 'val') === 'none' &&
            (!insideH || getXmlAttr(insideH, 'val') === 'none') &&
            (!insideV || getXmlAttr(insideV, 'val') === 'none') &&
            (!leftB || getXmlAttr(leftB, 'val') === 'none')
          ) {
            hasExplicitBorder = false;
            defaultBorderCss = '1px dashed #CBD5E1';
          } else {
            const mapped =
              mapWordBorderToCss(insideH, resolveWordColor) ||
              mapWordBorderToCss(topB, resolveWordColor);
            if (mapped) defaultBorderCss = mapped;
          }
        }
      }

      // 2. Collect raw rows & cells first so we can accurately compute rowspan for <w:vMerge>
      interface ParsedCellMeta {
        tcEl: Element;
        gridColStart: number;
        colSpan: number;
        rowSpan: number;
        vMergeMode: 'none' | 'restart' | 'continue';
        cellStyles: string[];
        skip: boolean;
      }
      const gridRows: { cells: ParsedCellMeta[]; rowHeightPx?: number; isHeaderRow?: boolean }[] = [];

      for (let r = 0; r < tblEl.children.length; r++) {
        const trEl = tblEl.children[r];
        if (getLocalTag(trEl) !== 'tr') continue;
        const trPr = findDirectChild(trEl, 'trPr');
        let rowHeightPx: number | undefined;
        let isHeaderRow = false;
        if (trPr) {
          const trHeightEl = findDirectChild(trPr, 'trHeight');
          if (trHeightEl) {
            const hTw = Number(getXmlAttr(trHeightEl, 'val') || '0');
            if (hTw > 0) rowHeightPx = Math.round(hTw / 15);
          }
          if (findDirectChild(trPr, 'tblHeader')) isHeaderRow = true;
        }

        const rowCells: ParsedCellMeta[] = [];
        let colCursor = 0;

        for (let c = 0; c < trEl.children.length; c++) {
          const tcNode = trEl.children[c];
          const tcTag = getLocalTag(tcNode);
          let targetCellEl: Element | null = null;
          if (tcTag === 'tc') targetCellEl = tcNode;
          else if (tcTag === 'sdt') {
            targetCellEl = findDirectChild(findDirectChild(tcNode, 'sdtContent'), 'tc');
          }
          if (!targetCellEl) continue;

          const tcPr = findDirectChild(targetCellEl, 'tcPr');
          let colSpan = 1;
          let vMergeMode: 'none' | 'restart' | 'continue' = 'none';
          const cellStyles: string[] = ['padding: 6px 9px', 'vertical-align: top'];

          if (tcPr) {
            const gridSpanEl = findDirectChild(tcPr, 'gridSpan');
            if (gridSpanEl) {
              const spanVal = Number(getXmlAttr(gridSpanEl, 'val'));
              if (spanVal > 1) colSpan = spanVal;
            }
            const vMergeEl = findDirectChild(tcPr, 'vMerge');
            if (vMergeEl) {
              const mv = getXmlAttr(vMergeEl, 'val');
              vMergeMode = mv === 'restart' ? 'restart' : 'continue';
            }

            // Column width percentage from tblGrid or tcW
            const tcWEl = findDirectChild(tcPr, 'tcW');
            if (totalGridPx > 0 && gridColWidthsPx.length > colCursor) {
              let spanPx = 0;
              for (let s = 0; s < colSpan; s++) {
                spanPx += gridColWidthsPx[colCursor + s] || 0;
              }
              if (spanPx > 0) {
                cellStyles.push(`width: ${Math.max(4, Math.round((spanPx / totalGridPx) * 100))}%`);
              }
            } else if (tcWEl) {
              const wVal = Number(getXmlAttr(tcWEl, 'w') || '0');
              const wType = getXmlAttr(tcWEl, 'type') || '';
              if (wType === 'pct' && wVal > 0) {
                cellStyles.push(`width: ${Math.max(4, Math.min(100, Math.round(wVal / 50)))}%`);
              }
            }

            const vAlignEl = findDirectChild(tcPr, 'vAlign');
            if (vAlignEl) {
              const va = getXmlAttr(vAlignEl, 'val');
              if (va === 'center') cellStyles.push('vertical-align: middle');
              else if (va === 'bottom') cellStyles.push('vertical-align: bottom');
            }

            const shdEl = findDirectChild(tcPr, 'shd');
            if (shdEl) {
              const fillClr = resolveWordColor(
                getXmlAttr(shdEl, 'fill'),
                getXmlAttr(shdEl, 'themeFill'),
                getXmlAttr(shdEl, 'themeFillTint'),
                getXmlAttr(shdEl, 'themeFillShade')
              );
              if (fillClr && fillClr !== '#FFFFFF') {
                cellStyles.push(`background-color: ${fillClr}`);
              } else if (tblBgHex && tblBgHex !== '#FFFFFF') {
                cellStyles.push(`background-color: ${tblBgHex}`);
              }
            }

            const tcBordersEl = findDirectChild(tcPr, 'tcBorders');
            if (tcBordersEl) {
              const bTop = mapWordBorderToCss(findDirectChild(tcBordersEl, 'top'), resolveWordColor);
              const bRight = mapWordBorderToCss(findDirectChild(tcBordersEl, 'right'), resolveWordColor);
              const bBottom = mapWordBorderToCss(findDirectChild(tcBordersEl, 'bottom'), resolveWordColor);
              const bLeft = mapWordBorderToCss(findDirectChild(tcBordersEl, 'left'), resolveWordColor);
              cellStyles.push(`border-top: ${bTop || defaultBorderCss}`);
              cellStyles.push(`border-right: ${bRight || defaultBorderCss}`);
              cellStyles.push(`border-bottom: ${bBottom || defaultBorderCss}`);
              cellStyles.push(`border-left: ${bLeft || defaultBorderCss}`);
            } else {
              cellStyles.push(`border: ${defaultBorderCss}`);
            }
          } else {
            cellStyles.push(`border: ${defaultBorderCss}`);
          }

          rowCells.push({
            tcEl: targetCellEl,
            gridColStart: colCursor,
            colSpan,
            rowSpan: 1,
            vMergeMode,
            cellStyles,
            skip: false,
          });
          colCursor += colSpan;
        }
        if (rowCells.length > 0) {
          gridRows.push({ cells: rowCells, rowHeightPx, isHeaderRow });
        }
      }

      // 3. Resolve vMerge spans vertically cleanly so columns never shift
      for (let r = 0; r < gridRows.length; r++) {
        for (const cell of gridRows[r].cells) {
          if (cell.vMergeMode === 'continue') {
            // Find active cell above at the same gridColStart
            let mergedUp = false;
            for (let up = r - 1; up >= 0; up--) {
              const above = gridRows[up].cells.find(
                (ac) => !ac.skip && ac.gridColStart === cell.gridColStart
              );
              if (above) {
                if (above.vMergeMode === 'restart') {
                  above.rowSpan += 1;
                  cell.skip = true;
                  mergedUp = true;
                }
                break;
              }
            }
            if (!mergedUp && (cell.tcEl.textContent || '').trim() === '') {
              // Orphan empty continuation still preserves table column if no restart above
            }
          }
        }
      }

      // 4. Emit HTML rows
      const rowsHtml: string[] = [];
      for (const gr of gridRows) {
        const cellsHtml: string[] = [];
        for (const cm of gr.cells) {
          if (cm.skip) continue;
          const attrs: string[] = [];
          if (cm.colSpan > 1) attrs.push(`colspan="${cm.colSpan}"`);
          if (cm.rowSpan > 1) attrs.push(`rowspan="${cm.rowSpan}"`);
          const cellInner = convertNodesToHtml(cm.tcEl, relsMap);
          const tag = gr.isHeaderRow ? 'th' : 'td';
          cellsHtml.push(
            `<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''} style="${cm.cellStyles.join('; ')}">${
              cellInner || '&nbsp;'
            }</${tag}>`
          );
        }
        if (cellsHtml.length > 0) {
          const trStyle = gr.rowHeightPx ? ` style="height: ${gr.rowHeightPx}px"` : '';
          rowsHtml.push(`<tr${trStyle}>${cellsHtml.join('')}</tr>`);
        }
      }

      if (rowsHtml.length === 0) return '';
      const borderAttr = hasExplicitBorder ? '' : ' data-borderless="true"';
      return `<table${borderAttr} style="width: 100%; border-collapse: collapse; margin: 10px 0;"><tbody>${rowsHtml.join(
        ''
      )}</tbody></table>`;
    };

    for (let i = 0; i < parentEl.children.length; i++) {
      const node = parentEl.children[i];
      const tag = getLocalTag(node);

      if (tag === 'p') {
        const pHtml = renderParagraph(node);
        if (pHtml) parts.push(pHtml);
      } else if (tag === 'tbl') {
        const tblHtml = renderTable(node);
        if (tblHtml) parts.push(tblHtml);
      } else if (tag === 'sdt') {
        const sdtContent = findDirectChild(node, 'sdtContent');
        if (sdtContent) {
          const sdtHtml = convertNodesToHtml(sdtContent, relsMap);
          if (sdtHtml) parts.push(sdtHtml);
        }
      } else if (tag === 'AlternateContent') {
        const choice =
          findDirectChild(node, 'Choice') || findDirectChild(node, 'Fallback');
        if (choice) {
          const altHtml = convertNodesToHtml(choice, relsMap);
          if (altHtml) parts.push(altHtml);
        }
      } else if (tag === 'body' || tag === 'txbxContent' || tag === 'customXml') {
        const innerHtml = convertNodesToHtml(node, relsMap);
        if (innerHtml) parts.push(innerHtml);
      }
    }

    return parts.join('');
  };

  const fullSections: string[] = [];

  // 4. Parse Document Headers (header1.xml, header2.xml, header3.xml)
  const headerPaths = Object.keys(zip.files)
    .filter((p) => /^word\/header\d*\.xml$/i.test(p))
    .sort();

  const seenHeaderTexts = new Set<string>();
  for (const hPath of headerPaths) {
    const hf = zip.file(hPath);
    if (!hf) continue;
    try {
      const hXmlStr = await hf.async('string');
      const hDoc = domParser.parseFromString(hXmlStr, 'application/xml');
      const hRoot = hDoc.documentElement;
      const hFileName = hPath.split('/').pop()!;
      const hRels = await parseRelsFile(`word/_rels/${hFileName}.rels`);
      const hHtml = convertNodesToHtml(hRoot, hRels);
      const plainCheck = hHtml.replace(/<[^>]+>/g, '').trim();
      if ((plainCheck || hHtml.includes('<img')) && !seenHeaderTexts.has(hHtml)) {
        seenHeaderTexts.add(hHtml);
        fullSections.push(
          `<div class="docx-header" style="padding-bottom: 8px; margin-bottom: 10px;">${hHtml}</div>`
        );
      }
    } catch {
      // ignore malformed header
    }
  }

  // 5. Parse Main Document Body (word/document.xml) + sectPr margins/orientation
  const docXmlStr = await docXmlFile.async('string');
  const docXml = domParser.parseFromString(docXmlStr, 'application/xml');
  const docRels = await parseRelsFile('word/_rels/document.xml.rels');
  const bodyEl =
    findDirectChild(docXml.documentElement, 'body') || docXml.documentElement;

  let parsedMargins: PageMargins | undefined;
  let parsedOrientation: 'portrait' | 'landscape' | undefined;
  const sectPrEl =
    findDirectChild(bodyEl, 'sectPr') ||
    Array.from(docXml.getElementsByTagName('*')).find((el) => getLocalTag(el) === 'sectPr');
  if (sectPrEl) {
    const pgSz = findDirectChild(sectPrEl, 'pgSz');
    if (pgSz) {
      const orient = getXmlAttr(pgSz, 'orient');
      const wTw = Number(getXmlAttr(pgSz, 'w') || '0');
      const hTw = Number(getXmlAttr(pgSz, 'h') || '0');
      if (orient === 'landscape' || (wTw > 0 && hTw > 0 && wTw > hTw)) {
        parsedOrientation = 'landscape';
      } else if (wTw > 0 && hTw > 0) {
        parsedOrientation = 'portrait';
      }
    }
    const pgMar = findDirectChild(sectPrEl, 'pgMar');
    if (pgMar) {
      const twipsToMm = (attr: string, fb: number) => {
        const val = Number(getXmlAttr(pgMar, attr) || '0');
        if (!val || val < 0) return fb;
        return Math.min(65, Math.max(8, Math.round(val / 56.7)));
      };
      parsedMargins = {
        top: twipsToMm('top', DEFAULT_SURAT_MARGINS.top),
        bottom: twipsToMm('bottom', DEFAULT_SURAT_MARGINS.bottom),
        left: twipsToMm('left', DEFAULT_SURAT_MARGINS.left),
        right: twipsToMm('right', DEFAULT_SURAT_MARGINS.right),
      };
    }
  }

  const bodyHtml = convertNodesToHtml(bodyEl, docRels);
  if (bodyHtml.trim()) {
    fullSections.push(bodyHtml);
  }

  // 6. Parse Document Footers (footer1.xml, footer2.xml, footer3.xml)
  const footerPaths = Object.keys(zip.files)
    .filter((p) => /^word\/footer\d*\.xml$/i.test(p))
    .sort();

  const seenFooterTexts = new Set<string>();
  for (const fPath of footerPaths) {
    const ff = zip.file(fPath);
    if (!ff) continue;
    try {
      const fXmlStr = await ff.async('string');
      const fDoc = domParser.parseFromString(fXmlStr, 'application/xml');
      const fRoot = fDoc.documentElement;
      const fFileName = fPath.split('/').pop()!;
      const fRels = await parseRelsFile(`word/_rels/${fFileName}.rels`);
      const fHtml = convertNodesToHtml(fRoot, fRels);
      const plainCheck = fHtml.replace(/<[^>]+>/g, '').trim();
      if ((plainCheck || fHtml.includes('<img')) && !seenFooterTexts.has(fHtml)) {
        seenFooterTexts.add(fHtml);
        fullSections.push(
          `<div class="docx-footer" style="padding-top: 8px; margin-top: 12px; font-size: 0.9em; color: #334155;">${fHtml}</div>`
        );
      }
    } catch {
      // ignore malformed footer
    }
  }

  const combined = fullSections.join('');
  return combined.trim()
    ? {
        html: combined,
        margins: parsedMargins,
        orientation: parsedOrientation,
      }
    : null;
}

/**
 * Convert RTF content ({\rtf1...}) into styled HTML paragraphs preserving basic bold/italic/underline/align
 */
function parseRtfToHtml(rtf: string): string {
  const cleaned = rtf
    .replace(/\\par\b/g, '\n')
    .replace(/\\line\b/g, '\n')
    .replace(/\\tab\b/g, '    ')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/\\u(-?\d+)\??/g, (_, code) => {
      const num = Number(code);
      return String.fromCharCode(num < 0 ? num + 65536 : num);
    })
    .replace(/\{\\\*[^{}]*\}/g, '')
    .replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict)[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '')
    .replace(/\\qc\b/g, '[[ALIGN_CENTER]]')
    .replace(/\\qr\b/g, '[[ALIGN_RIGHT]]')
    .replace(/\\qj\b/g, '[[ALIGN_JUSTIFY]]')
    .replace(/\\b0\b/g, '[[/B]]')
    .replace(/\\b\b/g, '[[B]]')
    .replace(/\\i0\b/g, '[[/I]]')
    .replace(/\\i\b/g, '[[I]]')
    .replace(/\\ulnone\b/g, '[[/U]]')
    .replace(/\\ul\b/g, '[[U]]')
    .replace(/\\[a-zA-Z]+-?\d*\s?/g, '')
    .replace(/[{}]/g, '');

  return cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      let align = '';
      if (l.includes('[[ALIGN_CENTER]]')) align = ' style="text-align: center"';
      else if (l.includes('[[ALIGN_RIGHT]]')) align = ' style="text-align: right"';
      else if (l.includes('[[ALIGN_JUSTIFY]]')) align = ' style="text-align: justify"';
      const stripped = l
        .replace(/\[\[ALIGN_(?:CENTER|RIGHT|JUSTIFY)\]\]/g, '');
      let escaped = escapeHtml(stripped)
        .replace(/\[\[B\]\]/g, '<strong>')
        .replace(/\[\[\/B\]\]/g, '</strong>')
        .replace(/\[\[I\]\]/g, '<em>')
        .replace(/\[\[\/I\]\]/g, '</em>')
        .replace(/\[\[U\]\]/g, '<u>')
        .replace(/\[\[\/U\]\]/g, '</u>');
      // Balance unclosed inline tags safely per paragraph
      const bOpen = (escaped.match(/<strong>/g) || []).length;
      const bClose = (escaped.match(/<\/strong>/g) || []).length;
      if (bOpen > bClose) escaped += '</strong>'.repeat(bOpen - bClose);
      const iOpen = (escaped.match(/<em>/g) || []).length;
      const iClose = (escaped.match(/<\/em>/g) || []).length;
      if (iOpen > iClose) escaped += '</em>'.repeat(iOpen - iClose);
      const uOpen = (escaped.match(/<u>/g) || []).length;
      const uClose = (escaped.match(/<\/u>/g) || []).length;
      if (uOpen > uClose) escaped += '</u>'.repeat(uOpen - uClose);
      return `<p${align}>${escaped}</p>`;
    })
    .join('');
}

/**
 * Extract readable text paragraphs from legacy binary .doc (OLE2 97-2003) using OLE2 document stream first
 */
function extractTextFromBinaryDoc(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);

  // Check if file is RTF, HTML or XML disguised as .doc
  const utf8Sample = new TextDecoder('utf-8', { fatal: false }).decode(
    bytes.slice(0, Math.min(bytes.length, 4096))
  );
  if (utf8Sample.trim().startsWith('{\\rtf')) {
    const fullRtf = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    return parseRtfToHtml(fullRtf);
  }
  if (/<(?:html|body|p|table|div|w:wordDocument)\b/i.test(utf8Sample)) {
    const fullHtml = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const bodyMatch = fullHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    return bodyMatch ? bodyMatch[1] : fullHtml;
  }

  const isOle2 =
    bytes.length > 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0;

  if (!isOle2) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    return text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => `<p>${escapeHtml(l)}</p>`)
      .join('');
  }

  // Extract strictly from WordDocument stream when OLE2 is valid so we never mix FAT/table noise or duplicate text
  const streams = parseOle2Streams(buffer);
  const wordDocStream = streams.get('WordDocument') || bytes;

  // Try to read FIB ccpText & fcMin from document stream header (97-2003 FibBase + FibRgLw97)
  const extractedChunks: string[] = [];
  if (wordDocStream.length >= 256) {
    const dv = new DataView(wordDocStream.buffer, wordDocStream.byteOffset, wordDocStream.byteLength);
    const fcMin = dv.getUint32(0x18, true);
    const fcMac = dv.getUint32(0x1c, true);
    if (fcMin >= 512 && fcMac > fcMin && fcMac <= wordDocStream.length) {
      const textSlice = wordDocStream.subarray(fcMin, fcMac);
      let cur = '';
      let utf16Chars = 0;
      for (let i = 0; i + 1 < textSlice.length; i += 2) {
        const code = textSlice[i] | (textSlice[i + 1] << 8);
        if ((code >= 32 && code <= 126) || code === 13 || code === 10 || code === 9 || (code >= 160 && code <= 687)) {
          cur += code === 13 || code === 10 ? '\n' : code === 9 ? ' ' : String.fromCharCode(code);
          utf16Chars++;
        } else if (code === 7) {
          cur += '\t';
        }
      }
      if (utf16Chars > 8 && cur.trim()) {
        extractedChunks.push(cur);
      } else {
        let ansi = '';
        for (let i = 0; i < textSlice.length; i++) {
          const b = textSlice[i];
          if ((b >= 32 && b <= 126) || b === 13 || b === 10 || b === 9 || b >= 160) {
            ansi += b === 13 || b === 10 ? '\n' : b === 9 ? ' ' : String.fromCharCode(b);
          } else if (b === 7) {
            ansi += '\t';
          }
        }
        if (ansi.trim()) extractedChunks.push(ansi);
      }
    }
  }

  // Fallback scan inside WordDocument stream only if FIB slice yielded nothing
  if (extractedChunks.length === 0) {
    let currentUtf16 = '';
    for (let i = 0; i + 1 < wordDocStream.length; i += 2) {
      const code = wordDocStream[i] | (wordDocStream[i + 1] << 8);
      if (
        (code >= 32 && code <= 126) ||
        code === 10 ||
        code === 13 ||
        code === 9 ||
        (code >= 160 && code <= 687) ||
        (code >= 8192 && code <= 8303)
      ) {
        currentUtf16 += String.fromCharCode(code);
      } else {
        if (currentUtf16.trim().length >= 8) {
          extractedChunks.push(currentUtf16.trim());
        }
        currentUtf16 = '';
      }
    }
    if (currentUtf16.trim().length >= 8) {
      extractedChunks.push(currentUtf16.trim());
    }

    if (extractedChunks.length === 0) {
      let currentAscii = '';
      for (let i = 0; i < wordDocStream.length; i++) {
        const b = wordDocStream[i];
        if ((b >= 32 && b <= 126) || b === 10 || b === 13 || b === 9) {
          currentAscii += String.fromCharCode(b);
        } else {
          if (currentAscii.trim().length >= 12) {
            extractedChunks.push(currentAscii.trim());
          }
          currentAscii = '';
        }
      }
      if (currentAscii.trim().length >= 12) {
        extractedChunks.push(currentAscii.trim());
      }
    }
  }

  const noisePatterns =
    /^(?:Root Entry|WordDocument|1Table|0Table|SummaryInformation|DocumentSummaryInformation|CompObj|Normal\.dotm?|Microsoft Word|MSWordDoc|Word\.Document\.\d+|Times New Roman|Calibri|Arial|_PID_|bjbj)/i;

  const cleanLines: string[] = [];
  const seenLineSet = new Set<string>();
  for (const chunk of extractedChunks) {
    const lines = chunk.split(/[\r\n]+/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length < 2) continue;
      if (noisePatterns.test(trimmed)) continue;
      if (!/[a-zA-Z0-9\u00C0-\u024F]/.test(trimmed)) continue;
      if (seenLineSet.has(trimmed)) continue;
      seenLineSet.add(trimmed);
      cleanLines.push(`<p>${escapeHtml(trimmed)}</p>`);
    }
  }

  return cleanLines.join('') || '<p></p>';
}

/**
 * Parse an uploaded .docx or .doc file into Surat content with full fidelity
 */
export async function parseWordFileToSurat(
  file: File
): Promise<{
  title: string;
  format: 'docx' | 'doc';
  bodyHtml: string;
  subject?: string;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
}> {
  const ext = file.name.toLowerCase().endsWith('.doc') ? 'doc' : 'docx';
  const cleanTitle = file.name.replace(/\.(docx|doc|dotx|dot|rtf|txt|html)$/i, '') || 'Surat Diimport';
  const arrayBuffer = await file.arrayBuffer();

  // 1. First try our comprehensive OpenXML (.docx) parser (Theme, Styles, Numbering, Headers, Footers, Tables w/ rowspan+colspan, Margins, Images)
  try {
    const openXmlRes = await parseDocxWithOpenXml(arrayBuffer);
    if (openXmlRes && openXmlRes.html.trim()) {
      return {
        title: cleanTitle,
        format: ext,
        bodyHtml: openXmlRes.html,
        margins: openXmlRes.margins,
        orientation: openXmlRes.orientation,
      };
    }
  } catch {
    // Proceed to mammoth fallback
  }

  // 2. Fallback to Mammoth with enhanced styleMap (preserving underlines, headings, and tables)
  try {
    const result = await mammoth.convertToHtml(
      { arrayBuffer },
      {
        styleMap: [
          'u => u',
          'b => strong',
          'i => em',
          'strike => s',
          "p[style-name='Title'] => h1:fresh",
          "p[style-name='Subtitle'] => h2:fresh",
        ],
        includeDefaultStyleMap: true,
      }
    );
    if (result.value && result.value.trim()) {
      return {
        title: cleanTitle,
        format: ext,
        bodyHtml: result.value,
      };
    }
  } catch {
    // Proceed to RTF / HTML / Binary .doc parser
  }

  // 3. Fallback for legacy .doc (RTF, HTML-in-.doc, OLE2 binary .doc, or plain text)
  const fallbackHtml = extractTextFromBinaryDoc(arrayBuffer);

  return {
    title: cleanTitle,
    format: ext,
    bodyHtml: fallbackHtml || '<p></p>',
  };
}

/**
 * Print / Export Surat as PDF respecting editable PageMargins, PaperSizeFormat (A2..A6, Letter, etc.), multi-page separation, and embedded tables
 */
export function exportSuratToPdf(
  work: SavedSuratWork,
  paperSize: PaperSizeFormat = 'a4',
  overrideOrientation?: 'portrait' | 'landscape'
): void {
  const margins: PageMargins = work.margins || DEFAULT_SURAT_MARGINS;
  const orientation = overrideOrientation || work.orientation || 'portrait';
  const spec =
    PAPER_SIZE_OPTIONS.find((p) => p.id === paperSize) ||
    PAPER_SIZE_OPTIONS[2];

  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: resolveJsPdfFormat(paperSize),
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const scaleFactor = Math.max(0.65, Math.min(1.5, pageWidth / 210));
  const usableWidth = Math.max(40, pageWidth - margins.left - margins.right);
  const fontName =
    work.fontFamily === 'sans' ||
    work.fontFamily === 'fira-sans' ||
    work.fontFamily === 'alata' ||
    work.fontFamily === 'audiowide'
      ? 'helvetica'
      : 'times';
  const parsedPt = Math.max(
    8,
    Math.min(36, Number.parseInt(work.fontSize || '12pt', 10) || 12)
  );
  const baseFontSize = Math.round(parsedPt * scaleFactor);
  const lineH = Math.max(4, (parsedPt * 0.43) * scaleFactor);

  const pageList =
    work.pages && work.pages.length > 0
      ? work.pages
      : [
          {
            id: 'surat-page-1',
            pageNumber: 1,
            bodyHtml: work.bodyHtml || '',
          },
        ];

  pageList.forEach((pageItem, pIdx) => {
    if (pIdx > 0) {
      doc.addPage(resolveJsPdfFormat(paperSize), orientation);
    }

    const pgHex = normalizeCssColorToHex6(pageItem.pageColor || work.pageColor);
    if (pgHex && pgHex !== 'FFFFFF') {
      const [pr, pg, pb] = hex6ToRgbTuple(pgHex);
      doc.setFillColor(pr, pg, pb);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
    }

    let y = margins.top;

    const bottomReserve =
      work.footerText?.trim() && work.showPageNumber ? 12 : 8;
    const checkPageBreak = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - margins.bottom - bottomReserve) {
        doc.addPage(resolveJsPdfFormat(paperSize), orientation);
        if (pgHex && pgHex !== 'FFFFFF') {
          const [pr, pg, pb] = hex6ToRgbTuple(pgHex);
          doc.setFillColor(pr, pg, pb);
          doc.rect(0, 0, pageWidth, pageHeight, 'F');
        }
        y = margins.top;
      }
    };

    const txtHex = normalizeCssColorToHex6(work.fontColor);
    if (txtHex) {
      const [tr, tg, tb] = hex6ToRgbTuple(txtHex);
      doc.setTextColor(tr, tg, tb);
    } else {
      doc.setTextColor(10, 10, 10);
    }

    // Formal Letterhead on Page 1 if not blank sheet
    if (pIdx === 0 && !work.isBlankSheet) {
      if (work.senderName || (work.senderAddress || '').trim()) {
        if (work.senderName) {
          doc.setFont(fontName, 'bold');
          doc.setFontSize(baseFontSize);
          doc.text(work.senderName, margins.left, y);
          y += lineH;
        }

        doc.setFont(fontName, 'normal');
        const senderLines = (work.senderAddress || '').split('\n');
        for (const line of senderLines) {
          if (!line.trim()) continue;
          doc.text(line.trim(), margins.left, y);
          y += lineH;
        }

        y += 2;
        doc.setDrawColor(10, 10, 10);
        doc.setLineWidth(0.5);
        doc.line(margins.left, y, pageWidth - margins.right, y);
        y += 6;
      }

      if (work.recipientTitle) {
        doc.setFont(fontName, 'bold');
        doc.text(work.recipientTitle, margins.left, y);
        y += lineH;
      }

      doc.setFont(fontName, 'normal');
      const recipientLines = (work.recipientAddress || '')
        .split('\n')
        .filter(Boolean);
      if (recipientLines.length > 0) {
        for (let i = 0; i < recipientLines.length; i++) {
          doc.text(recipientLines[i].trim(), margins.left, y);
          if (i === recipientLines.length - 1 && work.dateText) {
            doc.setFont(fontName, 'bold');
            doc.text(
              `Tarikh: ${work.dateText}`,
              pageWidth - margins.right,
              y,
              {
                align: 'right',
              }
            );
            doc.setFont(fontName, 'normal');
          }
          y += lineH;
        }
        y += 3;
      } else if (work.dateText) {
        doc.setFont(fontName, 'bold');
        doc.text(`Tarikh: ${work.dateText}`, pageWidth - margins.right, y, {
          align: 'right',
        });
        doc.setFont(fontName, 'normal');
        y += lineH + 2;
      }

      if (work.salutation) {
        doc.text(work.salutation, margins.left, y);
        y += lineH + 2;
      }

      if (work.subject) {
        doc.setFont(fontName, 'bold');
        const subjectLines = doc.splitTextToSize(work.subject, usableWidth);
        for (const sLine of subjectLines) {
          checkPageBreak(lineH + 2);
          doc.text(sLine, margins.left, y);
          const textWidth = doc.getTextWidth(sLine);
          doc.setLineWidth(0.35);
          doc.line(margins.left, y + 1, margins.left + textWidth, y + 1);
          y += lineH + 1;
        }
        y += 3;
      }
    }

    // Body Paragraphs & Embedded Tables for this page
    doc.setFont(fontName, 'normal');
    doc.setFontSize(baseFontSize);
    const blocks = parseBodyHtmlBlocks(pageItem.bodyHtml || '');
    for (const blk of blocks) {
      if (blk.type === 'paragraph' && blk.text) {
        const rawIndentMm = ((blk.indentPx || 0) * 25.4) / 96 * scaleFactor;
        const maxIndentMm = Math.max(0, usableWidth - 25);
        const indentMm = Math.max(0, Math.min(maxIndentMm, rawIndentMm));
        const wrapped = doc.splitTextToSize(
          blk.text,
          Math.max(25, usableWidth - indentMm)
        );
        for (const wLine of wrapped) {
          checkPageBreak(lineH + 1);
          doc.text(wLine, margins.left + indentMm, y);
          y += lineH;
        }
        y += 2.5;
      } else if (blk.type === 'table' && blk.rows && blk.rows.length > 0) {
        if (blk.hasHeader) {
          const head = [blk.rows[0]];
          const body = blk.rows.slice(1);
          autoTable(doc, {
            startY: y,
            margin: {
              left: margins.left,
              right: margins.right,
              top: margins.top,
              bottom: margins.bottom + bottomReserve,
            },
            head,
            body,
            headStyles: {
              fillColor: [11, 29, 58],
              textColor: [255, 255, 255],
              fontStyle: 'bold',
              fontSize: Math.max(7, Math.round(9.5 * scaleFactor)),
            },
            styles: {
              fontSize: Math.max(7, Math.round(9.5 * scaleFactor)),
              cellPadding: Math.max(1.5, 2.2 * scaleFactor),
              lineColor: [10, 10, 10],
              lineWidth: 0.2,
            },
          });
        } else {
          autoTable(doc, {
            startY: y,
            theme: 'grid',
            margin: {
              left: margins.left,
              right: margins.right,
              top: margins.top,
              bottom: margins.bottom + bottomReserve,
            },
            body: blk.rows,
            styles: {
              fontSize: Math.max(7, Math.round(9.5 * scaleFactor)),
              cellPadding: Math.max(1.5, 2.2 * scaleFactor),
              fillColor: false,
              textColor: [10, 10, 10],
              lineColor: [10, 10, 10],
              lineWidth: 0.2,
              minCellHeight: Math.max(5, 7 * scaleFactor),
            },
          });
        }
        const finalY = (
          doc as unknown as { lastAutoTable?: { finalY?: number } }
        ).lastAutoTable?.finalY;
        y = (finalY || y + 15) + 5;
      }
    }

    // Motto & Signature Block on the final page (if not blank sheet)
    if (pIdx === pageList.length - 1 && !work.isBlankSheet) {
      if (work.motto) {
        y += 4;
        checkPageBreak(18);
        doc.setFont(fontName, 'bold');
        doc.text(`"${work.motto}"`, margins.left, y);
        y += lineH + 3;
      }

      if (work.signOffName || work.signOffRole) {
        checkPageBreak(28);
        doc.setFont(fontName, 'normal');
        doc.text('Saya yang menjalankan amanah,', margins.left, y);
        y += lineH * 2.5;

        doc.text(
          '..................................................',
          margins.left,
          y
        );
        y += lineH;
        if (work.signOffName) {
          doc.setFont(fontName, 'bold');
          doc.text(`(${work.signOffName.toUpperCase()})`, margins.left, y);
          y += lineH;
        }
        if (work.signOffRole) {
          doc.setFont(fontName, 'normal');
          doc.text(work.signOffRole, margins.left, y);
        }
      }
    }

    // Embed attached raster images on page 1 in PDF
    if (pIdx === 0 && work.attachedImages && work.attachedImages.length > 0) {
      for (const att of work.attachedImages) {
        if (!att.dataUrl || !att.dataUrl.startsWith('data:image/') || att.dataUrl.includes('svg')) {
          continue;
        }
        try {
          checkPageBreak(42);
          const fmt = att.dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
          doc.addImage(att.dataUrl, fmt, margins.left, y + 3, Math.min(usableWidth, 80), 40);
          y += 46;
        } catch {
          // ignore unsupported image
        }
      }
    }
  });

  // Render Header (tengah atas sekali), Footer (tengah bawah sekali), and Page Numbers (tengah bawah, di bawah footer, nombor sahaja)
  const totalGeneratedPages = doc.getNumberOfPages();
  const cleanSuratHeader = sanitizePrintChromeText(work.headerText);
  const cleanSuratFooter = sanitizePrintChromeText(work.footerText);
  const hasSuratHeader = Boolean(cleanSuratHeader);
  const hasSuratFooter = Boolean(cleanSuratFooter);
  const hasSuratPageNum = Boolean(work.showPageNumber);
  const suratPageNumY = pageHeight - Math.max(5, Math.min(margins.bottom - 4, 10));
  const suratFooterY = hasSuratPageNum ? suratPageNumY - 5 : suratPageNumY;

  for (let p = 1; p <= totalGeneratedPages; p++) {
    doc.setPage(p);

    if (hasSuratHeader) {
      doc.setFont(fontName, 'normal');
      doc.setFontSize(Math.max(8, Math.round(9 * scaleFactor)));
      doc.setTextColor(70, 70, 70);
      doc.text(
        cleanSuratHeader,
        pageWidth / 2,
        Math.max(7, margins.top - 6),
        { align: 'center' }
      );
    }
    if (hasSuratFooter) {
      doc.setFont(fontName, 'normal');
      doc.setFontSize(Math.max(7.5, Math.round(8.5 * scaleFactor)));
      doc.setTextColor(70, 70, 70);
      doc.text(cleanSuratFooter, pageWidth / 2, suratFooterY, {
        align: 'center',
      });
    }
    if (hasSuratPageNum) {
      doc.setFont(fontName, 'bold');
      doc.setFontSize(Math.max(7.5, Math.round(8.5 * scaleFactor)));
      doc.setTextColor(10, 10, 10);
      doc.text(String(p), pageWidth / 2, suratPageNumY, {
        align: 'center',
      });
    }
  }

  const pdfName = `${sanitizeFileName(
    work.title,
    'Surat_Rasmi'
  )}_${spec.code}.pdf`;
  const pdfBlob = doc.output('blob');
  triggerReliableBlobDownload(
    new Blob([pdfBlob], { type: 'application/pdf' }),
    pdfName,
    15000
  );
}
