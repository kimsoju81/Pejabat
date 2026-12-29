import { jsPDF } from 'jspdf';
import {
  LukisCollageSlot,
  LukisFileFormat,
  PaperSizeFormat,
} from '../types/pejabat';
import {
  sanitizeFileName,
  resolveJsPdfFormat,
  triggerReliableBlobDownload,
} from './fileOperations';

export interface LoadImageFileOptions {
  maxDimension?: number;
  maxPixels?: number;
  quality?: number;
  preferJpeg?: boolean;
}

/**
 * Detects mobile / low-RAM devices so default image & canvas caps stay well
 * below OS OOM kill thresholds.
 */
export function isLowMemoryDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory > 0 && nav.deviceMemory <= 4) {
    return true;
  }
  if (typeof window.matchMedia === 'function') {
    try {
      if (window.matchMedia('(pointer: coarse)').matches) return true;
    } catch {
      // ignore
    }
  }
  const ua = navigator.userAgent || '';
  return /Android|iPhone|iPad|iPod|Mobile|WebView|wv/i.test(ua);
}

/**
 * Proportionally clamps canvas dimensions to stay within safe GPU/RAM limits.
 */
export function clampCanvasDimensions(
  width: number,
  height: number,
  maxDimension?: number,
  maxPixels?: number
): { width: number; height: number; scale: number } {
  const safeW = Math.max(1, Math.round(Number.isFinite(width) ? width : 960));
  const safeH = Math.max(1, Math.round(Number.isFinite(height) ? height : 640));
  const lowMem = isLowMemoryDevice();
  const capDim = Math.max(64, maxDimension ?? (lowMem ? 1920 : 2560));
  const capPix = Math.max(64 * 64, maxPixels ?? (lowMem ? 3_800_000 : 6_600_000));

  let scale = 1;
  const maxSide = Math.max(safeW, safeH);
  if (maxSide > capDim) {
    scale = Math.min(scale, capDim / maxSide);
  }
  const area = safeW * safeH * scale * scale;
  if (area > capPix) {
    scale *= Math.sqrt(capPix / area);
  }
  if (scale >= 1) {
    return { width: safeW, height: safeH, scale: 1 };
  }
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
    scale,
  };
}

/**
 * Immediately releases an offscreen HTMLCanvasElement's GPU/RAM backing store.
 */
export function releaseCanvas(canvas: HTMLCanvasElement | null | undefined): void {
  if (!canvas) return;
  try {
    canvas.width = 0;
    canvas.height = 0;
  } catch {
    // ignore
  }
}

/**
 * Guards ctx.getImageData against 0x0 areas, out-of-range coordinates, or SecurityError.
 */
export function safeGetImageData(
  ctx: CanvasRenderingContext2D | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number
): ImageData | null {
  if (!ctx) return null;
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw <= 0 || rh <= 0) return null;
  try {
    return ctx.getImageData(Math.round(x), Math.round(y), rw, rh);
  } catch {
    return null;
  }
}

/**
 * Converts a data: URL directly into a binary Blob without spawning an extra fetch() copy.
 */
export function dataUrlToBlob(dataUrl: string): Blob | null {
  if (!dataUrl || !dataUrl.startsWith('data:')) return null;
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx < 0) return null;
    const header = dataUrl.slice(5, commaIdx);
    const body = dataUrl.slice(commaIdx + 1);
    const isBase64 = header.includes(';base64');
    const mimeMatch = header.match(/^([^;]+)/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    if (!isBase64) {
      return new Blob([decodeURIComponent(body)], { type: mimeType });
    }
    const binary = atob(body);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  } catch {
    return null;
  }
}

function canvasHasTransparency(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
): boolean {
  const w = canvas.width;
  const h = canvas.height;
  if (w <= 0 || h <= 0) return false;
  // Downsample to a tiny 48x48 probe to avoid allocating a full-res ImageData buffer
  const probe = document.createElement('canvas');
  probe.width = Math.min(48, w);
  probe.height = Math.min(48, h);
  try {
    const pCtx = probe.getContext('2d', { willReadFrequently: true });
    if (!pCtx) {
      const sample = safeGetImageData(ctx, 0, 0, Math.min(8, w), Math.min(8, h));
      if (!sample) return true;
      for (let i = 3; i < sample.data.length; i += 4) {
        if (sample.data[i] < 250) return true;
      }
      return false;
    }
    pCtx.clearRect(0, 0, probe.width, probe.height);
    pCtx.drawImage(canvas, 0, 0, probe.width, probe.height);
    const data = pCtx.getImageData(0, 0, probe.width, probe.height).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
    return false;
  } catch {
    return true;
  } finally {
    releaseCanvas(probe);
  }
}

/**
 * Pure TypeScript Baseline TIFF (.tif / .tiff) Decoder
 * Supports Little-Endian (II) and Big-Endian (MM), Grayscale, RGB, RGBA, Palette,
 * Uncompressed (1) and PackBits RLE (32773) compression.
 */
function decodeTiffBufferToDataUrl(
  buffer: ArrayBuffer,
  maxDimension = 1920,
  quality = 0.88
): {
  dataUrl: string;
  width: number;
  height: number;
} | null {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 16) return null;

  const isLE = bytes[0] === 0x49 && bytes[1] === 0x49;
  const isBE = bytes[0] === 0x4d && bytes[1] === 0x4d;
  if (!isLE && !isBE) return null;

  const view = new DataView(buffer);
  const magic = view.getUint16(2, isLE);
  if (magic !== 42) return null;

  const ifdOffset = view.getUint32(4, isLE);
  if (ifdOffset + 2 > bytes.length) return null;

  const numEntries = view.getUint16(ifdOffset, isLE);

  const readTagValues = (
    type: number,
    count: number,
    valueOffsetFieldPos: number
  ): number[] => {
    const typeSizes: Record<number, number> = {
      1: 1, // BYTE
      2: 1, // ASCII
      3: 2, // SHORT
      4: 4, // LONG
      5: 8, // RATIONAL
    };
    const unitSize = typeSizes[type] || 1;
    const totalBytes = unitSize * count;
    const dataPos =
      totalBytes <= 4
        ? valueOffsetFieldPos
        : view.getUint32(valueOffsetFieldPos, isLE);

    if (dataPos + totalBytes > bytes.length) return [];

    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const p = dataPos + i * unitSize;
      if (type === 1 || type === 2) {
        out.push(view.getUint8(p));
      } else if (type === 3) {
        out.push(view.getUint16(p, isLE));
      } else if (type === 4) {
        out.push(view.getUint32(p, isLE));
      } else if (type === 5) {
        const num = view.getUint32(p, isLE);
        const den = view.getUint32(p + 4, isLE);
        out.push(den !== 0 ? num / den : 0);
      }
    }
    return out;
  };

  let width = 0;
  let height = 0;
  let compression = 1;
  let photometric = 2;
  let samplesPerPixel = 3;
  let rowsPerStrip = 0;
  let bitsPerSample: number[] = [8, 8, 8];
  let stripOffsets: number[] = [];
  let stripByteCounts: number[] = [];

  for (let i = 0; i < numEntries; i++) {
    const entryPos = ifdOffset + 2 + i * 12;
    if (entryPos + 12 > bytes.length) break;
    const tag = view.getUint16(entryPos, isLE);
    const type = view.getUint16(entryPos + 2, isLE);
    const count = view.getUint32(entryPos + 4, isLE);
    const vals = readTagValues(type, count, entryPos + 8);
    if (vals.length === 0) continue;

    if (tag === 256) width = vals[0];
    else if (tag === 257) height = vals[0];
    else if (tag === 258) bitsPerSample = vals;
    else if (tag === 259) compression = vals[0];
    else if (tag === 262) photometric = vals[0];
    else if (tag === 273) stripOffsets = vals;
    else if (tag === 277) samplesPerPixel = vals[0];
    else if (tag === 278) rowsPerStrip = vals[0];
    else if (tag === 279) stripByteCounts = vals;
  }

  if (width <= 0 || height <= 0 || stripOffsets.length === 0) return null;
  // Guard against corrupted or massive TIFF headers that would immediately OOM the tab
  const maxSourcePixels = isLowMemoryDevice() ? 16_000_000 : 36_000_000;
  if (width > 16384 || height > 16384 || width * height > maxSourcePixels) {
    return null;
  }
  if (samplesPerPixel < 1 || samplesPerPixel > 8) samplesPerPixel = 3;
  if (!rowsPerStrip || rowsPerStrip > height) rowsPerStrip = height;

  const bps = bitsPerSample[0] || 8;
  const bytesPerSample = bps === 16 ? 2 : 1;
  const pixelStep = samplesPerPixel * bytesPerSample;
  const maxExpectedTotalBytes = width * height * pixelStep;

  // Unpack strips (Uncompressed = 1 or PackBits = 32773) with strict bounds
  const decodedStrips: Uint8Array[] = [];
  let runningBytes = 0;
  for (let s = 0; s < stripOffsets.length && runningBytes < maxExpectedTotalBytes; s++) {
    const offset = stripOffsets[s];
    const byteCount =
      stripByteCounts[s] ||
      Math.min(bytes.length - offset, width * rowsPerStrip * pixelStep);
    if (offset >= bytes.length || byteCount <= 0) continue;
    const slice = bytes.subarray(
      offset,
      Math.min(bytes.length, offset + byteCount)
    );

    if (compression === 32773) {
      // Bounded PackBits decompression into typed array (no unbounded JS number[])
      const stripCap = Math.min(
        maxExpectedTotalBytes - runningBytes,
        Math.max(1024, width * rowsPerStrip * pixelStep)
      );
      const out = new Uint8Array(stripCap);
      let outPos = 0;
      let p = 0;
      while (p < slice.length && outPos < stripCap) {
        const n = (slice[p++] << 24) >> 24; // signed 8-bit
        if (n >= 0 && n <= 127) {
          const count = n + 1;
          for (let k = 0; k < count && p < slice.length && outPos < stripCap; k++) {
            out[outPos++] = slice[p++];
          }
        } else if (n >= -127 && n <= -1 && p < slice.length) {
          const count = 1 - n;
          const val = slice[p++];
          for (let k = 0; k < count && outPos < stripCap; k++) {
            out[outPos++] = val;
          }
        }
      }
      const trimmed = outPos === stripCap ? out : out.subarray(0, outPos);
      decodedStrips.push(trimmed);
      runningBytes += trimmed.length;
    } else {
      const safeLen = Math.min(slice.length, maxExpectedTotalBytes - runningBytes);
      const bounded = safeLen === slice.length ? slice : slice.subarray(0, safeLen);
      decodedStrips.push(bounded);
      runningBytes += bounded.length;
    }
  }

  const pixelStream = new Uint8Array(runningBytes);
  let writeCursor = 0;
  for (const st of decodedStrips) {
    pixelStream.set(st, writeCursor);
    writeCursor += st.length;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  let outCanvas: HTMLCanvasElement | null = null;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const imgData = ctx.createImageData(width, height);
    const dest = imgData.data;

    let srcPos = 0;
    const totalPixels = width * height;
    for (let i = 0; i < totalPixels; i++) {
      const dstIdx = i * 4;
      if (srcPos >= pixelStream.length) {
        dest[dstIdx + 3] = 255;
        continue;
      }

      if (samplesPerPixel >= 3) {
        const r = pixelStream[srcPos] ?? 0;
        const g = pixelStream[srcPos + bytesPerSample] ?? 0;
        const b = pixelStream[srcPos + bytesPerSample * 2] ?? 0;
        const a =
          samplesPerPixel >= 4
            ? pixelStream[srcPos + bytesPerSample * 3] ?? 255
            : 255;
        dest[dstIdx] = r;
        dest[dstIdx + 1] = g;
        dest[dstIdx + 2] = b;
        dest[dstIdx + 3] = a;
      } else {
        let gray = pixelStream[srcPos] ?? 0;
        if (photometric === 0) {
          gray = 255 - gray; // WhiteIsZero
        }
        dest[dstIdx] = gray;
        dest[dstIdx + 1] = gray;
        dest[dstIdx + 2] = gray;
        dest[dstIdx + 3] = 255;
      }
      srcPos += pixelStep;
    }

    ctx.putImageData(imgData, 0, 0);

    const clamped = clampCanvasDimensions(width, height, maxDimension);
    let encodeTarget = canvas;
    if (clamped.width < width || clamped.height < height) {
      outCanvas = document.createElement('canvas');
      outCanvas.width = clamped.width;
      outCanvas.height = clamped.height;
      const oCtx = outCanvas.getContext('2d');
      if (oCtx) {
        oCtx.imageSmoothingEnabled = true;
        oCtx.imageSmoothingQuality = 'high';
        oCtx.drawImage(canvas, 0, 0, clamped.width, clamped.height);
        encodeTarget = outCanvas;
      }
    }

    const usePng = samplesPerPixel >= 4;
    const dataUrl = usePng
      ? safeCanvasToDataUrl(encodeTarget, 'image/png')
      : safeCanvasToDataUrl(encodeTarget, 'image/jpeg', quality);
    if (!dataUrl) return null;
    return {
      dataUrl,
      width: encodeTarget.width,
      height: encodeTarget.height,
    };
  } catch {
    return null;
  } finally {
    releaseCanvas(outCanvas);
    releaseCanvas(canvas);
  }
}

function readSafeRgbaFromCanvas(
  canvas: HTMLCanvasElement,
  maxPixels = 8_000_000
): { width: number; height: number; rgba: Uint8ClampedArray } {
  const origW = Math.max(0, canvas.width);
  const origH = Math.max(0, canvas.height);
  if (origW === 0 || origH === 0) {
    return { width: 1, height: 1, rgba: new Uint8ClampedArray([255, 255, 255, 255]) };
  }
  const clamped = clampCanvasDimensions(origW, origH, 4096, maxPixels);
  if (clamped.width < origW || clamped.height < origH) {
    const tmp = document.createElement('canvas');
    tmp.width = clamped.width;
    tmp.height = clamped.height;
    try {
      const tCtx = tmp.getContext('2d');
      if (tCtx) {
        tCtx.imageSmoothingEnabled = true;
        tCtx.imageSmoothingQuality = 'high';
        tCtx.drawImage(canvas, 0, 0, clamped.width, clamped.height);
        const imgData = safeGetImageData(tCtx, 0, 0, clamped.width, clamped.height);
        if (imgData) {
          return { width: clamped.width, height: clamped.height, rgba: imgData.data };
        }
      }
    } finally {
      releaseCanvas(tmp);
    }
  }
  const ctx = canvas.getContext('2d');
  const imgData = safeGetImageData(ctx, 0, 0, origW, origH);
  if (!imgData) {
    return { width: 1, height: 1, rgba: new Uint8ClampedArray([255, 255, 255, 255]) };
  }
  return { width: origW, height: origH, rgba: imgData.data };
}

/**
 * Encode an HTMLCanvasElement as a valid uncompressed RGB Baseline .TIF binary Blob
 */
export function encodeCanvasToTiffBlob(canvas: HTMLCanvasElement): Blob {
  const { width, height, rgba } = readSafeRgbaFromCanvas(canvas);

  const rgbLen = width * height * 3;
  const numEntries = 10;
  const ifdOffset = 8;
  const ifdSize = 2 + numEntries * 12 + 4;
  const bpsValuesOffset = ifdOffset + ifdSize; // 6 bytes for [8, 8, 8]
  const pixelDataOffset = bpsValuesOffset + 6;
  const totalSize = pixelDataOffset + rgbLen;

  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Header: Little-Endian 'II' (0x4949), Magic 42, IFD offset 8
  bytes[0] = 0x49;
  bytes[1] = 0x49;
  view.setUint16(2, 42, true);
  view.setUint32(4, ifdOffset, true);

  view.setUint16(ifdOffset, numEntries, true);

  const writeTag = (
    idx: number,
    tag: number,
    type: number,
    count: number,
    valueOrOffset: number
  ) => {
    const pos = ifdOffset + 2 + idx * 12;
    view.setUint16(pos, tag, true);
    view.setUint16(pos + 2, type, true);
    view.setUint32(pos + 4, count, true);
    if (type === 3 && count === 1) {
      view.setUint16(pos + 8, valueOrOffset, true);
    } else {
      view.setUint32(pos + 8, valueOrOffset, true);
    }
  };

  writeTag(0, 256, 4, 1, width); // ImageWidth
  writeTag(1, 257, 4, 1, height); // ImageLength
  writeTag(2, 258, 3, 3, bpsValuesOffset); // BitsPerSample (8,8,8)
  writeTag(3, 259, 3, 1, 1); // Compression = 1 (None)
  writeTag(4, 262, 3, 1, 2); // PhotometricInterpretation = 2 (RGB)
  writeTag(5, 273, 4, 1, pixelDataOffset); // StripOffsets
  writeTag(6, 277, 3, 1, 3); // SamplesPerPixel = 3
  writeTag(7, 278, 4, 1, height); // RowsPerStrip
  writeTag(8, 279, 4, 1, rgbLen); // StripByteCounts
  writeTag(9, 284, 3, 1, 1); // PlanarConfiguration = 1

  // Next IFD offset = 0
  view.setUint32(ifdOffset + 2 + numEntries * 12, 0, true);

  // BitsPerSample values [8, 8, 8]
  view.setUint16(bpsValuesOffset, 8, true);
  view.setUint16(bpsValuesOffset + 2, 8, true);
  view.setUint16(bpsValuesOffset + 4, 8, true);

  // Copy RGB pixels
  let dst = pixelDataOffset;
  for (let i = 0; i < width * height; i++) {
    const s = i * 4;
    bytes[dst++] = rgba[s];
    bytes[dst++] = rgba[s + 1];
    bytes[dst++] = rgba[s + 2];
  }

  return new Blob([buffer], { type: 'image/tiff' });
}

/**
 * Encode an HTMLCanvasElement as a valid uncompressed 24-bit Windows .BMP binary Blob
 */
export function encodeCanvasToBmpBlob(canvas: HTMLCanvasElement): Blob {
  const { width, height, rgba } = readSafeRgbaFromCanvas(canvas);

  const rowStride = Math.floor((width * 3 + 3) / 4) * 4;
  const pixelArraySize = rowStride * height;
  const headerSize = 54;
  const fileSize = headerSize + pixelArraySize;

  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // BITMAPFILEHEADER (14 bytes)
  bytes[0] = 0x42; // 'B'
  bytes[1] = 0x4d; // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint32(6, 0, true);
  view.setUint32(10, headerSize, true);

  // BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // Positive = bottom-up rows
  view.setUint16(26, 1, true); // Planes
  view.setUint16(28, 24, true); // 24-bit RGB
  view.setUint32(30, 0, true); // BI_RGB (no compression)
  view.setUint32(34, pixelArraySize, true);
  view.setInt32(38, 2835, true); // 72 DPI X
  view.setInt32(42, 2835, true); // 72 DPI Y
  view.setUint32(46, 0, true);
  view.setUint32(50, 0, true);

  // Pixel data (bottom-to-top, BGR order)
  for (let y = 0; y < height; y++) {
    const srcRow = height - 1 - y;
    const dstRowOffset = headerSize + y * rowStride;
    for (let x = 0; x < width; x++) {
      const s = (srcRow * width + x) * 4;
      const d = dstRowOffset + x * 3;
      bytes[d] = rgba[s + 2]; // B
      bytes[d + 1] = rgba[s + 1]; // G
      bytes[d + 2] = rgba[s]; // R
    }
  }

  return new Blob([buffer], { type: 'image/bmp' });
}

/**
 * Encode an HTMLCanvasElement as an uncompressed 24-bit RGB .RAW pixel stream Blob
 */
export function encodeCanvasToRawBlob(canvas: HTMLCanvasElement): Blob {
  const { width, height, rgba } = readSafeRgbaFromCanvas(canvas);

  const bytes = new Uint8Array(width * height * 3);
  let dst = 0;
  for (let i = 0; i < width * height; i++) {
    const s = i * 4;
    bytes[dst++] = rgba[s];
    bytes[dst++] = rgba[s + 1];
    bytes[dst++] = rgba[s + 2];
  }

  return new Blob([bytes], { type: 'application/octet-stream' });
}

function readFileAsDataUrlSafe(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Gagal membaca fail ${file.name}`));
    reader.readAsDataURL(file);
  });
}

/**
 * Load an image file (.jpeg, .jpg, .png, .gif, .webp, .tif, .bmp, .raw, .heic, .heif)
 * into a memory-safe DataURL and dimensions. Uses 4-byte TIFF magic sniffing,
 * objectURL decoding, and smart max-dimension downscaling to prevent mobile OOM crashes.
 */
export async function loadImageFileToDataUrl(
  file: File,
  options?: LoadImageFileOptions
): Promise<{
  title: string;
  format: LukisFileFormat;
  dataUrl: string;
  width: number;
  height: number;
}> {
  const lowMem = isLowMemoryDevice();
  const maxDimension = Math.max(
    128,
    options?.maxDimension ?? (lowMem ? 1600 : 1920)
  );
  const maxPixels = Math.max(
    128 * 128,
    options?.maxPixels ?? maxDimension * maxDimension
  );
  const quality = Math.max(0.5, Math.min(0.95, options?.quality ?? 0.88));
  const preferJpeg = options?.preferJpeg ?? false;

  const lower = file.name.toLowerCase();
  const format: LukisFileFormat =
    lower.endsWith('.tif') || lower.endsWith('.tiff')
      ? 'tif'
      : lower.endsWith('.gif')
      ? 'gif'
      : lower.endsWith('.webp')
      ? 'webp'
      : lower.endsWith('.bmp')
      ? 'bmp'
      : lower.endsWith('.raw')
      ? 'raw'
      : lower.endsWith('.heic')
      ? 'heic'
      : lower.endsWith('.heif')
      ? 'heif'
      : lower.endsWith('.jpg')
      ? 'jpg'
      : lower.endsWith('.jpeg')
      ? 'jpeg'
      : 'png';

  const cleanTitle =
    file.name.replace(/\.(png|jpe?g|webp|gif|svg|tiff?|bmp|raw|heic|heif)$/i, '') ||
    'Imej Diimport';

  // Handle SVG files cleanly even when browser reports empty or octet-stream MIME type
  if (lower.endsWith('.svg') || file.type === 'image/svg+xml') {
    const svgText = await file.text();
    const encodedSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
    return new Promise((resolve) => {
      const img = new Image();
      const timer = window.setTimeout(() => {
        resolve({
          title: cleanTitle,
          format: 'png',
          dataUrl: encodedSvg,
          width: 960,
          height: 640,
        });
      }, 4000);
      img.onload = () => {
        window.clearTimeout(timer);
        const dims = clampCanvasDimensions(
          img.naturalWidth || 960,
          img.naturalHeight || 640,
          maxDimension,
          maxPixels
        );
        img.src = '';
        resolve({
          title: cleanTitle,
          format: 'png',
          dataUrl: encodedSvg,
          width: dims.width,
          height: dims.height,
        });
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve({
          title: cleanTitle,
          format: 'png',
          dataUrl: encodedSvg,
          width: 960,
          height: 640,
        });
      };
      img.src = encodedSvg;
    });
  }

  // Sniff ONLY the first 4 bytes to detect TIFF magic without reading the whole file into RAM
  let isTiffMagic = false;
  try {
    const headBuf = await file.slice(0, 4).arrayBuffer();
    const headerBytes = new Uint8Array(headBuf);
    isTiffMagic =
      headerBytes.length >= 4 &&
      ((headerBytes[0] === 0x49 &&
        headerBytes[1] === 0x49 &&
        headerBytes[2] === 42) ||
        (headerBytes[0] === 0x4d &&
          headerBytes[1] === 0x4d &&
          headerBytes[3] === 42));
  } catch {
    isTiffMagic = false;
  }

  if (format === 'tif' || isTiffMagic) {
    // Prevent reading gigantic corrupt TIFFs (>45MB) into RAM on mobile
    const maxTiffBytes = lowMem ? 28 * 1024 * 1024 : 60 * 1024 * 1024;
    if (file.size <= maxTiffBytes) {
      const arrayBuffer = await file.arrayBuffer();
      const decoded = decodeTiffBufferToDataUrl(arrayBuffer, maxDimension, quality);
      if (decoded) {
        return {
          title: cleanTitle,
          format: 'tif',
          dataUrl: decoded.dataUrl,
          width: decoded.width,
          height: decoded.height,
        };
      }
    }
  }

  // Keep compact animated GIFs intact without flattening animation frames
  if ((format === 'gif' || file.type === 'image/gif') && file.size <= 3.5 * 1024 * 1024) {
    const rawUrl = await readFileAsDataUrlSafe(file);
    return {
      title: cleanTitle,
      format: 'gif',
      dataUrl: rawUrl,
      width: 960,
      height: 640,
    };
  }

  // Decode via transient blob: URL (avoids double-buffering file bytes + huge base64 string)
  const objUrl = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = 'async';
  try {
    const decodedOk = await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(ok);
      };
      const timer = window.setTimeout(() => done(false), 12000);
      img.onload = () => done(img.naturalWidth > 0 && img.naturalHeight > 0);
      img.onerror = () => done(false);
      img.src = objUrl;
    });

    if (decodedOk) {
      const natW = img.naturalWidth || 960;
      const natH = img.naturalHeight || 640;
      const clamped = clampCanvasDimensions(natW, natH, maxDimension, maxPixels);
      const needsDownscale = clamped.width < natW || clamped.height < natH;
      const isAlphaFormat =
        format === 'png' ||
        format === 'webp' ||
        format === 'gif' ||
        file.type === 'image/png' ||
        file.type === 'image/webp';
      const isAlreadyCompact =
        !needsDownscale &&
        !preferJpeg &&
        (format === 'jpg' || format === 'jpeg' || format === 'png' || format === 'webp') &&
        file.size <= 650 * 1024;

      if (isAlreadyCompact) {
        const directUrl = await readFileAsDataUrlSafe(file);
        if (directUrl) {
          return {
            title: cleanTitle,
            format,
            dataUrl: directUrl,
            width: natW,
            height: natH,
          };
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = clamped.width;
      canvas.height = clamped.height;
      try {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          const maybeAlpha = isAlphaFormat;
          if (!maybeAlpha) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, clamped.width, clamped.height);
          } else {
            ctx.clearRect(0, 0, clamped.width, clamped.height);
          }
          ctx.drawImage(img, 0, 0, clamped.width, clamped.height);

          const hasAlpha = maybeAlpha ? canvasHasTransparency(canvas, ctx) : false;
          let outUrl = '';
          if (hasAlpha) {
            outUrl = safeCanvasToDataUrl(canvas, 'image/png');
          } else {
            // Composite onto white before JPEG so opaque PNG/WebP/camera photos stay crisp & compact
            if (maybeAlpha) {
              const prevOp = ctx.globalCompositeOperation;
              ctx.globalCompositeOperation = 'destination-over';
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, clamped.width, clamped.height);
              ctx.globalCompositeOperation = prevOp;
            }
            outUrl = safeCanvasToDataUrl(canvas, 'image/jpeg', quality);
          }

          if (outUrl) {
            return {
              title: cleanTitle,
              format,
              dataUrl: outUrl,
              width: clamped.width,
              height: clamped.height,
            };
          }
        }
      } finally {
        releaseCanvas(canvas);
      }
    }
  } finally {
    try {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    } catch {
      // ignore
    }
    try {
      URL.revokeObjectURL(objUrl);
    } catch {
      // ignore
    }
  }

  // Guarded fallback for small files whose codec couldn't rasterize directly
  const maxFallbackBytes = lowMem ? 6 * 1024 * 1024 : 14 * 1024 * 1024;
  if (file.size > maxFallbackBytes) {
    throw new Error(
      `Fail imej "${file.name}" terlalu besar atau format tidak disokong pelayar.`
    );
  }
  const fallbackUrl = await readFileAsDataUrlSafe(file);
  if (fallbackUrl.startsWith('data:')) {
    return {
      title: cleanTitle,
      format,
      dataUrl: fallbackUrl,
      width: 960,
      height: 640,
    };
  }
  throw new Error(`Gagal membuka imej ${file.name}`);
}

export interface BentoCellRect {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  isHero?: boolean;
}

export interface BentoCollagePreset {
  id: string;
  name: string;
  panelCount: number;
  gridCols: number;
  gridRows: number;
  cells: BentoCellRect[];
}

// 6 Presets Majalah & Bento Asimetri (5 hingga 16 panel)
// Setiap preset menggabungkan panel Hero dominan (2x2), blok editorial sederhana,
// dan jalur 3 hingga 5 sel thumbnail bertindan di sepanjang satu sisi tanpa jurang atau sempadan bertindih.
export const BENTO_COLLAGE_PRESETS: BentoCollagePreset[] = [
  {
    id: 'bento-5',
    name: 'Editorial 5',
    panelCount: 5,
    gridCols: 3,
    gridRows: 3,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 2, isHero: true }, // Hero 2x2
      { col: 0, row: 2, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 2, row: 0, colSpan: 1, rowSpan: 1 }, // Jalur 3 sisi kanan
      { col: 2, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 2, colSpan: 1, rowSpan: 1 },
    ],
  },
  {
    id: 'bento-7',
    name: 'Majalah 7',
    panelCount: 7,
    gridCols: 4,
    gridRows: 3,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 2, isHero: true }, // Hero 2x2
      { col: 2, row: 0, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 0, row: 2, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 2, row: 2, colSpan: 1, rowSpan: 1 }, // Blok aksen 1x1
      { col: 3, row: 0, colSpan: 1, rowSpan: 1 }, // Jalur 3 sisi kanan
      { col: 3, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 3, row: 2, colSpan: 1, rowSpan: 1 },
    ],
  },
  {
    id: 'bento-9',
    name: 'Bento 9',
    panelCount: 9,
    gridCols: 4,
    gridRows: 4,
    cells: [
      { col: 2, row: 0, colSpan: 2, rowSpan: 2, isHero: true }, // Hero 2x2 kanan atas
      { col: 1, row: 0, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 1, row: 2, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 3, row: 2, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 1, row: 3, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 0, row: 0, colSpan: 1, rowSpan: 1 }, // Jalur 4 sisi kiri
      { col: 0, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 3, colSpan: 1, rowSpan: 1 },
    ],
  },
  {
    id: 'bento-11',
    name: 'Katalog 11',
    panelCount: 11,
    gridCols: 5,
    gridRows: 4,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 2, isHero: true }, // Hero 2x2
      { col: 2, row: 0, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 2, row: 1, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 0, row: 2, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 1, row: 2, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 3, row: 2, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 1, row: 3, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 4, row: 0, colSpan: 1, rowSpan: 1 }, // Jalur 4 sisi kanan
      { col: 4, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 3, colSpan: 1, rowSpan: 1 },
    ],
  },
  {
    id: 'bento-13',
    name: 'Galeri 13',
    panelCount: 13,
    gridCols: 5,
    gridRows: 4,
    cells: [
      { col: 1, row: 1, colSpan: 2, rowSpan: 2, isHero: true }, // Hero 2x2 tengah
      { col: 0, row: 1, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2 kiri
      { col: 3, row: 1, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2 kanan
      { col: 4, row: 2, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2 sisi kanan
      { col: 1, row: 3, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1 bawah
      { col: 4, row: 1, colSpan: 1, rowSpan: 1 }, // Sel kecil pelengkap
      { col: 0, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 3, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 0, row: 0, colSpan: 1, rowSpan: 1 }, // Jalur 5 sisi atas
      { col: 1, row: 0, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 0, colSpan: 1, rowSpan: 1 },
      { col: 3, row: 0, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 0, colSpan: 1, rowSpan: 1 },
    ],
  },
  {
    id: 'bento-16',
    name: 'Arkib 16',
    panelCount: 16,
    gridCols: 5,
    gridRows: 5,
    cells: [
      { col: 0, row: 0, colSpan: 2, rowSpan: 2, isHero: true }, // Hero 2x2
      { col: 2, row: 0, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 2, row: 1, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 3, row: 1, colSpan: 1, rowSpan: 2 }, // Blok editorial tinggi 1x2
      { col: 0, row: 2, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 0, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 1, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 2, row: 3, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 0, row: 4, colSpan: 2, rowSpan: 1 }, // Blok editorial lebar 2x1
      { col: 2, row: 4, colSpan: 1, rowSpan: 1 },
      { col: 3, row: 4, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 0, colSpan: 1, rowSpan: 1 }, // Jalur 5 sisi kanan
      { col: 4, row: 1, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 2, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 3, colSpan: 1, rowSpan: 1 },
      { col: 4, row: 4, colSpan: 1, rowSpan: 1 },
    ],
  },
];

/**
 * Render a 2 to 16 Photo Collage onto a single high-resolution dataURL
 * Supports standard Column Grid (1-4 columns) and Asymmetric Bento Grid (6 presets, 5-16 panels, zero gaps, no overlapping borders)
 */
export async function renderPhotoCollageToDataUrl(options: {
  slots: LukisCollageSlot[];
  targetCount: number; // 2 .. 16
  columns?: number;
  layoutMode?: 'columns' | 'bento';
  bentoPresetId?: string;
  gap?: number;
  gapPx?: number;
  bgColor?: string;
  showCaptions?: boolean;
  canvasWidth?: number;
  canvasHeight?: number;
}): Promise<string> {
  const {
    slots,
    targetCount,
    layoutMode = 'columns',
    bentoPresetId = 'bento-5',
    bgColor = '#FFFFFF',
    showCaptions = true,
    canvasWidth = 1200,
    canvasHeight = 900,
  } = options;
  const gapPx = options.gapPx ?? options.gap ?? 14;

  const clampedDims = clampCanvasDimensions(canvasWidth, canvasHeight);
  const outW = clampedDims.width;
  const outH = clampedDims.height;

  const loadImg = (src: string): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      if (!src) return resolve(null);
      const im = new Image();
      im.decoding = 'async';
      if (/^https?:\/\//i.test(src)) {
        im.crossOrigin = 'anonymous';
      }
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    releaseCanvas(canvas);
    return '';
  }

  try {
    if (layoutMode === 'bento') {
      const preset =
        BENTO_COLLAGE_PRESETS.find((p) => p.id === bentoPresetId) ||
        BENTO_COLLAGE_PRESETS[0];

      // Minimalist white-and-black frame with ZERO gaps
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);

      const drawRects = preset.cells.map((cell) => {
        const x1 = Math.round((cell.col * outW) / preset.gridCols);
        const y1 = Math.round((cell.row * outH) / preset.gridRows);
        const x2 = Math.round(
          ((cell.col + cell.colSpan) * outW) / preset.gridCols
        );
        const y2 = Math.round(
          ((cell.row + cell.rowSpan) * outH) / preset.gridRows
        );
        return {
          ...cell,
          x: x1,
          y: y1,
          w: Math.max(1, x2 - x1),
          h: Math.max(1, y2 - y1),
        };
      });

      for (let i = 0; i < drawRects.length; i++) {
        const rect = drawRects[i];
        const slot = slots[i];
        const slotSrc = slot?.imageDataUrl || slot?.dataUrl || '';

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

        if (slotSrc) {
          const img = await loadImg(slotSrc);
          if (img && img.width > 0 && img.height > 0 && rect.w > 0 && rect.h > 0) {
            const imgRatio = img.width / img.height;
            const boxRatio = rect.w / rect.h;
            let sx = 0;
            let sy = 0;
            let sw = img.width;
            let sh = img.height;

            if (imgRatio > boxRatio) {
              sw = img.height * boxRatio;
              sx = (img.width - sw) / 2;
            } else {
              sh = img.width / boxRatio;
              sy = (img.height - sh) / 2;
            }
            ctx.drawImage(img, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
          }
          if (img) img.src = '';
        } else {
          // Minimalist black-and-white wireframe cell indicator
          ctx.fillStyle = rect.isHero ? '#F4F4F5' : '#FFFFFF';
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
          ctx.fillStyle = '#0A0A0A';
          ctx.font = rect.isHero ? 'bold 24px monospace' : 'bold 16px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const numLabel = String(i + 1).padStart(2, '0');
          ctx.fillText(
            rect.isHero ? `HERO · ${numLabel}` : numLabel,
            rect.x + rect.w / 2,
            rect.y + rect.h / 2
          );
        }
      }

      // Draw crisp single hairline dividers ONCE per interior seam (zero overlapping/double borders)
      ctx.strokeStyle = '#0A0A0A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const rect of drawRects) {
        if (rect.col + rect.colSpan < preset.gridCols) {
          const lineX = rect.x + rect.w;
          ctx.moveTo(lineX, rect.y);
          ctx.lineTo(lineX, rect.y + rect.h);
        }
        if (rect.row + rect.rowSpan < preset.gridRows) {
          const lineY = rect.y + rect.h;
          ctx.moveTo(rect.x, lineY);
          ctx.lineTo(rect.x + rect.w, lineY);
        }
      }
      ctx.stroke();

      // Clean single outer rectangular frame border
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, outW - 2, outH - 2);

      return safeCanvasToDataUrl(canvas, 'image/jpeg', 0.91);
    }

    const count = Math.max(2, Math.min(16, targetCount));
    const cols = Math.max(1, Math.min(4, options.columns || 2));
    const rows = Math.ceil(count / cols);

    // Fill background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, outW, outH);

    const totalGapX = gapPx * (cols + 1);
    const totalGapY = gapPx * (rows + 1);
    const cellW = Math.max(10, Math.floor((outW - totalGapX) / cols));
    const cellH = Math.max(10, Math.floor((outH - totalGapY) / rows));

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = gapPx + c * (cellW + gapPx);
      const y = gapPx + r * (cellH + gapPx);
      const slot = slots[i];
      const slotCaption = slot?.caption || slot?.label || '';
      const slotSrc = slot?.imageDataUrl || slot?.dataUrl || '';

      // Cell frame background
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(x, y, cellW, cellH);

      const captionBarH = showCaptions && slotCaption ? 34 : 0;
      const imgAreaH = Math.max(20, cellH - captionBarH);

      if (slotSrc) {
        const img = await loadImg(slotSrc);
        if (img && img.width > 0 && img.height > 0 && cellW > 0 && imgAreaH > 0) {
          // Object-fit cover math
          const imgRatio = img.width / img.height;
          const boxRatio = cellW / imgAreaH;
          let sx = 0;
          let sy = 0;
          let sw = img.width;
          let sh = img.height;

          if (imgRatio > boxRatio) {
            sw = img.height * boxRatio;
            sx = (img.width - sw) / 2;
          } else {
            sh = img.width / boxRatio;
            sy = (img.height - sh) / 2;
          }
          ctx.drawImage(img, sx, sy, sw, sh, x, y, cellW, imgAreaH);
        }
        if (img) img.src = '';
      } else {
        // Placeholder slot label
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(x, y, cellW, imgAreaH);
        ctx.fillStyle = '#0B1D3A';
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          `FOTO ${i + 1}`,
          x + cellW / 2,
          y + imgAreaH / 2 + 6
        );
      }

      // Caption bar
      if (showCaptions && slotCaption) {
        ctx.fillStyle = '#0B1D3A';
        ctx.fillRect(x, y + imgAreaH, cellW, captionBarH);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          slotCaption.slice(0, 48),
          x + cellW / 2,
          y + imgAreaH + 22
        );
      }

      // Crisp border around each collage photo
      ctx.strokeStyle = '#0A0A0A';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, cellW, cellH);
    }

    return safeCanvasToDataUrl(canvas, 'image/jpeg', 0.91);
  } finally {
    releaseCanvas(canvas);
  }
}

/**
 * Export canvas to a downloaded file in .png, .jpeg, .webp, .gif, .tif, .jpg, .bmp, .raw, .HEIC, or .HEIF format
 */
export async function exportCanvasInFormat(
  canvas: HTMLCanvasElement,
  title: string,
  format: LukisFileFormat
): Promise<void> {
  const safeName = sanitizeFileName(title, 'Lukis_Pejabat');
  let blob: Blob | null = null;

  if (format === 'tif') {
    blob = encodeCanvasToTiffBlob(canvas);
  } else if (format === 'bmp') {
    blob = encodeCanvasToBmpBlob(canvas);
  } else if (format === 'raw') {
    blob = encodeCanvasToRawBlob(canvas);
  } else {
    const mime =
      format === 'jpeg' || format === 'jpg'
        ? 'image/jpeg'
        : format === 'webp'
        ? 'image/webp'
        : format === 'gif'
        ? 'image/gif'
        : format === 'heic'
        ? 'image/heic'
        : format === 'heif'
        ? 'image/heif'
        : 'image/png';
    blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), mime, 0.92)
    );
    if (!blob) {
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
    }
  }

  if (!blob) return;
  const ext = format === 'heic' ? 'HEIC' : format === 'heif' ? 'HEIF' : format;
  triggerReliableBlobDownload(blob, `${safeName}.${ext}`, 15000);
}

export interface LukisPdfLinkRegion {
  xNorm: number;
  yNorm: number;
  wNorm: number;
  hNorm: number;
  url: string;
}

/**
 * Export Lukis canvas to PDF with selectable Paper Size (A2, A3, A4, A5, A6, Letter, Legal, B4, B5)
 * and optional clickable hyperlink annotations (Waze, WhatsApp, Facebook, Google Map, Website, Phone).
 */
export function exportLukisToPdf(
  title: string,
  dataUrl: string,
  paperSize: PaperSizeFormat = 'a4',
  orientation: 'portrait' | 'landscape' = 'landscape',
  linkRegions?: LukisPdfLinkRegion[]
): void {
  const jsPdfFormat = resolveJsPdfFormat(paperSize);
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: jsPdfFormat,
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const scaleFactor = Math.max(0.6, Math.min(1.5, pageW / 297));
  const marginMm = Math.round(14 * scaleFactor);
  const headerY = Math.round(14 * scaleFactor);
  const imgTopY = Math.round(21 * scaleFactor);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(Math.max(9, Math.round(14 * scaleFactor)));
  doc.setTextColor(11, 29, 58);
  doc.text(
    `${title || 'Lukis 2.0 — Cetakan Imej / Kolaj Pejabat'} [${paperSize.toUpperCase()}]`,
    marginMm,
    headerY
  );

  if (dataUrl && dataUrl.startsWith('data:image/')) {
    try {
      const fmt = dataUrl.includes('image/png') ? 'PNG' : 'JPEG';
      const availW = pageW - marginMm * 2;
      const availH = pageH - imgTopY - marginMm;
      let drawW = availW;
      let drawH = availH;
      try {
        const props = doc.getImageProperties(dataUrl);
        if (props && props.width > 0 && props.height > 0) {
          const imgRatio = props.width / props.height;
          const pageRatio = availW / availH;
          if (imgRatio > pageRatio) {
            drawW = availW;
            drawH = availW / imgRatio;
          } else {
            drawH = availH;
            drawW = availH * imgRatio;
          }
        }
      } catch {
        // fallback
      }
      const drawX = marginMm + (availW - drawW) / 2;
      const drawY = imgTopY + (availH - drawH) / 2;
      doc.addImage(dataUrl, fmt, drawX, drawY, drawW, drawH);

      if (linkRegions && linkRegions.length > 0) {
        for (const region of linkRegions) {
          const safeUrl = region.url.trim();
          const isAllowed =
            /^https?:\/\//i.test(safeUrl) || /^tel:\+?[0-9]{5,20}$/i.test(safeUrl);
          if (!isAllowed) continue;
          const lx = drawX + Math.max(0, Math.min(1, region.xNorm)) * drawW;
          const ly = drawY + Math.max(0, Math.min(1, region.yNorm)) * drawH;
          const lw = Math.max(4, Math.min(1, region.wNorm) * drawW);
          const lh = Math.max(4, Math.min(1, region.hNorm) * drawH);
          doc.link(lx, ly, lw, lh, { url: safeUrl });
        }
      }
    } catch {
      // ignore
    }
  }

  const pdfName = `${sanitizeFileName(
    title,
    'Lukis_Pejabat'
  )}_${paperSize.toUpperCase()}.pdf`;
  const pdfBlob = doc.output('blob');
  triggerReliableBlobDownload(
    new Blob([pdfBlob], { type: 'application/pdf' }),
    pdfName,
    15000
  );
}

/**
 * Loads an image source into an HTMLImageElement in a CORS-safe manner so drawing
 * onto an HTML5 <canvas> never taints it with cross-origin data.
 * For remote http(s) URLs (e.g. Unsplash Unsur photos), fetches as a CORS blob first
 * (bypassing any non-CORS browser thumbnail cache) and falls back to crossOrigin='anonymous'.
 */
export async function loadCorsSafeCanvasImage(
  src: string
): Promise<HTMLImageElement | null> {
  if (!src || typeof Image === 'undefined') return null;

  const loadElement = (
    url: string,
    useAnonymousCors: boolean,
    revokeAfterLoad = false
  ): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      if (useAnonymousCors) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (revokeAfterLoad) {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // ignore
          }
        }
        resolve(img);
      };
      img.onerror = () => {
        if (revokeAfterLoad) {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // ignore
          }
        }
        resolve(null);
      };
      img.src = url;
    });

  const isRemoteHttp = /^https?:\/\//i.test(src.trim());
  const isSameOrigin =
    isRemoteHttp &&
    typeof window !== 'undefined' &&
    src.startsWith(window.location.origin);

  if (!isRemoteHttp || isSameOrigin) {
    return loadElement(src, false, false);
  }

  // 1. Prefer CORS fetch -> same-origin blob: URL to bypass tainted non-CORS thumbnail caches
  if (typeof fetch === 'function') {
    try {
      const res = await fetch(src, { mode: 'cors', cache: 'no-store' });
      if (res.ok) {
        const blob = await res.blob();
        if (blob && blob.size > 0) {
          const objUrl = URL.createObjectURL(blob);
          const loaded = await loadElement(objUrl, false, true);
          if (loaded) return loaded;
        }
      }
    } catch {
      // Fall through to crossOrigin anonymous image load
    }
  }

  // 2. Fallback: load with crossOrigin='anonymous' + cache-busting param
  const sep = src.includes('?') ? '&' : '?';
  const corsUrl = `${src}${sep}_pejabat_cors=1`;
  const viaCorsBust = await loadElement(corsUrl, true, false);
  if (viaCorsBust) return viaCorsBust;

  // 3. Final CORS attempt on original URL
  return loadElement(src, true, false);
}

/**
 * Safely calls canvas.toDataURL without throwing SecurityError if a canvas is tainted.
 */
export function safeCanvasToDataUrl(
  canvas: HTMLCanvasElement | null | undefined,
  type = 'image/png',
  quality?: number,
  fallback = ''
): string {
  if (!canvas || canvas.width <= 0 || canvas.height <= 0) {
    return fallback;
  }
  try {
    return quality !== undefined
      ? canvas.toDataURL(type, quality)
      : canvas.toDataURL(type);
  } catch {
    if (type === 'image/png') {
      try {
        return canvas.toDataURL('image/jpeg', 0.88);
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

export function inferLukisImageFormat(fileNameOrUrl: string): LukisFileFormat {
  const lower = (fileNameOrUrl || '').toLowerCase();
  if (lower.startsWith('data:image/')) {
    const mime = lower.slice('data:image/'.length).split(';')[0];
    if (mime === 'jpeg' || mime === 'jpg') return 'jpeg';
    if (mime === 'webp') return 'webp';
    if (mime === 'gif') return 'gif';
    if (mime === 'bmp' || mime === 'x-ms-bmp') return 'bmp';
    if (mime === 'png') return 'png';
  }
  const cleanName = lower.split('?')[0].split('#')[0];
  const ext = cleanName.includes('.') ? cleanName.split('.').pop() || '' : '';
  if (ext === 'jpg' || ext === 'jpeg') return ext;
  if (ext === 'webp') return 'webp';
  if (ext === 'gif') return 'gif';
  if (ext === 'bmp') return 'bmp';
  if (ext === 'png') return 'png';
  return 'png';
}

export function readImageNaturalDimensions(
  srcUrl: string
): Promise<{ width: number; height: number; image: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(srcUrl)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (width > 0 && height > 0) {
        resolve({ width, height, image: img });
      } else {
        reject(new Error('Dimensi imej tidak sah.'));
      }
    };
    img.onerror = () => reject(new Error('Gagal memuatkan imej.'));
    img.src = srcUrl;
  });
}

export async function readRawImageFileWithDimensions(file: File): Promise<{
  dataUrl: string;
  width: number;
  height: number;
  title: string;
  fileFormat: LukisFileFormat;
  image: HTMLImageElement;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Fail gambar kosong.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca fail gambar.'));
    reader.readAsDataURL(file);
  });

  const { width, height, image } = await readImageNaturalDimensions(dataUrl);
  const dotIdx = file.name.lastIndexOf('.');
  const cleanTitle =
    (dotIdx > 0 ? file.name.slice(0, dotIdx) : file.name).trim() ||
    'Imej Baharu';
  const fileFormat = inferLukisImageFormat(file.name || dataUrl);

  return { dataUrl, width, height, title: cleanTitle, fileFormat, image };
}


