import {
  clampCanvasDimensions,
  releaseCanvas,
  safeCanvasToDataUrl,
} from './imageOperations';

export type KolajAspectRatioId = '1:1' | '4:3' | '16:9' | '9:16' | '3:4';

export interface KolajAspectRatioOption {
  id: KolajAspectRatioId;
  label: string;
  cssRatio: string;
  exportWidth: number;
  exportHeight: number;
}

export const KOLAJ_ASPECT_RATIOS: KolajAspectRatioOption[] = [
  { id: '1:1', label: '1:1', cssRatio: '1 / 1', exportWidth: 1200, exportHeight: 1200 },
  { id: '4:3', label: '4:3', cssRatio: '4 / 3', exportWidth: 1280, exportHeight: 960 },
  { id: '16:9', label: '16:9', cssRatio: '16 / 9', exportWidth: 1440, exportHeight: 810 },
  { id: '9:16', label: '9:16', cssRatio: '9 / 16', exportWidth: 810, exportHeight: 1440 },
  { id: '3:4', label: '3:4', cssRatio: '3 / 4', exportWidth: 960, exportHeight: 1280 },
];

export type KolajCellShape =
  | 'rect'
  | 'circle'
  | 'triangle-up'
  | 'triangle-down'
  | 'triangle-tl'
  | 'triangle-br'
  | 'hexagon'
  | 'hexagon-flat'
  | 'star'
  | 'star-4';
export type KolajLayoutCategory =
  | 'hampar'
  | 'circle'
  | 'mosaic'
  | 'bento-tri'
  | 'triangle'
  | 'hexagon'
  | 'star';

export interface KolajGridCell {
  slotIndex: number;
  colStart: number; // 1-based CSS Grid column
  rowStart: number; // 1-based CSS Grid row
  colSpan: number;
  rowSpan: number;
  // Normalized freeform box [0..1] used by freeform layouts
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  shape?: KolajCellShape;
  isHero?: boolean;
}

export interface KolajResolvedGrid {
  mode?: 'grid' | 'freeform';
  cols: number;
  rows: number;
  colWeights?: number[];
  rowWeights?: number[];
  cells: KolajGridCell[];
}

export interface KolajLayoutPreset {
  id: string;
  name: string;
  category?: KolajLayoutCategory;
  resolve: (count: number) => KolajResolvedGrid;
}

export interface KolajComputedRect {
  slotIndex: number;
  x: number;
  y: number;
  w: number;
  h: number;
  shape: KolajCellShape;
  isHero?: boolean;
}

const SHAPE_POLYGON_VERTICES: Partial<Record<KolajCellShape, [number, number][]>> = {
  'triangle-up': [
    [0.5, 0],
    [1, 1],
    [0, 1],
  ],
  'triangle-down': [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ],
  'triangle-tl': [
    [0, 0],
    [1, 0],
    [0, 1],
  ],
  'triangle-br': [
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  hexagon: [
    [0.5, 0],
    [0.933, 0.25],
    [0.933, 0.75],
    [0.5, 1],
    [0.067, 0.75],
    [0.067, 0.25],
  ],
  'hexagon-flat': [
    [0.25, 0.067],
    [0.75, 0.067],
    [1, 0.5],
    [0.75, 0.933],
    [0.25, 0.933],
    [0, 0.5],
  ],
  star: [
    [0.5, 0.02],
    [0.626, 0.346],
    [0.976, 0.365],
    [0.704, 0.586],
    [0.794, 0.925],
    [0.5, 0.735],
    [0.206, 0.925],
    [0.296, 0.586],
    [0.024, 0.365],
    [0.374, 0.346],
  ],
  'star-4': [
    [0.5, 0],
    [0.64, 0.36],
    [1, 0.5],
    [0.64, 0.64],
    [0.5, 1],
    [0.36, 0.64],
    [0, 0.5],
    [0.36, 0.36],
  ],
};

export function getCellShapeClipPath(shape: KolajCellShape): string | undefined {
  const pts = SHAPE_POLYGON_VERTICES[shape];
  if (!pts) return undefined;
  return `polygon(${pts
    .map(([px, py]) => `${Math.round(px * 1000) / 10}% ${Math.round(py * 1000) / 10}%`)
    .join(', ')})`;
}

export function isSquareInscribedShape(shape: KolajCellShape): boolean {
  return (
    shape === 'circle' ||
    shape === 'hexagon' ||
    shape === 'hexagon-flat' ||
    shape === 'star' ||
    shape === 'star-4'
  );
}

/**
 * Helper: Pack an arbitrary count of photos into rows of `cols` (1..4)
 * with guaranteed integer spans summing exactly to `cols` per row (zero holes).
 */
function buildZeroHoleRows(
  startSlot: number,
  remainingCount: number,
  cols: number,
  startRow: number,
  rowPattern?: (rowIdx: number, itemsInRow: number) => number[]
): { cells: KolajGridCell[]; nextRow: number } {
  const safeCols = Math.max(1, Math.min(4, cols));
  if (remainingCount <= 0) return { cells: [], nextRow: startRow };

  const cells: KolajGridCell[] = [];
  let cursor = startSlot;
  let left = remainingCount;
  let r = startRow;
  let rowIdx = 0;

  while (left > 0) {
    const take = Math.min(safeCols, left);
    let spans: number[];
    if (rowPattern) {
      const candidate = rowPattern(rowIdx, take);
      if (
        candidate.length === take &&
        candidate.reduce((a, b) => a + b, 0) === safeCols
      ) {
        spans = candidate;
      } else {
        spans = defaultSpansForRow(take, safeCols, rowIdx);
      }
    } else {
      spans = defaultSpansForRow(take, safeCols, rowIdx);
    }

    let colCursor = 1;
    for (let i = 0; i < take; i++) {
      cells.push({
        slotIndex: cursor++,
        colStart: colCursor,
        rowStart: r,
        colSpan: spans[i],
        rowSpan: 1,
      });
      colCursor += spans[i];
    }

    left -= take;
    r += 1;
    rowIdx += 1;
  }

  return { cells, nextRow: r };
}

function defaultSpansForRow(take: number, cols: number, rowIdx: number): number[] {
  if (take === cols) return Array(take).fill(1);
  if (take === 1) return [cols];
  if (cols === 3 && take === 2) {
    return rowIdx % 2 === 0 ? [2, 1] : [1, 2];
  }
  if (cols === 4 && take === 2) return [2, 2];
  if (cols === 4 && take === 3) {
    return rowIdx % 2 === 0 ? [2, 1, 1] : [1, 1, 2];
  }
  const base = Math.floor(cols / take);
  const rem = cols % take;
  return Array.from({ length: take }, (_, i) => base + (i < rem ? 1 : 0));
}

function buildSmartAutoGrid(count: number): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) {
    return {
      cols: 1,
      rows: 1,
      cells: [{ slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 1, rowSpan: 1, isHero: true }],
    };
  }
  if (n === 2) {
    return {
      cols: 2,
      rows: 1,
      cells: [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 1, colStart: 2, rowStart: 1, colSpan: 1, rowSpan: 1 },
      ],
    };
  }
  if (n === 3) {
    return {
      cols: 2,
      rows: 3,
      cells: [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
        { slotIndex: 1, colStart: 1, rowStart: 3, colSpan: 1, rowSpan: 1 },
        { slotIndex: 2, colStart: 2, rowStart: 3, colSpan: 1, rowSpan: 1 },
      ],
    };
  }
  if (n === 4) {
    return {
      cols: 2,
      rows: 2,
      cells: [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 1, colStart: 2, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 2, colStart: 1, rowStart: 2, colSpan: 1, rowSpan: 1 },
        { slotIndex: 3, colStart: 2, rowStart: 2, colSpan: 1, rowSpan: 1 },
      ],
    };
  }
  if (n === 5) {
    return {
      cols: 4,
      rows: 3,
      cells: [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
        { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 2, rowSpan: 1 },
        { slotIndex: 2, colStart: 3, rowStart: 2, colSpan: 2, rowSpan: 1 },
        { slotIndex: 3, colStart: 1, rowStart: 3, colSpan: 2, rowSpan: 1 },
        { slotIndex: 4, colStart: 3, rowStart: 3, colSpan: 2, rowSpan: 1 },
      ],
    };
  }
  if (n === 6) {
    const res = buildZeroHoleRows(0, 6, 3, 1);
    return { cols: 3, rows: res.nextRow - 1, cells: res.cells };
  }
  if (n === 7) {
    return {
      cols: 4,
      rows: 3,
      cells: [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
        { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 2, colStart: 4, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 3, colStart: 3, rowStart: 2, colSpan: 2, rowSpan: 1 },
        { slotIndex: 4, colStart: 1, rowStart: 3, colSpan: 2, rowSpan: 1 },
        { slotIndex: 5, colStart: 3, rowStart: 3, colSpan: 1, rowSpan: 1 },
        { slotIndex: 6, colStart: 4, rowStart: 3, colSpan: 1, rowSpan: 1 },
      ],
    };
  }
  if (n === 8) {
    const res = buildZeroHoleRows(0, 8, 4, 1);
    return { cols: 4, rows: res.nextRow - 1, cells: res.cells };
  }
  if (n === 9) {
    const res = buildZeroHoleRows(0, 9, 3, 1);
    return { cols: 3, rows: res.nextRow - 1, cells: res.cells };
  }
  const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(n))));
  const res = buildZeroHoleRows(0, n, cols, 1);
  return { cols, rows: res.nextRow - 1, cells: res.cells };
}

function buildHeroTopGrid(count: number, heroRows = 2): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) return buildSmartAutoGrid(1);
  const cols = n <= 3 ? 2 : n <= 5 ? 3 : 4;
  const cells: KolajGridCell[] = [
    { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: cols, rowSpan: heroRows, isHero: true },
  ];
  const rest = buildZeroHoleRows(1, n - 1, cols, 1 + heroRows);
  return {
    cols,
    rows: rest.nextRow - 1,
    cells: [...cells, ...rest.cells],
  };
}

function buildHeroBottomGrid(count: number): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) return buildSmartAutoGrid(1);
  const cols = n <= 3 ? 2 : n <= 5 ? 3 : 4;
  const top = buildZeroHoleRows(0, n - 1, cols, 1);
  const heroCell: KolajGridCell = {
    slotIndex: n - 1,
    colStart: 1,
    rowStart: top.nextRow,
    colSpan: cols,
    rowSpan: 2,
    isHero: true,
  };
  return {
    cols,
    rows: top.nextRow + 1,
    cells: [...top.cells, heroCell],
  };
}

function buildHeroSideGrid(count: number, side: 'left' | 'right'): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) return buildSmartAutoGrid(1);
  if (n === 2) {
    return {
      cols: 3,
      rows: 1,
      cells:
        side === 'left'
          ? [
              { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 1, isHero: true },
              { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 1, rowSpan: 1 },
            ]
          : [
              { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 1, rowSpan: 1 },
              { slotIndex: 1, colStart: 2, rowStart: 1, colSpan: 2, rowSpan: 1, isHero: true },
            ],
    };
  }

  const cols = n <= 4 ? 3 : 4;
  const sideSlots = Math.min(2, n - 1);
  const heroColSpan = cols - 1;
  const heroColStart = side === 'left' ? 1 : 2;
  const stackColStart = side === 'left' ? cols : 1;

  const cells: KolajGridCell[] = [
    {
      slotIndex: 0,
      colStart: heroColStart,
      rowStart: 1,
      colSpan: heroColSpan,
      rowSpan: sideSlots,
      isHero: true,
    },
  ];

  for (let i = 0; i < sideSlots; i++) {
    cells.push({
      slotIndex: 1 + i,
      colStart: stackColStart,
      rowStart: 1 + i,
      colSpan: 1,
      rowSpan: 1,
    });
  }

  const used = 1 + sideSlots;
  const rest = buildZeroHoleRows(used, n - used, cols, 1 + sideSlots);
  return {
    cols,
    rows: rest.nextRow - 1,
    cells: [...cells, ...rest.cells],
  };
}

function buildDuoHeroGrid(count: number): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n <= 2) return buildSmartAutoGrid(n);
  const cols = n <= 4 ? 2 : 4;
  const half = cols / 2;
  const cells: KolajGridCell[] = [
    { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: half, rowSpan: 2, isHero: true },
    { slotIndex: 1, colStart: 1 + half, rowStart: 1, colSpan: half, rowSpan: 2, isHero: true },
  ];
  const rest = buildZeroHoleRows(2, n - 2, cols, 3);
  return { cols, rows: rest.nextRow - 1, cells: [...cells, ...rest.cells] };
}

function buildPyramidGrid(count: number, inverted: boolean): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n <= 2) return buildSmartAutoGrid(n);
  const cols = n >= 6 ? 4 : 3;
  if (!inverted) {
    const cells: KolajGridCell[] = [
      { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: cols, rowSpan: 1, isHero: true },
    ];
    let cursor = 1;
    let row = 2;
    if (n - cursor >= 2) {
      const spans = cols === 4 ? [2, 2] : [2, 1];
      cells.push({ slotIndex: cursor++, colStart: 1, rowStart: row, colSpan: spans[0], rowSpan: 1 });
      cells.push({
        slotIndex: cursor++,
        colStart: 1 + spans[0],
        rowStart: row,
        colSpan: spans[1],
        rowSpan: 1,
      });
      row += 1;
    }
    const rest = buildZeroHoleRows(cursor, n - cursor, cols, row);
    return { cols, rows: rest.nextRow - 1, cells: [...cells, ...rest.cells] };
  } else {
    const restCount = Math.max(1, n - 1);
    const top = buildZeroHoleRows(0, restCount, cols, 1);
    return {
      cols,
      rows: top.nextRow,
      cells: [
        ...top.cells,
        {
          slotIndex: n - 1,
          colStart: 1,
          rowStart: top.nextRow,
          colSpan: cols,
          rowSpan: 1,
          isHero: true,
        },
      ],
    };
  }
}

/**
 * 20 Distinct Grid & Bento Layout Presets (Hampar).
 */
export const KOLAJ_20_LAYOUTS: KolajLayoutPreset[] = [
  {
    id: 'auto-campuran',
    name: 'Auto Bento',
    category: 'hampar',
    resolve: (n) => buildSmartAutoGrid(n),
  },
  {
    id: 'grid-2-lajur',
    name: 'Grid 2 Lajur',
    category: 'hampar',
    resolve: (n) => {
      const cols = Math.min(2, Math.max(1, n));
      const res = buildZeroHoleRows(0, n, cols, 1);
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'grid-3-lajur',
    name: 'Grid 3 Lajur',
    category: 'hampar',
    resolve: (n) => {
      const cols = Math.min(3, Math.max(1, n));
      const res = buildZeroHoleRows(0, n, cols, 1);
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'grid-4-lajur',
    name: 'Grid 4 Lajur',
    category: 'hampar',
    resolve: (n) => {
      const cols = Math.min(4, Math.max(1, n));
      const res = buildZeroHoleRows(0, n, cols, 1);
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'hero-atas',
    name: 'Hero Atas',
    category: 'hampar',
    resolve: (n) => buildHeroTopGrid(n, 2),
  },
  {
    id: 'hero-bawah',
    name: 'Hero Bawah',
    category: 'hampar',
    resolve: (n) => buildHeroBottomGrid(n),
  },
  {
    id: 'hero-kiri',
    name: 'Hero Kiri',
    category: 'hampar',
    resolve: (n) => buildHeroSideGrid(n, 'left'),
  },
  {
    id: 'hero-kanan',
    name: 'Hero Kanan',
    category: 'hampar',
    resolve: (n) => buildHeroSideGrid(n, 'right'),
  },
  {
    id: 'bento-fokus',
    name: 'Bento Fokus',
    category: 'hampar',
    resolve: (n) => {
      if (n <= 3) return buildHeroSideGrid(n, 'left');
      const cols = 4;
      const cells: KolajGridCell[] = [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
        { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 2, rowSpan: 1 },
        { slotIndex: 2, colStart: 3, rowStart: 2, colSpan: 1, rowSpan: 1 },
        { slotIndex: 3, colStart: 4, rowStart: 2, colSpan: 1, rowSpan: 1 },
      ];
      const rest = buildZeroHoleRows(4, n - 4, cols, 3);
      return { cols, rows: rest.nextRow - 1, cells: [...cells, ...rest.cells] };
    },
  },
  {
    id: 'bento-majalah',
    name: 'Majalah',
    category: 'hampar',
    resolve: (n) => {
      if (n === 1) return buildSmartAutoGrid(1);
      const cols = 3;
      const res = buildZeroHoleRows(0, n, cols, 1, (rowIdx, take) => {
        if (take === 2) return rowIdx % 2 === 0 ? [2, 1] : [1, 2];
        if (take === 3) return [1, 1, 1];
        return [3];
      });
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'bento-catur',
    name: 'Papan Catur',
    category: 'hampar',
    resolve: (n) => {
      if (n <= 2) return buildSmartAutoGrid(n);
      const cols = 4;
      const res = buildZeroHoleRows(0, n, cols, 1, (rowIdx, take) => {
        if (take === 3) return rowIdx % 2 === 0 ? [2, 1, 1] : [1, 1, 2];
        if (take === 2) return rowIdx % 2 === 0 ? [3, 1] : [1, 3];
        if (take === 4) return [1, 1, 1, 1];
        return [4];
      });
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'jalur-menegak',
    name: 'Jalur Menegak',
    category: 'hampar',
    resolve: (n) => {
      const cols = Math.min(4, Math.max(1, n));
      const res = buildZeroHoleRows(0, n, cols, 1);
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'jalur-melintang',
    name: 'Jalur Melintang',
    category: 'hampar',
    resolve: (n) => {
      if (n <= 6) {
        return {
          cols: 1,
          rows: n,
          cells: Array.from({ length: n }, (_, i) => ({
            slotIndex: i,
            colStart: 1,
            rowStart: i + 1,
            colSpan: 1,
            rowSpan: 1,
          })),
        };
      }
      const res = buildZeroHoleRows(0, n, 2, 1);
      return { cols: 2, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'piramid-moden',
    name: 'Piramid',
    category: 'hampar',
    resolve: (n) => buildPyramidGrid(n, false),
  },
  {
    id: 'piramid-terbalik',
    name: 'Piramid Terbalik',
    category: 'hampar',
    resolve: (n) => buildPyramidGrid(n, true),
  },
  {
    id: 'dwi-hero',
    name: 'Dwi Hero',
    category: 'hampar',
    resolve: (n) => buildDuoHeroGrid(n),
  },
  {
    id: 'banner-galeri',
    name: 'Banner + Galeri',
    category: 'hampar',
    resolve: (n) => buildHeroTopGrid(n, 1),
  },
  {
    id: 'bingkai-l',
    name: 'Bingkai L',
    category: 'hampar',
    resolve: (n) => {
      if (n <= 3) return buildHeroSideGrid(n, 'left');
      const cols = 3;
      const cells: KolajGridCell[] = [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
        { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 2, colStart: 3, rowStart: 2, colSpan: 1, rowSpan: 1 },
      ];
      const rest = buildZeroHoleRows(3, n - 3, cols, 3);
      return { cols, rows: rest.nextRow - 1, cells: [...cells, ...rest.cells] };
    },
  },
  {
    id: 'tangga-bento',
    name: 'Tangga Bento',
    category: 'hampar',
    resolve: (n) => {
      if (n <= 2) return buildHeroSideGrid(n, 'right');
      const cols = 4;
      const res = buildZeroHoleRows(0, n, cols, 1, (rowIdx, take) => {
        if (take === 2) return rowIdx % 2 === 0 ? [3, 1] : [1, 3];
        if (take === 3) return [1, 2, 1];
        if (take === 4) return [1, 1, 1, 1];
        return [4];
      });
      return { cols, rows: res.nextRow - 1, cells: res.cells };
    },
  },
  {
    id: 'mozaik-dinamik',
    name: 'Mozaik Dinamik',
    category: 'hampar',
    resolve: (n) => {
      if (n <= 3) return buildSmartAutoGrid(n);
      if (n === 4) {
        return {
          cols: 4,
          rows: 2,
          cells: [
            { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
            { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 2, rowSpan: 1 },
            { slotIndex: 2, colStart: 3, rowStart: 2, colSpan: 1, rowSpan: 1 },
            { slotIndex: 3, colStart: 4, rowStart: 2, colSpan: 1, rowSpan: 1 },
          ],
        };
      }
      const cols = 4;
      const cells: KolajGridCell[] = [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true },
        { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 2, colStart: 4, rowStart: 1, colSpan: 1, rowSpan: 1 },
        { slotIndex: 3, colStart: 3, rowStart: 2, colSpan: 2, rowSpan: 1 },
      ];
      const rest = buildZeroHoleRows(4, n - 4, cols, 3, (rowIdx, take) => {
        if (take === 3) return rowIdx % 2 === 0 ? [1, 2, 1] : [2, 1, 1];
        if (take === 2) return [2, 2];
        if (take === 4) return [1, 1, 1, 1];
        return [4];
      });
      return { cols, rows: rest.nextRow - 1, cells: [...cells, ...rest.cells] };
    },
  },
];

// ============================================================================
// GAYA BARU: 8 CIRCLE + 8 MOSAIC (PETAK+CIRCLE) + 8 BENTO (PETAK+BULAT+SEGITIGA)
// ============================================================================

interface FreeformBox {
  x: number;
  y: number;
  w: number;
  h: number;
  isHero?: boolean;
  shape?: KolajCellShape;
}

function makeFreeformGrid(boxes: FreeformBox[], defaultShape: KolajCellShape): KolajResolvedGrid {
  return {
    mode: 'freeform',
    cols: 1,
    rows: 1,
    cells: boxes.map((b, idx) => ({
      slotIndex: idx,
      colStart: 1,
      rowStart: 1,
      colSpan: 1,
      rowSpan: 1,
      x: b.x,
      y: b.y,
      w: b.w,
      h: b.h,
      shape: b.shape || defaultShape,
      isHero: b.isHero,
    })),
  };
}

/**
 * Splits a unit square [0..1]x[0..1] cleanly into `count` non-overlapping organic boxes.
 */
function buildBubbleBoxes(count: number): FreeformBox[] {
  const n = Math.max(1, Math.min(16, count));
  const boxes: FreeformBox[] = [{ x: 0, y: 0, w: 1, h: 1, isHero: true }];
  while (boxes.length < n) {
    // Pick largest box (with slight preference toward index 1 after hero exists)
    let bestIdx = 0;
    let bestArea = -1;
    for (let i = 0; i < boxes.length; i++) {
      const area = boxes[i].w * boxes[i].h;
      if (area > bestArea) {
        bestArea = area;
        bestIdx = i;
      }
    }
    const target = boxes.splice(bestIdx, 1)[0];
    const ratio = boxes.length % 2 === 0 ? 0.6 : 0.42;
    if (target.w >= target.h) {
      const w1 = target.w * ratio;
      boxes.push({ x: target.x, y: target.y, w: w1, h: target.h, isHero: target.isHero });
      boxes.push({ x: target.x + w1, y: target.y, w: target.w - w1, h: target.h });
    } else {
      const h1 = target.h * ratio;
      boxes.push({ x: target.x, y: target.y, w: target.w, h: h1, isHero: target.isHero });
      boxes.push({ x: target.x, y: target.y + h1, w: target.w, h: target.h - h1 });
    }
  }
  return boxes;
}

/**
 * Subdivide a given sub-rectangle into `count` non-overlapping cells evenly/organically.
 */
function subdivideRectBoxes(rect: FreeformBox, count: number): FreeformBox[] {
  if (count <= 0) return [];
  if (count === 1) return [rect];
  const cols = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const out: FreeformBox[] = [];
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const remaining = count - idx;
    const inRow = Math.min(cols, remaining);
    const cellW = rect.w / inRow;
    const cellH = rect.h / rows;
    for (let c = 0; c < inRow; c++) {
      out.push({
        x: rect.x + c * cellW,
        y: rect.y + r * cellH,
        w: cellW,
        h: cellH,
      });
      idx++;
    }
  }
  return out;
}

function buildOrbitShapeGrid(
  count: number,
  heroShape: KolajCellShape,
  satShape?: (idx: number) => KolajCellShape
): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) {
    return makeFreeformGrid([{ x: 0.08, y: 0.08, w: 0.84, h: 0.84, isHero: true, shape: heroShape }], heroShape);
  }
  if (n === 2) {
    return makeFreeformGrid(
      [
        { x: 0.03, y: 0.14, w: 0.56, h: 0.72, isHero: true, shape: heroShape },
        { x: 0.61, y: 0.24, w: 0.36, h: 0.52, shape: satShape ? satShape(0) : heroShape },
      ],
      heroShape
    );
  }
  const boxes: FreeformBox[] = [{ x: 0.3, y: 0.3, w: 0.4, h: 0.4, isHero: true, shape: heroShape }];
  const m = n - 1;
  const ringR = m >= 10 ? 0.39 : 0.37;
  const chordLimit = 0.92 * 2 * ringR * Math.sin(Math.PI / Math.max(3, m));
  const satSize = Math.min(0.24, chordLimit, 2 * (0.49 - ringR));
  for (let i = 0; i < m; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / m;
    const cx = 0.5 + ringR * Math.cos(angle);
    const cy = 0.5 + ringR * Math.sin(angle);
    boxes.push({
      x: cx - satSize / 2,
      y: cy - satSize / 2,
      w: satSize,
      h: satSize,
      shape: satShape ? satShape(i) : heroShape,
    });
  }
  return makeFreeformGrid(boxes, heroShape);
}

function buildOrbitCircleGrid(count: number): KolajResolvedGrid {
  return buildOrbitShapeGrid(count, 'circle');
}

function buildHoneycombShapeGrid(count: number, shape: KolajCellShape): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n <= 2) {
    const res = buildSmartAutoGrid(n);
    return {
      ...res,
      cells: res.cells.map((c) => ({ ...c, shape })),
    };
  }
  const cap = n <= 5 ? 2 : n <= 10 ? 3 : 4;
  const rowCounts: number[] = [];
  let left = n;
  let rIdx = 0;
  while (left > 0) {
    const target = rIdx % 2 === 0 ? cap : Math.max(1, cap - 1);
    const take = Math.min(left, target);
    rowCounts.push(take);
    left -= take;
    rIdx++;
  }
  const rowH = 1 / rowCounts.length;
  const cellW = 1 / cap;
  const boxes: FreeformBox[] = [];
  rowCounts.forEach((cnt, r) => {
    const startX = (1 - cnt * cellW) / 2;
    for (let c = 0; c < cnt; c++) {
      boxes.push({
        x: startX + c * cellW,
        y: r * rowH,
        w: cellW,
        h: rowH,
      });
    }
  });
  return makeFreeformGrid(boxes, shape);
}

function buildHoneycombCircleGrid(count: number): KolajResolvedGrid {
  return buildHoneycombShapeGrid(count, 'circle');
}

function buildPyramidShapeGrid(
  count: number,
  shapeResolver: (rowIdx: number, colIdx: number) => KolajCellShape
): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) {
    return makeFreeformGrid(
      [{ x: 0.08, y: 0.08, w: 0.84, h: 0.84, isHero: true, shape: shapeResolver(0, 0) }],
      shapeResolver(0, 0)
    );
  }
  const rowCounts: number[] = [];
  let left = n;
  let rowSize = 1;
  while (left > 0) {
    const take = Math.min(left, Math.min(4, rowSize));
    rowCounts.push(take);
    left -= take;
    rowSize++;
  }
  const maxCols = Math.max(...rowCounts);
  const rowH = 1 / rowCounts.length;
  const cellW = 1 / maxCols;
  const boxes: FreeformBox[] = [];
  rowCounts.forEach((cnt, r) => {
    const startX = (1 - cnt * cellW) / 2;
    for (let c = 0; c < cnt; c++) {
      boxes.push({
        x: startX + c * cellW,
        y: r * rowH,
        w: cellW,
        h: rowH,
        isHero: r === 0,
        shape: shapeResolver(r, c),
      });
    }
  });
  return makeFreeformGrid(boxes, shapeResolver(0, 0));
}

function buildPyramidCircleGrid(count: number): KolajResolvedGrid {
  return buildPyramidShapeGrid(count, () => 'circle');
}

function buildDiagonalCircleGrid(count: number): KolajResolvedGrid {
  const n = Math.max(1, Math.min(16, count));
  if (n === 1) {
    return makeFreeformGrid([{ x: 0.08, y: 0.08, w: 0.84, h: 0.84, isHero: true }], 'circle');
  }
  if (n === 2) {
    return makeFreeformGrid(
      [
        { x: 0.02, y: 0.02, w: 0.48, h: 0.48, isHero: true },
        { x: 0.5, y: 0.5, w: 0.48, h: 0.48, isHero: true },
      ],
      'circle'
    );
  }
  const restCount = n - 2;
  const topRightCount = Math.ceil(restCount / 2);
  const bottomLeftCount = Math.floor(restCount / 2);
  const boxes: FreeformBox[] = [
    { x: 0, y: 0, w: 0.5, h: 0.5, isHero: true },
    { x: 0.5, y: 0.5, w: 0.5, h: 0.5, isHero: true },
    ...subdivideRectBoxes({ x: 0.5, y: 0, w: 0.5, h: 0.5 }, topRightCount),
    ...subdivideRectBoxes({ x: 0, y: 0.5, w: 0.5, h: 0.5 }, bottomLeftCount),
  ];
  return makeFreeformGrid(boxes, 'circle');
}

/**
 * 24 Gaya Baru Presets: 8 Circle Collage + 8 Mosaic (Petak+Circle) + 8 Bento (Petak+Bulat+Segitiga).
 */
export const KOLAJ_GAYA_BARU_LAYOUTS: KolajLayoutPreset[] = [
  // ---- 8 CIRCLE COLLAGE ----
  {
    id: 'gaya-circle-grid',
    name: 'Bulat Grid',
    category: 'circle',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c) => ({ ...c, shape: 'circle' })),
      };
    },
  },
  {
    id: 'gaya-circle-orbit',
    name: 'Orbit Pusat',
    category: 'circle',
    resolve: (n) => buildOrbitCircleGrid(n),
  },
  {
    id: 'gaya-circle-fokus',
    name: 'Bulat Fokus',
    category: 'circle',
    resolve: (n) => {
      const base = n <= 3 ? buildHeroSideGrid(n, 'left') : buildSmartAutoGrid(n);
      return {
        ...base,
        cells: base.cells.map((c) => ({ ...c, shape: 'circle' })),
      };
    },
  },
  {
    id: 'gaya-circle-bubble',
    name: 'Gelembung',
    category: 'circle',
    resolve: (n) => makeFreeformGrid(buildBubbleBoxes(n), 'circle'),
  },
  {
    id: 'gaya-circle-honeycomb',
    name: 'Sarang Bulat',
    category: 'circle',
    resolve: (n) => buildHoneycombCircleGrid(n),
  },
  {
    id: 'gaya-circle-pyramid',
    name: 'Piramid Bulat',
    category: 'circle',
    resolve: (n) => buildPyramidCircleGrid(n),
  },
  {
    id: 'gaya-circle-diagonal',
    name: 'Pepenjuru Bulat',
    category: 'circle',
    resolve: (n) => buildDiagonalCircleGrid(n),
  },
  {
    id: 'gaya-circle-twin',
    name: 'Dwi-Bulatan',
    category: 'circle',
    resolve: (n) => {
      const base = buildDuoHeroGrid(n);
      return {
        ...base,
        cells: base.cells.map((c) => ({ ...c, shape: 'circle' })),
      };
    },
  },

  // ---- 8 MOSAIC (GABUNGAN PETAK + CIRCLE) ----
  {
    id: 'gaya-mosaic-checker',
    name: 'Catur Petak+Bulat',
    category: 'mosaic',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape:
            safeN === 1
              ? 'circle'
              : (c.rowStart + c.colStart + (cols % 2 === 0 ? 0 : idx % 2 === 0 ? 0 : 0)) % 2 === 0
              ? 'rect'
              : 'circle',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-circle-hero',
    name: 'Hero Bulat+Petak',
    category: 'mosaic',
    resolve: (n) => {
      const base = buildHeroSideGrid(n, 'left');
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: idx === 0 ? 'circle' : 'rect',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-rect-hero',
    name: 'Hero Petak+Bulat',
    category: 'mosaic',
    resolve: (n) => {
      const base = buildHeroTopGrid(n, 2);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: idx === 0 ? 'rect' : 'circle',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-medallion',
    name: 'Medalion Pusat',
    category: 'mosaic',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = buildSmartAutoGrid(safeN);
      const midIdx = safeN <= 2 ? 0 : Math.floor(base.cells.length / 2);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: idx === midIdx ? 'circle' : 'rect',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-editorial',
    name: 'Majalah Mozaik',
    category: 'mosaic',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN <= 2 ? safeN : 3;
      const res = buildZeroHoleRows(0, safeN, cols, 1, (rowIdx, take) => {
        if (take === 2 && cols === 3) return rowIdx % 2 === 0 ? [2, 1] : [1, 2];
        return defaultSpansForRow(take, cols, rowIdx);
      });
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c) => ({
          ...c,
          shape: c.rowStart % 2 === 1 ? 'rect' : 'circle',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-bento',
    name: 'Bento Mozaik',
    category: 'mosaic',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = buildSmartAutoGrid(safeN);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: idx === 0 || idx % 3 === 2 ? 'circle' : 'rect',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-twin',
    name: 'Dwi-Bulat Mozaik',
    category: 'mosaic',
    resolve: (n) => {
      const base = buildDuoHeroGrid(n);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: idx < 2 ? 'circle' : 'rect',
        })),
      };
    },
  },
  {
    id: 'gaya-mosaic-stair',
    name: 'Tangga Mozaik',
    category: 'mosaic',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN <= 2 ? safeN : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1, (rowIdx, take) => {
        if (take === 2 && cols === 4) return rowIdx % 2 === 0 ? [3, 1] : [1, 3];
        if (take === 3 && cols === 4) return [1, 2, 1];
        return defaultSpansForRow(take, cols, rowIdx);
      });
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape: idx % 2 === 0 ? 'rect' : 'circle',
        })),
      };
    },
  },

  // ---- 8 BENTO GRID (GABUNGAN PETAK + BULAT + SEGITIGA) ----
  {
    id: 'gaya-bento-tri-klasik',
    name: 'Bento 3 Bentuk',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = safeN <= 3 ? buildHeroSideGrid(safeN, 'left') : buildSmartAutoGrid(safeN);
      const cycle: KolajCellShape[] = ['rect', 'circle', 'triangle-up', 'rect', 'triangle-down', 'circle'];
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: cycle[idx % cycle.length],
        })),
      };
    },
  },
  {
    id: 'gaya-bento-tri-fokus-bulat',
    name: 'Bento Bulat+Segi',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = buildHeroSideGrid(safeN, 'left');
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape:
            idx === 0
              ? 'circle'
              : idx === 1
              ? 'triangle-up'
              : idx % 3 === 2
              ? 'rect'
              : idx % 3 === 0
              ? 'triangle-down'
              : 'circle',
        })),
      };
    },
  },
  {
    id: 'gaya-bento-tri-fokus-segi',
    name: 'Bento Hero Segi',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = buildHeroTopGrid(safeN, 2);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape:
            idx === 0
              ? 'triangle-up'
              : idx === 1
              ? 'circle'
              : idx % 3 === 2
              ? 'rect'
              : idx % 3 === 0
              ? 'circle'
              : 'triangle-down',
        })),
      };
    },
  },
  {
    id: 'gaya-bento-tri-papan',
    name: 'Catur 3 Bentuk',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      const pattern: KolajCellShape[] = ['rect', 'circle', 'triangle-up', 'triangle-down'];
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape: idx === 0 && safeN === 3 ? 'rect' : pattern[idx % (safeN === 3 ? 3 : 4)],
        })),
      };
    },
  },
  {
    id: 'gaya-bento-tri-majalah',
    name: 'Majalah 3 Bentuk',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN <= 2 ? safeN : 3;
      const res = buildZeroHoleRows(0, safeN, cols, 1, (rowIdx, take) => {
        if (take === 2 && cols === 3) return rowIdx % 2 === 0 ? [2, 1] : [1, 2];
        return defaultSpansForRow(take, cols, rowIdx);
      });
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape:
            c.colSpan >= 2
              ? 'rect'
              : idx % 2 === 1
              ? 'circle'
              : c.rowStart % 2 === 0
              ? 'triangle-up'
              : 'triangle-down',
        })),
      };
    },
  },
  {
    id: 'gaya-bento-tri-pepenjuru',
    name: 'Bento Pepenjuru',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      if (safeN <= 3) {
        const base = buildSmartAutoGrid(safeN);
        const shapes: KolajCellShape[] = ['triangle-tl', 'circle', 'rect'];
        return {
          ...base,
          cells: base.cells.map((c, idx) => ({ ...c, shape: shapes[idx % shapes.length] })),
        };
      }
      const cols = 4;
      const cells: KolajGridCell[] = [
        { slotIndex: 0, colStart: 1, rowStart: 1, colSpan: 2, rowSpan: 2, isHero: true, shape: 'triangle-tl' },
        { slotIndex: 1, colStart: 3, rowStart: 1, colSpan: 2, rowSpan: 1, shape: 'rect' },
        { slotIndex: 2, colStart: 3, rowStart: 2, colSpan: 1, rowSpan: 1, shape: 'circle' },
        { slotIndex: 3, colStart: 4, rowStart: 2, colSpan: 1, rowSpan: 1, shape: 'triangle-br' },
      ];
      const rest = buildZeroHoleRows(4, safeN - 4, cols, 3);
      const restCycle: KolajCellShape[] = ['circle', 'rect', 'triangle-up', 'triangle-down'];
      return {
        cols,
        rows: rest.nextRow - 1,
        cells: [
          ...cells,
          ...rest.cells.map((c, idx) => ({
            ...c,
            shape: restCycle[idx % restCycle.length],
          })),
        ],
      };
    },
  },
  {
    id: 'gaya-bento-tri-dwi',
    name: 'Dwi-Bento 3 Bentuk',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = buildDuoHeroGrid(safeN);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape:
            idx === 0
              ? 'circle'
              : idx === 1
              ? 'triangle-up'
              : idx % 3 === 2
              ? 'rect'
              : idx % 3 === 0
              ? 'circle'
              : 'triangle-down',
        })),
      };
    },
  },
  {
    id: 'gaya-bento-tri-mozaik',
    name: 'Mozaik Bento 3D',
    category: 'bento-tri',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN <= 2 ? safeN : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1, (rowIdx, take) => {
        if (take === 2 && cols === 4) return rowIdx % 2 === 0 ? [3, 1] : [1, 3];
        if (take === 3 && cols === 4) return [1, 2, 1];
        return defaultSpansForRow(take, cols, rowIdx);
      });
      const cycle: KolajCellShape[] = ['rect', 'triangle-tl', 'circle', 'triangle-br'];
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape:
            c.colSpan >= 3
              ? 'rect'
              : cycle[idx % (safeN === 3 ? 3 : cycle.length)],
        })),
      };
    },
  },

  // ---- 4 GAYA KOLAJ SEGITIGA ----
  {
    id: 'gaya-tri-berselang',
    name: 'Segitiga Berselang',
    category: 'triangle',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape: idx % 2 === 0 ? 'triangle-up' : 'triangle-down',
        })),
      };
    },
  },
  {
    id: 'gaya-tri-fokus',
    name: 'Segitiga Fokus',
    category: 'triangle',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = safeN <= 3 ? buildHeroSideGrid(safeN, 'left') : buildSmartAutoGrid(safeN);
      return {
        ...base,
        cells: base.cells.map((c, idx) => ({
          ...c,
          shape: idx === 0 ? 'triangle-up' : idx % 2 === 1 ? 'triangle-down' : 'triangle-up',
        })),
      };
    },
  },
  {
    id: 'gaya-tri-piramid',
    name: 'Piramid Segitiga',
    category: 'triangle',
    resolve: (n) =>
      buildPyramidShapeGrid(n, (r, c) => ((r + c) % 2 === 0 ? 'triangle-up' : 'triangle-down')),
  },
  {
    id: 'gaya-tri-pepenjuru',
    name: 'Segitiga Pepenjuru',
    category: 'triangle',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c, idx) => ({
          ...c,
          shape: idx % 2 === 0 ? 'triangle-tl' : 'triangle-br',
        })),
      };
    },
  },

  // ---- 4 GAYA KOLAJ HEXAGON ----
  {
    id: 'gaya-hex-sarang',
    name: 'Sarang Hexagon',
    category: 'hexagon',
    resolve: (n) => buildHoneycombShapeGrid(n, 'hexagon'),
  },
  {
    id: 'gaya-hex-grid',
    name: 'Hexagon Grid',
    category: 'hexagon',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c) => ({ ...c, shape: 'hexagon' })),
      };
    },
  },
  {
    id: 'gaya-hex-orbit',
    name: 'Orbit Hexagon',
    category: 'hexagon',
    resolve: (n) => buildOrbitShapeGrid(n, 'hexagon'),
  },
  {
    id: 'gaya-hex-fokus',
    name: 'Hexagon Fokus',
    category: 'hexagon',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const base = safeN <= 3 ? buildHeroSideGrid(safeN, 'left') : buildSmartAutoGrid(safeN);
      return {
        ...base,
        cells: base.cells.map((c) => ({ ...c, shape: 'hexagon-flat' })),
      };
    },
  },

  // ---- 4 GAYA KOLAJ BINTANG ----
  {
    id: 'gaya-star-grid',
    name: 'Bintang Klasik',
    category: 'star',
    resolve: (n) => {
      const safeN = Math.max(1, Math.min(16, n));
      const cols = safeN === 1 ? 1 : safeN <= 4 ? 2 : safeN <= 9 ? 3 : 4;
      const res = buildZeroHoleRows(0, safeN, cols, 1);
      return {
        cols,
        rows: res.nextRow - 1,
        cells: res.cells.map((c) => ({ ...c, shape: 'star' })),
      };
    },
  },
  {
    id: 'gaya-star-orbit',
    name: 'Bintang Pusat',
    category: 'star',
    resolve: (n) =>
      buildOrbitShapeGrid(n, 'star', (idx) => (idx % 2 === 0 ? 'star-4' : 'star')),
  },
  {
    id: 'gaya-star-galaksi',
    name: 'Galaksi Bintang',
    category: 'star',
    resolve: (n) =>
      makeFreeformGrid(
        buildBubbleBoxes(n).map((b, idx) => ({
          ...b,
          shape: idx === 0 || idx % 2 === 0 ? 'star' : 'star-4',
        })),
        'star'
      ),
  },
  {
    id: 'gaya-star-piramid',
    name: 'Piramid Bintang',
    category: 'star',
    resolve: (n) => buildPyramidShapeGrid(n, () => 'star'),
  },
];

export const KOLAJ_ALL_LAYOUTS: KolajLayoutPreset[] = [
  ...KOLAJ_20_LAYOUTS,
  ...KOLAJ_GAYA_BARU_LAYOUTS,
];

export function getDefaultKolajLayoutId(photoCount: number): string {
  if (photoCount === 4) return 'grid-2-lajur';
  if (photoCount === 6 || photoCount === 9) return 'grid-3-lajur';
  if (photoCount === 12 || photoCount === 16) return 'grid-4-lajur';
  return 'auto-campuran';
}

/**
 * Shared exact pixel geometry resolver used by CSS preview, thumbnails, and Canvas export.
 * Guarantees 1:1 WYSIWYG output across all Hampar, Circle, Mosaic Petak+Circle, and Golden Ratio layouts.
 */
export function computeKolajCellRects(
  resolved: KolajResolvedGrid,
  boxW: number,
  boxH: number,
  gapPx: number
): KolajComputedRect[] {
  const safeGap = Math.max(0, gapPx);
  const pad = safeGap;
  const innerW = Math.max(8, boxW - pad * 2);
  const innerH = Math.max(8, boxH - pad * 2);

  if (resolved.mode === 'freeform') {
    return resolved.cells.map((cell) => {
      const nx = cell.x ?? 0;
      const ny = cell.y ?? 0;
      const nw = cell.w ?? 1;
      const nh = cell.h ?? 1;

      const rawX = pad + nx * innerW;
      const rawY = pad + ny * innerH;
      const rawW = nw * innerW;
      const rawH = nh * innerH;

      const insetLeft = nx > 0.002 ? safeGap / 2 : 0;
      const insetRight = nx + nw < 0.998 ? safeGap / 2 : 0;
      const insetTop = ny > 0.002 ? safeGap / 2 : 0;
      const insetBottom = ny + nh < 0.998 ? safeGap / 2 : 0;

      const bx = rawX + insetLeft;
      const by = rawY + insetTop;
      const bw = Math.max(4, rawW - insetLeft - insetRight);
      const bh = Math.max(4, rawH - insetTop - insetBottom);
      const shape: KolajCellShape = cell.shape || 'rect';

      if (isSquareInscribedShape(shape)) {
        const d = Math.min(bw, bh);
        return {
          slotIndex: cell.slotIndex,
          x: bx + (bw - d) / 2,
          y: by + (bh - d) / 2,
          w: d,
          h: d,
          shape,
          isHero: cell.isHero,
        };
      }

      return {
        slotIndex: cell.slotIndex,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        shape,
        isHero: cell.isHero,
      };
    });
  }

  const cols = Math.max(1, resolved.cols);
  const rows = Math.max(1, resolved.rows);
  const colWeights =
    resolved.colWeights && resolved.colWeights.length === cols
      ? resolved.colWeights
      : Array(cols).fill(1);
  const rowWeights =
    resolved.rowWeights && resolved.rowWeights.length === rows
      ? resolved.rowWeights
      : Array(rows).fill(1);

  const totalColW = colWeights.reduce((a, b) => a + b, 0) || cols;
  const totalRowH = rowWeights.reduce((a, b) => a + b, 0) || rows;

  const totalGapX = Math.max(0, cols - 1) * safeGap;
  const totalGapY = Math.max(0, rows - 1) * safeGap;
  const availW = Math.max(4, innerW - totalGapX);
  const availH = Math.max(4, innerH - totalGapY);

  const colWidths = colWeights.map((w) => (availW * w) / totalColW);
  const rowHeights = rowWeights.map((h) => (availH * h) / totalRowH);

  const colOffsets: number[] = [];
  let cx = pad;
  for (let c = 0; c < cols; c++) {
    colOffsets.push(cx);
    cx += colWidths[c] + safeGap;
  }

  const rowOffsets: number[] = [];
  let cy = pad;
  for (let r = 0; r < rows; r++) {
    rowOffsets.push(cy);
    cy += rowHeights[r] + safeGap;
  }

  return resolved.cells.map((cell) => {
    const c0 = Math.max(0, Math.min(cols - 1, cell.colStart - 1));
    const r0 = Math.max(0, Math.min(rows - 1, cell.rowStart - 1));
    const cEnd = Math.min(cols, c0 + Math.max(1, cell.colSpan));
    const rEnd = Math.min(rows, r0 + Math.max(1, cell.rowSpan));

    let w = Math.max(0, cEnd - c0 - 1) * safeGap;
    for (let c = c0; c < cEnd; c++) w += colWidths[c];

    let h = Math.max(0, rEnd - r0 - 1) * safeGap;
    for (let r = r0; r < rEnd; r++) h += rowHeights[r];

    const bx = colOffsets[c0];
    const by = rowOffsets[r0];
    const shape: KolajCellShape = cell.shape || 'rect';

    if (isSquareInscribedShape(shape)) {
      const d = Math.max(4, Math.min(w, h));
      return {
        slotIndex: cell.slotIndex,
        x: bx + (w - d) / 2,
        y: by + (h - d) / 2,
        w: d,
        h: d,
        shape,
        isHero: cell.isHero,
      };
    }

    return {
      slotIndex: cell.slotIndex,
      x: bx,
      y: by,
      w: Math.max(4, w),
      h: Math.max(4, h),
      shape,
      isHero: cell.isHero,
    };
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  const r = Math.max(0, Math.min(radius, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    let settled = false;
    const img = new Image();
    img.decoding = 'async';
    const done = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(result);
    };
    const timer = window.setTimeout(() => {
      img.src = '';
      done(null);
    }, 10000);
    if (src.startsWith('http://') || src.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => done(img.naturalWidth > 0 && img.naturalHeight > 0 ? img : null);
    img.onerror = () => done(null);
    img.src = src;
  });
}

export interface KolajImageTransform {
  panX: number;
  panY: number;
  scale: number;
}

export const DEFAULT_KOLAJ_IMAGE_TRANSFORM: KolajImageTransform = {
  panX: 0,
  panY: 0,
  scale: 1,
};

export interface ClampedCoverDrawRect {
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  maxOffsetX: number;
  maxOffsetY: number;
  clampedPanX: number;
  clampedPanY: number;
  clampedScale: number;
}

/**
 * Computes the exact cover-fitted image draw rectangle inside a collage cell
 * with manual pan (normalized [-1, 1]) and scale (>= 1.0) strictly clamped so
 * no empty edge gaps can ever appear at any aspect ratio or export resolution.
 */
export function computeClampedCoverDrawRect(
  cellW: number,
  cellH: number,
  imgW: number,
  imgH: number,
  transform?: Partial<KolajImageTransform>
): ClampedCoverDrawRect {
  const safeCellW = Math.max(1, cellW);
  const safeCellH = Math.max(1, cellH);
  const safeImgW = Math.max(1, imgW);
  const safeImgH = Math.max(1, imgH);

  const rawScale =
    typeof transform?.scale === 'number' && Number.isFinite(transform.scale)
      ? transform.scale
      : 1;
  const rawPanX =
    typeof transform?.panX === 'number' && Number.isFinite(transform.panX)
      ? transform.panX
      : 0;
  const rawPanY =
    typeof transform?.panY === 'number' && Number.isFinite(transform.panY)
      ? transform.panY
      : 0;

  const clampedScale = Math.max(1, Math.min(3, rawScale));
  const clampedPanX = Math.max(-1, Math.min(1, rawPanX));
  const clampedPanY = Math.max(-1, Math.min(1, rawPanY));

  const baseFitScale = Math.min(safeCellW / safeImgW, safeCellH / safeImgH);
  const drawW = safeImgW * baseFitScale * clampedScale;
  const drawH = safeImgH * baseFitScale * clampedScale;

  const maxOffsetX = Math.max(0, (drawW - safeCellW) / 2);
  const maxOffsetY = Math.max(0, (drawH - safeCellH) / 2);

  const offsetX = clampedPanX * maxOffsetX;
  const offsetY = clampedPanY * maxOffsetY;

  const drawX = (safeCellW - drawW) / 2 + offsetX;
  const drawY = (safeCellH - drawH) / 2 + offsetY;

  return {
    drawX,
    drawY,
    drawW,
    drawH,
    maxOffsetX,
    maxOffsetY,
    clampedPanX,
    clampedPanY,
    clampedScale,
  };
}

export interface FlattenKolajOptions {
  images: string[];
  imageTransforms?: KolajImageTransform[];
  layoutId: string;
  aspectRatioId: KolajAspectRatioId;
  gapPx: number;
  radiusPx: number;
  bgColor: string;
  previewReferenceWidthPx?: number;
  mimeType?: 'image/png' | 'image/jpeg';
  quality?: number;
}

/**
 * Flattens the collage layout cleanly into a single high-resolution PNG/JPEG Data URL
 * supporting rectangular, circular, mosaic petak+circle, golden ratio layouts, and per-slot pan/scale.
 */
export async function flattenKolajGridToPngDataUrl(
  options: FlattenKolajOptions
): Promise<{ dataUrl: string; width: number; height: number }> {
  const {
    images,
    imageTransforms,
    layoutId,
    aspectRatioId,
    gapPx,
    radiusPx,
    bgColor,
    previewReferenceWidthPx = 420,
    mimeType = 'image/png',
    quality = 1.0,
  } = options;

  const ratioSpec =
    KOLAJ_ASPECT_RATIOS.find((r) => r.id === aspectRatioId) || KOLAJ_ASPECT_RATIOS[0];
  const preset =
    KOLAJ_ALL_LAYOUTS.find((l) => l.id === layoutId) || KOLAJ_ALL_LAYOUTS[0];

  const count = Math.max(1, Math.min(16, images.length));
  const resolved = preset.resolve(count);

  const clamped = clampCanvasDimensions(ratioSpec.exportWidth, ratioSpec.exportHeight);
  const canvasW = clamped.width;
  const canvasH = clamped.height;
  const scaleFactor = canvasW / Math.max(240, previewReferenceWidthPx);
  const scaledGap = Math.round(Math.max(0, gapPx) * scaleFactor);
  const scaledRadius = Math.round(Math.max(0, radiusPx) * scaleFactor);
  const safeQuality = Math.max(0.6, Math.min(0.94, Number.isFinite(quality) ? quality : 0.91));

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    releaseCanvas(canvas);
    return { dataUrl: '', width: canvasW, height: canvasH };
  }

  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = bgColor || '#FFFFFF';
    ctx.fillRect(0, 0, canvasW, canvasH);

    const rects = computeKolajCellRects(resolved, canvasW, canvasH, scaledGap);

    // Load & draw collage photos sequentially (1 decoded GPU bitmap at a time)
    // to prevent peak-RAM OOM crashes on mobile when exporting 8-16 photo collages.
    for (const rect of rects) {
      const { x, y, w, h, shape, slotIndex } = rect;
      if (w <= 0 || h <= 0) continue;

      const slotUrl = slotIndex < count ? images[slotIndex] : '';
      const img = slotUrl ? await loadHtmlImage(slotUrl) : null;

      ctx.save();
      const polyPts = SHAPE_POLYGON_VERTICES[shape];
      if (shape === 'circle') {
        const r = Math.min(w, h) / 2;
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2);
        ctx.closePath();
      } else if (polyPts && polyPts.length >= 3) {
        ctx.beginPath();
        polyPts.forEach(([px, py], idx) => {
          const vx = x + px * w;
          const vy = y + py * h;
          if (idx === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        });
        ctx.closePath();
      } else {
        drawRoundedRectPath(ctx, x, y, w, h, scaledRadius);
      }
      ctx.clip();

      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const drawRect = computeClampedCoverDrawRect(
          w,
          h,
          iw,
          ih,
          imageTransforms?.[slotIndex]
        );
        try {
          ctx.drawImage(
            img,
            x + drawRect.drawX,
            y + drawRect.drawY,
            drawRect.drawW,
            drawRect.drawH
          );
        } catch {
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(x, y, w, h);
        }
      } else {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(x, y, w, h);
      }

      ctx.restore();
      if (img) {
        try {
          img.src = '';
        } catch {
          // ignore
        }
      }
    }

    const dataUrl =
      mimeType === 'image/jpeg'
        ? safeCanvasToDataUrl(canvas, 'image/jpeg', safeQuality)
        : safeCanvasToDataUrl(canvas, 'image/png');

    return {
      dataUrl,
      width: canvasW,
      height: canvasH,
    };
  } finally {
    releaseCanvas(canvas);
  }
}
