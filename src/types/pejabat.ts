import type { LembarConditionalRule } from '../utils/lembarSmartTools';

export type ActiveModule =
  | 'laci'
  | 'lembar'
  | 'surat'
  | 'bentang'
  | 'lukis'
  | 'kolaj'
  | 'tetapan'
  | 'kad'
  | 'templat'
  | 'layar'
  | 'pdf';

export type TextScaleOption = 'Asal' | '+1' | '+2' | '+3' | '+4';

export type CellKey = string; // e.g., "A1", "B2", "E10"

export type PaperSizeFormat =
  | 'a2'
  | 'a3'
  | 'a4'
  | 'a5'
  | 'a6'
  | 'letter'
  | 'legal'
  | 'b4'
  | 'b5';

export interface PaperSizeSpec {
  id: PaperSizeFormat;
  code: string;
  label: string;
  widthMm: number;
  heightMm: number;
  desc: string;
}

export const PAPER_SIZE_OPTIONS: PaperSizeSpec[] = [
  {
    id: 'a2',
    code: 'A2',
    label: 'A2 (420 × 594 mm)',
    widthMm: 420,
    heightMm: 594,
    desc: 'Poster / Pelan Besar & Lukisan Teknikal',
  },
  {
    id: 'a3',
    code: 'A3',
    label: 'A3 (297 × 420 mm)',
    widthMm: 297,
    heightMm: 420,
    desc: 'Jadual Akaun Lebar / Carta & Kolaj Besar',
  },
  {
    id: 'a4',
    code: 'A4',
    label: 'A4 (210 × 297 mm)',
    widthMm: 210,
    heightMm: 297,
    desc: 'Piawai Rasmi Pejabat & Surat Malaysia',
  },
  {
    id: 'a5',
    code: 'A5',
    label: 'A5 (148 × 210 mm)',
    widthMm: 148,
    heightMm: 210,
    desc: 'Memo Separuh / Buku Catatan & Risalah',
  },
  {
    id: 'a6',
    code: 'A6',
    label: 'A6 (105 × 148 mm)',
    widthMm: 105,
    heightMm: 148,
    desc: 'Kad Jemputan / Poskad & Slip Ringkas',
  },
  {
    id: 'letter',
    code: 'Letter',
    label: 'Letter (215.9 × 279.4 mm)',
    widthMm: 215.9,
    heightMm: 279.4,
    desc: 'Saiz Piawai US Letter (8.5" × 11")',
  },
  {
    id: 'legal',
    code: 'Legal',
    label: 'Legal (215.9 × 355.6 mm)',
    widthMm: 215.9,
    heightMm: 355.6,
    desc: 'Dokumen Perjanjian & Kontrak Panjang (8.5" × 14")',
  },
  {
    id: 'b4',
    code: 'B4',
    label: 'B4 (250 × 353 mm)',
    widthMm: 250,
    heightMm: 353,
    desc: 'Format Borang & Jadual Sederhana Besar',
  },
  {
    id: 'b5',
    code: 'B5',
    label: 'B5 (176 × 250 mm)',
    widthMm: 176,
    heightMm: 250,
    desc: 'Format Buku Laporan & Majalah',
  },
];

export interface PageMargins {
  top: number;    // in mm (10 - 60)
  bottom: number; // in mm (10 - 60)
  left: number;   // in mm (10 - 65)
  right: number;  // in mm (10 - 65)
}

export interface CellFormatting {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  align?: 'left' | 'justify' | 'center' | 'right';
  valign?: 'top' | 'middle' | 'bottom';
  fontFamily?: PejabatExtendedFontFamilyId;
  fontSizePt?: number;
  lineHeight?: number;
  letterSpacingPx?: number;
  paragraphSpacingPx?: number;
  indentPx?: number;
  bgColor?: string;
  textColor?: string;
  fontBgColor?: string;
  wrapText?: boolean;
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
  richHtml?: string;
}

export interface LembarAttachedImage {
  id: string;
  title: string;
  dataUrl: string;
  cellKey?: string; // e.g. "A1", "C4" when anchored to a specific cell in .xlsx/.xls
  startRow?: number; // 1-based row index
  startCol?: string; // column letter
  endRow?: number;
  endCol?: string;
  widthPx?: number;
  heightPx?: number;
  offsetX?: number;
  offsetY?: number;
  rotation?: number;
  layerMode?: 'front' | 'back';
  scaleDeltaPct?: number;
  fillColor?: string;
  borderColor?: string;
  borderWidth?: number;
  opacityPct?: number;
  hyperlinkUrl?: string;
  hyperlinkType?: LukisTandaLinkType;
  hyperlinkRawInput?: string;
  hyperlinkLabel?: string;
  hyperlinkStyle?: LukisTandaBadgeStyle;
  chartBinding?: LembarDynamicChartBinding;
}

export interface LembarDynamicChartBinding {
  chartType: 'bar' | 'horizontal-bar' | 'donut' | 'line' | 'grouped-bar' | 'risk-matrix';
  title: string;
  subtitle?: string;
  sheetName: string;
  labelRange: string;
  valueRange: string;
  valueRange2?: string;
  series1Label?: string;
  series2Label?: string;
  accentColor?: string;
  accentColor2?: string;
  unitSuffix?: string;
  matrixRange?: string; // 3x3 cell range for Risk Matrix (High/Med/Low x Low/Med/High)
}

export interface LembarMergedCell {
  startRow: number; // 1-based row id
  startCol: string; // e.g., 'A', 'B'
  rowSpan: number;
  colSpan: number;
}

export interface SpreadsheetRow {
  id: number;
  A: string; // Perkara / Butiran
  B: string; // Kategori / Rujukan
  C: string; // Kuantiti / Unit
  D: string; // Harga Seunit (RM) atau Nilai
  E: string; // Jumlah (RM) atau Formula seperti =SUM(D1:D5) atau =C1*D1
  [col: string]: string | number;
}

export interface LembarSheetData {
  id: string;
  name: string;
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles?: Record<string, CellFormatting>;
  merges?: LembarMergedCell[];
  colWidths?: Record<string, number>;
  rowHeights?: Record<number, number>;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
  paperSize?: PaperSizeFormat;
  pageColor?: string;
  backgroundGradient?: string;
  backgroundImageUrl?: string;
  backgroundTransparency?: number;
  headerText?: string;
  footerText?: string;
  showPageNumber?: boolean;
  attachedImages?: LembarAttachedImage[];
  drawingDataUrl?: string;
  textArtItems?: SuratTextArtItem[];
  arrowItems?: LukisArrowItem[];
  shapeItems?: LukisShapeItem[];
  tabColor?: string;
  hidden?: boolean;
  protected?: boolean;
  autoRecalcOnSelect?: boolean;
  autoHighlightActiveRow?: boolean;
  activeRowHighlightColor?: string;
  customScriptEnabled?: boolean;
  customScriptCode?: string;
  conditionalRules?: LembarConditionalRule[];
}

export interface LembarCustomMacro {
  id: string;
  name: string;
  code: string;
  updatedAt?: string;
}

export interface SavedLembarWork {
  id: string;
  type: 'lembar';
  title: string;
  fileFormat?: 'xlsx' | 'xls' | 'ods' | 'pdf' | 'numbers' | 'txt' | 'csv';
  updatedAt: string;
  rows: SpreadsheetRow[];
  columnCount?: number;
  notes?: string;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
  paperSize?: PaperSizeFormat;
  showGridlines?: boolean;
  showPageBreaks?: boolean;
  showRuler?: boolean;
  cellStyles?: Record<string, CellFormatting>;
  pageColor?: string;
  backgroundGradient?: string;
  backgroundImageUrl?: string;
  backgroundTransparency?: number;
  headerText?: string;
  footerText?: string;
  showPageNumber?: boolean;
  isBlankSheet?: boolean;
  sheets?: LembarSheetData[];
  activeSheetIndex?: number;
  merges?: LembarMergedCell[];
  colWidths?: Record<string, number>;
  rowHeights?: Record<number, number>;
  rowHeight?: number;
  wrapText?: boolean;
  zoomScale?: number;
  attachedImages?: LembarAttachedImage[];
  drawingDataUrl?: string;
  textArtItems?: SuratTextArtItem[];
  arrowItems?: LukisArrowItem[];
  shapeItems?: LukisShapeItem[];
  macros?: LembarCustomMacro[];
  conditionalRules?: LembarConditionalRule[];
}

export type LukisKesanEffectId =
  | 'vibrance'
  | 'gamma'
  | 'vivid'
  | 'grayscale'
  | 'invert'
  | 'sepia'
  | 'sketch'
  | 'posterize'
  | 'blurry'
  | 'infrared'
  | 'nvg'
  | 'negatif'
  | 'photochrom';

export type LukisFrameType =
  | 'klasik'
  | 'emas'
  | 'kayu'
  | 'polaroid'
  | 'filem'
  | 'kaca'
  | 'neon'
  | 'galeri'
  | 'islamic_bintang'
  | 'islamic_andalus'
  | 'islamic_arabes'
  | 'islamic_geometri'
  | 'marmar'
  | 'tembaga'
  | 'setem'
  | 'cat_air';

export interface PerspectiveQuadCorners {
  tl: { x: number; y: number };
  tr: { x: number; y: number };
  bl: { x: number; y: number };
  br: { x: number; y: number };
}

export type LukisBlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'soft-light'
  | 'hard-light'
  | 'vivid-light';

export type LukisGradientStyle =
  | 'linear'
  | 'radial'
  | 'conic'
  | 'reflected'
  | 'diamond';

export interface LukisGradientStop {
  id: string;
  position: number; // 0..100
  color: string; // hex #RRGGBB
  opacity: number; // 0..100
}

export interface LukisGradientConfig {
  style: LukisGradientStyle;
  stops: LukisGradientStop[];
  angle: number; // 0..360 deg
  scale: number; // 10..200 pct
  reverse?: boolean;
  repeating?: boolean;
  startX?: number; // normalized 0..1 (optional custom drag start)
  startY?: number; // normalized 0..1
  endX?: number; // normalized 0..1 (optional custom drag end)
  endY?: number; // normalized 0..1
}

export interface LukisGradientLayer {
  id: string;
  name: string;
  config: LukisGradientConfig;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  opacityPct?: number;
  maskDataUrl?: string;
  maskLinked?: boolean;
  laras?: LayerLarasAdjustments;
}

export interface LukisColorFillLayer {
  id: string;
  name: string;
  color: string;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  opacityPct?: number;
  maskDataUrl?: string;
  maskLinked?: boolean;
  laras?: LayerLarasAdjustments;
}

export type LukisCurveChannel = 'rgb' | 'red' | 'green' | 'blue';

export interface LukisCurvePoint {
  x: number; // Input 0..255
  y: number; // Output 0..255
}

export interface LukisCurvesConfig {
  rgb?: LukisCurvePoint[];
  red?: LukisCurvePoint[];
  green?: LukisCurvePoint[];
  blue?: LukisCurvePoint[];
}

export interface LayerLarasAdjustments {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  blue?: number;
  red?: number;
  green?: number;
  curves?: LukisCurvesConfig | null;
  kesanValues?: Partial<Record<LukisKesanEffectId, number>>;
  activeKesanEffect?: LukisKesanEffectId | null;
  bakedKesanStack?: Array<{ id: LukisKesanEffectId; pct: number }>;
  flipX?: boolean;
  flipY?: boolean;
  frameType?: LukisFrameType | null;
  frameThickness?: number;
  cropAspect?: 'bebas' | '1:1' | '4:3' | '16:9' | '3:4';
  cropTopPct?: number;
  cropBottomPct?: number;
  cropLeftPct?: number;
  cropRightPct?: number;
  perspVertical?: number;
  perspHorizontal?: number;
  perspTilt?: number;
  perspCorners?: PerspectiveQuadCorners | null;
  lensDistortion?: number;
  lensVignette?: number;
  lensZoom?: number;
  resolusiPct?: number;
  blendMode?: LukisBlendMode;
  clippingMask?: boolean;
  isClipped?: boolean;
  maskDensity?: number;
  maskFeather?: number;
}

export interface SuratTextArtItem {
  id: string;
  presetId: string;
  text: string;
  xPx: number;
  yPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  opacityPct?: number;
  visible?: boolean;
  locked?: boolean;
  zIndex?: number;
  layerName?: string;
  laras?: LayerLarasAdjustments;
}

export interface SuratPageItem {
  id: string;
  pageNumber: number;
  bodyHtml: string;
  pageColor?: string;
  backgroundGradient?: string;
  backgroundImageUrl?: string;
  backgroundTransparency?: number;
  textArtItems?: SuratTextArtItem[];
  shapeItems?: LukisShapeItem[];
  drawingDataUrl?: string;
}

export type PejabatExtendedFontFamilyId =
  | 'sans'
  | 'serif'
  | 'mono'
  | 'fira-sans'
  | 'birthstone'
  | 'alata'
  | 'rubik-spray-paint'
  | 'butterfly-kids'
  | 'chewy'
  | 'limelight'
  | 'parisienne'
  | 'audiowide'
  | 'dynapuff'
  | 'honk'
  | 'playpen-sans-arabic'
  | 'henny-penny';

export const PEJABAT_FONT_OPTIONS: Array<{
  val: PejabatExtendedFontFamilyId;
  label: string;
  css: string;
}> = [
  {
    val: 'sans',
    label: 'Plus Jakarta Sans (Moden)',
    css: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  {
    val: 'serif',
    label: 'Source Serif (Rasmi)',
    css: "'Source Serif 4', Georgia, serif",
  },
  {
    val: 'mono',
    label: 'JetBrains Mono',
    css: "'JetBrains Mono', monospace",
  },
  { val: 'fira-sans', label: 'Fira Sans', css: "'Fira Sans', sans-serif" },
  { val: 'birthstone', label: 'Birthstone', css: "'Birthstone', cursive" },
  { val: 'alata', label: 'Alata', css: "'Alata', sans-serif" },
  {
    val: 'rubik-spray-paint',
    label: 'Rubik Spray Paint',
    css: "'Rubik Spray Paint', system-ui, sans-serif",
  },
  {
    val: 'butterfly-kids',
    label: 'Butterfly Kids',
    css: "'Butterfly Kids', cursive",
  },
  { val: 'chewy', label: 'Chewy', css: "'Chewy', system-ui, sans-serif" },
  { val: 'limelight', label: 'Limelight', css: "'Limelight', serif" },
  { val: 'parisienne', label: 'Parisienne', css: "'Parisienne', cursive" },
  { val: 'audiowide', label: 'Audiowide', css: "'Audiowide', sans-serif" },
  { val: 'dynapuff', label: 'DynaPuff', css: "'DynaPuff', system-ui, sans-serif" },
  { val: 'honk', label: 'Honk', css: "'Honk', system-ui, sans-serif" },
  {
    val: 'playpen-sans-arabic',
    label: 'Playpen Sans Arabic',
    css: "'Playpen Sans Arabic', cursive, sans-serif",
  },
  {
    val: 'henny-penny',
    label: 'Henny Penny',
    css: "'Henny Penny', system-ui, serif",
  },
];

export const LEMBAR_BENTANG_FONT_SIZES: readonly number[] = [
  9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32,
];

export function resolvePejabatFontCss(fontFamily?: string): string {
  const found = PEJABAT_FONT_OPTIONS.find((f) => f.val === fontFamily);
  return found ? found.css : "'Plus Jakarta Sans', system-ui, sans-serif";
}

export type SuratFontFamilyId =
  | 'serif'
  | 'sans'
  | 'fira-sans'
  | 'birthstone'
  | 'alata'
  | 'rubik-spray-paint'
  | 'butterfly-kids'
  | 'chewy'
  | 'limelight'
  | 'parisienne'
  | 'audiowide'
  | 'dynapuff'
  | 'honk'
  | 'playpen-sans-arabic'
  | 'henny-penny';

export type SuratFontSizeId =
  | '9pt'
  | '10pt'
  | '11pt'
  | '12pt'
  | '14pt'
  | '16pt'
  | '18pt'
  | '20pt'
  | '24pt'
  | '28pt';

export interface SavedSuratWork {
  id: string;
  type: 'surat';
  title: string;
  fileFormat?: 'docx' | 'doc' | 'odt' | 'pdf' | 'pages' | 'txt';
  updatedAt: string;
  senderName: string;
  senderAddress: string;
  recipientTitle: string;
  recipientAddress: string;
  dateText: string;
  salutation: string;
  subject: string;
  bodyHtml: string;
  motto: string;
  signOffName: string;
  signOffRole: string;
  fontFamily: SuratFontFamilyId;
  fontSize: SuratFontSizeId;
  margins?: PageMargins;
  orientation?: 'portrait' | 'landscape';
  lineSpacing?: '1.0' | '1.15' | '1.5' | '2.0';
  paperSize?: PaperSizeFormat;
  columnCount?: 1 | 2 | 3;
  comments?: Array<{
    id: string;
    quote: string;
    text: string;
    author: string;
    createdAt: string;
    resolved?: boolean;
  }>;
  footnotes?: Array<{ id: string; number: number; text: string }>;
  endnotes?: Array<{ id: string; number: number; text: string }>;
  showRuler?: boolean;
  pageColor?: string;
  backgroundGradient?: string;
  backgroundImageUrl?: string;
  backgroundTransparency?: number;
  headerText?: string;
  footerText?: string;
  showPageNumber?: boolean;
  pages?: SuratPageItem[];
  activePageIndex?: number;
  attachedImages?: Array<{ id: string; title: string; dataUrl: string }>;
  textArtItems?: SuratTextArtItem[];
  shapeItems?: LukisShapeItem[];
  drawingDataUrl?: string;
  fontColor?: string;
  fontBgColor?: string;
  isBlankSheet?: boolean;
}

export type SlideLayoutType =
  | 'title'
  | 'title-body'
  | 'two-column'
  | 'comparison'
  | 'image-caption'
  | 'media-split'
  | 'title-only'
  | 'blank';

export type SlideThemeVariant =
  | 'white'
  | 'navy'
  | 'black'
  | 'slate'
  | 'putih'
  | 'hitam'
  | 'kelabu';

export type SlideTransitionType =
  | 'none'
  | 'fade'
  | 'push'
  | 'wipe'
  | 'zoom'
  | 'split'
  | 'flip'
  | 'bounce'
  | 'cover';

export type SlideElementAnimationType =
  | 'none'
  | 'fadeIn'
  | 'flyInUp'
  | 'flyInLeft'
  | 'flyInRight'
  | 'zoomIn'
  | 'bounceIn'
  | 'wipeIn'
  | 'floatIn'
  | 'pulse'
  | 'spin';

export type BentangAnimStyleId =
  | 'tiada'
  // Legacy styles preserved for backwards compatibility
  | 'naik'
  | 'kuali'
  | 'lenyap'
  | 'pop'
  | 'sapu'
  | 'kabur'
  | 'sukses'
  | 'tarik'
  | 'baselines'
  | 'drift'
  | 'tectonik'
  | 'lantun'
  | 'pusing'
  | 'balik'
  | 'denyut'
  | 'ayun'
  | 'zum'
  | 'gegar'
  | 'tiris'
  | 'kilat'
  // Masuk (14 effects; reuses 'sapu')
  | 'muncul'
  | 'pudar'
  | 'terbang_masuk'
  | 'terapung_masuk'
  | 'belah'
  | 'bentuk'
  | 'roda'
  | 'bar_rawak'
  | 'membesar_pusing'
  | 'zoom_masuk'
  | 'swivel'
  | 'pusing_pivot'
  | 'lantun_masuk'
  // Penekanan (19 effects; reuses 'denyut')
  | 'denyut_warna'
  | 'jongkang_jongket'
  | 'putar'
  | 'membesar_kecut'
  | 'kurang_tepu'
  | 'gelapkan'
  | 'cerahkan'
  | 'ketelusan'
  | 'warna_objek'
  | 'warna_pelengkap'
  | 'warna_garis'
  | 'warna_isian'
  | 'warna_berus'
  | 'warna_fon'
  | 'garis_bawah'
  | 'kilat_tebal'
  | 'tunjuk_tebal'
  | 'ombak'
  // Keluar (13 effects)
  | 'hilang'
  | 'pudar_keluar'
  | 'terbang_keluar'
  | 'terapung_keluar'
  | 'belah_keluar'
  | 'sapu_keluar'
  | 'bentuk_keluar'
  | 'roda_keluar'
  | 'bar_rawak_keluar'
  | 'kecut_pusing'
  | 'zum_keluar'
  | 'pusing_pivot_keluar'
  | 'lantun_keluar'
  // Laluan Animasi / Motion Path (5 effects)
  | 'laluan_kanan'
  | 'laluan_bawah'
  | 'laluan_lengkung'
  | 'laluan_gelung'
  | 'laluan_naik';

export type BentangAnimCategory = 'masuk' | 'penekanan' | 'keluar' | 'laluan';
export type BentangAnimMode = 'masuk' | 'keluar' | 'kedua' | 'penekanan' | 'laluan';
export type BentangAnimSpeed = 'perlahan' | 'biasa' | 'laju';
export type BentangAnimStartTrigger = 'onClick' | 'withPrevious' | 'afterPrevious';
export type BentangAnimDirection =
  | 'atas'
  | 'bawah'
  | 'kiri'
  | 'kanan'
  | 'dalam'
  | 'luar'
  | 'ikut_jam'
  | 'lawan_jam'
  | 'mendatar'
  | 'menegak';
export type BentangAnimRepeat = '1' | '2' | '3' | 'infinite';

export interface BentangAnimConfig {
  style: BentangAnimStyleId;
  mode: BentangAnimMode;
  speed: BentangAnimSpeed;
  direction: BentangAnimDirection;
  delayMs?: number;
  durationMs?: number;
  startTrigger?: BentangAnimStartTrigger;
  repeat?: BentangAnimRepeat;
}

export interface BentangVisualElement {
  id: string;
  spid?: string;
  name?: string;
  kind: 'image' | 'shape' | 'textbox' | 'textart';
  textArtPresetId?: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  rotation?: number;
  scaleDeltaPct?: number;
  zIndex?: number;
  imageDataUrl?: string;
  objectFit?: 'contain' | 'cover' | 'fill';
  opacity?: number;
  shapeType?:
    | 'rect'
    | 'roundRect'
    | 'ellipse'
    | 'line'
    | 'arrow'
    | 'diamond'
    | 'banner'
    | 'callout';
  shapePresetId?: string;
  customSvgPath?: string;
  fillRule?: 'nonzero' | 'evenodd';
  lockAspectRatio?: boolean;
  groupId?: string;
  paddingTopPx?: number;
  paddingRightPx?: number;
  paddingBottomPx?: number;
  paddingLeftPx?: number;
  fillColor?: string;
  fillGradient?: string;
  borderColor?: string;
  borderWidth?: number;
  borderDash?: 'solid' | 'dashed' | 'dotted';
  borderRadiusPx?: number;
  text?: string;
  html?: string;
  textColor?: string;
  fontSizePt?: number;
  fontFamily?: string;
  verticalAlign?: 'top' | 'middle' | 'bottom';
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;
  letterSpacingPx?: number;
  paragraphSpacingPx?: number;
  indentPx?: number;
  animation?: SlideElementAnimationType;
  animConfig?: BentangAnimConfig;
  animationDurationMs?: number;
  animationDelayMs?: number;
  animationOrder?: number;
  visible?: boolean;
  locked?: boolean;
  hyperlinkUrl?: string;
  hyperlinkType?: LukisTandaLinkType;
  hyperlinkRawInput?: string;
  hyperlinkLabel?: string;
  hyperlinkStyle?: LukisTandaBadgeStyle;
}

export interface BentangMediaClip {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string;
  kind: 'video' | 'audio';
}

export interface BentangSlide {
  id: string;
  slideNumber?: number;
  layout: SlideLayoutType;
  theme: SlideThemeVariant;
  title: string;
  titleHtml?: string;
  subtitle: string;
  subtitleHtml?: string;
  bodyHtml?: string;
  bodyText?: string;
  secondColumnHtml?: string;
  rightColumnText?: string;
  comparisonLeftTitle?: string;
  comparisonRightTitle?: string;
  speakerNotes: string;
  imageDataUrl?: string;
  extraImages?: string[];
  imageCaption?: string;
  backgroundImageUrl?: string;
  backgroundGradient?: string;
  backgroundTransparency?: number;
  visualElements?: BentangVisualElement[];
  mediaClips?: BentangMediaClip[];
  transition?: SlideTransitionType;
  transitionDurationMs?: number;
  rehearsedDurationSec?: number;
  autoAdvanceSec?: number;
  hidden?: boolean;
  locked?: boolean;
  defaultElementAnimation?: SlideElementAnimationType;
  slideAnimConfig?: BentangAnimConfig;
  titleAnimConfig?: BentangAnimConfig;
  subtitleAnimConfig?: BentangAnimConfig;
  bodyAnimConfig?: BentangAnimConfig;
  rightColumnAnimConfig?: BentangAnimConfig;
  tableAnimConfig?: BentangAnimConfig;
  drawingDataUrl?: string; // Freehand draw layer dataURL
  arrowItems?: LukisArrowItem[];
  tableData?: string[][];
  tablePosX?: number;
  tablePosY?: number;
  tableWidthPct?: number;
  extraTables?: string[][][];
  smartArtItems?: string[];
  tableColWidths?: Record<number, number>;
  tableRowHeights?: Record<number, number>;
  pageColor?: string;
  fontColor?: string;
  fontBgColor?: string;
  tableCellColors?: Record<string, string>;
  tableCellBorders?: Record<
    string,
    {
      borderTop?: string;
      borderRight?: string;
      borderBottom?: string;
      borderLeft?: string;
    }
  >;
  Bold?: boolean;
  Italic?: boolean;
  Underline?: boolean;
  Strike?: boolean;
  fontFamily?: PejabatExtendedFontFamilyId;
  fontSizePt?: number;
  lineHeight?: number;
  letterSpacingPx?: number;
  paragraphSpacingPx?: number;
  indentPx?: number;
  textAlign?: 'left' | 'justify' | 'center' | 'right';
  backgroundLayerVisible?: boolean;
  backgroundLayerLocked?: boolean;
  slideLayers?: LukisPaintLayer[];
  activeSlideLayerId?: string;
}

export interface SavedBentangWork {
  id: string;
  type: 'bentang';
  title: string;
  fileFormat?: 'pptx' | 'ppt' | 'pot' | 'potx' | 'ppsx' | 'odp' | 'pdf' | 'key';
  updatedAt: string;
  slides: BentangSlide[];
  activeSlideIndex?: number;
  aspectRatio?: '16:9' | '4:3';
  slideWidthPx?: number;
  slideHeightPx?: number;
  margins?: PageMargins;
  orientation?: 'landscape' | 'portrait';
  showRuler?: boolean;
  showGridlines?: boolean;
  isBlankDeck?: boolean;
}

export interface LukisCollageSlot {
  id: string;
  dataUrl?: string;
  caption?: string;
  fileName?: string;
  label?: string;
  imageDataUrl?: string | null;
}

export type LukisFileFormat =
  | 'png'
  | 'jpeg'
  | 'jpg'
  | 'webp'
  | 'gif'
  | 'tif'
  | 'bmp'
  | 'raw'
  | 'heic'
  | 'heif'
  | 'svg'
  | 'eps'
  | 'ai';

export type LukisTandaLinkType =
  | 'waze'
  | 'whatsapp'
  | 'facebook'
  | 'googlemap'
  | 'lamansawang'
  | 'telefon';

export type LukisTandaBadgeStyle = 'pill' | 'circle' | 'minimal';

export interface LukisPhotoOverlayItem {
  id: string;
  imageDataUrl: string;
  baseImageDataUrl?: string;
  label?: string;
  xPx: number;
  yPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number;
  opacityPct?: number;
  visible?: boolean;
  locked?: boolean;
  zIndex?: number;
  layerName?: string;
  maskDataUrl?: string;
  maskLinked?: boolean;
  laras?: LayerLarasAdjustments;
  hyperlinkUrl?: string;
  hyperlinkType?: LukisTandaLinkType;
  hyperlinkRawInput?: string;
  hyperlinkLabel?: string;
  hyperlinkStyle?: LukisTandaBadgeStyle;
  shapeVectorId?: string;
  shapeStrokeWidth?: number;
  shapeDashStyle?: 'solid' | 'dashed' | 'dotted';
}

export interface LukisArrowItem {
  id: string;
  presetId: string;
  color: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  featherPx?: number;
  xPx: number;
  yPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number;
  opacityPct?: number;
  visible?: boolean;
  locked?: boolean;
  zIndex?: number;
  layerName?: string;
  animConfig?: BentangAnimConfig;
  laras?: LayerLarasAdjustments;
}

export interface LukisShapeItem {
  id: string;
  presetId: string;
  color: string;
  fillColor?: string;
  fillGradient?: LukisGradientConfig | null;
  fillGradientDataUrl?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  featherPx?: number;
  xPx: number;
  yPx: number;
  widthPx: number;
  heightPx: number;
  rotation: number;
  opacityPct?: number;
  visible?: boolean;
  locked?: boolean;
  zIndex?: number;
  layerName?: string;
  maskDataUrl?: string;
  maskLinked?: boolean;
  laras?: LayerLarasAdjustments;
  assignedMacroId?: string;
  labelText?: string;
}

export interface LukisPaintLayerShadowMeta {
  lightLayerId: string;
  targetLayerKey: string;
}

export interface LukisPaintLayer {
  id: string;
  name: string;
  dataUrl: string;
  baseDataUrl?: string;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  opacityPct?: number;
  maskDataUrl?: string;
  maskLinked?: boolean;
  laras?: LayerLarasAdjustments;
  shadowMeta?: LukisPaintLayerShadowMeta;
}

export type LukisLightColorPreset =
  | '3200K'
  | '4500K'
  | '5500K'
  | '7500K'
  | 'custom';

export interface LukisCastShadowConfig {
  enabled: boolean;
  targetLayerKey: string; // e.g. 'po:...', 'sh:...', 'ar:...', 'ta:...', 'tt:...', 'pl:...', 'lorek', or 'background'
  followLight: boolean; // default true ("Ikut Arah Lampu")
  opacityPct: number; // 0..100 (default 55)
  blurPx: number; // 0..50 (default 12)
  lengthScale: number; // 0.2..2.5 (default 1.0)
  skewDeg: number; // -60..60 (default 0)
  lorekMaskDataUrl?: string;
}

export interface LukisLightConfig {
  colorPreset: LukisLightColorPreset;
  color: string;
  leftRight: number; // 0..100 (default 50)
  lowHigh: number; // 0..100 (default 25)
  closeFar: number; // 0..100 (default 60)
  intensity: number; // 0..100 (default 51)
  diffusion: number; // 0..100 (default 14)
  originalLighting: number; // 0..100 (default 100)
  castShadow?: LukisCastShadowConfig;
}

export interface LukisAdjustmentLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  opacityPct?: number;
  maskDataUrl: string;
  maskLinked?: boolean;
  maskDensity?: number;
  maskFeather?: number;
  lightConfig?: LukisLightConfig;
  laras?: LayerLarasAdjustments;
}

export interface LukisTaipTeksItem {
  id: string;
  text: string;
  html?: string;
  xPct: number;
  yPct: number;
  fontSizePt: number;
  fontFamily: string;
  textColor: string;
  fillColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  textAlign?: 'left' | 'justify' | 'center' | 'right';
  lineHeight?: number;
  letterSpacingPx?: number;
  paragraphSpacingPx?: number;
  indentPx?: number;
  rotation?: number;
  zIndex?: number;
  visible?: boolean;
  locked?: boolean;
  opacityPct?: number;
  layerName?: string;
  laras?: LayerLarasAdjustments;
  hyperlinkUrl?: string;
}

export interface LukisLayerGroup {
  id: string;
  name: string;
  memberIds: string[];
  collapsed?: boolean;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  opacityPct?: number; // 0 (100% opaque) .. 100 (0% opaque)
  blendMode?: LukisBlendMode;
}

export interface SavedLukisWork {
  id: string;
  type: 'lukis';
  title: string;
  fileFormat?: LukisFileFormat;
  updatedAt: string;
  canvasDataUrl?: string;
  imageDataUrl?: string;
  width: number;
  height: number;
  collageCount?: number; // 2 to 16
  collageSlots?: LukisCollageSlot[];
  collageColumns?: number;
  collageLayoutMode?: 'columns' | 'bento';
  collageBentoPresetId?: string;
  brightness?: number;
  contrast?: number;
  saturation?: number;
  grayscale?: boolean;
  sepia?: boolean;
  invert?: boolean;
  textArtItems?: SuratTextArtItem[];
  taipTeksItems?: LukisTaipTeksItem[];
  photoOverlays?: LukisPhotoOverlayItem[];
  arrowItems?: LukisArrowItem[];
  shapeItems?: LukisShapeItem[];
  canvasTransparencyPct?: number;
  paintLayers?: LukisPaintLayer[];
  gradientLayers?: LukisGradientLayer[];
  colorFillLayers?: LukisColorFillLayer[];
  layerGroups?: LukisLayerGroup[];
  adjustmentLayers?: LukisAdjustmentLayer[];
  backgroundVisible?: boolean;
  backgroundLocked?: boolean;
  backgroundZIndex?: number;
  backgroundLaras?: LayerLarasAdjustments;
  backgroundMaskDataUrl?: string;
  activePaintLayerId?: string;
  activeAdjustmentLayerId?: string | null;
  warpRecords?: Record<string, LukisWarpRecord>;
  preserveOriginalSize?: boolean;
}

export type LukisWarpStyle =
  | 'arc'
  | 'arc-lower'
  | 'arc-upper'
  | 'arch'
  | 'bulge'
  | 'shell-lower'
  | 'shell-upper'
  | 'flag'
  | 'wave'
  | 'fish'
  | 'rise'
  | 'fisheye'
  | 'inflate'
  | 'squeeze'
  | 'twist';

export type LukisWarpAxis = 'horizontal' | 'vertical';

export interface LukisWarpSettings {
  style: LukisWarpStyle;
  axis: LukisWarpAxis;
  bend: number; // -100 .. 100
  hDistort: number; // -100 .. 100
  vDistort: number; // -100 .. 100
}

export interface LukisWarpBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LukisWarpRecord {
  settings: LukisWarpSettings;
  /** Lossless unwarped PNG snapshot of the source layer/object cropped to origBounds (or full canvas for paint/bg). */
  origImageDataUrl: string;
  /** Rendered warped PNG with alpha transparency. */
  warpedDataUrl: string;
  /** Original bounding box in canvas coordinates (used to position & re-warp cleanly). */
  origBounds: LukisWarpBounds;
  /** Expanded warped bounding box in canvas coordinates (prevents clipping). */
  warpedBounds: LukisWarpBounds;
  /** Canvas dimensions when the warp was captured. */
  canvasWidth: number;
  canvasHeight: number;
  /** True for full-canvas layers (paint layer / background) where warpedDataUrl is applied directly onto canvas. */
  isFullCanvas?: boolean;
  /** Optional relative padding ratios against overlay box (for moving/resizing/rotating warped vectors seamlessly). */
  overlayPad?: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
  };
  /** Snapshot of the overlay's live transform box when the warp was applied (enables live drag/resize/rotate tracking). */
  overlayRef?: {
    x: number;
    y: number;
    w: number;
    h: number;
    rotation: number;
  };
}

export interface SavedLayarWork {
  id: string;
  type: 'layar';
  title: string;
  updatedAt: string;
  fileFormat?: 'layar';
  aspectRatio?: '16:9' | '9:16' | '4:5' | '1:1' | '4:3' | '21:9';
  targetFps?: '24' | '30' | '60' | '120' | 'unlimited';
  playbackSpeed?: number;
  playhead?: number;
  layerCount?: number;
  clipCount?: number;
  audioCount?: number;
  isSampleTemplate?: boolean;
  thumbnailDataUrl?: string;
  projectDataJson?: string;
}

export interface PdfTextBoxItem {
  id: string;
  text: string;
  html?: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  fontSizePt: number;
  fontFamily: string;
  color: string;
  bgColor: string;
  borderColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  align?: 'left' | 'center' | 'right';
  isStamp?: boolean;
  rotation?: number;
  hyperlinkUrl?: string;
}

export interface PdfImageItem {
  id: string;
  dataUrl: string;
  title?: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  rotation?: number;
  opacity?: number;
  hyperlinkUrl?: string;
}

export interface PdfExtractedTextSpan {
  str: string;
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

export interface PdfPageItem {
  id: string;
  pageNumber: number;
  bodyHtml: string;
  backgroundImageUrl?: string;
  backgroundColor?: string;
  drawingDataUrl?: string;
  textBoxes: PdfTextBoxItem[];
  images: PdfImageItem[];
  widthPx?: number;
  heightPx?: number;
  extractedText?: string;
  extractedTextSpans?: PdfExtractedTextSpan[];
  ocrText?: string;
  sourcePdfId?: string;
  sourcePageNumber?: number;
}

export interface SavedPdfWork {
  id: string;
  type: 'pdf';
  title: string;
  fileFormat?: 'pdf';
  updatedAt: string;
  paperSize: PaperSizeFormat;
  orientation: 'portrait' | 'landscape';
  fontFamily: string;
  fontSizePt: number;
  lineSpacing: '1.15' | '1.5' | '2.0';
  pageColor: string;
  pages: PdfPageItem[];
  activePageIndex: number;
  isBlankDocument?: boolean;
  sourcePdfId?: string;
}

export interface KadJemputanScheduleItem {
  id: string;
  time: string;
  activity: string;
}

export interface KadJemputanContactItem {
  id: string;
  name: string;
  role: string;
  phone: string;
}

export interface KadJemputanWishItem {
  id: string;
  sender: string;
  message: string;
  createdAt: string;
}

export type KadTemplateCategoryKey =
  | 'perkahwinan'
  | 'perayaan-islam'
  | 'perayaan-lain'
  | 'hari-lahir'
  | 'kenduri-islamik';

export type KadLayoutVariant =
  | 'classic-stack'
  | 'editorial-grid'
  | 'split-card'
  | 'poster-bold'
  | 'minimal-zen'
  | 'festive-banner';

export type KadBorderStyle =
  | 'dome-arch'
  | 'double-gold'
  | 'songket-layered'
  | 'sharp-editorial'
  | 'hairline'
  | 'rounded-soft'
  | 'chamfered'
  | 'brutal-offset'
  | 'polaroid-frame'
  | 'borderless'
  | 'envelope-flap';

export type KadSectionStyle =
  | 'ornament-divider'
  | 'grid-cards'
  | 'overlapping-cards'
  | 'poster-blocks'
  | 'zen-lines'
  | 'banner-ribbon';

export type KadTemplateId =
  // 1. Majlis Perkahwinan (6)
  | 'walimatulurus-klasik-khat'
  | 'taman-melayu-diraja'
  | 'nikah-minimalis-moden'
  | 'hindu-vivaham'
  | 'buddha-harmoni'
  | 'kristian-matrimony'
  // 2. Perayaan Islam (4)
  | 'aidilfitri-ketupat'
  | 'aidilfitri-pastel'
  | 'aidiladha-qurban'
  | 'aidiladha-minimalis'
  // 3. Perayaan Lain (6)
  | 'deepavali-cahaya'
  | 'krismas-salji'
  | 'cny-merah-hoki'
  | 'gawai-sarawak'
  | 'kaamatan-sabah'
  | 'templat-kosong'
  // 4. Hari Lahir & Ulang Tahun (6)
  | 'birthday-belon'
  | 'birthday-pastel'
  | 'birthday-brutal'
  | 'anniversary-emas'
  | 'anniversary-bunga'
  | 'anniversary-minimal'
  // 5. Kenduri Islamik (6)
  | 'akikah-cukur-jambul'
  | 'tahlil-doa-arwah'
  | 'kenduri-korban'
  | 'kenduri-kesyukuran'
  | 'akad-nikah'
  | 'doa-selamat'
  // Keserasian draf lama (legacy fallback)
  | 'klasik-krim'
  | 'korporat-eksekutif'
  | 'royal-emerald'
  | 'minimalis-monokrom'
  | 'pastel-glass'
  | 'neo-brutalism'
  | 'aesthetic-y2k'
  | 'parti-belon'
  | 'taman-ceria'
  | 'ruang-angkasa';

export type KadFrameCategory =
  | 'asas'
  | 'botani'
  | 'kerawang'
  | 'vintaj'
  | 'bermusim';

export type KadFrameStyle =
  // Bingkai Asas (6)
  | 'none'
  | 'arch'
  | 'circle'
  | 'double'
  | 'rounded'
  | 'bold-offset'
  // Bingkai Botani (6)
  | 'botani-zaitun'
  | 'botani-ranting'
  | 'botani-bunga'
  | 'botani-paku'
  | 'botani-jambangan'
  | 'botani-eucalyptus'
  // Bingkai Kerawang (6)
  | 'kerawang-emas'
  | 'kerawang-awan'
  | 'kerawang-filigree'
  | 'kerawang-islamik'
  | 'kerawang-rebung'
  | 'kerawang-diraja'
  // Bingkai Vintaj (6)
  | 'vintaj-artdeco'
  | 'vintaj-setem'
  | 'vintaj-renda'
  | 'vintaj-viktoria'
  | 'vintaj-polaroid'
  | 'vintaj-antik'
  // Bingkai Bermusim (6)
  | 'bermusim-ketupat'
  | 'bermusim-lampion'
  | 'bermusim-bintang'
  | 'bermusim-konfeti'
  | 'bermusim-salji'
  | 'bermusim-sakura';

export type KadFrameLayoutGroup =
  | 'penuh'
  | 'sudut'
  | 'medallion'
  | 'asimetri';

export type KadFrameLayout =
  // Bingkai Penuh (3)
  | 'penuh-rapat'
  | 'penuh-berjarak'
  | 'penuh-berlapis'
  // Bingkai Sudut (3)
  | 'sudut-bertentangan'
  | 'sudut-empat'
  | 'sudut-atas'
  // Bingkai Tengah / Medallion (3)
  | 'medallion-bujur'
  | 'medallion-bulat'
  | 'medallion-lengkung'
  // Bingkai Asimetri (3)
  | 'asimetri-l'
  | 'asimetri-kanan'
  | 'asimetri-diagonal';

export type KadFontPairingId =
  | 'elegan'
  | 'skrip'
  | 'moden'
  | 'ceria'
  | 'rasmi'
  | 'khat-klasik'
  | 'khat-naskh'
  | 'hindu-serif'
  | 'editorial-gereja'
  | 'perayaan-moden'
  | 'poster-tebal'
  | 'romantik-bunga'
  | 'zen-minimal';

export type KadOccasionPresetId =
  | 'umum'
  | 'islam'
  | 'krismas'
  | 'deepavali'
  | 'cny'
  | 'kaamatan'
  | 'gawai'
  | 'hari-jadi'
  | 'tersuai';

export interface KadJemputanData {
  title: string;
  shortCoupleName: string;
  parentsNames: string;
  groomFullName: string;
  brideFullName: string;
  occasionPreset?: KadOccasionPresetId;
  openingText?: string;
  salutationText?: string;
  greetingText?: string;
  eventDate: string;
  eventDateDisplay: string;
  hijriDate: string;
  hideSecondaryDate?: boolean;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  schedule: KadJemputanScheduleItem[];
  contacts: KadJemputanContactItem[];
  googleMapsUrl: string;
  wazeUrl: string;
  templateId?: KadTemplateId;
  layoutVariant?: KadLayoutVariant;
  borderStyle?: KadBorderStyle;
  sectionStyle?: KadSectionStyle;
  accentColor: string;
  backgroundColor?: string;
  heroImageUrl?: string;
  hideHeroImage?: boolean;
  frameCategory?: KadFrameCategory;
  frameStyle?: KadFrameStyle;
  frameLayout?: KadFrameLayout;
  fontPairing?: KadFontPairingId;
  galleryUrls: [string, string, string];
  musicUrl: string;
  noMusic?: boolean;
  showWishes?: boolean;
  wishSectionTitle?: string;
  wishPromptText?: string;
  footerText?: string;
  wishes: KadJemputanWishItem[];
  slug?: string;
}

export interface SavedKadJemputanWork {
  id: string;
  type: 'kad';
  title: string;
  fileFormat?: 'html' | 'json';
  updatedAt: string;
  kadData: KadJemputanData;
  publishedUrl?: string;
}

export type SavedWork =
  | SavedLembarWork
  | SavedSuratWork
  | SavedBentangWork
  | SavedLukisWork
  | SavedLayarWork
  | SavedPdfWork
  | SavedKadJemputanWork;


export type MemoNotificationTiming =
  | '1_day_before'
  | 'midnight'
  | '1_hour_before'
  | '10_min_before';

export const MEMO_NOTIFICATION_OPTIONS: Array<{
  id: MemoNotificationTiming;
  label: string;
  shortLabel: string;
}> = [
  {
    id: '1_day_before',
    label: '1 hari sebelum',
    shortLabel: '1 Hari Sebelum',
  },
  {
    id: 'midnight',
    label: 'Pada 12 malam',
    shortLabel: 'Pada 12 Malam (00:00)',
  },
  {
    id: '1_hour_before',
    label: '1 jam sebelum',
    shortLabel: '1 Jam Sebelum',
  },
  {
    id: '10_min_before',
    label: '10 minit sebelum',
    shortLabel: '10 Minit Sebelum',
  },
];

export interface MemoTask {
  id: string;
  title: string;
  category: 'Tugasan' | 'Peringatan' | 'Memo';
  date: string; // YYYY-MM-DD internal key, displayed as DD/MM/YYYY
  time?: string; // HH:mm (24-hour device format, e.g. "14:30")
  notificationTiming?: MemoNotificationTiming;
  priority: 'Biasa' | 'Penting' | 'Segera';
  notes: string;
  completed: boolean;
  createdAt: string;
}

export interface UserProfile {
  profileId?: string;
  avatarDataUrl?: string;
  fullName: string;
  roleTitle: string;
  organization: string;
  icNumber: string;
  address: string;
  phone: string;
  email: string;
  stateName: string;
  defaultMotto: string;
  acceptedTerms: boolean;
  acceptedTermsAt: string;
  backupAuthSalt?: string;
  backupAuthIterations?: number;
  backupKeyVerifier?: string;
  backupProfileConfiguredAt?: string;
}

export const DEFAULT_LEMBAR_MARGINS: PageMargins = {
  top: 16,
  bottom: 16,
  left: 20,
  right: 20,
};

export const DEFAULT_SURAT_MARGINS: PageMargins = {
  top: 20,
  bottom: 20,
  left: 20,
  right: 20,
};

export const DEFAULT_BENTANG_MARGINS: PageMargins = {
  top: 18,
  bottom: 18,
  left: 22,
  right: 22,
};

export const INITIAL_USER_PROFILE: UserProfile = {
  fullName: '',
  roleTitle: '',
  organization: '',
  icNumber: '',
  address: '',
  phone: '',
  email: '',
  stateName: '',
  defaultMotto: '',
  acceptedTerms: true,
  acceptedTermsAt: '2026-11-01 09:00',
};

export const INITIAL_LEMBAR_ROWS: SpreadsheetRow[] = [
  { id: 1, A: 'Bayaran Ansuran Rumah (LPPSA/Bank)', B: 'Kediaman', C: '1', D: '1450.00', E: '=C1*D1' },
  { id: 2, A: 'Bil Elektrik (TNB) & Air (Air Selangor)', B: 'Utiliti', C: '1', D: '185.50', E: '=C2*D2' },
  { id: 3, A: 'Belanja dapur & barang basah pasar', B: 'Makanan', C: '4', D: '220.00', E: '=C3*D3' },
  { id: 4, A: 'Langganan Internet Unifi & Mudah Alih', B: 'Komunikasi', C: '1', D: '149.00', E: '=C4*D4' },
  { id: 5, A: 'Petrol RON95 & Tol Touch n Go (RFID)', B: 'Pengangkutan', C: '1', D: '310.00', E: '=C5*D5' },
  { id: 6, A: 'Simpanan Tetap ASB / Tabung Haji', B: 'Simpanan', C: '1', D: '500.00', E: '=C6*D6' },
  { id: 7, A: 'Caruman Takaful Keluarga & Perubatan', B: 'Perlindungan', C: '1', D: '260.00', E: '=C7*D7' },
  { id: 8, A: 'JUMLAH PERBELANJAAN BULANAN', B: 'RUMUSAN', C: '-', D: '-', E: '=SUM(E1:E7)' },
  { id: 9, A: '', B: '', C: '', D: '', E: '' },
  { id: 10, A: '', B: '', C: '', D: '', E: '' },
];

export const INITIAL_BENTANG_SLIDES: BentangSlide[] = [
  {
    id: 'slide-1',
    slideNumber: 1,
    layout: 'title-body',
    theme: 'navy',
    title: 'LAPORAN PRESTASI & BELANJAWAN SUKU KEEMPAT 2026',
    subtitle: 'Bahagian Pentadbiran & Kewangan · SyarikatBina Nusantara Sdn. Bhd.',
    bodyText: 'Dibentangkan oleh: Ahmad Firdaus bin Kamarudin (Pegawai Tadbir & Kewangan)\nTarikh: 9 November 2026',
    bodyHtml: '<p>Dibentangkan oleh: Ahmad Firdaus bin Kamarudin (Pegawai Tadbir & Kewangan)</p>',
    speakerNotes: 'Alu-alukan kehadiran ahli mesyuarat pengurusan dan bentangkan agenda utama.',
    textAlign: 'left',
  },
  {
    id: 'slide-2',
    slideNumber: 2,
    layout: 'title-body',
    theme: 'putih',
    title: 'Ringkasan Eksekutif & Pencapaian Utama',
    subtitle: 'Sasaran Operasi November – Disember 2026',
    bodyText:
      '• Pengurangan kos operasi pejabat sebanyak 14.2% melalui pendigitalan dokumen.\n• Penyelesaian penuh tuntutan perjalanan dan audit dalaman mengikut jadual.\n• Peningkatan kecekapan pengurusan rekod melalui sistem Pejabat (Lembar, Surat, Bentang & Lukis).',
    bodyHtml:
      '<p>• Pengurangan kos operasi pejabat sebanyak <strong>14.2%</strong> melalui pendigitalan dokumen.</p><p>• Penyelesaian penuh tuntutan perjalanan dan audit dalaman mengikut jadual.</p><p>• Peningkatan kecekapan pengurusan rekod melalui sistem <u>Pejabat (Lembar, Surat, Bentang & Lukis)</u>.</p>',
    speakerNotes: 'Tekankan penjimatan kos dan kepantasan penyediaan laporan.',
    tableData: [
      ['Indikator Utama', 'Sasaran 2026', 'Pencapaian Semasa'],
      ['Penjimatan Kos Operasi', '10.0%', '14.2% (Tercapai)'],
      ['Masa Pemprosesan Dokumen', '3 Hari', '1 Hari (Tercapai)'],
    ],
    textAlign: 'left',
  },
  {
    id: 'slide-3',
    slideNumber: 3,
    layout: 'two-column',
    theme: 'putih',
    title: 'Pelan Tindakan & Pelaksanaan Fasa Seterusnya',
    subtitle: 'Penyelarasan Antara Unit Pentadbiran dan Kewangan',
    bodyText:
      'Fasa 1: Penyeragaman Dokumentasi\n• Semua penyata kira-kira disimpan dalam format .XLSX melalui Lembar 2.0.\n• Surat rasmi jabatan disediakan menggunakan piawaian Surat 2.0.',
    rightColumnText:
      'Fasa 2: Pembentangan & Dokumentasi Visual\n• Slaid taklimat disediakan dalam Bentang 2.0 (.PPTX / .PPSX).\n• Lampiran gambar tapak (2–16 kolaj foto) disunting melalui Lukis 2.0.',
    bodyHtml:
      '<p><strong>Fasa 1: Penyeragaman Dokumentasi</strong></p><p>• Semua penyata kira-kira disimpan dalam format .XLSX melalui Lembar 2.0.</p><p>• Surat rasmi jabatan disediakan menggunakan piawaian Surat 2.0.</p>',
    secondColumnHtml:
      '<p><strong>Fasa 2: Pembentangan & Dokumentasi Visual</strong></p><p>• Slaid taklimat disediakan dalam Bentang 2.0 (.PPTX / .PPSX).</p><p>• Lampiran gambar tapak (2–16 kolaj foto) disunting melalui Lukis 2.0.</p>',
    speakerNotes: 'Buka sesi soal jawab selepas slaid ketiga ini.',
    textAlign: 'left',
  },
];

export const INITIAL_SAVED_WORKS: SavedWork[] = [
  {
    id: 'lembar-101',
    type: 'lembar',
    title: 'Belanjawan Isi Rumah November 2026',
    fileFormat: 'xlsx',
    updatedAt: '09 Nov 2026 · 08:30',
    rows: INITIAL_LEMBAR_ROWS,
    notes: 'Semakan perbelanjaan tetap bulanan keluarga termasuk simpanan ASB dan Tabung Haji.',
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'portrait',
    showGridlines: true,
    showRuler: false,
  },
  {
    id: 'lembar-102',
    type: 'lembar',
    title: 'Tuntutan Perjalanan Rasmi Ke Putrajaya',
    fileFormat: 'xls',
    updatedAt: '06 Nov 2026 · 16:45',
    rows: [
      { id: 1, A: 'Perbatuan Kenderaan (KL - Putrajaya - KL)', B: '72 KM', C: '72', D: '0.85', E: '=C1*D1' },
      { id: 2, A: 'Bayaran Tol Lebuhraya MEX (Pergi & Balik)', B: 'Resit TnG', C: '2', D: '7.00', E: '=C2*D2' },
      { id: 3, A: 'Caj Parkir Kompleks Perbadanan Putrajaya', B: 'Resit #882', C: '1', D: '8.00', E: '=C3*D3' },
      { id: 4, A: 'Elaun Makan Harian (Mesyuarat Penyelarasan)', B: 'Kadar Semenanjung', C: '1', D: '45.00', E: '=C4*D4' },
      { id: 5, A: 'Cetakan Dokumen & Jilid Laporan', B: 'Alat Tulis', C: '3', D: '12.50', E: '=C5*D5' },
      { id: 6, A: 'JUMLAH TUNTUTAN BERSIH', B: 'LULUS', C: '-', D: '-', E: '=SUM(E1:E5)' },
      { id: 7, A: '', B: '', C: '', D: '', E: '' },
      { id: 8, A: '', B: '', C: '', D: '', E: '' },
      { id: 9, A: '', B: '', C: '', D: '', E: '' },
      { id: 10, A: '', B: '', C: '', D: '', E: '' },
    ],
    notes: 'Tuntutan perjalanan menghadiri mesyuarat penyelarasan projek di Presint 3.',
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'portrait',
    showGridlines: true,
    showRuler: false,
  },
  {
    id: 'surat-201',
    type: 'surat',
    title: 'Surat Permohonan Cuti Tahunan & Urusan Keluarga',
    fileFormat: 'docx',
    updatedAt: '08 Nov 2026 · 14:15',
    senderName: 'Ahmad Firdaus bin Kamarudin',
    senderAddress: 'No. 24, Jalan Setiawangsa 11,\nTaman Setiawangsa,\n54200 KUALA LUMPUR.',
    recipientTitle: 'Pengarah Sumber Manusia,',
    recipientAddress: 'Bahagian Pentadbiran & Modal Insan,\nSyarikatBina Nusantara Sdn. Bhd.,\nMenara Korporat Jalan Ampang,\n50450 KUALA LUMPUR.',
    dateText: '9 NOVEMBER 2026',
    salutation: 'Tuan/Puan,',
    subject: 'PERMOHONAN CUTI REHAT TAHUNAN BAGI URUSAN KELUARGA DI KAMPUNG HALAMAN',
    bodyHtml: `<p>Dengan segala hormatnya perkara di atas adalah dirujuk.</p><p>2. Untuk makluman pihak Tuan/Puan, saya ingin memohon cuti rehat tahunan selama <strong>tiga (3) hari bekerja</strong> bermula pada <u>18 November 2026 sehingga 20 November 2026</u> bagi menguruskan hal ehwal keluarga yang memerlukan kehadiran saya di Ipoh, Perak.</p><p>3. Sepanjang tempoh ketiadaan saya di pejabat, segala tugasan mendesak serta penyelarasan laporan kewangan akan dipantau secara berkala dan diambil alih sementara oleh rakan setugas, <em>Encik Hafizuddin bin Razak</em>.</p><p>4. Pertimbangan dan kelulusan daripada pihak Tuan/Puan amatlah dihargai dan didahului dengan ucapan jutaan terima kasih.</p><p>Sekian, terima kasih.</p>`,
    motto: 'BERKHIDMAT UNTUK NEGARA',
    signOffName: 'AHMAD FIRDAUS BIN KAMARUDIN',
    signOffRole: 'Pegawai Tadbir & Kewangan',
    fontFamily: 'serif',
    fontSize: '12pt',
    margins: { ...DEFAULT_SURAT_MARGINS },
    orientation: 'portrait',
    lineSpacing: '1.5',
    showRuler: false,
  },
  {
    id: 'surat-202',
    type: 'surat',
    title: 'Surat Aduan Penyelenggaraan Lampu Isyarat & Jalan (DBKL)',
    fileFormat: 'doc',
    updatedAt: '04 Nov 2026 · 11:20',
    senderName: 'Ahmad Firdaus bin Kamarudin (Wakil Penduduk)',
    senderAddress: 'Persatuan Penduduk Setiawangsa,\nNo. 24, Jalan Setiawangsa 11,\n54200 KUALA LUMPUR.',
    recipientTitle: 'Pengarah,',
    recipientAddress: 'Jabatan Kejuruteraan Awam dan Saliran,\nDewan Bandaraya Kuala Lumpur (DBKL),\nMenara DBKL 1, Jalan Raja Laut,\n50350 KUALA LUMPUR.',
    dateText: '4 NOVEMBER 2026',
    salutation: 'Tuan,',
    subject: 'ADUAN KEROSAKAN LAMPU JALAN DAN PERMUKAAN JALAN BERLUBANG DI PERSIMPANGAN JALAN SETIAWANGSA 11',
    bodyHtml: `<p>Merujuk kepada perkara di atas, saya mewakili penduduk setempat ingin menarik perhatian pihak Tuan berhubung masalah kerosakan lampu jalan serta keadaan jalan berlubang di laluan utama taman perumahan kami sejak dua minggu yang lalu.</p><p>2. Keadaan permukaan jalan yang rosak teruk terutamanya selepas waktu hujan lebat telah <strong>membahayakan keselamatan penunggang motosikal</strong> dan pengguna jalan raya pada waktu malam.</p><p>3. Sehubungan dengan itu, kami memohon jasa baik pihak <u>Dewan Bandaraya Kuala Lumpur (DBKL)</u> agar dapat menghantar pasukan teknikal bagi menjalankan kerja-kerja penurapan semula serta pembaikan lampu jalan dengan kadar segera.</p><p>Kerjasama dan tindakan pantas pihak Tuan amatlah kami hargai.</p><p>Sekian, terima kasih.</p>`,
    motto: 'BERKHIDMAT UNTUK NEGARA',
    signOffName: 'AHMAD FIRDAUS BIN KAMARUDIN',
    signOffRole: 'Setiausaha Kehormat Persatuan Penduduk',
    fontFamily: 'serif',
    fontSize: '12pt',
    margins: { ...DEFAULT_SURAT_MARGINS },
    orientation: 'portrait',
    lineSpacing: '1.5',
    showRuler: false,
  },
  {
    id: 'bentang-301',
    type: 'bentang',
    title: 'Taklimat Prestasi & Belanjawan Suku Keempat 2026',
    fileFormat: 'pptx',
    updatedAt: '09 Nov 2026 · 10:00',
    slides: INITIAL_BENTANG_SLIDES,
    activeSlideIndex: 0,
    aspectRatio: '16:9',
  },
];

export const INITIAL_MEMO_TASKS: MemoTask[] = [
  {
    id: 'memo-1',
    title: 'Hantar penyata tuntutan perjalanan (Lembar) ke Bahagian Kewangan',
    category: 'Tugasan',
    date: '2026-11-11',
    time: '14:30',
    notificationTiming: '10_min_before',
    priority: 'Penting',
    notes: 'Pastikan jumlah RM dalam lajur E disemak menggunakan formula =SUM(E1:E5) sebelum dicetak.',
    completed: false,
    createdAt: '11/11/2026',
  },
  {
    id: 'memo-2',
    title: 'Perbaharui Cukai Jalan (Roadtax) & Insurans Kenderaan di aplikasi MyJPJ',
    category: 'Peringatan',
    date: '2026-11-12',
    time: '09:00',
    notificationTiming: '1_day_before',
    priority: 'Segera',
    notes: 'Tarikh tamat tempoh pada 15/11/2026. Semak diskaun NCD 55%.',
    completed: false,
    createdAt: '07/11/2026',
  },
  {
    id: 'memo-3',
    title: 'Draf Surat Rasmi Permohonan Cuti Akhir Tahun (Surat 2.0)',
    category: 'Memo',
    date: '2026-11-09',
    time: '10:00',
    notificationTiming: '1_hour_before',
    priority: 'Biasa',
    notes: 'Gunakan templat Surat Permohonan Cuti Rasmi dan simpan salinan ke dalam Laci.',
    completed: true,
    createdAt: '08/11/2026',
  },
  {
    id: 'memo-4',
    title: 'Semakan bayaran zakat pendapatan & potongan bulanan KWSP',
    category: 'Peringatan',
    date: '2026-11-25',
    time: '08:30',
    notificationTiming: 'midnight',
    priority: 'Penting',
    notes: 'Simpan resit rasmi PPZ-MAIWP untuk pelepasan cukai LHDN tahun taksiran 2026.',
    completed: false,
    createdAt: '05/11/2026',
  },
];

export const MALAYSIAN_IMPORTANT_DATES: Record<string, string> = {
  '2026-11-08': 'Hari Deepavali (Cuti Umum)',
  '2026-11-09': 'Cuti Ganti Deepavali / Hari Kerja Semasa',
  '2026-11-19': 'Hari Keputeraan Sultan Kelantan',
  '2026-11-24': 'Tarikh Gaji Penjawat Awam (Nov)',
  '2026-12-11': 'Hari Keputeraan Sultan Selangor',
  '2026-12-25': 'Hari Krismas (Cuti Umum)',
  '2026-08-31': 'Hari Kebangsaan Malaysia (Merdeka)',
  '2026-09-16': 'Hari Malaysia',
};
