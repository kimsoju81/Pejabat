import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  Save,
  RotateCcw,
  Trash2,
  Plus,
  Download,
  Calculator,
  Eraser,
  Check,
  Info,
  FolderOpen,
  Printer,
  FileSpreadsheet,
  Bold,
  Italic,
  Strikethrough,
  Underline,
  AlignLeft,
  AlignJustify,
  AlignCenter,
  AlignRight,
  Type,
  ALargeSmall,
  Highlighter,
  ListOrdered,
  Scaling,
  IndentIncrease,
  IndentDecrease,
  Calendar,
  Ruler,
  Grid,
  FilePlus,
  Table as TableIcon,
  Columns,
  Maximize2,
  Layers,
  Eye,
  Image as ImageIcon,
  Palette,
  Sparkles,
  Shapes,
  Brush,
  Split,
  Merge,
  Pencil,
  Hash,
  PanelTop,
  PanelBottom,
  Search,
  Lock,
  Filter,
  ArrowUpDown,
  Tag,
  ChevronDown,
  X,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Move,
  BringToFront,
  SendToBack,
  Minus,
  LayoutTemplate,
  Link2,
  PenTool,
  ExternalLink,
  CopyCheck,
  Table2,
  MoreVertical,
  WrapText,
  Play,
  Zap,
  Code2,
  Scissors,
  Copy,
  ClipboardPaste,
} from 'lucide-react';
import {
  CLIPBOARD_BLOCKED_TOAST,
  PejabatTableCellBorder,
  PejabatTableCellMeta,
  PejabatTableData,
  buildTableHtmlFromData,
  insertTextIntoActiveEditor,
  performEditorTextClipboardAction,
  readPejabatClipboard,
  writePejabatTableClipboard,
} from '../utils/pejabatClipboard';
import {
  ChangeCaseMode,
  applyChangeCaseToText,
  applyChangeCaseToDomRange,
  applyHyperlinkToDomRange,
  getExistingLinkFromRange,
  normalizeManualHttpUrl,
} from '../utils/textTransformAndLink';
import { TukarCasePanel, PautanDialogModal } from './TextCaseAndLinkControls';
import { useOfficeKeyboardShortcuts } from '../utils/useOfficeKeyboardShortcuts';
import {
  SpreadsheetRow,
  SavedLembarWork,
  SavedSuratWork,
  SavedBentangWork,
  SavedLukisWork,
  SavedWork,
  ActiveModule,
  PageMargins,
  CellFormatting,
  LembarAttachedImage,
  LembarMergedCell,
  LembarSheetData,
  LembarCustomMacro,
  SuratTextArtItem,
  LukisShapeItem,
  DEFAULT_LEMBAR_MARGINS,
  PaperSizeFormat,
  PejabatExtendedFontFamilyId,
  PEJABAT_FONT_OPTIONS,
  LEMBAR_BENTANG_FONT_SIZES,
  resolvePejabatFontCss,
  LukisTandaLinkType,
  LukisTandaBadgeStyle,
} from '../types/pejabat';
import {
  evaluateCell,
  computeSheetSpillMap,
  ColumnLetter,
  ALL_COLUMN_LETTERS,
  parseSpreadsheetNumber,
  WorkbookSheetRef,
} from '../utils/spreadsheet';
import { renderDynamicChartSvgDataUrl } from '../utils/lembarDynamicCharts';
import {
  LembarConditionalRule,
  PivotAggFn,
  computeConditionalStatsMap,
  computeFlashFillUpdates,
  evaluateConditionalFormatStyle,
  toggleAbsoluteReferenceAtCaret,
} from '../utils/lembarSmartTools';
import {
  ConditionalFormatModal,
  ConditionalIconGlyph,
  InsertFunctionCatalogModal,
  PivotTableModal,
  RemoveDuplicatesModal,
  TextToColumnsModal,
} from './LembarAdvancedToolModals';
import {
  DEFAULT_SELECTION_SCRIPT,
  LembarMoveCopySheetModal,
  LembarSheetContextMenu,
  LembarViewCodeModal,
  SheetContextMenuState,
} from './LembarSheetContextModals';
import {
  downloadLembarAsExcel,
  parseExcelFileToRows,
  exportLembarToPdf,
  buildLembarDownloadableCsvBlob,
  sanitizeFileName,
  triggerReliableBlobDownload,
} from '../utils/fileOperations';
import { parseExtendedLembarFile } from '../utils/multiFormatAndOcr';
import { loadImageFileToDataUrl } from '../utils/imageOperations';
import {
  ACCEPT_IMAGE_FILES,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import { InteractiveRuler } from './InteractiveRuler';
import { LocalFileModal } from './LocalFileModal';
import {
  PrintPreviewAndPdfModal,
  PrintModalMode,
} from './PrintPreviewAndPdfModal';
import { computeLembarPageBreaks } from '../utils/lembarPageBreaks';
import { SaveFormatDialog } from './SaveFormatDialog';
import {
  ClassicPaletteGrid,
  ClassicColorPopoverButton,
  SelectiveFillColorPopover,
  SelectiveFillTargetRequest,
} from './ClassicColorPalettePicker';
import {
  GarisSelDialog,
  GarisSelBorderPreset,
  GarisSelLineWidth,
  GarisSelLineStyle,
} from './GarisSelDialog';
import { TextArtStudioModal, TextArtCanvasBox } from './TextArtStudio';
import { ShapesSheetDialog } from './ShapesSheetDialog';
import { ShapeCanvasBox } from './ShapeOverlayBox';
import { WarnaPanel, TembusPanel } from './WarnaTembusPanels';
import { recolorShapeDataUrl } from '../utils/shapeStyleUtils';
import {
  TandaStudioModals,
  isSafeTandaHref,
  TANDA_LINK_META,
} from './LukisTandaModals';
import {
  openTemplatBottomSheet,
  openUnsurBottomSheet,
} from '../utils/designBottomSheets';
import { RichEditableField } from './RichEditableField';
import {
  applyInlineStyleToRange,
  applyBlockIndentToSelection,
  extractPlainTextFromHtml,
  getValidCaretOrRange,
  getValidNonCollapsedRange,
  insertStyledCaretSpan,
  sanitizeRichTextHtml,
  stripStylePropertyFromRichHtml,
} from '../utils/richTextSelection';
import {
  FormulaReferenceToken,
  SpreadsheetFunctionSpec,
  MOBILE_FORMULA_SHORTCUT_SYMBOLS,
  extractFormulaReferences,
  tokenizeFormulaForDisplay,
  analyzeFormulaAtCaret,
  formatCellOrRangeRef,
  applyPointedReferenceToFormula,
} from '../utils/lembarFormulaInteractive';

interface LembarModuleProps {
  activeWork: SavedLembarWork;
  savedWorks: SavedWork[];
  onSaveToLaci: (work: SavedLembarWork) => void;
  onOpenWork: (work: SavedWork) => void;
  undoSignal?: number;
  onUndoAvailabilityChange?: (canUndo: boolean) => void;
  redoSignal?: number;
  onRedoAvailabilityChange?: (canRedo: boolean) => void;
  onSelectModule?: (module: ActiveModule) => void;
  onApplyTemplateWork?: (
    work: SavedSuratWork | SavedLembarWork | SavedBentangWork
  ) => void;
  initialDeviceFiles?: File[] | null;
  onClearInitialDeviceFiles?: () => void;
}

type ExcelRibbonTab =
  | 'file'
  | 'home'
  | 'table'
  | 'photo'
  | 'insert'
  | 'pagelayout'
  | 'view'
  | 'formula';

interface LembarHistorySnapshot {
  title: string;
  notes: string;
  rows: SpreadsheetRow[];
  columnCount: number;
  cellStyles: Record<string, CellFormatting>;
  merges: LembarMergedCell[];
  colWidths: Record<string, number>;
  isBlankSheet: boolean;
  sheets: LembarSheetData[];
  activeSheetIndex: number;
}

const DEFAULT_COLUMN_META: Record<
  string,
  {
    label: string;
    subLabel: string;
    align: 'left' | 'right' | 'center';
    defaultPx: number;
  }
> = {
  A: {
    label: 'A · Perkara / Butiran',
    subLabel: 'Keterangan',
    align: 'left',
    defaultPx: 230,
  },
  B: {
    label: 'B · Kategori / Ruj.',
    subLabel: 'Kod / Catatan',
    align: 'left',
    defaultPx: 140,
  },
  C: {
    label: 'C · Kuantiti',
    subLabel: 'Unit',
    align: 'right',
    defaultPx: 105,
  },
  D: {
    label: 'D · Nilai Seunit (RM)',
    subLabel: 'Harga (RM)',
    align: 'right',
    defaultPx: 140,
  },
  E: {
    label: 'E · Jumlah / Formula (RM)',
    subLabel: '=C*D / =SUM(...)',
    align: 'right',
    defaultPx: 160,
  },
};

const MALAYSIAN_TEMPLATES: Record<
  string,
  { title: string; notes: string; rows: SpreadsheetRow[]; columnCount: number }
> = {
  keluarga: {
    title: 'Belanjawan Isi Rumah November 2026',
    notes: 'Kira-kira perbelanjaan bulanan keluarga & simpanan tetap.',
    columnCount: 5,
    rows: [
      { id: 1, A: 'Bayaran Ansuran Rumah (LPPSA/Bank)', B: 'Kediaman', C: '1', D: '1450.00', E: '=C1*D1' },
      { id: 2, A: 'Bil Elektrik (TNB) & Air (Air Selangor)', B: 'Utiliti', C: '1', D: '185.50', E: '=C2*D2' },
      { id: 3, A: 'Belanja Dapur & Barang Basah Pasar', B: 'Makanan', C: '4', D: '220.00', E: '=C3*D3' },
      { id: 4, A: 'Langganan Internet Unifi & Mudah Alih', B: 'Komunikasi', C: '1', D: '149.00', E: '=C4*D4' },
      { id: 5, A: 'Petrol RON95 & Tol Touch n Go (RFID)', B: 'Pengangkutan', C: '1', D: '310.00', E: '=C5*D5' },
      { id: 6, A: 'Simpanan Tetap ASB / Tabung Haji', B: 'Simpanan', C: '1', D: '500.00', E: '=C6*D6' },
      { id: 7, A: 'Caruman Takaful Keluarga & Perubatan', B: 'Perlindungan', C: '1', D: '260.00', E: '=C7*D7' },
      { id: 8, A: 'JUMLAH PERBELANJAAN BULANAN', B: 'RUMUSAN', C: '-', D: '-', E: '=SUM(E1:E7)' },
      { id: 9, A: '', B: '', C: '', D: '', E: '' },
      { id: 10, A: '', B: '', C: '', D: '', E: '' },
    ],
  },
  penjaja: {
    title: 'Penyata Jualan Harian Gerai & Penjaja Kecil',
    notes: 'Rekod jualan tunai dan QR DuitNow perniagaan mikro.',
    columnCount: 5,
    rows: [
      { id: 1, A: 'Nasi Lemak Ayam Berempah (Bungkus)', B: 'Jualan Pagi', C: '65', D: '7.50', E: '=C1*D1' },
      { id: 2, A: 'Nasi Lemak Biasa Telur Rebus', B: 'Jualan Pagi', C: '80', D: '3.50', E: '=C2*D2' },
      { id: 3, A: 'Kuih-Muih Tradisional (Karipap/Seri Muka)', B: 'Sampingan', C: '120', D: '0.80', E: '=C3*D3' },
      { id: 4, A: 'Minuman Teh Tarik & Kopi O Ikat Tepi', B: 'Minuman', C: '55', D: '2.50', E: '=C4*D4' },
      { id: 5, A: 'Tempahan Pejabat (Katering Mesyuarat)', B: 'Invois #12', C: '25', D: '9.00', E: '=C5*D5' },
      { id: 6, A: 'JUMLAH JUALAN KASAR HARIAN', B: 'DUITNOW/TUNAI', C: '-', D: '-', E: '=SUM(E1:E5)' },
      { id: 7, A: '', B: '', C: '', D: '', E: '' },
      { id: 8, A: '', B: '', C: '', D: '', E: '' },
      { id: 9, A: '', B: '', C: '', D: '', E: '' },
      { id: 10, A: '', B: '', C: '', D: '', E: '' },
    ],
  },
  tuntutan: {
    title: 'Tuntutan Perjalanan Rasmi Ke Putrajaya',
    notes: 'Borang penyata tuntutan perbatuan, tol, dan elaun tugas rasmi.',
    columnCount: 5,
    rows: [
      { id: 1, A: 'Perbatuan Kenderaan (KL - Putrajaya - KL)', B: '72 KM', C: '72', D: '0.85', E: '=C1*D1' },
      { id: 2, A: 'Bayaran Tol Lebuhraya MEX (Pergi & Balik)', B: 'Resit TnG', C: '2', D: '7.00', E: '=C2*D2' },
      { id: 3, A: 'Caj Parkir Kompleks Perbadanan Putrajaya', B: 'Resit #882', C: '1', D: '8.00', E: '=C3*D3' },
      { id: 4, A: 'Elaun Makan Harian (Mesyuarat Penyelarasan)', B: 'Semenanjung', C: '1', D: '45.00', E: '=C4*D4' },
      { id: 5, A: 'Cetakan Dokumen & Jilid Laporan', B: 'Alat Tulis', C: '3', D: '12.50', E: '=C5*D5' },
      { id: 6, A: 'JUMLAH TUNTUTAN BERSIH', B: 'LULUS', C: '-', D: '-', E: '=SUM(E1:E5)' },
      { id: 7, A: '', B: '', C: '', D: '', E: '' },
      { id: 8, A: '', B: '', C: '', D: '', E: '' },
      { id: 9, A: '', B: '', C: '', D: '', E: '' },
      { id: 10, A: '', B: '', C: '', D: '', E: '' },
    ],
  },
};

function createEmptySpreadsheetRow(id: number, colCount: number): SpreadsheetRow {
  const row: SpreadsheetRow = { id, A: '', B: '', C: '', D: '', E: '' };
  for (let i = 0; i < colCount; i++) {
    row[ALL_COLUMN_LETTERS[i]] = '';
  }
  return row;
}

export const LembarModule: React.FC<LembarModuleProps> = ({
  activeWork,
  savedWorks,
  onSaveToLaci,
  onOpenWork,
  undoSignal,
  onUndoAvailabilityChange,
  redoSignal,
  onRedoAvailabilityChange,
  onSelectModule,
  onApplyTemplateWork,
  initialDeviceFiles = null,
  onClearInitialDeviceFiles,
}) => {
  const [ribbonTab, setRibbonTab] = useState<ExcelRibbonTab | null>(null);
  const [focusRibbonMode, setFocusRibbonMode] = useState<
    'home' | 'table' | 'photo' | null
  >(null);
  const isWritingFocusMode = focusRibbonMode !== null;
  const [isTypingInWorkspace, setIsTypingInWorkspace] = useState<boolean>(false);
  const [hasActiveEditWork, setHasActiveEditWork] = useState<boolean>(false);
  const activateWritingHomeMode = () => {
    setFocusRibbonMode('home');
    setRibbonTab('home');
    setHasActiveEditWork(true);
    setIsTypingInWorkspace(true);
  };
  const activateTableFocusMode = () => {
    setFocusRibbonMode('table');
    setRibbonTab('table');
  };
  const activatePhotoFocusMode = () => {
    setFocusRibbonMode('photo');
    setRibbonTab('photo');
  };
  const [workId, setWorkId] = useState<string>(activeWork.id);
  const [title, setTitle] = useState<string>(activeWork.title);
  const [fileFormat, setFileFormat] = useState<
    'xlsx' | 'xls' | 'ods' | 'pdf' | 'numbers' | 'txt' | 'csv'
  >(activeWork.fileFormat || 'xlsx');
  const [notes, setNotes] = useState<string>(activeWork.notes || '');
  const [rows, setRows] = useState<SpreadsheetRow[]>(activeWork.rows);
  const [columnCount, setColumnCount] = useState<number>(
    activeWork.columnCount || 16
  );
  const [margins, setMargins] = useState<PageMargins>(
    activeWork.margins || { ...DEFAULT_LEMBAR_MARGINS }
  );
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    activeWork.orientation || 'portrait'
  );
  const [paperSize, setPaperSize] = useState<PaperSizeFormat>(
    activeWork.paperSize || 'a4'
  );
  const [showPageBreaks, setShowPageBreaks] = useState<boolean>(
    activeWork.showPageBreaks ?? false
  );
  const [isPageBreakPreview, setIsPageBreakPreview] = useState<boolean>(false);
  const [showRuler, setShowRuler] = useState<boolean>(false);
  const [showGridlines, setShowGridlines] = useState<boolean>(
    activeWork.showGridlines ?? true
  );
  const [gridlinesBtnActive, setGridlinesBtnActive] = useState<boolean>(false);
  const [lembarClipboard, setLembarClipboard] = useState<{
    mode: 'copy' | 'cut';
    rowIds: number[];
    colKeys: string[];
    values: string[][];
    styles: Array<Array<CellFormatting | undefined>>;
    tsv: string;
    sourceKeys: Set<string>;
  } | null>(null);
  const [cellStyles, setCellStyles] = useState<Record<string, CellFormatting>>(
    activeWork.cellStyles || {}
  );
  const [merges, setMerges] = useState<LembarMergedCell[]>(
    activeWork.merges || []
  );
  const [colWidths, setColWidths] = useState<Record<string, number>>(
    activeWork.colWidths || {}
  );
  const [rowHeights, setRowHeights] = useState<Record<number, number>>(
    activeWork.rowHeights || {}
  );
  const [rowHeight, setRowHeight] = useState<number>(
    activeWork.rowHeight || 25
  );
  const [wrapText, setWrapText] = useState<boolean>(
    activeWork.wrapText ?? false
  );
  const [zoomScale, setZoomScale] = useState<number>(
    activeWork.zoomScale || 100
  );
  const [showRawFormulas, setShowRawFormulas] = useState<boolean>(false);
  const [pageColor, setPageColor] = useState<string>(
    activeWork.pageColor || '#FFFFFF'
  );
  const [backgroundGradient, setBackgroundGradient] = useState<
    string | undefined
  >(activeWork.backgroundGradient);
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<
    string | undefined
  >(activeWork.backgroundImageUrl);
  const [backgroundTransparency, setBackgroundTransparency] = useState<number>(
    activeWork.backgroundTransparency ?? 0
  );
  const [headerText, setHeaderText] = useState<string>(
    activeWork.headerText || ''
  );
  const [footerText, setFooterText] = useState<string>(
    activeWork.footerText || ''
  );
  const [showPageNumber, setShowPageNumber] = useState<boolean>(
    activeWork.showPageNumber ?? false
  );
  const [attachedImages, setAttachedImages] = useState<LembarAttachedImage[]>(
    activeWork.attachedImages || []
  );

  // Insert / Photo Tab Menus: Gambar Latar, Tindih Foto, Draw, Ikon & Bentuk, Klasifikasi
  const [showBgMenu, setShowBgMenu] = useState<boolean>(false);
  const [bgModeTab, setBgModeTab] = useState<'solid' | 'gradient' | 'image'>(
    'solid'
  );
  const [bgGradColor1, setBgGradColor1] = useState<string>('#FFFFFF');
  const [bgGradColor2, setBgGradColor2] = useState<string>('#D1FAE5');
  const [bgGradAngle, setBgGradAngle] = useState<string>('135deg');
  const [showLukisInsertPicker, setShowLukisInsertPicker] =
    useState<boolean>(false);
  const [showTindihFotoMenu, setShowTindihFotoMenu] = useState<boolean>(false);
  const [showKlasifikasiMenu, setShowKlasifikasiMenu] = useState<boolean>(false);
  const [showFontTypeMenu, setShowFontTypeMenu] = useState<boolean>(false);
  const [showFontSizeMenu, setShowFontSizeMenu] = useState<boolean>(false);
  const [showFontColorMenu, setShowFontColorMenu] = useState<boolean>(false);
  const [showFontBgMenu, setShowFontBgMenu] = useState<boolean>(false);
  const [showPenomborMenu, setShowPenomborMenu] = useState<boolean>(false);
  const [showTextScalingMenu, setShowTextScalingMenu] = useState<boolean>(false);
  const [showChangeCaseMenu, setShowChangeCaseMenu] = useState<boolean>(false);
  const [pautanDialogState, setPautanDialogState] = useState<{
    open: boolean;
    selectedText: string;
    initialUrl: string;
  }>({ open: false, selectedText: '', initialUrl: '' });
  const pautanCellRangeRef = useRef<{
    el: HTMLElement | null;
    range: Range | null;
    cellKey: string;
    rowId: number;
    col: ColumnLetter;
  } | null>(null);
  const caseCycleIdxRef = useRef<number>(0);
  const [showKosongkanMenu, setShowKosongkanMenu] = useState<boolean>(false);
  const [showHeaderInput, setShowHeaderInput] = useState<boolean>(
    Boolean(activeWork.headerText)
  );
  const [showFooterInput, setShowFooterInput] = useState<boolean>(
    Boolean(activeWork.footerText)
  );
  const [showPageNumMenu, setShowPageNumMenu] = useState<boolean>(false);

  const bgImageUploadRef = useRef<HTMLInputElement>(null);
  const insertDeviceImageRef = useRef<HTMLInputElement>(null);

  const [isBlankSheet, setIsBlankSheet] = useState<boolean>(
    activeWork.isBlankSheet ?? false
  );

  // Visual overlays in Lembar: TextArt, Shapes & Draw Layer
  const [textArtItems, setTextArtItems] = useState<SuratTextArtItem[]>(
    activeWork.textArtItems || []
  );
  const [selectedTextArtId, setSelectedTextArtId] = useState<string | null>(
    null
  );
  const [editingTextArtId, setEditingTextArtId] = useState<string | null>(null);
  const [showTextArtModal, setShowTextArtModal] = useState<boolean>(false);

  const [shapeItems, setShapeItems] = useState<LukisShapeItem[]>(
    activeWork.shapeItems || []
  );
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [selectedAttachedImgId, setSelectedAttachedImgId] = useState<
    string | null
  >(null);
  const [showShapesDialog, setShowShapesDialog] = useState<boolean>(false);
  const [showWarnaMenu, setShowWarnaMenu] = useState<boolean>(false);
  const [showTembusMenu, setShowTembusMenu] = useState<boolean>(false);
  const [lembarShapeFillColor, setLembarShapeFillColor] = useState<string>('');
  const [lembarShapeStrokeColor, setLembarShapeStrokeColor] =
    useState<string>('#0A0A0A');
  const [lembarShapeStrokeWidth, setLembarShapeStrokeWidth] =
    useState<number>(2);

  const [drawingDataUrl, setDrawingDataUrl] = useState<string | undefined>(
    activeWork.drawingDataUrl
  );
  const [showDrawPadModal, setShowDrawPadModal] = useState<boolean>(false);
  const [isTandaMenuOpen, setIsTandaMenuOpen] = useState<boolean>(false);
  const [editingLembarTanda, setEditingLembarTanda] = useState<{
    targetId: string;
    linkType: LukisTandaLinkType;
    initialRawInput?: string;
    initialLabel?: string;
    initialStyle?: LukisTandaBadgeStyle;
  } | null>(null);
  const [drawBrushColor, setDrawBrushColor] = useState<string>('#0F6B33');
  const [drawBrushWidth, setDrawBrushWidth] = useState<number>(4);
  const drawPadCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawPadDrawingRef = useRef<boolean>(false);

  // Sheet Inline Rename state
  const [renamingSheetIdx, setRenamingSheetIdx] = useState<number | null>(null);
  const [renamingSheetValue, setRenamingSheetValue] = useState<string>('');

  // Multi-sheet state for workbooks with multiple worksheets
  const [sheets, setSheets] = useState<LembarSheetData[]>(() => {
    if (activeWork.sheets && activeWork.sheets.length > 0) {
      return activeWork.sheets;
    }
    return [
      {
        id: 'sheet-1',
        name: 'Helaian 1',
        rows: activeWork.rows,
        columnCount: activeWork.columnCount || 16,
        cellStyles: activeWork.cellStyles || {},
        merges: activeWork.merges || [],
        colWidths: activeWork.colWidths || {},
        pageColor: activeWork.pageColor || '#FFFFFF',
        backgroundGradient: activeWork.backgroundGradient,
        backgroundImageUrl: activeWork.backgroundImageUrl,
        backgroundTransparency: activeWork.backgroundTransparency ?? 0,
        textArtItems: activeWork.textArtItems || [],
        shapeItems: activeWork.shapeItems || [],
        drawingDataUrl: activeWork.drawingDataUrl,
      },
    ];
  });
  const [activeSheetIndex, setActiveSheetIndex] = useState<number>(
    activeWork.activeSheetIndex || 0
  );
  const [sheetContextMenu, setSheetContextMenu] =
    useState<SheetContextMenuState | null>(null);
  const [moveCopyModalSheetIdx, setMoveCopyModalSheetIdx] = useState<
    number | null
  >(null);
  const [viewCodeModalSheetIdx, setViewCodeModalSheetIdx] = useState<
    number | null
  >(null);
  const [viewCodeInitialTab, setViewCodeInitialTab] = useState<
    'quick' | 'editor' | 'macro'
  >('quick');
  const [macros, setMacros] = useState<LembarCustomMacro[]>(
    activeWork.macros || []
  );
  const [showAssignMacroMenu, setShowAssignMacroMenu] =
    useState<boolean>(false);
  const [allSheetsSelected, setAllSheetsSelected] = useState<boolean>(false);
  const [scriptHighlightRow, setScriptHighlightRow] = useState<{
    rowId: number;
    color: string;
  } | null>(null);
  const [scriptStatusText, setScriptStatusText] = useState<string>('');
  const [selectionCalcTick, setSelectionCalcTick] = useState<number>(0);
  const sheetTabLongPressTimerRef = useRef<number | null>(null);
  const sheetTabLongPressStartRef = useRef<{ x: number; y: number } | null>(
    null
  );
  const sheetTabLongPressTriggeredRef = useRef<boolean>(false);

  // Custom Table Builder state (Rows & Columns)
  const [customRowInput, setCustomRowInput] = useState<number>(
    activeWork.rows.length || 15
  );
  const [customColInput, setCustomColInput] = useState<number>(
    activeWork.columnCount || 16
  );
  const [mergeSpanInput, setMergeSpanInput] = useState<number>(2);

  // Undo / Redo History Stacks for Lembar 2.0
  const [undoStack, setUndoStack] = useState<LembarHistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<LembarHistorySnapshot[]>([]);
  const cellTypingTimerRef = useRef<number | null>(null);
  const lastHeaderTapRef = useRef<{ key: string; time: number } | null>(null);
  const lastImgTapRef = useRef<{ id: string; time: number } | null>(null);

  // Column & Row drag-resize state (Unlocked by Double-Click or 3-Second Hold on border line)
  const [unlockedResizeTarget, setUnlockedResizeTarget] = useState<{
    type: 'col' | 'row';
    colKey?: string;
    rowId?: number;
  } | null>(null);
  const [tableResizeBoxPos, setTableResizeBoxPos] = useState<{
    x: number;
    y: number;
  }>(() => ({
    x:
      typeof window !== 'undefined'
        ? Math.max(12, Math.round((window.innerWidth - 310) / 2))
        : 24,
    y: 96,
  }));
  const borderHoldTimerRef = useRef<number | null>(null);
  const resizingColRef = useRef<{
    colKey: string;
    startX: number;
    startWidth: number;
  } | null>(null);
  const resizingRowRef = useRef<{
    rowId: number;
    startY: number;
    startHeight: number;
  } | null>(null);
  const [liveLembarImgResizeBadge, setLiveLembarImgResizeBadge] = useState<{
    id: string;
    w: number;
    h: number;
    dir: string;
  } | null>(null);
  const [liveLembarTableResizeBadge, setLiveLembarTableResizeBadge] = useState<{
    kind: 'col' | 'row';
    colKey?: string;
    rowId?: number;
    w: number;
    h: number;
  } | null>(null);

  useEffect(() => {
    const clearStuckBadge = () => {
      setLiveLembarImgResizeBadge(null);
      setLiveLembarTableResizeBadge(null);
    };
    window.addEventListener('blur', clearStuckBadge);
    return () => window.removeEventListener('blur', clearStuckBadge);
  }, []);

  const [selectedCell, setSelectedCell] = useState<{
    rowId: number;
    col: ColumnLetter;
  }>({
    rowId: 1,
    col: 'A',
  });

  // Multi-Row & Multi-Column Table Selection State for Formula Calculations
  const [selectedRowsForFormula, setSelectedRowsForFormula] = useState<
    number[]
  >([1]);
  const [selectedColsForFormula, setSelectedColsForFormula] = useState<
    ColumnLetter[]
  >(['A']);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState<boolean>(false);
  const [isSelectionBoxOpen, setIsSelectionBoxOpen] = useState<boolean>(true);
  const [selectionBoxRect, setSelectionBoxRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);
  const [selectedBatchFn, setSelectedBatchFn] = useState<
    'SUM' | 'AVERAGE' | 'PRODUCT' | 'COUNT' | 'COUNTA' | 'MAX' | 'MIN' | 'MEDIAN'
  >('SUM');
  const gridScrollContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingCellsRef = useRef<boolean>(false);
  const dragAnchorCellRef = useRef<{
    rowId: number;
    col: ColumnLetter;
  } | null>(null);
  const activeHandleDragRef = useRef<{
    corner: 'top-left' | 'bottom-right';
    fixedAnchor: { rowId: number; col: ColumnLetter };
  } | null>(null);

  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [isOpenModalOpen, setIsOpenModalOpen] = useState(false);
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string>('Baru sahaja');

  // Image Gimbal State (Bawa Depan/Belakang Teks, Gerak 4 Arah & Pusing Kanan 20° / 45°)
  const sheetCanvasRef = useRef<HTMLDivElement>(null);
  const [activeGimbalImgState, setActiveGimbalImgState] = useState<{
    imageId: string;
    mode: 'dialog' | 'move-arrows' | 'rotate-arrows' | 'resize-scale';
    rect: { top: number; left: number; width: number; height: number } | null;
  } | null>(null);
  const lembarImgLongPressTimerRef = useRef<number | null>(null);
  const lembarImgPressCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const lembarImgMoveIntervalRef = useRef<number | null>(null);

  const isFirstMount = useRef(true);

  // Sync current active sheet into `sheets` array helper
  const getUpdatedSheetsList = (
    overrideRows = rows,
    overrideColCount = columnCount,
    overrideStyles = cellStyles,
    overrideMerges = merges,
    overrideColWidths = colWidths,
    overrideColor = pageColor,
    overrideGrad = backgroundGradient,
    overrideImg = backgroundImageUrl,
    overrideTrans = backgroundTransparency,
    overrideRowHeights = rowHeights,
    overrideMargins = margins,
    overrideOrientation = orientation,
    overrideAttachedImages = attachedImages,
    overrideTextArtItems = textArtItems,
    overrideShapeItems = shapeItems,
    overrideDrawingDataUrl = drawingDataUrl
  ): LembarSheetData[] => {
    if (!sheets || sheets.length === 0) {
      return [
        {
          id: 'sheet-1',
          name: 'Helaian 1',
          rows: overrideRows,
          columnCount: overrideColCount,
          cellStyles: overrideStyles,
          merges: overrideMerges,
          colWidths: overrideColWidths,
          rowHeights: overrideRowHeights,
          margins: overrideMargins,
          orientation: overrideOrientation,
          headerText,
          footerText,
          attachedImages: overrideAttachedImages,
          pageColor: overrideColor,
          backgroundGradient: overrideGrad,
          backgroundImageUrl: overrideImg,
          backgroundTransparency: overrideTrans,
          textArtItems: overrideTextArtItems,
          shapeItems: overrideShapeItems,
          drawingDataUrl: overrideDrawingDataUrl,
          conditionalRules,
        },
      ];
    }
    return sheets.map((sh, idx) =>
      idx === activeSheetIndex
        ? {
            ...sh,
            rows: overrideRows,
            columnCount: overrideColCount,
            cellStyles: overrideStyles,
            merges: overrideMerges,
            colWidths: overrideColWidths,
            rowHeights: overrideRowHeights,
            margins: overrideMargins,
            orientation: overrideOrientation,
            headerText,
            footerText,
            attachedImages: overrideAttachedImages,
            pageColor: overrideColor,
            backgroundGradient: overrideGrad,
            backgroundImageUrl: overrideImg,
            backgroundTransparency: overrideTrans,
            textArtItems: overrideTextArtItems,
            shapeItems: overrideShapeItems,
            drawingDataUrl: overrideDrawingDataUrl,
            conditionalRules,
          }
        : sh
    );
  };

  const createCurrentSnapshot = (): LembarHistorySnapshot => ({
    title,
    notes,
    rows: rows.map((r) => ({ ...r })),
    columnCount,
    cellStyles: { ...cellStyles },
    merges: merges.map((m) => ({ ...m })),
    colWidths: { ...colWidths },
    isBlankSheet,
    sheets: getUpdatedSheetsList(),
    activeSheetIndex,
  });

  const pushUndoSnapshot = (markWork = true) => {
    if (markWork) {
      setHasActiveEditWork(true);
    }
    const snap = createCurrentSnapshot();
    setUndoStack((prev) => {
      const last = prev[prev.length - 1];
      if (
        last &&
        JSON.stringify(last.rows) === JSON.stringify(snap.rows) &&
        JSON.stringify(last.cellStyles) === JSON.stringify(snap.cellStyles) &&
        JSON.stringify(last.merges) === JSON.stringify(snap.merges) &&
        last.columnCount === snap.columnCount &&
        last.title === snap.title &&
        last.isBlankSheet === snap.isBlankSheet &&
        last.activeSheetIndex === snap.activeSheetIndex
      ) {
        return prev;
      }
      return [...prev.slice(-39), snap];
    });
    setRedoStack([]);
  };

  const applyLembarSnapshot = (snap: LembarHistorySnapshot) => {
    setTitle(snap.title);
    setNotes(snap.notes);
    setRows(snap.rows.map((r) => ({ ...r })));
    setColumnCount(snap.columnCount);
    setCustomRowInput(snap.rows.length || 10);
    setCustomColInput(snap.columnCount || 5);
    setCellStyles({ ...snap.cellStyles });
    setMerges(snap.merges.map((m) => ({ ...m })));
    setColWidths({ ...snap.colWidths });
    setIsBlankSheet(snap.isBlankSheet);
    setSheets(snap.sheets);
    setActiveSheetIndex(snap.activeSheetIndex);
    const snapSheet = snap.sheets?.[snap.activeSheetIndex];
    if (snapSheet) {
      setTextArtItems(snapSheet.textArtItems || []);
      setShapeItems(snapSheet.shapeItems || []);
      setDrawingDataUrl(snapSheet.drawingDataUrl);
    }
    setLembarHistorySyncVersion((v) => v + 1);
  };

  const handleUndoLembar = () => {
    if (undoStack.length === 0) {
      showNotice('Tiada tindakan terdahulu untuk diundur (Undo).');
      return;
    }
    const currentSnap = createCurrentSnapshot();
    const prevSnap = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, currentSnap]);
    applyLembarSnapshot(prevSnap);
    showNotice('Tindakan terakhir pada Lembar telah dibatalkan (Undo).');
  };

  useEffect(() => {
    if (undoStack.length === 0) {
      setHasActiveEditWork(false);
    }
    onUndoAvailabilityChange?.(hasActiveEditWork && undoStack.length > 0);
  }, [hasActiveEditWork, undoStack.length, onUndoAvailabilityChange]);

  useEffect(() => {
    onRedoAvailabilityChange?.(redoStack.length > 0);
  }, [redoStack.length, onRedoAvailabilityChange]);

  const lastHandledUndoSignalRef = useRef<number>(undoSignal || 0);
  useEffect(() => {
    if (undoSignal && undoSignal !== lastHandledUndoSignalRef.current) {
      lastHandledUndoSignalRef.current = undoSignal;
      handleUndoLembar();
    }
  }, [undoSignal]);

  const handleRedoLembar = () => {
    if (redoStack.length === 0) {
      showNotice('Tiada tindakan untuk diulangi semula (Redo).');
      return;
    }
    const currentSnap = createCurrentSnapshot();
    const nextSnap = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, currentSnap]);
    applyLembarSnapshot(nextSnap);
    showNotice('Tindakan pada Lembar telah diulangi semula (Redo).');
  };

  const lastHandledRedoSignalRef = useRef<number>(redoSignal || 0);
  useEffect(() => {
    if (redoSignal && redoSignal !== lastHandledRedoSignalRef.current) {
      lastHandledRedoSignalRef.current = redoSignal;
      handleRedoLembar();
    }
  }, [redoSignal]);

  // Dynamic tools & conditional formatting states (persisted per sheet)
  const [conditionalRules, setConditionalRules] = useState<LembarConditionalRule[]>(() => {
    const initIdx = activeWork.activeSheetIndex || 0;
    return (
      activeWork.sheets?.[initIdx]?.conditionalRules ||
      activeWork.conditionalRules ||
      []
    );
  });
  const [showRemoveDupModal, setShowRemoveDupModal] = useState<boolean>(false);
  const [showTextToColModal, setShowTextToColModal] = useState<boolean>(false);
  const [showCondFormatModal, setShowCondFormatModal] = useState<boolean>(false);
  const [showPivotModal, setShowPivotModal] = useState<boolean>(false);
  const [showInsertFnModal, setShowInsertFnModal] = useState<boolean>(false);

  // Live workbook sheet references for cross-sheet formulas (e.g. Calc_Data!B3, COUNTIF(NCR_Log!G2:G11,"Terbuka"))
  const activeSheetNameForEval = sheets[activeSheetIndex]?.name || 'Helaian 1';
  const workbookSheetsForEval = useMemo<WorkbookSheetRef[]>(() => {
    if (!sheets || sheets.length === 0) {
      return [{ name: 'Helaian 1', rows }];
    }
    return sheets.map((sh, idx) => ({
      name: sh.name,
      rows: idx === activeSheetIndex ? rows : sh.rows,
    }));
  }, [sheets, activeSheetIndex, rows]);

  // Live Calc_Data-driven SVG chart dataUrls for Dashboard charts with chartBinding
  const liveChartUrlsMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const img of attachedImages) {
      if (img.chartBinding) {
        map.set(
          img.id,
          renderDynamicChartSvgDataUrl(img.chartBinding, workbookSheetsForEval)
        );
      }
    }
    return map;
  }, [attachedImages, workbookSheetsForEval]);

  // Live dynamic array spill computation (SEQUENCE, FILTER, UNIQUE, SORT)
  const sheetSpillInfo = useMemo(
    () => computeSheetSpillMap(rows, columnCount),
    [rows, columnCount]
  );

  // Automatically expand rows/columns when a dynamic array formula (e.g. =SEQUENCE(15)) spills past the current grid
  useEffect(() => {
    const neededRows = Math.min(500, sheetSpillInfo.maxRequiredRow);
    if (neededRows > rows.length) {
      setRows((prev) => {
        if (prev.length >= neededRows) return prev;
        const maxId = prev.reduce((acc, r) => Math.max(acc, r.id), 0);
        const toAdd = neededRows - Math.max(prev.length, maxId);
        if (toAdd <= 0) return prev;
        const next = [...prev];
        for (let i = 1; i <= toAdd; i++) {
          next.push(createEmptySpreadsheetRow(maxId + i, columnCount));
        }
        return next;
      });
    }
    const neededCols = Math.min(ALL_COLUMN_LETTERS.length, sheetSpillInfo.maxRequiredColIdx + 1);
    if (neededCols > columnCount) {
      setColumnCount(neededCols);
      setCustomColInput(neededCols);
    }
  }, [sheetSpillInfo.maxRequiredRow, sheetSpillInfo.maxRequiredColIdx, rows.length, columnCount]);

  const activeColumns = useMemo(() => {
    const safeCount = Math.max(
      1,
      Math.min(ALL_COLUMN_LETTERS.length, columnCount)
    );
    return ALL_COLUMN_LETTERS.slice(0, safeCount).map((key) => {
      const customPx = colWidths[key];
      if (isBlankSheet) {
        return {
          key,
          label: key,
          subLabel: '',
          align: 'left' as const,
          widthPx: customPx || 80,
        };
      }
      const def = DEFAULT_COLUMN_META[key];
      if (def) {
        return {
          key,
          label: def.label,
          subLabel: def.subLabel,
          align: def.align,
          widthPx: customPx || def.defaultPx,
        };
      }
      return {
        key,
        label: `Lajur ${key}`,
        subLabel: `Data / Formula`,
        align: 'right' as const,
        widthPx: customPx || 135,
      };
    });
  }, [columnCount, isBlankSheet, colWidths]);

  // Build merge lookup map for fast rendering of colSpan / rowSpan and hidden covered cells
  const mergeMap = useMemo(() => {
    const startMap = new Map<string, { rowSpan: number; colSpan: number }>();
    const coveredSet = new Set<string>();

    for (const m of merges) {
      const scIdx = ALL_COLUMN_LETTERS.indexOf(m.startCol);
      if (scIdx < 0) continue;
      const rSpan = Math.max(1, m.rowSpan);
      const cSpan = Math.max(1, m.colSpan);
      if (rSpan <= 1 && cSpan <= 1) continue;

      const startKey = `${m.startCol}${m.startRow}`;
      startMap.set(startKey, { rowSpan: rSpan, colSpan: cSpan });

      for (let rr = m.startRow; rr < m.startRow + rSpan; rr++) {
        for (let cc = scIdx; cc < scIdx + cSpan; cc++) {
          const cLet = ALL_COLUMN_LETTERS[cc];
          if (!cLet) continue;
          const k = `${cLet}${rr}`;
          if (k !== startKey) {
            coveredSet.add(k);
          }
        }
      }
    }

    return { startMap, coveredSet };
  }, [merges]);

  // Sync when user opens a different work
  useEffect(() => {
    if (activeWork.id === workId) return;
    isFirstMount.current = true;
    setWorkId(activeWork.id);
    setTitle(activeWork.title);
    setFileFormat(activeWork.fileFormat || 'xlsx');
    setNotes(activeWork.notes || '');
    setRows(activeWork.rows);
    setColumnCount(activeWork.columnCount || 16);
    setCustomRowInput(activeWork.rows.length || 15);
    setCustomColInput(activeWork.columnCount || 16);
    setMargins(activeWork.margins || { ...DEFAULT_LEMBAR_MARGINS });
    setOrientation(activeWork.orientation || 'portrait');
    setPaperSize(activeWork.paperSize || 'a4');
    setShowPageBreaks(activeWork.showPageBreaks ?? false);
    setIsPageBreakPreview(false);
    setShowRuler(false);
    setShowGridlines(activeWork.showGridlines ?? true);
    setCellStyles(activeWork.cellStyles || {});
    setMerges(activeWork.merges || []);
    setColWidths(activeWork.colWidths || {});
    setRowHeights(activeWork.rowHeights || {});
    setRowHeight(activeWork.rowHeight || 25);
    setWrapText(activeWork.wrapText ?? true);
    setZoomScale(activeWork.zoomScale || 100);
    setPageColor(activeWork.pageColor || '#FFFFFF');
    setBackgroundGradient(activeWork.backgroundGradient);
    setBackgroundImageUrl(activeWork.backgroundImageUrl);
    setBackgroundTransparency(activeWork.backgroundTransparency ?? 0);
    setHeaderText(activeWork.headerText || '');
    setFooterText(activeWork.footerText || '');
    setShowPageNumber(activeWork.showPageNumber ?? false);
    setShowHeaderInput(Boolean(activeWork.headerText));
    setShowFooterInput(Boolean(activeWork.footerText));
    setAttachedImages(activeWork.attachedImages || []);
    setTextArtItems(activeWork.textArtItems || []);
    setShapeItems(activeWork.shapeItems || []);
    setMacros(activeWork.macros || []);
    setDrawingDataUrl(activeWork.drawingDataUrl);
    setIsBlankSheet(activeWork.isBlankSheet ?? false);
    setSheets(
      activeWork.sheets && activeWork.sheets.length > 0
        ? activeWork.sheets
        : [
            {
              id: 'sheet-1',
              name: 'Helaian 1',
              rows: activeWork.rows,
              columnCount: activeWork.columnCount || 16,
              cellStyles: activeWork.cellStyles || {},
              merges: activeWork.merges || [],
              colWidths: activeWork.colWidths || {},
              pageColor: activeWork.pageColor || '#FFFFFF',
              backgroundGradient: activeWork.backgroundGradient,
              backgroundImageUrl: activeWork.backgroundImageUrl,
              backgroundTransparency: activeWork.backgroundTransparency ?? 0,
              textArtItems: activeWork.textArtItems || [],
              shapeItems: activeWork.shapeItems || [],
              drawingDataUrl: activeWork.drawingDataUrl,
            },
          ]
    );
    setActiveSheetIndex(activeWork.activeSheetIndex || 0);
    setSelectedCell({ rowId: 1, col: 'A' });
    setSelectedRowsForFormula([1]);
    setSelectedColsForFormula(['A']);
    setIsMultiSelectMode(false);
    setEditingCell(null);
    setIsFormulaEditing(false);
    setSelectedShapeId(null);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    setSelectedAttachedImgId(null);
    setActiveGimbalImgState(null);
    setEditingLembarTanda(null);
    setUnlockedResizeTarget(null);
    setFocusRibbonMode(null);
    const hydratedSheetIdx = activeWork.activeSheetIndex || 0;
    setConditionalRules(
      activeWork.sheets?.[hydratedSheetIdx]?.conditionalRules ||
        activeWork.conditionalRules ||
        []
    );
    setFreezeMode('none');
    setFilterColKey('A');
    setFilterQueryText('');
    setPrintAreaRange('');
    setScriptHighlightRow(null);
    setScriptStatusText('');
    setAllSheetsSelected(false);
    setViewCodeModalSheetIdx(null);
    setMoveCopyModalSheetIdx(null);
    setSheetContextMenu(null);
    setRenamingSheetIdx(null);
    setUndoStack([]);
    setRedoStack([]);
  }, [activeWork.id, workId]);

  const lukisWorks = savedWorks.filter(
    (w): w is SavedLukisWork => w.type === 'lukis' && Boolean(w.imageDataUrl)
  );

  // AUTO-SAVE EFFECT
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      const syncedSheets = getUpdatedSheetsList();
      const updatedWork: SavedLembarWork = {
        id: workId,
        type: 'lembar',
        title: title.trim() || 'Lembar Tanpa Tajuk',
        fileFormat,
        updatedAt: `Auto-Simpan · ${timeStr}`,
        rows,
        columnCount,
        notes,
        margins,
        orientation,
        showGridlines,
        showRuler,
        cellStyles,
        pageColor,
        backgroundGradient,
        backgroundImageUrl,
        backgroundTransparency,
        headerText,
        footerText,
        showPageNumber,
        merges,
        colWidths,
        rowHeights,
        rowHeight,
        wrapText,
        zoomScale,
        isBlankSheet,
        sheets: syncedSheets,
        activeSheetIndex,
        attachedImages,
        textArtItems,
        shapeItems,
        macros,
        conditionalRules,
        drawingDataUrl,
      };
      onSaveToLaci(updatedWork);
      setLastAutoSaveTime(timeStr);
    }, 350);

    return () => clearTimeout(timer);
  }, [
    workId,
    title,
    fileFormat,
    notes,
    rows,
    columnCount,
    margins,
    orientation,
    showGridlines,
    showRuler,
    cellStyles,
    pageColor,
    backgroundGradient,
    backgroundImageUrl,
    backgroundTransparency,
    headerText,
    footerText,
    showPageNumber,
    merges,
    colWidths,
    rowHeights,
    rowHeight,
    wrapText,
    zoomScale,
    isBlankSheet,
    sheets,
    activeSheetIndex,
    attachedImages,
    textArtItems,
    shapeItems,
    macros,
    conditionalRules,
    drawingDataUrl,
  ]);

  const showNotice = (_msg: string) => {
    // Floating notice ribbon hidden intentionally for distraction-free editing
  };

  // Switch between worksheets in a multi-sheet workbook
  const handleSelectWorksheet = (targetIndex: number) => {
    if (targetIndex === activeSheetIndex || !sheets[targetIndex]) return;
    const synced = getUpdatedSheetsList();
    const nextSheet = synced[targetIndex];
    setSheets(synced);
    setActiveSheetIndex(targetIndex);
    setRows(nextSheet.rows.map((r) => ({ ...r })));
    setColumnCount(nextSheet.columnCount || 16);
    setCustomRowInput(nextSheet.rows.length || 15);
    setCustomColInput(nextSheet.columnCount || 16);
    setCellStyles(nextSheet.cellStyles || {});
    setMerges(nextSheet.merges || []);
    setColWidths(nextSheet.colWidths || {});
    setRowHeights(nextSheet.rowHeights || {});
    if (nextSheet.margins) setMargins(nextSheet.margins);
    if (nextSheet.orientation) setOrientation(nextSheet.orientation);
    if (nextSheet.headerText !== undefined) {
      setHeaderText(nextSheet.headerText || '');
      setShowHeaderInput(Boolean(nextSheet.headerText));
    }
    if (nextSheet.footerText !== undefined) {
      setFooterText(nextSheet.footerText || '');
      setShowFooterInput(Boolean(nextSheet.footerText));
    }
    setAttachedImages(nextSheet.attachedImages || []);
    setPageColor(nextSheet.pageColor || '#FFFFFF');
    setBackgroundGradient(nextSheet.backgroundGradient);
    setBackgroundImageUrl(nextSheet.backgroundImageUrl);
    setBackgroundTransparency(nextSheet.backgroundTransparency ?? 0);
    setTextArtItems(nextSheet.textArtItems || []);
    setShapeItems(nextSheet.shapeItems || []);
    setDrawingDataUrl(nextSheet.drawingDataUrl);
    setConditionalRules(nextSheet.conditionalRules || []);
    setSelectedCell({ rowId: 1, col: 'A' });
    showNotice(`Beralih ke helaian "${nextSheet.name}".`);
  };

  const handleAddWorksheet = () => {
    pushUndoSnapshot();
    const synced = getUpdatedSheetsList();
    const newIndex = synced.length;
    const newSheetName = `Helaian ${newIndex + 1}`;
    const emptyRows = Array.from({ length: 15 }, (_, i) =>
      createEmptySpreadsheetRow(i + 1, 16)
    );
    const newSheet: LembarSheetData = {
      id: `sheet-${Date.now()}`,
      name: newSheetName,
      rows: emptyRows,
      columnCount: 16,
      cellStyles: {},
      merges: [],
      colWidths: {},
      rowHeights: {},
      attachedImages: [],
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      textArtItems: [],
      shapeItems: [],
      drawingDataUrl: undefined,
    };
    const nextSheets = [...synced, newSheet];
    setSheets(nextSheets);
    setActiveSheetIndex(newIndex);
    setRows(emptyRows);
    setColumnCount(16);
    setCustomRowInput(15);
    setCustomColInput(16);
    setCellStyles({});
    setMerges([]);
    setColWidths({});
    setRowHeights({});
    setAttachedImages([]);
    setPageColor('#FFFFFF');
    setBackgroundGradient(undefined);
    setBackgroundImageUrl(undefined);
    setBackgroundTransparency(0);
    setTextArtItems([]);
    setShapeItems([]);
    setDrawingDataUrl(undefined);
    setConditionalRules([]);
    setIsBlankSheet(true);
    setSelectedCell({ rowId: 1, col: 'A' });
    showNotice(
      `Helaian baharu "${newSheetName}" telah ditambah (Gambar latar helaian ini berasingan kecuali ditekan Auto Fill).`
    );
  };

  const activeSheetMeta = sheets[activeSheetIndex];
  const isActiveSheetProtected = Boolean(activeSheetMeta?.protected);

  const updateSheetMetaAt = (
    targetIdx: number,
    patch: Partial<LembarSheetData>
  ) => {
    setSheets((prev) =>
      prev.map((sh, i) => (i === targetIdx ? { ...sh, ...patch } : sh))
    );
  };

  const applySheetToWorkspace = (target: LembarSheetData, targetIdx: number) => {
    setActiveSheetIndex(targetIdx);
    setRows(target.rows.map((r) => ({ ...r })));
    setColumnCount(target.columnCount || 16);
    setCustomRowInput(target.rows.length || 15);
    setCustomColInput(target.columnCount || 16);
    setCellStyles(target.cellStyles || {});
    setMerges(target.merges || []);
    setColWidths(target.colWidths || {});
    setRowHeights(target.rowHeights || {});
    if (target.margins) setMargins(target.margins);
    if (target.orientation) setOrientation(target.orientation);
    if (target.headerText !== undefined) {
      setHeaderText(target.headerText || '');
      setShowHeaderInput(Boolean(target.headerText));
    }
    if (target.footerText !== undefined) {
      setFooterText(target.footerText || '');
      setShowFooterInput(Boolean(target.footerText));
    }
    setAttachedImages(target.attachedImages || []);
    setPageColor(target.pageColor || '#FFFFFF');
    setBackgroundGradient(target.backgroundGradient);
    setBackgroundImageUrl(target.backgroundImageUrl);
    setBackgroundTransparency(target.backgroundTransparency ?? 0);
    setTextArtItems(target.textArtItems || []);
    setShapeItems(target.shapeItems || []);
    setDrawingDataUrl(target.drawingDataUrl);
    setConditionalRules(target.conditionalRules || []);
    setSelectedCell({ rowId: 1, col: 'A' });
    setScriptHighlightRow(null);
  };

  const handleInsertWorksheetAt = (targetIdx: number) => {
    pushUndoSnapshot();
    const synced = getUpdatedSheetsList();
    const newSheetName = `Helaian ${synced.length + 1}`;
    const emptyRows = Array.from({ length: 15 }, (_, i) =>
      createEmptySpreadsheetRow(i + 1, 16)
    );
    const newSheet: LembarSheetData = {
      id: `sheet-${Date.now()}`,
      name: newSheetName,
      rows: emptyRows,
      columnCount: 16,
      cellStyles: {},
      merges: [],
      colWidths: {},
      rowHeights: {},
      attachedImages: [],
      pageColor: '#FFFFFF',
      backgroundTransparency: 0,
      textArtItems: [],
      shapeItems: [],
    };
    const insertAt = Math.max(0, Math.min(synced.length, targetIdx + 1));
    const nextSheets = [
      ...synced.slice(0, insertAt),
      newSheet,
      ...synced.slice(insertAt),
    ];
    setSheets(nextSheets);
    applySheetToWorkspace(newSheet, insertAt);
    setIsBlankSheet(true);
    setAllSheetsSelected(false);
    showNotice(`Helaian baharu "${newSheetName}" telah disisipkan.`);
  };

  const handleDeleteWorksheetAt = (targetIdx: number) => {
    if (sheets.length <= 1) {
      showNotice('Buku kerja mesti mempunyai sekurang-kurangnya 1 helaian.');
      return;
    }
    pushUndoSnapshot();
    const synced = getUpdatedSheetsList();
    const removedName = synced[targetIdx]?.name || 'Helaian';
    const remaining = synced.filter((_, idx) => idx !== targetIdx);
    const nextIdx =
      targetIdx === activeSheetIndex
        ? Math.max(0, remaining.findIndex((s) => !s.hidden))
        : targetIdx < activeSheetIndex
        ? activeSheetIndex - 1
        : activeSheetIndex;
    const safeIdx = Math.max(0, Math.min(remaining.length - 1, nextIdx));
    setSheets(remaining);
    if (targetIdx === activeSheetIndex) {
      applySheetToWorkspace(remaining[safeIdx], safeIdx);
    } else {
      setActiveSheetIndex(safeIdx);
    }
    setAllSheetsSelected(false);
    showNotice(`Helaian "${removedName}" telah dipadam.`);
  };

  const handleDeleteActiveWorksheet = () => {
    handleDeleteWorksheetAt(activeSheetIndex);
  };

  const handleMoveOrCopyWorksheet = (
    sourceIdx: number,
    targetIdx: number,
    isCopy: boolean
  ) => {
    pushUndoSnapshot();
    const synced = getUpdatedSheetsList();
    const source = synced[sourceIdx];
    if (!source) return;

    if (isCopy) {
      const cloned: LembarSheetData = {
        ...source,
        id: `sheet-${Date.now()}`,
        name: `${source.name || `Helaian ${sourceIdx + 1}`} (Salinan)`,
        rows: source.rows.map((r) => ({ ...r })),
        cellStyles: source.cellStyles ? { ...source.cellStyles } : {},
        merges: source.merges ? source.merges.map((m) => ({ ...m })) : [],
        colWidths: source.colWidths ? { ...source.colWidths } : {},
        rowHeights: source.rowHeights ? { ...source.rowHeights } : {},
        hidden: false,
      };
      const insertAt = Math.max(0, Math.min(synced.length, targetIdx));
      const nextSheets = [
        ...synced.slice(0, insertAt),
        cloned,
        ...synced.slice(insertAt),
      ];
      setSheets(nextSheets);
      applySheetToWorkspace(cloned, insertAt);
      setAllSheetsSelected(false);
      showNotice(`Helaian "${cloned.name}" berjaya disalin.`);
    } else {
      const without = synced.filter((_, idx) => idx !== sourceIdx);
      const adjustedTarget = targetIdx > sourceIdx ? targetIdx - 1 : targetIdx;
      const insertAt = Math.max(0, Math.min(without.length, adjustedTarget));
      const nextSheets = [
        ...without.slice(0, insertAt),
        source,
        ...without.slice(insertAt),
      ];
      setSheets(nextSheets);
      if (sourceIdx === activeSheetIndex) {
        setActiveSheetIndex(insertAt);
      } else {
        const curId = synced[activeSheetIndex]?.id;
        const newActive = nextSheets.findIndex((s) => s.id === curId);
        if (newActive >= 0) setActiveSheetIndex(newActive);
      }
      setAllSheetsSelected(false);
      showNotice(`Helaian "${source.name}" berjaya dialihkan.`);
    }
  };

  const handleToggleProtectSheet = (targetIdx: number) => {
    const nextProt = !sheets[targetIdx]?.protected;
    updateSheetMetaAt(targetIdx, { protected: nextProt });
    if (targetIdx === activeSheetIndex && nextProt) {
      setEditingCell(null);
      editingCellRef.current = null;
      setIsTypingInWorkspace(false);
    }
    showNotice(
      nextProt
        ? 'Helaian dilindungi (mod baca sahaja).'
        : 'Kunci helaian dibuka.'
    );
  };

  const handleSetSheetTabColor = (targetIdx: number, hex: string | undefined) => {
    updateSheetMetaAt(targetIdx, { tabColor: hex });
  };

  const handleHideSheet = (targetIdx: number) => {
    const visibleIdxs = sheets
      .map((s, i) => (!s.hidden ? i : -1))
      .filter((i) => i >= 0);
    if (visibleIdxs.length <= 1) return;
    const synced = getUpdatedSheetsList();
    const updated = synced.map((s, i) =>
      i === targetIdx ? { ...s, hidden: true } : s
    );
    setSheets(updated);
    if (targetIdx === activeSheetIndex) {
      const nextVisible = updated.findIndex((s) => !s.hidden);
      if (nextVisible >= 0) {
        applySheetToWorkspace(updated[nextVisible], nextVisible);
      }
    }
    setAllSheetsSelected(false);
  };

  const handleUnhideSheet = (targetIdx: number) => {
    const synced = getUpdatedSheetsList();
    const updated = synced.map((s, i) =>
      i === targetIdx ? { ...s, hidden: false } : s
    );
    setSheets(updated);
    applySheetToWorkspace(updated[targetIdx], targetIdx);
    setAllSheetsSelected(false);
  };

  const executeLembarScript = (
    rawCode: string,
    options: {
      mode: 'selection' | 'macro';
      sel: { rowId: number; col: ColumnLetter };
      targetSheetIdx?: number;
      forceRun?: boolean;
      macroName?: string;
    }
  ) => {
    const code = rawCode.trim();
    if (!code) return;

    const syncedSheets = getUpdatedSheetsList();
    const initialIdx = Math.max(
      0,
      Math.min(
        syncedSheets.length - 1,
        options.targetSheetIdx ?? activeSheetIndex
      )
    );

    // Clone sheets into a mutable in-memory draft so multi-step macros commit atomically
    const draftSheets: LembarSheetData[] = syncedSheets.map((sh) => ({
      ...sh,
      rows: sh.rows.map((r) => ({ ...r })),
      cellStyles: Object.fromEntries(
        Object.entries(sh.cellStyles || {}).map(([k, v]) => [k, { ...v }])
      ),
      merges: (sh.merges || []).map((m) => ({ ...m })),
      colWidths: { ...(sh.colWidths || {}) },
      rowHeights: { ...(sh.rowHeights || {}) },
      attachedImages: (sh.attachedImages || []).map((im) => ({ ...im })),
      conditionalRules: (sh.conditionalRules || []).map((cr) => ({ ...cr })),
    }));

    let draftActiveIdx = initialIdx;
    let mutatedWorkbook = false;
    let activeSheetSwitchedExplicitly = false;
    let recalcRequested = false;
    let pendingStatus: string | null = null;
    let pendingHighlight: { rowId: number; color: string } | null | undefined =
      undefined;
    let opCount = 0;
    const MAX_API_OPS = 5000;

    const bumpOp = () => {
      opCount += 1;
      if (opCount > MAX_API_OPS) {
        throw new Error(
          `Had maksimum ${MAX_API_OPS} operasi makro dicapai (semak gelung tidak berkesudahan).`
        );
      }
    };

    const parseCellAddr = (
      raw: unknown
    ): { col: string; colIdx: number; rowId: number } | null => {
      const m = String(raw ?? '')
        .trim()
        .toUpperCase()
        .match(/^\$?([A-Z]{1,3})\$?(\d+)$/);
      if (!m) return null;
      const col = m[1];
      const colIdx = ALL_COLUMN_LETTERS.indexOf(col);
      const rowId = parseInt(m[2], 10);
      if (colIdx < 0 || !Number.isFinite(rowId) || rowId < 1 || rowId > 250) {
        return null;
      }
      return { col, colIdx, rowId };
    };

    const parseQualifiedRef = (
      raw: unknown,
      explicitSheet?: string | number
    ): { sheetRef: string | number | undefined; cellOrRange: string } => {
      const trimmed = String(raw ?? '').trim();
      const quoted = trimmed.match(/^'([^']+)'!(.+)$/);
      if (quoted) {
        return {
          sheetRef:
            explicitSheet !== undefined && explicitSheet !== ''
              ? explicitSheet
              : quoted[1].trim(),
          cellOrRange: quoted[2].trim(),
        };
      }
      const plain = trimmed.match(/^([A-Za-z0-9_.\s]+)!(.+)$/);
      if (plain) {
        return {
          sheetRef:
            explicitSheet !== undefined && explicitSheet !== ''
              ? explicitSheet
              : plain[1].trim(),
          cellOrRange: plain[2].trim(),
        };
      }
      return {
        sheetRef:
          explicitSheet !== undefined && explicitSheet !== ''
            ? explicitSheet
            : undefined,
        cellOrRange: trimmed,
      };
    };

    const resolveDraftSheet = (
      sheetNameOrIdx?: string | number
    ): LembarSheetData | undefined => {
      if (sheetNameOrIdx === undefined || sheetNameOrIdx === null || sheetNameOrIdx === '') {
        return draftSheets[draftActiveIdx];
      }
      if (typeof sheetNameOrIdx === 'number' && Number.isFinite(sheetNameOrIdx)) {
        const idx = Math.floor(sheetNameOrIdx);
        if (idx >= 0 && idx < draftSheets.length) return draftSheets[idx];
        throw new Error(`Indeks helaian "${idx}" di luar julat.`);
      }
      const targetLower = String(sheetNameOrIdx).trim().toLowerCase();
      const found = draftSheets.find(
        (s) => s.name.trim().toLowerCase() === targetLower
      );
      if (!found) {
        throw new Error(
          `Helaian "${sheetNameOrIdx}" tidak ditemui. Helaian tersedia: ${draftSheets
            .map((s) => s.name)
            .join(', ')}`
        );
      }
      return found;
    };

    const expandRange = (
      raw: unknown
    ): Array<{ col: string; colIdx: number; rowId: number }> => {
      const cleaned = String(raw ?? '').trim().toUpperCase();
      if (!cleaned) return [];
      const parts = cleaned.split(':');
      if (parts.length === 1) {
        const single = parseCellAddr(parts[0]);
        return single ? [single] : [];
      }
      const start = parseCellAddr(parts[0]);
      const end = parseCellAddr(parts[1]);
      if (!start || !end) return [];
      const r1 = Math.min(start.rowId, end.rowId);
      const r2 = Math.max(start.rowId, end.rowId);
      const c1 = Math.min(start.colIdx, end.colIdx);
      const c2 = Math.max(start.colIdx, end.colIdx);
      const result: Array<{ col: string; colIdx: number; rowId: number }> = [];
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          result.push({ col: ALL_COLUMN_LETTERS[c], colIdx: c, rowId: r });
          if (result.length > 1200) return result;
        }
      }
      return result;
    };

    const getDraftSheet = () => draftSheets[draftActiveIdx];

    const buildDraftWorkbookRefs = (): WorkbookSheetRef[] =>
      draftSheets.map((s) => ({ name: s.name, rows: s.rows }));

    const clearStaleFormulaCaches = () => {
      for (const sh of draftSheets) {
        for (const row of sh.rows) {
          for (const key of Object.keys(row)) {
            if (key.startsWith('__cached_')) {
              delete (row as Record<string, unknown>)[key];
            }
          }
        }
      }
    };

    const refreshAllDynamicDashboardCharts = () => {
      const refs = buildDraftWorkbookRefs();
      for (const sh of draftSheets) {
        if (!sh.attachedImages || sh.attachedImages.length === 0) continue;
        sh.attachedImages = sh.attachedImages.map((im) =>
          im.chartBinding
            ? { ...im, dataUrl: renderDynamicChartSvgDataUrl(im.chartBinding, refs) }
            : im
        );
      }
    };

    const assertWritableSheet = (sh: LembarSheetData) => {
      if (sh.protected) {
        throw new Error(
          `Helaian "${sh.name}" dilindungi — buka perlindungan dahulu atau cipta helaian baharu dengan api.addSheet().`
        );
      }
    };

    const ensureSheetCapacity = (
      sh: LembarSheetData,
      rowId: number,
      colIdx: number
    ) => {
      const targetCols = Math.min(
        ALL_COLUMN_LETTERS.length,
        Math.max(sh.columnCount || 16, colIdx + 1)
      );
      if (targetCols > (sh.columnCount || 16)) {
        sh.columnCount = targetCols;
      }
      let existing = sh.rows.find((r) => r.id === rowId);
      if (!existing) {
        const currentMax = sh.rows.reduce((mx, r) => Math.max(mx, r.id), 0);
        const safeTargetRow = Math.min(250, rowId);
        for (let nextId = currentMax + 1; nextId <= safeTargetRow; nextId++) {
          sh.rows.push(createEmptySpreadsheetRow(nextId, sh.columnCount || 16));
        }
        existing = sh.rows.find((r) => r.id === safeTargetRow);
      }
      return existing;
    };

    const sanitizeCssColor = (val: unknown): string | undefined => {
      const s = String(val ?? '').trim();
      if (!s) return undefined;
      if (
        /^#[0-9a-fA-F]{3,8}$/.test(s) ||
        /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/.test(
          s
        ) ||
        /^[a-zA-Z]{3,20}$/.test(s)
      ) {
        return s;
      }
      return undefined;
    };

    const normalizeBorderValue = (val: unknown): string | undefined => {
      if (val === false || val === null || val === 'none' || val === '') {
        return undefined;
      }
      if (val === true) return '1px solid #94A3B8';
      const s = String(val).trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return `1px solid ${s}`;
      if (
        /^\d+(?:\.\d+)?px\s+(?:solid|dashed|dotted|double)\s+(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,20}|rgba?\([^)]+\))$/.test(
          s
        )
      ) {
        return s;
      }
      return '1px solid #94A3B8';
    };

    const currentSheet = getDraftSheet();
    const rObj = currentSheet?.rows.find((r) => r.id === options.sel.rowId);
    const currentVal = rObj ? String(rObj[options.sel.col] ?? '') : '';
    const event = {
      row: options.sel.rowId,
      col: options.sel.col,
      address: `${options.sel.col}${options.sel.rowId}`,
      value: currentVal,
      sheetName: currentSheet?.name || `Helaian ${draftActiveIdx + 1}`,
      sheets: draftSheets.map((s) => s.name),
    };

    const api = {
      getSheets: () => {
        bumpOp();
        return draftSheets.map((s) => s.name);
      },
      getActiveSheet: () => {
        bumpOp();
        return draftSheets[draftActiveIdx]?.name || '';
      },
      setActiveSheet: (sheetNameOrIdx: string | number) => {
        bumpOp();
        const sh = resolveDraftSheet(sheetNameOrIdx);
        if (!sh) return false;
        const idx = draftSheets.findIndex((s) => s.id === sh.id);
        if (idx >= 0) {
          draftActiveIdx = idx;
          activeSheetSwitchedExplicitly = true;
          return true;
        }
        return false;
      },
      recalculate: () => {
        bumpOp();
        recalcRequested = true;
        clearStaleFormulaCaches();
        refreshAllDynamicDashboardCharts();
      },
      setHighlightRow: (rowNum: number, color = '#FEF9C3') => {
        bumpOp();
        const safeRow = Math.max(
          1,
          Math.floor(Number(rowNum) || options.sel.rowId)
        );
        const safeColor = sanitizeCssColor(color) || '#FEF9C3';
        pendingHighlight = { rowId: safeRow, color: safeColor };
      },
      clearHighlight: () => {
        bumpOp();
        pendingHighlight = null;
      },
      setStatus: (msg: string) => {
        bumpOp();
        pendingStatus = String(msg ?? '').slice(0, 200);
      },
      notify: (msg: string) => {
        bumpOp();
        pendingStatus = String(msg ?? '').slice(0, 200);
      },
      getRawCell: (address: string, sheetName?: string | number) => {
        bumpOp();
        const q = parseQualifiedRef(address, sheetName);
        const parsed = parseCellAddr(q.cellOrRange);
        if (!parsed) return '';
        const sh = resolveDraftSheet(q.sheetRef);
        const row = sh?.rows.find((r) => r.id === parsed.rowId);
        return row ? String(row[parsed.col] ?? '') : '';
      },
      getCell: (address: string, sheetName?: string | number) => {
        bumpOp();
        const q = parseQualifiedRef(address, sheetName);
        const parsed = parseCellAddr(q.cellOrRange);
        if (!parsed) return '';
        const sh = resolveDraftSheet(q.sheetRef);
        if (!sh) return '';
        const row = sh.rows.find((r) => r.id === parsed.rowId);
        const raw = row ? String(row[parsed.col] ?? '') : '';
        if (!raw.trim().startsWith('=')) return raw;
        const ev = evaluateCell(raw, sh.rows, new Set(), undefined, undefined, {
          rowId: parsed.rowId,
          colKey: parsed.col,
          workbookSheets: buildDraftWorkbookRefs(),
          currentSheetName: sh.name,
        });
        return ev.isError ? raw : ev.display;
      },
      setCell: (
        address: string,
        value: string | number | boolean,
        sheetName?: string | number
      ) => {
        bumpOp();
        const q = parseQualifiedRef(address, sheetName);
        const parsed = parseCellAddr(q.cellOrRange);
        if (!parsed) return;
        const sh = resolveDraftSheet(q.sheetRef);
        if (!sh) return;
        assertWritableSheet(sh);
        const row = ensureSheetCapacity(sh, parsed.rowId, parsed.colIdx);
        if (!row) return;
        row[parsed.col] = value === null || value === undefined ? '' : String(value);
        delete (row as Record<string, unknown>)[`__cached_${parsed.col}`];
        mutatedWorkbook = true;
        recalcRequested = true;
      },
      setFormula: (
        address: string,
        formula: string,
        sheetName?: string | number
      ) => {
        bumpOp();
        const q = parseQualifiedRef(address, sheetName);
        const parsed = parseCellAddr(q.cellOrRange);
        if (!parsed) return;
        const sh = resolveDraftSheet(q.sheetRef);
        if (!sh) return;
        assertWritableSheet(sh);
        const row = ensureSheetCapacity(sh, parsed.rowId, parsed.colIdx);
        if (!row) return;
        const raw = String(formula ?? '').trim();
        row[parsed.col] = raw.startsWith('=') ? raw : `=${raw}`;
        delete (row as Record<string, unknown>)[`__cached_${parsed.col}`];
        mutatedWorkbook = true;
        recalcRequested = true;
      },
      setStyle: (
        addressOrRange: string,
        styleInput: {
          bg?: string;
          bgColor?: string;
          color?: string;
          textColor?: string;
          bold?: boolean;
          italic?: boolean;
          underline?: boolean;
          strike?: boolean;
          align?: 'left' | 'justify' | 'center' | 'right';
          valign?: 'top' | 'middle' | 'bottom';
          fontSize?: number;
          fontSizePt?: number;
          wrapText?: boolean;
          border?: boolean | string;
          borderTop?: boolean | string;
          borderRight?: boolean | string;
          borderBottom?: boolean | string;
          borderLeft?: boolean | string;
        },
        sheetName?: string | number
      ) => {
        bumpOp();
        if (!styleInput || typeof styleInput !== 'object') return;
        const q = parseQualifiedRef(addressOrRange, sheetName);
        const targets = expandRange(q.cellOrRange);
        if (targets.length === 0) return;
        const sh = resolveDraftSheet(q.sheetRef);
        if (!sh) return;
        assertWritableSheet(sh);
        if (!sh.cellStyles) sh.cellStyles = {};

        for (const t of targets) {
          ensureSheetCapacity(sh, t.rowId, t.colIdx);
          const key = `${t.col}${t.rowId}`;
          const prev = sh.cellStyles[key] ? { ...sh.cellStyles[key] } : {};
          const bg = sanitizeCssColor(styleInput.bg ?? styleInput.bgColor);
          if (bg) prev.bgColor = bg;
          const fg = sanitizeCssColor(styleInput.color ?? styleInput.textColor);
          if (fg) prev.textColor = fg;
          if (typeof styleInput.bold === 'boolean') prev.bold = styleInput.bold;
          if (typeof styleInput.italic === 'boolean')
            prev.italic = styleInput.italic;
          if (typeof styleInput.underline === 'boolean')
            prev.underline = styleInput.underline;
          if (typeof styleInput.strike === 'boolean')
            prev.strike = styleInput.strike;
          if (
            styleInput.align === 'left' ||
            styleInput.align === 'center' ||
            styleInput.align === 'right' ||
            styleInput.align === 'justify'
          ) {
            prev.align = styleInput.align;
          }
          if (
            styleInput.valign === 'top' ||
            styleInput.valign === 'middle' ||
            styleInput.valign === 'bottom'
          ) {
            prev.valign = styleInput.valign;
          }
          const pt = Number(styleInput.fontSize ?? styleInput.fontSizePt);
          if (Number.isFinite(pt) && pt >= 7 && pt <= 48) {
            prev.fontSizePt = Math.round(pt);
          }
          if (typeof styleInput.wrapText === 'boolean') {
            prev.wrapText = styleInput.wrapText;
          }
          if (styleInput.border !== undefined) {
            const b = normalizeBorderValue(styleInput.border);
            prev.borderTop = b;
            prev.borderRight = b;
            prev.borderBottom = b;
            prev.borderLeft = b;
          }
          if (styleInput.borderTop !== undefined) {
            prev.borderTop = normalizeBorderValue(styleInput.borderTop);
          }
          if (styleInput.borderRight !== undefined) {
            prev.borderRight = normalizeBorderValue(styleInput.borderRight);
          }
          if (styleInput.borderBottom !== undefined) {
            prev.borderBottom = normalizeBorderValue(styleInput.borderBottom);
          }
          if (styleInput.borderLeft !== undefined) {
            prev.borderLeft = normalizeBorderValue(styleInput.borderLeft);
          }
          sh.cellStyles[key] = prev;
        }
        mutatedWorkbook = true;
      },
      mergeCells: (rangeStr: string, sheetName?: string | number) => {
        bumpOp();
        const q = parseQualifiedRef(rangeStr, sheetName);
        const parts = q.cellOrRange.toUpperCase().split(':');
        if (parts.length !== 2) return;
        const start = parseCellAddr(parts[0]);
        const end = parseCellAddr(parts[1]);
        if (!start || !end) return;
        const sh = resolveDraftSheet(q.sheetRef);
        if (!sh) return;
        assertWritableSheet(sh);
        const r1 = Math.min(start.rowId, end.rowId);
        const r2 = Math.max(start.rowId, end.rowId);
        const c1 = Math.min(start.colIdx, end.colIdx);
        const c2 = Math.max(start.colIdx, end.colIdx);
        ensureSheetCapacity(sh, r2, c2);
        const rowSpan = r2 - r1 + 1;
        const colSpan = c2 - c1 + 1;
        if (rowSpan <= 1 && colSpan <= 1) return;
        const existingMerges = sh.merges || [];
        const filtered = existingMerges.filter((m) => {
          const mc1 = ALL_COLUMN_LETTERS.indexOf(m.startCol);
          const mc2 = mc1 + m.colSpan - 1;
          const mr1 = m.startRow;
          const mr2 = mr1 + m.rowSpan - 1;
          const overlaps = !(mr2 < r1 || mr1 > r2 || mc2 < c1 || mc1 > c2);
          return !overlaps;
        });
        filtered.push({
          startRow: r1,
          startCol: ALL_COLUMN_LETTERS[c1],
          rowSpan,
          colSpan,
        });
        sh.merges = filtered;
        mutatedWorkbook = true;
      },
      addSheet: (name?: string) => {
        bumpOp();
        const baseName =
          String(name ?? '').trim().slice(0, 32) ||
          `Helaian ${draftSheets.length + 1}`;
        let uniqueName = baseName;
        let suffix = 2;
        while (
          draftSheets.some(
            (s) => s.name.toLowerCase() === uniqueName.toLowerCase()
          )
        ) {
          uniqueName = `${baseName} ${suffix}`;
          suffix += 1;
        }
        const newSheet: LembarSheetData = {
          id: `sheet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: uniqueName,
          rows: Array.from({ length: 20 }, (_, i) =>
            createEmptySpreadsheetRow(i + 1, 16)
          ),
          columnCount: 16,
          cellStyles: {},
          merges: [],
          colWidths: {},
          rowHeights: {},
          attachedImages: [],
          pageColor: '#FFFFFF',
          backgroundGradient: undefined,
          backgroundImageUrl: undefined,
          backgroundTransparency: 0,
          textArtItems: [],
          shapeItems: [],
          drawingDataUrl: undefined,
          conditionalRules: [],
        };
        draftSheets.push(newSheet);
        draftActiveIdx = draftSheets.length - 1;
        activeSheetSwitchedExplicitly = true;
        mutatedWorkbook = true;
        return uniqueName;
      },
      setColumnWidth: (
        col: string,
        widthPx: number,
        sheetName?: string | number
      ) => {
        bumpOp();
        const colUpper = String(col ?? '').trim().toUpperCase();
        const colIdx = ALL_COLUMN_LETTERS.indexOf(colUpper);
        if (colIdx < 0) return;
        const sh = resolveDraftSheet(sheetName);
        if (!sh) return;
        assertWritableSheet(sh);
        ensureSheetCapacity(sh, 1, colIdx);
        const clamped = Math.max(
          48,
          Math.min(520, Math.round(Number(widthPx) || 120))
        );
        sh.colWidths = { ...(sh.colWidths || {}), [colUpper]: clamped };
        mutatedWorkbook = true;
      },
    };

    try {
      // Sandboxed offline invocation: shadow browser/network globals so script only uses event & api
      const runner = new Function(
        'event',
        'api',
        'window',
        'document',
        'globalThis',
        'self',
        'fetch',
        'XMLHttpRequest',
        'localStorage',
        'sessionStorage',
        'indexedDB',
        'navigator',
        'location',
        'eval',
        'Function',
        'setTimeout',
        'setInterval',
        `"use strict";\n${code}`
      );
      runner(
        event,
        api,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined
      );

      if (mutatedWorkbook || recalcRequested || activeSheetSwitchedExplicitly) {
        if (mutatedWorkbook) {
          pushUndoSnapshot();
          clearStaleFormulaCaches();
        }
        // Always rebuild Calc_Data-driven chart SVGs across all sheets (e.g. Dashboard)
        refreshAllDynamicDashboardCharts();

        const finalActiveIdx = activeSheetSwitchedExplicitly
          ? draftActiveIdx
          : activeSheetIndex;
        const switchedSheet = finalActiveIdx !== activeSheetIndex;
        const targetSheet = draftSheets[finalActiveIdx];

        setSheets(draftSheets);
        setActiveSheetIndex(finalActiveIdx);
        setRows(targetSheet.rows.map((r) => ({ ...r })));
        setColumnCount(targetSheet.columnCount || 16);
        setCustomRowInput(targetSheet.rows.length || 15);
        setCustomColInput(targetSheet.columnCount || 16);
        setCellStyles(targetSheet.cellStyles || {});
        setMerges(targetSheet.merges || []);
        setColWidths(targetSheet.colWidths || {});
        setRowHeights(targetSheet.rowHeights || {});
        setAttachedImages(targetSheet.attachedImages || []);
        if (switchedSheet) {
          setPageColor(targetSheet.pageColor || '#FFFFFF');
          setBackgroundGradient(targetSheet.backgroundGradient);
          setBackgroundImageUrl(targetSheet.backgroundImageUrl);
          setBackgroundTransparency(targetSheet.backgroundTransparency ?? 0);
          setTextArtItems(targetSheet.textArtItems || []);
          setShapeItems(targetSheet.shapeItems || []);
          setDrawingDataUrl(targetSheet.drawingDataUrl);
          setConditionalRules(targetSheet.conditionalRules || []);
          setSelectedCell({ rowId: 1, col: 'A' });
          setSelectedShapeId(null);
        }
        if (mutatedWorkbook) {
          setIsBlankSheet(false);
        }
        setSelectionCalcTick((t) => t + 1);
      }

      if (pendingHighlight !== undefined) {
        setScriptHighlightRow(pendingHighlight);
      }

      if (pendingStatus !== null) {
        setScriptStatusText(
          options.forceRun || options.mode === 'macro'
            ? `✓ ${pendingStatus}`
            : pendingStatus
        );
      } else if (options.mode === 'macro') {
        const label = options.macroName ? `"${options.macroName}"` : 'Makro';
        setScriptStatusText(`✓ ${label} berjaya dijalankan.`);
      } else if (options.forceRun) {
        setScriptStatusText(
          `✓ Skrip berjaya dijalankan pada ${event.address}.`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setScriptStatusText(`Ralat Skrip: ${msg}`);
    }
  };

  const executeSheetSelectionScript = (
    targetSheet: LembarSheetData | undefined,
    sel: { rowId: number; col: ColumnLetter },
    forceRun = false
  ) => {
    if (!targetSheet) return;
    if (!forceRun && !targetSheet.customScriptEnabled) return;
    const code = (targetSheet.customScriptCode ?? DEFAULT_SELECTION_SCRIPT).trim();
    if (!code) return;
    const idx = sheets.findIndex((s) => s.id === targetSheet.id);
    executeLembarScript(code, {
      mode: 'selection',
      sel,
      targetSheetIdx: idx >= 0 ? idx : activeSheetIndex,
      forceRun,
    });
  };

  const handleSaveMacro = (macro: LembarCustomMacro): LembarCustomMacro => {
    setMacros((prev) => {
      const exists = prev.some((m) => m.id === macro.id);
      return exists
        ? prev.map((m) => (m.id === macro.id ? macro : m))
        : [...prev, macro];
    });
    return macro;
  };

  const handleDeleteMacro = (macroId: string) => {
    setMacros((prev) => prev.filter((m) => m.id !== macroId));
    setShapeItems((prev) =>
      prev.map((sh) =>
        sh.assignedMacroId === macroId
          ? { ...sh, assignedMacroId: undefined }
          : sh
      )
    );
  };

  const handleRunMacroCode = (code: string, name?: string) => {
    executeLembarScript(code, {
      mode: 'macro',
      sel: selectedCell,
      targetSheetIdx: activeSheetIndex,
      forceRun: true,
      macroName: name,
    });
  };

  const handleRunMacroById = (macroId: string) => {
    const found = macros.find((m) => m.id === macroId);
    if (!found) {
      setScriptStatusText('Makro yang dipautkan tidak lagi wujud.');
      return;
    }
    handleRunMacroCode(found.code, found.name);
  };

  const handleAssignMacroToShape = (
    shapeId: string,
    macroId: string | undefined
  ) => {
    const targetMacro = macroId
      ? macros.find((m) => m.id === macroId)
      : undefined;
    setShapeItems((prev) =>
      prev.map((sh) => {
        if (sh.id !== shapeId) return sh;
        return {
          ...sh,
          assignedMacroId: macroId,
          labelText: targetMacro ? targetMacro.name : undefined,
        };
      })
    );
    setScriptStatusText(
      targetMacro
        ? `✓ Makro "${targetMacro.name}" ditetapkan pada bentuk.`
        : 'Pautan makro pada bentuk telah dibuang.'
    );
  };

  const handleInsertMacroButtonShape = (macro: LembarCustomMacro) => {
    pushUndoSnapshot();
    const newId = `shape-macro-${Date.now()}`;
    const offset = (shapeItems.length % 5) * 18;
    const nextShape: LukisShapeItem = {
      id: newId,
      presetId: 'shape-rectangle',
      color: '#064E3B',
      fillColor: '#179448',
      strokeWidth: 3,
      xPx: 44 + offset,
      yPx: 44 + offset,
      widthPx: 184,
      heightPx: 54,
      rotation: 0,
      opacityPct: 0,
      assignedMacroId: macro.id,
      labelText: macro.name,
    };
    setShapeItems((prev) => [...prev, nextShape]);
    setSelectedShapeId(newId);
    setSelectedTextArtId(null);
    setSelectedAttachedImgId(null);
    setScriptStatusText(
      `✓ Butang makro "${macro.name}" disisipkan ke helaian.`
    );
  };

  useEffect(() => {
    const sh = sheets[activeSheetIndex];
    if (!sh) return;
    if (sh.autoRecalcOnSelect) {
      setSelectionCalcTick((t) => t + 1);
    }
    if (sh.customScriptEnabled) {
      executeSheetSelectionScript(sh, selectedCell, false);
    } else if (scriptHighlightRow !== null) {
      setScriptHighlightRow(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedCell.rowId,
    selectedCell.col,
    activeSheetIndex,
    activeSheetMeta?.autoRecalcOnSelect,
    activeSheetMeta?.customScriptEnabled,
  ]);

  const handleAutoFillBackgroundToAllSheets = () => {
    const synced = getUpdatedSheetsList();
    const allFilled = synced.map((sh) => ({
      ...sh,
      pageColor,
      backgroundGradient,
      backgroundImageUrl,
      backgroundTransparency,
    }));
    setSheets(allFilled);
    showNotice(
      `Gambar Latar & Ketelusan (${backgroundTransparency}%) telah di-Auto Fill ke kesemua ${allFilled.length} muka surat / helaian!`
    );
  };

  const handleBgImageFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validatePejabatFileForContext(file, 'image');
    if (!check.valid) {
      if (bgImageUploadRef.current) bgImageUploadRef.current.value = '';
      showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    try {
      pushUndoSnapshot();
      const loaded = await loadImageFileToDataUrl(file);
      setBackgroundImageUrl(loaded.dataUrl);
      setBackgroundGradient(undefined);
      showNotice(
        `Gambar latar "${file.name}" dimasukkan pada Muka Surat / Helaian ${
          activeSheetIndex + 1
        } sahaja.`
      );
    } catch {
      showNotice('Gagal memuat naik gambar latar.');
    } finally {
      if (bgImageUploadRef.current) bgImageUploadRef.current.value = '';
    }
  };

  const addAttachedImageToLembar = (
    dataUrl: string,
    label: string,
    extraMeta?: Partial<LembarAttachedImage>
  ) => {
    const targetKey = `${selectedCell.col}${selectedCell.rowId}`;
    const newId = `lembar-img-${Date.now()}-${Math.random()}`;
    setAttachedImages((prev) => [
      ...prev,
      {
        id: newId,
        title: `${label} (${targetKey})`,
        dataUrl,
        cellKey: targetKey,
        startRow: selectedCell.rowId,
        startCol: selectedCell.col,
        endRow: selectedCell.rowId,
        endCol: selectedCell.col,
        ...extraMeta,
      },
    ]);
    setSelectedAttachedImgId(newId);
    showNotice(
      `"${label}" telah disisipkan ke dalam sel ${targetKey} (${
        sheets[activeSheetIndex]?.name || `Muka Surat ${activeSheetIndex + 1}`
      }).`
    );
  };

  const handleInsertDeviceImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    for (const file of files) {
      const check = validatePejabatFileForContext(file, 'image');
      if (!check.valid) {
        if (insertDeviceImageRef.current) insertDeviceImageRef.current.value = '';
        showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
    }
    try {
      pushUndoSnapshot();
      for (const file of files) {
        const loaded = await loadImageFileToDataUrl(file);
        const natW = Math.max(1, loaded.width || 240);
        const natH = Math.max(1, loaded.height || 180);
        const fit = Math.min(1, 260 / natW, 260 / natH);
        const widthPx = Math.max(64, Math.round(natW * fit));
        const heightPx = Math.max(48, Math.round(natH * fit));
        addAttachedImageToLembar(loaded.dataUrl, file.name, {
          widthPx,
          heightPx,
        });
      }
    } catch {
      showNotice('Gagal memuat naik gambar dari peranti.');
    } finally {
      if (insertDeviceImageRef.current) insertDeviceImageRef.current.value = '';
    }
  };

  const clearLembarImgLongPressTimer = () => {
    if (lembarImgLongPressTimerRef.current) {
      window.clearTimeout(lembarImgLongPressTimerRef.current);
      lembarImgLongPressTimerRef.current = null;
    }
    lembarImgPressCoordsRef.current = null;
  };

  const stopLembarContinuousImageMove = () => {
    if (lembarImgMoveIntervalRef.current) {
      window.clearInterval(lembarImgMoveIntervalRef.current);
      lembarImgMoveIntervalRef.current = null;
    }
  };

  const getLembarImageRelativeRect = (imageId: string) => {
    const canvasEl = sheetCanvasRef.current;
    if (!canvasEl) return null;
    const escapedId = imageId.replace(/"/g, '\\"');
    const targetEl = canvasEl.querySelector(
      `[data-lembar-img-id="${escapedId}"]`
    ) as HTMLElement | null;
    if (!targetEl) return null;
    const canvasRect = canvasEl.getBoundingClientRect();
    const imgEl = (targetEl.querySelector('img') as HTMLElement | null) || targetEl;
    const imgRect = imgEl.getBoundingClientRect();
    const elRect =
      imgRect.width > 0 && imgRect.height > 0
        ? imgRect
        : targetEl.getBoundingClientRect();
    return {
      top: Math.round(elRect.top - canvasRect.top),
      left: Math.round(elRect.left - canvasRect.left),
      width: Math.max(48, Math.round(elRect.width)),
      height: Math.max(48, Math.round(elRect.height)),
    };
  };

  const attachedImagesRef = useRef(attachedImages);
  attachedImagesRef.current = attachedImages;

  // Multi-touch (1-finger all-direction move + 2-finger simultaneous pinch-in/pinch-out resize & move) on [data-lembar-img-id]
  useEffect(() => {
    const canvasEl = sheetCanvasRef.current;
    if (!canvasEl) return;

    let activeImgId: string | null = null;
    let lastTouchCount = 0;
    let startX = 0;
    let startY = 0;
    let startMidX = 0;
    let startMidY = 0;
    let startDist = 1;
    let startTwoFingerAngle = 0;
    let origX = 0;
    let origY = 0;
    let origScaleFactor = 1;
    let origRotation = 0;
    let movedOrPinched = false;
    let snapshotTaken = false;

    const getCanvasScale = () => {
      const el = sheetCanvasRef.current;
      if (!el || !el.offsetWidth) return 1;
      const r = el.getBoundingClientRect();
      const s = r.width / el.offsetWidth;
      return s > 0.05 ? s : 1;
    };

    const syncBaseline = (touches: TouchList) => {
      if (!activeImgId) return;
      const cur = attachedImagesRef.current.find((im) => im.id === activeImgId);
      origX = cur?.offsetX || 0;
      origY = cur?.offsetY || 0;
      origScaleFactor = Math.max(0.08, (100 + (cur?.scaleDeltaPct || 0)) / 100);
      origRotation = cur?.rotation || 0;
      lastTouchCount = touches.length;
      if (touches.length === 1) {
        startX = touches[0].clientX;
        startY = touches[0].clientY;
      } else if (touches.length >= 2) {
        const t0 = touches[0];
        const t1 = touches[1];
        startMidX = (t0.clientX + t1.clientX) / 2;
        startMidY = (t0.clientY + t1.clientY) / 2;
        startDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        startTwoFingerAngle =
          (Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX) * 180) /
          Math.PI;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-shape-box="true"], [data-textart-box="true"], [data-lembar-img-handle], button')) return;
      if (!activeImgId) {
        const imgWrap = target?.closest('[data-lembar-img-id]') as HTMLElement | null;
        const id = imgWrap?.getAttribute('data-lembar-img-id');
        if (!id) return;
        activeImgId = id;
        movedOrPinched = false;
        snapshotTaken = false;
        setSelectedAttachedImgId(id);
        setSelectedShapeId(null);
        setSelectedTextArtId(null);
        activatePhotoFocusMode();
      }
      if (e.touches.length >= 2) {
        movedOrPinched = true;
        if (!snapshotTaken) {
          snapshotTaken = true;
          pushUndoSnapshot();
        }
      }
      e.preventDefault();
      e.stopPropagation();
      syncBaseline(e.touches);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!activeImgId) return;
      if (e.touches.length !== lastTouchCount) {
        syncBaseline(e.touches);
      }
      const scale = getCanvasScale();
      const targetId = activeImgId;
      if (e.touches.length === 1) {
        const t0 = e.touches[0];
        const rawDx = t0.clientX - startX;
        const rawDy = t0.clientY - startY;
        if (!movedOrPinched && Math.hypot(rawDx, rawDy) > 6) {
          movedOrPinched = true;
          if (!snapshotTaken) {
            snapshotTaken = true;
            pushUndoSnapshot();
          }
        }
        if (movedOrPinched) {
          e.preventDefault();
          e.stopPropagation();
          const nextX = Math.round(origX + rawDx / scale);
          const nextY = Math.round(origY + rawDy / scale);
          setAttachedImages((prev) =>
            prev.map((im) =>
              im.id === targetId ? { ...im, offsetX: nextX, offsetY: nextY } : im
            )
          );
        }
      } else if (e.touches.length >= 2) {
        movedOrPinched = true;
        if (!snapshotTaken) {
          snapshotTaken = true;
          pushUndoSnapshot();
        }
        e.preventDefault();
        e.stopPropagation();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const curMidX = (t0.clientX + t1.clientX) / 2;
        const curMidY = (t0.clientY + t1.clientY) / 2;
        const curDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        const curAngle =
          (Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX) * 180) /
          Math.PI;
        const nextRot = Math.round(
          (((origRotation + (curAngle - startTwoFingerAngle)) % 360) + 360) %
            360
        );
        const ratio = Math.max(0.15, Math.min(6, curDist / startDist));
        const nextScaleFactor = Math.max(0.1, Math.min(6, origScaleFactor * ratio));
        const nextScaleDeltaPct = Math.round((nextScaleFactor - 1) * 100);
        const dx = (curMidX - startMidX) / scale;
        const dy = (curMidY - startMidY) / scale;
        const nextX = Math.round(origX + dx);
        const nextY = Math.round(origY + dy);
        setAttachedImages((prev) =>
          prev.map((im) =>
            im.id === targetId
              ? {
                  ...im,
                  offsetX: nextX,
                  offsetY: nextY,
                  scaleDeltaPct: nextScaleDeltaPct,
                  rotation: nextRot,
                }
              : im
          )
        );
        const imgWrap = canvasEl.querySelector(
          `[data-lembar-img-id="${CSS.escape(targetId)}"]`
        ) as HTMLElement | null;
        const imgTag = imgWrap?.querySelector('img') as HTMLImageElement | null;
        if (imgTag) {
          const r = imgTag.getBoundingClientRect();
          const pw = Math.round(r.width / scale);
          const ph = Math.round(r.height / scale);
          setLiveLembarImgResizeBadge((prev) =>
            prev && prev.id === targetId && prev.w === pw && prev.h === ph
              ? prev
              : { id: targetId, w: pw, h: ph, dir: 'pinch' }
          );
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!activeImgId) return;
      if (e.touches.length > 0) {
        if (e.touches.length < 2) setLiveLembarImgResizeBadge(null);
        syncBaseline(e.touches);
        return;
      }
      activeImgId = null;
      lastTouchCount = 0;
      setLiveLembarImgResizeBadge(null);
    };

    canvasEl.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    return () => {
      canvasEl.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const openLembarGimbalDialog = (preferredId?: string) => {
    if (attachedImages.length === 0) {
      showNotice(
        'Tiada gambar ditemui dalam helaian ini. Sila sisipkan gambar terlebih dahulu.'
      );
      return;
    }
    const chosen =
      (preferredId && attachedImages.find((img) => img.id === preferredId)) ||
      (activeGimbalImgState &&
        attachedImages.find((img) => img.id === activeGimbalImgState.imageId)) ||
      attachedImages[attachedImages.length - 1];
    if (!chosen) return;
    const rect = getLembarImageRelativeRect(chosen.id);
    setActiveGimbalImgState({
      imageId: chosen.id,
      mode: 'dialog',
      rect,
    });
    showNotice(
      'Gimbal Gambar dibuka. Pilih Bawa Depan Teks, Bawa Belakang Teks, Pusingkan atau Ubah saiz.'
    );
  };

  const handleLembarImageDialogChoice = (
    choice: 'front' | 'back' | 'rotate' | 'resize'
  ) => {
    if (!activeGimbalImgState) return;
    const targetId = activeGimbalImgState.imageId;
    pushUndoSnapshot();
    if (choice === 'front' || choice === 'back') {
      setAttachedImages((prev) =>
        prev.map((img) =>
          img.id === targetId ? { ...img, layerMode: choice } : img
        )
      );
      window.requestAnimationFrame(() => {
        const rect = getLembarImageRelativeRect(targetId);
        setActiveGimbalImgState((prev) =>
          prev ? { ...prev, mode: 'move-arrows', rect } : null
        );
      });
      showNotice(
        choice === 'front'
          ? 'Gambar dibawa ke depan teks. Gunakan 4 anak panah di atas gambar untuk menggerakkannya ke mana sahaja.'
          : 'Gambar dibawa ke belakang teks. Gunakan 4 anak panah di atas gambar untuk menggerakkannya ke mana sahaja.'
      );
    } else if (choice === 'rotate') {
      const rect = getLembarImageRelativeRect(targetId);
      setActiveGimbalImgState((prev) =>
        prev ? { ...prev, mode: 'rotate-arrows', rect } : null
      );
      showNotice(
        'Pilih butang pusingan ke kanan (20° atau 45°) di atas gambar.'
      );
    } else {
      const rect = getLembarImageRelativeRect(targetId);
      setActiveGimbalImgState((prev) =>
        prev ? { ...prev, mode: 'resize-scale', rect } : null
      );
      showNotice(
        'Gunakan butang + dan - di atas gambar untuk mengubah saiz (skala 10% sehingga 100%).'
      );
    }
  };

  const nudgeLembarActiveImage = (dx: number, dy: number) => {
    if (!activeGimbalImgState) return;
    const targetId = activeGimbalImgState.imageId;
    setAttachedImages((prev) =>
      prev.map((img) =>
        img.id === targetId
          ? {
              ...img,
              offsetX: (img.offsetX || 0) + dx,
              offsetY: (img.offsetY || 0) + dy,
            }
          : img
      )
    );
  };

  const startLembarContinuousImageMove = (dx: number, dy: number) => {
    pushUndoSnapshot();
    nudgeLembarActiveImage(dx, dy);
    stopLembarContinuousImageMove();
    lembarImgMoveIntervalRef.current = window.setInterval(() => {
      nudgeLembarActiveImage(dx, dy);
    }, 45);
  };

  const rotateLembarActiveImageRight = (degrees: 20 | 45) => {
    if (!activeGimbalImgState) return;
    const targetId = activeGimbalImgState.imageId;
    pushUndoSnapshot();
    setAttachedImages((prev) =>
      prev.map((img) =>
        img.id === targetId
          ? { ...img, rotation: (img.rotation || 0) + degrees }
          : img
      )
    );
    showNotice(`Gambar dipusingkan ${degrees}° ke kanan.`);
  };

  const scaleLembarActiveImageStep = (deltaStep: 10 | -10) => {
    if (!activeGimbalImgState) return;
    const targetId = activeGimbalImgState.imageId;
    const targetImg = attachedImages.find((img) => img.id === targetId);
    if (!targetImg) return;
    const curDelta = targetImg.scaleDeltaPct || 0;
    const nextDelta = Math.max(-100, Math.min(100, curDelta + deltaStep));
    if (nextDelta === curDelta) {
      showNotice(
        deltaStep > 0
          ? 'Skala pembesaran maksimum +100% telah dicapai.'
          : 'Skala pengecilan maksimum -100% telah dicapai.'
      );
      return;
    }
    pushUndoSnapshot();
    setAttachedImages((prev) =>
      prev.map((img) =>
        img.id === targetId ? { ...img, scaleDeltaPct: nextDelta } : img
      )
    );
    showNotice(
      deltaStep > 0
        ? `Saiz gambar dibesarkan 10% (${
            nextDelta >= 0 ? `+${nextDelta}%` : `${nextDelta}%`
          }).`
        : `Saiz gambar dikecilkan 10% (${
            nextDelta >= 0 ? `+${nextDelta}%` : `${nextDelta}%`
          }).`
    );
  };

  useEffect(() => {
    stopLembarContinuousImageMove();
    clearLembarImgLongPressTimer();
    setActiveGimbalImgState(null);
  }, [workId, activeSheetIndex]);

  useEffect(() => {
    if (!activeGimbalImgState) return;
    const rafId = window.requestAnimationFrame(() => {
      const rect = getLembarImageRelativeRect(activeGimbalImgState.imageId);
      setActiveGimbalImgState((prev) => {
        if (!prev) return null;
        if (!prev.rect && !rect) return prev;
        if (
          prev.rect &&
          rect &&
          prev.rect.top === rect.top &&
          prev.rect.left === rect.left &&
          prev.rect.width === rect.width &&
          prev.rect.height === rect.height
        ) {
          return prev;
        }
        return { ...prev, rect };
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [
    attachedImages,
    rows,
    merges,
    colWidths,
    rowHeights,
    zoomScale,
    activeGimbalImgState?.imageId,
    activeGimbalImgState?.mode,
  ]);

  useEffect(() => {
    if (!activeGimbalImgState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopLembarContinuousImageMove();
        setActiveGimbalImgState(null);
        return;
      }
      if (activeGimbalImgState.mode === 'move-arrows') {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          nudgeLembarActiveImage(0, -12);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          nudgeLembarActiveImage(0, 12);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          nudgeLembarActiveImage(-12, 0);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          nudgeLembarActiveImage(12, 0);
        }
      } else if (activeGimbalImgState.mode === 'resize-scale') {
        if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') {
          e.preventDefault();
          scaleLembarActiveImageStep(10);
        } else if (e.key === '-' || e.key === '_' || e.key === 'ArrowDown') {
          e.preventDefault();
          scaleLembarActiveImageStep(-10);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGimbalImgState, attachedImages]);

  const activeRowObj = useMemo(
    () => rows.find((r) => r.id === selectedCell.rowId) || rows[0],
    [rows, selectedCell]
  );

  const activeCellValue = activeRowObj
    ? String(activeRowObj[selectedCell.col] ?? '')
    : '';
  const activeCellKey = `${selectedCell.col}${selectedCell.rowId}`;
  const activeCellStyle = cellStyles[activeCellKey] || {};
  const activeColObj =
    activeColumns.find((c) => c.key === selectedCell.col) || activeColumns[0];

  const [lembarHistorySyncVersion, setLembarHistorySyncVersion] = useState(0);
  const [activeLembarToolbarFont, setActiveLembarToolbarFont] =
    useState<PejabatExtendedFontFamilyId>(activeCellStyle.fontFamily || 'sans');
  const [activeLembarToolbarColor, setActiveLembarToolbarColor] = useState<string>(
    activeCellStyle.textColor || '#0A0A0A'
  );
  const savedCellSelectionRef = useRef<{
    cellKey: string;
    el: HTMLElement;
    range: Range;
    hasHighlight: boolean;
  } | null>(null);

  // Interactive Formula Bar & Pointing Mode State
  const [editingCell, setEditingCell] = useState<{
    rowId: number;
    col: ColumnLetter;
  } | null>(null);
  const [isFormulaEditing, setIsFormulaEditing] = useState<boolean>(false);
  const [formulaCaretPos, setFormulaCaretPos] = useState<number>(0);
  const [formulaBeforeEditValue, setFormulaBeforeEditValue] = useState<string>('');
  const [formulaRefBoxes, setFormulaRefBoxes] = useState<
    Array<{
      token: FormulaReferenceToken;
      top: number;
      left: number;
      width: number;
      height: number;
    }>
  >([]);
  const [mobileKeyboardBottomPx, setMobileKeyboardBottomPx] = useState<number>(0);
  const [isFormulaHelpDismissed, setIsFormulaHelpDismissed] = useState<boolean>(false);
  const typingBlurTimerRef = useRef<number | null>(null);

  const markTypingActive = useCallback(() => {
    if (typingBlurTimerRef.current !== null) {
      window.clearTimeout(typingBlurTimerRef.current);
      typingBlurTimerRef.current = null;
    }
    setIsTypingInWorkspace(true);
  }, []);

  const scheduleTypingBlurCheck = useCallback(() => {
    if (typingBlurTimerRef.current !== null) {
      window.clearTimeout(typingBlurTimerRef.current);
    }
    typingBlurTimerRef.current = window.setTimeout(() => {
      typingBlurTimerRef.current = null;
      if (formulaTapStartRef.current || formulaPointingDragRef.current) {
        return;
      }
      const activeEl = document.activeElement as HTMLElement | null;
      const stillInFormulaOrCell = Boolean(
        activeEl &&
          (activeEl.hasAttribute('data-fx-input') ||
            activeEl.hasAttribute('data-cell-input') ||
            activeEl.closest('[data-cell-input]'))
      );
      if (!stillInFormulaOrCell) {
        setIsTypingInWorkspace(false);
      }
    }, 110);
  }, []);

  useEffect(() => {
    return () => {
      if (typingBlurTimerRef.current !== null) {
        window.clearTimeout(typingBlurTimerRef.current);
      }
    };
  }, []);

  const editingCellRef = useRef<{
    rowId: number;
    col: ColumnLetter;
  } | null>(null);
  const isFormulaEditingRef = useRef<boolean>(false);
  const formulaCaretPosRef = useRef<number>(0);
  const activeFormulaInputSourceRef = useRef<'fx' | 'cell'>('fx');
  const activeCellValueRef = useRef<string>(activeCellValue);
  const selectedCellRef = useRef(selectedCell);
  const lastCellTapRef = useRef<{ key: string; time: number } | null>(null);
  const pointedTokenRangeRef = useRef<{ start: number; end: number } | null>(null);
  const formulaTapStartRef = useRef<{
    clientX: number;
    clientY: number;
    rowId: number;
    col: ColumnLetter;
    maxDistance: number;
  } | null>(null);
  const formulaPointingDragRef = useRef<{
    anchorCell: { rowId: number; col: ColumnLetter };
  } | null>(null);
  const formulaRefHandleDragRef = useRef<{
    fixedAnchor: { rowId: number; col: ColumnLetter };
    tokenStart: number;
    tokenEnd: number;
  } | null>(null);
  const fxOverlayScrollRef = useRef<HTMLDivElement | null>(null);
  const cellOverlayScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    activeCellValueRef.current = activeCellValue;
  }, [activeCellValue]);

  useEffect(() => {
    selectedCellRef.current = selectedCell;
  }, [selectedCell]);

  useEffect(() => {
    editingCellRef.current = editingCell;
  }, [editingCell]);

  useEffect(() => {
    isFormulaEditingRef.current = isFormulaEditing;
  }, [isFormulaEditing]);

  // Track mobile virtual keyboard offset via visualViewport for the smart bottom Formula & Symbol dock
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const updateKeyboardOffset = () => {
      const offset = Math.max(
        0,
        Math.round(window.innerHeight - vv.height - vv.offsetTop)
      );
      setMobileKeyboardBottomPx(offset);
    };
    updateKeyboardOffset();
    vv.addEventListener('resize', updateKeyboardOffset);
    vv.addEventListener('scroll', updateKeyboardOffset);
    return () => {
      vv.removeEventListener('resize', updateKeyboardOffset);
      vv.removeEventListener('scroll', updateKeyboardOffset);
    };
  }, []);

  // Auto-scroll active cell smoothly into view above the bottom Formula Bar when editing or keyboard opens
  useEffect(() => {
    if (!isTypingInWorkspace && editingCell === null) return;
    const target = editingCell || selectedCell;
    if (!target) return;

    const scrollActiveCellIntoView = () => {
      const scroller = gridScrollContainerRef.current;
      if (!scroller) return;
      const cellEl = scroller.querySelector(
        `td[data-cell-row="${target.rowId}"][data-cell-col="${target.col}"]`
      ) as HTMLElement | null;
      if (!cellEl) return;

      cellEl.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: 'smooth',
      });

      // Ensure cell stays comfortably clear of sticky header & bottom fx bar
      const scrollerRect = scroller.getBoundingClientRect();
      const cellRect = cellEl.getBoundingClientRect();
      const stickyTopAllowance = Math.max(32, Math.round(30 * (zoomScale / 100))) + 8;
      const bottomBreathingPx = 14;
      if (cellRect.top < scrollerRect.top + stickyTopAllowance) {
        scroller.scrollBy({
          top: cellRect.top - (scrollerRect.top + stickyTopAllowance),
          behavior: 'smooth',
        });
      } else if (cellRect.bottom > scrollerRect.bottom - bottomBreathingPx) {
        scroller.scrollBy({
          top: cellRect.bottom - (scrollerRect.bottom - bottomBreathingPx),
          behavior: 'smooth',
        });
      }
    };

    const rafId = window.requestAnimationFrame(scrollActiveCellIntoView);
    const settleTimer = window.setTimeout(scrollActiveCellIntoView, 160);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
    };
  }, [
    isTypingInWorkspace,
    editingCell,
    selectedCell.rowId,
    selectedCell.col,
    mobileKeyboardBottomPx,
    zoomScale,
  ]);

  const updateFormulaCaret = (pos: number) => {
    formulaCaretPosRef.current = pos;
    setFormulaCaretPos(pos);
  };

  const restoreFormulaInputCaret = (
    nextCaretPos: number,
    preferredSource: 'fx' | 'cell' = activeFormulaInputSourceRef.current
  ) => {
    updateFormulaCaret(nextCaretPos);
    window.requestAnimationFrame(() => {
      const sel = selectedCellRef.current;
      const fxEl = document.querySelector(
        '[data-fx-input="true"]'
      ) as HTMLInputElement | null;
      const cellEl = document.querySelector(
        `input[data-cell-input="${sel.rowId}-${sel.col}"]`
      ) as HTMLInputElement | null;
      const targetEl =
        preferredSource === 'cell' ? cellEl || fxEl : fxEl || cellEl;
      if (targetEl) {
        if (document.activeElement !== targetEl) {
          targetEl.focus({ preventScroll: true });
        }
        try {
          const clamped = Math.max(
            0,
            Math.min(targetEl.value.length, nextCaretPos)
          );
          targetEl.setSelectionRange(clamped, clamped);
        } catch {
          // ignore selection range errors
        }
      }
    });
  };

  useEffect(() => {
    savedCellSelectionRef.current = null;
  }, [activeCellKey, activeSheetIndex]);

  useEffect(() => {
    setActiveLembarToolbarFont(activeCellStyle.fontFamily || 'sans');
    setActiveLembarToolbarColor(activeCellStyle.textColor || '#0A0A0A');
  }, [activeCellKey, activeCellStyle.fontFamily, activeCellStyle.textColor]);

  const handleCellChange = (
    rowId: number,
    col: ColumnLetter,
    rawVal: string,
    richHtml?: string
  ) => {
    if (isActiveSheetProtected) {
      setScriptStatusText('Helaian ini dilindungi (mod baca sahaja). Buka kunci untuk mengedit.');
      return;
    }
    // Saring simbol '=' berganda di dalam formula supaya tidak berlaku ==D4 atau =D4=E6
    let val = rawVal;
    if (val.trim().startsWith('=')) {
      val = val.replace(/^\s*=+/, '=');
    }
    if (
      rowId === selectedCellRef.current.rowId &&
      col === selectedCellRef.current.col
    ) {
      activeCellValueRef.current = val;
    }
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const updated: SpreadsheetRow = { ...row, [col]: val };
        // Clear stale cached value when user manually edits the cell
        delete updated[`__cached_${col}`];
        return updated;
      })
    );
    const key = `${col}${rowId}`;
    if (richHtml !== undefined) {
      const hasInlineStyle =
        val.length > 0 && !val.startsWith('=') && /<(span|a)\b/i.test(richHtml);
      setCellStyles((prev) => {
        const cur = prev[key];
        if (hasInlineStyle) {
          const clean = sanitizeRichTextHtml(richHtml);
          if (cur?.richHtml === clean) return prev;
          return {
            ...prev,
            [key]: {
              ...(cur || {}),
              richHtml: clean,
            },
          };
        }
        if (cur?.richHtml) {
          const rest = { ...cur };
          delete rest.richHtml;
          return {
            ...prev,
            [key]: rest,
          };
        }
        return prev;
      });
    } else {
      setCellStyles((prev) => {
        const cur = prev[key];
        if (!cur?.richHtml) return prev;
        if (extractPlainTextFromHtml(cur.richHtml) === val && !val.startsWith('=')) {
          return prev;
        }
        const rest = { ...cur };
        delete rest.richHtml;
        return {
          ...prev,
          [key]: rest,
        };
      });
    }
  };

  const blurAllFormulaAndCellInputs = () => {
    const fxEl = document.querySelector(
      '[data-fx-input="true"]'
    ) as HTMLElement | null;
    if (fxEl) fxEl.blur();
    const cellInputs = document.querySelectorAll<HTMLElement>('[data-cell-input]');
    cellInputs.forEach((el) => el.blur());
    const activeEl = document.activeElement as HTMLElement | null;
    if (activeEl && typeof activeEl.blur === 'function') {
      activeEl.blur();
    }
  };

  const commitFormula = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const targetCell = editingCellRef.current || selectedCellRef.current;
    const fxEl = document.querySelector(
      '[data-fx-input="true"]'
    ) as HTMLInputElement | null;
    const cellEl = document.querySelector(
      `input[data-cell-input="${targetCell.rowId}-${targetCell.col}"]`
    ) as HTMLInputElement | null;
    const editableEl = document.querySelector(
      `[data-cell-input="${targetCell.rowId}-${targetCell.col}"][contenteditable="true"]`
    ) as HTMLElement | null;

    let committedVal = activeCellValueRef.current;
    if (
      activeFormulaInputSourceRef.current === 'fx' &&
      fxEl &&
      typeof fxEl.value === 'string'
    ) {
      committedVal = fxEl.value;
    } else if (cellEl && typeof cellEl.value === 'string') {
      committedVal = cellEl.value;
    } else if (editableEl) {
      committedVal = (editableEl.innerText || '').replace(/\u200B/g, '');
    }

    // 1. Simpan rentetan formula/nilai ke dalam data sel semasa (dan kira nilai berangkanya)
    handleCellChange(targetCell.rowId, targetCell.col, committedVal);

    // 2. Tetapkan editingCell = null (wajib null supaya tiada sel berada dalam mod suntingan)
    setEditingCell(null);
    editingCellRef.current = null;

    // 3. Tetapkan isFormulaPointing / isFormulaEditing = false dan kosongkan semua rujukan sorotan aktif
    if (typingBlurTimerRef.current !== null) {
      window.clearTimeout(typingBlurTimerRef.current);
      typingBlurTimerRef.current = null;
    }
    setIsFormulaEditing(false);
    isFormulaEditingRef.current = false;
    setIsTypingInWorkspace(false);
    setIsFormulaHelpDismissed(false);
    setFormulaRefBoxes([]);
    pointedTokenRangeRef.current = null;
    formulaTapStartRef.current = null;
    formulaPointingDragRef.current = null;
    formulaRefHandleDragRef.current = null;

    if (cellTypingTimerRef.current) {
      window.clearTimeout(cellTypingTimerRef.current);
      cellTypingTimerRef.current = null;
      pushUndoSnapshot();
    }

    // 4. Kekalkan selectedCell pada sel semasa (Mod Pilihan Biasa / Selected View Mode)
    setSelectedCell({ rowId: targetCell.rowId, col: targetCell.col });
    setSelectedRowsForFormula([targetCell.rowId]);
    setSelectedColsForFormula([targetCell.col]);

    // 5. Panggil document.activeElement?.blur() untuk menutup papan kekunci mudah alih
    blurAllFormulaAndCellInputs();
  };

  const confirmFormulaEditing = (
    moveToNextRow = false,
    focusTarget: 'cell' | 'fx' | 'none' = 'none'
  ) => {
    void moveToNextRow;
    void focusTarget;
    commitFormula();
  };

  const cancelFormulaEditing = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const targetCell = editingCellRef.current || selectedCellRef.current;
    // 1. Kembalikan nilai sel aktif kepada nilai asalnya sebelum disunting
    handleCellChange(targetCell.rowId, targetCell.col, formulaBeforeEditValue);

    // 2. Tetapkan editingCell = null, isFormulaMode = false, dan kosongkan semua kotak sorotan rujukan serta-merta
    if (typingBlurTimerRef.current !== null) {
      window.clearTimeout(typingBlurTimerRef.current);
      typingBlurTimerRef.current = null;
    }
    setEditingCell(null);
    editingCellRef.current = null;
    setIsFormulaEditing(false);
    isFormulaEditingRef.current = false;
    setIsTypingInWorkspace(false);
    setIsFormulaHelpDismissed(false);
    setFormulaRefBoxes([]);
    pointedTokenRangeRef.current = null;
    formulaTapStartRef.current = null;
    formulaPointingDragRef.current = null;
    formulaRefHandleDragRef.current = null;

    if (cellTypingTimerRef.current) {
      window.clearTimeout(cellTypingTimerRef.current);
      cellTypingTimerRef.current = null;
    }

    // 3. Tutup papan kekunci (.blur())
    blurAllFormulaAndCellInputs();
  };

  const handleSelectAutocompleteFunction = (
    fnSpec: SpreadsheetFunctionSpec,
    tokenStart: number,
    tokenEnd: number
  ) => {
    const curSel = editingCellRef.current || selectedCellRef.current;
    const cur = activeCellValueRef.current || '=';
    const hasOpenParenNext = cur[tokenEnd] === '(';
    const replacement = hasOpenParenNext ? fnSpec.name : `${fnSpec.name}()`;
    const nextFormula =
      cur.slice(0, tokenStart) + replacement + cur.slice(tokenEnd);
    const nextCaretPos = tokenStart + fnSpec.name.length + 1;
    pointedTokenRangeRef.current = null;
    setEditingCell(curSel);
    editingCellRef.current = curSel;
    setIsFormulaEditing(true);
    isFormulaEditingRef.current = true;
    setIsFormulaHelpDismissed(false);
    markTypingActive();
    handleCellChange(curSel.rowId, curSel.col, nextFormula);
    restoreFormulaInputCaret(nextCaretPos);
  };

  const handleInsertFormulaSymbol = (symbol: string) => {
    const curSel = editingCellRef.current || selectedCellRef.current;
    const cur = activeCellValueRef.current || '';
    const safeCaret = Math.max(0, Math.min(cur.length, formulaCaretPosRef.current));

    // Elak tanda '=' berganda di kedudukan paling awal (cth: ==), tetapi benarkan '=' di dalam formula (cth: =IF(A1=B1,...))
    if (symbol === '=' && safeCaret === 0 && cur.trimStart().startsWith('=')) {
      restoreFormulaInputCaret(1);
      return;
    }
    pointedTokenRangeRef.current = null;

    // If user taps ')' when cursor is right before an existing ')' and parentheses are already balanced, step over ')'
    if (symbol === ')' && cur[safeCaret] === ')') {
      const openCount = (cur.match(/\(/g) || []).length;
      const closeCount = (cur.match(/\)/g) || []).length;
      if (openCount <= closeCount) {
        markTypingActive();
        restoreFormulaInputCaret(safeCaret + 1);
        return;
      }
    }

    const nextFormula = cur.slice(0, safeCaret) + symbol + cur.slice(safeCaret);
    const nextCaretPos = safeCaret + symbol.length;
    const nextIsFormula = nextFormula.trim().startsWith('=');
    setEditingCell(curSel);
    editingCellRef.current = curSel;
    setIsFormulaEditing(nextIsFormula);
    isFormulaEditingRef.current = nextIsFormula;
    if (symbol === '=' || symbol === '(' || symbol === ',') {
      setIsFormulaHelpDismissed(false);
    }
    setHasActiveEditWork(true);
    markTypingActive();
    handleCellChange(curSel.rowId, curSel.col, nextFormula);
    restoreFormulaInputCaret(nextCaretPos);
  };

  const getTargetCellKeys = (): string[] => {
    const targetRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const targetCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];
    const keys: string[] = [];
    for (const rId of targetRows) {
      for (const cKey of targetCols) {
        keys.push(`${cKey}${rId}`);
      }
    }
    return keys.length > 0 ? keys : [activeCellKey];
  };

  const captureSelectedRangeToClipboard = async (mode: 'copy' | 'cut') => {
    // If actively editing text inside an input/textarea with selected text, act on the text selection
    const textResult = await performEditorTextClipboardAction(mode);
    if (textResult.ok) {
      showNotice(mode === 'cut' ? 'Dipotong' : 'Disalin');
      return;
    }

    const targetRowIds =
      sortedSelectedRows.length > 0
        ? [...sortedSelectedRows]
        : [selectedCell.rowId];
    const targetColKeys =
      sortedSelectedCols.length > 0
        ? [...sortedSelectedCols]
        : [selectedCell.col];

    const rowMap = new Map(rows.map((r) => [r.id, r]));
    const values: string[][] = [];
    const stylesMatrix: Array<Array<CellFormatting | undefined>> = [];
    const sourceKeys = new Set<string>();

    for (const rId of targetRowIds) {
      const rowObj = rowMap.get(rId);
      const valRow: string[] = [];
      const styRow: Array<CellFormatting | undefined> = [];
      for (const cKey of targetColKeys) {
        const rawVal = rowObj ? String(rowObj[cKey] ?? '') : '';
        valRow.push(rawVal);
        const ck = `${cKey}${rId}`;
        sourceKeys.add(ck);
        styRow.push(cellStyles[ck] ? { ...cellStyles[ck] } : undefined);
      }
      values.push(valRow);
      stylesMatrix.push(styRow);
    }

    const tsv = values.map((r) => r.join('\t')).join('\n');

    // Build structured PejabatTableData + HTML table so pasting into Surat/Bentang/PDF or external apps preserves structure & styles
    const cellColors: Record<string, string> = {};
    const cellTextColors: Record<string, string> = {};
    const cellBorders: Record<string, PejabatTableCellBorder> = {};
    const cellMeta: Record<string, PejabatTableCellMeta> = {};
    const tableColWidths: Record<number, number> = {};
    const tableRowHeights: Record<number, number> = {};

    targetColKeys.forEach((cKey, cIdx) => {
      if (colWidths[cKey]) tableColWidths[cIdx] = colWidths[cKey];
    });
    targetRowIds.forEach((rId, rIdx) => {
      if (rowHeights[rId]) tableRowHeights[rIdx] = rowHeights[rId];
    });

    stylesMatrix.forEach((styRow, rIdx) => {
      styRow.forEach((st, cIdx) => {
        if (!st) return;
        const k = `${rIdx}-${cIdx}`;
        if (st.bgColor) cellColors[k] = st.bgColor;
        if (st.textColor) cellTextColors[k] = st.textColor;
        const b: PejabatTableCellBorder = {};
        if (st.borderTop) b.borderTop = st.borderTop;
        if (st.borderRight) b.borderRight = st.borderRight;
        if (st.borderBottom) b.borderBottom = st.borderBottom;
        if (st.borderLeft) b.borderLeft = st.borderLeft;
        if (Object.keys(b).length > 0) cellBorders[k] = b;
        cellMeta[k] = {
          ...(st.bgColor ? { bgColor: st.bgColor } : {}),
          ...(st.textColor ? { textColor: st.textColor } : {}),
          ...(st.bold ? { bold: true } : {}),
          ...(st.italic ? { italic: true } : {}),
          ...(st.underline ? { underline: true } : {}),
          ...(st.align ? { align: st.align } : {}),
          ...(Object.keys(b).length > 0 ? { borders: b } : {}),
        };
      });
    });

    const tableData: PejabatTableData = {
      rows: values,
      ...(Object.keys(cellColors).length > 0 ? { cellColors } : {}),
      ...(Object.keys(cellTextColors).length > 0 ? { cellTextColors } : {}),
      ...(Object.keys(cellBorders).length > 0 ? { cellBorders } : {}),
      ...(Object.keys(cellMeta).length > 0 ? { cellMeta } : {}),
      ...(Object.keys(tableColWidths).length > 0 ? { colWidths: tableColWidths } : {}),
      ...(Object.keys(tableRowHeights).length > 0 ? { rowHeights: tableRowHeights } : {}),
      sourceModule: 'lembar',
    };
    const htmlTable = buildTableHtmlFromData(tableData);

    setLembarClipboard({
      mode,
      rowIds: targetRowIds,
      colKeys: targetColKeys,
      values,
      styles: stylesMatrix,
      tsv,
      sourceKeys,
    });
    await writePejabatTableClipboard({
      type: 'cells',
      html: htmlTable,
      plainText: tsv,
      tableData,
    });
    const isMultiCell = values.length > 1 || (values[0]?.length || 0) > 1;
    if (isMultiCell) {
      showNotice(mode === 'cut' ? 'Jadual dipotong' : 'Jadual disalin');
    } else {
      showNotice(mode === 'cut' ? 'Dipotong' : 'Disalin');
    }
  };

  const handleLembarCut = () => {
    void captureSelectedRangeToClipboard('cut');
  };

  const handleLembarCopy = () => {
    void captureSelectedRangeToClipboard('copy');
  };

  const handleLembarPaste = async () => {
    const activeEl = document.activeElement as HTMLElement | null;
    const isEditingNativeText =
      activeEl instanceof HTMLInputElement ||
      activeEl instanceof HTMLTextAreaElement;

    const clip = await readPejabatClipboard();

    if (isEditingNativeText) {
      if (!clip.text) {
        showNotice(
          clip.blocked ? CLIPBOARD_BLOCKED_TOAST : 'Papan keratan kosong.'
        );
        return;
      }
      const ok = insertTextIntoActiveEditor(clip.text);
      if (ok) showNotice('Ditampal');
      return;
    }

    const useInternalMatrix =
      Boolean(lembarClipboard) &&
      clip.type === 'cells' &&
      (!clip.fromSystem || !clip.text || clip.text === lembarClipboard?.tsv);

    let matrixValues: string[][] = [];
    let matrixStyles: Array<Array<CellFormatting | undefined>> | null = null;
    let isCutPaste = false;
    let cutSourceKeys: Set<string> | null = null;
    let pastedAsTable = false;

    if (useInternalMatrix && lembarClipboard) {
      matrixValues = lembarClipboard.values;
      matrixStyles = lembarClipboard.styles;
      isCutPaste = lembarClipboard.mode === 'cut';
      cutSourceKeys = lembarClipboard.sourceKeys;
      pastedAsTable =
        matrixValues.length > 1 || (matrixValues[0]?.length || 0) > 1;
    } else if (clip.tableData && clip.tableData.rows.length > 0) {
      matrixValues = clip.tableData.rows;
      pastedAsTable =
        clip.type === 'table' ||
        matrixValues.length > 1 ||
        (matrixValues[0]?.length || 0) > 1;
      // Map table styles (colors, borders, bold/italic/align) to Lembar CellFormatting
      matrixStyles = matrixValues.map((rowArr, rIdx) =>
        rowArr.map((_, cIdx) => {
          const k = `${rIdx}-${cIdx}`;
          const meta = clip.tableData?.cellMeta?.[k];
          const bg = clip.tableData?.cellColors?.[k] || meta?.bgColor;
          const fg = clip.tableData?.cellTextColors?.[k] || meta?.textColor;
          const bd = clip.tableData?.cellBorders?.[k] || meta?.borders;
          if (!bg && !fg && !bd && !meta) return undefined;
          const fmt: CellFormatting = {};
          if (bg) fmt.bgColor = bg;
          if (fg) fmt.textColor = fg;
          if (meta?.bold) fmt.bold = true;
          if (meta?.italic) fmt.italic = true;
          if (meta?.underline) fmt.underline = true;
          if (meta?.align) fmt.align = meta.align;
          if (bd?.borderTop) fmt.borderTop = bd.borderTop;
          if (bd?.borderRight) fmt.borderRight = bd.borderRight;
          if (bd?.borderBottom) fmt.borderBottom = bd.borderBottom;
          if (bd?.borderLeft) fmt.borderLeft = bd.borderLeft;
          return Object.keys(fmt).length > 0 ? fmt : undefined;
        })
      );
    } else if (clip.text) {
      const normalizedLines = clip.text.replace(/\r\n/g, '\n').split('\n');
      if (
        normalizedLines.length > 1 &&
        normalizedLines[normalizedLines.length - 1] === ''
      ) {
        normalizedLines.pop();
      }
      matrixValues = normalizedLines.map((line) => line.split('\t'));
      pastedAsTable =
        matrixValues.length > 1 || (matrixValues[0]?.length || 0) > 1;
    } else {
      showNotice(
        clip.blocked ? CLIPBOARD_BLOCKED_TOAST : 'Papan keratan kosong.'
      );
      return;
    }

    if (matrixValues.length === 0) return;

    pushUndoSnapshot();
    const startRowIdx = Math.max(
      0,
      rows.findIndex((r) => r.id === selectedCell.rowId)
    );
    const startColIdx = Math.max(0, ALL_COLUMN_LETTERS.indexOf(selectedCell.col));
    const maxColsNeeded =
      startColIdx +
      Math.max(1, ...matrixValues.map((rowArr) => rowArr.length));
    const boundedColCount = Math.min(
      ALL_COLUMN_LETTERS.length,
      Math.max(columnCount, maxColsNeeded)
    );
    if (boundedColCount > columnCount) {
      setColumnCount(boundedColCount);
    }

    const destKeys = new Set<string>();
    const nextRows = [...rows];
    while (nextRows.length < startRowIdx + matrixValues.length) {
      const nextId =
        nextRows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
      nextRows.push({ id: nextId, A: '', B: '', C: '', D: '', E: '' });
    }

    const nextStyles: Record<string, CellFormatting> = { ...cellStyles };

    // Apply destination values & styles
    for (let rOff = 0; rOff < matrixValues.length; rOff++) {
      const targetRow = { ...nextRows[startRowIdx + rOff] };
      const rowVals = matrixValues[rOff];
      for (let cOff = 0; cOff < rowVals.length; cOff++) {
        const colLetter = ALL_COLUMN_LETTERS[startColIdx + cOff];
        if (!colLetter) continue;
        targetRow[colLetter] = rowVals[cOff];
        delete targetRow[`__cached_${colLetter}`];
        const dk = `${colLetter}${targetRow.id}`;
        destKeys.add(dk);
        const copiedStyle = matrixStyles?.[rOff]?.[cOff];
        if (copiedStyle) {
          nextStyles[dk] = { ...copiedStyle };
        }
      }
      nextRows[startRowIdx + rOff] = targetRow;
    }

    // For Cut: clear original source cells after pasting (skipping cells overwritten by destination)
    if (isCutPaste && cutSourceKeys) {
      const rowIdxById = new Map(nextRows.map((r, idx) => [r.id, idx]));
      cutSourceKeys.forEach((srcKey) => {
        if (destKeys.has(srcKey)) return;
        const m = /^([A-Z]+)(\d+)$/.exec(srcKey);
        if (!m) return;
        const colLetter = m[1];
        const rId = parseInt(m[2], 10);
        const rIdx = rowIdxById.get(rId);
        if (rIdx !== undefined) {
          const updatedRow = { ...nextRows[rIdx] };
          updatedRow[colLetter] = '';
          delete updatedRow[`__cached_${colLetter}`];
          nextRows[rIdx] = updatedRow;
        }
        delete nextStyles[srcKey];
      });
      setLembarClipboard(null);
    }

    setRows(nextRows);
    setCellStyles(nextStyles);
    setHasActiveEditWork(true);
    showNotice(pastedAsTable ? 'Jadual ditampal' : 'Ditampal');
  };

  const moveActiveCellToNextRow = (focusTarget: 'cell' | 'fx' | 'none' = 'none') => {
    void focusTarget;
    commitFormula();
  };

  const toggleActiveCellStyle = (
    prop: 'bold' | 'italic' | 'underline' | 'strike'
  ) => {
    pushUndoSnapshot();
    const targetKeys = getTargetCellKeys();
    setCellStyles((prev) => {
      const nextFlag = !Boolean((prev[activeCellKey] || {})[prop]);
      const next = { ...prev };
      for (const k of targetKeys) {
        next[k] = {
          ...(next[k] || {}),
          [prop]: nextFlag,
        };
      }
      return next;
    });
  };

  const setActiveCellAlign = (
    align: 'left' | 'justify' | 'center' | 'right'
  ) => {
    pushUndoSnapshot();
    const targetKeys = getTargetCellKeys();
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const k of targetKeys) {
        next[k] = {
          ...(next[k] || {}),
          align,
        };
      }
      return next;
    });
  };

  const cycleActiveCellAlign = () => {
    const order: Array<'left' | 'justify' | 'center' | 'right'> = [
      'left',
      'justify',
      'center',
      'right',
    ];
    const cur = (activeCellStyle.align || 'left') as
      | 'left'
      | 'justify'
      | 'center'
      | 'right';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    setActiveCellAlign(next);
  };

  const resolveActiveCellEditableSelection = (): {
    el: HTMLElement;
    range: Range | null;
    caretRange: Range | null;
  } | null => {
    if (activeCellValue.startsWith('=')) return null;
    const el = document.querySelector(
      `[data-cell-input="${selectedCell.rowId}-${selectedCell.col}"][contenteditable="true"]`
    ) as HTMLElement | null;
    if (!el) return null;
    const saved =
      savedCellSelectionRef.current &&
      savedCellSelectionRef.current.cellKey === activeCellKey &&
      savedCellSelectionRef.current.el === el
        ? savedCellSelectionRef.current.range
        : null;
    const highlightRange = getValidNonCollapsedRange(el, saved);
    if (highlightRange) {
      return { el, range: highlightRange, caretRange: highlightRange };
    }
    const caretRange = getValidCaretOrRange(el, saved);
    return { el, range: null, caretRange };
  };

  const handleApplyLembarChangeCase = (mode: ChangeCaseMode) => {
    // 1) Jika teks di dalam sel aktif di-highlight, tukar huruf teks terpilih sahaja
    const resolved = resolveActiveCellEditableSelection();
    if (resolved && resolved.range) {
      pushUndoSnapshot();
      const res = applyChangeCaseToDomRange(resolved.range, mode);
      if (res.applied) {
        const nextText = (resolved.el.innerText || '').replace(/\u200B/g, '');
        const nextHtml = sanitizeRichTextHtml(resolved.el.innerHTML);
        handleCellChange(selectedCell.rowId, selectedCell.col, nextText, nextHtml);
        showNotice(`Huruf teks terpilih di sel ${activeCellKey} berjaya ditukar.`);
      }
      return;
    }

    // 2) Jika sel dipilih (1 atau julat sel), tukar huruf nilai teks sel bukan-formula
    const targetKeys = getTargetCellKeys();
    if (targetKeys.length === 0) {
      showNotice('Sila pilih teks atau sel terlebih dahulu.');
      return;
    }
    pushUndoSnapshot();
    setRows((prev) =>
      prev.map((row) => {
        let changed = false;
        const copy: SpreadsheetRow = { ...row };
        for (const k of targetKeys) {
          const match = /^([A-Z]+)(\d+)$/.exec(k);
          if (!match) continue;
          const col = match[1] as ColumnLetter;
          const rId = Number(match[2]);
          if (rId !== row.id) continue;
          const rawVal = String(copy[col] ?? '');
          if (rawVal && !rawVal.startsWith('=')) {
            copy[col] = applyChangeCaseToText(rawVal, mode);
            changed = true;
          }
        }
        return changed ? copy : row;
      })
    );
    showNotice(`Huruf bagi ${targetKeys.length} sel terpilih berjaya ditukar.`);
  };

  const handleOpenLembarPautanDialog = () => {
    const resolved = resolveActiveCellEditableSelection();
    if (resolved && resolved.range) {
      pautanCellRangeRef.current = {
        el: resolved.el,
        range: resolved.range.cloneRange(),
        cellKey: activeCellKey,
        rowId: selectedCell.rowId,
        col: selectedCell.col,
      };
      setPautanDialogState({
        open: true,
        selectedText: resolved.range.toString().trim(),
        initialUrl: getExistingLinkFromRange(resolved.range),
      });
      return;
    }

    const cellText = String(activeCellValue || '').trim();
    if (!cellText) {
      showNotice('Sila pilih teks atau sel berisi teks terlebih dahulu sebelum menambah pautan.');
      return;
    }
    const existingHtml = activeCellStyle.richHtml || '';
    const hrefMatch = /href="([^"]+)"/i.exec(existingHtml);
    pautanCellRangeRef.current = {
      el: null,
      range: null,
      cellKey: activeCellKey,
      rowId: selectedCell.rowId,
      col: selectedCell.col,
    };
    setPautanDialogState({
      open: true,
      selectedText: cellText,
      initialUrl: hrefMatch ? hrefMatch[1] : '',
    });
  };

  const handleConfirmLembarPautan = (url: string) => {
    const ctx = pautanCellRangeRef.current;
    if (!ctx) {
      setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
      return;
    }
    pushUndoSnapshot();

    if (ctx.el && ctx.range) {
      const res = applyHyperlinkToDomRange(ctx.range, url);
      if (res.applied) {
        const nextText = (ctx.el.innerText || '').replace(/\u200B/g, '');
        const nextHtml = sanitizeRichTextHtml(ctx.el.innerHTML);
        handleCellChange(ctx.rowId, ctx.col, nextText, nextHtml);
        showNotice(res.finalUrl ? `Pautan dipautkan ke ${res.finalUrl}` : 'Pautan telah dibuang.');
      }
    } else {
      const normalized = normalizeManualHttpUrl(url);
      const safeText = pautanDialogState.selectedText
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const nextRichHtml = normalized
        ? `<a href="${normalized.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer" style="color:#1D4ED8;text-decoration:underline;cursor:pointer;">${safeText}</a>`
        : '';
      setCellStyles((prev) => ({
        ...prev,
        [ctx.cellKey]: {
          ...(prev[ctx.cellKey] || {}),
          richHtml: nextRichHtml || undefined,
        },
      }));
      showNotice(normalized ? `Pautan dipautkan pada sel ${ctx.cellKey}.` : `Pautan pada sel ${ctx.cellKey} dibuang.`);
    }

    pautanCellRangeRef.current = null;
    setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
  };

  useOfficeKeyboardShortcuts({
    onSave: () => {
      setIsSaveFormatDialogOpen(true);
    },
    onPrint: () => handlePrintAsPdf(),
    onUndo: () => handleUndoLembar(),
    onRedo: () => handleRedoLembar(),
    onBold: () => toggleActiveCellStyle('bold'),
    onItalic: () => toggleActiveCellStyle('italic'),
    onUnderline: () => toggleActiveCellStyle('underline'),
    onHyperlink: () => handleOpenLembarPautanDialog(),
    onAlignLeft: () => setActiveCellAlign('left'),
    onAlignJustify: () => setActiveCellAlign('justify'),
    onCycleChangeCase: () => {
      const modes: ChangeCaseMode[] = ['sentence', 'upper', 'lower', 'capitalize', 'toggle'];
      const mode = modes[caseCycleIdxRef.current % modes.length];
      caseCycleIdxRef.current += 1;
      handleApplyLembarChangeCase(mode);
    },
  });

  const setActiveCellFontFamily = (fontFamily: PejabatExtendedFontFamilyId) => {
    const targetKeys = getTargetCellKeys();
    const cssFont = resolvePejabatFontCss(fontFamily);
    setActiveLembarToolbarFont(fontFamily);

    // 1) Jika teks di dalam sel aktif dipilih (highlight), tukar fon HANYA pada teks terpilih
    const resolved = resolveActiveCellEditableSelection();
    if (resolved && resolved.range) {
      pushUndoSnapshot();
      const restored = applyInlineStyleToRange(resolved.el, resolved.range, {
        fontFamily: cssFont,
      });
      if (restored) {
        savedCellSelectionRef.current = {
          cellKey: activeCellKey,
          el: resolved.el,
          range: restored.cloneRange(),
          hasHighlight: true,
        };
      }
      const nextHtml = sanitizeRichTextHtml(resolved.el.innerHTML);
      setCellStyles((prev) => ({
        ...prev,
        [activeCellKey]: {
          ...(prev[activeCellKey] || {}),
          richHtml: nextHtml,
        },
      }));
      showNotice(`Fon diterapkan pada teks terpilih di sel ${activeCellKey}.`);
      return;
    }

    // 2) Jika kursor berada dalam sel tidak kosong tanpa highlight (sel tunggal), gunakan untuk teks baharu sahaja
    if (
      targetKeys.length === 1 &&
      resolved &&
      resolved.caretRange &&
      activeCellValue.trim().length > 0
    ) {
      pushUndoSnapshot();
      const caretAfter = insertStyledCaretSpan(resolved.el, resolved.caretRange, {
        fontFamily: cssFont,
      });
      if (caretAfter) {
        savedCellSelectionRef.current = {
          cellKey: activeCellKey,
          el: resolved.el,
          range: caretAfter.cloneRange(),
          hasHighlight: false,
        };
      }
      showNotice(
        'Fon ditetapkan untuk teks baharu. Pilih (highlight) teks sedia ada untuk menukar fon bahagian tertentu.'
      );
      return;
    }

    // 3) Pemilihan berbilang sel, sel kosong, atau sel formula: terapkan pada sel sasaran
    pushUndoSnapshot();
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const k of targetKeys) {
        const cur = next[k] || {};
        next[k] = {
          ...cur,
          fontFamily,
          ...(cur.richHtml
            ? {
                richHtml: stripStylePropertyFromRichHtml(
                  cur.richHtml,
                  'font-family'
                ),
              }
            : {}),
        };
      }
      return next;
    });
  };

  const setActiveCellFontSize = (fontSizePt: number) => {
    pushUndoSnapshot();
    const targetKeys = getTargetCellKeys();
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const k of targetKeys) {
        next[k] = {
          ...(next[k] || {}),
          fontSizePt,
        };
      }
      return next;
    });
  };

  const adjustActiveCellTextScaling = (
    prop: 'lineHeight' | 'letterSpacingPx' | 'paragraphSpacingPx',
    delta: number
  ) => {
    pushUndoSnapshot();
    const targetKeys = getTargetCellKeys();
    setCellStyles((prev) => {
      const cur = prev[activeCellKey] || {};
      const next = { ...prev };
      if (prop === 'lineHeight') {
        const nextVal = Math.max(
          1,
          Math.min(2.6, Number(((cur.lineHeight || 1.25) + delta).toFixed(2)))
        );
        for (const k of targetKeys) {
          next[k] = { ...(next[k] || {}), lineHeight: nextVal };
        }
        return next;
      }
      if (prop === 'letterSpacingPx') {
        const nextVal = Math.max(
          -1,
          Math.min(10, Number(((cur.letterSpacingPx || 0) + delta).toFixed(1)))
        );
        for (const k of targetKeys) {
          next[k] = { ...(next[k] || {}), letterSpacingPx: nextVal };
        }
        return next;
      }
      const nextVal = Math.max(
        0,
        Math.min(24, Math.round((cur.paragraphSpacingPx || 0) + delta))
      );
      for (const k of targetKeys) {
        next[k] = { ...(next[k] || {}), paragraphSpacingPx: nextVal };
      }
      return next;
    });
  };

  const adjustActiveCellIndent = (delta: number) => {
    const targetKeys = getTargetCellKeys();

    // Jika pengguna sedang menyunting teks berbilang baris atau menyorot baris di dalam satu sel aktif,
    // anjakkan HANYA baris/blok yang aktif/dipilih tanpa menggerakkan baris lain.
    if (targetKeys.length === 1) {
      const resolved = resolveActiveCellEditableSelection();
      const activeRange = resolved?.range || resolved?.caretRange || null;
      const isMultilineOrPartial = Boolean(
        resolved &&
          activeRange &&
          (resolved.el.innerText.includes('\n') ||
            resolved.el.querySelector('br, div, p') ||
            Boolean(resolved.range))
      );
      if (resolved && activeRange && isMultilineOrPartial) {
        const beforeHtml = resolved.el.innerHTML;
        const res = applyBlockIndentToSelection(
          resolved.el,
          activeRange,
          delta,
          {
            stepPx: Math.max(8, Math.abs(delta)),
            maxIndentPx: 120,
            defaultBlockTag: 'div',
          }
        );
        if (res.range) {
          savedCellSelectionRef.current = {
            cellKey: activeCellKey,
            el: resolved.el,
            range: res.range.cloneRange(),
            hasHighlight:
              !res.range.collapsed &&
              res.range.toString().replace(/\u200B/g, '').length > 0,
          };
        }
        if (res.applied || resolved.el.innerHTML !== beforeHtml) {
          pushUndoSnapshot();
          const nextHtml = sanitizeRichTextHtml(resolved.el.innerHTML);
          setCellStyles((prev) => ({
            ...prev,
            [activeCellKey]: {
              ...(prev[activeCellKey] || {}),
              richHtml: nextHtml,
            },
          }));
        }
        return;
      }
    }

    pushUndoSnapshot();
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const k of targetKeys) {
        const curCell = prev[k] || {};
        const nextVal = Math.max(0, Math.min(96, (curCell.indentPx || 0) + delta));
        next[k] = { ...curCell, indentPx: nextVal };
      }
      return next;
    });
  };

  const applyActiveCellPenombor = (kind: 'number' | 'bullet' | 'clear') => {
    pushUndoSnapshot();
    const targetRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const targetCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];
    setRows((prev) =>
      prev.map((row) => {
        const idx = targetRows.indexOf(row.id);
        if (idx < 0) return row;
        const updated: SpreadsheetRow = { ...row };
        for (const colKey of targetCols) {
          const cur = String(row[colKey] ?? '');
          const cleaned = cur.replace(/^(\d+\.\s*|•\s*|-\s*)/, '');
          if (kind === 'clear') {
            updated[colKey] = cleaned;
          } else {
            const prefix = kind === 'number' ? `${idx + 1}. ` : '• ';
            updated[colKey] = `${prefix}${cleaned}`;
          }
          delete updated[`__cached_${colKey}`];
        }
        return updated;
      })
    );
  };

  const handleSetActiveCellFontColor = (color: string) => {
    const targetKeys = getTargetCellKeys();
    const resolvedColor = color || '#0A0A0A';
    setActiveLembarToolbarColor(resolvedColor);

    // 1) Jika teks di dalam sel aktif dipilih (highlight), tukar warna HANYA pada teks terpilih
    const resolved = resolveActiveCellEditableSelection();
    if (resolved && resolved.range) {
      pushUndoSnapshot();
      const restored = applyInlineStyleToRange(resolved.el, resolved.range, {
        color: resolvedColor,
      });
      if (restored) {
        savedCellSelectionRef.current = {
          cellKey: activeCellKey,
          el: resolved.el,
          range: restored.cloneRange(),
          hasHighlight: true,
        };
      }
      const nextHtml = sanitizeRichTextHtml(resolved.el.innerHTML);
      setCellStyles((prev) => ({
        ...prev,
        [activeCellKey]: {
          ...(prev[activeCellKey] || {}),
          richHtml: nextHtml,
        },
      }));
      showNotice(
        color
          ? `Warna teks (${color}) diterapkan pada teks terpilih di sel ${activeCellKey}.`
          : `Warna teks terpilih di sel ${activeCellKey} dikembalikan ke asal.`
      );
      return;
    }

    // 2) Jika kursor berada dalam sel tidak kosong tanpa highlight (sel tunggal), gunakan untuk teks baharu sahaja
    if (
      targetKeys.length === 1 &&
      resolved &&
      resolved.caretRange &&
      activeCellValue.trim().length > 0
    ) {
      pushUndoSnapshot();
      const caretAfter = insertStyledCaretSpan(resolved.el, resolved.caretRange, {
        color: resolvedColor,
      });
      if (caretAfter) {
        savedCellSelectionRef.current = {
          cellKey: activeCellKey,
          el: resolved.el,
          range: caretAfter.cloneRange(),
          hasHighlight: false,
        };
      }
      showNotice(
        'Warna ditetapkan untuk teks baharu. Pilih (highlight) teks sedia ada untuk menukar warna bahagian tertentu.'
      );
      return;
    }

    // 3) Pemilihan berbilang sel, sel kosong, atau sel formula: terapkan pada sel sasaran
    pushUndoSnapshot();
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const k of targetKeys) {
        const cur = next[k] || {};
        next[k] = {
          ...cur,
          textColor: color || undefined,
          ...(cur.richHtml
            ? {
                richHtml: stripStylePropertyFromRichHtml(cur.richHtml, 'color'),
              }
            : {}),
        };
      }
      return next;
    });
    const label = targetKeys.length > 1 ? `${targetKeys.length} sel` : `sel ${activeCellKey}`;
    showNotice(
      color
        ? `Font Color (${color}) diterapkan pada ${label}.`
        : `Font Color ${label} dikembalikan ke asal.`
    );
  };

  const handleSetActiveCellFontBgColor = (color: string) => {
    pushUndoSnapshot();
    const targetKeys = getTargetCellKeys();
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const k of targetKeys) {
        next[k] = {
          ...(next[k] || {}),
          fontBgColor: color || undefined,
        };
      }
      return next;
    });
    const label = targetKeys.length > 1 ? `${targetKeys.length} sel` : `sel ${activeCellKey}`;
    showNotice(
      color
        ? `Font Background Color (${color}) diterapkan pada ${label}.`
        : `Font Background Color ${label} dikosongkan.`
    );
  };

  const handleApplySelectiveFillColor = (req: SelectiveFillTargetRequest) => {
    pushUndoSnapshot();
    const targetKeys = getTargetCellKeys();
    setCellStyles((prev) => {
      const next = { ...prev };
      if (req.mode === 'cell') {
        for (const k of targetKeys) {
          const cur = next[k] || {};
          next[k] = {
            ...cur,
            bgColor: req.color || undefined,
          };
        }
      } else if (req.mode === 'rows') {
        for (const rId of req.selectedRows) {
          for (const col of activeColumns) {
            const k = `${col.key}${rId}`;
            const cur = next[k] || {};
            next[k] = {
              ...cur,
              bgColor: req.color || undefined,
            };
          }
        }
      } else if (req.mode === 'cols') {
        for (const colKey of req.selectedCols) {
          for (const r of rows) {
            const k = `${colKey}${r.id}`;
            const cur = next[k] || {};
            next[k] = {
              ...cur,
              bgColor: req.color || undefined,
            };
          }
        }
      }
      return next;
    });

    if (req.mode === 'rows') {
      showNotice(
        req.color
          ? `Fill Color (${req.color}) diterapkan pada Baris: ${req.selectedRows.join(', ')}.`
          : `Warna isian Baris ${req.selectedRows.join(', ')} telah dikosongkan.`
      );
    } else if (req.mode === 'cols') {
      showNotice(
        req.color
          ? `Fill Color (${req.color}) diterapkan pada Lajur: ${req.selectedCols.join(', ')}.`
          : `Warna isian Lajur ${req.selectedCols.join(', ')} telah dikosongkan.`
      );
    } else {
      const label = targetKeys.length > 1 ? `${targetKeys.length} sel` : `Sel ${activeCellKey}`;
      showNotice(
        req.color
          ? `Fill Color (${req.color}) diterapkan pada ${label}.`
          : `Warna isian ${label} telah dikosongkan.`
      );
    }
  };

  // Format active cell as RM currency or % or 2-decimal number
  const handleFormatActiveCellNumber = (mode: 'rm' | 'percent' | 'decimal') => {
    const num = parseSpreadsheetNumber(activeCellValue);
    if (num === null) {
      showNotice(`Sel ${activeCellKey} bukan nilai nombor untuk diformatkan.`);
      return;
    }
    pushUndoSnapshot();
    let formatted = '';
    if (mode === 'rm') {
      formatted = `RM ${num.toLocaleString('en-MY', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    } else if (mode === 'percent') {
      formatted = `${(num * (Math.abs(num) <= 1 ? 100 : 1)).toFixed(2)}%`;
    } else {
      formatted = num.toLocaleString('en-MY', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }
    handleCellChange(selectedCell.rowId, selectedCell.col, formatted);
    setActiveCellAlign('right');
    showNotice(`Sel ${activeCellKey} diformatkan sebagai ${formatted}.`);
  };

  // Merge / Unmerge cells horizontally starting at active cell
  const handleToggleMergeCells = () => {
    pushUndoSnapshot();
    const existingIdx = merges.findIndex(
      (m) =>
        m.startRow === selectedCell.rowId && m.startCol === selectedCell.col
    );
    if (existingIdx >= 0) {
      setMerges((prev) => prev.filter((_, idx) => idx !== existingIdx));
      showNotice(`Gabungan sel pada ${activeCellKey} telah dipisahkan.`);
      return;
    }
    const startColIdx = ALL_COLUMN_LETTERS.indexOf(selectedCell.col);
    const maxPossibleSpan = Math.max(1, columnCount - startColIdx);
    const span = Math.min(maxPossibleSpan, Math.max(2, mergeSpanInput));
    if (span <= 1) {
      showNotice('Tiada lajur di sebelah kanan untuk digabungkan.');
      return;
    }
    setMerges((prev) => [
      ...prev.filter(
        (m) =>
          !(
            m.startRow === selectedCell.rowId && m.startCol === selectedCell.col
          )
      ),
      {
        startRow: selectedCell.rowId,
        startCol: selectedCell.col,
        rowSpan: 1,
        colSpan: span,
      },
    ]);
    showNotice(
      `Sel ${activeCellKey} digabungkan merentasi ${span} lajur (Merge).`
    );
  };

  // Auto-Fit all column widths based on cell contents
  const handleAutoFitAllColumns = () => {
    const mergedStartKeys = new Set(
      merges.filter((m) => m.colSpan > 1).map((m) => `${m.startCol}${m.startRow}`)
    );
    const nextWidths: Record<string, number> = {};
    for (let cIdx = 0; cIdx < columnCount; cIdx++) {
      const colLetter = ALL_COLUMN_LETTERS[cIdx];
      let maxLen = colLetter.length + 2;
      for (const r of rows) {
        if (mergedStartKeys.has(`${colLetter}${r.id}`)) continue;
        const cached =
          r[`__cached_${colLetter}`] !== undefined
            ? String(r[`__cached_${colLetter}`])
            : undefined;
        const ev = evaluateCell(
          String(r[colLetter] ?? ''),
          rows,
          new Set(),
          cached,
          sheetSpillInfo.spillMap
        );
        const text = ev.display || String(r[colLetter] ?? '');
        const longestLine = text
          .split(/\r?\n/)
          .reduce((acc, l) => Math.max(acc, l.length), 0);
        if (longestLine > maxLen) maxLen = longestLine;
      }
      nextWidths[colLetter] = Math.min(
        380,
        Math.max(95, Math.round(maxLen * 8 + 28))
      );
    }
    setColWidths(nextWidths);
    showNotice(
      'Lebar semua lajur telah dilaraskan secara automatik (Auto-Fit) mengikut kandungan.'
    );
  };

  const handleChangeActiveColumnWidth = (nextWidthPx: number) => {
    setColWidths((prev) => ({
      ...prev,
      [selectedCell.col]: Math.max(65, Math.min(480, Math.round(nextWidthPx))),
    }));
  };

  // Column & Row border resize activation: requires Double-Click OR 3-Second Long Press on border line
  const clearBorderHoldTimer = () => {
    if (borderHoldTimerRef.current) {
      window.clearTimeout(borderHoldTimerRef.current);
      borderHoldTimerRef.current = null;
    }
  };

  const handleColumnBorderDoubleClick = (
    colKey: string,
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    e.stopPropagation();
    e.preventDefault();
    clearBorderHoldTimer();
    setUnlockedResizeTarget({ type: 'col', colKey });
    showNotice(
      `Mod laras saiz Lajur ${colKey} diaktifkan (Double-Click). Seret garisan lajur atau gunakan pelaras di atas jadual.`
    );
  };

  const handleRowBorderDoubleClick = (
    rowId: number,
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    e.stopPropagation();
    e.preventDefault();
    clearBorderHoldTimer();
    setUnlockedResizeTarget({ type: 'row', rowId });
    showNotice(
      `Mod laras saiz Baris ${rowId} diaktifkan (Double-Click). Seret garisan baris atau gunakan pelaras di atas jadual.`
    );
  };

  const handleColumnResizeStart = (
    colKey: string,
    currentWidthPx: number,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.stopPropagation();
    const targetEl = e.currentTarget;
    const pointerId = e.pointerId;
    const startX = e.clientX;

    const isAlreadyUnlocked =
      unlockedResizeTarget?.type === 'col' &&
      unlockedResizeTarget.colKey === colKey;

    if (isAlreadyUnlocked) {
      e.preventDefault();
      try {
        targetEl.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
      resizingColRef.current = {
        colKey,
        startX,
        startWidth: currentWidthPx,
      };
      setLiveLembarTableResizeBadge({
        kind: 'col',
        colKey,
        w: Math.round(currentWidthPx),
        h: Math.round(rowHeight),
      });
      return;
    }

    // Start 3-second (3000ms) long-press timer on border line
    clearBorderHoldTimer();
    borderHoldTimerRef.current = window.setTimeout(() => {
      setUnlockedResizeTarget({ type: 'col', colKey });
      try {
        targetEl.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
      resizingColRef.current = {
        colKey,
        startX,
        startWidth: currentWidthPx,
      };
      setLiveLembarTableResizeBadge({
        kind: 'col',
        colKey,
        w: Math.round(currentWidthPx),
        h: Math.round(rowHeight),
      });
      showNotice(
        `Mod laras saiz Lajur ${colKey} diaktifkan (Tekan 3 Saat). Seret garisan ke kiri/kanan untuk melaras saiz!`
      );
    }, 3000);
  };

  const handleColumnResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizingColRef.current) return;
    const { colKey, startX, startWidth } = resizingColRef.current;
    const z = Math.max(0.5, (zoomScale || 100) / 100);
    const delta = (e.clientX - startX) / z;
    const nextW = Math.max(55, Math.min(520, Math.round(startWidth + delta)));
    setColWidths((prev) => ({ ...prev, [colKey]: nextW }));
    setLiveLembarTableResizeBadge((prev) =>
      prev && prev.kind === 'col' && prev.colKey === colKey && prev.w === nextW
        ? prev
        : { kind: 'col', colKey, w: nextW, h: Math.round(rowHeight) }
    );
  };

  const handleColumnResizeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    clearBorderHoldTimer();
    setLiveLembarTableResizeBadge(null);
    if (resizingColRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      resizingColRef.current = null;
    }
  };

  const handleRowResizeStart = (
    rowId: number,
    currentHeightPx: number,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.stopPropagation();
    const targetEl = e.currentTarget;
    const pointerId = e.pointerId;
    const startY = e.clientY;

    const isAlreadyUnlocked =
      unlockedResizeTarget?.type === 'row' &&
      unlockedResizeTarget.rowId === rowId;

    if (isAlreadyUnlocked) {
      e.preventDefault();
      try {
        targetEl.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
      resizingRowRef.current = {
        rowId,
        startY,
        startHeight: currentHeightPx,
      };
      setLiveLembarTableResizeBadge({
        kind: 'row',
        rowId,
        w: Math.round(totalTableWidthPx),
        h: Math.round(currentHeightPx),
      });
      return;
    }

    // Start 3-second (3000ms) long-press timer on row border line
    clearBorderHoldTimer();
    borderHoldTimerRef.current = window.setTimeout(() => {
      setUnlockedResizeTarget({ type: 'row', rowId });
      try {
        targetEl.setPointerCapture(pointerId);
      } catch {
        // ignore
      }
      resizingRowRef.current = {
        rowId,
        startY,
        startHeight: currentHeightPx,
      };
      setLiveLembarTableResizeBadge({
        kind: 'row',
        rowId,
        w: Math.round(totalTableWidthPx),
        h: Math.round(currentHeightPx),
      });
      showNotice(
        `Mod laras saiz Baris ${rowId} diaktifkan (Tekan 3 Saat). Seret garisan ke atas/bawah untuk melaras saiz!`
      );
    }, 3000);
  };

  const handleRowResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizingRowRef.current) return;
    const { rowId, startY, startHeight } = resizingRowRef.current;
    const z = Math.max(0.5, (zoomScale || 100) / 100);
    const delta = (e.clientY - startY) / z;
    const nextH = Math.max(26, Math.min(260, Math.round(startHeight + delta)));
    setRowHeights((prev) => ({ ...prev, [rowId]: nextH }));
    setLiveLembarTableResizeBadge((prev) =>
      prev && prev.kind === 'row' && prev.rowId === rowId && prev.h === nextH
        ? prev
        : { kind: 'row', rowId, w: Math.round(totalTableWidthPx), h: nextH }
    );
  };

  const handleRowResizeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    clearBorderHoldTimer();
    setLiveLembarTableResizeBadge(null);
    if (resizingRowRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      resizingRowRef.current = null;
    }
  };

  const handleRenameSheetSubmit = (sheetIdx: number) => {
    const trimmed = renamingSheetValue.trim();
    if (trimmed) {
      setSheets((prev) =>
        prev.map((sh, i) => (i === sheetIdx ? { ...sh, name: trimmed } : sh))
      );
    }
    setRenamingSheetIdx(null);
  };

  const handleInsertTextArtPreset = (presetId: string) => {
    pushUndoSnapshot();
    const newItem: SuratTextArtItem = {
      id: `lembar-ta-${Date.now()}`,
      presetId,
      text: 'Tajuk Lembar',
      xPx: 36,
      yPx: 42,
      widthPx: 230,
      heightPx: 90,
      rotation: 0,
    };
    setTextArtItems((prev) => [...prev, newItem]);
    setSelectedTextArtId(newItem.id);
    setEditingTextArtId(newItem.id);
  };

  const handleSelectShapeFromSheet = (
    dataUrl: string,
    width: number,
    height: number
  ) => {
    pushUndoSnapshot();
    const ratio = width / Math.max(1, height);
    const w = Math.min(200, Math.max(96, Math.round(width)));
    const h = Math.round(w / Math.max(0.2, ratio));
    addAttachedImageToLembar(dataUrl, 'Ikon & Bentuk');
    void h;
    setShowShapesDialog(false);
  };

  const handleOpenDrawPadModal = () => {
    setShowDrawPadModal(true);
    window.setTimeout(() => {
      const canvas = drawPadCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (drawingDataUrl) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        img.src = drawingDataUrl;
      }
    }, 40);
  };

  const handleApplyDrawPad = () => {
    const canvas = drawPadCanvasRef.current;
    if (!canvas) return;
    pushUndoSnapshot();
    setDrawingDataUrl(canvas.toDataURL('image/png'));
    setShowDrawPadModal(false);
  };

  const handlePilihanGambarQuickAction = (
    choice: 'front' | 'back' | 'rotate' | 'resize'
  ) => {
    if (attachedImages.length === 0) {
      showNotice(
        'Tiada gambar ditemui dalam helaian ini. Sila sisipkan gambar terlebih dahulu.'
      );
      return;
    }
    const targetId =
      (selectedAttachedImgId &&
        attachedImages.find((img) => img.id === selectedAttachedImgId)?.id) ||
      (activeGimbalImgState &&
        attachedImages.find((img) => img.id === activeGimbalImgState.imageId)
          ?.id) ||
      attachedImages[attachedImages.length - 1].id;
    setSelectedAttachedImgId(targetId);
    setActiveGimbalImgState(null);
    if (choice === 'front' || choice === 'back') {
      pushUndoSnapshot();
      setAttachedImages((prev) =>
        prev.map((img) =>
          img.id === targetId ? { ...img, layerMode: choice } : img
        )
      );
    }
  };

  const handleDeleteSelectedPhotoTabItem = () => {
    closeRibbonMenus();
    pushUndoSnapshot();
    if (selectedAttachedImgId) {
      setAttachedImages((prev) => prev.filter((img) => img.id !== selectedAttachedImgId));
      setSelectedAttachedImgId(null);
      showNotice('Gambar terpilih telah dipadam.');
      return;
    }
    if (selectedShapeId) {
      setShapeItems((prev) => prev.filter((sh) => sh.id !== selectedShapeId));
      setSelectedShapeId(null);
      showNotice('Bentuk (Shape) terpilih telah dipadam.');
      return;
    }
    if (selectedTextArtId) {
      setTextArtItems((prev) => prev.filter((ta) => ta.id !== selectedTextArtId));
      setSelectedTextArtId(null);
      showNotice('TextArt terpilih telah dipadam.');
      return;
    }
    showNotice('Sila pilih gambar, bentuk atau textart dahulu untuk dipadam.');
  };

  const getActiveLembarMediaTarget = () => {
    const selTa = textArtItems.find((t) => t.id === selectedTextArtId);
    if (selTa) return { kind: 'textart' as const, item: selTa };
    const selShape = shapeItems.find((s) => s.id === selectedShapeId);
    if (selShape) return { kind: 'shape' as const, item: selShape };
    const selImg =
      (selectedAttachedImgId &&
        attachedImages.find((img) => img.id === selectedAttachedImgId)) ||
      (activeGimbalImgState &&
        attachedImages.find((img) => img.id === activeGimbalImgState.imageId)) ||
      attachedImages[attachedImages.length - 1];
    if (selImg) return { kind: 'image' as const, item: selImg };
    return null;
  };

  const handleLembarWarnaFill = (hex: string) => {
    setLembarShapeFillColor(hex);
    const target = getActiveLembarMediaTarget();
    if (!target) {
      showNotice('Sila pilih atau sisipkan Shapes, TextArt atau Gambar terlebih dahulu.');
      return;
    }
    pushUndoSnapshot();
    if (target.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((t) => (t.id === target.item.id ? { ...t, fillColor: hex } : t))
      );
    } else if (target.kind === 'shape') {
      setShapeItems((prev) =>
        prev.map((s) => (s.id === target.item.id ? { ...s, fillColor: hex } : s))
      );
    } else {
      setAttachedImages((prev) =>
        prev.map((img) =>
          img.id === target.item.id ? { ...img, fillColor: hex } : img
        )
      );
    }
  };

  const handleLembarWarnaStroke = async (hex: string) => {
    setLembarShapeStrokeColor(hex);
    const target = getActiveLembarMediaTarget();
    if (!target) {
      showNotice('Sila pilih atau sisipkan Shapes, TextArt atau Gambar terlebih dahulu.');
      return;
    }
    pushUndoSnapshot();
    if (target.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((t) => (t.id === target.item.id ? { ...t, strokeColor: hex } : t))
      );
    } else if (target.kind === 'shape') {
      setShapeItems((prev) =>
        prev.map((s) =>
          s.id === target.item.id
            ? { ...s, color: hex === 'none' ? 'transparent' : hex }
            : s
        )
      );
    } else {
      let nextUrl = target.item.dataUrl;
      if (target.item.title.startsWith('Ikon & Bentuk') && hex !== 'none') {
        nextUrl = await recolorShapeDataUrl(target.item.dataUrl, hex);
      }
      setAttachedImages((prev) =>
        prev.map((img) =>
          img.id === target.item.id
            ? { ...img, borderColor: hex, dataUrl: nextUrl }
            : img
        )
      );
    }
  };

  const handleLembarWarnaStrokeWidth = (px: number) => {
    setLembarShapeStrokeWidth(px);
    const target = getActiveLembarMediaTarget();
    if (!target) {
      showNotice('Sila pilih atau sisipkan Shapes, TextArt atau Gambar terlebih dahulu.');
      return;
    }
    pushUndoSnapshot();
    if (target.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((t) => (t.id === target.item.id ? { ...t, strokeWidth: px } : t))
      );
    } else if (target.kind === 'shape') {
      setShapeItems((prev) =>
        prev.map((s) => (s.id === target.item.id ? { ...s, strokeWidth: px } : s))
      );
    } else {
      setAttachedImages((prev) =>
        prev.map((img) =>
          img.id === target.item.id ? { ...img, borderWidth: px } : img
        )
      );
    }
  };

  const handleLembarTembusPct = (pct: number) => {
    const target = getActiveLembarMediaTarget();
    if (!target) {
      showNotice('Sila pilih atau sisipkan Shapes, TextArt atau Gambar terlebih dahulu.');
      return;
    }
    if (target.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((t) => (t.id === target.item.id ? { ...t, opacityPct: pct } : t))
      );
    } else if (target.kind === 'shape') {
      setShapeItems((prev) =>
        prev.map((s) => (s.id === target.item.id ? { ...s, opacityPct: pct } : s))
      );
    } else {
      setAttachedImages((prev) =>
        prev.map((img) =>
          img.id === target.item.id ? { ...img, opacityPct: pct } : img
        )
      );
    }
  };

  // End cell drag-selection on global pointerup & drive touch-friendly corner handle drag
  useEffect(() => {
    const hitCellAtPoint = (
      clientX: number,
      clientY: number
    ): { rowId: number; col: ColumnLetter } | null => {
      const canvasEl = sheetCanvasRef.current;
      if (!canvasEl) return null;
      const cells = Array.from(
        canvasEl.querySelectorAll<HTMLTableCellElement>(
          'td[data-cell-row][data-cell-col]'
        )
      );
      if (cells.length === 0) return null;

      for (const td of cells) {
        const r = td.getBoundingClientRect();
        if (
          clientX >= r.left &&
          clientX <= r.right &&
          clientY >= r.top &&
          clientY <= r.bottom
        ) {
          const rowId = Number(td.dataset.cellRow);
          const col = td.dataset.cellCol as ColumnLetter | undefined;
          if (rowId && col) return { rowId, col };
        }
      }

      let best: { rowId: number; col: ColumnLetter } | null = null;
      let bestDist = Infinity;
      for (const td of cells) {
        const r = td.getBoundingClientRect();
        const dx =
          clientX < r.left
            ? r.left - clientX
            : clientX > r.right
            ? clientX - r.right
            : 0;
        const dy =
          clientY < r.top
            ? r.top - clientY
            : clientY > r.bottom
            ? clientY - r.bottom
            : 0;
        const d = dx * dx + dy * dy;
        if (d < bestDist) {
          bestDist = d;
          const rowId = Number(td.dataset.cellRow);
          const col = td.dataset.cellCol as ColumnLetter | undefined;
          if (rowId && col) best = { rowId, col };
        }
      }
      return best;
    };

    const handleGlobalPointerMove = (e: PointerEvent) => {
      if (formulaTapStartRef.current) {
        const dist = Math.hypot(
          e.clientX - formulaTapStartRef.current.clientX,
          e.clientY - formulaTapStartRef.current.clientY
        );
        if (dist > formulaTapStartRef.current.maxDistance) {
          formulaTapStartRef.current.maxDistance = dist;
        }
      }

      const dragInfo = activeHandleDragRef.current;
      const refHandleDrag = formulaRefHandleDragRef.current;
      if (!dragInfo && !refHandleDrag) return;

      // Gentle auto-scroll when dragging near edges of spreadsheet viewport
      const scrollEl = gridScrollContainerRef.current;
      if (scrollEl) {
        const sr = scrollEl.getBoundingClientRect();
        const edge = 28;
        if (e.clientY > sr.bottom - edge) scrollEl.scrollTop += 16;
        else if (e.clientY < sr.top + edge + 24) scrollEl.scrollTop -= 16;
        if (e.clientX > sr.right - edge) scrollEl.scrollLeft += 18;
        else if (e.clientX < sr.left + edge + 36) scrollEl.scrollLeft -= 18;
      }

      const hit = hitCellAtPoint(e.clientX, e.clientY);
      if (!hit) return;

      if (refHandleDrag) {
        const nextRangeRef = formatCellOrRangeRef(
          refHandleDrag.fixedAnchor,
          hit
        );
        const curFormula = activeCellValueRef.current || '=';
        const { tokenStart, tokenEnd } = refHandleDrag;
        if (tokenStart >= 1 && tokenEnd <= curFormula.length) {
          const nextFormula =
            curFormula.slice(0, tokenStart) +
            nextRangeRef +
            curFormula.slice(tokenEnd);
          const nextEnd = tokenStart + nextRangeRef.length;
          refHandleDrag.tokenEnd = nextEnd;
          pointedTokenRangeRef.current = { start: tokenStart, end: nextEnd };
          if (nextFormula !== curFormula) {
            activeCellValueRef.current = nextFormula;
            handleCellChange(
              selectedCellRef.current.rowId,
              selectedCellRef.current.col,
              nextFormula
            );
            restoreFormulaInputCaret(nextEnd);
          }
        }
        return;
      }

      if (dragInfo) {
        applyRectangularCellSelection(dragInfo.fixedAnchor, hit);
      }
    };

    const handleGlobalPointerUp = () => {
      isDraggingCellsRef.current = false;
      activeHandleDragRef.current = null;
      formulaPointingDragRef.current = null;
      formulaRefHandleDragRef.current = null;
    };

    window.addEventListener('pointermove', handleGlobalPointerMove);
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerUp);
    };
  }, [activeColumns, rows]);

  // Sorted valid selected rows & columns for Multi-Row / Multi-Column Formula Calculations
  const sortedSelectedRows = useMemo(() => {
    const validIds = new Set(rows.map((r) => r.id));
    const filtered = selectedRowsForFormula.filter((id) => validIds.has(id));
    if (filtered.length === 0) return [selectedCell.rowId];
    return Array.from(new Set(filtered)).sort((a, b) => a - b);
  }, [selectedRowsForFormula, rows, selectedCell.rowId]);

  const sortedSelectedCols = useMemo(() => {
    const activeKeys = new Set(activeColumns.map((c) => c.key));
    const filtered = selectedColsForFormula.filter((k) => activeKeys.has(k));
    if (filtered.length === 0) return [selectedCell.col];
    return Array.from(new Set(filtered)).sort(
      (a, b) => ALL_COLUMN_LETTERS.indexOf(a) - ALL_COLUMN_LETTERS.indexOf(b)
    );
  }, [selectedColsForFormula, activeColumns, selectedCell.col]);

  const isMultiRangeSelected =
    sortedSelectedRows.length > 1 || sortedSelectedCols.length > 1;

  // Build spreadsheet-compatible range reference from selected rows & columns (supports contiguous and non-contiguous)
  const buildSelectedRangeFormulaRef = (
    overrideRows: number[] = sortedSelectedRows,
    overrideCols: ColumnLetter[] = sortedSelectedCols,
    excludeCellKey?: string
  ): string => {
    const rList = [...overrideRows].sort((a, b) => a - b);
    const cList = [...overrideCols].sort(
      (a, b) => ALL_COLUMN_LETTERS.indexOf(a) - ALL_COLUMN_LETTERS.indexOf(b)
    );
    if (rList.length === 0 || cList.length === 0) {
      return `${selectedCell.col}${selectedCell.rowId}`;
    }

    // If excludeCellKey is inside a single-column or single-row contiguous selection, trim it cleanly
    let effectiveRows = rList;
    let effectiveCols = cList;
    if (excludeCellKey) {
      if (
        cList.length === 1 &&
        rList.length > 1 &&
        `${cList[0]}${rList[rList.length - 1]}` === excludeCellKey
      ) {
        effectiveRows = rList.slice(0, -1);
      } else if (
        rList.length === 1 &&
        cList.length > 1 &&
        `${cList[cList.length - 1]}${rList[0]}` === excludeCellKey
      ) {
        effectiveCols = cList.slice(0, -1);
      }
    }

    const minR = effectiveRows[0];
    const maxR = effectiveRows[effectiveRows.length - 1];
    const isRowsContiguous = maxR - minR + 1 === effectiveRows.length;

    const minCIdx = ALL_COLUMN_LETTERS.indexOf(effectiveCols[0]);
    const maxCIdx = ALL_COLUMN_LETTERS.indexOf(
      effectiveCols[effectiveCols.length - 1]
    );
    const isColsContiguous = maxCIdx - minCIdx + 1 === effectiveCols.length;

    if (isRowsContiguous && isColsContiguous && !excludeCellKey) {
      const startRef = `${effectiveCols[0]}${minR}`;
      const endRef = `${effectiveCols[effectiveCols.length - 1]}${maxR}`;
      return startRef === endRef ? startRef : `${startRef}:${endRef}`;
    }

    if (
      isRowsContiguous &&
      isColsContiguous &&
      excludeCellKey &&
      !(
        effectiveRows.includes(selectedCell.rowId) &&
        effectiveCols.includes(selectedCell.col)
      )
    ) {
      const startRef = `${effectiveCols[0]}${minR}`;
      const endRef = `${effectiveCols[effectiveCols.length - 1]}${maxR}`;
      return startRef === endRef ? startRef : `${startRef}:${endRef}`;
    }

    if (isColsContiguous && !excludeCellKey) {
      const firstC = effectiveCols[0];
      const lastC = effectiveCols[effectiveCols.length - 1];
      return effectiveRows
        .map((r) => (firstC === lastC ? `${firstC}${r}` : `${firstC}${r}:${lastC}${r}`))
        .join(', ');
    }

    if (isRowsContiguous && !excludeCellKey) {
      return effectiveCols
        .map((c) => (minR === maxR ? `${c}${minR}` : `${c}${minR}:${c}${maxR}`))
        .join(', ');
    }

    const refs: string[] = [];
    for (const r of effectiveRows) {
      for (const c of effectiveCols) {
        const key = `${c}${r}`;
        if (key !== excludeCellKey) {
          refs.push(key);
        }
      }
    }
    return refs.join(', ') || `${selectedCell.col}${selectedCell.rowId}`;
  };

  // Live statistics across the currently selected Multi-Row × Multi-Column cells
  const multiSelectionStats = useMemo(() => {
    const numericVals: number[] = [];
    let nonEmptyCount = 0;

    for (const rId of sortedSelectedRows) {
      const rObj = rows.find((r) => r.id === rId);
      if (!rObj) continue;
      for (const cKey of sortedSelectedCols) {
        const raw = String(rObj[cKey] ?? '');
        const cached =
          rObj[`__cached_${cKey}`] !== undefined
            ? String(rObj[`__cached_${cKey}`])
            : undefined;
        const ev = evaluateCell(raw, rows, new Set(), cached, sheetSpillInfo.spillMap);
        if (raw.trim() !== '' || ev.display.trim() !== '') {
          nonEmptyCount++;
        }
        if (ev.numericValue !== null) {
          numericVals.push(ev.numericValue);
        }
      }
    }

    const sum = numericVals.reduce((acc, v) => acc + v, 0);
    const average = numericVals.length > 0 ? sum / numericVals.length : 0;
    const max = numericVals.length > 0 ? Math.max(...numericVals) : 0;
    const min = numericVals.length > 0 ? Math.min(...numericVals) : 0;
    const product =
      numericVals.length > 0 ? numericVals.reduce((acc, v) => acc * v, 1) : 0;

    return {
      cellCount: sortedSelectedRows.length * sortedSelectedCols.length,
      numericCount: numericVals.length,
      nonEmptyCount,
      sum,
      average,
      max,
      min,
      product,
      rangeLabel: buildSelectedRangeFormulaRef(
        sortedSelectedRows,
        sortedSelectedCols
      ),
    };
  }, [sortedSelectedRows, sortedSelectedCols, rows]);

  // Select rectangular range between two cells
  const applyRectangularCellSelection = (
    anchor: { rowId: number; col: ColumnLetter },
    target: { rowId: number; col: ColumnLetter }
  ) => {
    const minR = Math.min(anchor.rowId, target.rowId);
    const maxR = Math.max(anchor.rowId, target.rowId);
    const cIdx1 = ALL_COLUMN_LETTERS.indexOf(anchor.col);
    const cIdx2 = ALL_COLUMN_LETTERS.indexOf(target.col);
    const minC = Math.min(cIdx1, cIdx2);
    const maxC = Math.max(cIdx1, cIdx2);

    const nextRows: number[] = [];
    for (let r = minR; r <= maxR; r++) {
      nextRows.push(r);
    }
    const nextCols: ColumnLetter[] = [];
    for (let c = minC; c <= maxC; c++) {
      if (ALL_COLUMN_LETTERS[c]) {
        nextCols.push(ALL_COLUMN_LETTERS[c]);
      }
    }
    setSelectedRowsForFormula(nextRows);
    setSelectedColsForFormula(nextCols);
  };

  // Toggle or select an entire column from table header
  const handleSelectColumnHeader = (
    colKey: ColumnLetter,
    e: React.MouseEvent<HTMLTableCellElement>
  ) => {
    setIsSelectionBoxOpen(true);
    const allRowIds = rows.map((r) => r.id);
    if (e.shiftKey) {
      const idx1 = ALL_COLUMN_LETTERS.indexOf(selectedCell.col);
      const idx2 = ALL_COLUMN_LETTERS.indexOf(colKey);
      const minC = Math.min(idx1, idx2);
      const maxC = Math.max(idx1, idx2);
      const rangeCols = ALL_COLUMN_LETTERS.slice(minC, maxC + 1);
      setSelectedColsForFormula(rangeCols);
      if (selectedRowsForFormula.length <= 1) {
        setSelectedRowsForFormula(allRowIds);
      }
    } else if (e.ctrlKey || e.metaKey || isMultiSelectMode) {
      setSelectedColsForFormula((prev) =>
        prev.includes(colKey)
          ? prev.length > 1
            ? prev.filter((k) => k !== colKey)
            : prev
          : [...prev, colKey]
      );
      if (selectedRowsForFormula.length <= 1) {
        setSelectedRowsForFormula(allRowIds);
      }
    } else {
      setSelectedCell({ rowId: selectedCell.rowId, col: colKey });
      setSelectedColsForFormula([colKey]);
      setSelectedRowsForFormula(allRowIds);
    }
  };

  // Toggle or select an entire row from table row number header
  const handleSelectRowHeader = (
    rowId: number,
    e: React.MouseEvent<HTMLTableCellElement>
  ) => {
    setIsSelectionBoxOpen(true);
    const allColKeys = activeColumns.map((c) => c.key);
    if (e.shiftKey) {
      const minR = Math.min(selectedCell.rowId, rowId);
      const maxR = Math.max(selectedCell.rowId, rowId);
      const rangeRows = rows
        .map((r) => r.id)
        .filter((id) => id >= minR && id <= maxR);
      setSelectedRowsForFormula(rangeRows);
      if (selectedColsForFormula.length <= 1) {
        setSelectedColsForFormula(allColKeys);
      }
    } else if (e.ctrlKey || e.metaKey || isMultiSelectMode) {
      setSelectedRowsForFormula((prev) =>
        prev.includes(rowId)
          ? prev.length > 1
            ? prev.filter((id) => id !== rowId)
            : prev
          : [...prev, rowId]
      );
      if (selectedColsForFormula.length <= 1) {
        setSelectedColsForFormula(allColKeys);
      }
    } else {
      setSelectedCell({ rowId, col: selectedCell.col });
      setSelectedRowsForFormula([rowId]);
      setSelectedColsForFormula(allColKeys);
    }
  };

  // Select entire table (All Rows × All Columns)
  const handleSelectEntireTable = () => {
    setIsSelectionBoxOpen(true);
    setSelectedRowsForFormula(rows.map((r) => r.id));
    setSelectedColsForFormula(activeColumns.map((c) => c.key));
    showNotice(
      `Keseluruhan jadual dipilih (${rows.length} Baris × ${activeColumns.length} Lajur). Pilih formula seperti =SUM untuk mengira.`
    );
  };

  // Start dragging either Top-Left or Bottom-Right selection corner handle
  const handleSelectionCornerPointerDown = (
    corner: 'top-left' | 'bottom-right',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture error
    }
    const curRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const curCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];
    const minR = Math.min(...curRows);
    const maxR = Math.max(...curRows);
    const colIndices = curCols
      .map((c) => ALL_COLUMN_LETTERS.indexOf(c))
      .filter((i) => i >= 0);
    const minCKey =
      ALL_COLUMN_LETTERS[Math.min(...colIndices)] || selectedCell.col;
    const maxCKey =
      ALL_COLUMN_LETTERS[Math.max(...colIndices)] || selectedCell.col;

    const fixedAnchor =
      corner === 'bottom-right'
        ? { rowId: minR, col: minCKey }
        : { rowId: maxR, col: maxCKey };

    activeHandleDragRef.current = { corner, fixedAnchor };
  };

  // Formula helpers (Supports Multi-Row & Multi-Column Selection!)
  const handleInsertFormulaFunction = (
    fnName:
      | 'SUM'
      | 'AVERAGE'
      | 'MAX'
      | 'MIN'
      | 'COUNT'
      | 'COUNTA'
      | 'COUNTBLANK'
      | 'MEDIAN'
      | 'PRODUCT'
  ) => {
    pushUndoSnapshot();
    const labelMap: Record<string, string> = {
      SUM: 'JUMLAH KESELURUHAN (RM)',
      AVERAGE: 'PURATA NILAI (RM)',
      MAX: 'NILAI TERTINGGI (RM)',
      MIN: 'NILAI TERENDAH (RM)',
      COUNT: 'BILANGAN SEL BERNOMBOR',
      COUNTA: 'BILANGAN SEL BERISI',
      COUNTBLANK: 'BILANGAN SEL KOSONG',
      MEDIAN: 'NILAI TENGAH (MEDIAN)',
      PRODUCT: 'HASIL DARAB (PRODUCT)',
    };

    // If user selected multiple rows and/or multiple columns
    if (isMultiRangeSelected) {
      const isSelectedCellInsideSelection =
        sortedSelectedRows.includes(selectedCell.rowId) &&
        sortedSelectedCols.includes(selectedCell.col);

      // 1. If active cell is OUTSIDE the multi-selection, write formula directly into active cell!
      if (!isSelectedCellInsideSelection) {
        const rangeRef = buildSelectedRangeFormulaRef(
          sortedSelectedRows,
          sortedSelectedCols
        );
        const formulaStr = `=${fnName}(${rangeRef})`;
        handleCellChange(selectedCell.rowId, selectedCell.col, formulaStr);
        showNotice(
          `Formula ${formulaStr} dimasukkan ke sel aktif ${selectedCell.col}${selectedCell.rowId}.`
        );
        return;
      }

      // 2. If 1 row & multiple columns are selected (e.g. C2:D2), put result in the cell to the right (e.g. E2)
      if (sortedSelectedRows.length === 1 && sortedSelectedCols.length > 1) {
        const targetR = sortedSelectedRows[0];
        const lastSelectedCol =
          sortedSelectedCols[sortedSelectedCols.length - 1];
        const lastColIdx = ALL_COLUMN_LETTERS.indexOf(lastSelectedCol);
        const nextColLetter =
          ALL_COLUMN_LETTERS[Math.min(ALL_COLUMN_LETTERS.length - 1, lastColIdx + 1)];
        const rangeRef = buildSelectedRangeFormulaRef(
          sortedSelectedRows,
          sortedSelectedCols
        );
        const formulaStr = `=${fnName}(${rangeRef})`;

        if (lastColIdx + 1 >= columnCount) {
          setColumnCount(lastColIdx + 2);
          setCustomColInput(lastColIdx + 2);
        }
        handleCellChange(targetR, nextColLetter, formulaStr);
        setSelectedCell({ rowId: targetR, col: nextColLetter });
        showNotice(
          `Formula ${formulaStr} bagi baris #${targetR} dimasukkan ke sel ${nextColLetter}${targetR}.`
        );
        return;
      }

      // 3. Multiple rows selected (with 1 or more columns): put formula in the row immediately below the selection
      const maxSelectedRow = sortedSelectedRows[sortedSelectedRows.length - 1];
      const targetRowId = maxSelectedRow + 1;
      const lastSelectedCol = sortedSelectedCols[sortedSelectedCols.length - 1];
      const rangeRef = buildSelectedRangeFormulaRef(
        sortedSelectedRows,
        sortedSelectedCols
      );
      const formulaStr = `=${fnName}(${rangeRef})`;

      setRows((prev) => {
        const exists = prev.some((r) => r.id === targetRowId);
        const baseRows = exists
          ? prev
          : [...prev, createEmptySpreadsheetRow(targetRowId, columnCount)];
        setCustomRowInput(baseRows.length);
        return baseRows.map((row) => {
          if (row.id !== targetRowId) return row;
          const updated: SpreadsheetRow = {
            ...row,
            [lastSelectedCol]: formulaStr,
          };
          if (!isBlankSheet && lastSelectedCol !== 'A') {
            updated.A = row.A || labelMap[fnName] || fnName;
          }
          return updated;
        });
      });
      setSelectedCell({ rowId: targetRowId, col: lastSelectedCol });
      showNotice(
        `Formula Multi-Julat ${formulaStr} dimasukkan ke sel ${lastSelectedCol}${targetRowId}.`
      );
      return;
    }

    // Fallback when only 1 cell is selected: auto-detect column above or row to the left
    const targetRowId = selectedCell.rowId;
    const targetCol = selectedCell.col || 'E';
    const endRow = Math.max(1, targetRowId - 1);
    const formulaStr = `=${fnName}(${targetCol}1:${targetCol}${endRow})`;

    setRows((prev) =>
      prev.map((row) => {
        if (row.id === targetRowId) {
          if (isBlankSheet) {
            return {
              ...row,
              [targetCol]: formulaStr,
            };
          }
          return {
            ...row,
            A: row.A || labelMap[fnName] || fnName,
            B: row.B || `AUTO-${fnName}`,
            [targetCol]: formulaStr,
          };
        }
        return row;
      })
    );
    setSelectedCell({ rowId: targetRowId, col: targetCol });
    showNotice(
      `Formula ${formulaStr} dimasukkan ke sel ${targetCol}${targetRowId}.`
    );
  };

  // Batch Calculate Row-by-Row across selected Multi-Rows & Multi-Columns
  const handleCalculateEachSelectedRow = (
    fnName:
      | 'SUM'
      | 'AVERAGE'
      | 'PRODUCT'
      | 'COUNT'
      | 'COUNTA'
      | 'MAX'
      | 'MIN'
      | 'MEDIAN' = selectedBatchFn
  ) => {
    pushUndoSnapshot();
    const targetCols =
      sortedSelectedCols.length >= 1
        ? sortedSelectedCols
        : activeColumns.slice(0, Math.max(1, columnCount - 1)).map((c) => c.key);
    const targetRows =
      sortedSelectedRows.length >= 1
        ? sortedSelectedRows
        : rows.map((r) => r.id);

    const lastColKey = targetCols[targetCols.length - 1];
    const lastColIdx = ALL_COLUMN_LETTERS.indexOf(lastColKey);
    const outColIdx = Math.min(ALL_COLUMN_LETTERS.length - 1, lastColIdx + 1);
    const outColKey = ALL_COLUMN_LETTERS[outColIdx];

    if (outColIdx >= columnCount) {
      setColumnCount(outColIdx + 1);
      setCustomColInput(outColIdx + 1);
    }

    setRows((prev) =>
      prev.map((row) => {
        if (!targetRows.includes(row.id)) return row;
        const rowRangeRef = buildSelectedRangeFormulaRef([row.id], targetCols);
        const formulaStr =
          fnName === 'PRODUCT' && targetCols.length === 2
            ? `=${targetCols[0]}${row.id}*${targetCols[1]}${row.id}`
            : `=${fnName}(${rowRangeRef})`;
        const updated: SpreadsheetRow = { ...row, [outColKey]: formulaStr };
        delete updated[`__cached_${outColKey}`];
        return updated;
      })
    );

    showNotice(
      `Formula ${fnName} setiap baris (${targetRows.length} baris terpilih merentasi lajur ${targetCols.join(
        ', '
      )}) dimasukkan ke Lajur ${outColKey}.`
    );
  };

  // Batch Calculate Column-by-Column across selected Multi-Rows & Multi-Columns
  const handleCalculateEachSelectedColumn = (
    fnName:
      | 'SUM'
      | 'AVERAGE'
      | 'PRODUCT'
      | 'COUNT'
      | 'COUNTA'
      | 'MAX'
      | 'MIN'
      | 'MEDIAN' = selectedBatchFn
  ) => {
    pushUndoSnapshot();
    const targetCols =
      sortedSelectedCols.length >= 1
        ? sortedSelectedCols
        : activeColumns.map((c) => c.key);
    const targetRows =
      sortedSelectedRows.length >= 1
        ? sortedSelectedRows
        : rows.map((r) => r.id);

    const maxR = targetRows[targetRows.length - 1];
    const outRowId = maxR + 1;

    setRows((prev) => {
      const exists = prev.some((r) => r.id === outRowId);
      const baseRows = exists
        ? prev
        : [...prev, createEmptySpreadsheetRow(outRowId, columnCount)];
      setCustomRowInput(baseRows.length);

      return baseRows.map((row) => {
        if (row.id !== outRowId) return row;
        const updated: SpreadsheetRow = { ...row };
        if (!isBlankSheet && !targetCols.includes('A') && !updated.A) {
          updated.A = `JUMLAH (${fnName})`;
        }
        for (const cKey of targetCols) {
          const colRangeRef = buildSelectedRangeFormulaRef(targetRows, [cKey]);
          updated[cKey] = `=${fnName}(${colRangeRef})`;
          delete updated[`__cached_${cKey}`];
        }
        return updated;
      });
    });

    setSelectedCell({ rowId: outRowId, col: targetCols[0] });
    showNotice(
      `Formula ${fnName} setiap lajur (${targetCols.join(
        ', '
      )} bagi ${targetRows.length} baris terpilih) dimasukkan ke Baris #${outRowId}.`
    );
  };

  const handleRowMultiplyFormula = () => {
    if (sortedSelectedRows.length > 1) {
      handleCalculateEachSelectedRow('PRODUCT');
      return;
    }
    pushUndoSnapshot();
    const rId = selectedCell.rowId;
    if (sortedSelectedCols.length >= 2) {
      const c1 = sortedSelectedCols[0];
      const c2 = sortedSelectedCols[1];
      const lastIdx = ALL_COLUMN_LETTERS.indexOf(
        sortedSelectedCols[sortedSelectedCols.length - 1]
      );
      const outCol =
        ALL_COLUMN_LETTERS[Math.min(ALL_COLUMN_LETTERS.length - 1, lastIdx + 1)];
      handleCellChange(rId, outCol, `=${c1}${rId}*${c2}${rId}`);
      setSelectedCell({ rowId: rId, col: outCol });
      return;
    }
    handleCellChange(rId, 'E', `=C${rId}*D${rId}`);
    setSelectedCell({ rowId: rId, col: 'E' });
  };

  const handleInsertRoundFormula = () => {
    pushUndoSnapshot();
    const rId = selectedCell.rowId;
    const col = selectedCell.col;
    const prevCol =
      ALL_COLUMN_LETTERS[Math.max(0, ALL_COLUMN_LETTERS.indexOf(col) - 1)] ||
      'D';
    handleCellChange(rId, col, `=ROUND(${prevCol}${rId}, 2)`);
  };

  const handleInsertIfFormula = () => {
    pushUndoSnapshot();
    const rId = selectedCell.rowId;
    const col = selectedCell.col;
    const prevCol =
      ALL_COLUMN_LETTERS[Math.max(0, ALL_COLUMN_LETTERS.indexOf(col) - 1)] ||
      'D';
    handleCellChange(rId, col, `=IF(${prevCol}${rId}>0, "LULUS", "SEMAK")`);
  };

  const handleInsertExtendedToolbarFormula = (
    fnName:
      | 'COUNTBLANK'
      | 'ROUNDUP'
      | 'ROUNDDOWN'
      | 'POWER'
      | 'SQRT'
      | 'CEILING'
      | 'FLOOR'
      | 'AND'
      | 'OR'
      | 'NOT'
      | 'CONCAT'
      | 'CONCATENATE'
      | 'TEXT'
      | 'LEN'
      | 'TRIM'
      | 'REPLACE'
      | 'SUBSTITUTE'
      | 'LEFT'
      | 'RIGHT'
      | 'MID'
      | 'UPPER'
      | 'LOWER'
      | 'PROPER'
      | 'NOW'
      | 'TODAY'
      | 'DATE'
      | 'DATEDIF'
      | 'YEAR'
      | 'MONTH'
      | 'DAY'
      | 'WEEKDAY'
      | 'PMT'
      | 'PV'
      | 'NPV'
      | 'SUMIF'
      | 'COUNTIF'
      | 'VLOOKUP'
      | 'XLOOKUP'
      | 'SEQUENCE'
      | 'FILTER'
      | 'UNIQUE'
      | 'SORT'
      | 'IFERROR'
      | 'EOMONTH'
      | 'EDATE'
      | 'WORKDAY'
      | 'NETWORKDAYS'
      | 'VALUE'
      | 'ISNUMBER'
      | 'ISTEXT'
      | 'ISBLANK'
      | 'FIND'
      | 'ROW'
      | 'COLUMN'
      | 'CELL'
      | 'MOD'
  ) => {
    if (fnName === 'COUNTBLANK' && isMultiRangeSelected) {
      handleInsertFormulaFunction('COUNTBLANK');
      return;
    }

    pushUndoSnapshot();
    const curSel = editingCellRef.current || selectedCellRef.current;
    const curVal = activeCellValueRef.current || '';
    const isCurrentlyEditingFormula =
      editingCellRef.current !== null && curVal.trim().startsWith('=');

    // Zero-argument functions: NOW(), TODAY(), ROW(), COLUMN()
    if (fnName === 'NOW' || fnName === 'TODAY' || fnName === 'ROW' || fnName === 'COLUMN') {
      if (isCurrentlyEditingFormula) {
        const safeCaret = Math.max(
          1,
          Math.min(curVal.length, formulaCaretPosRef.current)
        );
        const token = `${fnName}()`;
        const nextFormula =
          curVal.slice(0, safeCaret) + token + curVal.slice(safeCaret);
        const nextCaret = safeCaret + token.length;
        handleCellChange(curSel.rowId, curSel.col, nextFormula);
        restoreFormulaInputCaret(nextCaret);
      } else {
        handleCellChange(curSel.rowId, curSel.col, `=${fnName}()`);
        setEditingCell(null);
        editingCellRef.current = null;
        setIsFormulaEditing(false);
        isFormulaEditingRef.current = false;
      }
      return;
    }

    // Enter interactive formula editing mode with caret placed inside parentheses: =FNNAME(|)
    if (!editingCellRef.current) {
      setFormulaBeforeEditValue(curVal);
    }

    let nextFormula = `=${fnName}()`;
    let nextCaretPos = fnName.length + 2; // right after '('

    if (isCurrentlyEditingFormula) {
      const safeCaret = Math.max(
        1,
        Math.min(curVal.length, formulaCaretPosRef.current)
      );
      const before = curVal.slice(0, safeCaret);
      const after = curVal.slice(safeCaret);
      if (/([=+\-*/(,:])\s*$/.test(before)) {
        const callToken = `${fnName}()`;
        nextFormula = before + callToken + after;
        nextCaretPos = before.length + fnName.length + 1;
      }
    }

    pointedTokenRangeRef.current = null;
    setEditingCell(curSel);
    editingCellRef.current = curSel;
    setIsFormulaEditing(true);
    isFormulaEditingRef.current = true;
    handleCellChange(curSel.rowId, curSel.col, nextFormula);
    restoreFormulaInputCaret(nextCaretPos);
  };

  // Quick Clear Tools
  const handleClearActiveCell = () => {
    pushUndoSnapshot();
    handleCellChange(selectedCell.rowId, selectedCell.col, '');
  };

  const handleClearActiveRow = () => {
    pushUndoSnapshot();
    setRows((prev) =>
      prev.map((r) =>
        r.id === selectedCell.rowId
          ? createEmptySpreadsheetRow(r.id, columnCount)
          : r
      )
    );
  };

  const handleDeleteActiveRow = () => {
    if (rows.length <= 1) return;
    pushUndoSnapshot();
    setRows((prev) => {
      const filtered = prev.filter((r) => r.id !== selectedCell.rowId);
      const reindexed = filtered.map((r, idx) => ({ ...r, id: idx + 1 }));
      setCustomRowInput(reindexed.length);
      return reindexed;
    });
    setSelectedCell((prev) => ({
      ...prev,
      rowId: Math.max(1, prev.rowId - 1),
    }));
    showNotice(`Baris #${selectedCell.rowId} telah dipadam.`);
  };

  const handleClearAllCells = () => {
    pushUndoSnapshot();
    setRows((prev) =>
      prev.map((r) => createEmptySpreadsheetRow(r.id, columnCount))
    );
    setMerges([]);
    setConfirmClearAll(false);
  };

  const handleAddRowBelow = () => {
    pushUndoSnapshot();
    setRows((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((r) => r.id)) + 1 : 1;
      const nextRows = [
        ...prev,
        createEmptySpreadsheetRow(nextId, columnCount),
      ];
      setCustomRowInput(nextRows.length);
      return nextRows;
    });
  };

  const handleAddColumnRight = () => {
    if (columnCount >= ALL_COLUMN_LETTERS.length) return;
    pushUndoSnapshot();
    const nextColCount = columnCount + 1;
    const newColLetter = ALL_COLUMN_LETTERS[nextColCount - 1];
    setColumnCount(nextColCount);
    setCustomColInput(nextColCount);
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        [newColLetter]: String(r[newColLetter] ?? ''),
      }))
    );
    showNotice(`Lajur baharu (${newColLetter}) telah ditambah.`);
  };

  const handleDeleteActiveColumn = () => {
    if (columnCount <= 1) return;
    pushUndoSnapshot();
    const nextColCount = columnCount - 1;
    setColumnCount(nextColCount);
    setCustomColInput(nextColCount);
    setSelectedCell((prev) => ({
      ...prev,
      col: ALL_COLUMN_LETTERS[
        Math.min(nextColCount - 1, ALL_COLUMN_LETTERS.indexOf(prev.col))
      ],
    }));
  };

  const handleSplitActiveCell = () => {
    pushUndoSnapshot();
    const existingMergeIdx = merges.findIndex(
      (m) => m.startRow === selectedCell.rowId && m.startCol === selectedCell.col
    );
    if (existingMergeIdx >= 0) {
      setMerges((prev) => prev.filter((_, idx) => idx !== existingMergeIdx));
      return;
    }
    const raw = String(activeRowObj?.[selectedCell.col] ?? '').trim();
    const parts = raw.split(/\s*[,\n;|]+\s*/).filter(Boolean);
    if (parts.length > 1) {
      const startColIdx = ALL_COLUMN_LETTERS.indexOf(selectedCell.col);
      setRows((prev) =>
        prev.map((r) => {
          if (r.id !== selectedCell.rowId) return r;
          const next = { ...r };
          parts.forEach((p, idx) => {
            const cLet = ALL_COLUMN_LETTERS[startColIdx + idx];
            if (cLet) next[cLet] = p;
          });
          return next;
        })
      );
      if (startColIdx + parts.length > columnCount) {
        setColumnCount(
          Math.min(ALL_COLUMN_LETTERS.length, startColIdx + parts.length)
        );
      }
    }
  };

  const handleSplitTableAtRow = () => {
    pushUndoSnapshot();
    setRows((prev) => {
      const idx = prev.findIndex((r) => r.id === selectedCell.rowId);
      const insertAt = idx >= 0 ? idx + 1 : prev.length;
      const blank = createEmptySpreadsheetRow(0, columnCount);
      const next = [...prev.slice(0, insertAt), blank, ...prev.slice(insertAt)].map(
        (r, i) => ({ ...r, id: i + 1 })
      );
      setCustomRowInput(next.length);
      return next;
    });
  };

  const handleMergeTableGaps = () => {
    pushUndoSnapshot();
    setRows((prev) => {
      const nonEmpty = prev.filter((r) =>
        activeColumns.some((c) => String(r[c.key] ?? '').trim() !== '')
      );
      const target = nonEmpty.length > 0 ? nonEmpty : prev.slice(0, 1);
      const reindexed = target.map((r, i) => ({ ...r, id: i + 1 }));
      setCustomRowInput(reindexed.length);
      return reindexed;
    });
  };

  // Add / Resize Table with Custom Rows & Columns
  const handleApplyCustomTableDimensions = () => {
    pushUndoSnapshot();
    const targetRows = Math.max(1, Math.min(250, Number(customRowInput) || 10));
    const targetCols = Math.max(
      1,
      Math.min(ALL_COLUMN_LETTERS.length, Number(customColInput) || 5)
    );

    setColumnCount(targetCols);
    setRows((prev) => {
      const updated: SpreadsheetRow[] = [];
      for (let i = 0; i < targetRows; i++) {
        const existing = prev[i];
        const rowObj = createEmptySpreadsheetRow(i + 1, targetCols);
        if (existing) {
          for (let c = 0; c < targetCols; c++) {
            const colLetter = ALL_COLUMN_LETTERS[c];
            rowObj[colLetter] = String(existing[colLetter] ?? '');
            if (existing[`__cached_${colLetter}`] !== undefined) {
              rowObj[`__cached_${colLetter}`] = existing[`__cached_${colLetter}`];
            }
          }
        }
        updated.push(rowObj);
      }
      return updated;
    });

    showNotice(
      `Jadual Lembar ditetapkan kepada ${targetRows} Baris × ${targetCols} Lajur (A–${
        ALL_COLUMN_LETTERS[targetCols - 1]
      }).`
    );
  };

  const handleInsertCurrentDate = () => {
    pushUndoSnapshot();
    handleCellChange(selectedCell.rowId, selectedCell.col, '09/11/2026');
  };

  const handleApplyTemplate = (key: string) => {
    const tpl = MALAYSIAN_TEMPLATES[key];
    if (!tpl) return;
    pushUndoSnapshot();
    setIsBlankSheet(false);
    setTitle(tpl.title);
    setNotes(tpl.notes);
    setColumnCount(tpl.columnCount);
    setCustomColInput(tpl.columnCount);
    setCustomRowInput(tpl.rows.length);
    const clonedRows = tpl.rows.map((r) => ({ ...r }));
    setRows(clonedRows);
    setMerges([]);
    setColWidths({});
    setSheets([
      {
        id: `sheet-${Date.now()}`,
        name: 'Helaian 1',
        rows: clonedRows,
        columnCount: tpl.columnCount,
        cellStyles: {},
        merges: [],
        colWidths: {},
      },
    ]);
    setActiveSheetIndex(0);
    setSelectedCell({ rowId: 6, col: 'E' });
    showNotice(`Templat "${tpl.title}" dimuatkan & disimpan secara automatik.`);
  };

  const buildCurrentWorkObject = (
    overrideFormat?: 'xlsx' | 'xls'
  ): SavedLembarWork => ({
    id: workId,
    type: 'lembar',
    title: title.trim() || 'Lembar Tanpa Tajuk',
    fileFormat: overrideFormat || fileFormat,
    updatedAt: `09 Nov 2026 · ${lastAutoSaveTime}`,
    rows,
    columnCount,
    notes,
    margins,
    orientation,
    paperSize,
    showGridlines,
    showPageBreaks,
    showRuler,
    cellStyles,
    merges,
    colWidths,
    rowHeights,
    rowHeight,
    wrapText,
    zoomScale,
    pageColor,
    backgroundGradient,
    backgroundImageUrl,
    backgroundTransparency,
    headerText,
    footerText,
    showPageNumber,
    attachedImages,
    textArtItems,
    shapeItems,
    macros,
    drawingDataUrl,
    isBlankSheet,
    sheets: getUpdatedSheetsList(),
    activeSheetIndex,
  });

  const handleSaveAsExcel = async (ext: 'xlsx' | 'xls') => {
    setFileFormat(ext);
    const currentWork = buildCurrentWorkObject(ext);
    onSaveToLaci(currentWork);
    await downloadLembarAsExcel(currentWork, ext);
    showNotice(
      `Fail "${currentWork.title}.${ext}" telah dimuat turun dengan warna, jadual, logo, ikon dan margin asal.`
    );
  };

  const [printModalMode, setPrintModalMode] = useState<PrintModalMode | null>(
    null
  );
  const [isSaveFormatDialogOpen, setIsSaveFormatDialogOpen] = useState(false);

  const handlePrintAsPdf = () => {
    setRibbonTab(null);
    setPrintModalMode('pdf-size-picker');
  };

  const handleOpenPratonton = () => {
    setRibbonTab(null);
    setPrintModalMode('preview');
  };

  const handleConfirmSavePdfWithSize = (
    paperSize: PaperSizeFormat,
    chosenOrientation: 'portrait' | 'landscape',
    options?: {
      showGridHeaders?: boolean;
      fitMode?: 'fit-page' | 'fit-width' | 'actual';
    }
  ) => {
    const currentWork = buildCurrentWorkObject();
    exportLembarToPdf(currentWork, paperSize, chosenOrientation, options);
    showNotice(
      `Dokumen PDF "${currentWork.title}_${paperSize.toUpperCase()}.pdf" (${paperSize.toUpperCase()} · ${
        chosenOrientation === 'portrait' ? 'Potret' : 'Landskap'
      }) telah dijana dan disimpan!`
    );
  };

  // Sub-menu state for Tab File dropdowns (Simpan, Cetak & Info)
  const [fileSubMenu, setFileSubMenu] = useState<
    'simpan' | 'cetak' | 'info' | null
  >(null);

  // Tab Insert new states: Garis Sel (Dialog 4x3) & Format Nombor
  const [showGarisSelMenu, setShowGarisSelMenu] = useState<boolean>(false);
  const [garisSelBorderColor, setGarisSelBorderColor] =
    useState<string>('#0A0A0A');
  const [garisSelBorderWidth, setGarisSelBorderWidth] =
    useState<GarisSelLineWidth>(1);
  const [garisSelBorderStyle, setGarisSelBorderStyle] =
    useState<GarisSelLineStyle>('solid');
  const [showFormatNomborMenu, setShowFormatNomborMenu] =
    useState<boolean>(false);

  // Tab Page Layout new states: Beku Sel (Freeze Panes), Zon Cetak (Print Area), Cari Ganti (Find & Replace)
  const [showBekuSelMenu, setShowBekuSelMenu] = useState<boolean>(false);
  const [freezeMode, setFreezeMode] = useState<
    'none' | 'topRow' | 'firstCol' | 'both'
  >('none');
  const [showZonCetakMenu, setShowZonCetakMenu] = useState<boolean>(false);
  const [printAreaRange, setPrintAreaRange] = useState<string>('');
  const [showCariGantiLembarMenu, setShowCariGantiLembarMenu] =
    useState<boolean>(false);
  const [lembarFindQuery, setLembarFindQuery] = useState<string>('');
  const [lembarReplaceQuery, setLembarReplaceQuery] = useState<string>('');

  // Tab Formula new states: Tinjauan (Lookup), Sisih Tapis (Sort & Filter), Buat Isian (AutoFill)
  const [showTinjauanMenu, setShowTinjauanMenu] = useState<boolean>(false);
  const [lookupFnType, setLookupFnType] = useState<
    'VLOOKUP' | 'XLOOKUP' | 'INDEX-MATCH'
  >('VLOOKUP');
  const [lookupKeyRef, setLookupKeyRef] = useState<string>('A2');
  const [lookupTableRange, setLookupTableRange] = useState<string>('A1:E10');
  const [lookupColIndex, setLookupColIndex] = useState<number>(2);
  const [lookupReturnRange, setLookupReturnRange] = useState<string>('B1:B10');

  const [showSisihTapisMenu, setShowSisihTapisMenu] = useState<boolean>(false);
  const [sortColKey, setSortColKey] = useState<ColumnLetter>('A');
  const [filterColKey, setFilterColKey] = useState<ColumnLetter>('A');
  const [filterQueryText, setFilterQueryText] = useState<string>('');

  const [showBuatIsianMenu, setShowBuatIsianMenu] = useState<boolean>(false);
  const [seriesStartNum, setSeriesStartNum] = useState<number>(1);
  const [seriesStepNum, setSeriesStepNum] = useState<number>(1);

  const ribbonContainerRef = useRef<HTMLDivElement>(null);

  const closeRibbonMenus = () => {
    if (!isWritingFocusMode) {
      setRibbonTab(null);
    }
    setFileSubMenu(null);
    setShowBgMenu(false);
    setShowLukisInsertPicker(false);
    setShowTindihFotoMenu(false);
    setShowKlasifikasiMenu(false);
    setShowFontTypeMenu(false);
    setShowFontSizeMenu(false);
    setShowFontColorMenu(false);
    setShowFontBgMenu(false);
    setShowPenomborMenu(false);
    setShowTextScalingMenu(false);
    setShowKosongkanMenu(false);
    setConfirmClearAll(false);
    setShowPageNumMenu(false);
    setShowGarisSelMenu(false);
    setShowFormatNomborMenu(false);
    setShowBekuSelMenu(false);
    setShowZonCetakMenu(false);
    setShowCariGantiLembarMenu(false);
    setShowTinjauanMenu(false);
    setShowSisihTapisMenu(false);
    setShowBuatIsianMenu(false);
    setShowWarnaMenu(false);
    setShowTembusMenu(false);
    setShowAssignMacroMenu(false);
  };

  useEffect(() => {
    if (!ribbonTab || isWritingFocusMode) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        ribbonContainerRef.current &&
        !ribbonContainerRef.current.contains(e.target as Node)
      ) {
        closeRibbonMenus();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [ribbonTab, isWritingFocusMode]);

  useEffect(() => {
    const handleSelectionHighlight = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (
        sheetCanvasRef.current &&
        sel.anchorNode &&
        sheetCanvasRef.current.contains(sel.anchorNode)
      ) {
        const anchorEl =
          sel.anchorNode.nodeType === Node.ELEMENT_NODE
            ? (sel.anchorNode as HTMLElement)
            : sel.anchorNode.parentElement;
        const editableCell = anchorEl?.closest(
          '[data-cell-input][contenteditable="true"]'
        ) as HTMLElement | null;
        if (
          editableCell &&
          editableCell.contains(range.startContainer) &&
          editableCell.contains(range.endContainer)
        ) {
          const fieldKey = editableCell.getAttribute('data-field') || '';
          const hasHighlight =
            !range.collapsed &&
            range.toString().replace(/\u200B/g, '').length > 0;
          if (fieldKey) {
            savedCellSelectionRef.current = {
              cellKey: fieldKey,
              el: editableCell,
              range: range.cloneRange(),
              hasHighlight,
            };
          }
          if (hasHighlight) {
            activateWritingHomeMode();
          }
          return;
        }
        if (!sel.isCollapsed && sel.toString().trim()) {
          activateWritingHomeMode();
        }
      }
    };
    document.addEventListener('selectionchange', handleSelectionHighlight);
    return () =>
      document.removeEventListener('selectionchange', handleSelectionHighlight);
  }, []);

  // Dual Save Flow ("Fail -> Simpan"): simultaneously saves to Laci AND downloads CSV (`lembar-${timestamp}.csv`)
  const handleDirectDualSaveLembar = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const currentWork: SavedLembarWork = {
      ...buildCurrentWorkObject(),
      updatedAt: 'Hari ini, ' + timeStr,
    };
    onSaveToLaci(currentWork);

    const timestamp = Date.now();
    const { blob, fileName } = buildLembarDownloadableCsvBlob(
      currentWork,
      timestamp
    );
    const dlRes = triggerReliableBlobDownload(blob, fileName, 15000);
    if (dlRes.ok) {
      showNotice(
        `Berjaya disimpan ke Laci & dimuat turun ke peranti (${fileName})!`
      );
    } else {
      showNotice(
        `Disimpan ke Laci, tetapi muat turun peranti gagal: ${
          dlRes.error || 'Disekat pelayar'
        }`
      );
    }
  };

  const handleExportTxt = () => {
    onSaveToLaci(buildCurrentWorkObject());
    const activeColLetters = activeColumns.map((c) => c.key);
    const lines: string[] = [];
    lines.push(
      `LEMBAR PEJABAT: ${title || 'Lembar_Tanpa_Tajuk'} (${
        sheets[activeSheetIndex]?.name || 'Helaian 1'
      })`
    );
    lines.push('='.repeat(72));
    lines.push(['#', ...activeColLetters].join('\t'));
    for (const r of rows) {
      const rowCells = [
        String(r.id),
        ...activeColLetters.map((c) => {
          const cached =
            r[`__cached_${c}`] !== undefined
              ? String(r[`__cached_${c}`])
              : undefined;
          const ev = evaluateCell(String(r[c] ?? ''), rows, new Set(), cached, sheetSpillInfo.spillMap);
          return ev.display;
        }),
      ];
      lines.push(rowCells.join('\t'));
    }
    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain',
    });
    const safeSlug = sanitizeFileName(
      title || 'lembar-pejabat',
      'lembar-pejabat'
    ).toLowerCase();
    const fileName = `lembar-${safeSlug}-${Date.now()}.txt`;
    triggerReliableBlobDownload(blob, fileName, 15000);
    showNotice(
      `Berjaya disimpan ke Laci & fail teks "${fileName}" berjaya dieksport.`
    );
  };

  // Garis Sel (9-Preset Borders, Line Weight/Style, Border Color & Range Fill Color)
  const handleApplyGarisSelBorder = (
    preset: GarisSelBorderPreset,
    opts?: { color: string; width: GarisSelLineWidth; style: GarisSelLineStyle }
  ) => {
    pushUndoSnapshot();
    const targetRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const targetCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];
    const minRow = Math.min(...targetRows);
    const maxRow = Math.max(...targetRows);
    const minColIdx = Math.min(
      ...targetCols.map((c) => ALL_COLUMN_LETTERS.indexOf(c))
    );
    const maxColIdx = Math.max(
      ...targetCols.map((c) => ALL_COLUMN_LETTERS.indexOf(c))
    );
    const color = opts?.color || garisSelBorderColor || '#0A0A0A';
    const rawW = opts?.width ?? garisSelBorderWidth;
    const style = opts?.style ?? garisSelBorderStyle;
    const effW = style === 'double' ? Math.max(3, rawW) : rawW;
    const borderCss = `${effW}px ${style} ${color}`;
    const thickBorderCss = `${Math.max(3, effW)}px ${style === 'double' ? 'double' : style} ${color}`;

    setCellStyles((prev) => {
      const next = { ...prev };
      for (const rId of targetRows) {
        for (const cKey of targetCols) {
          const key = `${cKey}${rId}`;
          const colIdx = ALL_COLUMN_LETTERS.indexOf(cKey);
          const cur = { ...(next[key] || {}) };
          if (preset === 'none') {
            delete cur.borderTop;
            delete cur.borderBottom;
            delete cur.borderLeft;
            delete cur.borderRight;
          } else if (preset === 'all') {
            cur.borderTop = borderCss;
            cur.borderBottom = borderCss;
            cur.borderLeft = borderCss;
            cur.borderRight = borderCss;
          } else if (preset === 'outer' || preset === 'outside') {
            if (rId === minRow) cur.borderTop = borderCss;
            if (rId === maxRow) cur.borderBottom = borderCss;
            if (colIdx === minColIdx) cur.borderLeft = borderCss;
            if (colIdx === maxColIdx) cur.borderRight = borderCss;
          } else if (preset === 'thickBox' || preset === 'thickOutside') {
            if (rId === minRow) cur.borderTop = thickBorderCss;
            if (rId === maxRow) cur.borderBottom = thickBorderCss;
            if (colIdx === minColIdx) cur.borderLeft = thickBorderCss;
            if (colIdx === maxColIdx) cur.borderRight = thickBorderCss;
          } else if (preset === 'top') {
            if (rId === minRow) cur.borderTop = borderCss;
          } else if (preset === 'bottom') {
            if (rId === maxRow) cur.borderBottom = borderCss;
          } else if (preset === 'left') {
            if (colIdx === minColIdx) cur.borderLeft = borderCss;
          } else if (preset === 'right') {
            if (colIdx === maxColIdx) cur.borderRight = borderCss;
          } else if (preset === 'topBottom') {
            if (rId === minRow) cur.borderTop = borderCss;
            if (rId === maxRow) cur.borderBottom = borderCss;
          } else if (preset === 'leftRight') {
            if (colIdx === minColIdx) cur.borderLeft = borderCss;
            if (colIdx === maxColIdx) cur.borderRight = borderCss;
          } else if (preset === 'insideHorizontal') {
            if (targetRows.length > 1) {
              if (rId < maxRow) cur.borderBottom = borderCss;
              if (rId > minRow) cur.borderTop = borderCss;
            } else {
              cur.borderBottom = borderCss;
            }
          } else if (preset === 'insideVertical') {
            if (targetCols.length > 1) {
              if (colIdx < maxColIdx) cur.borderRight = borderCss;
              if (colIdx > minColIdx) cur.borderLeft = borderCss;
            } else {
              cur.borderRight = borderCss;
            }
          }
          next[key] = cur;
        }
      }
      return next;
    });
    showNotice(
      `Garis Sel (${preset}) diterapkan pada julat ${multiSelectionStats.rangeLabel}.`
    );
  };

  const handleApplyGarisSelFillColor = (hex: string) => {
    pushUndoSnapshot();
    const targetRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const targetCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];
    setCellStyles((prev) => {
      const next = { ...prev };
      for (const rId of targetRows) {
        for (const cKey of targetCols) {
          const key = `${cKey}${rId}`;
          const cur = { ...(next[key] || {}) };
          if (hex) {
            cur.bgColor = hex;
          } else {
            delete cur.bgColor;
          }
          next[key] = cur;
        }
      }
      return next;
    });
    showNotice(
      hex
        ? `Warna Isian Sel (${hex}) diterapkan pada julat ${multiSelectionStats.rangeLabel}.`
        : `Warna Isian Sel pada julat ${multiSelectionStats.rangeLabel} dikosongkan.`
    );
  };

  // Format Nombor (Currency, Percentage, Decimal, Integer, Date)
  const handleApplyFormatNombor = (
    fmt: 'currency' | 'percent' | 'decimal' | 'integer' | 'date'
  ) => {
    pushUndoSnapshot();
    const targetRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const targetCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];

    setRows((prevRows) =>
      prevRows.map((r) => {
        if (!targetRows.includes(r.id)) return r;
        const updated: SpreadsheetRow = { ...r };
        for (const cKey of targetCols) {
          const raw = String(updated[cKey] ?? '').trim();
          if (!raw || raw.startsWith('=')) continue;
          const num = parseSpreadsheetNumber(raw);
          if (fmt === 'date') {
            const parsedDate = new Date(raw);
            if (!Number.isNaN(parsedDate.getTime())) {
              const dd = String(parsedDate.getDate()).padStart(2, '0');
              const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
              const yyyy = parsedDate.getFullYear();
              updated[cKey] = `${dd}/${mm}/${yyyy}`;
            } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) {
              const now = new Date();
              updated[cKey] = `${String(now.getDate()).padStart(2, '0')}/${String(
                now.getMonth() + 1
              ).padStart(2, '0')}/${now.getFullYear()}`;
            }
            continue;
          }
          if (num === null) continue;
          if (fmt === 'currency') {
            updated[cKey] = `RM ${num.toLocaleString('en-MY', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`;
          } else if (fmt === 'percent') {
            const pctVal = Math.abs(num) <= 1 && num !== 0 ? num * 100 : num;
            updated[cKey] = `${pctVal.toFixed(2)}%`;
          } else if (fmt === 'decimal') {
            updated[cKey] = num.toLocaleString('en-MY', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
          } else if (fmt === 'integer') {
            updated[cKey] = String(Math.round(num));
          }
        }
        return updated;
      })
    );
    showNotice(
      `Format Nombor (${fmt.toUpperCase()}) diterapkan pada julat ${multiSelectionStats.rangeLabel}.`
    );
  };

  // Cari Ganti (Find & Replace in Lembar)
  const handleLembarFindReplace = (mode: 'find' | 'replaceOne' | 'replaceAll') => {
    const q = lembarFindQuery.trim();
    if (!q) {
      showNotice('Sila taip teks atau nilai yang ingin dicari dalam Lembar.');
      return;
    }
    const qLower = q.toLowerCase();
    const activeColLetters = activeColumns.map((c) => c.key);

    if (mode === 'find') {
      let matches = 0;
      let firstCell: { rowId: number; col: ColumnLetter } | null = null;
      for (const r of rows) {
        for (const cKey of activeColLetters) {
          const val = String(r[cKey] ?? '');
          if (val.toLowerCase().includes(qLower)) {
            matches++;
            if (!firstCell) firstCell = { rowId: r.id, col: cKey };
          }
        }
      }
      if (firstCell) {
        setSelectedCell(firstCell);
        setSelectedRowsForFormula([firstCell.rowId]);
        setSelectedColsForFormula([firstCell.col]);
        showNotice(
          `Dijumpai ${matches} sel sepadan dengan "${q}". Melompat ke sel ${firstCell.col}${firstCell.rowId}.`
        );
      } else {
        showNotice(`Tiada sel mengandungi "${q}" dalam helaian ini.`);
      }
      return;
    }

    pushUndoSnapshot();
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, mode === 'replaceAll' ? 'gi' : 'i');
    let replacedCount = 0;

    setRows((prev) =>
      prev.map((r) => {
        const nextRow = { ...r };
        for (const cKey of activeColLetters) {
          if (mode === 'replaceOne' && replacedCount >= 1) break;
          const val = String(nextRow[cKey] ?? '');
          if (regex.test(val)) {
            nextRow[cKey] = val.replace(regex, lembarReplaceQuery);
            replacedCount++;
          }
        }
        return nextRow;
      })
    );
    showNotice(
      replacedCount > 0
        ? `Berjaya menggantikan ${replacedCount} sel daripada "${q}" kepada "${lembarReplaceQuery}".`
        : `Tiada padanan "${q}" ditemui untuk diganti.`
    );
  };

  // Tinjauan (Insert VLOOKUP, XLOOKUP, INDEX-MATCH)
  const handleInsertTinjauanFormula = () => {
    pushUndoSnapshot();
    let formulaStr = '';
    if (lookupFnType === 'VLOOKUP') {
      formulaStr = `=VLOOKUP(${lookupKeyRef.trim()},${lookupTableRange.trim()},${lookupColIndex},FALSE)`;
    } else if (lookupFnType === 'XLOOKUP') {
      const colLetter = lookupTableRange.trim().split(':')[0]?.replace(/[0-9]/g, '') || 'A';
      const endRow = lookupTableRange.trim().split(':')[1]?.replace(/[A-Z]/gi, '') || '10';
      formulaStr = `=XLOOKUP(${lookupKeyRef.trim()},${colLetter}1:${colLetter}${endRow},${lookupReturnRange.trim()})`;
    } else {
      const colLetter = lookupTableRange.trim().split(':')[0]?.replace(/[0-9]/g, '') || 'A';
      const endRow = lookupTableRange.trim().split(':')[1]?.replace(/[A-Z]/gi, '') || '10';
      formulaStr = `=INDEX(${lookupReturnRange.trim()},MATCH(${lookupKeyRef.trim()},${colLetter}1:${colLetter}${endRow},0))`;
    }
    handleCellChange(selectedCell.rowId, selectedCell.col, formulaStr);
    showNotice(
      `Formula Tinjauan ${formulaStr} dimasukkan ke sel ${activeCellKey}.`
    );
  };

  // Sisih Tapis (Sort rows by column A-Z, Z-A, Numeric Asc, Numeric Desc)
  const handleSortSheetRows = (
    direction: 'asc-text' | 'desc-text' | 'asc-num' | 'desc-num'
  ) => {
    pushUndoSnapshot();
    const col = sortColKey;
    setRows((prevRows) => {
      const nonEmptyRows = prevRows.filter((r) =>
        activeColumns.some((c) => String(r[c.key] ?? '').trim() !== '')
      );
      const emptyRows = prevRows.filter((r) =>
        activeColumns.every((c) => String(r[c.key] ?? '').trim() === '')
      );
      const sorted = [...nonEmptyRows].sort((a, b) => {
        const va = String(a[col] ?? '').trim();
        const vb = String(b[col] ?? '').trim();
        if (direction === 'asc-num' || direction === 'desc-num') {
          const na = parseSpreadsheetNumber(va) ?? 0;
          const nb = parseSpreadsheetNumber(vb) ?? 0;
          return direction === 'asc-num' ? na - nb : nb - na;
        }
        return direction === 'asc-text'
          ? va.localeCompare(vb, 'ms')
          : vb.localeCompare(va, 'ms');
      });
      return [...sorted, ...emptyRows].map((r, idx) => ({
        ...r,
        id: idx + 1,
      }));
    });
    showNotice(
      `Jadual telah disisih mengikut Lajur ${col} (${direction.toUpperCase()}).`
    );
  };

  // Buat Isian (AutoFill Down, Right, Series 1,2,3...)
  const handleBuatIsianAutoFill = (
    mode: 'down' | 'right' | 'series-down' | 'series-right'
  ) => {
    pushUndoSnapshot();
    const targetRows =
      sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
    const targetCols =
      sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];

    setRows((prevRows) => {
      const firstRowId = targetRows[0];
      const firstColKey = targetCols[0];
      const firstRowObj = prevRows.find((r) => r.id === firstRowId);
      const seedVal = String(firstRowObj?.[firstColKey] ?? '');

      return prevRows.map((r) => {
        if (!targetRows.includes(r.id)) return r;
        const rowOffset = targetRows.indexOf(r.id);
        const updated: SpreadsheetRow = { ...r };

        for (let cIdx = 0; cIdx < targetCols.length; cIdx++) {
          const cKey = targetCols[cIdx];
          if (mode === 'down') {
            const topRowObj = prevRows.find((pr) => pr.id === firstRowId);
            updated[cKey] = String(topRowObj?.[cKey] ?? seedVal);
          } else if (mode === 'right') {
            updated[cKey] = String(r[firstColKey] ?? seedVal);
          } else if (mode === 'series-down') {
            updated[cKey] = String(
              seriesStartNum + rowOffset * seriesStepNum
            );
          } else if (mode === 'series-right') {
            updated[cKey] = String(seriesStartNum + cIdx * seriesStepNum);
          }
        }
        return updated;
      });
    });

    showNotice(
      `Buat Isian (${mode.toUpperCase()}) selesai pada julat ${multiSelectionStats.rangeLabel}.`
    );
  };

  // Isi Pantas (Flash Fill / Ctrl + E)
  const handleFlashFill = () => {
    const targetCol = selectedCell.col;
    const targetColIdx = ALL_COLUMN_LETTERS.indexOf(targetCol);
    if (targetColIdx <= 0) {
      showNotice('Isi Pantas memerlukan sekurang-kurangnya satu lajur sumber di sebelah kiri.');
      return;
    }
    const sourceCol = ALL_COLUMN_LETTERS[targetColIdx - 1];
    const { updates, patternDesc } = computeFlashFillUpdates(
      rows,
      targetCol,
      sourceCol,
      isMultiRangeSelected ? sortedSelectedRows : undefined
    );
    if (updates.length === 0) {
      showNotice(
        `Isi Pantas: Taip satu contoh corak di Lajur ${targetCol} bersebelahan data Lajur ${sourceCol}, kemudian tekan Isi Pantas.`
      );
      return;
    }
    pushUndoSnapshot();
    const updateMap = new Map(updates.map((u) => [u.rowId, u.value]));
    setRows((prev) =>
      prev.map((r) =>
        updateMap.has(r.id) ? { ...r, [targetCol]: updateMap.get(r.id)! } : r
      )
    );
    showNotice(
      `Isi Pantas selesai: ${updates.length} sel diisi mengikut corak "${patternDesc}".`
    );
  };

  // Buang Duplikat (Remove Duplicates)
  const handleRemoveDuplicates = (selectedCols: ColumnLetter[], hasHeader: boolean) => {
    if (selectedCols.length === 0) return;
    pushUndoSnapshot();
    let removedCount = 0;
    setRows((prev) => {
      const head = hasHeader && prev.length > 0 ? [prev[0]] : [];
      const body = hasHeader && prev.length > 0 ? prev.slice(1) : prev;
      const seen = new Set<string>();
      const kept: SpreadsheetRow[] = [];
      for (const r of body) {
        const vals = selectedCols.map((c) => String(r[c] ?? '').trim());
        if (vals.every((v) => v === '')) {
          kept.push(r);
          continue;
        }
        const sig = vals.map((v) => v.toLowerCase()).join('\x1f');
        if (seen.has(sig)) {
          removedCount++;
        } else {
          seen.add(sig);
          kept.push(r);
        }
      }
      return [...head, ...kept].map((r, idx) => ({ ...r, id: idx + 1 }));
    });
    showNotice(
      removedCount > 0
        ? `Buang Duplikat selesai: ${removedCount} baris berganda telah dipadam.`
        : 'Tiada baris duplikat ditemui dalam lajur dipilih.'
    );
  };

  // Teks ke Lajur (Text to Columns)
  const handleTextToColumns = (delimiter: string) => {
    const startCol = selectedCell.col;
    const startColIdx = ALL_COLUMN_LETTERS.indexOf(startCol);
    if (startColIdx < 0) return;
    const targetRowIds = isMultiRangeSelected ? sortedSelectedRows : rows.map((r) => r.id);
    let maxParts = 1;
    const splitResults = new Map<number, string[]>();
    for (const r of rows) {
      if (!targetRowIds.includes(r.id)) continue;
      const raw = String(r[startCol] ?? '');
      if (!raw.trim()) continue;
      const parts =
        delimiter === ' '
          ? raw.trim().split(/\s+/)
          : raw.split(delimiter).map((p) => p.trim());
      if (parts.length > maxParts) maxParts = parts.length;
      splitResults.set(r.id, parts);
    }
    if (splitResults.size === 0 || maxParts <= 1) {
      showNotice(`Tiada pemisah "${delimiter === '\t' ? 'Tab' : delimiter}" ditemui pada Lajur ${startCol}.`);
      return;
    }
    pushUndoSnapshot();
    const neededCols = Math.min(ALL_COLUMN_LETTERS.length, startColIdx + maxParts);
    if (neededCols > columnCount) {
      setColumnCount(neededCols);
      setCustomColInput(neededCols);
    }
    setRows((prev) =>
      prev.map((r) => {
        const parts = splitResults.get(r.id);
        if (!parts) return r;
        const updated: SpreadsheetRow = { ...r };
        parts.forEach((p, idx) => {
          const destCol = ALL_COLUMN_LETTERS[startColIdx + idx];
          if (destCol) updated[destCol] = p;
        });
        return updated;
      })
    );
    showNotice(
      `Teks ke Lajur selesai: ${splitResults.size} baris dipecahkan kepada ${maxParts} lajur.`
    );
  };

  // Jadual Pivot (Create a new Pivot worksheet tab)
  const handleCreatePivotSheet = (
    pivotName: string,
    summaryRows: Array<{ group: string; result: number; count: number }>,
    groupCol: ColumnLetter,
    valueCol: ColumnLetter,
    aggFn: PivotAggFn
  ) => {
    pushUndoSnapshot();
    const synced = getUpdatedSheetsList();
    const newIndex = synced.length;
    const minRows = Math.max(15, summaryRows.length + 4);
    const pivotRows = Array.from({ length: minRows }, (_, i) =>
      createEmptySpreadsheetRow(i + 1, 8)
    );
    if (pivotRows[0]) {
      pivotRows[0].A = `Kumpulan (${groupCol})`;
      pivotRows[0].B = `${aggFn} (${valueCol})`;
      pivotRows[0].C = 'Bilangan Rekod';
    }
    summaryRows.forEach((item, idx) => {
      const r = pivotRows[idx + 1];
      if (!r) return;
      r.A = item.group;
      r.B =
        aggFn === 'COUNT'
          ? String(item.result)
          : item.result.toFixed(2);
      r.C = String(item.count);
    });
    const totalRowIdx = summaryRows.length + 1;
    if (pivotRows[totalRowIdx]) {
      pivotRows[totalRowIdx].A = 'JUMLAH BESAR';
      pivotRows[totalRowIdx].B = `=SUM(B2:B${Math.max(2, summaryRows.length + 1)})`;
      pivotRows[totalRowIdx].C = `=SUM(C2:C${Math.max(2, summaryRows.length + 1)})`;
    }
    const pivotStyles: Record<string, CellFormatting> = {
      A1: { bold: true, bgColor: '#DCFCE7', textColor: '#064E3B' },
      B1: { bold: true, bgColor: '#DCFCE7', textColor: '#064E3B', align: 'right' },
      C1: { bold: true, bgColor: '#DCFCE7', textColor: '#064E3B', align: 'right' },
      [`A${totalRowIdx + 1}`]: { bold: true, bgColor: '#F0FDF4', textColor: '#040D54' },
      [`B${totalRowIdx + 1}`]: { bold: true, bgColor: '#F0FDF4', textColor: '#064E3B', align: 'right' },
      [`C${totalRowIdx + 1}`]: { bold: true, bgColor: '#F0FDF4', textColor: '#064E3B', align: 'right' },
    };
    const newSheet: LembarSheetData = {
      id: `sheet-pivot-${Date.now()}`,
      name: pivotName,
      rows: pivotRows,
      columnCount: 8,
      cellStyles: pivotStyles,
      merges: [],
      colWidths: { A: 200, B: 140, C: 120 },
      rowHeights: {},
      attachedImages: [],
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      textArtItems: [],
      shapeItems: [],
      drawingDataUrl: undefined,
    };
    const nextSheets = [...synced, newSheet];
    setSheets(nextSheets);
    setActiveSheetIndex(newIndex);
    setRows(pivotRows);
    setColumnCount(8);
    setCustomRowInput(minRows);
    setCustomColInput(8);
    setCellStyles(pivotStyles);
    setMerges([]);
    setColWidths({ A: 200, B: 140, C: 120 });
    setRowHeights({});
    setAttachedImages([]);
    setPageColor('#FFFFFF');
    setBackgroundGradient(undefined);
    setBackgroundImageUrl(undefined);
    setBackgroundTransparency(0);
    setTextArtItems([]);
    setShapeItems([]);
    setDrawingDataUrl(undefined);
    showNotice(`Lembaran baharu "${pivotName}" berjaya dijana dengan ${summaryRows.length} kumpulan.`);
  };

  // Toggle absolute reference '$' (F4) inside formula bar or active cell input
  const handleToggleAbsoluteRefF4 = () => {
    const curSel = editingCellRef.current || selectedCellRef.current;
    const fxEl = document.querySelector('[data-fx-input="true"]') as HTMLInputElement | null;
    const cellEl = document.querySelector(
      `input[data-cell-input="${curSel.rowId}-${curSel.col}"]`
    ) as HTMLInputElement | null;
    const activeEl =
      document.activeElement === fxEl
        ? fxEl
        : document.activeElement === cellEl
        ? cellEl
        : activeFormulaInputSourceRef.current === 'fx'
        ? fxEl
        : cellEl;

    const curVal = activeEl ? activeEl.value : activeCellValueRef.current;
    const caret = activeEl?.selectionStart ?? curVal.length;
    const res = toggleAbsoluteReferenceAtCaret(curVal, caret);
    if (!res.changed) return;
    handleCellChange(curSel.rowId, curSel.col, res.nextFormula);
    const src = activeEl === fxEl ? 'fx' : 'cell';
    restoreFormulaInputCaret(res.nextCaretPos, src);
  };

  const handleInsertFunctionFromCatalog = (spec: SpreadsheetFunctionSpec) => {
    if (spec.name === 'SUM' || spec.name === 'AVERAGE' || spec.name === 'COUNT' || spec.name === 'COUNTA' || spec.name === 'MAX' || spec.name === 'MIN' || spec.name === 'MEDIAN' || spec.name === 'PRODUCT') {
      handleInsertFormulaFunction(spec.name);
      return;
    }
    if (spec.name === 'IF') {
      handleInsertIfFormula();
      return;
    }
    if (spec.name === 'ROUND') {
      handleInsertRoundFormula();
      return;
    }
    if (spec.name === 'ABS') {
      pushUndoSnapshot();
      const curSel = selectedCellRef.current;
      handleCellChange(curSel.rowId, curSel.col, '=ABS()');
      setEditingCell(curSel);
      editingCellRef.current = curSel;
      setIsFormulaEditing(true);
      isFormulaEditingRef.current = true;
      restoreFormulaInputCaret(5);
      return;
    }
    if (spec.name === 'AVERAGEIF') {
      pushUndoSnapshot();
      const curSel = selectedCellRef.current;
      handleCellChange(curSel.rowId, curSel.col, '=AVERAGEIF()');
      setEditingCell(curSel);
      editingCellRef.current = curSel;
      setIsFormulaEditing(true);
      isFormulaEditingRef.current = true;
      restoreFormulaInputCaret(11);
      return;
    }
    handleInsertExtendedToolbarFormula(
      spec.name as Parameters<typeof handleInsertExtendedToolbarFormula>[0]
    );
  };

  // Dedicated tablet/PC hardware keyboard shortcuts for Lembar (never disrupts mobile touch!)
  const lembarShortcutsRef = useRef({
    onAutoSum: () => handleInsertFormulaFunction('SUM'),
    onFlashFill: () => handleFlashFill(),
    onToggleFilter: () => {
      setRibbonTab('pagelayout');
      setShowSisihTapisMenu((v) => !v);
    },
    onFindReplace: () => {
      closeRibbonMenus();
      setShowCariGantiLembarMenu(true);
    },
    onFillDown: () => handleBuatIsianAutoFill('down'),
    onFillRight: () => handleBuatIsianAutoFill('right'),
    onEditCell: () => {
      const target = selectedCellRef.current;
      const rObj = rows.find((r) => r.id === target.rowId);
      const rawV = rObj ? String(rObj[target.col] ?? '') : '';
      setFormulaBeforeEditValue(rawV);
      setEditingCell(target);
      editingCellRef.current = target;
      setIsTypingInWorkspace(true);
      activeFormulaInputSourceRef.current = 'cell';
      const startsEq = rawV.trim().startsWith('=');
      setIsFormulaEditing(startsEq);
      isFormulaEditingRef.current = startsEq;
      if (startsEq) {
        restoreFormulaInputCaret(rawV.length, 'cell');
      }
    },
    onToggleAbsoluteRef: () => handleToggleAbsoluteRefF4(),
    onApplyBorderPreset: (preset: GarisSelBorderPreset) =>
      handleApplyGarisSelBorder(preset),
    onNotify: (msg: string) => showNotice(msg),
  });
  lembarShortcutsRef.current = {
    onAutoSum: () => handleInsertFormulaFunction('SUM'),
    onFlashFill: () => handleFlashFill(),
    onToggleFilter: () => {
      setRibbonTab('pagelayout');
      setShowSisihTapisMenu((v) => !v);
    },
    onFindReplace: () => {
      closeRibbonMenus();
      setShowCariGantiLembarMenu(true);
    },
    onFillDown: () => handleBuatIsianAutoFill('down'),
    onFillRight: () => handleBuatIsianAutoFill('right'),
    onEditCell: () => {
      const target = selectedCellRef.current;
      const rObj = rows.find((r) => r.id === target.rowId);
      const rawV = rObj ? String(rObj[target.col] ?? '') : '';
      setFormulaBeforeEditValue(rawV);
      setEditingCell(target);
      editingCellRef.current = target;
      setIsTypingInWorkspace(true);
      activeFormulaInputSourceRef.current = 'cell';
      const startsEq = rawV.trim().startsWith('=');
      setIsFormulaEditing(startsEq);
      isFormulaEditingRef.current = startsEq;
      if (startsEq) {
        restoreFormulaInputCaret(rawV.length, 'cell');
      }
    },
    onToggleAbsoluteRef: () => handleToggleAbsoluteRefF4(),
    onApplyBorderPreset: (preset: GarisSelBorderPreset) =>
      handleApplyGarisSelBorder(preset),
    onNotify: (msg: string) => showNotice(msg),
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let hasHardwareKb =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(hover: none) and (pointer: coarse)').matches;

    let borderSeq: string[] = [];
    let borderSeqTimer: number | null = null;
    const clearBorderSeq = () => {
      borderSeq = [];
      if (borderSeqTimer !== null) {
        window.clearTimeout(borderSeqTimer);
        borderSeqTimer = null;
      }
    };
    const armBorderSeqTimer = () => {
      if (borderSeqTimer !== null) window.clearTimeout(borderSeqTimer);
      borderSeqTimer = window.setTimeout(clearBorderSeq, 2500);
    };

    const ALT_HB_BORDER_MAP: Record<string, GarisSelBorderPreset> = {
      a: 'all',
      t: 'thickBox',
      p: 'top',
      b: 'bottom',
      l: 'left',
      r: 'right',
      h: 'topBottom',
      v: 'leftRight',
      m: 'outside',
      c: 'none',
      n: 'thickOutside',
    };

    const onLembarKeyDown = (e: KeyboardEvent) => {
      if (!hasHardwareKb) {
        const isChord =
          Boolean(e.code) &&
          e.code !== 'Unidentified' &&
          (e.ctrlKey || e.metaKey || e.altKey || /^F([1-9]|1[0-2])$/.test(e.key));
        if (!isChord) return;
        hasHardwareKb = true;
      }

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const targetEl = e.target instanceof HTMLElement ? e.target : null;
      const isPlainDialogInput =
        targetEl &&
        (targetEl.tagName === 'INPUT' || targetEl.tagName === 'TEXTAREA') &&
        !targetEl.hasAttribute('data-fx-input') &&
        !targetEl.hasAttribute('data-cell-input');

      // Escape cancels pending Alt+H+B border sequence
      if (e.key === 'Escape' && borderSeq.length > 0) {
        clearBorderSeq();
        return;
      }

      // Continue Alt+H -> B -> <preset> sequence (works whether Alt stays held or released)
      if (!mod && !isPlainDialogInput && borderSeq.length === 1 && borderSeq[0] === 'h') {
        if (key === 'b') {
          e.preventDefault();
          borderSeq = ['h', 'b'];
          armBorderSeqTimer();
          lembarShortcutsRef.current.onNotify(
            'Sempadan (Alt+H+B): A=All, T=Thick Box, P=Top, B=Bottom, L=Left, R=Right, H=Top+Bot, V=Left+Right, M=Outside, C=No, N=Thick Out'
          );
          return;
        }
        if (key !== 'alt' && key !== 'shift' && key !== 'control') {
          clearBorderSeq();
        }
      } else if (!mod && !isPlainDialogInput && borderSeq.length === 2 && borderSeq[0] === 'h' && borderSeq[1] === 'b') {
        const mappedPreset = ALT_HB_BORDER_MAP[key];
        if (mappedPreset) {
          e.preventDefault();
          clearBorderSeq();
          lembarShortcutsRef.current.onApplyBorderPreset(mappedPreset);
          return;
        }
        if (key !== 'alt' && key !== 'shift' && key !== 'control') {
          clearBorderSeq();
        }
      }

      // Start Alt+H sequence for Excel-style border KeyTips (Alt+H+B+*)
      if (e.altKey && !mod && !e.shiftKey && key === 'h' && !isPlainDialogInput) {
        e.preventDefault();
        borderSeq = ['h'];
        armBorderSeqTimer();
        lembarShortcutsRef.current.onNotify('Alt+H → tekan B untuk menu Sempadan (Border)');
        return;
      }

      // Ctrl + Shift + & : Outline Border
      if (
        mod &&
        !e.altKey &&
        e.shiftKey &&
        (e.key === '&' || e.code === 'Digit7') &&
        !isPlainDialogInput
      ) {
        e.preventDefault();
        lembarShortcutsRef.current.onApplyBorderPreset('outer');
        return;
      }

      // Ctrl + Shift + _ : Remove Border / Buang Outline
      if (
        mod &&
        !e.altKey &&
        e.shiftKey &&
        (e.key === '_' || e.code === 'Minus') &&
        !isPlainDialogInput
      ) {
        e.preventDefault();
        lembarShortcutsRef.current.onApplyBorderPreset('none');
        return;
      }

      // F2: Edit active cell
      if (!mod && !e.altKey && !e.shiftKey && e.key === 'F2' && !isPlainDialogInput) {
        e.preventDefault();
        lembarShortcutsRef.current.onEditCell();
        return;
      }

      // F4: Toggle $ absolute reference in formula
      if (!mod && !e.altKey && !e.shiftKey && e.key === 'F4') {
        e.preventDefault();
        lembarShortcutsRef.current.onToggleAbsoluteRef();
        return;
      }

      // Alt + = : AutoSum
      if (e.altKey && !mod && (e.key === '=' || e.code === 'Equal') && !isPlainDialogInput) {
        e.preventDefault();
        lembarShortcutsRef.current.onAutoSum();
        return;
      }

      if (!mod || e.altKey || e.shiftKey || isPlainDialogInput) return;

      // Ctrl + E : Flash Fill
      if (key === 'e') {
        e.preventDefault();
        lembarShortcutsRef.current.onFlashFill();
        return;
      }
      // Ctrl + T : Format Jadual / Sisih Tapis
      if (key === 't') {
        e.preventDefault();
        lembarShortcutsRef.current.onToggleFilter();
        return;
      }
      // Ctrl + F / Ctrl + H : Cari Ganti
      if (key === 'f' || key === 'h') {
        e.preventDefault();
        lembarShortcutsRef.current.onFindReplace();
        return;
      }
      // Ctrl + D : Fill Down
      if (key === 'd') {
        e.preventDefault();
        lembarShortcutsRef.current.onFillDown();
        return;
      }
      // Ctrl + R : Fill Right
      if (key === 'r') {
        e.preventDefault();
        lembarShortcutsRef.current.onFillRight();
      }
    };

    window.addEventListener('keydown', onLembarKeyDown);
    return () => {
      clearBorderSeq();
      window.removeEventListener('keydown', onLembarKeyDown);
    };
  }, []);

  const handleUploadExcelFile = async (file: File) => {
    const check = validatePejabatFileForContext(file, 'lembar');
    if (!check.valid) {
      showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    pushUndoSnapshot();
    const lowerName = file.name.toLowerCase();
    const isExtendedFormat =
      lowerName.endsWith('.ods') ||
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.numbers');
    const parsed = isExtendedFormat
      ? await parseExtendedLembarFile(file)
      : await parseExcelFileToRows(file);
    const newId = `lembar-${Date.now()}`;
    const resolvedMargins = parsed.margins || { ...DEFAULT_LEMBAR_MARGINS };
    const resolvedOrientation =
      parsed.orientation ||
      (parsed.columnCount > 7 ? 'landscape' : 'portrait');
    const importedWork: SavedLembarWork = {
      id: newId,
      type: 'lembar',
      title: parsed.title,
      fileFormat: parsed.format,
      updatedAt: 'Diimport',
      rows: parsed.rows,
      columnCount: parsed.columnCount,
      notes: `Diimport daripada fail ${file.name} (${parsed.sheets.length} helaian)`,
      margins: resolvedMargins,
      orientation: resolvedOrientation,
      showGridlines: true,
      showRuler: false,
      cellStyles: parsed.cellStyles,
      merges: parsed.merges,
      colWidths: parsed.colWidths,
      rowHeights: parsed.rowHeights,
      headerText: parsed.headerText || '',
      footerText: parsed.footerText || '',
      attachedImages: parsed.attachedImages || [],
      wrapText: true,
      isBlankSheet: true,
      sheets: parsed.sheets,
      activeSheetIndex: 0,
    };
    setWorkId(newId);
    setIsBlankSheet(true);
    setWrapText(true);
    setTitle(importedWork.title);
    setFileFormat(importedWork.fileFormat || 'xlsx');
    setRows(importedWork.rows);
    setColumnCount(parsed.columnCount);
    setCustomRowInput(parsed.rows.length);
    setCustomColInput(parsed.columnCount);
    setMargins(resolvedMargins);
    setOrientation(resolvedOrientation);
    setCellStyles(parsed.cellStyles);
    setMerges(parsed.merges);
    setColWidths(parsed.colWidths);
    setRowHeights(parsed.rowHeights || {});
    setHeaderText(parsed.headerText || '');
    setFooterText(parsed.footerText || '');
    setShowHeaderInput(Boolean(parsed.headerText));
    setShowFooterInput(Boolean(parsed.footerText));
    setAttachedImages(parsed.attachedImages || []);
    setSheets(parsed.sheets);
    setActiveSheetIndex(0);
    setSelectedCell({ rowId: 1, col: 'A' });
    setNotes(importedWork.notes || '');
    onSaveToLaci(importedWork);
    const ocrNote =
      'ocrSummary' in parsed && parsed.ocrSummary
        ? ` — ${parsed.ocrSummary}`
        : '';
    showNotice(
      `Fail "${file.name}" (${parsed.sheets.length} helaian, ${parsed.rows.length} baris × ${parsed.columnCount} lajur) berjaya dibuka${ocrNote}.`
    );
  };

  const processedDeviceBatchRef = useRef<File[] | null>(null);
  useEffect(() => {
    if (!initialDeviceFiles || initialDeviceFiles.length === 0) return;
    if (processedDeviceBatchRef.current === initialDeviceFiles) return;
    processedDeviceBatchRef.current = initialDeviceFiles;
    const filesToOpen = [...initialDeviceFiles];
    onClearInitialDeviceFiles?.();
    void (async () => {
      for (const f of filesToOpen) {
        const check = validatePejabatFileForContext(f, 'lembar');
        if (!check.valid) {
          showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
          notifyUnsupportedPejabatFile(f.name);
          continue;
        }
        try {
          await handleUploadExcelFile(f);
        } catch {
          showNotice(`Gagal membuka fail "${f.name}" dari peranti.`);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDeviceFiles]);

  // Start 100% from scratch when clicking "Fail > Baru" (Complete spotless reset of all cells, floating charts/images/shapes, rules, filters, scripts, macros & history)
  const handleNewBlankWorkbook = () => {
    const newId = `lembar-${Date.now()}`;
    const targetRows = 15;
    const targetCols = 16;
    const defaultMargins: PageMargins = { ...DEFAULT_LEMBAR_MARGINS };
    const completelyBlankRows = Array.from({ length: targetRows }, (_, i) =>
      createEmptySpreadsheetRow(i + 1, targetCols)
    );
    const blankSheet: LembarSheetData = {
      id: `sheet-${Date.now()}`,
      name: 'Helaian 1',
      rows: completelyBlankRows,
      columnCount: targetCols,
      cellStyles: {},
      merges: [],
      colWidths: {},
      rowHeights: {},
      margins: defaultMargins,
      orientation: 'portrait',
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      headerText: '',
      footerText: '',
      showPageNumber: false,
      attachedImages: [],
      textArtItems: [],
      shapeItems: [],
      drawingDataUrl: undefined,
      tabColor: undefined,
      hidden: false,
      protected: false,
      autoRecalcOnSelect: false,
      autoHighlightActiveRow: false,
      activeRowHighlightColor: '#FEF9C3',
      customScriptEnabled: false,
      customScriptCode: undefined,
    };

    // 1. Objek Terapung, Media & Pilihan Aktif
    setAttachedImages([]);
    setShapeItems([]);
    setTextArtItems([]);
    setDrawingDataUrl(undefined);
    setSelectedAttachedImgId(null);
    setActiveGimbalImgState(null);
    setSelectedShapeId(null);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    setEditingLembarTanda(null);
    setLiveLembarImgResizeBadge(null);
    setLiveLembarTableResizeBadge(null);
    setFocusRibbonMode(null);

    // 2. Struktur, Data Helaian, Format Bersyarat, Freeze Panes & Filter
    setWorkId(newId);
    setIsBlankSheet(true);
    setTitle('');
    setFileFormat('xlsx');
    setNotes('');
    setColumnCount(targetCols);
    setCustomRowInput(targetRows);
    setCustomColInput(targetCols);
    setRows(completelyBlankRows);
    setCellStyles({});
    setMerges([]);
    setColWidths({});
    setRowHeights({});
    setRowHeight(25);
    setWrapText(true);
    setShowRawFormulas(false);
    setMargins(defaultMargins);
    setOrientation('portrait');
    setShowGridlines(true);
    setShowRuler(false);
    setZoomScale(100);
    setPageColor('#FFFFFF');
    setBackgroundGradient(undefined);
    setBackgroundImageUrl(undefined);
    setBackgroundTransparency(0);
    setHeaderText('');
    setFooterText('');
    setShowHeaderInput(false);
    setShowFooterInput(false);
    setShowPageNumber(false);
    setConditionalRules([]);
    setFreezeMode('none');
    setFilterColKey('A');
    setFilterQueryText('');
    setPrintAreaRange('');
    setLembarFindQuery('');
    setLembarReplaceQuery('');
    setSheets([blankSheet]);
    setActiveSheetIndex(0);
    setSelectedCell({ rowId: 1, col: 'A' });
    setSelectedRowsForFormula([1]);
    setSelectedColsForFormula(['A']);
    setIsMultiSelectMode(false);
    setEditingCell(null);
    setIsFormulaEditing(false);
    setFormulaRefBoxes([]);

    // 3. Sejarah Undo/Redo, Status Bar, Skrip & Makro
    setUndoStack([]);
    setRedoStack([]);
    setMacros([]);
    setScriptHighlightRow(null);
    setScriptStatusText('');
    setAllSheetsSelected(false);
    setViewCodeModalSheetIdx(null);
    setViewCodeInitialTab('quick');
    setMoveCopyModalSheetIdx(null);
    setSheetContextMenu(null);
    setRenamingSheetIdx(null);
    setRenamingSheetValue('');
    setUnlockedResizeTarget(null);
    setSelectionCalcTick((t) => t + 1);

    const blankWork: SavedLembarWork = {
      id: newId,
      type: 'lembar',
      title: 'Lembar Tanpa Tajuk',
      fileFormat: 'xlsx',
      updatedAt: 'Baru dicipta',
      rows: completelyBlankRows,
      columnCount: targetCols,
      notes: '',
      margins: defaultMargins,
      orientation: 'portrait',
      showGridlines: true,
      showRuler: false,
      cellStyles: {},
      merges: [],
      colWidths: {},
      rowHeights: {},
      rowHeight: 25,
      wrapText: true,
      zoomScale: 100,
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      headerText: '',
      footerText: '',
      showPageNumber: false,
      attachedImages: [],
      textArtItems: [],
      shapeItems: [],
      drawingDataUrl: undefined,
      macros: [],
      conditionalRules: [],
      isBlankSheet: true,
      sheets: [blankSheet],
      activeSheetIndex: 0,
    };
    onSaveToLaci(blankWork);
    showNotice(
      'Helaian kosong Lembar 2.0 disediakan tanpa sebarang templat. Anda boleh mula menaip dari awal.'
    );
  };

  const handleExportCSV = () => {
    handleDirectDualSaveLembar();
  };

  const lastColLetter =
    activeColumns[activeColumns.length - 1]?.key || 'E';

  // Conditional formatting live column stats (duplicates & min/max for color scale)
  const conditionalStatsMap = useMemo(
    () =>
      computeConditionalStatsMap(
        rows,
        activeColumns.map((c) => c.key),
        conditionalRules,
        sheetSpillInfo.spillMap
      ),
    [rows, activeColumns, conditionalRules, sheetSpillInfo.spillMap]
  );

  // Compute live accounting totals across non-SUM rows in the last column (or Column E)
  const grandTotalNumeric = useMemo(() => {
    let sum = 0;
    const sumTargetCol = activeColumns.some((c) => c.key === 'E')
      ? 'E'
      : lastColLetter;
    for (const r of rows) {
      const rawVal = String(r[sumTargetCol] ?? '');
      if (rawVal.trim().toUpperCase().startsWith('=SUM(')) continue;
      const cached =
        r[`__cached_${sumTargetCol}`] !== undefined
          ? String(r[`__cached_${sumTargetCol}`])
          : undefined;
      const evaluated = evaluateCell(rawVal, rows, new Set(), cached, sheetSpillInfo.spillMap);
      if (evaluated.numericValue !== null) {
        sum += evaluated.numericValue;
      }
    }
    return sum;
  }, [rows, activeColumns, lastColLetter, sheetSpillInfo.spillMap]);

  // Real layout-pixel zoom factor (avoids CSS `zoom` breaking sticky headers & selection handles)
  const gridZoom = Math.max(0.5, Math.min(2, (zoomScale || 100) / 100));
  const zoomScaleRef = useRef<number>(zoomScale || 100);
  zoomScaleRef.current = zoomScale || 100;
  const scaledRowHeaderWidthPx = Math.max(24, Math.round(36 * gridZoom));
  const scaledColHeaderHeightPx = Math.max(22, Math.round(28 * gridZoom));
  const scaledDefaultFontPx = Math.max(8, Math.round(13 * gridZoom * 10) / 10);

  // Total table width in real scaled layout pixels (keeps column headers & body cells 100% locked together)
  const totalTableWidthPx = useMemo(() => {
    const colsSum = activeColumns.reduce(
      (acc, c) => acc + Math.max(28, Math.round(c.widthPx * gridZoom)),
      0
    );
    return scaledRowHeaderWidthPx + colsSum;
  }, [activeColumns, gridZoom, scaledRowHeaderWidthPx]);

  // Visible rows respecting active filter (keeps Page Breaks 100% aligned with rendered rows)
  const visibleSheetRows = useMemo(() => {
    if (!filterQueryText.trim()) return rows;
    const q = filterQueryText.trim().toLowerCase();
    return rows.filter((r) =>
      String(r[filterColKey] ?? '')
        .toLowerCase()
        .includes(q)
    );
  }, [rows, filterQueryText, filterColKey]);

  // Real-time automatic Page Break layout (updates instantly when colWidths, rowHeights, paperSize, orientation, margins, or zoom change)
  const pageBreakLayout = useMemo(() => {
    return computeLembarPageBreaks({
      columns: activeColumns.map((c) => ({ key: c.key, widthPx: c.widthPx })),
      rows: visibleSheetRows.map((r) => ({
        id: r.id,
        heightPx: rowHeights[r.id] || rowHeight,
      })),
      paperSize,
      orientation,
      margins,
      gridZoom,
      rowHeaderWidthPx: scaledRowHeaderWidthPx,
      colHeaderHeightPx: scaledColHeaderHeightPx,
    });
  }, [
    activeColumns,
    visibleSheetRows,
    rowHeights,
    rowHeight,
    paperSize,
    orientation,
    margins,
    gridZoom,
    scaledRowHeaderWidthPx,
    scaledColHeaderHeightPx,
  ]);

  // Dashed highlight rectangle for temporarily cut cells until pasted
  const cutSourceRect = useMemo(() => {
    if (!lembarClipboard || lembarClipboard.mode !== 'cut') return null;
    const colPositions = new Map<string, { left: number; width: number }>();
    let xCursor = scaledRowHeaderWidthPx;
    for (const col of activeColumns) {
      const w = Math.max(28, Math.round(col.widthPx * gridZoom));
      colPositions.set(col.key, { left: xCursor, width: w });
      xCursor += w;
    }
    const rowPositions = new Map<number, { top: number; height: number }>();
    let yCursor = scaledColHeaderHeightPx;
    for (const r of visibleSheetRows) {
      const h = Math.max(18, Math.round((rowHeights[r.id] || rowHeight) * gridZoom));
      rowPositions.set(r.id, { top: yCursor, height: h });
      yCursor += h;
    }

    let minL = Infinity;
    let minT = Infinity;
    let maxR = -Infinity;
    let maxB = -Infinity;
    for (const cKey of lembarClipboard.colKeys) {
      const cp = colPositions.get(cKey);
      if (!cp) continue;
      minL = Math.min(minL, cp.left);
      maxR = Math.max(maxR, cp.left + cp.width);
    }
    for (const rId of lembarClipboard.rowIds) {
      const rp = rowPositions.get(rId);
      if (!rp) continue;
      minT = Math.min(minT, rp.top);
      maxB = Math.max(maxB, rp.top + rp.height);
    }
    if (!Number.isFinite(minL) || !Number.isFinite(minT)) return null;
    return {
      left: minL,
      top: minT,
      width: Math.max(2, maxR - minL),
      height: Math.max(2, maxB - minT),
    };
  }, [
    lembarClipboard,
    activeColumns,
    visibleSheetRows,
    rowHeights,
    rowHeight,
    gridZoom,
    scaledRowHeaderWidthPx,
    scaledColHeaderHeightPx,
  ]);

  // Smooth 2-finger pinch-to-zoom & Ctrl+Wheel zoom on the Lembar grid container
  useEffect(() => {
    const scroller = gridScrollContainerRef.current;
    if (!scroller) return;

    let pinchActive = false;
    let pinchStartDist = 1;
    let pinchStartZoom = 100;
    let pinchWorldX = 0;
    let pinchWorldY = 0;

    const getTouchDist = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const clampGridZoomPct = (val: number) =>
      Math.max(50, Math.min(200, Math.round(val)));

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) {
        pinchActive = false;
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-lembar-img-id], [data-shape-box="true"], [data-textart-box="true"]')) {
        return;
      }
      e.preventDefault();
      const rect = scroller.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
      const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
      pinchActive = true;
      pinchStartDist = Math.max(10, getTouchDist(t1, t2));
      pinchStartZoom = zoomScaleRef.current || 100;
      const startFactor = pinchStartZoom / 100;
      pinchWorldX = (scroller.scrollLeft + midX) / startFactor;
      pinchWorldY = (scroller.scrollTop + midY) / startFactor;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!pinchActive || e.touches.length !== 2) return;
      e.preventDefault();
      const rect = scroller.getBoundingClientRect();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.max(10, getTouchDist(t1, t2));
      const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
      const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
      const nextPct = clampGridZoomPct(pinchStartZoom * (dist / pinchStartDist));
      if (nextPct !== zoomScaleRef.current) {
        zoomScaleRef.current = nextPct;
        setZoomScale(nextPct);
        const nextFactor = nextPct / 100;
        window.requestAnimationFrame(() => {
          if (gridScrollContainerRef.current) {
            gridScrollContainerRef.current.scrollLeft = Math.max(
              0,
              pinchWorldX * nextFactor - midX
            );
            gridScrollContainerRef.current.scrollTop = Math.max(
              0,
              pinchWorldY * nextFactor - midY
            );
          }
        });
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchActive = false;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const rect = scroller.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const prevPct = zoomScaleRef.current || 100;
      const factor = Math.exp(-e.deltaY * 0.004);
      const nextPct = clampGridZoomPct(prevPct * factor);
      if (nextPct !== prevPct) {
        const ratio = nextPct / prevPct;
        const nextSL = Math.max(0, (scroller.scrollLeft + cursorX) * ratio - cursorX);
        const nextST = Math.max(0, (scroller.scrollTop + cursorY) * ratio - cursorY);
        zoomScaleRef.current = nextPct;
        setZoomScale(nextPct);
        window.requestAnimationFrame(() => {
          if (gridScrollContainerRef.current) {
            gridScrollContainerRef.current.scrollLeft = nextSL;
            gridScrollContainerRef.current.scrollTop = nextST;
          }
        });
      }
    };

    scroller.addEventListener('touchstart', handleTouchStart, { passive: false });
    scroller.addEventListener('touchmove', handleTouchMove, { passive: false });
    scroller.addEventListener('touchend', handleTouchEnd, { passive: true });
    scroller.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    scroller.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      scroller.removeEventListener('touchstart', handleTouchStart);
      scroller.removeEventListener('touchmove', handleTouchMove);
      scroller.removeEventListener('touchend', handleTouchEnd);
      scroller.removeEventListener('touchcancel', handleTouchEnd);
      scroller.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // Map cellKey (e.g., "B3") to anchored images from .xlsx / .xls or user insertion
  const cellImagesMap = useMemo(() => {
    const map = new Map<string, LembarAttachedImage[]>();
    for (const img of attachedImages) {
      if (img.cellKey) {
        const list = map.get(img.cellKey) || [];
        list.push(img);
        map.set(img.cellKey, list);
      }
    }
    return map;
  }, [attachedImages]);

  // Generous right & bottom breathing room so users can scroll freely past the last column & row
  const canvasPaddingStyle: React.CSSProperties = isBlankSheet
    ? { paddingTop: 0, paddingLeft: 0, paddingRight: '44px', paddingBottom: '64px' }
    : {
        paddingLeft: `${Math.round(margins.left * 1.35)}px`,
        paddingRight: `${Math.max(44, Math.round(margins.right * 1.35))}px`,
        paddingTop: `${Math.round(margins.top * 1.25)}px`,
        paddingBottom: `${Math.max(64, Math.round(margins.bottom * 1.25))}px`,
      };

  // Recompute exact 1:1 relative bounding box of active cell or multi-cell range inside sheetCanvasRef
  useEffect(() => {
    const computeRect = () => {
      const canvasEl = sheetCanvasRef.current;
      if (!canvasEl || !isSelectionBoxOpen) {
        setSelectionBoxRect((prev) => (prev === null ? prev : null));
        return;
      }
      const targetRows =
        sortedSelectedRows.length > 0 ? sortedSelectedRows : [selectedCell.rowId];
      const targetCols =
        sortedSelectedCols.length > 0 ? sortedSelectedCols : [selectedCell.col];
      const rowSet = new Set(targetRows);
      const colSet = new Set(targetCols);

      const canvasRect = canvasEl.getBoundingClientRect();

      let minLeft = Infinity;
      let minTop = Infinity;
      let maxRight = -Infinity;
      let maxBottom = -Infinity;
      let matched = false;

      const cells = canvasEl.querySelectorAll<HTMLTableCellElement>(
        'td[data-cell-row][data-cell-col]'
      );
      cells.forEach((td) => {
        const rId = Number(td.dataset.cellRow);
        const cKey = td.dataset.cellCol as ColumnLetter | undefined;
        if (!cKey || !rowSet.has(rId) || !colSet.has(cKey)) return;
        const r = td.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return;
        matched = true;
        if (r.left < minLeft) minLeft = r.left;
        if (r.top < minTop) minTop = r.top;
        if (r.right > maxRight) maxRight = r.right;
        if (r.bottom > maxBottom) maxBottom = r.bottom;
      });

      if (!matched) {
        setSelectionBoxRect((prev) => (prev === null ? prev : null));
        return;
      }

      const nextRect = {
        left: Math.round((minLeft - canvasRect.left) * 10) / 10,
        top: Math.round((minTop - canvasRect.top) * 10) / 10,
        width: Math.max(8, Math.round((maxRight - minLeft) * 10) / 10),
        height: Math.max(8, Math.round((maxBottom - minTop) * 10) / 10),
      };
      setSelectionBoxRect((prev) =>
        prev &&
        prev.left === nextRect.left &&
        prev.top === nextRect.top &&
        prev.width === nextRect.width &&
        prev.height === nextRect.height
          ? prev
          : nextRect
      );
    };

    const rafId = window.requestAnimationFrame(computeRect);
    const ro =
      typeof ResizeObserver !== 'undefined' && sheetCanvasRef.current
        ? new ResizeObserver(computeRect)
        : null;
    if (ro && sheetCanvasRef.current) ro.observe(sheetCanvasRef.current);
    if (ro && gridScrollContainerRef.current) ro.observe(gridScrollContainerRef.current);
    window.addEventListener('resize', computeRect);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', computeRect);
    };
  }, [
    isSelectionBoxOpen,
    sortedSelectedRows,
    sortedSelectedCols,
    selectedCell,
    rows,
    columnCount,
    colWidths,
    rowHeight,
    rowHeights,
    merges,
    zoomScale,
    filterQueryText,
    activeSheetIndex,
  ]);

  const isFormulaModeActive =
    editingCell !== null &&
    isFormulaEditing &&
    activeCellValue.trim().startsWith('=');

  const activeFormulaRefs = useMemo(
    () =>
      editingCell !== null && isFormulaModeActive
        ? extractFormulaReferences(activeCellValue)
        : [],
    [editingCell, isFormulaModeActive, activeCellValue]
  );

  const activeFormulaSegments = useMemo(
    () => tokenizeFormulaForDisplay(activeCellValue, activeFormulaRefs),
    [activeCellValue, activeFormulaRefs]
  );

  const formulaAssistState = useMemo(
    () =>
      editingCell !== null && isFormulaModeActive
        ? analyzeFormulaAtCaret(activeCellValue, formulaCaretPos)
        : ({ mode: 'none' } as const),
    [editingCell, isFormulaModeActive, activeCellValue, formulaCaretPos]
  );

  const formulaAssistResetKey =
    formulaAssistState.mode === 'autocomplete'
      ? `ac:${formulaAssistState.prefix}`
      : formulaAssistState.mode === 'syntax'
      ? `syn:${formulaAssistState.fnSpec.name}`
      : 'none';

  useEffect(() => {
    setIsFormulaHelpDismissed(false);
  }, [formulaAssistResetKey]);

  const handleFormulaRefCornerPointerDown = (
    token: FormulaReferenceToken,
    corner: 'top-left' | 'bottom-right',
    e: React.PointerEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const fixedAnchor =
      corner === 'top-left'
        ? { rowId: token.maxRow, col: token.endCol }
        : { rowId: token.minRow, col: token.startCol };
    formulaRefHandleDragRef.current = {
      fixedAnchor,
      tokenStart: token.startIndex,
      tokenEnd: token.endIndex,
    };
    restoreFormulaInputCaret(token.endIndex);
  };

  // Compute live dashed highlight bounding boxes for all referenced cells/ranges ONLY when editingCell !== null
  useEffect(() => {
    if (
      editingCell === null ||
      !isFormulaModeActive ||
      activeFormulaRefs.length === 0 ||
      !sheetCanvasRef.current
    ) {
      setFormulaRefBoxes((prev) => (prev.length === 0 ? prev : []));
      return;
    }

    const computeRefBoxes = () => {
      const canvasEl = sheetCanvasRef.current;
      if (!canvasEl) return;
      const canvasRect = canvasEl.getBoundingClientRect();
      const cells = canvasEl.querySelectorAll<HTMLTableCellElement>(
        'td[data-cell-row][data-cell-col]'
      );

      const nextBoxes: Array<{
        token: FormulaReferenceToken;
        top: number;
        left: number;
        width: number;
        height: number;
      }> = [];

      activeFormulaRefs.forEach((token) => {
        let minLeft = Infinity;
        let minTop = Infinity;
        let maxRight = -Infinity;
        let maxBottom = -Infinity;
        let matched = false;

        cells.forEach((td) => {
          const rId = Number(td.dataset.cellRow);
          const cKey = td.dataset.cellCol as ColumnLetter | undefined;
          if (!cKey) return;
          const cIdx = ALL_COLUMN_LETTERS.indexOf(cKey);
          if (cIdx < 0) return;
          if (
            rId < token.minRow ||
            rId > token.maxRow ||
            cIdx < token.minColIdx ||
            cIdx > token.maxColIdx
          ) {
            return;
          }
          const r = td.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) return;
          matched = true;
          if (r.left < minLeft) minLeft = r.left;
          if (r.top < minTop) minTop = r.top;
          if (r.right > maxRight) maxRight = r.right;
          if (r.bottom > maxBottom) maxBottom = r.bottom;
        });

        if (matched) {
          nextBoxes.push({
            token,
            left: Math.round((minLeft - canvasRect.left) * 10) / 10,
            top: Math.round((minTop - canvasRect.top) * 10) / 10,
            width: Math.max(8, Math.round((maxRight - minLeft) * 10) / 10),
            height: Math.max(8, Math.round((maxBottom - minTop) * 10) / 10),
          });
        }
      });

      setFormulaRefBoxes((prev) => {
        if (
          prev.length === nextBoxes.length &&
          prev.every(
            (b, idx) =>
              b.left === nextBoxes[idx].left &&
              b.top === nextBoxes[idx].top &&
              b.width === nextBoxes[idx].width &&
              b.height === nextBoxes[idx].height &&
              b.token.startIndex === nextBoxes[idx].token.startIndex &&
              b.token.endIndex === nextBoxes[idx].token.endIndex &&
              b.token.rawText === nextBoxes[idx].token.rawText
          )
        ) {
          return prev;
        }
        return nextBoxes;
      });
    };

    const rafId = window.requestAnimationFrame(computeRefBoxes);
    const ro =
      typeof ResizeObserver !== 'undefined' && sheetCanvasRef.current
        ? new ResizeObserver(computeRefBoxes)
        : null;
    if (ro && sheetCanvasRef.current) ro.observe(sheetCanvasRef.current);
    if (ro && gridScrollContainerRef.current) ro.observe(gridScrollContainerRef.current);
    window.addEventListener('resize', computeRefBoxes);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', computeRefBoxes);
    };
  }, [
    isFormulaModeActive,
    activeFormulaRefs,
    rows,
    columnCount,
    colWidths,
    rowHeight,
    rowHeights,
    merges,
    zoomScale,
    filterQueryText,
    activeSheetIndex,
  ]);

  return (
    <div
      style={{
        paddingBottom:
          mobileKeyboardBottomPx > 0
            ? `${mobileKeyboardBottomPx}px`
            : 'env(safe-area-inset-bottom, 0px)',
      }}
      className="flex-1 min-h-0 flex flex-col h-full transition-[padding-bottom] duration-150"
    >
      {/* LEMBAR 2.0 WINDOW CONTAINER (Grid lebih luas di atas — Bar Formula kini di dok bawah) */}
      <div className="flex-1 min-h-0 w-full flex flex-col mx-auto transition-all rounded-[24px] overflow-hidden border border-emerald-200 bg-white/95 backdrop-blur-md shadow-[0_14px_34px_rgba(4,13,84,0.12)]">
        {/* Spreadsheet Grid Container — 4-Way Free Scrollable Container (overflow: auto + pinch-to-zoom) */}
        <div
          ref={gridScrollContainerRef}
          style={{ touchAction: 'pan-x pan-y' }}
          className="flex-1 min-h-0 overflow-auto overscroll-contain bg-white relative"
        >
        <div
          style={canvasPaddingStyle}
          className="inline-block min-w-full"
        >
          <div
            ref={sheetCanvasRef}
            style={{
              width: `${totalTableWidthPx}px`,
            }}
            className="relative overflow-visible bg-white border border-emerald-300 shadow-md inline-block"
          >
            {/* Dedicated Sheet Page Background Layer (Supports Solid, Gradient, Image & Adjust Transparency) */}
            <div
              aria-hidden="true"
              style={{
                backgroundColor: pageColor || '#FFFFFF',
                backgroundImage: backgroundGradient
                  ? backgroundGradient
                  : backgroundImageUrl
                  ? `url(${backgroundImageUrl})`
                  : undefined,
                backgroundSize: backgroundImageUrl ? 'contain' : 'cover',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                opacity: Math.max(
                  0.1,
                  1 - (backgroundTransparency ?? 0) / 100
                ),
              }}
              className="absolute inset-0 pointer-events-none z-0"
            />

            <div className="relative z-10">
              <table
                style={{
                  width: `${totalTableWidthPx}px`,
                  tableLayout: 'fixed',
                  fontSize: `${scaledDefaultFontPx}px`,
                }}
                className="border-collapse text-left"
              >
                <thead>
                  <tr
                    style={{ height: `${scaledColHeaderHeightPx}px` }}
                    className="text-white"
                  >
                    <th
                      onClick={handleSelectEntireTable}
                      title="Klik untuk pilih keseluruhan jadual (Semua Baris & Semua Lajur)"
                      style={{
                        width: `${scaledRowHeaderWidthPx}px`,
                        minWidth: `${scaledRowHeaderWidthPx}px`,
                        maxWidth: `${scaledRowHeaderWidthPx}px`,
                        height: `${scaledColHeaderHeightPx}px`,
                        fontSize: `${Math.max(9, Math.round(11 * gridZoom))}px`,
                        position: 'sticky',
                        top: 0,
                        left: 0,
                        zIndex: 25,
                        backgroundColor: '#064e3b',
                        color: '#ffffff',
                        borderColor: '#047857',
                      }}
                      className="py-1 px-1 text-center font-mono font-bold bg-[#064E3B] border-r border-b border-emerald-700 select-none cursor-pointer hover:bg-[#04392B]"
                    >
                      #
                    </th>
                    {activeColumns.map((col) => {
                      const scaledColW = Math.max(28, Math.round(col.widthPx * gridZoom));
                      const isColSelected =
                        selectedCell.col === col.key ||
                        sortedSelectedCols.includes(col.key);
                      const isColUnlocked =
                        unlockedResizeTarget?.type === 'col' &&
                        unlockedResizeTarget.colKey === col.key;
                      const isFrozenFirstColHeader =
                        col.key === 'A' &&
                        (freezeMode === 'firstCol' || freezeMode === 'both');
                      return (
                        <th
                          key={col.key}
                          onClick={(e) => {
                            handleSelectColumnHeader(col.key, e);
                            const now = Date.now();
                            const key = `col-${col.key}`;
                            if (
                              lastHeaderTapRef.current &&
                              lastHeaderTapRef.current.key === key &&
                              now - lastHeaderTapRef.current.time < 320
                            ) {
                              lastHeaderTapRef.current = null;
                              setUnlockedResizeTarget({ type: 'col', colKey: col.key });
                            } else {
                              lastHeaderTapRef.current = { key, time: now };
                            }
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            setUnlockedResizeTarget({ type: 'col', colKey: col.key });
                          }}
                          title={`Klik pilih Lajur ${col.key} · Double tap untuk laras saiz (${col.widthPx}px)`}
                          style={{
                            minWidth: `${scaledColW}px`,
                            width: `${scaledColW}px`,
                            maxWidth: `${scaledColW}px`,
                            height: `${scaledColHeaderHeightPx}px`,
                            position: 'sticky',
                            top: 0,
                            ...(isFrozenFirstColHeader
                              ? { left: `${scaledRowHeaderWidthPx}px`, zIndex: 22 }
                              : { zIndex: 15 }),
                            ...(isColSelected
                              ? {
                                  background: '#0b1d3a',
                                  backgroundColor: '#0b1d3a',
                                  color: '#ffffff',
                                  borderColor: '#10b981',
                                  borderBottom: '2px solid #93c5fd',
                                }
                              : {
                                  background:
                                    'linear-gradient(180deg, #064e3b 0%, #0f6b33 55%, #179448 100%)',
                                  backgroundColor: '#0f6b33',
                                  color: '#ffffff',
                                  borderColor: '#047857',
                                }),
                          }}
                          className={`py-1 px-1.5 border-r select-none cursor-pointer transition-colors ${
                            isColSelected
                              ? 'bg-[#0B1D3A] text-white border-emerald-500 border-b-2 border-b-[#93C5FD] underline'
                              : 'border-b border-emerald-700 bg-gradient-to-b from-[#064E3B] via-[#0F6B33] to-[#179448] hover:from-[#04392B] hover:to-[#0F6B33]'
                          } ${isBlankSheet ? 'text-center font-mono' : ''}`}
                        >
                          <div
                            className="text-xs font-bold tracking-tight truncate"
                            style={{ color: '#ffffff' }}
                          >
                            {col.label}
                          </div>
                          {col.subLabel && (
                            <div
                              className="text-[10px] font-normal font-mono truncate"
                              style={{ color: '#dcfce7' }}
                            >
                              {col.subLabel}
                            </div>
                          )}
                          {/* Column Width Resize Border Line (Double-Click or Hold 3 Seconds) */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            onDoubleClick={(e) =>
                              handleColumnBorderDoubleClick(col.key, e)
                            }
                            onPointerDown={(e) =>
                              handleColumnResizeStart(col.key, col.widthPx, e)
                            }
                            onPointerMove={handleColumnResizeMove}
                            onPointerUp={handleColumnResizeEnd}
                            onPointerCancel={handleColumnResizeEnd}
                            title={`Double-click atau tekan 3 saat pada garisan ini untuk ubah lebar Lajur ${col.key} (${col.widthPx}px)`}
                            className={`absolute top-0 right-0 bottom-0 w-3 cursor-col-resize z-20 transition-colors ${
                              isColUnlocked
                                ? 'bg-amber-400/90'
                                : 'hover:bg-white/40'
                            }`}
                          />
                          {liveLembarTableResizeBadge?.kind === 'col' &&
                            liveLembarTableResizeBadge.colKey === col.key && (
                              <div className="absolute -bottom-7 right-0 bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]">
                                {liveLembarTableResizeBadge.w} × {liveLembarTableResizeBadge.h} px
                              </div>
                            )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody
                  className={
                    showGridlines ? 'divide-y divide-neutral-300' : ''
                  }
                >
                  {rows
                    .filter((r) => {
                      if (!filterQueryText.trim()) return true;
                      const cellText = String(r[filterColKey] ?? '').toLowerCase();
                      return cellText.includes(filterQueryText.trim().toLowerCase());
                    })
                    .map((row) => {
                    const isRowSelected =
                      selectedCell.rowId === row.id ||
                      sortedSelectedRows.includes(row.id);
                    const currentRowHeight = rowHeights[row.id] || rowHeight;
                    const scaledRowH = Math.max(18, Math.round(currentRowHeight * gridZoom));
                    const isRowUnlocked =
                      unlockedResizeTarget?.type === 'row' &&
                      unlockedResizeTarget.rowId === row.id;
                    const isSummaryRow =
                      !isBlankSheet &&
                      (String(row.E ?? '').trim().toUpperCase().startsWith('=SUM(') ||
                        String(row.A ?? '').toUpperCase().includes('JUMLAH'));
                    const isFrozenTopRow =
                      row.id === 1 &&
                      (freezeMode === 'topRow' || freezeMode === 'both');

                    return (
                      <tr
                        key={row.id}
                        style={{
                          minHeight: `${scaledRowH}px`,
                          height: `${scaledRowH}px`,
                          ...(isFrozenTopRow
                            ? { position: 'sticky', top: `${scaledColHeaderHeightPx}px`, zIndex: 14 }
                            : {}),
                        }}
                        className={`transition-colors ${
                          isFrozenTopRow
                            ? 'bg-[#ECFDF5] border-b-2 border-[#179448]'
                            : isSummaryRow
                            ? 'bg-emerald-50/70 font-bold'
                            : isRowSelected
                            ? 'bg-blue-50/35'
                            : 'bg-transparent hover:bg-emerald-50/30'
                        }`}
                      >
                      <td
                        onClick={(e) => {
                          handleSelectRowHeader(row.id, e);
                          const now = Date.now();
                          const key = `row-${row.id}`;
                          if (
                            lastHeaderTapRef.current &&
                            lastHeaderTapRef.current.key === key &&
                            now - lastHeaderTapRef.current.time < 320
                          ) {
                            lastHeaderTapRef.current = null;
                            setUnlockedResizeTarget({ type: 'row', rowId: row.id });
                          } else {
                            lastHeaderTapRef.current = { key, time: now };
                          }
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setUnlockedResizeTarget({ type: 'row', rowId: row.id });
                        }}
                        title={`Klik pilih Baris #${row.id} · Double tap untuk laras saiz (${currentRowHeight}px)`}
                        style={{
                          width: `${scaledRowHeaderWidthPx}px`,
                          minWidth: `${scaledRowHeaderWidthPx}px`,
                          maxWidth: `${scaledRowHeaderWidthPx}px`,
                          height: `${scaledRowH}px`,
                          fontSize: `${Math.max(9, Math.round(11 * gridZoom))}px`,
                          position: 'sticky',
                          left: 0,
                          zIndex: isFrozenTopRow ? 18 : 12,
                          ...(isRowSelected
                            ? {
                                backgroundColor: '#0b1d3a',
                                color: '#ffffff',
                                borderRight: '2px solid #93c5fd',
                              }
                            : {
                                backgroundColor: '#ecfdf5',
                                color: '#0f6b33',
                                borderColor: '#a7f3d0',
                              }),
                        }}
                        className={`py-0.5 px-1 text-center font-mono font-bold border-r select-none cursor-pointer transition-colors ${
                          isRowSelected
                            ? 'bg-[#0B1D3A] text-white border-r-2 border-r-[#93C5FD]'
                            : 'bg-[#ECFDF5] text-[#0F6B33] border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {row.id}
                        {/* Row Height Resize Border Line (Double-Click or Hold 3 Seconds) */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) =>
                            handleRowBorderDoubleClick(row.id, e)
                          }
                          onPointerDown={(e) =>
                            handleRowResizeStart(row.id, currentRowHeight, e)
                          }
                          onPointerMove={handleRowResizeMove}
                          onPointerUp={handleRowResizeEnd}
                          onPointerCancel={handleRowResizeEnd}
                          title={`Double-click atau tekan 3 saat pada garisan ini untuk ubah tinggi Baris ${row.id} (${currentRowHeight}px)`}
                            className={`absolute left-0 right-0 bottom-0 h-2.5 cursor-row-resize z-20 transition-colors ${
                            isRowUnlocked
                              ? 'bg-amber-400/90'
                              : 'hover:bg-[#179448]/40'
                          }`}
                        />
                        {liveLembarTableResizeBadge?.kind === 'row' &&
                          liveLembarTableResizeBadge.rowId === row.id && (
                            <div className="absolute left-10 -bottom-3 bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]">
                              {liveLembarTableResizeBadge.w} × {liveLembarTableResizeBadge.h} px
                            </div>
                          )}
                      </td>

                      {activeColumns.map((col) => {
                        const cellKey = `${col.key}${row.id}`;
                        // Skip rendering if this cell is covered by an earlier merged cell's colSpan/rowSpan
                        if (mergeMap.coveredSet.has(cellKey)) {
                          return null;
                        }

                        const mergeSpan = mergeMap.startMap.get(cellKey);
                        const isCellActive =
                          selectedCell.rowId === row.id &&
                          selectedCell.col === col.key;
                        const isThisCellEditing =
                          editingCell !== null &&
                          editingCell.rowId === row.id &&
                          editingCell.col === col.key;
                        const isCellInMultiSelection =
                          sortedSelectedRows.includes(row.id) &&
                          sortedSelectedCols.includes(col.key);
                        const cStyle = cellStyles[cellKey] || {};
                        const cellAnchoredImgs = cellImagesMap.get(cellKey) || [];
                        const rawVal = String(row[col.key] ?? '');
                        const cachedVal =
                          row[`__cached_${col.key}`] !== undefined
                            ? String(row[`__cached_${col.key}`])
                            : undefined;
                        const spillEntry =
                          rawVal === '' ? sheetSpillInfo.spillMap.get(cellKey) : undefined;
                        const isSpillBlocked = sheetSpillInfo.blockedOrigins.has(cellKey);
                        const evaluated = isSpillBlocked
                          ? {
                              display: '#SPILL!',
                              numericValue: null,
                              isFormula: true,
                              isError: true,
                            }
                          : spillEntry
                          ? {
                              display: spillEntry.display,
                              numericValue: spillEntry.numericValue,
                              isFormula: true,
                              isError: false,
                            }
                          : evaluateCell(
                              rawVal,
                              rows,
                              new Set(),
                              cachedVal,
                              sheetSpillInfo.spillMap,
                              {
                                rowId: row.id,
                                colKey: col.key,
                                activeRowId: selectedCell.rowId,
                                activeColKey: selectedCell.col,
                                workbookSheets: workbookSheetsForEval,
                                currentSheetName: activeSheetNameForEval,
                              }
                            );
                        const condStyle =
                          conditionalRules.length > 0
                            ? evaluateConditionalFormatStyle(
                                col.key,
                                evaluated.display,
                                evaluated.numericValue,
                                conditionalRules,
                                conditionalStatsMap,
                                {
                                  rowId: row.id,
                                  activeRowId: selectedCell.rowId,
                                  activeColKey: selectedCell.col,
                                  rows,
                                  spillMap: sheetSpillInfo.spillMap,
                                }
                              )
                            : {};
                        const isNumericCol =
                          !isBlankSheet && col.key !== 'A' && col.key !== 'B';
                        const effectiveAlign = cStyle.align || col.align;
                        const effectiveValign = cStyle.valign || 'middle';
                        const displayStr = showRawFormulas
                          ? rawVal || (spillEntry ? spillEntry.display : '')
                          : evaluated.display;
                        const isThisColUnlocked =
                          unlockedResizeTarget?.type === 'col' &&
                          unlockedResizeTarget.colKey === col.key;
                        const scaledColW = Math.max(28, Math.round(col.widthPx * gridZoom));
                        const isFrozenFirstColCell =
                          col.key === 'A' &&
                          (freezeMode === 'firstCol' || freezeMode === 'both');
                        const computedFontSizePx = cStyle.fontSizePt
                          ? Math.min(72, Math.max(8, Math.round(cStyle.fontSizePt * 1.25 * gridZoom)))
                          : gridZoom !== 1
                          ? scaledDefaultFontPx
                          : undefined;

                        const isTL =
                          sortedSelectedRows.length > 0 &&
                          sortedSelectedCols.length > 0 &&
                          row.id === sortedSelectedRows[0] &&
                          col.key === sortedSelectedCols[0];
                        const isBR =
                          sortedSelectedRows.length > 0 &&
                          sortedSelectedCols.length > 0 &&
                          row.id === sortedSelectedRows[sortedSelectedRows.length - 1] &&
                          col.key === sortedSelectedCols[sortedSelectedCols.length - 1];

                        return (
                          <td
                            key={col.key}
                            data-cell-row={row.id}
                            data-cell-col={col.key}
                            colSpan={mergeSpan?.colSpan}
                            rowSpan={mergeSpan?.rowSpan}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              const target = { rowId: row.id, col: col.key };
                              setSelectedCell(target);
                              selectedCellRef.current = target;
                              setSelectedRowsForFormula([row.id]);
                              setSelectedColsForFormula([col.key]);
                              if (isActiveSheetProtected) {
                                return;
                              }
                              setFormulaBeforeEditValue(rawVal);
                              setEditingCell(target);
                              editingCellRef.current = target;
                              setIsTypingInWorkspace(true);
                              activeFormulaInputSourceRef.current = 'cell';
                              const startsEq = rawVal.trim().startsWith('=');
                              setIsFormulaEditing(startsEq);
                              isFormulaEditingRef.current = startsEq;
                              if (startsEq) {
                                restoreFormulaInputCaret(rawVal.length, 'cell');
                              }
                            }}
                            onPointerDown={(e) => {
                              if (e.button !== undefined && e.button !== 0) return;
                              if (
                                isThisCellEditing &&
                                (e.target as HTMLElement | null)?.closest(
                                  '[data-cell-input]'
                                )
                              ) {
                                isDraggingCellsRef.current = false;
                                return;
                              }

                              // KETIK SEL UNTUK RUJUK (Tap-to-Reference / Formula Pointing Mode):
                              // Rekodkan kedudukan awal jari (clientX, clientY) semasa onPointerDown sahaja.
                              // JANGAN sisipkan koordinat di sini supaya jari boleh menatal (scroll) jadual dengan bebas.
                              if (
                                editingCellRef.current !== null &&
                                isFormulaEditingRef.current &&
                                activeCellValueRef.current.trim().startsWith('=') &&
                                !isThisCellEditing
                              ) {
                                if (e.pointerType === 'mouse') {
                                  e.preventDefault();
                                }
                                formulaTapStartRef.current = {
                                  clientX: e.clientX,
                                  clientY: e.clientY,
                                  rowId: row.id,
                                  col: col.key,
                                  maxDistance: 0,
                                };
                                return;
                              }

                              // Jika sedang mengedit sel bukan-formula dan pengguna mengetik sel lain, tamatkan mod suntingan
                              if (editingCellRef.current !== null && !isThisCellEditing) {
                                setEditingCell(null);
                                editingCellRef.current = null;
                                setIsFormulaEditing(false);
                                isFormulaEditingRef.current = false;
                                setIsTypingInWorkspace(false);
                                setFormulaRefBoxes([]);
                                pointedTokenRangeRef.current = null;
                                blurAllFormulaAndCellInputs();
                              }

                              // Pengesanan double-tap pada skrin sentuh untuk masuk ke Mod Suntingan (editingCell)
                              const now = Date.now();
                              const tapKey = `${row.id}-${col.key}`;
                              if (
                                lastCellTapRef.current &&
                                lastCellTapRef.current.key === tapKey &&
                                now - lastCellTapRef.current.time < 320
                              ) {
                                lastCellTapRef.current = null;
                                const target = { rowId: row.id, col: col.key };
                                setSelectedCell(target);
                                selectedCellRef.current = target;
                                setSelectedRowsForFormula([row.id]);
                                setSelectedColsForFormula([col.key]);
                                setFormulaBeforeEditValue(rawVal);
                                setEditingCell(target);
                                editingCellRef.current = target;
                                setIsTypingInWorkspace(true);
                                activeFormulaInputSourceRef.current = 'cell';
                                const startsEq = rawVal.trim().startsWith('=');
                                setIsFormulaEditing(startsEq);
                                isFormulaEditingRef.current = startsEq;
                                if (startsEq) {
                                  restoreFormulaInputCaret(rawVal.length, 'cell');
                                }
                                return;
                              }
                              lastCellTapRef.current = { key: tapKey, time: now };

                              // Ketikan tunggal (Single Tap): Hanya pindahkan bingkai pemilihan biasa (selectedCell) tanpa mencetuskan Mod Suntingan
                              setIsSelectionBoxOpen(true);
                              setSelectedAttachedImgId(null);
                              setSelectedShapeId(null);
                              setSelectedTextArtId(null);
                              activateTableFocusMode();
                              if (e.shiftKey) {
                                applyRectangularCellSelection(selectedCell, {
                                  rowId: row.id,
                                  col: col.key,
                                });
                                return;
                              }
                              if (e.ctrlKey || e.metaKey || isMultiSelectMode) {
                                setSelectedCell({ rowId: row.id, col: col.key });
                                setSelectedRowsForFormula((prev) =>
                                  prev.includes(row.id) ? prev : [...prev, row.id]
                                );
                                setSelectedColsForFormula((prev) =>
                                  prev.includes(col.key) ? prev : [...prev, col.key]
                                );
                                return;
                              }
                              isDraggingCellsRef.current = true;
                              dragAnchorCellRef.current = {
                                rowId: row.id,
                                col: col.key,
                              };
                              setSelectedCell({ rowId: row.id, col: col.key });
                              setSelectedRowsForFormula([row.id]);
                              setSelectedColsForFormula([col.key]);
                            }}
                            onPointerMove={(e) => {
                              if (formulaTapStartRef.current) {
                                const dist = Math.hypot(
                                  e.clientX - formulaTapStartRef.current.clientX,
                                  e.clientY - formulaTapStartRef.current.clientY
                                );
                                if (dist > formulaTapStartRef.current.maxDistance) {
                                  formulaTapStartRef.current.maxDistance = dist;
                                }
                              }
                            }}
                            onPointerUp={(e) => {
                              const tapStart = formulaTapStartRef.current;
                              if (
                                tapStart &&
                                editingCellRef.current !== null &&
                                isFormulaEditingRef.current &&
                                activeCellValueRef.current.trim().startsWith('=') &&
                                !isThisCellEditing
                              ) {
                                const endDist = Math.hypot(
                                  e.clientX - tapStart.clientX,
                                  e.clientY - tapStart.clientY
                                );
                                const totalDist = Math.max(
                                  tapStart.maxDistance,
                                  endDist
                                );
                                formulaTapStartRef.current = null;
                                // Hanya anggap ia sebagai ketikan rujukan sel jika jarak pergerakan jari < 8px (static tap)
                                if (totalDist < 8) {
                                  const targetCell = {
                                    rowId: tapStart.rowId,
                                    col: tapStart.col,
                                  };
                                  const refStr = formatCellOrRangeRef(
                                    targetCell,
                                    targetCell
                                  );
                                  const res = applyPointedReferenceToFormula(
                                    activeCellValueRef.current,
                                    formulaCaretPosRef.current,
                                    refStr,
                                    pointedTokenRangeRef.current
                                  );
                                  pointedTokenRangeRef.current =
                                    res.nextPointedRange;
                                  const editTarget =
                                    editingCellRef.current ||
                                    selectedCellRef.current;
                                  handleCellChange(
                                    editTarget.rowId,
                                    editTarget.col,
                                    res.nextFormula
                                  );
                                  restoreFormulaInputCaret(res.nextCaretPos);
                                }
                                return;
                              }
                              formulaTapStartRef.current = null;
                            }}
                            onPointerCancel={() => {
                              formulaTapStartRef.current = null;
                            }}
                            onPointerEnter={() => {
                              if (
                                isDraggingCellsRef.current &&
                                dragAnchorCellRef.current
                              ) {
                                applyRectangularCellSelection(
                                  dragAnchorCellRef.current,
                                  { rowId: row.id, col: col.key }
                                );
                              }
                            }}
                            data-selection-tick={selectionCalcTick}
                            style={{
                              width: mergeSpan ? undefined : `${scaledColW}px`,
                              minWidth: mergeSpan ? undefined : `${scaledColW}px`,
                              maxWidth: mergeSpan ? undefined : `${scaledColW}px`,
                              ...(isFrozenFirstColCell
                                ? {
                                    position: 'sticky',
                                    left: `${scaledRowHeaderWidthPx}px`,
                                    zIndex: isFrozenTopRow ? 16 : 9,
                                  }
                                : {}),
                              backgroundColor:
                                isCellInMultiSelection &&
                                isMultiRangeSelected &&
                                !cStyle.bgColor &&
                                !condStyle.bgColor
                                  ? 'rgba(11, 29, 58, 0.09)'
                                  : condStyle.bgColor ||
                                    (scriptHighlightRow?.rowId === row.id
                                      ? scriptHighlightRow.color
                                      : activeSheetMeta?.autoHighlightActiveRow &&
                                        selectedCell.rowId === row.id
                                      ? activeSheetMeta.activeRowHighlightColor ||
                                        '#FEF9C3'
                                      : cStyle.bgColor ||
                                        (isFrozenFirstColCell ? '#FFFFFF' : undefined)),
                              borderTop: cStyle.borderTop || undefined,
                              borderRight: cStyle.borderRight || undefined,
                              borderBottom: cStyle.borderBottom || undefined,
                              borderLeft: cStyle.borderLeft || undefined,
                              padding: 0,
                              overflow: 'visible',
                            }}
                            className={`p-0 overflow-visible relative ${
                              effectiveValign === 'top'
                                ? 'align-top'
                                : effectiveValign === 'bottom'
                                ? 'align-bottom'
                                : 'align-middle'
                            } ${
                              showGridlines && !cStyle.borderRight
                                ? 'border-r border-neutral-300'
                                : ''
                            } ${
                              cellAnchoredImgs.some(
                                (img) => img.layerMode === 'front'
                              )
                                ? 'z-[6]'
                                : isCellActive
                                ? isSelectionBoxOpen && selectionBoxRect
                                  ? 'ring-1 ring-inset ring-[#0B1D3A]/40 z-[3]'
                                  : 'ring-2 ring-inset ring-[#0B1D3A] z-[3]'
                                : isCellInMultiSelection && isMultiRangeSelected
                                ? 'z-[2]'
                                : ''
                            }`}
                          >
                            <div className="cell-inner" style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center' }}>
                              {isTL && (
                                <div
                                  role="slider"
                                  aria-label="Seret penjuru kiri atas"
                                  onPointerDown={(e) => handleSelectionCornerPointerDown('top-left', e)}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{
                                    position: 'absolute',
                                    top: '-5px',
                                    left: '-5px',
                                    width: '10px',
                                    height: '10px',
                                    zIndex: 20,
                                    pointerEvents: 'auto',
                                  }}
                                  className="rounded-full bg-white border-2 border-[#0B1D3A] shadow-sm flex items-center justify-center touch-none cursor-nwse-resize"
                                >
                                  <span style={{ width: '3px', height: '3px' }} className="rounded-full bg-[#0B1D3A]" />
                                </div>
                              )}
                              {isBR && (
                                <div
                                  role="slider"
                                  aria-label="Seret penjuru kanan bawah"
                                  onPointerDown={(e) => handleSelectionCornerPointerDown('bottom-right', e)}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{
                                    position: 'absolute',
                                    bottom: '-5px',
                                    right: '-5px',
                                    width: '10px',
                                    height: '10px',
                                    zIndex: 20,
                                    pointerEvents: 'auto',
                                  }}
                                  className="rounded-full bg-white border-2 border-[#0B1D3A] shadow-sm flex items-center justify-center touch-none cursor-nwse-resize"
                                >
                                  <span style={{ width: '3px', height: '3px' }} className="rounded-full bg-[#0B1D3A]" />
                                </div>
                              )}
                            {/* Render any embedded spreadsheet / user images anchored to this cell */}
                            {cellAnchoredImgs.length > 0 && (
                              <div className="p-1 flex flex-wrap items-center justify-center gap-1">
                                {cellAnchoredImgs.map((img) => {
                                  const isImgActive =
                                    activeGimbalImgState?.imageId === img.id;
                                  return (
                                    <div
                                      key={img.id}
                                      data-lembar-img-id={img.id}
                                      onPointerDown={(e) => {
                                        e.stopPropagation();
                                          setSelectedAttachedImgId(img.id);
                                          setSelectedShapeId(null);
                                          setSelectedTextArtId(null);
                                          activatePhotoFocusMode();

                                          if (e.pointerType !== 'touch') {
                                            e.preventDefault();
                                            const startX = e.clientX;
                                            const startY = e.clientY;
                                            const origX = img.offsetX || 0;
                                            const origY = img.offsetY || 0;
                                            const cEl = sheetCanvasRef.current;
                                            const cScale =
                                              cEl && cEl.offsetWidth
                                                ? Math.max(
                                                    0.1,
                                                    cEl.getBoundingClientRect().width /
                                                      cEl.offsetWidth
                                                  )
                                                : 1;
                                            let moved = false;

                                            const onMove = (ev: PointerEvent) => {
                                              const rawDx = ev.clientX - startX;
                                              const rawDy = ev.clientY - startY;
                                              if (!moved && Math.hypot(rawDx, rawDy) > 6) {
                                                moved = true;
                                                pushUndoSnapshot();
                                              }
                                              if (moved) {
                                                const nextX = Math.round(origX + rawDx / cScale);
                                                const nextY = Math.round(origY + rawDy / cScale);
                                                setAttachedImages((prev) =>
                                                  prev.map((im) =>
                                                    im.id === img.id
                                                      ? { ...im, offsetX: nextX, offsetY: nextY }
                                                      : im
                                                  )
                                                );
                                              }
                                            };

                                            const onUp = () => {
                                              window.removeEventListener('pointermove', onMove);
                                              window.removeEventListener('pointerup', onUp);
                                              window.removeEventListener('pointercancel', onUp);
                                            };

                                            window.addEventListener('pointermove', onMove);
                                            window.addEventListener('pointerup', onUp);
                                            window.addEventListener('pointercancel', onUp);
                                          }
                                        }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedAttachedImgId(img.id);
                                          setSelectedShapeId(null);
                                          setSelectedTextArtId(null);
                                          activatePhotoFocusMode();
                                        }}
                                        style={{
                                          position: 'relative',
                                          zIndex:
                                            img.layerMode === 'back' ? 1 : 25,
                                          transform: `translate(${
                                            img.offsetX || 0
                                          }px, ${img.offsetY || 0}px)`,
                                        }}
                                        className={`inline-block cursor-move touch-none ${
                                          selectedAttachedImgId === img.id
                                            ? 'ring-2 ring-[#179448] rounded-md'
                                            : ''
                                        }`}
                                      >
                                        <img
                                          src={liveChartUrlsMap.get(img.id) || img.dataUrl}
                                          alt={img.title}
                                          style={{
                                            width: img.widthPx
                                              ? `${Math.round(img.widthPx * gridZoom)}px`
                                              : undefined,
                                            height: img.heightPx
                                              ? `${Math.round(img.heightPx * gridZoom)}px`
                                              : 'auto',
                                            maxHeight: img.heightPx
                                              ? `${Math.round(img.heightPx * gridZoom)}px`
                                              : '280px',
                                            maxWidth: img.widthPx
                                              ? `${Math.round(img.widthPx * gridZoom)}px`
                                              : 'none',
                                            objectFit: 'contain',
                                            backgroundColor:
                                              img.fillColor || undefined,
                                            border:
                                              img.borderWidth &&
                                              img.borderWidth > 0 &&
                                              img.borderColor !== 'none'
                                                ? `${img.borderWidth}px solid ${
                                                    img.borderColor || '#0A0A0A'
                                                  }`
                                                : undefined,
                                            opacity: Math.max(
                                              0,
                                              Math.min(
                                                1,
                                                1 - (img.opacityPct ?? 0) / 100
                                              )
                                            ),
                                            transformOrigin: 'center center',
                                            transform: `rotate(${
                                              img.rotation || 0
                                            }deg) scale(${Math.max(
                                              0.05,
                                              (100 + (img.scaleDeltaPct || 0)) /
                                                100
                                            )})`,
                                          }}
                                          className="object-contain pointer-events-none select-none"
                                        />

                                        {/* Top-Right Hyperlink Action Pill when a Tanda badge is selected */}
                                        {selectedAttachedImgId === img.id &&
                                          img.hyperlinkUrl &&
                                          isSafeTandaHref(img.hyperlinkUrl) && (
                                            <div
                                              onPointerDown={(e) =>
                                                e.stopPropagation()
                                              }
                                              onClick={(e) => e.stopPropagation()}
                                              className="absolute -top-7 right-0 flex items-center gap-1 z-40 pointer-events-auto select-none"
                                            >
                                              <a
                                                href={img.hyperlinkUrl}
                                                target={
                                                  img.hyperlinkUrl.startsWith(
                                                    'tel:'
                                                  )
                                                    ? undefined
                                                    : '_blank'
                                                }
                                                rel={
                                                  img.hyperlinkUrl.startsWith(
                                                    'tel:'
                                                  )
                                                    ? undefined
                                                    : 'noopener noreferrer'
                                                }
                                                className="h-6 px-2 rounded-lg bg-[#0f1c30] text-white border border-black text-[10px] font-bold flex items-center gap-1 shadow hover:bg-[#1e293b]"
                                                title={`Buka pautan: ${img.hyperlinkUrl}`}
                                              >
                                                <ExternalLink className="w-3 h-3" />
                                                <span>Buka</span>
                                              </a>
                                              {img.hyperlinkType && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setEditingLembarTanda({
                                                      targetId: img.id,
                                                      linkType:
                                                        img.hyperlinkType!,
                                                      initialRawInput:
                                                        img.hyperlinkRawInput ||
                                                        img.hyperlinkUrl,
                                                      initialLabel:
                                                        img.hyperlinkLabel ||
                                                        img.title,
                                                      initialStyle:
                                                        img.hyperlinkStyle ||
                                                        'pill',
                                                    })
                                                  }
                                                  className="h-6 px-2 rounded-lg bg-white text-black border border-black text-[10px] font-bold flex items-center gap-1 shadow hover:bg-emerald-50 cursor-pointer"
                                                  title="Sunting pautan Tanda"
                                                >
                                                  <Link2 className="w-3 h-3" />
                                                  <span>Pautan</span>
                                                </button>
                                              )}
                                            </div>
                                          )}

                                        {/* Live Resize Dimension Preview Badge + 4 Corner Resize Handles */}
                                        {selectedAttachedImgId === img.id && (
                                          <>
                                            {liveLembarImgResizeBadge &&
                                              liveLembarImgResizeBadge.id === img.id && (
                                                <div
                                                  data-lembar-img-handle="live-resize-badge"
                                                  className={`absolute ${
                                                    liveLembarImgResizeBadge.dir === 'se'
                                                      ? '-bottom-9 right-0'
                                                      : liveLembarImgResizeBadge.dir === 'sw'
                                                      ? '-bottom-9 left-0'
                                                      : '-top-9 left-0'
                                                  } bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]`}
                                                >
                                                  {liveLembarImgResizeBadge.w} ×{' '}
                                                  {liveLembarImgResizeBadge.h} px
                                                </div>
                                              )}
                                            {(
                                              [
                                                { dir: 'nw', cls: '-top-1.5 -left-1.5', cursor: 'nwse-resize', sx: -1, sy: -1 },
                                                { dir: 'ne', cls: '-top-1.5 -right-1.5', cursor: 'nesw-resize', sx: 1, sy: -1 },
                                                { dir: 'se', cls: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize', sx: 1, sy: 1 },
                                                { dir: 'sw', cls: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize', sx: -1, sy: 1 },
                                              ] as const
                                            ).map((h) => (
                                              <div
                                                key={h.dir}
                                                data-lembar-img-handle={`resize-${h.dir}`}
                                                onClick={(e) => e.stopPropagation()}
                                                onPointerDown={(e) => {
                                                  e.preventDefault();
                                                  e.stopPropagation();
                                                  pushUndoSnapshot();
                                                  const wrapEl = (
                                                    e.currentTarget as HTMLElement
                                                  ).closest('[data-lembar-img-id]') as HTMLElement | null;
                                                  const imgEl = wrapEl?.querySelector('img') as HTMLImageElement | null;
                                                  const cEl = sheetCanvasRef.current;
                                                  const cScale =
                                                    cEl && cEl.offsetWidth
                                                      ? Math.max(
                                                          0.1,
                                                          cEl.getBoundingClientRect().width / cEl.offsetWidth
                                                        )
                                                      : 1;
                                                  const imgRect = imgEl?.getBoundingClientRect();
                                                  const startW = Math.max(
                                                    24,
                                                    img.widthPx || Math.round((imgRect?.width || 120) / cScale)
                                                  );
                                                  const startH = Math.max(
                                                    24,
                                                    img.heightPx || Math.round((imgRect?.height || 90) / cScale)
                                                  );
                                                  const startScaleDelta = img.scaleDeltaPct || 0;
                                                  const scaleMult = Math.max(0.1, 1 + startScaleDelta / 100);
                                                  const startX = e.clientX;
                                                  const startY = e.clientY;
                                                  setLiveLembarImgResizeBadge({
                                                    id: img.id,
                                                    w: Math.round(startW * scaleMult),
                                                    h: Math.round(startH * scaleMult),
                                                    dir: h.dir,
                                                  });
                                                  const onMove = (ev: PointerEvent) => {
                                                    const dx = ((ev.clientX - startX) / cScale) * h.sx;
                                                    const dy = ((ev.clientY - startY) / cScale) * h.sy;
                                                    const nextW = Math.max(24, Math.round(startW + dx));
                                                    const nextH = Math.max(24, Math.round(startH + dy));
                                                    setAttachedImages((prev) =>
                                                      prev.map((im) =>
                                                        im.id === img.id
                                                          ? { ...im, widthPx: nextW, heightPx: nextH }
                                                          : im
                                                      )
                                                    );
                                                    const rw = Math.round(nextW * scaleMult);
                                                    const rh = Math.round(nextH * scaleMult);
                                                    setLiveLembarImgResizeBadge((prev) =>
                                                      prev &&
                                                      prev.id === img.id &&
                                                      prev.w === rw &&
                                                      prev.h === rh &&
                                                      prev.dir === h.dir
                                                        ? prev
                                                        : { id: img.id, w: rw, h: rh, dir: h.dir }
                                                    );
                                                  };
                                                  const onUp = () => {
                                                    window.removeEventListener('pointermove', onMove);
                                                    window.removeEventListener('pointerup', onUp);
                                                    window.removeEventListener('pointercancel', onUp);
                                                    setLiveLembarImgResizeBadge(null);
                                                  };
                                                  window.addEventListener('pointermove', onMove);
                                                  window.addEventListener('pointerup', onUp);
                                                  window.addEventListener('pointercancel', onUp);
                                                }}
                                                style={{ cursor: h.cursor }}
                                                className={`absolute ${h.cls} w-3 h-3 rounded-sm bg-white border-2 border-[#179448] z-50 pointer-events-auto touch-none hover:bg-[#179448]`}
                                              />
                                            ))}

                                            {/* Bottom-Center Micro Circular Buttons: (1) Rotate Icon on Left, (2) Move Icon on Right */}
                                            <div
                                              onPointerDown={(e) =>
                                                e.stopPropagation()
                                              }
                                              onClick={(e) => e.stopPropagation()}
                                              className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-40 pointer-events-auto select-none"
                                            >
                                            {/* (1) Rotate Icon on Left */}
                                            <button
                                              type="button"
                                              onPointerDown={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                pushUndoSnapshot();
                                                const wrapEl = (
                                                  e.currentTarget as HTMLElement
                                                ).closest(
                                                  '[data-lembar-img-id]'
                                                ) as HTMLElement | null;
                                                const rect =
                                                  wrapEl?.getBoundingClientRect();
                                                const cx = rect
                                                  ? rect.left + rect.width / 2
                                                  : e.clientX;
                                                const cy = rect
                                                  ? rect.top + rect.height / 2
                                                  : e.clientY;
                                                const startAngle =
                                                  (Math.atan2(
                                                    e.clientY - cy,
                                                    e.clientX - cx
                                                  ) *
                                                    180) /
                                                  Math.PI;
                                                const origRot =
                                                  img.rotation || 0;
                                                const onMove = (
                                                  ev: PointerEvent
                                                ) => {
                                                  const curAngle =
                                                    (Math.atan2(
                                                      ev.clientY - cy,
                                                      ev.clientX - cx
                                                    ) *
                                                      180) /
                                                    Math.PI;
                                                  const nextRot = Math.round(
                                                    (((origRot +
                                                      (curAngle - startAngle)) %
                                                      360) +
                                                      360) %
                                                      360
                                                  );
                                                  setAttachedImages((prev) =>
                                                    prev.map((im) =>
                                                      im.id === img.id
                                                        ? {
                                                            ...im,
                                                            rotation: nextRot,
                                                          }
                                                        : im
                                                    )
                                                  );
                                                };
                                                const onUp = () => {
                                                  window.removeEventListener(
                                                    'pointermove',
                                                    onMove
                                                  );
                                                  window.removeEventListener(
                                                    'pointerup',
                                                    onUp
                                                  );
                                                  window.removeEventListener(
                                                    'pointercancel',
                                                    onUp
                                                  );
                                                };
                                                window.addEventListener(
                                                  'pointermove',
                                                  onMove
                                                );
                                                window.addEventListener(
                                                  'pointerup',
                                                  onUp
                                                );
                                                window.addEventListener(
                                                  'pointercancel',
                                                  onUp
                                                );
                                              }}
                                              title={`Seret untuk putar bebas (${Math.round(
                                                img.rotation || 0
                                              )}°)`}
                                              aria-label="Putar Gambar"
                                              className="w-5 h-5 rounded-full bg-white text-[#040D54] border-2 border-[#179448] shadow-md flex items-center justify-center hover:bg-emerald-50 active:bg-[#179448] active:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
                                            >
                                              <RotateCw className="w-2.5 h-2.5" />
                                            </button>

                                            {/* (2) Move Icon on Right */}
                                            <button
                                              type="button"
                                              onPointerDown={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                pushUndoSnapshot();
                                                const startX = e.clientX;
                                                const startY = e.clientY;
                                                const origX = img.offsetX || 0;
                                                const origY = img.offsetY || 0;
                                                const cEl =
                                                  sheetCanvasRef.current;
                                                const cScale =
                                                  cEl && cEl.offsetWidth
                                                    ? Math.max(
                                                        0.1,
                                                        cEl.getBoundingClientRect()
                                                          .width /
                                                          cEl.offsetWidth
                                                      )
                                                    : 1;
                                                const onMove = (
                                                  ev: PointerEvent
                                                ) => {
                                                  const nextX = Math.round(
                                                    origX +
                                                      (ev.clientX - startX) /
                                                        cScale
                                                  );
                                                  const nextY = Math.round(
                                                    origY +
                                                      (ev.clientY - startY) /
                                                        cScale
                                                  );
                                                  setAttachedImages((prev) =>
                                                    prev.map((im) =>
                                                      im.id === img.id
                                                        ? {
                                                            ...im,
                                                            offsetX: nextX,
                                                            offsetY: nextY,
                                                          }
                                                        : im
                                                    )
                                                  );
                                                };
                                                const onUp = () => {
                                                  window.removeEventListener(
                                                    'pointermove',
                                                    onMove
                                                  );
                                                  window.removeEventListener(
                                                    'pointerup',
                                                    onUp
                                                  );
                                                  window.removeEventListener(
                                                    'pointercancel',
                                                    onUp
                                                  );
                                                };
                                                window.addEventListener(
                                                  'pointermove',
                                                  onMove
                                                );
                                                window.addEventListener(
                                                  'pointerup',
                                                  onUp
                                                );
                                                window.addEventListener(
                                                  'pointercancel',
                                                  onUp
                                                );
                                              }}
                                              title="Seret untuk alih kedudukan gambar"
                                              aria-label="Gerak Gambar"
                                              className="w-5 h-5 rounded-full bg-white text-[#040D54] border-2 border-[#179448] shadow-md flex items-center justify-center hover:bg-emerald-50 active:bg-[#179448] active:text-white cursor-move transition-colors touch-none"
                                            >
                                              <Move className="w-2.5 h-2.5" />
                                            </button>
                                          </div>
                                          </>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                            {isThisCellEditing ? (
                              rawVal.startsWith('=') ? (
                                <div className="relative w-full h-full flex items-center">
                                  {isFormulaModeActive && rawVal.length > 0 && (
                                    <div
                                      ref={cellOverlayScrollRef}
                                      aria-hidden="true"
                                      style={{
                                        fontFamily: cStyle.fontFamily
                                          ? resolvePejabatFontCss(cStyle.fontFamily)
                                          : undefined,
                                        fontSize: computedFontSizePx
                                          ? `${computedFontSizePx}px`
                                          : undefined,
                                        paddingLeft: cStyle.indentPx
                                          ? `${6 + cStyle.indentPx}px`
                                          : undefined,
                                      }}
                                      className={`pointer-events-none absolute inset-0 z-[31] px-1.5 py-0.5 flex items-center overflow-hidden whitespace-pre text-xs sm:text-sm ${
                                        cStyle.fontFamily === 'serif'
                                          ? 'font-serif'
                                          : cStyle.fontFamily === 'mono'
                                          ? 'font-mono'
                                          : 'font-mono'
                                      }`}
                                    >
                                      {activeFormulaSegments.map((seg, sIdx) =>
                                        seg.isRef && seg.color ? (
                                          <span
                                            key={`${sIdx}-${seg.text}`}
                                            style={{
                                              color: seg.color.text,
                                              backgroundColor: seg.color.chipBg,
                                              borderBottom: `2px dashed ${seg.color.border}`,
                                            }}
                                            className="font-bold rounded-xs px-[1px]"
                                          >
                                            {seg.text}
                                          </span>
                                        ) : (
                                          <span
                                            key={sIdx}
                                            style={{
                                              color: cStyle.textColor || '#0A0A0A',
                                            }}
                                          >
                                            {seg.text}
                                          </span>
                                        )
                                      )}
                                    </div>
                                  )}
                                  <input
                                    type="text"
                                    data-cell-input={`${row.id}-${col.key}`}
                                    enterKeyHint="done"
                                    autoFocus
                                    value={rawVal}
                                    onScroll={(e) => {
                                      if (cellOverlayScrollRef.current) {
                                        cellOverlayScrollRef.current.scrollLeft =
                                          e.currentTarget.scrollLeft;
                                      }
                                    }}
                                    onFocus={(e) => {
                                      pushUndoSnapshot(false);
                                      const target = { rowId: row.id, col: col.key };
                                      setEditingCell(target);
                                      editingCellRef.current = target;
                                      markTypingActive();
                                      activeFormulaInputSourceRef.current = 'cell';
                                      setIsFormulaEditing(true);
                                      isFormulaEditingRef.current = true;
                                      updateFormulaCaret(
                                        e.currentTarget.selectionStart ??
                                          rawVal.length
                                      );
                                    }}
                                    onBlur={() => scheduleTypingBlurCheck()}
                                    onKeyDown={(e) => {
                                      if (e.key === ' ') {
                                        // Kekunci Space hanyalah aksara ruang biasa semasa menaip
                                        e.stopPropagation();
                                        return;
                                      }
                                      if (e.key === 'Enter' && !e.shiftKey) {
                                        commitFormula(e);
                                      } else if (e.key === 'Escape') {
                                        cancelFormulaEditing(e);
                                      }
                                    }}
                                    onChange={(e) => {
                                      setHasActiveEditWork(true);
                                      markTypingActive();
                                      activeFormulaInputSourceRef.current = 'cell';
                                      pointedTokenRangeRef.current = null;
                                      const nextVal = e.target.value;
                                      updateFormulaCaret(
                                        e.target.selectionStart ?? nextVal.length
                                      );
                                      const nextIsFormula =
                                        nextVal.trim().startsWith('=');
                                      setIsFormulaEditing(nextIsFormula);
                                      isFormulaEditingRef.current = nextIsFormula;
                                      if (!nextIsFormula) {
                                        setFormulaRefBoxes([]);
                                      }
                                      if (cellTypingTimerRef.current) {
                                        window.clearTimeout(
                                          cellTypingTimerRef.current
                                        );
                                      }
                                      cellTypingTimerRef.current =
                                        window.setTimeout(() => {
                                          pushUndoSnapshot();
                                        }, 800);
                                      handleCellChange(
                                        row.id,
                                        col.key,
                                        nextVal
                                      );
                                    }}
                                    onClick={(e) => {
                                      activeFormulaInputSourceRef.current = 'cell';
                                      pointedTokenRangeRef.current = null;
                                      setIsFormulaEditing(true);
                                      isFormulaEditingRef.current = true;
                                      updateFormulaCaret(
                                        e.currentTarget.selectionStart ??
                                          e.currentTarget.value.length
                                      );
                                    }}
                                    onKeyUp={(e) => {
                                      updateFormulaCaret(
                                        e.currentTarget.selectionStart ??
                                          e.currentTarget.value.length
                                      );
                                    }}
                                    onSelect={(e) => {
                                      updateFormulaCaret(
                                        e.currentTarget.selectionStart ??
                                          e.currentTarget.value.length
                                      );
                                      if (
                                        e.currentTarget.selectionStart !==
                                        e.currentTarget.selectionEnd
                                      ) {
                                        activateWritingHomeMode();
                                      }
                                    }}
                                    style={{
                                      minHeight: `${
                                        computedFontSizePx
                                          ? Math.max(
                                              currentRowHeight,
                                              Math.round(computedFontSizePx * 1.4)
                                            )
                                          : currentRowHeight
                                      }px`,
                                      height:
                                        cellAnchoredImgs.length > 0 ||
                                        (computedFontSizePx &&
                                          Math.round(computedFontSizePx * 1.4) >
                                            currentRowHeight)
                                          ? undefined
                                          : `${currentRowHeight}px`,
                                      backgroundColor:
                                        cStyle.bgColor ||
                                        (cellAnchoredImgs.some(
                                          (i) => i.layerMode === 'back'
                                        )
                                          ? 'transparent'
                                          : 'rgba(255,255,255,0.92)'),
                                      color: isFormulaModeActive
                                        ? 'transparent'
                                        : cStyle.textColor || '#0A0A0A',
                                      caretColor: cStyle.textColor || '#040D54',
                                      fontFamily: cStyle.fontFamily
                                        ? resolvePejabatFontCss(cStyle.fontFamily)
                                        : undefined,
                                      fontSize: computedFontSizePx
                                        ? `${computedFontSizePx}px`
                                        : undefined,
                                      lineHeight: cStyle.lineHeight || undefined,
                                      letterSpacing:
                                        cStyle.letterSpacingPx !== undefined
                                          ? `${cStyle.letterSpacingPx}px`
                                          : undefined,
                                      paddingTop: cStyle.paragraphSpacingPx
                                        ? `${cStyle.paragraphSpacingPx}px`
                                        : undefined,
                                      paddingBottom: cStyle.paragraphSpacingPx
                                        ? `${cStyle.paragraphSpacingPx}px`
                                        : undefined,
                                      paddingLeft: cStyle.indentPx
                                        ? `${6 + cStyle.indentPx}px`
                                        : undefined,
                                      zIndex: 30,
                                      resize: 'none',
                                      overflow: 'hidden',
                                    }}
                                    className={`relative z-[30] w-full px-1.5 py-0.5 text-xs sm:text-sm focus:outline-none ${
                                      cStyle.fontFamily === 'serif'
                                        ? 'font-serif'
                                        : cStyle.fontFamily === 'mono'
                                        ? 'font-mono'
                                        : 'font-mono'
                                    } text-left ${
                                      cStyle.bold ? 'font-bold' : ''
                                    } ${cStyle.italic ? 'italic' : ''} ${
                                      cStyle.underline ? 'underline' : ''
                                    } ${cStyle.strike ? 'line-through' : ''}`}
                                  />
                                </div>
                              ) : (
                                <RichEditableField
                                  valueText={rawVal}
                                  valueHtml={cStyle.richHtml}
                                  syncKey={`${activeSheetIndex}-${row.id}-${col.key}-${lembarHistorySyncVersion}`}
                                  singleLine={true}
                                  fieldId={cellKey}
                                  dataCellInput={`${row.id}-${col.key}`}
                                  autoFocus={true}
                                  onFocus={() => {
                                    pushUndoSnapshot(false);
                                    const target = { rowId: row.id, col: col.key };
                                    setEditingCell(target);
                                    editingCellRef.current = target;
                                    markTypingActive();
                                    activeFormulaInputSourceRef.current = 'cell';
                                  }}
                                  onBlur={() => scheduleTypingBlurCheck()}
                                  onSelectionSave={(el, range, hasHighlight) => {
                                    savedCellSelectionRef.current = {
                                      cellKey,
                                      el,
                                      range,
                                      hasHighlight,
                                    };
                                    if (hasHighlight) {
                                      activateWritingHomeMode();
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === ' ') {
                                      e.stopPropagation();
                                      return;
                                    }
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      commitFormula(e);
                                    } else if (e.key === 'Escape') {
                                      cancelFormulaEditing(e);
                                    }
                                  }}
                                  onCommit={(nextText, nextHtml) => {
                                    setHasActiveEditWork(true);
                                    markTypingActive();
                                    if (cellTypingTimerRef.current) {
                                      window.clearTimeout(cellTypingTimerRef.current);
                                    }
                                    cellTypingTimerRef.current = window.setTimeout(
                                      () => {
                                        pushUndoSnapshot();
                                      },
                                      800
                                    );
                                    if (nextText.trim().startsWith('=')) {
                                      const target = { rowId: row.id, col: col.key };
                                      setEditingCell(target);
                                      editingCellRef.current = target;
                                      activeFormulaInputSourceRef.current = 'cell';
                                      pointedTokenRangeRef.current = null;
                                      setIsFormulaEditing(true);
                                      isFormulaEditingRef.current = true;
                                      handleCellChange(
                                        row.id,
                                        col.key,
                                        nextText,
                                        nextHtml
                                      );
                                      restoreFormulaInputCaret(
                                        nextText.length,
                                        'cell'
                                      );
                                      return;
                                    }
                                    handleCellChange(
                                      row.id,
                                      col.key,
                                      nextText,
                                      nextHtml
                                    );
                                  }}
                                  style={{
                                    minHeight: `${
                                      computedFontSizePx
                                        ? Math.max(
                                            currentRowHeight,
                                            Math.round(computedFontSizePx * 1.4)
                                          )
                                        : currentRowHeight
                                    }px`,
                                    backgroundColor:
                                      cStyle.bgColor ||
                                      (cellAnchoredImgs.some(
                                        (i) => i.layerMode === 'back'
                                      )
                                        ? 'transparent'
                                        : 'rgba(255,255,255,0.92)'),
                                    color: cStyle.textColor || '#0A0A0A',
                                    fontFamily: cStyle.fontFamily
                                      ? resolvePejabatFontCss(cStyle.fontFamily)
                                      : undefined,
                                    fontSize: computedFontSizePx
                                      ? `${computedFontSizePx}px`
                                      : undefined,
                                    lineHeight: cStyle.lineHeight || undefined,
                                    letterSpacing:
                                      cStyle.letterSpacingPx !== undefined
                                        ? `${cStyle.letterSpacingPx}px`
                                        : undefined,
                                    paddingTop: cStyle.paragraphSpacingPx
                                      ? `${cStyle.paragraphSpacingPx}px`
                                      : undefined,
                                    paddingBottom: cStyle.paragraphSpacingPx
                                      ? `${cStyle.paragraphSpacingPx}px`
                                      : undefined,
                                    paddingLeft: cStyle.indentPx
                                      ? `${6 + cStyle.indentPx}px`
                                      : undefined,
                                    zIndex: 30,
                                  }}
                                  className={`relative z-[30] w-full px-1.5 py-1 text-xs sm:text-sm leading-snug focus:outline-none ${
                                    cStyle.fontFamily === 'serif'
                                      ? 'font-serif'
                                      : cStyle.fontFamily === 'mono'
                                      ? 'font-mono'
                                      : 'font-sans'
                                  } ${
                                    isNumericCol || effectiveAlign === 'right'
                                      ? `${
                                          cStyle.fontFamily
                                            ? ''
                                            : 'font-mono '
                                        }tabular-nums text-right`
                                      : effectiveAlign === 'center'
                                      ? 'text-center'
                                      : effectiveAlign === 'justify'
                                      ? 'text-justify'
                                      : 'text-left'
                                  } ${cStyle.bold ? 'font-bold' : ''} ${
                                    cStyle.italic ? 'italic' : ''
                                  } ${cStyle.underline ? 'underline' : ''} ${
                                    cStyle.strike ? 'line-through' : ''
                                  }`}
                                />
                              )
                            ) : (
                              (displayStr !== '' || cellAnchoredImgs.length === 0) && (
                                <div
                                  style={{
                                    minHeight:
                                      cellAnchoredImgs.length > 0
                                        ? undefined
                                        : `${
                                            computedFontSizePx
                                              ? Math.max(
                                                  currentRowHeight,
                                                  Math.round(
                                                    computedFontSizePx * 1.4
                                                  )
                                                )
                                              : currentRowHeight
                                          }px`,
                                    backgroundColor:
                                      condStyle.bgColor ||
                                      (scriptHighlightRow?.rowId === row.id
                                        ? scriptHighlightRow.color
                                        : activeSheetMeta?.autoHighlightActiveRow &&
                                          selectedCell.rowId === row.id
                                        ? activeSheetMeta.activeRowHighlightColor ||
                                          '#FEF9C3'
                                        : cStyle.bgColor || undefined),
                                    backgroundImage:
                                      condStyle.dataBarRatio !== undefined
                                        ? `linear-gradient(to right, ${condStyle.dataBarColor || '#86EFAC'} ${Math.round(condStyle.dataBarRatio * 100)}%, transparent ${Math.round(condStyle.dataBarRatio * 100)}%)`
                                        : undefined,
                                    color: condStyle.textColor || cStyle.textColor || undefined,
                                    fontFamily: cStyle.fontFamily
                                      ? resolvePejabatFontCss(cStyle.fontFamily)
                                      : undefined,
                                    fontSize: computedFontSizePx
                                      ? `${computedFontSizePx}px`
                                      : undefined,
                                    lineHeight: cStyle.lineHeight || undefined,
                                    letterSpacing:
                                      cStyle.letterSpacingPx !== undefined
                                        ? `${cStyle.letterSpacingPx}px`
                                        : undefined,
                                    paddingTop: cStyle.paragraphSpacingPx
                                      ? `${cStyle.paragraphSpacingPx}px`
                                      : undefined,
                                    paddingBottom: cStyle.paragraphSpacingPx
                                      ? `${cStyle.paragraphSpacingPx}px`
                                      : undefined,
                                    paddingLeft: cStyle.indentPx
                                      ? `${6 + cStyle.indentPx}px`
                                      : undefined,
                                  }}
                                  className={`relative z-[1] w-full px-1.5 py-0.5 text-xs sm:text-sm flex cursor-cell ${
                                    cStyle.fontFamily === 'serif'
                                      ? 'font-serif'
                                      : cStyle.fontFamily === 'mono'
                                      ? 'font-mono'
                                      : 'font-sans'
                                  } ${
                                    effectiveValign === 'top'
                                      ? 'items-start'
                                      : effectiveValign === 'bottom'
                                      ? 'items-end'
                                      : 'items-center'
                                  } ${
                                    wrapText || cStyle.wrapText
                                      ? 'whitespace-pre-wrap break-words leading-snug'
                                      : 'whitespace-nowrap overflow-hidden text-ellipsis'
                                  } ${
                                    condStyle.showIconOnly &&
                                    condStyle.iconSetId &&
                                    !showRawFormulas
                                      ? 'justify-center text-center'
                                      : effectiveAlign === 'right'
                                      ? 'justify-end font-mono tabular-nums text-right'
                                      : effectiveAlign === 'center'
                                      ? 'justify-center text-center'
                                      : effectiveAlign === 'justify'
                                      ? 'justify-start text-justify'
                                      : 'justify-start text-left'
                                  } ${cStyle.bold ? 'font-bold' : ''} ${
                                    cStyle.italic ? 'italic' : ''
                                  } ${cStyle.underline ? 'underline' : ''} ${
                                    cStyle.strike ? 'line-through' : ''
                                  } ${
                                    evaluated.isError
                                      ? 'text-[#0A0A0A] font-bold underline'
                                      : isSummaryRow && col.key === 'E' && !cStyle.textColor
                                      ? 'text-[#0B1D3A] font-bold border-b-4 border-double border-[#0B1D3A]'
                                      : !cStyle.textColor
                                      ? 'text-[#0A0A0A]'
                                      : ''
                                  }`}
                                >
                                  {condStyle.iconSetId &&
                                    condStyle.iconRank !== undefined &&
                                    !showRawFormulas && (
                                      <ConditionalIconGlyph
                                        setId={condStyle.iconSetId}
                                        rank={condStyle.iconRank}
                                        className={
                                          condStyle.showIconOnly
                                            ? 'w-4 h-4 shrink-0'
                                            : 'w-3.5 h-3.5 mr-1 shrink-0'
                                        }
                                      />
                                    )}
                                  {condStyle.showIconOnly &&
                                  condStyle.iconSetId &&
                                  !showRawFormulas ? null : evaluated.isFormula &&
                                  !evaluated.isError &&
                                  !isBlankSheet &&
                                  !showRawFormulas &&
                                  !spillEntry &&
                                  !('matrix' in evaluated && Boolean(evaluated.matrix)) &&
                                  evaluated.numericValue !== null &&
                                  !/^\d{2}\/\d{2}\/\d{4}/.test(displayStr) &&
                                  !/^(TRUE|FALSE)$/i.test(displayStr) ? (
                                    <span
                                      style={
                                        cStyle.fontBgColor
                                          ? {
                                              backgroundColor: cStyle.fontBgColor,
                                              padding: '1px 4px',
                                            }
                                          : undefined
                                      }
                                      className="inline-flex items-center gap-1.5"
                                    >
                                      <span className="text-[10px] font-mono text-neutral-500">
                                        RM
                                      </span>
                                      <span>{displayStr}</span>
                                    </span>
                                  ) : (
                                    !evaluated.isFormula &&
                                    !showRawFormulas &&
                                    cStyle.richHtml &&
                                    extractPlainTextFromHtml(cStyle.richHtml) ===
                                      displayStr ? (
                                      <span
                                        style={
                                          cStyle.fontBgColor
                                            ? {
                                                backgroundColor:
                                                  cStyle.fontBgColor,
                                                padding: '1px 4px',
                                              }
                                            : undefined
                                        }
                                        dangerouslySetInnerHTML={{
                                          __html: sanitizeRichTextHtml(
                                            cStyle.richHtml
                                          ),
                                        }}
                                      />
                                    ) : (
                                      <span
                                        style={
                                          cStyle.fontBgColor
                                            ? {
                                                backgroundColor:
                                                  cStyle.fontBgColor,
                                                padding: '1px 4px',
                                              }
                                            : undefined
                                        }
                                      >
                                        {displayStr}
                                      </span>
                                    )
                                  )}
                                </div>
                              )
                            )}

                            {/* Cell Right Border Line Resize Handle (Double-Click or 3s Hold) */}
                            <div
                              onDoubleClick={(e) =>
                                handleColumnBorderDoubleClick(col.key, e)
                              }
                              onPointerDown={(e) =>
                                handleColumnResizeStart(col.key, col.widthPx, e)
                              }
                              onPointerMove={handleColumnResizeMove}
                              onPointerUp={handleColumnResizeEnd}
                              onPointerCancel={handleColumnResizeEnd}
                              title={`Double-click atau tekan 3 saat pada garisan ini untuk ubah lebar Lajur ${col.key}`}
                              className={`absolute top-0 right-0 bottom-0 w-2 cursor-col-resize z-20 ${
                                isThisColUnlocked
                                  ? 'bg-[#0B1D3A]/60'
                                  : 'hover:bg-[#0B1D3A]/30'
                              }`}
                            />

                            {/* Cell Bottom Border Line Resize Handle (Double-Click or 3s Hold) */}
                            <div
                              onDoubleClick={(e) =>
                                handleRowBorderDoubleClick(row.id, e)
                              }
                              onPointerDown={(e) =>
                                handleRowResizeStart(
                                  row.id,
                                  currentRowHeight,
                                  e
                                )
                              }
                              onPointerMove={handleRowResizeMove}
                              onPointerUp={handleRowResizeEnd}
                              onPointerCancel={handleRowResizeEnd}
                              title={`Double-click atau tekan 3 saat pada garisan ini untuk ubah tinggi Baris ${row.id}`}
                              className={`absolute left-0 right-0 bottom-0 h-2 cursor-row-resize z-20 ${
                                isRowUnlocked
                                  ? 'bg-[#0B1D3A]/60'
                                  : 'hover:bg-[#0B1D3A]/30'
                              }`}
                            />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>

              {/* Live Accounting Footer Row (Shown only for accounting templates, hidden on blank sheet) */}
              {!isBlankSheet && (
                <tfoot>
                  <tr className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white border-t-2 border-emerald-700">
                    <td className="py-3 px-2 text-center font-mono text-xs font-bold border-r border-white/20">
                      Σ
                    </td>
                    <td
                      colSpan={Math.max(1, activeColumns.length - 1)}
                      className="py-3 px-3 text-xs sm:text-sm font-bold tracking-tight border-r border-white/20"
                    >
                      JUMLAH TERKUMPUL SEMUA BARIS ITEM
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-sm sm:text-base font-bold text-white">
                      RM{' '}
                      {grandTotalNumeric.toLocaleString('en-MY', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                </tfoot>
              )}
              </table>

              {/* GARISAN MUKA SURAT (PAGE BREAKS) & MOD PRATONTON HALAMAN OVERLAY (pointer-events-none, hidden in @media print) */}
              {(showPageBreaks || isPageBreakPreview) && (
                <div
                  aria-hidden="true"
                  className="lembar-page-break-overlay absolute inset-0 pointer-events-none select-none z-[14] print:hidden overflow-hidden"
                  style={{
                    width: `${pageBreakLayout.totalGridWidthPx}px`,
                    height: `${pageBreakLayout.totalGridHeightPx}px`,
                  }}
                >
                  {/* Page Tiles & Centered "Halaman 1", "Halaman 2" Watermarks in Page Break Preview Mode */}
                  {isPageBreakPreview &&
                    pageBreakLayout.tiles.map((tile) => (
                      <div
                        key={`pb-tile-${tile.pageNumber}`}
                        style={{
                          left: `${tile.leftPx}px`,
                          top: `${tile.topPx}px`,
                          width: `${tile.widthPx}px`,
                          height: `${tile.heightPx}px`,
                        }}
                        className={`lembar-page-break-watermark absolute pointer-events-none select-none flex flex-col items-center justify-center border-2 border-dashed border-[#2563EB]/80 ${
                          tile.pageNumber % 2 === 0
                            ? 'bg-sky-500/[0.04]'
                            : 'bg-blue-500/[0.02]'
                        }`}
                      >
                        <div className="px-3 py-1 rounded-xl bg-white/55 backdrop-blur-[1px] border border-sky-400/30 text-center">
                          <div
                            style={{
                              fontSize: `${Math.max(
                                16,
                                Math.min(34, Math.round(24 * gridZoom))
                              )}px`,
                            }}
                            className="font-black tracking-tight text-[#1D4ED8]/35 leading-none"
                          >
                            Halaman {tile.pageNumber}
                          </div>
                          <div className="mt-0.5 text-[10px] font-bold text-[#1E40AF]/45 font-mono">
                            {pageBreakLayout.paperCode}{' '}
                            {orientation === 'landscape' ? 'Lanskap' : 'Potret'} ·{' '}
                            {tile.colRangeLabel}:{tile.rowRangeLabel}
                          </div>
                        </div>
                      </div>
                    ))}

                  {/* Vertical Dashed Page Break Lines (Column Boundaries) */}
                  {pageBreakLayout.verticalBreakLinesPx.map((xPx, idx) => (
                    <div
                      key={`pb-v-${idx}`}
                      style={{
                        left: `${Math.max(scaledRowHeaderWidthPx, xPx - 1)}px`,
                        top: `${scaledColHeaderHeightPx}px`,
                        height: `${Math.max(
                          0,
                          pageBreakLayout.totalGridHeightPx -
                            scaledColHeaderHeightPx
                        )}px`,
                      }}
                      className={`lembar-page-break-line absolute w-0 pointer-events-none ${
                        isPageBreakPreview
                          ? 'border-l-2 border-dashed border-[#1D4ED8]/90'
                          : 'border-l-2 border-dashed border-[#3B82F6]/75'
                      }`}
                    />
                  ))}

                  {/* Horizontal Dashed Page Break Lines (Row Boundaries) */}
                  {pageBreakLayout.horizontalBreakLinesPx.map((yPx, idx) => (
                    <div
                      key={`pb-h-${idx}`}
                      style={{
                        left: `${scaledRowHeaderWidthPx}px`,
                        top: `${Math.max(scaledColHeaderHeightPx, yPx - 1)}px`,
                        width: `${Math.max(
                          0,
                          pageBreakLayout.totalGridWidthPx -
                            scaledRowHeaderWidthPx
                        )}px`,
                      }}
                      className={`lembar-page-break-line absolute h-0 pointer-events-none ${
                        isPageBreakPreview
                          ? 'border-t-2 border-dashed border-[#1D4ED8]/90'
                          : 'border-t-2 border-dashed border-[#3B82F6]/75'
                      }`}
                    />
                  ))}

                  {/* Subtle Outer Printable Edge Marker if grid fits inside 1 page */}
                  {pageBreakLayout.colBands.length === 1 &&
                    pageBreakLayout.outerPaperRightPx <
                      pageBreakLayout.totalGridWidthPx - 4 && (
                      <div
                        style={{
                          left: `${pageBreakLayout.outerPaperRightPx}px`,
                          top: `${scaledColHeaderHeightPx}px`,
                          height: `${Math.max(
                            0,
                            pageBreakLayout.totalGridHeightPx -
                              scaledColHeaderHeightPx
                          )}px`,
                        }}
                        className="lembar-page-break-line absolute w-0 border-l-2 border-dashed border-slate-400/70 pointer-events-none"
                      />
                    )}
                </div>
              )}

              {/* Dashed Cut-Source Border Highlight (clears automatically once pasted) */}
              {cutSourceRect && (
                <div
                  aria-hidden="true"
                  style={{
                    top: `${cutSourceRect.top}px`,
                    left: `${cutSourceRect.left}px`,
                    width: `${cutSourceRect.width}px`,
                    height: `${cutSourceRect.height}px`,
                  }}
                  className="absolute z-[13] pointer-events-none border-2 border-dashed border-[#179448] bg-emerald-500/[0.06] animate-pulse print:hidden"
                />
              )}

              {/* Touch-Friendly Active Cell / Range Bounding Box */}
              {isSelectionBoxOpen && selectionBoxRect && (
                <div
                  style={{
                    top: `${selectionBoxRect.top}px`,
                    left: `${selectionBoxRect.left}px`,
                    width: `${selectionBoxRect.width}px`,
                    height: `${selectionBoxRect.height}px`,
                  }}
                  className={`absolute z-[9] pointer-events-none border-2 border-[#0B1D3A] shadow-[0_0_0_1px_rgba(255,255,255,0.65)] ${
                    isMultiRangeSelected ? 'bg-[#0B1D3A]/[0.08]' : 'bg-transparent'
                  }`}
                />
              )}

              {/* LIVE CELL REFERENCE HIGHLIGHTING BOXES (Dashed colored border + Round Corner Handles / Bucu Bulat) — ONLY RENDER WHEN editingCell !== null */}
              {editingCell !== null &&
                isFormulaModeActive &&
                formulaRefBoxes.map((box, bIdx) => (
                  <div
                    key={`formula-ref-${bIdx}-${box.token.startIndex}-${box.token.normalizedText}`}
                    style={{
                      top: `${box.top}px`,
                      left: `${box.left}px`,
                      width: `${box.width}px`,
                      height: `${box.height}px`,
                      border: `2px dashed ${box.token.color.border}`,
                      backgroundColor: box.token.color.bg,
                    }}
                    className="absolute z-[15] pointer-events-none rounded-[4px] transition-all duration-75"
                  >
                    {/* Round Corner Selection Handle — Top-Left (Bucu Bulat Kiri Atas) */}
                    <div
                      role="slider"
                      aria-label={`Laras julat rujukan ${box.token.normalizedText} (penjuru kiri atas)`}
                      title={`Seret bucu bulat untuk laras julat ${box.token.normalizedText}`}
                      onPointerDown={(e) =>
                        handleFormulaRefCornerPointerDown(
                          box.token,
                          'top-left',
                          e
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        top: '-6px',
                        left: '-6px',
                        width: '12px',
                        height: '12px',
                        borderColor: box.token.color.border,
                        pointerEvents: 'auto',
                      }}
                      className="rounded-full bg-white border-2 shadow-md flex items-center justify-center touch-none cursor-nwse-resize"
                    >
                      <span
                        style={{
                          width: '5px',
                          height: '5px',
                          backgroundColor: box.token.color.border,
                        }}
                        className="rounded-full"
                      />
                    </div>

                    {/* Round Corner Selection Handle — Bottom-Right (Bucu Bulat Kanan Bawah) */}
                    <div
                      role="slider"
                      aria-label={`Laras julat rujukan ${box.token.normalizedText} (penjuru kanan bawah)`}
                      title={`Seret bucu bulat untuk laras julat ${box.token.normalizedText}`}
                      onPointerDown={(e) =>
                        handleFormulaRefCornerPointerDown(
                          box.token,
                          'bottom-right',
                          e
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'absolute',
                        bottom: '-6px',
                        right: '-6px',
                        width: '12px',
                        height: '12px',
                        borderColor: box.token.color.border,
                        pointerEvents: 'auto',
                      }}
                      className="rounded-full bg-white border-2 shadow-md flex items-center justify-center touch-none cursor-nwse-resize"
                    >
                      <span
                        style={{
                          width: '5px',
                          height: '5px',
                          backgroundColor: box.token.color.border,
                        }}
                        className="rounded-full"
                      />
                    </div>
                  </div>
                ))}
            </div>

            {/* Drawing Layer + Shapes + TextArt Floating Overlays */}
            {drawingDataUrl && (
              <img
                src={drawingDataUrl}
                alt="Lakaran Draw Lembar"
                className="absolute inset-0 w-full h-full object-contain pointer-events-none z-[18]"
              />
            )}

            {shapeItems.map((sh) => {
              const assignedMacro = sh.assignedMacroId
                ? macros.find((m) => m.id === sh.assignedMacroId)
                : undefined;
              return (
                <ShapeCanvasBox
                  key={sh.id}
                  id={sh.id}
                  presetId={sh.presetId}
                  color={sh.color}
                  fillColor={sh.fillColor}
                  strokeWidth={sh.strokeWidth || 4}
                  opacityPct={sh.opacityPct ?? 0}
                  box={{
                    leftPx: sh.xPx,
                    topPx: sh.yPx,
                    widthPx: sh.widthPx,
                    heightPx: sh.heightPx,
                    rotation: sh.rotation || 0,
                  }}
                  isSelected={selectedShapeId === sh.id}
                  labelText={sh.labelText || assignedMacro?.name}
                  macroBadgeName={assignedMacro?.name}
                  onRunMacro={
                    assignedMacro
                      ? () => handleRunMacroById(assignedMacro.id)
                      : undefined
                  }
                  onSelect={() => {
                    setSelectedShapeId(sh.id);
                    setSelectedTextArtId(null);
                    setSelectedAttachedImgId(null);
                    activatePhotoFocusMode();
                  }}
                  onChangeBox={(nextBox) => {
                    setShapeItems((prev) =>
                      prev.map((item) =>
                        item.id === sh.id
                          ? {
                              ...item,
                              xPx: nextBox.leftPx,
                              yPx: nextBox.topPx,
                              widthPx: nextBox.widthPx,
                              heightPx: nextBox.heightPx,
                              rotation: nextBox.rotation,
                            }
                          : item
                      )
                    );
                  }}
                  onDoubleTapGimbal={() => {
                    setSelectedShapeId(sh.id);
                    setSelectedAttachedImgId(null);
                    activatePhotoFocusMode();
                  }}
                  onDelete={() => {
                    pushUndoSnapshot();
                    setShapeItems((prev) =>
                      prev.filter((item) => item.id !== sh.id)
                    );
                    setSelectedShapeId(null);
                  }}
                />
              );
            })}

            {textArtItems.map((ta) => (
              <TextArtCanvasBox
                key={ta.id}
                id={ta.id}
                presetId={ta.presetId}
                text={ta.text}
                fillColor={ta.fillColor}
                strokeColor={ta.strokeColor}
                strokeWidth={ta.strokeWidth}
                opacityPct={ta.opacityPct ?? 0}
                box={{
                  leftPx: ta.xPx,
                  topPx: ta.yPx,
                  widthPx: ta.widthPx,
                  heightPx: ta.heightPx,
                  rotation: ta.rotation || 0,
                }}
                isSelected={selectedTextArtId === ta.id}
                isEditingText={editingTextArtId === ta.id}
                onSelect={() => {
                  setSelectedTextArtId(ta.id);
                  setSelectedShapeId(null);
                  setSelectedAttachedImgId(null);
                  activatePhotoFocusMode();
                }}
                onStartEditText={() => setEditingTextArtId(ta.id)}
                onStopEditText={() => setEditingTextArtId(null)}
                onChangeText={(nextText) => {
                  setTextArtItems((prev) =>
                    prev.map((item) =>
                      item.id === ta.id ? { ...item, text: nextText } : item
                    )
                  );
                }}
                onChangeBox={(nextBox) => {
                  setTextArtItems((prev) =>
                    prev.map((item) =>
                      item.id === ta.id
                        ? {
                            ...item,
                            xPx: nextBox.leftPx,
                            yPx: nextBox.topPx,
                            widthPx: nextBox.widthPx,
                            heightPx: nextBox.heightPx,
                            rotation: nextBox.rotation,
                          }
                        : item
                    )
                  );
                }}
                onDoubleTapGimbal={() => {
                  setSelectedTextArtId(ta.id);
                }}
                onDelete={() => {
                  pushUndoSnapshot();
                  setTextArtItems((prev) => prev.filter((item) => item.id !== ta.id));
                  setSelectedTextArtId(null);
                }}
              />
            ))}

          </div>
        </div>
        </div>

        {/* FLOATING DRAGGABLE POP-OUT LARAS SAIZ JADUAL LEMBAR (3-Second Hold / Double-Click) */}
        {unlockedResizeTarget && (() => {
          const targetColKey =
            unlockedResizeTarget.colKey || selectedCell.col || 'A';
          const targetRowId =
            unlockedResizeTarget.rowId || selectedCell.rowId || 1;
          const curColWidth =
            colWidths[targetColKey] ||
            activeColumns.find((c) => c.key === targetColKey)?.widthPx ||
            140;
          const curRowHeight = rowHeights[targetRowId] || rowHeight;

          return (
            <div
              role="dialog"
              aria-modal="false"
              aria-label="Laras Saiz"
              style={{
                left: `${tableResizeBoxPos.x}px`,
                top: `${tableResizeBoxPos.y}px`,
              }}
              className="fixed z-[115] w-[300px] max-w-[92vw] bg-white/98 backdrop-blur-md border-2 border-[#179448] rounded-2xl shadow-[0_18px_42px_rgba(4,13,84,0.28)] overflow-hidden select-none"
            >
              {/* Draggable Top Bar with X Close Button */}
              <div
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  e.preventDefault();
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const origX = tableResizeBoxPos.x;
                  const origY = tableResizeBoxPos.y;
                  const onMove = (ev: PointerEvent) => {
                    setTableResizeBoxPos({
                      x: Math.max(
                        8,
                        Math.min(
                          window.innerWidth - 260,
                          origX + (ev.clientX - startX)
                        )
                      ),
                      y: Math.max(
                        8,
                        Math.min(
                          window.innerHeight - 160,
                          origY + (ev.clientY - startY)
                        )
                      ),
                    });
                  };
                  const onUp = () => {
                    window.removeEventListener('pointermove', onMove);
                    window.removeEventListener('pointerup', onUp);
                    window.removeEventListener('pointercancel', onUp);
                  };
                  window.addEventListener('pointermove', onMove);
                  window.addEventListener('pointerup', onUp);
                  window.addEventListener('pointercancel', onUp);
                }}
                className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-3 py-2 flex items-center justify-between cursor-move touch-none"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Move className="w-3.5 h-3.5 text-emerald-200" />
                  <span>Laras Saiz</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUnlockedResizeTarget(null)}
                  aria-label="Tutup"
                  title="Tutup"
                  className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3 space-y-3 text-xs">
                {/* Lebar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#040D54]">Lebar</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setColWidths((prev) => ({
                            ...prev,
                            [targetColKey]: Math.max(55, curColWidth - 15),
                          }));
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-xl font-mono font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] cursor-pointer"
                      >
                        -15px
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setColWidths((prev) => ({
                            ...prev,
                            [targetColKey]: Math.min(520, curColWidth + 15),
                          }));
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-xl font-mono font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] cursor-pointer"
                      >
                        +15px
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={55}
                    max={520}
                    value={curColWidth}
                    onChange={(e) => {
                      setColWidths((prev) => ({
                        ...prev,
                        [targetColKey]: Number(e.target.value),
                      }));
                    }}
                    className="w-full accent-[#179448] cursor-pointer"
                  />
                </div>

                {/* Tinggi */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#040D54]">Tinggi</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setRowHeights((prev) => ({
                            ...prev,
                            [targetRowId]: Math.max(26, curRowHeight - 8),
                          }));
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-xl font-mono font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] cursor-pointer"
                      >
                        -8px
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRowHeights((prev) => ({
                            ...prev,
                            [targetRowId]: Math.min(260, curRowHeight + 8),
                          }));
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-xl font-mono font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] cursor-pointer"
                      >
                        +8px
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={26}
                    max={260}
                    value={curRowHeight}
                    onChange={(e) => {
                      setRowHeights((prev) => ({
                        ...prev,
                        [targetRowId]: Number(e.target.value),
                      }));
                    }}
                    className="w-full accent-[#179448] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {showRuler && (
          <InteractiveRuler
            margins={margins}
            onChangeMargins={setMargins}
            labelPrefix="Pembaris & Lajur Lembar 2.0"
            visualOnly={true}
            activeColumnLetter={selectedCell.col}
            activeColumnWidth={activeColObj?.widthPx || 150}
            onChangeActiveColumnWidth={handleChangeActiveColumnWidth}
            rowHeight={rowHeight}
            onChangeRowHeight={setRowHeight}
            zoomScale={zoomScale}
            onChangeZoomScale={setZoomScale}
            onAutoFitAllColumns={handleAutoFitAllColumns}
          />
        )}

        {/* Lembar 2.0 Multi-Sheet Tabs (Long-press, Right-click, ⋮ Menu Konteks, Rename, Warna Tab, Lindungi, Sorok/Tunjuk) */}
        {!isTypingInWorkspace && (
        <div className="shrink-0 bg-[#ECFDF5]/80 px-2.5 py-1 border-t border-emerald-200 flex items-center justify-between gap-1.5 text-xs">
          <div className="flex flex-nowrap items-center gap-1.5 font-mono overflow-x-auto w-full pb-0.5">
            {sheets.map((sh, idx) => {
              if (sh.hidden) return null;
              const isCurrentSheet = idx === activeSheetIndex;
              const isRenaming = renamingSheetIdx === idx;
              const isTabHighlighted = isCurrentSheet || allSheetsSelected;
              if (isRenaming) {
                return (
                  <form
                    key={sh.id || idx}
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleRenameSheetSubmit(idx);
                    }}
                    className="inline-flex items-center gap-1 shrink-0"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={renamingSheetValue}
                      onChange={(e) => setRenamingSheetValue(e.target.value)}
                      onBlur={() => handleRenameSheetSubmit(idx)}
                      className="min-h-[28px] w-28 px-2 py-0.5 text-xs font-bold bg-white text-[#040D54] border-2 border-[#179448] rounded-xl focus:outline-none"
                    />
                  </form>
                );
              }
              return (
                <div
                  key={sh.id || idx}
                  className="inline-flex items-center shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (sheetTabLongPressTriggeredRef.current) {
                        sheetTabLongPressTriggeredRef.current = false;
                        return;
                      }
                      setAllSheetsSelected(false);
                      handleSelectWorksheet(idx);
                    }}
                    onDoubleClick={() => {
                      setRenamingSheetIdx(idx);
                      setRenamingSheetValue(sh.name || `Helaian ${idx + 1}`);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setSheetContextMenu({
                        sheetIdx: idx,
                        x: e.clientX,
                        y: e.clientY,
                      });
                    }}
                    onPointerDown={(e) => {
                      if (e.button === 2) return;
                      sheetTabLongPressTriggeredRef.current = false;
                      sheetTabLongPressStartRef.current = {
                        x: e.clientX,
                        y: e.clientY,
                      };
                      if (sheetTabLongPressTimerRef.current !== null) {
                        window.clearTimeout(sheetTabLongPressTimerRef.current);
                      }
                      sheetTabLongPressTimerRef.current = window.setTimeout(() => {
                        sheetTabLongPressTriggeredRef.current = true;
                        setSheetContextMenu({
                          sheetIdx: idx,
                          x: e.clientX,
                          y: e.clientY,
                        });
                      }, 480);
                    }}
                    onPointerMove={(e) => {
                      const st = sheetTabLongPressStartRef.current;
                      if (!st) return;
                      if (Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
                        if (sheetTabLongPressTimerRef.current !== null) {
                          window.clearTimeout(sheetTabLongPressTimerRef.current);
                          sheetTabLongPressTimerRef.current = null;
                        }
                      }
                    }}
                    onPointerUp={() => {
                      if (sheetTabLongPressTimerRef.current !== null) {
                        window.clearTimeout(sheetTabLongPressTimerRef.current);
                        sheetTabLongPressTimerRef.current = null;
                      }
                      sheetTabLongPressStartRef.current = null;
                    }}
                    onPointerCancel={() => {
                      if (sheetTabLongPressTimerRef.current !== null) {
                        window.clearTimeout(sheetTabLongPressTimerRef.current);
                        sheetTabLongPressTimerRef.current = null;
                      }
                      sheetTabLongPressStartRef.current = null;
                    }}
                    style={
                      sh.tabColor
                        ? {
                            borderBottomWidth: '3px',
                            borderBottomColor: sh.tabColor,
                          }
                        : undefined
                    }
                    title="Klik buka helaian · Tekan lama / klik kanan / ⋮ untuk Menu Helaian"
                    className={`min-h-[28px] px-2.5 py-0.5 text-xs font-bold rounded-xl border transition-colors flex items-center gap-1.5 whitespace-nowrap select-none cursor-pointer ${
                      isTabHighlighted
                        ? allSheetsSelected && !isCurrentSheet
                          ? 'bg-emerald-100 text-[#064E3B] border-[#179448] ring-1 ring-[#179448]'
                          : 'bg-[#179448] text-white border-[#0F6B33] shadow-sm'
                        : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    {sh.protected && (
                      <Lock className="w-3 h-3 shrink-0 opacity-90" />
                    )}
                    {sh.tabColor && !isCurrentSheet && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: sh.tabColor }}
                      />
                    )}
                    <span>{sh.name || `Helaian ${idx + 1}`}</span>
                    {isCurrentSheet && (
                      <>
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={`Ubah nama ${sh.name || `Helaian ${idx + 1}`}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setRenamingSheetIdx(idx);
                            setRenamingSheetValue(
                              sh.name || `Helaian ${idx + 1}`
                            );
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.stopPropagation();
                              setRenamingSheetIdx(idx);
                              setRenamingSheetValue(
                                sh.name || `Helaian ${idx + 1}`
                              );
                            }
                          }}
                          className="opacity-80 hover:opacity-100 p-0.5"
                        >
                          <Pencil className="w-3 h-3" />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={`Menu helaian ${sh.name || `Helaian ${idx + 1}`}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const rect = (
                              e.currentTarget as HTMLElement
                            ).getBoundingClientRect();
                            setSheetContextMenu({
                              sheetIdx: idx,
                              x: rect.left,
                              y: rect.top,
                            });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.stopPropagation();
                              setSheetContextMenu({
                                sheetIdx: idx,
                                x: 40,
                                y: 40,
                              });
                            }
                          }}
                          className="opacity-85 hover:opacity-100 p-0.5 -mr-1 rounded hover:bg-white/20"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleAddWorksheet}
              title="Tambah Helaian Baharu (Add Sheet)"
              className="min-h-[28px] px-2.5 py-0.5 bg-white text-[#0F6B33] font-bold rounded-xl border border-emerald-200 hover:bg-emerald-50 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Helaian</span>
            </button>

            {isActiveSheetProtected && (
              <button
                type="button"
                onClick={() => handleToggleProtectSheet(activeSheetIndex)}
                title="Klik untuk buka kunci helaian"
                className="min-h-[28px] px-2 py-0.5 bg-amber-100 text-amber-800 font-bold rounded-xl border border-amber-300 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>Baca Sahaja</span>
              </button>
            )}

            {sheets.some((s) => s.hidden) && (
              <button
                type="button"
                onClick={() => {
                  const firstHidden = sheets.findIndex((s) => s.hidden);
                  if (firstHidden >= 0) handleUnhideSheet(firstHidden);
                }}
                title="Tunjuk helaian yang disorok"
                className="min-h-[28px] px-2 py-0.5 bg-white text-[#0F6B33] font-bold rounded-xl border border-emerald-300 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3 h-3" />
                <span>Tunjuk ({sheets.filter((s) => s.hidden).length})</span>
              </button>
            )}

            {sheets.length > 1 && (
              <button
                type="button"
                onClick={handleDeleteActiveWorksheet}
                title="Padam Helaian Semasa"
                className="min-h-[28px] px-2 py-0.5 bg-white text-rose-700 rounded-xl border border-rose-200 hover:bg-rose-50 flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Compact Zoom Control (50% - 200%, selaras dengan cubit-zum & Ctrl+Scroll) */}
          <div className="flex items-center gap-1 shrink-0 pl-1.5 border-l border-emerald-200">
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(50, z - 10))}
              title="Zum Keluar Grid Lembar"
              aria-label="Zum Keluar"
              className="w-7 h-7 rounded-lg bg-white text-[#0F6B33] border border-emerald-200 hover:bg-emerald-50 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(100)}
              title="Tetap Semula Zum 100%"
              className="min-h-[28px] min-w-[42px] px-1.5 rounded-lg bg-white text-[#040D54] border border-emerald-200 hover:bg-emerald-50 font-mono text-[11px] font-bold tabular-nums cursor-pointer"
            >
              {zoomScale}%
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(200, z + 10))}
              title="Zum Masuk Grid Lembar"
              aria-label="Zum Masuk"
              className="w-7 h-7 rounded-lg bg-white text-[#0F6B33] border border-emerald-200 hover:bg-emerald-50 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
        )}
      </div>

      {/* Legacy Lembar Image Gimbal overlays & dialogs removed in favor of direct touch + micro bottom-center Rotate & Move controls */}


      {/* UNIFIED BOTTOM DOCK: BAR FORMULA (fx) + BAR SIMBOL FORMULA (MOD MENAIP) / BAR TAB & SUB-TOOLBAR (MOD BIASA) */}
      <div className="shrink-0 relative z-40 mt-1.5 w-full">
        <div
          ref={ribbonContainerRef}
          className="relative rounded-t-[20px] border-t border-x border-emerald-200 bg-white/95 backdrop-blur-md shadow-[0_-10px_30px_rgba(4,13,84,0.14)]"
        >
          {/* Always-mounted hidden file inputs so closing ribbon menus or focus mode never unmounts them */}
          <input
            ref={bgImageUploadRef}
            type="file"
            accept={ACCEPT_IMAGE_FILES}
            onChange={handleBgImageFileUpload}
            className="hidden"
          />
          <input
            ref={insertDeviceImageRef}
            type="file"
            accept={ACCEPT_IMAGE_FILES}
            multiple
            onChange={handleInsertDeviceImageUpload}
            className="hidden"
          />

          {/* SMART BOTTOM FORMULA BAR (fx) — Tepat Di Atas Bar Tab/Format (Mod Biasa) atau Bar Simbol Formula (Mod Menaip) */}
          <div className="relative z-30 shrink-0 px-2 py-1.5 bg-[#ECFDF5]/95 border-b border-emerald-200 rounded-t-[19px] flex items-center gap-1.5 sm:gap-2">
            {/* Penunjuk Sel Aktif (cth: C10) */}
            <div
              title={`Sel aktif: ${selectedCell.col}${selectedCell.rowId}`}
              className="min-w-[52px] sm:min-w-[60px] h-9 px-2 bg-white border border-emerald-200 rounded-xl flex items-center justify-center font-mono text-[13px] font-bold text-[#0F6B33] shrink-0 shadow-xs select-none"
            >
              {selectedCell.col}
              {selectedCell.rowId}
            </div>

            <div
              className={`px-1 font-serif italic font-bold text-[15px] select-none shrink-0 transition-colors ${
                isFormulaModeActive ? 'text-[#16A34A] scale-105' : 'text-[#179448]'
              }`}
            >
              fx
            </div>

            <div className="relative flex-1 min-w-0 h-9">
              {/* Synchronized Colored Coordinate Text Layer (Matches Dashed Cell Highlight Boxes) */}
              {isFormulaModeActive && activeCellValue.length > 0 && (
                <div
                  ref={fxOverlayScrollRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 px-3 flex items-center overflow-hidden whitespace-pre font-mono text-[13px] sm:text-[15px]"
                >
                  {activeFormulaSegments.map((seg, sIdx) =>
                    seg.isRef && seg.color ? (
                      <span
                        key={`${sIdx}-${seg.text}`}
                        style={{
                          color: seg.color.text,
                          backgroundColor: seg.color.chipBg,
                          borderBottom: `2px dashed ${seg.color.border}`,
                        }}
                        className="font-bold rounded-xs px-[1px]"
                      >
                        {seg.text}
                      </span>
                    ) : (
                      <span key={sIdx} className="text-[#040D54]">
                        {seg.text}
                      </span>
                    )
                  )}
                </div>
              )}

              <input
                type="text"
                data-fx-input="true"
                data-formula-bar="true"
                enterKeyHint="done"
                value={activeCellValue}
                onScroll={(e) => {
                  if (fxOverlayScrollRef.current) {
                    fxOverlayScrollRef.current.scrollLeft =
                      e.currentTarget.scrollLeft;
                  }
                }}
                onFocus={(e) => {
                  pushUndoSnapshot(false);
                  const curSel = selectedCellRef.current;
                  setEditingCell(curSel);
                  editingCellRef.current = curSel;
                  markTypingActive();
                  activeFormulaInputSourceRef.current = 'fx';
                  setFormulaBeforeEditValue(activeCellValue);
                  const pos =
                    e.currentTarget.selectionStart ?? activeCellValue.length;
                  updateFormulaCaret(pos);
                  const startsWithEq = activeCellValue.trim().startsWith('=');
                  setIsFormulaEditing(startsWithEq);
                  isFormulaEditingRef.current = startsWithEq;
                }}
                onBlur={() => {
                  scheduleTypingBlurCheck();
                }}
                onKeyDown={(e) => {
                  if (e.key === ' ') {
                    // Kekunci Space hanyalah aksara ruang biasa semasa menaip — jangan sahkan atau lepaskan formula
                    e.stopPropagation();
                    return;
                  }
                  if (e.key === 'Enter' && !e.shiftKey) {
                    commitFormula(e);
                  } else if (e.key === 'Escape') {
                    cancelFormulaEditing(e);
                  }
                }}
                onChange={(e) => {
                  setHasActiveEditWork(true);
                  const curSel = selectedCellRef.current;
                  if (!editingCellRef.current) {
                    setEditingCell(curSel);
                    editingCellRef.current = curSel;
                  }
                  markTypingActive();
                  activeFormulaInputSourceRef.current = 'fx';
                  pointedTokenRangeRef.current = null;
                  const nextVal = e.target.value;
                  const nextCaret =
                    e.target.selectionStart ?? nextVal.length;
                  updateFormulaCaret(nextCaret);
                  const nextIsFormula = nextVal.trim().startsWith('=');
                  setIsFormulaEditing(nextIsFormula);
                  isFormulaEditingRef.current = nextIsFormula;
                  if (!nextIsFormula) {
                    setFormulaRefBoxes([]);
                  }
                  if (cellTypingTimerRef.current) {
                    window.clearTimeout(cellTypingTimerRef.current);
                  }
                  cellTypingTimerRef.current = window.setTimeout(() => {
                    pushUndoSnapshot();
                  }, 800);
                  handleCellChange(
                    curSel.rowId,
                    curSel.col,
                    nextVal
                  );
                }}
                onClick={(e) => {
                  const curSel = selectedCellRef.current;
                  setEditingCell(curSel);
                  editingCellRef.current = curSel;
                  markTypingActive();
                  activeFormulaInputSourceRef.current = 'fx';
                  pointedTokenRangeRef.current = null;
                  updateFormulaCaret(
                    e.currentTarget.selectionStart ?? e.currentTarget.value.length
                  );
                  const startsWithEq = e.currentTarget.value.trim().startsWith('=');
                  setIsFormulaEditing(startsWithEq);
                  isFormulaEditingRef.current = startsWithEq;
                }}
                onKeyUp={(e) => {
                  updateFormulaCaret(
                    e.currentTarget.selectionStart ?? e.currentTarget.value.length
                  );
                }}
                onSelect={(e) => {
                  updateFormulaCaret(
                    e.currentTarget.selectionStart ?? e.currentTarget.value.length
                  );
                }}
                placeholder={`Masukkan nilai atau formula bagi sel ${selectedCell.col}${selectedCell.rowId} (cth: =SUM(E1:E7), =AVERAGE(D1:D5), =IF(D1>0,"LULUS","SEMAK"))`}
                className={`w-full h-9 px-3 bg-white border rounded-xl font-mono text-[13px] sm:text-[15px] focus:outline-none focus:ring-2 focus:ring-[#179448] ${
                  isFormulaModeActive
                    ? 'border-[#179448] text-transparent caret-[#040D54]'
                    : 'border-emerald-200 text-[#040D54]'
                }`}
              />
            </div>

            {/* Butang Batal (×) & Sahkan (✓) sentiasa tersedia kemas di kanan Bar Formula */}
            <div
              className="flex items-center gap-1 shrink-0 relative z-50"
              onPointerDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                disabled={editingCell === null && !isTypingInWorkspace}
                onPointerDown={(e) => {
                  if (editingCell !== null || isTypingInWorkspace) {
                    cancelFormulaEditing(e);
                  }
                }}
                onClick={(e) => {
                  if (editingCell !== null || isTypingInWorkspace) {
                    cancelFormulaEditing(e);
                  }
                }}
                title="Batal suntingan sel (Esc)"
                aria-label="Batal suntingan"
                className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
                  editingCell !== null || isTypingInWorkspace
                    ? 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50 active:bg-rose-600 active:text-white shadow-xs cursor-pointer'
                    : 'bg-white/70 border-emerald-200/80 text-slate-400 opacity-65 cursor-default'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  if (editingCell !== null || isTypingInWorkspace) {
                    commitFormula(e);
                  } else {
                    e.preventDefault();
                    blurAllFormulaAndCellInputs();
                  }
                }}
                onClick={(e) => {
                  if (editingCell !== null || isTypingInWorkspace) {
                    commitFormula(e);
                  } else {
                    e.preventDefault();
                    blurAllFormulaAndCellInputs();
                  }
                }}
                title="Sahkan suntingan & kira nilai sel (Enter)"
                aria-label="Sahkan suntingan"
                className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                  editingCell !== null || isTypingInWorkspace
                    ? 'bg-[#16A34A] border-[#0F6B33] text-white hover:bg-[#15803D] active:scale-95 shadow-sm'
                    : 'bg-emerald-50 border-emerald-200 text-[#179448] hover:bg-emerald-100'
                }`}
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* FLOATING FORMULA AUTOCOMPLETE DROPDOWN — Muncul TEPAT DI ATAS Bar Formula (bottom: calc(100% + 8px)), padat & boleh ditutup */}
            {isFormulaModeActive &&
              !isFormulaHelpDismissed &&
              formulaAssistState.mode === 'autocomplete' && (
                <div
                  role="listbox"
                  aria-label="Cadangan Fungsi Hamparan"
                  style={{ bottom: 'calc(100% + 8px)' }}
                  onPointerDown={(e) => {
                    // Prevent input blur so mobile keyboard stays open
                    e.preventDefault();
                  }}
                  className="absolute left-2 right-2 sm:left-[72px] sm:right-auto sm:w-[440px] z-[140] bg-white/98 backdrop-blur-md border-2 border-[#179448] rounded-2xl shadow-[0_-12px_32px_rgba(4,13,84,0.22)] overflow-hidden"
                >
                  <div className="px-3 py-1.5 bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white flex items-center justify-between gap-2 text-[12px] font-bold">
                    <span className="truncate">
                      Cadangan Fungsi ({formulaAssistState.prefix})
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-emerald-100 font-mono text-[11px] hidden sm:inline">
                        Ketik untuk sisip
                      </span>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsFormulaHelpDismissed(true);
                        }}
                        title="Tutup cadangan formula"
                        aria-label="Tutup cadangan formula"
                        className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-[156px] overflow-y-auto divide-y divide-emerald-100">
                    {formulaAssistState.suggestions.map((fnSpec) => (
                      <button
                        key={fnSpec.name}
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSelectAutocompleteFunction(
                            fnSpec,
                            formulaAssistState.tokenStart,
                            formulaAssistState.tokenEnd
                          );
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-emerald-50/90 active:bg-emerald-100/90 transition-colors flex flex-col gap-0.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded-md bg-[#ECFDF5] border border-emerald-300 font-mono text-[13px] font-extrabold text-[#0F6B33] shrink-0">
                            {fnSpec.name}
                          </span>
                          <span className="font-mono text-[12px] text-[#040D54] truncate">
                            {fnSpec.signature}
                          </span>
                        </div>
                        <p className="text-[12px] text-slate-600 leading-snug line-clamp-1">
                          {fnSpec.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* FLOATING SYNTAX TOOLTIP CAPSULE — Muncul TEPAT DI ATAS Bar Formula (bottom: calc(100% + 8px)), padat & boleh ditutup */}
            {isFormulaModeActive &&
              !isFormulaHelpDismissed &&
              formulaAssistState.mode === 'syntax' && (
                <div
                  role="status"
                  aria-live="polite"
                  style={{ bottom: 'calc(100% + 8px)' }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                  }}
                  className="absolute left-2 right-2 sm:left-[72px] sm:right-auto sm:max-w-[520px] max-h-[116px] overflow-y-auto z-[140] bg-[#0B1D3A]/98 backdrop-blur-md text-white border-2 border-[#179448] rounded-2xl px-3 py-2 shadow-[0_-12px_32px_rgba(4,13,84,0.26)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-0.5 font-mono text-[13px] min-w-0">
                      <span className="font-extrabold text-[#4ADE80]">
                        {formulaAssistState.fnSpec.name}(
                      </span>
                      {formulaAssistState.fnSpec.params.map((param, pIdx) => {
                        const totalParams = formulaAssistState.fnSpec.params.length;
                        const effectiveActiveIdx = Math.min(
                          formulaAssistState.activeParamIndex,
                          totalParams - 1
                        );
                        const isCurrentParam = pIdx === effectiveActiveIdx;
                        return (
                          <React.Fragment key={`${param}-${pIdx}`}>
                            <span
                              className={
                                isCurrentParam
                                  ? 'font-extrabold text-[#FACC15] bg-white/15 px-1.5 py-0.5 rounded-md underline decoration-2 underline-offset-4'
                                  : 'text-slate-300 font-normal'
                              }
                            >
                              {param}
                            </span>
                            {pIdx < totalParams - 1 && (
                              <span className="text-slate-400 mr-1">,</span>
                            )}
                          </React.Fragment>
                        );
                      })}
                      <span className="font-extrabold text-[#4ADE80]">)</span>
                    </div>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsFormulaHelpDismissed(true);
                      }}
                      title="Tutup bantuan sintaks formula"
                      aria-label="Tutup bantuan sintaks formula"
                      className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 text-[12px] text-emerald-100 leading-snug line-clamp-2">
                    {formulaAssistState.fnSpec.description}
                  </div>
                </div>
              )}
          </div>

          {/* MOD MENAIP: BAR PINTASAN SIMBOL FORMULA MENDATAR (Gantikan sementara bar tab/format teks tepat di atas papan kekunci) */}
          {isTypingInWorkspace && (
            <div
              role="toolbar"
              aria-label="Bar Pintasan Simbol Formula"
              onPointerDown={(e) => {
                // Kekalkan fokus input supaya papan kekunci mudah alih tidak tertutup
                e.preventDefault();
              }}
              className="bg-[#ECFDF5]/95 px-2 py-1.5 flex items-center gap-1.5 overflow-x-auto"
            >
              {MOBILE_FORMULA_SHORTCUT_SYMBOLS.map((item) => (
                <button
                  key={item.symbol}
                  type="button"
                  title={item.title}
                  aria-label={item.title}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleInsertFormulaSymbol(item.symbol);
                  }}
                  className="min-w-[38px] flex-1 sm:flex-none h-9 px-2.5 rounded-xl bg-white border border-emerald-200 text-[#040D54] font-mono text-[15px] font-extrabold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] shadow-xs flex items-center justify-center shrink-0 select-none cursor-pointer transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {!isTypingInWorkspace && !isWritingFocusMode && (
            <div
              role="tablist"
              aria-label="Tab Menu Lembar 2.0"
              className="bg-[#ECFDF5]/90 px-2 py-1.5 flex items-center justify-between gap-1.5"
            >
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto w-full pb-0.5">
                {(
                  [
                    { key: 'file', label: 'Fail' },
                    { key: 'home', label: 'Tulis' },
                    { key: 'table', label: 'Jadual' },
                    { key: 'photo', label: 'Gambar' },
                    { key: 'insert', label: 'Bubuh' },
                    { key: 'pagelayout', label: 'Letak' },
                    { key: 'view', label: 'Paparan' },
                    { key: 'formula', label: 'Formula' },
                  ] as Array<{ key: ExcelRibbonTab; label: string }>
                ).map((t) => {
                  const isActive = ribbonTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="tab"
                      aria-label={t.key === 'photo' ? 'Foto & Grafik' : t.label}
                      title={t.key === 'photo' ? 'Foto & Grafik' : t.label}
                      aria-selected={isActive}
                      aria-expanded={isActive}
                      data-active={isActive ? 'true' : undefined}
                      onClick={() =>
                        setRibbonTab((prev) => (prev === t.key ? null : t.key))
                      }
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none rounded-2xl border-2 transition-all whitespace-nowrap shrink-0 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        isActive
                          ? 'bg-[#179448] text-white border-[#064E3B] shadow-[0_4px_12px_rgba(23,148,72,0.32)]'
                          : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                      }`}
                    >
                      {t.key === 'file' ? (
                        <FolderOpen className="w-4 h-4 shrink-0" />
                      ) : t.key === 'home' ? (
                        <Pencil className="w-4 h-4 shrink-0" />
                      ) : t.key === 'table' ? (
                        <TableIcon className="w-4 h-4 shrink-0" />
                      ) : t.key === 'photo' ? (
                        <ImageIcon className="w-4 h-4 shrink-0" />
                      ) : t.key === 'insert' ? (
                        <Plus className="w-4 h-4 shrink-0" />
                      ) : t.key === 'pagelayout' ? (
                        <LayoutTemplate className="w-4 h-4 shrink-0" />
                      ) : t.key === 'view' ? (
                        <Eye className="w-4 h-4 shrink-0" />
                      ) : (
                        <span className="inline-flex items-center gap-0.5 leading-none">
                          <Calculator className="w-4 h-4 shrink-0" />
                          <span className="font-serif italic font-extrabold text-[12px] leading-none">
                            fx
                          </span>
                        </span>
                      )}
                      <span className="leading-none">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AUTO-LAUNCHED WRITING FOCUS HOME BAR (Horizontal Swipe + Top-Right ✓ Restore Tabs Button) */}
          {!isTypingInWorkspace && focusRibbonMode === 'home' && (
            <div className="relative bg-[#ECFDF5]/95 px-2 pt-2 pb-2">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocusRibbonMode(null);
                  setRibbonTab(null);
                  setIsTypingInWorkspace(false);
                  if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                  }
                  closeRibbonMenus();
                }}
                title="Tamat menulis — kembalikan tab menu utama"
                aria-label="Tamat menulis dan kembalikan tab menu"
                className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#179448] hover:bg-[#0F6B33] text-white border border-[#0F6B33] shadow-md flex items-center justify-center cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4 stroke-[2.75]" />
              </button>

              {showFontTypeMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 bg-white/98 border border-emerald-200 rounded-xl shadow-xl p-2 flex flex-wrap items-center gap-1.5 max-w-[340px] max-h-56 overflow-y-auto">
                  {PEJABAT_FONT_OPTIONS.map((f) => (
                    <button
                      key={f.val}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setActiveCellFontFamily(f.val);
                        setShowFontTypeMenu(false);
                      }}
                      style={{ fontFamily: f.css }}
                      className={`min-h-[32px] px-2.5 py-1 text-[13px] font-bold rounded-lg border cursor-pointer ${
                        (activeLembarToolbarFont || activeCellStyle.fontFamily || 'sans') === f.val
                          ? 'bg-[#179448] text-white border-[#0F6B33]'
                          : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              {showFontSizeMenu && (
                <div className="absolute left-12 bottom-full mb-1.5 z-50 bg-white/98 border border-emerald-200 rounded-xl shadow-xl p-2 flex flex-wrap items-center gap-1 max-w-[300px]">
                  {LEMBAR_BENTANG_FONT_SIZES.map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setActiveCellFontSize(pt);
                        setShowFontSizeMenu(false);
                      }}
                      className={`min-h-[30px] px-2 py-0.5 text-[13px] font-mono font-bold rounded-lg border cursor-pointer ${
                        activeCellStyle.fontSizePt === pt
                          ? 'bg-[#179448] text-white border-[#0F6B33]'
                          : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      {pt}pt
                    </button>
                  ))}
                </div>
              )}

              {showFontColorMenu && (
                <div className="absolute left-16 bottom-full mb-1.5 z-50 bg-white/98 border border-emerald-200 rounded-xl shadow-xl p-2">
                  <ClassicPaletteGrid
                    selectedColor={activeLembarToolbarColor || activeCellStyle.textColor || '#0A0A0A'}
                    onSelectColor={(hex) => {
                      handleSetActiveCellFontColor(hex);
                      setShowFontColorMenu(false);
                    }}
                  />
                </div>
              )}

              {showFontBgMenu && (
                <div className="absolute left-24 bottom-full mb-1.5 z-50 bg-white/98 border border-emerald-200 rounded-xl shadow-xl p-2 space-y-1.5">
                  <ClassicPaletteGrid
                    selectedColor={activeCellStyle.fontBgColor || '#FFFF00'}
                    onSelectColor={(hex) => {
                      handleSetActiveCellFontBgColor(hex);
                      setShowFontBgMenu(false);
                    }}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleSetActiveCellFontBgColor('');
                      setShowFontBgMenu(false);
                    }}
                    className="w-full py-1 text-[12px] font-bold bg-emerald-50 text-[#0F6B33] rounded-lg border border-emerald-200"
                  >
                    Tiada Latar Tulisan
                  </button>
                </div>
              )}

              {showPenomborMenu && (
                <div className="absolute right-20 bottom-full mb-1.5 z-50 bg-white/98 border border-emerald-200 rounded-xl shadow-xl p-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      applyActiveCellPenombor('number');
                      setShowPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-2.5 py-1 text-[13px] font-bold bg-[#179448] text-white rounded-lg"
                  >
                    1. 2. 3.
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      applyActiveCellPenombor('bullet');
                      setShowPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-2.5 py-1 text-[13px] font-bold bg-white text-[#040D54] border border-emerald-200 rounded-lg"
                  >
                    • Bullet
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      applyActiveCellPenombor('clear');
                      setShowPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-2.5 py-1 text-[13px] font-bold bg-white text-rose-700 border border-rose-200 rounded-lg"
                  >
                    Padam
                  </button>
                </div>
              )}

              {showTextScalingMenu && (
                <div className="absolute right-8 bottom-full mb-1.5 z-50 bg-white/98 border border-emerald-200 rounded-xl shadow-xl p-2.5 space-y-2 min-w-[235px]">
                  <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#040D54]">
                    <span>Line Spacing</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => adjustActiveCellTextScaling('lineHeight', -0.15)}
                        className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                      >
                        -
                      </button>
                      <span className="font-mono w-10 text-center">
                        {(activeCellStyle.lineHeight || 1.25).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => adjustActiveCellTextScaling('lineHeight', 0.15)}
                        className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#040D54]">
                    <span>Text Spacing</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => adjustActiveCellTextScaling('letterSpacingPx', -0.5)}
                        className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                      >
                        -
                      </button>
                      <span className="font-mono w-10 text-center">
                        {activeCellStyle.letterSpacingPx || 0}px
                      </span>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => adjustActiveCellTextScaling('letterSpacingPx', 0.5)}
                        className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#040D54]">
                    <span>Paragraph Spacing</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => adjustActiveCellTextScaling('paragraphSpacingPx', -2)}
                        className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                      >
                        -
                      </button>
                      <span className="font-mono w-10 text-center">
                        {activeCellStyle.paragraphSpacingPx || 0}px
                      </span>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => adjustActiveCellTextScaling('paragraphSpacingPx', 2)}
                        className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleLembarCut();
                  }}
                  title="Potong (Ctrl+X)"
                  aria-label="Potong (Ctrl+X)"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    lembarClipboard?.mode === 'cut'
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Scissors className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Potong</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleLembarCopy();
                  }}
                  title="Salin (Ctrl+C)"
                  aria-label="Salin (Ctrl+C)"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap bg-white text-[#040D54]"
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Salin</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    void handleLembarPaste();
                  }}
                  title="Tampal (Ctrl+V)"
                  aria-label="Tampal (Ctrl+V)"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap bg-white text-[#040D54]"
                >
                  <ClipboardPaste className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tampal</span>
                </button>
                <div className="h-9 w-px bg-emerald-300/80 mx-0.5 shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    toggleActiveCellStyle('bold');
                  }}
                  title={`Bold (${activeCellKey})`}
                  aria-label="Bold"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    activeCellStyle.bold ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Bold className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tebal</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    toggleActiveCellStyle('italic');
                  }}
                  title={`Italic (${activeCellKey})`}
                  aria-label="Italic"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    activeCellStyle.italic ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Italic className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Condong</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    toggleActiveCellStyle('strike');
                  }}
                  title={`Strike (${activeCellKey})`}
                  aria-label="Strike"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    activeCellStyle.strike ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Strikethrough className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Coret</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    toggleActiveCellStyle('underline');
                  }}
                  title={`Underline (${activeCellKey})`}
                  aria-label="Underline"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    activeCellStyle.underline ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Underline className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    cycleActiveCellAlign();
                  }}
                  title="Tukar Jajar (Kiri / Justify / Tengah / Kanan)"
                  aria-label="Jajar Teks"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  {activeCellStyle.align === 'justify' ? (
                    <AlignJustify className="w-4 h-4 text-[#179448] shrink-0" />
                  ) : activeCellStyle.align === 'center' ? (
                    <AlignCenter className="w-4 h-4 text-[#179448] shrink-0" />
                  ) : activeCellStyle.align === 'right' ? (
                    <AlignRight className="w-4 h-4 text-[#179448] shrink-0" />
                  ) : (
                    <AlignLeft className="w-4 h-4 text-[#179448] shrink-0" />
                  )}
                  <span className="leading-none">Jajar</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontTypeMenu((v) => !v);
                  }}
                  title="Font Type"
                  aria-label="Font Type"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showFontTypeMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Type className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Fon</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontTypeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontSizeMenu((v) => !v);
                  }}
                  title="Font Size"
                  aria-label="Font Size"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showFontSizeMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <ALargeSmall className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Saiz</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontBgMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontColorMenu((v) => !v);
                  }}
                  title="Font Color"
                  aria-label="Font Color"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showFontColorMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Warna</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontBgMenu((v) => !v);
                  }}
                  title="Font Background"
                  aria-label="Font Background"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showFontBgMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Highlighter className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Latar</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowTextScalingMenu(false);
                    setShowPenomborMenu((v) => !v);
                  }}
                  title="Penombor"
                  aria-label="Penombor"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showPenomborMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <ListOrdered className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Penombor</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu((v) => !v);
                  }}
                  title="Text Scaling (Line, Text & Paragraph Spacing)"
                  aria-label="Text Scaling"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showTextScalingMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                  }`}
                >
                  <Scaling className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Jarak</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowTextArtModal(true);
                  }}
                  title="Kotak Teks (TextArt Studio)"
                  aria-label="Kotak Teks"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[56px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#179448] shrink-0" />
                  <span className="leading-none">Kotak Teks</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    adjustActiveCellIndent(8);
                  }}
                  title="Indent Right"
                  aria-label="Indent Right"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <IndentIncrease className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Inden +</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    adjustActiveCellIndent(-8);
                  }}
                  title="Indent Left"
                  aria-label="Indent Left"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <IndentDecrease className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Inden -</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowChangeCaseMenu((v) => !v);
                  }}
                  title="Tukar Huruf (Change Case)"
                  aria-label="Tukar"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 text-[11px] font-extrabold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                    showChangeCaseMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54] hover:bg-emerald-50'
                  }`}
                >
                  <span className="text-[15px] font-black leading-4">Aa</span>
                  <span className="leading-none">Tukar</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleOpenLembarPautanDialog();
                  }}
                  title="Pautan (HTTP Hyperlink)"
                  aria-label="Pautan"
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Link2 className="w-4 h-4 text-[#179448] shrink-0" />
                  <span className="leading-none">Pautan</span>
                </button>
              </div>
              {showChangeCaseMenu && (
                <div className="mt-1.5">
                  <TukarCasePanel
                    isOpen={showChangeCaseMenu}
                    accentBorderClass="border-emerald-200"
                    accentBgClass="hover:bg-emerald-50"
                    onSelectMode={(mode) => {
                      handleApplyLembarChangeCase(mode);
                      setShowChangeCaseMenu(false);
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* AUTO-LAUNCHED TABLE FOCUS BAR */}
          {!isTypingInWorkspace && focusRibbonMode === 'table' && (
            <div className="relative bg-[#ECFDF5]/95 px-2 pt-2 pb-2">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocusRibbonMode(null);
                  setRibbonTab(null);
                  closeRibbonMenus();
                }}
                title="Tamat suntingan jadual — kembalikan tab menu utama"
                aria-label="Selesai suntingan jadual dan kembalikan tab menu"
                className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#179448] hover:bg-[#0F6B33] text-white border border-[#0F6B33] shadow-md flex items-center justify-center cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4 stroke-[2.75]" />
              </button>

              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    closeRibbonMenus();
                    setShowGarisSelMenu(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    showGarisSelMenu
                      ? 'bg-[#179448] text-white border-[#064E3B] shadow-sm'
                      : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                  }`}
                >
                  <Grid className={`w-4 h-4 shrink-0 ${showGarisSelMenu ? 'text-white' : 'text-[#179448]'}`} />
                  <span className="leading-none">Garis Sel</span>
                </button>

                <div className="min-h-[52px] flex items-center gap-1 px-2 py-1 bg-white border border-emerald-200 rounded-2xl shrink-0">
                  <span className="text-[11.5px] font-bold text-[#0F6B33] whitespace-nowrap">
                    Jadual:
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={250}
                    aria-label="Bilangan Baris Jadual"
                    value={customRowInput}
                    onChange={(e) =>
                      setCustomRowInput(
                        Math.max(1, Math.min(250, Number(e.target.value) || 1))
                      )
                    }
                    className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-emerald-200 rounded-lg"
                  />
                  <span className="text-[13px] font-bold text-[#040D54]">×</span>
                  <input
                    type="number"
                    min={1}
                    max={ALL_COLUMN_LETTERS.length}
                    aria-label="Bilangan Lajur Jadual"
                    value={customColInput}
                    onChange={(e) =>
                      setCustomColInput(
                        Math.max(
                          1,
                          Math.min(
                            ALL_COLUMN_LETTERS.length,
                            Number(e.target.value) || 1
                          )
                        )
                      )
                    }
                    className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-emerald-200 rounded-lg"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleApplyCustomTableDimensions()}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[42px] px-2.5 py-1 bg-white text-[#040D54] border-2 border-emerald-200 text-[11px] font-bold leading-none rounded-xl hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] whitespace-nowrap transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#179448] shrink-0" />
                    <span className="leading-none">Meja</span>
                  </button>
                </div>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSplitActiveCell()}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Split className="w-4 h-4 text-[#179448] shrink-0" />
                  <span className="leading-none">Kerat Sel</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleMergeCells()}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Merge className="w-4 h-4 text-[#179448] shrink-0" />
                  <span className="leading-none">Gabung Sel</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSplitTableAtRow()}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Split className="w-4 h-4 text-[#179448] shrink-0" />
                  <span className="leading-none">Kerat Meja</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleMergeTableGaps()}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Merge className="w-4 h-4 text-[#179448] shrink-0" />
                  <span className="leading-none">Gabung Meja</span>
                </button>
              </div>
            </div>
          )}

          {/* AUTO-LAUNCHED PHOTO FOCUS BAR */}
          {!isTypingInWorkspace && focusRibbonMode === 'photo' && (() => {
            const mediaTarget = getActiveLembarMediaTarget();
            const curFill =
              mediaTarget?.kind === 'textart'
                ? mediaTarget.item.fillColor ?? lembarShapeFillColor
                : mediaTarget?.kind === 'shape'
                ? mediaTarget.item.fillColor ?? lembarShapeFillColor
                : mediaTarget?.kind === 'image'
                ? mediaTarget.item.fillColor ?? lembarShapeFillColor
                : lembarShapeFillColor;
            const curStroke =
              mediaTarget?.kind === 'textart'
                ? mediaTarget.item.strokeColor ?? lembarShapeStrokeColor
                : mediaTarget?.kind === 'shape'
                ? mediaTarget.item.color
                : mediaTarget?.kind === 'image'
                ? mediaTarget.item.borderColor ?? lembarShapeStrokeColor
                : lembarShapeStrokeColor;
            const curStrokeWidth =
              mediaTarget?.kind === 'textart'
                ? mediaTarget.item.strokeWidth ?? lembarShapeStrokeWidth
                : mediaTarget?.kind === 'shape'
                ? mediaTarget.item.strokeWidth ?? 4
                : mediaTarget?.kind === 'image'
                ? mediaTarget.item.borderWidth ?? lembarShapeStrokeWidth
                : lembarShapeStrokeWidth;
            const curOpacityPct = mediaTarget?.item.opacityPct ?? 0;

            return (
              <div className="relative bg-[#ECFDF5]/95 px-2 pt-2 pb-2 border-t border-emerald-200 rounded-t-[19px]">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setFocusRibbonMode(null);
                    setRibbonTab(null);
                    closeRibbonMenus();
                  }}
                  title="Selesai suntingan gambar & bentuk — kembalikan tab menu utama"
                  aria-label="Selesai suntingan gambar dan kembalikan tab menu"
                  className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#179448] hover:bg-[#0F6B33] text-white border border-[#0F6B33] shadow-md flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </button>

                {showTindihFotoMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 p-2 bg-white border border-emerald-200 rounded-xl shadow-xl flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        insertDeviceImageRef.current?.click();
                        setShowTindihFotoMenu(false);
                      }}
                      className="min-h-[34px] px-3 py-1.5 bg-[#179448] text-white text-[14px] font-bold rounded-lg hover:bg-[#0F6B33] flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Dari Peranti</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLukisInsertPicker((v) => !v);
                        setShowTindihFotoMenu(false);
                      }}
                      className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-emerald-200 text-[14px] font-bold rounded-lg hover:bg-emerald-50 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4 text-[#179448]" />
                      <span>Dari Lukis 2.0 ({lukisWorks.length})</span>
                    </button>
                  </div>
                )}

                {showLukisInsertPicker && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[58vh] overflow-y-auto p-3 bg-white border border-emerald-200 rounded-2xl shadow-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-bold text-[#0F6B33]">
                        Pilih Gambar / Kolaj Dari Lukis 2.0:
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowLukisInsertPicker(false)}
                        className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {lukisWorks.map((lw) => (
                        <button
                          key={lw.id}
                          type="button"
                          onClick={() => {
                            if (lw.imageDataUrl) {
                              addAttachedImageToLembar(lw.imageDataUrl, lw.title);
                              setShowLukisInsertPicker(false);
                            }
                          }}
                          className="p-2 bg-emerald-50/60 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center gap-2 text-[14px] font-bold"
                        >
                          <img
                            src={lw.imageDataUrl}
                            alt={lw.title}
                            className="w-10 h-10 object-cover rounded-lg border border-emerald-200 bg-white"
                          />
                          <span>{lw.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {showWarnaMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[58vh] overflow-y-auto">
                    <WarnaPanel
                      fillColor={curFill}
                      strokeColor={curStroke}
                      strokeWidth={curStrokeWidth}
                      onSelectFillColor={handleLembarWarnaFill}
                      onSelectStrokeColor={handleLembarWarnaStroke}
                      onSelectStrokeWidth={handleLembarWarnaStrokeWidth}
                      onClose={() => setShowWarnaMenu(false)}
                      targetLabel={
                        mediaTarget?.kind === 'textart'
                          ? 'TextArt'
                          : mediaTarget?.kind === 'shape'
                          ? 'Kerangka'
                          : 'Gambar / Bentuk'
                      }
                      accentBgClass="bg-[#179448] text-white border-[#0F6B33]"
                      accentTextClass="text-[#0F6B33]"
                      borderClass="border-emerald-200"
                    />
                  </div>
                )}

                {showTembusMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[58vh] overflow-y-auto">
                    <TembusPanel
                      valuePct={curOpacityPct}
                      onChangePct={handleLembarTembusPct}
                      onClose={() => setShowTembusMenu(false)}
                      targetLabel={
                        mediaTarget?.kind === 'textart'
                          ? 'TextArt'
                          : mediaTarget?.kind === 'shape'
                          ? 'Kerangka'
                          : 'Gambar / Bentuk'
                      }
                      accentHex="#179448"
                      accentBgClass="bg-[#179448] text-white border-[#0F6B33]"
                      borderClass="border-emerald-200"
                    />
                  </div>
                )}

                {showAssignMacroMenu && mediaTarget?.kind === 'shape' && (() => {
                  const targetShape = mediaTarget.item;
                  const linkedMacro = targetShape.assignedMacroId
                    ? macros.find((m) => m.id === targetShape.assignedMacroId)
                    : undefined;
                  return (
                    <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[55vh] overflow-y-auto p-3 bg-white border-2 border-[#179448] rounded-2xl shadow-xl space-y-2.5 text-[#040D54]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-extrabold text-[#064E3B] flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-[#179448]" />
                          <span>Tetapkan Makro ke Bentuk</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAssignMacroMenu(false)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {linkedMacro && (
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                          <span className="text-[12px] font-extrabold text-[#064E3B] truncate">
                            Dipautkan: {linkedMacro.name}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setShowAssignMacroMenu(false);
                                handleRunMacroById(linkedMacro.id);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#179448] hover:bg-[#0F6B33] text-white text-[12px] font-extrabold flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Jalankan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                handleAssignMacroToShape(targetShape.id, undefined);
                                setShowAssignMacroMenu(false);
                              }}
                              className="px-2 py-1 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-[12px] font-bold cursor-pointer"
                            >
                              Buang Pautan
                            </button>
                          </div>
                        </div>
                      )}

                      {macros.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {macros.map((m) => {
                            const isAssigned = targetShape.assignedMacroId === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  handleAssignMacroToShape(targetShape.id, m.id);
                                  setShowAssignMacroMenu(false);
                                }}
                                className={`px-2.5 py-1.5 rounded-xl text-[12px] font-extrabold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                                  isAssigned
                                    ? 'bg-[#179448] text-white border-[#0F6B33]'
                                    : 'bg-emerald-50/70 hover:bg-emerald-100 text-[#064E3B] border-emerald-200'
                                }`}
                              >
                                <Zap className="w-3 h-3 shrink-0" />
                                <span>{m.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-[12px] text-slate-600">
                          Belum ada makro disimpan. Buka Editor Makro untuk mencipta atau guna Templat Penjejak Projek.
                        </p>
                      )}

                      <div className="pt-1 border-t border-emerald-100 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAssignMacroMenu(false);
                            setViewCodeInitialTab('macro');
                            setViewCodeModalSheetIdx(activeSheetIndex);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#0F6B33] hover:bg-[#064E3B] text-white text-[12px] font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>Buka Editor Makro</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setShowAssignMacroMenu(false);
                      setShowTindihFotoMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showTindihFotoMenu || showLukisInsertPicker
                        ? 'bg-[#179448] text-white'
                        : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span className="inline-flex items-center gap-0.5 leading-none">
                      <span>Gambar</span>
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowLukisInsertPicker(false);
                      setShowTembusMenu(false);
                      setShowAssignMacroMenu(false);
                      setShowWarnaMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showWarnaMenu
                        ? 'bg-[#179448] text-white'
                        : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                    }`}
                  >
                    <Palette className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Warna</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowLukisInsertPicker(false);
                      setShowWarnaMenu(false);
                      setShowAssignMacroMenu(false);
                      setShowTembusMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showTembusMenu
                        ? 'bg-[#179448] text-white'
                        : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                    }`}
                  >
                    <Layers className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tembus</span>
                  </button>

                  {mediaTarget?.kind === 'shape' && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowTindihFotoMenu(false);
                        setShowLukisInsertPicker(false);
                        setShowWarnaMenu(false);
                        setShowTembusMenu(false);
                        setShowAssignMacroMenu((v) => !v);
                      }}
                      style={{ flexDirection: 'column' }}
                      title="Tetapkan atau jalankan Makro JavaScript pada bentuk ini"
                      className={`min-h-[52px] min-w-[78px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        showAssignMacroMenu || Boolean(mediaTarget.item.assignedMacroId)
                          ? 'bg-[#179448] text-white'
                          : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                      }`}
                    >
                      <Zap className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Tetapkan Makro</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handlePilihanGambarQuickAction('front')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                  >
                    <BringToFront className="w-4 h-4 text-[#179448] shrink-0" />
                    <span className="leading-none">Bawa Depan Teks</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handlePilihanGambarQuickAction('back')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[82px] px-2.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                  >
                    <SendToBack className="w-4 h-4 text-[#179448] shrink-0" />
                    <span className="leading-none">Bawa Belakang Teks</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* POP-OUT RIBBON TAB PANELS */}
          {!isTypingInWorkspace && ribbonTab !== null && !isWritingFocusMode && (
            <div className="absolute left-0 right-0 bottom-full mb-1 z-50 p-3 bg-white/98 backdrop-blur-md border border-emerald-200 rounded-2xl shadow-[0_-18px_40px_rgba(4,13,84,0.16)] max-h-[68vh] overflow-y-auto">

              {/* 1. TAB FAIL (Butang Berikon + Teks Menegak: Baru, Buka, Simpan, Cetak, Info) */}
              {ribbonTab === 'file' && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 w-full sm:w-auto">
                      {/* 1. Baru */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          handleNewBlankWorkbook();
                        }}
                        title="Baru"
                        aria-label="Baru"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                      >
                        <FilePlus className="w-5 h-5 text-[#179448] shrink-0" />
                        <span>Baru</span>
                      </button>

                      {/* 2. Buka */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          setIsOpenModalOpen(true);
                        }}
                        title="Buka"
                        aria-label="Buka"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                      >
                        <FolderOpen className="w-5 h-5 text-[#179448] shrink-0" />
                        <span>Buka</span>
                      </button>

                      {/* 3. Simpan */}
                      <button
                        type="button"
                        aria-expanded={isSaveFormatDialogOpen}
                        data-active={isSaveFormatDialogOpen ? 'true' : undefined}
                        onClick={() => {
                          closeRibbonMenus();
                          setIsSaveFormatDialogOpen(true);
                        }}
                        title="Simpan"
                        aria-label="Simpan"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl border-2 text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer ${
                          isSaveFormatDialogOpen
                            ? 'bg-[#179448] text-white border-[#064E3B] shadow-[0_4px_12px_rgba(23,148,72,0.32)]'
                            : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                        }`}
                      >
                        <Save
                          className={`w-5 h-5 shrink-0 ${
                            isSaveFormatDialogOpen ? 'text-white' : 'text-[#179448]'
                          }`}
                        />
                        <span>Simpan</span>
                      </button>

                      {/* 4. Cetak */}
                      <button
                        type="button"
                        aria-expanded={fileSubMenu === 'cetak'}
                        data-active={fileSubMenu === 'cetak' ? 'true' : undefined}
                        onClick={() =>
                          setFileSubMenu((prev) =>
                            prev === 'cetak' ? null : 'cetak'
                          )
                        }
                        title="Cetak"
                        aria-label="Cetak"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl border-2 text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer ${
                          fileSubMenu === 'cetak'
                            ? 'bg-[#179448] text-white border-[#064E3B] shadow-[0_4px_12px_rgba(23,148,72,0.32)]'
                            : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                        }`}
                      >
                        <Printer
                          className={`w-5 h-5 shrink-0 ${
                            fileSubMenu === 'cetak' ? 'text-white' : 'text-[#179448]'
                          }`}
                        />
                        <span>Cetak</span>
                      </button>

                      {/* 5. Info */}
                      <button
                        type="button"
                        aria-expanded={fileSubMenu === 'info'}
                        data-active={fileSubMenu === 'info' ? 'true' : undefined}
                        onClick={() =>
                          setFileSubMenu((prev) =>
                            prev === 'info' ? null : 'info'
                          )
                        }
                        title="Info"
                        aria-label="Info"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl border-2 text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer ${
                          fileSubMenu === 'info'
                            ? 'bg-[#179448] text-white border-[#064E3B] shadow-[0_4px_12px_rgba(23,148,72,0.32)]'
                            : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                        }`}
                      >
                        <Info
                          className={`w-5 h-5 shrink-0 ${
                            fileSubMenu === 'info' ? 'text-white' : 'text-[#179448]'
                          }`}
                        />
                        <span>Info</span>
                      </button>

                      {/* 6. Templat */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          openTemplatBottomSheet({
                            currentModule: 'lembar',
                            onSelectTemplate: (work) => {
                              if (onApplyTemplateWork) {
                                onApplyTemplateWork(work);
                              } else if (onSelectModule) {
                                onSelectModule('templat');
                              }
                            },
                          });
                        }}
                        title="Templat"
                        aria-label="Templat"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                      >
                        <LayoutTemplate className="w-5 h-5 text-[#179448] shrink-0" />
                        <span>Templat</span>
                      </button>

                      {/* 7. Unsur */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          openUnsurBottomSheet({
                            currentModule: 'lembar',
                            onSelectUnsur: ({ dataUrl, title: unsurTitle }) => {
                              addAttachedImageToLembar(dataUrl, unsurTitle);
                            },
                          });
                        }}
                        title="Unsur"
                        aria-label="Unsur"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                      >
                        <Shapes className="w-5 h-5 text-[#179448] shrink-0" />
                        <span>Unsur</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <label
                        htmlFor="lembar-file-title"
                        className="text-[13px] font-bold text-[#040D54] whitespace-nowrap shrink-0"
                      >
                        Nama Fail:
                      </label>
                      <input
                        id="lembar-file-title"
                        type="text"
                        value={title}
                        placeholder="Taip nama fail lembar..."
                        onChange={(e) => setTitle(e.target.value)}
                        className="min-h-[38px] px-3 py-1 text-[13px] font-semibold bg-white border-2 border-emerald-200 rounded-2xl text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#179448] w-full sm:w-56"
                      />
                    </div>
                  </div>

                  {/* Sub-Menu Simpan */}
                  {fileSubMenu === 'simpan' && (
                    <div className="p-2.5 bg-[#ECFDF5]/80 border-2 border-emerald-200 rounded-2xl shadow-sm flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleDirectDualSaveLembar();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#179448]" />
                        <span>Save As .csv</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveAsExcel('xls');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[92px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Save className="w-4 h-4 text-[#179448]" />
                        <span>Save As .xls</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveAsExcel('xlsx');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-[#179448]" />
                        <span>Save As .xlsx</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleExportTxt();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[88px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#179448]" />
                        <span>Export .txt</span>
                      </button>
                    </div>
                  )}

                  {/* Sub-Menu Cetak */}
                  {fileSubMenu === 'cetak' && (
                    <div className="p-2.5 bg-[#ECFDF5]/80 border-2 border-emerald-200 rounded-2xl shadow-sm flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          handleOpenPratonton();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[84px] px-3.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#179448]" />
                        <span>Pratonton</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          handlePrintAsPdf();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[13px] font-bold hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Printer className="w-4 h-4 text-[#179448]" />
                        <span>Print as PDF</span>
                      </button>
                    </div>
                  )}

                  {/* Sub-Menu Info */}
                  {fileSubMenu === 'info' && (
                    <div className="p-2.5 bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white border-2 border-emerald-300 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-2 min-w-[260px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white text-[#0F6B33] font-mono text-[13px] font-extrabold shadow-sm shrink-0">
                          L
                        </span>
                        <span className="text-[13px] font-bold tracking-tight truncate">
                          Lembar 2.0 — [{title || 'Lembar_Kosong'}.{fileFormat}] ·{' '}
                          {sheets[activeSheetIndex]?.name || 'Helaian 1'}
                        </span>
                      </div>
                      <span className="font-mono text-[12px] bg-white/15 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                        Auto-Save: {lastAutoSaveTime}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* 2. TAB HOME (Icon-Only Formatting Ribbon) */}
              {ribbonTab === 'home' && (
                <div className="space-y-2">
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleLembarCut}
                      title="Potong (Ctrl+X)"
                      aria-label="Potong (Ctrl+X)"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        lembarClipboard?.mode === 'cut'
                          ? 'bg-[#179448] text-white'
                          : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Scissors className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Potong</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleLembarCopy}
                      title="Salin (Ctrl+C)"
                      aria-label="Salin (Ctrl+C)"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap bg-white text-[#040D54]"
                    >
                      <Copy className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Salin</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => void handleLembarPaste()}
                      title="Tampal (Ctrl+V)"
                      aria-label="Tampal (Ctrl+V)"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap bg-white text-[#040D54]"
                    >
                      <ClipboardPaste className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Tampal</span>
                    </button>
                    <div className="h-9 w-px bg-emerald-300/80 mx-0.5 shrink-0" />
                    <button
                      type="button"
                      onClick={() => toggleActiveCellStyle('bold')}
                      title={`Bold (${activeCellKey})`}
                      aria-label="Bold"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        activeCellStyle.bold ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Bold className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Tebal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActiveCellStyle('italic')}
                      title={`Italic (${activeCellKey})`}
                      aria-label="Italic"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[52px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        activeCellStyle.italic ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Italic className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Condong</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActiveCellStyle('strike')}
                      title={`Strike (${activeCellKey})`}
                      aria-label="Strike"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        activeCellStyle.strike ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Strikethrough className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Coret</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActiveCellStyle('underline')}
                      title={`Underline (${activeCellKey})`}
                      aria-label="Underline"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        activeCellStyle.underline ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Underline className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Garis</span>
                    </button>
                    <button
                      type="button"
                      onClick={cycleActiveCellAlign}
                      title="Jajar (Kiri / Justify / Tengah / Kanan)"
                      aria-label="Jajar Teks"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {activeCellStyle.align === 'justify' ? (
                        <AlignJustify className="w-4 h-4 text-[#179448] shrink-0" />
                      ) : activeCellStyle.align === 'center' ? (
                        <AlignCenter className="w-4 h-4 text-[#179448] shrink-0" />
                      ) : activeCellStyle.align === 'right' ? (
                        <AlignRight className="w-4 h-4 text-[#179448] shrink-0" />
                      ) : (
                        <AlignLeft className="w-4 h-4 text-[#179448] shrink-0" />
                      )}
                      <span className="leading-none">Jajar</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowFontSizeMenu(false);
                        setShowFontColorMenu(false);
                        setShowFontBgMenu(false);
                        setShowPenomborMenu(false);
                        setShowTextScalingMenu(false);
                        setShowFontTypeMenu((v) => !v);
                      }}
                      title="Font Type"
                      aria-label="Font Type"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showFontTypeMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Type className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Fon</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowFontTypeMenu(false);
                        setShowFontColorMenu(false);
                        setShowFontBgMenu(false);
                        setShowPenomborMenu(false);
                        setShowTextScalingMenu(false);
                        setShowFontSizeMenu((v) => !v);
                      }}
                      title="Font Size"
                      aria-label="Font Size"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showFontSizeMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <ALargeSmall className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Saiz</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowFontTypeMenu(false);
                        setShowFontSizeMenu(false);
                        setShowFontBgMenu(false);
                        setShowPenomborMenu(false);
                        setShowTextScalingMenu(false);
                        setShowFontColorMenu((v) => !v);
                      }}
                      title="Font Color"
                      aria-label="Font Color"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showFontColorMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Palette className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Warna</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowFontTypeMenu(false);
                        setShowFontSizeMenu(false);
                        setShowFontColorMenu(false);
                        setShowPenomborMenu(false);
                        setShowTextScalingMenu(false);
                        setShowFontBgMenu((v) => !v);
                      }}
                      title="Font Background"
                      aria-label="Font Background"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showFontBgMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Highlighter className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Latar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowFontTypeMenu(false);
                        setShowFontSizeMenu(false);
                        setShowFontColorMenu(false);
                        setShowFontBgMenu(false);
                        setShowTextScalingMenu(false);
                        setShowPenomborMenu((v) => !v);
                      }}
                      title="Penombor"
                      aria-label="Penombor"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[52px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showPenomborMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <ListOrdered className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Penombor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowFontTypeMenu(false);
                        setShowFontSizeMenu(false);
                        setShowFontColorMenu(false);
                        setShowFontBgMenu(false);
                        setShowPenomborMenu(false);
                        setShowTextScalingMenu((v) => !v);
                      }}
                      title="Text Scaling (Line, Text & Paragraph Spacing)"
                      aria-label="Text Scaling"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showTextScalingMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54]'
                      }`}
                    >
                      <Scaling className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Jarak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeRibbonMenus();
                        setShowTextArtModal(true);
                      }}
                      title="Kotak Teks (TextArt Studio)"
                      aria-label="Kotak Teks"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[56px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Kotak Teks</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => adjustActiveCellIndent(8)}
                      title="Indent Right"
                      aria-label="Indent Right"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      <IndentIncrease className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Inden +</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => adjustActiveCellIndent(-8)}
                      title="Indent Left"
                      aria-label="Indent Left"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[50px] px-2 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      <IndentDecrease className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Inden -</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowFontTypeMenu(false);
                        setShowFontSizeMenu(false);
                        setShowFontColorMenu(false);
                        setShowFontBgMenu(false);
                        setShowPenomborMenu(false);
                        setShowTextScalingMenu(false);
                        setShowChangeCaseMenu((v) => !v);
                      }}
                      title="Tukar Huruf (Change Case)"
                      aria-label="Tukar"
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 text-[11px] font-extrabold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn shrink-0 cursor-pointer whitespace-nowrap ${
                        showChangeCaseMenu ? 'bg-[#179448] text-white' : 'bg-white text-[#040D54] hover:bg-emerald-50'
                      }`}
                    >
                      <span className="text-[15px] font-black leading-4">Aa</span>
                      <span className="leading-none">Tukar</span>
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleOpenLembarPautanDialog}
                      title="Pautan (HTTP Hyperlink)"
                      aria-label="Pautan"
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 bevel-97-btn bg-white text-[#040D54] hover:bg-emerald-50 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      <Link2 className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Pautan</span>
                    </button>
                  </div>

                  <TukarCasePanel
                    isOpen={showChangeCaseMenu}
                    accentBorderClass="border-emerald-200"
                    accentBgClass="hover:bg-emerald-50"
                    onSelectMode={(mode) => {
                      handleApplyLembarChangeCase(mode);
                      setShowChangeCaseMenu(false);
                    }}
                  />

                  {showFontTypeMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl flex flex-wrap items-center gap-1.5 max-h-56 overflow-y-auto">
                      {PEJABAT_FONT_OPTIONS.map((f) => (
                        <button
                          key={f.val}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setActiveCellFontFamily(f.val);
                            setShowFontTypeMenu(false);
                          }}
                          style={{ fontFamily: f.css }}
                          className={`min-h-[32px] px-3 py-1 text-[13px] font-bold rounded-lg border cursor-pointer ${
                            (activeLembarToolbarFont || activeCellStyle.fontFamily || 'sans') === f.val
                              ? 'bg-[#179448] text-white border-[#0F6B33]'
                              : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {showFontSizeMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl flex flex-wrap items-center gap-1.5">
                      {LEMBAR_BENTANG_FONT_SIZES.map((pt) => (
                        <button
                          key={pt}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setActiveCellFontSize(pt);
                            setShowFontSizeMenu(false);
                          }}
                          className={`min-h-[32px] px-2.5 py-1 text-[13px] font-mono font-bold rounded-lg border cursor-pointer ${
                            activeCellStyle.fontSizePt === pt
                              ? 'bg-[#179448] text-white border-[#0F6B33]'
                              : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                          }`}
                        >
                          {pt}pt
                        </button>
                      ))}
                    </div>
                  )}

                  {showFontColorMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl space-y-1.5">
                      <ClassicPaletteGrid
                        selectedColor={activeLembarToolbarColor || activeCellStyle.textColor || '#0A0A0A'}
                        onSelectColor={(hex) => {
                          handleSetActiveCellFontColor(hex);
                          setShowFontColorMenu(false);
                        }}
                      />
                    </div>
                  )}

                  {showFontBgMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl space-y-1.5">
                      <ClassicPaletteGrid
                        selectedColor={activeCellStyle.fontBgColor || '#FFFF00'}
                        onSelectColor={(hex) => {
                          handleSetActiveCellFontBgColor(hex);
                          setShowFontBgMenu(false);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          handleSetActiveCellFontBgColor('');
                          setShowFontBgMenu(false);
                        }}
                        className="px-3 py-1 text-[13px] font-bold bg-emerald-50 text-[#0F6B33] rounded-lg border border-emerald-200"
                      >
                        Tiada Latar Tulisan
                      </button>
                    </div>
                  )}

                  {showPenomborMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          applyActiveCellPenombor('number');
                          setShowPenomborMenu(false);
                        }}
                        className="min-h-[32px] px-3 py-1 text-[13px] font-bold bg-[#179448] text-white rounded-lg"
                      >
                        1. 2. 3.
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          applyActiveCellPenombor('bullet');
                          setShowPenomborMenu(false);
                        }}
                        className="min-h-[32px] px-3 py-1 text-[13px] font-bold bg-white text-[#040D54] border border-emerald-200 rounded-lg"
                      >
                        • Bullet
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          applyActiveCellPenombor('clear');
                          setShowPenomborMenu(false);
                        }}
                        className="min-h-[32px] px-3 py-1 text-[13px] font-bold bg-white text-rose-700 border border-rose-200 rounded-lg"
                      >
                        Padam Penombor
                      </button>
                    </div>
                  )}

                  {showTextScalingMenu && (
                    <div className="p-2.5 bg-white border border-emerald-200 rounded-xl flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                        <span>Line Spacing:</span>
                        <button
                          type="button"
                          onClick={() => adjustActiveCellTextScaling('lineHeight', -0.15)}
                          className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                        >
                          -
                        </button>
                        <span className="font-mono">
                          {(activeCellStyle.lineHeight || 1.25).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustActiveCellTextScaling('lineHeight', 0.15)}
                          className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                        <span>Text Spacing:</span>
                        <button
                          type="button"
                          onClick={() => adjustActiveCellTextScaling('letterSpacingPx', -0.5)}
                          className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                        >
                          -
                        </button>
                        <span className="font-mono">
                          {activeCellStyle.letterSpacingPx || 0}px
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustActiveCellTextScaling('letterSpacingPx', 0.5)}
                          className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                        <span>Paragraph Spacing:</span>
                        <button
                          type="button"
                          onClick={() => adjustActiveCellTextScaling('paragraphSpacingPx', -2)}
                          className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                        >
                          -
                        </button>
                        <span className="font-mono">
                          {activeCellStyle.paragraphSpacingPx || 0}px
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustActiveCellTextScaling('paragraphSpacingPx', 2)}
                          className="w-7 h-7 rounded-lg border border-emerald-200 bg-white font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. TAB JADUAL [Table Icon] — Horizontal Swipe Strip */}
              {ribbonTab === 'table' && (
                <div className="space-y-2">
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        closeRibbonMenus();
                        setShowGarisSelMenu(true);
                      }}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        showGarisSelMenu
                          ? 'bg-[#179448] text-white border-[#064E3B] shadow-sm'
                          : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                      }`}
                    >
                      <Grid className={`w-4 h-4 shrink-0 ${showGarisSelMenu ? 'text-white' : 'text-[#179448]'}`} />
                      <span className="leading-none">Garis Sel</span>
                    </button>

                    <div className="min-h-[52px] flex items-center gap-1 px-2 py-1 bg-[#ECFDF5] border border-emerald-200 rounded-2xl shrink-0">
                      <span className="text-[11.5px] font-bold text-[#0F6B33] whitespace-nowrap">
                        Jadual:
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={250}
                        aria-label="Bilangan Baris Jadual"
                        value={customRowInput}
                        onChange={(e) =>
                          setCustomRowInput(
                            Math.max(1, Math.min(250, Number(e.target.value) || 1))
                          )
                        }
                        className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-emerald-200 rounded-lg"
                      />
                      <span className="text-[13px] font-bold text-[#040D54]">×</span>
                      <input
                        type="number"
                        min={1}
                        max={ALL_COLUMN_LETTERS.length}
                        aria-label="Bilangan Lajur Jadual"
                        value={customColInput}
                        onChange={(e) =>
                          setCustomColInput(
                            Math.max(
                              1,
                              Math.min(
                                ALL_COLUMN_LETTERS.length,
                                Number(e.target.value) || 1
                              )
                            )
                          )
                        }
                        className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-emerald-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          handleApplyCustomTableDimensions();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[42px] px-2.5 py-1 bg-white text-[#040D54] border-2 border-emerald-200 text-[11px] font-bold leading-none rounded-xl hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] whitespace-nowrap transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#179448] shrink-0" />
                        <span className="leading-none">Meja</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        handleSplitActiveCell();
                        closeRibbonMenus();
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Split className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Kerat Sel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleToggleMergeCells();
                        closeRibbonMenus();
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Merge className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Gabung Sel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleSplitTableAtRow();
                        closeRibbonMenus();
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Split className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Kerat Meja</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleMergeTableGaps();
                        closeRibbonMenus();
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Merge className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Gabung Meja</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 4. TAB FOTO & GRAFIK [Photo Icon] */}
              {ribbonTab === 'photo' && (
                <div className="space-y-2.5">
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setShowBgMenu(false);
                          setShowWarnaMenu(false);
                          setShowTembusMenu(false);
                          setShowTindihFotoMenu((v) => !v);
                        }}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                          showTindihFotoMenu || showLukisInsertPicker
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                        }`}
                      >
                        <ImageIcon className="w-4 h-4 shrink-0" />
                        <span className="inline-flex items-center gap-0.5 leading-none">
                          <span>Gambar</span>
                          <ChevronDown className="w-3 h-3 shrink-0" />
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowTindihFotoMenu(false);
                        setShowLukisInsertPicker(false);
                        setShowWarnaMenu(false);
                        setShowTembusMenu(false);
                        setShowBgMenu((v) => !v);
                      }}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[68px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        showBgMenu
                          ? 'bg-[#179448] text-white'
                          : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                      }`}
                    >
                      <Palette className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Gambar Latar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowTindihFotoMenu(false);
                        setShowLukisInsertPicker(false);
                        setShowBgMenu(false);
                        setShowTembusMenu(false);
                        setShowWarnaMenu((v) => !v);
                      }}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        showWarnaMenu
                          ? 'bg-[#179448] text-white'
                          : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                      }`}
                    >
                      <Palette className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Warna</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowTindihFotoMenu(false);
                        setShowLukisInsertPicker(false);
                        setShowBgMenu(false);
                        setShowWarnaMenu(false);
                        setShowTembusMenu((v) => !v);
                      }}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        showTembusMenu
                          ? 'bg-[#179448] text-white'
                          : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                      }`}
                    >
                      <Layers className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Tembus</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        closeRibbonMenus();
                        handlePilihanGambarQuickAction('front');
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                    >
                      <BringToFront className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Bawa Depan Teks</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        closeRibbonMenus();
                        handlePilihanGambarQuickAction('back');
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[82px] px-2.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                    >
                      <SendToBack className="w-4 h-4 text-[#179448] shrink-0" />
                      <span className="leading-none">Bawa Belakang Teks</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteSelectedPhotoTabItem}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[56px] px-2.5 py-1.5 bg-white text-rose-600 border-2 border-rose-200 rounded-2xl hover:bg-rose-50 active:bg-rose-600 active:text-white active:border-rose-800 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="leading-none">Padam</span>
                    </button>
                  </div>

                  {showWarnaMenu && (() => {
                    const mediaTarget = getActiveLembarMediaTarget();
                    const curFill =
                      mediaTarget?.item.fillColor ?? lembarShapeFillColor;
                    const curStroke =
                      mediaTarget?.kind === 'textart'
                        ? mediaTarget.item.strokeColor ?? lembarShapeStrokeColor
                        : mediaTarget?.kind === 'shape'
                        ? mediaTarget.item.color
                        : mediaTarget?.kind === 'image'
                        ? mediaTarget.item.borderColor ?? lembarShapeStrokeColor
                        : lembarShapeStrokeColor;
                    const curStrokeWidth =
                      mediaTarget?.kind === 'textart'
                        ? mediaTarget.item.strokeWidth ?? lembarShapeStrokeWidth
                        : mediaTarget?.kind === 'shape'
                        ? mediaTarget.item.strokeWidth ?? 4
                        : mediaTarget?.kind === 'image'
                        ? mediaTarget.item.borderWidth ?? lembarShapeStrokeWidth
                        : lembarShapeStrokeWidth;
                    return (
                      <WarnaPanel
                        fillColor={curFill}
                        strokeColor={curStroke}
                        strokeWidth={curStrokeWidth}
                        onSelectFillColor={handleLembarWarnaFill}
                        onSelectStrokeColor={handleLembarWarnaStroke}
                        onSelectStrokeWidth={handleLembarWarnaStrokeWidth}
                        onClose={() => setShowWarnaMenu(false)}
                        targetLabel={
                          mediaTarget?.kind === 'textart'
                            ? 'TextArt'
                            : mediaTarget?.kind === 'shape'
                            ? 'Kerangka'
                            : 'Gambar / Bentuk'
                        }
                        accentBgClass="bg-[#179448] text-white border-[#0F6B33]"
                        accentTextClass="text-[#0F6B33]"
                        borderClass="border-emerald-200"
                      />
                    );
                  })()}

                  {showTembusMenu && (() => {
                    const mediaTarget = getActiveLembarMediaTarget();
                    return (
                      <TembusPanel
                        valuePct={mediaTarget?.item.opacityPct ?? 0}
                        onChangePct={handleLembarTembusPct}
                        onClose={() => setShowTembusMenu(false)}
                        targetLabel={
                          mediaTarget?.kind === 'textart'
                            ? 'TextArt'
                            : mediaTarget?.kind === 'shape'
                            ? 'Kerangka'
                            : 'Gambar / Bentuk'
                        }
                        accentHex="#179448"
                        accentBgClass="bg-[#179448] text-white border-[#0F6B33]"
                        borderClass="border-emerald-200"
                      />
                    );
                  })()}

                  {showTindihFotoMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          insertDeviceImageRef.current?.click();
                          setShowTindihFotoMenu(false);
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-3 py-1.5 bg-[#179448] text-white text-[13px] font-bold rounded-lg hover:bg-[#0F6B33] flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>Dari Peranti</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowLukisInsertPicker((v) => !v);
                          setShowTindihFotoMenu(false);
                        }}
                        className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-emerald-200 text-[13px] font-bold rounded-lg hover:bg-emerald-50 flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Sparkles className="w-4 h-4 text-[#179448]" />
                        <span>Dari Lukis 2.0 ({lukisWorks.length})</span>
                      </button>
                    </div>
                  )}

                  {showLukisInsertPicker && (
                    <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-md space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] font-bold text-[#0F6B33]">
                          Pilih Gambar / Kolaj Dari Lukis 2.0 Untuk Disisip Ke Dalam Lembar:
                        </span>
                      </div>
                      {lukisWorks.length === 0 ? (
                        <p className="text-[13px] text-slate-600">
                          Tiada hasil karya Lukis 2.0 tersimpan. Sila cipta dan simpan lukisan atau kolaj di modul Lukis dahulu.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {lukisWorks.map((lw) => (
                            <button
                              key={lw.id}
                              type="button"
                              onClick={() => {
                                if (lw.imageDataUrl) {
                                  addAttachedImageToLembar(lw.imageDataUrl, lw.title);
                                  closeRibbonMenus();
                                }
                              }}
                              className="p-2 bg-emerald-50/60 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center gap-2 text-[13px] font-bold"
                            >
                              <img
                                src={lw.imageDataUrl}
                                alt={lw.title}
                                className="w-10 h-10 object-cover rounded-lg border border-emerald-200 bg-white"
                              />
                              <span>{lw.title}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {showBgMenu && (
                    <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-lg space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-emerald-100">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[13px] font-bold uppercase tracking-wider text-[#0F6B33] mr-1">
                            Gambar Latar (Muka Surat / Helaian {activeSheetIndex + 1} Sahaja):
                          </span>
                          {(
                            [
                              { key: 'solid', label: '1. Solid (Warna Padu)' },
                              { key: 'gradient', label: '2. Gradient (Cerun)' },
                              { key: 'image', label: '3. Pilih Gambar' },
                            ] as const
                          ).map((m) => (
                            <button
                              key={m.key}
                              type="button"
                              onClick={() => setBgModeTab(m.key)}
                              className={`min-h-[32px] px-3 py-1 text-[13px] font-bold rounded-lg border ${
                                bgModeTab === m.key
                                  ? 'bg-[#179448] text-white border-[#0F6B33]'
                                  : 'bg-emerald-50/70 text-[#040D54] border-emerald-200 hover:bg-emerald-100'
                              }`}
                            >
                              {m.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              handleAutoFillBackgroundToAllSheets();
                              closeRibbonMenus();
                            }}
                            className="min-h-[32px] px-3 py-1 bg-[#179448] hover:bg-[#0F6B33] text-white text-[13px] font-bold bevel-97-btn flex items-center gap-1.5"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Auto Fill Semua Helaian ({sheets.length})</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPageColor('#FFFFFF');
                              setBackgroundGradient(undefined);
                              setBackgroundImageUrl(undefined);
                              setBackgroundTransparency(0);
                              closeRibbonMenus();
                            }}
                            className="min-h-[32px] px-2.5 py-1 bg-white text-[#040D54] text-[13px] font-semibold border border-emerald-200 rounded-lg hover:bg-emerald-50"
                          >
                            Reset Latar
                          </button>
                        </div>
                      </div>

                      {bgModeTab === 'solid' && (
                        <ClassicPaletteGrid
                          selectedColor={pageColor || '#FFFFFF'}
                          onSelectColor={(hex) => {
                            setPageColor(hex);
                            setBackgroundGradient(undefined);
                            setBackgroundImageUrl(undefined);
                            closeRibbonMenus();
                          }}
                        />
                      )}

                      {bgModeTab === 'gradient' && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {[
                              {
                                label: 'Hijau Akaun Halus',
                                val: 'linear-gradient(135deg, #ECFDF5 0%, #A7F3D0 100%)',
                              },
                              {
                                label: 'Biru Lembut Rasmi',
                                val: 'linear-gradient(135deg, #FFFFFF 0%, #DBEAFE 100%)',
                              },
                              {
                                label: 'Kertas Krim Klasik',
                                val: 'linear-gradient(135deg, #FFFBEB 0%, #FDE68A 100%)',
                              },
                            ].map((g) => (
                              <button
                                key={g.label}
                                type="button"
                                onClick={() => {
                                  setBackgroundGradient(g.val);
                                  setBackgroundImageUrl(undefined);
                                  closeRibbonMenus();
                                }}
                                style={{ backgroundImage: g.val }}
                                className="min-h-[32px] px-3 py-1 text-[13px] font-bold text-[#0A0A0A] border border-[#0A0A0A] shadow-[1px_1px_0px_#0A0A0A]"
                              >
                                {g.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {bgModeTab === 'image' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              bgImageUploadRef.current?.click();
                              closeRibbonMenus();
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 bg-[#179448] hover:bg-[#0F6B33] text-white text-[13px] font-bold bevel-97-btn flex items-center gap-1.5"
                          >
                            <ImageIcon className="w-4 h-4" />
                            <span>Pilih Gambar Latar Dari Peranti</span>
                          </button>
                          {lukisWorks.slice(0, 4).map((lw) => (
                            <button
                              key={lw.id}
                              type="button"
                              onClick={() => {
                                setBackgroundImageUrl(lw.imageDataUrl);
                                setBackgroundGradient(undefined);
                                closeRibbonMenus();
                              }}
                              className="min-h-[34px] px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[13px] font-bold flex items-center gap-1.5"
                            >
                              <img
                                src={lw.imageDataUrl}
                                alt={lw.title}
                                className="w-5 h-5 object-cover rounded border border-emerald-200"
                              />
                              <span className="max-w-[110px] truncate">{lw.title}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-emerald-100 flex flex-wrap items-center gap-2">
                        <label className="text-[13px] font-bold text-[#0F6B33]">
                          Ketelusan Latar: {backgroundTransparency}%
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={90}
                          step={5}
                          value={backgroundTransparency}
                          onChange={(e) => setBackgroundTransparency(Number(e.target.value))}
                          className="w-40 accent-[#179448]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 5. TAB INSERT (Tambah Baris, Padam Lajur, Padam Baris, Tambah Lajur, Klasifikasi, Muka Surat, Format Nombor, Balut Teks, Kosongkan, Sisip Tarikh) */}
              {ribbonTab === 'insert' && (
                <div className="space-y-2.5">
                  <div className="p-2 bg-[#ECFDF5]/50 border border-emerald-200 rounded-xl">
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          handleAddRowBelow();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#179448] shrink-0" />
                        <span className="leading-none">Tambah Baris</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleDeleteActiveColumn();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="leading-none">Padam Lajur</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleDeleteActiveRow();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="leading-none">Padam Baris</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleAddColumnRight();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Columns className="w-4 h-4 text-[#179448] shrink-0" />
                        <span className="leading-none">Tambah Lajur</span>
                      </button>

                      {/* Klasifikasi (Header & Footer) */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowKosongkanMenu(false);
                          setShowKlasifikasiMenu((v) => !v);
                        }}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[64px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showKlasifikasiMenu ||
                          showHeaderInput ||
                          showFooterInput ||
                          Boolean(headerText) ||
                          Boolean(footerText)
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#040D54] hover:bg-emerald-50'
                        }`}
                      >
                        <Tag className="w-4 h-4 shrink-0" />
                        <span className="inline-flex items-center gap-0.5 leading-none">
                          <span>Klasifikasi</span>
                          <ChevronDown className="w-3 h-3 shrink-0" />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowKlasifikasiMenu(false);
                          setShowKosongkanMenu(false);
                          setShowPageNumber((prev) => !prev);
                          setShowPageNumMenu((v) => !v);
                        }}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[74px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showPageNumber || showPageNumMenu
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#040D54] hover:bg-emerald-50'
                        }`}
                      >
                        <Hash className="w-4 h-4 shrink-0" />
                        <span className="leading-none">
                          Muka Surat ({activeSheetIndex + 1}/{sheets.length})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowFormatNomborMenu((v) => !v)}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[76px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showFormatNomborMenu
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                        }`}
                      >
                        <Calculator className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Format Nombor {showFormatNomborMenu ? '▲' : '▼'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWrapText((v) => !v)}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          wrapText
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#040D54] hover:bg-emerald-50'
                        }`}
                      >
                        <WrapText className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Balut Teks</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowKlasifikasiMenu(false);
                          setShowKosongkanMenu((v) => !v);
                        }}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[64px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showKosongkanMenu
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                        }`}
                      >
                        <Eraser className="w-4 h-4 shrink-0" />
                        <span className="inline-flex items-center gap-0.5 leading-none">
                          <span>Kosongkan</span>
                          <ChevronDown className="w-3 h-3 shrink-0" />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleInsertCurrentDate();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Calendar className="w-4 h-4 text-[#179448] shrink-0" />
                        <span className="leading-none">Sisip Tarikh</span>
                      </button>
                    </div>
                  </div>

                  {showKlasifikasiMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl shadow-md flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowHeaderInput((v) => !v);
                          setShowKlasifikasiMenu(false);
                        }}
                        className={`min-h-[34px] px-3 py-1.5 text-[14px] font-bold border border-emerald-200 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                          showHeaderInput || Boolean(headerText)
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#040D54] hover:bg-emerald-50'
                        }`}
                      >
                        <PanelTop className="w-4 h-4" />
                        <span>Header</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowFooterInput((v) => !v);
                          setShowKlasifikasiMenu(false);
                        }}
                        className={`min-h-[34px] px-3 py-1.5 text-[14px] font-bold border border-emerald-200 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                          showFooterInput || Boolean(footerText)
                            ? 'bg-[#179448] text-white'
                            : 'bg-white text-[#040D54] hover:bg-emerald-50'
                        }`}
                      >
                        <PanelBottom className="w-4 h-4" />
                        <span>Footer</span>
                      </button>
                    </div>
                  )}

                  {showKosongkanMenu && (
                    <div className="p-2 bg-white border border-emerald-200 rounded-xl shadow-md flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleClearActiveCell();
                          setShowKosongkanMenu(false);
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-emerald-200 rounded-lg text-[14px] font-semibold hover:bg-emerald-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Eraser className="w-3.5 h-3.5 text-[#179448]" />
                        <span>Kosongkan Sel ({activeCellKey})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleClearActiveRow();
                          setShowKosongkanMenu(false);
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-emerald-200 rounded-lg text-[14px] font-semibold hover:bg-emerald-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#179448]" />
                        <span>Kosongkan Baris #{selectedCell.rowId}</span>
                      </button>
                      {confirmClearAll ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              handleClearAllCells();
                              setShowKosongkanMenu(false);
                              closeRibbonMenus();
                            }}
                            className="min-h-[34px] px-3 py-1.5 bg-rose-600 text-white rounded-lg text-[14px] font-bold whitespace-nowrap cursor-pointer"
                          >
                            Ya, Padam Semua
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClearAll(false)}
                            className="min-h-[34px] px-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-[14px] font-semibold whitespace-nowrap cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(true)}
                          className="min-h-[34px] px-3 py-1.5 bg-white text-rose-700 border border-rose-200 rounded-lg text-[14px] font-semibold hover:bg-rose-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Kosongkan Semua</span>
                        </button>
                      )}
                    </div>
                  )}

              {/* HEADER, FOOTER & MUKA SURAT CONFIGURATION BARS (Hanya bertindak semasa mencetak format saiz kertas piawai antarabangsa) */}
              {(showHeaderInput || showFooterInput || showPageNumMenu) && (
                <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-md space-y-2">
                  <div className="px-2.5 py-1.5 bg-[#ECFDF5] border border-emerald-200 rounded-lg text-[12px] font-semibold text-[#0F6B33]">
                    Header, Footer dan Muka Surat hanya bertindak apabila anda mencetak atau Pratonton dalam format saiz kertas piawai antarabangsa (A2, A3, A4, A5, A6, Letter, Legal, B4, B5).
                  </div>
                  {showHeaderInput && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-[#0F6B33] w-28">
                        Teks Header:
                      </span>
                      <input
                        type="text"
                        value={headerText}
                        onChange={(e) => setHeaderText(e.target.value)}
                        placeholder="Cth: SULIT / RASMI / PENYATA KEWANGAN"
                        className="flex-1 min-w-[220px] min-h-[34px] px-2.5 py-1 text-[14px] font-semibold bg-white border border-emerald-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setHeaderText('DOKUMEN RASMI');
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-2.5 py-1 text-[14px] font-bold bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                      >
                        Praset Klasifikasi
                      </button>
                      {headerText && (
                        <button
                          type="button"
                          onClick={() => {
                            setHeaderText('');
                            setShowHeaderInput(false);
                          }}
                          className="min-h-[34px] px-2.5 py-1 text-[14px] font-semibold bg-white border border-emerald-200 rounded-lg"
                        >
                          Kosongkan
                        </button>
                      )}
                    </div>
                  )}

                  {showFooterInput && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-[#0F6B33] w-28">
                        Teks Footer:
                      </span>
                      <input
                        type="text"
                        value={footerText}
                        onChange={(e) => setFooterText(e.target.value)}
                        placeholder="Cth: Salinan Rasmi / Disemak oleh Unit Kewangan"
                        className="flex-1 min-w-[220px] min-h-[34px] px-2.5 py-1 text-[14px] font-semibold bg-white border border-emerald-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFooterText('Salinan Rasmi · Dokumen Terkawal');
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-2.5 py-1 text-[14px] font-bold bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                      >
                        Praset Footer
                      </button>
                      {footerText && (
                        <button
                          type="button"
                          onClick={() => {
                            setFooterText('');
                            setShowFooterInput(false);
                          }}
                          className="min-h-[34px] px-2.5 py-1 text-[14px] font-semibold bg-white border border-emerald-200 rounded-lg"
                        >
                          Kosongkan
                        </button>
                      )}
                    </div>
                  )}

                  {showPageNumMenu && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-100">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-bold text-[#0F6B33]">
                          Pengurusan Muka Surat / Helaian:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPageNumber((v) => !v);
                            closeRibbonMenus();
                          }}
                          className={`min-h-[32px] px-3 py-1 text-[14px] font-bold rounded-lg border ${
                            showPageNumber
                              ? 'bg-[#179448] text-white border-[#0F6B33]'
                              : 'bg-white text-[#040D54] border-emerald-200'
                          }`}
                        >
                          {showPageNumber
                            ? '✓ Nombor Muka Surat Ditunjukkan'
                            : 'Papar Nombor Muka Surat'}
                        </button>
                        {sheets.map((sh, idx) => (
                          <button
                            key={sh.id || idx}
                            type="button"
                            onClick={() => {
                              handleSelectWorksheet(idx);
                              closeRibbonMenus();
                            }}
                            className={`min-h-[32px] px-2.5 py-1 text-[14px] font-mono font-bold rounded-lg border ${
                              idx === activeSheetIndex
                                ? 'bg-[#179448] text-white border-[#0F6B33]'
                                : 'bg-emerald-50 text-[#040D54] border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            Muka Surat {idx + 1} ({sh.name})
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            handleAddWorksheet();
                            closeRibbonMenus();
                          }}
                          className="min-h-[32px] px-3 py-1 bg-[#179448] hover:bg-[#0F6B33] text-white text-[14px] font-bold rounded-lg flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Tambah Muka Surat / Helaian Baharu</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}


              {/* FORMAT NOMBOR (CURRENCY, PERCENTAGE, DECIMAL) EXPANDABLE PANEL */}
              {showFormatNomborMenu && (
                <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-black uppercase text-[#0F6B33]">
                      Format Nombor ({multiSelectionStats.rangeLabel}):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyFormatNombor('currency');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-[#179448] text-white text-[14px] font-bold bevel-97-btn hover:bg-[#0F6B33]"
                    >
                      RM Mata Wang (RM 0.00)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyFormatNombor('percent');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      % Peratusan (0.00%)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyFormatNombor('decimal');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      .00 Perpuluhan (1,234.56)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyFormatNombor('integer');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      123 Nombor Bulat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyFormatNombor('date');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      📅 Tarikh Rasmi (DD/MM/YYYY)
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* 4. TAB PAGE LAYOUT (Orientation, Auto-Fit, Page Color, Ruler Toggle, Gridlines + Swipe Strip) */}
          {ribbonTab === 'pagelayout' && (
            <div className="space-y-2">
              {/* Row 1: Page Setup & Display (no overflow clipping so Page Color popover renders cleanly) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Saiz Kertas"
                    value={paperSize}
                    onChange={(e) => {
                      const nextSize = e.target.value as PaperSizeFormat;
                      setPaperSize(nextSize);
                      showNotice(
                        `Saiz kertas ditukar kepada ${nextSize.toUpperCase()} (${
                          orientation === 'landscape' ? 'Lanskap' : 'Potret'
                        }).`
                      );
                      closeRibbonMenus();
                    }}
                    className="min-h-[52px] px-2.5 py-1 text-[13px] font-bold bg-white border border-emerald-200 rounded-2xl text-[#040D54] shrink-0 cursor-pointer"
                  >
                    <option value="a4">Kertas: A4</option>
                    <option value="letter">Kertas: Letter</option>
                    <option value="a3">Kertas: A3</option>
                  </select>

                  <select
                    aria-label="Orientasi Halaman"
                    value={orientation}
                    onChange={(e) => {
                      const nextOri = e.target.value as 'portrait' | 'landscape';
                      setOrientation(nextOri);
                      showNotice(
                        `Orientasi ditukar kepada ${
                          nextOri === 'landscape' ? 'Lanskap' : 'Potret'
                        } (${paperSize.toUpperCase()}).`
                      );
                      closeRibbonMenus();
                    }}
                    className="min-h-[52px] px-2.5 py-1 text-[13px] font-bold bg-white border border-emerald-200 rounded-2xl text-[#040D54] shrink-0 cursor-pointer"
                  >
                    <option value="portrait">Orientasi: Potret</option>
                    <option value="landscape">Orientasi: Lanskap</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      handleAutoFitAllColumns();
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[11.5px] font-bold leading-none hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-xs"
                  >
                    <Maximize2 className="w-4 h-4 text-[#179448] shrink-0" />
                    <span className="leading-none">Auto-Fit Lajur</span>
                  </button>

                  {/* Page Color Menu in Page Layout Tab */}
                  <ClassicColorPopoverButton
                    label="Page Color"
                    currentColor={pageColor || '#FFFFFF'}
                    onSelectColor={(hex) => {
                      setPageColor(hex);
                      showNotice(`Page Color halaman Lembar ditukar kepada ${hex}.`);
                      closeRibbonMenus();
                    }}
                    onClearColor={() => {
                      setPageColor('#FFFFFF');
                      showNotice('Page Color dikembalikan kepada Putih asal.');
                      closeRibbonMenus();
                    }}
                    clearLabel="Putih Asal (#FFFFFF)"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showPageBreaks;
                      setShowPageBreaks(next);
                      if (!next) setIsPageBreakPreview(false);
                      showNotice(
                        next
                          ? `Garisan Muka Surat dihidupkan (${pageBreakLayout.paperCode} ${
                              orientation === 'landscape' ? 'Lanskap' : 'Potret'
                            } · ${pageBreakLayout.totalPages} Halaman).`
                          : 'Garisan Muka Surat dimatikan.'
                      );
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[82px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      showPageBreaks || isPageBreakPreview
                        ? 'bg-[#1D4ED8] text-white border-[#1E3A8A] shadow-sm'
                        : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    <Split className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Garisan Muka</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowRuler((v) => !v);
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showRuler
                        ? 'bg-[#179448] text-white'
                        : 'bg-white text-[#040D54]'
                    }`}
                  >
                    <Ruler className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Pembaris</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowGridlines((v) => !v);
                      setGridlinesBtnActive((v) => !v);
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      gridlinesBtnActive
                        ? 'bg-[#179448] text-white border-[#064E3B] shadow-sm'
                        : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B]'
                    }`}
                  >
                    <Grid className={`w-4 h-4 shrink-0 ${gridlinesBtnActive ? 'text-white' : 'text-[#179448]'}`} />
                    <span className="leading-none">Garis Grid</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Clean Horizontal Scroll Strip for All Touch Data & Shortcut Tools */}
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto w-full pb-0.5">
                {/* 1. Butang Beku Sel (Freeze Panes — Alt+W+F) */}
                <button
                  type="button"
                  title="Beku Sel / Freeze Panes (Alt+W+F)"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowBekuSelMenu(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[62px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showBekuSelMenu || freezeMode !== 'none'
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    Beku Sel {freezeMode !== 'none' ? `(${freezeMode})` : ''}
                  </span>
                </button>

                {/* 2. Butang Zon Cetak (Page Setup & Print Area) */}
                <button
                  type="button"
                  title="Zon Cetak & Tetapan Halaman"
                  onClick={() => setShowZonCetakMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showZonCetakMenu || Boolean(printAreaRange)
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    Zon Cetak {printAreaRange ? `[${printAreaRange}]` : ''}{' '}
                    {showZonCetakMenu ? '▲' : '▼'}
                  </span>
                </button>

                {/* 3. Butang Cari Ganti (Find & Replace — Ctrl+F / Ctrl+H) */}
                <button
                  type="button"
                  title="Cari Ganti (Ctrl+F / Ctrl+H)"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowCariGantiLembarMenu(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[62px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showCariGantiLembarMenu
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Cari Ganti</span>
                </button>

                {/* 4. Butang Format Jadual / Tapis (Sort & Filter — Ctrl+T / Ctrl+Shift+L) */}
                <button
                  type="button"
                  title="Format Jadual / Sisih & Tapis (Ctrl+T / Ctrl+Shift+L)"
                  onClick={() => setShowSisihTapisMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[84px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showSisihTapisMenu || Boolean(filterQueryText)
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <ArrowUpDown className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Format Jadual / Tapis {showSisihTapisMenu ? '▲' : '▼'}</span>
                </button>

                {/* 5. Butang Buat Isian (AutoFill Series & Options) */}
                <button
                  type="button"
                  title="Buat Isian Siri & Pilihan AutoFill"
                  onClick={() => setShowBuatIsianMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showBuatIsianMenu
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Buat Isian {showBuatIsianMenu ? '▲' : '▼'}</span>
                </button>

                {/* 5b. Isi Pantas (Flash Fill — Ctrl+E) */}
                <button
                  type="button"
                  title="Isi Pantas / Flash Fill (Ctrl+E)"
                  onClick={() => {
                    handleFlashFill();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Isi Pantas</span>
                </button>

                {/* 5b-ii. Isi Bawah (Fill Down — Ctrl+D) */}
                <button
                  type="button"
                  title="Isi Bawah / Fill Down (Ctrl+D)"
                  onClick={() => {
                    handleBuatIsianAutoFill('down');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <ArrowDown className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Isi Bawah</span>
                </button>

                {/* 5b-iii. Isi Kanan (Fill Right — Ctrl+R) */}
                <button
                  type="button"
                  title="Isi Kanan / Fill Right (Ctrl+R)"
                  onClick={() => {
                    handleBuatIsianAutoFill('right');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <ArrowRight className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Isi Kanan</span>
                </button>

                {/* 5c. Buang Duplikat (Remove Duplicates) */}
                <button
                  type="button"
                  title="Buang Duplikat"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowRemoveDupModal(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[74px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <CopyCheck className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Buang Duplikat</span>
                </button>

                {/* 5d. Teks ke Lajur (Text to Columns) */}
                <button
                  type="button"
                  title="Teks ke Lajur"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowTextToColModal(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <Columns className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Teks ke Lajur</span>
                </button>

                {/* 5e. Format Bersyarat (Conditional Formatting — 6 Peraturan) */}
                <button
                  type="button"
                  title="Format Bersyarat (6 Peraturan Lanjutan)"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowCondFormatModal(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[78px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    conditionalRules.length > 0
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    Format Bersyarat{conditionalRules.length > 0 ? ` (${conditionalRules.length})` : ''}
                  </span>
                </button>

                {/* 5f. Jadual Pivot (Pivot Table) */}
                <button
                  type="button"
                  title="Jadual Pivot"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowPivotModal(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <Table2 className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Jadual Pivot</span>
                </button>

                {/* 5g. Sorot Baris Aktif (1-Tap Toggle =ROW()=CELL("ROW")) */}
                <button
                  type="button"
                  title='Sorot Baris Aktif (=ROW()=CELL("ROW"))'
                  onClick={() => {
                    const nextVal = !activeSheetMeta?.autoHighlightActiveRow;
                    updateSheetMetaAt(activeSheetIndex, {
                      autoHighlightActiveRow: nextVal,
                      activeRowHighlightColor:
                        activeSheetMeta?.activeRowHighlightColor || '#FEF9C3',
                    });
                    closeRibbonMenus();
                    showNotice(
                      nextVal
                        ? 'Sorot Baris Aktif dihidupkan (=ROW()=CELL("ROW")).'
                        : 'Sorot Baris Aktif dimatikan.'
                    );
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[78px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSheetMeta?.autoHighlightActiveRow
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Highlighter className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Sorot Baris Aktif</span>
                </button>

                {/* 5h. Pilih Lajur (Ctrl+Space) */}
                <button
                  type="button"
                  title="Pilih Lajur Aktif (Ctrl+Space)"
                  onClick={() => {
                    setIsSelectionBoxOpen(true);
                    setSelectedColsForFormula([selectedCell.col]);
                    setSelectedRowsForFormula(rows.map((r) => r.id));
                    closeRibbonMenus();
                    showNotice(`Lajur ${selectedCell.col} dipilih sepenuhnya.`);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <Columns className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Pilih Lajur</span>
                </button>

                {/* 5i. Pilih Baris (Shift+Space) */}
                <button
                  type="button"
                  title="Pilih Baris Aktif (Shift+Space)"
                  onClick={() => {
                    setIsSelectionBoxOpen(true);
                    setSelectedRowsForFormula([selectedCell.rowId]);
                    setSelectedColsForFormula(activeColumns.map((c) => c.key));
                    closeRibbonMenus();
                    showNotice(`Baris ${selectedCell.rowId} dipilih sepenuhnya.`);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#0F6B33] hover:bg-emerald-50"
                >
                  <PanelTop className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Pilih Baris</span>
                </button>

                {/* 6. Butang Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setIsTandaMenuOpen(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    isTandaMenuOpen
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <PenTool
                    className={`w-4 h-4 shrink-0 ${
                      isTandaMenuOpen ? 'text-white' : 'text-[#179448]'
                    }`}
                  />
                  <span className="leading-none">Tanda</span>
                </button>
              </div>

              {/* Beku Sel modal hoisted to root modals section */}

              {/* ZON CETAK (PAGE SETUP & PRINT AREA) EXPANDABLE PANEL */}
              {showZonCetakMenu && (
                <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-black uppercase text-[#0F6B33]">
                      Zon Cetak (Page Setup & Print Area):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintAreaRange(multiSelectionStats.rangeLabel);
                        showNotice(
                          `Zon Cetak ditetapkan kepada julat pilihan: ${multiSelectionStats.rangeLabel}.`
                        );
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-[#179448] text-white text-[14px] font-bold bevel-97-btn hover:bg-[#0F6B33]"
                    >
                      Tetapkan Julat Pilihan ({multiSelectionStats.rangeLabel})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const fullRange = `A1:${lastColLetter}${rows.length}`;
                        setPrintAreaRange(fullRange);
                        showNotice(
                          `Zon Cetak ditetapkan kepada keseluruhan helaian (${fullRange}).`
                        );
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      Cetak Keseluruhan Helaian (A1:{lastColLetter}{rows.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintAreaRange('');
                        showNotice('Zon Cetak dikosongkan (Tiada had julat).');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-emerald-50 text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-100"
                    >
                      Kosongkan Zon Cetak
                    </button>
                  </div>
                </div>
              )}

              {/* Cari Ganti modal hoisted to root modals section */}

              {/* SISIH TAPIS (SORT & FILTER) EXPANDABLE PANEL IN LAYOUT */}
              {showSisihTapisMenu && (
                <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-lg space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-black uppercase text-[#0F6B33]">
                      Sisih Tapis (Sort & Filter Baris Jadual):
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                      <span>Lajur Sisihan:</span>
                      <select
                        value={sortColKey}
                        onChange={(e) => setSortColKey(e.target.value as ColumnLetter)}
                        className="min-h-[32px] px-2 py-1 font-mono text-[13px] font-bold bg-white border border-emerald-200 rounded-lg"
                      >
                        {activeColumns.map((c) => (
                          <option key={c.key} value={c.key}>
                            Lajur {c.key}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        handleSortSheetRows('asc-text');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-[#179448] text-white text-[14px] font-bold bevel-97-btn hover:bg-[#0F6B33]"
                    >
                      ↑ Sisih A → Z
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSortSheetRows('desc-text');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      ↓ Sisih Z → A
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSortSheetRows('asc-num');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      1→9 Nombor Menaik
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSortSheetRows('desc-num');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      9→1 Nombor Menurun
                    </button>

                    <div className="h-6 w-px bg-emerald-200 mx-1" />

                    <Filter className="w-3.5 h-3.5 text-[#179448]" />
                    <select
                      value={filterColKey}
                      onChange={(e) => setFilterColKey(e.target.value as ColumnLetter)}
                      className="min-h-[32px] px-2 py-1 font-mono text-[13px] font-bold bg-white border border-emerald-200 rounded-lg"
                    >
                      {activeColumns.map((c) => (
                        <option key={c.key} value={c.key}>
                          Tapis Lajur {c.key}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={filterQueryText}
                      onChange={(e) => setFilterQueryText(e.target.value)}
                      placeholder="Taip kata kunci tapisan..."
                      className="min-h-[32px] px-2.5 py-1 text-[13px] bg-white border border-emerald-200 rounded-lg w-44"
                    />
                    {filterQueryText && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterQueryText('');
                          closeRibbonMenus();
                        }}
                        className="min-h-[32px] px-2.5 py-1 bg-emerald-50 text-[#0F6B33] text-[13px] font-bold border border-emerald-200 rounded-lg"
                      >
                        Reset Tapis
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* BUAT ISIAN (AUTOFILL / FILL HANDLE) EXPANDABLE PANEL IN LAYOUT */}
              {showBuatIsianMenu && (
                <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-black uppercase text-[#0F6B33]">
                      Buat Isian (AutoFill Julat {multiSelectionStats.rangeLabel}):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        handleBuatIsianAutoFill('down');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-[#179448] text-white text-[14px] font-bold bevel-97-btn hover:bg-[#0F6B33]"
                    >
                      ↓ Isi Ke Bawah (Fill Down)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleBuatIsianAutoFill('right');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#040D54] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      → Isi Ke Kanan (Fill Right)
                    </button>

                    <div className="h-6 w-px bg-emerald-200 mx-1" />

                    <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                      <span>Mula Siri:</span>
                      <input
                        type="number"
                        value={seriesStartNum}
                        onChange={(e) => setSeriesStartNum(Number(e.target.value) || 1)}
                        className="w-14 min-h-[32px] px-2 py-1 font-mono text-[13px] bg-white border border-emerald-200 rounded-lg"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                      <span>Langkau:</span>
                      <input
                        type="number"
                        value={seriesStepNum}
                        onChange={(e) => setSeriesStepNum(Number(e.target.value) || 1)}
                        className="w-14 min-h-[32px] px-2 py-1 font-mono text-[13px] bg-white border border-emerald-200 rounded-lg"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        handleBuatIsianAutoFill('series-down');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#0F6B33] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      1,2,3↓ Siri Menegak
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleBuatIsianAutoFill('series-right');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white text-[#0F6B33] text-[14px] font-bold bevel-97-btn hover:bg-emerald-50"
                    >
                      1,2,3→ Siri Melintang
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. TAB FORMULA (Susunan Swipe Kiri & Kanan) */}
          {/* 4b. TAB PAPARAN (VIEW: Garisan Muka Surat, Pratonton Halaman, Saiz Kertas, Orientasi, Margin, Garis Grid, Pembaris) */}
          {ribbonTab === 'view' && (
            <div className="space-y-2">
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto w-full pb-0.5">
                {/* 1. Togol Garisan Muka Surat (Page Breaks) */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !showPageBreaks;
                    setShowPageBreaks(next);
                    if (!next) setIsPageBreakPreview(false);
                    showNotice(
                      next
                        ? `Garisan Muka Surat diaktifkan (${pageBreakLayout.paperCode} ${
                            orientation === 'landscape' ? 'Lanskap' : 'Potret'
                          } · ${pageBreakLayout.totalPages} Halaman).`
                        : 'Garisan Muka Surat dimatikan.'
                    );
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[96px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    showPageBreaks
                      ? 'bg-[#1D4ED8] text-white border-[#1E3A8A] shadow-sm'
                      : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  <Split className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garisan Muka Surat</span>
                </button>

                {/* 2. Togol Mod Pratonton Halaman (Page Break Preview with "Halaman 1", "Halaman 2") */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !isPageBreakPreview;
                    setIsPageBreakPreview(next);
                    if (next) setShowPageBreaks(true);
                    showNotice(
                      next
                        ? `Pratonton Halaman diaktifkan (${pageBreakLayout.paperCode} ${
                            orientation === 'landscape' ? 'Lanskap' : 'Potret'
                          } · ${pageBreakLayout.totalPages} Halaman).`
                        : 'Mod Pratonton Halaman dimatikan.'
                    );
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[98px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isPageBreakPreview
                      ? 'bg-[#179448] text-white border-[#064E3B] shadow-sm'
                      : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  <Eye className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Pratonton Halaman</span>
                </button>

                {/* 3. Pilihan Saiz Kertas (A4, Letter, A3) */}
                <select
                  aria-label="Saiz Kertas Paparan"
                  value={paperSize}
                  onChange={(e) => {
                    const nextSize = e.target.value as PaperSizeFormat;
                    setPaperSize(nextSize);
                    if (!showPageBreaks && !isPageBreakPreview) {
                      setShowPageBreaks(true);
                    }
                    showNotice(
                      `Saiz kertas ditukar kepada ${nextSize.toUpperCase()} (${
                        orientation === 'landscape' ? 'Lanskap' : 'Potret'
                      }).`
                    );
                  }}
                  className="min-h-[52px] px-2.5 py-1 text-[12.5px] font-bold bg-white border-2 border-emerald-200 rounded-2xl text-[#040D54] shrink-0 cursor-pointer"
                >
                  <option value="a4">Saiz: A4</option>
                  <option value="letter">Saiz: Letter</option>
                  <option value="a3">Saiz: A3</option>
                </select>

                {/* 4. Pilihan Orientasi (Potret / Lanskap) */}
                <select
                  aria-label="Orientasi Kertas Paparan"
                  value={orientation}
                  onChange={(e) => {
                    const nextOri = e.target.value as 'portrait' | 'landscape';
                    setOrientation(nextOri);
                    if (!showPageBreaks && !isPageBreakPreview) {
                      setShowPageBreaks(true);
                    }
                    showNotice(
                      `Orientasi kertas ditukar kepada ${
                        nextOri === 'landscape' ? 'Lanskap' : 'Potret'
                      }.`
                    );
                  }}
                  className="min-h-[52px] px-2.5 py-1 text-[12.5px] font-bold bg-white border-2 border-emerald-200 rounded-2xl text-[#040D54] shrink-0 cursor-pointer"
                >
                  <option value="portrait">Potret</option>
                  <option value="landscape">Lanskap</option>
                </select>

                {/* 5. Pilihan Margin Kertas */}
                <select
                  aria-label="Margin Kertas Paparan"
                  value={
                    margins.left <= 8
                      ? 'narrow'
                      : margins.left <= 15
                      ? 'medium'
                      : 'normal'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const mm = val === 'narrow' ? 6 : val === 'medium' ? 12 : 20;
                    setMargins({ top: mm, right: mm, bottom: mm, left: mm });
                    if (!showPageBreaks && !isPageBreakPreview) {
                      setShowPageBreaks(true);
                    }
                    showNotice(`Margin kertas ditetapkan kepada ${mm} mm.`);
                  }}
                  className="min-h-[52px] px-2.5 py-1 text-[12.5px] font-bold bg-white border-2 border-emerald-200 rounded-2xl text-[#040D54] shrink-0 cursor-pointer"
                >
                  <option value="narrow">Margin: Sempit (6mm)</option>
                  <option value="medium">Margin: Sederhana (12mm)</option>
                  <option value="normal">Margin: Biasa (20mm)</option>
                </select>

                {/* 6. Garis Grid */}
                <button
                  type="button"
                  onClick={() => {
                    setShowGridlines((v) => !v);
                    setGridlinesBtnActive((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    showGridlines
                      ? 'bg-[#179448] text-white border-[#064E3B] shadow-sm'
                      : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  <Grid className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis Grid</span>
                </button>

                {/* 7. Pembaris */}
                <button
                  type="button"
                  onClick={() => setShowRuler((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    showRuler
                      ? 'bg-[#179448] text-white border-[#064E3B] shadow-sm'
                      : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  <Ruler className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Pembaris</span>
                </button>
              </div>

              {(showPageBreaks || isPageBreakPreview) && (
                <div className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-[11.5px] font-bold text-[#1E3A8A] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Sempadan Kertas Aktif: {pageBreakLayout.paperCode} ·{' '}
                    {orientation === 'landscape' ? 'Lanskap' : 'Potret'} · Margin{' '}
                    {margins.left}mm · Skala 100% ({pageBreakLayout.totalPages}{' '}
                    Halaman)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setRibbonTab(null);
                      setPrintModalMode('preview');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-[11px] font-bold cursor-pointer"
                  >
                    Pratonton Cetak / PDF
                  </button>
                </div>
              )}
            </div>
          )}

          {ribbonTab === 'formula' && (
            <div className="space-y-3">
              {/* Row 1: Primary Formula Function Buttons in Horizontal Swipe Strip */}
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto w-full pb-0.5">
                {/* 0. Butang Sisip Fungsi (Katalog Formula Berkategori) */}
                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowInsertFnModal(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[74px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn bg-[#179448] text-white hover:bg-[#0F6B33] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Sisip Fungsi (fx)</span>
                </button>

                {/* 1. Butang Tinjauan (Lookup Functions: VLOOKUP, XLOOKUP, INDEX-MATCH) */}
                <button
                  type="button"
                  onClick={() => setShowTinjauanMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showTinjauanMenu
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#0F6B33] hover:bg-emerald-50'
                  }`}
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tinjauan {showTinjauanMenu ? '▲' : '▼'}</span>
                </button>

                <button
                  type="button"
                  title="Tunjuk atau Sembunyi Formula"
                  onClick={() => {
                    setShowRawFormulas((v) => !v);
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[74px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none bevel-97-btn flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showRawFormulas
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#040D54] hover:bg-emerald-50'
                  }`}
                >
                  <Eye className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    {showRawFormulas ? 'Paparan Formula' : 'Tunjuk Formula'}
                  </span>
                </button>

                <button
                  type="button"
                  title="Edit Sel Aktif (F2)"
                  onClick={() => {
                    lembarShortcutsRef.current.onEditCell();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#0F6B33] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Edit Sel</span>
                </button>

                <button
                  type="button"
                  title="Tukar Rujukan Mutlak $ (F4)"
                  onClick={() => {
                    handleToggleAbsoluteRefF4();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 bg-white text-[#0F6B33] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-mono text-[16px] font-black text-[#179448] leading-4">$</span>
                  <span className="leading-none">Rujukan $</span>
                </button>

                <div className="h-9 w-px bg-emerald-200 mx-1 shrink-0" />

                <button
                  type="button"
                  title="Auto-SUM (Alt+=)"
                  onClick={() => {
                    handleInsertFormulaFunction('SUM');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-white text-[#040D54] border-2 border-emerald-200 rounded-2xl text-[11.5px] font-bold leading-none hover:bg-emerald-50 active:bg-[#179448] active:text-white active:border-[#064E3B] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-xs"
                >
                  <span className="font-mono text-[16px] font-bold text-[#179448] leading-4">Σ</span>
                  <span className="leading-none">
                    Auto-SUM (=SUM{' '}
                    {isMultiRangeSelected
                      ? multiSelectionStats.rangeLabel
                      : ''}
                    )
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertFormulaFunction('AVERAGE');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[72px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Purata (=AVERAGE)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertFormulaFunction('COUNT');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Kira Nombor (=COUNT)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertFormulaFunction('COUNTA');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[76px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Kira Isi (=COUNTA)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertFormulaFunction('MAX');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[72px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Maksimum (=MAX)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertFormulaFunction('MIN');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[72px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Minimum (=MIN)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertFormulaFunction('MEDIAN');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[72px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Median (=MEDIAN)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertRoundFormula();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[72px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Bundar (=ROUND)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleInsertIfFormula();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                  <span className="leading-none">Syarat (=IF)</span>
                </button>

                {(
                  [
                    'SEQUENCE',
                    'FILTER',
                    'UNIQUE',
                    'SORT',
                    'SQRT',
                    'AND',
                    'OR',
                    'NOT',
                    'SUMIF',
                    'COUNTIF',
                    'VLOOKUP',
                    'XLOOKUP',
                    'TEXT',
                    'LEN',
                    'CONCATENATE',
                    'DATE',
                    'WEEKDAY',
                    'MONTH',
                    'DAY',
                    'YEAR',
                    'PMT',
                    'PV',
                    'NPV',
                    'COUNTBLANK',
                    'ROUNDUP',
                    'ROUNDDOWN',
                    'POWER',
                    'CEILING',
                    'FLOOR',
                    'CONCAT',
                    'TRIM',
                    'REPLACE',
                    'SUBSTITUTE',
                    'LEFT',
                    'RIGHT',
                    'MID',
                    'UPPER',
                    'LOWER',
                    'PROPER',
                    'NOW',
                    'TODAY',
                    'DATEDIF',
                    'EOMONTH',
                    'EDATE',
                    'WORKDAY',
                    'NETWORKDAYS',
                    'VALUE',
                    'ISNUMBER',
                    'ISTEXT',
                    'ISBLANK',
                    'FIND',
                    'ROW',
                    'COLUMN',
                    'CELL',
                    'MOD',
                    'IFERROR',
                  ] as const
                ).map((fn) => (
                  <button
                    key={fn}
                    type="button"
                    onClick={() => {
                      handleInsertExtendedToolbarFormula(fn);
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] text-[11.5px] font-mono font-bold leading-none bevel-97-btn hover:bg-emerald-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="font-serif italic font-black text-[14px] leading-4 text-[#179448]">fx</span>
                    <span className="leading-none">{fn}()</span>
                  </button>
                ))}
              </div>

              {/* TINJAUAN (LOOKUP FUNCTIONS: VLOOKUP, XLOOKUP, INDEX-MATCH) EXPANDABLE PANEL */}
              {showTinjauanMenu && (
                <div className="p-3 bg-white border border-emerald-200 rounded-2xl shadow-lg space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-black uppercase text-[#0F6B33]">
                      Tinjauan (Lookup Functions — VLOOKUP, XLOOKUP, INDEX-MATCH ke Sel {activeCellKey}):
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      ['VLOOKUP', 'XLOOKUP', 'INDEX-MATCH'] as const
                    ).map((fn) => (
                      <button
                        key={fn}
                        type="button"
                        onClick={() => setLookupFnType(fn)}
                        className={`min-h-[34px] px-3 py-1 text-[14px] font-mono font-bold rounded-lg border ${
                          lookupFnType === fn
                            ? 'bg-[#179448] text-white border-[#0F6B33]'
                            : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                        }`}
                      >
                        ={fn}
                      </button>
                    ))}

                    <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                      <span>Sel Carian:</span>
                      <input
                        type="text"
                        value={lookupKeyRef}
                        onChange={(e) => setLookupKeyRef(e.target.value.toUpperCase())}
                        className="w-16 min-h-[32px] px-2 py-1 font-mono text-[13px] bg-white border border-emerald-200 rounded-lg"
                      />
                    </label>

                    <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                      <span>Julat Jadual:</span>
                      <input
                        type="text"
                        value={lookupTableRange}
                        onChange={(e) => setLookupTableRange(e.target.value.toUpperCase())}
                        className="w-24 min-h-[32px] px-2 py-1 font-mono text-[13px] bg-white border border-emerald-200 rounded-lg"
                      />
                    </label>

                    {lookupFnType === 'VLOOKUP' ? (
                      <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                        <span>Indeks Lajur:</span>
                        <input
                          type="number"
                          min={1}
                          max={26}
                          value={lookupColIndex}
                          onChange={(e) => setLookupColIndex(Math.max(1, Number(e.target.value) || 2))}
                          className="w-14 min-h-[32px] px-2 py-1 font-mono text-[13px] bg-white border border-emerald-200 rounded-lg"
                        />
                      </label>
                    ) : (
                      <label className="inline-flex items-center gap-1 text-[13px] font-bold text-[#040D54]">
                        <span>Julat Pulangan:</span>
                        <input
                          type="text"
                          value={lookupReturnRange}
                          onChange={(e) => setLookupReturnRange(e.target.value.toUpperCase())}
                          className="w-24 min-h-[32px] px-2 py-1 font-mono text-[13px] bg-white border border-emerald-200 rounded-lg"
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        handleInsertTinjauanFormula();
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3.5 py-1 bg-[#179448] text-white text-[14px] font-bold bevel-97-btn hover:bg-[#0F6B33]"
                    >
                      + Masukkan Formula {lookupFnType}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
            </div>
          )}
        </div>
      </div>

      {/* PRATONTON (PRINT PREVIEW) & PILIHAN FORMAT SAIZ KERTAS PDF MODAL */}
      <PrintPreviewAndPdfModal
        isOpen={printModalMode !== null}
        mode={printModalMode || 'preview'}
        moduleType="lembar"
        title={title || 'Lembar Pejabat'}
        defaultPaperSize={paperSize}
        defaultOrientation={orientation}
        defaultFitMode={
          showPageBreaks || isPageBreakPreview ? 'actual' : 'fit-page'
        }
        margins={margins}
        headerText={headerText}
        footerText={footerText}
        showPageNumber={showPageNumber}
        lembarWork={buildCurrentWorkObject()}
        onClose={() => setPrintModalMode(null)}
        onConfirmSavePdf={handleConfirmSavePdfWithSize}
        onSwitchMode={(nextMode) => setPrintModalMode(nextMode)}
      />

      {/* DIALOG PILIHAN JENIS FAIL SIMPAN (LEMBAR) */}
      <SaveFormatDialog
        isOpen={isSaveFormatDialogOpen}
        onClose={() => setIsSaveFormatDialogOpen(false)}
        moduleType="lembar"
        fileName={title}
        onFileNameChange={setTitle}
        onSaveToLaciOnly={() => {
          const now = new Date();
          const timeStr = now.toLocaleTimeString('ms-MY', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const currentWork: SavedLembarWork = {
            ...buildCurrentWorkObject(),
            updatedAt: 'Hari ini, ' + timeStr,
          };
          onSaveToLaci(currentWork);
          showNotice(`"${currentWork.title}" berjaya disimpan ke Laci.`);
        }}
        options={[
          {
            id: 'xlsx',
            ext: '.XLSX',
            label: 'Hamparan Moden',
            description: 'Kekalkan formula, warna sel, jadual, logo & margin asal',
            recommended: true,
            onSelect: async () => {
              await handleSaveAsExcel('xlsx');
            },
          },
          {
            id: 'xls',
            ext: '.XLS',
            label: 'Hamparan Klasik',
            description: 'Format keserasian hamparan klasik lengkap warna & jadual',
            onSelect: async () => {
              await handleSaveAsExcel('xls');
            },
          },
          {
            id: 'pdf',
            ext: '.PDF',
            label: 'Dokumen PDF',
            description: 'Pilih saiz kertas & orientasi untuk muat turun PDF',
            onSelect: () => {
              setPrintModalMode('pdf-size-picker');
            },
          },
          {
            id: 'csv',
            ext: '.CSV',
            label: 'Jadual CSV',
            description: 'Data jadual dipisahkan koma untuk pangkalan data',
            onSelect: () => {
              handleDirectDualSaveLembar();
            },
          },
          {
            id: 'txt',
            ext: '.TXT',
            label: 'Teks Jadual',
            description: 'Salinan teks jadual dipisahkan tab (.txt)',
            onSelect: () => {
              handleExportTxt();
            },
          },
        ]}
      />

      {/* LOCAL STORAGE & DEVICE FILE OPEN MODAL (.XLS / .XLSX) */}
      <LocalFileModal
        isOpen={isOpenModalOpen}
        mode="lembar"
        savedWorks={savedWorks}
        onClose={() => setIsOpenModalOpen(false)}
        onSelectLocalWork={onOpenWork}
        onUploadDeviceFile={handleUploadExcelFile}
      />
      {/* DIALOG BOX GARIS SEL (4x3 MINIMALIS BABY BLUE, PUTIH & HITAM) */}
      <GarisSelDialog
        isOpen={showGarisSelMenu}
        onClose={() => setShowGarisSelMenu(false)}
        rangeLabel={`Julat ${multiSelectionStats.rangeLabel}`}
        borderColor={garisSelBorderColor}
        onBorderColorChange={setGarisSelBorderColor}
        lineWidth={garisSelBorderWidth}
        onLineWidthChange={setGarisSelBorderWidth}
        lineStyle={garisSelBorderStyle}
        onLineStyleChange={setGarisSelBorderStyle}
        fillColor={activeCellStyle.bgColor}
        onApplyBorder={handleApplyGarisSelBorder}
        onApplyFillColor={handleApplyGarisSelFillColor}
      />

      {/* TEXTART STUDIO MODAL (KOTAK TEKS LEMBAR) */}
      <TextArtStudioModal
        isOpen={showTextArtModal}
        onClose={() => setShowTextArtModal(false)}
        onApply={(presetId) => {
          handleInsertTextArtPreset(presetId);
          setShowTextArtModal(false);
        }}
      />

      {/* IKON & BENTUK DIALOG LEMBAR */}
      <ShapesSheetDialog
        isOpen={showShapesDialog}
        onClose={() => setShowShapesDialog(false)}
        onSelectShape={handleSelectShapeFromSheet}
        theme="lembar"
        strokeColor={garisSelBorderColor}
      />

      {/* DRAW PAD MODAL LEMBAR */}
      {showDrawPadModal && (
        <div
          onClick={() => setShowDrawPadModal(false)}
          className="fixed inset-0 z-[120] bg-[#040D54]/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-[24px] border border-emerald-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">
                Draw — Lakaran Atas Lembar
              </span>
              <button
                type="button"
                onClick={() => setShowDrawPadModal(false)}
                className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={drawBrushColor}
                    onChange={(e) => setDrawBrushColor(e.target.value)}
                    className="w-8 h-8 rounded border border-emerald-200 cursor-pointer"
                  />
                  {[2, 4, 8].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setDrawBrushWidth(sz)}
                      className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border ${
                        drawBrushWidth === sz
                          ? 'bg-[#179448] text-white border-[#0F6B33]'
                          : 'bg-white text-[#040D54] border-emerald-200'
                      }`}
                    >
                      {sz}px
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const canvas = drawPadCanvasRef.current;
                    const ctx = canvas?.getContext('2d');
                    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
                    setDrawingDataUrl(undefined);
                  }}
                  className="px-3 py-1 text-xs font-bold bg-white text-rose-700 border border-rose-200 rounded-lg"
                >
                  Padam Lakaran
                </button>
              </div>
              <canvas
                ref={drawPadCanvasRef}
                width={520}
                height={300}
                onPointerDown={(e) => {
                  const canvas = drawPadCanvasRef.current;
                  const ctx = canvas?.getContext('2d');
                  if (!canvas || !ctx) return;
                  const r = canvas.getBoundingClientRect();
                  isDrawPadDrawingRef.current = true;
                  ctx.strokeStyle = drawBrushColor;
                  ctx.lineWidth = drawBrushWidth;
                  ctx.lineCap = 'round';
                  ctx.lineJoin = 'round';
                  ctx.beginPath();
                  ctx.moveTo(
                    ((e.clientX - r.left) / r.width) * canvas.width,
                    ((e.clientY - r.top) / r.height) * canvas.height
                  );
                }}
                onPointerMove={(e) => {
                  if (!isDrawPadDrawingRef.current) return;
                  const canvas = drawPadCanvasRef.current;
                  const ctx = canvas?.getContext('2d');
                  if (!canvas || !ctx) return;
                  const r = canvas.getBoundingClientRect();
                  ctx.lineTo(
                    ((e.clientX - r.left) / r.width) * canvas.width,
                    ((e.clientY - r.top) / r.height) * canvas.height
                  );
                  ctx.stroke();
                }}
                onPointerUp={() => {
                  isDrawPadDrawingRef.current = false;
                }}
                onPointerLeave={() => {
                  isDrawPadDrawingRef.current = false;
                }}
                className="w-full h-56 bg-white border border-emerald-200 rounded-xl touch-none cursor-crosshair"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDrawPadModal(false)}
                  className="px-4 py-1.5 text-xs font-bold bg-white border border-emerald-200 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleApplyDrawPad}
                  className="px-4 py-1.5 text-xs font-bold bg-[#179448] text-white rounded-xl hover:bg-[#0F6B33]"
                >
                  Terapkan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <PautanDialogModal
        isOpen={pautanDialogState.open}
        selectedText={pautanDialogState.selectedText}
        initialUrl={pautanDialogState.initialUrl}
        accentButtonClass="bg-[#179448] hover:bg-[#0F6B33]"
        onConfirm={handleConfirmLembarPautan}
        onRemove={() => handleConfirmLembarPautan('')}
        onClose={() => {
          pautanCellRangeRef.current = null;
          setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
        }}
      />

      {/* Modal Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
      <TandaStudioModals
        isMenuOpen={isTandaMenuOpen}
        onCloseMenu={() => setIsTandaMenuOpen(false)}
        editingHyperlink={editingLembarTanda}
        onCloseEditHyperlink={() => setEditingLembarTanda(null)}
        onInsertSignature={(dataUrl) => {
          addAttachedImageToLembar(dataUrl, 'Tandatangan');
        }}
        onInsertHyperlink={(payload) => {
          if (payload.editingTargetId) {
            setAttachedImages((prev) =>
              prev.map((item) =>
                item.id === payload.editingTargetId
                  ? {
                      ...item,
                      title:
                        payload.label || TANDA_LINK_META[payload.linkType].label,
                      dataUrl: payload.dataUrl,
                      hyperlinkUrl: payload.url,
                      hyperlinkType: payload.linkType,
                      hyperlinkRawInput: payload.rawInput,
                      hyperlinkLabel: payload.label,
                      hyperlinkStyle: payload.style,
                    }
                  : item
              )
            );
            showNotice(
              `Pautan ${TANDA_LINK_META[payload.linkType].label} berjaya dikemas kini.`
            );
            return;
          }
          addAttachedImageToLembar(
            payload.dataUrl,
            payload.label || TANDA_LINK_META[payload.linkType].label,
            {
              hyperlinkUrl: payload.url,
              hyperlinkType: payload.linkType,
              hyperlinkRawInput: payload.rawInput,
              hyperlinkLabel: payload.label,
              hyperlinkStyle: payload.style,
            }
          );
        }}
      />
      {/* DIALOG BOX BEKU SEL (FREEZE PANES) — Root Modal */}
      {showBekuSelMenu && (
        <div
          onClick={() => setShowBekuSelMenu(false)}
          className="fixed inset-0 z-[150] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Beku Sel"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#179448] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="text-sm font-extrabold">
                  Beku Sel (Freeze Panes)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowBekuSelMenu(false)}
                aria-label="Tutup dialog Beku Sel"
                className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-2">
              {(
                [
                  { id: 'topRow', label: 'Beku Baris Teratas (Baris #1)' },
                  { id: 'firstCol', label: 'Beku Lajur Pertama (Lajur A)' },
                  { id: 'both', label: 'Beku Baris #1 & Lajur A' },
                  { id: 'none', label: 'Nyahbeku Semua Sel (Unfreeze)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setFreezeMode(opt.id);
                    showNotice(`Mod Beku Sel ditetapkan: ${opt.label}.`);
                    setShowBekuSelMenu(false);
                    closeRibbonMenus();
                  }}
                  className={`w-full min-h-[38px] px-3.5 py-2 text-[13px] font-bold bevel-97-btn text-left cursor-pointer ${
                    freezeMode === opt.id
                      ? 'bg-[#179448] text-white'
                      : 'bg-white text-[#040D54] hover:bg-emerald-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DIALOG BOX CARI GANTI (FIND & REPLACE) — Root Modal */}
      {showCariGantiLembarMenu && (
        <div
          onClick={() => setShowCariGantiLembarMenu(false)}
          className="fixed inset-0 z-[150] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cari Ganti"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#179448] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 shrink-0" />
                <span className="text-sm font-extrabold">Cari Ganti</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCariGantiLembarMenu(false)}
                aria-label="Tutup dialog Cari Ganti"
                className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#040D54]">
                  Cari:
                </label>
                <input
                  type="text"
                  value={lembarFindQuery}
                  onChange={(e) => setLembarFindQuery(e.target.value)}
                  placeholder="Teks atau nombor..."
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-emerald-50/50 border border-emerald-200 rounded-xl text-[#040D54]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#040D54]">
                  Ganti Dengan:
                </label>
                <input
                  type="text"
                  value={lembarReplaceQuery}
                  onChange={(e) => setLembarReplaceQuery(e.target.value)}
                  placeholder="Nilai baharu..."
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-emerald-50/50 border border-emerald-200 rounded-xl text-[#040D54]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    handleLembarFindReplace('find');
                    setShowCariGantiLembarMenu(false);
                    closeRibbonMenus();
                  }}
                  className="min-h-[38px] px-3 py-1.5 bg-white text-[#0F6B33] text-[13px] font-bold bevel-97-btn hover:bg-emerald-50 cursor-pointer"
                >
                  Cari Sel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleLembarFindReplace('replaceOne');
                    setShowCariGantiLembarMenu(false);
                    closeRibbonMenus();
                  }}
                  className="flex-1 min-h-[38px] px-3 py-1.5 bg-[#179448] text-white text-[13px] font-bold bevel-97-btn hover:bg-[#0F6B33] cursor-pointer"
                >
                  Ganti Pertama
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleLembarFindReplace('replaceAll');
                    setShowCariGantiLembarMenu(false);
                    closeRibbonMenus();
                  }}
                  className="flex-1 min-h-[38px] px-3 py-1.5 bg-[#040D54] text-white text-[13px] font-bold bevel-97-btn hover:bg-[#179448] cursor-pointer"
                >
                  Ganti Semua Sel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals for New Lembar Data & Formula Tools */}
      <RemoveDuplicatesModal
        isOpen={showRemoveDupModal}
        columns={activeColumns}
        defaultSelectedCols={
          isMultiRangeSelected ? sortedSelectedCols : [selectedCell.col]
        }
        onClose={() => setShowRemoveDupModal(false)}
        onConfirm={handleRemoveDuplicates}
      />

      <TextToColumnsModal
        isOpen={showTextToColModal}
        activeCol={selectedCell.col}
        sampleValues={rows
          .map((r) => String(r[selectedCell.col] ?? '').trim())
          .filter(Boolean)
          .slice(0, 6)}
        onClose={() => setShowTextToColModal(false)}
        onConfirm={handleTextToColumns}
      />

      <ConditionalFormatModal
        isOpen={showCondFormatModal}
        columns={activeColumns}
        defaultCol={selectedCell.col}
        activeRange={
          isMultiRangeSelected &&
          sortedSelectedRows.length > 0 &&
          sortedSelectedCols.length > 0
            ? {
                startRowId: sortedSelectedRows[0],
                endRowId: sortedSelectedRows[sortedSelectedRows.length - 1],
                startColIdx: ALL_COLUMN_LETTERS.indexOf(sortedSelectedCols[0]),
                endColIdx: ALL_COLUMN_LETTERS.indexOf(
                  sortedSelectedCols[sortedSelectedCols.length - 1]
                ),
                label: multiSelectionStats.rangeLabel,
              }
            : null
        }
        rules={conditionalRules}
        onClose={() => setShowCondFormatModal(false)}
        onAddRule={(rule) => {
          setConditionalRules((prev) => [...prev, rule]);
          showNotice(`Peraturan format bersyarat ditambah.`);
        }}
        onDeleteRule={(ruleId) =>
          setConditionalRules((prev) => prev.filter((r) => r.id !== ruleId))
        }
        onClearAll={() => {
          setConditionalRules([]);
          showNotice('Semua peraturan format bersyarat dipadam.');
        }}
      />

      <PivotTableModal
        isOpen={showPivotModal}
        rows={rows}
        columns={activeColumns}
        spillMap={sheetSpillInfo.spillMap}
        onClose={() => setShowPivotModal(false)}
        onCreatePivotSheet={handleCreatePivotSheet}
      />

      <InsertFunctionCatalogModal
        isOpen={showInsertFnModal}
        onClose={() => setShowInsertFnModal(false)}
        onSelectFunction={handleInsertFunctionFromCatalog}
      />

      <LembarSheetContextMenu
        state={sheetContextMenu}
        sheet={
          sheetContextMenu ? sheets[sheetContextMenu.sheetIdx] : undefined
        }
        totalSheets={sheets.length}
        visibleSheetsCount={sheets.filter((s) => !s.hidden).length}
        hiddenSheets={sheets
          .map((s, i) =>
            s.hidden ? { idx: i, name: s.name || `Helaian ${i + 1}` } : null
          )
          .filter((x): x is { idx: number; name: string } => x !== null)}
        onClose={() => setSheetContextMenu(null)}
        onInsert={(idx) => handleInsertWorksheetAt(idx)}
        onDelete={(idx) => handleDeleteWorksheetAt(idx)}
        onRename={(idx) => {
          setRenamingSheetIdx(idx);
          setRenamingSheetValue(sheets[idx]?.name || `Helaian ${idx + 1}`);
        }}
        onMoveOrCopy={(idx) => setMoveCopyModalSheetIdx(idx)}
        onViewCode={(idx) => {
          setScriptStatusText('');
          setViewCodeInitialTab('quick');
          setViewCodeModalSheetIdx(idx);
        }}
        onToggleProtect={(idx) => handleToggleProtectSheet(idx)}
        onSetTabColor={(idx, hex) => handleSetSheetTabColor(idx, hex)}
        onHideSheet={(idx) => handleHideSheet(idx)}
        onUnhideSheet={(idx) => handleUnhideSheet(idx)}
        onSelectAllSheets={() => setAllSheetsSelected(true)}
      />

      <LembarMoveCopySheetModal
        isOpen={moveCopyModalSheetIdx !== null}
        sourceIdx={moveCopyModalSheetIdx ?? 0}
        sheets={sheets}
        onClose={() => setMoveCopyModalSheetIdx(null)}
        onConfirm={handleMoveOrCopyWorksheet}
      />

      <LembarViewCodeModal
        isOpen={viewCodeModalSheetIdx !== null}
        initialTab={viewCodeInitialTab}
        sheetName={
          viewCodeModalSheetIdx !== null
            ? sheets[viewCodeModalSheetIdx]?.name ||
              `Helaian ${viewCodeModalSheetIdx + 1}`
            : ''
        }
        autoRecalcOnSelect={Boolean(
          viewCodeModalSheetIdx !== null &&
            sheets[viewCodeModalSheetIdx]?.autoRecalcOnSelect
        )}
        autoHighlightActiveRow={Boolean(
          viewCodeModalSheetIdx !== null &&
            sheets[viewCodeModalSheetIdx]?.autoHighlightActiveRow
        )}
        activeRowHighlightColor={
          (viewCodeModalSheetIdx !== null &&
            sheets[viewCodeModalSheetIdx]?.activeRowHighlightColor) ||
          '#FEF9C3'
        }
        customScriptEnabled={Boolean(
          viewCodeModalSheetIdx !== null &&
            sheets[viewCodeModalSheetIdx]?.customScriptEnabled
        )}
        customScriptCode={
          viewCodeModalSheetIdx !== null
            ? sheets[viewCodeModalSheetIdx]?.customScriptCode ??
              DEFAULT_SELECTION_SCRIPT
            : DEFAULT_SELECTION_SCRIPT
        }
        lastScriptStatus={scriptStatusText}
        macros={macros}
        shapes={shapeItems}
        allSheets={sheets.map((s) => s.name)}
        onClose={() => setViewCodeModalSheetIdx(null)}
        onChangeAutoRecalc={(enabled) => {
          if (viewCodeModalSheetIdx === null) return;
          updateSheetMetaAt(viewCodeModalSheetIdx, {
            autoRecalcOnSelect: enabled,
          });
        }}
        onChangeAutoHighlight={(enabled) => {
          if (viewCodeModalSheetIdx === null) return;
          updateSheetMetaAt(viewCodeModalSheetIdx, {
            autoHighlightActiveRow: enabled,
            activeRowHighlightColor:
              sheets[viewCodeModalSheetIdx]?.activeRowHighlightColor ||
              '#FEF9C3',
          });
        }}
        onChangeHighlightColor={(hex) => {
          if (viewCodeModalSheetIdx === null) return;
          updateSheetMetaAt(viewCodeModalSheetIdx, {
            activeRowHighlightColor: hex,
          });
        }}
        onChangeCustomScriptEnabled={(enabled) => {
          if (viewCodeModalSheetIdx === null) return;
          updateSheetMetaAt(viewCodeModalSheetIdx, {
            customScriptEnabled: enabled,
          });
          if (!enabled) setScriptHighlightRow(null);
        }}
        onChangeCustomScriptCode={(code) => {
          if (viewCodeModalSheetIdx === null) return;
          updateSheetMetaAt(viewCodeModalSheetIdx, {
            customScriptCode: code,
          });
        }}
        onTestRunScript={() => {
          if (viewCodeModalSheetIdx === null) return;
          executeSheetSelectionScript(
            sheets[viewCodeModalSheetIdx],
            selectedCell,
            true
          );
        }}
        onSaveMacro={handleSaveMacro}
        onDeleteMacro={handleDeleteMacro}
        onRunMacroCode={handleRunMacroCode}
        onInsertMacroButton={handleInsertMacroButtonShape}
        onAssignMacroToShape={handleAssignMacroToShape}
      />
    </div>
  );
};

