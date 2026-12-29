import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import {
  Bold,
  Italic,
  Strikethrough,
  Underline,
  Info,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  AlignRight,
  Save,
  Download,
  RotateCcw,
  Check,
  UserCheck,
  FileText,
  FolderOpen,
  Printer,
  FilePlus,
  Ruler,
  Plus,
  Table as TableIcon,
  Image as ImageIcon,
  Palette,
  Sparkles,
  Layers,
  Hash,
  PanelTop,
  PanelBottom,
  Trash2,
  Eye,
  ListOrdered,
  Type,
  ALargeSmall,
  Highlighter,
  Scaling,
  IndentIncrease,
  IndentDecrease,
  Brush,
  Search,
  Tag,
  ChevronDown,
  X,
  Rows3,
  Columns3,
  Split,
  Merge,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Move,
  BringToFront,
  SendToBack,
  Maximize2,
  Minus,
  Shapes,
  Grid,
  LayoutTemplate,
  Link2,
  PenTool,
  LayoutGrid,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  Pencil,
  CopyCheck,
  Superscript,
  Subscript,
  Eraser,
  Paintbrush,
  List,
  Pilcrow,
  Columns2,
  BookOpen,
  SpellCheck,
  MessageSquarePlus,
  Calendar,
  Clock,
  RefreshCw,
  ListTree,
  FileX,
  Navigation,
  FileSearch,
  SeparatorHorizontal,
  Copy,
  Scissors,
  ClipboardPaste,
  Undo2,
  Redo2,
  BookMarked,
  FileCheck2,
  EyeOff,
} from 'lucide-react';
import {
  CLIPBOARD_BLOCKED_TOAST,
  buildTableHtmlFromData,
  detectSelectedTableInEditor,
  extractTableDataFromElement,
  insertTableHtmlIntoActiveEditor,
  insertTextIntoActiveEditor,
  performEditorTextClipboardAction,
  readPejabatClipboard,
  sanitizeTableHtml,
  writePejabatTableClipboard,
} from '../utils/pejabatClipboard';
import {
  SuratFontDialog,
  SuratStylesPane,
  SuratSymbolPickerModal,
  SuratWordCountModal,
  SuratGoToPageModal,
  SuratCommentsModal,
  SuratSpellThesaurusModal,
  SuratCommentItem,
  SuratFontDialogApplyPayload,
} from './SuratAdvancedModals';
import { ShapesSheetDialog } from './ShapesSheetDialog';
import { TukarCasePanel, PautanDialogModal } from './TextCaseAndLinkControls';
import {
  TandaStudioModals,
  isSafeTandaHref,
  TANDA_LINK_META,
} from './LukisTandaModals';
import {
  ChangeCaseMode,
  applyChangeCaseToDomRange,
  applyHyperlinkToDomRange,
  getExistingLinkFromRange,
} from '../utils/textTransformAndLink';
import { useOfficeKeyboardShortcuts } from '../utils/useOfficeKeyboardShortcuts';
import {
  GarisSelDialog,
  GarisSelBorderPreset,
  GarisSelLineWidth,
  GarisSelLineStyle,
} from './GarisSelDialog';
import {
  SavedSuratWork,
  SavedLembarWork,
  SavedBentangWork,
  SavedLukisWork,
  SavedWork,
  ActiveModule,
  SuratPageItem,
  SuratTextArtItem,
  UserProfile,
  PageMargins,
  DEFAULT_SURAT_MARGINS,
  PaperSizeFormat,
  SuratFontFamilyId,
  SuratFontSizeId,
} from '../types/pejabat';
import {
  downloadSuratAsDocx,
  parseWordFileToSurat,
  exportSuratToPdf,
  splitHtmlIntoA4PageChunks,
  buildSuratDownloadableHtmlBlob,
  sanitizeFileName,
  triggerReliableBlobDownload,
} from '../utils/fileOperations';
import { parseExtendedSuratFile } from '../utils/multiFormatAndOcr';
import { loadImageFileToDataUrl } from '../utils/imageOperations';
import {
  ACCEPT_IMAGE_FILES,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import {
  InteractiveRuler,
  VerticalInteractiveRuler,
  LiveResizeDimensionInfo,
} from './InteractiveRuler';
import { LocalFileModal } from './LocalFileModal';
import { WorkspaceScrollFrame } from './WorkspaceScrollFrame';
import {
  PrintPreviewAndPdfModal,
  PrintModalMode,
} from './PrintPreviewAndPdfModal';
import { SaveFormatDialog } from './SaveFormatDialog';
import {
  ClassicPaletteGrid,
  ClassicColorPopoverButton,
  SelectiveFillTargetRequest,
} from './ClassicColorPalettePicker';
import {
  TextArtStudioModal,
  TextArtCanvasBox,
  TextArtSvg,
  TextArtRectBox,
} from './TextArtStudio';
import { WarnaPanel, TembusPanel } from './WarnaTembusPanels';
import { recolorShapeDataUrl } from '../utils/shapeStyleUtils';
import {
  openTemplatBottomSheet,
  openUnsurBottomSheet,
} from '../utils/designBottomSheets';
import {
  applyInlineStyleToRange,
  applyBlockIndentToSelection,
  DEFAULT_INDENT_STEP_PX,
  getActiveBlockIndentPx,
  getValidNonCollapsedRange,
  getValidCaretOrRange,
  insertStyledCaretSpan,
  escapeHtmlText,
  InlineTextStylePatch,
} from '../utils/richTextSelection';

interface SuratModuleProps {
  activeWork: SavedSuratWork;
  savedWorks: SavedWork[];
  userProfile: UserProfile;
  onSaveToLaci: (work: SavedSuratWork) => void;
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

type WordRibbonTab =
  | 'file'
  | 'home'
  | 'paragraph'
  | 'table'
  | 'photo'
  | 'insert'
  | 'layout'
  | 'references'
  | 'review'
  | 'view';

interface FormalLetterTemplate {
  key: string;
  label: string;
  title: string;
  recipientTitle: string;
  recipientAddress: string;
  salutation: string;
  subject: string;
  bodyHtml: string;
  motto: string;
}

interface SuratHistorySnapshot {
  title: string;
  senderName: string;
  senderAddress: string;
  recipientTitle: string;
  recipientAddress: string;
  dateText: string;
  salutation: string;
  subject: string;
  bodyHtmlState: string;
  motto: string;
  signOffName: string;
  signOffRole: string;
  isBlankSheet: boolean;
  textArtItems?: SuratTextArtItem[];
}

const SURAT_FONT_OPTIONS: Array<{
  val: SuratFontFamilyId;
  label: string;
  css: string;
}> = [
  {
    val: 'serif',
    label: 'Source Serif (Rasmi)',
    css: "'Source Serif 4', Georgia, serif",
  },
  {
    val: 'sans',
    label: 'Plus Jakarta Sans (Moden)',
    css: "'Plus Jakarta Sans', system-ui, sans-serif",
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

const SURAT_FONT_SIZES: SuratFontSizeId[] = [
  '9pt',
  '10pt',
  '11pt',
  '12pt',
  '14pt',
  '16pt',
  '18pt',
  '20pt',
  '24pt',
  '28pt',
];

const FORMAL_TEMPLATES: FormalLetterTemplate[] = [
  {
    key: 'cuti',
    label: 'Permohonan Cuti',
    title: 'Surat Permohonan Cuti Tahunan & Urusan Keluarga',
    recipientTitle: 'Pengarah Sumber Manusia,',
    recipientAddress:
      'Bahagian Pentadbiran & Modal Insan,\nSyarikatBina Nusantara Sdn. Bhd.,\nMenara Korporat Jalan Ampang,\n50450 KUALA LUMPUR.',
    salutation: 'Tuan/Puan,',
    subject:
      'PERMOHONAN CUTI REHAT TAHUNAN BAGI URUSAN KELUARGA DI KAMPUNG HALAMAN',
    bodyHtml: `<p>Dengan segala hormatnya perkara di atas adalah dirujuk.</p><p>2. Untuk makluman pihak Tuan/Puan, saya ingin memohon cuti rehat tahunan selama <strong>tiga (3) hari bekerja</strong> bermula pada <u>18 November 2026 sehingga 20 November 2026</u> bagi menguruskan hal ehwal keluarga yang memerlukan kehadiran saya di Ipoh, Perak.</p><p>3. Sepanjang tempoh ketiadaan saya di pejabat, segala tugasan mendesak serta penyelarasan laporan kewangan akan dipantau secara berkala dan diambil alih sementara oleh rakan setugas, <em>Encik Hafizuddin bin Razak</em>.</p><p>4. Pertimbangan dan kelulusan daripada pihak Tuan/Puan amatlah dihargai dan didahului dengan ucapan jutaan terima kasih.</p><p>Sekian, terima kasih.</p>`,
    motto: 'BERKHIDMAT UNTUK NEGARA',
  },
  {
    key: 'aduan',
    label: 'Aduan Awam (PBT/JKR)',
    title: 'Surat Aduan Penyelenggaraan Lampu & Jalan Raya',
    recipientTitle: 'Pengarah,',
    recipientAddress:
      'Jabatan Kejuruteraan Awam dan Saliran,\nDewan Bandaraya Kuala Lumpur (DBKL),\nMenara DBKL 1, Jalan Raja Laut,\n50350 KUALA LUMPUR.',
    salutation: 'Tuan,',
    subject:
      'ADUAN KEROSAKAN LAMPU JALAN DAN PERMUKAAN JALAN BERLUBANG DI PERSIMPANGAN JALAN SETIAWANGSA 11',
    bodyHtml: `<p>Merujuk kepada perkara di atas, saya mewakili penduduk setempat ingin menarik perhatian pihak Tuan berhubung masalah kerosakan lampu jalan serta keadaan jalan berlubang di laluan utama taman perumahan kami sejak dua minggu yang lalu.</p><p>2. Keadaan permukaan jalan yang rosak teruk terutamanya selepas waktu hujan lebat telah <strong>membahayakan keselamatan penunggang motosikal</strong> dan pengguna jalan raya pada waktu malam.</p><p>3. Sehubungan dengan itu, kami memohon jasa baik pihak <u>Dewan Bandaraya Kuala Lumpur (DBKL)</u> agar dapat menghantar pasukan teknikal bagi menjalankan kerja-kerja penurapan semula serta pembaikan lampu jalan dengan kadar segera.</p><p>4. Kerjasama dan tindakan pantas pihak Tuan amatlah kami hargai.</p><p>Sekian, terima kasih.</p>`,
    motto: 'BERKHIDMAT UNTUK NEGARA',
  },
  {
    key: 'bank',
    label: 'Urusan Bank / Rasmi',
    title: 'Surat Pengesahan Jawatan & Permohonan Penyata Rasmi',
    recipientTitle: 'Pengurus Cawangan,',
    recipientAddress:
      'Malayan Banking Berhad (Maybank),\nCawangan Taman Setiawangsa,\nJalan Setiawangsa 8,\n54200 KUALA LUMPUR.',
    salutation: 'Tuan/Puan,',
    subject:
      'PERMOHONAN PENYATA AKAUN RASMI DAN PENGESAHAN KEMUDAHAN PEMBIAYAAN PERUMAHAN',
    bodyHtml: `<p>Dengan segala hormatnya perkara di atas adalah dirujuk.</p><p>2. Saya seperti nama dan alamat di atas ingin memohon kerjasama pihak Tuan/Puan untuk mengeluarkan <strong>penyata penuh baki pembiayaan perumahan</strong> bagi tujuan penyelarasan rekod dokumentasi dan pelepasan cukai tahunan.</p><p>3. Bersama-sama surat ini disertakan salinan <u>Kad Pengenalan</u> serta slip pengesahan majikan untuk rujukan dan tindakan lanjut pihak bank.</p><p>4. Segala kerjasama dan perhatian daripada pihak Tuan/Puan amatlah dihargai.</p><p>Sekian, terima kasih.</p>`,
    motto: 'BERKHIDMAT UNTUK NEGARA',
  },
  {
    key: 'letak_jawatan',
    label: 'Notis Letak Jawatan',
    title: 'Surat Notis Perletakan Jawatan (Sebulan)',
    recipientTitle: 'Pengurus Besar,',
    recipientAddress:
      'Bahagian Operasi & Pentadbiran,\nSyarikatBina Nusantara Sdn. Bhd.,\n50450 KUALA LUMPUR.',
    salutation: 'Tuan,',
    subject: 'NOTIS PERLETAKAN JAWATAN SELAMA SEBULAN MENGIKUT TERMA PERKHIDMATAN',
    bodyHtml: `<p>Dengan segala hormatnya perkara di atas adalah dirujuk.</p><p>2. Dimaklumkan bahawa saya ingin mengemukakan notis perletakan jawatan secara rasmi daripada jawatan saya berkuat kuasa pada <strong>9 November 2026</strong>. Mengikut syarat kontrak perkhidmatan selama sebulan, hari terakhir saya bertugas adalah pada <u>8 Disember 2026</u>.</p><p>3. Saya ingin merakamkan setinggi-tinggi penghargaan atas segala tunjuk ajar, kepercayaan, dan peluang kerjaya yang telah diberikan sepanjang tempoh perkhidmatan saya di syarikat ini.</p><p>4. Saya berjanji akan memastikan segala penyerahan tugas dan fail kerja diselesaikan dengan teratur sebelum tarikh akhir perkhidmatan.</p><p>Sekian, terima kasih.</p>`,
    motto: 'BERKHIDMAT UNTUK NEGARA',
  },
];

interface AutoGrowTextareaProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onFocus?: () => void;
  onSelect?: (e: React.SyntheticEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

const AutoGrowTextarea: React.FC<AutoGrowTextareaProps> = ({
  value,
  onChange,
  onFocus,
  onSelect,
  placeholder,
  className = '',
  ariaLabel,
}) => {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const resize = () => {
      el.style.height = 'auto';
      el.style.height = `${Math.max(24, el.scrollHeight)}px`;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={onChange}
      onFocus={onFocus}
      onSelect={onSelect}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`block whitespace-pre-wrap break-words resize-none overflow-hidden leading-snug print:border-none print:bg-transparent print:p-0 print:shadow-none ${className}`}
    />
  );
};

export const SuratModule: React.FC<SuratModuleProps> = ({
  activeWork,
  savedWorks,
  userProfile,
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
  const [ribbonTab, setRibbonTab] = useState<WordRibbonTab | null>(null);
  const [focusRibbonMode, setFocusRibbonMode] = useState<
    'home' | 'table' | 'photo' | null
  >(null);
  const [hasActiveEditWork, setHasActiveEditWork] = useState<boolean>(false);
  const [selectedSuratImageIdx, setSelectedSuratImageIdx] = useState<
    number | null
  >(null);
  const [showWarnaMenu, setShowWarnaMenu] = useState<boolean>(false);
  const [showTembusMenu, setShowTembusMenu] = useState<boolean>(false);
  const [suratShapeFillColor, setSuratShapeFillColor] =
    useState<string>('#EFF6FF');
  const [suratShapeStrokeColor, setSuratShapeStrokeColor] =
    useState<string>('#0A0A0A');
  const [suratShapeStrokeWidth, setSuratShapeStrokeWidth] = useState<number>(2);
  const suratWorkspaceRef = useRef<HTMLDivElement>(null);
  const activateWritingHomeMode = () => {
    setFocusRibbonMode('home');
    setRibbonTab('home');
    setHasActiveEditWork(true);
  };
  const activateTableFocusMode = () => {
    setFocusRibbonMode('table');
    setRibbonTab('table');
  };
  const activatePhotoFocusMode = () => {
    setFocusRibbonMode('photo');
    setRibbonTab('photo');
  };
  const [fileSubMenu, setFileSubMenu] = useState<
    'simpan' | 'cetak' | 'pembahagian' | 'info' | null
  >(null);
  const [workId, setWorkId] = useState(activeWork.id);
  const [title, setTitle] = useState(activeWork.title);
  const [fileFormat, setFileFormat] = useState<
    'docx' | 'doc' | 'odt' | 'pdf' | 'pages' | 'txt'
  >(activeWork.fileFormat || 'docx');
  const [senderName, setSenderName] = useState(activeWork.senderName);
  const [senderAddress, setSenderAddress] = useState(activeWork.senderAddress);
  const [recipientTitle, setRecipientTitle] = useState(
    activeWork.recipientTitle
  );
  const [recipientAddress, setRecipientAddress] = useState(
    activeWork.recipientAddress
  );
  const [dateText, setDateText] = useState(activeWork.dateText);
  const [salutation, setSalutation] = useState(activeWork.salutation);
  const [subject, setSubject] = useState(activeWork.subject);
  const [bodyHtmlState, setBodyHtmlState] = useState(activeWork.bodyHtml);
  const [motto, setMotto] = useState(activeWork.motto);
  const [signOffName, setSignOffName] = useState(activeWork.signOffName);
  const [signOffRole, setSignOffRole] = useState(activeWork.signOffRole);
  const [fontFamily, setFontFamily] = useState<SuratFontFamilyId>(
    activeWork.fontFamily || 'serif'
  );
  const [fontSize, setFontSize] = useState<SuratFontSizeId>(
    activeWork.fontSize || '12pt'
  );
  const [lineSpacing, setLineSpacing] = useState<'1.0' | '1.15' | '1.5' | '2.0'>(
    activeWork.lineSpacing || '1.5'
  );
  const [paperSize, setPaperSize] = useState<PaperSizeFormat>(
    activeWork.paperSize || 'a4'
  );
  const [columnCount, setColumnCount] = useState<1 | 2 | 3>(
    activeWork.columnCount || 1
  );
  const [viewMode, setViewMode] = useState<'print' | 'outline' | 'draft'>('print');
  const [isSplitView, setIsSplitView] = useState<boolean>(false);
  const [showPilcrow, setShowPilcrow] = useState<boolean>(false);
  const [hangingIndentPx, setHangingIndentPx] = useState<number>(0);
  const [paraSpaceBeforePx, setParaSpaceBeforePx] = useState<number>(0);
  const [comments, setComments] = useState<SuratCommentItem[]>(
    activeWork.comments || []
  );
  const [footnotes, setFootnotes] = useState<
    Array<{ id: string; number: number; text: string }>
  >(activeWork.footnotes || []);
  const [endnotes, setEndnotes] = useState<
    Array<{ id: string; number: number; text: string }>
  >(activeWork.endnotes || []);
  const [copiedSuratFormat, setCopiedSuratFormat] =
    useState<InlineTextStylePatch | null>(null);
  const [isFontDialogOpen, setIsFontDialogOpen] = useState(false);
  const [isStylesPaneOpen, setIsStylesPaneOpen] = useState(false);
  const [isSymbolPickerOpen, setIsSymbolPickerOpen] = useState(false);
  const [isWordCountOpen, setIsWordCountOpen] = useState(false);
  const [isGoToPageOpen, setIsGoToPageOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentDraftQuote, setCommentDraftQuote] = useState('');
  const [spellModalMode, setSpellModalMode] = useState<null | 'spell' | 'thesaurus'>(null);
  const [thesaurusLookupWord, setThesaurusLookupWord] = useState('');
  const [notePromptState, setNotePromptState] = useState<{
    open: boolean;
    kind: 'footnote' | 'endnote';
    draft: string;
  }>({ open: false, kind: 'footnote', draft: '' });
  const [margins, setMargins] = useState<PageMargins>(
    activeWork.margins || { ...DEFAULT_SURAT_MARGINS }
  );
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    activeWork.orientation || 'portrait'
  );
  const [showRuler, setShowRuler] = useState<boolean>(false);
  const [isBlankSheet, setIsBlankSheet] = useState<boolean>(
    activeWork.isBlankSheet ?? false
  );
  const [pageColor, setPageColor] = useState<string>(
    activeWork.pageColor || '#FFFFFF'
  );
  const [backgroundGradient, setBackgroundGradient] = useState<string | undefined>(
    activeWork.backgroundGradient
  );
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | undefined>(
    activeWork.backgroundImageUrl
  );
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
  const [pages, setPages] = useState<SuratPageItem[]>(() => {
    if (activeWork.pages && activeWork.pages.length > 0) {
      return activeWork.pages;
    }
    return [
      {
        id: 'surat-page-1',
        pageNumber: 1,
        bodyHtml: activeWork.bodyHtml || '',
        pageColor: activeWork.pageColor || '#FFFFFF',
        backgroundGradient: activeWork.backgroundGradient,
        backgroundImageUrl: activeWork.backgroundImageUrl,
        backgroundTransparency: activeWork.backgroundTransparency ?? 0,
      },
    ];
  });
  const [activePageIndex, setActivePageIndex] = useState<number>(
    activeWork.activePageIndex || 0
  );
  const [attachedImages, setAttachedImages] = useState<
    Array<{ id: string; title: string; dataUrl: string }>
  >(activeWork.attachedImages || []);

  // Insert Tab Menus: Gambar Latar, Sisip Gambar Lukis, Header, Footer, Muka Surat
  const [showBgMenu, setShowBgMenu] = useState<boolean>(false);
  const [bgModeTab, setBgModeTab] = useState<'solid' | 'gradient' | 'image'>(
    'solid'
  );
  const [bgGradColor1, setBgGradColor1] = useState<string>('#FFFFFF');
  const [bgGradColor2, setBgGradColor2] = useState<string>('#DBEAFE');
  const [bgGradAngle, setBgGradAngle] = useState<string>('135deg');
  const [showLukisInsertPicker, setShowLukisInsertPicker] =
    useState<boolean>(false);
  const [showTindihFotoMenu, setShowTindihFotoMenu] = useState<boolean>(false);
  const [showKlasifikasiMenu, setShowKlasifikasiMenu] = useState<boolean>(false);
  const [showHeaderInput, setShowHeaderInput] = useState<boolean>(
    Boolean(activeWork.headerText)
  );
  const [showFooterInput, setShowFooterInput] = useState<boolean>(
    Boolean(activeWork.footerText)
  );
  const [showPageNumMenu, setShowPageNumMenu] = useState<boolean>(false);

  // Home & Insert sub-menus: Font Type/Size/Color/Bg, Penombor, Text Scaling, Kotak Teks & Cari Ganti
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
  const pautanSavedRangeRef = useRef<Range | null>(null);
  const caseCycleIdxRef = useRef<number>(0);
  const [letterSpacingPx, setLetterSpacingPx] = useState<number>(0);
  const [paragraphSpacingPx, setParagraphSpacingPx] = useState<number>(0);
  const [indentPx, setIndentPx] = useState<number>(0);
  const [firstLineIndentPx, setFirstLineIndentPx] = useState<number>(0);
  const [rightIndentPx, setRightIndentPx] = useState<number>(0);
  const [tabStopsMm, setTabStopsMm] = useState<number[]>([35, 70, 105, 140]);
  const [liveResizeInfo, setLiveResizeInfo] =
    useState<LiveResizeDimensionInfo | null>(null);
  const suratCanvasAreaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clearStuckResize = () => setLiveResizeInfo(null);
    window.addEventListener('blur', clearStuckResize);
    return () => window.removeEventListener('blur', clearStuckResize);
  }, []);

  const updateLiveResizeFromElement = (
    el: HTMLElement | null,
    elementType: string,
    origWidthPx?: number,
    origHeightPx?: number
  ) => {
    if (!el) {
      setLiveResizeInfo(null);
      return;
    }
    const sheetEl =
      (el.closest('[data-surat-a4-sheet="true"]') as HTMLElement | null) ||
      (suratWorkspaceRef.current?.querySelector(
        '[data-surat-a4-sheet-active="true"]'
      ) as HTMLElement | null);
    const canvasAreaEl = suratCanvasAreaRef.current;
    if (!sheetEl) return;

    const elRect = el.getBoundingClientRect();
    const sheetRect = sheetEl.getBoundingClientRect();
    if (sheetRect.width <= 0 || sheetRect.height <= 0) return;

    const scale =
      sheetEl.offsetWidth > 0
        ? Math.max(0.1, sheetRect.width / sheetEl.offsetWidth)
        : 1;

    const widthPx = Math.max(1, Math.round(elRect.width / scale));
    const heightPx = Math.max(1, Math.round(elRect.height / scale));

    const leftPct = Math.max(
      0,
      Math.min(100, ((elRect.left - sheetRect.left) / sheetRect.width) * 100)
    );
    const rightPct = Math.max(
      leftPct,
      Math.min(100, ((elRect.right - sheetRect.left) / sheetRect.width) * 100)
    );
    const topPct = Math.max(
      0,
      Math.min(100, ((elRect.top - sheetRect.top) / sheetRect.height) * 100)
    );
    const bottomPct = Math.max(
      topPct,
      Math.min(100, ((elRect.bottom - sheetRect.top) / sheetRect.height) * 100)
    );

    let guideBox: LiveResizeDimensionInfo['guideBox'];
    if (canvasAreaEl) {
      const areaRect = canvasAreaEl.getBoundingClientRect();
      guideBox = {
        leftPx: Math.round(elRect.left - areaRect.left),
        rightPx: Math.round(elRect.right - areaRect.left),
        topPx: Math.round(elRect.top - areaRect.top),
        bottomPx: Math.round(elRect.bottom - areaRect.top),
      };
    }

    setLiveResizeInfo({
      elementType,
      leftPct,
      rightPct,
      topPct,
      bottomPct,
      widthPx,
      heightPx,
      deltaWidthPx:
        typeof origWidthPx === 'number'
          ? widthPx - Math.round(origWidthPx)
          : undefined,
      deltaHeightPx:
        typeof origHeightPx === 'number'
          ? heightPx - Math.round(origHeightPx)
          : undefined,
      guideBox,
    });
  };

  const [isTextArtModalOpen, setIsTextArtModalOpen] = useState<boolean>(false);
  const [textArtItems, setTextArtItems] = useState<SuratTextArtItem[]>(() => {
    const pIdx = activeWork.activePageIndex || 0;
    return activeWork.pages?.[pIdx]?.textArtItems || activeWork.textArtItems || [];
  });
  const [selectedTextArtId, setSelectedTextArtId] = useState<string | null>(null);
  const [editingTextArtId, setEditingTextArtId] = useState<string | null>(null);
  const [drawingDataUrl, setDrawingDataUrl] = useState<string | undefined>(() => {
    const pIdx = activeWork.activePageIndex || 0;
    return activeWork.pages?.[pIdx]?.drawingDataUrl || activeWork.drawingDataUrl;
  });
  const [showDrawPadModal, setShowDrawPadModal] = useState<boolean>(false);
  const [isTandaMenuOpen, setIsTandaMenuOpen] = useState<boolean>(false);
  const [drawBrushColor, setDrawBrushColor] = useState<string>('#234BFA');
  const [drawBrushWidth, setDrawBrushWidth] = useState<number>(4);
  const drawPadCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawPadDrawingRef = useRef<boolean>(false);
  const lastImgTapRef = useRef<{ index: number; time: number } | null>(null);

  const [showCariGantiMenu, setShowCariGantiMenu] = useState<boolean>(false);
  const [showDrawShapesDialog, setShowDrawShapesDialog] =
    useState<boolean>(false);
  const [showGarisSelDialog, setShowGarisSelDialog] = useState<boolean>(false);
  const [suratGarisScope, setSuratGarisScope] = useState<'selection' | 'all'>(
    'selection'
  );
  const [suratBorderColor, setSuratBorderColor] = useState<string>('#0A0A0A');
  const [suratBorderWidth, setSuratBorderWidth] =
    useState<GarisSelLineWidth>(1);
  const [suratBorderStyle, setSuratBorderStyle] =
    useState<GarisSelLineStyle>('solid');
  const [suratCellFillColor, setSuratCellFillColor] = useState<string>('');
  const [findQuery, setFindQuery] = useState<string>('');
  const [replaceQuery, setReplaceQuery] = useState<string>('');

  const bgImageUploadRef = useRef<HTMLInputElement>(null);
  const insertDeviceImageRef = useRef<HTMLInputElement>(null);

  const [fontColor, setFontColor] = useState<string>(
    activeWork.fontColor || '#0A0A0A'
  );
  const [fontBgColor, setFontBgColor] = useState<string>(
    activeWork.fontBgColor || ''
  );

  // Add Table (Custom Row & Column) state for Surat 2.0
  const [tableRowCount, setTableRowCount] = useState<number>(3);
  const [tableColCount, setTableColCount] = useState<number>(3);

  // Manual Table Column & Row Resize state (activated via double-click or 3-second hold on table border lines)
  const [unlockedTableTarget, setUnlockedTableTarget] = useState<{
    tableIndex: number;
    colIndex: number;
    rowIndex: number;
    colWidth: number;
    rowHeight: number;
    activeAxis: 'col' | 'row' | 'both';
  } | null>(null);
  const [tableResizeBoxPos, setTableResizeBoxPos] = useState<{ x: number; y: number }>({
    x: 24,
    y: 120,
  });
  const [holdingTableBorderHint, setHoldingTableBorderHint] = useState<string | null>(
    null
  );
  const tableLongPressTimerRef = useRef<number | null>(null);
  const tablePressStartCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const activeTableDragRef = useRef<{
    tableEl: HTMLTableElement;
    axis: 'col' | 'row';
    colIndex: number;
    rowIndex: number;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null);

  // Undo / Redo History Stacks for Surat 2.0
  const [undoStack, setUndoStack] = useState<SuratHistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<SuratHistorySnapshot[]>([]);
  const [editorSyncCounter, setEditorSyncCounter] = useState<number>(0);

  const [textAlign, setTextAlign] = useState<'left' | 'justify' | 'center' | 'right'>(
    'justify'
  );
  const [subjectBold, setSubjectBold] = useState(false);
  const [subjectItalic, setSubjectItalic] = useState(false);
  const [subjectStrike, setSubjectStrike] = useState(false);
  const [subjectUnderline, setSubjectUnderline] = useState(false);
  const [isOpenModalOpen, setIsOpenModalOpen] = useState(false);
  const [printModalMode, setPrintModalMode] = useState<PrintModalMode | null>(
    null
  );
  const [isSaveFormatDialogOpen, setIsSaveFormatDialogOpen] = useState(false);
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string>('Baru sahaja');

  const editorRef = useRef<HTMLDivElement>(null);
  const editorWrapperRef = useRef<HTMLDivElement>(null);
  const ribbonContainerRef = useRef<HTMLDivElement>(null);
  const isFirstMount = useRef(true);
  const typingTimerRef = useRef<number | null>(null);

  // Bottom-right '+' corner button overlays & active cell/range tracking for Surat tables
  const [tableOverlays, setTableOverlays] = useState<
    Array<{ tableIndex: number; top: number; left: number }>
  >([]);
  const activeTableCellContextRef = useRef<{
    tableIndex: number;
    rowIndex: number;
    colIndex: number;
    minR: number;
    maxR: number;
    minC: number;
    maxC: number;
    selectedCount: number;
  } | null>(null);
  const [isSuratMultiSelectMode, setIsSuratMultiSelectMode] =
    useState<boolean>(false);
  const [suratTableRange, setSuratTableRange] = useState<{
    tableIndex: number;
    anchorR: number;
    anchorC: number;
    focusR: number;
    focusC: number;
    minR: number;
    maxR: number;
    minC: number;
    maxC: number;
    isOpen: boolean;
  } | null>(null);
  const suratTableRangeRef = useRef(suratTableRange);
  suratTableRangeRef.current = suratTableRange;
  const suratTableHandleDragRef = useRef<{
    tableIndex: number;
    corner: 'top-left' | 'bottom-right';
    fixedAnchorR: number;
    fixedAnchorC: number;
  } | null>(null);
  const [suratTableOverlayRect, setSuratTableOverlayRect] = useState<{
    tableIndex: number;
    box: { top: number; left: number; width: number; height: number };
    colHeaders: Array<{
      colIndex: number;
      label: string;
      left: number;
      top: number;
      width: number;
      isSelected: boolean;
    }>;
    rowHeaders: Array<{
      rowIndex: number;
      label: string;
      left: number;
      top: number;
      height: number;
      isSelected: boolean;
    }>;
    cornerTop: number;
    cornerLeft: number;
    isMulti: boolean;
  } | null>(null);
  const [tableActionDialog, setTableActionDialog] = useState<{
    tableIndex: number;
    targetRow: number;
    targetCol: number;
    totalRows: number;
    totalCols: number;
    minR: number;
    maxR: number;
    minC: number;
    maxC: number;
    selectedCount: number;
    hasExplicitCell: boolean;
  } | null>(null);

  // Image 2-second long-press highlight, Dialog Box (Bawa Depan/Belakang Teks, Pusingkan), and 4-arrow / 180° rotation toggles
  const [holdingImageHint, setHoldingImageHint] = useState<string | null>(null);
  const imageLongPressTimerRef = useRef<number | null>(null);
  const imagePressStartCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const imageMoveIntervalRef = useRef<number | null>(null);
  const [activeImageState, setActiveImageState] = useState<{
    imageIndex: number;
    mode: 'dialog' | 'move-arrows' | 'rotate-arrows' | 'resize-scale';
    rect: { top: number; left: number; width: number; height: number };
    layerMode?: 'front' | 'back';
    rotateDeg: number;
    scaleDeltaPct: number;
  } | null>(null);

  const closeRibbonMenus = () => {
    if (!focusRibbonMode) {
      setRibbonTab(null);
    }
    setFileSubMenu(null);
    setShowTindihFotoMenu(false);
    setShowLukisInsertPicker(false);
    setShowBgMenu(false);
    setShowWarnaMenu(false);
    setShowTembusMenu(false);
    setShowKlasifikasiMenu(false);
    setShowFontTypeMenu(false);
    setShowFontSizeMenu(false);
    setShowFontColorMenu(false);
    setShowFontBgMenu(false);
    setShowPenomborMenu(false);
    setShowTextScalingMenu(false);
    setShowCariGantiMenu(false);
    setShowPageNumMenu(false);
  };

  useEffect(() => {
    if (!ribbonTab || focusRibbonMode) return;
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
  }, [ribbonTab, focusRibbonMode]);

  const savedEditorRangeRef = useRef<Range | null>(null);
  const savedEditorCaretRef = useRef<Range | null>(null);
  const [activeToolbarFont, setActiveToolbarFont] =
    useState<SuratFontFamilyId>(activeWork.fontFamily || 'serif');
  const [activeToolbarColor, setActiveToolbarColor] = useState<string>(
    activeWork.fontColor || '#0A0A0A'
  );

  useEffect(() => {
    setActiveToolbarFont(fontFamily);
  }, [fontFamily]);

  useEffect(() => {
    setActiveToolbarColor(fontColor || '#0A0A0A');
  }, [fontColor]);

  useEffect(() => {
    const handleSelectionHighlight = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);

      if (
        editorRef.current &&
        editorRef.current.contains(range.startContainer) &&
        editorRef.current.contains(range.endContainer)
      ) {
        savedEditorCaretRef.current = range.cloneRange();
        const hasTextHighlight =
          !range.collapsed &&
          range.toString().replace(/\u200B/g, '').length > 0;
        if (hasTextHighlight) {
          savedEditorRangeRef.current = range.cloneRange();
        } else {
          savedEditorRangeRef.current = null;
        }
        setIndentPx(getActiveBlockIndentPx(editorRef.current, range));
      }

      if (sel.isCollapsed || !sel.toString().trim()) return;
      if (
        suratWorkspaceRef.current &&
        sel.anchorNode &&
        suratWorkspaceRef.current.contains(sel.anchorNode)
      ) {
        setFocusRibbonMode('home');
        setRibbonTab('home');
      }
    };
    document.addEventListener('selectionchange', handleSelectionHighlight);
    return () =>
      document.removeEventListener('selectionchange', handleSelectionHighlight);
  }, []);

  // Using shared splitHtmlIntoA4PageChunks imported from ../utils/fileOperations

  const clearTableLongPressTimer = () => {
    if (tableLongPressTimerRef.current !== null) {
      window.clearTimeout(tableLongPressTimerRef.current);
      tableLongPressTimerRef.current = null;
    }
    tablePressStartCoordsRef.current = null;
    setHoldingTableBorderHint(null);
  };

  const applyTableColumnWidth = (
    tableIndex: number,
    colIndex: number,
    nextWidthPx: number
  ) => {
    if (!editorRef.current) return;
    const tables = editorRef.current.querySelectorAll('table');
    const targetTable = tables[tableIndex] as HTMLTableElement | undefined;
    if (!targetTable) return;
    const clampedW = Math.max(40, Math.min(640, Math.round(nextWidthPx)));
    targetTable.style.tableLayout = 'fixed';
    Array.from(targetTable.rows).forEach((r) => {
      const c = r.cells[colIndex] as HTMLElement | undefined;
      if (c) {
        c.style.width = `${clampedW}px`;
        c.style.minWidth = `${clampedW}px`;
      }
    });
    setBodyHtmlState(editorRef.current.innerHTML);
    setUnlockedTableTarget((prev) =>
      prev && prev.tableIndex === tableIndex && prev.colIndex === colIndex
        ? { ...prev, colWidth: clampedW }
        : prev
    );
  };

  const applyTableRowHeight = (
    tableIndex: number,
    rowIndex: number,
    nextHeightPx: number
  ) => {
    if (!editorRef.current) return;
    const tables = editorRef.current.querySelectorAll('table');
    const targetTable = tables[tableIndex] as HTMLTableElement | undefined;
    if (!targetTable) return;
    const targetRow = targetTable.rows[rowIndex] as HTMLTableRowElement | undefined;
    if (!targetRow) return;
    const clampedH = Math.max(24, Math.min(320, Math.round(nextHeightPx)));
    targetRow.style.height = `${clampedH}px`;
    Array.from(targetRow.cells).forEach((c) => {
      (c as HTMLElement).style.height = `${clampedH}px`;
    });
    setBodyHtmlState(editorRef.current.innerHTML);
    setUnlockedTableTarget((prev) =>
      prev && prev.tableIndex === tableIndex && prev.rowIndex === rowIndex
        ? { ...prev, rowHeight: clampedH }
        : prev
    );
  };

  const clearImageLongPressTimer = () => {
    if (imageLongPressTimerRef.current !== null) {
      window.clearTimeout(imageLongPressTimerRef.current);
      imageLongPressTimerRef.current = null;
    }
    imagePressStartCoordsRef.current = null;
    setHoldingImageHint(null);
  };

  const stopContinuousImageMove = () => {
    if (imageMoveIntervalRef.current !== null) {
      window.clearInterval(imageMoveIntervalRef.current);
      imageMoveIntervalRef.current = null;
    }
  };

  // Global pointermove / pointerup listener for live dragging table column/row borders & image long-press in Surat 2.0
  useEffect(() => {
    const handleGlobalPointerMove = (e: PointerEvent) => {
      if (
        tablePressStartCoordsRef.current &&
        tableLongPressTimerRef.current !== null
      ) {
        const dx = Math.abs(e.clientX - tablePressStartCoordsRef.current.x);
        const dy = Math.abs(e.clientY - tablePressStartCoordsRef.current.y);
        if (dx > 10 || dy > 10) {
          clearTableLongPressTimer();
        }
      }

      if (
        imagePressStartCoordsRef.current &&
        imageLongPressTimerRef.current !== null
      ) {
        const dx = Math.abs(e.clientX - imagePressStartCoordsRef.current.x);
        const dy = Math.abs(e.clientY - imagePressStartCoordsRef.current.y);
        if (dx > 12 || dy > 12) {
          clearImageLongPressTimer();
        }
      }

      if (suratTableHandleDragRef.current && editorRef.current) {
        const hDrag = suratTableHandleDragRef.current;
        const tables = Array.from(editorRef.current.querySelectorAll('table'));
        const tbl = tables[hDrag.tableIndex] as HTMLTableElement | undefined;
        if (tbl) {
          const { grid } = buildTableOccupancyGrid(tbl);
          const allCells = Array.from(
            tbl.querySelectorAll<HTMLTableCellElement>('td, th')
          );
          let hitCell: HTMLTableCellElement | null = null;
          let bestDist = Infinity;
          for (const td of allCells) {
            const r = td.getBoundingClientRect();
            if (
              e.clientX >= r.left &&
              e.clientX <= r.right &&
              e.clientY >= r.top &&
              e.clientY <= r.bottom
            ) {
              hitCell = td;
              break;
            }
            const dx =
              e.clientX < r.left
                ? r.left - e.clientX
                : e.clientX > r.right
                ? e.clientX - r.right
                : 0;
            const dy =
              e.clientY < r.top
                ? r.top - e.clientY
                : e.clientY > r.bottom
                ? e.clientY - r.bottom
                : 0;
            const d = dx * dx + dy * dy;
            if (d < bestDist) {
              bestDist = d;
              hitCell = td;
            }
          }
          if (hitCell) {
            const hitSlot = findCellSlotInGrid(grid, hitCell);
            const anchorCell = grid[hDrag.fixedAnchorR]?.[hDrag.fixedAnchorC];
            if (hitSlot) {
              const aMinR = anchorCell ? anchorCell.anchorR : hDrag.fixedAnchorR;
              const aMaxR = anchorCell
                ? anchorCell.anchorR + anchorCell.rowSpan - 1
                : hDrag.fixedAnchorR;
              const aMinC = anchorCell ? anchorCell.anchorC : hDrag.fixedAnchorC;
              const aMaxC = anchorCell
                ? anchorCell.anchorC + anchorCell.colSpan - 1
                : hDrag.fixedAnchorC;

              const minR = Math.min(aMinR, hitSlot.anchorR);
              const maxR = Math.max(
                aMaxR,
                hitSlot.anchorR + hitSlot.rowSpan - 1
              );
              const minC = Math.min(aMinC, hitSlot.anchorC);
              const maxC = Math.max(
                aMaxC,
                hitSlot.anchorC + hitSlot.colSpan - 1
              );

              const distinct = new Set<HTMLTableCellElement>();
              for (let r = minR; r <= maxR; r++) {
                for (let c = minC; c <= maxC; c++) {
                  const s = grid[r]?.[c];
                  if (s) distinct.add(s.cell);
                }
              }

              const nextRange = {
                tableIndex: hDrag.tableIndex,
                anchorR: hDrag.fixedAnchorR,
                anchorC: hDrag.fixedAnchorC,
                focusR: hitSlot.anchorR,
                focusC: hitSlot.anchorC,
                minR,
                maxR,
                minC,
                maxC,
                isOpen: true,
              };
              suratTableRangeRef.current = nextRange;
              setSuratTableRange(nextRange);
              activeTableCellContextRef.current = {
                tableIndex: hDrag.tableIndex,
                rowIndex: minR,
                colIndex: minC,
                minR,
                maxR,
                minC,
                maxC,
                selectedCount: distinct.size,
              };
              window.requestAnimationFrame(() => recalculateTableOverlays());
            }
          }
        }
        return;
      }

      if (!activeTableDragRef.current || !editorRef.current) return;
      const drag = activeTableDragRef.current;
      const tables = Array.from(editorRef.current.querySelectorAll('table'));
      const tIdx = tables.indexOf(drag.tableEl);
      if (tIdx === -1) return;

      if (drag.axis === 'col') {
        const deltaX = e.clientX - drag.startX;
        applyTableColumnWidth(tIdx, drag.colIndex, drag.startWidth + deltaX);
        const activeCell = drag.tableEl.rows[drag.rowIndex]?.cells[
          drag.colIndex
        ] as HTMLElement | undefined;
        updateLiveResizeFromElement(
          activeCell || drag.tableEl,
          'Kolum',
          drag.startWidth,
          drag.startHeight
        );
      } else {
        const deltaY = e.clientY - drag.startY;
        applyTableRowHeight(tIdx, drag.rowIndex, drag.startHeight + deltaY);
        const activeRow = drag.tableEl.rows[drag.rowIndex] as
          | HTMLElement
          | undefined;
        updateLiveResizeFromElement(
          activeRow || drag.tableEl,
          'Baris',
          drag.startWidth,
          drag.startHeight
        );
      }
    };

    const handleGlobalPointerUp = () => {
      clearTableLongPressTimer();
      clearImageLongPressTimer();
      stopContinuousImageMove();
      suratTableHandleDragRef.current = null;
      if (activeTableDragRef.current && editorRef.current) {
        setBodyHtmlState(editorRef.current.innerHTML);
      }
      activeTableDragRef.current = null;
      setLiveResizeInfo(null);
    };

    window.addEventListener('pointermove', handleGlobalPointerMove);
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerUp);
    window.addEventListener('touchend', handleGlobalPointerUp);
    window.addEventListener('touchcancel', handleGlobalPointerUp);
    window.addEventListener('mouseup', handleGlobalPointerUp);
    window.addEventListener('blur', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerUp);
      window.removeEventListener('touchend', handleGlobalPointerUp);
      window.removeEventListener('touchcancel', handleGlobalPointerUp);
      window.removeEventListener('mouseup', handleGlobalPointerUp);
      window.removeEventListener('blur', handleGlobalPointerUp);
      stopContinuousImageMove();
    };
  }, []);

  const inspectTableCellFromEvent = (
    targetEl: EventTarget | null,
    clientX: number,
    clientY: number
  ) => {
    if (!editorRef.current || !(targetEl instanceof HTMLElement)) return null;
    const cell = targetEl.closest('td, th') as HTMLTableCellElement | null;
    if (!cell || !editorRef.current.contains(cell)) return null;
    const row = cell.parentElement as HTMLTableRowElement | null;
    const table = cell.closest('table') as HTMLTableElement | null;
    if (!row || !table) return null;

    const tables = Array.from(editorRef.current.querySelectorAll('table'));
    const tableIndex = tables.indexOf(table);
    if (tableIndex === -1) return null;

    const rect = cell.getBoundingClientRect();
    const distRight = Math.abs(rect.right - clientX);
    const distLeft = Math.abs(clientX - rect.left);
    const distBottom = Math.abs(rect.bottom - clientY);
    const distTop = Math.abs(clientY - rect.top);

    const nearColBorder = distRight <= 16 || distLeft <= 12;
    const nearRowBorder = distBottom <= 14 || distTop <= 10;

    const colIndex =
      distLeft <= 12 && distRight > 16 && cell.cellIndex > 0
        ? cell.cellIndex - 1
        : cell.cellIndex;
    const rowIndex =
      distTop <= 10 && distBottom > 14 && row.rowIndex > 0
        ? row.rowIndex - 1
        : row.rowIndex;

    const targetRowEl = table.rows[rowIndex] || row;
    const targetCellEl =
      (targetRowEl?.cells[colIndex] as HTMLTableCellElement | undefined) || cell;
    const targetRect = targetCellEl.getBoundingClientRect();

    const preferredAxis: 'col' | 'row' =
      nearRowBorder && !nearColBorder
        ? 'row'
        : nearColBorder && !nearRowBorder
        ? 'col'
        : distBottom < distRight
        ? 'row'
        : 'col';

    return {
      table,
      tableIndex,
      colIndex,
      rowIndex,
      colWidth: Math.round(targetRect.width),
      rowHeight: Math.round(targetRect.height),
      nearColBorder,
      nearRowBorder,
      preferredAxis,
    };
  };

  const openImageGimbalByIndex = (capturedIdx: number) => {
    const rel = getImageRelativeRect(capturedIdx);
    if (!rel) return;
    const layerRaw = rel.container.dataset.layerMode as
      | 'front'
      | 'back'
      | undefined;
    const deg = Number(rel.img.dataset.rotateDeg || '0') || 0;
    const scaleDelta = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
    setActiveImageState({
      imageIndex: capturedIdx,
      mode: 'move-arrows',
      rect: {
        top: rel.top,
        left: rel.left,
        width: rel.width,
        height: rel.height,
      },
      layerMode: layerRaw,
      rotateDeg: deg,
      scaleDeltaPct: scaleDelta,
    });
  };

  const handleEditorDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const imgInfo = inspectImageFromEvent(e.target, e.clientX, e.clientY);
    if (imgInfo) {
      e.preventDefault();
      e.stopPropagation();
      openImageGimbalByIndex(imgInfo.imageIndex);
      return;
    }

    const info = inspectTableCellFromEvent(e.target, e.clientX, e.clientY);
    if (!info) return;
    clearTableLongPressTimer();
    setUnlockedTableTarget({
      tableIndex: info.tableIndex,
      colIndex: info.colIndex,
      rowIndex: info.rowIndex,
      colWidth: info.colWidth,
      rowHeight: info.rowHeight,
      activeAxis: info.nearColBorder
        ? 'col'
        : info.nearRowBorder
        ? 'row'
        : 'both',
    });
    showNotice(
      `Mod Laras Saiz Jadual Aktif (Lajur ${info.colIndex + 1}, Baris ${
        info.rowIndex + 1
      }) — Seret garisan jadual atau guna pelaras saiz di atas kertas.`
    );
  };

  const inspectImageFromEvent = (
    targetEl: EventTarget | null,
    clientX: number,
    clientY: number
  ) => {
    if (!editorRef.current) return null;
    const allImages = Array.from(editorRef.current.querySelectorAll('img'));
    if (allImages.length === 0) return null;

    let img: HTMLImageElement | null = null;
    if (targetEl instanceof HTMLElement) {
      img =
        (targetEl.closest('img') as HTMLImageElement | null) ||
        (targetEl.closest('figure')?.querySelector('img') as HTMLImageElement | null);
    }

    // Fallback: also allow selecting an image sent behind text ('Bawa Belakang Teks') by holding within its bounds
    if (!img) {
      for (const candidate of allImages) {
        const r = candidate.getBoundingClientRect();
        if (
          clientX >= r.left &&
          clientX <= r.right &&
          clientY >= r.top &&
          clientY <= r.bottom
        ) {
          img = candidate;
          break;
        }
      }
    }

    if (!img || !editorRef.current.contains(img)) return null;
    const imageIndex = allImages.indexOf(img);
    if (imageIndex === -1) return null;
    const container = (img.closest('figure') as HTMLElement) || img;
    return { img, container, imageIndex };
  };

  const getImageRelativeRect = (imageIndex: number) => {
    const wrapperEl = editorWrapperRef.current;
    const edEl = editorRef.current;
    if (!wrapperEl || !edEl) return null;
    const imgs = Array.from(edEl.querySelectorAll('img'));
    const img = imgs[imageIndex];
    if (!img) return null;
    const container = (img.closest('figure') as HTMLElement) || img;
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();
    const r =
      imgRect.width > 0 && imgRect.height > 0
        ? imgRect
        : container.getBoundingClientRect();
    return {
      top: Math.round(r.top - wrapperRect.top),
      left: Math.round(r.left - wrapperRect.left),
      width: Math.max(48, Math.round(r.width)),
      height: Math.max(48, Math.round(r.height)),
      img,
      container,
    };
  };

  const handleEditorPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target instanceof HTMLElement ? e.target : null;
    if (e.shiftKey && targetEl) {
      syncActiveTableCellFromDomSelection(targetEl);
    } else {
      window.requestAnimationFrame(() => syncActiveTableCellFromDomSelection());
    }

    // Image tap selection + direct drag/pinch for inserted images & shapes
    const imgInfo = inspectImageFromEvent(e.target, e.clientX, e.clientY);
    if (imgInfo) {
      setSelectedTextArtId(null);
      setEditingTextArtId(null);
      setSelectedSuratImageIdx(imgInfo.imageIndex);
      activatePhotoFocusMode();
      clearImageLongPressTimer();
      const capturedIdx = imgInfo.imageIndex;
      openImageGimbalByIndex(capturedIdx);

      // Mouse / pen drag-to-move in all directions (touch is handled by dedicated multi-touch pinch+rotate+move effect)
      if (e.pointerType !== 'touch') {
        e.preventDefault();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = Number(imgInfo.container.dataset.offsetX || '0') || 0;
        const origY = Number(imgInfo.container.dataset.offsetY || '0') || 0;
        const origDeg = Number(imgInfo.img.dataset.rotateDeg || '0') || 0;
        const origScale = Number(imgInfo.img.dataset.scaleDeltaPct || '0') || 0;
        const edEl = editorRef.current;
        const edScale =
          edEl && edEl.offsetWidth
            ? Math.max(0.1, edEl.getBoundingClientRect().width / edEl.offsetWidth)
            : 1;
        let moved = false;

        const onMouseMove = (ev: PointerEvent) => {
          const rawDx = ev.clientX - startX;
          const rawDy = ev.clientY - startY;
          if (!moved && Math.hypot(rawDx, rawDy) > 4) {
            moved = true;
            pushUndoSnapshot();
          }
          if (moved) {
            const nextX = Math.round(origX + rawDx / edScale);
            const nextY = Math.round(origY + rawDy / edScale);
            applyImageTransformToDom(
              imgInfo.container,
              imgInfo.img,
              nextX,
              nextY,
              origDeg,
              origScale,
              false
            );
            const updated = getImageRelativeRect(capturedIdx);
            if (updated) {
              setActiveImageState((prev) =>
                prev && prev.imageIndex === capturedIdx
                  ? {
                      ...prev,
                      rect: {
                        top: updated.top,
                        left: updated.left,
                        width: updated.width,
                        height: updated.height,
                      },
                    }
                  : prev
              );
            }
          }
        };

        const onMouseUp = () => {
          window.removeEventListener('pointermove', onMouseMove);
          window.removeEventListener('pointerup', onMouseUp);
          window.removeEventListener('pointercancel', onMouseUp);
          if (moved && editorRef.current) {
            setBodyHtmlState(editorRef.current.innerHTML);
          }
        };

        window.addEventListener('pointermove', onMouseMove);
        window.addEventListener('pointerup', onMouseUp);
        window.addEventListener('pointercancel', onMouseUp);
      }
      return;
    } else {
      // Clicking outside any image clears active image arrow/rotate toggle
      setActiveImageState(null);
      setSelectedSuratImageIdx(null);
    }

    const info = inspectTableCellFromEvent(e.target, e.clientX, e.clientY);
    if (!info) {
      if (suratTableRangeRef.current) {
        suratTableRangeRef.current = null;
        setSuratTableRange(null);
        setSuratTableOverlayRect(null);
        setIsSuratMultiSelectMode(false);
      }
      return;
    }
    activateTableFocusMode();

    // Activate touch-friendly bounding box & corner handles on tapped table cell
    const { grid } = buildTableOccupancyGrid(info.table);
    const cellEl = targetEl?.closest('td, th') as HTMLTableCellElement | null;
    const tappedSlot = cellEl ? findCellSlotInGrid(grid, cellEl) : null;
    const rAnchor = tappedSlot ? tappedSlot.anchorR : info.rowIndex;
    const cAnchor = tappedSlot ? tappedSlot.anchorC : info.colIndex;
    const rEnd = tappedSlot
      ? tappedSlot.anchorR + tappedSlot.rowSpan - 1
      : info.rowIndex;
    const cEnd = tappedSlot
      ? tappedSlot.anchorC + tappedSlot.colSpan - 1
      : info.colIndex;

    const prevRange = suratTableRangeRef.current;
    if (
      (e.shiftKey || isSuratMultiSelectMode) &&
      prevRange &&
      prevRange.isOpen &&
      prevRange.tableIndex === info.tableIndex
    ) {
      const minR = Math.min(prevRange.minR, rAnchor);
      const maxR = Math.max(prevRange.maxR, rEnd);
      const minC = Math.min(prevRange.minC, cAnchor);
      const maxC = Math.max(prevRange.maxC, cEnd);
      const distinct = new Set<HTMLTableCellElement>();
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const s = grid[r]?.[c];
          if (s) distinct.add(s.cell);
        }
      }
      const nextRange = {
        tableIndex: info.tableIndex,
        anchorR: prevRange.anchorR,
        anchorC: prevRange.anchorC,
        focusR: rAnchor,
        focusC: cAnchor,
        minR,
        maxR,
        minC,
        maxC,
        isOpen: true,
      };
      suratTableRangeRef.current = nextRange;
      setSuratTableRange(nextRange);
      activeTableCellContextRef.current = {
        tableIndex: info.tableIndex,
        rowIndex: minR,
        colIndex: minC,
        minR,
        maxR,
        minC,
        maxC,
        selectedCount: distinct.size,
      };
    } else {
      const nextRange = {
        tableIndex: info.tableIndex,
        anchorR: rAnchor,
        anchorC: cAnchor,
        focusR: rAnchor,
        focusC: cAnchor,
        minR: rAnchor,
        maxR: rEnd,
        minC: cAnchor,
        maxC: cEnd,
        isOpen: true,
      };
      suratTableRangeRef.current = nextRange;
      setSuratTableRange(nextRange);
      activeTableCellContextRef.current = {
        tableIndex: info.tableIndex,
        rowIndex: rAnchor,
        colIndex: cAnchor,
        minR: rAnchor,
        maxR: rEnd,
        minC: cAnchor,
        maxC: cEnd,
        selectedCount: 1,
      };
    }
    window.requestAnimationFrame(() => recalculateTableOverlays());

    // If already unlocked and user presses near border line, start immediate drag resize
    if (
      unlockedTableTarget &&
      unlockedTableTarget.tableIndex === info.tableIndex &&
      (info.nearColBorder || info.nearRowBorder)
    ) {
      e.preventDefault();
      pushUndoSnapshot();
      setUnlockedTableTarget({
        tableIndex: info.tableIndex,
        colIndex: info.colIndex,
        rowIndex: info.rowIndex,
        colWidth: info.colWidth,
        rowHeight: info.rowHeight,
        activeAxis: info.preferredAxis,
      });
      activeTableDragRef.current = {
        tableEl: info.table,
        axis: info.preferredAxis,
        colIndex: info.colIndex,
        rowIndex: info.rowIndex,
        startX: e.clientX,
        startY: e.clientY,
        startWidth: info.colWidth,
        startHeight: info.rowHeight,
      };
      return;
    }

    // Start 3-second (3000ms) long press timer on table cell/border line to unlock resize mode
    clearTableLongPressTimer();
    tablePressStartCoordsRef.current = { x: e.clientX, y: e.clientY };
    if (info.nearColBorder || info.nearRowBorder) {
      setHoldingTableBorderHint(
        `Menahan garisan jadual (Lajur ${info.colIndex + 1} / Baris ${
          info.rowIndex + 1
        }) selama 3 saat untuk aktifkan laras saiz...`
      );
    }

    tableLongPressTimerRef.current = window.setTimeout(() => {
      tableLongPressTimerRef.current = null;
      setHoldingTableBorderHint(null);
      pushUndoSnapshot();
      setUnlockedTableTarget({
        tableIndex: info.tableIndex,
        colIndex: info.colIndex,
        rowIndex: info.rowIndex,
        colWidth: info.colWidth,
        rowHeight: info.rowHeight,
        activeAxis: info.preferredAxis,
      });
      activeTableDragRef.current = {
        tableEl: info.table,
        axis: info.preferredAxis,
        colIndex: info.colIndex,
        rowIndex: info.rowIndex,
        startX: e.clientX,
        startY: e.clientY,
        startWidth: info.colWidth,
        startHeight: info.rowHeight,
      };
      showNotice(
        `Mod Laras Saiz Jadual Diaktifkan (Tahan 3 Saat: Lajur ${
          info.colIndex + 1
        }, Baris ${info.rowIndex + 1}) — Seret garisan sekarang!`
      );
    }, 3000);
  };

  interface TableGridSlot {
    cell: HTMLTableCellElement;
    anchorR: number;
    anchorC: number;
    rowSpan: number;
    colSpan: number;
  }

  const buildTableOccupancyGrid = (table: HTMLTableElement) => {
    const rows = Array.from(table.rows);
    const grid: Array<Array<TableGridSlot | undefined>> = rows.map(() => []);
    let maxCols = 0;

    for (let r = 0; r < rows.length; r++) {
      let c = 0;
      const trCells = Array.from(rows[r].cells);
      for (const cell of trCells) {
        while (grid[r][c]) c++;
        const rs = Math.max(1, cell.rowSpan || 1);
        const cs = Math.max(1, cell.colSpan || 1);
        const slot: TableGridSlot = {
          cell,
          anchorR: r,
          anchorC: c,
          rowSpan: rs,
          colSpan: cs,
        };
        for (let dr = 0; dr < rs; dr++) {
          if (!grid[r + dr]) grid[r + dr] = [];
          for (let dc = 0; dc < cs; dc++) {
            grid[r + dr][c + dc] = slot;
          }
        }
        c += cs;
        if (c > maxCols) maxCols = c;
      }
      if (grid[r].length > maxCols) maxCols = grid[r].length;
    }

    return {
      rows,
      grid,
      totalRows: rows.length,
      totalCols: Math.max(1, maxCols),
    };
  };

  const findCellSlotInGrid = (
    grid: Array<Array<TableGridSlot | undefined>>,
    targetCell: HTMLTableCellElement
  ): TableGridSlot | null => {
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r] || [];
      for (let c = 0; c < row.length; c++) {
        const s = row[c];
        if (s && s.cell === targetCell && s.anchorR === r && s.anchorC === c) {
          return s;
        }
      }
    }
    return null;
  };

  const recalculateTableOverlays = () => {
    const wrapperEl = editorWrapperRef.current;
    const edEl = editorRef.current;
    if (!wrapperEl || !edEl) {
      setTableOverlays((prev) => (prev.length === 0 ? prev : []));
      setSuratTableOverlayRect((prev) => (prev === null ? prev : null));
      return;
    }
    const wrapperRect = wrapperEl.getBoundingClientRect();
    const scaleX =
      wrapperEl.offsetWidth > 0 ? wrapperRect.width / wrapperEl.offsetWidth : 1;
    const scaleY =
      wrapperEl.offsetHeight > 0
        ? wrapperRect.height / wrapperEl.offsetHeight
        : 1;
    const tables = Array.from(edEl.querySelectorAll('table'));
    const nextOverlays = tables.map((tbl, tableIndex) => {
      const rect = tbl.getBoundingClientRect();
      return {
        tableIndex,
        top: Math.round((rect.bottom - wrapperRect.top) / scaleY - 10),
        left: Math.round((rect.right - wrapperRect.left) / scaleX - 10),
      };
    });
    setTableOverlays((prev) => {
      if (
        prev.length === nextOverlays.length &&
        prev.every(
          (item, i) =>
            item.tableIndex === nextOverlays[i].tableIndex &&
            item.top === nextOverlays[i].top &&
            item.left === nextOverlays[i].left
        )
      ) {
        return prev;
      }
      return nextOverlays;
    });

    // Compute active table cell/range bounding box + Column/Row Headers overlay
    const range = suratTableRangeRef.current;
    if (!range || !range.isOpen || range.tableIndex < 0 || range.tableIndex >= tables.length) {
      setSuratTableOverlayRect((prev) => (prev === null ? prev : null));
      return;
    }
    const tbl = tables[range.tableIndex] as HTMLTableElement;
    const tblRect = tbl.getBoundingClientRect();
    const { rows: tblRows, grid, totalRows, totalCols } = buildTableOccupancyGrid(tbl);

    const clampedMinR = Math.max(0, Math.min(totalRows - 1, range.minR));
    const clampedMaxR = Math.max(clampedMinR, Math.min(totalRows - 1, range.maxR));
    const clampedMinC = Math.max(0, Math.min(totalCols - 1, range.minC));
    const clampedMaxC = Math.max(clampedMinC, Math.min(totalCols - 1, range.maxC));

    let minLeft = Infinity;
    let minTop = Infinity;
    let maxRight = -Infinity;
    let maxBottom = -Infinity;
    const visitedCells = new Set<HTMLTableCellElement>();

    for (let r = clampedMinR; r <= clampedMaxR; r++) {
      for (let c = clampedMinC; c <= clampedMaxC; c++) {
        const slot = grid[r]?.[c];
        if (!slot || visitedCells.has(slot.cell)) continue;
        visitedCells.add(slot.cell);
        const cr = slot.cell.getBoundingClientRect();
        if (cr.width === 0 && cr.height === 0) continue;
        if (cr.left < minLeft) minLeft = cr.left;
        if (cr.top < minTop) minTop = cr.top;
        if (cr.right > maxRight) maxRight = cr.right;
        if (cr.bottom > maxBottom) maxBottom = cr.bottom;
      }
    }

    if (!isFinite(minLeft) || !isFinite(minTop)) {
      setSuratTableOverlayRect((prev) => (prev === null ? prev : null));
      return;
    }

    const headerTop = (tblRect.top - wrapperRect.top) / scaleY - 22;
    const headerLeft = (tblRect.left - wrapperRect.left) / scaleX - 24;

    const colHeaders: Array<{
      colIndex: number;
      label: string;
      left: number;
      top: number;
      width: number;
      isSelected: boolean;
    }> = [];
    for (let c = 0; c < totalCols; c++) {
      let repSlot = grid[0]?.[c];
      if (!repSlot || repSlot.colSpan > 1) {
        for (let r = 0; r < totalRows; r++) {
          const cand = grid[r]?.[c];
          if (cand && cand.colSpan === 1) {
            repSlot = cand;
            break;
          }
        }
      }
      const cr = repSlot?.cell.getBoundingClientRect();
      const colW = cr
        ? cr.width / (repSlot!.colSpan || 1) / scaleX
        : tblRect.width / totalCols / scaleX;
      const colL = cr
        ? (cr.left - wrapperRect.left) / scaleX +
          (c - repSlot!.anchorC) * colW
        : (tblRect.left - wrapperRect.left) / scaleX + c * colW;
      colHeaders.push({
        colIndex: c,
        label: String.fromCharCode(65 + (c % 26)),
        left: colL,
        top: headerTop,
        width: Math.max(18, colW),
        isSelected: c >= clampedMinC && c <= clampedMaxC,
      });
    }

    const rowHeaders: Array<{
      rowIndex: number;
      label: string;
      left: number;
      top: number;
      height: number;
      isSelected: boolean;
    }> = [];
    for (let r = 0; r < totalRows; r++) {
      const trRect = tblRows[r]?.getBoundingClientRect();
      if (!trRect) continue;
      rowHeaders.push({
        rowIndex: r,
        label: `${r + 1}`,
        left: headerLeft,
        top: (trRect.top - wrapperRect.top) / scaleY,
        height: Math.max(18, trRect.height / scaleY),
        isSelected: r >= clampedMinR && r <= clampedMaxR,
      });
    }

    const nextOverlayRect = {
      tableIndex: range.tableIndex,
      box: {
        left: (minLeft - wrapperRect.left) / scaleX,
        top: (minTop - wrapperRect.top) / scaleY,
        width: Math.max(12, (maxRight - minLeft) / scaleX),
        height: Math.max(12, (maxBottom - minTop) / scaleY),
      },
      colHeaders,
      rowHeaders,
      cornerTop: headerTop,
      cornerLeft: headerLeft,
      isMulti: clampedMaxR > clampedMinR || clampedMaxC > clampedMinC || visitedCells.size > 1,
    };

    setSuratTableOverlayRect((prev) => {
      if (
        prev &&
        prev.tableIndex === nextOverlayRect.tableIndex &&
        prev.cornerTop === nextOverlayRect.cornerTop &&
        prev.cornerLeft === nextOverlayRect.cornerLeft &&
        prev.isMulti === nextOverlayRect.isMulti &&
        prev.box.left === nextOverlayRect.box.left &&
        prev.box.top === nextOverlayRect.box.top &&
        prev.box.width === nextOverlayRect.box.width &&
        prev.box.height === nextOverlayRect.box.height &&
        prev.colHeaders.length === nextOverlayRect.colHeaders.length &&
        prev.rowHeaders.length === nextOverlayRect.rowHeaders.length &&
        prev.colHeaders.every(
          (ch, idx) =>
            ch.colIndex === nextOverlayRect.colHeaders[idx].colIndex &&
            ch.left === nextOverlayRect.colHeaders[idx].left &&
            ch.top === nextOverlayRect.colHeaders[idx].top &&
            ch.width === nextOverlayRect.colHeaders[idx].width &&
            ch.isSelected === nextOverlayRect.colHeaders[idx].isSelected
        ) &&
        prev.rowHeaders.every(
          (rh, idx) =>
            rh.rowIndex === nextOverlayRect.rowHeaders[idx].rowIndex &&
            rh.left === nextOverlayRect.rowHeaders[idx].left &&
            rh.top === nextOverlayRect.rowHeaders[idx].top &&
            rh.height === nextOverlayRect.rowHeaders[idx].height &&
            rh.isSelected === nextOverlayRect.rowHeaders[idx].isSelected
        )
      ) {
        return prev;
      }
      return nextOverlayRect;
    });
  };

  // Sync active/selected table cell context from DOM selection inside Surat editor
  const syncActiveTableCellFromDomSelection = (shiftClickTargetCell?: HTMLElement | null) => {
    const edEl = editorRef.current;
    if (!edEl) return;

    const getCellFromNode = (node: Node | null): HTMLTableCellElement | null => {
      if (!node) return null;
      const el =
        node.nodeType === Node.ELEMENT_NODE
          ? (node as HTMLElement)
          : node.parentElement;
      const cell = el?.closest('td, th') as HTMLTableCellElement | null;
      return cell && edEl.contains(cell) ? cell : null;
    };

    const sel = window.getSelection();
    const focusCell =
      (shiftClickTargetCell?.closest('td, th') as HTMLTableCellElement | null) ||
      getCellFromNode(sel?.focusNode || null);
    const anchorCell = getCellFromNode(sel?.anchorNode || null) || focusCell;

    const primaryCell = focusCell || anchorCell;
    if (!primaryCell) return;

    const tbl = primaryCell.closest('table') as HTMLTableElement | null;
    if (!tbl || !edEl.contains(tbl)) return;
    const tables = Array.from(edEl.querySelectorAll('table'));
    const tableIndex = tables.indexOf(tbl);
    if (tableIndex === -1) return;

    const { grid } = buildTableOccupancyGrid(tbl);
    const focusSlot = findCellSlotInGrid(grid, primaryCell);
    if (!focusSlot) return;

    // Handle Shift+Click multi-cell range from previous cell in same table
    if (
      shiftClickTargetCell &&
      activeTableCellContextRef.current &&
      activeTableCellContextRef.current.tableIndex === tableIndex
    ) {
      const prev = activeTableCellContextRef.current;
      const minR = Math.min(prev.rowIndex, focusSlot.anchorR);
      const maxR = Math.max(
        prev.rowIndex,
        focusSlot.anchorR + focusSlot.rowSpan - 1
      );
      const minC = Math.min(prev.colIndex, focusSlot.anchorC);
      const maxC = Math.max(
        prev.colIndex,
        focusSlot.anchorC + focusSlot.colSpan - 1
      );
      const distinct = new Set<HTMLTableCellElement>();
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const s = grid[r]?.[c];
          if (s) distinct.add(s.cell);
        }
      }
      activeTableCellContextRef.current = {
        tableIndex,
        rowIndex: minR,
        colIndex: minC,
        minR,
        maxR,
        minC,
        maxC,
        selectedCount: distinct.size,
      };
      return;
    }

    // Handle native drag selection spanning 2+ cells in same table
    if (
      anchorCell &&
      focusCell &&
      anchorCell !== focusCell &&
      anchorCell.closest('table') === tbl
    ) {
      const anchorSlot = findCellSlotInGrid(grid, anchorCell);
      if (anchorSlot) {
        const minR = Math.min(anchorSlot.anchorR, focusSlot.anchorR);
        const maxR = Math.max(
          anchorSlot.anchorR + anchorSlot.rowSpan - 1,
          focusSlot.anchorR + focusSlot.rowSpan - 1
        );
        const minC = Math.min(anchorSlot.anchorC, focusSlot.anchorC);
        const maxC = Math.max(
          anchorSlot.anchorC + anchorSlot.colSpan - 1,
          focusSlot.anchorC + focusSlot.colSpan - 1
        );
        const distinct = new Set<HTMLTableCellElement>();
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const s = grid[r]?.[c];
            if (s) distinct.add(s.cell);
          }
        }
        activeTableCellContextRef.current = {
          tableIndex,
          rowIndex: minR,
          colIndex: minC,
          minR,
          maxR,
          minC,
          maxC,
          selectedCount: distinct.size,
        };
        return;
      }
    }

    activeTableCellContextRef.current = {
      tableIndex,
      rowIndex: focusSlot.anchorR,
      colIndex: focusSlot.anchorC,
      minR: focusSlot.anchorR,
      maxR: focusSlot.anchorR + focusSlot.rowSpan - 1,
      minC: focusSlot.anchorC,
      maxC: focusSlot.anchorC + focusSlot.colSpan - 1,
      selectedCount: 1,
    };
  };

  useEffect(() => {
    const handleSelChange = () => syncActiveTableCellFromDomSelection();
    document.addEventListener('selectionchange', handleSelChange);
    return () => document.removeEventListener('selectionchange', handleSelChange);
  }, []);

  useEffect(() => {
    const syncOverlays = () => {
      recalculateTableOverlays();
      setActiveImageState((prev) => {
        if (!prev) return null;
        const rel = getImageRelativeRect(prev.imageIndex);
        if (!rel) return null;
        if (
          prev.rect.top === rel.top &&
          prev.rect.left === rel.left &&
          prev.rect.width === rel.width &&
          prev.rect.height === rel.height
        ) {
          return prev;
        }
        return {
          ...prev,
          rect: {
            top: rel.top,
            left: rel.left,
            width: rel.width,
            height: rel.height,
          },
        };
      });
    };

    const rafId = window.requestAnimationFrame(syncOverlays);
    const wrapperEl = editorWrapperRef.current;
    const edEl = editorRef.current;
    const ro =
      typeof ResizeObserver !== 'undefined' && wrapperEl
        ? new ResizeObserver(syncOverlays)
        : null;
    if (ro && wrapperEl) ro.observe(wrapperEl);

    const mo =
      typeof MutationObserver !== 'undefined' && edEl
        ? new MutationObserver(syncOverlays)
        : null;
    if (mo && edEl) {
      mo.observe(edEl, {
        childList: true,
        subtree: true,
        attributes: true,
        characterData: true,
      });
    }

    window.addEventListener('resize', syncOverlays);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener('resize', syncOverlays);
    };
  }, [
    bodyHtmlState,
    editorSyncCounter,
    orientation,
    margins,
    fontSize,
    fontFamily,
    lineSpacing,
    isBlankSheet,
    activePageIndex,
    unlockedTableTarget,
  ]);

  useEffect(() => {
    stopContinuousImageMove();
    setActiveImageState(null);
    setTableActionDialog(null);
    activeTableCellContextRef.current = null;
    suratTableRangeRef.current = null;
    setSuratTableRange(null);
    setSuratTableOverlayRect(null);
    setIsSuratMultiSelectMode(false);
  }, [workId, activePageIndex]);

  useEffect(() => {
    if (!tableActionDialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTableActionDialog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tableActionDialog]);

  const applyImageTransformToDom = (
    container: HTMLElement,
    img: HTMLImageElement,
    nextX: number,
    nextY: number,
    nextDeg: number,
    nextScaleDeltaPct: number,
    smoothTransform = false
  ) => {
    container.dataset.offsetX = String(nextX);
    container.dataset.offsetY = String(nextY);
    img.dataset.rotateDeg = String(nextDeg);
    img.dataset.scaleDeltaPct = String(nextScaleDeltaPct);
    const scaleFactor = Math.max(0.05, (100 + nextScaleDeltaPct) / 100);
    container.style.position = 'relative';

    if (container === img) {
      img.style.transformOrigin = 'center center';
      img.style.transition = smoothTransform ? 'transform 0.25s ease' : 'none';
      img.style.transform = `translate(${nextX}px, ${nextY}px) rotate(${nextDeg}deg) scale(${scaleFactor})`;
    } else {
      container.style.transition = 'none';
      container.style.transform = `translate(${nextX}px, ${nextY}px)`;
      img.style.transformOrigin = 'center center';
      img.style.transition = smoothTransform ? 'transform 0.25s ease' : 'none';
      img.style.transform = `rotate(${nextDeg}deg) scale(${scaleFactor})`;
    }
  };

  // Multi-touch (1-finger all-direction drag + 2-finger simultaneous pinch-in/pinch-out resize & move) on inserted images & shapes in Surat
  useEffect(() => {
    const wrapperEl = editorWrapperRef.current;
    if (!wrapperEl) return;

    let activeImg: {
      img: HTMLImageElement;
      container: HTMLElement;
      imageIndex: number;
    } | null = null;
    let lastTouchCount = 0;
    let startX = 0;
    let startY = 0;
    let startMidX = 0;
    let startMidY = 0;
    let startDist = 1;
    let startAngle = 0;
    let origX = 0;
    let origY = 0;
    let origDeg = 0;
    let origScaleFactor = 1;
    let movedOrPinched = false;
    let snapshotTaken = false;

    const getEditorScale = () => {
      const edEl = editorRef.current;
      if (!edEl || !edEl.offsetWidth) return 1;
      const r = edEl.getBoundingClientRect();
      const s = r.width / edEl.offsetWidth;
      return s > 0.05 ? s : 1;
    };

    const syncBaseline = (touches: TouchList) => {
      if (!activeImg) return;
      origX = Number(activeImg.container.dataset.offsetX || '0') || 0;
      origY = Number(activeImg.container.dataset.offsetY || '0') || 0;
      origDeg = Number(activeImg.img.dataset.rotateDeg || '0') || 0;
      const curDelta = Number(activeImg.img.dataset.scaleDeltaPct || '0') || 0;
      origScaleFactor = Math.max(0.08, (100 + curDelta) / 100);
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
        startAngle = Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-textart-box="true"], [data-surat-img-micro="true"]')) return;
      if (!activeImg) {
        const t0 = e.touches[0];
        if (!t0) return;
        const found = inspectImageFromEvent(e.target, t0.clientX, t0.clientY);
        if (!found) return;
        activeImg = found;
        movedOrPinched = false;
        snapshotTaken = false;
        setSelectedTextArtId(null);
        setEditingTextArtId(null);
        setSelectedSuratImageIdx(found.imageIndex);
        openImageGimbalByIndex(found.imageIndex);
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
      if (!activeImg) return;
      if (e.touches.length !== lastTouchCount) {
        syncBaseline(e.touches);
      }
      const scale = getEditorScale();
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
          const curDelta = Math.round((origScaleFactor - 1) * 100);
          applyImageTransformToDom(
            activeImg.container,
            activeImg.img,
            nextX,
            nextY,
            origDeg,
            curDelta,
            false
          );
          const updated = getImageRelativeRect(activeImg.imageIndex);
          if (updated) {
            setActiveImageState((prev) =>
              prev && prev.imageIndex === activeImg?.imageIndex
                ? {
                    ...prev,
                    rect: {
                      top: updated.top,
                      left: updated.left,
                      width: updated.width,
                      height: updated.height,
                    },
                  }
                : prev
            );
          }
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
        const curAngle = Math.atan2(t1.clientY - t0.clientY, t1.clientX - t0.clientX);
        const angleDeltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
        const nextDeg = ((Math.round(origDeg + angleDeltaDeg)) % 360 + 360) % 360;
        const ratio = Math.max(0.15, Math.min(6, curDist / startDist));
        const nextScaleFactor = Math.max(0.1, Math.min(6, origScaleFactor * ratio));
        const nextDeltaPct = Math.round((nextScaleFactor - 1) * 100);
        const dx = (curMidX - startMidX) / scale;
        const dy = (curMidY - startMidY) / scale;
        const nextX = Math.round(origX + dx);
        const nextY = Math.round(origY + dy);
        applyImageTransformToDom(
          activeImg.container,
          activeImg.img,
          nextX,
          nextY,
          nextDeg,
          nextDeltaPct,
          false
        );
        const updated = getImageRelativeRect(activeImg.imageIndex);
        if (updated) {
          setActiveImageState((prev) =>
            prev && prev.imageIndex === activeImg?.imageIndex
              ? {
                  ...prev,
                  rotateDeg: nextDeg,
                  scaleDeltaPct: nextDeltaPct,
                  rect: {
                    top: updated.top,
                    left: updated.left,
                    width: updated.width,
                    height: updated.height,
                  },
                }
              : prev
          );
          updateLiveResizeFromElement(activeImg.img, 'Gambar');
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!activeImg) return;
      if (e.touches.length > 0) {
        syncBaseline(e.touches);
        return;
      }
      const finishedIdx = activeImg.imageIndex;
      const didChange = movedOrPinched;
      activeImg = null;
      lastTouchCount = 0;
      setLiveResizeInfo(null);
      if (didChange && editorRef.current) {
        setBodyHtmlState(editorRef.current.innerHTML);
        const updated = getImageRelativeRect(finishedIdx);
        if (updated) {
          setActiveImageState((prev) =>
            prev && prev.imageIndex === finishedIdx
              ? {
                  ...prev,
                  rotateDeg: Number(updated.img.dataset.rotateDeg || '0') || 0,
                  scaleDeltaPct: Number(updated.img.dataset.scaleDeltaPct || '0') || 0,
                  rect: {
                    top: updated.top,
                    left: updated.left,
                    width: updated.width,
                    height: updated.height,
                  },
                }
              : prev
          );
        }
      }
    };

    wrapperEl.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    return () => {
      wrapperEl.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const handleOpenImageGimbalFromMenu = () => {
    if (!editorRef.current) return;
    const imgs = Array.from(editorRef.current.querySelectorAll('img'));
    if (imgs.length === 0) {
      showNotice(
        'Tiada gambar ditemui dalam ruang kerja. Sila sisipkan gambar terlebih dahulu.'
      );
      return;
    }
    const targetIdx =
      selectedSuratImageIdx !== null &&
      selectedSuratImageIdx >= 0 &&
      selectedSuratImageIdx < imgs.length
        ? selectedSuratImageIdx
        : activeImageState &&
          activeImageState.imageIndex >= 0 &&
          activeImageState.imageIndex < imgs.length
        ? activeImageState.imageIndex
        : imgs.length - 1;
    const rel = getImageRelativeRect(targetIdx);
    if (!rel) return;
    const layerRaw = rel.container.dataset.layerMode as
      | 'front'
      | 'back'
      | undefined;
    const deg = Number(rel.img.dataset.rotateDeg || '0') || 0;
    const scaleDelta = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
    setActiveImageState({
      imageIndex: targetIdx,
      mode: 'dialog',
      rect: {
        top: rel.top,
        left: rel.left,
        width: rel.width,
        height: rel.height,
      },
      layerMode: layerRaw,
      rotateDeg: deg,
      scaleDeltaPct: scaleDelta,
    });
    showNotice(
      'Gimbal Gambar dibuka. Pilih Bawa Depan Teks, Bawa Belakang Teks, Pusingkan atau Ubah saiz.'
    );
  };

  const handleImageDialogChoice = (
    choice: 'front' | 'back' | 'rotate' | 'resize',
    explicitState?: {
      imageIndex: number;
      mode: 'dialog' | 'move-arrows' | 'rotate-arrows' | 'resize-scale';
      rect: { top: number; left: number; width: number; height: number };
      layerMode?: 'front' | 'back';
      rotateDeg: number;
      scaleDeltaPct: number;
    }
  ) => {
    const targetImgState = explicitState || activeImageState;
    if (!targetImgState) return;
    const rel = getImageRelativeRect(targetImgState.imageIndex);
    if (!rel) {
      setActiveImageState(null);
      return;
    }

    pushUndoSnapshot();
    if (choice === 'front') {
      rel.container.style.position = 'relative';
      rel.container.style.zIndex = '20';
      rel.container.dataset.layerMode = 'front';
      if (editorRef.current) setBodyHtmlState(editorRef.current.innerHTML);
      const updated = getImageRelativeRect(targetImgState.imageIndex);
      setActiveImageState({
        ...targetImgState,
        mode: 'move-arrows',
        layerMode: 'front',
        rect: updated
          ? {
              top: updated.top,
              left: updated.left,
              width: updated.width,
              height: updated.height,
            }
          : targetImgState.rect,
      });
      showNotice('Gambar dibawa ke depan teks.');
    } else if (choice === 'back') {
      rel.container.style.position = 'relative';
      rel.container.style.zIndex = '1';
      rel.container.dataset.layerMode = 'back';
      if (editorRef.current) setBodyHtmlState(editorRef.current.innerHTML);
      const updated = getImageRelativeRect(targetImgState.imageIndex);
      setActiveImageState({
        ...targetImgState,
        mode: 'move-arrows',
        layerMode: 'back',
        rect: updated
          ? {
              top: updated.top,
              left: updated.left,
              width: updated.width,
              height: updated.height,
            }
          : targetImgState.rect,
      });
      showNotice('Gambar dibawa ke belakang teks.');
    }
  };

  const handleDeleteSelectedPhotoTabItem = () => {
    closeRibbonMenus();
    pushUndoSnapshot();
    if (selectedTextArtId) {
      setTextArtItems((prev) => prev.filter((ta) => ta.id !== selectedTextArtId));
      setSelectedTextArtId(null);
      showNotice('TextArt terpilih telah dipadam.');
      return;
    }
    if (editorRef.current) {
      const imgs = Array.from(editorRef.current.querySelectorAll('img'));
      const resolvedIdx =
        selectedSuratImageIdx !== null &&
        selectedSuratImageIdx >= 0 &&
        selectedSuratImageIdx < imgs.length
          ? selectedSuratImageIdx
          : activeImageState &&
            activeImageState.imageIndex >= 0 &&
            activeImageState.imageIndex < imgs.length
          ? activeImageState.imageIndex
          : null;
      if (resolvedIdx !== null) {
        const targetImg = imgs[resolvedIdx];
        if (targetImg) {
          const fig = targetImg.closest('figure');
          if (fig) fig.remove();
          else targetImg.remove();
          setBodyHtmlState(editorRef.current.innerHTML);
          setSelectedSuratImageIdx(null);
          setActiveImageState(null);
          showNotice('Gambar terpilih telah dipadam.');
          return;
        }
      }
    }
    if (attachedImages.length > 0) {
      const idx =
        selectedSuratImageIdx !== null && selectedSuratImageIdx >= 0
          ? selectedSuratImageIdx
          : attachedImages.length - 1;
      setAttachedImages((prev) => prev.filter((_, i) => i !== idx));
      setSelectedSuratImageIdx(null);
      setActiveImageState(null);
      showNotice('Gambar terpilih telah dipadam.');
      return;
    }
    showNotice('Sila pilih gambar atau TextArt dahulu untuk dipadam.');
  };

  const getActiveSuratMediaState = () => {
    if (selectedTextArtId) {
      const ta = textArtItems.find((item) => item.id === selectedTextArtId);
      if (ta) return { kind: 'textart' as const, item: ta };
    }
    if (editorRef.current) {
      const imgs = Array.from(editorRef.current.querySelectorAll('img'));
      if (imgs.length > 0) {
        const idx =
          selectedSuratImageIdx !== null &&
          selectedSuratImageIdx >= 0 &&
          selectedSuratImageIdx < imgs.length
            ? selectedSuratImageIdx
            : activeImageState &&
              activeImageState.imageIndex >= 0 &&
              activeImageState.imageIndex < imgs.length
            ? activeImageState.imageIndex
            : imgs.length - 1;
        return { kind: 'image' as const, img: imgs[idx], index: idx };
      }
    }
    return null;
  };

  const handleSuratWarnaFill = (hex: string) => {
    const media = getActiveSuratMediaState();
    setSuratShapeFillColor(hex);
    if (!media) {
      showNotice('Sila klik gambar, bentuk atau TextArt dahulu.');
      return;
    }
    pushUndoSnapshot();
    if (media.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((item) =>
          item.id === media.item.id
            ? { ...item, fillColor: hex || undefined }
            : item
        )
      );
    } else if (editorRef.current) {
      media.img.style.backgroundColor = hex || '';
      setBodyHtmlState(editorRef.current.innerHTML);
    }
  };

  const handleSuratWarnaStroke = async (hex: string) => {
    const media = getActiveSuratMediaState();
    setSuratShapeStrokeColor(hex);
    if (!media) {
      showNotice('Sila klik gambar, bentuk atau TextArt dahulu.');
      return;
    }
    pushUndoSnapshot();
    if (media.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((item) =>
          item.id === media.item.id
            ? { ...item, strokeColor: hex || undefined }
            : item
        )
      );
    } else if (editorRef.current) {
      const isShapeImg =
        media.img.dataset.suratShape === 'true' || media.img.alt === 'Bentuk';
      if (isShapeImg && hex) {
        try {
          const nextSrc = await recolorShapeDataUrl(media.img.src, hex);
          media.img.src = nextSrc;
        } catch {
          // ignore recolor errors
        }
      } else {
        media.img.style.borderColor = hex || '';
        media.img.style.borderStyle = hex ? 'solid' : 'none';
        if (hex && !media.img.style.borderWidth) {
          media.img.style.borderWidth = `${Math.max(2, suratShapeStrokeWidth)}px`;
        }
      }
      setBodyHtmlState(editorRef.current.innerHTML);
    }
  };

  const handleSuratWarnaStrokeWidth = (widthPx: number) => {
    const media = getActiveSuratMediaState();
    setSuratShapeStrokeWidth(widthPx);
    if (!media) return;
    pushUndoSnapshot();
    if (media.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((item) =>
          item.id === media.item.id ? { ...item, strokeWidth: widthPx } : item
        )
      );
    } else if (editorRef.current) {
      media.img.style.borderWidth = widthPx > 0 ? `${widthPx}px` : '';
      media.img.style.borderStyle = widthPx > 0 ? 'solid' : 'none';
      media.img.style.borderColor =
        widthPx > 0
          ? media.img.style.borderColor || suratShapeStrokeColor || '#0A0A0A'
          : '';
      setBodyHtmlState(editorRef.current.innerHTML);
    }
  };

  const handleSuratTembusPct = (pct: number) => {
    const clamped = Math.max(0, Math.min(100, pct));
    const media = getActiveSuratMediaState();
    if (!media) return;
    pushUndoSnapshot();
    if (media.kind === 'textart') {
      setTextArtItems((prev) =>
        prev.map((item) =>
          item.id === media.item.id ? { ...item, opacityPct: clamped } : item
        )
      );
    } else if (editorRef.current) {
      media.img.style.opacity = String(Math.max(0, Math.min(1, 1 - clamped / 100)));
      media.img.dataset.opacityPct = String(clamped);
      setBodyHtmlState(editorRef.current.innerHTML);
    }
  };

  const handlePilihanGambarQuickAction = (
    choice: 'front' | 'back' | 'rotate' | 'resize'
  ) => {
    if (!editorRef.current) return;
    const imgs = Array.from(editorRef.current.querySelectorAll('img'));
    if (imgs.length === 0) {
      showNotice('Tiada gambar ditemui dalam ruang kerja.');
      return;
    }
    const targetIdx =
      selectedSuratImageIdx !== null &&
      selectedSuratImageIdx >= 0 &&
      selectedSuratImageIdx < imgs.length
        ? selectedSuratImageIdx
        : activeImageState &&
          activeImageState.imageIndex >= 0 &&
          activeImageState.imageIndex < imgs.length
        ? activeImageState.imageIndex
        : imgs.length - 1;
    const rel = getImageRelativeRect(targetIdx);
    if (!rel) return;
    const nextState = {
      imageIndex: targetIdx,
      mode: 'dialog' as const,
      rect: {
        top: rel.top,
        left: rel.left,
        width: rel.width,
        height: rel.height,
      },
      layerMode: rel.container.dataset.layerMode as 'front' | 'back' | undefined,
      rotateDeg: Number(rel.img.dataset.rotateDeg || '0') || 0,
      scaleDeltaPct: Number(rel.img.dataset.scaleDeltaPct || '0') || 0,
    };
    handleImageDialogChoice(choice, nextState);
  };

  const nudgeActiveImage = (dx: number, dy: number) => {
    if (!activeImageState || !editorRef.current) return;
    const rel = getImageRelativeRect(activeImageState.imageIndex);
    if (!rel) return;

    const curX = Number(rel.container.dataset.offsetX || '0') || 0;
    const curY = Number(rel.container.dataset.offsetY || '0') || 0;
    const curDeg = Number(rel.img.dataset.rotateDeg || '0') || 0;
    const curScaleDelta = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
    const nextX = curX + dx;
    const nextY = curY + dy;

    applyImageTransformToDom(
      rel.container,
      rel.img,
      nextX,
      nextY,
      curDeg,
      curScaleDelta,
      false
    );
    setBodyHtmlState(editorRef.current.innerHTML);

    const updated = getImageRelativeRect(activeImageState.imageIndex);
    if (updated) {
      setActiveImageState((prev) =>
        prev
          ? {
              ...prev,
              rect: {
                top: updated.top,
                left: updated.left,
                width: updated.width,
                height: updated.height,
              },
            }
          : null
      );
    }
  };

  const startContinuousImageMove = (dx: number, dy: number) => {
    pushUndoSnapshot();
    nudgeActiveImage(dx, dy);
    stopContinuousImageMove();
    imageMoveIntervalRef.current = window.setInterval(() => {
      nudgeActiveImage(dx, dy);
    }, 45);
  };

  const rotateActiveImageRight = (degrees: 20 | 45) => {
    if (!activeImageState || !editorRef.current) return;
    const rel = getImageRelativeRect(activeImageState.imageIndex);
    if (!rel) return;

    pushUndoSnapshot();
    const curX = Number(rel.container.dataset.offsetX || '0') || 0;
    const curY = Number(rel.container.dataset.offsetY || '0') || 0;
    const curDeg = Number(rel.img.dataset.rotateDeg || '0') || 0;
    const curScaleDelta = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
    const nextDeg = curDeg + degrees;

    applyImageTransformToDom(
      rel.container,
      rel.img,
      curX,
      curY,
      nextDeg,
      curScaleDelta,
      true
    );
    setBodyHtmlState(editorRef.current.innerHTML);

    window.setTimeout(() => {
      const updated = getImageRelativeRect(activeImageState.imageIndex);
      setActiveImageState((prev) =>
        prev
          ? {
              ...prev,
              rotateDeg: nextDeg,
              rect: updated
                ? {
                    top: updated.top,
                    left: updated.left,
                    width: updated.width,
                    height: updated.height,
                  }
                : prev.rect,
            }
          : null
      );
    }, 260);
    showNotice(`Gambar dipusingkan ${degrees}° ke kanan.`);
  };

  const scaleActiveImageStep = (deltaStep: 10 | -10) => {
    if (!activeImageState || !editorRef.current) return;
    const rel = getImageRelativeRect(activeImageState.imageIndex);
    if (!rel) return;

    const curX = Number(rel.container.dataset.offsetX || '0') || 0;
    const curY = Number(rel.container.dataset.offsetY || '0') || 0;
    const curDeg = Number(rel.img.dataset.rotateDeg || '0') || 0;
    const curScaleDelta = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
    const nextScaleDelta = Math.max(-100, Math.min(100, curScaleDelta + deltaStep));
    if (nextScaleDelta === curScaleDelta) {
      showNotice(
        deltaStep > 0
          ? 'Skala pembesaran maksimum +100% telah dicapai.'
          : 'Skala pengecilan maksimum -100% telah dicapai.'
      );
      return;
    }

    pushUndoSnapshot();
    applyImageTransformToDom(
      rel.container,
      rel.img,
      curX,
      curY,
      curDeg,
      nextScaleDelta,
      true
    );
    setBodyHtmlState(editorRef.current.innerHTML);

    window.setTimeout(() => {
      const updated = getImageRelativeRect(activeImageState.imageIndex);
      setActiveImageState((prev) =>
        prev
          ? {
              ...prev,
              scaleDeltaPct: nextScaleDelta,
              rect: updated
                ? {
                    top: updated.top,
                    left: updated.left,
                    width: updated.width,
                    height: updated.height,
                  }
                : prev.rect,
            }
          : null
      );
    }, 220);

    showNotice(
      deltaStep > 0
        ? `Saiz gambar dibesarkan 10% (${
            nextScaleDelta >= 0 ? `+${nextScaleDelta}%` : `${nextScaleDelta}%`
          }).`
        : `Saiz gambar dikecilkan 10% (${
            nextScaleDelta >= 0 ? `+${nextScaleDelta}%` : `${nextScaleDelta}%`
          }).`
    );
  };

  useEffect(() => {
    if (!activeImageState) return;
    const handleImgKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopContinuousImageMove();
        setActiveImageState(null);
        return;
      }
      if (activeImageState.mode === 'move-arrows') {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          nudgeActiveImage(0, -12);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          nudgeActiveImage(0, 12);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          nudgeActiveImage(-12, 0);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          nudgeActiveImage(12, 0);
        }
      } else if (activeImageState.mode === 'resize-scale') {
        if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') {
          e.preventDefault();
          scaleActiveImageStep(10);
        } else if (e.key === '-' || e.key === '_' || e.key === 'ArrowDown') {
          e.preventDefault();
          scaleActiveImageStep(-10);
        }
      }
    };
    window.addEventListener('keydown', handleImgKey);
    return () => window.removeEventListener('keydown', handleImgKey);
  }, [activeImageState]);

  const handleSuratCornerPointerDown = (
    corner: 'top-left' | 'bottom-right',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const range = suratTableRangeRef.current;
    if (!range) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture error
    }
    suratTableHandleDragRef.current = {
      tableIndex: range.tableIndex,
      corner,
      fixedAnchorR: corner === 'bottom-right' ? range.minR : range.maxR,
      fixedAnchorC: corner === 'bottom-right' ? range.minC : range.maxC,
    };
  };

  const handleSelectSuratTableHeader = (
    mode: 'row' | 'col' | 'all',
    index: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editorRef.current || !suratTableRangeRef.current) return;
    const tIdx = suratTableRangeRef.current.tableIndex;
    const tables = Array.from(editorRef.current.querySelectorAll('table'));
    const tbl = tables[tIdx] as HTMLTableElement | undefined;
    if (!tbl) return;
    const { grid, totalRows, totalCols } = buildTableOccupancyGrid(tbl);

    let minR = 0;
    let maxR = totalRows - 1;
    let minC = 0;
    let maxC = totalCols - 1;
    if (mode === 'col') {
      minC = index;
      maxC = index;
    } else if (mode === 'row') {
      minR = index;
      maxR = index;
    }

    const distinct = new Set<HTMLTableCellElement>();
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const s = grid[r]?.[c];
        if (s) distinct.add(s.cell);
      }
    }
    const nextRange = {
      tableIndex: tIdx,
      anchorR: minR,
      anchorC: minC,
      focusR: maxR,
      focusC: maxC,
      minR,
      maxR,
      minC,
      maxC,
      isOpen: true,
    };
    suratTableRangeRef.current = nextRange;
    setSuratTableRange(nextRange);
    activeTableCellContextRef.current = {
      tableIndex: tIdx,
      rowIndex: minR,
      colIndex: minC,
      minR,
      maxR,
      minC,
      maxC,
      selectedCount: distinct.size,
    };
    window.requestAnimationFrame(() => recalculateTableOverlays());
  };

  const handleToggleSuratPilihBarisLajur = () => {
    const edEl = editorRef.current;
    const tables = edEl ? Array.from(edEl.querySelectorAll('table')) : [];
    if (tables.length === 0) {
      setIsSuratMultiSelectMode(false);
      suratTableRangeRef.current = null;
      setSuratTableRange(null);
      setSuratTableOverlayRect(null);
      showNotice(
        "Tiada jadual ditemui pada halaman ini. Sila tekan 'Insert → Table' untuk mencipta jadual terlebih dahulu."
      );
      return;
    }

    setIsSuratMultiSelectMode((prev) => {
      const next = !prev;
      if (next) {
        if (!suratTableRangeRef.current?.isOpen) {
          const ctx = activeTableCellContextRef.current;
          const tIdx =
            ctx && ctx.tableIndex >= 0 && ctx.tableIndex < tables.length
              ? ctx.tableIndex
              : 0;
          const tbl = tables[tIdx] as HTMLTableElement;
          const { totalRows, totalCols } = buildTableOccupancyGrid(tbl);
          const r = ctx && ctx.tableIndex === tIdx ? Math.min(totalRows - 1, ctx.rowIndex) : 0;
          const c = ctx && ctx.tableIndex === tIdx ? Math.min(totalCols - 1, ctx.colIndex) : 0;
          const nextRange = {
            tableIndex: tIdx,
            anchorR: r,
            anchorC: c,
            focusR: r,
            focusC: c,
            minR: r,
            maxR: r,
            minC: c,
            maxC: c,
            isOpen: true,
          };
          suratTableRangeRef.current = nextRange;
          setSuratTableRange(nextRange);
          activeTableCellContextRef.current = {
            tableIndex: tIdx,
            rowIndex: r,
            colIndex: c,
            minR: r,
            maxR: r,
            minC: c,
            maxC: c,
            selectedCount: 1,
          };
        }
        window.requestAnimationFrame(() => recalculateTableOverlays());
        showNotice(
          'Pilih Baris/Lajur aktif: seret pemegang penjuru biru tua atau tekan kepala Lajur/Baris.'
        );
      } else {
        suratTableRangeRef.current = null;
        setSuratTableRange(null);
        setSuratTableOverlayRect(null);
      }
      return next;
    });
  };

  const renderActiveEditorOverlays = (prefix: string) => (
    <>
      {suratTableOverlayRect && (
        <>
          {/* Corner Select-All Header (#) */}
          <button
            type="button"
            data-no-pan="true"
            title="Pilih keseluruhan jadual"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => handleSelectSuratTableHeader('all', 0, e)}
            style={{
              top: `${suratTableOverlayRect.cornerTop}px`,
              left: `${suratTableOverlayRect.cornerLeft}px`,
              width: '22px',
              height: '20px',
            }}
            className="absolute z-20 rounded-tl-md bg-[#0B1D3A] text-white border border-indigo-200 text-[10px] font-mono font-bold flex items-center justify-center shadow-xs hover:bg-[#3B71F6] cursor-pointer"
          >
            #
          </button>

          {/* Column Headers Strip (A, B, C...) Highlighted for Active Selection + Direct Right-Edge Column Resize Grip */}
          {suratTableOverlayRect.colHeaders.map((ch) => (
            <div
              key={`surat-col-hdr-${prefix}-${ch.colIndex}`}
              style={{
                top: `${ch.top}px`,
                left: `${ch.left}px`,
                width: `${ch.width}px`,
                height: '20px',
              }}
              className="absolute z-20 flex items-stretch"
            >
              <button
                type="button"
                data-no-pan="true"
                title={`Pilih keseluruhan Lajur ${ch.label}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) =>
                  handleSelectSuratTableHeader('col', ch.colIndex, e)
                }
                className={`w-full h-full border text-[10px] font-mono font-bold flex items-center justify-center transition-colors cursor-pointer ${
                  ch.isSelected
                    ? 'bg-[#0B1D3A] text-white border-[#3B71F6] shadow-xs underline'
                    : 'bg-[#EEF2FF]/95 text-[#040D54] border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                {ch.label}
              </button>
              <div
                data-no-pan="true"
                title={`Seret untuk ubah lebar Lajur ${ch.label}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!editorRef.current) return;
                  const tIdx = suratTableRangeRef.current?.tableIndex ?? 0;
                  const tables = editorRef.current.querySelectorAll('table');
                  const tbl = tables[tIdx] as HTMLTableElement | undefined;
                  if (!tbl) return;
                  const cellEl = tbl.rows[0]?.cells[ch.colIndex] as
                    | HTMLElement
                    | undefined;
                  const startW = Math.round(
                    cellEl?.getBoundingClientRect().width || ch.width
                  );
                  const startH = Math.round(
                    tbl.getBoundingClientRect().height || 120
                  );
                  pushUndoSnapshot();
                  activeTableDragRef.current = {
                    tableEl: tbl,
                    colIndex: ch.colIndex,
                    rowIndex: 0,
                    startX: e.clientX,
                    startY: e.clientY,
                    startWidth: startW,
                    startHeight: startH,
                    axis: 'col',
                  };
                  updateLiveResizeFromElement(
                    cellEl || tbl,
                    `Kolum ${ch.label}`,
                    startW,
                    startH
                  );
                }}
                className="absolute -right-1 top-0 bottom-0 w-2.5 cursor-ew-resize z-30 hover:bg-[#3B71F6]/50 rounded-xs touch-none"
              />
            </div>
          ))}

          {/* Row Headers Strip (1, 2, 3...) Highlighted for Active Selection + Direct Bottom-Edge Row Resize Grip */}
          {suratTableOverlayRect.rowHeaders.map((rh) => (
            <div
              key={`surat-row-hdr-${prefix}-${rh.rowIndex}`}
              style={{
                top: `${rh.top}px`,
                left: `${rh.left}px`,
                width: '22px',
                height: `${rh.height}px`,
              }}
              className="absolute z-20 flex flex-col"
            >
              <button
                type="button"
                data-no-pan="true"
                title={`Pilih keseluruhan Baris ${rh.label}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) =>
                  handleSelectSuratTableHeader('row', rh.rowIndex, e)
                }
                className={`w-full h-full border text-[10px] font-mono font-bold flex items-center justify-center transition-colors cursor-pointer ${
                  rh.isSelected
                    ? 'bg-[#0B1D3A] text-white border-[#3B71F6] shadow-xs'
                    : 'bg-[#EEF2FF]/95 text-[#040D54] border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                {rh.label}
              </button>
              <div
                data-no-pan="true"
                title={`Seret untuk ubah tinggi Baris ${rh.label}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!editorRef.current) return;
                  const tIdx = suratTableRangeRef.current?.tableIndex ?? 0;
                  const tables = editorRef.current.querySelectorAll('table');
                  const tbl = tables[tIdx] as HTMLTableElement | undefined;
                  if (!tbl) return;
                  const rowEl = tbl.rows[rh.rowIndex] as
                    | HTMLElement
                    | undefined;
                  const startW = Math.round(
                    tbl.getBoundingClientRect().width || 300
                  );
                  const startH = Math.round(
                    rowEl?.getBoundingClientRect().height || rh.height
                  );
                  pushUndoSnapshot();
                  activeTableDragRef.current = {
                    tableEl: tbl,
                    colIndex: 0,
                    rowIndex: rh.rowIndex,
                    startX: e.clientX,
                    startY: e.clientY,
                    startWidth: startW,
                    startHeight: startH,
                    axis: 'row',
                  };
                  updateLiveResizeFromElement(
                    rowEl || tbl,
                    `Baris ${rh.label}`,
                    startW,
                    startH
                  );
                }}
                className="absolute left-0 right-0 -bottom-1 h-2.5 cursor-ns-resize z-30 hover:bg-[#3B71F6]/50 rounded-xs touch-none"
              />
            </div>
          ))}

          {/* Active Table Cell / Range Bounding Box + Top-Left & Bottom-Right Corner Handles */}
          <div
            style={{
              top: `${suratTableOverlayRect.box.top}px`,
              left: `${suratTableOverlayRect.box.left}px`,
              width: `${suratTableOverlayRect.box.width}px`,
              height: `${suratTableOverlayRect.box.height}px`,
            }}
            className={`absolute z-[25] pointer-events-none border-2 border-[#0B1D3A] shadow-[0_0_0_1px_rgba(255,255,255,0.7)] ${
              suratTableOverlayRect.isMulti
                ? 'bg-[#0B1D3A]/[0.10]'
                : 'bg-transparent'
            }`}
          >
            {/* Top-Left Drag-to-Select Corner Handle */}
            <div
              role="slider"
              data-no-pan="true"
              aria-label="Seret penjuru kiri atas untuk pilih julat jadual"
              onPointerDown={(e) =>
                handleSuratCornerPointerDown('top-left', e)
              }
              onClick={(e) => e.stopPropagation()}
              style={{ top: '0px', left: '0px' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center pointer-events-auto touch-none cursor-nwse-resize z-30"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-white border-[2.5px] border-[#0B1D3A] shadow-[0_1px_4px_rgba(4,13,84,0.45)]" />
            </div>

            {/* Bottom-Right Drag-to-Select Corner Handle */}
            <div
              role="slider"
              data-no-pan="true"
              aria-label="Seret penjuru kanan bawah untuk pilih julat jadual"
              onPointerDown={(e) =>
                handleSuratCornerPointerDown('bottom-right', e)
              }
              onClick={(e) => e.stopPropagation()}
              style={{ bottom: '0px', right: '0px' }}
              className="absolute translate-x-1/2 translate-y-1/2 w-8 h-8 flex items-center justify-center pointer-events-auto touch-none cursor-nwse-resize z-30"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-white border-[2.5px] border-[#0B1D3A] shadow-[0_1px_4px_rgba(4,13,84,0.45)]" />
            </div>
          </div>
          {/* Live Resize Dimension Preview Badge Near Resized Table Element */}
          {liveResizeInfo && !activeImageState && (
            <div
              aria-hidden="true"
              style={{
                top: `${Math.max(4, suratTableOverlayRect.box.top - 32)}px`,
                left: `${suratTableOverlayRect.box.left}px`,
              }}
              className="absolute bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]"
            >
              {Math.round(liveResizeInfo.widthPx)} ×{' '}
              {Math.round(liveResizeInfo.heightPx)} px
            </div>
          )}
        </>
      )}

      {activeImageState && (
        <>
          {/* Live Resize Dimension Preview Badge Near Active Image Corner */}
          {liveResizeInfo && (
            <div
              aria-hidden="true"
              style={{
                top: `${Math.max(4, activeImageState.rect.top - 32)}px`,
                left: `${activeImageState.rect.left}px`,
              }}
              className="absolute bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]"
            >
              {Math.round(liveResizeInfo.widthPx)} ×{' '}
              {Math.round(liveResizeInfo.heightPx)} px
            </div>
          )}

          {/* Visual Bounding Box Frame Over Selected Image + 8 Interactive Resize Handles */}
          <div
            aria-hidden="true"
            style={{
              top: `${activeImageState.rect.top - 3}px`,
              left: `${activeImageState.rect.left - 3}px`,
              width: `${activeImageState.rect.width + 6}px`,
              height: `${activeImageState.rect.height + 6}px`,
            }}
            className="absolute z-30 pointer-events-none border-2 border-dashed border-[#3B71F6] shadow-[0_0_0_2px_rgba(59,113,246,0.2)]"
          >
            {(
              [
                { dir: 'nw', cls: '-top-1.5 -left-1.5', cursor: 'nwse-resize', signX: -1, signY: -1 },
                { dir: 'n', cls: '-top-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize', signX: 0, signY: -1 },
                { dir: 'ne', cls: '-top-1.5 -right-1.5', cursor: 'nesw-resize', signX: 1, signY: -1 },
                { dir: 'e', cls: 'top-1/2 -right-1.5 -translate-y-1/2', cursor: 'ew-resize', signX: 1, signY: 0 },
                { dir: 'se', cls: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize', signX: 1, signY: 1 },
                { dir: 's', cls: '-bottom-1.5 left-1/2 -translate-x-1/2', cursor: 'ns-resize', signX: 0, signY: 1 },
                { dir: 'sw', cls: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize', signX: -1, signY: 1 },
                { dir: 'w', cls: 'top-1/2 -left-1.5 -translate-y-1/2', cursor: 'ew-resize', signX: -1, signY: 0 },
              ] as const
            ).map((h) => (
              <div
                key={h.dir}
                data-surat-img-micro="true"
                data-no-pan="true"
                style={{ cursor: h.cursor }}
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const rel = getImageRelativeRect(activeImageState.imageIndex);
                  if (!rel) return;
                  pushUndoSnapshot();
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const origX = Number(rel.container.dataset.offsetX || '0') || 0;
                  const origY = Number(rel.container.dataset.offsetY || '0') || 0;
                  const origDeg = Number(rel.img.dataset.rotateDeg || '0') || 0;
                  const origScaleDelta =
                    Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
                  const origScaleFactor = Math.max(0.15, 1 + origScaleDelta / 100);
                  const startW = Math.max(24, rel.width);
                  const startH = Math.max(24, rel.height);
                  const edEl = editorRef.current;
                  const edScale =
                    edEl && edEl.offsetWidth
                      ? Math.max(
                          0.1,
                          edEl.getBoundingClientRect().width / edEl.offsetWidth
                        )
                      : 1;

                  updateLiveResizeFromElement(rel.img, 'Gambar', startW, startH);

                  const onMove = (ev: PointerEvent) => {
                    const dx = ((ev.clientX - startX) / edScale) * h.signX;
                    const dy = ((ev.clientY - startY) / edScale) * h.signY;
                    const ratioW = h.signX !== 0 ? (startW + dx) / startW : 1;
                    const ratioH = h.signY !== 0 ? (startH + dy) / startH : 1;
                    const ratio =
                      h.signX !== 0 && h.signY !== 0
                        ? (ratioW + ratioH) / 2
                        : h.signX !== 0
                        ? ratioW
                        : ratioH;
                    const nextFactor = Math.max(
                      0.15,
                      Math.min(5, origScaleFactor * Math.max(0.15, ratio))
                    );
                    const nextDeltaPct = Math.round((nextFactor - 1) * 100);
                    applyImageTransformToDom(
                      rel.container,
                      rel.img,
                      origX,
                      origY,
                      origDeg,
                      nextDeltaPct,
                      false
                    );
                    const updated = getImageRelativeRect(
                      activeImageState.imageIndex
                    );
                    if (updated) {
                      setActiveImageState((prev) =>
                        prev
                          ? {
                              ...prev,
                              scaleDeltaPct: nextDeltaPct,
                              rect: {
                                top: updated.top,
                                left: updated.left,
                                width: updated.width,
                                height: updated.height,
                              },
                            }
                          : null
                      );
                      updateLiveResizeFromElement(
                        rel.img,
                        'Gambar',
                        startW,
                        startH
                      );
                    }
                  };

                  const onUp = () => {
                    window.removeEventListener('pointermove', onMove);
                    window.removeEventListener('pointerup', onUp);
                    window.removeEventListener('pointercancel', onUp);
                    setLiveResizeInfo(null);
                    if (editorRef.current) {
                      setBodyHtmlState(editorRef.current.innerHTML);
                    }
                  };

                  window.addEventListener('pointermove', onMove);
                  window.addEventListener('pointerup', onUp);
                  window.addEventListener('pointercancel', onUp);
                }}
                className={`absolute ${h.cls} w-3.5 h-3.5 rounded-xs bg-white border-2 border-[#3B71F6] pointer-events-auto z-50 hover:bg-[#3B71F6] shadow-xs touch-none`}
              />
            ))}
          </div>

          {/* Bottom-center outside micro controls: (1) Rotate Icon on left, (2) Move Icon on right */}
          <div
            data-surat-img-micro="true"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              top: `${activeImageState.rect.top + activeImageState.rect.height + 6}px`,
              left: `${activeImageState.rect.left + activeImageState.rect.width / 2}px`,
            }}
            className="absolute z-50 -translate-x-1/2 flex items-center gap-1.5 select-none"
          >
            <button
              type="button"
              data-surat-img-micro="true"
              title="Seret untuk putar objek secara bebas"
              aria-label="Putar Objek"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const rel = getImageRelativeRect(activeImageState.imageIndex);
                if (!rel) return;
                pushUndoSnapshot();
                const imgRect = rel.img.getBoundingClientRect();
                const cx = imgRect.left + imgRect.width / 2;
                const cy = imgRect.top + imgRect.height / 2;
                const startX = e.clientX;
                const startY = e.clientY;
                const origX = Number(rel.container.dataset.offsetX || '0') || 0;
                const origY = Number(rel.container.dataset.offsetY || '0') || 0;
                const origDeg = Number(rel.img.dataset.rotateDeg || '0') || 0;
                const origScale = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
                const startAngle = Math.atan2(startY - cy, startX - cx);
                let moved = false;

                const onMove = (ev: PointerEvent) => {
                  if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 2) {
                    moved = true;
                    const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
                    const deltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
                    const freeDeg = ((Math.round(origDeg + deltaDeg)) % 360 + 360) % 360;
                    applyImageTransformToDom(
                      rel.container,
                      rel.img,
                      origX,
                      origY,
                      freeDeg,
                      origScale,
                      false
                    );
                    const updated = getImageRelativeRect(activeImageState.imageIndex);
                    if (updated) {
                      setActiveImageState((prev) =>
                        prev
                          ? {
                              ...prev,
                              rotateDeg: freeDeg,
                              rect: {
                                top: updated.top,
                                left: updated.left,
                                width: updated.width,
                                height: updated.height,
                              },
                            }
                          : null
                      );
                    }
                  }
                };

                const onUp = () => {
                  window.removeEventListener('pointermove', onMove);
                  window.removeEventListener('pointerup', onUp);
                  window.removeEventListener('pointercancel', onUp);
                  if (!moved) {
                    const nextDeg = (origDeg + 15) % 360;
                    applyImageTransformToDom(
                      rel.container,
                      rel.img,
                      origX,
                      origY,
                      nextDeg,
                      origScale,
                      false
                    );
                  }
                  if (editorRef.current) {
                    setBodyHtmlState(editorRef.current.innerHTML);
                  }
                };

                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
                window.addEventListener('pointercancel', onUp);
              }}
              className="w-5 h-5 rounded-full bg-white border border-[#3B71F6] text-[#3B71F6] shadow-md flex items-center justify-center hover:bg-[#3B71F6] hover:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
            >
              <RotateCw className="w-2.5 h-2.5" />
            </button>

            <button
              type="button"
              data-surat-img-micro="true"
              title="Seret untuk alih kedudukan objek"
              aria-label="Gerak Objek"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const rel = getImageRelativeRect(activeImageState.imageIndex);
                if (!rel) return;
                pushUndoSnapshot();
                const startX = e.clientX;
                const startY = e.clientY;
                const origX = Number(rel.container.dataset.offsetX || '0') || 0;
                const origY = Number(rel.container.dataset.offsetY || '0') || 0;
                const origDeg = Number(rel.img.dataset.rotateDeg || '0') || 0;
                const origScale = Number(rel.img.dataset.scaleDeltaPct || '0') || 0;
                const edEl = editorRef.current;
                const edScale =
                  edEl && edEl.offsetWidth
                    ? Math.max(0.1, edEl.getBoundingClientRect().width / edEl.offsetWidth)
                    : 1;

                const onMove = (ev: PointerEvent) => {
                  const nextX = Math.round(origX + (ev.clientX - startX) / edScale);
                  const nextY = Math.round(origY + (ev.clientY - startY) / edScale);
                  applyImageTransformToDom(
                    rel.container,
                    rel.img,
                    nextX,
                    nextY,
                    origDeg,
                    origScale,
                    false
                  );
                  const updated = getImageRelativeRect(activeImageState.imageIndex);
                  if (updated) {
                    setActiveImageState((prev) =>
                      prev
                        ? {
                            ...prev,
                            rect: {
                              top: updated.top,
                              left: updated.left,
                              width: updated.width,
                              height: updated.height,
                            },
                          }
                        : null
                    );
                  }
                };

                const onUp = () => {
                  window.removeEventListener('pointermove', onMove);
                  window.removeEventListener('pointerup', onUp);
                  window.removeEventListener('pointercancel', onUp);
                  if (editorRef.current) {
                    setBodyHtmlState(editorRef.current.innerHTML);
                  }
                };

                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
                window.addEventListener('pointercancel', onUp);
              }}
              className="w-5 h-5 rounded-full bg-white border border-[#3B71F6] text-[#3B71F6] shadow-md flex items-center justify-center hover:bg-[#3B71F6] hover:text-white cursor-move transition-colors touch-none"
            >
              <Move className="w-2.5 h-2.5" />
            </button>
          </div>
        </>
      )}
    </>
  );

  const handleOpenTableActionDialog = (tableIndex: number) => {
    if (!editorRef.current) return;
    const tables = Array.from(editorRef.current.querySelectorAll('table'));
    const tbl = tables[tableIndex] as HTMLTableElement | undefined;
    if (!tbl) return;

    const { totalRows, totalCols } = buildTableOccupancyGrid(tbl);
    const ctx = activeTableCellContextRef.current;
    const hasExplicitCell = Boolean(ctx && ctx.tableIndex === tableIndex);

    const targetRow = hasExplicitCell
      ? Math.max(1, Math.min(totalRows, ctx!.rowIndex + 1))
      : 1;
    const targetCol = hasExplicitCell
      ? Math.max(1, Math.min(totalCols, ctx!.colIndex + 1))
      : 1;

    setTableActionDialog({
      tableIndex,
      targetRow,
      targetCol,
      totalRows,
      totalCols,
      minR: hasExplicitCell ? Math.max(0, Math.min(totalRows - 1, ctx!.minR)) : 0,
      maxR: hasExplicitCell ? Math.max(0, Math.min(totalRows - 1, ctx!.maxR)) : 0,
      minC: hasExplicitCell ? Math.max(0, Math.min(totalCols - 1, ctx!.minC)) : 0,
      maxC: hasExplicitCell ? Math.max(0, Math.min(totalCols - 1, ctx!.maxC)) : 0,
      selectedCount: hasExplicitCell ? ctx!.selectedCount : 1,
      hasExplicitCell,
    });
  };

  const handleOpenTableActionDialogFromMenu = () => {
    if (!editorRef.current) return;
    const tables = Array.from(editorRef.current.querySelectorAll('table'));
    if (tables.length === 0) {
      showNotice(
        "Tiada meja ditemui dalam ruang kerja. Sila tekan '+ Meja' terlebih dahulu."
      );
      return;
    }
    const ctx = activeTableCellContextRef.current;
    const targetTableIdx =
      ctx && ctx.tableIndex >= 0 && ctx.tableIndex < tables.length
        ? ctx.tableIndex
        : tables.length - 1;
    handleOpenTableActionDialog(targetTableIdx);
  };

  const createEmptyColorlessCell = (heightCss?: string): HTMLTableCellElement => {
    const td = document.createElement('td');
    td.style.border = '1px solid #0A0A0A';
    td.style.padding = '6px 10px';
    td.style.height = heightCss || '28px';
    td.innerHTML = '<br>';
    return td;
  };

  const executeSuratTableAction = (
    action:
      | 'add_row'
      | 'delete_row'
      | 'add_col'
      | 'delete_col'
      | 'split_cell'
      | 'merge_cell'
      | 'split_table'
      | 'merge_table',
    overrideDialogCtx?: {
      tableIndex: number;
      targetRow: number;
      targetCol: number;
      totalRows: number;
      totalCols: number;
      minR: number;
      maxR: number;
      minC: number;
      maxC: number;
      selectedCount: number;
      hasExplicitCell: boolean;
    }
  ) => {
    const activeDialogCtx = overrideDialogCtx ?? tableActionDialog;
    if (!editorRef.current || !activeDialogCtx) return;
    const tables = Array.from(editorRef.current.querySelectorAll('table'));
    const table = tables[activeDialogCtx.tableIndex] as
      | HTMLTableElement
      | undefined;
    if (!table) {
      setTableActionDialog(null);
      return;
    }

    const { rows, grid, totalRows, totalCols } = buildTableOccupancyGrid(table);
    const rIdx = Math.max(0, Math.min(totalRows - 1, activeDialogCtx.targetRow - 1));
    const cIdx = Math.max(0, Math.min(totalCols - 1, activeDialogCtx.targetCol - 1));

    const findBeforeCell = (
      tr: HTMLTableRowElement,
      rowIndex: number,
      colThreshold: number
    ): HTMLTableCellElement | null => {
      for (const existing of Array.from(tr.cells)) {
        const s = findCellSlotInGrid(grid, existing as HTMLTableCellElement);
        if (s && s.anchorR === rowIndex && s.anchorC >= colThreshold) {
          return existing as HTMLTableCellElement;
        }
      }
      return null;
    };

    if (action === 'add_row') {
      pushUndoSnapshot();
      const targetSlot = grid[rIdx]?.[cIdx];
      const insertAfterRow = activeDialogCtx.hasExplicitCell
        ? targetSlot
          ? targetSlot.anchorR + targetSlot.rowSpan - 1
          : rIdx
        : totalRows - 1;
      const insertPos = Math.min(totalRows, insertAfterRow + 1);

      const newTr = document.createElement('tr');
      const expandedRowSpanCells = new Set<HTMLTableCellElement>();

      let col = 0;
      while (col < totalCols) {
        const crossingSlot =
          insertPos < totalRows ? grid[insertPos]?.[col] : undefined;
        if (crossingSlot && crossingSlot.anchorR < insertPos) {
          if (!expandedRowSpanCells.has(crossingSlot.cell)) {
            expandedRowSpanCells.add(crossingSlot.cell);
            crossingSlot.cell.rowSpan = crossingSlot.rowSpan + 1;
          }
          col += crossingSlot.colSpan;
        } else {
          newTr.appendChild(createEmptyColorlessCell());
          col += 1;
        }
      }

      const refRow = rows[insertPos];
      if (refRow && refRow.parentElement) {
        refRow.parentElement.insertBefore(newTr, refRow);
      } else {
        const lastParent = rows[rows.length - 1]?.parentElement || table;
        lastParent.appendChild(newTr);
      }
      showNotice('1 baris kosong baharu telah ditambah ke dalam jadual.');
    } else if (action === 'delete_row') {
      if (totalRows <= 1) {
        showNotice('Jadual mesti mempunyai sekurang-kurangnya 1 baris.');
        return;
      }
      pushUndoSnapshot();
      const delR = activeDialogCtx.hasExplicitCell ? rIdx : totalRows - 1;
      const rowSlots = grid[delR] || [];
      const handled = new Set<HTMLTableCellElement>();

      for (let c = 0; c < totalCols; c++) {
        const slot = rowSlots[c];
        if (!slot || handled.has(slot.cell)) continue;
        handled.add(slot.cell);

        if (slot.anchorR < delR) {
          const nextRs = Math.max(1, slot.rowSpan - 1);
          if (nextRs === 1) slot.cell.removeAttribute('rowspan');
          else slot.cell.rowSpan = nextRs;
        } else if (slot.anchorR === delR && slot.rowSpan > 1 && delR + 1 < totalRows) {
          const nextRow = rows[delR + 1];
          const nextRs = slot.rowSpan - 1;
          if (nextRs === 1) slot.cell.removeAttribute('rowspan');
          else slot.cell.rowSpan = nextRs;
          const beforeEl = findBeforeCell(nextRow, delR + 1, slot.anchorC);
          nextRow.insertBefore(slot.cell, beforeEl);
        }
      }

      rows[delR].remove();
      activeTableCellContextRef.current = null;
      showNotice(`Baris ${delR + 1} telah dipadamkan daripada jadual.`);
    } else if (action === 'add_col') {
      pushUndoSnapshot();
      const targetSlot = grid[rIdx]?.[cIdx];
      const insertCol = activeDialogCtx.hasExplicitCell
        ? targetSlot
          ? targetSlot.anchorC + targetSlot.colSpan
          : cIdx + 1
        : totalCols;

      for (let r = 0; r < totalRows; r++) {
        const crossingSlot =
          insertCol < totalCols ? grid[r]?.[insertCol] : undefined;
        if (crossingSlot && crossingSlot.anchorC < insertCol) {
          if (crossingSlot.anchorR === r) {
            crossingSlot.cell.colSpan = crossingSlot.colSpan + 1;
          }
        } else {
          const beforeEl = findBeforeCell(rows[r], r, insertCol);
          rows[r].insertBefore(createEmptyColorlessCell(), beforeEl);
        }
      }
      showNotice('1 lajur kosong baharu telah ditambah ke dalam jadual.');
    } else if (action === 'delete_col') {
      if (totalCols <= 1) {
        showNotice('Jadual mesti mempunyai sekurang-kurangnya 1 lajur.');
        return;
      }
      pushUndoSnapshot();
      const delC = activeDialogCtx.hasExplicitCell ? cIdx : totalCols - 1;
      const handled = new Set<HTMLTableCellElement>();

      for (let r = 0; r < totalRows; r++) {
        const slot = grid[r]?.[delC];
        if (!slot || handled.has(slot.cell)) continue;
        handled.add(slot.cell);

        if (slot.colSpan > 1) {
          const nextCs = slot.colSpan - 1;
          if (nextCs === 1) slot.cell.removeAttribute('colspan');
          else slot.cell.colSpan = nextCs;
        } else {
          slot.cell.remove();
        }
      }
      activeTableCellContextRef.current = null;
      showNotice(`Lajur ${delC + 1} telah dipadamkan daripada jadual.`);
    } else if (action === 'split_cell') {
      const slot = grid[rIdx]?.[cIdx];
      if (!slot) {
        showNotice('Sila pilih satu sel jadual terlebih dahulu.');
        return;
      }
      pushUndoSnapshot();
      const { cell, anchorR, anchorC, rowSpan: oldRS, colSpan: oldCS } = slot;

      if (oldCS > 1 || oldRS > 1) {
        cell.removeAttribute('colspan');
        cell.removeAttribute('rowspan');
        const cellHeight = cell.style.height || undefined;

        for (let dr = 0; dr < oldRS; dr++) {
          const tr = rows[anchorR + dr];
          if (!tr) continue;
          const beforeEl = findBeforeCell(tr, anchorR + dr, anchorC + oldCS);
          for (let dc = 0; dc < oldCS; dc++) {
            if (dr === 0 && dc === 0) continue;
            tr.insertBefore(createEmptyColorlessCell(cellHeight), beforeEl);
          }
        }
        showNotice('Sel yang digabungkan telah dibelah semula (Split Cell).');
      } else {
        const handledOtherRows = new Set<HTMLTableCellElement>([cell]);
        for (let r = 0; r < totalRows; r++) {
          if (r === anchorR) continue;
          const s = grid[r]?.[anchorC];
          if (s && !handledOtherRows.has(s.cell)) {
            handledOtherRows.add(s.cell);
            s.cell.colSpan = s.colSpan + 1;
          }
        }

        const newTd = createEmptyColorlessCell(cell.style.height || undefined);
        const existingW = parseInt(cell.style.width || '', 10);
        if (!isNaN(existingW) && existingW >= 80) {
          const halfW = Math.max(40, Math.round(existingW / 2));
          cell.style.width = `${halfW}px`;
          cell.style.minWidth = `${halfW}px`;
          newTd.style.width = `${halfW}px`;
          newTd.style.minWidth = `${halfW}px`;
        }
        rows[anchorR].insertBefore(newTd, cell.nextSibling);
        showNotice('Sel telah dibelah kepada 2 sel bersebelahan (Split Cell).');
      }
    } else if (action === 'merge_cell') {
      let minR = activeDialogCtx.minR;
      let maxR = activeDialogCtx.maxR;
      let minC = activeDialogCtx.minC;
      let maxC = activeDialogCtx.maxC;

      if (activeDialogCtx.selectedCount <= 1) {
        const slot = grid[rIdx]?.[cIdx];
        if (!slot) {
          showNotice('Tiada sel ditemui untuk digabungkan.');
          return;
        }
        minR = slot.anchorR;
        maxR = slot.anchorR + slot.rowSpan - 1;
        minC = slot.anchorC;
        maxC = slot.anchorC + slot.colSpan - 1;

        if (maxC + 1 < totalCols && grid[minR]?.[maxC + 1]) {
          const right = grid[minR][maxC + 1]!;
          maxC = right.anchorC + right.colSpan - 1;
        } else if (maxR + 1 < totalRows && grid[maxR + 1]?.[minC]) {
          const below = grid[maxR + 1][minC]!;
          maxR = below.anchorR + below.rowSpan - 1;
        } else if (minC - 1 >= 0 && grid[minR]?.[minC - 1]) {
          const left = grid[minR][minC - 1]!;
          minC = left.anchorC;
        } else if (minR - 1 >= 0 && grid[minR - 1]?.[minC]) {
          const above = grid[minR - 1][minC]!;
          minR = above.anchorR;
        } else {
          showNotice('Tiada sel bersebelahan untuk digabungkan.');
          return;
        }
      }

      // Expand bounding box until rectangular merge encloses all overlapping spans cleanly
      let expanded = true;
      while (expanded) {
        expanded = false;
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const s = grid[r]?.[c];
            if (!s) continue;
            if (s.anchorR < minR) {
              minR = s.anchorR;
              expanded = true;
            }
            if (s.anchorR + s.rowSpan - 1 > maxR) {
              maxR = s.anchorR + s.rowSpan - 1;
              expanded = true;
            }
            if (s.anchorC < minC) {
              minC = s.anchorC;
              expanded = true;
            }
            if (s.anchorC + s.colSpan - 1 > maxC) {
              maxC = s.anchorC + s.colSpan - 1;
              expanded = true;
            }
          }
        }
      }

      const distinctCells: HTMLTableCellElement[] = [];
      const seen = new Set<HTMLTableCellElement>();
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const s = grid[r]?.[c];
          if (s && !seen.has(s.cell)) {
            seen.add(s.cell);
            distinctCells.push(s.cell);
          }
        }
      }

      if (distinctCells.length < 2) {
        showNotice('Tiada sel bersebelahan untuk digabungkan.');
        return;
      }

      pushUndoSnapshot();
      const masterCell = distinctCells[0];
      const nonEmptyFragments = distinctCells
        .filter(
          (cEl) =>
            (cEl.textContent || '').trim().length > 0 ||
            Boolean(cEl.querySelector('img'))
        )
        .map((cEl) => cEl.innerHTML.trim());

      masterCell.innerHTML =
        nonEmptyFragments.length > 0 ? nonEmptyFragments.join('<br>') : '<br>';

      for (let i = 1; i < distinctCells.length; i++) {
        distinctCells[i].remove();
      }

      const finalRS = maxR - minR + 1;
      const finalCS = maxC - minC + 1;
      if (finalRS > 1) masterCell.rowSpan = finalRS;
      else masterCell.removeAttribute('rowspan');
      if (finalCS > 1) masterCell.colSpan = finalCS;
      else masterCell.removeAttribute('colspan');

      activeTableCellContextRef.current = {
        tableIndex: activeDialogCtx.tableIndex,
        rowIndex: minR,
        colIndex: minC,
        minR,
        maxR,
        minC,
        maxC,
        selectedCount: 1,
      };
      showNotice(`${distinctCells.length} sel telah digabungkan (Merge Cell).`);
    } else if (action === 'split_table') {
      if (totalRows < 2) {
        showNotice(
          'Jadual mesti mempunyai sekurang-kurangnya 2 baris untuk dibahagikan (Split Table).'
        );
        return;
      }
      pushUndoSnapshot();

      // Determine row boundary to split before (at least row 1 so upper table keeps >= 1 row)
      const splitAtRow =
        activeDialogCtx.hasExplicitCell && rIdx > 0 ? rIdx : 1;

      // Cleanly resolve any rowSpan cells crossing the splitAtRow boundary
      const crossingHandled = new Set<HTMLTableCellElement>();
      for (let c = 0; c < totalCols; c++) {
        const slot = grid[splitAtRow]?.[c];
        if (!slot || slot.anchorR >= splitAtRow || crossingHandled.has(slot.cell)) {
          continue;
        }
        crossingHandled.add(slot.cell);

        const upperSpan = splitAtRow - slot.anchorR;
        const lowerSpan = slot.anchorR + slot.rowSpan - splitAtRow;
        if (upperSpan <= 1) slot.cell.removeAttribute('rowspan');
        else slot.cell.rowSpan = upperSpan;

        if (lowerSpan > 0 && rows[splitAtRow]) {
          const fillerCell = createEmptyColorlessCell(
            slot.cell.style.height || undefined
          );
          if (slot.colSpan > 1) fillerCell.colSpan = slot.colSpan;
          if (lowerSpan > 1) fillerCell.rowSpan = lowerSpan;
          const beforeEl = findBeforeCell(
            rows[splitAtRow],
            splitAtRow,
            slot.anchorC + slot.colSpan
          );
          rows[splitAtRow].insertBefore(fillerCell, beforeEl);
        }
      }

      const secondTable = document.createElement('table');
      secondTable.style.cssText =
        table.style.cssText ||
        'width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px;';
      const secondTbody = document.createElement('tbody');
      for (let r = splitAtRow; r < totalRows; r++) {
        secondTbody.appendChild(rows[r]);
      }
      secondTable.appendChild(secondTbody);

      const separatorP = document.createElement('p');
      separatorP.innerHTML = '<br>';

      const parent = table.parentElement;
      if (parent) {
        const afterTable = table.nextSibling;
        parent.insertBefore(separatorP, afterTable);
        parent.insertBefore(secondTable, separatorP.nextSibling);
      }

      activeTableCellContextRef.current = null;
      showNotice(
        `Jadual telah dibahagikan kepada 2 jadual berasingan pada Baris ${
          splitAtRow + 1
        } (Split Table).`
      );
    } else if (action === 'merge_table') {
      if (tables.length < 2) {
        showNotice(
          'Perlu ada sekurang-kurangnya 2 jadual dalam surat untuk digabungkan (Merge Table).'
        );
        return;
      }

      const tIdx = activeDialogCtx.tableIndex;
      const primaryIdx = tIdx < tables.length - 1 ? tIdx : tIdx - 1;
      const secondaryIdx = primaryIdx + 1;
      const primaryTable = tables[primaryIdx] as HTMLTableElement;
      const secondaryTable = tables[secondaryIdx] as HTMLTableElement;

      pushUndoSnapshot();

      const infoA = buildTableOccupancyGrid(primaryTable);
      const infoB = buildTableOccupancyGrid(secondaryTable);
      const maxCols = Math.max(infoA.totalCols, infoB.totalCols);

      const padRowCols = (
        trList: HTMLTableRowElement[],
        currentCols: number
      ) => {
        if (currentCols >= maxCols) return;
        const diff = maxCols - currentCols;
        for (const tr of trList) {
          for (let k = 0; k < diff; k++) {
            tr.appendChild(createEmptyColorlessCell());
          }
        }
      };

      padRowCols(infoA.rows, infoA.totalCols);
      padRowCols(infoB.rows, infoB.totalCols);

      const targetTbody =
        primaryTable.querySelector('tbody') ||
        primaryTable.appendChild(document.createElement('tbody'));

      for (const tr of infoB.rows) {
        targetTbody.appendChild(tr);
      }

      // Remove empty separator paragraphs sitting directly between primaryTable and secondaryTable
      let cursor: ChildNode | null = primaryTable.nextSibling;
      while (cursor && cursor !== secondaryTable) {
        const nextNode = cursor.nextSibling;
        if (
          cursor.nodeType === Node.TEXT_NODE &&
          !(cursor.textContent || '').trim()
        ) {
          cursor.parentNode?.removeChild(cursor);
        } else if (cursor.nodeType === Node.ELEMENT_NODE) {
          const el = cursor as HTMLElement;
          if (
            (el.tagName === 'P' || el.tagName === 'DIV' || el.tagName === 'BR') &&
            !(el.textContent || '').trim() &&
            !el.querySelector('img, table')
          ) {
            el.remove();
          }
        }
        cursor = nextNode;
      }

      secondaryTable.remove();
      activeTableCellContextRef.current = null;
      showNotice(
        `Jadual #${primaryIdx + 1} dan Jadual #${
          secondaryIdx + 1
        } telah digabungkan menjadi satu jadual (Merge Table).`
      );
    }

    setBodyHtmlState(editorRef.current.innerHTML);
    setEditorSyncCounter((c) => c + 1);
    setTableActionDialog(null);
    window.requestAnimationFrame(() => recalculateTableOverlays());
  };

  const executeSuratTableActionDirect = (
    action:
      | 'add_row'
      | 'delete_row'
      | 'add_col'
      | 'delete_col'
      | 'split_cell'
      | 'merge_cell'
      | 'split_table'
      | 'merge_table'
  ) => {
    if (!editorRef.current) return;
    const tables = Array.from(editorRef.current.querySelectorAll('table'));
    if (tables.length === 0) {
      showNotice(
        "Tiada meja ditemui dalam ruang kerja. Sila tekan '+ Meja' terlebih dahulu."
      );
      return;
    }
    const ctx = activeTableCellContextRef.current;
    const targetTableIdx =
      ctx && ctx.tableIndex >= 0 && ctx.tableIndex < tables.length
        ? ctx.tableIndex
        : tables.length - 1;
    const tbl = tables[targetTableIdx] as HTMLTableElement;
    const { totalRows, totalCols } = buildTableOccupancyGrid(tbl);
    const hasExplicitCell = Boolean(ctx && ctx.tableIndex === targetTableIdx);
    const range = suratTableRangeRef.current;
    const hasRange = Boolean(
      range && range.isOpen && range.tableIndex === targetTableIdx
    );

    executeSuratTableAction(action, {
      tableIndex: targetTableIdx,
      targetRow: hasRange
        ? range!.minR + 1
        : hasExplicitCell
        ? Math.max(1, Math.min(totalRows, ctx!.rowIndex + 1))
        : 1,
      targetCol: hasRange
        ? range!.minC + 1
        : hasExplicitCell
        ? Math.max(1, Math.min(totalCols, ctx!.colIndex + 1))
        : 1,
      totalRows,
      totalCols,
      minR: hasRange
        ? range!.minR
        : hasExplicitCell
        ? Math.max(0, Math.min(totalRows - 1, ctx!.minR))
        : 0,
      maxR: hasRange
        ? range!.maxR
        : hasExplicitCell
        ? Math.max(0, Math.min(totalRows - 1, ctx!.maxR))
        : 0,
      minC: hasRange
        ? range!.minC
        : hasExplicitCell
        ? Math.max(0, Math.min(totalCols - 1, ctx!.minC))
        : 0,
      maxC: hasRange
        ? range!.maxC
        : hasExplicitCell
        ? Math.max(0, Math.min(totalCols - 1, ctx!.maxC))
        : 0,
      selectedCount: hasRange
        ? (range!.maxR - range!.minR + 1) * (range!.maxC - range!.minC + 1)
        : hasExplicitCell
        ? ctx!.selectedCount
        : 1,
      hasExplicitCell: hasExplicitCell || hasRange,
    });
  };

  const createCurrentSnapshot = (): SuratHistorySnapshot => ({
    title,
    senderName,
    senderAddress,
    recipientTitle,
    recipientAddress,
    dateText,
    salutation,
    subject,
    bodyHtmlState: editorRef.current ? editorRef.current.innerHTML : bodyHtmlState,
    motto,
    signOffName,
    signOffRole,
    isBlankSheet,
    textArtItems: textArtItems.map((ta) => ({ ...ta })),
  });

  const trimSuratHistoryStack = (
    entries: SuratHistorySnapshot[]
  ): SuratHistorySnapshot[] => {
    const maxCount = 30;
    const maxBytes = 24 * 1024 * 1024;
    const sliced = entries.slice(-maxCount);
    let used = 0;
    const kept: SuratHistorySnapshot[] = [];
    for (let i = sliced.length - 1; i >= 0; i--) {
      const s = sliced[i];
      const est = (s.bodyHtmlState?.length || 0) * 2 + 1024;
      if (kept.length >= 2 && used + est > maxBytes) break;
      kept.push(s);
      used += est;
    }
    return kept.reverse();
  };

  const pushUndoSnapshot = () => {
    const snap = createCurrentSnapshot();
    setUndoStack((prev) => {
      const last = prev[prev.length - 1];
      if (
        last &&
        last.bodyHtmlState === snap.bodyHtmlState &&
        last.subject === snap.subject &&
        last.title === snap.title &&
        last.senderName === snap.senderName &&
        last.recipientTitle === snap.recipientTitle &&
        last.isBlankSheet === snap.isBlankSheet &&
        JSON.stringify(last.textArtItems || []) ===
          JSON.stringify(snap.textArtItems || [])
      ) {
        return prev;
      }
      return trimSuratHistoryStack([...prev, snap]);
    });
    setRedoStack([]);
  };

  const applySnapshot = (snap: SuratHistorySnapshot) => {
    setTitle(snap.title);
    setSenderName(snap.senderName);
    setSenderAddress(snap.senderAddress);
    setRecipientTitle(snap.recipientTitle);
    setRecipientAddress(snap.recipientAddress);
    setDateText(snap.dateText);
    setSalutation(snap.salutation);
    setSubject(snap.subject);
    setBodyHtmlState(snap.bodyHtmlState);
    setMotto(snap.motto);
    setSignOffName(snap.signOffName);
    setSignOffRole(snap.signOffRole);
    setIsBlankSheet(snap.isBlankSheet);
    setTextArtItems(snap.textArtItems || []);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    if (editorRef.current) {
      editorRef.current.innerHTML = snap.bodyHtmlState;
    }
    setEditorSyncCounter((c) => c + 1);
  };

  const handleUndoSurat = () => {
    if (undoStack.length > 0) {
      const currentSnap = createCurrentSnapshot();
      const previousSnap = undoStack[undoStack.length - 1];
      setUndoStack((prev) => prev.slice(0, -1));
      setRedoStack((prev) => trimSuratHistoryStack([...prev, currentSnap]));
      applySnapshot(previousSnap);
      showNotice('Tindakan terakhir telah dibatalkan (Undo).');
      return;
    }
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('undo', false);
      setBodyHtmlState(editorRef.current.innerHTML);
      showNotice('Undo dilakukan pada penyunting teks.');
    }
  };

  useEffect(() => {
    if (undoStack.length === 0) {
      setHasActiveEditWork(false);
    }
    onUndoAvailabilityChange?.(hasActiveEditWork && undoStack.length > 0);
  }, [hasActiveEditWork, undoStack.length, onUndoAvailabilityChange]);

  const lastHandledUndoSignalRef = useRef<number>(undoSignal || 0);
  useEffect(() => {
    if (undoSignal && undoSignal !== lastHandledUndoSignalRef.current) {
      lastHandledUndoSignalRef.current = undoSignal;
      handleUndoSurat();
    }
  }, [undoSignal]);

  const handleRedoSurat = () => {
    if (redoStack.length > 0) {
      const currentSnap = createCurrentSnapshot();
      const nextSnap = redoStack[redoStack.length - 1];
      setRedoStack((prev) => prev.slice(0, -1));
      setUndoStack((prev) => [...prev, currentSnap]);
      applySnapshot(nextSnap);
      showNotice('Tindakan telah diulangi semula (Redo).');
      return;
    }
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('redo', false);
      setBodyHtmlState(editorRef.current.innerHTML);
      showNotice('Redo dilakukan pada penyunting teks.');
    }
  };

  useEffect(() => {
    onRedoAvailabilityChange?.(redoStack.length > 0);
  }, [redoStack.length, onRedoAvailabilityChange]);

  const lastHandledRedoSignalRef = useRef<number>(redoSignal || 0);
  useEffect(() => {
    if (redoSignal && redoSignal !== lastHandledRedoSignalRef.current) {
      lastHandledRedoSignalRef.current = redoSignal;
      handleRedoSurat();
    }
  }, [redoSignal]);

  // Sync when activeWork changes from Laci
  useEffect(() => {
    if (activeWork.id === workId) return;
    isFirstMount.current = true;
    setHasActiveEditWork(false);
    setUndoStack([]);
    setWorkId(activeWork.id);
    setTitle(activeWork.title);
    setFileFormat(activeWork.fileFormat || 'docx');
    setSenderName(activeWork.senderName);
    setSenderAddress(activeWork.senderAddress);
    setRecipientTitle(activeWork.recipientTitle);
    setRecipientAddress(activeWork.recipientAddress);
    setDateText(activeWork.dateText);
    setSalutation(activeWork.salutation);
    setSubject(activeWork.subject);
    setBodyHtmlState(activeWork.bodyHtml);
    setMotto(activeWork.motto);
    setSignOffName(activeWork.signOffName);
    setSignOffRole(activeWork.signOffRole);
    setFontFamily(activeWork.fontFamily || 'serif');
    setFontSize(activeWork.fontSize || '12pt');
    setLineSpacing(activeWork.lineSpacing || '1.5');
    setPaperSize(activeWork.paperSize || 'a4');
    setColumnCount(activeWork.columnCount || 1);
    setComments(activeWork.comments || []);
    setFootnotes(activeWork.footnotes || []);
    setEndnotes(activeWork.endnotes || []);
    setMargins(activeWork.margins || { ...DEFAULT_SURAT_MARGINS });
    setOrientation(activeWork.orientation || 'portrait');
    setShowRuler(false);
    setIsBlankSheet(activeWork.isBlankSheet ?? false);
    setPageColor(activeWork.pageColor || '#FFFFFF');
    setBackgroundGradient(activeWork.backgroundGradient);
    setBackgroundImageUrl(activeWork.backgroundImageUrl);
    setBackgroundTransparency(activeWork.backgroundTransparency ?? 0);
    setHeaderText(activeWork.headerText || '');
    setFooterText(activeWork.footerText || '');
    setShowPageNumber(activeWork.showPageNumber ?? false);
    setShowHeaderInput(Boolean(activeWork.headerText));
    setShowFooterInput(Boolean(activeWork.footerText));
    const rawLoadedPages: SuratPageItem[] =
      activeWork.pages && activeWork.pages.length > 0
        ? activeWork.pages
        : [
            {
              id: 'surat-page-1',
              pageNumber: 1,
              bodyHtml: activeWork.bodyHtml || '',
              pageColor: activeWork.pageColor || '#FFFFFF',
              backgroundGradient: activeWork.backgroundGradient,
              backgroundImageUrl: activeWork.backgroundImageUrl,
              backgroundTransparency: activeWork.backgroundTransparency ?? 0,
            },
          ];
    const loadedMargins = activeWork.margins || { ...DEFAULT_SURAT_MARGINS };
    const loadedOrient = activeWork.orientation || 'portrait';
    const loadedPaper = activeWork.paperSize || 'a4';
    const loadedIsBlank = activeWork.isBlankSheet ?? false;
    const loadedBaseW =
      loadedPaper === 'a5' ? 148 : loadedPaper === 'letter' || loadedPaper === 'legal' ? 215.9 : 210;
    const loadedBaseH =
      loadedPaper === 'a5' ? 210 : loadedPaper === 'letter' ? 279.4 : loadedPaper === 'legal' ? 355.6 : 297;
    const loadedW = loadedOrient === 'landscape' ? loadedBaseH : loadedBaseW;
    const loadedH = loadedOrient === 'landscape' ? loadedBaseW : loadedBaseH;
    const loadedLineH =
      activeWork.lineSpacing === '1.0'
        ? '1.25'
        : activeWork.lineSpacing === '1.15'
        ? '1.375'
        : activeWork.lineSpacing === '2.0'
        ? '2'
        : '1.625';
    const loadedReservedMm =
      (activeWork.headerText ? 12 : 0) +
      (activeWork.footerText || activeWork.showPageNumber ? 14 : 0);

    const normalizedLoadedPages: SuratPageItem[] = [];
    for (let pIdx = 0; pIdx < rawLoadedPages.length; pIdx++) {
      const p = rawLoadedPages[pIdx];
      // Preserve formal template sheet 1 layout unless it's blank-sheet or page > 1
      if (!loadedIsBlank && pIdx === 0) {
        normalizedLoadedPages.push({
          ...p,
          pageNumber: normalizedLoadedPages.length + 1,
        });
        continue;
      }
      const subChunks = splitHtmlIntoA4PageChunks(p.bodyHtml || '', {
        paperWidthMm: loadedW,
        paperHeightMm: loadedH,
        marginTopMm: loadedMargins.top,
        marginBottomMm: loadedMargins.bottom,
        marginLeftMm: loadedMargins.left,
        marginRightMm: loadedMargins.right,
        fontFamilyCss: (
          SURAT_FONT_OPTIONS.find(
            (f) => f.val === (activeWork.fontFamily || 'serif')
          ) || SURAT_FONT_OPTIONS[0]
        ).css,
        fontSize: activeWork.fontSize || '12pt',
        lineHeight: loadedLineH,
        reservedHeaderFooterMm: loadedReservedMm,
      });
      subChunks.forEach((chunkHtml, cIdx) => {
        normalizedLoadedPages.push({
          ...p,
          id:
            cIdx === 0
              ? p.id
              : `${p.id}-auto-${cIdx}-${Math.random().toString(36).slice(2, 6)}`,
          pageNumber: normalizedLoadedPages.length + 1,
          bodyHtml: chunkHtml,
          textArtItems: cIdx === 0 ? p.textArtItems : [],
          drawingDataUrl: cIdx === 0 ? p.drawingDataUrl : undefined,
        });
      });
    }

    const finalLoadedPages =
      normalizedLoadedPages.length > 0 ? normalizedLoadedPages : rawLoadedPages;
    setPages(finalLoadedPages);
    const initPageIdx = Math.min(
      Math.max(0, activeWork.activePageIndex || 0),
      finalLoadedPages.length - 1
    );
    setActivePageIndex(initPageIdx);
    setBodyHtmlState(finalLoadedPages[initPageIdx]?.bodyHtml || '');
    setAttachedImages(activeWork.attachedImages || []);
    setTextArtItems(
      activeWork.pages?.[initPageIdx]?.textArtItems ||
        activeWork.textArtItems ||
        []
    );
    setDrawingDataUrl(
      activeWork.pages?.[initPageIdx]?.drawingDataUrl || activeWork.drawingDataUrl
    );
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    setSelectedSuratImageIdx(null);
    setFocusRibbonMode(null);
    setUnlockedTableTarget(null);
    setCopiedSuratFormat(null);
    setFindQuery('');
    setReplaceQuery('');
    setFontColor(activeWork.fontColor || '#0A0A0A');
    setFontBgColor(activeWork.fontBgColor || '');
    setUndoStack([]);
    setRedoStack([]);
    setEditorSyncCounter((c) => c + 1);
  }, [activeWork.id, workId]);

  const lukisWorks = savedWorks.filter(
    (w): w is SavedLukisWork => w.type === 'lukis' && Boolean(w.imageDataUrl)
  );

  // Keep current page synced inside `pages` array
  const getSyncedPages = (
    overrideBody = bodyHtmlState,
    overrideColor = pageColor,
    overrideGrad = backgroundGradient,
    overrideImg = backgroundImageUrl,
    overrideTrans = backgroundTransparency
  ): SuratPageItem[] => {
    const base =
      pages && pages.length > 0
        ? pages
        : [
            {
              id: 'surat-page-1',
              pageNumber: 1,
              bodyHtml: overrideBody,
            },
          ];
    return base.map((p, idx) =>
      idx === activePageIndex
        ? {
            ...p,
            bodyHtml: overrideBody,
            pageColor: overrideColor,
            backgroundGradient: overrideGrad,
            backgroundImageUrl: overrideImg,
            backgroundTransparency: overrideTrans,
            textArtItems,
            drawingDataUrl,
          }
        : p
    );
  };

  const handleSelectSuratPage = (targetIdx: number) => {
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    const targetPage = synced[targetIdx];
    if (!targetPage) return;
    setPages(synced);
    setActivePageIndex(targetIdx);
    setBodyHtmlState(targetPage.bodyHtml || '');
    setPageColor(targetPage.pageColor || '#FFFFFF');
    setBackgroundGradient(targetPage.backgroundGradient);
    setBackgroundImageUrl(targetPage.backgroundImageUrl);
    setBackgroundTransparency(targetPage.backgroundTransparency ?? 0);
    setTextArtItems(targetPage.textArtItems || []);
    setDrawingDataUrl(targetPage.drawingDataUrl);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    if (editorRef.current) {
      editorRef.current.innerHTML = targetPage.bodyHtml || '';
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(`Beralih ke Muka Surat ${targetIdx + 1}.`);
  };

  // State & Handlers untuk Susunan Muka Surat (Seret & Lepas + Padam Muka Surat seperti Modul PDF)
  const [isPageReorderOpen, setIsPageReorderOpen] = useState(false);
  const [reorderDraftPages, setReorderDraftPages] = useState<SuratPageItem[]>([]);
  const [selectedReorderPageIds, setSelectedReorderPageIds] = useState<string[]>([]);
  const [draggingPageIdx, setDraggingPageIdx] = useState<number | null>(null);
  const draggingPageIdxRef = useRef<number | null>(null);
  const reorderCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const applyActiveSuratPageItem = (targetPage: SuratPageItem, targetIdx: number) => {
    setActivePageIndex(targetIdx);
    setBodyHtmlState(targetPage.bodyHtml || '');
    setPageColor(targetPage.pageColor || '#FFFFFF');
    setBackgroundGradient(targetPage.backgroundGradient);
    setBackgroundImageUrl(targetPage.backgroundImageUrl);
    setBackgroundTransparency(targetPage.backgroundTransparency ?? 0);
    setTextArtItems(targetPage.textArtItems || []);
    setDrawingDataUrl(targetPage.drawingDataUrl);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    if (editorRef.current) {
      editorRef.current.innerHTML = targetPage.bodyHtml || '';
    }
    setEditorSyncCounter((c) => c + 1);
  };

  const handleOpenSuratPageReorderModal = () => {
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    setPages(synced);
    setReorderDraftPages(synced.map((p) => ({ ...p })));
    setSelectedReorderPageIds([]);
    setDraggingPageIdx(null);
    draggingPageIdxRef.current = null;
    setIsPageReorderOpen(true);
    setRibbonTab(null);
  };

  const toggleSuratReorderPageSelection = (pageId: string) => {
    setSelectedReorderPageIds((prev) =>
      prev.includes(pageId)
        ? prev.filter((id) => id !== pageId)
        : [...prev, pageId]
    );
  };

  const handleDeleteSelectedSuratReorderPages = () => {
    if (selectedReorderPageIds.length === 0) {
      showNotice('Sila tanda kotak semak (checkbox) pada muka surat yang ingin dipadam.');
      return;
    }
    if (reorderDraftPages.length <= 1) {
      showNotice('Dokumen Surat mesti mempunyai sekurang-kurangnya 1 muka surat.');
      return;
    }
    let nextDraft = reorderDraftPages.filter(
      (p) => !selectedReorderPageIds.includes(p.id)
    );
    let keptLastPage = false;
    if (nextDraft.length === 0) {
      nextDraft = [reorderDraftPages[0]];
      keptLastPage = true;
    }
    const deletedCount = reorderDraftPages.length - nextDraft.length;
    const renumbered = nextDraft.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));
    setReorderDraftPages(renumbered);
    setSelectedReorderPageIds([]);
    setPages(renumbered);
    const nextIdx = Math.min(activePageIndex, renumbered.length - 1);
    applyActiveSuratPageItem(renumbered[nextIdx], nextIdx);
    showNotice(
      keptLastPage
        ? `${deletedCount} muka surat telah dipadam. 1 muka surat dikekalkan.`
        : `${deletedCount} muka surat telah dipadam.`
    );
  };

  const moveSuratReorderPageItem = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    setReorderDraftPages((prev) => {
      if (
        fromIdx < 0 ||
        fromIdx >= prev.length ||
        toIdx < 0 ||
        toIdx >= prev.length
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleSuratReorderPointerDown = (
    idx: number,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingPageIdxRef.current = idx;
    setDraggingPageIdx(idx);
  };

  const handleSuratReorderPointerMove = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const currentFrom = draggingPageIdxRef.current;
    if (currentFrom === null) return;
    const x = e.clientX;
    const y = e.clientY;
    for (let i = 0; i < reorderCardRefs.current.length; i++) {
      if (i === currentFrom) continue;
      const el = reorderCardRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom
      ) {
        moveSuratReorderPageItem(currentFrom, i);
        draggingPageIdxRef.current = i;
        setDraggingPageIdx(i);
        break;
      }
    }
  };

  const handleSuratReorderPointerUp = () => {
    draggingPageIdxRef.current = null;
    setDraggingPageIdx(null);
  };

  const handleSaveSuratPageReorder = () => {
    if (reorderDraftPages.length === 0) {
      setIsPageReorderOpen(false);
      return;
    }
    const renumbered = reorderDraftPages.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));
    setPages(renumbered);
    const nextIdx = Math.min(activePageIndex, renumbered.length - 1);
    applyActiveSuratPageItem(renumbered[nextIdx], nextIdx);
    setIsPageReorderOpen(false);
    setSelectedReorderPageIds([]);
    setDraggingPageIdx(null);
    draggingPageIdxRef.current = null;
    showNotice('Susunan muka surat Surat telah dikemas kini.');
  };

  const handleAddSuratPage = () => {
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    const nextIdx = synced.length;
    const newPage: SuratPageItem = {
      id: `surat-page-${Date.now()}`,
      pageNumber: nextIdx + 1,
      bodyHtml: `<p>Kandungan Muka Surat ${nextIdx + 1}...</p>`,
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      textArtItems: [],
      drawingDataUrl: undefined,
    };
    const nextList = [...synced, newPage];
    setPages(nextList);
    setActivePageIndex(nextIdx);
    setBodyHtmlState(newPage.bodyHtml);
    setPageColor('#FFFFFF');
    setBackgroundGradient(undefined);
    setBackgroundImageUrl(undefined);
    setBackgroundTransparency(0);
    setTextArtItems([]);
    setDrawingDataUrl(undefined);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    setShowPageNumber(true);
    if (editorRef.current) {
      editorRef.current.innerHTML = newPage.bodyHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Helaian Kertas A4 #${nextIdx + 1} baharu telah ditambah dan diasingkan.`
    );
  };

  const getSuratPaginationOptions = () => {
    const baseW =
      paperSize === 'a5'
        ? 148
        : paperSize === 'letter' || paperSize === 'legal'
        ? 215.9
        : 210;
    const baseH =
      paperSize === 'a5'
        ? 210
        : paperSize === 'letter'
        ? 279.4
        : paperSize === 'legal'
        ? 355.6
        : 297;
    const lineH =
      lineSpacing === '1.0'
        ? '1.25'
        : lineSpacing === '1.15'
        ? '1.375'
        : lineSpacing === '2.0'
        ? '2'
        : '1.625';
    const reservedMm =
      (headerText || showHeaderInput ? 12 : 0) +
      (footerText || showFooterInput || showPageNumber ? 14 : 0) +
      (footnotes.length > 0 ? Math.min(36, 10 + footnotes.length * 6) : 0);
    return {
      paperWidthMm: orientation === 'landscape' ? baseH : baseW,
      paperHeightMm: orientation === 'landscape' ? baseW : baseH,
      marginTopMm: margins.top,
      marginBottomMm: margins.bottom,
      marginLeftMm: margins.left,
      marginRightMm: margins.right,
      fontFamilyCss: activeFontCss,
      fontSize: fontSize || '12pt',
      lineHeight: lineH,
      reservedHeaderFooterMm: reservedMm,
    };
  };

  // Refs for deterministic cross-page cursor placement, Android WebView Backspace dedup, and live A4 overflow guard
  const pendingCursorPlacementRef = useRef<{
    pageIndex: number;
    mode: 'start' | 'end' | 'marker';
    scrollIntoView?: boolean;
  } | null>(null);
  const lastCrossPageBackspaceTsRef = useRef<number>(0);
  const isAutoOverflowSplittingRef = useRef(false);
  const isSuratComposingRef = useRef(false);

  const isSuratHtmlEffectivelyEmpty = (html: string): boolean => {
    if (!html) return true;
    if (/<(img|table|hr|svg|iframe|video)\b/i.test(html)) return false;
    const stripped = html
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/[\u200B\uFEFF\s]/g, '');
    return stripped.length === 0;
  };

  const placeCaretInSuratEditor = (
    editorEl: HTMLElement,
    mode: 'start' | 'end' | 'marker'
  ) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const sel = window.getSelection();
    if (!sel) return;

    let range: Range | null = null;

    if (mode === 'marker') {
      const marker = editorEl.querySelector(
        '[data-surat-caret-anchor="1"]'
      ) as HTMLElement | null;
      if (marker) {
        const parent = marker.parentElement;
        range = document.createRange();
        range.setStartBefore(marker);
        range.collapse(true);
        marker.remove();
        // If parent block became completely empty after marker removal, add <br> so caret renders at full line height
        if (
          parent &&
          parent !== editorEl &&
          parent.childNodes.length === 0 &&
          /^(P|DIV|LI|H[1-6]|BLOCKQUOTE)$/.test(parent.tagName)
        ) {
          const br = document.createElement('br');
          parent.appendChild(br);
          range = document.createRange();
          range.setStart(parent, 0);
          range.collapse(true);
        }
      }
    }

    if (!range && mode === 'start') {
      if (editorEl.childNodes.length === 0) {
        const p = document.createElement('p');
        p.appendChild(document.createElement('br'));
        editorEl.appendChild(p);
      }
      // Walk to deepest first editable text node or first block element
      let node: Node = editorEl;
      while (
        node.firstChild &&
        node.firstChild.nodeType === Node.ELEMENT_NODE &&
        !/^(BR|IMG|HR|TABLE|INPUT|TEXTAREA)$/i.test(
          (node.firstChild as HTMLElement).tagName
        )
      ) {
        node = node.firstChild;
      }
      range = document.createRange();
      if (node.firstChild && node.firstChild.nodeType === Node.TEXT_NODE) {
        range.setStart(node.firstChild, 0);
      } else {
        range.setStart(node, 0);
      }
      range.collapse(true);
    }

    if (!range) {
      // mode === 'end' or fallback when marker wasn't found
      if (editorEl.childNodes.length === 0) {
        const p = document.createElement('p');
        p.appendChild(document.createElement('br'));
        editorEl.appendChild(p);
      }
      let target: Node = editorEl;
      while (target.lastChild) {
        const last = target.lastChild;
        if (last.nodeType === Node.TEXT_NODE) {
          if ((last.textContent || '').length > 0 || target.childNodes.length === 1) {
            target = last;
            break;
          }
          break;
        }
        if (last.nodeType === Node.ELEMENT_NODE) {
          const tag = (last as HTMLElement).tagName;
          if (/^(BR|IMG|HR|TABLE|INPUT|TEXTAREA)$/i.test(tag)) {
            break;
          }
          target = last;
        } else {
          break;
        }
      }
      range = document.createRange();
      if (target.nodeType === Node.TEXT_NODE) {
        range.setStart(target, (target.textContent || '').length);
      } else if (
        target.nodeType === Node.ELEMENT_NODE &&
        target.childNodes.length === 1 &&
        target.firstChild?.nodeType === Node.ELEMENT_NODE &&
        (target.firstChild as HTMLElement).tagName === 'BR'
      ) {
        range.setStart(target, 0);
      } else {
        range.selectNodeContents(target);
        range.collapse(false);
      }
      range.collapse(true);
    }

    try {
      editorEl.focus({ preventScroll: true });
    } catch {
      editorEl.focus();
    }
    sel.removeAllRanges();
    sel.addRange(range);
    savedEditorCaretRef.current = range.cloneRange();
    savedEditorRangeRef.current = range.cloneRange();
  };

  const isCaretAtStartOfSuratEditor = (editorEl: HTMLElement): boolean => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return false;
    const range = sel.getRangeAt(0);
    if (!editorEl.contains(range.startContainer)) return false;

    // If the entire page is effectively empty, Backspace always triggers cross-page merge/delete
    if (isSuratHtmlEffectivelyEmpty(editorEl.innerHTML)) {
      return true;
    }

    // If caret is directly on editorEl itself, only true at offset 0
    if (range.startContainer === editorEl) {
      return range.startOffset === 0;
    }

    // Find direct child of editorEl containing the caret
    let topChild: Node | null = range.startContainer;
    while (topChild && topChild.parentNode !== editorEl) {
      topChild = topChild.parentNode;
    }
    if (!topChild) return false;

    // If any meaningful sibling exists BEFORE topChild, caret is NOT on the first block/line
    let prev = topChild.previousSibling;
    while (prev) {
      if (prev.nodeType === Node.ELEMENT_NODE) {
        return false;
      }
      if (
        prev.nodeType === Node.TEXT_NODE &&
        (prev.textContent || '').replace(/[\u200B\uFEFF]/g, '').length > 0
      ) {
        return false;
      }
      prev = prev.previousSibling;
    }

    // Now verify nothing precedes the caret inside topChild (no text, no <br>, no media/table)
    if (topChild.nodeType === Node.TEXT_NODE) {
      const beforeTxt = (topChild.textContent || '')
        .slice(0, range.startOffset)
        .replace(/[\u200B\uFEFF]/g, '');
      return beforeTxt.length === 0;
    }

    try {
      const preRange = document.createRange();
      preRange.setStart(topChild, 0);
      preRange.setEnd(range.startContainer, range.startOffset);
      const preText = preRange
        .toString()
        .replace(/[\u200B\uFEFF]/g, '');
      if (preText.length > 0) return false;
      const preFrag = preRange.cloneContents();
      if (preFrag.querySelector('br, img, table, hr, svg, iframe, video')) {
        return false;
      }
      return true;
    } catch {
      return range.startOffset === 0;
    }
  };

  const measureLiveSuratMaxContentHeight = (editorEl: HTMLElement) => {
    if (viewMode === 'draft') return null;
    const sheetEl = editorEl.closest(
      '[data-surat-a4-sheet="true"]'
    ) as HTMLElement | null;
    if (!sheetEl) return null;

    const sheetClientH = sheetEl.clientHeight;
    if (sheetClientH <= 0) return null;

    const sheetRect = sheetEl.getBoundingClientRect();
    const scaleY =
      sheetEl.offsetHeight > 0 && sheetRect.height > 0
        ? sheetRect.height / sheetEl.offsetHeight
        : 1;

    const sheetStyle = window.getComputedStyle(sheetEl);
    const padBottomPx = parseFloat(sheetStyle.paddingBottom) || 0;

    // Reserve exact height of any footer/footnote/below-editor elements inside this A4 sheet
    let bottomReservePx = 0;
    const footerEls = sheetEl.querySelectorAll<HTMLElement>(
      '[data-surat-sheet-footer-part="true"], [data-surat-sheet-below-editor="true"]'
    );
    footerEls.forEach((el) => {
      const st = window.getComputedStyle(el);
      const mt = parseFloat(st.marginTop) || 0;
      const mb = parseFloat(st.marginBottom) || 0;
      bottomReservePx += el.offsetHeight + mt + mb;
    });

    const edRect = editorEl.getBoundingClientRect();
    const editorTopInSheetPx = Math.max(
      0,
      (edRect.top - sheetRect.top) / (scaleY || 1)
    );

    const maxContentHeightPx = Math.max(
      120,
      sheetClientH - padBottomPx - bottomReservePx - editorTopInSheetPx - 4
    );

    const isOverflowing =
      editorEl.scrollHeight > maxContentHeightPx + 1 ||
      sheetEl.scrollHeight > sheetClientH + 2;

    return {
      sheetEl,
      maxContentHeightPx,
      isOverflowing,
    };
  };

  const insertCaretMarkerInEditor = (editorEl: HTMLElement): HTMLElement | null => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    const r = sel.getRangeAt(0);
    if (!editorEl.contains(r.startContainer)) return null;
    try {
      const marker = document.createElement('span');
      marker.setAttribute('data-surat-caret-anchor', '1');
      marker.style.display = 'inline';
      const cloneR = r.cloneRange();
      cloneR.collapse(true);
      cloneR.insertNode(marker);
      return marker;
    } catch {
      return null;
    }
  };

  const checkAndHandleLiveA4Overflow = (options?: {
    triggeredByEnter?: boolean;
  }): boolean => {
    if (viewMode === 'draft') return false;
    if (isAutoOverflowSplittingRef.current) return false;
    const editorEl = editorRef.current;
    if (!editorEl) return false;

    const metrics = measureLiveSuratMaxContentHeight(editorEl);
    if (!metrics || !metrics.isOverflowing) return false;

    const { sheetEl, maxContentHeightPx } = metrics;
    const isStillOverflowing = () =>
      editorEl.scrollHeight > maxContentHeightPx + 1 ||
      sheetEl.scrollHeight > sheetEl.clientHeight + 2;

    isAutoOverflowSplittingRef.current = true;
    try {
      // Embed an invisible caret marker before extracting overflowing block(s)
      const existingMarkers = editorEl.querySelectorAll(
        '[data-surat-caret-anchor="1"]'
      );
      existingMarkers.forEach((m) => m.remove());
      const marker = insertCaretMarkerInEditor(editorEl);

      const movedNodes: Node[] = [];

      // Step 1: Pop trailing top-level blocks (<p>, <div>, <table>, <br>, etc.) while sheet overflows
      while (isStillOverflowing() && editorEl.childNodes.length > 1) {
        const last = editorEl.lastChild;
        if (!last) break;
        editorEl.removeChild(last);
        movedNodes.unshift(last);
      }

      // Step 2: If only 1 single overflowing block remains (e.g. a single <p>/<div> with <br> lines or long wrapped text), split inside it
      if (isStillOverflowing() && editorEl.childNodes.length === 1) {
        const sole = editorEl.firstChild;
        if (
          sole &&
          sole.nodeType === Node.ELEMENT_NODE &&
          /^(P|DIV|BLOCKQUOTE|H[1-6])$/i.test((sole as HTMLElement).tagName)
        ) {
          const soleEl = sole as HTMLElement;
          const tailChildren: Node[] = [];

          // 2a. Split by trailing child nodes / <br> inside the block
          while (isStillOverflowing() && soleEl.childNodes.length > 1) {
            const innerLast = soleEl.lastChild;
            if (!innerLast) break;
            soleEl.removeChild(innerLast);
            tailChildren.unshift(innerLast);
          }

          // 2b. If a single long text node inside soleEl still overflows, split by trailing words
          if (
            isStillOverflowing() &&
            soleEl.childNodes.length === 1 &&
            soleEl.firstChild?.nodeType === Node.TEXT_NODE
          ) {
            const tn = soleEl.firstChild as Text;
            const fullText = tn.textContent || '';
            const words = fullText.split(/(\s+)/);
            if (words.length > 2) {
              const movedWords: string[] = [];
              while (isStillOverflowing() && words.length > 2) {
                const popped = words.pop();
                if (popped !== undefined) movedWords.unshift(popped);
                tn.textContent = words.join('');
              }
              if (movedWords.length > 0) {
                tailChildren.unshift(document.createTextNode(movedWords.join('')));
              }
            }
          }

          if (tailChildren.length > 0) {
            const contBlock = document.createElement(
              soleEl.tagName.toLowerCase() === 'div' ? 'div' : 'p'
            );
            if (soleEl.getAttribute('style')) {
              contBlock.setAttribute('style', soleEl.getAttribute('style') || '');
            }
            // Strip leading redundant <br> at the top of continuation block unless it's the only line
            while (
              tailChildren.length > 1 &&
              tailChildren[0].nodeType === Node.ELEMENT_NODE &&
              (tailChildren[0] as HTMLElement).tagName === 'BR'
            ) {
              tailChildren.shift();
            }
            tailChildren.forEach((n) => contBlock.appendChild(n));
            if (contBlock.childNodes.length === 0) {
              contBlock.appendChild(document.createElement('br'));
            }
            movedNodes.unshift(contBlock);
          }
        }
      }

      // If nothing could be moved (e.g. single un-splittable oversized image/table), restore marker and abort
      if (movedNodes.length === 0) {
        if (marker && editorEl.contains(marker)) {
          placeCaretInSuratEditor(editorEl, 'marker');
        }
        return false;
      }

      // Serialize moved overflow nodes
      const tempBox = document.createElement('div');
      movedNodes.forEach((n) => tempBox.appendChild(n));
      const caretMovedToNextPage =
        Boolean(tempBox.querySelector('[data-surat-caret-anchor="1"]')) ||
        Boolean(options?.triggeredByEnter && !editorEl.querySelector('[data-surat-caret-anchor="1"]'));

      // Clean leading empty <br> and ensure moved block is wrapped cleanly for editing
      let overflowHtml = tempBox.innerHTML.trim();
      if (
        !overflowHtml ||
        overflowHtml === '<br>' ||
        overflowHtml === '<span data-surat-caret-anchor="1" style="display: inline;"></span>' ||
        /^<span data-surat-caret-anchor="1"[^>]*><\/span>(<br\s*\/?>)?$/i.test(overflowHtml)
      ) {
        overflowHtml = caretMovedToNextPage
          ? '<p><span data-surat-caret-anchor="1"></span><br></p>'
          : '<p><br></p>';
      } else if (!/^<(p|div|table|ul|ol|h[1-6]|blockquote|figure|hr)\b/i.test(overflowHtml)) {
        overflowHtml = `<p>${overflowHtml}</p>`;
      }

      // If caret stayed on current page, restore it cleanly and strip marker before saving current page HTML
      if (!caretMovedToNextPage && marker && editorEl.contains(marker)) {
        placeCaretInSuratEditor(editorEl, 'marker');
      } else {
        editorEl
          .querySelectorAll('[data-surat-caret-anchor="1"]')
          .forEach((m) => m.remove());
      }

      const remainingCurrentHtml = editorEl.innerHTML;
      const synced = getSyncedPages(remainingCurrentHtml);
      const curPage = synced[activePageIndex];
      if (!curPage) return false;

      const nextIdx = activePageIndex + 1;
      const existingNextPage = synced[nextIdx];
      let updatedPages: SuratPageItem[];
      let targetNextPageHtml: string;

      if (existingNextPage) {
        const nextExistingHtml = existingNextPage.bodyHtml || '';
        const isNextEmpty = isSuratHtmlEffectivelyEmpty(nextExistingHtml);
        targetNextPageHtml = isNextEmpty
          ? overflowHtml
          : `${overflowHtml}${nextExistingHtml}`;

        // If caret stays on current page, cascade any secondary overflow on existingNextPage
        if (!caretMovedToNextPage) {
          const opts = getSuratPaginationOptions();
          const cascaded = splitHtmlIntoA4PageChunks(
            targetNextPageHtml.replace(/<span data-surat-caret-anchor="1"[^>]*><\/span>/gi, ''),
            opts
          );
          if (cascaded.length > 1) {
            const extraSplitPages: SuratPageItem[] = cascaded.slice(1).map((ch, idx) => ({
              id: `surat-page-${Date.now()}-ovf-${idx + 1}-${Math.random()
                .toString(36)
                .slice(2, 6)}`,
              pageNumber: nextIdx + idx + 2,
              bodyHtml: ch,
              pageColor: existingNextPage.pageColor || pageColor || '#FFFFFF',
              backgroundGradient:
                existingNextPage.backgroundGradient ?? backgroundGradient,
              backgroundImageUrl:
                existingNextPage.backgroundImageUrl ?? backgroundImageUrl,
              backgroundTransparency:
                existingNextPage.backgroundTransparency ??
                backgroundTransparency ??
                0,
            }));
            updatedPages = [
              ...synced.slice(0, activePageIndex),
              { ...curPage, bodyHtml: remainingCurrentHtml },
              { ...existingNextPage, bodyHtml: cascaded[0] },
              ...extraSplitPages,
              ...synced.slice(nextIdx + 1),
            ].map((p, i) => ({ ...p, pageNumber: i + 1 }));
            targetNextPageHtml = cascaded[0];
          } else {
            updatedPages = synced.map((p, i) =>
              i === activePageIndex
                ? { ...p, bodyHtml: remainingCurrentHtml }
                : i === nextIdx
                ? { ...p, bodyHtml: targetNextPageHtml }
                : p
            );
          }
        } else {
          updatedPages = synced.map((p, i) =>
            i === activePageIndex
              ? { ...p, bodyHtml: remainingCurrentHtml }
              : i === nextIdx
              ? { ...p, bodyHtml: targetNextPageHtml }
              : p
          );
        }
      } else {
        targetNextPageHtml = overflowHtml;
        const newNextPage: SuratPageItem = {
          id: `surat-page-${Date.now()}-ovf-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          pageNumber: nextIdx + 1,
          bodyHtml: targetNextPageHtml,
          pageColor: curPage.pageColor || pageColor || '#FFFFFF',
          backgroundGradient: curPage.backgroundGradient ?? backgroundGradient,
          backgroundImageUrl: curPage.backgroundImageUrl ?? backgroundImageUrl,
          backgroundTransparency:
            curPage.backgroundTransparency ?? backgroundTransparency ?? 0,
          textArtItems: [],
          drawingDataUrl: undefined,
        };
        updatedPages = [
          ...synced.slice(0, activePageIndex),
          { ...curPage, bodyHtml: remainingCurrentHtml },
          newNextPage,
        ].map((p, i) => ({ ...p, pageNumber: i + 1 }));
      }

      if (caretMovedToNextPage) {
        const nextPageObj = updatedPages[nextIdx];
        pendingCursorPlacementRef.current = {
          pageIndex: nextIdx,
          mode: targetNextPageHtml.includes('data-surat-caret-anchor="1"')
            ? 'marker'
            : 'start',
          scrollIntoView: true,
        };
        setPages(
          updatedPages.map((p, i) =>
            i === nextIdx
              ? {
                  ...p,
                  bodyHtml: targetNextPageHtml.replace(
                    /<span data-surat-caret-anchor="1"[^>]*><\/span>/gi,
                    ''
                  ),
                }
              : p
          )
        );
        setActivePageIndex(nextIdx);
        setBodyHtmlState(targetNextPageHtml);
        setPageColor(nextPageObj?.pageColor || '#FFFFFF');
        setBackgroundGradient(nextPageObj?.backgroundGradient);
        setBackgroundImageUrl(nextPageObj?.backgroundImageUrl);
        setBackgroundTransparency(nextPageObj?.backgroundTransparency ?? 0);
        setTextArtItems(nextPageObj?.textArtItems || []);
        setDrawingDataUrl(nextPageObj?.drawingDataUrl);
        setSelectedTextArtId(null);
        setEditingTextArtId(null);
        setEditorSyncCounter((c) => c + 1);
      } else {
        setPages(updatedPages);
        setBodyHtmlState(remainingCurrentHtml);
      }

      return true;
    } finally {
      window.setTimeout(() => {
        isAutoOverflowSplittingRef.current = false;
      }, 60);
    }
  };

  const handleCrossPageBackspace = (
    ev: Event | React.KeyboardEvent<HTMLDivElement>
  ): boolean => {
    if (activePageIndex <= 0) return false;
    const editorEl = editorRef.current;
    if (!editorEl) return false;

    if (!isCaretAtStartOfSuratEditor(editorEl)) return false;

    const now = Date.now();
    if (now - lastCrossPageBackspaceTsRef.current < 90) {
      ev.preventDefault();
      return true;
    }
    lastCrossPageBackspaceTsRef.current = now;
    ev.preventDefault();

    pushUndoSnapshot();

    const currentHtml = editorEl.innerHTML || '';
    const synced = getSyncedPages(currentHtml);
    const prevIdx = activePageIndex - 1;
    const prevPage = synced[prevIdx];
    if (!prevPage) return false;

    const currentIsEmpty = isSuratHtmlEffectivelyEmpty(currentHtml);

    if (currentIsEmpty) {
      // Remove empty current sheet and jump cursor to end of previous sheet (i - 1)
      const remainingPages = synced
        .filter((_, idx) => idx !== activePageIndex)
        .map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
      const targetPrev = remainingPages[prevIdx];
      if (!targetPrev) return false;

      pendingCursorPlacementRef.current = {
        pageIndex: prevIdx,
        mode: 'end',
        scrollIntoView: true,
      };
      setPages(remainingPages);
      setActivePageIndex(prevIdx);
      setBodyHtmlState(targetPrev.bodyHtml || '');
      setPageColor(targetPrev.pageColor || '#FFFFFF');
      setBackgroundGradient(targetPrev.backgroundGradient);
      setBackgroundImageUrl(targetPrev.backgroundImageUrl);
      setBackgroundTransparency(targetPrev.backgroundTransparency ?? 0);
      setTextArtItems(targetPrev.textArtItems || []);
      setDrawingDataUrl(targetPrev.drawingDataUrl);
      setSelectedTextArtId(null);
      setEditingTextArtId(null);
      setEditorSyncCounter((c) => c + 1);
      return true;
    }

    // Current sheet has content: test if it (or its leading block) fits when merged onto sheet i - 1
    const prevHtml = prevPage.bodyHtml || '';
    const prevIsEmpty = isSuratHtmlEffectivelyEmpty(prevHtml);
    const opts = getSuratPaginationOptions();

    if (prevIsEmpty) {
      // Previous sheet is empty: pull all of current sheet into previous sheet and delete current sheet
      const mergedWithMarker = `<span data-surat-caret-anchor="1"></span>${currentHtml}`;
      const remainingPages = synced
        .filter((_, idx) => idx !== activePageIndex)
        .map((p, idx) =>
          idx === prevIdx
            ? { ...p, bodyHtml: currentHtml, pageNumber: idx + 1 }
            : { ...p, pageNumber: idx + 1 }
        );
      const targetPrev = remainingPages[prevIdx];

      pendingCursorPlacementRef.current = {
        pageIndex: prevIdx,
        mode: 'marker',
        scrollIntoView: true,
      };
      setPages(remainingPages);
      setActivePageIndex(prevIdx);
      setBodyHtmlState(mergedWithMarker);
      setPageColor(targetPrev.pageColor || '#FFFFFF');
      setBackgroundGradient(targetPrev.backgroundGradient);
      setBackgroundImageUrl(targetPrev.backgroundImageUrl);
      setBackgroundTransparency(targetPrev.backgroundTransparency ?? 0);
      setTextArtItems(targetPrev.textArtItems || []);
      setDrawingDataUrl(targetPrev.drawingDataUrl);
      setSelectedTextArtId(null);
      setEditingTextArtId(null);
      setEditorSyncCounter((c) => c + 1);
      return true;
    }

    const combinedCleanHtml = `${prevHtml}${currentHtml}`;
    const mergedChunks = splitHtmlIntoA4PageChunks(combinedCleanHtml, opts);
    const injectEndMarkerInHtml = (htmlChunk: string): string => {
      const m = /(<\/(?:p|div|h[1-6]|blockquote|li)>)\s*$/i.exec(htmlChunk);
      if (m) {
        return `${htmlChunk.slice(0, m.index)}<span data-surat-caret-anchor="1"></span>${m[1]}`;
      }
      return `${htmlChunk}<span data-surat-caret-anchor="1"></span>`;
    };
    const stripPlainLen = (h: string) =>
      h.replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/\s+/g, '').length;

    if (mergedChunks.length === 1) {
      // Entire current page fits onto previous page — merge cleanly and remove current page!
      const mergedWithMarker = `${injectEndMarkerInHtml(prevHtml)}${currentHtml}`;
      const remainingPages = synced
        .filter((_, idx) => idx !== activePageIndex)
        .map((p, idx) =>
          idx === prevIdx
            ? { ...p, bodyHtml: combinedCleanHtml, pageNumber: idx + 1 }
            : { ...p, pageNumber: idx + 1 }
        );
      const targetPrev = remainingPages[prevIdx];

      pendingCursorPlacementRef.current = {
        pageIndex: prevIdx,
        mode: 'marker',
        scrollIntoView: true,
      };
      setPages(remainingPages);
      setActivePageIndex(prevIdx);
      setBodyHtmlState(mergedWithMarker);
      setPageColor(targetPrev.pageColor || '#FFFFFF');
      setBackgroundGradient(targetPrev.backgroundGradient);
      setBackgroundImageUrl(targetPrev.backgroundImageUrl);
      setBackgroundTransparency(targetPrev.backgroundTransparency ?? 0);
      setTextArtItems(targetPrev.textArtItems || []);
      setDrawingDataUrl(targetPrev.drawingDataUrl);
      setSelectedTextArtId(null);
      setEditingTextArtId(null);
      setEditorSyncCounter((c) => c + 1);
      return true;
    }

    // If leading block(s) of current page fit onto previous page, pull them up seamlessly
    if (
      mergedChunks.length > 1 &&
      stripPlainLen(mergedChunks[0]) > stripPlainLen(prevHtml)
    ) {
      const pulledPrevHtml = mergedChunks[0];
      const remainderCurHtml = mergedChunks.slice(1).join('');
      const updatedPages = synced.map((p, idx) =>
        idx === prevIdx
          ? { ...p, bodyHtml: pulledPrevHtml }
          : idx === activePageIndex
          ? { ...p, bodyHtml: remainderCurHtml }
          : p
      );
      const targetPrev = updatedPages[prevIdx];

      pendingCursorPlacementRef.current = {
        pageIndex: prevIdx,
        mode: 'end',
        scrollIntoView: true,
      };
      setPages(updatedPages);
      setActivePageIndex(prevIdx);
      setBodyHtmlState(pulledPrevHtml);
      setPageColor(targetPrev.pageColor || '#FFFFFF');
      setBackgroundGradient(targetPrev.backgroundGradient);
      setBackgroundImageUrl(targetPrev.backgroundImageUrl);
      setBackgroundTransparency(targetPrev.backgroundTransparency ?? 0);
      setTextArtItems(targetPrev.textArtItems || []);
      setDrawingDataUrl(targetPrev.drawingDataUrl);
      setSelectedTextArtId(null);
      setEditingTextArtId(null);
      setEditorSyncCounter((c) => c + 1);
      return true;
    }

    // Otherwise, move focus & cursor smoothly to the very end of previous sheet (i - 1)
    pendingCursorPlacementRef.current = {
      pageIndex: prevIdx,
      mode: 'end',
      scrollIntoView: true,
    };
    setPages(synced);
    setActivePageIndex(prevIdx);
    setBodyHtmlState(prevPage.bodyHtml || '');
    setPageColor(prevPage.pageColor || '#FFFFFF');
    setBackgroundGradient(prevPage.backgroundGradient);
    setBackgroundImageUrl(prevPage.backgroundImageUrl);
    setBackgroundTransparency(prevPage.backgroundTransparency ?? 0);
    setTextArtItems(prevPage.textArtItems || []);
    setDrawingDataUrl(prevPage.drawingDataUrl);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    setEditorSyncCounter((c) => c + 1);
    return true;
  };

  // Keep latest handlers accessible to native DOM beforeinput listener (required for Android WebView keyboards)
  const crossPageBackspaceRef = useRef(handleCrossPageBackspace);
  crossPageBackspaceRef.current = handleCrossPageBackspace;
  const liveOverflowCheckRef = useRef(checkAndHandleLiveA4Overflow);
  liveOverflowCheckRef.current = checkAndHandleLiveA4Overflow;

  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;

    const onNativeBeforeInput = (ev: Event) => {
      const inputEv = ev as InputEvent;
      if (inputEv.inputType === 'deleteContentBackward') {
        crossPageBackspaceRef.current(inputEv);
      } else if (
        inputEv.inputType === 'insertParagraph' ||
        inputEv.inputType === 'insertLineBreak'
      ) {
        window.requestAnimationFrame(() => {
          liveOverflowCheckRef.current({ triggeredByEnter: true });
        });
      }
    };

    const onCompStart = () => {
      isSuratComposingRef.current = true;
    };
    const onCompEnd = () => {
      isSuratComposingRef.current = false;
      window.requestAnimationFrame(() => {
        liveOverflowCheckRef.current();
      });
    };

    ed.addEventListener('beforeinput', onNativeBeforeInput);
    ed.addEventListener('compositionstart', onCompStart);
    ed.addEventListener('compositionend', onCompEnd);
    return () => {
      ed.removeEventListener('beforeinput', onNativeBeforeInput);
      ed.removeEventListener('compositionstart', onCompStart);
      ed.removeEventListener('compositionend', onCompEnd);
    };
  }, [activePageIndex, isBlankSheet, workId, editorSyncCounter]);

  // Safety overflow check when typography, margins, paper size, or orientation change
  useEffect(() => {
    if (viewMode === 'draft') return;
    if (isAutoOverflowSplittingRef.current) return;
    const rafId = window.requestAnimationFrame(() => {
      liveOverflowCheckRef.current();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [
    fontSize,
    lineSpacing,
    fontFamily,
    margins.top,
    margins.bottom,
    margins.left,
    margins.right,
    paperSize,
    orientation,
    viewMode,
    activePageIndex,
  ]);

  // Automatically paginate long drafts across all pages into separate A4 sheets
  const handleAutoPaginateA4Sheets = () => {
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    const nextPages: SuratPageItem[] = [];
    const opts = getSuratPaginationOptions();

    for (const p of synced) {
      const subChunks = splitHtmlIntoA4PageChunks(p.bodyHtml || '', opts);
      for (const chunkHtml of subChunks) {
        nextPages.push({
          id: `surat-page-${Date.now()}-${nextPages.length + 1}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          pageNumber: nextPages.length + 1,
          bodyHtml: chunkHtml,
          pageColor: p.pageColor || pageColor || '#FFFFFF',
          backgroundGradient: p.backgroundGradient ?? backgroundGradient,
          backgroundImageUrl: p.backgroundImageUrl ?? backgroundImageUrl,
          backgroundTransparency:
            p.backgroundTransparency ?? backgroundTransparency ?? 0,
        });
      }
    }

    const finalPages =
      nextPages.length > 0
        ? nextPages
        : [
            {
              id: 'surat-page-1',
              pageNumber: 1,
              bodyHtml: currentHtml || '<p></p>',
              pageColor: '#FFFFFF',
            },
          ];

    setPages(finalPages);
    const safeIdx = Math.min(activePageIndex, finalPages.length - 1);
    setActivePageIndex(safeIdx);
    setBodyHtmlState(finalPages[safeIdx].bodyHtml);
    setShowPageNumber(true);
    if (editorRef.current) {
      editorRef.current.innerHTML = finalPages[safeIdx].bodyHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Deraf dokumen telah dibahagikan kepada ${finalPages.length} Helaian Kertas A4 yang berasingan!`
    );
  };

  // Quick generator to test or build multi-page A4 drafts (e.g., 5, 20, or 100 separated A4 sheets)
  const handleGenerateMultiPageA4Draft = (targetSheetCount: number) => {
    pushUndoSnapshot();
    const generated: SuratPageItem[] = Array.from(
      { length: targetSheetCount },
      (_, idx) => ({
        id: `surat-page-${Date.now()}-${idx + 1}`,
        pageNumber: idx + 1,
        bodyHtml: `<p><strong>HELAIAN KERTAS A4 #${
          idx + 1
        } DARIPADA ${targetSheetCount}</strong></p><p>Perenggan 1 (Helaian ${
          idx + 1
        }): Deraf dokumen rasmi ini diasingkan secara automatik mengikut saiz helaian kertas A4 (210mm × 297mm) supaya setiap muka surat dapat dilihat perbezaan sempadannya dengan jelas.</p><p>Perenggan 2 (Helaian ${
          idx + 1
        }): Pengguna boleh menyunting teks, jadual, margin, serta menyemak kedudukan kandungan pada Helaian ${
          idx + 1
        } menggunakan bar skrol menegak di sebelah kanan dan bar skrol mendatar di bahagian bawah ruang kerja.</p>`,
        pageColor: pageColor || '#FFFFFF',
        backgroundGradient,
        backgroundImageUrl,
        backgroundTransparency: backgroundTransparency ?? 0,
      })
    );

    setIsBlankSheet(true);
    setPages(generated);
    setActivePageIndex(0);
    setBodyHtmlState(generated[0].bodyHtml);
    setShowPageNumber(true);
    if (editorRef.current) {
      editorRef.current.innerHTML = generated[0].bodyHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Deraf ${targetSheetCount} Muka Surat telah dijana dan dipisahkan kepada ${targetSheetCount} Helaian Kertas A4 berasingan!`
    );
  };

  const handleDeleteCurrentSuratPage = () => {
    if (pages.length <= 1) {
      showNotice('Dokumen Surat mesti mempunyai sekurang-kurangnya 1 muka surat.');
      return;
    }
    const remaining = pages
      .filter((_, idx) => idx !== activePageIndex)
      .map((p, i) => ({ ...p, pageNumber: i + 1 }));
    const nextIdx = Math.max(0, activePageIndex - 1);
    const target = remaining[nextIdx];
    setPages(remaining);
    setActivePageIndex(nextIdx);
    setBodyHtmlState(target.bodyHtml || '');
    setPageColor(target.pageColor || '#FFFFFF');
    setBackgroundGradient(target.backgroundGradient);
    setBackgroundImageUrl(target.backgroundImageUrl);
    setBackgroundTransparency(target.backgroundTransparency ?? 0);
    setTextArtItems(target.textArtItems || []);
    setDrawingDataUrl(target.drawingDataUrl);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    if (editorRef.current) {
      editorRef.current.innerHTML = target.bodyHtml || '';
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(`Muka surat telah dipadam. Kini pada Muka Surat ${nextIdx + 1}.`);
  };

  const handleAutoFillBackgroundToAllPages = () => {
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    const allFilled = synced.map((p) => ({
      ...p,
      pageColor,
      backgroundGradient,
      backgroundImageUrl,
      backgroundTransparency,
    }));
    setPages(allFilled);
    showNotice(
      `Gambar Latar & Ketelusan (${backgroundTransparency}%) telah di-Auto Fill ke kesemua ${allFilled.length} muka surat!`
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
      const loaded = await loadImageFileToDataUrl(file);
      setBackgroundImageUrl(loaded.dataUrl);
      setBackgroundGradient(undefined);
      showNotice(
        `Gambar latar "${file.name}" dimasukkan pada Muka Surat ${
          activePageIndex + 1
        } sahaja.`
      );
    } catch {
      showNotice('Gagal memuat naik gambar latar.');
    } finally {
      if (bgImageUploadRef.current) bgImageUploadRef.current.value = '';
    }
  };

  const insertImageHtmlIntoSurat = (
    dataUrl: string,
    label: string,
    extraMeta?: { widthPx?: number; heightPx?: number; skipUndo?: boolean }
  ) => {
    if (!extraMeta?.skipUndo) {
      pushUndoSnapshot();
    }
    const escapeHtml = (val: string) =>
      val
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const safeLabel = escapeHtml(label || 'Gambar');
    const widthStyle = extraMeta?.widthPx
      ? `width: ${extraMeta.widthPx}px; max-width: 100%; height: auto;`
      : 'max-width: 100%; height: auto;';
    const imgHtml = `<figure style="margin: 12px 0; text-align: center;"><img src="${dataUrl}" alt="${safeLabel}" style="${widthStyle} object-fit: contain; border: 1px solid #0A0A0A; display: inline-block;" /></figure><p></p>`;
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const nextHtml = `${currentHtml}${imgHtml}`;
    setBodyHtmlState(nextHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    setAttachedImages((prev) => [
      ...prev,
      { id: `surat-img-${Date.now()}-${Math.random()}`, title: label, dataUrl },
    ]);
    setEditorSyncCounter((c) => c + 1);
    window.requestAnimationFrame(() => {
      if (!editorRef.current) return;
      const imgs = editorRef.current.querySelectorAll('img');
      if (imgs.length > 0) {
        const newIdx = imgs.length - 1;
        setSelectedSuratImageIdx(newIdx);
        setSelectedTextArtId(null);
        const rel = getImageRelativeRect(newIdx);
        if (rel) {
          setActiveImageState({
            imageIndex: newIdx,
            mode: 'dialog',
            rect: {
              top: rel.top,
              left: rel.left,
              width: rel.width,
              height: rel.height,
            },
            layerMode: rel.container.dataset.layerMode as 'front' | 'back' | undefined,
            rotateDeg: Number(rel.img.dataset.rotateDeg || '0') || 0,
            scaleDeltaPct: Number(rel.img.dataset.scaleDeltaPct || '0') || 0,
          });
        }
      }
    });
    showNotice(
      `Gambar "${label}" telah disisipkan ke dalam Muka Surat ${
        activePageIndex + 1
      }.`
    );
  };

  const insertShapeHtmlIntoSurat = (dataUrl: string) => {
    pushUndoSnapshot();
    const imgHtml = `<figure style="margin: 8px 0; text-align: center;"><img src="${dataUrl}" alt="Bentuk" data-surat-shape="true" style="max-width: 180px; max-height: 180px; object-fit: contain; display: inline-block;" /></figure><p></p>`;
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const nextHtml = `${currentHtml}${imgHtml}`;
    setBodyHtmlState(nextHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    setAttachedImages((prev) => [
      ...prev,
      { id: `surat-shape-${Date.now()}`, title: 'Bentuk', dataUrl },
    ]);
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Bentuk telah disisipkan ke dalam Muka Surat ${activePageIndex + 1}.`
    );
  };

  const insertTandaHtmlIntoSurat = (
    dataUrl: string,
    label: string,
    hyperlinkUrl?: string
  ) => {
    if (!dataUrl.startsWith('data:image/')) return;
    pushUndoSnapshot();
    const escapeAttr = (val: string) =>
      val
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const safeLabel = escapeAttr(label || 'Tanda');
    const safeHref =
      hyperlinkUrl && isSafeTandaHref(hyperlinkUrl)
        ? escapeAttr(hyperlinkUrl.trim())
        : '';
    const isTel = safeHref.toLowerCase().startsWith('tel:');
    const tandaHtml = safeHref
      ? `<figure style="margin: 10px 0; text-align: center;"><a href="${safeHref}"${
          isTel ? '' : ' target="_blank" rel="noopener noreferrer"'
        } style="display: inline-block; text-decoration: none;"><img src="${dataUrl}" alt="${safeLabel}" style="max-width: 240px; max-height: 76px; object-fit: contain; display: inline-block; border: none;" /></a></figure><p></p>`
      : `<figure style="margin: 10px 0; text-align: left;"><img src="${dataUrl}" alt="${safeLabel}" style="max-width: 220px; max-height: 100px; object-fit: contain; display: inline-block; border: none;" /></figure><p></p>`;
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const nextHtml = `${currentHtml}${tandaHtml}`;
    setBodyHtmlState(nextHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    setAttachedImages((prev) => [
      ...prev,
      { id: `surat-tanda-${Date.now()}`, title: label || 'Tanda', dataUrl },
    ]);
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `${label || 'Tanda'} telah disisipkan ke dalam Muka Surat ${
        activePageIndex + 1
      }.`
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
        const fit = Math.min(1, 320 / natW, 320 / natH);
        const widthPx = Math.max(64, Math.round(natW * fit));
        const heightPx = Math.max(48, Math.round(natH * fit));
        insertImageHtmlIntoSurat(loaded.dataUrl, file.name, {
          widthPx,
          heightPx,
          skipUndo: true,
        });
      }
    } catch {
      showNotice('Gagal memuat naik gambar dari peranti.');
    } finally {
      if (insertDeviceImageRef.current) insertDeviceImageRef.current.value = '';
    }
  };

  // Keep editorRef innerHTML synced & apply deterministic cross-page cursor placement immediately on layout
  useLayoutEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;
    if (ed.innerHTML !== bodyHtmlState) {
      ed.innerHTML = bodyHtmlState;
    }

    const pending = pendingCursorPlacementRef.current;
    if (pending && pending.pageIndex === activePageIndex) {
      pendingCursorPlacementRef.current = null;
      placeCaretInSuratEditor(ed, pending.mode);
      // Strip any transient caret marker from React state after placing the caret
      const cleanHtml = ed.innerHTML;
      if (cleanHtml !== bodyHtmlState) {
        setBodyHtmlState(cleanHtml);
      }
      if (pending.scrollIntoView) {
        const sheetEl = ed.closest(
          '[data-surat-a4-sheet="true"]'
        ) as HTMLElement | null;
        if (sheetEl) {
          sheetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
      // After switching onto page i+1 with prepended content, check if page i+1 itself now overflows
      window.requestAnimationFrame(() => {
        liveOverflowCheckRef.current();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBlankSheet, workId, activePageIndex, editorSyncCounter]);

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
      const syncedPages = getSyncedPages();
      const updatedWork: SavedSuratWork = {
        id: workId,
        type: 'surat',
        title: title.trim() || (isBlankSheet ? 'Surat Tanpa Tajuk' : 'Surat Rasmi Tanpa Tajuk'),
        fileFormat,
        updatedAt: `Auto-Simpan · ${timeStr}`,
        senderName,
        senderAddress,
        recipientTitle,
        recipientAddress,
        dateText,
        salutation,
        subject,
        bodyHtml: bodyHtmlState,
        motto,
        signOffName,
        signOffRole,
        fontFamily,
        fontSize,
        margins,
        orientation,
        lineSpacing,
        showRuler,
        isBlankSheet,
        pageColor,
        backgroundGradient,
        backgroundImageUrl,
        backgroundTransparency,
        headerText,
        footerText,
        showPageNumber,
        pages: syncedPages,
        activePageIndex,
        attachedImages,
        textArtItems,
        drawingDataUrl,
        fontColor,
        fontBgColor,
      };
      onSaveToLaci(updatedWork);
      setLastAutoSaveTime(timeStr);
    }, 350);

    return () => clearTimeout(timer);
  }, [
    workId,
    title,
    fileFormat,
    senderName,
    senderAddress,
    recipientTitle,
    recipientAddress,
    dateText,
    salutation,
    subject,
    bodyHtmlState,
    motto,
    signOffName,
    signOffRole,
    fontFamily,
    fontSize,
    margins,
    orientation,
    lineSpacing,
    showRuler,
    isBlankSheet,
    pageColor,
    backgroundGradient,
    backgroundImageUrl,
    backgroundTransparency,
    headerText,
    footerText,
    showPageNumber,
    pages,
    activePageIndex,
    attachedImages,
    textArtItems,
    drawingDataUrl,
    fontColor,
    fontBgColor,
  ]);

  const showNotice = (_msg: string) => {
    // Floating notice ribbon hidden intentionally for distraction-free editing
  };

  const handleOpenDrawPadModal = () => {
    setShowDrawPadModal(true);
    window.setTimeout(() => {
      const canvas = drawPadCanvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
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
    if (!canvas) {
      setShowDrawPadModal(false);
      return;
    }
    pushUndoSnapshot();
    const url = canvas.toDataURL('image/png');
    setDrawingDataUrl(url);
    setShowDrawPadModal(false);
  };

  const handleFormatCommand = (
    command: 'bold' | 'italic' | 'underline' | 'strikeThrough'
  ) => {
    pushUndoSnapshot();
    const selection = window.getSelection();
    const hasSelectionInEditor =
      selection &&
      selection.rangeCount > 0 &&
      !selection.isCollapsed &&
      editorRef.current &&
      editorRef.current.contains(selection.anchorNode);

    if (hasSelectionInEditor || isBlankSheet) {
      editorRef.current?.focus();
      document.execCommand(command, false);
      if (editorRef.current) {
        setBodyHtmlState(editorRef.current.innerHTML);
      }
    } else {
      if (command === 'bold') setSubjectBold((v) => !v);
      if (command === 'italic') setSubjectItalic((v) => !v);
      if (command === 'underline') setSubjectUnderline((v) => !v);
      if (command === 'strikeThrough') setSubjectStrike((v) => !v);
    }
  };

  const cycleSuratAlign = () => {
    setTextAlign((prev) =>
      prev === 'left'
        ? 'justify'
        : prev === 'justify'
        ? 'center'
        : prev === 'center'
        ? 'right'
        : 'left'
    );
  };

  const handleSuratIndentStep = (deltaPx: number) => {
    const editorEl = editorRef.current;
    if (!editorEl) return;

    let targetRange =
      getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current) ||
      getValidCaretOrRange(editorEl, savedEditorCaretRef.current);

    if (!targetRange) {
      const isEmptySheet =
        editorEl.innerText.replace(/\u200B/g, '').trim().length === 0 &&
        editorEl.querySelectorAll('img, table, svg, hr').length === 0;
      if (!isEmptySheet || deltaPx <= 0) {
        showNotice(
          'Sila letakkan kursor atau pilih (highlight) baris/perenggan terlebih dahulu.'
        );
        return;
      }
      editorEl.focus();
      const emptyRange = document.createRange();
      emptyRange.selectNodeContents(editorEl);
      emptyRange.collapse(true);
      targetRange = emptyRange;
    }

    const beforeHtml = editorEl.innerHTML;
    const preSnap = createCurrentSnapshot();
    const res = applyBlockIndentToSelection(editorEl, targetRange, deltaPx, {
      stepPx: DEFAULT_INDENT_STEP_PX,
      defaultBlockTag: 'p',
    });

    if (res.range) {
      savedEditorCaretRef.current = res.range.cloneRange();
      if (
        !res.range.collapsed &&
        res.range.toString().replace(/\u200B/g, '').length > 0
      ) {
        savedEditorRangeRef.current = res.range.cloneRange();
      } else {
        savedEditorRangeRef.current = null;
      }
    }

    setIndentPx(res.activeIndentPx);

    if (res.applied || editorEl.innerHTML !== beforeHtml) {
      setUndoStack((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.bodyHtmlState === preSnap.bodyHtmlState) {
          return prev;
        }
        return [...prev.slice(-39), preSnap];
      });
      setRedoStack([]);
      setHasActiveEditWork(true);
      activateWritingHomeMode();
      setBodyHtmlState(editorEl.innerHTML);
    }
  };

  const handleSuratRulerIndentChange = (nextPx: number) => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    const targetRange =
      getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current) ||
      getValidCaretOrRange(editorEl, savedEditorCaretRef.current);
    if (!targetRange) return;

    const beforeHtml = editorEl.innerHTML;
    const preSnap = createCurrentSnapshot();
    const res = applyBlockIndentToSelection(editorEl, targetRange, 0, {
      stepPx: DEFAULT_INDENT_STEP_PX,
      defaultBlockTag: 'p',
      absoluteIndentPx: nextPx,
    });

    if (res.range) {
      savedEditorCaretRef.current = res.range.cloneRange();
      if (
        !res.range.collapsed &&
        res.range.toString().replace(/\u200B/g, '').length > 0
      ) {
        savedEditorRangeRef.current = res.range.cloneRange();
      } else {
        savedEditorRangeRef.current = null;
      }
    }

    setIndentPx(res.activeIndentPx);

    if (res.applied || editorEl.innerHTML !== beforeHtml) {
      setUndoStack((prev) => [...prev.slice(-39), preSnap]);
      setRedoStack([]);
      setHasActiveEditWork(true);
      setBodyHtmlState(editorEl.innerHTML);
    }
  };

  const handleSuratEditorKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>
  ) => {
    // 1. Cross-page Backspace (desktop keyboard + fallback when Android sends Backspace keydown)
    if (
      (e.key === 'Backspace' || e.keyCode === 8) &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      if (handleCrossPageBackspace(e)) {
        return;
      }
    }

    // 2. Enter key: trigger immediate live A4 overflow auto-pagination right after newline insertion
    if (
      (e.key === 'Enter' || e.keyCode === 13) &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      window.requestAnimationFrame(() => {
        liveOverflowCheckRef.current({ triggeredByEnter: true });
      });
      return;
    }

    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const sel = window.getSelection();
      const anchorNode = sel?.anchorNode;
      const anchorEl =
        anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (anchorNode as HTMLElement)
          : anchorNode?.parentElement;

      // 3. Table Cell Navigation (Tab / Shift+Tab inside <td> / <th>)
      const currentCell = anchorEl?.closest('td, th') as HTMLTableCellElement | null;
      const parentTable = currentCell?.closest('table') as HTMLTableElement | null;
      if (currentCell && parentTable && editorRef.current?.contains(parentTable)) {
        e.preventDefault();
        const allCells = Array.from(parentTable.querySelectorAll<HTMLTableCellElement>('td, th'));
        const curIdx = allCells.indexOf(currentCell);
        const nextIdx = e.shiftKey ? curIdx - 1 : curIdx + 1;
        if (nextIdx >= 0 && nextIdx < allCells.length) {
          const targetCell = allCells[nextIdx];
          const range = document.createRange();
          range.selectNodeContents(targetCell);
          range.collapse(false);
          sel?.removeAllRanges();
          sel?.addRange(range);
          savedEditorCaretRef.current = range.cloneRange();
          syncActiveTableCellFromDomSelection();
        }
        return;
      }

      // 4. List level indent / outdent or paragraph indent
      e.preventDefault();
      handleSuratIndentStep(
        e.shiftKey ? -DEFAULT_INDENT_STEP_PX : DEFAULT_INDENT_STEP_PX
      );
    }
  };

  // Tukar Huruf (Change Case) & Pautan (Manual HTTP Hyperlink) for highlighted text in Surat
  const handleApplySuratChangeCase = (mode: ChangeCaseMode) => {
    const editorEl = editorRef.current;
    const highlightedRange = getValidNonCollapsedRange(
      editorEl,
      savedEditorRangeRef.current
    );
    if (!editorEl || !highlightedRange) {
      showNotice('Sila pilih (highlight) teks terlebih dahulu untuk menukar huruf.');
      return;
    }
    pushUndoSnapshot();
    const res = applyChangeCaseToDomRange(highlightedRange, mode);
    if (res.applied) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        savedEditorRangeRef.current = sel.getRangeAt(0).cloneRange();
        savedEditorCaretRef.current = sel.getRangeAt(0).cloneRange();
      }
      setBodyHtmlState(editorEl.innerHTML);
      showNotice('Huruf teks yang dipilih berjaya ditukar.');
    }
  };

  const handleOpenSuratPautanDialog = () => {
    const editorEl = editorRef.current;
    const highlightedRange = getValidNonCollapsedRange(
      editorEl,
      savedEditorRangeRef.current
    );
    if (!editorEl || !highlightedRange) {
      showNotice('Sila pilih (highlight) teks terlebih dahulu sebelum menambah pautan.');
      return;
    }
    pautanSavedRangeRef.current = highlightedRange.cloneRange();
    setPautanDialogState({
      open: true,
      selectedText: highlightedRange.toString().trim(),
      initialUrl: getExistingLinkFromRange(highlightedRange),
    });
  };

  const handleConfirmSuratPautan = (url: string) => {
    const editorEl = editorRef.current;
    const targetRange = pautanSavedRangeRef.current || savedEditorRangeRef.current;
    if (!editorEl || !targetRange) {
      setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
      return;
    }
    pushUndoSnapshot();
    const res = applyHyperlinkToDomRange(targetRange, url);
    if (res.applied) {
      setBodyHtmlState(editorEl.innerHTML);
      showNotice(res.finalUrl ? `Pautan dipautkan ke ${res.finalUrl}` : 'Pautan telah dibuang.');
    }
    pautanSavedRangeRef.current = null;
    setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
  };

  // --- FUNGSI LANJUTAN MODUL SURAT (FORMAT HURUF, GAYA, PERENGGAN, SIMBOL, RUJUKAN & SEMAKAN) ---
  const handleStepSuratFontSize = (delta: 1 | -1) => {
    const idx = SURAT_FONT_SIZES.indexOf(fontSize);
    const nextIdx = Math.max(0, Math.min(SURAT_FONT_SIZES.length - 1, (idx === -1 ? 3 : idx) + delta));
    const nextSize = SURAT_FONT_SIZES[nextIdx];
    const editorEl = editorRef.current;
    const highlightedRange = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    if (editorEl && highlightedRange) {
      pushUndoSnapshot();
      const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, {
        fontSize: nextSize,
      });
      if (nextRange) {
        savedEditorRangeRef.current = nextRange;
        savedEditorCaretRef.current = nextRange;
      }
      setBodyHtmlState(editorEl.innerHTML);
      setFontSize(nextSize);
      showNotice(`Saiz fon teks dipilih ditukar kepada ${nextSize}.`);
      return;
    }
    setFontSize(nextSize);
    showNotice(`Saiz fon dokumen ditukar kepada ${nextSize}.`);
  };

  const handleToggleSuperSub = (kind: 'super' | 'sub') => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    const highlightedRange = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    pushUndoSnapshot();
    if (highlightedRange) {
      const parentEl =
        highlightedRange.startContainer.nodeType === Node.ELEMENT_NODE
          ? (highlightedRange.startContainer as HTMLElement)
          : highlightedRange.startContainer.parentElement;
      const isAlready =
        parentEl?.style?.verticalAlign === kind ||
        (kind === 'super' && parentEl?.tagName === 'SUP') ||
        (kind === 'sub' && parentEl?.tagName === 'SUB');
      const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, {
        verticalAlign: isAlready ? '' : kind,
      });
      if (nextRange) {
        savedEditorRangeRef.current = nextRange;
        savedEditorCaretRef.current = nextRange;
      }
      setBodyHtmlState(editorEl.innerHTML);
      showNotice(
        isAlready
          ? 'Teks dikembalikan kepada aras normal.'
          : kind === 'super'
          ? 'Superskrip diterapkan.'
          : 'Subskrip diterapkan.'
      );
      return;
    }
    const caretRange = getValidCaretOrRange(editorEl, savedEditorCaretRef.current);
    if (caretRange) {
      const nextCaret = insertStyledCaretSpan(editorEl, caretRange, {
        verticalAlign: kind,
      });
      if (nextCaret) savedEditorCaretRef.current = nextCaret;
      setBodyHtmlState(editorEl.innerHTML);
      showNotice(
        kind === 'super'
          ? 'Mod Superskrip aktif pada kursor.'
          : 'Mod Subskrip aktif pada kursor.'
      );
    }
  };

  const handleToggleInlineDecor = (
    kind: 'double-underline' | 'word-underline' | 'all-caps' | 'small-caps' | 'hidden'
  ) => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    const highlightedRange = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    if (!highlightedRange) {
      showNotice('Sila pilih (highlight) teks terlebih dahulu untuk menerapkan gaya huruf ini.');
      return;
    }
    pushUndoSnapshot();
    const parentEl =
      highlightedRange.startContainer.nodeType === Node.ELEMENT_NODE
        ? (highlightedRange.startContainer as HTMLElement)
        : highlightedRange.startContainer.parentElement;

    if (kind === 'word-underline') {
      const text = highlightedRange.toString();
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const sp = document.createElement('span');
          sp.style.textDecoration = 'underline';
          sp.textContent = part;
          frag.appendChild(sp);
        }
      });
      highlightedRange.deleteContents();
      highlightedRange.insertNode(frag);
      setBodyHtmlState(editorEl.innerHTML);
      showNotice('Garis bawah perkataan sahaja diterapkan.');
      return;
    }

    let patch: InlineTextStylePatch = {};
    let msg = '';
    if (kind === 'double-underline') {
      const isDouble = parentEl?.style?.textDecorationStyle === 'double';
      patch = isDouble
        ? { textDecoration: 'no-underline', textDecorationStyle: '' }
        : { textDecoration: 'underline', textDecorationStyle: 'double' };
      msg = isDouble ? 'Garis bawah ganda dibuang.' : 'Garis bawah ganda diterapkan.';
    } else if (kind === 'all-caps') {
      const isCaps = parentEl?.style?.textTransform === 'uppercase';
      patch = { textTransform: isCaps ? '' : 'uppercase' };
      msg = isCaps ? 'Huruf Besar Semua dimatikan.' : 'Huruf Besar Semua (All Caps) diterapkan.';
    } else if (kind === 'small-caps') {
      const isSmall = parentEl?.style?.fontVariant === 'small-caps';
      patch = { fontVariant: isSmall ? '' : 'small-caps' };
      msg = isSmall ? 'Small Caps dimatikan.' : 'Small Caps diterapkan.';
    } else if (kind === 'hidden') {
      const isHid = Boolean(parentEl?.closest('[data-surat-hidden="true"]'));
      patch = { hiddenText: !isHid };
      msg = isHid ? 'Teks tersembunyi dipaparkan semula.' : 'Teks ditandakan sebagai tersembunyi.';
    }
    const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, patch);
    if (nextRange) {
      savedEditorRangeRef.current = nextRange;
      savedEditorCaretRef.current = nextRange;
    }
    setBodyHtmlState(editorEl.innerHTML);
    showNotice(msg);
  };

  const handleClearCharFormat = () => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    const highlightedRange = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    pushUndoSnapshot();
    if (highlightedRange) {
      const plain = highlightedRange.toString();
      const textNode = document.createTextNode(plain);
      highlightedRange.deleteContents();
      highlightedRange.insertNode(textNode);
      const nextRange = document.createRange();
      nextRange.selectNodeContents(textNode);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(nextRange);
      savedEditorRangeRef.current = nextRange.cloneRange();
      savedEditorCaretRef.current = nextRange.cloneRange();
      setBodyHtmlState(editorEl.innerHTML);
      showNotice('Format huruf pada teks dipilih telah dipadam.');
      return;
    }
    try {
      editorEl.focus();
      document.execCommand('removeFormat');
      setBodyHtmlState(editorEl.innerHTML);
      showNotice('Format huruf telah ditetapkan semula.');
    } catch {
      showNotice('Sila pilih teks untuk memadam format huruf.');
    }
  };

  const handleCopySuratFormat = (): boolean => {
    const editorEl = editorRef.current;
    const range =
      getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current) ||
      getValidCaretOrRange(editorEl, savedEditorCaretRef.current);
    if (!editorEl || !range) {
      showNotice('Letakkan kursor pada teks sumber dahulu untuk menyalin format.');
      return false;
    }
    const node = range.startContainer;
    const el =
      node.nodeType === Node.ELEMENT_NODE
        ? (node as HTMLElement)
        : node.parentElement || editorEl;
    const cs = window.getComputedStyle(el);
    const patch: InlineTextStylePatch = {
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      color: cs.color,
      backgroundColor:
        cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)'
          ? cs.backgroundColor
          : '',
      fontWeight: cs.fontWeight,
      fontStyle: cs.fontStyle,
      textDecoration: cs.textDecorationLine || 'none',
      textDecorationStyle: el.style.textDecorationStyle || '',
      textTransform: el.style.textTransform || '',
      fontVariant: el.style.fontVariant || '',
    };
    setCopiedSuratFormat(patch);
    showNotice('Format teks disalin! Pilih teks sasaran dan tekan Tampal Format.');
    return true;
  };

  const handlePasteSuratFormat = (): boolean => {
    if (!copiedSuratFormat) {
      showNotice('Tiada format disalin lagi. Gunakan Salin Format dahulu.');
      return false;
    }
    const editorEl = editorRef.current;
    const highlightedRange = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    if (!editorEl || !highlightedRange) {
      showNotice('Sila pilih (highlight) teks sasaran untuk menampal format.');
      return false;
    }
    pushUndoSnapshot();
    const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, copiedSuratFormat);
    if (nextRange) {
      savedEditorRangeRef.current = nextRange;
      savedEditorCaretRef.current = nextRange;
    }
    setBodyHtmlState(editorEl.innerHTML);
    showNotice('Format teks berjaya ditampal!');
    return true;
  };

  const handleApplyFontDialog = (payload: SuratFontDialogApplyPayload) => {
    const matchedFont =
      SURAT_FONT_OPTIONS.find((f) => f.val === payload.fontFamily) ||
      SURAT_FONT_OPTIONS[0];
    const editorEl = editorRef.current;
    const highlightedRange = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    if (editorEl && highlightedRange) {
      pushUndoSnapshot();
      if (payload.wordUnderline) {
        handleToggleInlineDecor('word-underline');
      }
      const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, {
        fontFamily: matchedFont.css,
        fontSize: payload.fontSize,
        color: payload.color,
        fontWeight: payload.bold ? '700' : '400',
        fontStyle: payload.italic ? 'italic' : 'normal',
        textDecoration: [
          payload.underline || payload.doubleUnderline ? 'underline' : '',
          payload.strike ? 'line-through' : '',
        ]
          .filter(Boolean)
          .join(' ') || 'none',
        textDecorationStyle: payload.doubleUnderline ? 'double' : 'solid',
        verticalAlign: payload.superscript ? 'super' : payload.subscript ? 'sub' : '',
        textTransform: payload.allCaps ? 'uppercase' : '',
        fontVariant: payload.smallCaps ? 'small-caps' : '',
        hiddenText: payload.hiddenText,
      });
      if (nextRange) {
        savedEditorRangeRef.current = nextRange;
        savedEditorCaretRef.current = nextRange;
      }
      setBodyHtmlState(editorEl.innerHTML);
      showNotice('Tetapan Dialog Fon diterapkan pada teks dipilih.');
      return;
    }
    setFontFamily(payload.fontFamily);
    setActiveToolbarFont(payload.fontFamily);
    setFontSize(payload.fontSize);
    setFontColor(payload.color);
    setActiveToolbarColor(payload.color);
    setSubjectBold(payload.bold);
    setSubjectItalic(payload.italic);
    setSubjectUnderline(payload.underline || payload.doubleUnderline);
    setSubjectStrike(payload.strike);
    showNotice('Tetapan Dialog Fon diterapkan pada dokumen.');
  };

  const handleApplySuratStyle = (styleKey: 'normal' | 'h1' | 'h2' | 'h3') => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    pushUndoSnapshot();
    const tagMap = { normal: 'P', h1: 'H1', h2: 'H2', h3: 'H3' } as const;
    const tag = tagMap[styleKey];
    const range =
      getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current) ||
      getValidCaretOrRange(editorEl, savedEditorCaretRef.current);

    if (range) {
      let block: HTMLElement | null =
        range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement;
      while (block && block !== editorEl && !['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'LI'].includes(block.tagName)) {
        block = block.parentElement;
      }
      if (block && block !== editorEl && block.parentNode) {
        const replacement = document.createElement(tag);
        if (styleKey !== 'normal') {
          replacement.id = `surat-heading-${Date.now()}-${Math.floor(Math.random() * 999)}`;
        }
        replacement.innerHTML = block.innerHTML || '<br>';
        block.parentNode.replaceChild(replacement, block);
        setBodyHtmlState(editorEl.innerHTML);
        showNotice(`Gaya ${styleKey === 'normal' ? 'Normal' : styleKey.toUpperCase()} diterapkan.`);
        return;
      }
    }
    const labelMap = {
      normal: 'Perenggan Normal baharu...',
      h1: 'Tajuk Utama (Heading 1)',
      h2: 'Subtajuk Bahagian (Heading 2)',
      h3: 'Subtajuk Kecil (Heading 3)',
    };
    const el = document.createElement(tag);
    if (styleKey !== 'normal') {
      el.id = `surat-heading-${Date.now()}`;
    }
    el.textContent = labelMap[styleKey];
    editorEl.appendChild(el);
    setBodyHtmlState(editorEl.innerHTML);
    showNotice(`Blok gaya ${styleKey === 'normal' ? 'Normal' : styleKey.toUpperCase()} ditambah.`);
  };

  const handleHangingIndentStep = (deltaPx: number) => {
    setHangingIndentPx((prev) => {
      const next = Math.max(0, Math.min(120, prev + deltaPx));
      showNotice(
        next > 0
          ? `Inden gantung ditetapkan kepada ${next}px.`
          : 'Inden gantung ditetapkan semula (0px).'
      );
      return next;
    });
  };

  const handleToggleParaSpaceBefore = () => {
    setParaSpaceBeforePx((prev) => {
      const next = prev > 0 ? 0 : 12;
      showNotice(
        next > 0
          ? 'Jarak sebelum perenggan (+12px) diaktifkan.'
          : 'Jarak sebelum perenggan dimatikan (0px).'
      );
      return next;
    });
  };

  const handleClearParaFormat = () => {
    pushUndoSnapshot();
    setTextAlign('left');
    setIndentPx(0);
    setFirstLineIndentPx(0);
    setRightIndentPx(0);
    setHangingIndentPx(0);
    setParaSpaceBeforePx(0);
    setParagraphSpacingPx(0);
    setLineSpacing('1.15');
    if (editorRef.current) {
      editorRef.current
        .querySelectorAll<HTMLElement>('p, div, h1, h2, h3, li')
        .forEach((el) => {
          el.style.removeProperty('margin-left');
          el.style.removeProperty('padding-left');
          el.style.removeProperty('text-indent');
          el.style.removeProperty('text-align');
        });
      setBodyHtmlState(editorRef.current.innerHTML);
    }
    showNotice('Semua format perenggan telah ditetapkan semula kepada piawai.');
  };

  const handleInsertPageBreak = () => {
    handleAddSuratPage();
    showNotice('Hentian halaman baharu (Page Break) telah disisipkan.');
  };

  const handleInsertHtmlAtCaret = (html: string, noticeMsg?: string) => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    pushUndoSnapshot();
    const range =
      getValidCaretOrRange(editorEl, savedEditorCaretRef.current) ||
      (() => {
        const r = document.createRange();
        r.selectNodeContents(editorEl);
        r.collapse(false);
        return r;
      })();

    const temp = document.createElement('div');
    temp.innerHTML = html;
    const frag = document.createDocumentFragment();
    let lastNode: Node | null = null;
    while (temp.firstChild) {
      lastNode = frag.appendChild(temp.firstChild);
    }
    range.deleteContents();
    range.insertNode(frag);
    if (lastNode) {
      const nextCaret = document.createRange();
      nextCaret.setStartAfter(lastNode);
      nextCaret.collapse(true);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(nextCaret);
      savedEditorCaretRef.current = nextCaret.cloneRange();
      savedEditorRangeRef.current = nextCaret.cloneRange();
    }
    setBodyHtmlState(editorEl.innerHTML);
    if (noticeMsg) showNotice(noticeMsg);
  };

  const handleInsertSymbolAtCaret = (symbol: string) => {
    handleInsertHtmlAtCaret(escapeHtmlText(symbol), `Simbol "${symbol}" disisipkan.`);
  };

  const handleInsertAutoDate = () => {
    const formatted = new Date().toLocaleDateString('ms-MY', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    handleInsertHtmlAtCaret(
      `<span data-surat-field="date" style="background:#EEF2FF;padding:0 3px;border-radius:4px;">${escapeHtmlText(formatted)}</span>&nbsp;`,
      `Tarikh automatik (${formatted}) disisipkan.`
    );
  };

  const handleInsertAutoTime = () => {
    const formatted = new Date().toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    handleInsertHtmlAtCaret(
      `<span data-surat-field="time" style="background:#EEF2FF;padding:0 3px;border-radius:4px;">${escapeHtmlText(formatted)}</span>&nbsp;`,
      `Masa automatik (${formatted}) disisipkan.`
    );
  };

  const extractAllDocumentHeadings = () => {
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    const headings: Array<{ level: 1 | 2 | 3; text: string; pageIndex: number }> = [];
    synced.forEach((pg, pageIndex) => {
      const tmp = document.createElement('div');
      tmp.innerHTML = pg.bodyHtml || '';
      tmp.querySelectorAll('h1, h2, h3').forEach((h) => {
        const txt = (h.textContent || '').trim();
        if (txt) {
          const level = h.tagName === 'H1' ? 1 : h.tagName === 'H2' ? 2 : 3;
          headings.push({ level, text: txt, pageIndex });
        }
      });
    });
    return headings;
  };

  const buildTocInnerHtml = () => {
    const headings = extractAllDocumentHeadings();
    if (headings.length === 0) {
      return `<div style="font-weight:800;color:#040D54;font-size:13px;margin-bottom:6px;border-bottom:1px solid #C7D2FE;padding-bottom:4px;">ISI KANDUNGAN</div><div style="font-size:12px;color:#475569;font-style:italic;">Tiada Tajuk 1–3 ditemui. Gunakan Panel Gaya untuk menanda tajuk, kemudian tekan Kemas Kini Medan (F9).</div>`;
    }
    const rows = headings
      .map((h) => {
        const pad = h.level === 1 ? 0 : h.level === 2 ? 16 : 32;
        const weight = h.level === 1 ? '700' : '500';
        return `<div style="display:flex;justify-content:space-between;gap:8px;padding-left:${pad}px;font-weight:${weight};font-size:12px;color:#040D54;margin:3px 0;"><span>${escapeHtmlText(h.text)}</span><span style="font-family:monospace;color:#3B71F6;">${h.pageIndex + 1}</span></div>`;
      })
      .join('');
    return `<div style="font-weight:800;color:#040D54;font-size:13px;margin-bottom:6px;border-bottom:1px solid #C7D2FE;padding-bottom:4px;">ISI KANDUNGAN</div>${rows}`;
  };

  const handleInsertOrUpdateTOC = () => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    pushUndoSnapshot();
    const existingToc = editorEl.querySelector('[data-surat-toc="true"]') as HTMLElement | null;
    if (existingToc) {
      existingToc.innerHTML = buildTocInnerHtml();
      setBodyHtmlState(editorEl.innerHTML);
      showNotice('Isi Kandungan Automatik (TOC) telah dikemas kini.');
      return;
    }
    const tocEl = document.createElement('div');
    tocEl.setAttribute('data-surat-toc', 'true');
    tocEl.setAttribute('contenteditable', 'false');
    tocEl.style.cssText =
      'background:#EEF2FF;border:1px solid #C7D2FE;border-radius:12px;padding:12px 14px;margin:8px 0 14px;';
    tocEl.innerHTML = buildTocInnerHtml();
    editorEl.insertBefore(tocEl, editorEl.firstChild);
    setBodyHtmlState(editorEl.innerHTML);
    showNotice('Isi Kandungan Automatik (TOC) telah dijana berdasarkan Tajuk 1–3.');
  };

  const handleUpdateFields = () => {
    const editorEl = editorRef.current;
    if (!editorEl) return;
    pushUndoSnapshot();
    let updatedCount = 0;
    const nowDate = new Date().toLocaleDateString('ms-MY', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const nowTime = new Date().toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    editorEl.querySelectorAll('[data-surat-field="date"]').forEach((el) => {
      el.textContent = nowDate;
      updatedCount += 1;
    });
    editorEl.querySelectorAll('[data-surat-field="time"]').forEach((el) => {
      el.textContent = nowTime;
      updatedCount += 1;
    });
    const tocEl = editorEl.querySelector('[data-surat-toc="true"]') as HTMLElement | null;
    if (tocEl) {
      tocEl.innerHTML = buildTocInnerHtml();
      updatedCount += 1;
    }
    setBodyHtmlState(editorEl.innerHTML);
    showNotice(
      updatedCount > 0
        ? `${updatedCount} medan automatik & Isi Kandungan telah dikemas kini.`
        : 'Semua medan dokumen adalah terkini.'
    );
  };

  const handleOpenCommentDialog = () => {
    const range = getValidNonCollapsedRange(editorRef.current, savedEditorRangeRef.current);
    setCommentDraftQuote(range ? range.toString().trim().slice(0, 120) : '');
    setIsCommentsOpen(true);
  };

  const handleAddComment = (text: string, quote: string) => {
    const now = new Date().toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setComments((prev) => [
      {
        id: `cmt-${Date.now()}`,
        quote,
        text,
        author: userProfile?.fullName || 'Pengguna',
        createdAt: `Hari ini, ${now}`,
        resolved: false,
      },
      ...prev,
    ]);
    showNotice('Komen baharu telah ditambah pada dokumen.');
  };

  const handleOpenNotePrompt = (kind: 'footnote' | 'endnote') => {
    setNotePromptState({ open: true, kind, draft: '' });
  };

  const handleConfirmInsertNote = () => {
    const trimmed = notePromptState.draft.trim();
    if (!trimmed) {
      setNotePromptState({ open: false, kind: notePromptState.kind, draft: '' });
      return;
    }
    if (notePromptState.kind === 'footnote') {
      const nextNum = footnotes.length + 1;
      setFootnotes((prev) => [
        ...prev,
        { id: `fn-${Date.now()}`, number: nextNum, text: trimmed },
      ]);
      handleInsertHtmlAtCaret(
        `<sup data-surat-footnote="${nextNum}" style="color:#3B71F6;font-weight:800;padding:0 1px;">[${nextNum}]</sup>`,
        `Nota kaki (Footnote) [${nextNum}] telah disisipkan.`
      );
    } else {
      const nextNum = endnotes.length + 1;
      setEndnotes((prev) => [
        ...prev,
        { id: `en-${Date.now()}`, number: nextNum, text: trimmed },
      ]);
      handleInsertHtmlAtCaret(
        `<sup data-surat-endnote="${nextNum}" style="color:#040D54;font-weight:800;padding:0 1px;">[i${nextNum}]</sup>`,
        `Nota hujung (Endnote) [i${nextNum}] telah disisipkan.`
      );
    }
    setNotePromptState({ open: false, kind: notePromptState.kind, draft: '' });
  };

  const handleSpellReplace = (findText: string, replaceText: string) => {
    const editorEl = editorRef.current;
    if (!editorEl || !findText) return;
    pushUndoSnapshot();
    const walker = document.createTreeWalker(editorEl, NodeFilter.SHOW_TEXT, null);
    let node = walker.nextNode();
    let replaced = 0;
    const escapedFind = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = findText.trim() ? new RegExp(escapedFind, 'g') : / {2,}/g;
    while (node) {
      const tn = node as Text;
      if (tn.nodeValue && regex.test(tn.nodeValue)) {
        tn.nodeValue = tn.nodeValue.replace(regex, replaceText);
        replaced += 1;
      }
      node = walker.nextNode();
    }
    setBodyHtmlState(editorEl.innerHTML);
    showNotice(
      replaced > 0
        ? `"${findText.trim() || 'Ruang berganda'}" dibetulkan kepada "${replaceText.trim() || 'satu ruang'}".`
        : 'Tiada padanan aktif pada helaian semasa.'
    );
  };

  const handleInsertThesaurusWord = (word: string) => {
    const editorEl = editorRef.current;
    const highlighted = getValidNonCollapsedRange(editorEl, savedEditorRangeRef.current);
    if (editorEl && highlighted) {
      pushUndoSnapshot();
      highlighted.deleteContents();
      highlighted.insertNode(document.createTextNode(word));
      setBodyHtmlState(editorEl.innerHTML);
      showNotice(`Perkataan diganti dengan sinonim "${word}".`);
      return;
    }
    handleInsertHtmlAtCaret(`${escapeHtmlText(word)} `, `Sinonim "${word}" disisipkan.`);
  };

  const handleCloseSuratDocument = () => {
    const currentWork = buildCurrentWorkObject();
    onSaveToLaci(currentWork);
    handleResetBlankLetter();
    showNotice(`"${currentWork.title}" disimpan ke Laci & dokumen ditutup ke helaian baharu.`);
  };

  const handleEditClipboardAction = async (
    action: 'cut' | 'copy' | 'paste' | 'selectAll'
  ) => {
    const editorEl = editorRef.current;
    if (action === 'selectAll') {
      if (!editorEl) return;
      editorEl.focus();
      const range = document.createRange();
      range.selectNodeContents(editorEl);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      savedEditorRangeRef.current = range.cloneRange();
      showNotice('Semua teks dalam helaian semasa telah dipilih.');
      return;
    }

    if (action === 'cut' || action === 'copy') {
      // 1. Check if a <table> (or table selection mode) is targeted
      if (editorEl) {
        const sel = window.getSelection();
        const liveRange =
          sel && sel.rangeCount > 0 && !sel.isCollapsed
            ? sel.getRangeAt(0)
            : null;
        const isSingleCellTextHighlight = (() => {
          if (!liveRange) return false;
          const n2e = (n: Node) =>
            n.nodeType === Node.ELEMENT_NODE
              ? (n as HTMLElement)
              : n.parentElement;
          const sc = n2e(liveRange.startContainer)?.closest('td, th');
          const ec = n2e(liveRange.endContainer)?.closest('td, th');
          return Boolean(sc && ec && sc === ec && liveRange.toString().length > 0);
        })();

        let targetTableEl: HTMLTableElement | null = null;
        const activeRange = suratTableRangeRef.current;

        if (activeRange && activeRange.isOpen && !isSingleCellTextHighlight) {
          const allTables = Array.from(editorEl.querySelectorAll('table'));
          const tbl = allTables[activeRange.tableIndex] as
            | HTMLTableElement
            | undefined;
          if (tbl) {
            const { grid, totalRows, totalCols } = buildTableOccupancyGrid(tbl);
            const isSubRange =
              (activeRange.maxR > activeRange.minR ||
                activeRange.maxC > activeRange.minC) &&
              !(
                activeRange.minR === 0 &&
                activeRange.maxR >= totalRows - 1 &&
                activeRange.minC === 0 &&
                activeRange.maxC >= totalCols - 1
              );

            if (isSubRange) {
              // Build clean sub-table from selected cell range
              const subTable = document.createElement('table');
              subTable.style.borderCollapse = 'collapse';
              subTable.style.width = '100%';
              const tbody = document.createElement('tbody');
              const selectedCells = new Set<HTMLTableCellElement>();
              for (let r = activeRange.minR; r <= activeRange.maxR; r++) {
                const tr = document.createElement('tr');
                const seenInRow = new Set<HTMLTableCellElement>();
                for (let c = activeRange.minC; c <= activeRange.maxC; c++) {
                  const origCell = grid[r]?.[c]?.cell;
                  if (!origCell || seenInRow.has(origCell)) continue;
                  seenInRow.add(origCell);
                  selectedCells.add(origCell);
                  const clonedCell = origCell.cloneNode(true) as HTMLTableCellElement;
                  clonedCell.removeAttribute('rowspan');
                  clonedCell.removeAttribute('colspan');
                  const cs = window.getComputedStyle(origCell);
                  if (
                    !clonedCell.style.backgroundColor &&
                    cs.backgroundColor &&
                    cs.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
                    cs.backgroundColor !== 'transparent'
                  ) {
                    clonedCell.style.backgroundColor = cs.backgroundColor;
                  }
                  if (!clonedCell.style.border && cs.borderTopWidth) {
                    clonedCell.style.border = `${cs.borderTopWidth} ${cs.borderTopStyle || 'solid'} ${cs.borderTopColor || '#0A0A0A'}`;
                  }
                  tr.appendChild(clonedCell);
                }
                if (tr.cells.length > 0) tbody.appendChild(tr);
              }
              subTable.appendChild(tbody);
              const extracted = extractTableDataFromElement(subTable, 'surat');
              await writePejabatTableClipboard({
                type: 'table',
                html: extracted.html,
                plainText: extracted.plainText,
                tableData: extracted.tableData,
              });
              if (action === 'cut') {
                pushUndoSnapshot();
                selectedCells.forEach((cellEl) => {
                  cellEl.innerHTML = '&nbsp;';
                });
                setBodyHtmlState(editorEl.innerHTML);
                showNotice('Jadual dipotong');
              } else {
                showNotice('Jadual disalin');
              }
              return;
            }
            targetTableEl = tbl;
          }
        }

        if (!targetTableEl && !isSingleCellTextHighlight) {
          targetTableEl = detectSelectedTableInEditor(editorEl, {
            savedRange: savedEditorRangeRef.current || savedEditorCaretRef.current,
          });
        }

        if (targetTableEl) {
          const extracted = extractTableDataFromElement(targetTableEl, 'surat');
          await writePejabatTableClipboard({
            type: 'table',
            html: extracted.html,
            plainText: extracted.plainText,
            tableData: extracted.tableData,
          });
          if (action === 'cut') {
            pushUndoSnapshot();
            targetTableEl.remove();
            suratTableRangeRef.current = null;
            setSuratTableRange(null);
            activeTableCellContextRef.current = null;
            setBodyHtmlState(editorEl.innerHTML);
            showNotice('Jadual dipotong');
          } else {
            showNotice('Jadual disalin');
          }
          return;
        }
      }

      // 2. Normal text Cut / Copy
      const res = await performEditorTextClipboardAction(action, {
        savedRange: savedEditorRangeRef.current,
        fallbackEditableEl: editorEl,
      });
      if (res.ok) {
        if (action === 'cut' && editorEl) {
          setBodyHtmlState(editorEl.innerHTML);
        }
        showNotice(action === 'cut' ? 'Dipotong' : 'Disalin');
        return;
      }
      showNotice('Sila pilih (sorot) teks atau jadual terlebih dahulu.');
      return;
    }

    // Paste with dual-layer structured clipboard (tables & plain text)
    const clip = await readPejabatClipboard();
    const isTablePayload =
      clip.type === 'table' ||
      clip.type === 'cells' ||
      Boolean(clip.html && /<table[\s>]/i.test(clip.html));

    if (isTablePayload && editorEl) {
      const tableHtml =
        (clip.html ? sanitizeTableHtml(clip.html) : '') ||
        (clip.tableData ? buildTableHtmlFromData(clip.tableData) : '');
      if (tableHtml) {
        pushUndoSnapshot();
        const pasteRes = insertTableHtmlIntoActiveEditor(tableHtml, {
          savedRange: savedEditorCaretRef.current || savedEditorRangeRef.current,
          fallbackEditableEl: editorEl,
        });
        if (pasteRes.ok) {
          if (pasteRes.afterRange) {
            savedEditorCaretRef.current = pasteRes.afterRange.cloneRange();
            savedEditorRangeRef.current = pasteRes.afterRange.cloneRange();
          }
          setBodyHtmlState(editorEl.innerHTML);
          showNotice('Jadual ditampal');
          return;
        }
        handleInsertHtmlAtCaret(`${tableHtml}<p><br></p>`, 'Jadual ditampal');
        return;
      }
    }

    if (!clip.text) {
      showNotice(
        clip.blocked ? CLIPBOARD_BLOCKED_TOAST : 'Papan keratan kosong.'
      );
      return;
    }
    const inserted = insertTextIntoActiveEditor(clip.text, {
      savedRange: savedEditorRangeRef.current,
      fallbackEditableEl: editorEl,
    });
    if (inserted) {
      if (editorEl) {
        setBodyHtmlState(editorEl.innerHTML);
      }
      showNotice('Ditampal');
    } else if (editorEl) {
      handleInsertHtmlAtCaret(
        escapeHtmlText(clip.text).replace(/\r?\n/g, '<br>'),
        'Ditampal'
      );
    }
  };

  useOfficeKeyboardShortcuts({
    onNewDeck: () => handleResetBlankLetter(),
    onOpenDeck: () => setIsOpenModalOpen(true),
    onSave: () => setIsSaveFormatDialogOpen(true),
    onSaveAs: () => setIsSaveFormatDialogOpen(true),
    onCloseFile: () => handleCloseSuratDocument(),
    onPrint: () => handlePrintAsPdf(),
    onUndo: () => handleUndoSurat(),
    onRedo: () => handleRedoSurat(),
    onFind: () => {
      closeRibbonMenus();
      setShowCariGantiMenu(true);
    },
    onFindReplace: () => {
      closeRibbonMenus();
      setShowCariGantiMenu(true);
    },
    onGoToPage: () => setIsGoToPageOpen(true),
    onWordCount: () => setIsWordCountOpen(true),
    onPrevPage: () => {
      if (activePageIndex > 0) handleSelectSuratPage(activePageIndex - 1);
    },
    onNextPage: () => {
      if (activePageIndex < pages.length - 1) handleSelectSuratPage(activePageIndex + 1);
    },
    onBold: () => handleFormatCommand('bold'),
    onItalic: () => handleFormatCommand('italic'),
    onUnderline: () => handleFormatCommand('underline'),
    onDoubleUnderline: () => handleToggleInlineDecor('double-underline'),
    onWordUnderline: () => handleToggleInlineDecor('word-underline'),
    onIncreaseFontSize: () => handleStepSuratFontSize(1),
    onDecreaseFontSize: () => handleStepSuratFontSize(-1),
    onSuperscript: () => handleToggleSuperSub('super'),
    onSubscript: () => handleToggleSuperSub('sub'),
    onFontDialog: () => setIsFontDialogOpen(true),
    onAllCaps: () => handleToggleInlineDecor('all-caps'),
    onSmallCaps: () => handleToggleInlineDecor('small-caps'),
    onHiddenText: () => handleToggleInlineDecor('hidden'),
    onClearCharFormat: () => handleClearCharFormat(),
    onCopyFormat: () => handleCopySuratFormat(),
    onPasteFormat: () => handlePasteSuratFormat(),
    onHyperlink: () => handleOpenSuratPautanDialog(),
    onAlignLeft: () => setTextAlign('left'),
    onAlignCenter: () => setTextAlign('center'),
    onAlignRight: () => setTextAlign('right'),
    onAlignJustify: () => setTextAlign('justify'),
    onIndentIncrease: () => handleSuratIndentStep(DEFAULT_INDENT_STEP_PX),
    onIndentDecrease: () => handleSuratIndentStep(-DEFAULT_INDENT_STEP_PX),
    onHangingIndentIncrease: () => handleHangingIndentStep(24),
    onHangingIndentDecrease: () => handleHangingIndentStep(-24),
    onLineSpacing1: () => {
      setLineSpacing('1.0');
      showNotice('Jarak baris ditetapkan kepada 1.0.');
    },
    onLineSpacing15: () => {
      setLineSpacing('1.5');
      showNotice('Jarak baris ditetapkan kepada 1.5.');
    },
    onLineSpacing2: () => {
      setLineSpacing('2.0');
      showNotice('Jarak baris ditetapkan kepada 2.0.');
    },
    onToggleParaSpaceBefore: () => handleToggleParaSpaceBefore(),
    onClearParaFormat: () => handleClearParaFormat(),
    onBulletList: () => handleInsertPenomborList('bullet'),
    onNumberList: () => handleInsertPenomborList('number'),
    onTogglePilcrow: () => setShowPilcrow((v) => !v),
    onPageBreak: () => handleInsertPageBreak(),
    onInsertComment: () => handleOpenCommentDialog(),
    onInsertFootnote: () => handleOpenNotePrompt('footnote'),
    onInsertEndnote: () => handleOpenNotePrompt('endnote'),
    onInsertAutoDate: () => handleInsertAutoDate(),
    onInsertAutoTime: () => handleInsertAutoTime(),
    onInsertSymbolShortcut: (sym) => handleInsertSymbolAtCaret(sym),
    onSpellCheck: () => setSpellModalMode('spell'),
    onThesaurus: () => {
      const sel = getValidNonCollapsedRange(editorRef.current, savedEditorRangeRef.current);
      setThesaurusLookupWord(sel ? sel.toString().trim().split(/\s+/)[0] : '');
      setSpellModalMode('thesaurus');
    },
    onUpdateFields: () => handleUpdateFields(),
    onCycleChangeCase: () => {
      const modes: ChangeCaseMode[] = ['sentence', 'upper', 'lower', 'capitalize', 'toggle'];
      const mode = modes[caseCycleIdxRef.current % modes.length];
      caseCycleIdxRef.current += 1;
      handleApplySuratChangeCase(mode);
    },
  });

  // Selection-scoped Font Family & Font Color for Surat 2.0 (hanya teks yang dipilih / highlight)
  const handleApplySuratFontFamily = (fontVal: SuratFontFamilyId) => {
    const matchedFont =
      SURAT_FONT_OPTIONS.find((f) => f.val === fontVal) ||
      SURAT_FONT_OPTIONS[0];
    const cssFont = matchedFont.css;
    const editorEl = editorRef.current;

    const highlightedRange = getValidNonCollapsedRange(
      editorEl,
      savedEditorRangeRef.current
    );

    if (editorEl && highlightedRange) {
      pushUndoSnapshot();
      const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, {
        fontFamily: cssFont,
      });
      if (nextRange) {
        savedEditorRangeRef.current = nextRange;
        savedEditorCaretRef.current = nextRange;
      }
      setBodyHtmlState(editorEl.innerHTML);
      setActiveToolbarFont(fontVal);
      showNotice(
        `Fon "${matchedFont.label}" diterapkan pada teks yang dipilih sahaja.`
      );
      return;
    }

    const hasExistingBodyText = Boolean(
      editorEl && editorEl.innerText.replace(/\u200B/g, '').trim().length > 0
    );

    if (editorEl && hasExistingBodyText) {
      const caretRange = getValidCaretOrRange(
        editorEl,
        savedEditorCaretRef.current
      );
      if (caretRange) {
        pushUndoSnapshot();
        const nextCaret = insertStyledCaretSpan(editorEl, caretRange, {
          fontFamily: cssFont,
        });
        if (nextCaret) {
          savedEditorCaretRef.current = nextCaret;
        }
        setBodyHtmlState(editorEl.innerHTML);
        setActiveToolbarFont(fontVal);
        showNotice(
          `Fon "${matchedFont.label}" sedia untuk teks baharu pada kursor (teks sedia ada dikekalkan).`
        );
      } else {
        showNotice(
          'Sila pilih (highlight) teks terlebih dahulu untuk menukar fon bahagian tersebut.'
        );
      }
      return;
    }

    // Jika helaian masih kosong sepenuhnya, tetapkan fon lalai
    pushUndoSnapshot();
    setFontFamily(fontVal);
    setActiveToolbarFont(fontVal);
    showNotice(`Fon lalai ditetapkan kepada "${matchedFont.label}".`);
  };

  // Font Color, Font Background Color, and Selective Row/Col Table Fill Color for Surat 2.0
  const handleApplySuratFontColor = (hex: string) => {
    const resolved = hex || '#0A0A0A';
    const editorEl = editorRef.current;
    const highlightedRange = getValidNonCollapsedRange(
      editorEl,
      savedEditorRangeRef.current
    );

    if (editorEl && highlightedRange) {
      pushUndoSnapshot();
      const nextRange = applyInlineStyleToRange(editorEl, highlightedRange, {
        color: resolved,
      });
      if (nextRange) {
        savedEditorRangeRef.current = nextRange;
        savedEditorCaretRef.current = nextRange;
      }
      setBodyHtmlState(editorEl.innerHTML);
      setActiveToolbarColor(resolved);
      showNotice(
        hex
          ? `Warna teks (${hex}) diterapkan pada teks yang dipilih sahaja.`
          : 'Warna teks pilihan ditetapkan semula kepada Hitam (#0A0A0A).'
      );
      return;
    }

    const hasExistingBodyText = Boolean(
      editorEl && editorEl.innerText.replace(/\u200B/g, '').trim().length > 0
    );

    if (editorEl && hasExistingBodyText) {
      const caretRange = getValidCaretOrRange(
        editorEl,
        savedEditorCaretRef.current
      );
      if (caretRange) {
        pushUndoSnapshot();
        const nextCaret = insertStyledCaretSpan(editorEl, caretRange, {
          color: resolved,
        });
        if (nextCaret) {
          savedEditorCaretRef.current = nextCaret;
        }
        setBodyHtmlState(editorEl.innerHTML);
        setActiveToolbarColor(resolved);
        showNotice(
          `Warna teks (${resolved}) sedia untuk teks baharu pada kursor (teks sedia ada dikekalkan).`
        );
      } else {
        showNotice(
          'Sila pilih (highlight) teks terlebih dahulu untuk menukar warna bahagian tersebut.'
        );
      }
      return;
    }

    // Jika helaian masih kosong sepenuhnya, tetapkan warna lalai
    pushUndoSnapshot();
    setFontColor(resolved);
    setActiveToolbarColor(resolved);
    showNotice(
      hex
        ? `Warna teks lalai (${hex}) telah ditetapkan.`
        : 'Warna teks lalai ditetapkan semula kepada Hitam (#0A0A0A).'
    );
  };

  const handleApplySuratFontBgColor = (hex: string) => {
    pushUndoSnapshot();
    setFontBgColor(hex);
    if (editorRef.current) {
      editorRef.current.focus();
      try {
        document.execCommand('styleWithCSS', false, 'true');
      } catch {
        // ignore
      }
      const ok = document.execCommand(
        'hiliteColor',
        false,
        hex || 'transparent'
      );
      if (!ok) {
        document.execCommand('backColor', false, hex || 'transparent');
      }
      setBodyHtmlState(editorRef.current.innerHTML);
    }
    showNotice(
      hex
        ? `Font Background Color (${hex}) telah diterapkan.`
        : 'Font Background Color telah dikosongkan.'
    );
  };

  const handleApplySuratSelectiveFillColor = (
    req: SelectiveFillTargetRequest
  ) => {
    if (!editorRef.current) return;
    pushUndoSnapshot();

    // Ensure at least one table exists in the Surat editor so selective row/column coloring is immediately visible
    let tables = Array.from(editorRef.current.querySelectorAll('table'));
    if (tables.length === 0) {
      const rCount = Math.max(3, Number(tableRowCount) || 3);
      const cCount = Math.max(3, Number(tableColCount) || 3);
      const bodyRows = Array.from({ length: rCount }, () => {
        const cells = Array.from(
          { length: cCount },
          () =>
            `<td style="border: 1px solid #0A0A0A; padding: 6px 10px; height: 28px;"><br></td>`
        ).join('');
        return `<tr>${cells}</tr>`;
      }).join('');
      const defaultTableHtml = `<table style="width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px;"><tbody>${bodyRows}</tbody></table><p></p>`;
      editorRef.current.innerHTML = `${editorRef.current.innerHTML}${defaultTableHtml}`;
      tables = Array.from(editorRef.current.querySelectorAll('table'));
    }

    const colKeyToZeroIdx = (k: string): number => {
      const n = Number(k);
      if (!isNaN(n) && n >= 1) return n - 1;
      return k.toUpperCase().charCodeAt(0) - 65;
    };

    const targetColIndices = new Set(req.colKeys.map(colKeyToZeroIdx));
    const targetRowIndices = new Set(req.rowIndices.map((r) => r - 1));

    tables.forEach((tbl, tIdx) => {
      const allRows = Array.from(tbl.rows);
      if (req.mode === 'cell') {
        const range = suratTableRangeRef.current;
        if (range && range.isOpen && range.tableIndex === tIdx) {
          const { grid } = buildTableOccupancyGrid(tbl as HTMLTableElement);
          for (let r = range.minR; r <= range.maxR; r++) {
            for (let c = range.minC; c <= range.maxC; c++) {
              const s = grid[r]?.[c];
              if (s) {
                s.cell.style.backgroundColor = req.color || '';
                if (req.color) s.cell.style.color = '#0A0A0A';
              }
            }
          }
          return;
        }
        const firstInteractiveRow = allRows[unlockedTableTarget?.rowIndex ?? 0] || allRows[0];
        const targetCell =
          (firstInteractiveRow?.cells[
            unlockedTableTarget?.colIndex ?? 0
          ] as HTMLElement | undefined) ||
          (allRows[0]?.cells[0] as HTMLElement | undefined);
        if (targetCell) {
          targetCell.style.backgroundColor = req.color || '';
          if (req.color) targetCell.style.color = '#0A0A0A';
        }
      } else if (req.mode === 'rows') {
        allRows.forEach((tr, rZeroIdx) => {
          if (req.allRows || targetRowIndices.has(rZeroIdx)) {
            tr.style.backgroundColor = req.color || '';
            Array.from(tr.cells).forEach((cell) => {
              const el = cell as HTMLElement;
              el.style.backgroundColor = req.color || '';
              if (req.color) el.style.color = '#0A0A0A';
            });
          }
        });
      } else if (req.mode === 'cols') {
        allRows.forEach((tr) => {
          Array.from(tr.cells).forEach((cell, cZeroIdx) => {
            if (req.allCols || targetColIndices.has(cZeroIdx)) {
              const el = cell as HTMLElement;
              el.style.backgroundColor = req.color || '';
              if (req.color) el.style.color = '#0A0A0A';
            }
          });
        });
      }
    });

    setBodyHtmlState(editorRef.current.innerHTML);
    showNotice(
      req.color
        ? `Fill Color (${req.color}) diterapkan pada ${
            req.mode === 'rows'
              ? req.allRows
                ? 'keseluruhan baris jadual'
                : `${req.rowIndices.length} baris terpilih`
              : req.mode === 'cols'
              ? req.allCols
                ? 'keseluruhan lajur jadual'
                : `${req.colKeys.length} lajur terpilih`
              : 'sel jadual semasa'
          }.`
        : 'Fill Color pada baris/lajur jadual telah dikosongkan.'
    );
  };

  const resolveSuratTargetTableAndBounds = () => {
    if (!editorRef.current) return null;
    let tables = Array.from(editorRef.current.querySelectorAll('table'));
    if (tables.length === 0) {
      const rCount = Math.max(3, Number(tableRowCount) || 3);
      const cCount = Math.max(3, Number(tableColCount) || 3);
      const bodyRows = Array.from({ length: rCount }, () => {
        const cells = Array.from(
          { length: cCount },
          () =>
            `<td style="border: 1px solid #0A0A0A; padding: 6px 10px; height: 28px;"><br></td>`
        ).join('');
        return `<tr>${cells}</tr>`;
      }).join('');
      const defaultTableHtml = `<table style="width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px;"><tbody>${bodyRows}</tbody></table><p></p>`;
      editorRef.current.innerHTML = `${editorRef.current.innerHTML}${defaultTableHtml}`;
      tables = Array.from(editorRef.current.querySelectorAll('table'));
    }

    const range = suratTableRangeRef.current;
    const ctx = activeTableCellContextRef.current;
    const tableIdx =
      range && tables[range.tableIndex]
        ? range.tableIndex
        : ctx && tables[ctx.tableIndex]
        ? ctx.tableIndex
        : 0;
    const tbl = tables[tableIdx] as HTMLTableElement | undefined;
    if (!tbl) return null;

    const { grid, totalRows, totalCols } = buildTableOccupancyGrid(tbl);
    const useSelection = suratGarisScope === 'selection';

    let minR = 0;
    let maxR = Math.max(0, totalRows - 1);
    let minC = 0;
    let maxC = Math.max(0, totalCols - 1);

    if (useSelection) {
      if (range && range.isOpen && range.tableIndex === tableIdx) {
        minR = range.minR;
        maxR = range.maxR;
        minC = range.minC;
        maxC = range.maxC;
      } else if (unlockedTableTarget && unlockedTableTarget.tableIndex === tableIdx) {
        minR = maxR = unlockedTableTarget.rowIndex;
        minC = maxC = unlockedTableTarget.colIndex;
      } else if (ctx && ctx.tableIndex === tableIdx) {
        minR = ctx.minR;
        maxR = ctx.maxR;
        minC = ctx.minC;
        maxC = ctx.maxC;
      }
    }

    return { tbl, grid, minR, maxR, minC, maxC, tableIdx };
  };

  const handleApplySuratGarisSelBorder = (
    preset: GarisSelBorderPreset,
    opts?: { color: string; width: GarisSelLineWidth; style: GarisSelLineStyle }
  ) => {
    const resolved = resolveSuratTargetTableAndBounds();
    if (!resolved || !editorRef.current) return;
    pushUndoSnapshot();

    const { grid, minR, maxR, minC, maxC, tableIdx } = resolved;
    const color = opts?.color || suratBorderColor || '#0A0A0A';
    const rawW = opts?.width ?? suratBorderWidth;
    const style = opts?.style ?? suratBorderStyle;
    const effW = style === 'double' ? Math.max(3, rawW) : rawW;
    const borderCss = `${effW}px ${style} ${color}`;

    const multiRows = maxR > minR;
    const multiCols = maxC > minC;
    const visited = new Set<HTMLTableCellElement>();

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const slot = grid[r]?.[c];
        if (!slot) continue;
        const el = slot.cell as HTMLElement;
        const cMinR = slot.anchorR;
        const cMaxR = slot.anchorR + slot.rowSpan - 1;
        const cMinC = slot.anchorC;
        const cMaxC = slot.anchorC + slot.colSpan - 1;

        if (preset === 'none') {
          if (!visited.has(slot.cell)) {
            el.style.borderTop = 'none';
            el.style.borderRight = 'none';
            el.style.borderBottom = 'none';
            el.style.borderLeft = 'none';
          }
        } else if (preset === 'all') {
          if (!visited.has(slot.cell)) {
            el.style.borderTop = borderCss;
            el.style.borderRight = borderCss;
            el.style.borderBottom = borderCss;
            el.style.borderLeft = borderCss;
          }
        } else if (preset === 'outer') {
          if (cMinR === minR) el.style.borderTop = borderCss;
          if (cMaxR === maxR) el.style.borderBottom = borderCss;
          if (cMinC === minC) el.style.borderLeft = borderCss;
          if (cMaxC === maxC) el.style.borderRight = borderCss;
        } else if (preset === 'top') {
          if (cMinR === minR) el.style.borderTop = borderCss;
        } else if (preset === 'bottom') {
          if (cMaxR === maxR) el.style.borderBottom = borderCss;
        } else if (preset === 'left') {
          if (cMinC === minC) el.style.borderLeft = borderCss;
        } else if (preset === 'right') {
          if (cMaxC === maxC) el.style.borderRight = borderCss;
        } else if (preset === 'insideHorizontal') {
          if (multiRows) {
            if (cMaxR < maxR) el.style.borderBottom = borderCss;
            if (cMinR > minR) el.style.borderTop = borderCss;
          } else {
            el.style.borderBottom = borderCss;
          }
        } else if (preset === 'insideVertical') {
          if (multiCols) {
            if (cMaxC < maxC) el.style.borderRight = borderCss;
            if (cMinC > minC) el.style.borderLeft = borderCss;
          } else {
            el.style.borderRight = borderCss;
          }
        }
        visited.add(slot.cell);
      }
    }

    setBodyHtmlState(editorRef.current.innerHTML);
    showNotice(
      `Garis Sel (${preset}) diterapkan pada Jadual #${tableIdx + 1}.`
    );
  };

  const handleApplySuratGarisSelFillColor = (hex: string) => {
    const resolved = resolveSuratTargetTableAndBounds();
    if (!resolved || !editorRef.current) return;
    pushUndoSnapshot();

    const { grid, minR, maxR, minC, maxC, tableIdx } = resolved;
    const visited = new Set<HTMLTableCellElement>();

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const slot = grid[r]?.[c];
        if (!slot || visited.has(slot.cell)) continue;
        visited.add(slot.cell);
        const el = slot.cell as HTMLElement;
        el.style.backgroundColor = hex || '';
        if (hex) {
          el.style.color = '#0A0A0A';
        }
      }
    }

    setSuratCellFillColor(hex);
    setBodyHtmlState(editorRef.current.innerHTML);
    showNotice(
      hex
        ? `Warna Isian Sel (${hex}) diterapkan pada Jadual #${tableIdx + 1}.`
        : `Warna Isian Sel pada Jadual #${tableIdx + 1} dikosongkan.`
    );
  };

  const handleLoadTemplate = (tpl: FormalLetterTemplate) => {
    pushUndoSnapshot();
    setIsBlankSheet(false);
    setTitle(tpl.title);
    setRecipientTitle(tpl.recipientTitle);
    setRecipientAddress(tpl.recipientAddress);
    setSalutation(tpl.salutation);
    setSubject(tpl.subject);
    setMotto(tpl.motto);
    setBodyHtmlState(tpl.bodyHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = tpl.bodyHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(`Templat "${tpl.label}" dimuatkan & disimpan secara automatik.`);
  };

  const handleFillFromProfile = () => {
    pushUndoSnapshot();
    setIsBlankSheet(false);
    setSenderName(userProfile.fullName);
    setSenderAddress(userProfile.address.replace(/,\s*/g, ',\n'));
    setSignOffName(userProfile.fullName.toUpperCase());
    setSignOffRole(`${userProfile.roleTitle} (${userProfile.organization})`);
    setMotto(userProfile.defaultMotto || 'BERKHIDMAT UNTUK NEGARA');
    setEditorSyncCounter((c) => c + 1);
    showNotice('Alamat pengirim telah diisi daripada Profil.');
  };

  // Start 100% from scratch when clicking "Fail > Baru" (Spotless blank white A4 page, no leftover images/TextArt/drawings/pages/comments/history)
  const handleResetBlankLetter = () => {
    const newId = `surat-${Date.now()}`;
    const defaultMargins: PageMargins = { ...DEFAULT_SURAT_MARGINS };
    const blankPage: SuratPageItem = {
      id: `surat-page-${Date.now()}`,
      pageNumber: 1,
      bodyHtml: '',
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      textArtItems: [],
      drawingDataUrl: undefined,
    };

    // 1. Objek Terapung, Media & Pilihan Aktif
    setAttachedImages([]);
    setTextArtItems([]);
    setDrawingDataUrl(undefined);
    setSelectedTextArtId(null);
    setEditingTextArtId(null);
    setSelectedSuratImageIdx(null);
    setUnlockedTableTarget(null);
    setFocusRibbonMode(null);

    // 2. Kandungan, Latar, Halaman, Komen & Nota
    setWorkId(newId);
    setHasActiveEditWork(false);
    setIsBlankSheet(true);
    setTitle('');
    setFileFormat('docx');
    setSenderName('');
    setSenderAddress('');
    setRecipientTitle('');
    setRecipientAddress('');
    setDateText('');
    setSalutation('');
    setSubject('');
    setBodyHtmlState('');
    setMotto('');
    setSignOffName('');
    setSignOffRole('');
    setTextAlign('left');
    setIndentPx(0);
    setFirstLineIndentPx(0);
    setRightIndentPx(0);
    setHangingIndentPx(0);
    setParaSpaceBeforePx(0);
    setLetterSpacingPx(0);
    setParagraphSpacingPx(0);
    setColumnCount(1);
    setPaperSize('a4');
    setMargins(defaultMargins);
    setOrientation('portrait');
    setLineSpacing('1.5');
    setShowRuler(false);
    setShowPilcrow(false);
    setIsSplitView(false);
    setViewMode('print');
    setPageColor('#FFFFFF');
    setBackgroundGradient(undefined);
    setBackgroundImageUrl(undefined);
    setBackgroundTransparency(0);
    setHeaderText('');
    setFooterText('');
    setShowHeaderInput(false);
    setShowFooterInput(false);
    setShowPageNumber(false);
    setFontColor('#0A0A0A');
    setFontBgColor('');
    setPages([blankPage]);
    setActivePageIndex(0);
    setComments([]);
    setFootnotes([]);
    setEndnotes([]);
    setIsCommentsOpen(false);
    setCommentDraftQuote('');

    // 3. Sejarah Undo/Redo & Format Painter / Carian
    setUndoStack([]);
    setRedoStack([]);
    setCopiedSuratFormat(null);
    setFindQuery('');
    setReplaceQuery('');

    if (editorRef.current) {
      editorRef.current.innerHTML = '';
    }
    setEditorSyncCounter((c) => c + 1);

    const blankSurat: SavedSuratWork = {
      id: newId,
      type: 'surat',
      title: 'Surat Tanpa Tajuk',
      fileFormat: 'docx',
      updatedAt: 'Baru dicipta',
      senderName: '',
      senderAddress: '',
      recipientTitle: '',
      recipientAddress: '',
      dateText: '',
      salutation: '',
      subject: '',
      bodyHtml: '',
      motto: '',
      signOffName: '',
      signOffRole: '',
      fontFamily,
      fontSize,
      paperSize: 'a4',
      columnCount: 1,
      margins: defaultMargins,
      orientation: 'portrait',
      lineSpacing: '1.5',
      showRuler: false,
      isBlankSheet: true,
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      headerText: '',
      footerText: '',
      showPageNumber: false,
      attachedImages: [],
      textArtItems: [],
      drawingDataUrl: undefined,
      pages: [blankPage],
      activePageIndex: 0,
      comments: [],
      footnotes: [],
      endnotes: [],
      fontColor: '#0A0A0A',
      fontBgColor: '',
    };
    onSaveToLaci(blankSurat);
    showNotice(
      'Helaian kosong Surat 2.0 disediakan tanpa sebarang templat. Anda boleh terus menaip pada kertas kosong.'
    );
  };

  const handleInsertParagraph = () => {
    pushUndoSnapshot();
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const nextHtml = `${currentHtml}<p>Taip perenggan baharu di sini...</p>`;
    setBodyHtmlState(nextHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    setEditorSyncCounter((c) => c + 1);
  };

  // Insert an editable empty, colorless HTML table with custom Rows and Columns into the Surat body
  const handleInsertCustomTable = () => {
    pushUndoSnapshot();
    const rCount = Math.max(1, Math.min(25, Number(tableRowCount) || 3));
    const cCount = Math.max(1, Math.min(10, Number(tableColCount) || 3));

    const bodyRows = Array.from({ length: rCount }, () => {
      const cells = Array.from(
        { length: cCount },
        () =>
          `<td style="border: 1px solid #0A0A0A; padding: 6px 10px; height: 28px;"><br></td>`
      ).join('');
      return `<tr>${cells}</tr>`;
    }).join('');

    const tableHtml = `<table style="width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px;"><tbody>${bodyRows}</tbody></table><p></p>`;

    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const nextHtml = `${currentHtml}${tableHtml}`;
    setBodyHtmlState(nextHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Jadual kosong (${rCount} Baris × ${cCount} Lajur) telah disisipkan ke dalam kandungan surat.`
    );
  };

  const buildCurrentWorkObject = (
    overrideFormat?: 'docx' | 'doc' | 'odt' | 'pdf' | 'pages' | 'txt'
  ): SavedSuratWork => {
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    return {
      id: workId,
      type: 'surat',
      title: title.trim() || (isBlankSheet ? 'Surat Tanpa Tajuk' : 'Surat Rasmi Tanpa Tajuk'),
      fileFormat: overrideFormat || fileFormat,
      updatedAt: `09 Nov 2026 · ${lastAutoSaveTime}`,
      senderName,
      senderAddress,
      recipientTitle,
      recipientAddress,
      dateText,
      salutation,
      subject,
      bodyHtml: currentHtml,
      motto,
      signOffName,
      signOffRole,
      fontFamily,
      fontSize,
      margins,
      orientation,
      lineSpacing,
      paperSize,
      columnCount,
      comments,
      footnotes,
      endnotes,
      showRuler,
      isBlankSheet,
      pageColor,
      backgroundGradient,
      backgroundImageUrl,
      backgroundTransparency,
      headerText,
      footerText,
      showPageNumber,
      pages: getSyncedPages(currentHtml),
      activePageIndex,
      attachedImages,
      textArtItems,
      drawingDataUrl,
      fontColor,
      fontBgColor,
    };
  };

  const handleSaveAsDocx = async (ext: 'docx' | 'doc') => {
    setFileFormat(ext);
    const currentWork = buildCurrentWorkObject(ext);
    onSaveToLaci(currentWork);
    await downloadSuratAsDocx(currentWork, ext);
    showNotice(
      `Fail "${currentWork.title}.${ext}" telah dimuat turun dan disimpan dalam Laci Local Storage.`
    );
  };

  const handlePrintAsPdf = () => {
    setRibbonTab(null);
    setFileSubMenu(null);
    setPrintModalMode('pdf-size-picker');
  };

  const handleOpenPratonton = () => {
    setRibbonTab(null);
    setFileSubMenu(null);
    setPrintModalMode('preview');
  };

  const handleConfirmSavePdfWithSize = (
    paperSize: PaperSizeFormat,
    chosenOrientation: 'portrait' | 'landscape'
  ) => {
    const currentWork = buildCurrentWorkObject();
    exportSuratToPdf(currentWork, paperSize, chosenOrientation);
    showNotice(
      `Dokumen PDF "${currentWork.title}_${paperSize.toUpperCase()}.pdf" (${paperSize.toUpperCase()} · ${
        chosenOrientation === 'portrait' ? 'Potret' : 'Landskap'
      }) berjaya dijana dan disimpan!`
    );
  };

  const handleUploadWordFile = async (file: File) => {
    const check = validatePejabatFileForContext(file, 'surat');
    if (!check.valid) {
      showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    pushUndoSnapshot();
    const ext = check.ext;
    const isExtendedFormat =
      ext === 'odt' || ext === 'pdf' || ext === 'pages';

    let resolvedTitle = '';
    let resolvedSubject = '';
    let resolvedBodyHtml = '';
    let resolvedFormat: 'docx' | 'doc' | 'odt' | 'pdf' | 'pages' | 'txt' = 'docx';
    let ocrNote = '';

    let explicitPagesHtml: string[] | null = null;
    let resolvedMargins: PageMargins | undefined;
    let resolvedOrientation: 'portrait' | 'landscape' | undefined;

    if (ext === 'txt' || ext === 'md') {
      const textContent = await file.text();
      const esc = (raw: string) =>
        raw
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      resolvedTitle = file.name.replace(/\.[^/.]+$/, '') || 'Surat Diimport';
      resolvedSubject = '';
      resolvedBodyHtml =
        textContent
          .replace(/\r\n?/g, '\n')
          .split('\n')
          .map((line) =>
            line.trim().length > 0 ? `<p>${esc(line)}</p>` : '<p><br/></p>'
          )
          .join('') || '<p></p>';
      resolvedFormat = 'txt';
    } else if (ext === 'html' || ext === 'htm') {
      const rawHtml = await file.text();
      const bodyMatch = rawHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      const bodyInner = (bodyMatch ? bodyMatch[1] : rawHtml)
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      resolvedTitle = file.name.replace(/\.[^/.]+$/, '') || 'Surat Diimport';
      resolvedSubject = '';
      resolvedBodyHtml = bodyInner.trim() || '<p></p>';
      resolvedFormat = 'docx';
    } else if (isExtendedFormat) {
      const extParsed = await parseExtendedSuratFile(file);
      resolvedTitle = extParsed.title;
      resolvedSubject = extParsed.subject;
      resolvedBodyHtml = extParsed.bodyHtml;
      resolvedFormat = extParsed.format;
      if (extParsed.pagesHtml && extParsed.pagesHtml.length > 0) {
        explicitPagesHtml = extParsed.pagesHtml;
      }
      ocrNote = extParsed.ocrSummary ? ` (${extParsed.ocrSummary})` : '';
    } else {
      const parsed = await parseWordFileToSurat(file);
      resolvedTitle = parsed.title;
      resolvedSubject = parsed.subject || '';
      resolvedBodyHtml = parsed.bodyHtml || '';
      resolvedFormat = parsed.format;
      resolvedMargins = parsed.margins;
      resolvedOrientation = parsed.orientation;
    }

    const nextMargins = resolvedMargins ? { ...resolvedMargins } : { ...margins };
    const nextOrientation = resolvedOrientation || orientation;

    const newId = `surat-${Date.now()}`;
    const importPagOpts = {
      paperWidthMm: nextOrientation === 'landscape' ? 297 : 210,
      paperHeightMm: nextOrientation === 'landscape' ? 210 : 297,
      marginTopMm: nextMargins.top,
      marginBottomMm: nextMargins.bottom,
      marginLeftMm: nextMargins.left,
      marginRightMm: nextMargins.right,
      fontFamilyCss: activeFontCss,
      fontSize: fontSize || '12pt',
      lineHeight:
        lineSpacing === '1.0'
          ? '1.25'
          : lineSpacing === '1.15'
          ? '1.375'
          : lineSpacing === '2.0'
          ? '2'
          : '1.625',
    };
    const rawChunks =
      explicitPagesHtml && explicitPagesHtml.length > 0
        ? explicitPagesHtml.flatMap((pgHtml) =>
            splitHtmlIntoA4PageChunks(pgHtml || '<p></p>', importPagOpts)
          )
        : splitHtmlIntoA4PageChunks(resolvedBodyHtml || '<p></p>', importPagOpts);
    const pageChunks =
      Array.isArray(rawChunks) && rawChunks.length > 0
        ? rawChunks
        : [resolvedBodyHtml || '<p></p>'];
    const separatedPages: SuratPageItem[] = pageChunks.map((chunkHtml, idx) => ({
      id: `surat-page-${Date.now()}-${idx + 1}`,
      pageNumber: idx + 1,
      bodyHtml: chunkHtml || '<p></p>',
      pageColor: '#FFFFFF',
      backgroundTransparency: 0,
    }));

    const importedWork: SavedSuratWork = {
      id: newId,
      type: 'surat',
      title: resolvedTitle,
      fileFormat: resolvedFormat,
      updatedAt: '09 Nov 2026 · Diimport',
      senderName: '',
      senderAddress: '',
      recipientTitle: '',
      recipientAddress: '',
      dateText: '',
      salutation: '',
      subject: resolvedSubject,
      bodyHtml: separatedPages[0]?.bodyHtml || resolvedBodyHtml,
      motto: '',
      signOffName: '',
      signOffRole: '',
      fontFamily,
      fontSize,
      margins: nextMargins,
      orientation: nextOrientation,
      lineSpacing,
      showRuler: false,
      isBlankSheet: true,
      showPageNumber: false,
      pages: separatedPages,
      activePageIndex: 0,
    };
    setWorkId(newId);
    setIsBlankSheet(true);
    setMargins(nextMargins);
    setOrientation(nextOrientation);
    setTextAlign('left');
    setTitle(importedWork.title);
    setFileFormat(importedWork.fileFormat || 'docx');
    setSenderName('');
    setSenderAddress('');
    setRecipientTitle('');
    setRecipientAddress('');
    setDateText('');
    setSalutation('');
    setSubject(resolvedSubject);
    setMotto('');
    setSignOffName('');
    setSignOffRole('');
    setPages(separatedPages);
    setActivePageIndex(0);
    setShowPageNumber(false);
    setBodyHtmlState(separatedPages[0]?.bodyHtml || '');
    if (editorRef.current) {
      editorRef.current.innerHTML = separatedPages[0]?.bodyHtml || '';
    }
    setEditorSyncCounter((c) => c + 1);
    onSaveToLaci(importedWork);
    showNotice(
      `Fail "${file.name}" dibuka${ocrNote} dan dibahagikan kepada ${separatedPages.length} Helaian Kertas A4 berasingan.`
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
        const check = validatePejabatFileForContext(f, 'surat');
        if (!check.valid) {
          showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
          notifyUnsupportedPejabatFile(f.name);
          continue;
        }
        try {
          await handleUploadWordFile(f);
        } catch {
          showNotice(`Gagal membuka fail "${f.name}" dari peranti.`);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDeviceFiles]);

  // Penombor (Bullets & Numbering) handler in Tab Insert
  const handleInsertPenomborList = (
    listType: 'bullet' | 'number' | 'alpha' | 'roman'
  ) => {
    pushUndoSnapshot();
    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;

    let listHtml = '';
    if (listType === 'bullet') {
      listHtml = `<ul style="list-style-type: disc; padding-left: 24px; margin: 8px 0;"><li>Perkara utama pertama</li><li>Perkara utama kedua</li><li>Perkara utama ketiga</li></ul><p></p>`;
    } else if (listType === 'number') {
      listHtml = `<ol style="list-style-type: decimal; padding-left: 24px; margin: 8px 0;"><li>Butiran nombor pertama</li><li>Butiran nombor kedua</li><li>Butiran nombor ketiga</li></ol><p></p>`;
    } else if (listType === 'alpha') {
      listHtml = `<ol style="list-style-type: lower-alpha; padding-left: 24px; margin: 8px 0;"><li>Sub-perkara (a)</li><li>Sub-perkara (b)</li><li>Sub-perkara (c)</li></ol><p></p>`;
    } else {
      listHtml = `<ol style="list-style-type: lower-roman; padding-left: 24px; margin: 8px 0;"><li>Fasal (i)</li><li>Fasal (ii)</li><li>Fasal (iii)</li></ol><p></p>`;
    }

    const nextHtml = `${currentHtml}${listHtml}`;
    setBodyHtmlState(nextHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Senarai Penombor (${
        listType === 'bullet'
          ? 'Bullet •'
          : listType === 'number'
          ? 'Nombor 1. 2. 3.'
          : listType === 'alpha'
          ? 'Huruf a. b. c.'
          : 'Roman i. ii. iii.'
      }) telah disisipkan ke dalam surat.`
    );
  };

  // TextArt Studio (Kotak Teks) handler in Tab Insert
  const handleApplyTextArtPreset = (presetId: string) => {
    pushUndoSnapshot();
    const offset = (textArtItems.length % 4) * 24;
    const isVerticalPreset =
      presetId === 'r1c6' || presetId === 'r2c6' || presetId === 'r3c6';
    const newItem: SuratTextArtItem = {
      id: `surat-ta-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      presetId,
      text: 'Tajuk Anda',
      xPx: isVerticalPreset ? 280 + offset : 200 + offset,
      yPx: 140 + offset,
      widthPx: isVerticalPreset ? 130 : 320,
      heightPx: isVerticalPreset ? 220 : 112,
      rotation: 0,
    };
    setTextArtItems((prev) => [...prev, newItem]);
    setSelectedTextArtId(newItem.id);
    setEditingTextArtId(newItem.id);
    setIsTextArtModalOpen(false);
    closeRibbonMenus();
    showNotice('TextArt dimasukkan ke halaman surat.');
  };

  // Cari Ganti (Find & Replace) handler in Tab Insert
  const handleSuratFindAndReplace = (mode: 'first' | 'all') => {
    const query = findQuery.trim();
    if (!query) {
      showNotice('Sila taip perkataan untuk dicari dalam ruangan Cari.');
      return;
    }
    pushUndoSnapshot();

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, mode === 'all' ? 'gi' : 'i');

    const currentHtml = editorRef.current
      ? editorRef.current.innerHTML
      : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);

    let matchCount = 0;
    const replaceInHtmlTextNodes = (html: string): string => {
      const container = document.createElement('div');
      container.innerHTML = html;
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const textNodes: Text[] = [];
      let n: Node | null;
      while ((n = walker.nextNode())) {
        textNodes.push(n as Text);
      }
      for (const tNode of textNodes) {
        if (mode === 'first' && matchCount >= 1) break;
        const val = tNode.nodeValue || '';
        const matches = val.match(regex);
        if (matches && matches.length > 0) {
          matchCount += mode === 'all' ? matches.length : 1;
          tNode.nodeValue = val.replace(regex, replaceQuery);
        }
      }
      return container.innerHTML;
    };

    const nextPages = synced.map((p, idx) => {
      if (mode === 'first' && idx !== activePageIndex) return p;
      return {
        ...p,
        bodyHtml: replaceInHtmlTextNodes(p.bodyHtml),
      };
    });

    if (matchCount === 0) {
      showNotice(`Tiada padanan ditemui untuk "${query}".`);
      return;
    }

    setPages(nextPages);
    const activeHtml = nextPages[activePageIndex]?.bodyHtml || '';
    setBodyHtmlState(activeHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = activeHtml;
    }
    setEditorSyncCounter((c) => c + 1);
    showNotice(
      `Cari Ganti berjaya: ${matchCount} padanan "${query}" digantikan dengan "${replaceQuery}".`
    );
  };

  // Dual Save Flow ("Fail -> Simpan"): simultaneously saves to Laci AND downloads clean HTML file (`surat-${timestamp}.html`)
  const handleDirectDualSaveSurat = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const currentWork: SavedSuratWork = {
      ...buildCurrentWorkObject(),
      updatedAt: 'Hari ini, ' + timeStr,
    };
    onSaveToLaci(currentWork);

    const timestamp = Date.now();
    const { blob, fileName } = buildSuratDownloadableHtmlBlob(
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

  const handleExportText = () => {
    const currentWork = buildCurrentWorkObject();
    onSaveToLaci(currentWork);

    const bodyPlainText = editorRef.current
      ? editorRef.current.innerText
      : bodyHtmlState.replace(/<[^>]+>/g, '\n');

    const fullText = isBlankSheet
      ? bodyPlainText
      : [
          senderName,
          senderAddress,
          '________________________________________________________________________',
          '',
          recipientTitle,
          recipientAddress,
          `                                                      Tarikh: ${dateText}`,
          '',
          salutation,
          '',
          `PER: ${subject}`,
          '',
          bodyPlainText,
          '',
          `"${motto}"`,
          '',
          'Saya yang menjalankan amanah,',
          '',
          '..................................................',
          `(${signOffName})`,
          signOffRole,
        ].join('\n');

    const blob = new Blob([fullText], { type: 'text/plain' });
    const safeSlug = sanitizeFileName(
      title || 'surat-rasmi',
      'surat-rasmi'
    ).toLowerCase();
    const fileName = `surat-${safeSlug}-${Date.now()}.txt`;
    const dlRes = triggerReliableBlobDownload(blob, fileName, 15000);
    if (dlRes.ok) {
      showNotice(
        `Berjaya disimpan ke Laci & dimuat turun sebagai fail teks (${fileName})!`
      );
    }
  };

  const activeFontCss = (
    SURAT_FONT_OPTIONS.find((f) => f.val === fontFamily) ||
    SURAT_FONT_OPTIONS[0]
  ).css;

  const lineSpacingClass =
    lineSpacing === '1.0'
      ? 'leading-tight'
      : lineSpacing === '1.15'
      ? 'leading-snug'
      : lineSpacing === '2.0'
      ? 'leading-loose'
      : 'leading-relaxed';

  const paperDimensionClass = (() => {
    if (viewMode === 'draft') {
      return 'w-full max-w-full min-h-[240mm]';
    }
    if (orientation === 'landscape') {
      if (paperSize === 'a5')
        return 'w-[210mm] h-[148mm] min-h-[148mm] max-h-[148mm] overflow-hidden';
      if (paperSize === 'letter')
        return 'w-[279.4mm] h-[215.9mm] min-h-[215.9mm] max-h-[215.9mm] overflow-hidden';
      if (paperSize === 'legal')
        return 'w-[355.6mm] h-[215.9mm] min-h-[215.9mm] max-h-[215.9mm] overflow-hidden';
      return 'w-[297mm] h-[210mm] min-h-[210mm] max-h-[210mm] overflow-hidden';
    }
    if (paperSize === 'a5')
      return 'w-[148mm] h-[210mm] min-h-[210mm] max-h-[210mm] overflow-hidden';
    if (paperSize === 'letter')
      return 'w-[215.9mm] h-[279.4mm] min-h-[279.4mm] max-h-[279.4mm] overflow-hidden';
    if (paperSize === 'legal')
      return 'w-[215.9mm] h-[355.6mm] min-h-[355.6mm] max-h-[355.6mm] overflow-hidden';
    return 'w-[210mm] h-[297mm] min-h-[297mm] max-h-[297mm] overflow-hidden';
  })();

  const allSuratPlainText = (() => {
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : bodyHtmlState;
    const synced = getSyncedPages(currentHtml);
    return synced
      .map((p) => (p.bodyHtml || '').replace(/<[^>]+>/g, ' '))
      .join('\n')
      .replace(/\s+/g, ' ')
      .trim();
  })();

  const totalSuratParagraphs = (() => {
    const currentHtml = editorRef.current ? editorRef.current.innerHTML : bodyHtmlState;
    const matches = currentHtml.match(/<(p|div|h1|h2|h3|li)\b/gi);
    return Math.max(1, matches ? matches.length : 1);
  })();

  const outlineHeadings = viewMode === 'outline' ? extractAllDocumentHeadings() : [];

  // Physical ISO A4 mm margins directly + Font Color + Font Family + Font Size
  const paperPaddingStyle: React.CSSProperties = {
    paddingLeft: `${margins.left}mm`,
    paddingRight: `${margins.right}mm`,
    paddingTop: `${margins.top}mm`,
    paddingBottom: `${margins.bottom}mm`,
    backgroundColor: '#FFFFFF',
    color: fontColor || '#0A0A0A',
    fontFamily: activeFontCss,
    fontSize: fontSize || '12pt',
    boxSizing: 'border-box',
  };

  return (
    <div className="space-y-4 pb-28">
      <style>{`
        .surat-rich-content h1 { font-size: 1.55em; font-weight: 800; color: #040D54; margin: 0.55em 0 0.3em; line-height: 1.25; }
        .surat-rich-content h2 { font-size: 1.25em; font-weight: 700; color: #1E3A8A; margin: 0.45em 0 0.25em; line-height: 1.3; }
        .surat-rich-content h3 { font-size: 1.08em; font-weight: 700; color: #3B71F6; margin: 0.4em 0 0.2em; line-height: 1.35; }
        .surat-rich-content [data-surat-hidden="true"] { opacity: 0.24; border-bottom: 1px dotted #64748b; }
        .surat-rich-content[data-show-pilcrow="true"] [data-surat-hidden="true"] { opacity: 0.72; background: #EEF2FF; }
        .surat-rich-content[data-show-pilcrow="true"] p::after,
        .surat-rich-content[data-show-pilcrow="true"] h1::after,
        .surat-rich-content[data-show-pilcrow="true"] h2::after,
        .surat-rich-content[data-show-pilcrow="true"] h3::after,
        .surat-rich-content[data-show-pilcrow="true"] li::after {
          content: ' ¶';
          color: #3B71F6;
          opacity: 0.65;
          font-weight: 700;
          font-size: 0.85em;
          pointer-events: none;
        }
        .surat-rich-content[data-para-space-before="true"] p,
        .surat-rich-content[data-para-space-before="true"] div {
          margin-top: 12px;
        }
        .surat-page img,
        .surat-page table,
        .surat-page tr {
          break-inside: avoid;
          page-break-inside: avoid;
        }
      `}</style>
      {/* SURAT 2.0 WINDOW CONTAINER */}
      <div
        ref={suratWorkspaceRef}
        className="w-full mx-auto transition-all rounded-[24px] overflow-hidden border border-indigo-200/90 bg-white/95 shadow-[0_18px_46px_rgba(4,13,84,0.12)] print:rounded-none print:border-none print:shadow-none print:overflow-visible print:bg-white"
      >
        {/* OUTLINE VIEW BAR (Paparan Rangka Dokumen) */}
        {viewMode === 'outline' && (
          <div className="px-4 py-2.5 bg-[#EEF2FF]/90 border-b border-indigo-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#040D54]">
                <ListTree className="w-4 h-4 text-[#3B71F6]" />
                <span>Paparan Rangka (Outline View — {outlineHeadings.length} Tajuk)</span>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('print')}
                className="px-2.5 py-1 rounded-xl bg-white border border-indigo-200 text-[11px] font-bold text-[#040D54] hover:bg-indigo-50 cursor-pointer"
              >
                Kembali ke Print Layout
              </button>
            </div>
            {outlineHeadings.length === 0 ? (
              <p className="text-[11px] text-slate-600">
                Belum ada Tajuk 1–3. Gunakan butang <strong>Gaya</strong> di tab Tulis/Letak untuk mencipta struktur rangka.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {outlineHeadings.map((h, idx) => (
                  <button
                    key={`${h.pageIndex}-${idx}`}
                    type="button"
                    onClick={() => handleSelectSuratPage(h.pageIndex)}
                    className="px-2.5 py-1 rounded-xl bg-white border border-indigo-200 hover:border-[#3B71F6] hover:bg-[#3B71F6] hover:text-white text-[11px] font-bold text-[#040D54] transition-colors cursor-pointer"
                  >
                    <span className="opacity-60 mr-1">H{h.level}</span>
                    {h.text}
                    <span className="ml-1.5 font-mono text-[10px] opacity-75">
                      (M/S {h.pageIndex + 1})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SPLIT WINDOW REFERENCE PANE (Pisah Tetingkap) */}
        {isSplitView && (
          <div className="border-b-2 border-[#3B71F6] bg-[#EEF2FF]/40 max-h-56 overflow-y-auto p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-extrabold text-[#040D54] uppercase tracking-wide">
                Tetingkap Rujukan (Pisah Tetingkap — Muka Surat {activePageIndex + 1}/{pages.length})
              </span>
              <button
                type="button"
                onClick={() => setIsSplitView(false)}
                className="px-2.5 py-0.5 rounded-lg bg-white border border-indigo-200 text-[11px] font-bold text-[#040D54] hover:bg-indigo-50 cursor-pointer"
              >
                Tutup Pisah
              </button>
            </div>
            <div
              className="surat-rich-content p-3 rounded-xl bg-white border border-indigo-200 text-xs text-slate-800 space-y-2"
              dangerouslySetInnerHTML={{ __html: bodyHtmlState || '<p><em>Helaian kosong</em></p>' }}
            />
          </div>
        )}
        {/* Top Horizontal Ruler (Appears simultaneously with Left Vertical Ruler & Bottom Horizontal Ruler when Pembaris is enabled) */}
        {showRuler && (
          <div className="flex items-stretch border-b border-indigo-200 bg-[#EEF2FF]/90 print:hidden">
            <div
              title="Titik Asal Pembaris (cm)"
              className="w-8 sm:w-10 shrink-0 border-r border-indigo-200 flex items-center justify-center font-mono text-[9px] font-bold text-[#040D54]/80 select-none"
            >
              cm
            </div>
            <div className="flex-1 min-w-0">
              <InteractiveRuler
                margins={margins}
                onChangeMargins={setMargins}
                maxWidthClass={
                  orientation === 'landscape' ? 'max-w-5xl' : 'max-w-3xl'
                }
                labelPrefix="Pembaris & Margin Surat 2.0 (mm)"
                visualOnly={true}
                totalWidthMm={orientation === 'landscape' ? 297 : 210}
                firstLineIndentPx={firstLineIndentPx}
                onChangeFirstLineIndentPx={setFirstLineIndentPx}
                hangingIndentPx={indentPx}
                onChangeHangingIndentPx={handleSuratRulerIndentChange}
                rightIndentPx={rightIndentPx}
                onChangeRightIndentPx={setRightIndentPx}
                tabStopsMm={tabStopsMm}
                onChangeTabStopsMm={setTabStopsMm}
                liveResizeInfo={liveResizeInfo}
                rulerPlacement="bottom"
              />
            </div>
          </div>
        )}

        <div className="flex flex-row items-stretch w-full relative">
          {/* Left Vertical Ruler (Appears & disappears simultaneously with Horizontal Ruler when Pembaris is toggled) */}
          {showRuler && (
            <div className="print:hidden flex">
              <VerticalInteractiveRuler
                margins={margins}
                onChangeMargins={setMargins}
                totalHeightMm={orientation === 'landscape' ? 210 : 297}
                liveResizeInfo={liveResizeInfo}
              />
            </div>
          )}

          {/* Surat 2.0 Mobile Workspace (Lengthened default A4 canvas so full A4 sheet is visible from top to bottom) */}
          <div ref={suratCanvasAreaRef} className="flex-1 min-w-0 relative">
            <WorkspaceScrollFrame
              minContentWidth={orientation === 'landscape' ? 1154 : 826}
              minContentHeight={orientation === 'landscape' ? 826 : 1154}
              viewportClassName="h-[78vh] sm:h-[85vh] min-h-[680px] sm:min-h-[840px]"
              fitFullHeightInitially={true}
              pageCount={pages.length}
              activePageIndex={activePageIndex}
              onChangePage={handleSelectSuratPage}
              pageLabelPrefix="Helaian"
              resetKey={workId}
              className="rounded-t-[23px] rounded-b-none border-0 print:rounded-none print:overflow-visible"
              contentClassName="p-2 sm:p-4 print:p-0"
            >
              <div className="overflow-hidden w-full print:overflow-visible">
                <div
                  className="flex flex-row items-start transition-transform duration-300 ease-out print:block print:transform-none"
                  style={{ transform: `translateX(-${activePageIndex * 100}%)` }}
                >
              {pages.map((sheetPage, pageIdx) => {
                const isCurrentActiveSheet = pageIdx === activePageIndex;
                const sheetBgColor =
                  (isCurrentActiveSheet ? pageColor : sheetPage.pageColor) ||
                  '#FFFFFF';
                const sheetBgGrad = isCurrentActiveSheet
                  ? backgroundGradient
                  : sheetPage.backgroundGradient;
                const sheetBgImg = isCurrentActiveSheet
                  ? backgroundImageUrl
                  : sheetPage.backgroundImageUrl;
                const sheetBgTrans = isCurrentActiveSheet
                  ? backgroundTransparency
                  : sheetPage.backgroundTransparency ?? 0;

                return (
                  <div
                    key={sheetPage.id}
                    className={`surat-page-slot w-full shrink-0 px-2 sm:px-4 py-2 print:p-0 print:w-full ${
                      isCurrentActiveSheet ? '' : 'print:block'
                    }`}
                  >
                    {/* Individual Physical A4 Sheet Container (210mm x 297mm strict ratio) */}
                    <div
                      data-surat-a4-sheet="true"
                      data-surat-a4-sheet-active={
                        isCurrentActiveSheet ? 'true' : 'false'
                      }
                      onClick={() => {
                        setSelectedTextArtId(null);
                        setEditingTextArtId(null);
                        if (!isCurrentActiveSheet) {
                          handleSelectSuratPage(pageIdx);
                        }
                      }}
                      style={paperPaddingStyle}
                      className={`surat-page pejabat-surat-workspace-sheet relative overflow-hidden ${paperDimensionClass} mx-auto ${
                        viewMode === 'draft'
                          ? 'border-0 shadow-none rounded-none overflow-visible'
                          : isCurrentActiveSheet
                          ? 'border border-[#3B71F6]/50 shadow-[0_14px_36px_rgba(4,13,84,0.14)]'
                          : 'border border-indigo-200 shadow-[0_8px_22px_rgba(4,13,84,0.08)] opacity-95 hover:opacity-100 cursor-pointer'
                      } transition-all flex flex-col justify-between ${lineSpacingClass} print:border-none print:shadow-none print:m-0 print:overflow-hidden`}
                    >
                  {/* Dedicated Page Background Layer */}
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundColor: sheetBgColor,
                      backgroundImage: sheetBgGrad
                        ? sheetBgGrad
                        : sheetBgImg
                        ? `url(${sheetBgImg})`
                        : undefined,
                      backgroundSize: sheetBgImg ? 'contain' : 'cover',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'center',
                      opacity: Math.max(0.1, 1 - sheetBgTrans / 100),
                    }}
                    className="absolute inset-0 overflow-hidden pointer-events-none z-0"
                  />

                  {/* Placed Floating TextArt Items Layer */}
                  {(isCurrentActiveSheet
                    ? textArtItems
                    : sheetPage.textArtItems || []
                  ).map((ta) =>
                    isCurrentActiveSheet ? (
                      <TextArtCanvasBox
                        key={ta.id}
                        id={ta.id}
                        presetId={ta.presetId}
                        text={ta.text}
                        fillColor={ta.fillColor}
                        strokeColor={ta.strokeColor}
                        strokeWidth={ta.strokeWidth}
                        opacityPct={ta.opacityPct}
                        box={{
                          leftPx: ta.xPx,
                          topPx: ta.yPx,
                          widthPx: ta.widthPx,
                          heightPx: ta.heightPx,
                          rotation: ta.rotation,
                        }}
                        isSelected={selectedTextArtId === ta.id}
                        isEditingText={editingTextArtId === ta.id}
                        onSelect={() => {
                          setSelectedTextArtId(ta.id);
                          setSelectedSuratImageIdx(null);
                          activatePhotoFocusMode();
                        }}
                        onStartEditText={() => setEditingTextArtId(ta.id)}
                        onStopEditText={() => setEditingTextArtId(null)}
                        onDoubleTapGimbal={() => {
                          setSelectedTextArtId(ta.id);
                          activatePhotoFocusMode();
                        }}
                        onChangeText={(nextText) =>
                          setTextArtItems((prev) =>
                            prev.map((item) =>
                              item.id === ta.id
                                ? { ...item, text: nextText }
                                : item
                            )
                          )
                        }
                        onChangeBox={(nextBox: TextArtRectBox) =>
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
                          )
                        }
                        onDelete={() => {
                          pushUndoSnapshot();
                          setTextArtItems((prev) =>
                            prev.filter((item) => item.id !== ta.id)
                          );
                          setSelectedTextArtId(null);
                          setEditingTextArtId(null);
                          setLiveResizeInfo(null);
                        }}
                        onLiveResizeChange={(info) => {
                          if (!info || !info.element) {
                            setLiveResizeInfo(null);
                          } else {
                            updateLiveResizeFromElement(
                              info.element,
                              'Kotak Teks',
                              info.box.widthPx - info.deltaWidthPx,
                              info.box.heightPx - info.deltaHeightPx
                            );
                          }
                        }}
                      />
                    ) : (
                      <div
                        key={ta.id}
                        style={{
                          left: `${ta.xPx}px`,
                          top: `${ta.yPx}px`,
                          width: `${ta.widthPx}px`,
                          height: `${ta.heightPx}px`,
                          transform: ta.rotation
                            ? `rotate(${ta.rotation}deg)`
                            : undefined,
                          transformOrigin: 'center center',
                        }}
                        className="absolute pointer-events-none z-20"
                      >
                        <TextArtSvg
                          presetId={ta.presetId}
                          text={ta.text}
                          fillColor={ta.fillColor}
                          strokeColor={ta.strokeColor}
                          strokeWidth={ta.strokeWidth}
                          opacityPct={ta.opacityPct}
                          className="w-full h-full"
                        />
                      </div>
                    )
                  )}

                  <div className="relative z-10 flex-1 space-y-4">
                    {/* DOCUMENT HEADER BLOCK ON EVERY A4 SHEET (Tengah Atas Sekali — Header Sahaja, Bukan Letterhead) */}
                    {(headerText || showHeaderInput) && (
                      <div
                        className={`pb-1.5 mb-2 flex items-center justify-center text-center text-xs font-sans ${
                          showHeaderInput && !headerText
                            ? 'border-b border-dashed border-[#0A0A0A]/40'
                            : ''
                        }`}
                      >
                        <input
                          type="text"
                          value={headerText}
                          onChange={(e) => {
                            activateWritingHomeMode();
                            setHeaderText(e.target.value);
                          }}
                          onSelect={(e) => {
                            if (
                              e.currentTarget.selectionStart !==
                              e.currentTarget.selectionEnd
                            ) {
                              activateWritingHomeMode();
                            }
                          }}
                          placeholder="Taip Header muka surat di sini..."
                          className="w-full bg-transparent text-center font-medium text-neutral-700 focus:outline-none print:border-none print:p-0"
                        />
                      </div>
                    )}

                    {/* Freehand Draw Overlay Layer per Sheet */}
                    {(isCurrentActiveSheet
                      ? drawingDataUrl
                      : sheetPage.drawingDataUrl) && (
                      <img
                        src={
                          isCurrentActiveSheet
                            ? drawingDataUrl
                            : sheetPage.drawingDataUrl
                        }
                        alt="Lakaran Draw"
                        className="absolute inset-0 w-full h-full object-fill pointer-events-none z-[15]"
                      />
                    )}

                    {isBlankSheet || pageIdx > 0 ? (
                      isCurrentActiveSheet ? (
                        <div ref={editorWrapperRef} className="relative">
                          <div
                            ref={editorRef}
                            contentEditable
                            suppressContentEditableWarning
                            onFocus={() => pushUndoSnapshot()}
                            onDoubleClick={handleEditorDoubleClick}
                            onPointerDown={handleEditorPointerDown}
                            onDragStart={(e) => {
                              if ((e.target as HTMLElement)?.closest('img, figure')) {
                                e.preventDefault();
                              }
                            }}
                            onContextMenu={(e) => {
                              if ((e.target as HTMLElement)?.closest('img, figure')) {
                                e.preventDefault();
                              }
                            }}
                            onMouseUp={() => syncActiveTableCellFromDomSelection()}
                            onKeyDown={handleSuratEditorKeyDown}
                            onKeyUp={() => syncActiveTableCellFromDomSelection()}
                            onInput={(e) => {
                              activateWritingHomeMode();
                              const htmlVal = (e.currentTarget as HTMLDivElement)
                                .innerHTML;
                              if (typingTimerRef.current) {
                                window.clearTimeout(typingTimerRef.current);
                              }
                              typingTimerRef.current = window.setTimeout(() => {
                                pushUndoSnapshot();
                              }, 900);
                              const didOverflow =
                                !isSuratComposingRef.current &&
                                checkAndHandleLiveA4Overflow();
                              if (!didOverflow) {
                                setBodyHtmlState(htmlVal);
                              }
                            }}
                            data-show-pilcrow={showPilcrow ? 'true' : undefined}
                            data-para-space-before={paraSpaceBeforePx > 0 ? 'true' : undefined}
                            style={{
                              backgroundColor: 'transparent',
                              color: fontColor || '#0A0A0A',
                              columnCount: columnCount > 1 ? columnCount : undefined,
                              columnGap: columnCount > 1 ? '24px' : undefined,
                              letterSpacing: letterSpacingPx
                                ? `${letterSpacingPx}px`
                                : undefined,
                              paddingLeft: hangingIndentPx
                                ? `${hangingIndentPx}px`
                                : undefined,
                              paddingRight: rightIndentPx
                                ? `${rightIndentPx}px`
                                : undefined,
                              textIndent: hangingIndentPx
                                ? `-${hangingIndentPx}px`
                                : firstLineIndentPx
                                ? `${firstLineIndentPx}px`
                                : undefined,
                              ['--surat-para-gap' as string]: paragraphSpacingPx
                                ? `${12 + paragraphSpacingPx}px`
                                : undefined,
                            }}
                            className={`surat-rich-content flex-1 min-h-0 w-full focus:outline-none space-y-3 [&>p]:mb-[var(--surat-para-gap,0.75rem)] ${
                              textAlign === 'justify'
                                ? 'text-justify'
                                : textAlign === 'center'
                                ? 'text-center'
                                : textAlign === 'right'
                                ? 'text-right'
                                : 'text-left'
                            }`}
                          />
                          {renderActiveEditorOverlays('blank')}
                        </div>
                      ) : (
                        <div
                          style={{
                            backgroundColor: 'transparent',
                            color: fontColor || '#0A0A0A',
                            letterSpacing: letterSpacingPx
                              ? `${letterSpacingPx}px`
                              : undefined,
                            paddingRight: rightIndentPx
                              ? `${rightIndentPx}px`
                              : undefined,
                            textIndent: firstLineIndentPx
                              ? `${firstLineIndentPx}px`
                              : undefined,
                            ['--surat-para-gap' as string]: paragraphSpacingPx
                              ? `${12 + paragraphSpacingPx}px`
                              : undefined,
                          }}
                          className={`surat-rich-content flex-1 min-h-0 w-full space-y-3 [&>p]:mb-[var(--surat-para-gap,0.75rem)] ${
                            textAlign === 'justify'
                              ? 'text-justify'
                              : textAlign === 'center'
                              ? 'text-center'
                              : textAlign === 'right'
                              ? 'text-right'
                              : 'text-left'
                          }`}
                          dangerouslySetInnerHTML={{
                            __html:
                              sheetPage.bodyHtml ||
                              `<p>Helaian A4 #${pageIdx + 1} (Klik untuk menyunting)</p>`,
                          }}
                        />
                      )
                    ) : (
                      /* FORMAL MALAYSIAN LETTER TEMPLATE MODE ON SHEET 1 */
                      <div className="space-y-5 print:space-y-3">
                        <div className="space-y-1.5 print:space-y-0.5">
                          <label className="block font-sans text-[11px] font-semibold text-[#0B1D3A] print:hidden">
                            Nama & Alamat Pengirim:
                          </label>
                          <AutoGrowTextarea
                            value={senderName}
                            onFocus={() => pushUndoSnapshot()}
                            placeholder="Nama penuh pengirim..."
                            ariaLabel="Nama pengirim"
                            onChange={(e) => {
                              activateWritingHomeMode();
                              setSenderName(e.target.value);
                            }}
                            onSelect={(e) => {
                              if (
                                e.currentTarget.selectionStart !==
                                e.currentTarget.selectionEnd
                              ) {
                                activateWritingHomeMode();
                              }
                            }}
                            className="w-full px-2 py-1 font-bold text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                          />
                          <textarea
                            rows={3}
                            value={senderAddress}
                            onFocus={() => pushUndoSnapshot()}
                            placeholder="Alamat surat-menyurat pengirim..."
                            onChange={(e) => {
                              activateWritingHomeMode();
                              setSenderAddress(e.target.value);
                            }}
                            onSelect={(e) => {
                              if (
                                e.currentTarget.selectionStart !==
                                e.currentTarget.selectionEnd
                              ) {
                                activateWritingHomeMode();
                              }
                            }}
                            className="w-full px-2 py-1 text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70 resize-y leading-snug print:border-none print:bg-transparent print:p-0 print:resize-none"
                          />
                        </div>

                        <hr className="border-t-2 border-[#0A0A0A]" />

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                          <div className="sm:col-span-8 space-y-1.5 print:space-y-0.5">
                            <label className="block font-sans text-[11px] font-semibold text-[#0B1D3A] print:hidden">
                              Jawatan & Alamat Penerima:
                            </label>
                            <AutoGrowTextarea
                              value={recipientTitle}
                              onFocus={() => pushUndoSnapshot()}
                              placeholder="Jawatan penerima (cth: Pengarah,)..."
                              ariaLabel="Jawatan penerima"
                              onChange={(e) => {
                                activateWritingHomeMode();
                                setRecipientTitle(e.target.value);
                              }}
                              onSelect={(e) => {
                                if (
                                  e.currentTarget.selectionStart !==
                                  e.currentTarget.selectionEnd
                                ) {
                                  activateWritingHomeMode();
                                }
                              }}
                              className="w-full px-2 py-1 font-bold text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                            />
                            <textarea
                              rows={4}
                              value={recipientAddress}
                              onFocus={() => pushUndoSnapshot()}
                              placeholder="Nama jabatan / organisasi dan alamat penerima..."
                              onChange={(e) => {
                                activateWritingHomeMode();
                                setRecipientAddress(e.target.value);
                              }}
                              onSelect={(e) => {
                                if (
                                  e.currentTarget.selectionStart !==
                                  e.currentTarget.selectionEnd
                                ) {
                                  activateWritingHomeMode();
                                }
                              }}
                              className="w-full px-2 py-1 text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70 resize-y leading-snug print:border-none print:bg-transparent print:p-0 print:resize-none"
                            />
                          </div>

                          <div className="sm:col-span-4 space-y-1">
                            <label className="block font-sans text-[11px] font-semibold text-[#0B1D3A] sm:text-right print:hidden">
                              Tarikh Surat:
                            </label>
                            <AutoGrowTextarea
                              value={dateText}
                              onFocus={() => pushUndoSnapshot()}
                              placeholder="TARIKH HURUF BESAR"
                              ariaLabel="Tarikh surat"
                              onChange={(e) => {
                                activateWritingHomeMode();
                                setDateText(e.target.value);
                              }}
                              onSelect={(e) => {
                                if (
                                  e.currentTarget.selectionStart !==
                                  e.currentTarget.selectionEnd
                                ) {
                                  activateWritingHomeMode();
                                }
                              }}
                              className="w-full px-2 py-1.5 font-bold uppercase sm:text-right text-[#0A0A0A] border border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                            />
                          </div>
                        </div>

                        <div>
                          <AutoGrowTextarea
                            value={salutation}
                            onFocus={() => pushUndoSnapshot()}
                            placeholder="Tuan/Puan,"
                            ariaLabel="Kata panggilan"
                            onChange={(e) => {
                              activateWritingHomeMode();
                              setSalutation(e.target.value);
                            }}
                            onSelect={(e) => {
                              if (
                                e.currentTarget.selectionStart !==
                                e.currentTarget.selectionEnd
                              ) {
                                activateWritingHomeMode();
                              }
                            }}
                            className="w-full max-w-xs px-2 py-1 font-semibold text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block font-sans text-[11px] font-semibold text-[#0B1D3A] print:hidden">
                            Perkara / Tajuk Surat (Klik B / I / U pada tab Home untuk gaya):
                          </label>
                          <AutoGrowTextarea
                            value={subject}
                            onFocus={() => pushUndoSnapshot()}
                            placeholder="TAJUK PERKARA SURAT RASMI..."
                            ariaLabel="Perkara atau tajuk surat"
                            onChange={(e) => {
                              activateWritingHomeMode();
                              setSubject(e.target.value);
                            }}
                            onSelect={(e) => {
                              if (
                                e.currentTarget.selectionStart !==
                                e.currentTarget.selectionEnd
                              ) {
                                activateWritingHomeMode();
                              }
                            }}
                            className={`w-full px-2.5 py-2 text-[#0A0A0A] border border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70 ${
                              subjectBold ? 'font-bold' : 'font-normal'
                            } ${subjectItalic ? 'italic' : ''} ${
                              subjectUnderline
                                ? 'underline decoration-[#0A0A0A] underline-offset-4'
                                : ''
                            } ${subjectStrike ? 'line-through' : ''}`}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-sans text-[11px] font-semibold text-[#0B1D3A] print:hidden">
                            Isi Kandungan Surat & Jadual:
                          </label>
                          {isCurrentActiveSheet ? (
                            <div ref={editorWrapperRef} className="relative">
                              <div
                                ref={editorRef}
                                contentEditable
                                suppressContentEditableWarning
                                onFocus={() => pushUndoSnapshot()}
                                onDoubleClick={handleEditorDoubleClick}
                                onPointerDown={handleEditorPointerDown}
                                onDragStart={(e) => {
                                  if ((e.target as HTMLElement)?.closest('img, figure')) {
                                    e.preventDefault();
                                  }
                                }}
                                onContextMenu={(e) => {
                                  if ((e.target as HTMLElement)?.closest('img, figure')) {
                                    e.preventDefault();
                                  }
                                }}
                                onMouseUp={() => syncActiveTableCellFromDomSelection()}
                                onKeyDown={handleSuratEditorKeyDown}
                                onKeyUp={() => syncActiveTableCellFromDomSelection()}
                                onInput={(e) => {
                                  activateWritingHomeMode();
                                  const htmlVal = (
                                    e.currentTarget as HTMLDivElement
                                  ).innerHTML;
                                  if (typingTimerRef.current) {
                                    window.clearTimeout(typingTimerRef.current);
                                  }
                                  typingTimerRef.current = window.setTimeout(
                                    () => {
                                      pushUndoSnapshot();
                                    },
                                    900
                                  );
                                  const didOverflow =
                                    !isSuratComposingRef.current &&
                                    checkAndHandleLiveA4Overflow();
                                  if (!didOverflow) {
                                    setBodyHtmlState(htmlVal);
                                  }
                                }}
                                data-show-pilcrow={showPilcrow ? 'true' : undefined}
                                data-para-space-before={paraSpaceBeforePx > 0 ? 'true' : undefined}
                                style={{
                                  columnCount: columnCount > 1 ? columnCount : undefined,
                                  columnGap: columnCount > 1 ? '24px' : undefined,
                                  letterSpacing: letterSpacingPx
                                    ? `${letterSpacingPx}px`
                                    : undefined,
                                  paddingLeft: hangingIndentPx
                                    ? `${hangingIndentPx}px`
                                    : undefined,
                                  paddingRight: rightIndentPx
                                    ? `${rightIndentPx}px`
                                    : undefined,
                                  textIndent: hangingIndentPx
                                    ? `-${hangingIndentPx}px`
                                    : firstLineIndentPx
                                    ? `${firstLineIndentPx}px`
                                    : undefined,
                                  ['--surat-para-gap' as string]: paragraphSpacingPx
                                    ? `${12 + paragraphSpacingPx}px`
                                    : undefined,
                                }}
                                className={`surat-rich-content min-h-[340px] p-3 border border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/80 text-[#0A0A0A] space-y-3 [&>p]:mb-[var(--surat-para-gap,0.75rem)] print:min-h-0 print:border-none print:bg-transparent print:p-0 ${
                                  textAlign === 'justify'
                                    ? 'text-justify'
                                    : textAlign === 'center'
                                    ? 'text-center'
                                    : textAlign === 'right'
                                    ? 'text-right'
                                    : 'text-left'
                                }`}
                              />
                              {renderActiveEditorOverlays('formal')}
                            </div>
                          ) : (
                            <div
                              className="surat-rich-content min-h-[240px] p-3 border border-neutral-300 bg-white/80 text-[#0A0A0A] space-y-3 print:min-h-0 print:border-none print:bg-transparent print:p-0"
                              dangerouslySetInnerHTML={{
                                __html: sheetPage.bodyHtml || '',
                              }}
                            />
                          )}
                        </div>

                        <div
                          data-surat-sheet-below-editor="true"
                          className="pt-3 space-y-4"
                        >
                          <div className="space-y-1">
                            <label className="block font-sans text-[11px] font-semibold text-[#0B1D3A] print:hidden">
                              Cogan Kata Rasmi:
                            </label>
                            <AutoGrowTextarea
                              value={motto}
                              onFocus={() => pushUndoSnapshot()}
                              placeholder="Cth: BERKHIDMAT UNTUK NEGARA"
                              ariaLabel="Cogan kata rasmi"
                              onChange={(e) => {
                                activateWritingHomeMode();
                                setMotto(e.target.value);
                              }}
                              onSelect={(e) => {
                                if (
                                  e.currentTarget.selectionStart !==
                                  e.currentTarget.selectionEnd
                                ) {
                                  activateWritingHomeMode();
                                }
                              }}
                              className="w-full sm:max-w-md px-2 py-1 font-bold text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                            />
                          </div>

                          <p className="text-[#0A0A0A]">
                            Saya yang menjalankan amanah,
                          </p>

                          <div className="pt-6 space-y-1.5 max-w-sm">
                            <div className="border-b border-dashed border-[#0A0A0A] w-56 mb-2" />
                            <AutoGrowTextarea
                              value={signOffName}
                              onFocus={() => pushUndoSnapshot()}
                              onChange={(e) => {
                                activateWritingHomeMode();
                                setSignOffName(e.target.value);
                              }}
                              onSelect={(e) => {
                                if (
                                  e.currentTarget.selectionStart !==
                                  e.currentTarget.selectionEnd
                                ) {
                                  activateWritingHomeMode();
                                }
                              }}
                              placeholder="NAMA PENUH HURUF BESAR"
                              ariaLabel="Nama penandatangan"
                              className="w-full px-2 py-1 font-bold uppercase text-[#0A0A0A] border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                            />
                            <AutoGrowTextarea
                              value={signOffRole}
                              onFocus={() => pushUndoSnapshot()}
                              onChange={(e) => {
                                activateWritingHomeMode();
                                setSignOffRole(e.target.value);
                              }}
                              onSelect={(e) => {
                                if (
                                  e.currentTarget.selectionStart !==
                                  e.currentTarget.selectionEnd
                                ) {
                                  activateWritingHomeMode();
                                }
                              }}
                              placeholder="Jawatan / Bahagian"
                              ariaLabel="Jawatan penandatangan"
                              className="w-full px-2 py-1 text-neutral-700 border border-transparent hover:border-neutral-300 focus:border-[#0B1D3A] focus:outline-none bg-white/70"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* FOOTNOTES & ENDNOTES BLOCK */}
                  {(footnotes.length > 0 || (endnotes.length > 0 && pageIdx === pages.length - 1)) && (
                    <div
                      data-surat-sheet-footer-part="true"
                      className="relative z-10 mt-6 pt-2.5 border-t border-slate-300 text-[11px] font-sans text-slate-700 space-y-1"
                    >
                      {footnotes.map((fn) => (
                        <div key={fn.id} className="flex items-start justify-between gap-2">
                          <span>
                            <strong className="text-[#3B71F6] mr-1">[{fn.number}]</strong>
                            {fn.text}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFootnotes((prev) => prev.filter((item) => item.id !== fn.id));
                            }}
                            className="text-rose-500 hover:text-rose-700 text-[10px] font-bold cursor-pointer shrink-0"
                          >
                            Padam
                          </button>
                        </div>
                      ))}
                      {pageIdx === pages.length - 1 &&
                        endnotes.map((en) => (
                          <div key={en.id} className="flex items-start justify-between gap-2">
                            <span>
                              <strong className="text-[#040D54] mr-1">[i{en.number}]</strong>
                              {en.text}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEndnotes((prev) => prev.filter((item) => item.id !== en.id));
                              }}
                              className="text-rose-500 hover:text-rose-700 text-[10px] font-bold cursor-pointer shrink-0"
                            >
                              Padam
                            </button>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* DOCUMENT FOOTER & PAGE NUMBER BLOCK ON EVERY A4 SHEET (Tengah Bawah Sekali; Muka Surat di Bawah Footer, Nombor Sahaja) */}
                  {(footerText || showFooterInput || showPageNumber) && (
                    <div
                      data-surat-sheet-footer-part="true"
                      className={`relative z-10 pt-2 mt-4 flex flex-col items-center justify-center gap-1 text-center text-xs font-sans ${
                        showFooterInput && !footerText
                          ? 'border-t border-dashed border-[#0A0A0A]/40'
                          : ''
                      }`}
                    >
                      {(footerText || showFooterInput) && (
                        <input
                          type="text"
                          value={footerText}
                          onChange={(e) => setFooterText(e.target.value)}
                          placeholder="Taip Footer muka surat di sini..."
                          className="w-full bg-transparent text-center text-neutral-700 font-medium focus:outline-none print:border-none print:p-0"
                        />
                      )}
                      {showPageNumber && (
                        <span className="font-mono text-xs font-bold text-[#0A0A0A] text-center">
                          {pageIdx + 1}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
            </div>
          </div>
        </WorkspaceScrollFrame>

        {/* Floating Draggable Table Column & Row Resize Pop-out (3-Second Hold on Table) */}
        {unlockedTableTarget && (
          <div
            style={{
              left: `${tableResizeBoxPos.x}px`,
              top: `${tableResizeBoxPos.y}px`,
            }}
            onPointerDown={(e) => {
              const target = e.target as HTMLElement;
              if (target.closest('button, input')) return;
              e.preventDefault();
              const startX = e.clientX;
              const startY = e.clientY;
              const origX = tableResizeBoxPos.x;
              const origY = tableResizeBoxPos.y;
              const onMove = (ev: PointerEvent) => {
                setTableResizeBoxPos({
                  x: Math.max(8, Math.min(window.innerWidth - 260, origX + (ev.clientX - startX))),
                  y: Math.max(8, Math.min(window.innerHeight - 160, origY + (ev.clientY - startY))),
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
            className="fixed z-[115] bg-white/98 backdrop-blur-md border-2 border-indigo-200 rounded-2xl shadow-[0_18px_42px_rgba(4,13,84,0.25)] p-3 pt-7 min-w-[260px] cursor-move select-none"
          >
            <button
              type="button"
              onClick={() => setUnlockedTableTarget(null)}
              aria-label="Tutup Laras Saiz"
              title="Tutup"
              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-indigo-50 hover:bg-[#3B71F6] text-[#040D54] hover:text-white border border-indigo-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex flex-col gap-2.5 text-xs">
              {/* Column Width Adjuster */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#040D54] min-w-[46px]">
                  Lebar
                </span>
                <button
                  type="button"
                  onClick={() =>
                    applyTableColumnWidth(
                      unlockedTableTarget.tableIndex,
                      unlockedTableTarget.colIndex,
                      unlockedTableTarget.colWidth - 15
                    )
                  }
                  className="min-h-[28px] px-2 bg-white border-2 border-indigo-200 rounded-xl font-mono font-bold text-[#040D54] hover:bg-indigo-50 cursor-pointer"
                >
                  -15px
                </button>
                <input
                  type="range"
                  min={40}
                  max={520}
                  value={unlockedTableTarget.colWidth}
                  onChange={(e) =>
                    applyTableColumnWidth(
                      unlockedTableTarget.tableIndex,
                      unlockedTableTarget.colIndex,
                      Number(e.target.value)
                    )
                  }
                  className="w-24 accent-[#3B71F6]"
                />
                <button
                  type="button"
                  onClick={() =>
                    applyTableColumnWidth(
                      unlockedTableTarget.tableIndex,
                      unlockedTableTarget.colIndex,
                      unlockedTableTarget.colWidth + 15
                    )
                  }
                  className="min-h-[28px] px-2 bg-white border-2 border-indigo-200 rounded-xl font-mono font-bold text-[#040D54] hover:bg-indigo-50 cursor-pointer"
                >
                  +15px
                </button>
              </div>

              {/* Row Height Adjuster */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#040D54] min-w-[46px]">
                  Tinggi
                </span>
                <button
                  type="button"
                  onClick={() =>
                    applyTableRowHeight(
                      unlockedTableTarget.tableIndex,
                      unlockedTableTarget.rowIndex,
                      unlockedTableTarget.rowHeight - 8
                    )
                  }
                  className="min-h-[28px] px-2 bg-white border-2 border-indigo-200 rounded-xl font-mono font-bold text-[#040D54] hover:bg-indigo-50 cursor-pointer"
                >
                  -8px
                </button>
                <input
                  type="range"
                  min={24}
                  max={260}
                  value={unlockedTableTarget.rowHeight}
                  onChange={(e) => {
                    const nextH = Number(e.target.value);
                    applyTableRowHeight(
                      unlockedTableTarget.tableIndex,
                      unlockedTableTarget.rowIndex,
                      nextH
                    );
                    const tbl = editorRef.current?.querySelectorAll('table')[
                      unlockedTableTarget.tableIndex
                    ] as HTMLTableElement | undefined;
                    const rowEl = tbl?.rows[unlockedTableTarget.rowIndex] as
                      | HTMLElement
                      | undefined;
                    if (rowEl || tbl) {
                      updateLiveResizeFromElement(rowEl || tbl || null, 'Baris');
                    }
                  }}
                  onPointerUp={() => setLiveResizeInfo(null)}
                  onTouchEnd={() => setLiveResizeInfo(null)}
                  className="w-24 accent-[#3B71F6]"
                />
                <button
                  type="button"
                  onClick={() =>
                    applyTableRowHeight(
                      unlockedTableTarget.tableIndex,
                      unlockedTableTarget.rowIndex,
                      unlockedTableTarget.rowHeight + 8
                    )
                  }
                  className="min-h-[28px] px-2 bg-white border-2 border-indigo-200 rounded-xl font-mono font-bold text-[#040D54] hover:bg-indigo-50 cursor-pointer"
                >
                  +8px
                </button>
              </div>
            </div>
          </div>
        )}

            {/* Fine Dashed Guide Lines Connecting Resized Element Edges to Top/Bottom Horizontal Ruler & Left Vertical Ruler */}
            {showRuler && liveResizeInfo?.guideBox && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden z-40"
              >
                {/* Vertical guide lines from element left & right edges to Top & Bottom Horizontal Rulers */}
                <div
                  style={{ left: `${liveResizeInfo.guideBox.leftPx}px` }}
                  className="absolute top-0 bottom-0 border-l border-dashed border-[#0f1c30]/75"
                />
                <div
                  style={{ left: `${liveResizeInfo.guideBox.rightPx}px` }}
                  className="absolute top-0 bottom-0 border-l border-dashed border-[#0f1c30]/75"
                />
                {/* Horizontal guide lines from element top & bottom edges to Left Vertical Ruler */}
                <div
                  style={{
                    top: `${liveResizeInfo.guideBox.topPx}px`,
                    width: `${Math.max(0, liveResizeInfo.guideBox.rightPx)}px`,
                  }}
                  className="absolute left-0 border-t border-dashed border-[#0f1c30]/75"
                />
                <div
                  style={{
                    top: `${liveResizeInfo.guideBox.bottomPx}px`,
                    width: `${Math.max(0, liveResizeInfo.guideBox.rightPx)}px`,
                  }}
                  className="absolute left-0 border-t border-dashed border-[#0f1c30]/75"
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Horizontal Ruler (Synchronized with Top Horizontal Ruler & Left Vertical Ruler) */}
        {showRuler && (
          <div className="flex items-stretch border-t border-indigo-200 bg-[#EEF2FF]/90">
            <div
              title="Titik Asal Pembaris (cm)"
              className="w-8 sm:w-10 shrink-0 border-r border-indigo-200 flex items-center justify-center font-mono text-[9px] font-bold text-[#040D54]/80 select-none"
            >
              cm
            </div>
            <div className="flex-1 min-w-0">
              <InteractiveRuler
                margins={margins}
                onChangeMargins={setMargins}
                maxWidthClass={
                  orientation === 'landscape' ? 'max-w-5xl' : 'max-w-3xl'
                }
                labelPrefix="Pembaris & Margin Surat 2.0 (mm)"
                visualOnly={true}
                totalWidthMm={orientation === 'landscape' ? 297 : 210}
                firstLineIndentPx={firstLineIndentPx}
                onChangeFirstLineIndentPx={setFirstLineIndentPx}
                hangingIndentPx={indentPx}
                onChangeHangingIndentPx={handleSuratRulerIndentChange}
                rightIndentPx={rightIndentPx}
                onChangeRightIndentPx={setRightIndentPx}
                tabStopsMm={tabStopsMm}
                onChangeTabStopsMm={setTabStopsMm}
                liveResizeInfo={liveResizeInfo}
                rulerPlacement="top"
              />
            </div>
          </div>
        )}
      </div>

      {/* PRATONTON (PRINT PREVIEW) & PILIHAN FORMAT SAIZ KERTAS PDF MODAL */}
      <PrintPreviewAndPdfModal
        isOpen={printModalMode !== null}
        mode={printModalMode || 'preview'}
        moduleType="surat"
        title={title || 'Surat Rasmi Pejabat'}
        defaultOrientation={orientation}
        margins={margins}
        headerText={headerText}
        footerText={footerText}
        showPageNumber={showPageNumber}
        suratWork={buildCurrentWorkObject()}
        onClose={() => setPrintModalMode(null)}
        onConfirmSavePdf={handleConfirmSavePdfWithSize}
        onSwitchMode={(nextMode) => setPrintModalMode(nextMode)}
      />

      {/* DIALOG PILIHAN JENIS FAIL SIMPAN (SURAT) */}
      <SaveFormatDialog
        isOpen={isSaveFormatDialogOpen}
        onClose={() => setIsSaveFormatDialogOpen(false)}
        moduleType="surat"
        fileName={title}
        onFileNameChange={setTitle}
        onSaveToLaciOnly={() => {
          const now = new Date();
          const timeStr = now.toLocaleTimeString('ms-MY', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const currentWork: SavedSuratWork = {
            ...buildCurrentWorkObject(),
            updatedAt: 'Hari ini, ' + timeStr,
          };
          onSaveToLaci(currentWork);
          showNotice(`"${currentWork.title}" berjaya disimpan ke Laci.`);
        }}
        options={[
          {
            id: 'docx',
            ext: '.DOCX',
            label: 'Dokumen Moden',
            description: 'Kekalkan warna, jadual, logo, templat & margin asal',
            recommended: true,
            onSelect: async () => {
              await handleSaveAsDocx('docx');
            },
          },
          {
            id: 'doc',
            ext: '.DOC',
            label: 'Dokumen Klasik',
            description: 'Format keserasian dokumen 97–2003 lengkap susun atur',
            onSelect: async () => {
              await handleSaveAsDocx('doc');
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
            id: 'html',
            ext: '.HTML',
            label: 'Halaman Web',
            description: 'Fail HTML kendiri untuk dibuka dalam pelayar web',
            onSelect: () => {
              handleDirectDualSaveSurat();
            },
          },
          {
            id: 'txt',
            ext: '.TXT',
            label: 'Teks Biasa',
            description: 'Salinan teks dokumen tanpa pemformatan',
            onSelect: () => {
              handleExportText();
            },
          },
        ]}
      />

      {/* LOCAL STORAGE & DEVICE FILE OPEN MODAL (.DOC / .DOCX) */}
      <LocalFileModal
        isOpen={isOpenModalOpen}
        mode="surat"
        savedWorks={savedWorks}
        onClose={() => setIsOpenModalOpen(false)}
        onSelectLocalWork={onOpenWork}
        onUploadDeviceFile={handleUploadWordFile}
      />


      {/* STICKY BOTTOM BAR: TUNJUK PEMBARIS + BAR MENU TAB UTAMA SURAT 2.0 */}
      <div
        style={{ bottom: 'var(--app-vv-bottom, 0px)' }}
        className="print:hidden fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-8 pointer-events-auto">
          <div
            ref={ribbonContainerRef}
            className="relative rounded-t-[20px] border-t border-x border-indigo-200 bg-white/95 backdrop-blur-md shadow-[0_-10px_30px_rgba(4,13,84,0.14)]"
          >
            {/* Always-mounted hidden file inputs shared across tabs */}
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

            {focusRibbonMode === null && (
              <div
                role="tablist"
                aria-label="Tab Menu Surat 2.0"
                className="bg-[#EEF2FF]/90 px-3 py-2 flex items-center justify-between gap-1.5 rounded-t-[19px]"
              >
                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto w-full pb-0.5">
                  {(
                    [
                      { key: 'file', label: 'Fail' },
                      { key: 'home', label: 'Tulis' },
                      { key: 'paragraph', label: 'Perenggan' },
                      { key: 'table', label: 'Jadual' },
                      { key: 'photo', label: 'Foto' },
                      { key: 'insert', label: 'Bubuh' },
                      { key: 'layout', label: 'Letak' },
                      { key: 'references', label: 'Rujukan' },
                      { key: 'review', label: 'Semak' },
                      { key: 'view', label: 'Paparan' },
                    ] as Array<{
                      key: WordRibbonTab;
                      label: string;
                    }>
                  ).map((t) => {
                    const isActive = ribbonTab === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-label={t.label}
                        title={t.label}
                        aria-selected={isActive}
                        aria-expanded={isActive}
                        data-active={isActive ? 'true' : undefined}
                        onClick={() =>
                          setRibbonTab((prev) => (prev === t.key ? null : t.key))
                        }
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 transition-all whitespace-nowrap shrink-0 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                          isActive
                            ? 'border-[#040D54] bg-[#3B71F6] text-white shadow-[0_6px_14px_rgba(59,113,246,0.32)]'
                            : 'border-indigo-200 bg-white/95 text-[#040D54] hover:bg-white hover:border-[#3B71F6] active:bg-[#3B71F6] active:text-white active:border-[#040D54]'
                        }`}
                      >
                        {t.key === 'file' ? (
                          <FolderOpen className="w-4 h-4 shrink-0" />
                        ) : t.key === 'home' ? (
                          <Pencil className="w-4 h-4 shrink-0" />
                        ) : t.key === 'paragraph' ? (
                          <AlignLeft className="w-4 h-4 shrink-0" />
                        ) : t.key === 'table' ? (
                          <TableIcon className="w-4 h-4 shrink-0" />
                        ) : t.key === 'photo' ? (
                          <ImageIcon className="w-4 h-4 shrink-0" />
                        ) : t.key === 'insert' ? (
                          <Plus className="w-4 h-4 shrink-0" />
                        ) : t.key === 'layout' ? (
                          <Columns2 className="w-4 h-4 shrink-0" />
                        ) : t.key === 'references' ? (
                          <BookMarked className="w-4 h-4 shrink-0" />
                        ) : t.key === 'review' ? (
                          <SpellCheck className="w-4 h-4 shrink-0" />
                        ) : (
                          <Eye className="w-4 h-4 shrink-0" />
                        )}
                        <span className="leading-none">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AUTO-LAUNCHED WRITING FOCUS HOME BAR (14 Icon-Only Controls + Top-Right ✓ Restore Tabs Button) */}
            {focusRibbonMode === 'home' && (
              <div className="relative bg-[#EEF2FF]/95 px-2.5 pt-2 pb-2 rounded-t-[19px]">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setFocusRibbonMode(null);
                    setRibbonTab(null);
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowPenomborMenu(false);
                    setShowTextScalingMenu(false);
                  }}
                  title="Tamat menulis — kembalikan tab menu utama"
                  aria-label="Tamat menulis dan kembalikan tab menu"
                  className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#3B71F6] hover:bg-[#2952C2] text-white border border-[#2952C2] shadow-md flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </button>

                {showFontTypeMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 w-[92vw] max-w-xl max-h-64 overflow-y-auto rounded-2xl bg-white border border-indigo-200 shadow-xl p-2 flex flex-wrap items-center gap-1.5">
                    {SURAT_FONT_OPTIONS.map((f) => (
                      <button
                        key={f.val}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleApplySuratFontFamily(f.val);
                          setShowFontTypeMenu(false);
                        }}
                        style={{ fontFamily: f.css }}
                        className={`min-h-[32px] px-3 py-1 text-[14px] font-bold rounded-xl border cursor-pointer ${
                          activeToolbarFont === f.val
                            ? 'bg-[#3B71F6] text-white border-[#2952C2]'
                            : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                {showFontSizeMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 max-w-[92vw] rounded-2xl bg-white border border-indigo-200 shadow-xl p-2 flex flex-wrap items-center gap-1.5">
                    {SURAT_FONT_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setFontSize(sz);
                          setShowFontSizeMenu(false);
                        }}
                        className={`min-h-[32px] px-3 py-1 text-[14px] font-mono font-bold rounded-xl border cursor-pointer ${
                          fontSize === sz
                            ? 'bg-[#3B71F6] text-white border-[#2952C2]'
                            : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                )}

                {showFontColorMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-indigo-200 shadow-xl p-2.5">
                    <ClassicPaletteGrid
                      selectedColor={activeToolbarColor || '#0A0A0A'}
                      onSelectColor={(hex) => {
                        handleApplySuratFontColor(hex);
                        setShowFontColorMenu(false);
                      }}
                    />
                  </div>
                )}

                {showFontBgMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-indigo-200 shadow-xl p-2.5 space-y-2">
                    <ClassicPaletteGrid
                      selectedColor={fontBgColor || '#FFFF00'}
                      onSelectColor={(hex) => {
                        handleApplySuratFontBgColor(hex);
                        setShowFontBgMenu(false);
                      }}
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleApplySuratFontBgColor('');
                        setShowFontBgMenu(false);
                      }}
                      className="px-3 py-1 text-[14px] font-bold bg-[#EEF2FF] text-[#040D54] rounded-xl border border-indigo-200 cursor-pointer"
                    >
                      Tiada Latar Teks
                    </button>
                  </div>
                )}

                {showPenomborMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-indigo-200 shadow-xl p-2 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleInsertPenomborList('number');
                        setShowPenomborMenu(false);
                      }}
                      className="min-h-[32px] px-3 py-1 rounded-xl bg-[#3B71F6] text-white text-[14px] font-bold cursor-pointer"
                    >
                      1. 2. 3.
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleInsertPenomborList('bullet');
                        setShowPenomborMenu(false);
                      }}
                      className="min-h-[32px] px-3 py-1 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[14px] font-bold cursor-pointer"
                    >
                      • Bullet
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleInsertPenomborList('alpha');
                        setShowPenomborMenu(false);
                      }}
                      className="min-h-[32px] px-3 py-1 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[14px] font-bold cursor-pointer"
                    >
                      a) b) c)
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleInsertPenomborList('roman');
                        setShowPenomborMenu(false);
                      }}
                      className="min-h-[32px] px-3 py-1 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[14px] font-bold cursor-pointer"
                    >
                      i. ii. iii.
                    </button>
                  </div>
                )}

                {showTextScalingMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-indigo-200 shadow-xl p-2.5 space-y-2 min-w-[260px]">
                    <div className="flex items-center justify-between gap-2 text-[13px] font-bold text-[#040D54]">
                      <span>Line Spacing</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() =>
                            setLineSpacing((prev) =>
                              prev === '2.0' ? '1.5' : prev === '1.5' ? '1.15' : '1.0'
                            )
                          }
                          className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono w-10 text-center">
                          {lineSpacing}
                        </span>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() =>
                            setLineSpacing((prev) =>
                              prev === '1.0' ? '1.15' : prev === '1.15' ? '1.5' : '2.0'
                            )
                          }
                          className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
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
                          onClick={() =>
                            setLetterSpacingPx((v) => Math.max(0, v - 0.5))
                          }
                          className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono w-10 text-center">
                          {letterSpacingPx}px
                        </span>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() =>
                            setLetterSpacingPx((v) => Math.min(8, v + 0.5))
                          }
                          className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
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
                          onClick={() =>
                            setParagraphSpacingPx((v) => Math.max(0, v - 2))
                          }
                          className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono w-10 text-center">
                          {paragraphSpacingPx}px
                        </span>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() =>
                            setParagraphSpacingPx((v) => Math.min(28, v + 2))
                          }
                          className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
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
                      void handleEditClipboardAction('cut');
                    }}
                    title="Potong (Ctrl+X)"
                    aria-label="Potong (Ctrl+X)"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]"
                  >
                    <Scissors className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Potong</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      void handleEditClipboardAction('copy');
                    }}
                    title="Salin (Ctrl+C)"
                    aria-label="Salin (Ctrl+C)"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]"
                  >
                    <Copy className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Salin</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      void handleEditClipboardAction('paste');
                    }}
                    title="Tampal (Ctrl+V)"
                    aria-label="Tampal (Ctrl+V)"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]"
                  >
                    <ClipboardPaste className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tampal</span>
                  </button>
                  <div className="h-9 w-px bg-indigo-200/90 mx-0.5 shrink-0" />
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleFormatCommand('bold');
                    }}
                    title="Bold"
                    aria-label="Bold"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      subjectBold
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Bold className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tebal</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleFormatCommand('italic');
                    }}
                    title="Italic"
                    aria-label="Italic"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      subjectItalic
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Italic className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Condong</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleFormatCommand('strikeThrough');
                    }}
                    title="Strike"
                    aria-label="Strike"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      subjectStrike
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Strikethrough className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Coret</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleFormatCommand('underline');
                    }}
                    title="Underline"
                    aria-label="Underline"
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      subjectUnderline
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Underline className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Garis</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      cycleSuratAlign();
                    }}
                    title="Tukar Jajar (Kiri / Justify / Tengah / Kanan)"
                    aria-label="Jajar Teks"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {textAlign === 'justify' ? (
                      <AlignJustify className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    ) : textAlign === 'center' ? (
                      <AlignCenter className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    ) : textAlign === 'right' ? (
                      <AlignRight className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    ) : (
                      <AlignLeft className="w-4 h-4 text-[#3B71F6] shrink-0" />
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
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      showFontTypeMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      showFontSizeMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      showFontColorMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      showFontBgMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                    className={`min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      showPenomborMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                    className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                      showTextScalingMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Scaling className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Jarak</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setIsTextArtModalOpen(true);
                    }}
                    title="Kotak Teks (TextArt Studio)"
                    aria-label="Kotak Teks"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[54px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Kotak Teks</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuratIndentStep(DEFAULT_INDENT_STEP_PX);
                    }}
                    title="Indent Right"
                    aria-label="Indent Right"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <IndentIncrease className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Inden +</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSuratIndentStep(-DEFAULT_INDENT_STEP_PX);
                    }}
                    title="Indent Left"
                    aria-label="Indent Left"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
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
                    className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap ${
                      showChangeCaseMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <span className="text-[14px] font-extrabold leading-none">Aa</span>
                    <span className="leading-none">Tukar</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleOpenSuratPautanDialog();
                    }}
                    title="Pautan (HTTP Hyperlink)"
                    aria-label="Pautan"
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[50px] px-2.5 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                  >
                    <Link2 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Pautan</span>
                  </button>
                </div>
                {showChangeCaseMenu && (
                  <div className="mt-1.5">
                    <TukarCasePanel
                      isOpen={showChangeCaseMenu}
                      onSelectMode={(mode) => {
                        handleApplySuratChangeCase(mode);
                        setShowChangeCaseMenu(false);
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* AUTO-LAUNCHED TABLE FOCUS BAR (Swipe Kiri/Kanan + Top-Right ✓ Restore Tabs Button) */}
            {focusRibbonMode === 'table' && (
              <div className="relative bg-[#EEF2FF]/95 px-2.5 pt-2 pb-2 rounded-t-[19px]">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setFocusRibbonMode(null);
                    setRibbonTab(null);
                  }}
                  title="Tamat suntingan jadual — kembalikan tab menu utama"
                  aria-label="Tamat suntingan jadual dan kembalikan tab menu"
                  className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#3B71F6] hover:bg-[#2952C2] text-white border border-[#2952C2] shadow-md flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </button>

                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowGarisSelDialog(true)}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      showGarisSelDialog
                        ? 'bg-[#3B71F6] text-white border-[#040D54]'
                        : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54]'
                    }`}
                  >
                    <Grid className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Garis Sel</span>
                  </button>

                  <div className="min-h-[52px] flex items-center gap-1.5 px-2.5 py-1 bg-white border border-indigo-200 rounded-xl shrink-0">
                    <span className="text-[12px] font-bold text-[#2952C2] whitespace-nowrap">
                      Jadual:
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      aria-label="Bilangan Baris Jadual"
                      value={tableRowCount}
                      onChange={(e) =>
                        setTableRowCount(
                          Math.max(1, Math.min(25, Number(e.target.value) || 1))
                        )
                      }
                      className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-[#EEF2FF]/60 border border-indigo-200 rounded-lg"
                    />
                    <span className="text-[13px] font-bold text-[#040D54]">×</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      aria-label="Bilangan Lajur Jadual"
                      value={tableColCount}
                      onChange={(e) =>
                        setTableColCount(
                          Math.max(1, Math.min(10, Number(e.target.value) || 1))
                        )
                      }
                      className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-[#EEF2FF]/60 border border-indigo-200 rounded-lg"
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleInsertCustomTable}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[42px] min-w-[46px] px-2 py-1 bg-white text-[#040D54] border-2 border-indigo-200 text-[11px] font-bold leading-none rounded-xl hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap cursor-pointer transition-all"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span className="leading-none">Meja</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleToggleSuratPilihBarisLajur}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      isSuratMultiSelectMode || suratTableRange?.isOpen
                        ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                        : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <CopyCheck className="w-4 h-4 shrink-0" />
                    <span className="leading-none">
                      {isSuratMultiSelectMode || suratTableRange?.isOpen
                        ? '✓ Pilih Baris/Lajur'
                        : 'Pilih Baris/Lajur'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('add_row')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Rows3 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Tambah Baris</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('delete_row')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="leading-none">Padam Baris</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('add_col')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Columns3 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Tambah Lajur</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('delete_col')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="leading-none">Padam Lajur</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('split_cell')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Split className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Kerat Sel</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('merge_cell')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Merge className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Gabung Sel</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('split_table')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Split className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Kerat Meja</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => executeSuratTableActionDirect('merge_table')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Merge className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Gabung Meja</span>
                  </button>
                </div>
              </div>
            )}

            {/* AUTO-LAUNCHED PHOTO & GRAFIK FOCUS BAR (Swipe Kiri/Kanan + Top-Right ✓ Restore Tabs Button) */}
            {focusRibbonMode === 'photo' && (
              <div className="relative bg-[#EEF2FF]/95 px-2.5 pt-2 pb-2 rounded-t-[19px]">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setFocusRibbonMode(null);
                    setRibbonTab(null);
                    closeRibbonMenus();
                  }}
                  title="Tamat suntingan foto — kembalikan tab menu utama"
                  aria-label="Tamat suntingan foto dan kembalikan tab menu"
                  className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#3B71F6] hover:bg-[#2952C2] text-white border border-[#2952C2] shadow-md flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </button>

                {showTindihFotoMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 p-2 bg-white border border-indigo-200 rounded-xl shadow-xl flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        insertDeviceImageRef.current?.click();
                        setShowTindihFotoMenu(false);
                      }}
                      className="min-h-[34px] px-3 py-1.5 bg-[#3B71F6] text-white text-[14px] font-bold rounded-lg hover:bg-[#2952C2] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Dari Peranti</span>
                    </button>

                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowLukisInsertPicker((v) => !v);
                        setShowTindihFotoMenu(false);
                      }}
                      className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-indigo-200 text-[14px] font-bold rounded-lg hover:bg-[#EEF2FF] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#3B71F6]" />
                      <span>Dari Lukis 2.0 ({lukisWorks.length})</span>
                    </button>
                  </div>
                )}

                {showLukisInsertPicker && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 p-3 rounded-2xl bg-white border border-indigo-200 shadow-xl space-y-2 max-h-[45vh] overflow-y-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-bold text-[#040D54]">
                        Pilih Gambar / Kolaj Dari Lukis 2.0:
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowLukisInsertPicker(false)}
                        className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {lukisWorks.length === 0 ? (
                      <p className="text-[13px] text-slate-600">
                        Tiada hasil karya Lukis 2.0 tersimpan.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {lukisWorks.map((lw) => (
                          <button
                            key={lw.id}
                            type="button"
                            onClick={() => {
                              if (lw.imageDataUrl) {
                                insertImageHtmlIntoSurat(lw.imageDataUrl, lw.title);
                                setShowLukisInsertPicker(false);
                              }
                            }}
                            className="p-2 rounded-xl bg-[#EEF2FF]/60 hover:bg-indigo-100 border border-indigo-200 flex items-center gap-2 text-[14px] font-bold cursor-pointer"
                          >
                            <img
                              src={lw.imageDataUrl}
                              alt={lw.title}
                              className="w-10 h-10 rounded object-cover border border-indigo-200 bg-white"
                            />
                            <span>{lw.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {showWarnaMenu && (() => {
                  const media = getActiveSuratMediaState();
                  const curFill =
                    media?.kind === 'textart'
                      ? media.item.fillColor || suratShapeFillColor
                      : suratShapeFillColor;
                  const curStroke =
                    media?.kind === 'textart'
                      ? media.item.strokeColor || suratShapeStrokeColor
                      : suratShapeStrokeColor;
                  const curStrokeWidth =
                    media?.kind === 'textart'
                      ? media.item.strokeWidth ?? suratShapeStrokeWidth
                      : suratShapeStrokeWidth;
                  return (
                    <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[55vh] overflow-y-auto">
                      <WarnaPanel
                        fillColor={curFill}
                        strokeColor={curStroke}
                        strokeWidth={curStrokeWidth}
                        onSelectFillColor={handleSuratWarnaFill}
                        onSelectStrokeColor={handleSuratWarnaStroke}
                        onSelectStrokeWidth={handleSuratWarnaStrokeWidth}
                        onClose={() => setShowWarnaMenu(false)}
                        targetLabel={
                          media?.kind === 'textart'
                            ? 'TextArt'
                            : media?.kind === 'image'
                            ? 'Gambar / Bentuk'
                            : 'Shapes / TextArt'
                        }
                      />
                    </div>
                  );
                })()}

                {showTembusMenu && (() => {
                  const media = getActiveSuratMediaState();
                  const curPct =
                    media?.kind === 'textart'
                      ? media.item.opacityPct || 0
                      : media?.kind === 'image'
                      ? Number(media.img.dataset.opacityPct || '0') || 0
                      : 0;
                  return (
                    <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50">
                      <TembusPanel
                        valuePct={curPct}
                        onChangePct={handleSuratTembusPct}
                        onClose={() => setShowTembusMenu(false)}
                        targetLabel={
                          media?.kind === 'textart' ? 'TextArt' : 'Gambar / Bentuk'
                        }
                      />
                    </div>
                  );
                })()}

                {showBgMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 p-3 rounded-2xl bg-white border border-indigo-200 shadow-xl space-y-2 max-h-[55vh] overflow-y-auto">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-100">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            { key: 'solid', label: '1. Solid' },
                            { key: 'gradient', label: '2. Gradient' },
                            { key: 'image', label: '3. Pilih Gambar' },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => setBgModeTab(m.key)}
                            className={`min-h-[32px] px-3 py-1 rounded-xl text-[14px] font-bold border cursor-pointer ${
                              bgModeTab === m.key
                                ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                : 'border-indigo-200 bg-[#EEF2FF]/60 text-[#040D54]'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBgMenu(false)}
                        className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {bgModeTab === 'solid' && (
                      <ClassicPaletteGrid
                        selectedColor={pageColor || '#FFFFFF'}
                        onSelectColor={(hex) => {
                          setPageColor(hex);
                          setBackgroundGradient(undefined);
                          setBackgroundImageUrl(undefined);
                          setShowBgMenu(false);
                        }}
                      />
                    )}
                    {bgModeTab === 'gradient' && (
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: 'Biru Lembut', val: 'linear-gradient(135deg, #FFFFFF 0%, #DBEAFE 100%)' },
                          { label: 'Krim Klasik', val: 'linear-gradient(135deg, #FFFBEB 0%, #FDE68A 100%)' },
                          { label: 'Perak Korporat', val: 'linear-gradient(135deg, #F8FAFC 0%, #CBD5E1 100%)' },
                          { label: 'Zamrud Halus', val: 'linear-gradient(135deg, #ECFDF5 0%, #A7F3D0 100%)' },
                        ].map((g) => (
                          <button
                            key={g.label}
                            type="button"
                            onClick={() => {
                              setBackgroundGradient(g.val);
                              setBackgroundImageUrl(undefined);
                              setShowBgMenu(false);
                            }}
                            style={{ backgroundImage: g.val }}
                            className="min-h-[32px] px-3 py-1 rounded-xl text-[14px] font-bold text-[#0A0A0A] border border-indigo-200 cursor-pointer"
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {bgModeTab === 'image' && (
                      <button
                        type="button"
                        onClick={() => {
                          bgImageUploadRef.current?.click();
                          setShowBgMenu(false);
                        }}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#3B71F6] text-white text-[14px] font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>Pilih Gambar Latar Dari Peranti</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setShowTindihFotoMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showTindihFotoMenu || showLukisInsertPicker
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <span className="flex items-center gap-0.5 shrink-0">
                      <ImageIcon className="w-4 h-4" />
                      <ChevronDown className="w-3 h-3" />
                    </span>
                    <span className="leading-none">Gambar</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowLukisInsertPicker(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setShowBgMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showBgMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Palette className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Gambar Latar</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowLukisInsertPicker(false);
                      setShowBgMenu(false);
                      setShowTembusMenu(false);
                      setShowWarnaMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showWarnaMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showTembusMenu
                        ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                        : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                    }`}
                  >
                    <Layers className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tembus</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      closeRibbonMenus();
                      handlePilihanGambarQuickAction('front');
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 hover:bg-[#EEF2FF] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BringToFront className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Bawa Depan Teks</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      closeRibbonMenus();
                      handlePilihanGambarQuickAction('back');
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 hover:bg-[#EEF2FF] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <SendToBack className="w-4 h-4 text-[#3B71F6] shrink-0" />
                    <span className="leading-none">Bawa Belakang Teks</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleDeleteSelectedPhotoTabItem}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="leading-none">Padam</span>
                  </button>
                </div>
              </div>
            )}

            {/* POP-OUT RIBBON TAB PANELS */}
            {ribbonTab !== null && focusRibbonMode === null && (
              <div className="absolute left-0 right-0 bottom-full mb-1 z-40 p-3.5 rounded-2xl bg-white/98 backdrop-blur-md border-2 border-indigo-200 shadow-[0_-20px_50px_rgba(4,13,84,0.18)] max-h-[68vh] overflow-y-auto">
                {/* 1. TAB FAIL (Butang Berikon + Teks Menegak: Baru, Buka, Simpan, Cetak, Info) */}
                {ribbonTab === 'file' && (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5">
                        {/* 1. Baru */}
                        <button
                          type="button"
                          onClick={() => {
                            handleResetBlankLetter();
                            closeRibbonMenus();
                          }}
                          title="Baru"
                          aria-label="Baru"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <FilePlus className="w-5 h-5 text-[#3B71F6] shrink-0" />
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
                          className="min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <FolderOpen className="w-5 h-5 text-[#3B71F6] shrink-0" />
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
                          className={`min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl border-2 text-[13px] font-extrabold flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer ${
                            isSaveFormatDialogOpen
                              ? 'bg-[#3B71F6] text-white border-[#040D54] shadow-[0_4px_12px_rgba(59,113,246,0.32)]'
                              : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54]'
                          }`}
                        >
                          <Save
                            className={`w-5 h-5 shrink-0 ${
                              isSaveFormatDialogOpen ? 'text-white' : 'text-[#3B71F6]'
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
                          className={`min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl border-2 text-[13px] font-extrabold flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer ${
                            fileSubMenu === 'cetak'
                              ? 'bg-[#3B71F6] text-white border-[#040D54] shadow-[0_4px_12px_rgba(59,113,246,0.32)]'
                              : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54]'
                          }`}
                        >
                          <Printer
                            className={`w-5 h-5 shrink-0 ${
                              fileSubMenu === 'cetak' ? 'text-white' : 'text-[#3B71F6]'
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
                          className={`min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl border-2 text-[13px] font-extrabold flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer ${
                            fileSubMenu === 'info'
                              ? 'bg-[#3B71F6] text-white border-[#040D54] shadow-[0_4px_12px_rgba(59,113,246,0.32)]'
                              : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54]'
                          }`}
                        >
                          <Info
                            className={`w-5 h-5 shrink-0 ${
                              fileSubMenu === 'info' ? 'text-white' : 'text-[#3B71F6]'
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
                              currentModule: 'surat',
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
                          className="min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <LayoutTemplate className="w-5 h-5 text-[#3B71F6] shrink-0" />
                          <span>Templat</span>
                        </button>

                        {/* 7. Unsur */}
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            openUnsurBottomSheet({
                              currentModule: 'surat',
                              onSelectUnsur: ({ dataUrl, title: unsurTitle, category }) => {
                                if (category === 'Bentuk') {
                                  insertShapeHtmlIntoSurat(dataUrl);
                                } else {
                                  insertImageHtmlIntoSurat(dataUrl, unsurTitle);
                                }
                              },
                            });
                          }}
                          title="Unsur"
                          aria-label="Unsur"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Shapes className="w-5 h-5 text-[#3B71F6] shrink-0" />
                          <span>Unsur</span>
                        </button>

                        {/* 8. Simpan Sebagai */}
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            setIsSaveFormatDialogOpen(true);
                          }}
                          title="Simpan Sebagai"
                          aria-label="Simpan Sebagai"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[74px] px-3 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Download className="w-5 h-5 text-[#3B71F6] shrink-0" />
                          <span>Simpan Sbg</span>
                        </button>

                        {/* 9. Tutup Dokumen */}
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            handleCloseSuratDocument();
                          }}
                          title="Tutup Dokumen"
                          aria-label="Tutup Dokumen"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[68px] px-3 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <FileX className="w-5 h-5 text-rose-500 shrink-0" />
                          <span>Tutup</span>
                        </button>

                        {/* 10. Buat Asal & Buat Semula */}
                        <button
                          type="button"
                          onClick={handleUndoSurat}
                          title="Buat Asal"
                          aria-label="Buat Asal"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[64px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Undo2 className="w-5 h-5 text-[#3B71F6] shrink-0" />
                          <span>Asal</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleRedoSurat}
                          title="Buat Semula"
                          aria-label="Buat Semula"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[64px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Redo2 className="w-5 h-5 text-[#3B71F6] shrink-0" />
                          <span>Semula</span>
                        </button>

                        {/* 11. Papan Klip & Navigasi Pantas */}
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleEditClipboardAction('cut')}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[60px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Scissors className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span>Potong</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleEditClipboardAction('copy')}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[60px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Copy className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span>Salin</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleEditClipboardAction('paste')}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[60px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <ClipboardPaste className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span>Tampal</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleEditClipboardAction('selectAll')}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[68px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <CopyCheck className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span>Pilih Semua</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            setIsGoToPageOpen(true);
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[68px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <Navigation className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span>Ke Halaman</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            setIsWordCountOpen(true);
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[58px] min-w-[70px] px-2.5 py-2 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-extrabold hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                        >
                          <FileSearch className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span>Kira Kata</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <label
                          htmlFor="surat-file-title"
                          className="text-[13px] font-bold text-[#040D54] whitespace-nowrap shrink-0"
                        >
                          Tajuk Fail:
                        </label>
                        <input
                          id="surat-file-title"
                          type="text"
                          value={title}
                          placeholder="Taip nama fail surat..."
                          onChange={(e) => setTitle(e.target.value)}
                          className="min-h-[38px] px-3 py-1 text-[13px] font-semibold bg-white rounded-2xl border-2 border-indigo-200 text-[#040D54] w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
                        />
                      </div>
                    </div>

                    {/* Sub-Menu Simpan */}
                    {fileSubMenu === 'simpan' && (
                      <div className="p-2.5 rounded-2xl bg-[#EEF2FF]/70 border-2 border-indigo-200 shadow-sm flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            handleDirectDualSaveSurat();
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[54px] min-w-[96px] px-3 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-bold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-[#3B71F6]" />
                          <span>Save As .html</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleSaveAsDocx('doc');
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[54px] min-w-[92px] px-3 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-bold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                        >
                          <Save className="w-4 h-4 text-[#3B71F6]" />
                          <span>Save As .doc</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleSaveAsDocx('docx');
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[54px] min-w-[96px] px-3 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-bold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-[#3B71F6]" />
                          <span>Save As .docx</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleExportText();
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[54px] min-w-[88px] px-3 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-bold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-[#3B71F6]" />
                          <span>Export .txt</span>
                        </button>
                      </div>
                    )}

                    {/* Sub-Menu Cetak */}
                    {fileSubMenu === 'cetak' && (
                      <div className="p-2.5 rounded-2xl bg-[#EEF2FF]/70 border-2 border-indigo-200 shadow-sm flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            handleOpenPratonton();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[54px] min-w-[84px] px-3.5 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-bold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                        >
                          <Eye className="w-4 h-4 text-[#3B71F6]" />
                          <span>Pratonton</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            handlePrintAsPdf();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[54px] min-w-[96px] px-3.5 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-indigo-200 text-[13px] font-bold hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                        >
                          <Printer className="w-4 h-4 text-[#3B71F6]" />
                          <span>Print as PDF</span>
                        </button>
                      </div>
                    )}

                    {/* Sub-Menu Info */}
                    {fileSubMenu === 'info' && (
                      <div className="p-2.5 rounded-2xl bg-gradient-to-r from-[#040D54] via-[#2952C2] to-[#3B71F6] text-white border-2 border-indigo-200 shadow-lg flex flex-wrap items-center justify-between gap-2 min-w-[260px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white text-[#2952C2] font-serif text-[13px] font-black shrink-0 shadow-sm">
                            S
                          </span>
                          <span className="text-[13px] font-extrabold tracking-tight truncate">
                            Surat 2.0 — [{title || 'Surat_Kosong'}.{fileFormat}]
                          </span>
                        </div>
                        <span className="font-mono text-[12px] bg-white/15 px-2.5 py-0.5 rounded-lg whitespace-nowrap">
                          Auto-Save: {lastAutoSaveTime}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. TAB HOME (14 Icon-Only Controls) */}
                {ribbonTab === 'home' && (
                  <div className="space-y-2">
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          void handleEditClipboardAction('cut');
                        }}
                        title="Potong (Ctrl+X)"
                        aria-label="Potong (Ctrl+X)"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]"
                      >
                        <Scissors className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Potong</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          void handleEditClipboardAction('copy');
                        }}
                        title="Salin (Ctrl+C)"
                        aria-label="Salin (Ctrl+C)"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]"
                      >
                        <Copy className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Salin</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          void handleEditClipboardAction('paste');
                        }}
                        title="Tampal (Ctrl+V)"
                        aria-label="Tampal (Ctrl+V)"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]"
                      >
                        <ClipboardPaste className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Tampal</span>
                      </button>
                      <div className="h-9 w-px bg-indigo-200/90 mx-0.5 shrink-0" />
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleFormatCommand('bold');
                        }}
                        title="Bold"
                        aria-label="Bold"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          subjectBold
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Bold className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Tebal</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleFormatCommand('italic');
                        }}
                        title="Italic"
                        aria-label="Italic"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          subjectItalic
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Italic className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Condong</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleFormatCommand('strikeThrough');
                        }}
                        title="Strike"
                        aria-label="Strike"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          subjectStrike
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Strikethrough className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Coret</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleFormatCommand('underline');
                        }}
                        title="Underline"
                        aria-label="Underline"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          subjectUnderline
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Underline className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Garis</span>
                      </button>
                      <button
                        type="button"
                        onClick={cycleSuratAlign}
                        title="Jajar (Kiri / Justify / Tengah / Kanan)"
                        aria-label="Jajar Teks"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {textAlign === 'justify' ? (
                          <AlignJustify className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        ) : textAlign === 'center' ? (
                          <AlignCenter className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        ) : textAlign === 'right' ? (
                          <AlignRight className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        ) : (
                          <AlignLeft className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        )}
                        <span className="leading-none">Jajar</span>
                      </button>
                      <button
                        type="button"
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
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          showFontTypeMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Type className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Fon</span>
                      </button>
                      <button
                        type="button"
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
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          showFontSizeMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <ALargeSmall className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Saiz</span>
                      </button>
                      <button
                        type="button"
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
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          showFontColorMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Palette className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Warna</span>
                      </button>
                      <button
                        type="button"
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
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          showFontBgMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                        className={`min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          showPenomborMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                        className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                          showTextScalingMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Scaling className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Jarak</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          setIsTextArtModalOpen(true);
                        }}
                        title="Kotak Teks (TextArt Studio)"
                        aria-label="Kotak Teks"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[54px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Kotak Teks</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuratIndentStep(DEFAULT_INDENT_STEP_PX)}
                        title="Indent Right"
                        aria-label="Indent Right"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <IndentIncrease className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Inden +</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuratIndentStep(-DEFAULT_INDENT_STEP_PX)}
                        title="Indent Left"
                        aria-label="Indent Left"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer"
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
                        className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap ${
                          showChangeCaseMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <span className="text-[14px] font-extrabold leading-none">Aa</span>
                        <span className="leading-none">Tukar</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleOpenSuratPautanDialog}
                        title="Pautan (HTTP Hyperlink)"
                        aria-label="Pautan"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[50px] px-2.5 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Link2 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Pautan</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleStepSuratFontSize(1)}
                        title="Besarkan Saiz Fon"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <span className="text-[14px] font-extrabold text-[#3B71F6] leading-none">A+</span>
                        <span className="leading-none">Besar</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleStepSuratFontSize(-1)}
                        title="Kecilkan Saiz Fon"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <span className="text-[14px] font-extrabold text-[#3B71F6] leading-none">A-</span>
                        <span className="leading-none">Kecil</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleSuperSub('super')}
                        title="Superskrip"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Superscript className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Super</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleSuperSub('sub')}
                        title="Subskrip"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Subscript className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Sub</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleInlineDecor('double-underline')}
                        title="Garis Bawah Ganda"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[54px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <span className="text-[14px] font-extrabold underline decoration-double text-[#3B71F6] leading-none">U</span>
                        <span className="leading-none">Garis 2x</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleInlineDecor('word-underline')}
                        title="Garis Bawah Perkataan"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[56px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <span className="text-[12px] font-extrabold underline text-[#3B71F6] leading-none">A B</span>
                        <span className="leading-none">Garis Kata</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleInlineDecor('all-caps')}
                        title="All Caps (Huruf Besar Semua)"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <span className="text-[13px] font-extrabold text-[#3B71F6] leading-none">AA</span>
                        <span className="leading-none">All Caps</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleInlineDecor('small-caps')}
                        title="Small Caps"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[58px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <span className="text-[13px] font-extrabold text-[#3B71F6] leading-none" style={{ fontVariant: 'small-caps' }}>Aa</span>
                        <span className="leading-none">Small Caps</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleToggleInlineDecor('hidden')}
                        title="Teks Tersembunyi"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[56px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <EyeOff className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Sorok</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setIsFontDialogOpen(true)}
                        title="Dialog Fon Lengkap"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[56px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Type className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Dialog Fon</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleClearCharFormat}
                        title="Padam Format Huruf"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[58px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Eraser className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Padam Fmt</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleCopySuratFormat()}
                        title="Salin Format (Format Painter)"
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[60px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap ${
                          copiedSuratFormat
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Paintbrush className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Salin Fmt</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handlePasteSuratFormat()}
                        title="Tampal Format"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[60px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Brush className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Tampal Fmt</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setIsStylesPaneOpen(true)}
                        title="Panel Gaya (Normal, Heading 1–3)"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                      >
                        <Sparkles className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Gaya</span>
                      </button>
                    </div>

                    <TukarCasePanel
                      isOpen={showChangeCaseMenu}
                      onSelectMode={(mode) => {
                        handleApplySuratChangeCase(mode);
                        setShowChangeCaseMenu(false);
                      }}
                    />

                    {showFontTypeMenu && (
                      <div className="p-2 bg-white border border-indigo-200 rounded-xl max-h-52 overflow-y-auto flex flex-wrap items-center gap-1.5">
                        {SURAT_FONT_OPTIONS.map((f) => (
                          <button
                            key={f.val}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              handleApplySuratFontFamily(f.val);
                              setShowFontTypeMenu(false);
                            }}
                            style={{ fontFamily: f.css }}
                            className={`min-h-[32px] px-3 py-1 text-[14px] font-bold rounded-lg border cursor-pointer ${
                              activeToolbarFont === f.val
                                ? 'bg-[#3B71F6] text-white border-[#2952C2]'
                                : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {showFontSizeMenu && (
                      <div className="p-2 bg-white border border-indigo-200 rounded-xl flex flex-wrap items-center gap-1.5">
                        {SURAT_FONT_SIZES.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setFontSize(sz);
                              setShowFontSizeMenu(false);
                            }}
                            className={`min-h-[32px] px-3 py-1 text-[14px] font-mono font-bold rounded-lg border cursor-pointer ${
                              fontSize === sz
                                ? 'bg-[#3B71F6] text-white border-[#2952C2]'
                                : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    )}

                    {showFontColorMenu && (
                      <div className="p-2 bg-white border border-indigo-200 rounded-xl space-y-1.5">
                        <ClassicPaletteGrid
                          selectedColor={activeToolbarColor || '#0A0A0A'}
                          onSelectColor={(hex) => {
                            handleApplySuratFontColor(hex);
                            setShowFontColorMenu(false);
                          }}
                        />
                      </div>
                    )}

                    {showFontBgMenu && (
                      <div className="p-2 bg-white border border-indigo-200 rounded-xl space-y-1.5">
                        <ClassicPaletteGrid
                          selectedColor={fontBgColor || '#FFFF00'}
                          onSelectColor={(hex) => {
                            handleApplySuratFontBgColor(hex);
                            setShowFontBgMenu(false);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleApplySuratFontBgColor('');
                            setShowFontBgMenu(false);
                          }}
                          className="px-3 py-1 text-[14px] font-bold bg-[#EEF2FF] text-[#040D54] rounded-lg border border-indigo-200 cursor-pointer"
                        >
                          Tiada Latar Teks
                        </button>
                      </div>
                    )}

                    {showPenomborMenu && (
                      <div className="p-2 bg-white border border-indigo-200 rounded-xl flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertPenomborList('number');
                            setShowPenomborMenu(false);
                          }}
                          className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-[#3B71F6] text-white rounded-lg cursor-pointer"
                        >
                          1. 2. 3.
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertPenomborList('bullet');
                            setShowPenomborMenu(false);
                          }}
                          className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-indigo-200 rounded-lg cursor-pointer"
                        >
                          • Bullet
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertPenomborList('alpha');
                            setShowPenomborMenu(false);
                          }}
                          className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-indigo-200 rounded-lg cursor-pointer"
                        >
                          a) b) c)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertPenomborList('roman');
                            setShowPenomborMenu(false);
                          }}
                          className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-indigo-200 rounded-lg cursor-pointer"
                        >
                          i. ii. iii.
                        </button>
                      </div>
                    )}

                    {showTextScalingMenu && (
                      <div className="p-2.5 bg-white border border-indigo-200 rounded-xl flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                          <span>Line Spacing:</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLineSpacing((prev) =>
                                prev === '2.0' ? '1.5' : prev === '1.5' ? '1.15' : '1.0'
                              )
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono">{lineSpacing}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLineSpacing((prev) =>
                                prev === '1.0' ? '1.15' : prev === '1.15' ? '1.5' : '2.0'
                              )
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                          <span>Text Spacing:</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLetterSpacingPx((v) => Math.max(0, v - 0.5))
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono">{letterSpacingPx}px</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLetterSpacingPx((v) => Math.min(8, v + 0.5))
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                          <span>Paragraph Spacing:</span>
                          <button
                            type="button"
                            onClick={() =>
                              setParagraphSpacingPx((v) => Math.max(0, v - 2))
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono">{paragraphSpacingPx}px</span>
                          <button
                            type="button"
                            onClick={() =>
                              setParagraphSpacingPx((v) => Math.min(28, v + 2))
                            }
                            className="w-7 h-7 rounded-lg border border-indigo-200 bg-white font-bold cursor-pointer"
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
                          setShowGarisSelDialog(true);
                        }}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                          showGarisSelDialog
                            ? 'bg-[#3B71F6] text-white border-[#040D54]'
                            : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54]'
                        }`}
                      >
                        <Grid className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Garis Sel</span>
                      </button>

                      <div className="min-h-[52px] flex items-center gap-1.5 px-2.5 py-1 bg-[#EEF2FF] border border-indigo-200 rounded-xl shrink-0">
                        <span className="text-[12px] font-bold text-[#2952C2] whitespace-nowrap">
                          Jadual:
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={25}
                          aria-label="Bilangan Baris Jadual"
                          value={tableRowCount}
                          onChange={(e) =>
                            setTableRowCount(
                              Math.max(1, Math.min(25, Number(e.target.value) || 1))
                            )
                          }
                          className="w-12 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-indigo-200 rounded-lg"
                        />
                        <span className="text-[13px] font-bold text-[#040D54]">×</span>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          aria-label="Bilangan Lajur Jadual"
                          value={tableColCount}
                          onChange={(e) =>
                            setTableColCount(
                              Math.max(1, Math.min(10, Number(e.target.value) || 1))
                            )
                          }
                          className="w-12 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-indigo-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertCustomTable();
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[42px] min-w-[46px] px-2 py-1 bg-white text-[#040D54] border-2 border-indigo-200 text-[11px] font-bold leading-none rounded-xl hover:bg-[#EEF2FF] active:bg-[#3B71F6] active:text-white active:border-[#040D54] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap cursor-pointer transition-all"
                        >
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                          <span className="leading-none">Meja</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          closeRibbonMenus();
                          handleToggleSuratPilihBarisLajur();
                        }}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          isSuratMultiSelectMode || suratTableRange?.isOpen
                            ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                            : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <CopyCheck className="w-4 h-4 shrink-0" />
                        <span className="leading-none">
                          {isSuratMultiSelectMode || suratTableRange?.isOpen
                            ? '✓ Pilih Baris/Lajur'
                            : 'Pilih Baris/Lajur'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('add_row');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Rows3 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Tambah Baris</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('delete_row');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="leading-none">Padam Baris</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('add_col');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Columns3 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Tambah Lajur</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('delete_col');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="leading-none">Padam Lajur</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('split_cell');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Split className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Kerat Sel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('merge_cell');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Merge className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Gabung Sel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('split_table');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Split className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Kerat Meja</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          executeSuratTableActionDirect('merge_table');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Merge className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Gabung Meja</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 4. TAB FOTO & GRAFIK [Photo Icon] — Horizontal Swipe Strip */}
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
                          className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                            showTindihFotoMenu || showLukisInsertPicker
                              ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <span className="flex items-center gap-0.5 shrink-0">
                            <ImageIcon className="w-4 h-4" />
                            <ChevronDown className="w-3 h-3" />
                          </span>
                          <span className="leading-none">Gambar</span>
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
                        className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showBgMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                        className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showWarnaMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                        className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          showTembusMenu
                            ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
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
                        className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 hover:bg-[#EEF2FF] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BringToFront className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Bawa Depan Teks</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          handlePilihanGambarQuickAction('back');
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 hover:bg-[#EEF2FF] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <SendToBack className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Bawa Belakang Teks</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDeleteSelectedPhotoTabItem}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="leading-none">Padam</span>
                      </button>
                    </div>

                    {showTindihFotoMenu && (
                      <div className="p-2 bg-white border border-indigo-200 rounded-xl flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            insertDeviceImageRef.current?.click();
                            setShowTindihFotoMenu(false);
                            closeRibbonMenus();
                          }}
                          className="min-h-[34px] px-3 py-1.5 bg-[#3B71F6] text-white text-[13px] font-bold rounded-lg hover:bg-[#2952C2] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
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
                          className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-indigo-200 text-[13px] font-bold rounded-lg hover:bg-[#EEF2FF] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 text-[#3B71F6]" />
                          <span>Dari Lukis 2.0 ({lukisWorks.length})</span>
                        </button>
                      </div>
                    )}

                    {showLukisInsertPicker && (
                      <div className="p-3 rounded-2xl bg-white border border-indigo-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-bold text-[#040D54]">
                            Pilih Gambar / Kolaj Dari Lukis 2.0 Untuk Disisip Ke Dalam Surat:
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
                                    insertImageHtmlIntoSurat(lw.imageDataUrl, lw.title);
                                    setShowLukisInsertPicker(false);
                                    closeRibbonMenus();
                                  }
                                }}
                                className="p-2 rounded-xl bg-[#EEF2FF]/60 hover:bg-indigo-100 border border-indigo-200 flex items-center gap-2 text-[14px] font-bold cursor-pointer"
                              >
                                <img
                                  src={lw.imageDataUrl}
                                  alt={lw.title}
                                  className="w-10 h-10 rounded object-cover border border-indigo-200 bg-white"
                                />
                                <span>{lw.title}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {showWarnaMenu && (() => {
                      const media = getActiveSuratMediaState();
                      const curFill =
                        media?.kind === 'textart'
                          ? media.item.fillColor || suratShapeFillColor
                          : suratShapeFillColor;
                      const curStroke =
                        media?.kind === 'textart'
                          ? media.item.strokeColor || suratShapeStrokeColor
                          : suratShapeStrokeColor;
                      const curStrokeWidth =
                        media?.kind === 'textart'
                          ? media.item.strokeWidth ?? suratShapeStrokeWidth
                          : suratShapeStrokeWidth;
                      return (
                        <WarnaPanel
                          fillColor={curFill}
                          strokeColor={curStroke}
                          strokeWidth={curStrokeWidth}
                          onSelectFillColor={handleSuratWarnaFill}
                          onSelectStrokeColor={handleSuratWarnaStroke}
                          onSelectStrokeWidth={handleSuratWarnaStrokeWidth}
                          onClose={() => setShowWarnaMenu(false)}
                          targetLabel={
                            media?.kind === 'textart'
                              ? 'TextArt'
                              : media?.kind === 'image'
                              ? 'Gambar / Bentuk'
                              : 'Shapes / TextArt'
                          }
                        />
                      );
                    })()}

                    {showTembusMenu && (() => {
                      const media = getActiveSuratMediaState();
                      const curPct =
                        media?.kind === 'textart'
                          ? media.item.opacityPct || 0
                          : media?.kind === 'image'
                          ? Number(media.img.dataset.opacityPct || '0') || 0
                          : 0;
                      return (
                        <TembusPanel
                          valuePct={curPct}
                          onChangePct={handleSuratTembusPct}
                          onClose={() => setShowTembusMenu(false)}
                          targetLabel={
                            media?.kind === 'textart' ? 'TextArt' : 'Gambar / Bentuk'
                          }
                        />
                      );
                    })()}

                    {showBgMenu && (
                      <div className="p-3.5 rounded-2xl bg-white border border-indigo-200 shadow-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-100">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#040D54] mr-1">
                              Gambar Latar (Muka Surat {activePageIndex + 1} Sahaja):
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
                                className={`min-h-[32px] px-3 py-1 rounded-xl text-[13px] font-bold border cursor-pointer ${
                                  bgModeTab === m.key
                                    ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                    : 'border-indigo-200 bg-[#EEF2FF]/60 text-[#040D54] hover:bg-indigo-100'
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
                                handleAutoFillBackgroundToAllPages();
                                setShowBgMenu(false);
                                closeRibbonMenus();
                              }}
                              title="Terapkan latar belakang & ketelusan muka surat ini kepada semua muka surat"
                              className="min-h-[32px] px-3 py-1 rounded-xl bg-[#3B71F6] text-white text-[13px] font-bold hover:bg-[#2952C2] flex items-center gap-1.5 cursor-pointer"
                            >
                              <Layers className="w-3.5 h-3.5" />
                              <span>
                                Auto Fill Semua Muka Surat ({pages.length})
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setPageColor('#FFFFFF');
                                setBackgroundGradient(undefined);
                                setBackgroundImageUrl(undefined);
                                setBackgroundTransparency(0);
                                setShowBgMenu(false);
                                closeRibbonMenus();
                              }}
                              className="min-h-[32px] px-2.5 py-1 rounded-xl bg-white text-[#040D54] text-[13px] font-semibold border border-indigo-200 hover:bg-[#EEF2FF] cursor-pointer"
                            >
                              Reset Latar
                            </button>
                          </div>
                        </div>

                        {bgModeTab === 'solid' && (
                          <div className="flex flex-wrap items-start gap-4">
                            <div>
                              <p className="text-[12px] font-bold text-[#2952C2] mb-1.5">
                                Pilih Warna Solid (Hanya Muka Surat {activePageIndex + 1}):
                              </p>
                              <ClassicPaletteGrid
                                selectedColor={pageColor || '#FFFFFF'}
                                onSelectColor={(hex) => {
                                  setPageColor(hex);
                                  setBackgroundGradient(undefined);
                                  setBackgroundImageUrl(undefined);
                                  setShowBgMenu(false);
                                  closeRibbonMenus();
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {bgModeTab === 'gradient' && (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13px] font-bold text-[#2952C2]">
                                Praset Gradient:
                              </span>
                              {[
                                {
                                  label: 'Biru Lembut Rasmi',
                                  val: 'linear-gradient(135deg, #FFFFFF 0%, #DBEAFE 100%)',
                                },
                                {
                                  label: 'Kertas Krim Klasik',
                                  val: 'linear-gradient(135deg, #FFFBEB 0%, #FDE68A 100%)',
                                },
                                {
                                  label: 'Perak Korporat',
                                  val: 'linear-gradient(135deg, #F8FAFC 0%, #CBD5E1 100%)',
                                },
                                {
                                  label: 'Hijau Zamrud Halus',
                                  val: 'linear-gradient(135deg, #ECFDF5 0%, #A7F3D0 100%)',
                                },
                                {
                                  label: 'Senja Jingga Lembut',
                                  val: 'linear-gradient(135deg, #FFF7ED 0%, #FED7AA 100%)',
                                },
                                {
                                  label: 'Navy Eksekutif',
                                  val: 'linear-gradient(135deg, #0B1D3A 0%, #1D4ED8 100%)',
                                },
                              ].map((g) => (
                                <button
                                  key={g.label}
                                  type="button"
                                  onClick={() => {
                                    setBackgroundGradient(g.val);
                                    setBackgroundImageUrl(undefined);
                                    setShowBgMenu(false);
                                    closeRibbonMenus();
                                  }}
                                  style={{ backgroundImage: g.val }}
                                  className="min-h-[32px] px-3 py-1 rounded-xl text-[13px] font-bold text-[#0A0A0A] border border-indigo-200 shadow-sm cursor-pointer"
                                >
                                  {g.label}
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <span className="text-[13px] font-bold text-[#040D54]">
                                Bina Gradient Sendiri:
                              </span>
                              <label className="flex items-center gap-1 text-[13px] font-semibold">
                                <span>Warna 1:</span>
                                <input
                                  type="color"
                                  value={bgGradColor1}
                                  onChange={(e) => setBgGradColor1(e.target.value)}
                                  className="w-7 h-7 rounded border border-indigo-200 cursor-pointer"
                                />
                              </label>
                              <label className="flex items-center gap-1 text-[13px] font-semibold">
                                <span>Warna 2:</span>
                                <input
                                  type="color"
                                  value={bgGradColor2}
                                  onChange={(e) => setBgGradColor2(e.target.value)}
                                  className="w-7 h-7 rounded border border-indigo-200 cursor-pointer"
                                />
                              </label>
                              <select
                                value={bgGradAngle}
                                onChange={(e) => setBgGradAngle(e.target.value)}
                                className="min-h-[32px] px-2.5 py-1 text-[13px] font-bold bg-[#EEF2FF]/60 rounded-xl border border-indigo-200"
                              >
                                <option value="135deg">Pepenjuru (135°)</option>
                                <option value="90deg">Mendatar (90°)</option>
                                <option value="180deg">Menegak (180°)</option>
                                <option value="45deg">Menyerong Naik (45°)</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const customGrad = `linear-gradient(${bgGradAngle}, ${bgGradColor1} 0%, ${bgGradColor2} 100%)`;
                                  setBackgroundGradient(customGrad);
                                  setBackgroundImageUrl(undefined);
                                  setShowBgMenu(false);
                                  closeRibbonMenus();
                                }}
                                className="min-h-[32px] px-3 py-1 rounded-xl bg-[#3B71F6] text-white text-[13px] font-bold hover:bg-[#2952C2] cursor-pointer"
                              >
                                Terapkan Gradient
                              </button>
                            </div>
                          </div>
                        )}

                        {bgModeTab === 'image' && (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  bgImageUploadRef.current?.click();
                                  setShowBgMenu(false);
                                  closeRibbonMenus();
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#3B71F6] text-white text-[13px] font-bold hover:bg-[#2952C2] flex items-center gap-1.5 cursor-pointer"
                              >
                                <ImageIcon className="w-4 h-4" />
                                <span>
                                  Pilih Gambar Latar Dari Peranti (Muka Surat{' '}
                                  {activePageIndex + 1})
                                </span>
                              </button>

                              {lukisWorks.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[13px] font-bold text-[#040D54]">
                                    Atau Pilih Dari Lukis 2.0:
                                  </span>
                                  {lukisWorks.slice(0, 4).map((lw) => (
                                    <button
                                      key={lw.id}
                                      type="button"
                                      onClick={() => {
                                        setBackgroundImageUrl(lw.imageDataUrl);
                                        setBackgroundGradient(undefined);
                                        setShowBgMenu(false);
                                        closeRibbonMenus();
                                      }}
                                      className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#EEF2FF]/60 hover:bg-indigo-100 border border-indigo-200 text-[13px] font-bold flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <img
                                        src={lw.imageDataUrl}
                                        alt={lw.title}
                                        className="w-5 h-5 rounded object-cover border border-indigo-200"
                                      />
                                      <span className="max-w-[110px] truncate">
                                        {lw.title}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            {backgroundImageUrl && (
                              <div className="flex items-center gap-2">
                                <img
                                  src={backgroundImageUrl}
                                  alt="Pratonton Latar"
                                  className="w-12 h-8 rounded object-cover border border-indigo-200"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setBackgroundImageUrl(undefined);
                                    setShowBgMenu(false);
                                    closeRibbonMenus();
                                  }}
                                  className="px-2.5 py-1 rounded-xl text-[13px] font-bold bg-white border border-indigo-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                                >
                                  Buang Gambar Latar
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="pt-2 border-t border-indigo-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="text-[13px] font-bold text-[#040D54]">
                              Adjust Transparency (Ketelusan Latar Muka Surat{' '}
                              {activePageIndex + 1}):
                            </label>
                            <input
                              type="range"
                              min={0}
                              max={90}
                              step={5}
                              value={backgroundTransparency}
                              onChange={(e) =>
                                setBackgroundTransparency(Number(e.target.value))
                              }
                              className="w-40 accent-[#3B71F6]"
                            />
                            <span className="font-mono text-[13px] font-bold bg-[#EEF2FF] px-2 py-0.5 rounded-lg border border-indigo-200 text-[#040D54]">
                              {backgroundTransparency}% Lutsinar
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {[0, 25, 50, 75].map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => {
                                  setBackgroundTransparency(pct);
                                  setShowBgMenu(false);
                                  closeRibbonMenus();
                                }}
                                className={`px-2 py-0.5 rounded-lg text-[12px] font-mono font-bold border cursor-pointer ${
                                  backgroundTransparency === pct
                                    ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                    : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                                }`}
                              >
                                {pct}%
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2B. TAB PERENGGAN (Jajar, Inden, Inden Gantung, Jarak Baris 1.0/1.5/2.0, Senarai & Padam Format) */}
                {ribbonTab === 'paragraph' && (
                  <div className="space-y-2">
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                      {(
                        [
                          { id: 'left', label: 'Kiri', icon: <AlignLeft className="w-4 h-4 shrink-0" /> },
                          { id: 'center', label: 'Tengah', icon: <AlignCenter className="w-4 h-4 shrink-0" /> },
                          { id: 'right', label: 'Kanan', icon: <AlignRight className="w-4 h-4 shrink-0" /> },
                          { id: 'justify', label: 'Imbang', icon: <AlignJustify className="w-4 h-4 shrink-0" /> },
                        ] as const
                      ).map((al) => (
                        <button
                          key={al.id}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setTextAlign(al.id)}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[50px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            textAlign === al.id
                              ? 'border-[#040D54] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          {al.icon}
                          <span className="leading-none">{al.label}</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuratIndentStep(DEFAULT_INDENT_STEP_PX)}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[54px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <IndentIncrease className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Inden +</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuratIndentStep(-DEFAULT_INDENT_STEP_PX)}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[54px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <IndentDecrease className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Inden -</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleHangingIndentStep(24)}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[60px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          hangingIndentPx > 0
                            ? 'border-[#040D54] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <IndentIncrease className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Gantung +</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleHangingIndentStep(-24)}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[60px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <IndentDecrease className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Gantung -</span>
                      </button>

                      {(['1.0', '1.15', '1.5', '2.0'] as const).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => {
                            setLineSpacing(sp);
                            showNotice(`Jarak baris ditetapkan kepada ${sp}.`);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[48px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            lineSpacing === sp
                              ? 'border-[#040D54] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <span className="font-mono text-[13px] font-extrabold leading-none">{sp}</span>
                          <span className="leading-none">Baris</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={handleToggleParaSpaceBefore}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[64px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          paraSpaceBeforePx > 0
                            ? 'border-[#040D54] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <Scaling className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Jarak Atas</span>
                      </button>

                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleInsertPenomborList('bullet')}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <List className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Bullet</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleInsertPenomborList('number')}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[54px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ListOrdered className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Nombor</span>
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleClearParaFormat}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[62px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Eraser className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Padam Fmt</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. TAB INSERT / BUBUH */}
                {ribbonTab === 'insert' && (
                  <div className="space-y-3">
                    <div className="p-2.5 rounded-2xl bg-[#EEF2FF]/60 border border-indigo-200">
                      <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setIsSymbolPickerOpen(true)}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-[#3B71F6] bg-[#3B71F6] text-white hover:bg-[#2952C2] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <span className="text-[15px] font-black leading-none">Ω</span>
                          <span className="leading-none">Simbol</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            handleInsertPageBreak();
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <SeparatorHorizontal className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Hentian M/S</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setRibbonTab('table')}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <TableIcon className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Jadual</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => insertDeviceImageRef.current?.click()}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <ImageIcon className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Gambar</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setShowDrawShapesDialog(true)}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <Shapes className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Bentuk</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleOpenCommentDialog}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <MessageSquarePlus className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Komen ({comments.length})</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleInsertAutoDate}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <Calendar className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Tarikh</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleInsertAutoTime}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <Clock className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Masa</span>
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleOpenSuratPautanDialog}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <Link2 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Pautan</span>
                        </button>

                        {/* Butang Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            closeRibbonMenus();
                            setIsTandaMenuOpen(true);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                            isTandaMenuOpen
                              ? 'border-[#1E3A8A] bg-[#3B71F6] text-white shadow-sm'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <PenTool
                            className={`w-4 h-4 shrink-0 ${
                              isTandaMenuOpen ? 'text-white' : 'text-[#3B71F6]'
                            }`}
                          />
                          <span className="leading-none">Tanda</span>
                        </button>

                        {/* Susunan Muka Surat (Seret & Lepas + Padam Muka Surat seperti Modul PDF) */}
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleOpenSuratPageReorderModal}
                          title="Susun semula atau padam muka surat"
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                        >
                          <LayoutGrid className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Susunan</span>
                        </button>

                        {/* Pembahagian (Dialog Box) */}
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            setFileSubMenu('pembahagian');
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[78px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                            fileSubMenu === 'pembahagian'
                              ? 'border-[#1E3A8A] bg-[#3B71F6] text-white shadow-sm'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span className="leading-none">Pembahagian ({pages.length} Helaian)</span>
                        </button>

                        {/* Klasifikasi (Header & Footer) */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowKlasifikasiMenu((v) => !v)}
                            style={{ flexDirection: 'column' }}
                            className={`min-h-[52px] min-w-[64px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                              showKlasifikasiMenu ||
                              showHeaderInput ||
                              showFooterInput ||
                              Boolean(headerText) ||
                              Boolean(footerText)
                                ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                            }`}
                          >
                            <span className="flex items-center gap-0.5 shrink-0">
                              <Tag className="w-4 h-4" />
                              <ChevronDown className="w-3 h-3" />
                            </span>
                            <span className="leading-none">Klasifikasi</span>
                          </button>

                          {showKlasifikasiMenu && (
                            <div className="absolute left-0 top-full mt-1.5 z-30 rounded-2xl bg-white border border-indigo-200 shadow-xl p-2 flex flex-col gap-1.5 min-w-[200px]">
                              <button
                                type="button"
                                onClick={() => {
                                  setShowHeaderInput((v) => !v);
                                  setShowKlasifikasiMenu(false);
                                }}
                                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-[14px] font-bold border flex items-center justify-between gap-2 text-left cursor-pointer ${
                                  showHeaderInput || Boolean(headerText)
                                    ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                    : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                                }`}
                              >
                                <span className="flex items-center gap-1.5">
                                  <PanelTop className="w-4 h-4" />
                                  <span>Header</span>
                                </span>
                                {(showHeaderInput || Boolean(headerText)) && (
                                  <span className="text-[12px]">✓</span>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setShowFooterInput((v) => !v);
                                  setShowKlasifikasiMenu(false);
                                }}
                                className={`min-h-[34px] px-3 py-1.5 rounded-xl text-[14px] font-bold border flex items-center justify-between gap-2 text-left cursor-pointer ${
                                  showFooterInput || Boolean(footerText)
                                    ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                    : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                                }`}
                              >
                                <span className="flex items-center gap-1.5">
                                  <PanelBottom className="w-4 h-4" />
                                  <span>Footer</span>
                                </span>
                                {(showFooterInput || Boolean(footerText)) && (
                                  <span className="text-[12px]">✓</span>
                                )}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Muka Surat */}
                        <button
                          type="button"
                          onClick={() => {
                            setShowKlasifikasiMenu(false);
                            setShowPageNumber((prev) => !prev);
                            setShowPageNumMenu((v) => !v);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[74px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            showPageNumber || showPageNumMenu
                              ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <Hash className="w-4 h-4 shrink-0" />
                          <span className="leading-none">
                            Muka Surat ({activePageIndex + 1}/{pages.length})
                          </span>
                        </button>

                        {/* Cari Ganti (Dialog Box) */}
                        <button
                          type="button"
                          onClick={() => {
                            closeRibbonMenus();
                            setShowCariGantiMenu(true);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                            showCariGantiMenu
                              ? 'border-[#1E3A8A] bg-[#3B71F6] text-white shadow-sm'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <Search className="w-4 h-4 shrink-0" />
                          <span className="leading-none">Cari Ganti</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            handleInsertParagraph();
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[72px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Tambah Perenggan</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            handleResetBlankLetter();
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-indigo-200 text-[11.5px] font-bold leading-none hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4 text-[#3B71F6] shrink-0" />
                          <span className="leading-none">Kosongkan Surat</span>
                        </button>
                      </div>
                    </div>

                    {/* KAWALAN LAYOUT DIPINDAHKAN KE TAB INSERT */}
                    <div className="p-2.5 rounded-2xl bg-[#EEF2FF]/45 border border-indigo-200 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          aria-label="Orientasi Halaman Surat"
                          value={orientation}
                          onChange={(e) => {
                            setOrientation(e.target.value as 'portrait' | 'landscape');
                            closeRibbonMenus();
                          }}
                          className="min-h-[52px] px-3 py-1.5 rounded-xl text-[13px] font-bold bg-white border border-indigo-200 text-[#040D54]"
                        >
                          <option value="portrait">Orientasi: Potret A4</option>
                          <option value="landscape">Orientasi: Landskap A4</option>
                        </select>

                        <ClassicColorPopoverButton
                          label="Page Color"
                          iconType="page"
                          currentColor={pageColor || '#FFFFFF'}
                          onSelectColor={(hex) => {
                            setPageColor(hex || '#FFFFFF');
                            closeRibbonMenus();
                          }}
                          onClearColor={() => {
                            setPageColor('#FFFFFF');
                            closeRibbonMenus();
                          }}
                          clearLabel="Reset Kertas Putih (#FFFFFF)"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowRuler((v) => !v);
                            closeRibbonMenus();
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            showRuler
                              ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <Ruler className="w-4 h-4 shrink-0" />
                          <span className="leading-none">Pembaris</span>
                        </button>
                      </div>
                    </div>

                    {/* HEADER, FOOTER & MUKA SURAT CONFIGURATION BARS */}
                    {(showHeaderInput || showFooterInput || showPageNumMenu) && (
                      <div className="p-3 rounded-2xl bg-white border border-indigo-200 space-y-2">
                        {showHeaderInput && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[13px] font-bold text-[#040D54] w-28">
                              Teks Header:
                            </span>
                            <input
                              type="text"
                              value={headerText}
                              onChange={(e) => setHeaderText(e.target.value)}
                              placeholder="Cth: SULIT / RASMI / DOKUMEN DALAMAN"
                              className="flex-1 min-w-[220px] min-h-[34px] px-2.5 py-1 text-[13px] font-semibold bg-[#EEF2FF]/60 rounded-xl border border-indigo-200"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setHeaderText('DOKUMEN RASMI');
                                closeRibbonMenus();
                              }}
                              className="min-h-[34px] px-2.5 py-1 rounded-xl text-[14px] font-bold bg-[#EEF2FF] border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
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
                                className="min-h-[34px] px-2.5 py-1 rounded-xl text-[14px] font-semibold bg-white border border-indigo-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                              >
                                Kosongkan
                              </button>
                            )}
                          </div>
                        )}

                        {showFooterInput && (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[13px] font-bold text-[#040D54] w-28">
                              Teks Footer:
                            </span>
                            <input
                              type="text"
                              value={footerText}
                              onChange={(e) => setFooterText(e.target.value)}
                              placeholder="Cth: Salinan Rasmi / Hak Cipta Terpelihara"
                              className="flex-1 min-w-[220px] min-h-[34px] px-2.5 py-1 text-[13px] font-semibold bg-[#EEF2FF]/60 rounded-xl border border-indigo-200"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setFooterText('Salinan Rasmi · Dokumen Terkawal');
                                closeRibbonMenus();
                              }}
                              className="min-h-[34px] px-2.5 py-1 rounded-xl text-[14px] font-bold bg-[#EEF2FF] border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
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
                                className="min-h-[34px] px-2.5 py-1 rounded-xl text-[14px] font-semibold bg-white border border-indigo-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                              >
                                Kosongkan
                              </button>
                            )}
                          </div>
                        )}

                        {showPageNumMenu && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-indigo-100">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13px] font-bold text-[#040D54]">
                                Pengurusan Muka Surat:
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowPageNumber((v) => !v);
                                  setShowPageNumMenu(false);
                                  closeRibbonMenus();
                                }}
                                className={`min-h-[32px] px-3 py-1 rounded-xl text-[14px] font-bold border cursor-pointer ${
                                  showPageNumber
                                    ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                    : 'border-indigo-200 bg-white text-[#040D54]'
                                }`}
                              >
                                {showPageNumber
                                  ? '✓ Nombor Muka Surat Ditunjukkan'
                                  : 'Papar Nombor Muka Surat'}
                              </button>
                              {pages.map((p, idx) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    handleSelectSuratPage(idx);
                                    setShowPageNumMenu(false);
                                    closeRibbonMenus();
                                  }}
                                  className={`min-h-[32px] px-2.5 py-1 rounded-xl text-[14px] font-mono font-bold border cursor-pointer ${
                                    idx === activePageIndex
                                      ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                                      : 'border-indigo-200 bg-[#EEF2FF]/60 text-[#040D54] hover:bg-indigo-100'
                                  }`}
                                >
                                  Muka Surat {idx + 1}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  handleAddSuratPage();
                                  setShowPageNumMenu(false);
                                  closeRibbonMenus();
                                }}
                                className="min-h-[32px] px-3 py-1 rounded-xl bg-[#3B71F6] text-white text-[14px] font-bold flex items-center gap-1 hover:bg-[#2952C2] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>+ Tambah Muka Surat Baharu</span>
                              </button>
                              {pages.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleDeleteCurrentSuratPage();
                                    setShowPageNumMenu(false);
                                    closeRibbonMenus();
                                  }}
                                  className="min-h-[32px] px-2.5 py-1 rounded-xl bg-white text-rose-600 text-[14px] font-bold border border-rose-200 flex items-center gap-1 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Padam Muka Surat Ini</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 6. TAB LETAK / REKA (Margin, Orientasi, Saiz Kertas, Lajur, Gaya/Styles) */}
                {ribbonTab === 'layout' && (
                  <div className="space-y-2.5">
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                      {(
                        [
                          { label: 'Biasa', m: { top: 25, bottom: 25, left: 25, right: 25 } },
                          { label: 'Sempit', m: { top: 12, bottom: 12, left: 12, right: 12 } },
                          { label: 'Sederhana', m: { top: 25, bottom: 25, left: 19, right: 19 } },
                          { label: 'Luas', m: { top: 25, bottom: 25, left: 40, right: 40 } },
                        ] as const
                      ).map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setMargins({ ...preset.m });
                            showNotice(`Margin "${preset.label}" diterapkan.`);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            margins.left === preset.m.left && margins.top === preset.m.top
                              ? 'border-[#040D54] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <Ruler className="w-4 h-4 shrink-0" />
                          <span className="leading-none">M: {preset.label}</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setOrientation('portrait')}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          orientation === 'portrait'
                            ? 'border-[#040D54] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <FileText className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Potret</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrientation('landscape')}
                        style={{ flexDirection: 'column' }}
                        className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                          orientation === 'landscape'
                            ? 'border-[#040D54] bg-[#3B71F6] text-white'
                            : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                        }`}
                      >
                        <LayoutTemplate className="w-4 h-4 shrink-0" />
                        <span className="leading-none">Lanskap</span>
                      </button>

                      {(
                        [
                          { id: 'a4', label: 'A4' },
                          { id: 'letter', label: 'Letter' },
                          { id: 'legal', label: 'Legal' },
                          { id: 'a5', label: 'A5' },
                        ] as Array<{ id: PaperSizeFormat; label: string }>
                      ).map((ps) => (
                        <button
                          key={ps.id}
                          type="button"
                          onClick={() => {
                            setPaperSize(ps.id);
                            showNotice(`Saiz kertas ditukar kepada ${ps.label}.`);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            paperSize === ps.id
                              ? 'border-[#040D54] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <span className="font-mono text-[13px] font-extrabold leading-none">{ps.label}</span>
                          <span className="leading-none">Kertas</span>
                        </button>
                      ))}

                      {([1, 2, 3] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => {
                            setColumnCount(cols);
                            showNotice(`Susun atur lajur ditetapkan kepada ${cols} Lajur.`);
                          }}
                          style={{ flexDirection: 'column' }}
                          className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                            columnCount === cols
                              ? 'border-[#040D54] bg-[#3B71F6] text-white'
                              : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                          }`}
                        >
                          <Columns2 className="w-4 h-4 shrink-0" />
                          <span className="leading-none">{cols} Lajur</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => handleApplySuratStyle('normal')}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="text-[13px] font-bold text-[#3B71F6] leading-none">P</span>
                        <span className="leading-none">Normal</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplySuratStyle('h1')}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="text-[13px] font-black text-[#040D54] leading-none">H1</span>
                        <span className="leading-none">Tajuk 1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplySuratStyle('h2')}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="text-[13px] font-extrabold text-[#1E3A8A] leading-none">H2</span>
                        <span className="leading-none">Tajuk 2</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplySuratStyle('h3')}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[52px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span className="text-[13px] font-bold text-[#3B71F6] leading-none">H3</span>
                        <span className="leading-none">Tajuk 3</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsStylesPaneOpen(true)}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[52px] min-w-[60px] px-2 py-1.5 rounded-xl text-[11px] font-bold leading-none border border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#3B71F6] shrink-0" />
                        <span className="leading-none">Panel Gaya</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 7. TAB RUJUKAN (TOC Automatik, Footnote, Endnote, Kemas Kini Medan F9) */}
                {ribbonTab === 'references' && (
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={handleInsertOrUpdateTOC}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[78px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-[#3B71F6] bg-[#3B71F6] text-white hover:bg-[#2952C2] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ListTree className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Isi Kandungan</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleUpdateFields}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[78px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Kemas Kini TOC</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenNotePrompt('footnote')}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[74px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookMarked className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Nota Kaki ({footnotes.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenNotePrompt('endnote')}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[80px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileCheck2 className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Nota Hujung ({endnotes.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsStylesPaneOpen(true)}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[72px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Tajuk H1–H3</span>
                    </button>
                  </div>
                )}

                {/* 8. TAB SEMAK (Ejaan & Tatabahasa F7, Tesaurus Shift+F7, Kira Perkataan, Komen, Cari & Ganti) */}
                {ribbonTab === 'review' && (
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => setSpellModalMode('spell')}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[76px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-[#3B71F6] bg-[#3B71F6] text-white hover:bg-[#2952C2] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SpellCheck className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Semak Ejaan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const sel = getValidNonCollapsedRange(editorRef.current, savedEditorRangeRef.current);
                        setThesaurusLookupWord(sel ? sel.toString().trim().split(/\s+/)[0] : '');
                        setSpellModalMode('thesaurus');
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[68px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Tesaurus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsWordCountOpen(true)}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[74px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileSearch className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Kira Perkataan</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCommentDialog}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[68px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageSquarePlus className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Komen ({comments.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeRibbonMenus();
                        setShowCariGantiMenu(true);
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[70px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Search className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Cari &amp; Ganti</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsGoToPageOpen(true)}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[54px] min-w-[70px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Navigation className="w-4 h-4 text-[#3B71F6] shrink-0" />
                      <span className="leading-none">Ke Halaman</span>
                    </button>
                  </div>
                )}

                {/* 9. TAB PAPARAN (Print Layout, Outline View, Draft View, Split Window, Pilcrow ¶, Pembaris) */}
                {ribbonTab === 'view' && (
                  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('print')}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[54px] min-w-[74px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        viewMode === 'print'
                          ? 'border-[#040D54] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Print Layout</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('outline')}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[54px] min-w-[74px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        viewMode === 'outline'
                          ? 'border-[#040D54] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <ListTree className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Outline View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('draft')}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[54px] min-w-[70px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        viewMode === 'draft'
                          ? 'border-[#040D54] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <AlignLeft className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Draft View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSplitView((v) => !v)}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[54px] min-w-[74px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        isSplitView
                          ? 'border-[#040D54] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <Split className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Split Window</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPilcrow((v) => !v)}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[54px] min-w-[70px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        showPilcrow
                          ? 'border-[#040D54] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <Pilcrow className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Tanda ¶</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRuler((v) => !v)}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[54px] min-w-[66px] px-3 py-1.5 rounded-2xl text-[11.5px] font-bold leading-none border-2 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                        showRuler
                          ? 'border-[#040D54] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#040D54] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      <Ruler className="w-4 h-4 shrink-0" />
                      <span className="leading-none">Pembaris</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DIALOG BOX PEMBAHAGIAN HELAIAN (ROOT LAYER) */}
      {fileSubMenu === 'pembahagian' && (
        <div
          onClick={() => setFileSubMenu(null)}
          className="fixed inset-0 z-[160] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pembahagian Helaian"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 shrink-0" />
                <span className="text-sm font-extrabold">
                  Pembahagian ({pages.length} Helaian)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFileSubMenu(null)}
                aria-label="Tutup dialog Pembahagian"
                className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#040D54]">
                  Pilih Helaian Kertas A4:
                </label>
                <select
                  aria-label="Pembahagian Helaian Kertas A4"
                  value={activePageIndex}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    handleSelectSuratPage(idx);
                  }}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-[13px] font-bold bg-[#EEF2FF]/60 border border-indigo-200 text-[#040D54]"
                >
                  {pages.map((p, idx) => (
                    <option key={p.id} value={idx}>
                      Helaian A4 #{idx + 1} daripada {pages.length}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleAddSuratPage();
                    setFileSubMenu(null);
                  }}
                  className="w-full min-h-[38px] px-3.5 py-2 rounded-xl bg-[#3B71F6] text-white text-[13px] font-bold hover:bg-[#2952C2] cursor-pointer"
                >
                  + Tambah Helaian A4
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleAutoPaginateA4Sheets();
                    setFileSubMenu(null);
                  }}
                  className="w-full min-h-[38px] px-3.5 py-2 rounded-xl bg-white text-[#040D54] text-[13px] font-bold border border-indigo-200 hover:bg-[#EEF2FF] cursor-pointer"
                  title="Pecahkan deraf teks yang panjang kepada helaian kertas A4 secara automatik"
                >
                  ✂️ Bahagi Helaian A4 Automatik
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleDeleteCurrentSuratPage();
                    setFileSubMenu(null);
                  }}
                  className="w-full min-h-[38px] px-3.5 py-2 rounded-xl bg-white text-rose-600 text-[13px] font-bold border border-rose-200 hover:bg-rose-50 cursor-pointer flex items-center justify-center gap-1.5"
                  title="Padam helaian A4 semasa"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Padam Helaian Semasa</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG BOX CARI GANTI (FIND & REPLACE — ROOT LAYER) */}
      {showCariGantiMenu && (
        <div
          onClick={() => setShowCariGantiMenu(false)}
          className="fixed inset-0 z-[160] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cari Ganti"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 shrink-0" />
                <span className="text-sm font-extrabold">
                  Cari Ganti
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCariGantiMenu(false)}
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
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder="Perkataan dicari..."
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-[#EEF2FF]/60 rounded-xl border border-indigo-200 text-[#040D54]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#040D54]">
                  Ganti Dengan:
                </label>
                <input
                  type="text"
                  value={replaceQuery}
                  onChange={(e) => setReplaceQuery(e.target.value)}
                  placeholder="Perkataan baharu..."
                  className="w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-[#EEF2FF]/60 rounded-xl border border-indigo-200 text-[#040D54]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    handleSuratFindAndReplace('first');
                    setShowCariGantiMenu(false);
                  }}
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#3B71F6] text-white text-[13px] font-bold hover:bg-[#2952C2] cursor-pointer"
                >
                  Ganti Pertama (Helaian Semasa)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSuratFindAndReplace('all');
                    setShowCariGantiMenu(false);
                  }}
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#040D54] text-white text-[13px] font-bold hover:bg-[#1B3B8B] cursor-pointer"
                >
                  Ganti Semua Helaian
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TEXTART STUDIO MODAL (KOTAK TEKS) */}
      <TextArtStudioModal
        isOpen={isTextArtModalOpen}
        onApply={handleApplyTextArtPreset}
        onClose={() => setIsTextArtModalOpen(false)}
      />

      {/* DIALOG BOX IKON & BENTUK (TRIGGERED FROM PHOTO TAB -> IKON & BENTUK) */}
      <ShapesSheetDialog
        isOpen={showDrawShapesDialog}
        onClose={() => setShowDrawShapesDialog(false)}
        theme="surat"
        onSelectShape={(dataUrl) => {
          insertShapeHtmlIntoSurat(dataUrl);
          setShowDrawShapesDialog(false);
        }}
        onNotice={showNotice}
      />

      {/* DIALOG BOX GARIS SEL (4x3 MINIMALIS BABY BLUE, PUTIH & HITAM) */}
      <GarisSelDialog
        isOpen={showGarisSelDialog}
        onClose={() => setShowGarisSelDialog(false)}
        rangeLabel={
          suratGarisScope === 'all'
            ? 'Semua Jadual'
            : suratTableRange?.isOpen
            ? `${String.fromCharCode(65 + suratTableRange.minC)}${
                suratTableRange.minR + 1
              }:${String.fromCharCode(65 + suratTableRange.maxC)}${
                suratTableRange.maxR + 1
              }`
            : 'Sel / Jadual'
        }
        scopeMode={suratGarisScope}
        onScopeModeChange={setSuratGarisScope}
        hasActiveSelection={Boolean(suratTableRange?.isOpen || unlockedTableTarget)}
        borderColor={suratBorderColor}
        onBorderColorChange={setSuratBorderColor}
        lineWidth={suratBorderWidth}
        onLineWidthChange={setSuratBorderWidth}
        lineStyle={suratBorderStyle}
        onLineStyleChange={setSuratBorderStyle}
        fillColor={suratCellFillColor}
        onApplyBorder={handleApplySuratGarisSelBorder}
        onApplyFillColor={handleApplySuratGarisSelFillColor}
      />

      {/* DRAW PAD MODAL SURAT */}
      {showDrawPadModal && (
        <div
          onClick={() => setShowDrawPadModal(false)}
          className="fixed inset-0 z-[120] bg-[#040D54]/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-[24px] border border-indigo-200 shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#040D54] via-[#2952C2] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">
                Draw — Lakaran Atas Surat
              </span>
              <button
                type="button"
                onClick={() => setShowDrawPadModal(false)}
                className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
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
                    className="w-8 h-8 rounded border border-indigo-200 cursor-pointer"
                  />
                  {[2, 4, 8].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setDrawBrushWidth(sz)}
                      className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border cursor-pointer ${
                        drawBrushWidth === sz
                          ? 'bg-[#3B71F6] text-white border-[#2952C2]'
                          : 'bg-white text-[#040D54] border-indigo-200'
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
                  className="px-3 py-1 text-xs font-bold bg-white text-rose-700 border border-rose-200 rounded-lg cursor-pointer"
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
                className="w-full h-56 bg-white border border-indigo-200 rounded-xl touch-none cursor-crosshair"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDrawPadModal(false)}
                  className="px-4 py-1.5 text-xs font-bold bg-white border border-indigo-200 rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleApplyDrawPad}
                  className="px-4 py-1.5 text-xs font-bold bg-[#3B71F6] text-white rounded-xl hover:bg-[#2952C2] cursor-pointer"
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
        accentButtonClass="bg-[#3B71F6] hover:bg-[#2952C2]"
        onConfirm={handleConfirmSuratPautan}
        onRemove={() => handleConfirmSuratPautan('')}
        onClose={() => {
          pautanSavedRangeRef.current = null;
          setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
        }}
      />

      {/* Modal Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
      <TandaStudioModals
        isMenuOpen={isTandaMenuOpen}
        onCloseMenu={() => setIsTandaMenuOpen(false)}
        onInsertSignature={(dataUrl) => {
          insertTandaHtmlIntoSurat(dataUrl, 'Tandatangan');
        }}
        onInsertHyperlink={(payload) => {
          insertTandaHtmlIntoSurat(
            payload.dataUrl,
            payload.label || TANDA_LINK_META[payload.linkType].label,
            payload.url
          );
        }}
      />

      {/* MODAL SUSUNAN MUKA SURAT SURAT (SERET & LEPAS + PADAM MUKA SURAT SEPERTI MODUL PDF) */}
      {isPageReorderOpen && (
        <div
          className="fixed inset-0 z-[230] bg-[#040D54]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsPageReorderOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[82vh] bg-white rounded-3xl border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.38)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#3B71F6] to-[#1E3A8A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-5 h-5" />
                <div>
                  <h4 className="font-bold text-sm tracking-wide">
                    Susunan Muka Surat ({reorderDraftPages.length} Halaman)
                  </h4>
                  <p className="text-[11px] text-indigo-100">
                    Sentuh &amp; seret kad halaman atau tanda kotak untuk memadam muka surat
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPageReorderOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#EEF2FF]/60 flex-1">
              {reorderDraftPages.map((pg, idx) => {
                const isDraggingThis = draggingPageIdx === idx;
                const isPageChecked = selectedReorderPageIds.includes(pg.id);
                const plainSnippet = (pg.bodyHtml || '')
                  .replace(/<[^>]+>/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim();
                return (
                  <div
                    key={pg.id}
                    ref={(el) => {
                      reorderCardRefs.current[idx] = el;
                    }}
                    onPointerDown={(e) => handleSuratReorderPointerDown(idx, e)}
                    onPointerMove={handleSuratReorderPointerMove}
                    onPointerUp={handleSuratReorderPointerUp}
                    onPointerCancel={handleSuratReorderPointerUp}
                    style={{ touchAction: 'none' }}
                    className={`rounded-2xl border-2 p-2.5 flex flex-col gap-2 select-none cursor-grab active:cursor-grabbing transition-all ${
                      isDraggingThis
                        ? 'border-[#3B71F6] bg-indigo-50 scale-[1.03] shadow-xl ring-2 ring-[#3B71F6]/40 z-10'
                        : isPageChecked
                        ? 'border-rose-500 bg-rose-50/70 shadow-sm ring-2 ring-rose-300'
                        : 'border-indigo-200 bg-white hover:border-[#3B71F6] shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#040D54]">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isPageChecked}
                          aria-label={`Pilih Muka ${idx + 1} untuk dipadam`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSuratReorderPageSelection(pg.id);
                          }}
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors cursor-pointer ${
                            isPageChecked
                              ? 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-white border-slate-300 hover:border-rose-500 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>
                        <GripVertical className="w-3.5 h-3.5 text-[#3B71F6]" />
                        Muka {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSuratReorderPageItem(idx, idx - 1)}
                          title="Gerak ke awal"
                          className="w-6 h-6 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-[#3B71F6] hover:text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === reorderDraftPages.length - 1}
                          onClick={() => moveSuratReorderPageItem(idx, idx + 1)}
                          title="Gerak ke akhir"
                          className="w-6 h-6 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-[#3B71F6] hover:text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div
                      className="w-full aspect-[210/297] rounded-xl border border-slate-200 overflow-hidden relative flex flex-col p-2.5 shadow-inner pointer-events-none"
                      style={{
                        background: pg.backgroundGradient
                          ? pg.backgroundGradient
                          : pg.pageColor || '#FFFFFF',
                      }}
                    >
                      {pg.backgroundImageUrl && (
                        <img
                          src={pg.backgroundImageUrl}
                          alt={`Latar Muka ${idx + 1}`}
                          className="absolute inset-0 w-full h-full object-cover"
                          style={{
                            opacity: Math.max(
                              0.05,
                              1 - (pg.backgroundTransparency ?? 0) / 100
                            ),
                          }}
                        />
                      )}
                      <div className="relative z-10 text-[8px] leading-[1.35] text-slate-700 font-serif line-clamp-[12] break-words overflow-hidden">
                        {plainSnippet || `Helaian Kertas A4 #${idx + 1}`}
                      </div>
                      <span className="absolute bottom-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded-md bg-[#040D54]/75 text-white text-[9px] font-bold">
                        Asal #{pg.pageNumber}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3 bg-white border-t border-indigo-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPageReorderOpen(false)}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelectedSuratReorderPages}
                  disabled={selectedReorderPageIds.length === 0}
                  className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                    selectedReorderPageIds.length > 0
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md cursor-pointer'
                      : 'bg-rose-100 text-rose-400 border border-rose-200 cursor-not-allowed'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    Padam
                    {selectedReorderPageIds.length > 0
                      ? ` (${selectedReorderPageIds.length})`
                      : ''}
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveSuratPageReorder}
                className="min-h-[38px] px-5 py-1.5 rounded-xl bg-[#3B71F6] hover:bg-[#1E3A8A] text-white text-xs font-extrabold shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Susunan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG & PANEL LANJUTAN MODUL SURAT */}
      <SuratFontDialog
        isOpen={isFontDialogOpen}
        onClose={() => setIsFontDialogOpen(false)}
        fontOptions={SURAT_FONT_OPTIONS}
        fontSizes={SURAT_FONT_SIZES}
        initialFont={activeToolbarFont || fontFamily}
        initialSize={fontSize}
        initialColor={activeToolbarColor || fontColor || '#0A0A0A'}
        initialBold={subjectBold}
        initialItalic={subjectItalic}
        initialUnderline={subjectUnderline}
        initialStrike={subjectStrike}
        onApply={handleApplyFontDialog}
        onClearCharFormat={handleClearCharFormat}
      />

      <SuratStylesPane
        isOpen={isStylesPaneOpen}
        onClose={() => setIsStylesPaneOpen(false)}
        onApplyStyle={handleApplySuratStyle}
      />

      <SuratSymbolPickerModal
        isOpen={isSymbolPickerOpen}
        onClose={() => setIsSymbolPickerOpen(false)}
        onInsertSymbol={handleInsertSymbolAtCaret}
      />

      <SuratWordCountModal
        isOpen={isWordCountOpen}
        onClose={() => setIsWordCountOpen(false)}
        pageCount={pages.length}
        allPlainText={allSuratPlainText}
        paragraphCount={totalSuratParagraphs}
      />

      <SuratGoToPageModal
        isOpen={isGoToPageOpen}
        onClose={() => setIsGoToPageOpen(false)}
        totalPages={pages.length}
        activePageIndex={activePageIndex}
        onGoToPage={handleSelectSuratPage}
      />

      <SuratCommentsModal
        isOpen={isCommentsOpen}
        onClose={() => setIsCommentsOpen(false)}
        comments={comments}
        selectedQuote={commentDraftQuote}
        authorName={userProfile?.fullName || 'Pengguna'}
        onAddComment={handleAddComment}
        onToggleResolve={(id) =>
          setComments((prev) =>
            prev.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c))
          )
        }
        onDeleteComment={(id) =>
          setComments((prev) => prev.filter((c) => c.id !== id))
        }
      />

      <SuratSpellThesaurusModal
        isOpen={spellModalMode !== null}
        initialTab={spellModalMode || 'spell'}
        onClose={() => setSpellModalMode(null)}
        documentText={allSuratPlainText}
        initialLookupWord={thesaurusLookupWord}
        onReplaceText={handleSpellReplace}
        onInsertSynonym={handleInsertThesaurusWord}
      />

      {/* DIALOG TAMBAH NOTA KAKI (FOOTNOTE) / NOTA HUJUNG (ENDNOTE) */}
      {notePromptState.open && (
        <div
          onClick={() =>
            setNotePromptState((prev) => ({ ...prev, open: false }))
          }
          className="fixed inset-0 z-[185] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              notePromptState.kind === 'footnote'
                ? 'Sisip Nota Kaki'
                : 'Sisip Nota Hujung'
            }
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-extrabold">
                {notePromptState.kind === 'footnote'
                  ? 'Sisip Nota Kaki (Footnote)'
                  : 'Sisip Nota Hujung (Endnote)'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setNotePromptState((prev) => ({ ...prev, open: false }))
                }
                className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <textarea
                rows={3}
                autoFocus
                value={notePromptState.draft}
                onChange={(e) =>
                  setNotePromptState((prev) => ({
                    ...prev,
                    draft: e.target.value,
                  }))
                }
                placeholder="Taip huraian rujukan nota di sini..."
                className="w-full px-3 py-2 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 text-xs font-medium text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setNotePromptState((prev) => ({ ...prev, open: false }))
                  }
                  className="min-h-[36px] px-4 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-[#040D54] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmInsertNote}
                  className="min-h-[36px] px-5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold cursor-pointer"
                >
                  Sisip Nota
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
