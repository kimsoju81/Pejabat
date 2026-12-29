import JSZip from 'jszip';
import {
  CellFormatting,
  DEFAULT_LEMBAR_MARGINS,
  DEFAULT_SURAT_MARGINS,
  LembarAttachedImage,
  LembarMergedCell,
  LembarSheetData,
  LukisArrowItem,
  LukisShapeItem,
  PageMargins,
  PEJABAT_FONT_OPTIONS,
  SavedLembarWork,
  SavedSuratWork,
  SpreadsheetRow,
  SuratTextArtItem,
} from '../types/pejabat';
import { ALL_COLUMN_LETTERS, evaluateCell } from './spreadsheet';
import { sanitizePrintChromeText } from './printSanitizer';

const NAMED_COLORS: Record<string, string> = {
  white: 'FFFFFF',
  black: '000000',
  red: 'DC2626',
  green: '16A34A',
  blue: '2563EB',
  navy: '0B1D3A',
  yellow: 'FACC15',
  gold: 'D97706',
  orange: 'EA580C',
  purple: '7C3AED',
  pink: 'EC4899',
  teal: '0D9488',
  cyan: '06B6D4',
  indigo: '4F46E5',
  emerald: '10B981',
  amber: 'F59E0B',
  rose: 'E11D48',
  slate: '64748B',
  gray: '6B7280',
  grey: '6B7280',
  silver: 'CBD5E1',
  maroon: '881337',
  olive: '65A30D',
  lime: '84CC16',
  aqua: '22D3EE',
  fuchsia: 'D946EF',
};

/**
 * Strip illegal XML 1.0 control characters and escape XML entities.
 */
export function escapeXmlSafe(str: string): string {
  return String(str ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function escapeHtmlSafe(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Normalize CSS color string (#RGB, #RRGGBB, #RRGGBBAA, rgb(), rgba(), named color)
 * into uppercase 6-char hex WITHOUT leading '#' (e.g. "0B1D3A"), or null if transparent/invalid.
 */
export function normalizeCssColorToHex6(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (
    !trimmed ||
    trimmed === 'transparent' ||
    trimmed === 'none' ||
    trimmed === 'inherit' ||
    trimmed === 'initial' ||
    trimmed === 'unset' ||
    trimmed === 'auto' ||
    trimmed === 'currentcolor'
  ) {
    return null;
  }

  if (NAMED_COLORS[trimmed]) {
    return NAMED_COLORS[trimmed];
  }

  const hexMatch = trimmed.match(/^#([0-9a-f]{3,8})$/i);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      return `${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
    }
    if (h.length === 4) {
      if (h[3] === '0') return null;
      return `${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
    }
    if (h.length === 6) {
      return h.toUpperCase();
    }
    if (h.length === 8) {
      const alpha = parseInt(h.slice(6, 8), 16);
      if (alpha === 0) return null;
      return h.slice(0, 6).toUpperCase();
    }
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/
  );
  if (rgbMatch) {
    const r = Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[1]))));
    const g = Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[2]))));
    const b = Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[3]))));
    if (rgbMatch[4] !== undefined) {
      const aStr = rgbMatch[4];
      const aVal = aStr.endsWith('%')
        ? parseFloat(aStr) / 100
        : parseFloat(aStr);
      if (!Number.isNaN(aVal) && aVal <= 0.01) return null;
    }
    return [r, g, b]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }

  return null;
}

export function hex6ToRgbTuple(hex6: string): [number, number, number] {
  const clean = hex6.replace(/^#/, '').slice(0, 6);
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b];
}

/**
 * Parse a CSS linear-gradient(...) into angle and color stops for OpenXML DrawingML <a:gradFill>.
 */
export function parseCssLinearGradient(
  grad: string | null | undefined
): { angleDeg: number; stops: Array<{ posPct: number; hex6: string }> } | null {
  if (!grad || !grad.toLowerCase().includes('linear-gradient')) return null;
  const start = grad.indexOf('(');
  const end = grad.lastIndexOf(')');
  if (start < 0 || end <= start) return null;
  const inner = grad.slice(start + 1, end);

  // Split top-level commas (ignore commas inside rgb(...))
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  if (parts.length < 2) return null;

  let angleDeg = 180;
  let colorStartIdx = 0;
  const first = parts[0].toLowerCase();
  const degMatch = first.match(/^(-?[\d.]+)deg$/);
  if (degMatch) {
    angleDeg = ((parseFloat(degMatch[1]) % 360) + 360) % 360;
    colorStartIdx = 1;
  } else if (first.startsWith('to ')) {
    if (first.includes('right') && first.includes('bottom')) angleDeg = 135;
    else if (first.includes('right') && first.includes('top')) angleDeg = 45;
    else if (first.includes('left') && first.includes('bottom')) angleDeg = 225;
    else if (first.includes('left') && first.includes('top')) angleDeg = 315;
    else if (first.includes('right')) angleDeg = 90;
    else if (first.includes('left')) angleDeg = 270;
    else if (first.includes('top')) angleDeg = 0;
    else angleDeg = 180;
    colorStartIdx = 1;
  }

  const rawStops = parts.slice(colorStartIdx);
  const stops: Array<{ posPct: number; hex6: string }> = [];
  rawStops.forEach((rawStop, idx) => {
    const pctMatch = rawStop.match(/([\d.]+)%\s*$/);
    const colorPart = pctMatch
      ? rawStop.slice(0, pctMatch.index).trim()
      : rawStop.trim();
    const hex6 = normalizeCssColorToHex6(colorPart);
    if (!hex6) return;
    const posPct = pctMatch
      ? Math.max(0, Math.min(100, parseFloat(pctMatch[1])))
      : rawStops.length > 1
      ? Math.round((idx / (rawStops.length - 1)) * 100)
      : 0;
    stops.push({ posPct, hex6 });
  });

  if (stops.length < 2) return null;
  return { angleDeg, stops };
}

/**
 * Resolve Pejabat font ID or CSS font-family string into a clean Office font name.
 */
export function resolveOfficeFontName(
  fontFamily?: string | null,
  fallback = 'Calibri'
): string {
  if (!fontFamily) return fallback;
  const trimmed = fontFamily.trim();
  if (!trimmed) return fallback;
  const opt = PEJABAT_FONT_OPTIONS.find((f) => f.val === trimmed);
  if (opt) {
    if (opt.val === 'serif') return 'Georgia';
    if (opt.val === 'sans') return 'Plus Jakarta Sans';
    if (opt.val === 'mono') return 'Courier New';
    const first = opt.css.split(',')[0].replace(/['"]/g, '').trim();
    return first || fallback;
  }
  const firstFamily = trimmed.split(',')[0].replace(/['"]/g, '').trim();
  if (
    !firstFamily ||
    firstFamily === 'inherit' ||
    firstFamily === 'sans-serif'
  ) {
    return fallback;
  }
  if (firstFamily === 'serif') return 'Georgia';
  if (firstFamily === 'monospace') return 'Courier New';
  return firstFamily;
}

export interface RasterizedImageAsset {
  base64: string;
  bytes: Uint8Array;
  width: number;
  height: number;
  ext: 'png' | 'jpg';
  mime: 'image/png' | 'image/jpeg';
  dataUrl: string;
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/**
 * Fast PNG/JPEG dimension reader directly from binary header (fallback when Image onload fails).
 */
function readImageDimensionsFromBytes(
  bytes: Uint8Array,
  ext: 'png' | 'jpg'
): { width: number; height: number } | null {
  try {
    if (ext === 'png' && bytes.length >= 24) {
      if (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      ) {
        const dv = new DataView(
          bytes.buffer,
          bytes.byteOffset,
          bytes.byteLength
        );
        const w = dv.getUint32(16, false);
        const h = dv.getUint32(20, false);
        if (w > 0 && h > 0) return { width: w, height: h };
      }
    }
    if (ext === 'jpg' && bytes.length > 10 && bytes[0] === 0xff && bytes[1] === 0xd8) {
      let i = 2;
      while (i + 8 < bytes.length) {
        if (bytes[i] !== 0xff) break;
        const marker = bytes[i + 1];
        const len = (bytes[i + 2] << 8) | bytes[i + 3];
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          const h = (bytes[i + 5] << 8) | bytes[i + 6];
          const w = (bytes[i + 7] << 8) | bytes[i + 8];
          if (w > 0 && h > 0) return { width: w, height: h };
          break;
        }
        if (len < 2) break;
        i += 2 + len;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Rasterize any image source (data URL, SVG data URL, relative URL, blob URL, http URL)
 * into a guaranteed Office-compatible PNG or JPEG with exact pixel dimensions.
 * ChromeOS 103 safe with timeout guard so exports never hang.
 */
export async function rasterizeImageSourceToOfficeAsset(
  src: string,
  maxDimension = 1600
): Promise<RasterizedImageAsset | null> {
  if (!src || !src.trim()) return null;
  const trimmed = src.trim();

  // Fast path: already PNG or JPEG base64 data URL
  const directMatch = trimmed.match(
    /^data:image\/(png|jpeg|jpg);base64,([A-Za-z0-9+/=\s]+)$/i
  );
  if (directMatch) {
    const ext: 'png' | 'jpg' =
      directMatch[1].toLowerCase() === 'png' ? 'png' : 'jpg';
    const base64 = directMatch[2].replace(/\s+/g, '');
    try {
      const bytes = base64ToUint8Array(base64);
      const dims = readImageDimensionsFromBytes(bytes, ext) || {
        width: 320,
        height: 240,
      };
      const mime: 'image/png' | 'image/jpeg' =
        ext === 'png' ? 'image/png' : 'image/jpeg';
      return {
        base64,
        bytes,
        width: dims.width,
        height: dims.height,
        ext,
        mime,
        dataUrl: `data:${mime};base64,${base64}`,
      };
    } catch {
      // fall through to canvas decode
    }
  }

  // Handle raw inline <svg> text
  let loadSrc = trimmed;
  if (trimmed.startsWith('<svg')) {
    loadSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trimmed)}`;
  }

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return null;
  }

  return new Promise<RasterizedImageAsset | null>((resolve) => {
    let settled = false;
    const finish = (val: RasterizedImageAsset | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };

    const timer = setTimeout(() => finish(null), 3500);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      clearTimeout(timer);
      try {
        const natW = Math.max(1, img.naturalWidth || img.width || 300);
        const natH = Math.max(1, img.naturalHeight || img.height || 150);
        const isSvg =
          loadSrc.startsWith('data:image/svg+xml') ||
          /\.svg(\?|$)/i.test(loadSrc);
        const scaleUp = isSvg && natW < 400 && natH < 400 ? 2 : 1;
        let w = Math.round(natW * scaleUp);
        let h = Math.round(natH * scaleUp);
        if (w > maxDimension || h > maxDimension) {
          const ratio = Math.min(maxDimension / w, maxDimension / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const pngDataUrl = canvas.toDataURL('image/png');
        const m = pngDataUrl.match(/^data:image\/png;base64,(.+)$/);
        if (!m) {
          finish(null);
          return;
        }
        const bytes = base64ToUint8Array(m[1]);
        finish({
          base64: m[1],
          bytes,
          width: natW,
          height: natH,
          ext: 'png',
          mime: 'image/png',
          dataUrl: pngDataUrl,
        });
      } catch {
        finish(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      finish(null);
    };
    img.src = loadSrc;
  });
}

/**
 * Serialize an inline DOM <svg> element (e.g. logo, icon, badge inside Surat template) into a crisp PNG asset.
 */
export async function rasterizeSvgElementToOfficeAsset(
  svgEl: Element,
  fallbackW = 96,
  fallbackH = 96
): Promise<RasterizedImageAsset | null> {
  try {
    const clone = svgEl.cloneNode(true) as SVGElement;
    if (!clone.getAttribute('xmlns')) {
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }
    const vb = clone.getAttribute('viewBox');
    let w = parseFloat(clone.getAttribute('width') || '0');
    let h = parseFloat(clone.getAttribute('height') || '0');
    if ((!w || !h) && vb) {
      const parts = vb.trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        w = w || parts[2];
        h = h || parts[3];
      }
    }
    w = Math.max(24, Math.min(800, Math.round(w || fallbackW)));
    h = Math.max(24, Math.min(800, Math.round(h || fallbackH)));
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));

    const xml = new XMLSerializer().serializeToString(clone);
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    const asset = await rasterizeImageSourceToOfficeAsset(svgUrl, 1200);
    if (asset) {
      return { ...asset, width: w, height: h };
    }
    return null;
  } catch {
    return null;
  }
}

const TEXTART_PALETTE: Record<
  string,
  { fill1: string; fill2: string; stroke: string; shadow: string; italic?: boolean }
> = {
  r1c1: { fill1: '#0B1D3A', fill2: '#1D4ED8', stroke: '#FFFFFF', shadow: 'rgba(11,29,58,0.35)' },
  r1c2: { fill1: '#F59E0B', fill2: '#B45309', stroke: '#78350F', shadow: 'rgba(120,53,15,0.4)' },
  r1c3: { fill1: '#10B981', fill2: '#047857', stroke: '#064E3B', shadow: 'rgba(6,78,59,0.35)' },
  r1c4: { fill1: '#EF4444', fill2: '#991B1B', stroke: '#FFFFFF', shadow: 'rgba(153,27,27,0.4)' },
  r1c5: { fill1: '#7C3AED', fill2: '#4338CA', stroke: '#DDD6FE', shadow: 'rgba(67,56,202,0.4)' },
  r2c1: { fill1: '#2563EB', fill2: '#06B6D4', stroke: '#0F172A', shadow: 'rgba(15,23,42,0.35)', italic: true },
  r2c2: { fill1: '#F97316', fill2: '#EC4899', stroke: '#FFFFFF', shadow: 'rgba(236,72,153,0.4)' },
  r2c3: { fill1: '#0F172A', fill2: '#475569', stroke: '#94A3B8', shadow: 'rgba(15,23,42,0.45)' },
  r2c4: { fill1: '#D97706', fill2: '#FDE047', stroke: '#92400E', shadow: 'rgba(146,64,14,0.45)' },
  r3c1: { fill1: '#14B8A6', fill2: '#0284C7', stroke: '#FFFFFF', shadow: 'rgba(2,132,199,0.35)' },
  r4c1: { fill1: '#E11D48', fill2: '#9333EA', stroke: '#FCE7F3', shadow: 'rgba(147,51,234,0.4)' },
  r5c1: { fill1: '#1E293B', fill2: '#3B82F6', stroke: '#E2E8F0', shadow: 'rgba(30,41,59,0.45)' },
};

/**
 * Render a TextArt item to a crisp transparent PNG asset so documents, spreadsheets, and presentations display it faithfully.
 */
export async function rasterizeTextArtToOfficeAsset(
  text: string,
  presetId = 'r1c1',
  widthPx = 320,
  heightPx = 120,
  fillColor?: string,
  strokeColor?: string,
  strokeWidth?: number,
  opacityPct = 0
): Promise<RasterizedImageAsset | null> {
  if (typeof document === 'undefined') return null;
  const display = (text || 'Tajuk Anda').trim();
  if (!display) return null;
  const w = Math.max(120, Math.min(900, Math.round(widthPx || 320)));
  const h = Math.max(56, Math.min(450, Math.round(heightPx || 120)));

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0.05, Math.min(1, 1 - (opacityPct || 0) / 100));

  const pal = TEXTART_PALETTE[presetId] || TEXTART_PALETTE.r1c1;
  const fontSize = Math.max(
    18,
    Math.min(h * 0.62, Math.floor((w * 1.45) / Math.max(4, display.length)))
  );
  ctx.font = `${pal.italic ? 'italic ' : ''}900 ${fontSize}px 'Plus Jakarta Sans', 'Arial Black', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = pal.shadow;
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;

  const effStroke = strokeColor && strokeColor !== 'none' ? strokeColor : pal.stroke;
  const effStrokeW = strokeWidth !== undefined ? strokeWidth : Math.max(2, fontSize * 0.08);
  if (effStroke && effStroke !== 'transparent' && effStrokeW > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = effStrokeW;
    ctx.strokeStyle = effStroke;
    ctx.strokeText(display, w / 2, h / 2, w - 16);
  }

  ctx.shadowColor = 'transparent';
  if (fillColor && fillColor !== 'none' && fillColor !== 'transparent') {
    ctx.fillStyle = fillColor;
  } else {
    const grad = ctx.createLinearGradient(0, h * 0.15, 0, h * 0.85);
    grad.addColorStop(0, pal.fill1);
    grad.addColorStop(1, pal.fill2);
    ctx.fillStyle = grad;
  }
  ctx.fillText(display, w / 2, h / 2, w - 16);

  const dataUrl = canvas.toDataURL('image/png');
  const m = dataUrl.match(/^data:image\/png;base64,(.+)$/);
  if (!m) return null;
  return {
    base64: m[1],
    bytes: base64ToUint8Array(m[1]),
    width: w,
    height: h,
    ext: 'png',
    mime: 'image/png',
    dataUrl,
  };
}

/**
 * Render a LukisShapeItem to a crisp transparent PNG for embedding in Office documents.
 */
export async function rasterizeShapeItemToOfficeAsset(
  shape: LukisShapeItem
): Promise<RasterizedImageAsset | null> {
  if (typeof document === 'undefined' || shape.visible === false) return null;
  const w = Math.max(32, Math.min(800, Math.round(shape.widthPx || 120)));
  const h = Math.max(32, Math.min(800, Math.round(shape.heightPx || 90)));
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0.05, Math.min(1, 1 - (shape.opacityPct || 0) / 100));
  const sw = Math.max(2, shape.strokeWidth || 3);
  const pad = sw + 2;
  const stroke = shape.color || '#0B1D3A';
  const fill = shape.fillColor && shape.fillColor !== 'transparent' ? shape.fillColor : '';

  ctx.strokeStyle = stroke;
  ctx.lineWidth = sw;
  ctx.lineJoin = 'round';
  if (fill) ctx.fillStyle = fill;

  const pid = (shape.presetId || '').toLowerCase();
  ctx.beginPath();
  if (pid.includes('circle') || pid.includes('bulat') || pid.includes('oval') || pid.includes('ellipse')) {
    ctx.ellipse(w / 2, h / 2, (w - pad * 2) / 2, (h - pad * 2) / 2, 0, 0, Math.PI * 2);
  } else if (pid.includes('triangle') || pid.includes('segitiga')) {
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(pad, h - pad);
    ctx.closePath();
  } else if (pid.includes('diamond') || pid.includes('berlian')) {
    ctx.moveTo(w / 2, pad);
    ctx.lineTo(w - pad, h / 2);
    ctx.lineTo(w / 2, h - pad);
    ctx.lineTo(pad, h / 2);
    ctx.closePath();
  } else if (pid.includes('star') || pid.includes('bintang')) {
    const cx = w / 2;
    const cy = h / 2;
    const outerR = Math.min(w, h) / 2 - pad;
    const innerR = outerR * 0.45;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (pid.includes('round') || pid.includes('bulat-sudut')) {
    const r = Math.min(18, (w - pad * 2) / 4, (h - pad * 2) / 4);
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(w - pad - r, pad);
    ctx.quadraticCurveTo(w - pad, pad, w - pad, pad + r);
    ctx.lineTo(w - pad, h - pad - r);
    ctx.quadraticCurveTo(w - pad, h - pad, w - pad - r, h - pad);
    ctx.lineTo(pad + r, h - pad);
    ctx.quadraticCurveTo(pad, h - pad, pad, h - pad - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();
  } else {
    ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
  }
  if (fill) ctx.fill();
  ctx.stroke();

  const dataUrl = canvas.toDataURL('image/png');
  const m = dataUrl.match(/^data:image\/png;base64,(.+)$/);
  if (!m) return null;
  return {
    base64: m[1],
    bytes: base64ToUint8Array(m[1]),
    width: w,
    height: h,
    ext: 'png',
    mime: 'image/png',
    dataUrl,
  };
}

/**
 * Render a LukisArrowItem to a crisp transparent PNG for embedding in Office documents.
 */
export async function rasterizeArrowItemToOfficeAsset(
  arrow: LukisArrowItem
): Promise<RasterizedImageAsset | null> {
  if (typeof document === 'undefined' || arrow.visible === false) return null;
  const w = Math.max(40, Math.min(600, Math.round(arrow.widthPx || 140)));
  const h = Math.max(24, Math.min(400, Math.round(arrow.heightPx || 44)));
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0.05, Math.min(1, 1 - (arrow.opacityPct || 0) / 100));
  const sw = Math.max(3, arrow.strokeWidth || 4);
  const col = arrow.color || '#0B1D3A';
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = sw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const headLen = Math.min(22, w * 0.3, h * 0.45);
  const midY = h / 2;
  ctx.beginPath();
  ctx.moveTo(8, midY);
  ctx.lineTo(w - headLen - 4, midY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w - 6, midY);
  ctx.lineTo(w - headLen - 6, midY - headLen * 0.65);
  ctx.lineTo(w - headLen - 6, midY + headLen * 0.65);
  ctx.closePath();
  ctx.fill();

  const dataUrl = canvas.toDataURL('image/png');
  const m = dataUrl.match(/^data:image\/png;base64,(.+)$/);
  if (!m) return null;
  return {
    base64: m[1],
    bytes: base64ToUint8Array(m[1]),
    width: w,
    height: h,
    ext: 'png',
    mime: 'image/png',
    dataUrl,
  };
}

/* ============================================================================
 * 1. LEMBAR FULL-FIDELITY OPENXML (.XLSX) POST-PROCESSOR & RICH (.XLS) BUILDER
 * ============================================================================ */

interface ParsedCssBorder {
  style: 'thin' | 'medium' | 'thick' | 'dashed' | 'dotted' | 'double';
  colorHex6: string;
}

function parseCssBorder(raw?: string): ParsedCssBorder | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'none' || trimmed.startsWith('0px') || trimmed === '0') {
    return null;
  }
  let style: ParsedCssBorder['style'] = 'thin';
  if (trimmed.includes('double')) style = 'double';
  else if (trimmed.includes('dashed')) style = 'dashed';
  else if (trimmed.includes('dotted')) style = 'dotted';
  else {
    const pxM = trimmed.match(/([\d.]+)px/);
    const px = pxM ? parseFloat(pxM[1]) : 1;
    if (px >= 2.8) style = 'thick';
    else if (px >= 1.8) style = 'medium';
    else style = 'thin';
  }

  // Extract color token from border shorthand e.g. "1px solid #0A0A0A" or "2px solid rgb(11, 29, 58)"
  const rgbM = trimmed.match(/rgba?\([^)]+\)/);
  const hexM = trimmed.match(/#[0-9a-f]{3,8}/i);
  let colorHex6: string | null = null;
  if (rgbM) colorHex6 = normalizeCssColorToHex6(rgbM[0]);
  else if (hexM) colorHex6 = normalizeCssColorToHex6(hexM[0]);
  else {
    const tokens = trimmed.split(/\s+/);
    for (const tk of tokens) {
      const c = normalizeCssColorToHex6(tk);
      if (c) {
        colorHex6 = c;
        break;
      }
    }
  }

  return {
    style,
    colorHex6: colorHex6 || '0A0A0A',
  };
}

interface SheetExportDescriptor {
  name: string;
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles: Record<string, CellFormatting>;
  merges: LembarMergedCell[];
  colWidths: Record<string, number>;
  rowHeights: Record<number, number>;
  margins: PageMargins;
  orientation: 'portrait' | 'landscape';
  pageColor?: string;
  headerText?: string;
  footerText?: string;
  showPageNumber?: boolean;
  attachedImages: LembarAttachedImage[];
  textArtItems: SuratTextArtItem[];
  shapeItems: LukisShapeItem[];
  arrowItems: LukisArrowItem[];
  drawingDataUrl?: string;
}

function getLembarSheetDescriptors(work: SavedLembarWork): SheetExportDescriptor[] {
  if (work.sheets && work.sheets.length > 0) {
    return work.sheets.map((sh: LembarSheetData, idx) => ({
      name: sh.name || `Helaian_${idx + 1}`,
      rows: sh.rows || [],
      columnCount: sh.columnCount || work.columnCount || 5,
      cellStyles: sh.cellStyles || {},
      merges: sh.merges || [],
      colWidths: sh.colWidths || {},
      rowHeights: sh.rowHeights || {},
      margins: sh.margins || work.margins || DEFAULT_LEMBAR_MARGINS,
      orientation: sh.orientation || work.orientation || 'portrait',
      pageColor: sh.pageColor || work.pageColor,
      headerText: sh.headerText ?? work.headerText,
      footerText: sh.footerText ?? work.footerText,
      showPageNumber: sh.showPageNumber ?? work.showPageNumber,
      attachedImages: sh.attachedImages || (idx === 0 ? work.attachedImages || [] : []),
      textArtItems: sh.textArtItems || (idx === 0 ? work.textArtItems || [] : []),
      shapeItems: sh.shapeItems || (idx === 0 ? work.shapeItems || [] : []),
      arrowItems: sh.arrowItems || (idx === 0 ? work.arrowItems || [] : []),
      drawingDataUrl: sh.drawingDataUrl || (idx === 0 ? work.drawingDataUrl : undefined),
    }));
  }

  return [
    {
      name: 'Lembar_1',
      rows: work.rows || [],
      columnCount: work.columnCount || 5,
      cellStyles: work.cellStyles || {},
      merges: work.merges || [],
      colWidths: work.colWidths || {},
      rowHeights: work.rowHeights || {},
      margins: work.margins || DEFAULT_LEMBAR_MARGINS,
      orientation: work.orientation || 'portrait',
      pageColor: work.pageColor,
      headerText: work.headerText,
      footerText: work.footerText,
      showPageNumber: work.showPageNumber,
      attachedImages: work.attachedImages || [],
      textArtItems: work.textArtItems || [],
      shapeItems: work.shapeItems || [],
      arrowItems: work.arrowItems || [],
      drawingDataUrl: work.drawingDataUrl,
    },
  ];
}

/**
 * Post-process a SheetJS-generated .xlsx ZIP buffer using JSZip so it contains genuine OpenXML
 * styles (colors, fonts, borders, alignment, wrapText), page margins, orientation, headers/footers,
 * and embedded images/logos/icons/TextArt/shapes via xl/drawings/ + xl/media/.
 */
export async function postProcessXlsxZipWithFullFidelity(
  baseXlsxBuffer: ArrayBuffer,
  work: SavedLembarWork
): Promise<ArrayBuffer> {
  const zip = await JSZip.loadAsync(baseXlsxBuffer);
  const descriptors = getLembarSheetDescriptors(work);

  // 1. Build shared xl/styles.xml registries
  const fontKeys = new Map<string, number>();
  const fontsXml: string[] = [
    `<font><sz val="11"/><color rgb="FF0A0A0A"/><name val="Calibri"/></font>`,
  ];
  fontKeys.set('DEFAULT', 0);

  const fillKeys = new Map<string, number>();
  // OpenXML spreadsheet spec requires fills[0]=none and fills[1]=gray125
  const fillsXml: string[] = [
    `<fill><patternFill patternType="none"/></fill>`,
    `<fill><patternFill patternType="gray125"/></fill>`,
  ];
  fillKeys.set('NONE', 0);

  const borderKeys = new Map<string, number>();
  const bordersXml: string[] = [
    `<border><left/><right/><top/><bottom/><diagonal/></border>`,
  ];
  borderKeys.set('NONE', 0);

  const xfKeys = new Map<string, number>();
  const cellXfsXml: string[] = [
    `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>`,
  ];
  xfKeys.set('DEFAULT', 0);

  const getFontId = (st: CellFormatting): number => {
    const name = resolveOfficeFontName(st.fontFamily, 'Calibri');
    const sz = Math.max(7, Math.min(72, Math.round(st.fontSizePt || 11)));
    const color = normalizeCssColorToHex6(st.textColor) || '0A0A0A';
    const b = st.bold ? '1' : '0';
    const i = st.italic ? '1' : '0';
    const u = st.underline ? '1' : '0';
    const s = st.strike ? '1' : '0';
    const key = `${name}|${sz}|${color}|${b}|${i}|${u}|${s}`;
    const existing = fontKeys.get(key);
    if (existing !== undefined) return existing;
    const id = fontsXml.length;
    fontsXml.push(
      `<font>${st.bold ? '<b/>' : ''}${st.italic ? '<i/>' : ''}${
        st.underline ? '<u/>' : ''
      }${st.strike ? '<strike/>' : ''}<sz val="${sz}"/><color rgb="FF${color}"/><name val="${escapeXmlSafe(
        name
      )}"/></font>`
    );
    fontKeys.set(key, id);
    return id;
  };

  const getFillId = (bgColor?: string): number => {
    const hex = normalizeCssColorToHex6(bgColor);
    if (!hex) return 0;
    const existing = fillKeys.get(hex);
    if (existing !== undefined) return existing;
    const id = fillsXml.length;
    fillsXml.push(
      `<fill><patternFill patternType="solid"><fgColor rgb="FF${hex}"/><bgColor indexed="64"/></patternFill></fill>`
    );
    fillKeys.set(hex, id);
    return id;
  };

  const getBorderId = (st: CellFormatting): number => {
    const t = parseCssBorder(st.borderTop);
    const r = parseCssBorder(st.borderRight);
    const b = parseCssBorder(st.borderBottom);
    const l = parseCssBorder(st.borderLeft);
    if (!t && !r && !b && !l) return 0;
    const ser = (side: string, bd: ParsedCssBorder | null) =>
      bd
        ? `<${side} style="${bd.style}"><color rgb="FF${bd.colorHex6}"/></${side}>`
        : `<${side}/>`;
    const xml = `<border>${ser('left', l)}${ser('right', r)}${ser('top', t)}${ser(
      'bottom',
      b
    )}<diagonal/></border>`;
    const existing = borderKeys.get(xml);
    if (existing !== undefined) return existing;
    const id = bordersXml.length;
    bordersXml.push(xml);
    borderKeys.set(xml, id);
    return id;
  };

  const getStyleXfId = (
    st: CellFormatting,
    forceWrap?: boolean
  ): number => {
    const fontId = getFontId(st);
    const fillId = getFillId(st.bgColor || st.fontBgColor);
    const borderId = getBorderId(st);
    const hAlign =
      st.align === 'center'
        ? 'center'
        : st.align === 'right'
        ? 'right'
        : st.align === 'justify'
        ? 'justify'
        : st.align === 'left'
        ? 'left'
        : '';
    const vAlign =
      st.valign === 'top'
        ? 'top'
        : st.valign === 'bottom'
        ? 'bottom'
        : st.valign === 'middle'
        ? 'center'
        : 'center';
    const wrap = Boolean(st.wrapText || forceWrap);
    const key = `${fontId}|${fillId}|${borderId}|${hAlign}|${vAlign}|${wrap ? 1 : 0}`;
    const existing = xfKeys.get(key);
    if (existing !== undefined) return existing;
    const id = cellXfsXml.length;
    const alignAttrs = [
      hAlign ? `horizontal="${hAlign}"` : '',
      `vertical="${vAlign}"`,
      wrap ? `wrapText="1"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    cellXfsXml.push(
      `<xf numFmtId="0" fontId="${fontId}" fillId="${fillId}" borderId="${borderId}" xfId="0"${
        fontId > 0 ? ' applyFont="1"' : ''
      }${fillId > 0 ? ' applyFill="1"' : ''}${
        borderId > 0 ? ' applyBorder="1"' : ''
      } applyAlignment="1"><alignment ${alignAttrs}/></xf>`
    );
    xfKeys.set(key, id);
    return id;
  };

  // Helper to convert column letter to 0-based index
  const colLetterToIdx = (col: string): number => {
    const idx = ALL_COLUMN_LETTERS.indexOf(col.toUpperCase());
    if (idx >= 0) return idx;
    let res = 0;
    for (let i = 0; i < col.length; i++) {
      res = res * 26 + (col.toUpperCase().charCodeAt(i) - 64);
    }
    return Math.max(0, res - 1);
  };

  const SPREADSHEET_NS =
    'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL_NS =
    'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

  let mediaCounter = 0;
  const addedDrawingParts: string[] = [];
  const addedImageExts = new Set<string>();

  for (let sIdx = 0; sIdx < descriptors.length; sIdx++) {
    const desc = descriptors[sIdx];
    const sheetPath = `xl/worksheets/sheet${sIdx + 1}.xml`;
    const sheetFile = zip.file(sheetPath);
    if (!sheetFile) continue;

    let sheetXml = await sheetFile.async('string');

    // Collect cellKey -> styleIndex map for this sheet
    const cellXfMap = new Map<string, number>();
    const defaultPageBg =
      desc.pageColor &&
      normalizeCssColorToHex6(desc.pageColor) &&
      normalizeCssColorToHex6(desc.pageColor) !== 'FFFFFF'
        ? desc.pageColor
        : undefined;

    for (const [ck, st] of Object.entries(desc.cellStyles || {})) {
      if (!/^[A-Z]{1,3}\d+$/i.test(ck)) continue;
      const upperKey = ck.toUpperCase();
      const xfId = getStyleXfId(st, work.wrapText);
      if (xfId > 0) cellXfMap.set(upperKey, xfId);
    }

    // Ensure wrapText on multiline cells & apply default pageColor background to populated cells if set
    for (const row of desc.rows) {
      const cols = ALL_COLUMN_LETTERS.slice(
        0,
        Math.max(1, Math.min(ALL_COLUMN_LETTERS.length, desc.columnCount))
      );
      for (const col of cols) {
        const ck = `${col}${row.id}`;
        const rawVal = String(row[col] ?? '');
        const hasMultiline = rawVal.includes('\n');
        if ((hasMultiline || defaultPageBg) && !cellXfMap.has(ck)) {
          const xfId = getStyleXfId(
            {
              bgColor: defaultPageBg,
              wrapText: hasMultiline || work.wrapText,
            },
            hasMultiline || work.wrapText
          );
          if (xfId > 0) cellXfMap.set(ck, xfId);
        }
      }
    }

    // Parse worksheet XML safely with DOMParser to attach s="..." and insert styled empty cells
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(sheetXml, 'application/xml');
      const wsEl = xmlDoc.documentElement;
      if (wsEl && !wsEl.querySelector('parsererror')) {
        if (!wsEl.getAttribute('xmlns:r')) {
          wsEl.setAttribute('xmlns:r', REL_NS);
        }

        // Update showGridLines in sheetViews
        let sheetViewsEl = wsEl.getElementsByTagName('sheetViews')[0];
        if (sheetViewsEl) {
          const sv = sheetViewsEl.getElementsByTagName('sheetView')[0];
          if (sv && work.showGridlines !== undefined) {
            sv.setAttribute('showGridLines', work.showGridlines ? '1' : '0');
          }
        }

        const sheetDataEl = wsEl.getElementsByTagName('sheetData')[0];
        if (sheetDataEl && cellXfMap.size > 0) {
          // Index existing <row> elements by 1-based row number
          const rowMap = new Map<number, Element>();
          const existingRows = Array.from(sheetDataEl.getElementsByTagName('row'));
          for (const rEl of existingRows) {
            const rNum = parseInt(rEl.getAttribute('r') || '0', 10);
            if (rNum > 0) rowMap.set(rNum, rEl);
          }

          // Track which styled cells already exist
          const styledApplied = new Set<string>();
          for (const rEl of existingRows) {
            const cells = Array.from(rEl.getElementsByTagName('c'));
            for (const cEl of cells) {
              const ref = (cEl.getAttribute('r') || '').toUpperCase();
              const xfId = cellXfMap.get(ref);
              if (xfId !== undefined && xfId > 0) {
                cEl.setAttribute('s', String(xfId));
                styledApplied.add(ref);
              }
            }
          }

          // Insert missing styled empty cells (so template fills & borders appear even on empty cells!)
          const missingByRow = new Map<number, Array<{ colIdx: number; ref: string; xfId: number }>>();
          for (const [ref, xfId] of cellXfMap.entries()) {
            if (styledApplied.has(ref)) continue;
            const m = ref.match(/^([A-Z]+)(\d+)$/);
            if (!m) continue;
            const colIdx = colLetterToIdx(m[1]);
            const rowNum = parseInt(m[2], 10);
            if (!missingByRow.has(rowNum)) missingByRow.set(rowNum, []);
            missingByRow.get(rowNum)!.push({ colIdx, ref, xfId });
          }

          const sortedRowNums = Array.from(missingByRow.keys()).sort((a, b) => a - b);
          for (const rowNum of sortedRowNums) {
            let rEl = rowMap.get(rowNum);
            if (!rEl) {
              rEl = xmlDoc.createElementNS(SPREADSHEET_NS, 'row');
              rEl.setAttribute('r', String(rowNum));
              const hPx = desc.rowHeights?.[rowNum];
              if (hPx && hPx > 0) {
                rEl.setAttribute('ht', String(Math.round(hPx / 1.35)));
                rEl.setAttribute('customHeight', '1');
              }
              // Insert in ascending row order
              let inserted = false;
              const curRows = Array.from(sheetDataEl.getElementsByTagName('row'));
              for (const ex of curRows) {
                const exNum = parseInt(ex.getAttribute('r') || '0', 10);
                if (exNum > rowNum) {
                  sheetDataEl.insertBefore(rEl, ex);
                  inserted = true;
                  break;
                }
              }
              if (!inserted) sheetDataEl.appendChild(rEl);
              rowMap.set(rowNum, rEl);
            }

            const items = missingByRow.get(rowNum)!.sort((a, b) => a.colIdx - b.colIdx);
            for (const item of items) {
              const newC = xmlDoc.createElementNS(SPREADSHEET_NS, 'c');
              newC.setAttribute('r', item.ref);
              newC.setAttribute('s', String(item.xfId));
              // Insert cell in column order
              let inserted = false;
              const exCells = Array.from(rEl.getElementsByTagName('c'));
              for (const exC of exCells) {
                const exRef = (exC.getAttribute('r') || '').toUpperCase();
                const em = exRef.match(/^([A-Z]+)\d+$/);
                const exColIdx = em ? colLetterToIdx(em[1]) : 9999;
                if (exColIdx > item.colIdx) {
                  rEl.insertBefore(newC, exC);
                  inserted = true;
                  break;
                }
              }
              if (!inserted) rEl.appendChild(newC);
            }
          }
        }

        // Page margins & pageSetup & headerFooter (placed in valid OOXML order after mergeCells)
        const existingPM = wsEl.getElementsByTagName('pageMargins')[0];
        if (existingPM) existingPM.parentNode?.removeChild(existingPM);
        const existingPS = wsEl.getElementsByTagName('pageSetup')[0];
        if (existingPS) existingPS.parentNode?.removeChild(existingPS);
        const existingHF = wsEl.getElementsByTagName('headerFooter')[0];
        if (existingHF) existingHF.parentNode?.removeChild(existingHF);

        const pmEl = xmlDoc.createElementNS(SPREADSHEET_NS, 'pageMargins');
        pmEl.setAttribute('left', (desc.margins.left / 25.4).toFixed(3));
        pmEl.setAttribute('right', (desc.margins.right / 25.4).toFixed(3));
        pmEl.setAttribute('top', (desc.margins.top / 25.4).toFixed(3));
        pmEl.setAttribute('bottom', (desc.margins.bottom / 25.4).toFixed(3));
        pmEl.setAttribute('header', '0.3');
        pmEl.setAttribute('footer', '0.3');
        wsEl.appendChild(pmEl);

        const psEl = xmlDoc.createElementNS(SPREADSHEET_NS, 'pageSetup');
        psEl.setAttribute('paperSize', '9'); // A4
        psEl.setAttribute(
          'orientation',
          desc.orientation === 'landscape' ? 'landscape' : 'portrait'
        );
        wsEl.appendChild(psEl);

        const hdr = sanitizePrintChromeText(desc.headerText);
        const ftrParts = [
          sanitizePrintChromeText(desc.footerText),
          desc.showPageNumber ? 'Muka &P / &N' : '',
        ].filter(Boolean);
        if (hdr || ftrParts.length > 0) {
          const hfEl = xmlDoc.createElementNS(SPREADSHEET_NS, 'headerFooter');
          if (hdr) {
            const oh = xmlDoc.createElementNS(SPREADSHEET_NS, 'oddHeader');
            oh.textContent = `&C${hdr}`;
            hfEl.appendChild(oh);
          }
          if (ftrParts.length > 0) {
            const ofEl = xmlDoc.createElementNS(SPREADSHEET_NS, 'oddFooter');
            ofEl.textContent = `&C${ftrParts.join(' · ')}`;
            hfEl.appendChild(ofEl);
          }
          wsEl.appendChild(hfEl);
        }

        // Collect all embedded images/logos/TextArt/shapes/drawings for this sheet
        const drawingAnchors: Array<{
          rId: string;
          name: string;
          fromCol: number;
          fromRow: number;
          toCol?: number;
          toRow?: number;
          widthPx: number;
          heightPx: number;
        }> = [];
        const drawingRels: string[] = [];

        const pushDrawingAsset = (
          asset: RasterizedImageAsset,
          name: string,
          fromCol: number,
          fromRow: number,
          widthPx: number,
          heightPx: number,
          toCol?: number,
          toRow?: number
        ) => {
          mediaCounter++;
          const mediaName = `image${mediaCounter}.${asset.ext}`;
          zip.file(`xl/media/${mediaName}`, asset.base64, { base64: true });
          addedImageExts.add(asset.ext);
          const rId = `rIdImg${drawingRels.length + 1}`;
          drawingRels.push(
            `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mediaName}"/>`
          );
          drawingAnchors.push({
            rId,
            name,
            fromCol: Math.max(0, fromCol),
            fromRow: Math.max(0, fromRow),
            toCol,
            toRow,
            widthPx: Math.max(24, Math.round(widthPx)),
            heightPx: Math.max(24, Math.round(heightPx)),
          });
        };

        for (let i = 0; i < desc.attachedImages.length; i++) {
          const im = desc.attachedImages[i];
          if (!im.dataUrl) continue;
          const asset = await rasterizeImageSourceToOfficeAsset(im.dataUrl, 1400);
          if (!asset) continue;
          let fromCol = 0;
          let fromRow = 0;
          if (im.startCol) fromCol = colLetterToIdx(im.startCol);
          else if (im.cellKey) {
            const cm = im.cellKey.match(/^([A-Z]+)(\d+)$/i);
            if (cm) {
              fromCol = colLetterToIdx(cm[1]);
              fromRow = Math.max(0, parseInt(cm[2], 10) - 1);
            }
          }
          if (im.startRow && im.startRow > 0) fromRow = im.startRow - 1;
          const toCol =
            im.endCol !== undefined ? colLetterToIdx(im.endCol) : undefined;
          const toRow =
            im.endRow !== undefined && im.endRow > 0 ? im.endRow - 1 : undefined;
          const wPx = im.widthPx || Math.min(280, asset.width);
          const hPx =
            im.heightPx ||
            Math.max(
              28,
              Math.round((wPx * asset.height) / Math.max(1, asset.width))
            );
          pushDrawingAsset(
            asset,
            im.title || `Logo_${i + 1}`,
            fromCol,
            fromRow,
            wPx,
            hPx,
            toCol,
            toRow
          );
        }

        for (const ta of desc.textArtItems) {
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
          if (!asset) continue;
          const colIdx = Math.max(0, Math.floor((ta.xPx || 0) / 100));
          const rowIdx = Math.max(0, Math.floor((ta.yPx || 0) / 28));
          pushDrawingAsset(asset, ta.text || 'TextArt', colIdx, rowIdx, asset.width, asset.height);
        }

        for (const sh of desc.shapeItems) {
          const asset = await rasterizeShapeItemToOfficeAsset(sh);
          if (!asset) continue;
          const colIdx = Math.max(0, Math.floor((sh.xPx || 0) / 100));
          const rowIdx = Math.max(0, Math.floor((sh.yPx || 0) / 28));
          pushDrawingAsset(asset, sh.layerName || 'Bentuk', colIdx, rowIdx, asset.width, asset.height);
        }

        for (const ar of desc.arrowItems) {
          const asset = await rasterizeArrowItemToOfficeAsset(ar);
          if (!asset) continue;
          const colIdx = Math.max(0, Math.floor((ar.xPx || 0) / 100));
          const rowIdx = Math.max(0, Math.floor((ar.yPx || 0) / 28));
          pushDrawingAsset(asset, ar.layerName || 'AnakPanah', colIdx, rowIdx, asset.width, asset.height);
        }

        if (desc.drawingDataUrl) {
          const asset = await rasterizeImageSourceToOfficeAsset(desc.drawingDataUrl, 1400);
          if (asset) {
            pushDrawingAsset(asset, 'Lukisan_Lembar', 0, 0, Math.min(540, asset.width), Math.min(360, asset.height));
          }
        }

        if (drawingAnchors.length > 0) {
          const drawingIdx = sIdx + 1;
          const drawingFileName = `drawing${drawingIdx}.xml`;
          addedDrawingParts.push(`/xl/drawings/${drawingFileName}`);

          const anchorsXml = drawingAnchors
            .map((a, idx) => {
              const cx = Math.round(a.widthPx * 9525);
              const cy = Math.round(a.heightPx * 9525);
              const picXml = `<xdr:pic>
      <xdr:nvPicPr>
        <xdr:cNvPr id="${idx + 2}" name="${escapeXmlSafe(a.name)}" descr="${escapeXmlSafe(a.name)}"/>
        <xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr>
      </xdr:nvPicPr>
      <xdr:blipFill>
        <a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="${a.rId}"/>
        <a:stretch><a:fillRect/></a:stretch>
      </xdr:blipFill>
      <xdr:spPr>
        <a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
        <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
      </xdr:spPr>
    </xdr:pic>`;

              if (
                a.toCol !== undefined &&
                a.toRow !== undefined &&
                (a.toCol > a.fromCol || a.toRow > a.fromRow)
              ) {
                return `<xdr:twoCellAnchor editAs="oneCell">
    <xdr:from><xdr:col>${a.fromCol}</xdr:col><xdr:colOff>19050</xdr:colOff><xdr:row>${a.fromRow}</xdr:row><xdr:rowOff>19050</xdr:rowOff></xdr:from>
    <xdr:to><xdr:col>${a.toCol}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${a.toRow}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>
    ${picXml}
    <xdr:clientData/>
  </xdr:twoCellAnchor>`;
              }

              return `<xdr:oneCellAnchor>
    <xdr:from><xdr:col>${a.fromCol}</xdr:col><xdr:colOff>19050</xdr:colOff><xdr:row>${a.fromRow}</xdr:row><xdr:rowOff>19050</xdr:rowOff></xdr:from>
    <xdr:ext cx="${cx}" cy="${cy}"/>
    ${picXml}
    <xdr:clientData/>
  </xdr:oneCellAnchor>`;
            })
            .join('\n  ');

          zip.file(
            `xl/drawings/${drawingFileName}`,
            `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  ${anchorsXml}
</xdr:wsDr>`
          );

          zip.file(
            `xl/drawings/_rels/${drawingFileName}.rels`,
            `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${drawingRels.join('\n  ')}
</Relationships>`
          );

          // Link drawing from worksheet rels
          const sheetRelsPath = `xl/worksheets/_rels/sheet${sIdx + 1}.xml.rels`;
          const drawingRelTag = `<Relationship Id="rIdDrawing1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/${drawingFileName}"/>`;
          const existingSheetRels = zip.file(sheetRelsPath);
          if (existingSheetRels) {
            const relStr = await existingSheetRels.async('string');
            if (!relStr.includes('rIdDrawing1')) {
              zip.file(
                sheetRelsPath,
                relStr.replace('</Relationships>', `  ${drawingRelTag}\n</Relationships>`)
              );
            }
          } else {
            zip.file(
              sheetRelsPath,
              `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${drawingRelTag}
</Relationships>`
            );
          }

          // Append <drawing r:id="rIdDrawing1"/> to worksheet
          const existingDr = wsEl.getElementsByTagName('drawing')[0];
          if (existingDr) existingDr.parentNode?.removeChild(existingDr);
          const drEl = xmlDoc.createElementNS(SPREADSHEET_NS, 'drawing');
          drEl.setAttributeNS(REL_NS, 'r:id', 'rIdDrawing1');
          wsEl.appendChild(drEl);
        }

        const serialized = new XMLSerializer().serializeToString(xmlDoc);
        sheetXml = serialized.startsWith('<?xml')
          ? serialized
          : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${serialized}`;
        zip.file(sheetPath, sheetXml);
      }
    } catch {
      // Keep original SheetJS worksheet XML if DOM parsing fails unexpectedly
    }
  }

  // 2. Write complete xl/styles.xml
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="${fontsXml.length}">
    ${fontsXml.join('\n    ')}
  </fonts>
  <fills count="${fillsXml.length}">
    ${fillsXml.join('\n    ')}
  </fills>
  <borders count="${bordersXml.length}">
    ${bordersXml.join('\n    ')}
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="${cellXfsXml.length}">
    ${cellXfsXml.join('\n    ')}
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;
  zip.file('xl/styles.xml', stylesXml);

  // Ensure workbook.xml.rels references styles.xml (SheetJS always includes it, double-check)
  const wbRelsFile = zip.file('xl/_rels/workbook.xml.rels');
  if (wbRelsFile) {
    const wbRels = await wbRelsFile.async('string');
    if (!wbRels.includes('relationships/styles')) {
      zip.file(
        'xl/_rels/workbook.xml.rels',
        wbRels.replace(
          '</Relationships>',
          `  <Relationship Id="rIdStyles99" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n</Relationships>`
        )
      );
    }
  }

  // 3. Update [Content_Types].xml with image defaults & drawing overrides
  const ctFile = zip.file('[Content_Types].xml');
  if (ctFile) {
    let ctXml = await ctFile.async('string');
    const additions: string[] = [];
    if (addedImageExts.has('png') && !ctXml.includes('Extension="png"')) {
      additions.push(`<Default Extension="png" ContentType="image/png"/>`);
    }
    if (addedImageExts.has('jpg') && !ctXml.includes('Extension="jpg"')) {
      additions.push(`<Default Extension="jpg" ContentType="image/jpeg"/>`);
    }
    if (!ctXml.includes('/xl/styles.xml')) {
      additions.push(
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>`
      );
    }
    for (const dp of addedDrawingParts) {
      if (!ctXml.includes(dp)) {
        additions.push(
          `<Override PartName="${dp}" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`
        );
      }
    }
    if (additions.length > 0) {
      ctXml = ctXml.replace('</Types>', `  ${additions.join('\n  ')}\n</Types>`);
      zip.file('[Content_Types].xml', ctXml);
    }
  }

  return zip.generateAsync({
    type: 'arraybuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

/**
 * Build a full-fidelity spreadsheet-compatible HTML .xls file preserving ALL cell colors, fonts, borders,
 * merges, column widths, row heights, formulas, page margins, headers/footers, and embedded logos/icons.
 * Opens natively in standard spreadsheet apps and Pejabat Lembar!
 */
export async function buildRichHtmlXlsDocument(
  work: SavedLembarWork
): Promise<string> {
  const descriptors = getLembarSheetDescriptors(work);
  const primaryMargins = descriptors[0]?.margins || work.margins || DEFAULT_LEMBAR_MARGINS;
  const primaryOrient = descriptors[0]?.orientation || work.orientation || 'portrait';
  const hdrText = sanitizePrintChromeText(descriptors[0]?.headerText);
  const ftrParts = [
    sanitizePrintChromeText(descriptors[0]?.footerText),
    descriptors[0]?.showPageNumber ? 'Muka &P / &N' : '',
  ].filter(Boolean);

  const tablesHtml: string[] = [];

  for (let sIdx = 0; sIdx < descriptors.length; sIdx++) {
    const desc = descriptors[sIdx];
    const cols = ALL_COLUMN_LETTERS.slice(
      0,
      Math.max(1, Math.min(ALL_COLUMN_LETTERS.length, desc.columnCount))
    );

    const startMergeMap = new Map<string, { rowSpan: number; colSpan: number }>();
    const coveredSet = new Set<string>();
    for (const m of desc.merges) {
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
          if (cl && `${cl}${rr}` !== sk) coveredSet.add(`${cl}${rr}`);
        }
      }
    }

    // Rasterize embedded images per cell so logos/icons stay crisp inside spreadsheets
    const cellImgsMap = new Map<string, Array<{ title: string; dataUrl: string; w: number; h: number }>>();
    for (const im of desc.attachedImages) {
      if (!im.dataUrl) continue;
      const asset = await rasterizeImageSourceToOfficeAsset(im.dataUrl, 1200);
      if (!asset) continue;
      const ck =
        im.cellKey ||
        (im.startCol && im.startRow ? `${im.startCol}${im.startRow}` : 'A1');
      const w = im.widthPx || Math.min(220, asset.width);
      const h =
        im.heightPx ||
        Math.max(24, Math.round((w * asset.height) / Math.max(1, asset.width)));
      const list = cellImgsMap.get(ck.toUpperCase()) || [];
      list.push({ title: im.title || 'Logo', dataUrl: asset.dataUrl, w, h });
      cellImgsMap.set(ck.toUpperCase(), list);
    }

    // Also include TextArt / shapes / drawing if present on this sheet
    const extraVisualHtml: string[] = [];
    for (const ta of desc.textArtItems) {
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
        extraVisualHtml.push(
          `<img src="${asset.dataUrl}" alt="${escapeHtmlSafe(ta.text)}" width="${asset.width}" height="${asset.height}" style="display:block;margin:6px 0;" />`
        );
      }
    }
    if (desc.drawingDataUrl) {
      const asset = await rasterizeImageSourceToOfficeAsset(desc.drawingDataUrl, 1200);
      if (asset) {
        extraVisualHtml.push(
          `<img src="${asset.dataUrl}" alt="Lukisan" width="${Math.min(540, asset.width)}" style="display:block;margin:6px 0;" />`
        );
      }
    }

    const colGroupHtml = `<colgroup>${cols
      .map((c) => {
        const wPx = desc.colWidths[c] || (c === 'A' ? 190 : 110);
        return `<col width="${wPx}" style="width:${wPx}px;" />`;
      })
      .join('')}</colgroup>`;

    const rowsHtml = desc.rows
      .map((r) => {
        const hPx = desc.rowHeights[r.id];
        const trAttr = hPx ? ` height="${hPx}" style="height:${hPx}px;"` : '';
        const tds = cols
          .map((c) => {
            const ck = `${c}${r.id}`;
            if (coveredSet.has(ck)) return '';
            const span = startMergeMap.get(ck);
            const st = desc.cellStyles[ck] || {};
            const rawVal = String(r[c] ?? '');
            const cached =
              r[`__cached_${c}`] !== undefined
                ? String(r[`__cached_${c}`])
                : undefined;
            const ev = evaluateCell(rawVal, desc.rows, new Set(), cached);

            const styles: string[] = [];
            const bg = st.bgColor || st.fontBgColor || (desc.pageColor && desc.pageColor !== '#FFFFFF' ? desc.pageColor : '');
            if (bg) styles.push(`background-color:${bg}`);
            if (st.textColor) styles.push(`color:${st.textColor}`);
            if (st.fontFamily)
              styles.push(`font-family:${resolveOfficeFontName(st.fontFamily, 'Calibri')}, sans-serif`);
            if (st.fontSizePt) styles.push(`font-size:${st.fontSizePt}pt`);
            if (st.bold) styles.push('font-weight:bold');
            if (st.italic) styles.push('font-style:italic');
            const deco: string[] = [];
            if (st.underline) deco.push('underline');
            if (st.strike) deco.push('line-through');
            if (deco.length > 0) styles.push(`text-decoration:${deco.join(' ')}`);
            if (st.align) styles.push(`text-align:${st.align}`);
            styles.push(
              `vertical-align:${
                st.valign === 'top'
                  ? 'top'
                  : st.valign === 'bottom'
                  ? 'bottom'
                  : 'middle'
              }`
            );
            if (st.borderTop) styles.push(`border-top:${st.borderTop}`);
            if (st.borderRight) styles.push(`border-right:${st.borderRight}`);
            if (st.borderBottom) styles.push(`border-bottom:${st.borderBottom}`);
            if (st.borderLeft) styles.push(`border-left:${st.borderLeft}`);
            if (st.wrapText || rawVal.includes('\n') || work.wrapText) {
              styles.push('white-space:pre-wrap;mso-wrap-style:square');
            }
            styles.push('padding:4px 6px');

            const spanAttrs = [
              span && span.colSpan > 1 ? `colspan="${span.colSpan}"` : '',
              span && span.rowSpan > 1 ? `rowspan="${span.rowSpan}"` : '',
              rawVal.trim().startsWith('=')
                ? `x:fmla="${escapeHtmlSafe(rawVal.trim())}"`
                : '',
              ev.numericValue !== null ? `x:num="${ev.numericValue}"` : '',
            ]
              .filter(Boolean)
              .join(' ');

            const cImgs = cellImgsMap.get(ck) || [];
            const imgsMarkup = cImgs
              .map(
                (im) =>
                  `<img src="${im.dataUrl}" alt="${escapeHtmlSafe(im.title)}" width="${im.w}" height="${im.h}" style="max-width:100%;height:auto;display:block;margin-bottom:2px;" />`
              )
              .join('');

            const contentHtml = escapeHtmlSafe(ev.display).replace(/\n/g, '<br/>');
            return `<td ${spanAttrs} style="${styles.join(';')}">${imgsMarkup}${contentHtml}</td>`;
          })
          .join('');
        return `<tr${trAttr}>${tds}</tr>`;
      })
      .join('\n');

    tablesHtml.push(
      `${extraVisualHtml.join('\n')}<table data-sheet-name="${escapeHtmlSafe(
        desc.name
      )}" border="${work.showGridlines === false ? '0' : '1'}" cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed;margin-bottom:18px;">${colGroupHtml}<tbody>\n${rowsHtml}\n</tbody></table>`
    );
  }

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="generator" content="Pejabat-XLS-HTML" />
<title>${escapeHtmlSafe(work.title || 'Lembar Pejabat')}</title>
<!--[if gte mso 9]><xml>
<x:ExcelWorkbook>
  <x:ExcelWorksheets>
    <x:ExcelWorksheet>
      <x:Name>${escapeXmlSafe((descriptors[0]?.name || 'Lembar_1').slice(0, 31))}</x:Name>
      <x:WorksheetOptions>
        <x:Print>
          <x:ValidPrinterInfo/>
          ${primaryOrient === 'landscape' ? '<x:Landscape/>' : ''}
        </x:Print>
        ${work.showGridlines === false ? '' : '<x:ShowGridlines/>'}
      </x:WorksheetOptions>
    </x:ExcelWorksheet>
  </x:ExcelWorksheets>
</x:ExcelWorkbook>
</xml><![endif]-->
<style>
@page {
  size: A4 ${primaryOrient};
  margin: ${(primaryMargins.top / 25.4).toFixed(2)}in ${(primaryMargins.right / 25.4).toFixed(2)}in ${(primaryMargins.bottom / 25.4).toFixed(2)}in ${(primaryMargins.left / 25.4).toFixed(2)}in;
  ${hdrText ? `mso-header-data:"&C${escapeHtmlSafe(hdrText)}";` : ''}
  ${ftrParts.length > 0 ? `mso-footer-data:"&C${escapeHtmlSafe(ftrParts.join(' · '))}";` : ''}
}
body { font-family: Calibri, 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11pt; color: #0A0A0A; ${
    work.pageColor && work.pageColor !== '#FFFFFF'
      ? `background-color:${work.pageColor};`
      : ''
  } }
td, th { border: ${work.showGridlines === false ? 'none' : '1px solid #CBD5E1'}; mso-number-format:General; }
</style>
</head>
<body>
${tablesHtml.join('\n')}
</body>
</html>`;
}

/* ============================================================================
 * 2. SURAT FULL-FIDELITY DOCUMENT HTML (.DOC) BUILDER & INLINE ASSET INLINER
 * ============================================================================ */

/**
 * Walk a DOM fragment and inline all <img> (relative/SVG/webp) and inline <svg> logos/icons
 * as base64 PNG <img> tags so document (.doc) viewers render them with 100% offline fidelity.
 */
async function inlineHtmlImagesAndSvgsForWord(rawHtml: string): Promise<string> {
  if (!rawHtml || typeof document === 'undefined') return rawHtml || '';
  const container = document.createElement('div');
  container.innerHTML = rawHtml;

  // Replace inline <svg> icons/logos with rasterized PNG <img>
  const svgs = Array.from(container.querySelectorAll('svg'));
  for (const svgEl of svgs) {
    const asset = await rasterizeSvgElementToOfficeAsset(svgEl, 64, 64);
    if (asset && svgEl.parentNode) {
      const img = document.createElement('img');
      img.src = asset.dataUrl;
      img.width = asset.width;
      img.height = asset.height;
      img.style.display = 'inline-block';
      img.style.verticalAlign = 'middle';
      img.alt = svgEl.getAttribute('aria-label') || 'Ikon';
      svgEl.parentNode.replaceChild(img, svgEl);
    }
  }

  // Convert relative/SVG/WebP <img> sources to embedded PNG/JPEG data URLs
  const imgs = Array.from(container.querySelectorAll('img'));
  for (const imgEl of imgs) {
    const src = imgEl.getAttribute('src') || '';
    if (!src) continue;
    if (/^data:image\/(png|jpeg|jpg);base64,/i.test(src)) continue;
    const asset = await rasterizeImageSourceToOfficeAsset(src, 1400);
    if (asset) {
      imgEl.setAttribute('src', asset.dataUrl);
      if (!imgEl.getAttribute('width') && !imgEl.style.width) {
        imgEl.setAttribute('width', String(Math.min(540, asset.width)));
      }
    }
  }

  return container.innerHTML;
}

/**
 * Build a full-fidelity rich-document HTML .doc file preserving 100% of colors, tables,
 * templates, logos, icons, TextArt, shapes, drawings, headers, footers, page numbers,
 * multi-page breaks, and exact page margins/orientation.
 */
export async function buildRichWordHtmlDoc(
  work: SavedSuratWork
): Promise<string> {
  const margins = work.margins || DEFAULT_SURAT_MARGINS;
  const orient = work.orientation || 'portrait';
  const fontName = resolveOfficeFontName(work.fontFamily, 'Georgia');
  const fontSize = work.fontSize || '12pt';
  const lineHeight = work.lineSpacing || '1.5';
  const pageBg = work.pageColor || '#FFFFFF';

  const pages =
    work.pages && work.pages.length > 0
      ? work.pages
      : [
          {
            id: 'surat-page-1',
            pageNumber: 1,
            bodyHtml: work.bodyHtml || '',
            pageColor: work.pageColor,
            backgroundGradient: work.backgroundGradient,
            backgroundImageUrl: work.backgroundImageUrl,
            textArtItems: work.textArtItems,
            shapeItems: work.shapeItems,
            drawingDataUrl: work.drawingDataUrl,
          },
        ];

  let bgImgInline = '';
  if (work.backgroundImageUrl) {
    const bgAsset = await rasterizeImageSourceToOfficeAsset(
      work.backgroundImageUrl,
      1600
    );
    if (bgAsset) bgImgInline = bgAsset.dataUrl;
  }

  const pageSectionsHtml: string[] = [];

  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const pg = pages[pIdx];
    const parts: string[] = [];

    if (pIdx > 0) {
      parts.push(
        `<br clear="all" style="page-break-before:always;mso-break-type:section-break" />`
      );
    }

    // Page-level formal letterhead on page 1 when not blank sheet
    if (pIdx === 0 && !work.isBlankSheet) {
      if (work.senderName || (work.senderAddress || '').trim()) {
        parts.push(
          `<div style="margin-bottom:10pt;padding-bottom:8pt;border-bottom:1.5pt solid #0A0A0A;">
            ${
              work.senderName
                ? `<p style="margin:0 0 2pt 0;font-weight:bold;font-size:${fontSize};">${escapeHtmlSafe(
                    work.senderName
                  )}</p>`
                : ''
            }
            ${
              work.senderAddress
                ? `<p style="margin:0;white-space:pre-line;">${escapeHtmlSafe(
                    work.senderAddress
                  )}</p>`
                : ''
            }
          </div>`
        );
      }

      if (work.recipientTitle || work.recipientAddress || work.dateText) {
        parts.push(
          `<table style="width:100%;border-collapse:collapse;border:none;margin-bottom:10pt;">
            <tr>
              <td style="border:none;padding:0;vertical-align:top;width:68%;">
                ${
                  work.recipientTitle
                    ? `<p style="margin:0 0 2pt 0;font-weight:bold;">${escapeHtmlSafe(
                        work.recipientTitle
                      )}</p>`
                    : ''
                }
                ${
                  work.recipientAddress
                    ? `<p style="margin:0;white-space:pre-line;">${escapeHtmlSafe(
                        work.recipientAddress
                      )}</p>`
                    : ''
                }
              </td>
              <td style="border:none;padding:0;vertical-align:bottom;text-align:right;width:32%;font-weight:bold;">
                ${work.dateText ? `Tarikh: ${escapeHtmlSafe(work.dateText)}` : ''}
              </td>
            </tr>
          </table>`
        );
      }

      if (work.salutation) {
        parts.push(
          `<p style="margin:0 0 8pt 0;">${escapeHtmlSafe(work.salutation)}</p>`
        );
      }
      if (work.subject) {
        parts.push(
          `<p style="margin:0 0 12pt 0;font-weight:bold;text-decoration:underline;">${escapeHtmlSafe(
            work.subject
          )}</p>`
        );
      }
    }

    // Body HTML with all logos/SVGs/images rasterized inline
    const inlinedBody = await inlineHtmlImagesAndSvgsForWord(pg.bodyHtml || '');
    parts.push(`<div class="pejabat-body">${inlinedBody}</div>`);

    // TextArt items on this page
    const taList = pg.textArtItems || (pIdx === 0 ? work.textArtItems || [] : []);
    for (const ta of taList) {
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
        parts.push(
          `<p style="margin:6pt 0;text-align:center;"><img src="${asset.dataUrl}" alt="${escapeHtmlSafe(
            ta.text
          )}" width="${Math.min(540, asset.width)}" height="${Math.round(
            (Math.min(540, asset.width) * asset.height) / Math.max(1, asset.width)
          )}" /></p>`
        );
      }
    }

    // Shapes on this page
    const shapesList = pg.shapeItems || (pIdx === 0 ? work.shapeItems || [] : []);
    for (const sh of shapesList) {
      const asset = await rasterizeShapeItemToOfficeAsset(sh);
      if (asset) {
        parts.push(
          `<p style="margin:4pt 0;"><img src="${asset.dataUrl}" alt="${escapeHtmlSafe(
            sh.layerName || 'Bentuk'
          )}" width="${Math.min(480, asset.width)}" /></p>`
        );
      }
    }

    // Freehand drawing overlay on this page
    const drawUrl = pg.drawingDataUrl || (pIdx === 0 ? work.drawingDataUrl : undefined);
    if (drawUrl) {
      const asset = await rasterizeImageSourceToOfficeAsset(drawUrl, 1200);
      if (asset) {
        parts.push(
          `<p style="margin:6pt 0;text-align:center;"><img src="${asset.dataUrl}" alt="Lukisan" width="${Math.min(
            520,
            asset.width
          )}" /></p>`
        );
      }
    }

    // Attached images on page 1
    if (pIdx === 0 && work.attachedImages && work.attachedImages.length > 0) {
      for (const att of work.attachedImages) {
        const asset = await rasterizeImageSourceToOfficeAsset(att.dataUrl, 1400);
        if (asset) {
          parts.push(
            `<p style="margin:6pt 0;text-align:center;"><img src="${asset.dataUrl}" alt="${escapeHtmlSafe(
              att.title || 'Lampiran'
            )}" width="${Math.min(480, asset.width)}" /></p>`
          );
        }
      }
    }

    // Motto & Signature on final page when not blank sheet
    if (pIdx === pages.length - 1 && !work.isBlankSheet) {
      if (work.motto) {
        parts.push(
          `<p style="margin:14pt 0 10pt 0;font-weight:bold;">"${escapeHtmlSafe(
            work.motto
          )}"</p>`
        );
      }
      if (work.signOffName || work.signOffRole) {
        parts.push(
          `<p style="margin:0 0 26pt 0;">Saya yang menjalankan amanah,</p>
           <p style="margin:0 0 4pt 0;">..................................................</p>
           ${
             work.signOffName
               ? `<p style="margin:0 0 2pt 0;font-weight:bold;">(${escapeHtmlSafe(
                   work.signOffName
                 )})</p>`
               : ''
           }
           ${
             work.signOffRole
               ? `<p style="margin:0;">${escapeHtmlSafe(work.signOffRole)}</p>`
               : ''
           }`
        );
      }
    }

    const thisPageBg = pg.pageColor || pageBg;
    const pageWrapStyle =
      thisPageBg && thisPageBg !== '#FFFFFF'
        ? `background-color:${thisPageBg};padding:8pt;`
        : '';
    pageSectionsHtml.push(
      pageWrapStyle
        ? `<div style="${pageWrapStyle}">${parts.join('\n')}</div>`
        : parts.join('\n')
    );
  }

  const pageSizeCss =
    orient === 'landscape' ? '297mm 210mm' : '210mm 297mm';

  const cleanDocHeader = sanitizePrintChromeText(work.headerText);
  const headerMarkup = cleanDocHeader
    ? `<div style="text-align:center;font-size:9.5pt;color:#475569;margin-bottom:10pt;border-bottom:0.5pt solid #CBD5E1;padding-bottom:4pt;">${escapeHtmlSafe(
        cleanDocHeader
      )}</div>`
    : '';
  const footerParts = [
    sanitizePrintChromeText(work.footerText),
    work.showPageNumber ? 'Muka Surat 1' : '',
  ].filter(Boolean);
  const footerMarkup =
    footerParts.length > 0
      ? `<div style="text-align:center;font-size:9.5pt;color:#475569;margin-top:14pt;border-top:0.5pt solid #CBD5E1;padding-top:4pt;">${escapeHtmlSafe(
          footerParts.join(' · ')
        )}</div>`
      : '';

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
<meta name="ProgId" content="Word.Document" />
<meta name="Generator" content="Pejabat-Doc-HTML" />
<title>${escapeHtmlSafe(work.title || 'Surat Rasmi')}</title>
<!--[if gte mso 9]><xml>
<w:WordDocument>
  <w:View>Print</w:View>
  <w:Zoom>100</w:Zoom>
  <w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml><![endif]-->
<style>
@page WordSection1 {
  size: ${pageSizeCss};
  mso-page-orientation: ${orient};
  margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
}
div.WordSection1 { page: WordSection1; }
body {
  font-family: '${escapeHtmlSafe(fontName)}', Georgia, 'Times New Roman', serif;
  font-size: ${fontSize};
  line-height: ${lineHeight};
  color: ${work.fontColor || '#0A0A0A'};
  background-color: ${pageBg};
  ${bgImgInline ? `background-image:url(${bgImgInline});background-size:cover;` : work.backgroundGradient ? `background:${work.backgroundGradient};` : ''}
}
table { border-collapse: collapse; }
td, th { vertical-align: top; }
img { max-width: 100%; height: auto; }
</style>
</head>
<body>
<div class="WordSection1">
${headerMarkup}
${pageSectionsHtml.join('\n')}
${footerMarkup}
</div>
</body>
</html>`;
}
