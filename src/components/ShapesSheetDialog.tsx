import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';

export const LUKIS_SHAPES_SHEET_URL =
  './assets/aistudio/IMG_20261115_101951_12a2f5b5.jpg';

export interface ShapesSheetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectShape: (
    dataUrl: string,
    width: number,
    height: number,
    shapeId?: string
  ) => void;
  theme?: 'lukis' | 'bentang' | 'surat' | 'lembar';
  strokeColor?: string;
  strokeWidthPx?: number;
  dashStyle?: 'solid' | 'dashed' | 'dotted';
  onNotice?: (message: string) => void;
}

type ShapeCategoryId = 'all' | 'asas' | 'blok3d' | 'simbol' | 'komik';

export type SvgPrimitive =
  | { tag: 'circle'; cx: number; cy: number; r: number; fillCurrent?: boolean }
  | { tag: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | {
      tag: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      ry?: number;
    }
  | { tag: 'polygon'; points: string }
  | { tag: 'path'; d: string; opacity?: number };

export interface VectorShapeDef {
  id: string;
  label: string;
  category: Exclude<ShapeCategoryId, 'all'>;
  primitives: SvgPrimitive[];
}

const SHAPE_CATEGORIES: Array<{ id: ShapeCategoryId; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'asas', label: 'Asas' },
  { id: 'blok3d', label: '3D & Blok' },
  { id: 'simbol', label: 'Simbol & Bintang' },
  { id: 'komik', label: 'Komik & Panah' },
];

export const SHAPE_ITEMS: VectorShapeDef[] = [
  // Asas
  {
    id: 'circle',
    label: 'Bulatan',
    category: 'asas',
    primitives: [{ tag: 'circle', cx: 24, cy: 24, r: 17 }],
  },
  {
    id: 'triangle',
    label: 'Segi Tiga',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '24,7 41,39 7,39' }],
  },
  {
    id: 'right-triangle',
    label: 'Segi Tiga Tepat',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '9,8 40,39 9,39' }],
  },
  {
    id: 'parallelogram',
    label: 'Segi Empat Selari',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '14,12 42,12 34,36 6,36' }],
  },
  {
    id: 'trapezoid',
    label: 'Trapezium',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '14,11 34,11 42,37 6,37' }],
  },
  {
    id: 'diamond',
    label: 'Rombus / Berlian',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '24,6 41,24 24,42 7,24' }],
  },
  {
    id: 'pentagon',
    label: 'Pentagon',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '24,7 40,19 34,39 14,39 8,19' }],
  },
  {
    id: 'hexagon',
    label: 'Heksagon',
    category: 'asas',
    primitives: [{ tag: 'polygon', points: '24,6 40,15 40,33 24,42 8,33 8,15' }],
  },
  {
    id: 'octagon',
    label: 'Oktagon',
    category: 'asas',
    primitives: [
      { tag: 'polygon', points: '17,7 31,7 41,17 41,31 31,41 17,41 7,31 7,17' },
    ],
  },
  {
    id: 'square',
    label: 'Segi Empat',
    category: 'asas',
    primitives: [{ tag: 'rect', x: 9, y: 9, width: 30, height: 30 }],
  },
  {
    id: 'rectangle',
    label: 'Segi Empat Tepat',
    category: 'asas',
    primitives: [{ tag: 'rect', x: 6, y: 13, width: 36, height: 22 }],
  },
  {
    id: 'rounded-rect',
    label: 'Segi Empat Bucu Bulat',
    category: 'asas',
    primitives: [
      { tag: 'rect', x: 6, y: 13, width: 36, height: 22, rx: 7, ry: 7 },
    ],
  },
  {
    id: 'oval',
    label: 'Bujur',
    category: 'asas',
    primitives: [{ tag: 'ellipse', cx: 24, cy: 24, rx: 18, ry: 12 }],
  },

  // 3D & Blok
  {
    id: 'cylinder',
    label: 'Silinder',
    category: 'blok3d',
    primitives: [
      { tag: 'ellipse', cx: 24, cy: 12, rx: 13, ry: 5 },
      {
        tag: 'path',
        d: 'M11 12V36C11 38.76 16.82 41 24 41C31.18 41 37 38.76 37 36V12',
      },
      {
        tag: 'path',
        d: 'M11 36C11 33.24 16.82 31 24 31C31.18 31 37 33.24 37 36',
        opacity: 0.45,
      },
    ],
  },
  {
    id: 'cube',
    label: 'Kiub',
    category: 'blok3d',
    primitives: [
      {
        tag: 'polygon',
        points: '24,6 40,14.5 40,33.5 24,42 8,33.5 8,14.5',
      },
      { tag: 'path', d: 'M8 14.5L24 23L40 14.5M24 23V42' },
    ],
  },
  {
    id: 'prism-box',
    label: 'Prisma / Kotak',
    category: 'blok3d',
    primitives: [
      { tag: 'rect', x: 7, y: 16, width: 24, height: 23 },
      { tag: 'path', d: 'M7 16L17 8H41V31L31 39M31 16L41 8' },
    ],
  },
  {
    id: 'semicircle',
    label: 'Separuh Bulatan',
    category: 'blok3d',
    primitives: [{ tag: 'path', d: 'M7 32A17 17 0 0 1 41 32Z' }],
  },
  {
    id: 'l-shape',
    label: 'Bentuk L',
    category: 'blok3d',
    primitives: [
      { tag: 'polygon', points: '10,7 22,7 22,29 38,29 38,41 10,41' },
    ],
  },
  {
    id: 'plus-block',
    label: 'Tambah Blok',
    category: 'blok3d',
    primitives: [
      {
        tag: 'polygon',
        points:
          '18,7 30,7 30,18 41,18 41,30 30,30 30,41 18,41 18,30 7,30 7,18 18,18',
      },
    ],
  },

  // Simbol & Bintang
  {
    id: 'heart',
    label: 'Hati',
    category: 'simbol',
    primitives: [
      {
        tag: 'path',
        d: 'M24 40C24 40 7 29.8 7 18.2C7 12.6 11.4 8.5 16.6 8.5C19.8 8.5 22.5 10.1 24 12.6C25.5 10.1 28.2 8.5 31.4 8.5C36.6 8.5 41 12.6 41 18.2C41 29.8 24 40 24 40Z',
      },
    ],
  },
  {
    id: 'smile',
    label: 'Senyum',
    category: 'simbol',
    primitives: [
      { tag: 'circle', cx: 24, cy: 24, r: 17 },
      { tag: 'circle', cx: 18, cy: 19.5, r: 1.5, fillCurrent: true },
      { tag: 'circle', cx: 30, cy: 19.5, r: 1.5, fillCurrent: true },
      {
        tag: 'path',
        d: 'M16.5 28.5C18.5 32 21.2 33.5 24 33.5C26.8 33.5 29.5 32 31.5 28.5',
      },
    ],
  },
  {
    id: 'star-4',
    label: 'Bintang 4 Bucu',
    category: 'simbol',
    primitives: [
      {
        tag: 'polygon',
        points: '24,6 28.5,19.5 42,24 28.5,28.5 24,42 19.5,28.5 6,24 19.5,19.5',
      },
    ],
  },
  {
    id: 'star-5',
    label: 'Bintang 5 Bucu',
    category: 'simbol',
    primitives: [
      {
        tag: 'polygon',
        points:
          '24,6 29.2,17.2 41.5,18.7 32.4,27.1 34.8,39.2 24,33.2 13.2,39.2 15.6,27.1 6.5,18.7 18.8,17.2',
      },
    ],
  },
  {
    id: 'star-6',
    label: 'Bintang 6 Bucu',
    category: 'simbol',
    primitives: [
      {
        tag: 'polygon',
        points:
          '24,5 29.5,14.5 40.5,14.5 35,24 40.5,33.5 29.5,33.5 24,43 18.5,33.5 7.5,33.5 13,24 7.5,14.5 18.5,14.5',
      },
    ],
  },
  {
    id: 'moon',
    label: 'Bulan',
    category: 'simbol',
    primitives: [
      {
        tag: 'path',
        d: 'M31.5 36.5A14.5 14.5 0 1 1 28.8 8.3A11.5 11.5 0 1 0 38.6 29.8A14.4 14.4 0 0 1 31.5 36.5Z',
      },
    ],
  },
  {
    id: 'cloud',
    label: 'Awan',
    category: 'simbol',
    primitives: [
      {
        tag: 'path',
        d: 'M13 35H35.5C39.6 35 43 31.8 43 27.8C43 24 40.1 21 36.4 20.7C35.2 14.6 29.8 10 23.3 10C16 10 10.1 15.8 10 23C6.6 23.7 4 26.7 4 30.2C4 32.9 6.2 35 8.9 35H13Z',
      },
    ],
  },
  {
    id: 'badge',
    label: 'Lencana',
    category: 'simbol',
    primitives: [
      { tag: 'circle', cx: 24, cy: 18.5, r: 11 },
      { tag: 'path', d: 'M18.2 27.8L15 41L24 36.5L33 41L29.8 27.8' },
    ],
  },
  {
    id: 'house',
    label: 'Rumah',
    category: 'simbol',
    primitives: [
      { tag: 'path', d: 'M7 23L24 8L41 23' },
      { tag: 'path', d: 'M12 20V39H36V20' },
      { tag: 'rect', x: 20, y: 28, width: 8, height: 11 },
    ],
  },
  {
    id: 'magnifier',
    label: 'Kanta',
    category: 'simbol',
    primitives: [
      { tag: 'circle', cx: 21, cy: 21, r: 12 },
      { tag: 'path', d: 'M30 30L40.5 40.5' },
    ],
  },
  {
    id: 'gear',
    label: 'Gear',
    category: 'simbol',
    primitives: [
      { tag: 'circle', cx: 24, cy: 24, r: 6 },
      {
        tag: 'path',
        d: 'M24 6V10.5M24 37.5V42M6 24H10.5M37.5 24H42M11.3 11.3L14.5 14.5M33.5 33.5L36.7 36.7M36.7 11.3L33.5 14.5M14.5 33.5L11.3 36.7',
      },
      { tag: 'circle', cx: 24, cy: 24, r: 13.5 },
    ],
  },
  {
    id: 'infinity',
    label: 'Infiniti',
    category: 'simbol',
    primitives: [
      {
        tag: 'path',
        d: 'M14.5 17C10.4 17 7 20.1 7 24C7 27.9 10.4 31 14.5 31C20.2 31 27.8 17 33.5 17C37.6 17 41 20.1 41 24C41 27.9 37.6 31 33.5 31C27.8 31 20.2 17 14.5 17Z',
      },
    ],
  },
  {
    id: 'math-plus',
    label: 'Tambah (+)',
    category: 'simbol',
    primitives: [{ tag: 'path', d: 'M24 9V39M9 24H39' }],
  },
  {
    id: 'math-minus',
    label: 'Tolak (−)',
    category: 'simbol',
    primitives: [{ tag: 'path', d: 'M9 24H39' }],
  },
  {
    id: 'math-multiply',
    label: 'Darab (×)',
    category: 'simbol',
    primitives: [{ tag: 'path', d: 'M12 12L36 36M36 12L12 36' }],
  },
  {
    id: 'math-divide',
    label: 'Bahagi (÷)',
    category: 'simbol',
    primitives: [
      { tag: 'path', d: 'M9 24H39' },
      { tag: 'circle', cx: 24, cy: 13.5, r: 2.3, fillCurrent: true },
      { tag: 'circle', cx: 24, cy: 34.5, r: 2.3, fillCurrent: true },
    ],
  },
  {
    id: 'math-equals',
    label: 'Sama Dengan (=)',
    category: 'simbol',
    primitives: [{ tag: 'path', d: 'M9 18.5H39M9 29.5H39' }],
  },
  {
    id: 'math-notequal',
    label: 'Tidak Sama (≠)',
    category: 'simbol',
    primitives: [{ tag: 'path', d: 'M9 18.5H39M9 29.5H39M31 9L17 39' }],
  },

  // Komik & Panah
  {
    id: 'speech-oval',
    label: 'Buih Kata Bujur',
    category: 'komik',
    primitives: [
      {
        tag: 'path',
        d: 'M24 9C13.5 9 6 15.2 6 22.8C6 27.1 8.4 30.9 12.2 33.4L10.5 41L19.4 36.1C20.9 36.4 22.4 36.6 24 36.6C34.5 36.6 42 30.4 42 22.8C42 15.2 34.5 9 24 9Z',
      },
    ],
  },
  {
    id: 'speech-rect',
    label: 'Buih Kata Kotak',
    category: 'komik',
    primitives: [
      {
        tag: 'path',
        d: 'M10 10H38A4 4 0 0 1 42 14V29A4 4 0 0 1 38 33H22L13 40V33H10A4 4 0 0 1 6 29V14A4 4 0 0 1 10 10Z',
      },
    ],
  },
  {
    id: 'thought-cloud',
    label: 'Awan Fikiran',
    category: 'komik',
    primitives: [
      {
        tag: 'path',
        d: 'M14 29H35.5C39 29 42 26.3 42 22.8C42 19.6 39.5 17 36.3 16.7C35.2 11.7 30.7 8 25.2 8C19.2 8 14.3 12.5 13.8 18.2C10.5 18.8 8 21.5 8 24.8C8 27.2 10.7 29 14 29Z',
      },
      { tag: 'circle', cx: 15, cy: 35, r: 2.6 },
      { tag: 'circle', cx: 10, cy: 40.5, r: 1.6 },
    ],
  },
  {
    id: 'ribbon-scroll',
    label: 'Reben / Scroll',
    category: 'komik',
    primitives: [
      { tag: 'path', d: 'M11 14H37V30H11Z' },
      { tag: 'path', d: 'M11 22H6L9 26.5L6 31H15V30' },
      { tag: 'path', d: 'M37 22H42L39 26.5L42 31H33V30' },
    ],
  },
  {
    id: 'cursor',
    label: 'Kursor',
    category: 'komik',
    primitives: [
      {
        tag: 'polygon',
        points: '13,7 36,24 25,26.5 31,38.5 25.5,41 19.5,29 12,35.5',
      },
    ],
  },
  {
    id: 'curved-arrow',
    label: 'Panah Melengkung',
    category: 'komik',
    primitives: [
      { tag: 'path', d: 'M8 36C8 21 18 14 35 14' },
      { tag: 'path', d: 'M28 7L38 14L28 21' },
    ],
  },
  {
    id: 'double-arrow',
    label: 'Panah Dua Hala',
    category: 'komik',
    primitives: [
      { tag: 'path', d: 'M10 24H38' },
      { tag: 'path', d: 'M17 15L8 24L17 33' },
      { tag: 'path', d: 'M31 15L40 24L31 33' },
    ],
  },
];

const THEME_CLASSES: Record<
  NonNullable<ShapesSheetDialogProps['theme']>,
  {
    border: string;
    headerBg: string;
    headerTitle: string;
    closeBtn: string;
    tabActive: string;
    tabIdle: string;
    sectionLabel: string;
    cardIdle: string;
    cardActive: string;
    iconColor: string;
  }
> = {
  lukis: {
    border: 'border-[#d8b4fe]',
    headerBg: 'bg-[#faf5ff] border-b border-[#e9d5ff]',
    headerTitle: 'text-[#581C87]',
    closeBtn:
      'bg-white hover:bg-[#f3e8ff] border border-[#d8b4fe] text-[#581C87]',
    tabActive: 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs',
    tabIdle:
      'bg-white text-[#6B21A8] border-[#e2d9f3] hover:bg-[#faf5ff] hover:border-[#d8b4fe]',
    sectionLabel: 'text-[#6B21A8]',
    cardIdle:
      'bg-[#faf5ff] border-[#e2d9f3] hover:bg-[#f3e8ff] hover:border-[#c084fc]',
    cardActive:
      'bg-[#f3e8ff] border-[#9333EA] ring-2 ring-[#9333EA]/30 shadow-md',
    iconColor: 'text-[#3B0764]',
  },
  bentang: {
    border: 'border-orange-200',
    headerBg: 'bg-orange-50 border-b border-orange-100',
    headerTitle: 'text-[#9A3412]',
    closeBtn:
      'bg-white hover:bg-orange-100 border border-orange-200 text-[#9A3412]',
    tabActive: 'bg-[#EA580C] text-white border-[#EA580C] shadow-xs',
    tabIdle: 'bg-white text-[#9A3412] border-orange-200 hover:bg-orange-50',
    sectionLabel: 'text-[#9A3412]',
    cardIdle:
      'bg-[#fff7ed] border-orange-200 hover:bg-orange-100/70 hover:border-orange-300',
    cardActive:
      'bg-orange-100 border-[#EA580C] ring-2 ring-orange-400/35 shadow-md',
    iconColor: 'text-[#7C2D12]',
  },
  surat: {
    border: 'border-indigo-200',
    headerBg: 'bg-indigo-50 border-b border-indigo-100',
    headerTitle: 'text-[#040D54]',
    closeBtn:
      'bg-white hover:bg-indigo-100 border border-indigo-200 text-[#040D54]',
    tabActive: 'bg-[#234BFA] text-white border-[#234BFA] shadow-xs',
    tabIdle: 'bg-white text-[#1E3A8A] border-indigo-200 hover:bg-indigo-50',
    sectionLabel: 'text-[#1E3A8A]',
    cardIdle:
      'bg-[#eef2ff] border-indigo-200 hover:bg-indigo-100/70 hover:border-indigo-300',
    cardActive:
      'bg-indigo-100 border-[#234BFA] ring-2 ring-indigo-400/35 shadow-md',
    iconColor: 'text-[#040D54]',
  },
  lembar: {
    border: 'border-emerald-200',
    headerBg: 'bg-emerald-50 border-b border-emerald-100',
    headerTitle: 'text-[#064E3B]',
    closeBtn:
      'bg-white hover:bg-emerald-100 border border-emerald-200 text-[#064E3B]',
    tabActive: 'bg-[#0F6B33] text-white border-[#0F6B33] shadow-xs',
    tabIdle: 'bg-white text-[#065F46] border-emerald-200 hover:bg-emerald-50',
    sectionLabel: 'text-[#065F46]',
    cardIdle:
      'bg-[#ecfdf5] border-emerald-200 hover:bg-emerald-100/70 hover:border-emerald-300',
    cardActive:
      'bg-emerald-100 border-[#0F6B33] ring-2 ring-emerald-400/35 shadow-md',
    iconColor: 'text-[#064E3B]',
  },
};

export function renderPrimitiveNode(
  p: SvgPrimitive,
  idx: number,
  fillColor?: string,
  strokeColor?: string,
  strokeWidth?: number
): React.ReactNode {
  const hasCustomStyle =
    fillColor !== undefined ||
    strokeColor !== undefined ||
    strokeWidth !== undefined;
  const styleProps = hasCustomStyle
    ? {
        fill: fillColor ?? 'none',
        stroke: strokeColor ?? 'currentColor',
        strokeWidth: strokeWidth ?? 2,
        vectorEffect: 'non-scaling-stroke' as const,
      }
    : {};

  switch (p.tag) {
    case 'circle':
      return (
        <circle
          key={idx}
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          fill={
            p.fillCurrent
              ? strokeColor || 'currentColor'
              : hasCustomStyle
              ? fillColor ?? 'none'
              : 'none'
          }
          stroke={
            p.fillCurrent
              ? 'none'
              : hasCustomStyle
              ? strokeColor ?? 'currentColor'
              : 'currentColor'
          }
          {...(hasCustomStyle && !p.fillCurrent
            ? {
                strokeWidth: strokeWidth ?? 2,
                vectorEffect: 'non-scaling-stroke' as const,
              }
            : {})}
        />
      );
    case 'ellipse':
      return (
        <ellipse
          key={idx}
          cx={p.cx}
          cy={p.cy}
          rx={p.rx}
          ry={p.ry}
          {...styleProps}
        />
      );
    case 'rect':
      return (
        <rect
          key={idx}
          x={p.x}
          y={p.y}
          width={p.width}
          height={p.height}
          rx={p.rx}
          ry={p.ry}
          {...styleProps}
        />
      );
    case 'polygon':
      return <polygon key={idx} points={p.points} {...styleProps} />;
    case 'path':
      return (
        <path
          key={idx}
          d={p.d}
          opacity={p.opacity}
          {...(hasCustomStyle
            ? {
                fill: fillColor ?? 'none',
                stroke: strokeColor ?? 'currentColor',
                strokeWidth: strokeWidth ?? 2,
                vectorEffect: 'non-scaling-stroke' as const,
              }
            : {})}
        />
      );
  }
}

function serializePrimitive(p: SvgPrimitive, color: string): string {
  switch (p.tag) {
    case 'circle':
      return p.fillCurrent
        ? `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="${color}" stroke="none"/>`
        : `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}"/>`;
    case 'ellipse':
      return `<ellipse cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}"/>`;
    case 'rect': {
      const rxAttr = p.rx !== undefined ? ` rx="${p.rx}"` : '';
      const ryAttr = p.ry !== undefined ? ` ry="${p.ry}"` : '';
      return `<rect x="${p.x}" y="${p.y}" width="${p.width}" height="${p.height}"${rxAttr}${ryAttr}/>`;
    }
    case 'polygon':
      return `<polygon points="${p.points}"/>`;
    case 'path': {
      const opAttr = p.opacity !== undefined ? ` opacity="${p.opacity}"` : '';
      return `<path d="${p.d}"${opAttr}/>`;
    }
  }
}

export function renderShapeVectorDataUrl(
  shapeId: string,
  rawColor: string,
  strokeWidthPx = 12,
  dashStyle: 'solid' | 'dashed' | 'dotted' = 'solid',
  smoothingPct = 0,
  hardnessPct = 100
): Promise<string> {
  const shape = SHAPE_ITEMS.find((item) => item.id === shapeId);
  if (!shape) {
    return Promise.reject(new Error(`Bentuk "${shapeId}" tidak ditemui`));
  }
  const safeColor = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(rawColor || '')
    ? rawColor
    : '#0A0A0A';
  const clampedPx = Math.max(2, Math.min(60, strokeWidthPx));
  const svgStrokeW = 0.8 + (clampedPx / 60) * 6.8;
  const dashAttr =
    dashStyle === 'dashed'
      ? ` stroke-dasharray="${(svgStrokeW * 2.2 + 2.2).toFixed(2)} ${(
          svgStrokeW * 1.4 +
          1.8
        ).toFixed(2)}"`
      : dashStyle === 'dotted'
      ? ` stroke-dasharray="0.1 ${(svgStrokeW * 1.9 + 1.6).toFixed(2)}"`
      : '';
  const size = 256;
  const bodyMarkup = shape.primitives
    .map((p) => serializePrimitive(p, safeColor))
    .join('');
  // Generous padded viewBox (-8..56) so thick 60px strokes never clip at canvas edges
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 64 64" width="${size}" height="${size}" fill="none" stroke="${safeColor}" stroke-width="${svgStrokeW.toFixed(
    2
  )}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}>${bodyMarkup}</svg>`;
  const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.clearRect(0, 0, size, size);
      const softPx =
        (Math.max(0, smoothingPct) / 100) * 1.8 +
        ((100 - Math.max(0, Math.min(100, hardnessPct))) / 100) * 1.2;
      if (softPx > 0.15) {
        ctx.filter = `blur(${softPx.toFixed(2)}px)`;
      }
      ctx.drawImage(img, 0, 0, size, size);
      ctx.filter = 'none';
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Gagal menjana bentuk SVG'));
    img.src = svgUrl;
  });
}

export function renderShapeFilledSvgUrl(
  shapeId: string,
  rawColor: string,
  size = 512
): string | null {
  const shape = SHAPE_ITEMS.find((item) => item.id === shapeId);
  if (!shape) return null;
  const safeColor = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(rawColor || '')
    ? rawColor
    : '#7C3AED';
  const bodyMarkup = shape.primitives
    .map((p) => {
      switch (p.tag) {
        case 'circle':
          return `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="${safeColor}" stroke="none"/>`;
        case 'ellipse':
          return `<ellipse cx="${p.cx}" cy="${p.cy}" rx="${p.rx}" ry="${p.ry}" fill="${safeColor}" stroke="none"/>`;
        case 'rect': {
          const rxAttr = p.rx !== undefined ? ` rx="${p.rx}"` : '';
          const ryAttr = p.ry !== undefined ? ` ry="${p.ry}"` : '';
          return `<rect x="${p.x}" y="${p.y}" width="${p.width}" height="${p.height}"${rxAttr}${ryAttr} fill="${safeColor}" stroke="none"/>`;
        }
        case 'polygon':
          return `<polygon points="${p.points}" fill="${safeColor}" stroke="none"/>`;
        case 'path': {
          const opAttr = p.opacity !== undefined ? ` opacity="${p.opacity}"` : '';
          return `<path d="${p.d}"${opAttr} fill="${safeColor}" stroke="none"/>`;
        }
      }
    })
    .join('');
  // Exact same padded viewBox (-8..56) as renderShapeVectorDataUrl for pixel-for-pixel alignment
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 64 64" width="${size}" height="${size}" fill="${safeColor}" stroke="none">${bodyMarkup}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

function renderShapeToPngDataUrl(
  shape: VectorShapeDef,
  rawColor: string,
  strokeWidthPx = 12,
  dashStyle: 'solid' | 'dashed' | 'dotted' = 'solid'
): Promise<string> {
  return renderShapeVectorDataUrl(shape.id, rawColor, strokeWidthPx, dashStyle);
}

export const ShapesSheetDialog: React.FC<ShapesSheetDialogProps> = ({
  isOpen,
  onClose,
  onSelectShape,
  theme = 'lukis',
  strokeColor = '#0A0A0A',
  strokeWidthPx = 12,
  dashStyle = 'solid',
  onNotice,
}) => {
  const [activeCategory, setActiveCategory] = useState<ShapeCategoryId>('all');
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);

  const groupedSections = useMemo(() => {
    const targetCats =
      activeCategory === 'all'
        ? SHAPE_CATEGORIES.filter(
            (c): c is { id: Exclude<ShapeCategoryId, 'all'>; label: string } =>
              c.id !== 'all'
          )
        : SHAPE_CATEGORIES.filter(
            (c): c is { id: Exclude<ShapeCategoryId, 'all'>; label: string } =>
              c.id === activeCategory
          );
    return targetCats.map((cat) => ({
      ...cat,
      items: SHAPE_ITEMS.filter((item) => item.category === cat.id),
    }));
  }, [activeCategory]);

  if (!isOpen) return null;

  const styles = THEME_CLASSES[theme];

  const handlePickShape = async (shape: VectorShapeDef) => {
    setSelectedShapeId(shape.id);
    try {
      const dataUrl = await renderShapeToPngDataUrl(
        shape,
        strokeColor,
        strokeWidthPx,
        dashStyle
      );
      onSelectShape(dataUrl, 256, 256, shape.id);
    } catch {
      onNotice?.('Tidak dapat memasukkan bentuk ke atas kanvas.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dialog Bentuk (Shapes)"
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-slate-900/35 backdrop-blur-[2px] flex items-center justify-center p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[400px] sm:max-w-[460px] max-h-[82vh] bg-white border ${styles.border} rounded-[22px] shadow-[0_22px_52px_rgba(88,28,135,0.22)] overflow-hidden flex flex-col`}
      >
        {/* Header */}
        <div
          className={`px-4 py-3 flex items-center justify-between gap-2 shrink-0 ${styles.headerBg}`}
        >
          <span
            className={`text-sm font-extrabold tracking-tight truncate ${styles.headerTitle}`}
          >
            Bentuk (Shapes)
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog bentuk"
            title="Tutup"
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${styles.closeBtn}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-3 py-2 bg-white border-b border-purple-100/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {SHAPE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive ? styles.tabActive : styles.tabIdle
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Categorized Card Grid */}
        <div className="p-3.5 bg-white overflow-y-auto flex-1 space-y-4">
          {groupedSections.map((section) => (
            <section key={section.id} className="space-y-2">
              {activeCategory === 'all' && (
                <div className="flex items-center justify-between px-0.5">
                  <h3
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${styles.sectionLabel}`}
                  >
                    {section.label}
                  </h3>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {section.items.length}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 sm:gap-3">
                {section.items.map((shape) => {
                  const isSelected = selectedShapeId === shape.id;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => handlePickShape(shape)}
                      title={shape.label}
                      aria-label={shape.label}
                      className={`aspect-square w-full min-h-[58px] rounded-2xl border flex items-center justify-center p-2 transition-all active:scale-95 cursor-pointer ${
                        isSelected ? styles.cardActive : styles.cardIdle
                      } ${styles.iconColor}`}
                    >
                      <svg
                        viewBox="0 0 48 48"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="w-7 h-7 sm:w-8 sm:h-8 pointer-events-none"
                      >
                        {shape.primitives.map((p, idx) =>
                          renderPrimitiveNode(p, idx)
                        )}
                      </svg>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
