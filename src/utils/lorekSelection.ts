export type LorekToolId =
  | 'lorek-brush'
  | 'lorek-lasso'
  | 'lorek-poly'
  | 'lorek-magnetic'
  | 'lorek-smart';

export interface LorekPoint {
  x: number;
  y: number;
}

export interface LorekSelectionBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LorekSelectionState {
  width: number;
  height: number;
  mask: Uint8Array;
  bounds: LorekSelectionBounds | null;
  outlinePath: Path2D | null;
  pixelCount: number;
}

export const isLorekTool = (tool: string): tool is LorekToolId =>
  tool === 'lorek-brush' ||
  tool === 'lorek-lasso' ||
  tool === 'lorek-poly' ||
  tool === 'lorek-magnetic' ||
  tool === 'lorek-smart';

export const computeMaskBoundsAndCount = (
  mask: Uint8Array,
  width: number,
  height: number
): { bounds: LorekSelectionBounds | null; pixelCount: number } => {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let count = 0;

  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      if (mask[rowOff + x] > 0) {
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (count === 0 || maxX < minX || maxY < minY) {
    return { bounds: null, pixelCount: 0 };
  }

  return {
    bounds: {
      x: minX,
      y: minY,
      w: maxX - minX + 1,
      h: maxY - minY + 1,
    },
    pixelCount: count,
  };
};

/**
 * Extracts closed boundary polylines around selected pixels (mask > 0)
 * by emitting directed grid edges and chaining them into simplified closed Path2D loops.
 */
export const buildMaskOutlinePath2D = (
  mask: Uint8Array,
  width: number,
  height: number
): Path2D | null => {
  const path = new Path2D();
  if (width <= 0 || height <= 0) return null;

  // Map startKey -> array of endKeys (directed boundary edges keeping interior on right)
  const stride = width + 1;
  const nextEdges = new Map<number, number[]>();

  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const k1 = y1 * stride + x1;
    const k2 = y2 * stride + x2;
    const list = nextEdges.get(k1);
    if (list) list.push(k2);
    else nextEdges.set(k1, [k2]);
  };

  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      if (mask[row + x] === 0) continue;
      // Top neighbor empty -> edge (x,y) -> (x+1,y)
      if (y === 0 || mask[(y - 1) * width + x] === 0) {
        addEdge(x, y, x + 1, y);
      }
      // Right neighbor empty -> edge (x+1,y) -> (x+1,y+1)
      if (x === width - 1 || mask[row + x + 1] === 0) {
        addEdge(x + 1, y, x + 1, y + 1);
      }
      // Bottom neighbor empty -> edge (x+1,y+1) -> (x,y+1)
      if (y === height - 1 || mask[(y + 1) * width + x] === 0) {
        addEdge(x + 1, y + 1, x, y + 1);
      }
      // Left neighbor empty -> edge (x,y+1) -> (x,y)
      if (x === 0 || mask[row + x - 1] === 0) {
        addEdge(x, y + 1, x, y);
      }
    }
  }

  if (nextEdges.size === 0) return null;

  for (const [startKey, targets] of nextEdges.entries()) {
    while (targets.length > 0) {
      let curr = startKey;
      let next = targets.pop()!;
      const startX = curr % stride;
      const startY = Math.floor(curr / stride);

      let prevX = startX;
      let prevY = startY;
      let currX = next % stride;
      let currY = Math.floor(next / stride);

      let dirX = currX - prevX;
      let dirY = currY - prevY;

      const loopPts: LorekPoint[] = [{ x: startX, y: startY }];
      let safety = 0;
      const maxIter = width * height * 2 + 16;

      while (next !== startKey && safety < maxIter) {
        safety++;
        const candidates = nextEdges.get(next);
        if (!candidates || candidates.length === 0) break;

        // Prefer turning/continuing cleanly when multiple edges meet at a corner
        let chosenIdx = candidates.length - 1;
        if (candidates.length > 1) {
          for (let i = 0; i < candidates.length; i++) {
            const cx = candidates[i] % stride;
            const cy = Math.floor(candidates[i] / stride);
            const ndx = cx - currX;
            const ndy = cy - currY;
            if (ndx === -dirY && ndy === dirX) {
              chosenIdx = i;
              break;
            }
          }
        }
        const chosen = candidates.splice(chosenIdx, 1)[0];
        const nx = chosen % stride;
        const ny = Math.floor(chosen / stride);
        const ndx = nx - currX;
        const ndy = ny - currY;

        if (ndx !== dirX || ndy !== dirY) {
          loopPts.push({ x: currX, y: currY });
          dirX = ndx;
          dirY = ndy;
        }
        prevX = currX;
        prevY = currY;
        currX = nx;
        currY = ny;
        curr = next;
        next = chosen;
      }

      if (loopPts.length >= 2) {
        path.moveTo(loopPts[0].x, loopPts[0].y);
        for (let i = 1; i < loopPts.length; i++) {
          path.lineTo(loopPts[i].x, loopPts[i].y);
        }
        path.closePath();
      }
    }
  }

  return path;
};

export const buildPolygonPath2D = (points: LorekPoint[]): Path2D | null => {
  if (points.length < 3) return null;
  const path = new Path2D();
  path.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    path.lineTo(points[i].x, points[i].y);
  }
  path.closePath();
  return path;
};

export const createSelectionFromMask = (
  mask: Uint8Array,
  width: number,
  height: number,
  explicitOutlinePath?: Path2D | null
): LorekSelectionState | null => {
  const { bounds, pixelCount } = computeMaskBoundsAndCount(mask, width, height);
  if (!bounds || pixelCount < 4) return null;
  const outlinePath =
    explicitOutlinePath || buildMaskOutlinePath2D(mask, width, height);
  if (!outlinePath) return null;
  return {
    width,
    height,
    mask,
    bounds,
    outlinePath,
    pixelCount,
  };
};

export const paintBrushSegmentToMask = (
  mask: Uint8Array,
  width: number,
  height: number,
  fromPt: LorekPoint,
  toPt: LorekPoint,
  radius: number,
  subtract = false
): void => {
  const r = Math.max(2, radius);
  const rSq = r * r;
  const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
  const stepDist = Math.max(1, r * 0.35);
  const steps = Math.max(1, Math.ceil(dist / stepDist));
  const val = subtract ? 0 : 1;

  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 0 : s / steps;
    const cx = fromPt.x + (toPt.x - fromPt.x) * t;
    const cy = fromPt.y + (toPt.y - fromPt.y) * t;

    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(width - 1, Math.ceil(cx + r));
    const minY = Math.max(0, Math.floor(cy - r));
    const maxY = Math.min(height - 1, Math.ceil(cy + r));

    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      const dySq = dy * dy;
      const rowOff = y * width;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        if (dx * dx + dySq <= rSq) {
          mask[rowOff + x] = val;
        }
      }
    }
  }
};

export const rasterizePolygonToSelection = (
  points: LorekPoint[],
  width: number,
  height: number,
  existingMask?: Uint8Array | null,
  mode: 'replace' | 'add' | 'subtract' = 'replace'
): LorekSelectionState | null => {
  if (points.length < 3 || width <= 0 || height <= 0) return null;

  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.fill('nonzero');

  const data = ctx.getImageData(0, 0, width, height).data;
  const nextMask =
    existingMask && mode !== 'replace'
      ? new Uint8Array(existingMask)
      : new Uint8Array(width * height);

  const total = width * height;
  for (let i = 0; i < total; i++) {
    const inside = data[i * 4 + 3] >= 128;
    if (mode === 'replace') {
      nextMask[i] = inside ? 1 : 0;
    } else if (mode === 'add') {
      if (inside) nextMask[i] = 1;
    } else if (mode === 'subtract') {
      if (inside) nextMask[i] = 0;
    }
  }

  // Re-use fast vector Path2D when replacing cleanly; trace edges if merged/subtracted
  const directPath =
    mode === 'replace' ? buildPolygonPath2D(points) : undefined;

  return createSelectionFromMask(nextMask, width, height, directPath);
};

/**
 * Computes a Sobel contrast-edge magnitude map from an active layer's ImageData.
 * Combines luminance gradients (for opaque photos/drawings) and alpha gradients (for cutouts/paint layers).
 */
export const buildContrastEdgeMap = (imageData: ImageData): Float32Array => {
  const { width: w, height: h, data } = imageData;
  const total = w * h;
  const lum = new Float32Array(total);
  const alpha = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const a = data[p + 3];
    alpha[i] = a;
    lum[i] =
      (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) *
      (a / 255);
  }

  const edges = new Float32Array(total);
  for (let y = 1; y < h - 1; y++) {
    const r0 = (y - 1) * w;
    const r1 = y * w;
    const r2 = (y + 1) * w;
    for (let x = 1; x < w - 1; x++) {
      const gxL =
        -lum[r0 + x - 1] +
        lum[r0 + x + 1] -
        2 * lum[r1 + x - 1] +
        2 * lum[r1 + x + 1] -
        lum[r2 + x - 1] +
        lum[r2 + x + 1];
      const gyL =
        -lum[r0 + x - 1] -
        2 * lum[r0 + x] -
        lum[r0 + x + 1] +
        lum[r2 + x - 1] +
        2 * lum[r2 + x] +
        lum[r2 + x + 1];

      const gxA =
        -alpha[r0 + x - 1] +
        alpha[r0 + x + 1] -
        2 * alpha[r1 + x - 1] +
        2 * alpha[r1 + x + 1] -
        alpha[r2 + x - 1] +
        alpha[r2 + x + 1];
      const gyA =
        -alpha[r0 + x - 1] -
        2 * alpha[r0 + x] -
        alpha[r0 + x + 1] +
        alpha[r2 + x - 1] +
        2 * alpha[r2 + x] +
        alpha[r2 + x + 1];

      const magL = Math.hypot(gxL, gyL);
      const magA = Math.hypot(gxA, gyA);
      edges[r1 + x] = Math.max(magL, magA * 1.15);
    }
  }

  return edges;
};

/**
 * Snaps a cursor coordinate onto the strongest nearby high-contrast edge pixel.
 */
export const snapPointToContrastEdge = (
  edgeMap: Float32Array,
  width: number,
  height: number,
  pt: LorekPoint,
  searchRadius = 14
): { snapped: LorekPoint; strength: number } => {
  const cx = Math.max(1, Math.min(width - 2, Math.round(pt.x)));
  const cy = Math.max(1, Math.min(height - 2, Math.round(pt.y)));
  const r = Math.max(4, Math.round(searchRadius));
  const rSq = r * r;

  const minX = Math.max(1, cx - r);
  const maxX = Math.min(width - 2, cx + r);
  const minY = Math.max(1, cy - r);
  const maxY = Math.min(height - 2, cy + r);

  let bestX = cx;
  let bestY = cy;
  let bestScore = -1;
  let bestEdge = 0;

  for (let y = minY; y <= maxY; y++) {
    const dy = y - cy;
    const rowOff = y * width;
    for (let x = minX; x <= maxX; x++) {
      const dx = x - cx;
      const dSq = dx * dx + dy * dy;
      if (dSq > rSq) continue;
      const edge = edgeMap[rowOff + x];
      if (edge < 22) continue;
      // Favor strong contrast edges while softly penalizing distance from cursor
      const score = edge - Math.sqrt(dSq) * 3.5;
      if (score > bestScore) {
        bestScore = score;
        bestX = x;
        bestY = y;
        bestEdge = edge;
      }
    }
  }

  if (bestEdge < 22) {
    return { snapped: { x: pt.x, y: pt.y }, strength: 0 };
  }

  return {
    snapped: { x: bestX, y: bestY },
    strength: bestEdge,
  };
};

/**
 * Traces intermediate high-contrast edge anchor points between two magnetic vertices
 * so curved contours hug object boundaries accurately without jagged jumps.
 */
export const buildMagneticSubPoints = (
  edgeMap: Float32Array,
  width: number,
  height: number,
  fromPt: LorekPoint,
  toPt: LorekPoint,
  segmentSpacing = 12
): LorekPoint[] => {
  const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
  if (dist < segmentSpacing * 1.4) {
    return [toPt];
  }
  const steps = Math.min(18, Math.max(2, Math.floor(dist / segmentSpacing)));
  const out: LorekPoint[] = [];

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const mid: LorekPoint = {
      x: fromPt.x + (toPt.x - fromPt.x) * t,
      y: fromPt.y + (toPt.y - fromPt.y) * t,
    };
    const { snapped, strength } = snapPointToContrastEdge(
      edgeMap,
      width,
      height,
      mid,
      9
    );
    out.push(strength >= 24 ? snapped : mid);
  }
  out.push(toPt);
  return out;
};

export const extractLorekCopyCanvas = (
  sourceCanvas: HTMLCanvasElement,
  selection: LorekSelectionState
): HTMLCanvasElement | null => {
  if (!selection.bounds) return null;
  const { x: bx, y: by, w: bw, h: bh } = selection.bounds;
  const sw = Math.max(1, Math.min(sourceCanvas.width - bx, bw));
  const sh = Math.max(1, Math.min(sourceCanvas.height - by, bh));
  if (sw <= 0 || sh <= 0) return null;

  const srcCtx = sourceCanvas.getContext('2d');
  if (!srcCtx) return null;
  const srcImg = srcCtx.getImageData(bx, by, sw, sh);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = sw;
  outCanvas.height = sh;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const outImg = outCtx.createImageData(sw, sh);
  const srcData = srcImg.data;
  const outData = outImg.data;

  for (let y = 0; y < sh; y++) {
    const maskRow = (by + y) * selection.width + bx;
    const pxRow = y * sw * 4;
    for (let x = 0; x < sw; x++) {
      if (selection.mask[maskRow + x] > 0) {
        const p = pxRow + x * 4;
        outData[p] = srcData[p];
        outData[p + 1] = srcData[p + 1];
        outData[p + 2] = srcData[p + 2];
        outData[p + 3] = srcData[p + 3];
      }
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
};

export const clearLorekSelectionPixelsOnCanvas = (
  targetCanvas: HTMLCanvasElement,
  selection: LorekSelectionState,
  fillMode: 'transparent' | 'white' = 'transparent'
): boolean => {
  const ctx = targetCanvas.getContext('2d');
  if (!ctx || !selection.bounds) return false;
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  if (w !== selection.width || h !== selection.height) return false;

  const { x: bx, y: by, w: bw, h: bh } = selection.bounds;
  const img = ctx.getImageData(bx, by, bw, bh);
  const data = img.data;

  for (let y = 0; y < bh; y++) {
    const maskRow = (by + y) * w + bx;
    const pxRow = y * bw * 4;
    for (let x = 0; x < bw; x++) {
      if (selection.mask[maskRow + x] > 0) {
        const p = pxRow + x * 4;
        if (fillMode === 'white') {
          data[p] = 255;
          data[p + 1] = 255;
          data[p + 2] = 255;
          data[p + 3] = 255;
        } else {
          data[p] = 0;
          data[p + 1] = 0;
          data[p + 2] = 0;
          data[p + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(img, bx, by);
  return true;
};

export const applyLorekMaskToCanvas = (
  targetCanvas: HTMLCanvasElement,
  selection: LorekSelectionState
): boolean => {
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return false;
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  if (w !== selection.width || h !== selection.height) return false;

  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  const total = w * h;

  for (let i = 0; i < total; i++) {
    if (selection.mask[i] === 0) {
      const p = i * 4;
      data[p] = 0;
      data[p + 1] = 0;
      data[p + 2] = 0;
      data[p + 3] = 0;
    }
  }

  ctx.putImageData(img, 0, 0);
  return true;
};

export const createRectSelectionState = (
  width: number,
  height: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): LorekSelectionState | null => {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const left = Math.max(0, Math.min(safeW - 1, Math.floor(Math.min(x1, x2))));
  const top = Math.max(0, Math.min(safeH - 1, Math.floor(Math.min(y1, y2))));
  const right = Math.max(0, Math.min(safeW - 1, Math.ceil(Math.max(x1, x2))));
  const bottom = Math.max(0, Math.min(safeH - 1, Math.ceil(Math.max(y1, y2))));
  if (right - left < 3 || bottom - top < 3) return null;

  const mask = new Uint8Array(safeW * safeH);
  for (let y = top; y <= bottom; y++) {
    const row = y * safeW;
    mask.fill(1, row + left, row + right + 1);
  }
  return createSelectionFromMask(mask, safeW, safeH);
};

