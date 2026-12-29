import {
  DEFAULT_LEMBAR_MARGINS,
  PAPER_SIZE_OPTIONS,
  PageMargins,
  PaperSizeFormat,
} from '../types/pejabat';

export const CSS_PX_PER_MM = 96 / 25.4;

export interface LembarPageBreakColumnInput {
  key: string;
  widthPx: number;
}

export interface LembarPageBreakRowInput {
  id: number;
  heightPx: number;
}

export interface LembarPageBreakBand {
  index: number;
  startIdx: number;
  endIdx: number; // inclusive
  startPx: number; // scaled coordinate inside sheet canvas (after headers)
  endPx: number; // scaled coordinate inside sheet canvas
  sizePx: number;
}

export interface LembarPageBreakTile {
  pageNumber: number;
  colBandIndex: number;
  rowBandIndex: number;
  colStartIdx: number;
  colEndIdx: number;
  rowStartIdx: number;
  rowEndIdx: number;
  leftPx: number;
  topPx: number;
  widthPx: number;
  heightPx: number;
  colRangeLabel: string;
  rowRangeLabel: string;
}

export interface LembarPageBreakLayout {
  paperSize: PaperSizeFormat;
  paperCode: string;
  orientation: 'portrait' | 'landscape';
  effectiveWidthMm: number;
  effectiveHeightMm: number;
  printableWidthPx100: number;
  printableHeightPx100: number;
  colBands: LembarPageBreakBand[];
  rowBands: LembarPageBreakBand[];
  verticalBreakLinesPx: number[];
  horizontalBreakLinesPx: number[];
  outerPaperRightPx: number;
  outerPaperBottomPx: number;
  tiles: LembarPageBreakTile[];
  totalPages: number;
  totalGridWidthPx: number;
  totalGridHeightPx: number;
}

export function getPaperDimensionsMm(
  paperSize: PaperSizeFormat = 'a4',
  orientation: 'portrait' | 'landscape' = 'portrait'
): { code: string; widthMm: number; heightMm: number } {
  const spec =
    PAPER_SIZE_OPTIONS.find((p) => p.id === paperSize) ||
    PAPER_SIZE_OPTIONS.find((p) => p.id === 'a4') ||
    PAPER_SIZE_OPTIONS[0];
  const widthMm = orientation === 'landscape' ? spec.heightMm : spec.widthMm;
  const heightMm = orientation === 'landscape' ? spec.widthMm : spec.heightMm;
  return {
    code: spec.code,
    widthMm,
    heightMm,
  };
}

/**
 * Computes exact column/row Page Break boundaries at 100% print scale
 * (and maps them onto the live zoomed spreadsheet canvas coordinates).
 * Used identically by the interactive grid overlay, Print Preview, and PDF export.
 */
export function computeLembarPageBreaks(params: {
  columns: LembarPageBreakColumnInput[];
  rows: LembarPageBreakRowInput[];
  paperSize?: PaperSizeFormat;
  orientation?: 'portrait' | 'landscape';
  margins?: PageMargins;
  gridZoom?: number;
  rowHeaderWidthPx?: number;
  colHeaderHeightPx?: number;
}): LembarPageBreakLayout {
  const paperSize = params.paperSize || 'a4';
  const orientation = params.orientation || 'portrait';
  const margins = params.margins || DEFAULT_LEMBAR_MARGINS;
  const gridZoom = Math.max(0.25, params.gridZoom ?? 1);
  const rowHeaderW = params.rowHeaderWidthPx ?? 0;
  const colHeaderH = params.colHeaderHeightPx ?? 0;

  const { code, widthMm, heightMm } = getPaperDimensionsMm(
    paperSize,
    orientation
  );

  const usableWmm = Math.max(
    40,
    widthMm - Math.max(0, margins.left) - Math.max(0, margins.right)
  );
  const usableHmm = Math.max(
    40,
    heightMm - Math.max(0, margins.top) - Math.max(0, margins.bottom)
  );

  const printableWidthPx100 = usableWmm * CSS_PX_PER_MM;
  const printableHeightPx100 = usableHmm * CSS_PX_PER_MM;

  const cols = params.columns;
  const rows = params.rows;

  // 1. Partition columns into horizontal page bands at 100% scale
  const colBands: LembarPageBreakBand[] = [];
  let cBandStartIdx = 0;
  let cBandStartScaledPx = rowHeaderW;
  let cAccumUnscaled = 0;
  let cCursorScaled = rowHeaderW;

  for (let i = 0; i < cols.length; i++) {
    const unscaledW = Math.max(24, cols[i].widthPx || 80);
    const scaledW = Math.max(28, Math.round(unscaledW * gridZoom));

    if (
      i > cBandStartIdx &&
      cAccumUnscaled + unscaledW > printableWidthPx100 + 0.5
    ) {
      colBands.push({
        index: colBands.length,
        startIdx: cBandStartIdx,
        endIdx: i - 1,
        startPx: cBandStartScaledPx,
        endPx: cCursorScaled,
        sizePx: Math.max(1, cCursorScaled - cBandStartScaledPx),
      });
      cBandStartIdx = i;
      cBandStartScaledPx = cCursorScaled;
      cAccumUnscaled = 0;
    }

    cAccumUnscaled += unscaledW;
    cCursorScaled += scaledW;
  }

  if (cols.length > 0) {
    colBands.push({
      index: colBands.length,
      startIdx: cBandStartIdx,
      endIdx: cols.length - 1,
      startPx: cBandStartScaledPx,
      endPx: cCursorScaled,
      sizePx: Math.max(1, cCursorScaled - cBandStartScaledPx),
    });
  }

  // 2. Partition rows into vertical page bands at 100% scale
  const rowBands: LembarPageBreakBand[] = [];
  let rBandStartIdx = 0;
  let rBandStartScaledPx = colHeaderH;
  let rAccumUnscaled = 0;
  let rCursorScaled = colHeaderH;

  for (let i = 0; i < rows.length; i++) {
    const unscaledH = Math.max(16, rows[i].heightPx || 25);
    const scaledH = Math.max(18, Math.round(unscaledH * gridZoom));

    if (
      i > rBandStartIdx &&
      rAccumUnscaled + unscaledH > printableHeightPx100 + 0.5
    ) {
      rowBands.push({
        index: rowBands.length,
        startIdx: rBandStartIdx,
        endIdx: i - 1,
        startPx: rBandStartScaledPx,
        endPx: rCursorScaled,
        sizePx: Math.max(1, rCursorScaled - rBandStartScaledPx),
      });
      rBandStartIdx = i;
      rBandStartScaledPx = rCursorScaled;
      rAccumUnscaled = 0;
    }

    rAccumUnscaled += unscaledH;
    rCursorScaled += scaledH;
  }

  if (rows.length > 0) {
    rowBands.push({
      index: rowBands.length,
      startIdx: rBandStartIdx,
      endIdx: rows.length - 1,
      startPx: rBandStartScaledPx,
      endPx: rCursorScaled,
      sizePx: Math.max(1, rCursorScaled - rBandStartScaledPx),
    });
  }

  const totalGridWidthPx = cCursorScaled;
  const totalGridHeightPx = rCursorScaled;

  // Internal break lines between consecutive bands (plus outer boundary line of the last band)
  const verticalBreakLinesPx: number[] = [];
  for (let i = 0; i < colBands.length; i++) {
    verticalBreakLinesPx.push(colBands[i].endPx);
  }
  const horizontalBreakLinesPx: number[] = [];
  for (let i = 0; i < rowBands.length; i++) {
    horizontalBreakLinesPx.push(rowBands[i].endPx);
  }

  // Exact paper outer edge (useful when total columns/rows are smaller than 1 full page)
  const outerPaperRightPx = Math.min(
    totalGridWidthPx,
    Math.round(rowHeaderW + printableWidthPx100 * gridZoom)
  );
  const outerPaperBottomPx = Math.min(
    totalGridHeightPx,
    Math.round(colHeaderH + printableHeightPx100 * gridZoom)
  );

  // Build Page Tiles ordered Down-then-Over (standard Excel/Sheets page numbering)
  const tiles: LembarPageBreakTile[] = [];
  let pageNo = 1;
  for (let cb = 0; cb < colBands.length; cb++) {
    const colBand = colBands[cb];
    const firstColKey = cols[colBand.startIdx]?.key || 'A';
    const lastColKey = cols[colBand.endIdx]?.key || firstColKey;
    const colRangeLabel =
      firstColKey === lastColKey ? firstColKey : `${firstColKey}–${lastColKey}`;

    for (let rb = 0; rb < rowBands.length; rb++) {
      const rowBand = rowBands[rb];
      const firstRowId = rows[rowBand.startIdx]?.id ?? rowBand.startIdx + 1;
      const lastRowId = rows[rowBand.endIdx]?.id ?? rowBand.endIdx + 1;
      const rowRangeLabel =
        firstRowId === lastRowId
          ? `${firstRowId}`
          : `${firstRowId}–${lastRowId}`;

      tiles.push({
        pageNumber: pageNo++,
        colBandIndex: cb,
        rowBandIndex: rb,
        colStartIdx: colBand.startIdx,
        colEndIdx: colBand.endIdx,
        rowStartIdx: rowBand.startIdx,
        rowEndIdx: rowBand.endIdx,
        leftPx: colBand.startPx,
        topPx: rowBand.startPx,
        widthPx: colBand.sizePx,
        heightPx: rowBand.sizePx,
        colRangeLabel,
        rowRangeLabel,
      });
    }
  }

  return {
    paperSize,
    paperCode: code,
    orientation,
    effectiveWidthMm: widthMm,
    effectiveHeightMm: heightMm,
    printableWidthPx100,
    printableHeightPx100,
    colBands,
    rowBands,
    verticalBreakLinesPx,
    horizontalBreakLinesPx,
    outerPaperRightPx,
    outerPaperBottomPx,
    tiles,
    totalPages: Math.max(1, tiles.length),
    totalGridWidthPx,
    totalGridHeightPx,
  };
}
