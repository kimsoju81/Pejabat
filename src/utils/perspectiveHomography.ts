import { PerspectiveQuadCorners } from '../types/pejabat';

export interface Point2D {
  x: number;
  y: number;
}

export type HomographyMatrix3x3 = [
  number, number, number,
  number, number, number,
  number, number, number,
];

export const DEFAULT_PERSPECTIVE_CORNERS: PerspectiveQuadCorners = {
  tl: { x: 0, y: 0 },
  tr: { x: 1, y: 0 },
  bl: { x: 0, y: 1 },
  br: { x: 1, y: 1 },
};

export const clonePerspectiveCorners = (
  corners?: PerspectiveQuadCorners | null
): PerspectiveQuadCorners => {
  const src = corners || DEFAULT_PERSPECTIVE_CORNERS;
  return {
    tl: { x: src.tl.x, y: src.tl.y },
    tr: { x: src.tr.x, y: src.tr.y },
    bl: { x: src.bl.x, y: src.bl.y },
    br: { x: src.br.x, y: src.br.y },
  };
};

export const isIdentityPerspectiveCorners = (
  corners?: PerspectiveQuadCorners | null,
  eps = 0.0008
): boolean => {
  if (!corners) return true;
  return (
    Math.abs(corners.tl.x - 0) < eps &&
    Math.abs(corners.tl.y - 0) < eps &&
    Math.abs(corners.tr.x - 1) < eps &&
    Math.abs(corners.tr.y - 0) < eps &&
    Math.abs(corners.bl.x - 0) < eps &&
    Math.abs(corners.bl.y - 1) < eps &&
    Math.abs(corners.br.x - 1) < eps &&
    Math.abs(corners.br.y - 1) < eps
  );
};

const clampNum = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export const clampCornerPoint = (pt: Point2D): Point2D => ({
  x: clampNum(pt.x, -0.35, 1.35),
  y: clampNum(pt.y, -0.35, 1.35),
});

/**
 * Generates normalized 4-corner quad from the 3 Perspektif sliders:
 * - pv: Condong Menegak (-40..40)
 * - ph: Condong Melintang (-40..40)
 * - tiltDeg: Putaran Halus (-15..15)
 */
export const cornersFromPerspectiveSliders = (
  pv: number,
  ph: number,
  tiltDeg: number
): PerspectiveQuadCorners => {
  const vAmt = clampNum(pv / 40, -1, 1) * 0.24;
  const hAmt = clampNum(ph / 40, -1, 1) * 0.24;

  let tl: Point2D = { x: 0, y: 0 };
  let tr: Point2D = { x: 1, y: 0 };
  let bl: Point2D = { x: 0, y: 1 };
  let br: Point2D = { x: 1, y: 1 };

  if (vAmt > 0) {
    tl.x += vAmt;
    tr.x -= vAmt;
    tl.y += vAmt * 0.16;
    tr.y += vAmt * 0.16;
  } else if (vAmt < 0) {
    const a = -vAmt;
    bl.x += a;
    br.x -= a;
    bl.y -= a * 0.16;
    br.y -= a * 0.16;
  }

  if (hAmt > 0) {
    tr.y += hAmt;
    br.y -= hAmt;
    tr.x -= hAmt * 0.16;
    br.x -= hAmt * 0.16;
  } else if (hAmt < 0) {
    const a = -hAmt;
    tl.y += a;
    bl.y -= a;
    tl.x += a * 0.16;
    bl.x += a * 0.16;
  }

  if (Math.abs(tiltDeg) > 0.01) {
    const rad = (tiltDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const rotateAroundCenter = (pt: Point2D): Point2D => {
      const dx = pt.x - 0.5;
      const dy = pt.y - 0.5;
      return {
        x: 0.5 + dx * cos - dy * sin,
        y: 0.5 + dx * sin + dy * cos,
      };
    };
    tl = rotateAroundCenter(tl);
    tr = rotateAroundCenter(tr);
    bl = rotateAroundCenter(bl);
    br = rotateAroundCenter(br);
  }

  return { tl, tr, bl, br };
};

/**
 * Estimates slider values (Condong Menegak, Condong Melintang, Putaran Halus)
 * from manually dragged 4 corners for two-way UI synchronization.
 */
export const estimateSlidersFromCorners = (
  corners: PerspectiveQuadCorners
): { pv: number; ph: number; tilt: number } => {
  const dist = (a: Point2D, b: Point2D) => Math.hypot(b.x - a.x, b.y - a.y);

  const wTop = dist(corners.tl, corners.tr);
  const wBot = dist(corners.bl, corners.br);
  const hLeft = dist(corners.tl, corners.bl);
  const hRight = dist(corners.tr, corners.br);

  const ratioV = (wBot - wTop) / Math.max(wTop, wBot, 0.2);
  const ratioH = (hLeft - hRight) / Math.max(hLeft, hRight, 0.2);

  const pv = Math.round(clampNum((ratioV / 0.48) * 40, -40, 40));
  const ph = Math.round(clampNum((ratioH / 0.48) * 40, -40, 40));

  const topAngle = Math.atan2(
    corners.tr.y - corners.tl.y,
    corners.tr.x - corners.tl.x
  );
  const botAngle = Math.atan2(
    corners.br.y - corners.bl.y,
    corners.br.x - corners.bl.x
  );
  const leftAngle =
    Math.atan2(corners.bl.y - corners.tl.y, corners.bl.x - corners.tl.x) -
    Math.PI / 2;
  const rightAngle =
    Math.atan2(corners.br.y - corners.tr.y, corners.br.x - corners.tr.x) -
    Math.PI / 2;

  const avgDeg =
    (((topAngle + botAngle + leftAngle + rightAngle) / 4) * 180) / Math.PI;
  const tilt = clampNum(Math.round(avgDeg * 2) / 2, -15, 15);

  return { pv, ph, tilt };
};

/**
 * Combines existing manual corner adjustments with an incremental slider change
 * so manual dragging and slider fine-tuning blend seamlessly.
 */
export const applySliderDeltaToCorners = (
  currentCorners: PerspectiveQuadCorners,
  prevSliders: { pv: number; ph: number; tilt: number },
  nextSliders: { pv: number; ph: number; tilt: number }
): PerspectiveQuadCorners => {
  const prevPreset = cornersFromPerspectiveSliders(
    prevSliders.pv,
    prevSliders.ph,
    prevSliders.tilt
  );
  const nextPreset = cornersFromPerspectiveSliders(
    nextSliders.pv,
    nextSliders.ph,
    nextSliders.tilt
  );

  return {
    tl: clampCornerPoint({
      x: currentCorners.tl.x + (nextPreset.tl.x - prevPreset.tl.x),
      y: currentCorners.tl.y + (nextPreset.tl.y - prevPreset.tl.y),
    }),
    tr: clampCornerPoint({
      x: currentCorners.tr.x + (nextPreset.tr.x - prevPreset.tr.x),
      y: currentCorners.tr.y + (nextPreset.tr.y - prevPreset.tr.y),
    }),
    bl: clampCornerPoint({
      x: currentCorners.bl.x + (nextPreset.bl.x - prevPreset.bl.x),
      y: currentCorners.bl.y + (nextPreset.bl.y - prevPreset.bl.y),
    }),
    br: clampCornerPoint({
      x: currentCorners.br.x + (nextPreset.br.x - prevPreset.br.x),
      y: currentCorners.br.y + (nextPreset.br.y - prevPreset.br.y),
    }),
  };
};

/**
 * Solves 2D projective homography matrix H mapping 4 source points -> 4 destination points
 * using Gaussian elimination with partial pivoting (8x8 linear system).
 * Point order: [tl, tr, bl, br].
 */
export const solveHomography3x3 = (
  src: [Point2D, Point2D, Point2D, Point2D],
  dst: [Point2D, Point2D, Point2D, Point2D]
): HomographyMatrix3x3 | null => {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const x = src[i].x;
    const y = src[i].y;
    const u = dst[i].x;
    const v = dst[i].y;
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }

  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(A[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(A[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-9) return null;

    if (pivotRow !== col) {
      const tmp = A[col];
      A[col] = A[pivotRow];
      A[pivotRow] = tmp;
    }

    const pivot = A[col][col];
    for (let c = col; c <= n; c++) {
      A[col][c] /= pivot;
    }

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = A[r][col];
      if (Math.abs(factor) < 1e-12) continue;
      for (let c = col; c <= n; c++) {
        A[r][c] -= factor * A[col][c];
      }
    }
  }

  return [
    A[0][8], A[1][8], A[2][8],
    A[3][8], A[4][8], A[5][8],
    A[6][8], A[7][8], 1,
  ];
};

export const projectPointWithHomography = (
  H: HomographyMatrix3x3,
  x: number,
  y: number
): Point2D | null => {
  const denom = H[6] * x + H[7] * y + H[8];
  if (Math.abs(denom) < 1e-6) return null;
  return {
    x: (H[0] * x + H[1] * y + H[2]) / denom,
    y: (H[3] * x + H[4] * y + H[5]) / denom,
  };
};

export const computeCssMatrix3dFromCorners = (
  corners: PerspectiveQuadCorners,
  widthPx: number,
  heightPx: number
): string | null => {
  const w = Math.max(1, widthPx);
  const h = Math.max(1, heightPx);
  const H = solveHomography3x3(
    [
      { x: 0, y: 0 },
      { x: w, y: 0 },
      { x: 0, y: h },
      { x: w, y: h },
    ],
    [
      { x: corners.tl.x * w, y: corners.tl.y * h },
      { x: corners.tr.x * w, y: corners.tr.y * h },
      { x: corners.bl.x * w, y: corners.bl.y * h },
      { x: corners.br.x * w, y: corners.br.y * h },
    ]
  );
  if (!H) return null;
  const f = (n: number) => (Number.isFinite(n) ? n.toFixed(6) : '0');
  return `matrix3d(${f(H[0])}, ${f(H[3])}, 0, ${f(H[6])}, ${f(H[1])}, ${f(H[4])}, 0, ${f(H[7])}, 0, 0, 1, 0, ${f(H[2])}, ${f(H[5])}, 0, 1)`;
};

const drawTexturedTriangle = (
  ctx: CanvasRenderingContext2D,
  srcCanvas: HTMLCanvasElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
) => {
  const denom = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0);
  if (Math.abs(denom) < 1e-5) return;

  // Slightly expand destination triangle outward from centroid to prevent hairline sub-pixel seams
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const pad = (x: number, y: number): [number, number] => {
    const vx = x - cx;
    const vy = y - cy;
    const len = Math.hypot(vx, vy) || 1;
    return [x + (vx / len) * 0.45, y + (vy / len) * 0.45];
  };
  const [pdx0, pdy0] = pad(dx0, dy0);
  const [pdx1, pdy1] = pad(dx1, dy1);
  const [pdx2, pdy2] = pad(dx2, dy2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pdx0, pdy0);
  ctx.lineTo(pdx1, pdy1);
  ctx.lineTo(pdx2, pdy2);
  ctx.closePath();
  ctx.clip();

  const a = ((dx1 - dx0) * (sy2 - sy0) - (dx2 - dx0) * (sy1 - sy0)) / denom;
  const b = ((dy1 - dy0) * (sy2 - sy0) - (dy2 - dy0) * (sy1 - sy0)) / denom;
  const c = ((sx1 - sx0) * (dx2 - dx0) - (sx2 - sx0) * (dx1 - dx0)) / denom;
  const d = ((sx1 - sx0) * (dy2 - dy0) - (sx2 - sx0) * (dy1 - dy0)) / denom;
  const e = dx0 - a * sx0 - c * sy0;
  const f = dy0 - b * sx0 - d * sy0;

  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(srcCanvas, 0, 0);
  ctx.restore();
};

/**
 * Fast 60fps <canvas> grid sub-division renderer using projective homography points.
 * Ideal for real-time dragging previews on ChromeOS 103 & mobile devices.
 */
export const drawPerspectiveMeshPreview = (
  ctx: CanvasRenderingContext2D,
  srcCanvas: HTMLCanvasElement,
  dstCornersPx: [Point2D, Point2D, Point2D, Point2D],
  gridDiv = 10
) => {
  const sw = Math.max(1, srcCanvas.width);
  const sh = Math.max(1, srcCanvas.height);
  const [tl, tr, bl, br] = dstCornersPx;

  const H = solveHomography3x3(
    [
      { x: 0, y: 0 },
      { x: sw, y: 0 },
      { x: 0, y: sh },
      { x: sw, y: sh },
    ],
    dstCornersPx
  );

  // Validate homography doesn't flip/explode inside [0..1]
  let useHomography = Boolean(H);
  if (H) {
    const centerCheck = projectPointWithHomography(H, sw * 0.5, sh * 0.5);
    if (
      !centerCheck ||
      !Number.isFinite(centerCheck.x) ||
      !Number.isFinite(centerCheck.y) ||
      Math.abs(centerCheck.x) > sw * 6 ||
      Math.abs(centerCheck.y) > sh * 6
    ) {
      useHomography = false;
    }
  }

  const evalPoint = (u: number, v: number): Point2D => {
    if (useHomography && H) {
      const p = projectPointWithHomography(H, u * sw, v * sh);
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        return p;
      }
    }
    const omt = 1 - u;
    const oms = 1 - v;
    return {
      x: omt * oms * tl.x + u * oms * tr.x + omt * v * bl.x + u * v * br.x,
      y: omt * oms * tl.y + u * oms * tr.y + omt * v * bl.y + u * v * br.y,
    };
  };

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  for (let row = 0; row < gridDiv; row++) {
    const v0 = row / gridDiv;
    const v1 = (row + 1) / gridDiv;
    const sy0 = v0 * sh;
    const sy1 = v1 * sh;

    for (let col = 0; col < gridDiv; col++) {
      const u0 = col / gridDiv;
      const u1 = (col + 1) / gridDiv;
      const sx0 = u0 * sw;
      const sx1 = u1 * sw;

      const p00 = evalPoint(u0, v0);
      const p10 = evalPoint(u1, v0);
      const p01 = evalPoint(u0, v1);
      const p11 = evalPoint(u1, v1);

      drawTexturedTriangle(
        ctx,
        srcCanvas,
        sx0, sy0, sx1, sy0, sx1, sy1,
        p00.x, p00.y, p10.x, p10.y, p11.x, p11.y
      );
      drawTexturedTriangle(
        ctx,
        srcCanvas,
        sx0, sy0, sx1, sy1, sx0, sy1,
        p00.x, p00.y, p11.x, p11.y, p01.x, p01.y
      );
    }
  }
};

/**
 * High-precision pixel-level inverse homography warp with bilinear interpolation
 * and smooth edge anti-aliasing. Falls back to subdivided mesh if quad is singular.
 */
export const warpCanvasByPerspectiveCorners = (
  srcCanvas: HTMLCanvasElement,
  dstCanvas: HTMLCanvasElement,
  corners: PerspectiveQuadCorners,
  customDstCornersPx?: [Point2D, Point2D, Point2D, Point2D]
) => {
  const sw = Math.max(1, srcCanvas.width);
  const sh = Math.max(1, srcCanvas.height);
  const dw = Math.max(1, dstCanvas.width);
  const dh = Math.max(1, dstCanvas.height);

  const dstCtx = dstCanvas.getContext('2d');
  const srcCtx = srcCanvas.getContext('2d');
  if (!dstCtx || !srcCtx) return;

  dstCtx.clearRect(0, 0, dw, dh);

  const dstQuad: [Point2D, Point2D, Point2D, Point2D] = customDstCornersPx || [
    { x: corners.tl.x * dw, y: corners.tl.y * dh },
    { x: corners.tr.x * dw, y: corners.tr.y * dh },
    { x: corners.bl.x * dw, y: corners.bl.y * dh },
    { x: corners.br.x * dw, y: corners.br.y * dh },
  ];

  // Solve inverse homography: destination pixel -> source pixel
  const Hinv = solveHomography3x3(dstQuad, [
    { x: 0, y: 0 },
    { x: sw, y: 0 },
    { x: 0, y: sh },
    { x: sw, y: sh },
  ]);

  if (!Hinv) {
    drawPerspectiveMeshPreview(dstCtx, srcCanvas, dstQuad, 12);
    return;
  }

  let srcImg: ImageData;
  try {
    srcImg = srcCtx.getImageData(0, 0, sw, sh);
  } catch {
    drawPerspectiveMeshPreview(dstCtx, srcCanvas, dstQuad, 12);
    return;
  }

  const dstImg = dstCtx.createImageData(dw, dh);
  const src = srcImg.data;
  const dst = dstImg.data;

  const minX = Math.max(
    0,
    Math.floor(Math.min(dstQuad[0].x, dstQuad[1].x, dstQuad[2].x, dstQuad[3].x)) - 1
  );
  const maxX = Math.min(
    dw - 1,
    Math.ceil(Math.max(dstQuad[0].x, dstQuad[1].x, dstQuad[2].x, dstQuad[3].x)) + 1
  );
  const minY = Math.max(
    0,
    Math.floor(Math.min(dstQuad[0].y, dstQuad[1].y, dstQuad[2].y, dstQuad[3].y)) - 1
  );
  const maxY = Math.min(
    dh - 1,
    Math.ceil(Math.max(dstQuad[0].y, dstQuad[1].y, dstQuad[2].y, dstQuad[3].y)) + 1
  );

  const [h0, h1, h2, h3, h4, h5, h6, h7] = Hinv;

  for (let y = minY; y <= maxY; y++) {
    const py = y + 0.5;
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5;
      const denom = h6 * px + h7 * py + 1;
      if (Math.abs(denom) < 1e-6) continue;

      const sx = (h0 * px + h1 * py + h2) / denom - 0.5;
      const sy = (h3 * px + h4 * py + h5) / denom - 0.5;

      if (sx < -0.75 || sx > sw - 0.25 || sy < -0.75 || sy > sh - 0.25) {
        continue;
      }

      // Smooth anti-aliased edge coverage
      const edgeCov = Math.min(
        1,
        Math.max(0, sx + 0.75),
        Math.max(0, sw - 0.25 - sx),
        Math.max(0, sy + 0.75),
        Math.max(0, sh - 0.25 - sy)
      );
      if (edgeCov <= 0) continue;

      const cx = clampNum(sx, 0, sw - 1);
      const cy = clampNum(sy, 0, sh - 1);
      const x0 = Math.floor(cx);
      const y0 = Math.floor(cy);
      const x1 = Math.min(sw - 1, x0 + 1);
      const y1 = Math.min(sh - 1, y0 + 1);
      const fx = cx - x0;
      const fy = cy - y0;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const i00 = (y0 * sw + x0) * 4;
      const i10 = (y0 * sw + x1) * 4;
      const i01 = (y1 * sw + x0) * 4;
      const i11 = (y1 * sw + x1) * 4;

      const outIdx = (y * dw + x) * 4;
      dst[outIdx] = Math.round(
        src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11
      );
      dst[outIdx + 1] = Math.round(
        src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11
      );
      dst[outIdx + 2] = Math.round(
        src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11
      );
      const alpha =
        src[i00 + 3] * w00 +
        src[i10 + 3] * w10 +
        src[i01 + 3] * w01 +
        src[i11 + 3] * w11;
      dst[outIdx + 3] = Math.round(alpha * edgeCov);
    }
  }

  dstCtx.putImageData(dstImg, 0, 0);
};
