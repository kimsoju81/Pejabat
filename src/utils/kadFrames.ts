import {
  KadFrameCategory,
  KadFrameLayout,
  KadFrameLayoutGroup,
  KadFrameStyle,
} from '../types/pejabat';

export interface KadFrameCategoryMeta {
  id: KadFrameCategory;
  label: string;
}

export interface KadFrameOption {
  id: KadFrameStyle;
  category: KadFrameCategory;
  label: string;
  shortLabel: string;
  /** Inner SVG markup for a 100x100 top-left corner motif using currentColor */
  cornerSvgInner?: string;
  /** Optional subtle center crest / top-edge SVG markup (viewBox 0 0 120 28) */
  crestSvgInner?: string;
  /** Optional border dash style for full frames */
  borderVariant?: 'solid' | 'double' | 'dashed' | 'dotted' | 'stamp' | 'polaroid' | 'artdeco' | 'none' | 'bold-offset';
}

export interface KadFrameLayoutGroupMeta {
  id: KadFrameLayoutGroup;
  label: string;
  shortLabel: string;
  description: string;
}

export interface KadFrameLayoutOption {
  id: KadFrameLayout;
  group: KadFrameLayoutGroup;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export const DEFAULT_KAD_FRAME_CATEGORY: KadFrameCategory = 'asas';
export const DEFAULT_KAD_FRAME_LAYOUT: KadFrameLayout = 'penuh-rapat';

export const KAD_FRAME_CATEGORIES: KadFrameCategoryMeta[] = [
  { id: 'asas', label: 'Bingkai Asas' },
  { id: 'botani', label: 'Bingkai Botani' },
  { id: 'kerawang', label: 'Bingkai Kerawang' },
  { id: 'vintaj', label: 'Bingkai Vintaj' },
  { id: 'bermusim', label: 'Bingkai Bermusim' },
];

export const KAD_FRAME_OPTIONS: KadFrameOption[] = [
  // ─── 1. Bingkai Asas (6) ────────────────────────────────────────────────────
  { id: 'none', category: 'asas', label: 'Tiada Bingkai', shortLabel: 'Tiada', borderVariant: 'none' },
  { id: 'arch', category: 'asas', label: 'Lengkung / Arch', shortLabel: 'Lengkung', borderVariant: 'solid' },
  { id: 'circle', category: 'asas', label: 'Bulat / Circle', shortLabel: 'Bulat', borderVariant: 'solid' },
  { id: 'double', category: 'asas', label: 'Garis Berganda', shortLabel: 'Berganda', borderVariant: 'double' },
  { id: 'rounded', category: 'asas', label: 'Kotak Sudut Bulat', shortLabel: 'Sudut Bulat', borderVariant: 'solid' },
  { id: 'bold-offset', category: 'asas', label: 'Garis Tebal Offset', shortLabel: 'Tebal Offset', borderVariant: 'bold-offset' },

  // ─── 2. Bingkai Botani (6) ──────────────────────────────────────────────────
  {
    id: 'botani-zaitun',
    category: 'botani',
    label: 'Daun Zaitun',
    shortLabel: 'Daun Zaitun',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M12 86 C16 54, 34 28, 86 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M24 62 C12 58, 12 48, 22 44 C26 52, 26 56, 24 62Z" fill="currentColor" opacity="0.8"/>
      <path d="M31 52 C42 54, 46 64, 38 70 C32 64, 30 58, 31 52Z" fill="currentColor" opacity="0.55"/>
      <path d="M40 38 C28 32, 30 22, 40 20 C44 28, 44 33, 40 38Z" fill="currentColor" opacity="0.85"/>
      <path d="M48 30 C58 34, 62 42, 54 48 C48 42, 46 36, 48 30Z" fill="currentColor" opacity="0.5"/>
      <path d="M62 20 C58 10, 68 8, 74 14 C69 18, 66 20, 62 20Z" fill="currentColor" opacity="0.8"/>
      <circle cx="29" cy="44" r="2.6" fill="currentColor"/>
      <circle cx="52" cy="24" r="2.4" fill="currentColor"/>`,
    crestSvgInner: `
      <path d="M14 14 Q36 14 50 14 M70 14 Q84 14 106 14" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>
      <path d="M60 14 C52 6, 46 14, 52 20 C56 18, 59 16, 60 14Z" fill="currentColor" opacity="0.85"/>
      <path d="M60 14 C68 6, 74 14, 68 20 C64 18, 61 16, 60 14Z" fill="currentColor" opacity="0.85"/>`,
  },
  {
    id: 'botani-ranting',
    category: 'botani',
    label: 'Ranting Halus',
    shortLabel: 'Ranting',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M10 88 Q12 40 34 22 Q54 10 88 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M18 58 L30 50 M26 42 L38 38 M42 26 L44 15 M62 18 L66 8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
      <circle cx="32" cy="49" r="3" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="40" cy="37" r="2.2" fill="currentColor" opacity="0.75"/>
      <circle cx="44" cy="14" r="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="67" cy="8" r="2" fill="currentColor" opacity="0.75"/>
      <circle cx="14" cy="70" r="2" fill="currentColor" opacity="0.65"/>`,
    crestSvgInner: `
      <path d="M12 14 H108" stroke="currentColor" stroke-width="1.2" opacity="0.55"/>
      <circle cx="60" cy="14" r="3" fill="currentColor"/>
      <circle cx="48" cy="14" r="1.8" fill="none" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="72" cy="14" r="1.8" fill="none" stroke="currentColor" stroke-width="1.2"/>`,
  },
  {
    id: 'botani-bunga',
    category: 'botani',
    label: 'Bunga Sudut',
    shortLabel: 'Bunga Sudut',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M12 78 C12 44, 44 12, 78 12" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.75"/>
      <g transform="translate(28,28)">
        <circle cx="0" cy="-9" r="6" fill="currentColor" opacity="0.68"/>
        <circle cx="9" cy="-2" r="6" fill="currentColor" opacity="0.55"/>
        <circle cx="5" cy="8" r="6" fill="currentColor" opacity="0.68"/>
        <circle cx="-6" cy="8" r="6" fill="currentColor" opacity="0.55"/>
        <circle cx="-9" cy="-2" r="6" fill="currentColor" opacity="0.68"/>
        <circle cx="0" cy="0" r="4" fill="currentColor"/>
      </g>
      <path d="M44 19 C56 12, 66 18, 56 26 C50 26, 46 22, 44 19Z" fill="currentColor" opacity="0.45"/>
      <path d="M19 44 C12 56, 18 66, 26 56 C26 50, 22 46, 19 44Z" fill="currentColor" opacity="0.45"/>`,
    crestSvgInner: `
      <path d="M10 14 H48 M72 14 H110" stroke="currentColor" stroke-width="1.3" opacity="0.6"/>
      <circle cx="60" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="60" cy="14" r="2" fill="currentColor"/>`,
  },
  {
    id: 'botani-paku',
    category: 'botani',
    label: 'Pucuk Paku',
    shortLabel: 'Pucuk Paku',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M14 86 C14 48, 28 24, 62 18 C74 16, 78 24, 72 30 C67 35, 59 31, 61 25" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M15 70 L28 65 M16 58 L30 53 M20 46 L35 42 M28 34 L42 33 M39 26 L50 29" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="0.82"/>
      <path d="M14 68 L6 62 M15 56 L7 48 M20 44 L12 36 M29 33 L24 23 M41 25 L40 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.58"/>`,
    crestSvgInner: `
      <path d="M16 14 H44 M76 14 H104" stroke="currentColor" stroke-width="1.3" opacity="0.65"/>
      <path d="M60 6 C54 14, 54 20, 60 22 C66 20, 66 14, 60 6Z" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  },
  {
    id: 'botani-jambangan',
    category: 'botani',
    label: 'Jambangan Minimalis',
    shortLabel: 'Jambangan',
    borderVariant: 'double',
    cornerSvgInner: `
      <path d="M10 10 L10 52 M10 10 L52 10" stroke="currentColor" stroke-width="1.5" opacity="0.7"/>
      <path d="M12 68 C22 46, 46 22, 68 12" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.6"/>
      <path d="M30 30 Q20 16 32 14 Q38 22 30 30Z" fill="currentColor" opacity="0.75"/>
      <path d="M30 30 Q16 20 14 32 Q22 38 30 30Z" fill="currentColor" opacity="0.55"/>
      <path d="M30 30 Q44 38 40 26 Q34 26 30 30Z" fill="currentColor" opacity="0.45"/>
      <circle cx="52" cy="19" r="3" fill="currentColor" opacity="0.8"/>
      <circle cx="19" cy="52" r="3" fill="currentColor" opacity="0.8"/>`,
    crestSvgInner: `
      <path d="M14 14 H46 M74 14 H106" stroke="currentColor" stroke-width="1.2" opacity="0.6"/>
      <path d="M52 14 Q60 6 68 14 Q60 22 52 14Z" fill="currentColor" opacity="0.75"/>`,
  },
  {
    id: 'botani-eucalyptus',
    category: 'botani',
    label: 'Daun Eucalyptus',
    shortLabel: 'Eucalyptus',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M14 88 C18 52, 36 24, 86 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="22" cy="64" rx="8" ry="6" transform="rotate(-35 22 64)" fill="currentColor" opacity="0.65"/>
      <ellipse cx="32" cy="54" rx="8.5" ry="6.2" transform="rotate(20 32 54)" fill="currentColor" opacity="0.42"/>
      <ellipse cx="34" cy="36" rx="9" ry="6.8" transform="rotate(-25 34 36)" fill="currentColor" opacity="0.7"/>
      <ellipse cx="50" cy="32" rx="8" ry="6" transform="rotate(28 50 32)" fill="currentColor" opacity="0.42"/>
      <ellipse cx="56" cy="18" rx="8.2" ry="5.8" transform="rotate(-12 56 18)" fill="currentColor" opacity="0.68"/>
      <ellipse cx="72" cy="16" rx="6.5" ry="4.5" transform="rotate(14 72 16)" fill="currentColor" opacity="0.5"/>`,
    crestSvgInner: `
      <ellipse cx="46" cy="14" rx="6" ry="3.6" fill="currentColor" opacity="0.5"/>
      <ellipse cx="74" cy="14" rx="6" ry="3.6" fill="currentColor" opacity="0.5"/>
      <circle cx="60" cy="14" r="3" fill="currentColor" opacity="0.85"/>`,
  },

  // ─── 3. Bingkai Kerawang (6) ────────────────────────────────────────────────
  {
    id: 'kerawang-emas',
    category: 'kerawang',
    label: 'Kerawang Emas',
    shortLabel: 'Kerawang',
    borderVariant: 'double',
    cornerSvgInner: `
      <path d="M8 78 V18 Q8 8 18 8 H78" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <path d="M16 62 V24 Q16 16 24 16 H62" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.75"/>
      <path d="M18 18 C32 18, 42 28, 36 38 C32 44, 24 42, 24 34 C24 28, 30 28, 30 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M38 18 C48 18, 52 24, 52 14 M18 38 C18 48, 24 52, 14 52" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="18" cy="18" r="3.2" fill="currentColor"/>`,
    crestSvgInner: `
      <path d="M8 14 H44 M76 14 H112" stroke="currentColor" stroke-width="1.4"/>
      <path d="M44 14 Q52 4 60 14 Q68 24 76 14" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="60" cy="14" r="2.6" fill="currentColor"/>`,
  },
  {
    id: 'kerawang-awan',
    category: 'kerawang',
    label: 'Awan Larat',
    shortLabel: 'Awan Larat',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M12 80 C12 58, 24 58, 24 46 C24 34, 14 34, 16 24 C18 14, 30 14, 34 22 C38 30, 30 36, 26 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M22 18 C38 12, 46 24, 56 22 C66 20, 68 12, 78 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M46 24 C50 32, 42 38, 38 34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="20" cy="64" r="2.2" fill="currentColor" opacity="0.75"/>
      <circle cx="66" cy="14" r="2.2" fill="currentColor" opacity="0.75"/>`,
    crestSvgInner: `
      <path d="M10 14 C24 4, 36 24, 50 14 C56 10, 64 10, 70 14 C84 24, 96 4, 110 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'kerawang-filigree',
    category: 'kerawang',
    label: 'Filigree Klasik',
    shortLabel: 'Filigree',
    borderVariant: 'double',
    cornerSvgInner: `
      <path d="M10 72 C10 38, 38 10, 72 10" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <path d="M12 12 L42 42" stroke="currentColor" stroke-width="1.2" opacity="0.6"/>
      <path d="M22 22 C32 10, 48 16, 42 28 C38 36, 28 32, 28 24" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <path d="M22 22 C10 32, 16 48, 28 42 C36 38, 32 28, 24 28" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="3" fill="currentColor"/>
      <circle cx="44" cy="44" r="2.2" fill="currentColor"/>`,
    crestSvgInner: `
      <path d="M10 14 H48 M72 14 H110" stroke="currentColor" stroke-width="1.2"/>
      <path d="M48 14 Q60 3 72 14 Q60 25 48 14Z" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="60" cy="14" r="2.5" fill="currentColor"/>`,
  },
  {
    id: 'kerawang-islamik',
    category: 'kerawang',
    label: 'Geometri Islamik',
    shortLabel: 'Islamik',
    borderVariant: 'double',
    cornerSvgInner: `
      <g transform="translate(28,28)" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="-12" y="-12" width="24" height="24"/>
        <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)"/>
        <circle cx="0" cy="0" r="4.2" fill="currentColor"/>
      </g>
      <path d="M46 12 H78 M12 46 V78" stroke="currentColor" stroke-width="1.8"/>
      <path d="M46 20 H66 M20 46 V66" stroke="currentColor" stroke-width="1.1" opacity="0.65"/>`,
    crestSvgInner: `
      <path d="M8 14 H48 M72 14 H112" stroke="currentColor" stroke-width="1.4"/>
      <rect x="54" y="8" width="12" height="12" transform="rotate(45 60 14)" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="60" cy="14" r="2.2" fill="currentColor"/>`,
  },
  {
    id: 'kerawang-rebung',
    category: 'kerawang',
    label: 'Pucuk Rebung',
    shortLabel: 'Pucuk Rebung',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M10 10 L10 74 L26 56 L10 38 M10 10 L74 10 L56 26 L38 10" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <polygon points="10,10 36,10 10,36" fill="currentColor" opacity="0.85"/>
      <polygon points="18,18 46,18 32,32" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <polygon points="18,18 18,46 32,32" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="32" cy="32" r="2.6" fill="currentColor"/>`,
    crestSvgInner: `
      <path d="M10 16 H42 M78 16 H110" stroke="currentColor" stroke-width="1.4"/>
      <polygon points="60,4 72,18 48,18" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <polygon points="60,9 66,17 54,17" fill="currentColor" opacity="0.75"/>`,
  },
  {
    id: 'kerawang-diraja',
    category: 'kerawang',
    label: 'Ornamen Diraja',
    shortLabel: 'Diraja',
    borderVariant: 'double',
    cornerSvgInner: `
      <path d="M10 80 V22 L22 10 H80" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <path d="M18 68 V28 L28 18 H68" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.75"/>
      <path d="M22 22 L38 22 L30 38 Z" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="24" cy="24" r="2.8" fill="currentColor"/>
      <circle cx="46" cy="18" r="2" fill="currentColor"/>
      <circle cx="18" cy="46" r="2" fill="currentColor"/>
      <path d="M26 26 Q42 42 52 34 Q42 52 26 26Z" fill="currentColor" opacity="0.5"/>`,
    crestSvgInner: `
      <path d="M8 15 H42 M78 15 H112" stroke="currentColor" stroke-width="1.5"/>
      <path d="M46 20 L50 8 L60 15 L70 8 L74 20 Z" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="60" cy="18" r="2" fill="currentColor"/>`,
  },

  // ─── 4. Bingkai Vintaj (6) ──────────────────────────────────────────────────
  {
    id: 'vintaj-artdeco',
    category: 'vintaj',
    label: 'Art Deco',
    shortLabel: 'Art Deco',
    borderVariant: 'artdeco',
    cornerSvgInner: `
      <path d="M10 80 V10 H80" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <path d="M18 70 V26 H26 V18 H70" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <path d="M26 58 V34 H34 V26 H58" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.7"/>
      <rect x="10" y="10" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <rect x="13" y="13" width="6" height="6" fill="currentColor"/>`,
    crestSvgInner: `
      <path d="M8 14 H42 M78 14 H112" stroke="currentColor" stroke-width="1.5"/>
      <path d="M44 20 L60 4 L76 20 M51 20 L60 11 L69 20" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  },
  {
    id: 'vintaj-setem',
    category: 'vintaj',
    label: 'Garis Setem Pos',
    shortLabel: 'Setem Pos',
    borderVariant: 'stamp',
    cornerSvgInner: `
      <rect x="10" y="10" width="76" height="76" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.65"/>
      <rect x="16" y="16" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="27" cy="27" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <line x1="21" y1="27" x2="33" y2="27" stroke="currentColor" stroke-width="1.1"/>`,
    crestSvgInner: `
      <path d="M10 14 H110" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 5"/>`,
  },
  {
    id: 'vintaj-renda',
    category: 'vintaj',
    label: 'Renda Klasik',
    shortLabel: 'Renda',
    borderVariant: 'dotted',
    cornerSvgInner: `
      <path d="M10 78 C18 72, 18 64, 10 58 C18 52, 18 44, 10 38 C18 32, 18 24, 12 16 C20 18, 28 18, 34 10 C40 18, 48 18, 54 10 C60 18, 68 18, 76 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="20" cy="20" r="2.2" fill="currentColor" opacity="0.7"/>
      <circle cx="32" cy="22" r="1.8" fill="currentColor" opacity="0.55"/>
      <circle cx="22" cy="32" r="1.8" fill="currentColor" opacity="0.55"/>
      <circle cx="46" cy="20" r="1.6" fill="currentColor" opacity="0.45"/>
      <circle cx="20" cy="46" r="1.6" fill="currentColor" opacity="0.45"/>`,
    crestSvgInner: `
      <path d="M12 14 Q20 6 28 14 T44 14 T60 14 T76 14 T92 14 T108 14" fill="none" stroke="currentColor" stroke-width="1.5"/>`,
  },
  {
    id: 'vintaj-viktoria',
    category: 'vintaj',
    label: 'Sudut Viktoria',
    shortLabel: 'Viktoria',
    borderVariant: 'double',
    cornerSvgInner: `
      <path d="M12 76 V28 Q12 12 28 12 H76" fill="none" stroke="currentColor" stroke-width="2"/>
      <path d="M12 28 Q28 28 28 12" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="22" cy="22" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="22" cy="22" r="2.2" fill="currentColor"/>
      <circle cx="12" cy="76" r="2.5" fill="currentColor"/>
      <circle cx="76" cy="12" r="2.5" fill="currentColor"/>`,
    crestSvgInner: `
      <path d="M10 14 H44 M76 14 H110" stroke="currentColor" stroke-width="1.3"/>
      <path d="M44 14 C50 6, 70 6, 76 14 C70 22, 50 22, 44 14Z" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="60" cy="14" r="2.5" fill="currentColor"/>`,
  },
  {
    id: 'vintaj-polaroid',
    category: 'vintaj',
    label: 'Bingkai Polaroid Retro',
    shortLabel: 'Polaroid',
    borderVariant: 'polaroid',
    cornerSvgInner: `
      <rect x="8" y="8" width="28" height="9" transform="rotate(-30 22 14)" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>`,
    crestSvgInner: `
      <rect x="44" y="6" width="32" height="12" rx="1" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1"/>`,
  },
  {
    id: 'vintaj-antik',
    category: 'vintaj',
    label: 'Garis Ganda Antik',
    shortLabel: 'Ganda Antik',
    borderVariant: 'double',
    cornerSvgInner: `
      <path d="M10 82 V10 H82" fill="none" stroke="currentColor" stroke-width="2.6"/>
      <path d="M19 72 V19 H72" fill="none" stroke="currentColor" stroke-width="1.1"/>
      <rect x="10" y="10" width="9" height="9" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.1"/>
      <line x1="10" y1="30" x2="19" y2="30" stroke="currentColor" stroke-width="1.2"/>
      <line x1="30" y1="10" x2="30" y2="19" stroke="currentColor" stroke-width="1.2"/>`,
    crestSvgInner: `
      <path d="M8 12 H112 M8 17 H112" stroke="currentColor" stroke-width="1.1" opacity="0.75"/>
      <circle cx="60" cy="14.5" r="3" fill="currentColor"/>`,
  },

  // ─── 5. Bingkai Bermusim (6) ────────────────────────────────────────────────
  {
    id: 'bermusim-ketupat',
    category: 'bermusim',
    label: 'Ketupat / Aidilfitri',
    shortLabel: 'Ketupat',
    borderVariant: 'double',
    cornerSvgInner: `
      <line x1="28" y1="0" x2="28" y2="14" stroke="currentColor" stroke-width="1.4"/>
      <g transform="translate(28,29)">
        <polygon points="0,-15 15,0 0,15 -15,0" fill="none" stroke="currentColor" stroke-width="1.8"/>
        <line x1="-8" y1="-8" x2="8" y2="8" stroke="currentColor" stroke-width="1.2"/>
        <line x1="8" y1="-8" x2="-8" y2="8" stroke="currentColor" stroke-width="1.2"/>
        <path d="M-4 15 L-9 25 M4 15 L9 25" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </g>
      <path d="M46 12 H78 M12 46 V78" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 3" opacity="0.75"/>`,
    crestSvgInner: `
      <path d="M10 14 H48 M72 14 H110" stroke="currentColor" stroke-width="1.3"/>
      <polygon points="60,5 69,14 60,23 51,14" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path d="M55.5 9.5 L64.5 18.5 M64.5 9.5 L55.5 18.5" stroke="currentColor" stroke-width="1.1"/>`,
  },
  {
    id: 'bermusim-lampion',
    category: 'bermusim',
    label: 'Lampion / Ceria',
    shortLabel: 'Lampion',
    borderVariant: 'solid',
    cornerSvgInner: `
      <line x1="26" y1="0" x2="26" y2="16" stroke="currentColor" stroke-width="1.5"/>
      <rect x="19" y="15" width="14" height="4" rx="1" fill="currentColor"/>
      <ellipse cx="26" cy="31" rx="13" ry="13" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <ellipse cx="26" cy="31" rx="6" ry="13" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.7"/>
      <rect x="20" y="43" width="12" height="3.5" rx="1" fill="currentColor"/>
      <path d="M26 46 V58 M23 50 L21 57 M29 50 L31 57" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="52" cy="18" r="2.5" fill="currentColor" opacity="0.7"/>
      <circle cx="66" cy="14" r="1.8" fill="currentColor" opacity="0.5"/>`,
    crestSvgInner: `
      <path d="M8 10 Q34 22 60 10 Q86 22 112 10" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="34" cy="16" r="3" fill="currentColor"/>
      <circle cx="60" cy="12" r="3.5" fill="currentColor"/>
      <circle cx="86" cy="16" r="3" fill="currentColor"/>`,
  },
  {
    id: 'bermusim-bintang',
    category: 'bermusim',
    label: 'Bintang & Bulan',
    shortLabel: 'Bintang Bulan',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M32 14 A14 14 0 1 0 46 34 A11 11 0 1 1 32 14Z" fill="currentColor" opacity="0.88"/>
      <path d="M58 14 L60 20 L66 22 L60 24 L58 30 L56 24 L50 22 L56 20Z" fill="currentColor"/>
      <path d="M18 52 L19.5 56.5 L24 58 L19.5 59.5 L18 64 L16.5 59.5 L12 58 L16.5 56.5Z" fill="currentColor" opacity="0.78"/>
      <circle cx="50" cy="40" r="2.2" fill="currentColor" opacity="0.65"/>
      <circle cx="72" cy="16" r="2" fill="currentColor" opacity="0.55"/>`,
    crestSvgInner: `
      <path d="M14 14 H46 M74 14 H106" stroke="currentColor" stroke-width="1.2" opacity="0.6"/>
      <path d="M60 6 L62.5 11.5 L68 14 L62.5 16.5 L60 22 L57.5 16.5 L52 14 L57.5 11.5Z" fill="currentColor"/>`,
  },
  {
    id: 'bermusim-konfeti',
    category: 'bermusim',
    label: 'Konfeti Parti',
    shortLabel: 'Konfeti',
    borderVariant: 'dashed',
    cornerSvgInner: `
      <rect x="14" y="16" width="9" height="4" rx="1.5" transform="rotate(28 18 18)" fill="currentColor" opacity="0.85"/>
      <rect x="38" y="12" width="10" height="4" rx="1.5" transform="rotate(-24 43 14)" fill="currentColor" opacity="0.55"/>
      <circle cx="26" cy="34" r="3.6" fill="currentColor" opacity="0.75"/>
      <polygon points="58,20 64,29 52,29" fill="currentColor" opacity="0.65"/>
      <rect x="12" y="48" width="8" height="4" rx="1.5" transform="rotate(-38 16 50)" fill="currentColor" opacity="0.65"/>
      <path d="M40 30 Q48 36 42 44 Q36 52 46 58" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
      <circle cx="72" cy="14" r="2.6" fill="currentColor" opacity="0.5"/>`,
    crestSvgInner: `
      <circle cx="32" cy="14" r="2.4" fill="currentColor" opacity="0.6"/>
      <rect x="48" y="10" width="9" height="4" rx="1.5" transform="rotate(-15 52 12)" fill="currentColor"/>
      <polygon points="68,8 73,18 63,18" fill="currentColor" opacity="0.7"/>
      <circle cx="88" cy="14" r="2.4" fill="currentColor" opacity="0.6"/>`,
  },
  {
    id: 'bermusim-salji',
    category: 'bermusim',
    label: 'Salji / Sejuk',
    shortLabel: 'Salji',
    borderVariant: 'dotted',
    cornerSvgInner: `
      <g transform="translate(28,28)" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
        <line x1="0" y1="-16" x2="0" y2="16"/>
        <line x1="-14" y1="-8" x2="14" y2="8"/>
        <line x1="-14" y1="8" x2="14" y2="-8"/>
        <path d="M-4 -12 L0 -8 L4 -12 M-4 12 L0 8 L4 12" fill="none"/>
        <circle cx="0" cy="0" r="2.4" fill="currentColor"/>
      </g>
      <circle cx="58" cy="16" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="16" cy="58" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="48" cy="40" r="1.8" fill="currentColor" opacity="0.6"/>`,
    crestSvgInner: `
      <path d="M12 14 H48 M72 14 H108" stroke="currentColor" stroke-width="1.1" stroke-dasharray="3 3"/>
      <g transform="translate(60,14)" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">
        <line x1="0" y1="-7" x2="0" y2="7"/>
        <line x1="-6" y1="-3.5" x2="6" y2="3.5"/>
        <line x1="-6" y1="3.5" x2="6" y2="-3.5"/>
      </g>`,
  },
  {
    id: 'bermusim-sakura',
    category: 'bermusim',
    label: 'Bunga Sakura',
    shortLabel: 'Sakura',
    borderVariant: 'solid',
    cornerSvgInner: `
      <path d="M8 74 C22 46, 40 28, 78 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>
      <g transform="translate(30,28)">
        <path d="M0 0 C-5 -10, -2 -16, 0 -13 C2 -16, 5 -10, 0 0Z" fill="currentColor" opacity="0.78"/>
        <path d="M0 0 C-5 -10, -2 -16, 0 -13 C2 -16, 5 -10, 0 0Z" transform="rotate(72)" fill="currentColor" opacity="0.65"/>
        <path d="M0 0 C-5 -10, -2 -16, 0 -13 C2 -16, 5 -10, 0 0Z" transform="rotate(144)" fill="currentColor" opacity="0.78"/>
        <path d="M0 0 C-5 -10, -2 -16, 0 -13 C2 -16, 5 -10, 0 0Z" transform="rotate(216)" fill="currentColor" opacity="0.65"/>
        <path d="M0 0 C-5 -10, -2 -16, 0 -13 C2 -16, 5 -10, 0 0Z" transform="rotate(288)" fill="currentColor" opacity="0.78"/>
        <circle cx="0" cy="0" r="2.6" fill="currentColor"/>
      </g>
      <path d="M56 26 C62 20, 68 24, 62 30 C59 30, 56 28, 56 26Z" fill="currentColor" opacity="0.58"/>
      <path d="M18 52 C24 46, 30 50, 24 56 C21 56, 18 54, 18 52Z" fill="currentColor" opacity="0.52"/>`,
    crestSvgInner: `
      <path d="M12 14 H46 M74 14 H108" stroke="currentColor" stroke-width="1.2" opacity="0.55"/>
      <circle cx="60" cy="14" r="3.5" fill="currentColor" opacity="0.8"/>
      <circle cx="52" cy="11" r="2" fill="currentColor" opacity="0.5"/>
      <circle cx="68" cy="11" r="2" fill="currentColor" opacity="0.5"/>`,
  },
];

export const KAD_FRAME_LAYOUT_GROUPS: KadFrameLayoutGroupMeta[] = [
  {
    id: 'penuh',
    label: 'Bingkai Penuh',
    shortLabel: 'Penuh',
    description: 'Mengelilingi seluruh tepi kad; sesuai jika teks ringkas.',
  },
  {
    id: 'sudut',
    label: 'Bingkai Sudut',
    shortLabel: 'Sudut',
    description: 'Hiasan hanya di penjuru supaya ruang tengah lapang.',
  },
  {
    id: 'medallion',
    label: 'Bingkai Medallion',
    shortLabel: 'Medallion',
    description: 'Bentuk bujur, bulat, atau lengkung untuk menonjolkan tajuk.',
  },
  {
    id: 'asimetri',
    label: 'Bingkai Asimetri',
    shortLabel: 'Asimetri',
    description: 'Gaya moden tidak sekata untuk kelainan editorial.',
  },
];

export const KAD_FRAME_LAYOUT_OPTIONS: KadFrameLayoutOption[] = [
  // Bingkai Penuh (3)
  { id: 'penuh-rapat', group: 'penuh', label: 'Penuh Rapat', shortLabel: 'Rapat', subtitle: 'Tepi luar kad' },
  { id: 'penuh-berjarak', group: 'penuh', label: 'Penuh Berjarak', shortLabel: 'Berjarak', subtitle: 'Margin dalam kemas' },
  { id: 'penuh-berlapis', group: 'penuh', label: 'Penuh Berlapis', shortLabel: 'Berlapis', subtitle: 'Garis luar + dalam' },
  // Bingkai Sudut (3)
  { id: 'sudut-bertentangan', group: 'sudut', label: 'Penjuru Bertentangan', shortLabel: 'Bertentangan', subtitle: 'Kiri atas & kanan bawah' },
  { id: 'sudut-empat', group: 'sudut', label: 'Empat Penjuru Simetri', shortLabel: '4 Penjuru', subtitle: 'Keempat-empat sudut' },
  { id: 'sudut-atas', group: 'sudut', label: 'Penjuru Atas Sahaja', shortLabel: 'Gaya Tirai', subtitle: 'Atas kiri & kanan sahaja' },
  // Bingkai Tengah / Medallion (3)
  { id: 'medallion-bujur', group: 'medallion', label: 'Medallion Bujur', shortLabel: 'Bujur', subtitle: 'Bingkai oval di tengah' },
  { id: 'medallion-bulat', group: 'medallion', label: 'Medallion Bulat', shortLabel: 'Bulat', subtitle: 'Bingkai bulat simetri' },
  { id: 'medallion-lengkung', group: 'medallion', label: 'Medallion Lengkung', shortLabel: 'Lengkung', subtitle: 'Gaya arch di tengah' },
  // Bingkai Asimetri (3)
  { id: 'asimetri-l', group: 'asimetri', label: 'Garis L', shortLabel: 'Garis L', subtitle: 'Sisi kiri & bawah sahaja' },
  { id: 'asimetri-kanan', group: 'asimetri', label: 'Sisi Kanan Berornamen', shortLabel: 'Sisi Kanan', subtitle: 'Teks rapat ke kiri' },
  { id: 'asimetri-diagonal', group: 'asimetri', label: 'Potongan Diagonal', shortLabel: 'Diagonal', subtitle: 'Atas kanan & sisi kiri' },
];

export function getKadFrameOption(id?: string): KadFrameOption {
  return (
    KAD_FRAME_OPTIONS.find((f) => f.id === id) ||
    KAD_FRAME_OPTIONS.find((f) => f.id === 'arch')!
  );
}

export function getKadFrameCategoryOfStyle(id?: string): KadFrameCategory {
  return getKadFrameOption(id).category;
}

export function getKadFrameLayoutOption(id?: string): KadFrameLayoutOption {
  return (
    KAD_FRAME_LAYOUT_OPTIONS.find((l) => l.id === id) ||
    KAD_FRAME_LAYOUT_OPTIONS[0]
  );
}

export function getKadFrameLayoutGroupOfLayout(
  id?: string
): KadFrameLayoutGroup {
  return getKadFrameLayoutOption(id).group;
}

export function getFramesByCategory(category: KadFrameCategory): KadFrameOption[] {
  return KAD_FRAME_OPTIONS.filter((f) => f.category === category);
}

export function getLayoutsByGroup(
  group: KadFrameLayoutGroup
): KadFrameLayoutOption[] {
  return KAD_FRAME_LAYOUT_OPTIONS.filter((l) => l.group === group);
}

/**
 * Generates inline SVG HTML string for corner/crest ornaments inside both the
 * cover card and main hero card, inheriting `color: var(--accent)` via currentColor.
 */
export function buildKadFrameDecorHtml(
  styleId: KadFrameStyle,
  layoutId: KadFrameLayout
): string {
  const opt = getKadFrameOption(styleId);
  const cornerInner = opt.cornerSvgInner || '';
  const crestInner = opt.crestSvgInner || '';

  const renderCorner = (posClass: string) =>
    cornerInner
      ? `<svg class="kf-corner ${posClass}" viewBox="0 0 100 100" aria-hidden="true">${cornerInner}</svg>`
      : '';

  const renderCrest = (posClass: string) =>
    crestInner
      ? `<svg class="kf-crest ${posClass}" viewBox="0 0 120 28" aria-hidden="true">${crestInner}</svg>`
      : '';

  const parts: string[] = [];

  // Optional inner/spaced border layer
  if (layoutId === 'penuh-berjarak') {
    parts.push('<div class="kf-border-inset" aria-hidden="true"></div>');
  } else if (layoutId === 'penuh-berlapis') {
    parts.push('<div class="kf-border-outer-layer" aria-hidden="true"></div>');
    parts.push('<div class="kf-border-inner-layer" aria-hidden="true"></div>');
  } else if (layoutId === 'medallion-bujur') {
    parts.push('<div class="kf-medallion kf-med-oval" aria-hidden="true"></div>');
  } else if (layoutId === 'medallion-bulat') {
    parts.push('<div class="kf-medallion kf-med-circle" aria-hidden="true"></div>');
  } else if (layoutId === 'medallion-lengkung') {
    parts.push('<div class="kf-medallion kf-med-arch" aria-hidden="true"></div>');
  } else if (layoutId === 'asimetri-l') {
    parts.push('<div class="kf-asym-l" aria-hidden="true"></div>');
  } else if (layoutId === 'asimetri-kanan') {
    parts.push('<div class="kf-asym-right-bar" aria-hidden="true"></div>');
  } else if (layoutId === 'asimetri-diagonal') {
    parts.push('<div class="kf-asym-diag-left" aria-hidden="true"></div>');
  }

  // Placement of SVG ornaments according to layoutId
  if (cornerInner || crestInner) {
    switch (layoutId) {
      case 'penuh-rapat':
      case 'penuh-berjarak':
      case 'penuh-berlapis':
      case 'sudut-empat':
        parts.push(
          renderCorner('kf-tl'),
          renderCorner('kf-tr'),
          renderCorner('kf-bl'),
          renderCorner('kf-br')
        );
        if (layoutId === 'penuh-berlapis' && crestInner) {
          parts.push(renderCrest('kf-crest-top'), renderCrest('kf-crest-bottom'));
        }
        break;
      case 'sudut-bertentangan':
        parts.push(renderCorner('kf-tl'), renderCorner('kf-br'));
        break;
      case 'sudut-atas':
        parts.push(renderCorner('kf-tl'), renderCorner('kf-tr'));
        if (crestInner) parts.push(renderCrest('kf-crest-top'));
        break;
      case 'medallion-bujur':
      case 'medallion-bulat':
      case 'medallion-lengkung':
        if (crestInner) {
          parts.push(renderCrest('kf-crest-top'), renderCrest('kf-crest-bottom'));
        } else if (cornerInner) {
          parts.push(renderCorner('kf-tl'), renderCorner('kf-br'));
        }
        break;
      case 'asimetri-l':
        parts.push(renderCorner('kf-bl'));
        break;
      case 'asimetri-kanan':
        parts.push(renderCorner('kf-tr'), renderCorner('kf-br'));
        break;
      case 'asimetri-diagonal':
        parts.push(renderCorner('kf-tr'), renderCorner('kf-bl'));
        break;
    }
  }

  return parts.join('');
}

/**
 * Generates shared CSS rules for `.kf-*` frame layout layers and SVG ornaments,
 * dynamically styled with `var(--accent)`, `var(--accent-border)`, and template polarity.
 */
export function buildKadFrameExtraCss(
  styleId: KadFrameStyle,
  layoutId: KadFrameLayout,
  isDark: boolean,
  isBrutalTemplate: boolean
): string {
  const opt = getKadFrameOption(styleId);
  const borderKind = opt.borderVariant || 'solid';
  const useThickHard = isBrutalTemplate || styleId === 'bold-offset';
  const baseBorderStyle =
    borderKind === 'dashed'
      ? 'dashed'
      : borderKind === 'dotted'
        ? 'dotted'
        : 'solid';
  const isCornerOnly =
    layoutId === 'sudut-bertentangan' ||
    layoutId === 'sudut-empat' ||
    layoutId === 'sudut-atas' ||
    layoutId === 'asimetri-l' ||
    layoutId === 'asimetri-kanan' ||
    layoutId === 'asimetri-diagonal';

  const cardInset =
    layoutId === 'penuh-berjarak'
      ? '12px'
      : layoutId === 'penuh-berlapis'
        ? '14px'
        : '4px';

  const isArchLike = styleId === 'arch' || layoutId === 'medallion-lengkung';
  const isMedallionRound =
    layoutId === 'medallion-bulat' || layoutId === 'medallion-bujur';
  const isCircleStyle = styleId === 'circle';
  const isLayeredFull =
    layoutId === 'penuh-berlapis' || layoutId === 'penuh-berjarak';
  const hasCornerOrnaments = Boolean(opt.cornerSvgInner);
  const isPolaroid = styleId === 'vintaj-polaroid';
  const isStamp = styleId === 'vintaj-setem';

  const safePadTop = isArchLike
    ? '74px'
    : isMedallionRound
      ? '68px'
      : isCircleStyle
        ? '60px'
        : isLayeredFull
          ? '62px'
          : hasCornerOrnaments
            ? '60px'
            : isPolaroid
              ? '48px'
              : '54px';
  const safePadBottom = isMedallionRound
    ? '62px'
    : isLayeredFull
      ? '48px'
      : isArchLike
        ? '42px'
        : hasCornerOrnaments
          ? '44px'
          : '38px';
  const safePadX = isMedallionRound
    ? '38px'
    : isArchLike
      ? '34px'
      : isCircleStyle
        ? '32px'
        : isLayeredFull || hasCornerOrnaments
          ? '30px'
          : '26px';

  const textAlignOverride =
    layoutId === 'asimetri-kanan'
      ? 'text-align: left !important; align-items: flex-start !important; padding-right: 52px !important;'
      : '';

  const outerFrameOverride = isCornerOnly || styleId === 'none'
    ? `border: ${styleId === 'none' ? 'none' : `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)'}`}; box-shadow: ${isDark ? '0 18px 42px rgba(0,0,0,0.38)' : '0 14px 34px rgba(15,23,42,0.08)'};`
    : isPolaroid
      ? `border: 1px solid ${isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.14)'}; border-bottom-width: 34px; border-radius: 6px !important; box-shadow: 0 18px 42px rgba(15,23,42,0.16);`
      : isStamp
        ? `border: 3px dashed var(--accent); outline: 1px solid var(--accent-border); outline-offset: -8px; border-radius: 6px !important;`
        : useThickHard
          ? `border: 3px solid #111111; box-shadow: 7px 7px 0 #111111; border-radius: 16px !important;`
          : borderKind === 'double'
            ? `border: 2px solid var(--accent); outline: 1.5px solid var(--accent-border); outline-offset: -7px;`
            : `border: 1.8px ${baseBorderStyle} var(--accent-border);`;

  return `
    .cover-card, .hero-frame {
      position: relative;
      box-sizing: border-box;
      padding: ${safePadTop} ${safePadX} ${safePadBottom};
      ${outerFrameOverride}
      ${textAlignOverride}
    }
    .cover-card {
      overflow-x: hidden;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
    }
    .hero-frame {
      overflow: hidden;
    }
    .cover-card > *:not(.kf-corner):not(.kf-crest):not(.kf-border-inset):not(.kf-border-outer-layer):not(.kf-border-inner-layer):not(.kf-medallion):not(.kf-asym-l):not(.kf-asym-right-bar):not(.kf-asym-diag-left),
    .hero-frame > *:not(.kf-corner):not(.kf-crest):not(.kf-border-inset):not(.kf-border-outer-layer):not(.kf-border-inner-layer):not(.kf-medallion):not(.kf-asym-l):not(.kf-asym-right-bar):not(.kf-asym-diag-left) {
      position: relative;
      z-index: 2;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    ${
      isArchLike || isMedallionRound || isCircleStyle
        ? `
    .cover-kicker, .hero-frame .kicker {
      max-width: ${isArchLike ? '88%' : '92%'};
    }`
        : ''
    }
    .kf-corner {
      position: absolute;
      width: ${layoutId === 'penuh-berlapis' ? '58px' : '68px'};
      height: ${layoutId === 'penuh-berlapis' ? '58px' : '68px'};
      color: var(--accent);
      pointer-events: none;
      z-index: 1;
      opacity: ${isDark ? '0.94' : '0.88'};
    }
    .kf-tl { top: ${cardInset}; left: ${cardInset}; }
    .kf-tr { top: ${cardInset}; right: ${cardInset}; transform: scaleX(-1); }
    .kf-bl { bottom: ${cardInset}; left: ${cardInset}; transform: scaleY(-1); }
    .kf-br { bottom: ${cardInset}; right: ${cardInset}; transform: scale(-1, -1); }
    .kf-crest {
      position: absolute;
      left: 50%;
      width: 126px;
      height: 28px;
      color: var(--accent);
      transform: translateX(-50%);
      pointer-events: none;
      z-index: 1;
      opacity: 0.9;
    }
    .kf-crest-top { top: ${layoutId === 'penuh-berlapis' ? '14px' : '10px'}; }
    .kf-crest-bottom { bottom: ${layoutId === 'penuh-berlapis' ? '14px' : '10px'}; transform: translateX(-50%) scaleY(-1); }
    .kf-border-inset {
      position: absolute;
      inset: 12px;
      border: 1.5px ${baseBorderStyle} var(--accent);
      border-radius: ${styleId === 'arch' ? '999px 999px 18px 18px' : styleId === 'circle' ? '26px' : styleId === 'vintaj-artdeco' || styleId === 'vintaj-antik' ? '4px' : '16px'};
      pointer-events: none;
      z-index: 1;
      opacity: 0.85;
    }
    .kf-border-outer-layer {
      position: absolute;
      inset: 7px;
      border: 2px ${baseBorderStyle} var(--accent);
      border-radius: ${styleId === 'arch' ? '999px 999px 20px 20px' : '16px'};
      pointer-events: none;
      z-index: 1;
      opacity: 0.85;
    }
    .kf-border-inner-layer {
      position: absolute;
      inset: 15px;
      border: 1px solid var(--accent-border);
      border-radius: ${styleId === 'arch' ? '999px 999px 14px 14px' : '10px'};
      pointer-events: none;
      z-index: 1;
    }
    .kf-medallion {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      border: 2px ${baseBorderStyle} var(--accent);
      box-shadow: inset 0 0 0 5px ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.75)'}, inset 0 0 0 6.5px var(--accent-border);
      pointer-events: none;
      z-index: 1;
      opacity: 0.72;
    }
    .kf-med-oval {
      width: calc(100% - 36px);
      height: calc(100% - 40px);
      border-radius: 50% / 48%;
    }
    .kf-med-circle {
      width: 280px;
      height: 280px;
      max-width: calc(100% - 28px);
      border-radius: 999px;
    }
    .kf-med-arch {
      width: calc(100% - 38px);
      height: calc(100% - 42px);
      border-radius: 999px 999px 18px 18px;
    }
    .kf-asym-l {
      position: absolute;
      inset: 12px;
      border-left: 4px solid var(--accent);
      border-bottom: 4px solid var(--accent);
      border-bottom-left-radius: 14px;
      pointer-events: none;
      z-index: 1;
    }
    .kf-asym-right-bar {
      position: absolute;
      top: 16px;
      bottom: 16px;
      right: 14px;
      width: 4px;
      background: linear-gradient(180deg, transparent, var(--accent) 18%, var(--accent) 82%, transparent);
      border-radius: 999px;
      pointer-events: none;
      z-index: 1;
    }
    .kf-asym-diag-left {
      position: absolute;
      top: 42%;
      bottom: 14px;
      left: 12px;
      width: 3.5px;
      background: var(--accent);
      border-radius: 999px;
      pointer-events: none;
      z-index: 1;
      opacity: 0.85;
    }
    ${
      layoutId === 'asimetri-kanan'
        ? `.cover-card .hero-photo-wrap, .hero-frame .hero-photo-wrap { margin-left: 0; margin-right: auto; }`
        : ''
    }
  `;
}
