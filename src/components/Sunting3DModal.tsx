import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Box,
  Layers,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Upload,
  X,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';

export interface Sunting3DLayerOption {
  key: string;
  name: string;
  dataUrl: string;
  kindLabel?: string;
}

export interface Sunting3DResult {
  dataUrl: string;
  width: number;
  height: number;
  label: string;
}

interface Sunting3DModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyToCanvas: (result: Sunting3DResult) => void;
  availableLayers: Sunting3DLayerOption[];
  activeSourceKey?: string;
  initialColor?: string;
}

type MainTabId = 'objek' | 'bahan' | 'cahaya';
type BahanSubTabId = 'bahan' | 'grafik';
type Object3DType = 'plane' | 'extrude' | 'revolve' | 'inflate';
type OffsetDir = 'left' | 'right';
type MaterialPresetId = 'default' | 'matte' | 'glossy' | 'metal';

interface Extracted2DSource {
  key: string;
  name: string;
  kindLabel: string;
  leftProfile: Array<[number, number]>;
  rightProfile: Array<[number, number]>;
  contourPoints: Array<[number, number]>;
  aspect: number; // width / height of tight foreground bbox
  sourceDataUrl: string;
  dominantColor: string;
}

const COLOR_SWATCHES = [
  '#9333EA',
  '#EC4899',
  '#2563EB',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#F8FAFC',
  '#475569',
  '#1E1B4B',
];

const MATERIAL_PRESETS: Array<{
  id: MaterialPresetId;
  label: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
}> = [
  { id: 'default', label: 'Default', roughness: 0.45, metalness: 0.1, clearcoat: 0.1 },
  { id: 'matte', label: 'Matte', roughness: 0.9, metalness: 0.0, clearcoat: 0.0 },
  { id: 'glossy', label: 'Berkilat / Plastik', roughness: 0.14, metalness: 0.05, clearcoat: 1.0 },
  { id: 'metal', label: 'Logam', roughness: 0.22, metalness: 0.95, clearcoat: 0.2 },
];

const _isSoftwareGl = (() => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

// Simplify closed/open polyline using Ramer-Douglas-Peucker
function simplifyPolyline(
  pts: Array<[number, number]>,
  epsilon: number
): Array<[number, number]> {
  if (pts.length <= 2) return pts;
  let dmax = 0;
  let idx = 0;
  const [x1, y1] = pts[0];
  const [x2, y2] = pts[pts.length - 1];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    let dist = 0;
    if (lenSq < 1e-6) {
      dist = Math.hypot(px - x1, py - y1);
    } else {
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      dist = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }
    if (dist > dmax) {
      dmax = dist;
      idx = i;
    }
  }
  if (dmax > epsilon) {
    const left = simplifyPolyline(pts.slice(0, idx + 1), epsilon);
    const right = simplifyPolyline(pts.slice(idx), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [pts[0], pts[pts.length - 1]];
}

// Trace outer boundary of binary mask using Moore-Neighbor contour tracing
function traceOuterContour(
  mask: Uint8Array,
  w: number,
  h: number
): Array<[number, number]> {
  const isFg = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;

  let startX = -1;
  let startY = -1;
  outer: for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (isFg(x, y)) {
        startX = x;
        startY = y;
        break outer;
      }
    }
  }
  if (startX < 0) return [];

  // 8-neighbors clockwise starting from West
  const dirs = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
  ];

  const contour: Array<[number, number]> = [];
  let cx = startX;
  let cy = startY;
  let backtrackDir = 0; // entered from West
  const maxSteps = Math.max(2000, w * h * 2);

  for (let step = 0; step < maxSteps; step++) {
    contour.push([cx, cy]);
    let foundNext = false;
    for (let k = 1; k <= 8; k++) {
      const dirIdx = (backtrackDir + k) % 8;
      const nx = cx + dirs[dirIdx][0];
      const ny = cy + dirs[dirIdx][1];
      if (isFg(nx, ny)) {
        // Backtrack direction points back toward the previous cell
        backtrackDir = (dirIdx + 4) % 8;
        cx = nx;
        cy = ny;
        foundNext = true;
        break;
      }
    }
    if (!foundNext) break;
    if (cx === startX && cy === startY && step > 2) break;
  }

  return contour;
}

// Dilate a binary mask by 1px to ensure thin brush/pencil strokes form solid contours
function dilateMaskOnce(src: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let hit = src[y * w + x];
      if (!hit) {
        if (x > 0 && src[y * w + x - 1]) hit = 1;
        else if (x + 1 < w && src[y * w + x + 1]) hit = 1;
        else if (y > 0 && src[(y - 1) * w + x]) hit = 1;
        else if (y + 1 < h && src[(y + 1) * w + x]) hit = 1;
      }
      out[y * w + x] = hit;
    }
  }
  return out;
}

// Extract real Revolve profile + real 2D contour from user's canvas/layer PNG
async function analyze2DSourceLayer(
  option: Sunting3DLayerOption
): Promise<Extracted2DSource | null> {
  if (!option.dataUrl) return null;
  const img = await new Promise<HTMLImageElement | null>((resolve) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = option.dataUrl;
  });
  if (!img || img.naturalWidth <= 0 || img.naturalHeight <= 0) return null;

  const maxDim = 220;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(16, Math.round(img.naturalWidth * scale));
  const h = Math.max(16, Math.round(img.naturalHeight * scale));

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Detect whether this layer is mostly transparent or an opaque background canvas
  let transparentCount = 0;
  const totalPixels = w * h;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 40) transparentCount++;
  }
  const isTransparentLayer = transparentCount > totalPixels * 0.05;

  // Sample corner average color if opaque background (e.g. white canvas)
  let bgR = 255;
  let bgG = 255;
  let bgB = 255;
  if (!isTransparentLayer) {
    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4,
    ];
    bgR = 0;
    bgG = 0;
    bgB = 0;
    corners.forEach((off) => {
      bgR += data[off];
      bgG += data[off + 1];
      bgB += data[off + 2];
    });
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;
  }

  const mask = new Uint8Array(totalPixels);
  let fgCount = 0;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const off = (y * w + x) * 4;
      const r = data[off];
      const g = data[off + 1];
      const b = data[off + 2];
      const a = data[off + 3];
      let isFg = false;
      if (isTransparentLayer) {
        isFg = a > 24;
      } else {
        const dr = r - bgR;
        const dg = g - bgG;
        const db = b - bgB;
        isFg = a > 24 && dr * dr + dg * dg + db * db > 900; // distance > ~30
      }
      if (isFg) {
        mask[y * w + x] = 1;
        fgCount++;
        sumR += r;
        sumG += g;
        sumB += b;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Empty canvas/layer check
  if (fgCount < 10 || maxX < minX || maxY < minY) {
    return null;
  }

  const boxW = Math.max(2, maxX - minX + 1);
  const boxH = Math.max(2, maxY - minY + 1);
  const normScale = 2.25 / Math.max(boxW, boxH);
  const aspect = Math.max(0.2, Math.min(5, boxW / boxH));
  const dominantColor = rgbToHex(sumR / fgCount, sumG / fgCount, sumB / fgCount);

  // 1) Extract Revolve Half-Profile Scanlines (Bottom -> Top)
  const samples = 56;
  const rawLeft: Array<[number, number] | null> = [];
  const rawRight: Array<[number, number] | null> = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples; // 0 = bottom, 1 = top
    const sy = Math.min(maxY, Math.max(minY, Math.round(maxY - t * (maxY - minY))));
    let rowMinX = -1;
    let rowMaxX = -1;
    for (let x = minX; x <= maxX; x++) {
      if (mask[sy * w + x] === 1) {
        if (rowMinX < 0) rowMinX = x;
        rowMaxX = x;
      }
    }
    const yWorld = (t - 0.5) * boxH * normScale;
    if (rowMinX >= 0 && rowMaxX >= 0) {
      // Axis = Tepi Kiri (minX): outer radius extends rightward to rowMaxX
      const rLeft = Math.max(0.02, (rowMaxX - minX) * normScale * 0.65);
      // Axis = Tepi Kanan (maxX): outer radius extends leftward to rowMinX
      const rRight = Math.max(0.02, (maxX - rowMinX) * normScale * 0.65);
      rawLeft.push([rLeft, yWorld]);
      rawRight.push([rRight, yWorld]);
    } else {
      rawLeft.push(null);
      rawRight.push(null);
    }
  }

  const fillProfileGaps = (
    arr: Array<[number, number] | null>
  ): Array<[number, number]> => {
    const out: Array<[number, number]> = [];
    let lastValid: [number, number] | null = null;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i]) {
        lastValid = arr[i];
        out.push(arr[i]!);
      } else {
        // Interpolate with next valid sample
        let nextValid: [number, number] | null = null;
        for (let j = i + 1; j < arr.length; j++) {
          if (arr[j]) {
            nextValid = arr[j];
            break;
          }
        }
        if (lastValid && nextValid) {
          out.push([(lastValid[0] + nextValid[0]) / 2, (lastValid[1] + nextValid[1]) / 2]);
        } else if (lastValid) {
          out.push([...lastValid]);
        } else if (nextValid) {
          out.push([...nextValid]);
        }
      }
    }
    if (out.length < 2) {
      return [
        [0.08, -0.8],
        [0.08, 0.8],
      ];
    }
    return out;
  };

  const leftProfile = fillProfileGaps(rawLeft);
  const rightProfile = fillProfileGaps(rawRight);

  // 2) Extract 2D Outer Silhouette Contour for Extrude & Inflate
  // Gently dilate thin sketch lines so Moore-neighbor tracing stays robust
  const contourMask =
    fgCount < boxW * boxH * 0.14 ? dilateMaskOnce(dilateMaskOnce(mask, w, h), w, h) : mask;
  const rawContour = traceOuterContour(contourMask, w, h);
  let contourPoints: Array<[number, number]> = [];

  if (rawContour.length >= 6) {
    const simplified = simplifyPolyline(rawContour, Math.max(1.2, Math.max(boxW, boxH) * 0.015));
    const cxMid = (minX + maxX) / 2;
    const cyMid = (minY + maxY) / 2;
    // Flip Y so canvas top-down becomes Three.js Y-up
    contourPoints = simplified.map(([px, py]) => [
      (px - cxMid) * normScale,
      (cyMid - py) * normScale,
    ]);
  }

  // Fallback silhouette from scanline envelope if line drawing had disjoint gaps
  if (contourPoints.length < 4) {
    const envLeft: Array<[number, number]> = [];
    const envRight: Array<[number, number]> = [];
    const cxMid = (minX + maxX) / 2;
    const cyMid = (minY + maxY) / 2;
    const envSteps = 24;
    for (let i = 0; i <= envSteps; i++) {
      const sy = Math.min(maxY, Math.max(minY, Math.round(minY + (i / envSteps) * (maxY - minY))));
      let lx = -1;
      let rx = -1;
      for (let x = minX; x <= maxX; x++) {
        if (contourMask[sy * w + x] === 1) {
          if (lx < 0) lx = x;
          rx = x;
        }
      }
      if (lx >= 0 && rx >= 0) {
        envLeft.push([(lx - cxMid) * normScale, (cyMid - sy) * normScale]);
        envRight.push([(Math.max(rx, lx + 2) - cxMid) * normScale, (cyMid - sy) * normScale]);
      }
    }
    contourPoints = [...envRight, ...envLeft.reverse()];
  }

  // Produce a tight cropped dataUrl for Plane mode texture preview
  const pad = Math.round(Math.max(boxW, boxH) * 0.04);
  const srcMinX = Math.max(0, Math.floor((minX - pad) / scale));
  const srcMinY = Math.max(0, Math.floor((minY - pad) / scale));
  const srcW = Math.min(img.naturalWidth - srcMinX, Math.ceil((boxW + pad * 2) / scale));
  const srcH = Math.min(img.naturalHeight - srcMinY, Math.ceil((boxH + pad * 2) / scale));
  let croppedUrl = option.dataUrl;
  try {
    const cropC = document.createElement('canvas');
    cropC.width = Math.max(1, srcW);
    cropC.height = Math.max(1, srcH);
    const cropCtx = cropC.getContext('2d');
    if (cropCtx) {
      cropCtx.drawImage(img, srcMinX, srcMinY, srcW, srcH, 0, 0, srcW, srcH);
      croppedUrl = cropC.toDataURL('image/png');
    }
  } catch {
    croppedUrl = option.dataUrl;
  }

  return {
    key: option.key,
    name: option.name,
    kindLabel: option.kindLabel || 'Lakaran',
    leftProfile,
    rightProfile,
    contourPoints,
    aspect,
    sourceDataUrl: croppedUrl,
    dominantColor,
  };
}

function buildShapeFromContour(points: Array<[number, number]>): THREE.Shape {
  const s = new THREE.Shape();
  if (points.length < 3) {
    s.moveTo(-0.5, -0.5);
    s.lineTo(0.5, -0.5);
    s.lineTo(0.5, 0.5);
    s.lineTo(-0.5, 0.5);
    s.closePath();
    return s;
  }
  s.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    s.lineTo(points[i][0], points[i][1]);
  }
  s.closePath();
  return s;
}

function normalizeUvPlanar(geo: THREE.BufferGeometry): void {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return;
  const sizeX = Math.max(0.001, bb.max.x - bb.min.x);
  const sizeY = Math.max(0.001, bb.max.y - bb.min.y);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x - bb.min.x) / sizeX;
    uvs[i * 2 + 1] = (y - bb.min.y) / sizeY;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function createInflateGeometryFromContour(
  points: Array<[number, number]>,
  volumePct: number
): THREE.BufferGeometry {
  const shape = buildShapeFromContour(points);
  const depth = 0.14 + (volumePct / 100) * 0.4;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.14 + (volumePct / 100) * 0.28,
    bevelSize: 0.04 + (volumePct / 100) * 0.09,
    bevelSegments: 8,
    curveSegments: 24,
  });
  geo.center();
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (bb) {
    const maxR = Math.max(bb.max.x, bb.max.y, 0.35);
    const pos = geo.attributes.position;
    const strength = (volumePct / 100) * 0.56;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const rNorm = Math.min(1, Math.hypot(x, y) / maxR);
      const puff = Math.sqrt(Math.max(0, 1 - rNorm * rNorm * 0.92)) * strength;
      const sign = z >= 0 ? 1 : -1;
      pos.setZ(i, z + sign * puff);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  normalizeUvPlanar(geo);
  return geo;
}

function createRevolveGeometryFromProfile(
  rawPts: Array<[number, number]>,
  angleDeg: number,
  twistDeg: number,
  taperPct: number,
  offsetPx: number,
  offsetDir: OffsetDir
): THREE.BufferGeometry {
  const offsetUnits = (Math.max(0, Math.min(100, offsetPx)) / 100) * 0.9;
  const taperFactor = Math.max(0, Math.min(200, taperPct)) / 100;

  let minY = Infinity;
  let maxY = -Infinity;
  rawPts.forEach(([, y]) => {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  });
  const spanY = Math.max(0.001, maxY - minY);

  const lathePts: THREE.Vector2[] = rawPts.map(([r, y]) => {
    const t = (y - minY) / spanY;
    const scaleT = THREE.MathUtils.lerp(1, taperFactor, t);
    const radius = Math.max(0.02, r * scaleT + offsetUnits);
    return new THREE.Vector2(radius, y);
  });

  const phiStart = offsetDir === 'right' ? Math.PI : 0;
  const clampedAngle = Math.max(5, Math.min(360, angleDeg));
  const phiLength = THREE.MathUtils.degToRad(clampedAngle);
  const segs = Math.max(12, Math.round((clampedAngle / 360) * 72));
  const geo = new THREE.LatheGeometry(lathePts, segs, phiStart, phiLength);

  if (Math.abs(twistDeg) > 0.25) {
    const pos = geo.attributes.position;
    const maxTwistRad = THREE.MathUtils.degToRad(twistDeg);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = (y - minY) / spanY - 0.5;
      const theta = t * maxTwistRad;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      pos.setX(i, x * c - z * s);
      pos.setZ(i, x * s + z * c);
    }
    pos.needsUpdate = true;
  }

  geo.computeVertexNormals();
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const cy = (geo.boundingBox.min.y + geo.boundingBox.max.y) / 2;
    geo.translate(0, -cy, 0);
  }
  return geo;
}

function createSubtleGrainCanvas(): HTMLCanvasElement {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < size * size; i++) {
    const v = 122 + Math.floor((Math.sin(i * 12.9898) * 43758.5453) % 12);
    const off = i * 4;
    d[off] = v;
    d[off + 1] = v;
    d[off + 2] = v;
    d[off + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function trimTransparentCanvasToDataUrl(
  srcCanvas: HTMLCanvasElement
): { dataUrl: string; width: number; height: number } {
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const probe = document.createElement('canvas');
  probe.width = w;
  probe.height = h;
  const pCtx = probe.getContext('2d');
  if (!pCtx) {
    return { dataUrl: srcCanvas.toDataURL('image/png'), width: w, height: h };
  }
  pCtx.drawImage(srcCanvas, 0, 0);
  const d = pCtx.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (d[row + x * 4 + 3] > 6) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    probe.width = 0;
    probe.height = 0;
    return { dataUrl: srcCanvas.toDataURL('image/png'), width: w, height: h };
  }
  const pad = Math.round(Math.min(w, h) * 0.04);
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
  const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const oCtx = out.getContext('2d');
  if (!oCtx) {
    probe.width = 0;
    probe.height = 0;
    return { dataUrl: srcCanvas.toDataURL('image/png'), width: w, height: h };
  }
  oCtx.drawImage(srcCanvas, cx, cy, cw, ch, 0, 0, cw, ch);
  const dataUrl = out.toDataURL('image/png');
  probe.width = 0;
  probe.height = 0;
  out.width = 0;
  out.height = 0;
  return { dataUrl, width: cw, height: ch };
}

export const Sunting3DModal: React.FC<Sunting3DModalProps> = ({
  isOpen,
  onClose,
  onApplyToCanvas,
  availableLayers,
  activeSourceKey,
  initialColor = '#9333EA',
}) => {
  const [mainTab, setMainTab] = useState<MainTabId>('objek');
  const [bahanSubTab, setBahanSubTab] = useState<BahanSubTabId>('bahan');

  // Real 2D source state extracted from canvas/active layer
  const [selectedSourceKey, setSelectedSourceKey] = useState<string>('');
  const [extractedSource, setExtractedSource] =
    useState<Extracted2DSource | null>(null);
  const [sourceLoading, setSourceLoading] = useState<boolean>(false);

  // Tab 1: Objek
  const [objType, setObjType] = useState<Object3DType>('revolve');
  const [extrudeDepth, setExtrudeDepth] = useState<number>(48);
  const [inflateVolume, setInflateVolume] = useState<number>(60);
  const [revolveAngle, setRevolveAngle] = useState<number>(360);
  const [revolveTwist, setRevolveTwist] = useState<number>(0);
  const [revolveTaper, setRevolveTaper] = useState<number>(100);
  const [revolveOffset, setRevolveOffset] = useState<number>(0);
  const [revolveOffsetDir, setRevolveOffsetDir] = useState<OffsetDir>('left');

  // Tab 2: Bahan & Grafik
  const [baseColor, setBaseColor] = useState<string>(initialColor);
  const [matPreset, setMatPreset] = useState<MaterialPresetId>('glossy');
  const [roughness, setRoughness] = useState<number>(0.18);
  const [metalness, setMetalness] = useState<number>(0.12);
  const [clearcoat, setClearcoat] = useState<number>(0.9);
  const [labelDataUrl, setLabelDataUrl] = useState<string | null>(null);
  const [labelName, setLabelName] = useState<string>('');
  const [labelScale, setLabelScale] = useState<number>(1.0);
  const [labelRotationDeg, setLabelRotationDeg] = useState<number>(0);
  const [labelOffsetX, setLabelOffsetX] = useState<number>(0);
  const [labelOffsetY, setLabelOffsetY] = useState<number>(0);

  // Tab 3: Cahaya
  const [light1Color, setLight1Color] = useState<string>('#FFFDF5');
  const [light1IntensityPct, setLight1IntensityPct] = useState<number>(85);
  const [light1RotDeg, setLight1RotDeg] = useState<number>(42);
  const [light1HeightDeg, setLight1HeightDeg] = useState<number>(46);
  const [light1SoftnessPct, setLight1SoftnessPct] = useState<number>(45);
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(true);
  const [ambientIntensityPct, setAmbientIntensityPct] = useState<number>(48);
  const [shadowsEnabled, setShadowsEnabled] = useState<boolean>(true);

  const [exporting, setExporting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const threeRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    heroGroup: THREE.Group;
    heroMesh: THREE.Mesh;
    material: THREE.MeshPhysicalMaterial;
    dirLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    ambientLight: THREE.AmbientLight;
    shadowPlane: THREE.Mesh;
    bumpTex: THREE.CanvasTexture;
    activeLabelTex: THREE.CanvasTexture | null;
    requestRender: () => void;
    dispose: () => void;
  } | null>(null);

  // Pick active source layer whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    const nextKey =
      (activeSourceKey && availableLayers.some((l) => l.key === activeSourceKey)
        ? activeSourceKey
        : availableLayers[0]?.key) || '';
    setSelectedSourceKey(nextKey);
    if (initialColor && /^#[0-9a-f]{6}$/i.test(initialColor)) {
      setBaseColor(initialColor);
    }
  }, [isOpen, activeSourceKey, availableLayers, initialColor]);

  // Analyze the selected 2D source layer into real profile & contour points
  useEffect(() => {
    if (!isOpen) return;
    const targetOption = availableLayers.find((l) => l.key === selectedSourceKey);
    if (!targetOption) {
      setExtractedSource(null);
      setSourceLoading(false);
      return;
    }
    let cancelled = false;
    setSourceLoading(true);
    void analyze2DSourceLayer(targetOption).then((result) => {
      if (cancelled) return;
      setExtractedSource(result);
      setSourceLoading(false);
      if (result?.dominantColor && /^#[0-9a-f]{6}$/i.test(result.dominantColor)) {
        setBaseColor(result.dominantColor);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedSourceKey, availableLayers]);

  // Initialize Three.js WebGL stage once per modal open
  useEffect(() => {
    if (!isOpen) return;
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(240, container.clientWidth || 340);
    const height = Math.max(200, container.clientHeight || 260);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.9, 5.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !_isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      _isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !_isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.target.set(0, 0, 0);

    const grainCanvas = createSubtleGrainCanvas();
    const bumpTex = new THREE.CanvasTexture(grainCanvas);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(3, 3);

    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(baseColor),
      roughness,
      metalness,
      clearcoat,
      clearcoatRoughness: 0.12,
      bumpMap: bumpTex,
      bumpScale: 0.008,
      side: THREE.DoubleSide,
    });

    const heroGroup = new THREE.Group();
    const heroMesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    heroMesh.visible = false;
    heroMesh.castShadow = true;
    heroMesh.receiveShadow = true;
    heroGroup.add(heroMesh);
    scene.add(heroGroup);

    const dirLight = new THREE.DirectionalLight(0xfffdf5, 2.8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = _isSoftwareGl ? 512 : 1024;
    dirLight.shadow.mapSize.height = _isSoftwareGl ? 512 : 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 20;
    const d = 3.2;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0006;
    dirLight.shadow.normalBias = 0.025;
    dirLight.shadow.radius = 5;
    scene.add(dirLight);

    const hemiLight = new THREE.HemisphereLight(0xf3e8ff, 0xc7d2fe, 0.72);
    scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const shadowGeo = new THREE.PlaneGeometry(10, 10);
    const shadowMat = new THREE.ShadowMaterial({
      opacity: 0.28,
      color: new THREE.Color('#2E1065'),
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.2;
    shadowPlane.receiveShadow = true;
    shadowPlane.visible = false;
    scene.add(shadowPlane);

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (_isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (disposed || !mountRef.current) return;
      const nw = Math.max(200, mountRef.current.clientWidth || 340);
      const nh = Math.max(180, mountRef.current.clientHeight || 260);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    const dispose = () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      heroMesh.geometry.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      material.dispose();
      bumpTex.dispose();
      envTarget.dispose();
      if (threeRef.current?.activeLabelTex) {
        threeRef.current.activeLabelTex.dispose();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };

    threeRef.current = {
      scene,
      camera,
      renderer,
      controls,
      heroGroup,
      heroMesh,
      material,
      dirLight,
      hemiLight,
      ambientLight,
      shadowPlane,
      bumpTex,
      activeLabelTex: null,
      requestRender,
      dispose,
    };

    requestRender();

    return () => {
      dispose();
      threeRef.current = null;
    };
  }, [isOpen]);

  // Rebuild Geometry from REAL extracted 2D source whenever parameters change
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx) return;

    if (!extractedSource) {
      ctx.heroMesh.visible = false;
      ctx.shadowPlane.visible = false;
      ctx.requestRender();
      return;
    }

    let nextGeo: THREE.BufferGeometry;
    if (objType === 'plane') {
      const planeW = extractedSource.aspect >= 1 ? 2.2 : 2.2 * extractedSource.aspect;
      const planeH = extractedSource.aspect >= 1 ? 2.2 / extractedSource.aspect : 2.2;
      nextGeo = new THREE.PlaneGeometry(planeW, planeH, 18, 18);
    } else if (objType === 'extrude') {
      const shape = buildShapeFromContour(extractedSource.contourPoints);
      nextGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.08 + (extrudeDepth / 100) * 1.15,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.04,
        bevelSegments: 4,
        curveSegments: 24,
      });
      nextGeo.center();
      normalizeUvPlanar(nextGeo);
    } else if (objType === 'inflate') {
      nextGeo = createInflateGeometryFromContour(
        extractedSource.contourPoints,
        inflateVolume
      );
    } else {
      const profile =
        revolveOffsetDir === 'right'
          ? extractedSource.rightProfile
          : extractedSource.leftProfile;
      nextGeo = createRevolveGeometryFromProfile(
        profile,
        revolveAngle,
        revolveTwist,
        revolveTaper,
        revolveOffset,
        revolveOffsetDir
      );
    }

    ctx.heroMesh.geometry.dispose();
    ctx.heroMesh.geometry = nextGeo;
    ctx.heroMesh.visible = true;
    ctx.shadowPlane.visible = shadowsEnabled;

    nextGeo.computeBoundingBox();
    if (nextGeo.boundingBox) {
      ctx.shadowPlane.position.y = nextGeo.boundingBox.min.y - 0.03;
    }

    ctx.requestRender();
  }, [
    isOpen,
    extractedSource,
    objType,
    extrudeDepth,
    inflateVolume,
    revolveAngle,
    revolveTwist,
    revolveTaper,
    revolveOffset,
    revolveOffsetDir,
    shadowsEnabled,
  ]);

  // Update Material PBR properties
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx) return;
    const usingAutoPlaneTex = !labelDataUrl && objType === 'plane' && Boolean(extractedSource);
    ctx.material.color.set(labelDataUrl || usingAutoPlaneTex ? '#FFFFFF' : baseColor);
    ctx.material.transparent = usingAutoPlaneTex;
    ctx.material.alphaTest = usingAutoPlaneTex ? 0.08 : 0;
    ctx.material.roughness = roughness;
    ctx.material.metalness = metalness;
    ctx.material.clearcoat = clearcoat;
    ctx.material.clearcoatRoughness = Math.max(0.05, roughness * 0.4);
    ctx.material.bumpScale =
      matPreset === 'matte' ? 0.022 : matPreset === 'metal' ? 0.01 : 0.004;
    ctx.material.needsUpdate = true;
    ctx.requestRender();
  }, [
    isOpen,
    baseColor,
    roughness,
    metalness,
    clearcoat,
    matPreset,
    labelDataUrl,
    objType,
    extractedSource,
  ]);

  // Update Wrapped Graphic / Label CanvasTexture (or Plane source image)
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx) return;

    const mapSourceUrl =
      labelDataUrl || (objType === 'plane' && extractedSource ? extractedSource.sourceDataUrl : null);

    if (!mapSourceUrl) {
      if (ctx.activeLabelTex) {
        ctx.activeLabelTex.dispose();
        ctx.activeLabelTex = null;
      }
      ctx.material.map = null;
      ctx.material.needsUpdate = true;
      ctx.requestRender();
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled || !threeRef.current) return;
      const texCanvas = document.createElement('canvas');
      texCanvas.width = 1024;
      texCanvas.height = 1024;
      const tCtx = texCanvas.getContext('2d');
      if (!tCtx) return;

      if (labelDataUrl) {
        tCtx.fillStyle = baseColor || '#FFFFFF';
        tCtx.fillRect(0, 0, 1024, 1024);
        const nw = Math.max(1, img.naturalWidth);
        const nh = Math.max(1, img.naturalHeight);
        const cover = Math.max(1024 / nw, 1024 / nh);
        const drawW = nw * cover;
        const drawH = nh * cover;
        tCtx.drawImage(img, (1024 - drawW) / 2, (1024 - drawH) / 2, drawW, drawH);
      } else {
        tCtx.clearRect(0, 0, 1024, 1024);
        tCtx.drawImage(img, 0, 0, 1024, 1024);
      }

      const tex = new THREE.CanvasTexture(texCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = labelDataUrl ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      tex.wrapT = labelDataUrl ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      tex.center.set(0.5, 0.5);
      tex.repeat.set(labelDataUrl ? labelScale : 1, labelDataUrl ? labelScale : 1);
      tex.rotation = labelDataUrl ? THREE.MathUtils.degToRad(labelRotationDeg) : 0;
      tex.offset.set(labelDataUrl ? labelOffsetX : 0, labelDataUrl ? labelOffsetY : 0);
      tex.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;

      if (ctx.activeLabelTex) {
        ctx.activeLabelTex.dispose();
      }
      ctx.activeLabelTex = tex;
      ctx.material.map = tex;
      ctx.material.color.set('#FFFFFF');
      ctx.material.needsUpdate = true;
      ctx.requestRender();
    };
    img.src = mapSourceUrl;

    return () => {
      cancelled = true;
    };
  }, [isOpen, labelDataUrl, objType, extractedSource, baseColor]);

  // Update Label UV Transform interactively
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx || !ctx.activeLabelTex || !labelDataUrl) return;
    ctx.activeLabelTex.repeat.set(labelScale, labelScale);
    ctx.activeLabelTex.rotation = THREE.MathUtils.degToRad(labelRotationDeg);
    ctx.activeLabelTex.offset.set(labelOffsetX, labelOffsetY);
    ctx.activeLabelTex.needsUpdate = true;
    ctx.requestRender();
  }, [labelDataUrl, labelScale, labelRotationDeg, labelOffsetX, labelOffsetY]);

  // Update Lighting & Shadows
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx) return;

    const azRad = THREE.MathUtils.degToRad(light1RotDeg);
    const elRad = THREE.MathUtils.degToRad(light1HeightDeg);
    const dist = 6.5;
    ctx.dirLight.position.set(
      Math.cos(elRad) * Math.sin(azRad) * dist,
      Math.sin(elRad) * dist,
      Math.cos(elRad) * Math.cos(azRad) * dist
    );
    ctx.dirLight.color.set(light1Color);
    ctx.dirLight.intensity = (light1IntensityPct / 100) * 3.4;
    ctx.dirLight.shadow.radius = 1 + (light1SoftnessPct / 100) * 14;
    ctx.dirLight.castShadow = shadowsEnabled;

    ctx.ambientLight.intensity = ambientEnabled
      ? (ambientIntensityPct / 100) * 1.35
      : 0;
    ctx.hemiLight.intensity = ambientEnabled
      ? 0.25 + (ambientIntensityPct / 100) * 0.65
      : 0.1;

    ctx.renderer.shadowMap.enabled = shadowsEnabled;
    ctx.shadowPlane.visible = shadowsEnabled && Boolean(extractedSource);
    ctx.heroMesh.castShadow = shadowsEnabled;
    ctx.heroMesh.receiveShadow = shadowsEnabled;
    ctx.requestRender();
  }, [
    isOpen,
    extractedSource,
    light1Color,
    light1IntensityPct,
    light1RotDeg,
    light1HeightDeg,
    light1SoftnessPct,
    ambientEnabled,
    ambientIntensityPct,
    shadowsEnabled,
  ]);

  const handleSelectPreset = (presetId: MaterialPresetId) => {
    const p = MATERIAL_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setMatPreset(presetId);
    setRoughness(p.roughness);
    setMetalness(p.metalness);
    setClearcoat(p.clearcoat);
  };

  const handleUploadLabelFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLabelDataUrl(reader.result);
        setLabelName(file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetCamera = () => {
    const ctx = threeRef.current;
    if (!ctx) return;
    ctx.camera.position.set(0, 0.9, 5.2);
    ctx.controls.target.set(0, 0, 0);
    ctx.controls.update();
    ctx.requestRender();
  };

  const handleExportToCanvas = () => {
    const ctx = threeRef.current;
    if (!ctx || !extractedSource) return;
    setExporting(true);
    try {
      ctx.renderer.setClearColor(0x000000, 0);
      ctx.renderer.render(ctx.scene, ctx.camera);
      const trimmed = trimTransparentCanvasToDataUrl(ctx.renderer.domElement);
      onApplyToCanvas({
        dataUrl: trimmed.dataUrl,
        width: trimmed.width,
        height: trimmed.height,
        label: `Sunting 3D`,
      });
      onClose();
    } finally {
      setExporting(false);
    }
  };

  if (!isOpen) return null;

  const activeLayerOption = availableLayers.find(
    (l) => l.key === selectedSourceKey
  );

  return (
    <div
      className="fixed inset-0 z-[140] flex items-end sm:items-center justify-center p-2 sm:p-4 bg-[#1E1B4B]/45"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sunting 3D"
        className="w-full max-w-[460px] max-h-[92vh] bg-white border border-purple-200 rounded-3xl shadow-[0_24px_60px_rgba(88,28,135,0.28)] flex flex-col overflow-hidden text-[#040D54]"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Box className="w-4.5 h-4.5 text-white" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-tight truncate">
                Sunting 3D
              </h2>
              <p className="text-[11px] text-purple-100 leading-tight truncate">
                Ekstrak 2D sebenar · Seret untuk putar 360°
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleResetCamera}
              title="Reset Sudut Kamera"
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Sunting 3D"
              className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Main Tabs: Objek | Bahan | Cahaya */}
        <div className="px-3 pt-2.5 pb-1.5 bg-[#FAF5FF] border-b border-purple-100 flex items-center gap-1.5 shrink-0">
          {(
            [
              { id: 'objek', label: 'Objek', icon: Box },
              { id: 'bahan', label: 'Bahan', icon: Layers },
              { id: 'cahaya', label: 'Cahaya', icon: Lightbulb },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMainTab(tab.id)}
                className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                  active
                    ? 'bg-purple-700 text-white border-purple-800 shadow-sm'
                    : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Interactive 3D Viewport */}
        <div
          className="relative h-[220px] sm:h-[240px] w-full shrink-0 border-b border-purple-100 overflow-hidden"
          style={{
            backgroundColor: '#f8fafc',
            backgroundImage:
              'linear-gradient(45deg, #e9d5ff66 25%, transparent 25%), linear-gradient(-45deg, #e9d5ff66 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e9d5ff66 75%), linear-gradient(-45deg, transparent 75%, #e9d5ff66 75%)',
            backgroundSize: '18px 18px',
            backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
          }}
        >
          <div ref={mountRef} className="w-full h-full" />

          {/* Empty Layer / Loading Message Overlay (no dummy fallback model!) */}
          {(sourceLoading || !extractedSource) && (
            <div className="absolute inset-0 flex items-center justify-center p-5 bg-white/75 backdrop-blur-[2px]">
              <div className="max-w-[300px] text-center space-y-1.5">
                <div className="w-10 h-10 mx-auto rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Box className="w-5 h-5" />
                </div>
                {sourceLoading ? (
                  <p className="text-xs font-bold text-purple-900">
                    Membaca profil garisan daripada kanvas...
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-purple-950 leading-relaxed">
                    Lukis atau pilih satu garisan / bentuk 2D pada kanvas
                    terlebih dahulu untuk dijadikan objek 3D.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Control Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-white">
          {/* TAB 1: OBJEK */}
          {mainTab === 'objek' && (
            <>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'plane', label: 'Satah' },
                    { id: 'extrude', label: 'Ekstrud' },
                    { id: 'revolve', label: 'Pusing' },
                    { id: 'inflate', label: 'Kembung' },
                  ] as const
                ).map((item) => {
                  const active = objType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setObjType(item.id)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                        active
                          ? 'bg-purple-700 text-white border-purple-800 shadow-xs'
                          : 'bg-[#FAF5FF] text-purple-900 border-purple-200 hover:bg-purple-100/70'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Canvas/Layer Source Indicator (Replaces dummy preset buttons) */}
              <div className="rounded-xl bg-[#FAF5FF] border border-purple-200 px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ImageIcon className="w-4 h-4 text-purple-700 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-purple-950 truncate">
                      Sumber:{' '}
                      {activeLayerOption
                        ? `${activeLayerOption.name} (${
                            activeLayerOption.kindLabel || 'Lakaran'
                          })`
                        : 'Tiada layer aktif'}
                    </div>
                    {!sourceLoading && !extractedSource && (
                      <div className="text-[10px] font-medium text-rose-600 truncate">
                        Layer ini kosong — tiada garisan/bentuk dikesan.
                      </div>
                    )}
                  </div>
                </div>
                {availableLayers.length > 1 && (
                  <select
                    aria-label="Pilih layer sumber 2D"
                    value={selectedSourceKey}
                    onChange={(e) => setSelectedSourceKey(e.target.value)}
                    className="h-7 px-2 rounded-lg bg-white border border-purple-200 text-[10px] font-bold text-purple-900 cursor-pointer shrink-0 max-w-[130px]"
                  >
                    {availableLayers.map((l) => (
                      <option key={l.key} value={l.key}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {objType === 'extrude' && (
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-purple-950">
                    <span>Kedalaman (Depth)</span>
                    <span>{extrudeDepth}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={extrudeDepth}
                    onChange={(e) => setExtrudeDepth(Number(e.target.value))}
                    className="w-full accent-purple-700"
                  />
                </label>
              )}

              {objType === 'inflate' && (
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-purple-950">
                    <span>Isi Kembung (Volume)</span>
                    <span>{inflateVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={inflateVolume}
                    onChange={(e) => setInflateVolume(Number(e.target.value))}
                    className="w-full accent-purple-700"
                  />
                </label>
              )}

              {objType === 'revolve' && (
                <div className="space-y-2.5">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Sudut Pusingan</span>
                      <span>{revolveAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={revolveAngle}
                      onChange={(e) => setRevolveAngle(Number(e.target.value))}
                      className="w-full accent-purple-700"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Pulas / Twist</span>
                      <span>{revolveTwist}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={revolveTwist}
                      onChange={(e) => setRevolveTwist(Number(e.target.value))}
                      className="w-full accent-purple-700"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Tirus / Taper</span>
                      <span>{revolveTaper}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={revolveTaper}
                      onChange={(e) => setRevolveTaper(Number(e.target.value))}
                      className="w-full accent-purple-700"
                    />
                  </label>

                  <div className="space-y-1.5">
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-purple-950">
                        <span>Ofset</span>
                        <span>{revolveOffset} px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={revolveOffset}
                        onChange={(e) => setRevolveOffset(Number(e.target.value))}
                        className="w-full accent-purple-700"
                      />
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-600">
                        Arah Ofset
                      </span>
                      <div className="flex items-center rounded-xl border border-purple-200 bg-[#FAF5FF] p-0.5">
                        <button
                          type="button"
                          onClick={() => setRevolveOffsetDir('left')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            revolveOffsetDir === 'left'
                              ? 'bg-purple-700 text-white'
                              : 'text-purple-800'
                          }`}
                        >
                          Tepi Kiri
                        </button>
                        <button
                          type="button"
                          onClick={() => setRevolveOffsetDir('right')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                            revolveOffsetDir === 'right'
                              ? 'bg-purple-700 text-white'
                              : 'text-purple-800'
                          }`}
                        >
                          Tepi Kanan
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Base Color */}
              <div className="pt-2 border-t border-purple-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-950">
                    Warna Asas
                  </span>
                  <input
                    type="color"
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    aria-label="Pilih Warna Asas"
                    className="w-7 h-7 rounded-lg border border-purple-200 cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setBaseColor(hex)}
                      style={{ backgroundColor: hex }}
                      aria-label={`Warna ${hex}`}
                      className={`w-6 h-6 rounded-full border cursor-pointer transition-transform ${
                        baseColor.toUpperCase() === hex.toUpperCase()
                          ? 'scale-110 ring-2 ring-purple-600 border-white'
                          : 'border-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: BAHAN (Sub-tab: Bahan | Grafik / Label) */}
          {mainTab === 'bahan' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#FAF5FF] border border-purple-200">
                <button
                  type="button"
                  onClick={() => setBahanSubTab('bahan')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    bahanSubTab === 'bahan'
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'text-purple-900'
                  }`}
                >
                  Bahan
                </button>
                <button
                  type="button"
                  onClick={() => setBahanSubTab('grafik')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    bahanSubTab === 'grafik'
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'text-purple-900'
                  }`}
                >
                  Grafik / Label
                </button>
              </div>

              {bahanSubTab === 'bahan' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    {MATERIAL_PRESETS.map((p) => {
                      const active = matPreset === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPreset(p.id)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-all text-left flex items-center gap-2 ${
                            active
                              ? 'bg-purple-700 text-white border-purple-800 shadow-xs'
                              : 'bg-[#FAF5FF] text-purple-900 border-purple-200 hover:bg-purple-100/70'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{p.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Kekasaran (Roughness)</span>
                      <span>{roughness.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={roughness}
                      onChange={(e) => setRoughness(Number(e.target.value))}
                      className="w-full accent-purple-700"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Logam (Metallic)</span>
                      <span>{metalness.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={metalness}
                      onChange={(e) => setMetalness(Number(e.target.value))}
                      className="w-full accent-purple-700"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Kilauan Lapisan (Clearcoat)</span>
                      <span>{clearcoat.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={clearcoat}
                      onChange={(e) => setClearcoat(Number(e.target.value))}
                      className="w-full accent-purple-700"
                    />
                  </label>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Muat Naik Label / Imej</span>
                    </button>
                    {labelDataUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setLabelDataUrl(null);
                          setLabelName('');
                        }}
                        title="Buang Label"
                        className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleUploadLabelFile}
                      className="hidden"
                    />
                  </div>

                  {availableLayers.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-600">
                        Atau balut daripada layer kanvas:
                      </span>
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {availableLayers.map((layer) => (
                          <button
                            key={layer.key}
                            type="button"
                            onClick={() => {
                              setLabelDataUrl(layer.dataUrl);
                              setLabelName(layer.name);
                            }}
                            className={`shrink-0 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                              labelDataUrl === layer.dataUrl
                                ? 'bg-purple-100 border-purple-400 text-purple-900'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-purple-50'
                            }`}
                          >
                            <img
                              src={layer.dataUrl}
                              alt=""
                              className="w-5 h-5 rounded object-cover border border-slate-200 bg-white"
                            />
                            <span className="max-w-[90px] truncate">
                              {layer.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {labelDataUrl && (
                    <div className="space-y-2 pt-2 border-t border-purple-100">
                      <div className="text-[11px] font-semibold text-purple-900 truncate">
                        Label aktif: {labelName || 'Imej'}
                      </div>
                      <label className="block space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-purple-950">
                          <span>Skala Label</span>
                          <span>{labelScale.toFixed(2)}×</span>
                        </div>
                        <input
                          type="range"
                          min={0.3}
                          max={3}
                          step={0.05}
                          value={labelScale}
                          onChange={(e) => setLabelScale(Number(e.target.value))}
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <label className="block space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-purple-950">
                          <span>Pusingan Label</span>
                          <span>{labelRotationDeg}°</span>
                        </div>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={1}
                          value={labelRotationDeg}
                          onChange={(e) =>
                            setLabelRotationDeg(Number(e.target.value))
                          }
                          className="w-full accent-purple-700"
                        />
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold text-purple-950">
                            <span>Ofset X</span>
                            <span>{labelOffsetX.toFixed(2)}</span>
                          </div>
                          <input
                            type="range"
                            min={-1}
                            max={1}
                            step={0.02}
                            value={labelOffsetX}
                            onChange={(e) =>
                              setLabelOffsetX(Number(e.target.value))
                            }
                            className="w-full accent-purple-700"
                          />
                        </label>
                        <label className="block space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold text-purple-950">
                            <span>Ofset Y</span>
                            <span>{labelOffsetY.toFixed(2)}</span>
                          </div>
                          <input
                            type="range"
                            min={-1}
                            max={1}
                            step={0.02}
                            value={labelOffsetY}
                            onChange={(e) =>
                              setLabelOffsetY(Number(e.target.value))
                            }
                            className="w-full accent-purple-700"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CAHAYA */}
          {mainTab === 'cahaya' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-purple-950">
                  Warna Lampu Utama
                </span>
                <input
                  type="color"
                  value={light1Color}
                  onChange={(e) => setLight1Color(e.target.value)}
                  aria-label="Pilih Warna Lampu"
                  className="w-7 h-7 rounded-lg border border-purple-200 cursor-pointer"
                />
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-purple-950">
                  <span>Keamatan (Intensity)</span>
                  <span>{light1IntensityPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={150}
                  value={light1IntensityPct}
                  onChange={(e) =>
                    setLight1IntensityPct(Number(e.target.value))
                  }
                  className="w-full accent-purple-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-purple-950">
                  <span>Pusingan (Rotation)</span>
                  <span>{light1RotDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={light1RotDeg}
                  onChange={(e) => setLight1RotDeg(Number(e.target.value))}
                  className="w-full accent-purple-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-purple-950">
                  <span>Ketinggian (Height)</span>
                  <span>{light1HeightDeg}°</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={88}
                  value={light1HeightDeg}
                  onChange={(e) => setLight1HeightDeg(Number(e.target.value))}
                  className="w-full accent-purple-700"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-purple-950">
                  <span>Kelembutan (Softness)</span>
                  <span>{light1SoftnessPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={light1SoftnessPct}
                  onChange={(e) => setLight1SoftnessPct(Number(e.target.value))}
                  className="w-full accent-purple-700"
                />
              </label>

              <div className="pt-2 border-t border-purple-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-950">
                    Cahaya Persekitaran (Ambient Light)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={ambientEnabled}
                    onClick={() => setAmbientEnabled((v) => !v)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      ambientEnabled ? 'bg-purple-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        ambientEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {ambientEnabled && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-purple-950">
                      <span>Keamatan Persekitaran</span>
                      <span>{ambientIntensityPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={ambientIntensityPct}
                      onChange={(e) =>
                        setAmbientIntensityPct(Number(e.target.value))
                      }
                      className="w-full accent-purple-700"
                    />
                  </label>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-950">
                    Bayang (Shadows)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={shadowsEnabled}
                    onClick={() => setShadowsEnabled((v) => !v)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      shadowsEnabled ? 'bg-purple-700' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        shadowsEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="px-4 py-3 bg-[#FAF5FF] border-t border-purple-100 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={exporting || !extractedSource}
            onClick={handleExportToCanvas}
            className="flex-1 py-2.5 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {exporting ? 'Menjana PNG...' : 'Guna / Masukkan ke Kanvas'}
          </button>
        </div>
      </div>
    </div>
  );
};
