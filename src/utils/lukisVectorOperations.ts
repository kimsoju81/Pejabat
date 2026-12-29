import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { jsPDF } from 'jspdf';
import {
  LukisArrowItem,
  LukisPaintLayer,
  LukisPhotoOverlayItem,
  LukisShapeItem,
  LukisTaipTeksItem,
  SuratTextArtItem,
  resolvePejabatFontCss,
} from '../types/pejabat';
import {
  sanitizeFileName,
  triggerReliableBlobDownload,
} from './fileOperations';
import {
  loadCorsSafeCanvasImage,
  safeCanvasToDataUrl,
} from './imageOperations';

if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export interface LukisVectorStroke {
  id: string;
  layerId: string; // 'background' or custom paint layer id
  kind: 'path' | 'line' | 'rect' | 'circle' | 'ellipse' | 'polygon';
  strokeColor: string;
  fillColor?: string;
  strokeWidth: number;
  points?: Array<{ x: number; y: number }>;
  closed?: boolean;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
}

export interface LukisStageRectMapper {
  stageBoxToCanvasRect: (box: {
    xPx: number;
    yPx: number;
    widthPx: number;
    heightPx: number;
  }) => {
    xBaru: number;
    yBaru: number;
    lebarBaru: number;
    tinggiBaru: number;
  };
}

export interface LukisVectorExportContext {
  title: string;
  canvasWidth: number;
  canvasHeight: number;
  stageWidth: number;
  stageHeight: number;
  stageEl: HTMLElement | null;
  baseCanvas: HTMLCanvasElement | null;
  backgroundVisible: boolean;
  backgroundZIndex: number;
  canvasTransparencyPct: number;
  paintLayers: LukisPaintLayer[];
  paintCanvasRefs: Record<string, HTMLCanvasElement | null>;
  photoOverlays: LukisPhotoOverlayItem[];
  shapeItems: LukisShapeItem[];
  arrowItems: LukisArrowItem[];
  textArtItems: SuratTextArtItem[];
  taipTeksItems: LukisTaipTeksItem[];
  vectorStrokes: LukisVectorStroke[];
  rasterLayersDirty: Record<string, boolean>;
  hasBasePhotoMedia: boolean;
  rectMapper: LukisStageRectMapper;
}

type PathSegment =
  | { cmd: 'M'; x: number; y: number }
  | { cmd: 'L'; x: number; y: number }
  | {
      cmd: 'C';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      x: number;
      y: number;
    }
  | { cmd: 'Z' };

interface VectorDrawCommand {
  segments: PathSegment[];
  strokeColor?: string | null;
  fillColor?: string | null;
  strokeWidth: number;
  opacity?: number;
  fillRule?: 'nonzero' | 'evenodd';
}

const CSS_NAMED_COLORS: Record<string, [number, number, number]> = {
  black: [0, 0, 0],
  white: [255, 255, 255],
  red: [255, 0, 0],
  green: [0, 128, 0],
  lime: [0, 255, 0],
  blue: [0, 0, 255],
  yellow: [255, 255, 0],
  cyan: [0, 255, 255],
  aqua: [0, 255, 255],
  magenta: [255, 0, 255],
  fuchsia: [255, 0, 255],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  silver: [192, 192, 192],
  maroon: [128, 0, 0],
  olive: [128, 128, 0],
  navy: [0, 0, 128],
  teal: [0, 128, 128],
  purple: [128, 0, 128],
  orange: [255, 165, 0],
  pink: [255, 192, 203],
  brown: [165, 42, 42],
  gold: [255, 215, 0],
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

function clamp255(v: number): number {
  return Math.max(0, Math.min(255, Math.round(Number.isFinite(v) ? v : 0)));
}

export function parseCssColorToRgb255(
  raw?: string | null
): [number, number, number] | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (!s || s === 'none' || s === 'transparent') return null;

  if (CSS_NAMED_COLORS[s]) {
    return CSS_NAMED_COLORS[s];
  }

  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      if (hex.length === 4 && hex[3] === '0') return null;
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return [r, g, b];
      }
    } else if (hex.length === 6 || hex.length === 8) {
      if (hex.length === 8 && parseInt(hex.slice(6, 8), 16) === 0) return null;
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return [r, g, b];
      }
    }
  }

  const rgbMatch = s.match(
    /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)$/
  );
  if (rgbMatch) {
    if (rgbMatch[4] !== undefined && parseFloat(rgbMatch[4]) <= 0.001) {
      return null;
    }
    return [
      clamp255(parseFloat(rgbMatch[1])),
      clamp255(parseFloat(rgbMatch[2])),
      clamp255(parseFloat(rgbMatch[3])),
    ];
  }

  return null;
}

function rgb255ToHex(rgb: [number, number, number]): string {
  const toHex = (n: number) => clamp255(n).toString(16).padStart(2, '0');
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapePsString(str: string): string {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const code = ch.charCodeAt(0);
    if (ch === '\\') out += '\\\\';
    else if (ch === '(') out += '\\(';
    else if (ch === ')') out += '\\)';
    else if (code >= 32 && code <= 126) out += ch;
    else out += ' ';
  }
  return out;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * 1000) / 1000;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

/**
 * 2D affine matrix [a, b, c, d, e, f] mapping (x, y) -> (a*x + c*y + e, b*x + d*y + f)
 */
type Mat2D = [number, number, number, number, number, number];

function mulMat(m1: Mat2D, m2: Mat2D): Mat2D {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function applyMat(m: Mat2D, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function makeRotateAroundMat(
  cx: number,
  cy: number,
  rotDeg: number
): Mat2D {
  const rad = ((rotDeg || 0) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return [
    cos,
    sin,
    -sin,
    cos,
    cx - cx * cos + cy * sin,
    cy - cx * sin - cy * cos,
  ];
}

function parseSvgTransformAttr(attr: string | null): Mat2D {
  let mat: Mat2D = [1, 0, 0, 1, 0, 0];
  if (!attr) return mat;
  const regex = /([a-zA-Z]+)\s*\(([^)]*)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(attr)) !== null) {
    const fn = match[1].toLowerCase();
    const nums = match[2]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    let next: Mat2D = [1, 0, 0, 1, 0, 0];
    if (fn === 'translate' && nums.length >= 1) {
      next = [1, 0, 0, 1, nums[0], nums[1] ?? 0];
    } else if (fn === 'scale' && nums.length >= 1) {
      next = [nums[0], 0, 0, nums[1] ?? nums[0], 0, 0];
    } else if (fn === 'rotate' && nums.length >= 1) {
      const a = (nums[0] * Math.PI) / 180;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      if (nums.length >= 3) {
        const cx = nums[1];
        const cy = nums[2];
        next = [
          cos,
          sin,
          -sin,
          cos,
          cx - cx * cos + cy * sin,
          cy - cx * sin - cy * cos,
        ];
      } else {
        next = [cos, sin, -sin, cos, 0, 0];
      }
    } else if (fn === 'matrix' && nums.length >= 6) {
      next = [nums[0], nums[1], nums[2], nums[3], nums[4], nums[5]];
    } else if (fn === 'skewx' && nums.length >= 1) {
      next = [1, 0, Math.tan((nums[0] * Math.PI) / 180), 1, 0, 0];
    } else if (fn === 'skewy' && nums.length >= 1) {
      next = [1, Math.tan((nums[0] * Math.PI) / 180), 0, 1, 0, 0];
    }
    mat = mulMat(mat, next);
  }
  return mat;
}

/**
 * Convert SVG elliptical arc (W3C SVG F.6.5/F.6.6) to cubic Bezier segments
 */
function svgArcToCubicBeziers(
  x1: number,
  y1: number,
  rxIn: number,
  ryIn: number,
  phiDeg: number,
  largeArcFlag: number,
  sweepFlag: number,
  x2: number,
  y2: number
): Array<[number, number, number, number, number, number]> {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-6) return [];
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx < 1e-6 || ry < 1e-6) {
    return [[x1, y1, x2, y2, x2, y2]];
  }

  const phi = (phiDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  let rxSq = rx * rx;
  let rySq = ry * ry;
  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;

  const lambda = x1pSq / rxSq + y1pSq / rySq;
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
    rxSq = rx * rx;
    rySq = ry * ry;
  }

  const sign = largeArcFlag === sweepFlag ? -1 : 1;
  const num = Math.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq);
  const den = rxSq * y1pSq + rySq * x1pSq;
  const coef = den > 1e-12 ? sign * Math.sqrt(num / den) : 0;
  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  const vecAngle = (ux: number, uy: number, vx: number, vy: number) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ratio = len > 1e-12 ? Math.max(-1, Math.min(1, dot / len)) : 1;
    const ang = Math.acos(ratio);
    return ux * vy - uy * vx < 0 ? -ang : ang;
  };

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vecAngle(1, 0, ux, uy);
  let dTheta = vecAngle(ux, uy, vx, vy);
  if (!sweepFlag && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweepFlag && dTheta < 0) dTheta += 2 * Math.PI;

  const segCount = Math.max(1, Math.ceil(Math.abs(dTheta) / (Math.PI / 2)));
  const delta = dTheta / segCount;
  const k = (4 / 3) * Math.tan(delta / 4);

  const curves: Array<[number, number, number, number, number, number]> = [];
  for (let i = 0; i < segCount; i++) {
    const t1 = theta1 + i * delta;
    const t2 = theta1 + (i + 1) * delta;
    const cos1 = Math.cos(t1);
    const sin1 = Math.sin(t1);
    const cos2 = Math.cos(t2);
    const sin2 = Math.sin(t2);

    const e1x = cos1 - k * sin1;
    const e1y = sin1 + k * cos1;
    const e2x = cos2 + k * sin2;
    const e2y = sin2 - k * cos2;

    const mapPt = (px: number, py: number): [number, number] => [
      cx + cosPhi * rx * px - sinPhi * ry * py,
      cy + sinPhi * rx * px + cosPhi * ry * py,
    ];

    const [c1x, c1y] = mapPt(e1x, e1y);
    const [c2x, c2y] = mapPt(e2x, e2y);
    const [ex, ey] = mapPt(cos2, sin2);
    curves.push([c1x, c1y, c2x, c2y, ex, ey]);
  }
  return curves;
}

/**
 * Parse SVG path `d` string into normalized absolute M/L/C/Z segments
 */
function parseSvgPathD(d: string): PathSegment[] {
  const tokens: Array<string> = [];
  const tokenRegex =
    /([a-zA-Z])|([-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?)/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(d)) !== null) {
    tokens.push(m[0]);
  }

  const out: PathSegment[] = [];
  let idx = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let prevCtrlX = 0;
  let prevCtrlY = 0;
  let prevCmd = '';

  const isCmd = (t: string | undefined) =>
    Boolean(t && /^[a-zA-Z]$/.test(t));
  const nextNum = (): number => {
    const n = parseFloat(tokens[idx++] || '0');
    return Number.isFinite(n) ? n : 0;
  };

  while (idx < tokens.length) {
    if (isCmd(tokens[idx])) {
      cmd = tokens[idx++];
    } else if (!cmd) {
      idx++;
      continue;
    }

    if (cmd === 'Z' || cmd === 'z') {
      out.push({ cmd: 'Z' });
      cx = sx;
      cy = sy;
      prevCmd = cmd;
      cmd = '';
      continue;
    }

    const rel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();

    if (upper === 'M') {
      const nx = nextNum() + (rel ? cx : 0);
      const ny = nextNum() + (rel ? cy : 0);
      cx = nx;
      cy = ny;
      sx = nx;
      sy = ny;
      out.push({ cmd: 'M', x: nx, y: ny });
      prevCmd = cmd;
      cmd = rel ? 'l' : 'L';
    } else if (upper === 'L') {
      const nx = nextNum() + (rel ? cx : 0);
      const ny = nextNum() + (rel ? cy : 0);
      cx = nx;
      cy = ny;
      out.push({ cmd: 'L', x: nx, y: ny });
      prevCmd = cmd;
    } else if (upper === 'H') {
      const nx = nextNum() + (rel ? cx : 0);
      cx = nx;
      out.push({ cmd: 'L', x: cx, y: cy });
      prevCmd = cmd;
    } else if (upper === 'V') {
      const ny = nextNum() + (rel ? cy : 0);
      cy = ny;
      out.push({ cmd: 'L', x: cx, y: cy });
      prevCmd = cmd;
    } else if (upper === 'C') {
      const x1 = nextNum() + (rel ? cx : 0);
      const y1 = nextNum() + (rel ? cy : 0);
      const x2 = nextNum() + (rel ? cx : 0);
      const y2 = nextNum() + (rel ? cy : 0);
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      out.push({ cmd: 'C', x1, y1, x2, y2, x, y });
      prevCtrlX = x2;
      prevCtrlY = y2;
      cx = x;
      cy = y;
      prevCmd = cmd;
    } else if (upper === 'S') {
      const hasPrevCubic =
        prevCmd === 'C' ||
        prevCmd === 'c' ||
        prevCmd === 'S' ||
        prevCmd === 's';
      const x1 = hasPrevCubic ? 2 * cx - prevCtrlX : cx;
      const y1 = hasPrevCubic ? 2 * cy - prevCtrlY : cy;
      const x2 = nextNum() + (rel ? cx : 0);
      const y2 = nextNum() + (rel ? cy : 0);
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      out.push({ cmd: 'C', x1, y1, x2, y2, x, y });
      prevCtrlX = x2;
      prevCtrlY = y2;
      cx = x;
      cy = y;
      prevCmd = cmd;
    } else if (upper === 'Q') {
      const qx = nextNum() + (rel ? cx : 0);
      const qy = nextNum() + (rel ? cy : 0);
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      const x1 = cx + (2 / 3) * (qx - cx);
      const y1 = cy + (2 / 3) * (qy - cy);
      const x2 = x + (2 / 3) * (qx - x);
      const y2 = y + (2 / 3) * (qy - y);
      out.push({ cmd: 'C', x1, y1, x2, y2, x, y });
      prevCtrlX = qx;
      prevCtrlY = qy;
      cx = x;
      cy = y;
      prevCmd = cmd;
    } else if (upper === 'T') {
      const hasPrevQuad =
        prevCmd === 'Q' ||
        prevCmd === 'q' ||
        prevCmd === 'T' ||
        prevCmd === 't';
      const qx = hasPrevQuad ? 2 * cx - prevCtrlX : cx;
      const qy = hasPrevQuad ? 2 * cy - prevCtrlY : cy;
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      const x1 = cx + (2 / 3) * (qx - cx);
      const y1 = cy + (2 / 3) * (qy - cy);
      const x2 = x + (2 / 3) * (qx - x);
      const y2 = y + (2 / 3) * (qy - y);
      out.push({ cmd: 'C', x1, y1, x2, y2, x, y });
      prevCtrlX = qx;
      prevCtrlY = qy;
      cx = x;
      cy = y;
      prevCmd = cmd;
    } else if (upper === 'A') {
      const rx = nextNum();
      const ry = nextNum();
      const rot = nextNum();
      const largeArc = nextNum();
      const sweep = nextNum();
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      const curves = svgArcToCubicBeziers(
        cx,
        cy,
        rx,
        ry,
        rot,
        largeArc,
        sweep,
        x,
        y
      );
      for (const [x1, y1, x2, y2, ex, ey] of curves) {
        out.push({ cmd: 'C', x1, y1, x2, y2, x: ex, y: ey });
      }
      cx = x;
      cy = y;
      prevCmd = cmd;
    } else {
      idx++;
    }
  }
  return out;
}

function ellipseSegments(
  cx: number,
  cy: number,
  rx: number,
  ry: number
): PathSegment[] {
  const k = 0.5522847498;
  const ox = rx * k;
  const oy = ry * k;
  return [
    { cmd: 'M', x: cx - rx, y: cy },
    {
      cmd: 'C',
      x1: cx - rx,
      y1: cy - oy,
      x2: cx - ox,
      y2: cy - ry,
      x: cx,
      y: cy - ry,
    },
    {
      cmd: 'C',
      x1: cx + ox,
      y1: cy - ry,
      x2: cx + rx,
      y2: cy - oy,
      x: cx + rx,
      y: cy,
    },
    {
      cmd: 'C',
      x1: cx + rx,
      y1: cy + oy,
      x2: cx + ox,
      y2: cy + ry,
      x: cx,
      y: cy + ry,
    },
    {
      cmd: 'C',
      x1: cx - ox,
      y1: cy + ry,
      x2: cx - rx,
      y2: cy + oy,
      x: cx - rx,
      y: cy,
    },
    { cmd: 'Z' },
  ];
}

function rectSegments(x: number, y: number, w: number, h: number): PathSegment[] {
  return [
    { cmd: 'M', x, y },
    { cmd: 'L', x: x + w, y },
    { cmd: 'L', x: x + w, y: y + h },
    { cmd: 'L', x, y: y + h },
    { cmd: 'Z' },
  ];
}

function polygonSegments(pts: Array<[number, number]>, closed = true): PathSegment[] {
  if (pts.length === 0) return [];
  const segs: PathSegment[] = [{ cmd: 'M', x: pts[0][0], y: pts[0][1] }];
  for (let i = 1; i < pts.length; i++) {
    segs.push({ cmd: 'L', x: pts[i][0], y: pts[i][1] });
  }
  if (closed) segs.push({ cmd: 'Z' });
  return segs;
}

function parsePointsAttr(pointsStr: string): Array<[number, number]> {
  const nums = (pointsStr || '')
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  const out: Array<[number, number]> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    out.push([nums[i], nums[i + 1]]);
  }
  return out;
}

function getShapeVectorDef(sh: LukisShapeItem): {
  svgInner: string;
  commands: VectorDrawCommand[];
} {
  const stroke = sh.color || '#000000';
  const fill = sh.fillColor || 'none';
  const sw = sh.strokeWidth ?? 4.5;
  const opacity = clamp01(1 - (sh.opacityPct ?? 0) / 100);
  const commonAttr = `fill="${escapeXml(fill)}" stroke="${escapeXml(
    stroke
  )}" stroke-width="${formatNum(sw)}" stroke-linecap="round" stroke-linejoin="round"`;

  let svgInner = '';
  let segments: PathSegment[] = [];

  switch (sh.presetId) {
    case 'shape-circle':
      svgInner = `<circle cx="50" cy="50" r="40" ${commonAttr} />`;
      segments = ellipseSegments(50, 50, 40, 40);
      break;
    case 'shape-oval':
      svgInner = `<ellipse cx="50" cy="50" rx="28" ry="42" ${commonAttr} />`;
      segments = ellipseSegments(50, 50, 28, 42);
      break;
    case 'shape-triangle':
      svgInner = `<polygon points="50,12 90,86 10,86" ${commonAttr} />`;
      segments = polygonSegments([
        [50, 12],
        [90, 86],
        [10, 86],
      ]);
      break;
    case 'shape-square':
      svgInner = `<rect x="14" y="14" width="72" height="72" ${commonAttr} />`;
      segments = rectSegments(14, 14, 72, 72);
      break;
    case 'shape-rectangle':
      svgInner = `<rect x="10" y="24" width="80" height="52" ${commonAttr} />`;
      segments = rectSegments(10, 24, 80, 52);
      break;
    case 'shape-heart': {
      const d =
        'M 50 86 C 50 86 12 58 12 34 C 12 20 23 12 35 12 C 43 12 48 17 50 22 C 52 17 57 12 65 12 C 77 12 88 20 88 34 C 88 58 50 86 50 86 Z';
      svgInner = `<path d="${d}" ${commonAttr} />`;
      segments = parseSvgPathD(d);
      break;
    }
    case 'shape-star': {
      const pts =
        '50,12 59.4,39.1 88,39.6 65.2,56.9 73.5,84.4 50,68 26.5,84.4 34.8,56.9 12,39.6 40.6,39.1';
      svgInner = `<polygon points="${pts}" ${commonAttr} />`;
      segments = polygonSegments(parsePointsAttr(pts));
      break;
    }
    case 'shape-diamond':
      svgInner = `<polygon points="50,10 82,50 50,90 18,50" ${commonAttr} />`;
      segments = polygonSegments([
        [50, 10],
        [82, 50],
        [50, 90],
        [18, 50],
      ]);
      break;
    case 'shape-octagon': {
      const pts = '33,10 67,10 90,33 90,67 67,90 33,90 10,67 10,33';
      svgInner = `<polygon points="${pts}" ${commonAttr} />`;
      segments = polygonSegments(parsePointsAttr(pts));
      break;
    }
    case 'shape-pentagon': {
      const pts = '50,13 88,40.6 73.5,85.4 26.5,85.4 12,40.6';
      svgInner = `<polygon points="${pts}" ${commonAttr} />`;
      segments = polygonSegments(parsePointsAttr(pts));
      break;
    }
    case 'shape-hexagon': {
      const pts = '30,15 70,15 90,50 70,85 30,85 10,50';
      svgInner = `<polygon points="${pts}" ${commonAttr} />`;
      segments = polygonSegments(parsePointsAttr(pts));
      break;
    }
    case 'shape-crescent': {
      const d = 'M 68 14 A 40 40 0 1 0 68 86 A 46 38 0 0 1 68 14 Z';
      svgInner = `<path d="${d}" ${commonAttr} />`;
      segments = parseSvgPathD(d);
      break;
    }
    default:
      svgInner = `<circle cx="50" cy="50" r="40" ${commonAttr} />`;
      segments = ellipseSegments(50, 50, 40, 40);
      break;
  }

  return {
    svgInner,
    commands: [
      {
        segments,
        strokeColor: stroke,
        fillColor: fill === 'none' || fill === 'transparent' ? null : fill,
        strokeWidth: sw,
        opacity,
      },
    ],
  };
}

function getArrowVectorDef(ar: LukisArrowItem): {
  svgInner: string;
  commands: VectorDrawCommand[];
} {
  const stroke = ar.color || '#000000';
  const sw = ar.strokeWidth ?? 6.5;
  const opacity = clamp01(1 - (ar.opacityPct ?? 0) / 100);
  const gAttr = `fill="none" stroke="${escapeXml(
    stroke
  )}" stroke-width="${formatNum(sw)}" stroke-linecap="round" stroke-linejoin="round"`;

  const cmds: VectorDrawCommand[] = [];
  const parts: string[] = [];

  const addLine = (x1: number, y1: number, x2: number, y2: number) => {
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`);
    cmds.push({
      segments: polygonSegments(
        [
          [x1, y1],
          [x2, y2],
        ],
        false
      ),
      strokeColor: stroke,
      fillColor: null,
      strokeWidth: sw,
      opacity,
    });
  };
  const addPoly = (ptsStr: string) => {
    parts.push(`<polyline points="${ptsStr}" />`);
    cmds.push({
      segments: polygonSegments(parsePointsAttr(ptsStr), false),
      strokeColor: stroke,
      fillColor: null,
      strokeWidth: sw,
      opacity,
    });
  };
  const addPath = (d: string) => {
    parts.push(`<path d="${d}" />`);
    cmds.push({
      segments: parseSvgPathD(d),
      strokeColor: stroke,
      fillColor: null,
      strokeWidth: sw,
      opacity,
    });
  };
  const addFilledTri = (ptsStr: string) => {
    parts.push(
      `<polygon points="${ptsStr}" fill="${escapeXml(
        stroke
      )}" stroke="${escapeXml(stroke)}" stroke-width="2" />`
    );
    cmds.push({
      segments: polygonSegments(parsePointsAttr(ptsStr), true),
      strokeColor: stroke,
      fillColor: stroke,
      strokeWidth: 2,
      opacity,
    });
  };

  switch (ar.presetId) {
    case 'arrow-r-long':
      addLine(12, 50, 86, 50);
      addPoly('68,32 86,50 68,68');
      break;
    case 'arrow-down-up':
      addLine(33, 16, 33, 82);
      addPoly('17,64 33,82 49,64');
      addLine(67, 84, 67, 18);
      addPoly('51,36 67,18 83,36');
      break;
    case 'arrow-lr-stack':
      addLine(82, 32, 18, 32);
      addPoly('35,16 18,32 35,48');
      addLine(18, 68, 82, 68);
      addPoly('65,52 82,68 65,84');
      break;
    case 'arrow-up-left':
      addLine(80, 80, 22, 22);
      addPoly('22,52 22,22 52,22');
      break;
    case 'arrow-up-right':
      addLine(20, 80, 78, 22);
      addPoly('48,22 78,22 78,52');
      break;
    case 'arrow-r-short':
      addLine(28, 50, 74, 50);
      addPoly('56,34 74,50 56,66');
      break;
    case 'arrow-expand-diag':
      addLine(20, 80, 38, 62);
      addPoly('20,60 20,80 40,80');
      addLine(80, 20, 62, 38);
      addPoly('60,20 80,20 80,40');
      break;
    case 'arrow-compress-diag':
      addLine(18, 82, 40, 60);
      addPoly('22,60 40,60 40,78');
      addLine(82, 18, 60, 40);
      addPoly('60,22 60,40 78,40');
      break;
    case 'arrow-expand-4':
      addLine(38, 38, 18, 18);
      addPoly('18,36 18,18 36,18');
      addLine(62, 38, 82, 18);
      addPoly('64,18 82,18 82,36');
      addLine(38, 62, 18, 82);
      addPoly('18,64 18,82 36,82');
      addLine(62, 62, 82, 82);
      addPoly('64,82 82,82 82,64');
      break;
    case 'arrow-left-bar':
      addLine(82, 18, 82, 82);
      addLine(64, 50, 20, 50);
      addPoly('38,32 20,50 38,68');
      break;
    case 'arrow-bend-up-right':
      addPath('M 22 82 L 22 48 Q 22 34 36 34 L 80 34');
      addPoly('62,18 80,34 62,50');
      break;
    case 'arrow-split-horiz':
      addLine(50, 18, 50, 82);
      addLine(36, 50, 14, 50);
      addPoly('26,38 14,50 26,62');
      addLine(64, 50, 86, 50);
      addPoly('74,38 86,50 74,62');
      break;
    case 'arrow-merge-horiz':
      addLine(50, 18, 50, 82);
      addLine(12, 50, 36, 50);
      addPoly('25,38 36,50 25,62');
      addLine(88, 50, 64, 50);
      addPoly('75,38 64,50 75,62');
      break;
    case 'arrow-compress-4':
      addLine(18, 18, 38, 38);
      addPoly('20,38 38,38 38,20');
      addLine(82, 18, 62, 38);
      addPoly('62,20 62,38 80,38');
      addLine(18, 82, 38, 62);
      addPoly('20,62 38,62 38,80');
      addLine(82, 82, 62, 62);
      addPoly('62,80 62,62 80,62');
      break;
    case 'arrow-double-horiz':
      addLine(16, 50, 84, 50);
      addPoly('32,35 16,50 32,65');
      addPoly('68,35 84,50 68,65');
      break;
    case 'arrow-bend-down-right':
      addPath('M 22 18 L 22 52 Q 22 66 36 66 L 80 66');
      addPoly('62,50 80,66 62,82');
      break;
    case 'arrow-cw':
      addPath('M 54 26 A 27 27 0 1 1 25 42');
      addPoly('42,14 56,26 42,38');
      break;
    case 'arrow-ccw':
      addPath('M 46 26 A 27 27 0 1 0 75 42');
      addPoly('58,14 44,26 58,38');
      break;
    case 'arrow-cycle':
      addPath('M 23 44 A 28 28 0 0 1 77 44');
      addFilledTri('65,42 82,47 80,29');
      addPath('M 77 56 A 28 28 0 0 1 23 56');
      addFilledTri('35,58 18,53 20,71');
      break;
    case 'arrow-4way':
      addLine(50, 36, 50, 14);
      addPoly('37,27 50,14 63,27');
      addLine(50, 64, 50, 86);
      addPoly('37,73 50,86 63,73');
      addLine(36, 50, 14, 50);
      addPoly('27,37 14,50 27,63');
      addLine(64, 50, 86, 50);
      addPoly('73,37 86,50 73,63');
      break;
    default:
      addLine(12, 50, 86, 50);
      addPoly('68,32 86,50 68,68');
      break;
  }

  return {
    svgInner: `<g ${gAttr}>${parts.join('')}</g>`,
    commands: cmds,
  };
}

function vectorStrokeToSegments(st: LukisVectorStroke): PathSegment[] {
  if (st.kind === 'line' && st.points && st.points.length >= 2) {
    return [
      { cmd: 'M', x: st.points[0].x, y: st.points[0].y },
      { cmd: 'L', x: st.points[1].x, y: st.points[1].y },
    ];
  }
  if (
    st.kind === 'rect' &&
    st.x !== undefined &&
    st.y !== undefined &&
    st.w !== undefined &&
    st.h !== undefined
  ) {
    return rectSegments(st.x, st.y, st.w, st.h);
  }
  if (
    (st.kind === 'circle' || st.kind === 'ellipse') &&
    st.cx !== undefined &&
    st.cy !== undefined &&
    st.rx !== undefined
  ) {
    return ellipseSegments(st.cx, st.cy, st.rx, st.ry ?? st.rx);
  }
  if ((st.kind === 'path' || st.kind === 'polygon') && st.points && st.points.length > 0) {
    return polygonSegments(
      st.points.map((p) => [p.x, p.y] as [number, number]),
      Boolean(st.closed)
    );
  }
  return [];
}

function decodeSvgDataUrlToText(dataUrl: string): string | null {
  if (!dataUrl || !dataUrl.startsWith('data:image/svg+xml')) return null;
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const meta = dataUrl.slice(0, commaIdx);
  const body = dataUrl.slice(commaIdx + 1);
  try {
    if (meta.includes(';base64')) {
      return decodeURIComponent(escape(atob(body)));
    }
    return decodeURIComponent(body);
  } catch {
    try {
      return meta.includes(';base64') ? atob(body) : body;
    } catch {
      return null;
    }
  }
}

function parseSvgLengthPx(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.endsWith('%')) return null;
  const m = trimmed.match(/^([-+]?(?:\d*\.\d+|\d+\.?))\s*(px|pt|mm|cm|in)?$/);
  if (!m) return null;
  const val = parseFloat(m[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  const unit = m[2] || 'px';
  if (unit === 'pt') return val * (96 / 72);
  if (unit === 'in') return val * 96;
  if (unit === 'cm') return val * (96 / 2.54);
  if (unit === 'mm') return val * (96 / 25.4);
  return val;
}

/**
 * Sanitize an SVG document string safely (removing scripts, event handlers, foreignObject, javascript: URIs)
 * and extract intrinsic dimensions + viewBox.
 */
export function sanitizeAndInspectSvgText(rawSvg: string): {
  sanitizedSvg: string;
  width: number;
  height: number;
  viewBox: string;
  innerMarkup: string;
} | null {
  if (!rawSvg || !rawSvg.includes('<svg')) return null;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
    const parseErr = doc.querySelector('parsererror');
    const root = doc.documentElement;
    if (parseErr || !root || root.tagName.toLowerCase() !== 'svg') {
      return null;
    }

    // Strip unsafe tags
    const unsafeTags = ['script', 'foreignobject', 'iframe', 'object', 'embed'];
    unsafeTags.forEach((tag) => {
      const els = Array.from(root.querySelectorAll(tag));
      els.forEach((el) => el.parentNode?.removeChild(el));
    });

    // Strip unsafe event attributes & javascript: URLs across all nodes
    const allNodes = [root, ...Array.from(root.querySelectorAll('*'))];
    for (const el of allNodes) {
      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        const val = (attr.value || '').trim().toLowerCase();
        if (name.startsWith('on')) {
          el.removeAttribute(attr.name);
        } else if (
          (name === 'href' || name === 'xlink:href' || name === 'src') &&
          (val.startsWith('javascript:') || val.startsWith('data:text/html'))
        ) {
          el.removeAttribute(attr.name);
        }
      }
    }

    if (!root.getAttribute('xmlns')) {
      root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }

    const rawVb = root.getAttribute('viewBox');
    let vbX = 0;
    let vbY = 0;
    let vbW = 0;
    let vbH = 0;
    if (rawVb) {
      const parts = rawVb
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
        [vbX, vbY, vbW, vbH] = parts;
      }
    }

    const attrW = parseSvgLengthPx(root.getAttribute('width'));
    const attrH = parseSvgLengthPx(root.getAttribute('height'));
    const finalW = Math.max(16, Math.round(attrW || vbW || 600));
    const finalH = Math.max(16, Math.round(attrH || vbH || 400));

    const viewBox =
      vbW > 0 && vbH > 0
        ? `${vbX} ${vbY} ${vbW} ${vbH}`
        : `0 0 ${finalW} ${finalH}`;
    if (!rawVb) {
      root.setAttribute('viewBox', viewBox);
    }
    root.setAttribute('width', String(finalW));
    root.setAttribute('height', String(finalH));

    const serializer = new XMLSerializer();
    const sanitizedSvg = serializer.serializeToString(root);
    const innerMarkup = Array.from(root.childNodes)
      .map((n) => serializer.serializeToString(n))
      .join('');

    return {
      sanitizedSvg,
      width: finalW,
      height: finalH,
      viewBox,
      innerMarkup,
    };
  } catch {
    return null;
  }
}

/**
 * Extract vector commands from an SVG document string for EPS / vector export
 */
function extractVectorCommandsFromSvg(
  svgText: string,
  targetBox: { x: number; y: number; w: number; h: number; rotation: number; opacity: number }
): { commands: VectorDrawCommand[]; hasNonVectorFallback: boolean } {
  const inspected = sanitizeAndInspectSvgText(svgText);
  if (!inspected) {
    return { commands: [], hasNonVectorFallback: true };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(inspected.sanitizedSvg, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root) return { commands: [], hasNonVectorFallback: true };

  const vbParts = inspected.viewBox.split(/[\s,]+/).map(Number);
  const [vbX, vbY, vbW, vbH] =
    vbParts.length === 4 && vbParts[2] > 0 && vbParts[3] > 0
      ? vbParts
      : [0, 0, inspected.width, inspected.height];

  // Fit viewBox inside targetBox (object-contain)
  const scaleFit = Math.min(targetBox.w / vbW, targetBox.h / vbH);
  const drawW = vbW * scaleFit;
  const drawH = vbH * scaleFit;
  const offsetX = targetBox.x + (targetBox.w - drawW) / 2;
  const offsetY = targetBox.y + (targetBox.h - drawH) / 2;

  const boxCx = targetBox.x + targetBox.w / 2;
  const boxCy = targetBox.y + targetBox.h / 2;
  const rotMat = makeRotateAroundMat(boxCx, boxCy, targetBox.rotation);
  const vbToCanvas: Mat2D = mulMat(rotMat, [
    scaleFit,
    0,
    0,
    scaleFit,
    offsetX - vbX * scaleFit,
    offsetY - vbY * scaleFit,
  ]);

  const commands: VectorDrawCommand[] = [];
  let hasNonVectorFallback = false;

  interface InheritedStyle {
    fill: string | null;
    stroke: string | null;
    strokeWidth: number;
    opacity: number;
    fillRule: 'nonzero' | 'evenodd';
  }

  const parseStyleAttr = (el: Element): Record<string, string> => {
    const out: Record<string, string> = {};
    const styleStr = el.getAttribute('style');
    if (!styleStr) return out;
    styleStr.split(';').forEach((pair) => {
      const colon = pair.indexOf(':');
      if (colon > 0) {
        const k = pair.slice(0, colon).trim().toLowerCase();
        const v = pair.slice(colon + 1).trim();
        if (k) out[k] = v;
      }
    });
    return out;
  };

  const getAttrOrStyle = (
    el: Element,
    styleMap: Record<string, string>,
    name: string
  ): string | null => {
    if (styleMap[name] !== undefined) return styleMap[name];
    return el.getAttribute(name);
  };

  const walk = (el: Element, parentMat: Mat2D, parentStyle: InheritedStyle) => {
    const tag = el.tagName.toLowerCase();
    if (tag === 'defs' || tag === 'title' || tag === 'desc' || tag === 'metadata' || tag === 'style') {
      return;
    }
    if (tag === 'image' || tag === 'filter' || tag === 'lineargradient' || tag === 'radialgradient') {
      hasNonVectorFallback = true;
      return;
    }

    const localMat = parseSvgTransformAttr(el.getAttribute('transform'));
    const curMat = mulMat(parentMat, localMat);
    const styleMap = parseStyleAttr(el);

    const rawFill = getAttrOrStyle(el, styleMap, 'fill');
    const rawStroke = getAttrOrStyle(el, styleMap, 'stroke');
    const rawSw = getAttrOrStyle(el, styleMap, 'stroke-width');
    const rawOp = getAttrOrStyle(el, styleMap, 'opacity');
    const rawFillRule = getAttrOrStyle(el, styleMap, 'fill-rule');

    const fill =
      rawFill === null
        ? parentStyle.fill
        : rawFill === 'none' || rawFill === 'transparent'
        ? null
        : rawFill.startsWith('url(')
        ? ((hasNonVectorFallback = true), '#64748B')
        : rawFill;
    const stroke =
      rawStroke === null
        ? parentStyle.stroke
        : rawStroke === 'none' || rawStroke === 'transparent'
        ? null
        : rawStroke;
    const swVal = rawSw ? parseFloat(rawSw) : parentStyle.strokeWidth;
    const strokeWidth = Number.isFinite(swVal) ? swVal : parentStyle.strokeWidth;
    const opVal = rawOp ? parseFloat(rawOp) : 1;
    const opacity = clamp01(parentStyle.opacity * (Number.isFinite(opVal) ? opVal : 1));
    const fillRule =
      rawFillRule === 'evenodd' ? 'evenodd' : parentStyle.fillRule;

    const curStyle: InheritedStyle = {
      fill,
      stroke,
      strokeWidth,
      opacity,
      fillRule,
    };

    const matScale = Math.sqrt(
      Math.abs(curMat[0] * curMat[3] - curMat[1] * curMat[2])
    );

    const pushSegments = (segs: PathSegment[]) => {
      if (segs.length === 0) return;
      const transformed = transformSegments(segs, curMat);
      commands.push({
        segments: transformed,
        fillColor: fill,
        strokeColor: stroke,
        strokeWidth: Math.max(0.5, strokeWidth * (matScale || 1)),
        opacity,
        fillRule,
      });
    };

    if (tag === 'path') {
      const d = el.getAttribute('d') || '';
      pushSegments(parseSvgPathD(d));
    } else if (tag === 'rect') {
      const x = parseFloat(el.getAttribute('x') || '0') || 0;
      const y = parseFloat(el.getAttribute('y') || '0') || 0;
      const w = parseFloat(el.getAttribute('width') || '0') || 0;
      const h = parseFloat(el.getAttribute('height') || '0') || 0;
      if (w > 0 && h > 0) pushSegments(rectSegments(x, y, w, h));
    } else if (tag === 'circle') {
      const cx = parseFloat(el.getAttribute('cx') || '0') || 0;
      const cy = parseFloat(el.getAttribute('cy') || '0') || 0;
      const r = parseFloat(el.getAttribute('r') || '0') || 0;
      if (r > 0) pushSegments(ellipseSegments(cx, cy, r, r));
    } else if (tag === 'ellipse') {
      const cx = parseFloat(el.getAttribute('cx') || '0') || 0;
      const cy = parseFloat(el.getAttribute('cy') || '0') || 0;
      const rx = parseFloat(el.getAttribute('rx') || '0') || 0;
      const ry = parseFloat(el.getAttribute('ry') || '0') || 0;
      if (rx > 0 && ry > 0) pushSegments(ellipseSegments(cx, cy, rx, ry));
    } else if (tag === 'line') {
      const x1 = parseFloat(el.getAttribute('x1') || '0') || 0;
      const y1 = parseFloat(el.getAttribute('y1') || '0') || 0;
      const x2 = parseFloat(el.getAttribute('x2') || '0') || 0;
      const y2 = parseFloat(el.getAttribute('y2') || '0') || 0;
      pushSegments(
        polygonSegments(
          [
            [x1, y1],
            [x2, y2],
          ],
          false
        )
      );
    } else if (tag === 'polyline') {
      pushSegments(
        polygonSegments(parsePointsAttr(el.getAttribute('points') || ''), false)
      );
    } else if (tag === 'polygon') {
      pushSegments(
        polygonSegments(parsePointsAttr(el.getAttribute('points') || ''), true)
      );
    } else if (tag === 'text') {
      hasNonVectorFallback = true;
    }

    Array.from(el.children).forEach((child) => walk(child, curMat, curStyle));
  };

  walk(root, vbToCanvas, {
    fill: '#000000',
    stroke: null,
    strokeWidth: 1,
    opacity: targetBox.opacity,
    fillRule: 'nonzero',
  });

  return { commands, hasNonVectorFallback };
}

function transformSegments(segs: PathSegment[], mat: Mat2D): PathSegment[] {
  return segs.map((s) => {
    if (s.cmd === 'Z') return s;
    if (s.cmd === 'M' || s.cmd === 'L') {
      const [nx, ny] = applyMat(mat, s.x, s.y);
      return { cmd: s.cmd, x: nx, y: ny };
    }
    const [nx1, ny1] = applyMat(mat, s.x1, s.y1);
    const [nx2, ny2] = applyMat(mat, s.x2, s.y2);
    const [nx, ny] = applyMat(mat, s.x, s.y);
    return { cmd: 'C', x1: nx1, y1: ny1, x2: nx2, y2: ny2, x: nx, y: ny };
  });
}

function computeFittedOverlayBox(
  box: { xBaru: number; yBaru: number; lebarBaru: number; tinggiBaru: number },
  natW: number,
  natH: number
): { x: number; y: number; w: number; h: number } {
  const safeNW = Math.max(1, natW);
  const safeNH = Math.max(1, natH);
  const fit = Math.min(box.lebarBaru / safeNW, box.tinggiBaru / safeNH);
  const dw = safeNW * fit;
  const dh = safeNH * fit;
  return {
    x: box.xBaru + (box.lebarBaru - dw) / 2,
    y: box.yBaru + (box.tinggiBaru - dh) / 2,
    w: dw,
    h: dh,
  };
}

function isCanvasBlankOrPureWhite(
  canvas: HTMLCanvasElement | null,
  expectWhiteBase = false
): boolean {
  if (!canvas) return true;
  const ctx = canvas.getContext('2d');
  if (!ctx) return true;
  const w = canvas.width;
  const h = canvas.height;
  if (w <= 0 || h <= 0) return true;
  try {
    const data = ctx.getImageData(0, 0, w, h).data;
    const step = Math.max(1, Math.floor((w * h) / 4000));
    for (let i = 0; i < w * h; i += step) {
      const idx = i * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      if (expectWhiteBase) {
        if (a > 0 && (r < 252 || g < 252 || b < 252)) return false;
      } else {
        if (a > 4) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function resolveImageDataUrlForExport(
  src: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  if (!src) return null;
  if (src.startsWith('data:image/svg+xml')) {
    const svgText = decodeSvgDataUrlToText(src);
    if (svgText) {
      const inspected = sanitizeAndInspectSvgText(svgText);
      if (inspected) {
        return { dataUrl: src, width: inspected.width, height: inspected.height };
      }
    }
  }
  const img = await loadCorsSafeCanvasImage(src);
  if (!img) return null;
  const w = Math.max(1, img.naturalWidth || 320);
  const h = Math.max(1, img.naturalHeight || 240);
  if (src.startsWith('data:image/png') || src.startsWith('data:image/jpeg')) {
    return { dataUrl: src, width: w, height: h };
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return { dataUrl: src, width: w, height: h };
  ctx.drawImage(img, 0, 0, w, h);
  return {
    dataUrl: safeCanvasToDataUrl(c, 'image/png', undefined, src),
    width: w,
    height: h,
  };
}

function vectorStrokeToSvgMarkup(st: LukisVectorStroke): string {
  const stroke = escapeXml(st.strokeColor || '#000000');
  const fill = st.fillColor ? escapeXml(st.fillColor) : 'none';
  const sw = formatNum(Math.max(1, st.strokeWidth));
  if (st.kind === 'line' && st.points && st.points.length >= 2) {
    return `<line x1="${formatNum(st.points[0].x)}" y1="${formatNum(
      st.points[0].y
    )}" x2="${formatNum(st.points[1].x)}" y2="${formatNum(
      st.points[1].y
    )}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" />`;
  }
  if (
    st.kind === 'rect' &&
    st.x !== undefined &&
    st.y !== undefined &&
    st.w !== undefined &&
    st.h !== undefined
  ) {
    return `<rect x="${formatNum(st.x)}" y="${formatNum(st.y)}" width="${formatNum(
      st.w
    )}" height="${formatNum(st.h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`;
  }
  if (
    (st.kind === 'circle' || st.kind === 'ellipse') &&
    st.cx !== undefined &&
    st.cy !== undefined &&
    st.rx !== undefined
  ) {
    const ry = st.ry ?? st.rx;
    return `<ellipse cx="${formatNum(st.cx)}" cy="${formatNum(
      st.cy
    )}" rx="${formatNum(st.rx)}" ry="${formatNum(
      ry
    )}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;
  }
  if ((st.kind === 'path' || st.kind === 'polygon') && st.points && st.points.length > 0) {
    const pts = st.points;
    if (pts.length === 1) {
      return `<circle cx="${formatNum(pts[0].x)}" cy="${formatNum(
        pts[0].y
      )}" r="${formatNum(Math.max(0.5, st.strokeWidth / 2))}" fill="${stroke}" />`;
    }
    const dParts = [`M ${formatNum(pts[0].x)} ${formatNum(pts[0].y)}`];
    for (let i = 1; i < pts.length; i++) {
      dParts.push(`L ${formatNum(pts[i].x)} ${formatNum(pts[i].y)}`);
    }
    if (st.closed) dParts.push('Z');
    return `<path d="${dParts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`;
  }
  return '';
}

function buildTaipTeksLayoutMetrics(
  tt: LukisTaipTeksItem,
  canvasWidth: number,
  canvasHeight: number,
  stageWidth: number
) {
  const scaleToCanvas = canvasWidth / Math.max(1, stageWidth);
  const tx = ((tt.xPct || 0) / 100) * canvasWidth;
  const ty = ((tt.yPct || 0) / 100) * canvasHeight;
  const fontSizePx = Math.max(
    10,
    Math.round((tt.fontSizePt || 18) * 1.333 * scaleToCanvas)
  );
  const lineHeightPx = Math.round(fontSizePx * (tt.lineHeight || 1.3));
  const padX = Math.round((6 + (tt.indentPx || 0)) * scaleToCanvas);
  const padY = Math.round(3 * scaleToCanvas);
  const lines = (tt.text || '').split('\n');

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  let maxLineW = fontSizePx;
  const lineWidths: number[] = [];
  if (mctx) {
    mctx.font = `${tt.italic ? 'italic ' : ''}${
      tt.bold ? 'bold ' : ''
    }${fontSizePx}px ${tt.fontFamily || 'sans-serif'}`;
    lines.forEach((ln) => {
      const w = mctx.measureText(ln).width;
      lineWidths.push(w);
      if (w > maxLineW) maxLineW = w;
    });
  } else {
    lines.forEach((ln) => {
      const w = Math.max(10, ln.length * fontSizePx * 0.55);
      lineWidths.push(w);
      if (w > maxLineW) maxLineW = w;
    });
  }

  const boxW = maxLineW + padX + Math.round(6 * scaleToCanvas);
  const boxH =
    lines.length * lineHeightPx +
    padY * 2 +
    Math.round((tt.paragraphSpacingPx || 0) * scaleToCanvas);

  return {
    tx,
    ty,
    boxW,
    boxH,
    cx: tx + boxW / 2,
    cy: ty + boxH / 2,
    fontSizePx,
    lineHeightPx,
    padX,
    padY,
    lines,
    lineWidths,
    scaleToCanvas,
  };
}

/**
 * 1. EXPORT .SVG
 * Generates a valid SVG document containing canvas dimensions, raster layers (when present),
 * vector strokes, shapes, arrows, TextArt, Taip Teks, and photo/SVG/EPS overlays in exact zIndex order.
 */
export async function exportLukisToSvg(
  ctx: LukisVectorExportContext
): Promise<void> {
  const W = Math.max(1, Math.round(ctx.canvasWidth));
  const H = Math.max(1, Math.round(ctx.canvasHeight));
  const safeName = sanitizeFileName(ctx.title, 'Lukis_Pejabat');

  type SvgOp = { zIndex: number; run: () => Promise<string> };
  const ops: SvgOp[] = [];

  if (ctx.backgroundVisible) {
    ops.push({
      zIndex: ctx.backgroundZIndex,
      run: async () => {
        const bgOpacity = clamp01(1 - ctx.canvasTransparencyPct / 100);
        const bgStrokes = ctx.vectorStrokes.filter((s) => s.layerId === 'background');
        const hasRaster =
          ctx.rasterLayersDirty['background'] ||
          ctx.hasBasePhotoMedia ||
          (bgStrokes.length === 0 && !isCanvasBlankOrPureWhite(ctx.baseCanvas, true));

        const parts: string[] = [];
        if (hasRaster && ctx.baseCanvas) {
          const bgDataUrl = safeCanvasToDataUrl(ctx.baseCanvas, 'image/png');
          if (bgDataUrl) {
            parts.push(
              `<image href="${escapeXml(
                bgDataUrl
              )}" x="0" y="0" width="${W}" height="${H}" />`
            );
          }
        }
        if (!hasRaster && bgStrokes.length > 0) {
          bgStrokes.forEach((st) => {
            const markup = vectorStrokeToSvgMarkup(st);
            if (markup) parts.push(markup);
          });
        }
        if (parts.length === 0) return '';
        return `<g id="layer-background" opacity="${formatNum(bgOpacity)}">${parts.join('')}</g>`;
      },
    });
  }

  ctx.paintLayers.forEach((pl) => {
    if (!pl.visible) return;
    const pCanvas = ctx.paintCanvasRefs[pl.id];
    const plStrokes = ctx.vectorStrokes.filter((s) => s.layerId === pl.id);
    ops.push({
      zIndex: pl.zIndex,
      run: async () => {
        const parts: string[] = [];
        const hasRaster =
          ctx.rasterLayersDirty[pl.id] ||
          (plStrokes.length === 0 && !isCanvasBlankOrPureWhite(pCanvas || null, false));
        if (hasRaster && pCanvas) {
          const dataUrl = safeCanvasToDataUrl(pCanvas, 'image/png');
          if (dataUrl) {
            parts.push(
              `<image href="${escapeXml(
                dataUrl
              )}" x="0" y="0" width="${W}" height="${H}" />`
            );
          }
        } else {
          plStrokes.forEach((st) => {
            const markup = vectorStrokeToSvgMarkup(st);
            if (markup) parts.push(markup);
          });
        }
        if (parts.length === 0) return '';
        const op = clamp01(1 - (pl.opacityPct ?? 0) / 100);
        return `<g id="layer-${escapeXml(pl.id)}" opacity="${formatNum(op)}">${parts.join('')}</g>`;
      },
    });
  });

  ctx.photoOverlays.forEach((po, idx) => {
    if (po.visible === false) return;
    ops.push({
      zIndex: po.zIndex ?? 30 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(po);
        const resolved = await resolveImageDataUrlForExport(po.imageDataUrl);
        if (!resolved) return '';
        const fitted = computeFittedOverlayBox(box, resolved.width, resolved.height);
        const cx = fitted.x + fitted.w / 2;
        const cy = fitted.y + fitted.h / 2;
        const op = clamp01(1 - (po.opacityPct ?? 0) / 100);
        const transform = `translate(${formatNum(cx)}, ${formatNum(cy)})${
          po.rotation ? ` rotate(${formatNum(po.rotation)})` : ''
        }`;

        if (resolved.dataUrl.startsWith('data:image/svg+xml')) {
          const svgText = decodeSvgDataUrlToText(resolved.dataUrl);
          const inspected = svgText ? sanitizeAndInspectSvgText(svgText) : null;
          if (inspected) {
            return `<g transform="${transform}" opacity="${formatNum(
              op
            )}"><svg x="${formatNum(-fitted.w / 2)}" y="${formatNum(
              -fitted.h / 2
            )}" width="${formatNum(fitted.w)}" height="${formatNum(
              fitted.h
            )}" viewBox="${escapeXml(
              inspected.viewBox
            )}" preserveAspectRatio="xMidYMid meet">${inspected.innerMarkup}</svg></g>`;
          }
        }

        return `<g transform="${transform}" opacity="${formatNum(
          op
        )}"><image href="${escapeXml(
          resolved.dataUrl
        )}" x="${formatNum(-fitted.w / 2)}" y="${formatNum(
          -fitted.h / 2
        )}" width="${formatNum(fitted.w)}" height="${formatNum(
          fitted.h
        )}" preserveAspectRatio="xMidYMid meet" /></g>`;
      },
    });
  });

  ctx.shapeItems.forEach((sh, idx) => {
    if (sh.visible === false) return;
    ops.push({
      zIndex: sh.zIndex ?? 32 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(sh);
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const op = clamp01(1 - (sh.opacityPct ?? 0) / 100);
        const { svgInner } = getShapeVectorDef(sh);
        const transform = `translate(${formatNum(cx)}, ${formatNum(cy)})${
          sh.rotation ? ` rotate(${formatNum(sh.rotation)})` : ''
        }`;
        return `<g transform="${transform}" opacity="${formatNum(
          op
        )}"><svg x="${formatNum(-box.lebarBaru / 2)}" y="${formatNum(
          -box.tinggiBaru / 2
        )}" width="${formatNum(box.lebarBaru)}" height="${formatNum(
          box.tinggiBaru
        )}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">${svgInner}</svg></g>`;
      },
    });
  });

  ctx.arrowItems.forEach((ar, idx) => {
    if (ar.visible === false) return;
    ops.push({
      zIndex: ar.zIndex ?? 34 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(ar);
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const op = clamp01(1 - (ar.opacityPct ?? 0) / 100);
        const { svgInner } = getArrowVectorDef(ar);
        const transform = `translate(${formatNum(cx)}, ${formatNum(cy)})${
          ar.rotation ? ` rotate(${formatNum(ar.rotation)})` : ''
        }`;
        return `<g transform="${transform}" opacity="${formatNum(
          op
        )}"><svg x="${formatNum(-box.lebarBaru / 2)}" y="${formatNum(
          -box.tinggiBaru / 2
        )}" width="${formatNum(box.lebarBaru)}" height="${formatNum(
          box.tinggiBaru
        )}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">${svgInner}</svg></g>`;
      },
    });
  });

  const visibleTextArts = ctx.textArtItems.filter((ta) => ta.visible !== false);
  const taBoxEls = ctx.stageEl
    ? Array.from(ctx.stageEl.querySelectorAll('[data-textart-box="true"]'))
    : [];
  visibleTextArts.forEach((ta, i) => {
    const boxEl = taBoxEls[i] as HTMLElement | undefined;
    const svgEl = boxEl?.querySelector('svg');
    ops.push({
      zIndex: ta.zIndex ?? 36 + i,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(ta);
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const op = clamp01(1 - (ta.opacityPct ?? 0) / 100);
        const transform = `translate(${formatNum(cx)}, ${formatNum(cy)})${
          ta.rotation ? ` rotate(${formatNum(ta.rotation)})` : ''
        }`;
        if (svgEl) {
          const cloned = svgEl.cloneNode(true) as SVGSVGElement;
          cloned.removeAttribute('class');
          cloned.setAttribute('x', formatNum(-box.lebarBaru / 2));
          cloned.setAttribute('y', formatNum(-box.tinggiBaru / 2));
          cloned.setAttribute('width', formatNum(box.lebarBaru));
          cloned.setAttribute('height', formatNum(box.tinggiBaru));
          if (!cloned.getAttribute('xmlns')) {
            cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          }
          const serialized = new XMLSerializer().serializeToString(cloned);
          return `<g transform="${transform}" opacity="${formatNum(op)}">${serialized}</g>`;
        }
        return `<g transform="${transform}" opacity="${formatNum(
          op
        )}"><text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="${formatNum(
          Math.max(16, box.tinggiBaru * 0.45)
        )}" fill="${escapeXml(ta.fillColor || '#0F172A')}">${escapeXml(
          ta.text || 'TextArt'
        )}</text></g>`;
      },
    });
  });

  ctx.taipTeksItems.forEach((tt, idx) => {
    if (tt.visible === false) return;
    ops.push({
      zIndex: tt.zIndex ?? 38 + idx,
      run: async () => {
        const m = buildTaipTeksLayoutMetrics(tt, W, H, ctx.stageWidth);
        const transform = `translate(${formatNum(m.cx)}, ${formatNum(m.cy)})${
          tt.rotation ? ` rotate(${formatNum(tt.rotation)})` : ''
        }`;
        const fontCss = resolvePejabatFontCss(tt.fontFamily);
        const textColor = escapeXml(tt.textColor || '#0A0A0A');
        const parts: string[] = [];
        if (tt.fillColor && tt.fillColor !== 'transparent') {
          parts.push(
            `<rect x="${formatNum(-m.boxW / 2)}" y="${formatNum(
              -m.boxH / 2
            )}" width="${formatNum(m.boxW)}" height="${formatNum(
              m.boxH
            )}" fill="${escapeXml(tt.fillColor)}" />`
          );
        }
        const deco = [
          tt.underline ? 'underline' : '',
          tt.strike ? 'line-through' : '',
        ]
          .filter(Boolean)
          .join(' ');
        m.lines.forEach((ln, lineIdx) => {
          const lineW = m.lineWidths[lineIdx] || 0;
          let drawX = -m.boxW / 2 + m.padX;
          let anchor = 'start';
          if (tt.textAlign === 'center') {
            drawX = 0;
            anchor = 'middle';
          } else if (tt.textAlign === 'right') {
            drawX = m.boxW / 2 - Math.round(6 * m.scaleToCanvas);
            anchor = 'end';
          }
          const drawY =
            -m.boxH / 2 + m.padY + lineIdx * m.lineHeightPx + m.fontSizePx * 0.85;
          parts.push(
            `<text x="${formatNum(drawX)}" y="${formatNum(
              drawY
            )}" text-anchor="${anchor}" font-family="${escapeXml(
              fontCss
            )}" font-size="${formatNum(m.fontSizePx)}" font-weight="${
              tt.bold ? 'bold' : 'normal'
            }" font-style="${tt.italic ? 'italic' : 'normal'}"${
              deco ? ` text-decoration="${deco}"` : ''
            } fill="${textColor}">${escapeXml(ln)}</text>`
          );
          void lineW;
        });
        return `<g transform="${transform}">${parts.join('')}</g>`;
      },
    });
  });

  ops.sort((a, b) => a.zIndex - b.zIndex);
  const bodyChunks: string[] = [];
  for (const op of ops) {
    const chunk = await op.run();
    if (chunk) bodyChunks.push(chunk);
  }

  const svgDoc = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<title>${escapeXml(ctx.title || 'Kanvas Lukis Pejabat')}</title>`,
    `<rect x="0" y="0" width="${W}" height="${H}" fill="#FFFFFF" />`,
    ...bodyChunks,
    '</svg>',
  ].join('\n');

  const blob = new Blob([svgDoc], { type: 'image/svg+xml;charset=utf-8' });
  triggerReliableBlobDownload(blob, `${safeName}.svg`, 15000);
}

/**
 * PostScript helper: emit vector draw commands with Y-axis flipped (y_eps = H - y_canvas)
 */
function emitVectorCommandsToPs(
  cmds: VectorDrawCommand[],
  canvasH: number,
  linesOut: string[]
): void {
  const epsY = (y: number) => canvasH - y;
  for (const cmd of cmds) {
    if (!cmd.segments || cmd.segments.length === 0) continue;
    if (cmd.opacity !== undefined && cmd.opacity <= 0.01) continue;

    const fillRgb = parseCssColorToRgb255(cmd.fillColor);
    const strokeRgb = parseCssColorToRgb255(cmd.strokeColor);
    if (!fillRgb && !strokeRgb) continue;

    const buildPath = () => {
      linesOut.push('newpath');
      for (const seg of cmd.segments) {
        if (seg.cmd === 'M') {
          linesOut.push(`${formatNum(seg.x)} ${formatNum(epsY(seg.y))} moveto`);
        } else if (seg.cmd === 'L') {
          linesOut.push(`${formatNum(seg.x)} ${formatNum(epsY(seg.y))} lineto`);
        } else if (seg.cmd === 'C') {
          linesOut.push(
            `${formatNum(seg.x1)} ${formatNum(epsY(seg.y1))} ${formatNum(
              seg.x2
            )} ${formatNum(epsY(seg.y2))} ${formatNum(seg.x)} ${formatNum(
              epsY(seg.y)
            )} curveto`
          );
        } else if (seg.cmd === 'Z') {
          linesOut.push('closepath');
        }
      }
    };

    if (fillRgb) {
      linesOut.push('gsave');
      linesOut.push(
        `${formatNum(fillRgb[0] / 255)} ${formatNum(
          fillRgb[1] / 255
        )} ${formatNum(fillRgb[2] / 255)} setrgbcolor`
      );
      buildPath();
      linesOut.push(cmd.fillRule === 'evenodd' ? 'eofill' : 'fill');
      linesOut.push('grestore');
    }

    if (strokeRgb && cmd.strokeWidth > 0) {
      linesOut.push('gsave');
      linesOut.push(
        `${formatNum(strokeRgb[0] / 255)} ${formatNum(
          strokeRgb[1] / 255
        )} ${formatNum(strokeRgb[2] / 255)} setrgbcolor`
      );
      linesOut.push(`${formatNum(Math.max(0.5, cmd.strokeWidth))} setlinewidth`);
      linesOut.push('1 setlinecap 1 setlinejoin');
      buildPath();
      linesOut.push('stroke');
      linesOut.push('grestore');
    }
  }
}

/**
 * Emit a raster HTMLCanvasElement or Image into PostScript Level 2 `colorimage` (hex encoded)
 */
function emitRasterCanvasToPs(
  sourceCanvas: HTMLCanvasElement,
  dx: number,
  dyTopCanvas: number,
  dw: number,
  dh: number,
  rotDeg: number,
  canvasH: number,
  blendOverWhite: boolean,
  linesOut: string[]
): void {
  const maxSide = 680;
  const scale = Math.min(
    1,
    maxSide / Math.max(1, sourceCanvas.width, sourceCanvas.height)
  );
  const iw = Math.max(1, Math.round(sourceCanvas.width * scale));
  const ih = Math.max(1, Math.round(sourceCanvas.height * scale));

  const tmp = document.createElement('canvas');
  tmp.width = iw;
  tmp.height = ih;
  const tctx = tmp.getContext('2d');
  if (!tctx) return;
  if (blendOverWhite) {
    tctx.fillStyle = '#FFFFFF';
    tctx.fillRect(0, 0, iw, ih);
  }
  tctx.drawImage(sourceCanvas, 0, 0, iw, ih);
  const pixels = tctx.getImageData(0, 0, iw, ih).data;

  const cx = dx + dw / 2;
  const cyEps = canvasH - (dyTopCanvas + dh / 2);

  linesOut.push('gsave');
  linesOut.push(`${formatNum(cx)} ${formatNum(cyEps)} translate`);
  if (rotDeg) {
    linesOut.push(`${formatNum(-rotDeg)} rotate`);
  }
  linesOut.push(`${formatNum(-dw / 2)} ${formatNum(-dh / 2)} translate`);
  linesOut.push(`${formatNum(dw)} ${formatNum(dh)} scale`);
  linesOut.push(`/picstr ${iw * 3} string def`);
  linesOut.push(`${iw} ${ih} 8 [${iw} 0 0 -${ih} 0 ${ih}]`);
  linesOut.push('{ currentfile picstr readhexstring pop } false 3 colorimage');

  const hexChars = '0123456789abcdef';
  for (let y = 0; y < ih; y++) {
    let rowHex = '';
    for (let x = 0; x < iw; x++) {
      const idx = (y * iw + x) * 4;
      const a = pixels[idx + 3] / 255;
      const r = Math.round(pixels[idx] * a + 255 * (1 - a));
      const g = Math.round(pixels[idx + 1] * a + 255 * (1 - a));
      const b = Math.round(pixels[idx + 2] * a + 255 * (1 - a));
      rowHex +=
        hexChars[(r >> 4) & 15] +
        hexChars[r & 15] +
        hexChars[(g >> 4) & 15] +
        hexChars[g & 15] +
        hexChars[(b >> 4) & 15] +
        hexChars[b & 15];
    }
    // Wrap hex rows cleanly <= 240 chars
    for (let p = 0; p < rowHex.length; p += 240) {
      linesOut.push(rowHex.slice(p, p + 240));
    }
  }
  linesOut.push('grestore');
}

/**
 * 2. EXPORT .EPS
 * Generates a valid Encapsulated PostScript (EPSF-3.0) file with exact
 * `%%BoundingBox:` and PostScript commands (`newpath`, `moveto`, `lineto`, `curveto`, `setrgbcolor`, `fill`, `stroke`, `showpage`),
 * maintaining accurate Y-axis flip (`y_eps = canvasHeight - y_canvas`).
 */
export async function exportLukisToEps(
  ctx: LukisVectorExportContext
): Promise<void> {
  const W = Math.max(1, Math.round(ctx.canvasWidth));
  const H = Math.max(1, Math.round(ctx.canvasHeight));
  const safeName = sanitizeFileName(ctx.title, 'Lukis_Pejabat');

  const lines: string[] = [
    '%!PS-Adobe-3.0 EPSF-3.0',
    '%%Creator: Pejabat Lukis 2.0',
    `%%Title: ${safeName}`,
    `%%BoundingBox: 0 0 ${W} ${H}`,
    `%%HiResBoundingBox: 0.00 0.00 ${W.toFixed(2)} ${H.toFixed(2)}`,
    '%%LanguageLevel: 2',
    '%%Pages: 1',
    '%%EndComments',
    '%%BeginProlog',
    '%%EndProlog',
    '%%BeginSetup',
    '%%EndSetup',
    '% White canvas background',
    '1 1 1 setrgbcolor',
    `newpath 0 0 moveto ${W} 0 lineto ${W} ${H} lineto 0 ${H} lineto closepath fill`,
  ];

  type EpsOp = { zIndex: number; run: () => Promise<void> };
  const ops: EpsOp[] = [];

  if (ctx.backgroundVisible) {
    ops.push({
      zIndex: ctx.backgroundZIndex,
      run: async () => {
        const bgStrokes = ctx.vectorStrokes.filter((s) => s.layerId === 'background');
        const hasRaster =
          ctx.rasterLayersDirty['background'] ||
          ctx.hasBasePhotoMedia ||
          (bgStrokes.length === 0 && !isCanvasBlankOrPureWhite(ctx.baseCanvas, true));

        if (hasRaster && ctx.baseCanvas) {
          emitRasterCanvasToPs(ctx.baseCanvas, 0, 0, W, H, 0, H, true, lines);
        } else if (bgStrokes.length > 0) {
          const cmds: VectorDrawCommand[] = bgStrokes
            .map((st) => ({
              segments: vectorStrokeToSegments(st),
              strokeColor: st.strokeColor,
              fillColor: st.fillColor || null,
              strokeWidth: st.strokeWidth,
              opacity: clamp01(1 - ctx.canvasTransparencyPct / 100),
            }))
            .filter((c) => c.segments.length > 0);
          emitVectorCommandsToPs(cmds, H, lines);
        }
      },
    });
  }

  ctx.paintLayers.forEach((pl) => {
    if (!pl.visible) return;
    const pCanvas = ctx.paintCanvasRefs[pl.id];
    const plStrokes = ctx.vectorStrokes.filter((s) => s.layerId === pl.id);
    ops.push({
      zIndex: pl.zIndex,
      run: async () => {
        const hasRaster =
          ctx.rasterLayersDirty[pl.id] ||
          (plStrokes.length === 0 && !isCanvasBlankOrPureWhite(pCanvas || null, false));
        if (hasRaster && pCanvas) {
          emitRasterCanvasToPs(pCanvas, 0, 0, W, H, 0, H, true, lines);
        } else if (plStrokes.length > 0) {
          const op = clamp01(1 - (pl.opacityPct ?? 0) / 100);
          const cmds: VectorDrawCommand[] = plStrokes
            .map((st) => ({
              segments: vectorStrokeToSegments(st),
              strokeColor: st.strokeColor,
              fillColor: st.fillColor || null,
              strokeWidth: st.strokeWidth,
              opacity: op,
            }))
            .filter((c) => c.segments.length > 0);
          emitVectorCommandsToPs(cmds, H, lines);
        }
      },
    });
  });

  ctx.photoOverlays.forEach((po, idx) => {
    if (po.visible === false) return;
    ops.push({
      zIndex: po.zIndex ?? 30 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(po);
        const op = clamp01(1 - (po.opacityPct ?? 0) / 100);

        if (po.imageDataUrl.startsWith('data:image/svg+xml')) {
          const svgText = decodeSvgDataUrlToText(po.imageDataUrl);
          if (svgText) {
            const { commands, hasNonVectorFallback } = extractVectorCommandsFromSvg(
              svgText,
              {
                x: box.xBaru,
                y: box.yBaru,
                w: box.lebarBaru,
                h: box.tinggiBaru,
                rotation: po.rotation || 0,
                opacity: op,
              }
            );
            if (commands.length > 0) {
              emitVectorCommandsToPs(commands, H, lines);
              if (!hasNonVectorFallback) return;
            }
          }
        }

        const img = await loadCorsSafeCanvasImage(po.imageDataUrl);
        if (!img) return;
        const fitted = computeFittedOverlayBox(
          box,
          img.naturalWidth || box.lebarBaru,
          img.naturalHeight || box.tinggiBaru
        );
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(1, Math.round(fitted.w));
        tmp.height = Math.max(1, Math.round(fitted.h));
        const tctx = tmp.getContext('2d');
        if (!tctx) return;
        tctx.globalAlpha = op;
        tctx.drawImage(img, 0, 0, tmp.width, tmp.height);
        emitRasterCanvasToPs(
          tmp,
          fitted.x,
          fitted.y,
          fitted.w,
          fitted.h,
          po.rotation || 0,
          H,
          false,
          lines
        );
      },
    });
  });

  ctx.shapeItems.forEach((sh, idx) => {
    if (sh.visible === false) return;
    ops.push({
      zIndex: sh.zIndex ?? 32 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(sh);
        const scaleFit = Math.min(box.lebarBaru / 100, box.tinggiBaru / 100);
        const drawW = 100 * scaleFit;
        const drawH = 100 * scaleFit;
        const offX = box.xBaru + (box.lebarBaru - drawW) / 2;
        const offY = box.yBaru + (box.tinggiBaru - drawH) / 2;
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const mat = mulMat(makeRotateAroundMat(cx, cy, sh.rotation || 0), [
          scaleFit,
          0,
          0,
          scaleFit,
          offX,
          offY,
        ]);
        const { commands } = getShapeVectorDef(sh);
        const mapped = commands.map((c) => ({
          ...c,
          segments: transformSegments(c.segments, mat),
          strokeWidth: Math.max(0.8, c.strokeWidth * scaleFit),
        }));
        emitVectorCommandsToPs(mapped, H, lines);
      },
    });
  });

  ctx.arrowItems.forEach((ar, idx) => {
    if (ar.visible === false) return;
    ops.push({
      zIndex: ar.zIndex ?? 34 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(ar);
        const scaleFit = Math.min(box.lebarBaru / 100, box.tinggiBaru / 100);
        const drawW = 100 * scaleFit;
        const drawH = 100 * scaleFit;
        const offX = box.xBaru + (box.lebarBaru - drawW) / 2;
        const offY = box.yBaru + (box.tinggiBaru - drawH) / 2;
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const mat = mulMat(makeRotateAroundMat(cx, cy, ar.rotation || 0), [
          scaleFit,
          0,
          0,
          scaleFit,
          offX,
          offY,
        ]);
        const { commands } = getArrowVectorDef(ar);
        const mapped = commands.map((c) => ({
          ...c,
          segments: transformSegments(c.segments, mat),
          strokeWidth: Math.max(0.8, c.strokeWidth * scaleFit),
        }));
        emitVectorCommandsToPs(mapped, H, lines);
      },
    });
  });

  const visibleTextArts = ctx.textArtItems.filter((ta) => ta.visible !== false);
  const taBoxEls = ctx.stageEl
    ? Array.from(ctx.stageEl.querySelectorAll('[data-textart-box="true"]'))
    : [];
  visibleTextArts.forEach((ta, i) => {
    const boxEl = taBoxEls[i] as HTMLElement | undefined;
    const svgEl = boxEl?.querySelector('svg');
    ops.push({
      zIndex: ta.zIndex ?? 36 + i,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(ta);
        const op = clamp01(1 - (ta.opacityPct ?? 0) / 100);
        if (svgEl) {
          const cloned = svgEl.cloneNode(true) as SVGSVGElement;
          if (!cloned.getAttribute('xmlns')) {
            cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          }
          cloned.setAttribute('width', String(Math.max(1, Math.round(box.lebarBaru))));
          cloned.setAttribute('height', String(Math.max(1, Math.round(box.tinggiBaru))));
          const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
            new XMLSerializer().serializeToString(cloned)
          )}`;
          const img = await loadCorsSafeCanvasImage(svgUrl);
          if (img) {
            const tmp = document.createElement('canvas');
            tmp.width = Math.max(1, Math.round(box.lebarBaru));
            tmp.height = Math.max(1, Math.round(box.tinggiBaru));
            const tctx = tmp.getContext('2d');
            if (tctx) {
              tctx.globalAlpha = op;
              tctx.drawImage(img, 0, 0, tmp.width, tmp.height);
              emitRasterCanvasToPs(
                tmp,
                box.xBaru,
                box.yBaru,
                box.lebarBaru,
                box.tinggiBaru,
                ta.rotation || 0,
                H,
                false,
                lines
              );
              return;
            }
          }
        }
        const cx = box.xBaru + box.lebarBaru / 2;
        const cyEps = H - (box.yBaru + box.tinggiBaru / 2);
        const rgb = parseCssColorToRgb255(ta.fillColor || '#0F172A') || [15, 23, 42];
        const fSize = Math.max(14, box.tinggiBaru * 0.45);
        lines.push('gsave');
        lines.push(`${formatNum(cx)} ${formatNum(cyEps)} translate`);
        if (ta.rotation) lines.push(`${formatNum(-ta.rotation)} rotate`);
        lines.push(
          `${formatNum(rgb[0] / 255)} ${formatNum(rgb[1] / 255)} ${formatNum(
            rgb[2] / 255
          )} setrgbcolor`
        );
        lines.push(`/Helvetica-Bold findfont ${formatNum(fSize)} scalefont setfont`);
        lines.push(
          `(${escapePsString(ta.text || 'TextArt')}) dup stringwidth pop -2 div ${formatNum(
            -fSize * 0.35
          )} moveto show`
        );
        lines.push('grestore');
      },
    });
  });

  ctx.taipTeksItems.forEach((tt, idx) => {
    if (tt.visible === false) return;
    ops.push({
      zIndex: tt.zIndex ?? 38 + idx,
      run: async () => {
        const m = buildTaipTeksLayoutMetrics(tt, W, H, ctx.stageWidth);
        const cyEps = H - m.cy;
        lines.push('gsave');
        lines.push(`${formatNum(m.cx)} ${formatNum(cyEps)} translate`);
        if (tt.rotation) lines.push(`${formatNum(-tt.rotation)} rotate`);

        const bgRgb = parseCssColorToRgb255(tt.fillColor);
        if (bgRgb) {
          lines.push(
            `${formatNum(bgRgb[0] / 255)} ${formatNum(bgRgb[1] / 255)} ${formatNum(
              bgRgb[2] / 255
            )} setrgbcolor`
          );
          lines.push(
            `newpath ${formatNum(-m.boxW / 2)} ${formatNum(
              -m.boxH / 2
            )} moveto ${formatNum(m.boxW / 2)} ${formatNum(
              -m.boxH / 2
            )} lineto ${formatNum(m.boxW / 2)} ${formatNum(
              m.boxH / 2
            )} lineto ${formatNum(-m.boxW / 2)} ${formatNum(
              m.boxH / 2
            )} lineto closepath fill`
          );
        }

        const psFont =
          tt.fontFamily === 'times'
            ? tt.bold && tt.italic
              ? '/Times-BoldItalic'
              : tt.bold
              ? '/Times-Bold'
              : tt.italic
              ? '/Times-Italic'
              : '/Times-Roman'
            : tt.fontFamily === 'courier'
            ? tt.bold
              ? '/Courier-Bold'
              : '/Courier'
            : tt.bold && tt.italic
            ? '/Helvetica-BoldOblique'
            : tt.bold
            ? '/Helvetica-Bold'
            : tt.italic
            ? '/Helvetica-Oblique'
            : '/Helvetica';

        const txtRgb = parseCssColorToRgb255(tt.textColor || '#0A0A0A') || [10, 10, 10];
        lines.push(
          `${formatNum(txtRgb[0] / 255)} ${formatNum(txtRgb[1] / 255)} ${formatNum(
            txtRgb[2] / 255
          )} setrgbcolor`
        );
        lines.push(`${psFont} findfont ${formatNum(m.fontSizePx)} scalefont setfont`);

        m.lines.forEach((ln, lineIdx) => {
          const lineW = m.lineWidths[lineIdx] || 0;
          let drawX = -m.boxW / 2 + m.padX;
          if (tt.textAlign === 'center') drawX = -lineW / 2;
          else if (tt.textAlign === 'right') {
            drawX = m.boxW / 2 - Math.round(6 * m.scaleToCanvas) - lineW;
          }
          // Canvas top offset -> EPS local y (center is 0, top is +boxH/2)
          const baselineFromTop =
            m.padY + lineIdx * m.lineHeightPx + m.fontSizePx * 0.85;
          const localY = m.boxH / 2 - baselineFromTop;
          lines.push(
            `${formatNum(drawX)} ${formatNum(localY)} moveto (${escapePsString(
              ln
            )}) show`
          );
          if (tt.underline && lineW > 0) {
            const uy = localY - m.fontSizePx * 0.14;
            lines.push(
              `${formatNum(Math.max(1, m.fontSizePx * 0.06))} setlinewidth newpath ${formatNum(
                drawX
              )} ${formatNum(uy)} moveto ${formatNum(drawX + lineW)} ${formatNum(
                uy
              )} lineto stroke`
            );
          }
          if (tt.strike && lineW > 0) {
            const sy = localY + m.fontSizePx * 0.32;
            lines.push(
              `${formatNum(Math.max(1, m.fontSizePx * 0.06))} setlinewidth newpath ${formatNum(
                drawX
              )} ${formatNum(sy)} moveto ${formatNum(drawX + lineW)} ${formatNum(
                sy
              )} lineto stroke`
            );
          }
        });

        lines.push('grestore');
      },
    });
  });

  ops.sort((a, b) => a.zIndex - b.zIndex);
  for (const op of ops) {
    await op.run();
  }

  lines.push('showpage');
  lines.push('%%Trailer');
  lines.push('%%EOF');

  const blob = new Blob([lines.join('\n')], { type: 'application/postscript' });
  triggerReliableBlobDownload(blob, `${safeName}.eps`, 15000);
}

function emitVectorCommandsToJsPdf(
  doc: jsPDF,
  cmds: VectorDrawCommand[]
): void {
  for (const cmd of cmds) {
    if (!cmd.segments || cmd.segments.length === 0) continue;
    const opacity = cmd.opacity ?? 1;
    if (opacity <= 0.01) continue;

    const fillRgb = parseCssColorToRgb255(cmd.fillColor);
    const strokeRgb = parseCssColorToRgb255(cmd.strokeColor);
    if (!fillRgb && !strokeRgb) continue;

    doc.saveGraphicsState();
    if (opacity < 0.995) {
      doc.setGState(doc.GState({ opacity }));
    }
    if (fillRgb) {
      doc.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
    }
    if (strokeRgb) {
      doc.setDrawColor(strokeRgb[0], strokeRgb[1], strokeRgb[2]);
      doc.setLineWidth(Math.max(0.5, cmd.strokeWidth));
      doc.setLineCap('round');
      doc.setLineJoin('round');
    }

    for (const seg of cmd.segments) {
      if (seg.cmd === 'M') {
        doc.moveTo(seg.x, seg.y);
      } else if (seg.cmd === 'L') {
        doc.lineTo(seg.x, seg.y);
      } else if (seg.cmd === 'C') {
        doc.curveTo(seg.x1, seg.y1, seg.x2, seg.y2, seg.x, seg.y);
      } else if (seg.cmd === 'Z') {
        doc.close();
      }
    }

    if (fillRgb && strokeRgb) {
      doc.fillStroke();
    } else if (fillRgb) {
      doc.fill();
    } else {
      doc.stroke();
    }
    doc.restoreGraphicsState();
  }
}

/**
 * 3. EXPORT .ai (PDF-compatible %PDF-1.4 with vector/raster layers)
 */
export async function exportLukisToAi(
  ctx: LukisVectorExportContext
): Promise<void> {
  const W = Math.max(1, Math.round(ctx.canvasWidth));
  const H = Math.max(1, Math.round(ctx.canvasHeight));
  const safeName = sanitizeFileName(ctx.title, 'Lukis_Pejabat');

  const doc = new jsPDF({
    orientation: W >= H ? 'landscape' : 'portrait',
    unit: 'pt',
    format: [W, H],
    compress: true,
  });

  doc.setProperties({
    title: ctx.title || 'Kanvas Lukis Pejabat',
    subject: 'PDF-Compatible Vector Document',
    author: 'Pejabat Lukis 2.0',
    creator: 'Pejabat Lukis 2.0',
    keywords: 'Vektor, PDF-1.4, Vector, Pejabat',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const sx = pageW / W;
  const sy = pageH / H;

  // Solid white canvas backdrop
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageW, pageH, 'F');

  type AiOp = { zIndex: number; run: () => Promise<void> };
  const ops: AiOp[] = [];

  if (ctx.backgroundVisible) {
    ops.push({
      zIndex: ctx.backgroundZIndex,
      run: async () => {
        const bgOpacity = clamp01(1 - ctx.canvasTransparencyPct / 100);
        const bgStrokes = ctx.vectorStrokes.filter((s) => s.layerId === 'background');
        const hasRaster =
          ctx.rasterLayersDirty['background'] ||
          ctx.hasBasePhotoMedia ||
          (bgStrokes.length === 0 && !isCanvasBlankOrPureWhite(ctx.baseCanvas, true));

        if (hasRaster && ctx.baseCanvas) {
          const url = safeCanvasToDataUrl(ctx.baseCanvas, 'image/png');
          if (url) {
            doc.saveGraphicsState();
            if (bgOpacity < 0.995) {
              doc.setGState(doc.GState({ opacity: bgOpacity }));
            }
            doc.addImage(url, 'PNG', 0, 0, pageW, pageH);
            doc.restoreGraphicsState();
          }
        } else if (bgStrokes.length > 0) {
          const cmds: VectorDrawCommand[] = bgStrokes
            .map((st) => ({
              segments: transformSegments(vectorStrokeToSegments(st), [sx, 0, 0, sy, 0, 0]),
              strokeColor: st.strokeColor,
              fillColor: st.fillColor || null,
              strokeWidth: st.strokeWidth * sx,
              opacity: bgOpacity,
            }))
            .filter((c) => c.segments.length > 0);
          emitVectorCommandsToJsPdf(doc, cmds);
        }
      },
    });
  }

  ctx.paintLayers.forEach((pl) => {
    if (!pl.visible) return;
    const pCanvas = ctx.paintCanvasRefs[pl.id];
    const plStrokes = ctx.vectorStrokes.filter((s) => s.layerId === pl.id);
    ops.push({
      zIndex: pl.zIndex,
      run: async () => {
        const op = clamp01(1 - (pl.opacityPct ?? 0) / 100);
        const hasRaster =
          ctx.rasterLayersDirty[pl.id] ||
          (plStrokes.length === 0 && !isCanvasBlankOrPureWhite(pCanvas || null, false));
        if (hasRaster && pCanvas) {
          const url = safeCanvasToDataUrl(pCanvas, 'image/png');
          if (url) {
            doc.saveGraphicsState();
            if (op < 0.995) doc.setGState(doc.GState({ opacity: op }));
            doc.addImage(url, 'PNG', 0, 0, pageW, pageH);
            doc.restoreGraphicsState();
          }
        } else if (plStrokes.length > 0) {
          const cmds: VectorDrawCommand[] = plStrokes
            .map((st) => ({
              segments: transformSegments(vectorStrokeToSegments(st), [sx, 0, 0, sy, 0, 0]),
              strokeColor: st.strokeColor,
              fillColor: st.fillColor || null,
              strokeWidth: st.strokeWidth * sx,
              opacity: op,
            }))
            .filter((c) => c.segments.length > 0);
          emitVectorCommandsToJsPdf(doc, cmds);
        }
      },
    });
  });

  ctx.photoOverlays.forEach((po, idx) => {
    if (po.visible === false) return;
    ops.push({
      zIndex: po.zIndex ?? 30 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(po);
        const op = clamp01(1 - (po.opacityPct ?? 0) / 100);

        if (po.imageDataUrl.startsWith('data:image/svg+xml')) {
          const svgText = decodeSvgDataUrlToText(po.imageDataUrl);
          if (svgText) {
            const { commands, hasNonVectorFallback } = extractVectorCommandsFromSvg(
              svgText,
              {
                x: box.xBaru * sx,
                y: box.yBaru * sy,
                w: box.lebarBaru * sx,
                h: box.tinggiBaru * sy,
                rotation: po.rotation || 0,
                opacity: op,
              }
            );
            if (commands.length > 0 && !hasNonVectorFallback) {
              emitVectorCommandsToJsPdf(doc, commands);
              return;
            }
          }
        }

        const img = await loadCorsSafeCanvasImage(po.imageDataUrl);
        if (!img) return;
        const fitted = computeFittedOverlayBox(
          box,
          img.naturalWidth || box.lebarBaru,
          img.naturalHeight || box.tinggiBaru
        );

        // Render fitted/rotated raster cleanly onto an offscreen canvas when rotated or non-PNG
        if (po.rotation) {
          const rad = (po.rotation * Math.PI) / 180;
          const bbW = Math.ceil(
            Math.abs(fitted.w * Math.cos(rad)) + Math.abs(fitted.h * Math.sin(rad))
          );
          const bbH = Math.ceil(
            Math.abs(fitted.w * Math.sin(rad)) + Math.abs(fitted.h * Math.cos(rad))
          );
          const rotCanvas = document.createElement('canvas');
          rotCanvas.width = Math.max(1, bbW);
          rotCanvas.height = Math.max(1, bbH);
          const rctx = rotCanvas.getContext('2d');
          if (rctx) {
            rctx.translate(bbW / 2, bbH / 2);
            rctx.rotate(rad);
            rctx.globalAlpha = op;
            rctx.drawImage(img, -fitted.w / 2, -fitted.h / 2, fitted.w, fitted.h);
            const url = safeCanvasToDataUrl(rotCanvas, 'image/png');
            if (url) {
              const cx = (fitted.x + fitted.w / 2) * sx;
              const cy = (fitted.y + fitted.h / 2) * sy;
              doc.addImage(
                url,
                'PNG',
                cx - (bbW * sx) / 2,
                cy - (bbH * sy) / 2,
                bbW * sx,
                bbH * sy
              );
            }
          }
          return;
        }

        const tmp = document.createElement('canvas');
        tmp.width = Math.max(1, Math.round(fitted.w));
        tmp.height = Math.max(1, Math.round(fitted.h));
        const tctx = tmp.getContext('2d');
        if (tctx) {
          tctx.globalAlpha = op;
          tctx.drawImage(img, 0, 0, tmp.width, tmp.height);
          const url = safeCanvasToDataUrl(tmp, 'image/png');
          if (url) {
            doc.addImage(
              url,
              'PNG',
              fitted.x * sx,
              fitted.y * sy,
              fitted.w * sx,
              fitted.h * sy
            );
          }
        }
      },
    });
  });

  ctx.shapeItems.forEach((sh, idx) => {
    if (sh.visible === false) return;
    ops.push({
      zIndex: sh.zIndex ?? 32 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(sh);
        const scaleFit = Math.min(box.lebarBaru / 100, box.tinggiBaru / 100);
        const drawW = 100 * scaleFit;
        const drawH = 100 * scaleFit;
        const offX = box.xBaru + (box.lebarBaru - drawW) / 2;
        const offY = box.yBaru + (box.tinggiBaru - drawH) / 2;
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const mat = mulMat(
          [sx, 0, 0, sy, 0, 0],
          mulMat(makeRotateAroundMat(cx, cy, sh.rotation || 0), [
            scaleFit,
            0,
            0,
            scaleFit,
            offX,
            offY,
          ])
        );
        const { commands } = getShapeVectorDef(sh);
        const mapped = commands.map((c) => ({
          ...c,
          segments: transformSegments(c.segments, mat),
          strokeWidth: Math.max(0.8, c.strokeWidth * scaleFit * sx),
        }));
        emitVectorCommandsToJsPdf(doc, mapped);
      },
    });
  });

  ctx.arrowItems.forEach((ar, idx) => {
    if (ar.visible === false) return;
    ops.push({
      zIndex: ar.zIndex ?? 34 + idx,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(ar);
        const scaleFit = Math.min(box.lebarBaru / 100, box.tinggiBaru / 100);
        const drawW = 100 * scaleFit;
        const drawH = 100 * scaleFit;
        const offX = box.xBaru + (box.lebarBaru - drawW) / 2;
        const offY = box.yBaru + (box.tinggiBaru - drawH) / 2;
        const cx = box.xBaru + box.lebarBaru / 2;
        const cy = box.yBaru + box.tinggiBaru / 2;
        const mat = mulMat(
          [sx, 0, 0, sy, 0, 0],
          mulMat(makeRotateAroundMat(cx, cy, ar.rotation || 0), [
            scaleFit,
            0,
            0,
            scaleFit,
            offX,
            offY,
          ])
        );
        const { commands } = getArrowVectorDef(ar);
        const mapped = commands.map((c) => ({
          ...c,
          segments: transformSegments(c.segments, mat),
          strokeWidth: Math.max(0.8, c.strokeWidth * scaleFit * sx),
        }));
        emitVectorCommandsToJsPdf(doc, mapped);
      },
    });
  });

  const visibleTextArts = ctx.textArtItems.filter((ta) => ta.visible !== false);
  const taBoxEls = ctx.stageEl
    ? Array.from(ctx.stageEl.querySelectorAll('[data-textart-box="true"]'))
    : [];
  visibleTextArts.forEach((ta, i) => {
    const boxEl = taBoxEls[i] as HTMLElement | undefined;
    const svgEl = boxEl?.querySelector('svg');
    ops.push({
      zIndex: ta.zIndex ?? 36 + i,
      run: async () => {
        const box = ctx.rectMapper.stageBoxToCanvasRect(ta);
        const op = clamp01(1 - (ta.opacityPct ?? 0) / 100);
        if (svgEl) {
          const cloned = svgEl.cloneNode(true) as SVGSVGElement;
          if (!cloned.getAttribute('xmlns')) {
            cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          }
          cloned.setAttribute('width', String(Math.max(1, Math.round(box.lebarBaru))));
          cloned.setAttribute('height', String(Math.max(1, Math.round(box.tinggiBaru))));
          const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
            new XMLSerializer().serializeToString(cloned)
          )}`;
          const img = await loadCorsSafeCanvasImage(svgUrl);
          if (img) {
            const rad = ((ta.rotation || 0) * Math.PI) / 180;
            const bbW = Math.max(
              1,
              Math.ceil(
                Math.abs(box.lebarBaru * Math.cos(rad)) +
                  Math.abs(box.tinggiBaru * Math.sin(rad))
              )
            );
            const bbH = Math.max(
              1,
              Math.ceil(
                Math.abs(box.lebarBaru * Math.sin(rad)) +
                  Math.abs(box.tinggiBaru * Math.cos(rad))
              )
            );
            const tmp = document.createElement('canvas');
            tmp.width = bbW;
            tmp.height = bbH;
            const tctx = tmp.getContext('2d');
            if (tctx) {
              tctx.translate(bbW / 2, bbH / 2);
              tctx.rotate(rad);
              tctx.globalAlpha = op;
              tctx.drawImage(
                img,
                -box.lebarBaru / 2,
                -box.tinggiBaru / 2,
                box.lebarBaru,
                box.tinggiBaru
              );
              const url = safeCanvasToDataUrl(tmp, 'image/png');
              if (url) {
                const cx = (box.xBaru + box.lebarBaru / 2) * sx;
                const cy = (box.yBaru + box.tinggiBaru / 2) * sy;
                doc.addImage(
                  url,
                  'PNG',
                  cx - (bbW * sx) / 2,
                  cy - (bbH * sy) / 2,
                  bbW * sx,
                  bbH * sy
                );
                return;
              }
            }
          }
        }
        const rgb = parseCssColorToRgb255(ta.fillColor || '#0F172A') || [15, 23, 42];
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.max(14, box.tinggiBaru * 0.45 * sx));
        doc.setTextColor(rgb[0], rgb[1], rgb[2]);
        doc.text(
          ta.text || 'TextArt',
          (box.xBaru + box.lebarBaru / 2) * sx,
          (box.yBaru + box.tinggiBaru / 2) * sy,
          { align: 'center', baseline: 'middle', angle: -(ta.rotation || 0) }
        );
      },
    });
  });

  ctx.taipTeksItems.forEach((tt, idx) => {
    if (tt.visible === false) return;
    ops.push({
      zIndex: tt.zIndex ?? 38 + idx,
      run: async () => {
        const m = buildTaipTeksLayoutMetrics(tt, W, H, ctx.stageWidth);
        const bgRgb = parseCssColorToRgb255(tt.fillColor);
        if (bgRgb && !tt.rotation) {
          doc.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2]);
          doc.rect(m.tx * sx, m.ty * sy, m.boxW * sx, m.boxH * sy, 'F');
        }
        const pdfFont =
          tt.fontFamily === 'times'
            ? 'times'
            : tt.fontFamily === 'courier'
            ? 'courier'
            : 'helvetica';
        const pdfStyle =
          tt.bold && tt.italic
            ? 'bolditalic'
            : tt.bold
            ? 'bold'
            : tt.italic
            ? 'italic'
            : 'normal';
        doc.setFont(pdfFont, pdfStyle);
        doc.setFontSize(m.fontSizePx * sx);
        const txtRgb = parseCssColorToRgb255(tt.textColor || '#0A0A0A') || [10, 10, 10];
        doc.setTextColor(txtRgb[0], txtRgb[1], txtRgb[2]);

        m.lines.forEach((ln, lineIdx) => {
          let drawX = m.tx + m.padX;
          let align: 'left' | 'center' | 'right' = 'left';
          if (tt.textAlign === 'center') {
            drawX = m.tx + m.boxW / 2;
            align = 'center';
          } else if (tt.textAlign === 'right') {
            drawX = m.tx + m.boxW - Math.round(6 * m.scaleToCanvas);
            align = 'right';
          }
          const drawY = m.ty + m.padY + lineIdx * m.lineHeightPx + m.fontSizePx * 0.85;
          doc.text(ln, drawX * sx, drawY * sy, {
            align,
            ...(tt.rotation ? { angle: -tt.rotation } : {}),
          });
        });
      },
    });
  });

  ops.sort((a, b) => a.zIndex - b.zIndex);
  for (const op of ops) {
    await op.run();
  }

  // Ensure exact %PDF-1.4 header (same 8-byte length so xref byte offsets remain valid)
  const rawBuffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(rawBuffer);
  const targetHeader = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]; // '%PDF-1.4'
  if (bytes.length >= 8 && bytes[0] === 0x25 && bytes[1] === 0x50) {
    for (let i = 0; i < 8; i++) {
      bytes[i] = targetHeader[i];
    }
  }

  const blob = new Blob([bytes], { type: 'application/postscript' });
  triggerReliableBlobDownload(blob, `${safeName}.ai`, 15000);
}

/**
 * 4. IMPORT .SVG using FileReader
 */
export async function importSvgFileToLayer(file: File): Promise<{
  title: string;
  dataUrl: string;
  width: number;
  height: number;
}> {
  const cleanTitle =
    file.name.replace(/\.svg$/i, '').trim() || 'Vektor SVG';

  const rawText = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () =>
      reject(new Error(`Gagal membaca fail SVG "${file.name}".`));
    reader.readAsText(file);
  });

  const inspected = sanitizeAndInspectSvgText(rawText);
  if (!inspected) {
    throw new Error(
      `Fail "${file.name}" bukan dokumen SVG yang sah atau mengandungi struktur rosak.`
    );
  }

  const encodedSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    inspected.sanitizedSvg
  )}`;

  return {
    title: cleanTitle,
    dataUrl: encodedSvg,
    width: inspected.width,
    height: inspected.height,
  };
}

/**
 * 5. IMPORT .EPS (PostScript vector parser -> clean SVG overlay layer)
 * Supports %%BoundingBox, moveto/lineto/curveto/rmoveto/rlineto/rcurveto/closepath,
 * rectstroke/rectfill/re, arc/arcn, RGB/CMYK/Gray colors, gsave/grestore/CTM transforms,
 * plus standard EPS path shorthands (m/l/c/v/y/h/S/s/f/F/B/b/n/q/Q/cm/rg/RG/k/K/g/G/w).
 */
export function parseEpsTextToSvgLayer(
  epsRawText: string,
  titleBase: string
): {
  ok: boolean;
  title: string;
  dataUrl?: string;
  width?: number;
  height?: number;
  pathCount: number;
  noticeMessage?: string;
} {
  if (!epsRawText || epsRawText.trim().length === 0) {
    return {
      ok: false,
      title: titleBase,
      pathCount: 0,
      noticeMessage:
        'Fail .EPS kosong atau tidak dapat dibaca. Pastikan fail adalah format EPS vektor yang sah.',
    };
  }

  // Check %%BoundingBox or %%HiResBoundingBox
  let bbox: [number, number, number, number] | null = null;
  const hiResMatch = epsRawText.match(
    /%%HiResBoundingBox:\s*([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)/
  );
  const stdBoxMatch = epsRawText.match(
    /%%BoundingBox:\s*([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)/
  );
  const matchedBox = hiResMatch || stdBoxMatch;
  if (matchedBox) {
    const nums = [
      parseFloat(matchedBox[1]),
      parseFloat(matchedBox[2]),
      parseFloat(matchedBox[3]),
      parseFloat(matchedBox[4]),
    ];
    if (nums.every((n) => Number.isFinite(n)) && nums[2] > nums[0] && nums[3] > nums[1]) {
      bbox = [nums[0], nums[1], nums[2], nums[3]];
    }
  }

  // Tokenize PostScript stream safely
  type PsToken =
    | { type: 'num'; val: number }
    | { type: 'op'; val: string }
    | { type: 'str'; val: string }
    | { type: 'name'; val: string }
    | { type: 'arrStart' }
    | { type: 'arrEnd' }
    | { type: 'procStart' }
    | { type: 'procEnd' };

  const tokens: PsToken[] = [];
  let i = 0;
  const len = epsRawText.length;

  while (i < len) {
    const ch = epsRawText[i];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '\f') {
      i++;
      continue;
    }
    if (ch === '%') {
      while (i < len && epsRawText[i] !== '\n' && epsRawText[i] !== '\r') i++;
      continue;
    }
    if (ch === '(') {
      let depth = 1;
      let strVal = '';
      i++;
      while (i < len && depth > 0) {
        const c = epsRawText[i++];
        if (c === '\\' && i < len) {
          strVal += epsRawText[i++];
        } else if (c === '(') {
          depth++;
          strVal += c;
        } else if (c === ')') {
          depth--;
          if (depth > 0) strVal += c;
        } else {
          strVal += c;
        }
      }
      tokens.push({ type: 'str', val: strVal });
      continue;
    }
    if (ch === '<' && epsRawText[i + 1] !== '<') {
      i++;
      while (i < len && epsRawText[i] !== '>') i++;
      i++;
      tokens.push({ type: 'str', val: '' });
      continue;
    }
    if (ch === '[') {
      tokens.push({ type: 'arrStart' });
      i++;
      continue;
    }
    if (ch === ']') {
      tokens.push({ type: 'arrEnd' });
      i++;
      continue;
    }
    if (ch === '{') {
      tokens.push({ type: 'procStart' });
      i++;
      continue;
    }
    if (ch === '}') {
      tokens.push({ type: 'procEnd' });
      i++;
      continue;
    }
    if (ch === '/') {
      i++;
      let name = '';
      while (
        i < len &&
        !/[\s()<>[\]{}/%]/.test(epsRawText[i])
      ) {
        name += epsRawText[i++];
      }
      tokens.push({ type: 'name', val: name });
      continue;
    }

    let word = '';
    while (i < len && !/[\s()<>[\]{}/%]/.test(epsRawText[i])) {
      word += epsRawText[i++];
    }
    if (word.length > 0) {
      if (/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(word)) {
        const num = parseFloat(word);
        if (Number.isFinite(num)) {
          tokens.push({ type: 'num', val: num });
          continue;
        }
      }
      tokens.push({ type: 'op', val: word });
    }
  }

  interface PsGState {
    ctm: Mat2D;
    strokeRgb: [number, number, number];
    fillRgb: [number, number, number];
    lineWidth: number;
  }

  const cloneState = (s: PsGState): PsGState => ({
    ctm: [...s.ctm] as Mat2D,
    strokeRgb: [...s.strokeRgb] as [number, number, number],
    fillRgb: [...s.fillRgb] as [number, number, number],
    lineWidth: s.lineWidth,
  });

  let gState: PsGState = {
    ctm: [1, 0, 0, 1, 0, 0],
    strokeRgb: [0, 0, 0],
    fillRgb: [0, 0, 0],
    lineWidth: 1,
  };
  const stateStack: PsGState[] = [];
  const operandStack: Array<number | string | number[]> = [];
  let arrayMarkIdx: number | null = null;
  let procDepth = 0;

  let curPath: PathSegment[] = [];
  let hasCurPt = false;
  let curX = 0;
  let curY = 0;
  let subStartX = 0;
  let subStartY = 0;

  const collectedPaths: Array<{
    segments: PathSegment[];
    fillHex: string | null;
    strokeHex: string | null;
    strokeWidth: number;
    fillRule: 'nonzero' | 'evenodd';
  }> = [];

  const unsupportedNotes = new Set<string>();
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const trackPt = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };

  const popNum = (fallback = 0): number => {
    const v = operandStack.pop();
    return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  };

  const addMove = (x: number, y: number) => {
    const [tx, ty] = applyMat(gState.ctm, x, y);
    trackPt(tx, ty);
    curPath.push({ cmd: 'M', x: tx, y: ty });
    curX = x;
    curY = y;
    subStartX = x;
    subStartY = y;
    hasCurPt = true;
  };

  const addLine = (x: number, y: number) => {
    if (!hasCurPt) {
      addMove(x, y);
      return;
    }
    const [tx, ty] = applyMat(gState.ctm, x, y);
    trackPt(tx, ty);
    curPath.push({ cmd: 'L', x: tx, y: ty });
    curX = x;
    curY = y;
  };

  const addCurve = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number
  ) => {
    const [tx1, ty1] = applyMat(gState.ctm, x1, y1);
    const [tx2, ty2] = applyMat(gState.ctm, x2, y2);
    const [tx3, ty3] = applyMat(gState.ctm, x3, y3);
    trackPt(tx1, ty1);
    trackPt(tx2, ty2);
    trackPt(tx3, ty3);
    curPath.push({ cmd: 'C', x1: tx1, y1: ty1, x2: tx2, y2: ty2, x: tx3, y: ty3 });
    curX = x3;
    curY = y3;
    hasCurPt = true;
  };

  const addArc = (
    cx: number,
    cy: number,
    r: number,
    ang1Deg: number,
    ang2Deg: number,
    ccw: boolean
  ) => {
    if (r <= 0) return;
    let a1 = (ang1Deg * Math.PI) / 180;
    let a2 = (ang2Deg * Math.PI) / 180;
    if (ccw) {
      while (a2 < a1) a2 += Math.PI * 2;
      if (Math.abs(a2 - a1) < 1e-6 && ang1Deg !== ang2Deg) a2 += Math.PI * 2;
    } else {
      while (a2 > a1) a2 -= Math.PI * 2;
      if (Math.abs(a2 - a1) < 1e-6 && ang1Deg !== ang2Deg) a2 -= Math.PI * 2;
    }
    const startX = cx + r * Math.cos(a1);
    const startY = cy + r * Math.sin(a1);
    if (!hasCurPt) addMove(startX, startY);
    else addLine(startX, startY);

    const total = a2 - a1;
    const segs = Math.max(1, Math.ceil(Math.abs(total) / (Math.PI / 2)));
    const step = total / segs;
    const k = (4 / 3) * Math.tan(step / 4);
    for (let s = 0; s < segs; s++) {
      const t1 = a1 + s * step;
      const t2 = a1 + (s + 1) * step;
      const c1 = Math.cos(t1);
      const s1 = Math.sin(t1);
      const c2 = Math.cos(t2);
      const s2 = Math.sin(t2);
      addCurve(
        cx + r * (c1 - k * s1),
        cy + r * (s1 + k * c1),
        cx + r * (c2 + k * s2),
        cy + r * (s2 - k * c2),
        cx + r * c2,
        cy + r * s2
      );
    }
  };

  const paintPath = (
    doFill: boolean,
    doStroke: boolean,
    closeFirst = false,
    fillRule: 'nonzero' | 'evenodd' = 'nonzero'
  ) => {
    if (closeFirst && curPath.length > 0) {
      curPath.push({ cmd: 'Z' });
    }
    if (curPath.length > 0) {
      const ctmScale = Math.sqrt(
        Math.abs(
          gState.ctm[0] * gState.ctm[3] - gState.ctm[1] * gState.ctm[2]
        )
      );
      collectedPaths.push({
        segments: curPath,
        fillHex: doFill ? rgb255ToHex(gState.fillRgb) : null,
        strokeHex: doStroke ? rgb255ToHex(gState.strokeRgb) : null,
        strokeWidth: Math.max(0.6, gState.lineWidth * (ctmScale || 1)),
        fillRule,
      });
    }
    curPath = [];
    hasCurPt = false;
  };

  for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
    const tok = tokens[tIdx];

    if (tok.type === 'procStart') {
      procDepth++;
      continue;
    }
    if (tok.type === 'procEnd') {
      procDepth = Math.max(0, procDepth - 1);
      continue;
    }
    // Skip procedure definitions / macro bodies cleanly
    if (procDepth > 0) {
      continue;
    }

    if (tok.type === 'num') {
      operandStack.push(tok.val);
      continue;
    }
    if (tok.type === 'str' || tok.type === 'name') {
      operandStack.push(tok.val);
      continue;
    }
    if (tok.type === 'arrStart') {
      arrayMarkIdx = operandStack.length;
      continue;
    }
    if (tok.type === 'arrEnd') {
      if (arrayMarkIdx !== null) {
        const sliced = operandStack.splice(arrayMarkIdx);
        operandStack.push(
          sliced.map((v) => (typeof v === 'number' ? v : 0))
        );
        arrayMarkIdx = null;
      }
      continue;
    }

    const op = tok.val;
    switch (op) {
      case 'gsave':
      case 'q':
        stateStack.push(cloneState(gState));
        break;
      case 'grestore':
      case 'Q':
        if (stateStack.length > 0) {
          gState = stateStack.pop()!;
        }
        break;
      case 'newpath':
      case 'n':
        curPath = [];
        hasCurPt = false;
        break;
      case 'moveto':
      case 'm': {
        const y = popNum();
        const x = popNum();
        addMove(x, y);
        break;
      }
      case 'rmoveto': {
        const dy = popNum();
        const dx = popNum();
        addMove((hasCurPt ? curX : 0) + dx, (hasCurPt ? curY : 0) + dy);
        break;
      }
      case 'lineto':
      case 'l': {
        const y = popNum();
        const x = popNum();
        addLine(x, y);
        break;
      }
      case 'rlineto': {
        const dy = popNum();
        const dx = popNum();
        addLine((hasCurPt ? curX : 0) + dx, (hasCurPt ? curY : 0) + dy);
        break;
      }
      case 'curveto':
      case 'c': {
        const y3 = popNum();
        const x3 = popNum();
        const y2 = popNum();
        const x2 = popNum();
        const y1 = popNum();
        const x1 = popNum();
        addCurve(x1, y1, x2, y2, x3, y3);
        break;
      }
      case 'rcurveto': {
        const dy3 = popNum();
        const dx3 = popNum();
        const dy2 = popNum();
        const dx2 = popNum();
        const dy1 = popNum();
        const dx1 = popNum();
        const bx = hasCurPt ? curX : 0;
        const by = hasCurPt ? curY : 0;
        addCurve(bx + dx1, by + dy1, bx + dx2, by + dy2, bx + dx3, by + dy3);
        break;
      }
      case 'v': {
        const y3 = popNum();
        const x3 = popNum();
        const y2 = popNum();
        const x2 = popNum();
        addCurve(curX, curY, x2, y2, x3, y3);
        break;
      }
      case 'y': {
        const y3 = popNum();
        const x3 = popNum();
        const y1 = popNum();
        const x1 = popNum();
        addCurve(x1, y1, x3, y3, x3, y3);
        break;
      }
      case 'arc': {
        const ang2 = popNum();
        const ang1 = popNum();
        const r = popNum();
        const cy = popNum();
        const cx = popNum();
        addArc(cx, cy, r, ang1, ang2, true);
        break;
      }
      case 'arcn': {
        const ang2 = popNum();
        const ang1 = popNum();
        const r = popNum();
        const cy = popNum();
        const cx = popNum();
        addArc(cx, cy, r, ang1, ang2, false);
        break;
      }
      case 'closepath':
      case 'h':
        if (curPath.length > 0) {
          curPath.push({ cmd: 'Z' });
          curX = subStartX;
          curY = subStartY;
        }
        break;
      case 'rectstroke': {
        const h = popNum();
        const w = popNum();
        const y = popNum();
        const x = popNum();
        curPath = [];
        addMove(x, y);
        addLine(x + w, y);
        addLine(x + w, y + h);
        addLine(x, y + h);
        curPath.push({ cmd: 'Z' });
        paintPath(false, true);
        break;
      }
      case 'rectfill': {
        const h = popNum();
        const w = popNum();
        const y = popNum();
        const x = popNum();
        curPath = [];
        addMove(x, y);
        addLine(x + w, y);
        addLine(x + w, y + h);
        addLine(x, y + h);
        curPath.push({ cmd: 'Z' });
        paintPath(true, false);
        break;
      }
      case 're': {
        const h = popNum();
        const w = popNum();
        const y = popNum();
        const x = popNum();
        addMove(x, y);
        addLine(x + w, y);
        addLine(x + w, y + h);
        addLine(x, y + h);
        curPath.push({ cmd: 'Z' });
        break;
      }
      case 'stroke':
      case 'S':
        paintPath(false, true);
        break;
      case 's':
        paintPath(false, true, true);
        break;
      case 'fill':
      case 'f':
      case 'F':
        paintPath(true, false, false, 'nonzero');
        break;
      case 'eofill':
        paintPath(true, false, false, 'evenodd');
        break;
      case 'B':
        paintPath(true, true, false);
        break;
      case 'b':
        paintPath(true, true, true);
        break;
      case 'setrgbcolor': {
        const b = clamp01(popNum());
        const g = clamp01(popNum());
        const r = clamp01(popNum());
        const rgb: [number, number, number] = [
          clamp255(r * 255),
          clamp255(g * 255),
          clamp255(b * 255),
        ];
        gState.strokeRgb = rgb;
        gState.fillRgb = rgb;
        break;
      }
      case 'rg': {
        const b = clamp01(popNum());
        const g = clamp01(popNum());
        const r = clamp01(popNum());
        gState.fillRgb = [clamp255(r * 255), clamp255(g * 255), clamp255(b * 255)];
        break;
      }
      case 'RG': {
        const b = clamp01(popNum());
        const g = clamp01(popNum());
        const r = clamp01(popNum());
        gState.strokeRgb = [clamp255(r * 255), clamp255(g * 255), clamp255(b * 255)];
        break;
      }
      case 'setcmykcolor': {
        const k = clamp01(popNum());
        const y = clamp01(popNum());
        const m = clamp01(popNum());
        const c = clamp01(popNum());
        const rgb: [number, number, number] = [
          clamp255((1 - c) * (1 - k) * 255),
          clamp255((1 - m) * (1 - k) * 255),
          clamp255((1 - y) * (1 - k) * 255),
        ];
        gState.strokeRgb = rgb;
        gState.fillRgb = rgb;
        break;
      }
      case 'k': {
        const k = clamp01(popNum());
        const y = clamp01(popNum());
        const m = clamp01(popNum());
        const c = clamp01(popNum());
        gState.fillRgb = [
          clamp255((1 - c) * (1 - k) * 255),
          clamp255((1 - m) * (1 - k) * 255),
          clamp255((1 - y) * (1 - k) * 255),
        ];
        break;
      }
      case 'K': {
        const k = clamp01(popNum());
        const y = clamp01(popNum());
        const m = clamp01(popNum());
        const c = clamp01(popNum());
        gState.strokeRgb = [
          clamp255((1 - c) * (1 - k) * 255),
          clamp255((1 - m) * (1 - k) * 255),
          clamp255((1 - y) * (1 - k) * 255),
        ];
        break;
      }
      case 'setgray': {
        const g = clamp255(clamp01(popNum()) * 255);
        gState.strokeRgb = [g, g, g];
        gState.fillRgb = [g, g, g];
        break;
      }
      case 'g': {
        const g = clamp255(clamp01(popNum()) * 255);
        gState.fillRgb = [g, g, g];
        break;
      }
      case 'G': {
        const g = clamp255(clamp01(popNum()) * 255);
        gState.strokeRgb = [g, g, g];
        break;
      }
      case 'setlinewidth':
      case 'w':
        gState.lineWidth = Math.max(0.25, popNum(1));
        break;
      case 'translate': {
        const ty = popNum();
        const tx = popNum();
        gState.ctm = mulMat(gState.ctm, [1, 0, 0, 1, tx, ty]);
        break;
      }
      case 'scale': {
        const sy = popNum(1);
        const sx = popNum(1);
        gState.ctm = mulMat(gState.ctm, [sx, 0, 0, sy, 0, 0]);
        break;
      }
      case 'rotate': {
        const deg = popNum();
        const rad = (deg * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        gState.ctm = mulMat(gState.ctm, [c, s, -s, c, 0, 0]);
        break;
      }
      case 'concat': {
        const arr = operandStack.pop();
        if (Array.isArray(arr) && arr.length >= 6) {
          gState.ctm = mulMat(gState.ctm, [
            arr[0],
            arr[1],
            arr[2],
            arr[3],
            arr[4],
            arr[5],
          ]);
        }
        break;
      }
      case 'cm': {
        const f = popNum();
        const e = popNum();
        const d = popNum(1);
        const c = popNum();
        const b = popNum();
        const a = popNum(1);
        gState.ctm = mulMat(gState.ctm, [a, b, c, d, e, f]);
        break;
      }
      case 'setdash':
        operandStack.pop();
        operandStack.pop();
        break;
      case 'setlinecap':
      case 'setlinejoin':
      case 'setmiterlimit':
        operandStack.pop();
        break;
      case 'image':
      case 'colorimage':
      case 'imagemask':
        unsupportedNotes.add('imej raster');
        operandStack.length = 0;
        break;
      case 'shfill':
        unsupportedNotes.add('kecerunan');
        operandStack.length = 0;
        break;
      case 'show':
      case 'ashow':
      case 'awidthshow':
      case 'xshow':
      case 'yshow':
      case 'xyshow':
        unsupportedNotes.add('teks PostScript terbenam');
        operandStack.pop();
        break;
      case 'clip':
      case 'eoclip':
        unsupportedNotes.add('topeng keratan (clip)');
        curPath = [];
        hasCurPt = false;
        break;
      case 'for':
      case 'repeat':
      case 'loop':
        unsupportedNotes.add('gelung PostScript kompleks');
        break;
      default:
        break;
    }
  }

  // Paint any dangling unstroked path if user omitted stroke
  if (curPath.length > 0) {
    paintPath(false, true);
  }

  if (collectedPaths.length === 0) {
    return {
      ok: false,
      title: titleBase,
      pathCount: 0,
      noticeMessage:
        unsupportedNotes.size > 0
          ? `Fail .EPS mengandungi elemen kompleks (${Array.from(
              unsupportedNotes
            ).join(', ')}) tanpa laluan vektor asas yang disokong.`
          : 'Fail .EPS tidak mengandungi laluan vektor asas (moveto/lineto/curveto/rect) yang dapat diurai.',
    };
  }

  // Resolve BoundingBox (either declared %%BoundingBox or computed from vector coordinates)
  let llx = 0;
  let lly = 0;
  let urx = 600;
  let ury = 400;
  if (bbox) {
    [llx, lly, urx, ury] = bbox;
  } else if (Number.isFinite(minX) && Number.isFinite(maxX)) {
    const pad = 12;
    llx = minX - pad;
    lly = minY - pad;
    urx = Math.max(llx + 40, maxX + pad);
    ury = Math.max(lly + 40, maxY + pad);
  }

  const svgW = Math.max(24, Math.round(urx - llx));
  const svgH = Math.max(24, Math.round(ury - lly));

  // Convert PostScript Y-up coordinates into SVG Y-down coordinates:
  // svgX = psX - llx, svgY = ury - psY
  const toSvgX = (x: number) => x - llx;
  const toSvgY = (y: number) => ury - y;

  const pathElements = collectedPaths.map((p) => {
    const dParts: string[] = [];
    for (const seg of p.segments) {
      if (seg.cmd === 'M') {
        dParts.push(`M ${formatNum(toSvgX(seg.x))} ${formatNum(toSvgY(seg.y))}`);
      } else if (seg.cmd === 'L') {
        dParts.push(`L ${formatNum(toSvgX(seg.x))} ${formatNum(toSvgY(seg.y))}`);
      } else if (seg.cmd === 'C') {
        dParts.push(
          `C ${formatNum(toSvgX(seg.x1))} ${formatNum(
            toSvgY(seg.y1)
          )} ${formatNum(toSvgX(seg.x2))} ${formatNum(
            toSvgY(seg.y2)
          )} ${formatNum(toSvgX(seg.x))} ${formatNum(toSvgY(seg.y))}`
        );
      } else if (seg.cmd === 'Z') {
        dParts.push('Z');
      }
    }
    const fillAttr = p.fillHex ? escapeXml(p.fillHex) : 'none';
    const strokeAttr = p.strokeHex ? escapeXml(p.strokeHex) : 'none';
    const fillRuleAttr =
      p.fillRule === 'evenodd' ? ' fill-rule="evenodd"' : '';
    return `<path d="${dParts.join(' ')}" fill="${fillAttr}"${fillRuleAttr} stroke="${strokeAttr}" stroke-width="${formatNum(
      p.strokeWidth
    )}" stroke-linecap="round" stroke-linejoin="round" />`;
  });

  const svgString = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">`,
    ...pathElements,
    '</svg>',
  ].join('\n');

  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    svgString
  )}`;

  const noticeMessage =
    unsupportedNotes.size > 0
      ? `Fail .EPS dibuka. Elemen kompleks (${Array.from(
          unsupportedNotes
        ).join(', ')}) telah dipermudahkan atau dilangkau.`
      : undefined;

  return {
    ok: true,
    title: titleBase,
    dataUrl,
    width: svgW,
    height: svgH,
    pathCount: collectedPaths.length,
    noticeMessage,
  };
}

export async function importEpsFileToLayer(file: File): Promise<{
  title: string;
  dataUrl: string;
  width: number;
  height: number;
  noticeMessage?: string;
}> {
  const cleanTitle =
    file.name.replace(/\.eps$/i, '').trim() || 'Vektor EPS';
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);

  let psSlice = bytes;
  // Support DOS binary EPSF wrapper header (0xC5 0xD0 0xD3 0xC6)
  if (
    bytes.length >= 30 &&
    bytes[0] === 0xc5 &&
    bytes[1] === 0xd0 &&
    bytes[2] === 0xd3 &&
    bytes[3] === 0xc6
  ) {
    const view = new DataView(buf);
    const psOffset = view.getUint32(4, true);
    const psLength = view.getUint32(8, true);
    if (psOffset >= 30 && psOffset < bytes.length && psLength > 0) {
      psSlice = bytes.subarray(
        psOffset,
        Math.min(bytes.length, psOffset + psLength)
      );
    }
  }

  const decoder = new TextDecoder('latin1');
  const epsText = decoder.decode(psSlice);
  const parsed = parseEpsTextToSvgLayer(epsText, cleanTitle);
  if (!parsed.ok || !parsed.dataUrl || !parsed.width || !parsed.height) {
    throw new Error(
      parsed.noticeMessage ||
        `Fail .EPS "${file.name}" tidak mengandungi laluan vektor yang disokong.`
    );
  }

  return {
    title: parsed.title,
    dataUrl: parsed.dataUrl,
    width: parsed.width,
    height: parsed.height,
    noticeMessage: parsed.noticeMessage,
  };
}

/**
 * 6. IMPORT .ai (PDF-compatible via pdfjs-dist, with PostScript/text fallback & safe error messages)
 */
export async function importAiFileToLayer(file: File): Promise<{
  title: string;
  dataUrl: string;
  width: number;
  height: number;
  noticeMessage?: string;
}> {
  const cleanTitle =
    file.name.replace(/\.ai$/i, '').trim() || 'Karya Vektor';
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  const headText = new TextDecoder('latin1').decode(
    bytes.subarray(0, Math.min(bytes.length, 4096))
  );
  const looksLikePdf = headText.includes('%PDF-');
  const looksLikePs = headText.includes('%!PS-Adobe-');

  // Tier 1: PDF-compatible .ai via pdfjs-dist
  if (looksLikePdf) {
    try {
      const loadingTask = pdfjsLib.getDocument({
        data: bytes.slice(),
        useSystemFonts: true,
      });
      const pdfDoc = await loadingTask.promise;
      const page = await pdfDoc.getPage(1);
      const baseViewport = page.getViewport({ scale: 1.0 });
      const maxDim = 1800;
      const rawScale =
        maxDim / Math.max(baseViewport.width, baseViewport.height, 1);
      const renderScale = Math.max(1.0, Math.min(2.2, rawScale));
      const viewport = page.getViewport({ scale: renderScale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        await page.render({
          canvasContext: ctx,
          viewport,
          canvas,
          background: 'rgba(0, 0, 0, 0)',
        }).promise;
      }

      const dataUrl = safeCanvasToDataUrl(canvas, 'image/png');
      if (dataUrl) {
        const multiPageNote =
          pdfDoc.numPages > 1
            ? `Fail vektor (.ai) dibuka (papan seni halaman 1 daripada ${pdfDoc.numPages}).`
            : undefined;
        try {
          await pdfDoc.cleanup();
          await loadingTask.destroy();
        } catch {
          // ignore cleanup
        }
        return {
          title: cleanTitle,
          dataUrl,
          width: canvas.width,
          height: canvas.height,
          noticeMessage: multiPageNote,
        };
      }
      try {
        await pdfDoc.cleanup();
        await loadingTask.destroy();
      } catch {
        // ignore cleanup
      }
    } catch {
      // Fall through to PostScript / basic fallback below
    }
  }

  // Tier 2: Legacy PostScript-based vector (.ai) or ASCII path stream
  const fullText = new TextDecoder('latin1').decode(bytes);
  if (looksLikePs || /\bmoveto\b|\blineto\b|\bcurveto\b/.test(headText)) {
    const parsedEps = parseEpsTextToSvgLayer(fullText, cleanTitle);
    if (parsedEps.ok && parsedEps.dataUrl && parsedEps.width && parsedEps.height) {
      return {
        title: parsedEps.title,
        dataUrl: parsedEps.dataUrl,
        width: parsedEps.width,
        height: parsedEps.height,
        noticeMessage:
          parsedEps.noticeMessage ||
          'Fail vektor klasik (.ai / PostScript) dibuka sebagai lapisan vektor.',
      };
    }
  }

  // Tier 3: Basic uncompressed PDF text fallback (BT ... Tj / TJ) if PDF-like structure was partially damaged
  if (looksLikePdf) {
    const textMatches = Array.from(fullText.matchAll(/\(([^()]{2,120})\)\s*Tj/g))
      .map((m) => m[1].replace(/\\([()\\])/g, '$1').trim())
      .filter((s) => /[A-Za-z0-9]/.test(s))
      .slice(0, 12);
    if (textMatches.length > 0) {
      const w = 640;
      const h = Math.max(180, textMatches.length * 36 + 60);
      const textEls = textMatches
        .map(
          (line, idx) =>
            `<text x="28" y="${44 + idx * 34}" font-family="Arial, sans-serif" font-size="22" fill="#0F172A">${escapeXml(
              line
            )}</text>`
        )
        .join('\n');
      const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="1" y="1" width="${
        w - 2
      }" height="${h - 2}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" />${textEls}</svg>`;
      return {
        title: cleanTitle,
        dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
          fallbackSvg
        )}`,
        width: w,
        height: h,
        noticeMessage:
          'Fail vektor (.ai) mengandungi efek kompleks; kandungan teks asas berjaya diekstrak ke kanvas.',
      };
    }
  }

  // Graceful non-crashing rejection for binary/non-PDF-compatible .ai files
  throw new Error(
    'Fail vektor (.ai) ini tidak serasi PDF atau mengandungi data binari/efek kompleks yang tidak dapat diurai. Sila simpan semula dengan pilihan "Create PDF Compatible File" atau eksport ke .SVG / .EPS.'
  );
}
