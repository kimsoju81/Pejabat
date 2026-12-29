import { BentangVisualElement } from '../types/pejabat';
import { SHAPE_ITEMS, SvgPrimitive } from '../components/ShapesSheetDialog';

export type MergeShapeOperation =
  | 'union'
  | 'combine'
  | 'fragment'
  | 'intersect'
  | 'subtract';

export interface MergedShapeResultPiece {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  customSvgPath: string;
  fillRule: 'evenodd' | 'nonzero';
  name: string;
  fillColor?: string;
  borderColor?: string;
  borderWidth?: number;
}

const GRID_SIZE = 160;

function drawSvgPrimitiveToCtx(ctx: CanvasRenderingContext2D, p: SvgPrimitive) {
  ctx.beginPath();
  switch (p.tag) {
    case 'circle':
      ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'ellipse':
      ctx.ellipse(p.cx, p.cy, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'rect':
      if (p.rx || p.ry) {
        const r = Math.min(p.rx ?? p.ry ?? 0, p.width / 2, p.height / 2);
        ctx.roundRect(p.x, p.y, p.width, p.height, r);
      } else {
        ctx.rect(p.x, p.y, p.width, p.height);
      }
      ctx.fill();
      break;
    case 'polygon': {
      const nums = p.points
        .trim()
        .split(/[\s,]+/)
        .map(Number)
        .filter((n) => !Number.isNaN(n));
      if (nums.length >= 4) {
        ctx.moveTo(nums[0], nums[1]);
        for (let i = 2; i + 1 < nums.length; i += 2) {
          ctx.lineTo(nums[i], nums[i + 1]);
        }
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'path': {
      if (typeof Path2D !== 'undefined') {
        const path = new Path2D(p.d);
        ctx.fill(path, 'evenodd');
        // Also stroke open strokes slightly so open shapes (like arrows/lines) have thickness
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = '#000000';
        ctx.stroke(path);
      }
      break;
    }
  }
}

function drawVisualElementShapeToCtx(
  ctx: CanvasRenderingContext2D,
  el: BentangVisualElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  const cx = boxX + boxW / 2;
  const cy = boxY + boxH / 2;
  const rad = ((el.rotation ?? 0) * Math.PI) / 180;

  ctx.save();
  ctx.translate(cx, cy);
  if (rad !== 0) ctx.rotate(rad);
  ctx.translate(-boxW / 2, -boxH / 2);
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#000000';

  if (el.customSvgPath && typeof Path2D !== 'undefined') {
    ctx.scale(boxW / 100, boxH / 100);
    const p2d = new Path2D(el.customSvgPath);
    ctx.fill(p2d, el.fillRule || 'evenodd');
    ctx.restore();
    return;
  }

  if (el.shapePresetId) {
    const preset = SHAPE_ITEMS.find((s) => s.id === el.shapePresetId);
    if (preset) {
      ctx.scale(boxW / 48, boxH / 48);
      for (const prim of preset.primitives) {
        drawSvgPrimitiveToCtx(ctx, prim);
      }
      ctx.restore();
      return;
    }
  }

  // Fallback basic shapeType
  ctx.beginPath();
  switch (el.shapeType) {
    case 'ellipse':
      ctx.ellipse(boxW / 2, boxH / 2, boxW / 2, boxH / 2, 0, 0, Math.PI * 2);
      break;
    case 'roundRect':
      ctx.roundRect(0, 0, boxW, boxH, Math.min(boxW, boxH) * 0.18);
      break;
    case 'diamond':
      ctx.moveTo(boxW / 2, 0);
      ctx.lineTo(boxW, boxH / 2);
      ctx.lineTo(boxW / 2, boxH);
      ctx.lineTo(0, boxH / 2);
      ctx.closePath();
      break;
    case 'arrow':
      ctx.moveTo(0, boxH * 0.25);
      ctx.lineTo(boxW * 0.62, boxH * 0.25);
      ctx.lineTo(boxW * 0.62, 0);
      ctx.lineTo(boxW, boxH * 0.5);
      ctx.lineTo(boxW * 0.62, boxH);
      ctx.lineTo(boxW * 0.62, boxH * 0.75);
      ctx.lineTo(0, boxH * 0.75);
      ctx.closePath();
      break;
    case 'callout':
      ctx.roundRect(0, 0, boxW, boxH * 0.78, Math.min(boxW, boxH) * 0.12);
      ctx.moveTo(boxW * 0.22, boxH * 0.76);
      ctx.lineTo(boxW * 0.18, boxH);
      ctx.lineTo(boxW * 0.4, boxH * 0.76);
      break;
    case 'banner':
      ctx.rect(0, boxH * 0.12, boxW, boxH * 0.76);
      break;
    default:
      ctx.rect(0, 0, boxW, boxH);
      break;
  }
  ctx.fill();
  ctx.restore();
}

function rasterizeShapeMask(
  el: BentangVisualElement,
  unionMinX: number,
  unionMinY: number,
  unionW: number,
  unionH: number,
  gridW: number,
  gridH: number
): Uint8Array {
  const canvas = document.createElement('canvas');
  canvas.width = gridW;
  canvas.height = gridH;
  const ctx = canvas.getContext('2d');
  const mask = new Uint8Array(gridW * gridH);
  if (!ctx || unionW <= 0 || unionH <= 0) return mask;

  const elX = el.xPct ?? 0;
  const elY = el.yPct ?? 0;
  const elW = Math.max(1, el.wPct ?? 24);
  const elH = Math.max(1, el.hPct ?? 24);
  const boxX = ((elX - unionMinX) / unionW) * gridW;
  const boxY = ((elY - unionMinY) / unionH) * gridH;
  const boxW = (elW / unionW) * gridW;
  const boxH = (elH / unionH) * gridH;

  drawVisualElementShapeToCtx(ctx, el, boxX, boxY, boxW, boxH);
  const img = ctx.getImageData(0, 0, gridW, gridH).data;
  for (let i = 0; i < gridW * gridH; i++) {
    if (img[i * 4 + 3] > 96) {
      mask[i] = 1;
    }
  }
  return mask;
}

interface Point {
  x: number;
  y: number;
}

function perpDist(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}

function simplifyDouglasPeucker(pts: Point[], epsilon: number): Point[] {
  if (pts.length <= 3) return pts;
  let maxDist = 0;
  let maxIdx = 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perpDist(pts[i], first, last);
    if (d > maxDist) {
      maxDist = d;
      maxIdx = i;
    }
  }
  if (maxDist > epsilon) {
    const left = simplifyDouglasPeucker(pts.slice(0, maxIdx + 1), epsilon);
    const right = simplifyDouglasPeucker(pts.slice(maxIdx), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

function smoothCornerPoints(pts: Point[]): Point[] {
  if (pts.length < 4) return pts;
  const out: Point[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    out.push({ x: a.x * 0.72 + b.x * 0.28, y: a.y * 0.72 + b.y * 0.28 });
    out.push({ x: a.x * 0.28 + b.x * 0.72, y: a.y * 0.28 + b.y * 0.72 });
  }
  return out;
}

function maskToNormalizedSvgPath(
  mask: Uint8Array,
  gridW: number,
  gridH: number,
  minCellX: number,
  minCellY: number,
  spanCellsX: number,
  spanCellsY: number
): string {
  type Edge = { x1: number; y1: number; x2: number; y2: number; used: boolean };
  const edgesByStart = new Map<string, Edge[]>();

  const pushEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const key = `${x1},${y1}`;
    const arr = edgesByStart.get(key) || [];
    arr.push({ x1, y1, x2, y2, used: false });
    edgesByStart.set(key, arr);
  };

  for (let y = 0; y < gridH; y++) {
    for (let x = 0; x < gridW; x++) {
      if (!mask[y * gridW + x]) continue;
      if (y === 0 || !mask[(y - 1) * gridW + x]) pushEdge(x, y, x + 1, y);
      if (x === gridW - 1 || !mask[y * gridW + (x + 1)]) pushEdge(x + 1, y, x + 1, y + 1);
      if (y === gridH - 1 || !mask[(y + 1) * gridW + x]) pushEdge(x + 1, y + 1, x, y + 1);
      if (x === 0 || !mask[y * gridW + (x - 1)]) pushEdge(x, y + 1, x, y);
    }
  }

  const loops: Point[][] = [];
  for (const edges of edgesByStart.values()) {
    for (const startEdge of edges) {
      if (startEdge.used) continue;
      const loop: Point[] = [{ x: startEdge.x1, y: startEdge.y1 }];
      startEdge.used = true;
      let currX = startEdge.x2;
      let currY = startEdge.y2;
      let prevDx = startEdge.x2 - startEdge.x1;
      let prevDy = startEdge.y2 - startEdge.y1;
      let guard = 0;

      while ((currX !== startEdge.x1 || currY !== startEdge.y1) && guard < 25000) {
        guard++;
        loop.push({ x: currX, y: currY });
        const candidates = (edgesByStart.get(`${currX},${currY}`) || []).filter((e) => !e.used);
        if (candidates.length === 0) break;
        // Prefer straight or right-turn to properly follow outer & inner boundaries
        let best = candidates[0];
        if (candidates.length > 1) {
          let bestScore = -99;
          for (const c of candidates) {
            const dx = c.x2 - c.x1;
            const dy = c.y2 - c.y1;
            const cross = prevDx * dy - prevDy * dx;
            const dot = prevDx * dx + prevDy * dy;
            const score = cross > 0 ? 2 : dot > 0 ? 1 : 0;
            if (score > bestScore) {
              bestScore = score;
              best = c;
            }
          }
        }
        best.used = true;
        prevDx = best.x2 - best.x1;
        prevDy = best.y2 - best.y1;
        currX = best.x2;
        currY = best.y2;
      }

      if (loop.length >= 4) {
        loops.push(loop);
      }
    }
  }

  if (loops.length === 0) return '';

  const pathParts: string[] = [];
  for (const rawLoop of loops) {
    // Normalize to 0..100 inside tight bounds
    const normPts = rawLoop.map((p) => ({
      x: ((p.x - minCellX) / Math.max(1, spanCellsX)) * 100,
      y: ((p.y - minCellY) / Math.max(1, spanCellsY)) * 100,
    }));
    const smoothed = smoothCornerPoints(normPts);
    const simplified = simplifyDouglasPeucker([...smoothed, smoothed[0]], 0.75);
    simplified.pop();
    if (simplified.length < 3) continue;
    const cmd = simplified
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    pathParts.push(`${cmd} Z`);
  }

  return pathParts.join(' ');
}

function getMaskTightBounds(mask: Uint8Array, gridW: number, gridH: number) {
  let minX = gridW;
  let minY = gridH;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < gridH; y++) {
    for (let x = 0; x < gridW; x++) {
      if (mask[y * gridW + x]) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return {
    minX,
    minY,
    spanX: maxX - minX + 1,
    spanY: maxY - minY + 1,
  };
}

export function performMergeShapes(
  elements: BentangVisualElement[],
  operation: MergeShapeOperation
): MergedShapeResultPiece[] {
  if (elements.length < 2) return [];

  // Compute union bounding box (include small padding for rotation overhangs)
  let unionMinX = Infinity;
  let unionMinY = Infinity;
  let unionMaxX = -Infinity;
  let unionMaxY = -Infinity;

  for (const el of elements) {
    const elX = el.xPct ?? 0;
    const elY = el.yPct ?? 0;
    const elW = Math.max(1, el.wPct ?? 24);
    const elH = Math.max(1, el.hPct ?? 24);
    const pad = Math.abs(el.rotation ?? 0) > 1 ? Math.max(elW, elH) * 0.25 : 0;
    unionMinX = Math.min(unionMinX, elX - pad);
    unionMinY = Math.min(unionMinY, elY - pad);
    unionMaxX = Math.max(unionMaxX, elX + elW + pad);
    unionMaxY = Math.max(unionMaxY, elY + elH + pad);
  }

  const unionW = Math.max(1, unionMaxX - unionMinX);
  const unionH = Math.max(1, unionMaxY - unionMinY);

  const masks = elements.map((el) =>
    rasterizeShapeMask(el, unionMinX, unionMinY, unionW, unionH, GRID_SIZE, GRID_SIZE)
  );

  const primary = elements[0];
  const baseFill = primary.fillColor || '#FA5500';
  const baseBorder = primary.borderColor || '#040D54';
  const baseBorderWidth = primary.borderWidth ?? 2;

  const makePiece = (
    mask: Uint8Array,
    label: string,
    fill = baseFill
  ): MergedShapeResultPiece | null => {
    const bounds = getMaskTightBounds(mask, GRID_SIZE, GRID_SIZE);
    if (!bounds) return null;
    const svgPath = maskToNormalizedSvgPath(
      mask,
      GRID_SIZE,
      GRID_SIZE,
      bounds.minX,
      bounds.minY,
      bounds.spanX,
      bounds.spanY
    );
    if (!svgPath) return null;
    return {
      xPct: Number((unionMinX + (bounds.minX / GRID_SIZE) * unionW).toFixed(2)),
      yPct: Number((unionMinY + (bounds.minY / GRID_SIZE) * unionH).toFixed(2)),
      wPct: Math.max(2, Number(((bounds.spanX / GRID_SIZE) * unionW).toFixed(2))),
      hPct: Math.max(2, Number(((bounds.spanY / GRID_SIZE) * unionH).toFixed(2))),
      customSvgPath: svgPath,
      fillRule: 'evenodd',
      name: label,
      fillColor: fill,
      borderColor: baseBorder,
      borderWidth: baseBorderWidth,
    };
  };

  if (operation === 'fragment') {
    const cappedMasks = masks.slice(0, 6);
    const sigBuckets = new Map<number, Uint8Array>();
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      let sig = 0;
      for (let m = 0; m < cappedMasks.length; m++) {
        if (cappedMasks[m][i]) sig |= 1 << m;
      }
      if (sig === 0) continue;
      let bucket = sigBuckets.get(sig);
      if (!bucket) {
        bucket = new Uint8Array(GRID_SIZE * GRID_SIZE);
        sigBuckets.set(sig, bucket);
      }
      bucket[i] = 1;
    }

    const pieces: MergedShapeResultPiece[] = [];
    let idx = 1;
    for (const [sig, bucket] of sigBuckets.entries()) {
      // Skip tiny speck noise (< 10 pixels)
      let count = 0;
      for (let k = 0; k < bucket.length; k++) if (bucket[k]) count++;
      if (count < 10) continue;

      const ownerIdx = Math.max(0, Math.min(elements.length - 1, Math.log2(sig & -sig)));
      const ownerColor = elements[ownerIdx]?.fillColor || baseFill;
      const piece = makePiece(bucket, `Pecahan ${idx++}`, ownerColor);
      if (piece) pieces.push(piece);
    }
    return pieces;
  }

  const outMask = new Uint8Array(GRID_SIZE * GRID_SIZE);
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
    let activeCount = 0;
    for (let m = 0; m < masks.length; m++) {
      if (masks[m][i]) activeCount++;
    }
    if (operation === 'union') {
      outMask[i] = activeCount > 0 ? 1 : 0;
    } else if (operation === 'combine') {
      outMask[i] = activeCount % 2 === 1 ? 1 : 0;
    } else if (operation === 'intersect') {
      outMask[i] = activeCount === masks.length ? 1 : 0;
    } else if (operation === 'subtract') {
      const anyOther = masks.slice(1).some((m) => m[i] === 1);
      outMask[i] = masks[0][i] === 1 && !anyOther ? 1 : 0;
    }
  }

  const opNames: Record<Exclude<MergeShapeOperation, 'fragment'>, string> = {
    union: 'Cantuman',
    combine: 'Gabungan',
    intersect: 'Silangan',
    subtract: 'Tolakan',
  };

  const single = makePiece(outMask, `${opNames[operation]} Bentuk`, baseFill);
  return single ? [single] : [];
}
