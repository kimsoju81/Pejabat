export type LayarExportTab = 'video' | 'gif';

export type LayarVideoResolution = '480p' | '720p' | '1080p' | '2K' | '4K';
export type LayarVideoFps = 24 | 25 | 30 | 50 | 60;
export type LayarVideoBitrateMbps = 5 | 10 | 20 | 50 | 100;

export type LayarGifResolution = '240p' | '320p' | '480p';
export type LayarGifFps = 8 | 10 | 15;

export interface LayarExportSettings {
  activeTab: LayarExportTab;
  videoResolution: LayarVideoResolution;
  videoFps: LayarVideoFps;
  videoBitrateMbps: LayarVideoBitrateMbps;
  gifResolution: LayarGifResolution;
  gifFps: LayarGifFps;
}

export const VIDEO_RESOLUTION_OPTIONS: ReadonlyArray<{
  value: LayarVideoResolution;
  shortSidePx: number;
  note: string;
}> = [
  { value: '480p', shortSidePx: 480, note: 'Fail kecil untuk perkongsian pantas' },
  { value: '720p', shortSidePx: 720, note: 'Kualiti HD seimbang & ringan' },
  { value: '1080p', shortSidePx: 1080, note: 'Tajam untuk media sosial & skrin penuh' },
  { value: '2K', shortSidePx: 1440, note: 'Perincian tinggi untuk paparan besar' },
  { value: '4K', shortSidePx: 2160, note: 'Kualiti ultra tajam (fail besar)' },
];

export const VIDEO_FPS_OPTIONS: ReadonlyArray<{
  value: LayarVideoFps;
  note: string;
}> = [
  { value: 24, note: 'Gaya sinematik & lembut' },
  { value: 25, note: 'Standard penyiaran PAL' },
  { value: 30, note: 'Pergerakan harian yang stabil' },
  { value: 50, note: 'Lancar untuk aksi sederhana' },
  { value: 60, note: 'Sangat lancar untuk aksi pantas' },
];

export const VIDEO_BITRATE_OPTIONS: ReadonlyArray<LayarVideoBitrateMbps> = [5, 10, 20, 50, 100];

export const GIF_RESOLUTION_OPTIONS: ReadonlyArray<{
  value: LayarGifResolution;
  shortSidePx: number;
  note: string;
}> = [
  { value: '240p', shortSidePx: 240, note: 'Sangat ringan untuk sembang pantas' },
  { value: '320p', shortSidePx: 320, note: 'Fail lebih kecil, muat lebih pantas' },
  { value: '480p', shortSidePx: 480, note: 'Lebih tajam dengan saiz lebih besar' },
];

export const GIF_FPS_OPTIONS: ReadonlyArray<{
  value: LayarGifFps;
  note: string;
}> = [
  { value: 8, note: 'Fail lebih kecil, animasi ringkas' },
  { value: 10, note: 'Lebih banyak gambar, pergerakan lebih lancar' },
  { value: 15, note: 'Gerakan sangat lancar (fail besar)' },
];

export const DEFAULT_LAYAR_EXPORT_SETTINGS: LayarExportSettings = {
  activeTab: 'video',
  videoResolution: '480p',
  videoFps: 30,
  videoBitrateMbps: 5,
  gifResolution: '320p',
  gifFps: 10,
};

export function getVideoShortSidePx(res: LayarVideoResolution): number {
  return VIDEO_RESOLUTION_OPTIONS.find((o) => o.value === res)?.shortSidePx ?? 480;
}

export function getGifShortSidePx(res: LayarGifResolution): number {
  return GIF_RESOLUTION_OPTIONS.find((o) => o.value === res)?.shortSidePx ?? 320;
}

export function getRecommendedBitrateMbps(
  res: LayarVideoResolution,
  fps: LayarVideoFps
): LayarVideoBitrateMbps {
  const highFps = fps >= 50;
  switch (res) {
    case '480p':
      return highFps ? 10 : 5;
    case '720p':
      return highFps ? 20 : 10;
    case '1080p':
      return highFps ? 20 : 10;
    case '2K':
      return highFps ? 50 : 20;
    case '4K':
      return highFps ? 100 : 50;
  }
}

export function getBitrateNote(
  bitrate: LayarVideoBitrateMbps,
  res: LayarVideoResolution,
  fps: LayarVideoFps
): string {
  const rec = getRecommendedBitrateMbps(res, fps);
  if (bitrate === rec) {
    return `Disyorkan untuk ${res} ${fps} FPS`;
  }
  if (bitrate < rec) {
    return `Lebih kecil (cadangan: ${rec} Mbps)`;
  }
  return `Kualiti maksimum (cadangan: ${rec} Mbps)`;
}

/**
 * Computes strictly even integer export dimensions preserving the exact aspect ratio
 * based on the chosen short-side pixel resolution (e.g. 480p 16:9 -> 854x480, 9:16 -> 480x854).
 */
export function computeExportDimensionsForAspect(
  baseWidth: number,
  baseHeight: number,
  shortSidePx: number
): { width: number; height: number } {
  const safeBaseW = Math.max(2, Number.isFinite(baseWidth) ? baseWidth : 1280);
  const safeBaseH = Math.max(2, Number.isFinite(baseHeight) ? baseHeight : 720);
  const targetShort = Math.max(160, Math.round(shortSidePx));

  let rawW: number;
  let rawH: number;
  if (safeBaseW >= safeBaseH) {
    rawH = targetShort;
    rawW = Math.round((targetShort * safeBaseW) / safeBaseH);
  } else {
    rawW = targetShort;
    rawH = Math.round((targetShort * safeBaseH) / safeBaseW);
  }

  return {
    width: Math.max(2, rawW % 2 === 0 ? rawW : rawW + 1),
    height: Math.max(2, rawH % 2 === 0 ? rawH : rawH + 1),
  };
}

/**
 * Estimates final video file size in MB from duration, resolution, FPS, and bitrate.
 */
export function estimateVideoFileSizeMB(
  durationSec: number,
  bitrateMbps: LayarVideoBitrateMbps,
  res: LayarVideoResolution,
  fps: LayarVideoFps
): number {
  const safeDur = Math.max(0.5, Number.isFinite(durationSec) ? durationSec : 1);
  // Real-world VBR encoder scales slightly with pixel density & frame rate relative to chosen cap
  const resFactor =
    res === '480p' ? 0.85 : res === '720p' ? 0.92 : res === '1080p' ? 0.96 : res === '2K' ? 0.98 : 1.0;
  const fpsFactor = fps >= 50 ? 1.0 : fps === 30 ? 0.94 : 0.88;
  const audioMbps = 0.128;
  const effectiveMbps = bitrateMbps * resFactor * fpsFactor + audioMbps;
  return (effectiveMbps * safeDur) / 8 * 1.02;
}

/**
 * Estimates final animated GIF file size in MB from duration, dimensions, and FPS.
 */
export function estimateGifFileSizeMB(
  durationSec: number,
  width: number,
  height: number,
  fps: LayarGifFps
): number {
  const safeDur = Math.max(0.5, Number.isFinite(durationSec) ? durationSec : 1);
  const totalFrames = Math.max(1, Math.round(safeDur * fps));
  // Average LZW-compressed 256-color GIF frame ~0.34 bytes/pixel
  const bytesPerFrame = Math.max(2048, width * height * 0.34);
  return (totalFrames * bytesPerFrame) / (1024 * 1024);
}

export function formatEstimatedSize(mb: number): string {
  if (!Number.isFinite(mb) || mb <= 0) return '0.1 MB';
  if (mb < 1) return `${Math.max(10, Math.round(mb * 1024))} KB`;
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  return `${mb.toFixed(1)} MB`;
}

// ---------- Pure TypeScript Zero-Dependency GIF89a Encoder ----------

/**
 * Builds a clean 256-color palette (6×7×6 = 252 RGB levels + 4 neutral grays)
 * for fast, deterministic offline GIF quantization on both mobile & desktop CPUs.
 */
function buildStandardGifPalette(): Uint8Array {
  const palette = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    const rv = Math.round((r * 255) / 5);
    for (let g = 0; g < 7; g++) {
      const gv = Math.round((g * 255) / 6);
      for (let b = 0; b < 6; b++) {
        const bv = Math.round((b * 255) / 5);
        palette[idx++] = rv;
        palette[idx++] = gv;
        palette[idx++] = bv;
      }
    }
  }
  const extraGrays = [16, 48, 84, 212];
  for (const v of extraGrays) {
    palette[idx++] = v;
    palette[idx++] = v;
    palette[idx++] = v;
  }
  return palette;
}

const STANDARD_GIF_PALETTE = buildStandardGifPalette();

function quantizeRgbaToIndices(rgba: Uint8ClampedArray, pixelCount: number): Uint8Array {
  const out = new Uint8Array(pixelCount);
  for (let i = 0, p = 0; i < pixelCount; i++, p += 4) {
    const r = rgba[p];
    const g = rgba[p + 1];
    const b = rgba[p + 2];
    const rq = Math.min(5, Math.floor((r * 5 + 127) / 255));
    const gq = Math.min(6, Math.floor((g * 6 + 127) / 255));
    const bq = Math.min(5, Math.floor((b * 5 + 127) / 255));
    out[i] = rq * 42 + gq * 6 + bq;
  }
  return out;
}

/**
 * Standard GIF LZW compression (minCodeSize = 8 -> 256-color palette).
 */
function encodeGifLzwSubBlocks(indices: Uint8Array, minCodeSize: number = 8): Uint8Array[] {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  const maxCodeLimit = 4096;

  // Fast open-addressed hash table (key = (prefix << 8) | suffix)
  const TABLE_SIZE = 8192;
  const tableKeys = new Int32Array(TABLE_SIZE).fill(-1);
  const tableVals = new Int16Array(TABLE_SIZE);

  const resetTable = () => {
    tableKeys.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  const rawBytes: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;

  const writeCode = (code: number) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      rawBytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  writeCode(clearCode);
  if (indices.length > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      let h = ((key * 2654435761) >>> 19) & (TABLE_SIZE - 1);
      let found = -1;
      while (tableKeys[h] !== -1) {
        if (tableKeys[h] === key) {
          found = tableVals[h];
          break;
        }
        h = (h + 1) & (TABLE_SIZE - 1);
      }

      if (found !== -1) {
        prefix = found;
      } else {
        writeCode(prefix);
        if (nextCode < maxCodeLimit) {
          tableKeys[h] = key;
          tableVals[h] = nextCode++;
          if (nextCode > 1 << codeSize && codeSize < 12) {
            codeSize++;
          }
        } else {
          writeCode(clearCode);
          resetTable();
        }
        prefix = k;
      }
    }
    writeCode(prefix);
  }
  writeCode(endCode);

  if (bitCount > 0) {
    rawBytes.push(bitBuf & 0xff);
  }

  // Split into GIF data sub-blocks of max 255 bytes
  const blocks: Uint8Array[] = [];
  let offset = 0;
  while (offset < rawBytes.length) {
    const chunkLen = Math.min(255, rawBytes.length - offset);
    const block = new Uint8Array(chunkLen + 1);
    block[0] = chunkLen;
    for (let j = 0; j < chunkLen; j++) {
      block[j + 1] = rawBytes[offset + j];
    }
    blocks.push(block);
    offset += chunkLen;
  }
  // Block terminator
  blocks.push(new Uint8Array([0x00]));
  return blocks;
}

export interface ExportCanvasToGifOptions {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  totalDurationSec: number;
  fps: LayarGifFps;
  speedMultiplier?: number;
  prepareFrameAt?: (timeSec: number, forceSeek: boolean) => Promise<void>;
  renderFrameAt: (timeSec: number, forceVideoSeek: boolean) => void;
  onProgress: (percent: number) => void;
  onFrameProgress?: (currentFrame: number, totalFrames: number, percent: number) => void;
  isAborted: () => boolean;
}

export interface ExportGifResult {
  blob: Blob;
  mimeType: 'image/gif';
  width: number;
  height: number;
  totalFrames: number;
}

/**
 * Exports an HTMLCanvasElement sequence into a looping, silent GIF89a file
 * using fixed-timestep frame stepping so CPU load never alters animation duration.
 */
export async function exportCanvasToGif(
  opts: ExportCanvasToGifOptions
): Promise<ExportGifResult | null> {
  const {
    canvas,
    width,
    height,
    totalDurationSec,
    fps,
    speedMultiplier = 1,
    prepareFrameAt,
    renderFrameAt,
    onProgress,
    onFrameProgress,
    isAborted,
  } = opts;

  const outW = Math.max(2, Math.round(width));
  const outH = Math.max(2, Math.round(height));
  const safeFps = Math.max(1, Math.min(30, Math.round(fps || 10)));
  const safeDur = Math.max(0.2, totalDurationSec);
  const safeSpeed = Math.max(0.5, Math.min(8, speedMultiplier));
  const wallTotalDur = Math.max(0.2, safeDur / safeSpeed);
  const totalFrames = Math.max(1, Math.round(wallTotalDur * safeFps));
  const delayCs = Math.max(2, Math.round(100 / safeFps));

  const scratch = document.createElement('canvas');
  scratch.width = outW;
  scratch.height = outH;
  const sCtx = scratch.getContext('2d', { willReadFrequently: true });
  if (!sCtx) return null;

  const chunks: Uint8Array[] = [];

  // GIF89a Header
  chunks.push(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])); // "GIF89a"

  // Logical Screen Descriptor (Global Color Table Flag = 1, 8-bit color, 256 entries)
  const lsd = new Uint8Array(7);
  lsd[0] = outW & 0xff;
  lsd[1] = (outW >> 8) & 0xff;
  lsd[2] = outH & 0xff;
  lsd[3] = (outH >> 8) & 0xff;
  lsd[4] = 0xf7; // GCT flag=1, color res=7 (8-bit), sort=0, size=7 (2^(7+1)=256)
  lsd[5] = 0x00; // Background color index
  lsd[6] = 0x00; // Pixel aspect ratio
  chunks.push(lsd);

  // Global Color Table (256 * 3 bytes)
  chunks.push(STANDARD_GIF_PALETTE);

  // Netscape 2.0 Application Extension (Infinite Loop: 0x0000)
  chunks.push(
    new Uint8Array([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, // "NETSCAPE2.0"
      0x03, 0x01, 0x00, 0x00, 0x00,
    ])
  );

  const pixelCount = outW * outH;
  for (let i = 0; i < totalFrames; i++) {
    if (isAborted()) {
      throw new DOMException('GIF export aborted', 'AbortError');
    }

    const wallT = i / safeFps;
    const timelineT = Math.min(safeDur, wallT * safeSpeed);
    if (prepareFrameAt) {
      await prepareFrameAt(timelineT, i === 0);
    }
    renderFrameAt(timelineT, false);

    sCtx.clearRect(0, 0, outW, outH);
    sCtx.drawImage(canvas, 0, 0, outW, outH);
    const imgData = sCtx.getImageData(0, 0, outW, outH);
    const indices = quantizeRgbaToIndices(imgData.data, pixelCount);

    // Graphic Control Extension (no transparency, disposal = 1)
    chunks.push(
      new Uint8Array([
        0x21, 0xf9, 0x04,
        0x04, // Disposal method 1 (do not dispose), no transparency
        delayCs & 0xff,
        (delayCs >> 8) & 0xff,
        0x00,
        0x00,
      ])
    );

    // Image Descriptor
    chunks.push(
      new Uint8Array([
        0x2c,
        0x00, 0x00, 0x00, 0x00,
        outW & 0xff, (outW >> 8) & 0xff,
        outH & 0xff, (outH >> 8) & 0xff,
        0x00, // Use Global Color Table, non-interlaced
      ])
    );

    // LZW Minimum Code Size + Sub-blocks
    chunks.push(new Uint8Array([0x08]));
    const subBlocks = encodeGifLzwSubBlocks(indices, 8);
    for (let b = 0; b < subBlocks.length; b++) {
      chunks.push(subBlocks[b]);
    }

    const pct = Math.min(99, Math.max(1, Math.round(((i + 1) / totalFrames) * 100)));
    onProgress(pct);
    onFrameProgress?.(i + 1, totalFrames, pct);

    // Yield periodically to keep UI responsive and allow abort clicks
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }

  // GIF Trailer
  chunks.push(new Uint8Array([0x3b]));

  const blob = new Blob(chunks as BlobPart[], { type: 'image/gif' });
  onProgress(100);
  return {
    blob,
    mimeType: 'image/gif',
    width: outW,
    height: outH,
    totalFrames,
  };
}
