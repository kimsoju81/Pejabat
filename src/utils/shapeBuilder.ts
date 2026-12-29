export type ShapeBuilderMode = 'merge' | 'subtract';
export type ShapeBuilderFillMode = 'solid' | 'outline';

export interface ShapeBuilderSourceInput {
  key: string;
  name: string;
  color: string;
  /** Canvas sized to the full document canvas (canvasW x canvasH) with transparent background */
  canvas: HTMLCanvasElement;
}

export interface ShapeBuilderRegion {
  id: number;
  sig: number;
  isOverlap: boolean;
  pixelCount: number;
  color: string;
  rgb: { r: number; g: number; b: number };
  centroidX: number;
  centroidY: number;
  state: 'keep' | 'merge' | 'remove';
  mergeGroupId: number | null;
}

export interface ShapeBuilderSessionData {
  canvasW: number;
  canvasH: number;
  unionRect: { x: number; y: number; w: number; h: number };
  workW: number;
  workH: number;
  regionMap: Int32Array;
  sigMap: Uint32Array;
  coverageAlpha: Uint8Array;
  sourceAlphas: Uint8Array[];
  sourceColors: Array<{ r: number; g: number; b: number }>;
  sourceKeys: string[];
  sourceNames: string[];
  regions: ShapeBuilderRegion[];
  nextMergeGroupId: number;
}

const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const clean = (hex || '#7C3AED').trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 124, g: 58, b: 237 };
};

const rgbToHex = (r: number, g: number, b: number): string => {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

const scanTightBounds = (
  canvas: HTMLCanvasElement
): { minX: number; minY: number; maxX: number; maxY: number } | null => {
  const w = canvas.width;
  const h = canvas.height;
  if (w <= 0 || h <= 0) return null;
  const maxScan = 320;
  const scale = Math.min(1, maxScan / Math.max(w, h));
  const sw = Math.max(1, Math.round(w * scale));
  const sh = Math.max(1, Math.round(h * scale));
  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const ctx = tmp.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(canvas, 0, 0, sw, sh);
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  try {
    const data = ctx.getImageData(0, 0, sw, sh).data;
    for (let y = 0; y < sh; y++) {
      const row = y * sw * 4;
      for (let x = 0; x < sw; x++) {
        if (data[row + x * 4 + 3] > 16) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  } catch {
    return null;
  } finally {
    tmp.width = 0;
    tmp.height = 0;
  }
  if (maxX < minX || maxY < minY) return null;
  const invX = w / sw;
  const invY = h / sh;
  return {
    minX: Math.max(0, Math.floor(minX * invX) - 2),
    minY: Math.max(0, Math.floor(minY * invY) - 2),
    maxX: Math.min(w, Math.ceil((maxX + 1) * invX) + 2),
    maxY: Math.min(h, Math.ceil((maxY + 1) * invY) + 2),
  };
};

/**
 * Checks whether two source canvases' tight bounding boxes overlap (used for auto-detect).
 */
export function doShapeSourcesOverlap(
  sources: ShapeBuilderSourceInput[]
): string[] {
  const withBounds = sources
    .map((s) => ({ key: s.key, bbox: scanTightBounds(s.canvas) }))
    .filter(
      (
        item
      ): item is {
        key: string;
        bbox: { minX: number; minY: number; maxX: number; maxY: number };
      } => item.bbox !== null
    );

  if (withBounds.length < 2) {
    return withBounds.map((i) => i.key);
  }

  const overlapping = new Set<string>();
  for (let i = 0; i < withBounds.length; i++) {
    for (let j = i + 1; j < withBounds.length; j++) {
      const a = withBounds[i].bbox;
      const b = withBounds[j].bbox;
      const intersects =
        a.minX < b.maxX &&
        a.maxX > b.minX &&
        a.minY < b.maxY &&
        a.maxY > b.minY;
      if (intersects) {
        overlapping.add(withBounds[i].key);
        overlapping.add(withBounds[j].key);
      }
    }
  }
  return overlapping.size >= 2
    ? Array.from(overlapping)
    : withBounds.map((i) => i.key);
}

/**
 * Builds an interactive planar bitmask region decomposition across selected overlapping shapes.
 * Supports 2+ circles (crescent), 3+ circles (center hole), and ring + triangle (open keyhole).
 */
export function buildShapeBuilderSession(
  sources: ShapeBuilderSourceInput[],
  canvasW: number,
  canvasH: number
): ShapeBuilderSessionData | null {
  const limited = sources.slice(0, 12);
  if (limited.length === 0) return null;

  let uMinX = canvasW;
  let uMinY = canvasH;
  let uMaxX = -1;
  let uMaxY = -1;
  const validSources: ShapeBuilderSourceInput[] = [];

  for (const s of limited) {
    const b = scanTightBounds(s.canvas);
    if (!b) continue;
    validSources.push(s);
    if (b.minX < uMinX) uMinX = b.minX;
    if (b.minY < uMinY) uMinY = b.minY;
    if (b.maxX > uMaxX) uMaxX = b.maxX;
    if (b.maxY > uMaxY) uMaxY = b.maxY;
  }

  if (validSources.length === 0 || uMaxX <= uMinX || uMaxY <= uMinY) {
    return null;
  }

  const pad = 10;
  const ux = Math.max(0, Math.floor(uMinX - pad));
  const uy = Math.max(0, Math.floor(uMinY - pad));
  const uw = Math.min(canvasW - ux, Math.ceil(uMaxX - uMinX + pad * 2));
  const uh = Math.min(canvasH - uy, Math.ceil(uMaxY - uMinY + pad * 2));
  if (uw <= 1 || uh <= 1) return null;

  const maxWork = 420;
  const workScale = Math.min(1, maxWork / Math.max(uw, uh));
  const workW = Math.max(2, Math.round(uw * workScale));
  const workH = Math.max(2, Math.round(uh * workScale));
  const total = workW * workH;

  const sourceAlphas: Uint8Array[] = [];
  const sourceColors: Array<{ r: number; g: number; b: number }> = [];
  const coverageAlpha = new Uint8Array(total);
  const sigMap = new Uint32Array(total);

  const tmp = document.createElement('canvas');
  tmp.width = workW;
  tmp.height = workH;
  const tCtx = tmp.getContext('2d');
  if (!tCtx) return null;

  for (let i = 0; i < validSources.length; i++) {
    const src = validSources[i];
    tCtx.clearRect(0, 0, workW, workH);
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = 'high';
    tCtx.drawImage(src.canvas, ux, uy, uw, uh, 0, 0, workW, workH);

    const alphaArr = new Uint8Array(total);
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let colorCnt = 0;
    const bit = 1 << i;

    try {
      const data = tCtx.getImageData(0, 0, workW, workH).data;
      for (let p = 0; p < total; p++) {
        const off = p * 4;
        const a = data[off + 3];
        alphaArr[p] = a;
        if (a > coverageAlpha[p]) {
          coverageAlpha[p] = a;
        }
        if (a >= 92) {
          sigMap[p] |= bit;
          if (a >= 180) {
            sumR += data[off];
            sumG += data[off + 1];
            sumB += data[off + 2];
            colorCnt += 1;
          }
        }
      }
    } catch {
      // ignore read failure
    }

    sourceAlphas.push(alphaArr);
    sourceColors.push(
      colorCnt > 0
        ? {
            r: Math.round(sumR / colorCnt),
            g: Math.round(sumG / colorCnt),
            b: Math.round(sumB / colorCnt),
          }
        : hexToRgb(src.color)
    );
  }
  tmp.width = 0;
  tmp.height = 0;

  // Iterative 4-connected Component Labeling on exact bitmask signature
  const regionMap = new Int32Array(total);
  regionMap.fill(-1);
  const stack = new Int32Array(total);
  const regions: ShapeBuilderRegion[] = [];
  const minRegionPixels = Math.max(10, Math.round(total * 0.00018));

  for (let startP = 0; startP < total; startP++) {
    const sig = sigMap[startP];
    if (sig === 0 || regionMap[startP] !== -1) continue;

    const tempId = regions.length;
    let sp = 0;
    stack[sp++] = startP;
    regionMap[startP] = tempId;
    let count = 0;
    let sumX = 0;
    let sumY = 0;

    while (sp > 0) {
      const p = stack[--sp];
      const y = Math.floor(p / workW);
      const x = p - y * workW;
      count += 1;
      sumX += x;
      sumY += y;

      if (x > 0) {
        const n = p - 1;
        if (regionMap[n] === -1 && sigMap[n] === sig) {
          regionMap[n] = tempId;
          stack[sp++] = n;
        }
      }
      if (x + 1 < workW) {
        const n = p + 1;
        if (regionMap[n] === -1 && sigMap[n] === sig) {
          regionMap[n] = tempId;
          stack[sp++] = n;
        }
      }
      if (y > 0) {
        const n = p - workW;
        if (regionMap[n] === -1 && sigMap[n] === sig) {
          regionMap[n] = tempId;
          stack[sp++] = n;
        }
      }
      if (y + 1 < workH) {
        const n = p + workW;
        if (regionMap[n] === -1 && sigMap[n] === sig) {
          regionMap[n] = tempId;
          stack[sp++] = n;
        }
      }
    }

    if (count < minRegionPixels) {
      // Absorb tiny anti-aliased corner specks back into empty/boundary
      // (leave as -1 so they don't clutter clickable regions)
      for (let q = 0; q < total; q++) {
        if (regionMap[q] === tempId) {
          regionMap[q] = -1;
        }
      }
      continue;
    }

    // Compute representative blended color across covering layers
    let rAcc = 0;
    let gAcc = 0;
    let bAcc = 0;
    let cCnt = 0;
    for (let i = 0; i < validSources.length; i++) {
      if ((sig & (1 << i)) !== 0) {
        rAcc += sourceColors[i].r;
        gAcc += sourceColors[i].g;
        bAcc += sourceColors[i].b;
        cCnt += 1;
      }
    }
    const rgb =
      cCnt > 0
        ? {
            r: Math.round(rAcc / cCnt),
            g: Math.round(gAcc / cCnt),
            b: Math.round(bAcc / cCnt),
          }
        : { r: 124, g: 58, b: 237 };

    const isOverlap = (sig & (sig - 1)) !== 0;
    regions.push({
      id: tempId,
      sig,
      isOverlap,
      pixelCount: count,
      color: rgbToHex(rgb.r, rgb.g, rgb.b),
      rgb,
      centroidX: sumX / count,
      centroidY: sumY / count,
      state: 'keep',
      mergeGroupId: null,
    });
  }

  if (regions.length === 0) return null;

  return {
    canvasW,
    canvasH,
    unionRect: { x: ux, y: uy, w: uw, h: uh },
    workW,
    workH,
    regionMap,
    sigMap,
    coverageAlpha,
    sourceAlphas,
    sourceColors,
    sourceKeys: validSources.map((s) => s.key),
    sourceNames: validSources.map((s) => s.name),
    regions,
    nextMergeGroupId: 1,
  };
}

/**
 * Looks up the regionId at a document canvas coordinate (pt.x, pt.y).
 */
export function pickRegionAtCanvasPoint(
  session: ShapeBuilderSessionData,
  canvasX: number,
  canvasY: number
): number {
  const { unionRect, workW, workH, regionMap } = session;
  const rx = ((canvasX - unionRect.x) / Math.max(1, unionRect.w)) * workW;
  const ry = ((canvasY - unionRect.y) / Math.max(1, unionRect.h)) * workH;
  const ix = Math.floor(rx);
  const iy = Math.floor(ry);
  if (ix < 0 || ix >= workW || iy < 0 || iy >= workH) return -1;
  return regionMap[iy * workW + ix];
}

/**
 * Applies a Merge ("Gabung") operation uniting the specified region IDs into one seamless group.
 */
export function mergeRegionsInSession(
  session: ShapeBuilderSessionData,
  regionIds: number[]
): ShapeBuilderSessionData {
  const uniqueIds = Array.from(new Set(regionIds)).filter((id) =>
    session.regions.some((r) => r.id === id)
  );
  if (uniqueIds.length === 0) return session;

  // Inherit an existing merge group if any swept region already belongs to one
  let targetGroupId = session.nextMergeGroupId;
  let usedNewGroup = true;
  const existingGroups = new Set<number>();
  for (const r of session.regions) {
    if (uniqueIds.includes(r.id) && r.mergeGroupId !== null) {
      existingGroups.add(r.mergeGroupId);
    }
  }
  if (existingGroups.size > 0) {
    targetGroupId = Math.min(...Array.from(existingGroups));
    usedNewGroup = false;
  }

  // Pick dominant color from the largest non-removed region in the merge set
  const dominant = session.regions
    .filter((r) => uniqueIds.includes(r.id) || (r.mergeGroupId !== null && existingGroups.has(r.mergeGroupId)))
    .sort((a, b) => b.pixelCount - a.pixelCount)[0];
  const mergedColor = dominant?.color || '#7C3AED';
  const mergedRgb = dominant?.rgb || { r: 124, g: 58, b: 237 };

  const nextRegions = session.regions.map((r) => {
    const matches =
      uniqueIds.includes(r.id) ||
      (r.mergeGroupId !== null && existingGroups.has(r.mergeGroupId));
    if (!matches) return r;
    return {
      ...r,
      state: 'merge' as const,
      mergeGroupId: targetGroupId,
      color: mergedColor,
      rgb: mergedRgb,
    };
  });

  return {
    ...session,
    regions: nextRegions,
    nextMergeGroupId: usedNewGroup ? targetGroupId + 1 : session.nextMergeGroupId,
  };
}

/**
 * Applies a Subtract ("Tolak") operation marking the specified region IDs removed.
 */
export function subtractRegionsInSession(
  session: ShapeBuilderSessionData,
  regionIds: number[]
): ShapeBuilderSessionData {
  if (regionIds.length === 0) return session;
  const removeSet = new Set(regionIds);
  const nextRegions = session.regions.map((r) =>
    removeSet.has(r.id)
      ? { ...r, state: 'remove' as const, mergeGroupId: null }
      : r
  );
  return {
    ...session,
    regions: nextRegions,
  };
}

/**
 * Renders interactive preview & dotted/hatched highlight overlay onto an overlay canvas
 * sized identically to `session.workW x session.workH` (displayed over `unionRect`).
 */
export function renderShapeBuilderOverlayCanvas(
  targetCanvas: HTMLCanvasElement,
  session: ShapeBuilderSessionData,
  mode: ShapeBuilderMode,
  activeHighlightIds: number[]
): void {
  const { workW, workH, regionMap, coverageAlpha, regions } = session;
  if (targetCanvas.width !== workW || targetCanvas.height !== workH) {
    targetCanvas.width = workW;
    targetCanvas.height = workH;
  }
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  const regionById = new Map<number, ShapeBuilderRegion>();
  for (const r of regions) regionById.set(r.id, r);
  const highlightSet = new Set(activeHighlightIds);

  const img = ctx.createImageData(workW, workH);
  const d = img.data;

  const isSameVisualGroup = (aId: number, bId: number): boolean => {
    if (aId === bId) return true;
    const ra = regionById.get(aId);
    const rb = regionById.get(bId);
    if (!ra || !rb) return false;
    if (ra.state === 'remove' && rb.state === 'remove') return true;
    if (
      ra.mergeGroupId !== null &&
      rb.mergeGroupId !== null &&
      ra.mergeGroupId === rb.mergeGroupId
    ) {
      return true;
    }
    return false;
  };

  for (let y = 0; y < workH; y++) {
    const rowOff = y * workW;
    for (let x = 0; x < workW; x++) {
      const p = rowOff + x;
      const off = p * 4;
      const rid = regionMap[p];
      if (rid === -1) continue;
      const r = regionById.get(rid);
      if (!r) continue;

      const isActive = highlightSet.has(rid);
      const isRemoved = r.state === 'remove';

      // Subtle contour detection between distinct active regions
      let isBorder = false;
      if (x > 0 && !isSameVisualGroup(rid, regionMap[p - 1])) isBorder = true;
      else if (x + 1 < workW && !isSameVisualGroup(rid, regionMap[p + 1])) isBorder = true;
      else if (y > 0 && !isSameVisualGroup(rid, regionMap[p - workW])) isBorder = true;
      else if (y + 1 < workH && !isSameVisualGroup(rid, regionMap[p + workW])) isBorder = true;

      if (isRemoved) {
        if (isActive && mode === 'merge') {
          // Allow restoring removed region in Gabung mode
          const stripe = (x + y) % 8 < 3;
          d[off] = 16;
          d[off + 1] = 185;
          d[off + 2] = 129;
          d[off + 3] = isBorder ? 220 : stripe ? 150 : 65;
        } else if (isBorder) {
          d[off] = 239;
          d[off + 1] = 68;
          d[off + 2] = 68;
          d[off + 3] = ((x + y) % 6 < 3) ? 165 : 0;
        }
        continue;
      }

      const cov = coverageAlpha[p];
      const baseAlpha = cov > 0 ? Math.min(245, Math.round(cov * 0.92)) : 220;

      if (isActive) {
        if (mode === 'subtract') {
          // Soft coral-red cross-hatch highlight for Subtract/Delete
          const hatch = (x + y) % 7 < 3 || Math.abs(x - y) % 14 === 0;
          d[off] = hatch ? 239 : 254;
          d[off + 1] = hatch ? 68 : 202;
          d[off + 2] = hatch ? 68 : 202;
          d[off + 3] = isBorder ? 255 : hatch ? 215 : 155;
        } else {
          // Crisp emerald/purple hatch highlight for Merge/Union
          const hatch = (x + y) % 8 < 3;
          d[off] = hatch ? 16 : 147;
          d[off + 1] = hatch ? 185 : 51;
          d[off + 2] = hatch ? 129 : 234;
          d[off + 3] = isBorder ? 255 : hatch ? 210 : 145;
        }
        continue;
      }

      if (isBorder) {
        // Sharp purple boundary between regions so every intersection piece is clear
        d[off] = 88;
        d[off + 1] = 28;
        d[off + 2] = 135;
        d[off + 3] = 225;
        continue;
      }

      // Subtle dotted overlay on overlap regions so intersections are visually unmistakable
      const isDot = r.isOverlap && x % 6 === 2 && y % 6 === 2;
      if (isDot) {
        d[off] = 255;
        d[off + 1] = 255;
        d[off + 2] = 255;
        d[off + 3] = 210;
      } else if (r.state === 'merge') {
        // Gentle emerald sheen tint on merged shapes
        d[off] = Math.round(r.rgb.r * 0.72 + 124 * 0.28);
        d[off + 1] = Math.round(r.rgb.g * 0.72 + 58 * 0.28);
        d[off + 2] = Math.round(r.rgb.b * 0.72 + 237 * 0.28);
        d[off + 3] = Math.min(255, baseAlpha + 12);
      } else {
        d[off] = r.rgb.r;
        d[off + 1] = r.rgb.g;
        d[off + 2] = r.rgb.b;
        d[off + 3] = baseAlpha;
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}

/**
 * Generates the final clean, high-resolution, anti-aliased shape PNG from the session.
 * Evaluates exact high-res source alphas so circle arcs & keyhole cuts stay silky smooth.
 */
export function exportShapeBuilderResult(
  session: ShapeBuilderSessionData,
  highResSources: ShapeBuilderSourceInput[],
  preferredColorHex?: string
): {
  dataUrl: string;
  canvasX: number;
  canvasY: number;
  canvasW: number;
  canvasH: number;
  naturalW: number;
  naturalH: number;
  color: string;
} | null {
  const keptRegions = session.regions.filter((r) => r.state !== 'remove');
  if (keptRegions.length === 0) return null;

  const { unionRect, workW, workH, regionMap } = session;
  const maxOut = 1024;
  const outScale = Math.min(
    Math.max(1, 2.0),
    maxOut / Math.max(unionRect.w, unionRect.h)
  );
  const outW = Math.max(2, Math.round(unionRect.w * outScale));
  const outH = Math.max(2, Math.round(unionRect.h * outScale));
  const total = outW * outH;

  // Map ordered source alphas at high resolution (matching session.sourceKeys order)
  const orderedSrcs = session.sourceKeys
    .map((k) => highResSources.find((s) => s.key === k))
    .filter((s): s is ShapeBuilderSourceInput => Boolean(s));

  const hiAlphas: Float32Array[] = [];
  const tmp = document.createElement('canvas');
  tmp.width = outW;
  tmp.height = outH;
  const tCtx = tmp.getContext('2d');
  if (!tCtx) return null;

  for (const src of orderedSrcs) {
    tCtx.clearRect(0, 0, outW, outH);
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = 'high';
    tCtx.drawImage(
      src.canvas,
      unionRect.x,
      unionRect.y,
      unionRect.w,
      unionRect.h,
      0,
      0,
      outW,
      outH
    );
    const alphaF = new Float32Array(total);
    try {
      const data = tCtx.getImageData(0, 0, outW, outH).data;
      for (let p = 0; p < total; p++) {
        alphaF[p] = data[p * 4 + 3] / 255;
      }
    } catch {
      // ignore
    }
    hiAlphas.push(alphaF);
  }
  tmp.width = 0;
  tmp.height = 0;

  const keptById = new Map<number, ShapeBuilderRegion>();
  const keptSigs = new Set<number>();
  const removedSigs = new Set<number>();
  for (const r of session.regions) {
    if (r.state === 'remove') {
      removedSigs.add(r.sig);
    } else {
      keptById.set(r.id, r);
      keptSigs.add(r.sig);
    }
  }

  // Dominant color fallback if preferredColorHex is not given
  const largestKept = [...keptRegions].sort((a, b) => b.pixelCount - a.pixelCount)[0];
  const fillRgb = preferredColorHex
    ? hexToRgb(preferredColorHex)
    : largestKept?.rgb || { r: 124, g: 58, b: 237 };

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const outImg = outCtx.createImageData(outW, outH);
  const od = outImg.data;
  const nSrc = hiAlphas.length;

  let tMinX = outW;
  let tMinY = outH;
  let tMaxX = -1;
  let tMaxY = -1;

  for (let y = 0; y < outH; y++) {
    const wy = Math.min(workH - 1, Math.floor((y / outH) * workH));
    for (let x = 0; x < outW; x++) {
      const p = y * outW + x;
      const wx = Math.min(workW - 1, Math.floor((x / outW) * workW));
      const rid = regionMap[wy * workW + wx];

      // Exact analytic anti-aliased boolean alpha for kept signatures!
      // When every component of a signature is kept or every component is removed (e.g. crescent, 3-circle center hole, open ring),
      // compute silky-smooth curve coverage directly from high-res source alphas!
      let outAlpha = 0;
      let paintRgb = fillRgb;

      // Sum exact probability-like coverage across kept signatures without internal seams
      let keptSum = 0;
      let anyAmbiguous = false;
      for (const sig of keptSigs) {
        if (removedSigs.has(sig)) {
          anyAmbiguous = true;
          break;
        }
        let cov = 1;
        for (let i = 0; i < nSrc; i++) {
          const a = hiAlphas[i][p];
          cov *= (sig & (1 << i)) !== 0 ? a : 1 - a;
          if (cov <= 0.002) break;
        }
        keptSum += cov;
      }

      if (!anyAmbiguous) {
        outAlpha = Math.max(0, Math.min(1, keptSum));
        if (rid !== -1) {
          const rObj = keptById.get(rid);
          if (rObj) paintRgb = preferredColorHex ? fillRgb : rObj.rgb;
        }
      } else {
        // Fallback for split disconnected regions sharing identical signature
        const rObj = rid !== -1 ? keptById.get(rid) : undefined;
        if (rObj) {
          let cov = 1;
          for (let i = 0; i < nSrc; i++) {
            const a = hiAlphas[i][p];
            cov *= (rObj.sig & (1 << i)) !== 0 ? a : 1 - a;
          }
          outAlpha = Math.max(0, Math.min(1, cov));
          paintRgb = preferredColorHex ? fillRgb : rObj.rgb;
        }
      }

      if (outAlpha > 0.01) {
        const off = p * 4;
        od[off] = paintRgb.r;
        od[off + 1] = paintRgb.g;
        od[off + 2] = paintRgb.b;
        od[off + 3] = Math.round(outAlpha * 255);
        if (x < tMinX) tMinX = x;
        if (x > tMaxX) tMaxX = x;
        if (y < tMinY) tMinY = y;
        if (y > tMaxY) tMaxY = y;
      }
    }
  }

  outCtx.putImageData(outImg, 0, 0);

  if (tMaxX < tMinX || tMaxY < tMinY) {
    outCanvas.width = 0;
    outCanvas.height = 0;
    return null;
  }

  const trimPad = 4;
  const cx = Math.max(0, tMinX - trimPad);
  const cy = Math.max(0, tMinY - trimPad);
  const cw = Math.min(outW - cx, tMaxX - tMinX + 1 + trimPad * 2);
  const ch = Math.min(outH - cy, tMaxY - tMinY + 1 + trimPad * 2);

  const trimCanvas = document.createElement('canvas');
  trimCanvas.width = cw;
  trimCanvas.height = ch;
  const trimCtx = trimCanvas.getContext('2d');
  if (!trimCtx) {
    outCanvas.width = 0;
    outCanvas.height = 0;
    return null;
  }
  trimCtx.drawImage(outCanvas, cx, cy, cw, ch, 0, 0, cw, ch);
  const dataUrl = trimCanvas.toDataURL('image/png');

  outCanvas.width = 0;
  outCanvas.height = 0;
  trimCanvas.width = 0;
  trimCanvas.height = 0;

  return {
    dataUrl,
    canvasX: unionRect.x + cx / outScale,
    canvasY: unionRect.y + cy / outScale,
    canvasW: cw / outScale,
    canvasH: ch / outScale,
    naturalW: cw,
    naturalH: ch,
    color: rgbToHex(fillRgb.r, fillRgb.g, fillRgb.b),
  };
}

export interface ShapeBuilderExportedComponent {
  dataUrl: string;
  canvasX: number;
  canvasY: number;
  canvasW: number;
  canvasH: number;
  naturalW: number;
  naturalH: number;
  color: string;
  isMerged: boolean;
}

/**
 * Lightweight clone of mutable session region states for step-by-step Undo inside Bina Bentuk.
 */
export function cloneShapeBuilderSessionState(
  session: ShapeBuilderSessionData
): ShapeBuilderSessionData {
  return {
    ...session,
    regions: session.regions.map((r) => ({ ...r, rgb: { ...r.rgb } })),
  };
}

/**
 * Counts remaining visible logical shape units (each merged group counts as 1 unit;
 * each standalone kept region counts as 1 unit).
 */
export function countRemainingShapeBuilderUnits(
  session: ShapeBuilderSessionData | null
): { activeUnits: number; rawKeptRegions: number; mergedGroups: number } {
  if (!session) return { activeUnits: 0, rawKeptRegions: 0, mergedGroups: 0 };
  const mergedGroupSet = new Set<number>();
  let standalone = 0;
  let rawKeptRegions = 0;
  for (const r of session.regions) {
    if (r.state === 'remove') continue;
    rawKeptRegions += 1;
    if (r.mergeGroupId !== null) {
      mergedGroupSet.add(r.mergeGroupId);
    } else {
      standalone += 1;
    }
  }
  return {
    activeUnits: standalone + mergedGroupSet.size,
    rawKeptRegions,
    mergedGroups: mergedGroupSet.size,
  };
}

/**
 * Exports each remaining logical component (merged group OR standalone unmerged region)
 * as its own separate anti-aliased trimmed PNG layer so "Siap" preserves unmerged shapes separately.
 */
export function exportShapeBuilderComponents(
  session: ShapeBuilderSessionData,
  highResSources: ShapeBuilderSourceInput[]
): ShapeBuilderExportedComponent[] {
  const keptRegions = session.regions.filter((r) => r.state !== 'remove');
  if (keptRegions.length === 0) return [];

  // Bucket kept regions: merged groups together, unmerged standalone regions individually
  const groupBuckets = new Map<number, ShapeBuilderRegion[]>();
  const standaloneBuckets: ShapeBuilderRegion[][] = [];
  for (const r of keptRegions) {
    if (r.mergeGroupId !== null) {
      const list = groupBuckets.get(r.mergeGroupId) || [];
      list.push(r);
      groupBuckets.set(r.mergeGroupId, list);
    } else {
      standaloneBuckets.push([r]);
    }
  }

  const allBuckets: Array<{ regions: ShapeBuilderRegion[]; isMerged: boolean }> = [
    ...Array.from(groupBuckets.values()).map((regions) => ({
      regions,
      isMerged: regions.length > 1,
    })),
    ...standaloneBuckets.map((regions) => ({ regions, isMerged: false })),
  ];

  const { unionRect, workW, workH, regionMap } = session;
  const maxOut = 1024;
  const outScale = Math.min(
    2.0,
    maxOut / Math.max(unionRect.w, unionRect.h)
  );
  const outW = Math.max(2, Math.round(unionRect.w * outScale));
  const outH = Math.max(2, Math.round(unionRect.h * outScale));
  const total = outW * outH;

  // Rasterize high-res source alphas once and share across all exported components
  const orderedSrcs = session.sourceKeys
    .map((k) => highResSources.find((s) => s.key === k))
    .filter((s): s is ShapeBuilderSourceInput => Boolean(s));

  const hiAlphas: Float32Array[] = [];
  const tmp = document.createElement('canvas');
  tmp.width = outW;
  tmp.height = outH;
  const tCtx = tmp.getContext('2d');
  if (!tCtx) return [];

  for (const src of orderedSrcs) {
    tCtx.clearRect(0, 0, outW, outH);
    tCtx.imageSmoothingEnabled = true;
    tCtx.imageSmoothingQuality = 'high';
    tCtx.drawImage(
      src.canvas,
      unionRect.x,
      unionRect.y,
      unionRect.w,
      unionRect.h,
      0,
      0,
      outW,
      outH
    );
    const alphaF = new Float32Array(total);
    try {
      const data = tCtx.getImageData(0, 0, outW, outH).data;
      for (let p = 0; p < total; p++) {
        alphaF[p] = data[p * 4 + 3] / 255;
      }
    } catch {
      // ignore
    }
    hiAlphas.push(alphaF);
  }
  tmp.width = 0;
  tmp.height = 0;

  const nSrc = hiAlphas.length;
  const results: ShapeBuilderExportedComponent[] = [];

  for (const bucket of allBuckets) {
    const bucketIds = new Set<number>(bucket.regions.map((r) => r.id));
    const bucketSigs = new Set<number>(bucket.regions.map((r) => r.sig));
    const otherSigs = new Set<number>();
    for (const r of session.regions) {
      if (!bucketIds.has(r.id)) {
        otherSigs.add(r.sig);
      }
    }
    const anyAmbiguous = Array.from(bucketSigs).some((sig) =>
      otherSigs.has(sig)
    );
    const dominant = [...bucket.regions].sort(
      (a, b) => b.pixelCount - a.pixelCount
    )[0];
    const fillRgb = dominant?.rgb || { r: 124, g: 58, b: 237 };

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) continue;

    const outImg = outCtx.createImageData(outW, outH);
    const od = outImg.data;
    let tMinX = outW;
    let tMinY = outH;
    let tMaxX = -1;
    let tMaxY = -1;

    for (let y = 0; y < outH; y++) {
      const wy = Math.min(workH - 1, Math.floor((y / outH) * workH));
      for (let x = 0; x < outW; x++) {
        const p = y * outW + x;
        const wx = Math.min(workW - 1, Math.floor((x / outW) * workW));
        const rid = regionMap[wy * workW + wx];

        let outAlpha = 0;
        if (!anyAmbiguous) {
          let sum = 0;
          for (const sig of bucketSigs) {
            let cov = 1;
            for (let i = 0; i < nSrc; i++) {
              const a = hiAlphas[i][p];
              cov *= (sig & (1 << i)) !== 0 ? a : 1 - a;
              if (cov <= 0.002) break;
            }
            sum += cov;
          }
          outAlpha = Math.max(0, Math.min(1, sum));
        } else if (rid !== -1 && bucketIds.has(rid)) {
          const rObj = bucket.regions.find((rr) => rr.id === rid);
          if (rObj) {
            let cov = 1;
            for (let i = 0; i < nSrc; i++) {
              const a = hiAlphas[i][p];
              cov *= (rObj.sig & (1 << i)) !== 0 ? a : 1 - a;
            }
            outAlpha = Math.max(0, Math.min(1, cov));
          }
        }

        if (outAlpha > 0.01) {
          const off = p * 4;
          od[off] = fillRgb.r;
          od[off + 1] = fillRgb.g;
          od[off + 2] = fillRgb.b;
          od[off + 3] = Math.round(outAlpha * 255);
          if (x < tMinX) tMinX = x;
          if (x > tMaxX) tMaxX = x;
          if (y < tMinY) tMinY = y;
          if (y > tMaxY) tMaxY = y;
        }
      }
    }

    if (tMaxX < tMinX || tMaxY < tMinY) {
      outCanvas.width = 0;
      outCanvas.height = 0;
      continue;
    }

    outCtx.putImageData(outImg, 0, 0);
    const trimPad = 4;
    const cx = Math.max(0, tMinX - trimPad);
    const cy = Math.max(0, tMinY - trimPad);
    const cw = Math.min(outW - cx, tMaxX - tMinX + 1 + trimPad * 2);
    const ch = Math.min(outH - cy, tMaxY - tMinY + 1 + trimPad * 2);
    const trimCanvas = document.createElement('canvas');
    trimCanvas.width = cw;
    trimCanvas.height = ch;
    const trimCtx = trimCanvas.getContext('2d');
    if (trimCtx) {
      trimCtx.drawImage(outCanvas, cx, cy, cw, ch, 0, 0, cw, ch);
      results.push({
        dataUrl: trimCanvas.toDataURL('image/png'),
        canvasX: unionRect.x + cx / outScale,
        canvasY: unionRect.y + cy / outScale,
        canvasW: cw / outScale,
        canvasH: ch / outScale,
        naturalW: cw,
        naturalH: ch,
        color: rgbToHex(fillRgb.r, fillRgb.g, fillRgb.b),
        isMerged: bucket.isMerged,
      });
    }
    outCanvas.width = 0;
    outCanvas.height = 0;
    trimCanvas.width = 0;
    trimCanvas.height = 0;
  }

  return results;
}

