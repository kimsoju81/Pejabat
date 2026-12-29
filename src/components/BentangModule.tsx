import React, { useState, useEffect, useRef } from 'react';
import {
  Presentation,
  Save,
  FolderOpen,
  Download,
  Printer,
  Plus,
  Copy,
  Trash2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignJustify,
  AlignCenter,
  AlignRight,
  Table,
  Image as ImageIcon,
  Move,
  Play,
  ChevronLeft,
  ChevronRight,
  Check,
  Info,
  Sparkles,
  FilePlus2,
  X,
  ArrowUp,
  ArrowDown,
  Layout,
  Palette,
  Ruler,
  Grid,
  Grid3X3,
  Columns,
  Calendar,
  Wand2,
  RotateCcw,
  Layers,
  Eye,
  Shapes,
  ListOrdered,
  BarChart3,
  Type,
  ALargeSmall,
  Highlighter,
  Scaling,
  IndentIncrease,
  IndentDecrease,
  Brush,
  Rows3,
  Columns3,
  Split,
  Merge,
  AlignHorizontalJustifyCenter,
  Group,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  BringToFront,
  SendToBack,
  Maximize2,
  Minus,
  LayoutTemplate,
  Link2,
  PenTool,
  ExternalLink,
  Pencil,
  CopyCheck,
  Video,
  Music,
  Sigma,
  GitBranch,
  SlidersHorizontal,
  Clock,
  CheckSquare,
  Undo2,
  Redo2,
  FileText,
  ZoomIn,
  ZoomOut,
  Combine,
  Ungroup,
  Wand,
  Superscript,
  Subscript,
  Paintbrush,
  ClipboardPaste,
  Scissors,
  Search,
  Replace,
  ChevronsLeft,
  ChevronsRight,
  Moon,
  Sun,
  Pause,
  Square,
} from 'lucide-react';
import {
  CLIPBOARD_BLOCKED_TOAST,
  PejabatTableData,
  buildTableHtmlFromData,
  insertTextIntoActiveEditor,
  parseHtmlTableToTableData,
  performEditorTextClipboardAction,
  readPejabatClipboard,
  tableRowsToTsv,
  writePejabatClipboard,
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
  sanitizeFileName,
  triggerReliableBlobDownload,
} from '../utils/fileOperations';
import {
  ACCEPT_IMAGE_FILES,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import {
  SavedBentangWork,
  SavedSuratWork,
  SavedLembarWork,
  SavedWork,
  SavedLukisWork,
  ActiveModule,
  BentangSlide,
  BentangVisualElement,
  SlideLayoutType,
  SlideThemeVariant,
  SlideTransitionType,
  SlideElementAnimationType,
  PageMargins,
  DEFAULT_BENTANG_MARGINS,
  PaperSizeFormat,
  LukisArrowItem,
  LukisPaintLayer,
  BentangAnimConfig,
  PEJABAT_FONT_OPTIONS,
  PejabatExtendedFontFamilyId,
  LEMBAR_BENTANG_FONT_SIZES,
  resolvePejabatFontCss,
  LukisTandaLinkType,
  LukisTandaBadgeStyle,
} from '../types/pejabat';
import { LayerPanelDrawer, WorkspaceLayerEntry } from './LayerPanelDrawer';
import {
  BentangAnimasiPanel,
  BentangAnimTargetOption,
} from './BentangAnimasiPanel';
import {
  BENTANG_ANIM_STYLE_LIST,
  DEFAULT_BENTANG_ANIM_CONFIG,
  getBentangAnimClassAndVars,
  legacyElementAnimToAnimConfig,
  legacySlideTransitionToAnimConfig,
} from '../utils/bentangAnimStyles';
import {
  parsePresentationFileToBentang,
  downloadBentangAsPptx,
  exportBentangToPdf,
  stripHtmlToLines,
} from '../utils/bentangOperations';
import { parseExtendedBentangFile } from '../utils/multiFormatAndOcr';
import { loadImageFileToDataUrl } from '../utils/imageOperations';
import { renderSlideToLayerDataUrl } from '../utils/layarEngine';
import { InteractiveRuler } from './InteractiveRuler';
import { LocalFileModal } from './LocalFileModal';
import { WorkspaceScrollFrame } from './WorkspaceScrollFrame';
import { ShapesSheetDialog, SHAPE_ITEMS, renderPrimitiveNode } from './ShapesSheetDialog';
import {
  performMergeShapes,
  MergeShapeOperation,
} from '../utils/shapeBooleanOps';
import { BentangFormatBentukPanel } from './BentangFormatBentukPanel';
import {
  BentangMengaturDialog,
  MengaturOrderAction,
  MengaturAlignAction,
  MengaturRotateAction,
} from './BentangMengaturDialog';
import {
  BentangInsertExtrasModal,
  InsertExtrasMode,
} from './BentangInsertExtrasModal';
import { BentangPresenterView } from './BentangPresenterView';
import {
  BentangSlideDesktopSidebar,
  BentangMobileSlideDockAndSheet,
} from './BentangSlidePanel';
import { ArrowCanvasBox, ARROW_PRESETS, ArrowSvg } from './ArrowOverlayBox';
import {
  PrintPreviewAndPdfModal,
  PrintModalMode,
} from './PrintPreviewAndPdfModal';
import { SaveFormatDialog } from './SaveFormatDialog';
import { CanvasSizePickerDialog } from './CanvasSizePickerDialog';
import {
  ClassicPaletteGrid,
  CLASSIC_48_COLORS,
} from './ClassicColorPalettePicker';
import {
  TextArtStudioModal,
  TextArtSvg,
} from './TextArtStudio';
import {
  GarisSelDialog,
  GarisSelBorderPreset,
  GarisSelLineWidth,
  GarisSelLineStyle,
} from './GarisSelDialog';
import { WarnaPanel, TembusPanel } from './WarnaTembusPanels';
import { recolorShapeDataUrl } from '../utils/shapeStyleUtils';
import {
  TandaStudioModals,
  isSafeTandaHref,
  TANDA_LINK_META,
} from './LukisTandaModals';
import { RichEditableField } from './RichEditableField';
import {
  applyInlineStyleToRange,
  applyBlockIndentToSelection,
  DEFAULT_INDENT_STEP_PX,
  getValidNonCollapsedRange,
  getValidCaretOrRange,
  insertStyledCaretSpan,
  isRangeAllStyledWith,
  plainTextToRichHtml,
  sanitizeRichTextHtml,
} from '../utils/richTextSelection';
import {
  openTemplatBottomSheet,
  openUnsurBottomSheet,
} from '../utils/designBottomSheets';
import {
  PejabatCutOutModal,
  PejabatCutOutResult,
} from './PejabatCutOutModal';

interface BentangModuleProps {
  activeWork: SavedBentangWork;
  savedWorks: SavedWork[];
  onSaveWork: (work: SavedBentangWork, silent?: boolean) => void;
  onSelectLocalWork: (work: SavedBentangWork) => void;
  undoSignal?: number;
  onUndoAvailabilityChange?: (canUndo: boolean) => void;
  redoSignal?: number;
  onRedoAvailabilityChange?: (canRedo: boolean) => void;
  isLayerPanelOpen?: boolean;
  onCloseLayerPanel?: () => void;
  onLayerAvailabilityChange?: (hasLayers: boolean) => void;
  onSelectModule?: (module: ActiveModule) => void;
  onApplyTemplateWork?: (
    work: SavedSuratWork | SavedLembarWork | SavedBentangWork
  ) => void;
  initialDeviceFiles?: File[] | null;
  onClearInitialDeviceFiles?: () => void;
}

type BentangRibbonTab =
  | 'file'
  | 'home'
  | 'insert'
  | 'shapes'
  | 'design'
  | 'transitions'
  | 'animations'
  | 'table'
  | 'photo'
  | 'pagelayout'
  | 'view'
  | 'slideshow';

type BentangDrawTool =
  | 'select'
  | 'brush'
  | 'pencil'
  | 'eraser'
  | 'line'
  | 'freeform'
  | 'fill'
  | 'clone'
  | 'spray'
  | 'blurry'
  | 'eyedropper';

const BENTANG_FONT_SIZES: readonly number[] = [
  ...LEMBAR_BENTANG_FONT_SIZES,
  36,
  40,
  50,
  60,
];

const getBentangAlatanButtonClass = (isActive = false, isDisabled = false) => {
  if (isDisabled) {
    return 'bg-[#F8FAFC] text-[#64748B] border border-[#000000]/30 rounded-xl opacity-45 cursor-not-allowed';
  }
  if (isActive) {
    return 'bg-[#0f1c30] text-[#ffffff] border-2 border-[#000000] rounded-xl shadow-[0_3px_10px_rgba(15,28,48,0.28)] cursor-pointer transition-all';
  }
  return 'bg-[#ffffff] text-[#000000] border border-[#000000] rounded-xl hover:bg-[#EFF6FF] active:bg-[#0f1c30] active:text-[#ffffff] active:scale-[0.97] transition-all cursor-pointer';
};

const TRANSITION_OPTIONS: { value: SlideTransitionType; label: string }[] = [
  { value: 'none', label: 'Tiada Transisi' },
  { value: 'fade', label: 'Fade (Pudar Lembut)' },
  { value: 'push', label: 'Push (Tolak Slaid)' },
  { value: 'wipe', label: 'Wipe (Sapu Kanan)' },
  { value: 'zoom', label: 'Zoom (Zum Masuk)' },
  { value: 'split', label: 'Split (Belah Tengah)' },
  { value: 'flip', label: 'Flip 3D (Putaran 3D)' },
  { value: 'bounce', label: 'Bounce (Lantunan)' },
  { value: 'cover', label: 'Cover (Tutup Naik)' },
];

const ELEMENT_ANIMATION_OPTIONS: {
  value: SlideElementAnimationType;
  label: string;
}[] = [
  { value: 'none', label: 'Tiada Animasi' },
  { value: 'fadeIn', label: 'Fade In (Pudar Masuk)' },
  { value: 'flyInUp', label: 'Fly In Up (Terbang Naik)' },
  { value: 'flyInLeft', label: 'Fly In Left (Terbang Kiri)' },
  { value: 'flyInRight', label: 'Fly In Right (Terbang Kanan)' },
  { value: 'zoomIn', label: 'Zoom In (Zum Masuk)' },
  { value: 'bounceIn', label: 'Bounce In (Lantun Masuk)' },
  { value: 'wipeIn', label: 'Wipe In (Sapu Masuk)' },
  { value: 'floatIn', label: 'Float In (Terapung Naik)' },
  { value: 'pulse', label: 'Pulse (Denyutan)' },
  { value: 'spin', label: 'Spin In (Putaran Masuk)' },
];

function getTransitionCssClass(transition?: SlideTransitionType): string {
  if (!transition || transition === 'none') return '';
  return `bentang-trans-${transition}`;
}

function getElementAnimationCssClass(anim?: SlideElementAnimationType): string {
  if (!anim || anim === 'none') return '';
  return `bentang-anim-${anim}`;
}

function collectAllSlideImages(s: BentangSlide): string[] {
  const list: string[] = [];
  const add = (url?: string) => {
    if (url && url.startsWith('data:image/') && !list.includes(url)) {
      list.push(url);
    }
  };
  add(s.imageDataUrl);
  if (s.extraImages) s.extraImages.forEach(add);
  if (s.visualElements) {
    s.visualElements.forEach((ve) => add(ve.imageDataUrl));
  }
  add(s.backgroundImageUrl);
  return list;
}

function normalizeSlideForEditor(s: BentangSlide): BentangSlide {
  const normalizedBody =
    s.bodyText !== undefined && s.bodyText !== ''
      ? s.bodyText
      : s.bodyHtml
      ? stripHtmlToLines(s.bodyHtml).join('\n')
      : '';
  const normalizedRight =
    s.rightColumnText !== undefined && s.rightColumnText !== ''
      ? s.rightColumnText
      : s.secondColumnHtml
      ? stripHtmlToLines(s.secondColumnHtml).join('\n')
      : '';
  const isEmptyTextSlide =
    !s.title?.trim() &&
    !s.subtitle?.trim() &&
    !normalizedBody.trim() &&
    !normalizedRight.trim();
  return {
    ...s,
    layout: isEmptyTextSlide ? 'blank' : s.layout || 'blank',
    bodyText: normalizedBody,
    rightColumnText: normalizedRight,
    transition: s.transition || 'none',
    transitionDurationMs: s.transitionDurationMs || 550,
    defaultElementAnimation: s.defaultElementAnimation || 'none',
  };
}

export const BentangModule: React.FC<BentangModuleProps> = ({
  activeWork,
  savedWorks,
  onSaveWork,
  onSelectLocalWork,
  undoSignal,
  onUndoAvailabilityChange,
  redoSignal,
  onRedoAvailabilityChange,
  isLayerPanelOpen = false,
  onCloseLayerPanel,
  onLayerAvailabilityChange,
  onSelectModule,
  onApplyTemplateWork,
  initialDeviceFiles = null,
  onClearInitialDeviceFiles,
}) => {
  const [activeRibbon, setActiveRibbon] = useState<BentangRibbonTab | null>(
    null
  );
  const [focusRibbonMode, setFocusRibbonMode] = useState<
    'home' | 'table' | 'photo' | null
  >(null);
  const ribbonContainerRef = useRef<HTMLDivElement>(null);
  const activateWritingHomeMode = () => {
    setFocusRibbonMode('home');
    setIsDrawToolsDialogOpen(false);
    setActiveRibbon('home');
  };
  const activateTableFocusMode = () => {
    setFocusRibbonMode('table');
    setIsDrawToolsDialogOpen(false);
    setActiveRibbon('table');
  };
  const activatePhotoFocusMode = () => {
    if (
      activeRibbon === 'animations' ||
      activeRibbon === 'shapes' ||
      isMultiSelectMode
    ) {
      return;
    }
    setFocusRibbonMode('photo');
    setIsDrawToolsDialogOpen(false);
    setActiveRibbon('photo');
  };
  const [title, setTitle] = useState(activeWork.title);
  const [slides, setSlides] = useState<BentangSlide[]>(() =>
    (activeWork.slides || []).map(normalizeSlideForEditor)
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(
    activeWork.activeSlideIndex || 0
  );
  const [fileFormat, setFileFormat] = useState<
    'pptx' | 'ppt' | 'pot' | 'potx' | 'ppsx' | 'odp' | 'pdf' | 'key'
  >(activeWork.fileFormat || 'pptx');

  // Page Layout & Ruler State
  const [margins, setMargins] = useState<PageMargins>(
    activeWork.margins || { ...DEFAULT_BENTANG_MARGINS }
  );
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3'>(
    activeWork.aspectRatio || '16:9'
  );
  const [slideWidthPx, setSlideWidthPx] = useState<number | undefined>(
    activeWork.slideWidthPx
  );
  const [slideHeightPx, setSlideHeightPx] = useState<number | undefined>(
    activeWork.slideHeightPx
  );
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>(
    activeWork.orientation || 'landscape'
  );
  const [showRuler, setShowRuler] = useState<boolean>(false);
  const [showGridlines, setShowGridlines] = useState<boolean>(
    activeWork.showGridlines ?? false
  );
  const [showGarisGrid, setShowGarisGrid] = useState<boolean>(false);
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [showCariGantiDialog, setShowCariGantiDialog] = useState<
    'find' | 'replace' | null
  >(null);
  const [findQuery, setFindQuery] = useState<string>('');
  const [replaceQuery, setReplaceQuery] = useState<string>('');
  const [findCaseSensitive, setFindCaseSensitive] = useState<boolean>(false);
  const [copiedCanvasElements, setCopiedCanvasElements] = useState<
    BentangVisualElement[]
  >([]);
  const [copiedTextFormat, setCopiedTextFormat] = useState<{
    fontFamily?: string;
    fontSizePt?: number;
    fontColor?: string;
    fillColor?: string;
    borderColor?: string;
    borderWidth?: number;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
    textAlign?: 'left' | 'center' | 'right' | 'justify';
  } | null>(null);
  const [isFormatPainterArmed, setIsFormatPainterArmed] =
    useState<boolean>(false);

  // Visual PPTX Canvas & Animation Replay State
  const [slideViewMode, setSlideViewMode] = useState<
    'hybrid' | 'visual-canvas' | 'structured'
  >('hybrid');
  const [selectedVisualElementId, setSelectedVisualElementId] = useState<
    string | null
  >(null);
  const [selectedVisualElementIds, setSelectedVisualElementIds] = useState<
    string[]
  >([]);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState<boolean>(false);
  const [showGabungBentukMenu, setShowGabungBentukMenu] =
    useState<boolean>(false);
  const [lastUngroupedGroupIds, setLastUngroupedGroupIds] = useState<string[]>([]);
  const [formatBentukTargetId, setFormatBentukTargetId] = useState<string | null>(
    null
  );
  const [mengaturDialogMode, setMengaturDialogMode] = useState<
    'arrange' | 'selection' | null
  >(null);
  const [insertExtrasMode, setInsertExtrasMode] =
    useState<InsertExtrasMode | null>(null);
  const [showSpeakerNotesEditor, setShowSpeakerNotesEditor] =
    useState<boolean>(false);
  const [showNewSlideLayoutPicker, setShowNewSlideLayoutPicker] =
    useState<boolean>(false);
  const [presenterMode, setPresenterMode] = useState<
    'presenter' | 'rehearse' | null
  >(null);
  const [editorZoomPct, setEditorZoomPct] = useState<number>(100);
  const [manualZoomScale, setManualZoomScale] = useState<number | null>(null);
  const [fitSlideSignal, setFitSlideSignal] = useState<number>(0);
  const [slideShowScreenOverlay, setSlideShowScreenOverlay] = useState<
    'none' | 'black' | 'white'
  >('none');
  const workspaceScrollContainerRef = useRef<HTMLDivElement>(null);
  const formatBentukHoldTimerRef = useRef<number | null>(null);
  const formatBentukHoldStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeVePointerDragCancelRef = useRef<(() => void) | null>(null);
  const videoUploadRef = useRef<HTMLInputElement>(null);
  const audioUploadRef = useRef<HTMLInputElement>(null);
  const [activeAnimTargetId, setActiveAnimTargetId] = useState<string>('slide');
  const [animReplayKey, setAnimReplayKey] = useState<number>(1);

  // Slide List ("Senarai Slaid") Visibility — Default Hidden
  const [showSlideList, setShowSlideList] = useState<boolean>(false);
  const [dockBottomOffsetPx, setDockBottomOffsetPx] = useState<number>(74);

  // "Gambar Latar" & "Tindih Foto" Menu State inside Photo Tab
  const [showBgMenu, setShowBgMenu] = useState<boolean>(false);
  const [showTindihFotoMenu, setShowTindihFotoMenu] = useState<boolean>(false);
  const [showFontTypeMenu, setShowFontTypeMenu] = useState<boolean>(false);
  const [showFontSizeMenu, setShowFontSizeMenu] = useState<boolean>(false);
  const [showFontColorMenu, setShowFontColorMenu] = useState<boolean>(false);
  const [showFontBgMenu, setShowFontBgMenu] = useState<boolean>(false);
  const [showTextScalingMenu, setShowTextScalingMenu] = useState<boolean>(false);
  const [showChangeCaseMenu, setShowChangeCaseMenu] = useState<boolean>(false);
  const [pautanDialogState, setPautanDialogState] = useState<{
    open: boolean;
    selectedText: string;
    initialUrl: string;
  }>({ open: false, selectedText: '', initialUrl: '' });
  const pautanBentangTargetRef = useRef<{
    field: 'title' | 'subtitle' | 'body' | 'rightColumn' | 'taip-teks';
    taipTeksId?: string;
    el: HTMLElement;
    range: Range;
  } | null>(null);
  const caseCycleIdxRef = useRef<number>(0);
  const [bgModeTab, setBgModeTab] = useState<'solid' | 'gradient' | 'image'>(
    'solid'
  );
  const [bgGradColor1, setBgGradColor1] = useState<string>('#0B1D3A');
  const [bgGradColor2, setBgGradColor2] = useState<string>('#2563EB');
  const [bgGradAngle, setBgGradAngle] = useState<string>('135deg');
  const bgImageUploadRef = useRef<HTMLInputElement>(null);

  // Manual Slide Table Column & Row Resize (Double-click or 3-second hold on border)
  const [unlockedSlideTableResize, setUnlockedSlideTableResize] = useState<{
    colIndex: number;
    rowIndex: number;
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
  const [holdingTableHint, setHoldingTableHint] = useState<string | null>(null);
  const tableHoldTimerRef = useRef<number | null>(null);
  const slideTableWrapperRef = useRef<HTMLDivElement>(null);
  const [draggingTablePos, setDraggingTablePos] = useState<{
    slideId: string;
    xPct: number;
    yPct: number;
  } | null>(null);

  // Image Gimbal State (Bawa Depan/Belakang Teks, Gerak 4 Arah & Pusing Kanan 20° / 45°)
  const [bentangGimbalState, setBentangGimbalState] = useState<{
    elementId: string;
    mode: 'dialog' | 'move-arrows' | 'rotate-arrows' | 'resize-scale';
    layerMode?: 'front' | 'back';
  } | null>(null);
  const bentangImgPressTimerRef = useRef<number | null>(null);
  const bentangImgPressCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const bentangImgMoveIntervalRef = useRef<number | null>(null);

  // Undo / Redo History
  const [history, setHistory] = useState<{
    past: BentangSlide[][];
    future: BentangSlide[][];
  }>({
    past: [],
    future: [],
  });

  // Modals & Status
  const [isOpenModalOpen, setIsOpenModalOpen] = useState(false);
  const [printModalMode, setPrintModalMode] = useState<PrintModalMode | null>(
    null
  );
  const [isSaveFormatDialogOpen, setIsSaveFormatDialogOpen] = useState(false);
  const [isNewSizeDialogOpen, setIsNewSizeDialogOpen] = useState(false);
  const [isLukisGalleryOpen, setIsLukisGalleryOpen] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [lastAutoSave, setLastAutoSave] = useState<string>('Tersimpan automatik');

  // Custom Table Insertion & Range Selection State
  const [customTableRows, setCustomTableRows] = useState<number>(3);
  const [customTableCols, setCustomTableCols] = useState<number>(3);
  const [slideTableRange, setSlideTableRange] = useState<{
    startR: number;
    startC: number;
    endR: number;
    endC: number;
  } | null>(null);
  const [isSlideMultiSelectMode, setIsSlideMultiSelectMode] =
    useState<boolean>(false);
  const isDraggingSlideTableCellsRef = useRef<boolean>(false);
  const slideTableDragAnchorRef = useRef<{ r: number; c: number } | null>(null);

  useEffect(() => {
    const endSlideTableCellDrag = () => {
      isDraggingSlideTableCellsRef.current = false;
      slideTableDragAnchorRef.current = null;
    };
    window.addEventListener('pointerup', endSlideTableCellDrag);
    window.addEventListener('pointercancel', endSlideTableCellDrag);
    return () => {
      window.removeEventListener('pointerup', endSlideTableCellDrag);
      window.removeEventListener('pointercancel', endSlideTableCellDrag);
    };
  }, []);

  // Draw Tab (Alatan Studio) State
  const [isDrawToolsDialogOpen, setIsDrawToolsDialogOpen] =
    useState<boolean>(false);
  const [isTandaMenuOpen, setIsTandaMenuOpen] = useState<boolean>(false);
  const [editingBentangTanda, setEditingBentangTanda] = useState<{
    targetId: string;
    linkType: LukisTandaLinkType;
    initialRawInput?: string;
    initialLabel?: string;
    initialStyle?: LukisTandaBadgeStyle;
  } | null>(null);
  const [drawToolsDialogPos, setDrawToolsDialogPos] = useState<{
    x: number;
    y: number;
  }>({ x: 0, y: 0 });
  const drawToolsDialogRef = useRef<HTMLDivElement>(null);
  const drawToolsScrollStripRef = useRef<HTMLDivElement | null>(null);
  const drawColorStripRef = useRef<HTMLDivElement | null>(null);
  const drawToolsDragOffsetRef = useRef<{
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [activeDrawTool, setActiveDrawTool] =
    useState<BentangDrawTool>('select');
  const [drawStrokeColor, setDrawStrokeColor] = useState<string>('#0A0A0A');
  const [drawBrushSize, setDrawBrushSize] = useState<number>(4);
  const [showDrawPalettePopup, setShowDrawPalettePopup] =
    useState<boolean>(false);
  const [showDrawSizePopup, setShowDrawSizePopup] = useState<boolean>(false);
  const [showDrawArrowsPopup, setShowDrawArrowsPopup] =
    useState<boolean>(false);
  const [drawUndoStack, setDrawUndoStack] = useState<string[]>([]);
  const [drawRedoStack, setDrawRedoStack] = useState<string[]>([]);
  const [selectedArrowId, setSelectedArrowId] = useState<string | null>(null);
  const activeSlideBoxRef = useRef<HTMLDivElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const slidePaintCanvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});
  const isDrawingActiveRef = useRef<boolean>(false);
  const drawStartPtRef = useRef<{ x: number; y: number } | null>(null);
  const drawPrevPtRef = useRef<{ x: number; y: number } | null>(null);
  const drawSnapshotBeforeStrokeRef = useRef<ImageData | null>(null);
  const [cloneSource, setCloneSource] = useState<{ x: number; y: number } | null>(
    null
  );
  const cloneSourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cloneOffsetRef = useRef<{ dx: number; dy: number } | null>(null);
  const [bentangCutOutState, setBentangCutOutState] = useState<{
    targetKind:
      | 'visual-element'
      | 'slide-image'
      | 'bg-image'
      | 'paint-layer'
      | 'slide-drawing';
    elementId?: string;
    layerId?: string;
    sourceDataUrl: string;
    targetLabel: string;
  } | null>(null);

  // Slide Show State
  const [isSlideShowOpen, setIsSlideShowOpen] = useState<boolean>(false);
  const [slideShowIndex, setSlideShowIndex] = useState<number>(0);
  const [slideShowAnimKey, setSlideShowAnimKey] = useState<number>(1);
  const [autoAdvanceSec, setAutoAdvanceSec] = useState<number>(0);
  const [showPresenterNotes, setShowPresenterNotes] = useState<boolean>(true);
  const [laserPos, setLaserPos] = useState<{ x: number; y: number } | null>(null);

  const imageUploadRef = useRef<HTMLInputElement>(null);
  const isFirstMountRef = useRef<boolean>(true);

  // Sync incoming work
  useEffect(() => {
    setTitle(activeWork.title);
    const normalized = (activeWork.slides || []).map(normalizeSlideForEditor);
    setSlides(normalized);
    setActiveSlideIndex(
      Math.min(
        activeWork.activeSlideIndex || 0,
        Math.max(0, normalized.length - 1)
      )
    );
    setFileFormat(activeWork.fileFormat || 'pptx');
    setMargins(activeWork.margins || { ...DEFAULT_BENTANG_MARGINS });
    setAspectRatio(activeWork.aspectRatio || '16:9');
    setSlideWidthPx(activeWork.slideWidthPx);
    setSlideHeightPx(activeWork.slideHeightPx);
    setOrientation(activeWork.orientation || 'landscape');
    setShowRuler(false);
    setShowGridlines(activeWork.showGridlines ?? false);
    setHistory({ past: [], future: [] });
    setSelectedVisualElementId(null);
    setSelectedVisualElementIds([]);
    setIsMultiSelectMode(false);
    setLastUngroupedGroupIds([]);
    setFormatBentukTargetId(null);
    setSelectedArrowId(null);
    setSelectedSlideIds([]);
    setEditingTextArtId(null);
    setEditingTaipTeksId(null);
    setEditingVeTextBoxId(null);
    setActiveSlideTableCell(null);
    setSlideTableRange(null);
    setUnlockedSlideTableResize(null);
    setCopiedCanvasElements([]);
    setCopiedTextFormat(null);
    setDrawUndoStack([]);
    setDrawRedoStack([]);
    setBentangGimbalState(null);
    setBentangCutOutState(null);
    setCloneSource(null);
    setFocusRibbonMode(null);
    setActiveAnimTargetId('slide');
    setAnimReplayKey((k) => k + 1);
  }, [activeWork.id]);

  // Trigger animation replay when switching active slide
  useEffect(() => {
    setSelectedVisualElementId(null);
    setSelectedVisualElementIds([]);
    setSelectedArrowId(null);
    setDrawUndoStack([]);
    setDrawRedoStack([]);
    setCloneSource(null);
    setBentangGimbalState(null);
    setAnimReplayKey((k) => k + 1);
  }, [activeSlideIndex]);

  // Trigger animation replay when advancing slide in Slide Show
  useEffect(() => {
    if (isSlideShowOpen) {
      setSlideShowAnimKey((k) => k + 1);
    }
  }, [slideShowIndex, isSlideShowOpen]);

  const [selectedSlideIds, setSelectedSlideIds] = useState<string[]>([]);

  useEffect(() => {
    const validIds = new Set(slides.map((s) => s.id));
    setSelectedSlideIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [slides]);

  const currentSlide: BentangSlide =
    slides[activeSlideIndex] ||
    slides[0] || {
      id: 'slide-fallback',
      title: '',
      subtitle: '',
      bodyText: '',
      rightColumnText: '',
      speakerNotes: '',
      layout: 'blank',
      theme: 'putih',
      textAlign: 'left',
      transition: 'none',
      transitionDurationMs: 550,
      defaultElementAnimation: 'none',
    };

  const currentSlideAllImages = collectAllSlideImages(currentSlide);
  const selectedVisualElement: BentangVisualElement | undefined =
    currentSlide.visualElements?.find(
      (ve) => ve.id === selectedVisualElementId
    );

  const commitSlidesUpdate = (nextSlides: BentangSlide[]) => {
    setHistory((prev) => ({
      past: [...prev.past.slice(-25), slides],
      future: [],
    }));
    setSlides(nextSlides);
  };

  const updateCurrentSlide = (patch: Partial<BentangSlide>) => {
    if (currentSlide.locked) {
      showNotice(
        `Slaid S${activeSlideIndex + 1} dikunci. Buka kunci melalui menu konteks untuk menyunting.`
      );
      return;
    }
    const next = slides.map((s, idx) =>
      idx === activeSlideIndex ? { ...s, ...patch } : s
    );
    commitSlidesUpdate(next);
  };

  const updateBatchOrCurrentSlides = (
    patchOrFn:
      | Partial<BentangSlide>
      | ((slide: BentangSlide) => Partial<BentangSlide>),
    describeSingle: string,
    describeBatch: (appliedCount: number, skippedLocked: number) => string
  ) => {
    if (selectedSlideIds.length > 0) {
      const targetSet = new Set(selectedSlideIds);
      let appliedCount = 0;
      let skippedLocked = 0;
      const next = slides.map((s) => {
        if (!targetSet.has(s.id)) return s;
        if (s.locked) {
          skippedLocked += 1;
          return s;
        }
        appliedCount += 1;
        const patch = typeof patchOrFn === 'function' ? patchOrFn(s) : patchOrFn;
        return { ...s, ...patch };
      });
      if (appliedCount === 0) {
        showNotice(
          'Semua slaid yang ditanda sedang dikunci. Buka kunci melalui menu konteks dahulu.'
        );
        return;
      }
      commitSlidesUpdate(next);
      showNotice(describeBatch(appliedCount, skippedLocked));
      return;
    }
    if (currentSlide.locked) {
      showNotice(
        `Slaid S${activeSlideIndex + 1} dikunci. Buka kunci melalui menu konteks untuk menyunting.`
      );
      return;
    }
    const patch =
      typeof patchOrFn === 'function' ? patchOrFn(currentSlide) : patchOrFn;
    const next = slides.map((s, idx) =>
      idx === activeSlideIndex ? { ...s, ...patch } : s
    );
    commitSlidesUpdate(next);
    if (describeSingle) {
      showNotice(describeSingle);
    }
  };

  const updateVisualElementOnCurrentSlide = (
    elId: string,
    patch: Partial<BentangVisualElement>
  ) => {
    const nextEls = (currentSlide.visualElements || []).map((ve) =>
      ve.id === elId ? { ...ve, ...patch } : ve
    );
    updateCurrentSlide({ visualElements: nextEls });
  };

  const deleteVisualElementOnCurrentSlide = (elId: string) => {
    const nextEls = (currentSlide.visualElements || []).filter(
      (ve) => ve.id !== elId
    );
    updateCurrentSlide({
      visualElements: nextEls.length > 0 ? nextEls : undefined,
    });
    if (selectedVisualElementId === elId) {
      setSelectedVisualElementId(null);
    }
    showNotice('Elemen visual slaid telah dipadamkan.');
  };

  // Auto-save debounce
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      });
      onSaveWork(
        {
          id: activeWork.id,
          type: 'bentang',
          title: title.trim() || 'Pembentangan Tanpa Tajuk',
          updatedAt: 'Hari ini, ' + timeStr,
          slides,
          activeSlideIndex,
          fileFormat,
          margins,
          aspectRatio,
          slideWidthPx,
          slideHeightPx,
          orientation,
          showRuler,
          showGridlines,
        },
        true
      );
      setLastAutoSave(`Auto-simpan: ${timeStr}`);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [
    title,
    slides,
    activeSlideIndex,
    fileFormat,
    margins,
    aspectRatio,
    slideWidthPx,
    slideHeightPx,
    orientation,
    showRuler,
    showGridlines,
  ]);

  // Layer Panel Availability Detection (> 1 photo/shape/arrow/textart or custom layers on current slide)
  const slideNonImageVisualCount = (currentSlide.visualElements || []).filter(
    (ve) => ve.kind !== 'image'
  ).length;
  const slideImageVisualCount = (currentSlide.visualElements || []).filter(
    (ve) => ve.kind === 'image'
  ).length;
  const totalSlideMediaItems =
    Math.max(currentSlideAllImages.length, slideImageVisualCount) +
    slideNonImageVisualCount +
    (currentSlide.arrowItems?.length || 0);
  const slideHasLayerTrigger =
    totalSlideMediaItems > 1 || (currentSlide.slideLayers?.length || 0) > 0;

  useEffect(() => {
    onLayerAvailabilityChange?.(slideHasLayerTrigger);
  }, [slideHasLayerTrigger, onLayerAvailabilityChange]);

  const activeSlidePaintLayerId =
    currentSlide.activeSlideLayerId || 'slide-background';

  const getActiveSlideDrawCanvas = (): HTMLCanvasElement | null => {
    if (
      activeSlidePaintLayerId &&
      activeSlidePaintLayerId !== 'slide-background' &&
      (currentSlide.slideLayers || []).some(
        (sl) => sl.id === activeSlidePaintLayerId
      )
    ) {
      return slidePaintCanvasRefs.current[activeSlidePaintLayerId] || null;
    }
    return drawCanvasRef.current;
  };

  // Draw Canvas Synchronization (Base Drawing + Custom Slide Paint Layers)
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    const host = activeSlideBoxRef.current;
    if (!canvas) return;

    const syncAllCanvases = () => {
      const targetW =
        host && host.offsetWidth > 0 ? host.offsetWidth : canvas.width || 960;
      const targetH =
        host && host.offsetHeight > 0 ? host.offsetHeight : canvas.height || 540;

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (currentSlide.drawingDataUrl) {
          const img = new Image();
          img.onload = () => {
            const c = drawCanvasRef.current;
            const cx = c?.getContext('2d');
            if (!c || !cx) return;
            cx.clearRect(0, 0, c.width, c.height);
            cx.drawImage(img, 0, 0, c.width, c.height);
          };
          img.src = currentSlide.drawingDataUrl;
        }
      }

      (currentSlide.slideLayers || []).forEach((sl) => {
        const layerCanvas = slidePaintCanvasRefs.current[sl.id];
        if (!layerCanvas) return;
        if (layerCanvas.width !== targetW || layerCanvas.height !== targetH) {
          layerCanvas.width = targetW;
          layerCanvas.height = targetH;
        }
        const lCtx = layerCanvas.getContext('2d');
        if (!lCtx) return;
        lCtx.clearRect(0, 0, layerCanvas.width, layerCanvas.height);
        if (sl.dataUrl) {
          const lImg = new Image();
          lImg.onload = () => {
            const target = slidePaintCanvasRefs.current[sl.id];
            const tCtx = target?.getContext('2d');
            if (!target || !tCtx) return;
            tCtx.clearRect(0, 0, target.width, target.height);
            tCtx.drawImage(lImg, 0, 0, target.width, target.height);
          };
          lImg.src = sl.dataUrl;
        }
      });
    };

    syncAllCanvases();
    if (!host || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncAllCanvases());
    ro.observe(host);
    return () => ro.disconnect();
  }, [
    activeSlideIndex,
    currentSlide.drawingDataUrl,
    currentSlide.slideLayers,
    animReplayKey,
  ]);

  const getAdjacentVisibleSlideIndex = (fromIdx: number, dir: 1 | -1, wrap = false): number => {
    const visibleIndices = slides
      .map((s, idx) => (!s.hidden ? idx : -1))
      .filter((idx) => idx >= 0);
    if (visibleIndices.length === 0) {
      if (wrap) return (fromIdx + dir + slides.length) % slides.length;
      return Math.max(0, Math.min(slides.length - 1, fromIdx + dir));
    }
    if (dir === 1) {
      const next = visibleIndices.find((idx) => idx > fromIdx);
      if (next !== undefined) return next;
      return wrap ? visibleIndices[0] : visibleIndices[visibleIndices.length - 1];
    }
    const prevCandidates = visibleIndices.filter((idx) => idx < fromIdx);
    if (prevCandidates.length > 0) return prevCandidates[prevCandidates.length - 1];
    return wrap ? visibleIndices[visibleIndices.length - 1] : visibleIndices[0];
  };

  // Auto-advance timer during Slide Show
  useEffect(() => {
    if (!isSlideShowOpen || autoAdvanceSec <= 0) return;
    const timer = window.setInterval(() => {
      setSlideShowIndex((prev) => getAdjacentVisibleSlideIndex(prev, 1, true));
    }, autoAdvanceSec * 1000);
    return () => window.clearInterval(timer);
  }, [isSlideShowOpen, autoAdvanceSec, slides]);

  // Keyboard navigation during Slide Show
  useEffect(() => {
    if (!isSlideShowOpen) {
      setSlideShowScreenOverlay('none');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        e.key === 'ArrowRight' ||
        e.key === ' ' ||
        e.key === 'PageDown' ||
        e.key === 'Enter' ||
        k === 'n'
      ) {
        e.preventDefault();
        setSlideShowScreenOverlay('none');
        setSlideShowIndex((prev) => getAdjacentVisibleSlideIndex(prev, 1, false));
      } else if (
        e.key === 'ArrowLeft' ||
        e.key === 'Backspace' ||
        e.key === 'PageUp' ||
        k === 'p'
      ) {
        e.preventDefault();
        setSlideShowScreenOverlay('none');
        setSlideShowIndex((prev) => getAdjacentVisibleSlideIndex(prev, -1, false));
      } else if (k === 'b') {
        e.preventDefault();
        setSlideShowScreenOverlay((prev) => (prev === 'black' ? 'none' : 'black'));
      } else if (k === 'w') {
        e.preventDefault();
        setSlideShowScreenOverlay((prev) => (prev === 'white' ? 'none' : 'white'));
      } else if (k === 's') {
        e.preventDefault();
        setAutoAdvanceSec((prev) => {
          const next = prev > 0 ? 0 : 5;
          showNotice(
            next > 0
              ? `Auto Show dimulakan (${next}s setiap slaid).`
              : 'Auto Show dihentikan.'
          );
          return next;
        });
      } else if (e.key === 'Home') {
        e.preventDefault();
        setSlideShowScreenOverlay('none');
        const firstVisible = slides.findIndex((s) => !s.hidden);
        if (firstVisible >= 0) setSlideShowIndex(firstVisible);
      } else if (e.key === 'End') {
        e.preventDefault();
        setSlideShowScreenOverlay('none');
        for (let i = slides.length - 1; i >= 0; i--) {
          if (!slides[i].hidden) {
            setSlideShowIndex(i);
            break;
          }
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setSlideShowScreenOverlay((prev) => {
          if (prev !== 'none') return 'none';
          setIsSlideShowOpen(false);
          return 'none';
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSlideShowOpen, slides]);

  const stepBentangZoom = (deltaPct: number) => {
    const nextPct = Math.max(25, Math.min(250, Math.round(editorZoomPct + deltaPct)));
    setEditorZoomPct(nextPct);
    setManualZoomScale(nextPct / 100);
  };

  const showNotice = (msg: string) => {
    setSaveBanner(msg);
    window.setTimeout(() => setSaveBanner(null), 2800);
  };

  const [bentangHistorySyncVersion, setBentangHistorySyncVersion] = useState(0);
  const savedBentangSelectionRef = useRef<{
    field: 'title' | 'subtitle' | 'body' | 'rightColumn' | 'taip-teks';
    taipTeksId?: string;
    el: HTMLElement;
    range: Range;
    hasHighlight: boolean;
  } | null>(null);
  const [activeBentangToolbarFont, setActiveBentangToolbarFont] =
    useState<PejabatExtendedFontFamilyId>(currentSlide.fontFamily || 'sans');
  const [activeBentangToolbarColor, setActiveBentangToolbarColor] =
    useState<string>(currentSlide.fontColor || '#0A0A0A');

  useEffect(() => {
    setActiveBentangToolbarFont(currentSlide.fontFamily || 'sans');
    setActiveBentangToolbarColor(currentSlide.fontColor || '#0A0A0A');
    savedBentangSelectionRef.current = null;
  }, [currentSlide.id]);

  // Undo & Redo
  const handleUndo = () => {
    if (history.past.length === 0) return;
    const previous = history.past[history.past.length - 1];
    setHistory((prev) => ({
      past: prev.past.slice(0, -1),
      future: [slides, ...prev.future.slice(0, 25)],
    }));
    setSlides(previous);
    setBentangHistorySyncVersion((v) => v + 1);
    showNotice('Tindakan dibatalkan (Undo).');
  };

  useEffect(() => {
    onUndoAvailabilityChange?.(history.past.length > 0);
  }, [history.past.length, onUndoAvailabilityChange]);

  const lastHandledUndoSignalRef = useRef<number>(undoSignal || 0);
  useEffect(() => {
    if (undoSignal && undoSignal !== lastHandledUndoSignalRef.current) {
      lastHandledUndoSignalRef.current = undoSignal;
      handleUndo();
    }
  }, [undoSignal]);

  useEffect(() => {
    onRedoAvailabilityChange?.(history.future.length > 0);
  }, [history.future.length, onRedoAvailabilityChange]);

  useEffect(() => {
    const handleSelectionHighlight = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const anchorEl =
        range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement;

      const editableTaipTeksEl = anchorEl?.closest(
        '[data-taip-teks-id][contenteditable="true"]'
      ) as HTMLElement | null;
      if (
        editableTaipTeksEl &&
        activeSlideBoxRef.current &&
        activeSlideBoxRef.current.contains(editableTaipTeksEl) &&
        editableTaipTeksEl.contains(range.endContainer)
      ) {
        const taipId = editableTaipTeksEl.getAttribute('data-taip-teks-id') || '';
        if (taipId) {
          const hasHighlight =
            !range.collapsed &&
            range.toString().replace(/\u200B/g, '').length > 0;
          savedBentangSelectionRef.current = {
            field: 'taip-teks',
            taipTeksId: taipId,
            el: editableTaipTeksEl,
            range: range.cloneRange(),
            hasHighlight,
          };
          if (hasHighlight) {
            activateWritingHomeMode();
          }
          return;
        }
      }

      const editableFieldEl = anchorEl?.closest(
        '[data-field][contenteditable="true"]'
      ) as HTMLElement | null;

      if (
        editableFieldEl &&
        activeSlideBoxRef.current &&
        activeSlideBoxRef.current.contains(editableFieldEl) &&
        editableFieldEl.contains(range.endContainer)
      ) {
        const fieldAttr = editableFieldEl.getAttribute('data-field');
        if (
          fieldAttr === 'title' ||
          fieldAttr === 'subtitle' ||
          fieldAttr === 'body' ||
          fieldAttr === 'rightColumn'
        ) {
          const hasHighlight =
            !range.collapsed &&
            range.toString().replace(/\u200B/g, '').length > 0;
          savedBentangSelectionRef.current = {
            field: fieldAttr,
            el: editableFieldEl,
            range: range.cloneRange(),
            hasHighlight,
          };
          if (hasHighlight) {
            activateWritingHomeMode();
          }
          return;
        }
      }

      if (sel.isCollapsed || !sel.toString().trim()) return;
      if (
        activeSlideBoxRef.current &&
        sel.anchorNode &&
        activeSlideBoxRef.current.contains(sel.anchorNode)
      ) {
        activateWritingHomeMode();
      }
    };
    document.addEventListener('selectionchange', handleSelectionHighlight);
    return () =>
      document.removeEventListener('selectionchange', handleSelectionHighlight);
  }, []);

  const commitBentangRichField = (
    field: 'title' | 'subtitle' | 'body' | 'rightColumn' | 'taip-teks',
    nextText: string,
    nextHtml: string,
    taipTeksId?: string
  ) => {
    if (field === 'taip-teks') {
      const targetId = taipTeksId || editingTaipTeksId || selectedVisualElementId;
      if (targetId) {
        updateVisualElementOnCurrentSlide(targetId, {
          text: nextText,
          html: nextHtml,
        });
      }
      return;
    }
    if (field === 'title') {
      updateCurrentSlide({ title: nextText, titleHtml: nextHtml });
    } else if (field === 'subtitle') {
      updateCurrentSlide({ subtitle: nextText, subtitleHtml: nextHtml });
    } else if (field === 'rightColumn') {
      updateCurrentSlide({
        rightColumnText: nextText,
        secondColumnHtml: nextHtml,
      });
    } else {
      updateCurrentSlide({ bodyText: nextText, bodyHtml: nextHtml });
    }
  };

  const resolveActiveBentangFieldSelection = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.rangeCount > 0) {
      const liveRange = sel.getRangeAt(0);
      const anchorEl =
        liveRange.startContainer.nodeType === Node.ELEMENT_NODE
          ? (liveRange.startContainer as HTMLElement)
          : liveRange.startContainer.parentElement;

      const editableTaipTeksEl = anchorEl?.closest(
        '[data-taip-teks-id][contenteditable="true"]'
      ) as HTMLElement | null;
      if (
        editableTaipTeksEl &&
        activeSlideBoxRef.current?.contains(editableTaipTeksEl) &&
        editableTaipTeksEl.contains(liveRange.endContainer)
      ) {
        const taipId = editableTaipTeksEl.getAttribute('data-taip-teks-id') || undefined;
        return {
          field: 'taip-teks' as const,
          taipTeksId: taipId,
          el: editableTaipTeksEl,
          range: liveRange.cloneRange(),
        };
      }

      const editableFieldEl = anchorEl?.closest(
        '[data-field][contenteditable="true"]'
      ) as HTMLElement | null;
      if (
        editableFieldEl &&
        activeSlideBoxRef.current?.contains(editableFieldEl) &&
        editableFieldEl.contains(liveRange.endContainer)
      ) {
        const fieldAttr = editableFieldEl.getAttribute('data-field');
        if (
          fieldAttr === 'title' ||
          fieldAttr === 'subtitle' ||
          fieldAttr === 'body' ||
          fieldAttr === 'rightColumn'
        ) {
          return {
            field: fieldAttr as 'title' | 'subtitle' | 'body' | 'rightColumn',
            taipTeksId: undefined,
            el: editableFieldEl,
            range: liveRange.cloneRange(),
          };
        }
      }
    }

    const saved = savedBentangSelectionRef.current;
    if (
      saved &&
      saved.el.isConnected &&
      activeSlideBoxRef.current?.contains(saved.el)
    ) {
      return {
        field: saved.field,
        taipTeksId: saved.taipTeksId,
        el: saved.el,
        range: saved.range.cloneRange(),
      };
    }

    return null;
  };

  const pautanTaipTeksIdRef = useRef<string | null>(null);

  const getActiveTaipTeksVe = (): BentangVisualElement | null => {
    const targetId = editingTaipTeksId || selectedVisualElementId;
    if (!targetId) return null;
    return (
      (currentSlide?.visualElements || []).find(
        (v) => v.id === targetId && v.spid === 'user-taip-teks'
      ) || null
    );
  };

  const handleToggleBentangInlineFormat = (
    prop: 'bold' | 'italic' | 'underline' | 'strike'
  ) => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const currentlyStyled = isRangeAllStyledWith(
          activeTarget.el,
          highlightedRange,
          prop
        );
        const patch =
          prop === 'bold'
            ? { fontWeight: currentlyStyled ? 'normal' : 'bold' }
            : prop === 'italic'
            ? { fontStyle: currentlyStyled ? 'normal' : 'italic' }
            : prop === 'underline'
            ? { textDecoration: currentlyStyled ? 'no-underline' : 'underline' }
            : { textDecoration: currentlyStyled ? 'no-line-through' : 'line-through' };

        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          patch
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTarget.el,
        activeTarget.range
      );
      const fieldHasText =
        activeTarget.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const elAtCaret =
          caretRange.startContainer.nodeType === Node.ELEMENT_NODE
            ? (caretRange.startContainer as HTMLElement)
            : caretRange.startContainer.parentElement || activeTarget.el;
        const computed = window.getComputedStyle(elAtCaret);
        const currentlyOn =
          prop === 'bold'
            ? computed.fontWeight === 'bold' || Number(computed.fontWeight) >= 600
            : prop === 'italic'
            ? computed.fontStyle === 'italic'
            : prop === 'underline'
            ? (computed.textDecorationLine || computed.textDecoration || '').includes('underline')
            : (computed.textDecorationLine || computed.textDecoration || '').includes('line-through');

        const patch =
          prop === 'bold'
            ? { fontWeight: currentlyOn ? 'normal' : 'bold' }
            : prop === 'italic'
            ? { fontStyle: currentlyOn ? 'normal' : 'italic' }
            : prop === 'underline'
            ? { textDecoration: currentlyOn ? 'no-underline' : 'underline' }
            : { textDecoration: currentlyOn ? 'no-line-through' : 'line-through' };

        const nextCaret = insertStyledCaretSpan(activeTarget.el, caretRange, patch);
        if (nextCaret) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        return;
      }
    }

    const targetVe = getActiveTaipTeksVe();
    if (targetVe) {
      if (prop === 'bold') {
        updateVisualElementOnCurrentSlide(targetVe.id, { bold: !targetVe.bold });
      } else if (prop === 'italic') {
        updateVisualElementOnCurrentSlide(targetVe.id, { italic: !targetVe.italic });
      } else if (prop === 'underline') {
        updateVisualElementOnCurrentSlide(targetVe.id, { underline: !targetVe.underline });
      } else {
        updateVisualElementOnCurrentSlide(targetVe.id, { strike: !targetVe.strike });
      }
      return;
    }

    if (prop === 'bold') {
      updateCurrentSlide({ Bold: !currentSlide.Bold });
    } else if (prop === 'italic') {
      updateCurrentSlide({ Italic: !currentSlide.Italic });
    } else if (prop === 'underline') {
      updateCurrentSlide({ Underline: !currentSlide.Underline });
    } else {
      updateCurrentSlide({ Strike: !currentSlide.Strike });
    }
  };

  const handleApplyBentangFontSize = (sz: number) => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          { fontSize: `${sz}pt` }
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        showNotice(`Saiz fon (${sz}pt) diterapkan pada teks yang dipilih sahaja.`);
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTarget.el,
        activeTarget.range
      );
      const fieldHasText =
        activeTarget.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTarget.el, caretRange, {
          fontSize: `${sz}pt`,
        });
        if (nextCaret) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        showNotice(`Saiz fon (${sz}pt) sedia untuk teks baharu pada kursor.`);
        return;
      }
    }

    const targetTaipVe = getActiveTaipTeksVe();
    if (targetTaipVe) {
      updateVisualElementOnCurrentSlide(targetTaipVe.id, {
        fontSizePt: sz,
      });
    } else if (selectedVisualElementId) {
      updateVisualElementOnCurrentSlide(selectedVisualElementId, {
        fontSizePt: sz,
      });
      updateCurrentSlide({ fontSizePt: sz });
    } else {
      updateCurrentSlide({ fontSizePt: sz });
    }
  };

  const handleApplyBentangChangeCase = (mode: ChangeCaseMode) => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const res = applyChangeCaseToDomRange(highlightedRange, mode);
        if (res.applied) {
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            savedBentangSelectionRef.current = {
              field: activeTarget.field,
              taipTeksId: activeTarget.taipTeksId,
              el: activeTarget.el,
              range: sel.getRangeAt(0).cloneRange(),
              hasHighlight: true,
            };
          }
          const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
          commitBentangRichField(
            activeTarget.field,
            activeTarget.field === 'title' || activeTarget.field === 'subtitle'
              ? cleanText.replace(/\r?\n/g, ' ')
              : cleanText,
            activeTarget.el.innerHTML,
            activeTarget.taipTeksId
          );
          showNotice('Huruf teks yang dipilih berjaya ditukar.');
          return;
        }
      }
    }

    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const nextText = applyChangeCaseToText(targetTaipTeks.text || '', mode);
      const nextHtml = plainTextToRichHtml(nextText);
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        text: nextText,
        html: nextHtml,
      });
      const editEl = taipTeksEditRefs.current[targetTaipTeks.id];
      if (editEl) {
        editEl.innerHTML = nextHtml;
      }
      showNotice('Huruf pada Taip Teks berjaya ditukar.');
      return;
    }

    showNotice('Sila pilih (highlight) teks terlebih dahulu untuk menukar huruf.');
  };

  const handleOpenBentangPautanDialog = () => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        pautanTaipTeksIdRef.current = null;
        pautanBentangTargetRef.current = {
          field: activeTarget.field,
          taipTeksId: activeTarget.taipTeksId,
          el: activeTarget.el,
          range: highlightedRange.cloneRange(),
        };
        setPautanDialogState({
          open: true,
          selectedText: highlightedRange.toString().trim(),
          initialUrl: getExistingLinkFromRange(highlightedRange),
        });
        return;
      }
    }

    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      pautanTaipTeksIdRef.current = targetTaipTeks.id;
      pautanBentangTargetRef.current = null;
      setPautanDialogState({
        open: true,
        selectedText: targetTaipTeks.text || 'Taip Teks',
        initialUrl: targetTaipTeks.hyperlinkUrl || '',
      });
      return;
    }

    showNotice('Sila pilih (highlight) teks terlebih dahulu sebelum menambah pautan.');
  };

  const handleConfirmBentangPautan = (url: string) => {
    if (pautanTaipTeksIdRef.current) {
      const normalized = url ? normalizeManualHttpUrl(url) : '';
      updateVisualElementOnCurrentSlide(pautanTaipTeksIdRef.current, {
        hyperlinkUrl: normalized || undefined,
        textColor: normalized ? '#1D4ED8' : '#0A0A0A',
        underline: Boolean(normalized),
      });
      showNotice(
        normalized
          ? `Pautan Taip Teks dipautkan ke ${normalized}`
          : 'Pautan Taip Teks telah dibuang.'
      );
      pautanTaipTeksIdRef.current = null;
      setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
      return;
    }

    const target = pautanBentangTargetRef.current;
    if (!target) {
      setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
      return;
    }
    const res = applyHyperlinkToDomRange(target.range, url);
    if (res.applied) {
      const cleanText = (target.el.innerText || '').replace(/\u200B/g, '');
      commitBentangRichField(
        target.field,
        target.field === 'title' || target.field === 'subtitle'
          ? cleanText.replace(/\r?\n/g, ' ')
          : cleanText,
        target.el.innerHTML,
        target.taipTeksId
      );
      showNotice(res.finalUrl ? `Pautan dipautkan ke ${res.finalUrl}` : 'Pautan telah dibuang.');
    }
    pautanBentangTargetRef.current = null;
    setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
  };

  const handleCloseBentangFile = () => {
    const nowStr = new Date().toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    onSaveWork(
      {
        id: activeWork.id,
        type: 'bentang',
        title: title.trim() || 'Pembentangan Tanpa Tajuk',
        updatedAt: 'Hari ini, ' + nowStr,
        slides,
        activeSlideIndex,
        fileFormat,
        margins,
        aspectRatio,
        slideWidthPx,
        slideHeightPx,
        orientation,
        showRuler,
        showGridlines,
      },
      true
    );
    if (onSelectModule) {
      showNotice('Pembentangan disimpan dan ditutup.');
      onSelectModule('laci');
    } else {
      handleNewBlankBentang();
    }
  };

  const handleFitSlideToScreen = () => {
    setManualZoomScale(null);
    setFitSlideSignal((n) => n + 1);
    showNotice('Paparan slaid disesuaikan mengikut skrin.');
  };

  const handleStepBentangFontSize = (direction: 1 | -1) => {
    const activeTaip = getActiveTaipTeksVe();
    const curPt = activeTaip?.fontSizePt || currentSlide.fontSizePt || 18;
    const nextPt = Math.max(8, Math.min(96, curPt + direction * 2));
    handleApplyBentangFontSize(nextPt);
  };

  const handleToggleBentangSuperSub = (mode: 'superscript' | 'subscript') => {
    const activeTarget = resolveActiveBentangFieldSelection();
    const targetVal = mode === 'superscript' ? 'super' : 'sub';
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const currentlyOn = isRangeAllStyledWith(
          activeTarget.el,
          highlightedRange,
          mode
        );
        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          { verticalAlign: currentlyOn ? '' : targetVal }
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        showNotice(
          currentlyOn
            ? `${mode === 'superscript' ? 'Superskrip' : 'Subskrip'} dibuang.`
            : `${mode === 'superscript' ? 'Superskrip' : 'Subskrip'} diterapkan.`
        );
        return;
      }
      const caretRange = getValidCaretOrRange(activeTarget.el, activeTarget.range);
      if (caretRange) {
        const nextCaret = insertStyledCaretSpan(activeTarget.el, caretRange, {
          verticalAlign: targetVal,
        });
        if (nextCaret) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        showNotice(
          `${mode === 'superscript' ? 'Superskrip' : 'Subskrip'} diaktifkan pada kursor.`
        );
        return;
      }
    }
    showNotice('Sila pilih teks dahulu untuk menerapkan Superskrip atau Subskrip.');
  };

  const handleCopyFormatPainter = (): boolean => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const range =
        getValidNonCollapsedRange(activeTarget.el, activeTarget.range) ||
        getValidCaretOrRange(activeTarget.el, activeTarget.range);
      const node = range
        ? range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement || activeTarget.el
        : activeTarget.el;
      const computed = window.getComputedStyle(node);
      const tv = getActiveTaipTeksVe();
      setCopiedTextFormat({
        fontFamily: tv?.fontFamily || currentSlide.fontFamily,
        fontSizePt:
          tv?.fontSizePt ||
          (computed.fontSize ? Math.round(parseFloat(computed.fontSize) * 0.75) : undefined) ||
          currentSlide.fontSizePt,
        fontColor: computed.color || tv?.textColor || currentSlide.fontColor,
        fillColor: tv?.fillColor || currentSlide.fontBgColor,
        bold:
          computed.fontWeight === 'bold' ||
          Number(computed.fontWeight) >= 600 ||
          Boolean(tv?.bold ?? currentSlide.Bold),
        italic:
          computed.fontStyle === 'italic' ||
          Boolean(tv?.italic ?? currentSlide.Italic),
        underline:
          (computed.textDecorationLine || '').includes('underline') ||
          Boolean(tv?.underline ?? currentSlide.Underline),
        strike:
          (computed.textDecorationLine || '').includes('line-through') ||
          Boolean(tv?.strike ?? currentSlide.Strike),
        textAlign: tv?.textAlign || currentSlide.textAlign,
      });
      setIsFormatPainterArmed(true);
      showNotice('Format teks disalin. Pilih teks/objek sasaran dan tekan Tampal Format.');
      return true;
    }

    const selVe = (currentSlide.visualElements || []).find(
      (v) => v.id === selectedVisualElementId
    );
    if (selVe) {
      setCopiedTextFormat({
        fontFamily: selVe.fontFamily,
        fontSizePt: selVe.fontSizePt,
        fontColor: selVe.textColor,
        fillColor: selVe.fillColor,
        borderColor: selVe.borderColor,
        borderWidth: selVe.borderWidth,
        bold: selVe.bold,
        italic: selVe.italic,
        underline: selVe.underline,
        strike: selVe.strike,
        textAlign: selVe.textAlign,
      });
      setIsFormatPainterArmed(true);
      showNotice('Format objek disalin. Pilih sasaran dan tekan Tampal Format.');
      return true;
    }

    setCopiedTextFormat({
      fontFamily: currentSlide.fontFamily,
      fontSizePt: currentSlide.fontSizePt,
      fontColor: currentSlide.fontColor,
      fillColor: currentSlide.fontBgColor,
      bold: currentSlide.Bold,
      italic: currentSlide.Italic,
      underline: currentSlide.Underline,
      strike: currentSlide.Strike,
      textAlign: currentSlide.textAlign,
    });
    setIsFormatPainterArmed(true);
    showNotice('Format slaid disalin.');
    return true;
  };

  const handlePasteFormatPainter = (): boolean => {
    if (!copiedTextFormat) {
      showNotice('Tiada format disalin. Sila tekan Salin Format dahulu.');
      return false;
    }
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          {
            fontFamily: copiedTextFormat.fontFamily
              ? resolvePejabatFontCss(copiedTextFormat.fontFamily)
              : undefined,
            fontSize: copiedTextFormat.fontSizePt
              ? `${copiedTextFormat.fontSizePt}pt`
              : undefined,
            color: copiedTextFormat.fontColor,
            fontWeight: copiedTextFormat.bold ? 'bold' : 'normal',
            fontStyle: copiedTextFormat.italic ? 'italic' : 'normal',
            textDecoration: copiedTextFormat.underline
              ? 'underline'
              : 'no-underline',
          }
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(/\u200B/g, '');
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        setIsFormatPainterArmed(false);
        showNotice('Format berjaya ditampal pada teks dipilih.');
        return true;
      }
    }

    const selIds =
      selectedVisualElementIds.length > 0
        ? selectedVisualElementIds
        : selectedVisualElementId
        ? [selectedVisualElementId]
        : [];
    if (selIds.length > 0) {
      const selSet = new Set(selIds);
      const nextEls = (currentSlide.visualElements || []).map((ve) =>
        selSet.has(ve.id)
          ? {
              ...ve,
              fontFamily: copiedTextFormat.fontFamily ?? ve.fontFamily,
              fontSizePt: copiedTextFormat.fontSizePt ?? ve.fontSizePt,
              textColor: copiedTextFormat.fontColor ?? ve.textColor,
              fillColor: copiedTextFormat.fillColor ?? ve.fillColor,
              borderColor: copiedTextFormat.borderColor ?? ve.borderColor,
              borderWidth: copiedTextFormat.borderWidth ?? ve.borderWidth,
              bold: copiedTextFormat.bold ?? ve.bold,
              italic: copiedTextFormat.italic ?? ve.italic,
              underline: copiedTextFormat.underline ?? ve.underline,
              strike: copiedTextFormat.strike ?? ve.strike,
              textAlign: copiedTextFormat.textAlign ?? ve.textAlign,
            }
          : ve
      );
      updateCurrentSlide({ visualElements: nextEls });
      setIsFormatPainterArmed(false);
      showNotice('Format berjaya ditampal pada objek.');
      return true;
    }

    updateCurrentSlide({
      fontFamily:
        (copiedTextFormat.fontFamily as PejabatExtendedFontFamilyId | undefined) ??
        currentSlide.fontFamily,
      fontSizePt: copiedTextFormat.fontSizePt ?? currentSlide.fontSizePt,
      fontColor: copiedTextFormat.fontColor ?? currentSlide.fontColor,
      Bold: copiedTextFormat.bold ?? currentSlide.Bold,
      Italic: copiedTextFormat.italic ?? currentSlide.Italic,
      Underline: copiedTextFormat.underline ?? currentSlide.Underline,
      Strike: copiedTextFormat.strike ?? currentSlide.Strike,
      textAlign: copiedTextFormat.textAlign ?? currentSlide.textAlign,
    });
    setIsFormatPainterArmed(false);
    showNotice('Format berjaya ditampal pada slaid.');
    return true;
  };

  const getSelectedVisualElementsList = (): BentangVisualElement[] => {
    const els = currentSlide.visualElements || [];
    const selSet = new Set(
      selectedVisualElementIds.length > 0
        ? selectedVisualElementIds
        : selectedVisualElementId
        ? [selectedVisualElementId]
        : []
    );
    return els.filter((ve) => selSet.has(ve.id));
  };

  const handleCopyCanvasObjects = (): boolean => {
    const selected = getSelectedVisualElementsList();
    if (selected.length === 0) return false;
    setCopiedCanvasElements(selected.map((item) => ({ ...item })));
    showNotice(`${selected.length} objek disalin.`);
    return true;
  };

  const handleCutCanvasObjects = (): boolean => {
    const selected = getSelectedVisualElementsList();
    if (selected.length === 0) return false;
    setCopiedCanvasElements(selected.map((item) => ({ ...item })));
    const selSet = new Set(selected.map((s) => s.id));
    updateCurrentSlide({
      visualElements: (currentSlide.visualElements || []).filter(
        (ve) => !selSet.has(ve.id)
      ),
    });
    setSelectedVisualElementIds([]);
    setSelectedVisualElementId(null);
    showNotice(`${selected.length} objek dipotong.`);
    return true;
  };

  const handlePasteCanvasObjects = (): boolean => {
    if (copiedCanvasElements.length === 0) return false;
    const existing = currentSlide.visualElements || [];
    const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
    const pasted: BentangVisualElement[] = copiedCanvasElements.map(
      (item, idx) => ({
        ...item,
        id: `ve-paste-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        xPct: Math.min(88, (item.xPct || 10) + 3),
        yPct: Math.min(88, (item.yPct || 10) + 3),
        zIndex: maxZ + 1 + idx,
      })
    );
    updateCurrentSlide({ visualElements: [...existing, ...pasted] });
    setSelectedVisualElementIds(pasted.map((p) => p.id));
    setSelectedVisualElementId(pasted[0]?.id || null);
    showNotice(`${pasted.length} objek ditampal pada slaid.`);
    return true;
  };

  const handleBentangToolbarClipboardAction = async (
    action: 'cut' | 'copy' | 'paste'
  ) => {
    const activeTarget = resolveActiveBentangFieldSelection();
    const activeEl = document.activeElement as HTMLElement | null;
    const isFocusedInSlideTable = Boolean(
      activeEl && slideTableWrapperRef.current?.contains(activeEl)
    );
    const isActivelyEditingText =
      Boolean(editingTaipTeksId) ||
      activeEl instanceof HTMLInputElement ||
      activeEl instanceof HTMLTextAreaElement ||
      Boolean(activeEl?.isContentEditable);

    if (action === 'cut' || action === 'copy') {
      // 1. If user has highlighted text inside a slide text box / title / body / table cell, cut/copy the text
      const textRes = await performEditorTextClipboardAction(action, {
        savedRange: activeTarget?.range || null,
        fallbackEditableEl: activeTarget?.el || null,
      });
      if (textRes.ok) {
        if (action === 'cut' && activeTarget) {
          const cleanText = (activeTarget.el.innerText || '').replace(
            /\u200B/g,
            ''
          );
          commitBentangRichField(
            activeTarget.field,
            activeTarget.field === 'title' || activeTarget.field === 'subtitle'
              ? cleanText.replace(/\r?\n/g, ' ')
              : cleanText,
            activeTarget.el.innerHTML,
            activeTarget.taipTeksId
          );
        }
        showNotice(action === 'cut' ? 'Dipotong' : 'Disalin');
        return;
      }

      // 2. Check if the slide's table object is selected (or focused without highlighted cell text)
      const hasSlideTable = Boolean(
        currentSlide.tableData && currentSlide.tableData.length > 0
      );
      const isSlideTableSelected =
        hasSlideTable &&
        (activeAnimTargetId === 'table' ||
          Boolean(slideTableRange) ||
          Boolean(activeSlideTableCell) ||
          isFocusedInSlideTable);

      if (isSlideTableSelected && currentSlide.tableData) {
        const fullRows = currentSlide.tableData;
        const totalR = fullRows.length;
        const totalC = fullRows[0]?.length || 1;
        const normRange = slideTableRange
          ? {
              minR: Math.min(slideTableRange.startR, slideTableRange.endR),
              maxR: Math.max(slideTableRange.startR, slideTableRange.endR),
              minC: Math.min(slideTableRange.startC, slideTableRange.endC),
              maxC: Math.max(slideTableRange.startC, slideTableRange.endC),
            }
          : null;

        const isPartialSubRange = Boolean(
          normRange &&
            (normRange.maxR > normRange.minR || normRange.maxC > normRange.minC) &&
            !(
              normRange.minR === 0 &&
              normRange.maxR >= totalR - 1 &&
              normRange.minC === 0 &&
              normRange.maxC >= totalC - 1
            )
        );

        let copiedRows: string[][];
        const cellColors: Record<string, string> = {};
        const cellBorders: NonNullable<BentangSlide['tableCellBorders']> = {};
        const colWidths: Record<number, number> = {};
        const rowHeights: Record<number, number> = {};

        if (isPartialSubRange && normRange) {
          copiedRows = [];
          for (let r = normRange.minR; r <= normRange.maxR; r++) {
            const newRow: string[] = [];
            const nr = r - normRange.minR;
            if (currentSlide.tableRowHeights?.[r]) {
              rowHeights[nr] = currentSlide.tableRowHeights[r];
            }
            for (let c = normRange.minC; c <= normRange.maxC; c++) {
              const nc = c - normRange.minC;
              newRow.push(fullRows[r]?.[c] ?? '');
              const srcKey = `${r}-${c}`;
              const dstKey = `${nr}-${nc}`;
              if (currentSlide.tableCellColors?.[srcKey]) {
                cellColors[dstKey] = currentSlide.tableCellColors[srcKey];
              }
              if (currentSlide.tableCellBorders?.[srcKey]) {
                cellBorders[dstKey] = {
                  ...currentSlide.tableCellBorders[srcKey],
                };
              }
              if (r === normRange.minR && currentSlide.tableColWidths?.[c]) {
                colWidths[nc] = currentSlide.tableColWidths[c];
              }
            }
            copiedRows.push(newRow);
          }
        } else {
          copiedRows = fullRows.map((r) => [...r]);
          if (currentSlide.tableCellColors) {
            Object.assign(cellColors, currentSlide.tableCellColors);
          }
          if (currentSlide.tableCellBorders) {
            Object.entries(currentSlide.tableCellBorders).forEach(([k, v]) => {
              cellBorders[k] = { ...v };
            });
          }
          if (currentSlide.tableColWidths) {
            Object.assign(colWidths, currentSlide.tableColWidths);
          }
          if (currentSlide.tableRowHeights) {
            Object.assign(rowHeights, currentSlide.tableRowHeights);
          }
        }

        const tablePayload: PejabatTableData = {
          rows: copiedRows,
          ...(Object.keys(cellColors).length > 0 ? { cellColors } : {}),
          ...(Object.keys(cellBorders).length > 0 ? { cellBorders } : {}),
          ...(Object.keys(colWidths).length > 0 ? { colWidths } : {}),
          ...(Object.keys(rowHeights).length > 0 ? { rowHeights } : {}),
          posX: currentSlide.tablePosX ?? 5,
          posY: currentSlide.tablePosY ?? 15,
          widthPct: currentSlide.tableWidthPct ?? 90,
          sourceModule: 'bentang',
        };
        const htmlTable = buildTableHtmlFromData(tablePayload);
        const plainText = tableRowsToTsv(copiedRows);

        setCopiedCanvasElements([]);
        await writePejabatTableClipboard({
          type: 'table',
          html: htmlTable,
          plainText,
          tableData: tablePayload,
        });

        if (action === 'cut') {
          if (isPartialSubRange && normRange) {
            const nextTbl = fullRows.map((r, rIdx) =>
              r.map((val, cIdx) =>
                rIdx >= normRange.minR &&
                rIdx <= normRange.maxR &&
                cIdx >= normRange.minC &&
                cIdx <= normRange.maxC
                  ? ''
                  : val
              )
            );
            updateCurrentSlide({ tableData: nextTbl });
          } else {
            updateCurrentSlide({
              tableData: undefined,
              tableCellColors: undefined,
              tableCellBorders: undefined,
              tableColWidths: undefined,
              tableRowHeights: undefined,
            });
            setActiveSlideTableCell(null);
            setSlideTableRange(null);
            setIsSlideMultiSelectMode(false);
            setActiveAnimTargetId('slide');
          }
          showNotice('Jadual dipotong');
        } else {
          showNotice('Jadual disalin');
        }
        return;
      }

      // 3. Otherwise, if whole text box / visual element(s) are selected, cut/copy the object(s)
      const selectedEls = getSelectedVisualElementsList();
      if (selectedEls.length > 0) {
        const plainTexts = selectedEls
          .map((ve) => (ve.text || '').trim())
          .filter(Boolean)
          .join('\n');
        if (plainTexts) {
          await writePejabatClipboard(plainTexts);
        }
        if (action === 'cut') {
          handleCutCanvasObjects();
          showNotice('Dipotong');
        } else {
          handleCopyCanvasObjects();
          showNotice('Disalin');
        }
        return;
      }

      showNotice('Sila pilih teks, jadual, atau kotak teks terlebih dahulu.');
      return;
    }

    // Paste action: read structured clipboard once
    const clip = await readPejabatClipboard();
    const parsedTableData =
      clip.tableData ||
      (clip.html && /<table[\s>]/i.test(clip.html)
        ? parseHtmlTableToTableData(clip.html)?.tableData
        : undefined);
    const isSingleCellTextForInput =
      isActivelyEditingText &&
      clip.type === 'cells' &&
      parsedTableData &&
      parsedTableData.rows.length <= 1 &&
      (parsedTableData.rows[0]?.length || 0) <= 1;

    // 1. If clipboard holds a table (or multi-cell range from Lembar/Surat/PDF/Bentang), paste as a slide table!
    if (
      parsedTableData &&
      parsedTableData.rows.length > 0 &&
      !isSingleCellTextForInput &&
      (clip.type === 'table' || clip.type === 'cells')
    ) {
      const maxCols = Math.max(1, ...parsedTableData.rows.map((r) => r.length));
      const normalizedRows = parsedTableData.rows.map((r) => [
        ...r,
        ...Array.from({ length: Math.max(0, maxCols - r.length) }, () => ''),
      ]);

      const hasExistingTable = Boolean(
        currentSlide.tableData && currentSlide.tableData.length > 0
      );
      const basePosX = parsedTableData.posX ?? 5;
      const basePosY = parsedTableData.posY ?? 15;
      const nextPosX = hasExistingTable ? Math.min(20, basePosX + 3) : basePosX;
      const nextPosY = hasExistingTable ? Math.min(45, basePosY + 4) : basePosY;

      updateCurrentSlide({
        ...(hasExistingTable && currentSlide.tableData
          ? {
              extraTables: [
                ...(currentSlide.extraTables || []),
                currentSlide.tableData,
              ],
            }
          : {}),
        tableData: normalizedRows,
        tablePosX: nextPosX,
        tablePosY: nextPosY,
        tableWidthPct: parsedTableData.widthPct ?? 90,
        tableCellColors: parsedTableData.cellColors
          ? { ...parsedTableData.cellColors }
          : undefined,
        tableCellBorders: parsedTableData.cellBorders
          ? { ...parsedTableData.cellBorders }
          : undefined,
        tableColWidths: parsedTableData.colWidths
          ? { ...parsedTableData.colWidths }
          : undefined,
        tableRowHeights: parsedTableData.rowHeights
          ? { ...parsedTableData.rowHeights }
          : undefined,
      });
      setActiveSlideTableCell(null);
      setSlideTableRange(null);
      setIsSlideMultiSelectMode(false);
      setActiveAnimTargetId('table');
      showNotice('Jadual ditampal');
      return;
    }

    // 2. If actively editing inside a text box/field, paste clipboard text at caret
    if (isActivelyEditingText || activeTarget) {
      if (clip.text) {
        const inserted = insertTextIntoActiveEditor(clip.text, {
          savedRange: activeTarget?.range || null,
          fallbackEditableEl: activeTarget?.el || null,
        });
        if (inserted) {
          if (activeTarget) {
            const cleanText = (activeTarget.el.innerText || '').replace(
              /\u200B/g,
              ''
            );
            commitBentangRichField(
              activeTarget.field,
              activeTarget.field === 'title' || activeTarget.field === 'subtitle'
                ? cleanText.replace(/\r?\n/g, ' ')
                : cleanText,
              activeTarget.el.innerHTML,
              activeTarget.taipTeksId
            );
          }
          showNotice('Ditampal');
          return;
        }
      } else if (clip.blocked && copiedCanvasElements.length === 0) {
        showNotice(CLIPBOARD_BLOCKED_TOAST);
        return;
      }
    }

    // 3. If a whole visual element / text box was copied or cut, paste/duplicate it onto the slide
    if (copiedCanvasElements.length > 0) {
      handlePasteCanvasObjects();
      showNotice('Ditampal');
      return;
    }

    // 4. Fallback: paste plain text into active text box or create a new text box
    if (!clip.text) {
      showNotice(
        clip.blocked ? CLIPBOARD_BLOCKED_TOAST : 'Papan keratan kosong.'
      );
      return;
    }

    const activeTaipVe = getActiveTaipTeksVe();
    if (activeTaipVe) {
      const nextText = activeTaipVe.text
        ? `${activeTaipVe.text}\n${clip.text}`
        : clip.text;
      updateCurrentSlide({
        visualElements: (currentSlide.visualElements || []).map((ve) =>
          ve.id === activeTaipVe.id ? { ...ve, text: nextText } : ve
        ),
      });
      showNotice('Ditampal');
      return;
    }

    const existing = currentSlide.visualElements || [];
    const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
    const newTextBox: BentangVisualElement = {
      id: `ve-paste-txt-${Date.now()}`,
      kind: 'textbox',
      spid: 'user-taip-teks',
      xPct: 14,
      yPct: 24,
      wPct: 56,
      hPct: 22,
      text: clip.text,
      fontSizePt: 20,
      textColor: '#0F172A',
      zIndex: maxZ + 1,
    };
    updateCurrentSlide({ visualElements: [...existing, newTextBox] });
    setSelectedVisualElementIds([newTextBox.id]);
    setSelectedVisualElementId(newTextBox.id);
    showNotice('Ditampal');
  };

  const handleDuplicateCanvasObjects = (): boolean => {
    const selected = getSelectedVisualElementsList();
    if (selected.length === 0) return false;
    const existing = currentSlide.visualElements || [];
    const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
    const dupes: BentangVisualElement[] = selected.map((item, idx) => ({
      ...item,
      id: `ve-dup-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      xPct: Math.min(88, (item.xPct || 10) + 3),
      yPct: Math.min(88, (item.yPct || 10) + 3),
      zIndex: maxZ + 1 + idx,
    }));
    updateCurrentSlide({ visualElements: [...existing, ...dupes] });
    setSelectedVisualElementIds(dupes.map((d) => d.id));
    setSelectedVisualElementId(dupes[0]?.id || null);
    showNotice(`${dupes.length} objek diduplikat.`);
    return true;
  };

  const handleNudgeSelectedObjects = (dx: number, dy: number): boolean => {
    const selected = getSelectedVisualElementsList();
    if (selected.length === 0) return false;
    const selSet = new Set(selected.map((s) => s.id));
    const stepX = dx * 0.6;
    const stepY = dy * 0.6;
    const nextEls = (currentSlide.visualElements || []).map((ve) =>
      selSet.has(ve.id)
        ? {
            ...ve,
            xPct: Number(Math.max(-20, Math.min(95, (ve.xPct || 0) + stepX)).toFixed(2)),
            yPct: Number(Math.max(-20, Math.min(95, (ve.yPct || 0) + stepY)).toFixed(2)),
          }
        : ve
    );
    updateCurrentSlide({ visualElements: nextEls });
    return true;
  };

  const replacePlainAndHtmlText = (
    raw: string,
    query: string,
    replacement: string,
    caseSensitive: boolean
  ): { next: string; count: number } => {
    if (!query || !raw) return { next: raw, count: 0 };
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
    let count = 0;
    const next = raw.replace(regex, () => {
      count += 1;
      return replacement;
    });
    return { next, count };
  };

  const handleFindNextInSlides = () => {
    const q = findQuery.trim();
    if (!q) return;
    const check = (txt?: string) => {
      if (!txt) return false;
      return findCaseSensitive
        ? txt.includes(q)
        : txt.toLowerCase().includes(q.toLowerCase());
    };
    for (let offset = 1; offset <= slides.length; offset++) {
      const idx = (activeSlideIndex + offset) % slides.length;
      const sl = slides[idx];
      if (
        check(sl.title) ||
        check(sl.subtitle) ||
        check(sl.bodyText) ||
        check(sl.rightColumnText) ||
        check(sl.speakerNotes) ||
        (sl.visualElements || []).some((v) => check(v.text))
      ) {
        setActiveSlideIndex(idx);
        showNotice(`Padanan ditemui pada Slaid ${idx + 1}.`);
        return;
      }
    }
    showNotice(`Tiada padanan ditemui untuk "${q}".`);
  };

  const handleReplaceInSlides = (allSlides: boolean) => {
    const q = findQuery;
    if (!q) return;
    let totalReplaced = 0;
    const nextSlides = slides.map((sl, idx) => {
      if (!allSlides && idx !== activeSlideIndex) return sl;
      const t = replacePlainAndHtmlText(sl.title || '', q, replaceQuery, findCaseSensitive);
      const st = replacePlainAndHtmlText(sl.subtitle || '', q, replaceQuery, findCaseSensitive);
      const b = replacePlainAndHtmlText(sl.bodyText || '', q, replaceQuery, findCaseSensitive);
      const rc = replacePlainAndHtmlText(sl.rightColumnText || '', q, replaceQuery, findCaseSensitive);
      const sn = replacePlainAndHtmlText(sl.speakerNotes || '', q, replaceQuery, findCaseSensitive);
      const th = sl.titleHtml
        ? replacePlainAndHtmlText(sl.titleHtml, q, replaceQuery, findCaseSensitive).next
        : sl.titleHtml;
      const sth = sl.subtitleHtml
        ? replacePlainAndHtmlText(sl.subtitleHtml, q, replaceQuery, findCaseSensitive).next
        : sl.subtitleHtml;
      const bh = sl.bodyHtml
        ? replacePlainAndHtmlText(sl.bodyHtml, q, replaceQuery, findCaseSensitive).next
        : sl.bodyHtml;
      const rch = sl.secondColumnHtml
        ? replacePlainAndHtmlText(sl.secondColumnHtml, q, replaceQuery, findCaseSensitive).next
        : sl.secondColumnHtml;
      let veCount = 0;
      const nextVes = (sl.visualElements || []).map((ve) => {
        if (!ve.text) return ve;
        const rVe = replacePlainAndHtmlText(ve.text, q, replaceQuery, findCaseSensitive);
        veCount += rVe.count;
        return {
          ...ve,
          text: rVe.next,
          html: ve.html
            ? replacePlainAndHtmlText(ve.html, q, replaceQuery, findCaseSensitive).next
            : ve.html,
        };
      });
      const slideReplaced = t.count + st.count + b.count + rc.count + sn.count + veCount;
      totalReplaced += slideReplaced;
      if (slideReplaced === 0) return sl;
      return {
        ...sl,
        title: t.next,
        subtitle: st.next,
        bodyText: b.next,
        rightColumnText: rc.next,
        speakerNotes: sn.next,
        titleHtml: th,
        subtitleHtml: sth,
        bodyHtml: bh,
        secondColumnHtml: rch,
        visualElements: nextVes,
      };
    });
    if (totalReplaced > 0) {
      commitSlidesUpdate(nextSlides);
      showNotice(`${totalReplaced} teks berjaya digantikan.`);
    } else {
      showNotice('Tiada padanan untuk digantikan.');
    }
  };

  useOfficeKeyboardShortcuts({
    onNewDeck: () => setIsNewSizeDialogOpen(true),
    onOpenDeck: () => setIsOpenModalOpen(true),
    onSave: () => {
      setIsSaveFormatDialogOpen(true);
    },
    onSaveAs: () => {
      setIsSaveFormatDialogOpen(true);
    },
    onCloseFile: handleCloseBentangFile,
    onPrint: () => setPrintModalMode('preview'),
    onUndo: () => handleUndo(),
    onRedo: () => handleRedo(),
    onFind: () => setShowCariGantiDialog('find'),
    onFindReplace: () => setShowCariGantiDialog('replace'),
    onBold: () => handleToggleBentangInlineFormat('bold'),
    onItalic: () => handleToggleBentangInlineFormat('italic'),
    onUnderline: () => handleToggleBentangInlineFormat('underline'),
    onSuperscript: () => handleToggleBentangSuperSub('superscript'),
    onSubscript: () => handleToggleBentangSuperSub('subscript'),
    onIncreaseFontSize: () => handleStepBentangFontSize(1),
    onDecreaseFontSize: () => handleStepBentangFontSize(-1),
    onCopyFormat: () => handleCopyFormatPainter(),
    onPasteFormat: () => handlePasteFormatPainter(),
    onHyperlink: () => handleOpenBentangPautanDialog(),
    onAlignLeft: () => {
      const tv = getActiveTaipTeksVe();
      if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'left' });
      else updateCurrentSlide({ textAlign: 'left' });
    },
    onAlignCenter: () => {
      const tv = getActiveTaipTeksVe();
      if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'center' });
      else updateCurrentSlide({ textAlign: 'center' });
    },
    onAlignRight: () => {
      const tv = getActiveTaipTeksVe();
      if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'right' });
      else updateCurrentSlide({ textAlign: 'right' });
    },
    onAlignJustify: () => {
      const tv = getActiveTaipTeksVe();
      if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'justify' });
      else updateCurrentSlide({ textAlign: 'justify' });
    },
    onCopy: handleCopyCanvasObjects,
    onCut: handleCutCanvasObjects,
    onPaste: handlePasteCanvasObjects,
    onSelectAll: () => {
      const els = currentSlide.visualElements || [];
      if (els.length === 0) return false;
      const ids = els.map((e) => e.id);
      setSelectedVisualElementIds(ids);
      setSelectedVisualElementId(ids[0]);
      showNotice(`${ids.length} objek dipilih.`);
      return true;
    },
    onGroup: () => {
      if (selectedVisualElementIds.length >= 2) {
        handleMengaturGroup('group');
        return true;
      }
      return false;
    },
    onUngroup: () => {
      handleMengaturGroup('ungroup');
      return true;
    },
    onBringForward: () => {
      if (getSelectedVisualElementsList().length === 0) return false;
      handleLayerOrderSlideObject('forward');
      return true;
    },
    onSendBackward: () => {
      if (getSelectedVisualElementsList().length === 0) return false;
      handleLayerOrderSlideObject('backward');
      return true;
    },
    onBringToFront: () => {
      if (getSelectedVisualElementsList().length === 0) return false;
      handleLayerOrderSlideObject('front');
      return true;
    },
    onSendToBack: () => {
      if (getSelectedVisualElementsList().length === 0) return false;
      handleLayerOrderSlideObject('back');
      return true;
    },
    onSelectionPane: () => setMengaturDialogMode('selection'),
    onFormatObject: () => {
      const target =
        selectedVisualElementId ||
        selectedVisualElementIds[0] ||
        (currentSlide.visualElements || [])[0]?.id;
      if (!target) return false;
      setFormatBentukTargetId(target);
      return true;
    },
    onToggleGuides: () => {
      setShowGuides((v) => {
        const next = !v;
        showNotice(next ? 'Garis panduan dipaparkan.' : 'Garis panduan disorokkan.');
        return next;
      });
    },
    onNudge: handleNudgeSelectedObjects,
    onMoveSlideUp: () => handleMoveSlide(-1),
    onMoveSlideDown: () => handleMoveSlide(1),
    onFirstSlide: () => setActiveSlideIndex(0),
    onLastSlide: () => setActiveSlideIndex(Math.max(0, slides.length - 1)),
    onPrevSlide: () => setActiveSlideIndex((i) => Math.max(0, i - 1)),
    onNextSlide: () =>
      setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1)),
    onDeleteSelected: () => {
      if (selectedVisualElementIds.length > 0) {
        const selSet = new Set(selectedVisualElementIds);
        const nextEls = (currentSlide.visualElements || []).filter(
          (ve) => !selSet.has(ve.id)
        );
        updateCurrentSlide({ visualElements: nextEls });
        setSelectedVisualElementIds([]);
        setSelectedVisualElementId(null);
        showNotice('Objek dipilih dipadam.');
        return true;
      }
      return false;
    },
    onStartSlideShow: () => {
      setSlideShowIndex(0);
      setIsSlideShowOpen(true);
    },
    onStartCurrentSlideShow: () => {
      setSlideShowIndex(activeSlideIndex);
      setIsSlideShowOpen(true);
    },
    onZoomIn: () => stepBentangZoom(10),
    onZoomOut: () => stepBentangZoom(-10),
    onZoomReset: () => handleFitSlideToScreen(),
    onDuplicate: () => {
      if (!handleDuplicateCanvasObjects()) {
        handleDuplicateSlide();
      }
    },
    onDuplicateSlide: () => handleDuplicateSlide(),
    onNewSlideSameLayout: () => handleAddSlide(currentSlide.layout || 'title-body'),
    onNewItem: () => handleAddSlide('title-body'),
    onCycleChangeCase: () => {
      const modes: ChangeCaseMode[] = ['sentence', 'upper', 'lower', 'capitalize', 'toggle'];
      const mode = modes[caseCycleIdxRef.current % modes.length];
      caseCycleIdxRef.current += 1;
      handleApplyBentangChangeCase(mode);
    },
  });

  const handleApplyBentangFontFamily = (fontVal: PejabatExtendedFontFamilyId) => {
    const cssFont = resolvePejabatFontCss(fontVal);
    const activeTarget = resolveActiveBentangFieldSelection();

    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          { fontFamily: cssFont }
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(
          /\u200B/g,
          ''
        );
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        setActiveBentangToolbarFont(fontVal);
        showNotice('Fon diterapkan pada teks yang dipilih sahaja.');
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTarget.el,
        activeTarget.range
      );
      const fieldHasText =
        activeTarget.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTarget.el, caretRange, {
          fontFamily: cssFont,
        });
        if (nextCaret) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(
          /\u200B/g,
          ''
        );
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        setActiveBentangToolbarFont(fontVal);
        showNotice(
          'Fon sedia untuk teks baharu pada kursor (teks sedia ada dikekalkan).'
        );
        return;
      }
    }

    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        fontFamily: cssFont,
      });
      setActiveBentangToolbarFont(fontVal);
      showNotice('Fon diterapkan pada Taip Teks.');
      return;
    }

    if (selectedVisualElementId) {
      updateVisualElementOnCurrentSlide(selectedVisualElementId, {
        fontFamily: cssFont,
      });
      setActiveBentangToolbarFont(fontVal);
      showNotice('Fon diterapkan pada kotak visual yang dipilih.');
      return;
    }

    const slideHasAnyText = Boolean(
      (currentSlide.title || '').trim() ||
        (currentSlide.subtitle || '').trim() ||
        (currentSlide.bodyText || '').trim() ||
        (currentSlide.rightColumnText || '').trim()
    );
    if (slideHasAnyText) {
      showNotice(
        'Sila pilih (highlight) teks terlebih dahulu untuk menukar fon bahagian tersebut.'
      );
      return;
    }

    updateCurrentSlide({ fontFamily: fontVal });
    setActiveBentangToolbarFont(fontVal);
  };

  const handleApplyBentangFontColor = (hex: string) => {
    const resolved = hex || '#0A0A0A';
    const activeTarget = resolveActiveBentangFieldSelection();

    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          { color: hex ? resolved : '' }
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(
          /\u200B/g,
          ''
        );
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        setActiveBentangToolbarColor(resolved);
        showNotice(
          hex
            ? `Warna teks (${hex}) diterapkan pada teks yang dipilih sahaja.`
            : 'Warna teks pilihan telah ditetapkan semula.'
        );
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTarget.el,
        activeTarget.range
      );
      const fieldHasText =
        activeTarget.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTarget.el, caretRange, {
          color: resolved,
        });
        if (nextCaret) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(
          /\u200B/g,
          ''
        );
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        setActiveBentangToolbarColor(resolved);
        showNotice(
          `Warna teks (${resolved}) sedia untuk teks baharu pada kursor (teks sedia ada dikekalkan).`
        );
        return;
      }
    }

    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        textColor: hex ? resolved : '#0A0A0A',
      });
      setActiveBentangToolbarColor(resolved);
      showNotice(
        hex
          ? `Warna teks (${hex}) diterapkan pada Taip Teks.`
          : 'Warna teks Taip Teks ditetapkan semula.'
      );
      return;
    }

    if (selectedVisualElementId) {
      updateVisualElementOnCurrentSlide(selectedVisualElementId, {
        textColor: hex || undefined,
      });
      setActiveBentangToolbarColor(resolved);
      showNotice('Warna teks diterapkan pada kotak visual yang dipilih.');
      return;
    }

    const slideHasAnyText = Boolean(
      (currentSlide.title || '').trim() ||
        (currentSlide.subtitle || '').trim() ||
        (currentSlide.bodyText || '').trim() ||
        (currentSlide.rightColumnText || '').trim()
    );
    if (slideHasAnyText) {
      showNotice(
        'Sila pilih (highlight) teks terlebih dahulu untuk menukar warna bahagian tersebut.'
      );
      return;
    }

    updateCurrentSlide({ fontColor: hex || undefined });
    setActiveBentangToolbarColor(resolved);
  };

  const handleApplyBentangFontBgColor = (hex: string) => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const highlightedRange = getValidNonCollapsedRange(
        activeTarget.el,
        activeTarget.range
      );
      if (highlightedRange) {
        const nextRange = applyInlineStyleToRange(
          activeTarget.el,
          highlightedRange,
          { backgroundColor: hex || '' }
        );
        if (nextRange) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextRange,
            hasHighlight: true,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(
          /\u200B/g,
          ''
        );
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        showNotice(
          hex
            ? `Warna latar teks (${hex}) diterapkan pada teks yang dipilih sahaja.`
            : 'Latar teks pilihan telah ditetapkan kepada telus.'
        );
        return;
      }

      const caretRange = getValidCaretOrRange(
        activeTarget.el,
        activeTarget.range
      );
      const fieldHasText =
        activeTarget.el.innerText.replace(/\u200B/g, '').trim().length > 0;
      if (caretRange && fieldHasText) {
        const nextCaret = insertStyledCaretSpan(activeTarget.el, caretRange, {
          backgroundColor: hex || 'transparent',
        });
        if (nextCaret) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: nextCaret,
            hasHighlight: false,
          };
        }
        const cleanText = (activeTarget.el.innerText || '').replace(
          /\u200B/g,
          ''
        );
        commitBentangRichField(
          activeTarget.field,
          activeTarget.field === 'title' || activeTarget.field === 'subtitle'
            ? cleanText.replace(/\r?\n/g, ' ')
            : cleanText,
          activeTarget.el.innerHTML,
          activeTarget.taipTeksId
        );
        showNotice(
          hex
            ? `Warna latar teks (${hex}) sedia untuk teks baharu pada kursor.`
            : 'Latar teks baharu ditetapkan kepada telus.'
        );
        return;
      }
    }

    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        fillColor: hex || 'transparent',
      });
      showNotice(
        hex
          ? `Warna latar teks (${hex}) diterapkan pada Taip Teks.`
          : 'Latar teks Taip Teks ditetapkan kepada telus.'
      );
      return;
    }
  };

  const handleRedo = () => {
    if (history.future.length === 0) return;
    const nextState = history.future[0];
    setHistory((prev) => ({
      past: [...prev.past, slides],
      future: prev.future.slice(1),
    }));
    setSlides(nextState);
    setBentangHistorySyncVersion((v) => v + 1);
    showNotice('Tindakan diulangi (Redo).');
  };

  const lastHandledRedoSignalRef = useRef<number>(redoSignal || 0);
  useEffect(() => {
    if (redoSignal && redoSignal !== lastHandledRedoSignalRef.current) {
      lastHandledRedoSignalRef.current = redoSignal;
      handleRedo();
    }
  }, [redoSignal]);

  // New Blank Presentation (100% spotless reset without leftover elements, layers, clipboard, or history)
  const handleNewBlankBentang = (nextWidth = 1280, nextHeight = 720) => {
    const ratio = nextWidth / Math.max(1, nextHeight);
    const nextAspect: '16:9' | '4:3' =
      Math.abs(ratio - 4 / 3) < Math.abs(ratio - 16 / 9) ? '4:3' : '16:9';
    const emptySlide: BentangSlide = {
      id: `slide-${Date.now()}`,
      title: '',
      subtitle: '',
      bodyText: '',
      bodyHtml: '',
      rightColumnText: '',
      speakerNotes: '',
      layout: 'blank',
      theme: 'putih',
      textAlign: 'left',
      transition: 'none',
      transitionDurationMs: 550,
      defaultElementAnimation: 'none',
      pageColor: '#FFFFFF',
      backgroundGradient: undefined,
      backgroundImageUrl: undefined,
      backgroundTransparency: 0,
      visualElements: [],
      mediaClips: [],
      arrowItems: [],
      extraImages: [],
      imageDataUrl: undefined,
      drawingDataUrl: undefined,
      tableData: undefined,
      extraTables: [],
      smartArtItems: [],
      slideLayers: [],
      activeSlideLayerId: undefined,
      hidden: false,
      locked: false,
    };

    // 1. Objek Terapung, Pilihan Aktif, Clipboard & Mod Suntingan
    setSelectedVisualElementId(null);
    setSelectedVisualElementIds([]);
    setIsMultiSelectMode(false);
    setLastUngroupedGroupIds([]);
    setFormatBentukTargetId(null);
    setSelectedArrowId(null);
    setSelectedSlideIds([]);
    setEditingTextArtId(null);
    setEditingTaipTeksId(null);
    setEditingVeTextBoxId(null);
    setActiveSlideTableCell(null);
    setSlideTableRange(null);
    setUnlockedSlideTableResize(null);
    setBentangGimbalState(null);
    setBentangCutOutState(null);
    setEditingBentangTanda(null);
    setCloneSource(null);
    setCopiedCanvasElements([]);
    setCopiedTextFormat(null);
    setFocusRibbonMode(null);
    setShowSlideList(false);
    setFindQuery('');
    setReplaceQuery('');

    // 2. Struktur Dek Slaid & Sejarah Undo/Redo
    setTitle('');
    setFileFormat('pptx');
    setMargins({ ...DEFAULT_BENTANG_MARGINS });
    setOrientation(nextWidth >= nextHeight ? 'landscape' : 'portrait');
    setShowRuler(false);
    setShowGridlines(false);
    setSlides([emptySlide]);
    setActiveSlideIndex(0);
    setAspectRatio(nextAspect);
    setSlideWidthPx(nextWidth);
    setSlideHeightPx(nextHeight);
    setHistory({ past: [], future: [] });
    setDrawUndoStack([]);
    setDrawRedoStack([]);
    setActiveAnimTargetId('slide');
    setAnimReplayKey((k) => k + 1);

    onSaveWork(
      {
        id: `bentang-${Date.now()}`,
        type: 'bentang',
        title: 'Bentang Tanpa Tajuk',
        updatedAt: 'Baru sahaja',
        slides: [emptySlide],
        activeSlideIndex: 0,
        aspectRatio: nextAspect,
        slideWidthPx: nextWidth,
        slideHeightPx: nextHeight,
        margins: { ...DEFAULT_BENTANG_MARGINS },
        orientation: nextWidth >= nextHeight ? 'landscape' : 'portrait',
        showGridlines: false,
        fileFormat: 'pptx',
        isBlankDeck: true,
      },
      false
    );
    showNotice(
      `Helaian slaid kosong baharu (${nextWidth} × ${nextHeight} px) sedia disunting dari awal.`
    );
  };

  // Add / Duplicate / Delete Slide
  const handleAddSlide = (layout: SlideLayoutType = 'blank') => {
    const newSlide: BentangSlide = {
      id: `slide-${Date.now()}`,
      title:
        layout === 'comparison'
          ? 'Perbandingan Idea'
          : layout === 'title'
          ? 'Tajuk Pembentangan'
          : '',
      subtitle: layout === 'title' ? 'Subtajuk atau nama pembentang' : '',
      bodyText:
        layout === 'comparison'
          ? '• Kelebihan / Isi utama A\n• Poin sokongan A'
          : '',
      rightColumnText:
        layout === 'comparison' || layout === 'two-column'
          ? '• Kelebihan / Isi utama B\n• Poin sokongan B'
          : '',
      comparisonLeftTitle: layout === 'comparison' ? 'Pilihan A' : undefined,
      comparisonRightTitle: layout === 'comparison' ? 'Pilihan B' : undefined,
      speakerNotes: '',
      layout,
      theme: currentSlide.theme || 'putih',
      textAlign: 'left',
      transition: currentSlide.transition || 'none',
      transitionDurationMs: currentSlide.transitionDurationMs || 550,
      defaultElementAnimation: currentSlide.defaultElementAnimation || 'none',
    };
    const next = [...slides];
    next.splice(activeSlideIndex + 1, 0, newSlide);
    commitSlidesUpdate(next);
    setActiveSlideIndex(activeSlideIndex + 1);
    setShowNewSlideLayoutPicker(false);
    showNotice(`Slaid ${slides.length + 1} baharu ditambah.`);
  };

  const handleDuplicateSlide = () => {
    const copy: BentangSlide = {
      ...currentSlide,
      id: `slide-${Date.now()}`,
      title: currentSlide.title ? `${currentSlide.title} (Salinan)` : '',
    };
    const next = [...slides];
    next.splice(activeSlideIndex + 1, 0, copy);
    commitSlidesUpdate(next);
    setActiveSlideIndex(activeSlideIndex + 1);
    showNotice('Slaid disalin.');
  };

  const handleDeleteSlide = () => {
    if (currentSlide.locked) {
      showNotice(
        `Slaid S${activeSlideIndex + 1} dikunci. Buka kunci melalui menu konteks sebelum memadam.`
      );
      return;
    }
    if (slides.length <= 1) {
      showNotice('Pembentangan mesti mempunyai sekurang-kurangnya 1 slaid.');
      return;
    }
    const next = slides.filter((_, idx) => idx !== activeSlideIndex);
    commitSlidesUpdate(next);
    setActiveSlideIndex(Math.max(0, activeSlideIndex - 1));
    showNotice('Slaid dipadamkan.');
  };

  const handleMoveSlide = (dir: -1 | 1) => {
    const targetIdx = activeSlideIndex + dir;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const next = [...slides];
    const [moved] = next.splice(activeSlideIndex, 1);
    next.splice(targetIdx, 0, moved);
    commitSlidesUpdate(next);
    setActiveSlideIndex(targetIdx);
  };

  const handleMoveSlideTo = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx < 0 ||
      fromIdx >= slides.length ||
      toIdx < 0 ||
      toIdx >= slides.length ||
      fromIdx === toIdx
    )
      return;
    const next = [...slides];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    commitSlidesUpdate(next);
    if (activeSlideIndex === fromIdx) {
      setActiveSlideIndex(toIdx);
    } else if (activeSlideIndex > fromIdx && activeSlideIndex <= toIdx) {
      setActiveSlideIndex(activeSlideIndex - 1);
    } else if (activeSlideIndex < fromIdx && activeSlideIndex >= toIdx) {
      setActiveSlideIndex(activeSlideIndex + 1);
    }
    showNotice(`Slaid dialihkan ke kedudukan ${toIdx + 1}.`);
  };

  const handleDuplicateSlideAt = (idx: number) => {
    const target = slides[idx];
    if (!target) return;
    const copy: BentangSlide = {
      ...target,
      id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      locked: false,
      title: target.title ? `${target.title} (Salinan)` : '',
    };
    const next = [...slides];
    next.splice(idx + 1, 0, copy);
    commitSlidesUpdate(next);
    setActiveSlideIndex(idx + 1);
    showNotice(`Slaid ${idx + 1} diduplikat.`);
  };

  const handleDeleteSlideAt = (idx: number) => {
    const target = slides[idx];
    if (target?.locked) {
      showNotice(
        `Slaid S${idx + 1} dikunci. Buka kunci melalui menu konteks sebelum memadam.`
      );
      return;
    }
    if (slides.length <= 1) {
      showNotice('Pembentangan mesti mempunyai sekurang-kurangnya 1 slaid.');
      return;
    }
    const next = slides.filter((_, i) => i !== idx);
    commitSlidesUpdate(next);
    setActiveSlideIndex((prev) =>
      prev >= next.length ? Math.max(0, next.length - 1) : prev > idx ? prev - 1 : prev
    );
    showNotice(`Slaid ${idx + 1} dipadamkan.`);
  };

  const handleToggleHideSlideAt = (idx: number) => {
    const target = slides[idx];
    if (!target) return;
    const nextHidden = !target.hidden;
    const next = slides.map((s, i) => (i === idx ? { ...s, hidden: nextHidden } : s));
    commitSlidesUpdate(next);
    showNotice(
      nextHidden
        ? `Slaid ${idx + 1} disembunyikan semasa Slaid Show.`
        : `Slaid ${idx + 1} dipaparkan semula dalam Slaid Show.`
    );
  };

  const handleToggleLockSlideAt = (idx: number) => {
    const target = slides[idx];
    if (!target) return;
    const nextLocked = !target.locked;
    const next = slides.map((s, i) => (i === idx ? { ...s, locked: nextLocked } : s));
    commitSlidesUpdate(next);
    showNotice(
      nextLocked
        ? `Slaid S${idx + 1} dikunci (dilindungi daripada suntingan & pemadaman).`
        : `Kunci Slaid S${idx + 1} dibuka.`
    );
  };

  const handleChangeSlideLayoutAt = (idx: number, layout: SlideLayoutType) => {
    if (slides[idx]?.locked) {
      showNotice(
        `Slaid S${idx + 1} dikunci. Buka kunci melalui menu konteks dahulu.`
      );
      return;
    }
    const next = slides.map((s, i) => (i === idx ? { ...s, layout } : s));
    commitSlidesUpdate(next);
    setActiveSlideIndex(idx);
    showNotice(`Reka letak Slaid ${idx + 1} ditukar.`);
  };

  // Pilihan Pukal Slaid (Checkbox Multi-Select & Batch Actions)
  const handleToggleSelectSlideId = (slideId: string) => {
    setSelectedSlideIds((prev) =>
      prev.includes(slideId)
        ? prev.filter((id) => id !== slideId)
        : [...prev, slideId]
    );
  };

  const handleSelectAllSlides = () => {
    setSelectedSlideIds(slides.map((s) => s.id));
  };

  const handleClearSelectedSlides = () => {
    setSelectedSlideIds([]);
  };

  const handleBatchToggleHideSlides = () => {
    if (selectedSlideIds.length === 0) return;
    const targetSet = new Set(selectedSlideIds);
    const targeted = slides.filter((s) => targetSet.has(s.id));
    if (targeted.length === 0) return;
    const shouldUnhide = targeted.every((s) => Boolean(s.hidden));
    const next = slides.map((s) =>
      targetSet.has(s.id) ? { ...s, hidden: !shouldUnhide } : s
    );
    commitSlidesUpdate(next);
    showNotice(
      shouldUnhide
        ? `${targeted.length} slaid ditanda dipaparkan semula dalam Slaid Show.`
        : `${targeted.length} slaid ditanda disembunyikan semasa Slaid Show.`
    );
  };

  const handleBatchDuplicateSlides = () => {
    if (selectedSlideIds.length === 0) return;
    const targetSet = new Set(selectedSlideIds);
    const next: BentangSlide[] = [];
    const newCopyIds: string[] = [];
    let duplicatedCount = 0;
    const stamp = Date.now();
    slides.forEach((s, idx) => {
      next.push(s);
      if (targetSet.has(s.id)) {
        const copyId = `slide-${stamp}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
        newCopyIds.push(copyId);
        duplicatedCount += 1;
        next.push({
          ...s,
          id: copyId,
          locked: false,
          title: s.title ? `${s.title} (Salinan)` : '',
        });
      }
    });
    if (duplicatedCount === 0) return;
    commitSlidesUpdate(next);
    setSelectedSlideIds(newCopyIds);
    showNotice(`${duplicatedCount} slaid ditanda berjaya diduplikat.`);
  };

  const handleBatchDeleteSlides = () => {
    if (selectedSlideIds.length === 0) return;
    const targetSet = new Set(selectedSlideIds);
    let skippedLocked = 0;
    const deletableIds = new Set<string>();
    slides.forEach((s) => {
      if (!targetSet.has(s.id)) return;
      if (s.locked) {
        skippedLocked += 1;
      } else {
        deletableIds.add(s.id);
      }
    });
    if (deletableIds.size === 0) {
      showNotice(
        skippedLocked > 0
          ? 'Slaid ditanda sedang dikunci. Buka kunci dahulu sebelum memadam.'
          : 'Tiada slaid untuk dipadam.'
      );
      return;
    }
    // Pastikan sekurang-kurangnya 1 slaid kekal
    if (slides.length - deletableIds.size < 1) {
      const firstIdToKeep = slides.find((s) => deletableIds.has(s.id))?.id;
      if (firstIdToKeep) {
        deletableIds.delete(firstIdToKeep);
      }
    }
    if (deletableIds.size === 0) {
      showNotice('Pembentangan mesti mempunyai sekurang-kurangnya 1 slaid.');
      return;
    }
    const next = slides.filter((s) => !deletableIds.has(s.id));
    commitSlidesUpdate(next);
    setActiveSlideIndex((prev) => Math.max(0, Math.min(next.length - 1, prev)));
    setSelectedSlideIds([]);
    showNotice(
      skippedLocked > 0
        ? `${deletableIds.size} slaid dipadamkan (${skippedLocked} slaid terkunci dikekalkan).`
        : `${deletableIds.size} slaid ditanda dipadamkan.`
    );
  };

  // Home Typography & Spacing Helpers (Supports both Slide Fields & Taip Teks)
  const cycleBentangAlign = () => {
    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const cur = targetTaipTeks.textAlign || 'left';
      const next =
        cur === 'left'
          ? 'justify'
          : cur === 'justify'
          ? 'center'
          : cur === 'center'
          ? 'right'
          : 'left';
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        textAlign: next,
      });
      return;
    }
    const cur = currentSlide.textAlign || 'left';
    const next =
      cur === 'left'
        ? 'justify'
        : cur === 'justify'
        ? 'center'
        : cur === 'center'
        ? 'right'
        : 'left';
    updateCurrentSlide({ textAlign: next });
  };

  const handleBentangIndentStep = (deltaPx: number) => {
    const activeTarget = resolveActiveBentangFieldSelection();
    if (activeTarget) {
      const targetRange =
        getValidNonCollapsedRange(activeTarget.el, activeTarget.range) ||
        getValidCaretOrRange(activeTarget.el, activeTarget.range);
      if (targetRange) {
        const beforeHtml = activeTarget.el.innerHTML;
        const res = applyBlockIndentToSelection(
          activeTarget.el,
          targetRange,
          deltaPx,
          {
            stepPx: DEFAULT_INDENT_STEP_PX,
            defaultBlockTag: 'div',
          }
        );
        if (res.range) {
          savedBentangSelectionRef.current = {
            field: activeTarget.field,
            taipTeksId: activeTarget.taipTeksId,
            el: activeTarget.el,
            range: res.range.cloneRange(),
            hasHighlight:
              !res.range.collapsed &&
              res.range.toString().replace(/\u200B/g, '').length > 0,
          };
        }
        if (res.applied || activeTarget.el.innerHTML !== beforeHtml) {
          const cleanText = (activeTarget.el.innerText || '')
            .replace(/\u200B/g, '')
            .replace(/\r\n/g, '\n');
          commitBentangRichField(
            activeTarget.field,
            activeTarget.field === 'title' || activeTarget.field === 'subtitle'
              ? cleanText.replace(/\r?\n/g, ' ')
              : cleanText,
            activeTarget.el.innerHTML,
            activeTarget.taipTeksId
          );
        }
        return;
      }
    }

    // Allow reducing legacy whole-box / whole-slide indent back to 0 without ever shifting whole slides forward
    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const cur = targetTaipTeks.indentPx || 0;
      const isSingleLine = (targetTaipTeks.text || '').split('\n').length <= 1;
      if (isSingleLine || deltaPx < 0) {
        const next = Math.max(0, Math.min(240, cur + deltaPx));
        if (next !== cur) {
          updateVisualElementOnCurrentSlide(targetTaipTeks.id, { indentPx: next });
        }
      }
      return;
    }

    if (deltaPx < 0 && (currentSlide.indentPx || 0) > 0) {
      const next = Math.max(0, (currentSlide.indentPx || 0) + deltaPx);
      updateCurrentSlide({ indentPx: next });
    }
  };

  const handleStepBentangLineHeight = (delta: number) => {
    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const cur = targetTaipTeks.lineHeight || 1.3;
      const next = Math.max(
        1,
        Math.min(2.5, Number((cur + delta).toFixed(2)))
      );
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        lineHeight: next,
      });
      return;
    }
    updateCurrentSlide({
      lineHeight: Math.max(
        1,
        Math.min(
          2.5,
          Number(((currentSlide.lineHeight || 1.5) + delta).toFixed(2))
        )
      ),
    });
  };

  const handleStepBentangLetterSpacing = (delta: number) => {
    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const cur = targetTaipTeks.letterSpacingPx || 0;
      const next = Math.max(0, Math.min(8, Number((cur + delta).toFixed(1))));
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        letterSpacingPx: next,
      });
      return;
    }
    updateCurrentSlide({
      letterSpacingPx: Math.max(
        0,
        Math.min(8, (currentSlide.letterSpacingPx || 0) + delta)
      ),
    });
  };

  const handleStepBentangParagraphSpacing = (delta: number) => {
    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const cur = targetTaipTeks.paragraphSpacingPx || 0;
      const next = Math.max(0, Math.min(28, cur + delta));
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, {
        paragraphSpacingPx: next,
      });
      return;
    }
    updateCurrentSlide({
      paragraphSpacingPx: Math.max(
        0,
        Math.min(28, (currentSlide.paragraphSpacingPx || 0) + delta)
      ),
    });
  };

  const handleInsertBentangTaipTeks = () => {
    savedBentangSelectionRef.current = null;
    const existing = currentSlide.visualElements || [];
    const offsetCount = existing.filter(
      (v) => v.spid === 'user-taip-teks'
    ).length;
    const newVe: BentangVisualElement = {
      id: `taip-teks-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      spid: 'user-taip-teks',
      name: 'Taip Teks',
      kind: 'textbox',
      text: 'Taip teks...',
      xPct: Math.min(72, 34 + (offsetCount % 5) * 3),
      yPct: Math.min(76, 40 + (offsetCount % 5) * 4),
      wPct: 24,
      hPct: 10,
      fontSizePt: currentSlide.fontSizePt || 18,
      fontFamily: resolvePejabatFontCss(currentSlide.fontFamily),
      textColor: currentSlide.fontColor || '#0A0A0A',
      fillColor: 'transparent',
      bold: false,
      italic: false,
      underline: false,
      strike: false,
      textAlign: 'left',
      lineHeight: 1.3,
      letterSpacingPx: 0,
      paragraphSpacingPx: 0,
      indentPx: 0,
      zIndex: existing.length + 35,
    };
    updateCurrentSlide({
      visualElements: [...existing, newVe],
    });
    setSelectedVisualElementId(newVe.id);
    setSelectedVisualElementIds([newVe.id]);
    setSelectedArrowId(null);
    setEditingTaipTeksId(newVe.id);
    activateWritingHomeMode();
    window.requestAnimationFrame(() => {
      const el = taipTeksEditRefs.current[newVe.id];
      if (!el) return;
      el.focus();
      try {
        const sel = window.getSelection();
        if (!sel) return;
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
      } catch {
        // ignore
      }
    });
  };

  // Insert Custom Table onto Slide (Positioned near top-center as free-floating object)
  const handleInsertTableOnSlide = () => {
    const rCount = Math.max(1, Math.min(20, customTableRows));
    const cCount = Math.max(1, Math.min(10, customTableCols));
    const rows: string[][] = Array.from({ length: rCount }, () =>
      Array.from({ length: cCount }, () => '')
    );
    updateCurrentSlide({
      tableData: rows,
      tablePosX: 5,
      tablePosY: 15,
      tableWidthPct: 90,
      tableCellColors: undefined,
      tableCellBorders: undefined,
    });
    setActiveSlideTableCell(null);
    setSlideTableRange(null);
    showNotice(
      `Jadual ${rCount} Baris × ${cCount} Lajur dimasukkan ke Slaid ${
        activeSlideIndex + 1
      }. Seret bar "✥ Gerak" di atas jadual untuk ubah kedudukan.`
    );
  };

  const startSlideTableMoveDrag = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    const slideEl = activeSlideBoxRef.current;
    if (!slideEl) return;
    const slideRect = slideEl.getBoundingClientRect();
    if (slideRect.width <= 0 || slideRect.height <= 0) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = currentSlide.tablePosX ?? 5;
    const origY = currentSlide.tablePosY ?? 15;
    const widthPct = currentSlide.tableWidthPct ?? 90;
    const minLeftPct = Math.min(-20, -(widthPct - 10));
    const maxLeftPct = 92;
    const minTopPct = -25;
    const maxTopPct = 92;

    let latestX = origX;
    let latestY = origY;
    const targetSlideId = currentSlide.id;
    setDraggingTablePos({ slideId: targetSlideId, xPct: origX, yPct: origY });

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / slideRect.width) * 100;
      const dyPct = ((ev.clientY - startY) / slideRect.height) * 100;
      latestX = Number(
        Math.max(minLeftPct, Math.min(maxLeftPct, origX + dxPct)).toFixed(2)
      );
      latestY = Number(
        Math.max(minTopPct, Math.min(maxTopPct, origY + dyPct)).toFixed(2)
      );
      setDraggingTablePos({
        slideId: targetSlideId,
        xPct: latestX,
        yPct: latestY,
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setDraggingTablePos(null);
      setSlides((prev) =>
        prev.map((sl) =>
          sl.id === targetSlideId
            ? { ...sl, tablePosX: latestX, tablePosY: latestY }
            : sl
        )
      );
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleToggleBentangPilihBarisLajur = () => {
    if (!currentSlide.tableData || currentSlide.tableData.length === 0) {
      handleInsertTableOnSlide();
      setIsSlideMultiSelectMode(true);
      setBentangGarisScope('selection');
      setSlideTableRange({ startR: 0, startC: 0, endR: 0, endC: 0 });
      return;
    }
    if (isSlideMultiSelectMode || slideTableRange) {
      setIsSlideMultiSelectMode(false);
      setSlideTableRange(null);
      return;
    }
    setBentangGarisScope('selection');
    const base = activeSlideTableCell ||
      unlockedSlideTableResize || { rowIndex: 0, colIndex: 0 };
    const maxR = Math.max(0, currentSlide.tableData.length - 1);
    const maxC = Math.max(0, (currentSlide.tableData[0]?.length || 1) - 1);
    const r = Math.min(maxR, Math.max(0, base.rowIndex));
    const c = Math.min(maxC, Math.max(0, base.colIndex));
    setIsSlideMultiSelectMode(true);
    setSlideTableRange({ startR: r, startC: c, endR: r, endC: c });
  };

  const executeBentangTableActionDirect = (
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
    if (!currentSlide.tableData || currentSlide.tableData.length === 0) {
      if (action === 'add_row' || action === 'add_col') {
        handleInsertTableOnSlide();
      } else {
        showNotice('Sila sisip jadual terlebih dahulu.');
      }
      return;
    }

    const tbl = currentSlide.tableData.map((r) => [...r]);
    const totalR = tbl.length;
    const totalC = tbl[0]?.length || 1;
    const focus = unlockedSlideTableResize ||
      activeSlideTableCell || { rowIndex: 0, colIndex: 0 };

    const minR = slideTableRange
      ? Math.max(0, Math.min(slideTableRange.startR, slideTableRange.endR))
      : Math.min(totalR - 1, Math.max(0, focus.rowIndex));
    const maxR = slideTableRange
      ? Math.min(totalR - 1, Math.max(slideTableRange.startR, slideTableRange.endR))
      : minR;
    const minC = slideTableRange
      ? Math.max(0, Math.min(slideTableRange.startC, slideTableRange.endC))
      : Math.min(totalC - 1, Math.max(0, focus.colIndex));
    const maxC = slideTableRange
      ? Math.min(totalC - 1, Math.max(slideTableRange.startC, slideTableRange.endC))
      : minC;

    if (action === 'add_row') {
      const blank = Array.from({ length: totalC }, () => '');
      tbl.splice(maxR + 1, 0, blank);
      updateCurrentSlide({ tableData: tbl });
      showNotice('Baris baharu ditambah pada jadual slaid.');
    } else if (action === 'delete_row') {
      if (totalR <= 1) {
        updateCurrentSlide({ tableData: undefined });
        setSlideTableRange(null);
        setIsSlideMultiSelectMode(false);
        showNotice('Jadual slaid dipadamkan.');
        return;
      }
      const next = tbl.filter((_, ri) => ri < minR || ri > maxR);
      if (next.length === 0) next.push(Array.from({ length: totalC }, () => ''));
      updateCurrentSlide({ tableData: next });
      setSlideTableRange(null);
      showNotice('Baris jadual dipilih dipadam.');
    } else if (action === 'add_col') {
      const next = tbl.map((r) => {
        const copy = [...r];
        copy.splice(maxC + 1, 0, '');
        return copy;
      });
      updateCurrentSlide({ tableData: next });
      showNotice('Lajur baharu ditambah pada jadual slaid.');
    } else if (action === 'delete_col') {
      if (totalC <= 1) {
        showNotice('Jadual mesti mempunyai sekurang-kurangnya 1 lajur.');
        return;
      }
      const next = tbl.map((r) => {
        const filtered = r.filter((_, ci) => ci < minC || ci > maxC);
        return filtered.length > 0 ? filtered : [r[0] || ''];
      });
      updateCurrentSlide({ tableData: next });
      setSlideTableRange(null);
      showNotice('Lajur jadual dipilih dipadam.');
    } else if (action === 'merge_cell') {
      const collected: string[] = [];
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          const val = (tbl[r]?.[c] || '').trim();
          if (val) collected.push(val);
          if (!(r === minR && c === minC) && tbl[r]) {
            tbl[r][c] = '';
          }
        }
      }
      if (tbl[minR]) {
        tbl[minR][minC] = collected.join(' ');
      }
      updateCurrentSlide({ tableData: tbl });
      showNotice('Sel terpilih digabungkan.');
    } else if (action === 'split_cell') {
      const txt = (tbl[minR]?.[minC] || '').trim();
      const parts = txt ? txt.split(/[\s,|]+/).filter(Boolean) : [''];
      if (minC + 1 < totalC && parts.length > 1) {
        tbl[minR][minC] = parts[0];
        tbl[minR][minC + 1] = parts.slice(1).join(' ');
      } else {
        const next = tbl.map((r, ri) => {
          const copy = [...r];
          copy.splice(
            minC + 1,
            0,
            ri === minR && parts.length > 1 ? parts.slice(1).join(' ') : ''
          );
          return copy;
        });
        if (next[minR] && parts.length > 1) {
          next[minR][minC] = parts[0];
        }
        updateCurrentSlide({ tableData: next });
        showNotice('Sel jadual dipecahkan.');
        return;
      }
      updateCurrentSlide({ tableData: tbl });
      showNotice('Sel jadual dipecahkan.');
    } else if (action === 'split_table') {
      const splitAt = Math.max(1, Math.min(totalR - 1, minR + 1));
      if (totalR < 2) {
        showNotice('Jadual memerlukan sekurang-kurangnya 2 baris untuk dipecah.');
        return;
      }
      const topPart = tbl.slice(0, splitAt);
      const bottomPart = tbl.slice(splitAt);
      updateCurrentSlide({
        tableData: topPart,
        extraTables: [...(currentSlide.extraTables || []), bottomPart],
      });
      setSlideTableRange(null);
      showNotice('Jadual dipecahkan kepada 2 jadual.');
    } else if (action === 'merge_table') {
      const extras = currentSlide.extraTables || [];
      if (extras.length === 0) {
        showNotice('Tiada jadual kedua untuk digabungkan.');
        return;
      }
      const nextExtra = extras[0];
      const mergedCols = Math.max(totalC, nextExtra[0]?.length || 1);
      const padRow = (r: string[]) => [
        ...r,
        ...Array.from({ length: Math.max(0, mergedCols - r.length) }, () => ''),
      ];
      const mergedTable = [...tbl.map(padRow), ...nextExtra.map(padRow)];
      updateCurrentSlide({
        tableData: mergedTable,
        extraTables: extras.slice(1),
      });
      showNotice('Jadual digabungkan semula.');
    }
  };

  const resolveBentangTableAndBounds = () => {
    const existingTable =
      currentSlide.tableData && currentSlide.tableData.length > 0
        ? currentSlide.tableData
        : Array.from({ length: Math.max(3, customTableRows) }, () =>
            Array.from({ length: Math.max(3, customTableCols) }, () => '')
          );
    const totalRows = existingTable.length;
    const totalCols = existingTable[0]?.length || 3;
    const focusCell = activeSlideTableCell || unlockedSlideTableResize;
    const hasSelection = Boolean(slideTableRange || focusCell);
    const useSel = bentangGarisScope === 'selection' && hasSelection;

    const minR = useSel
      ? slideTableRange
        ? Math.max(0, Math.min(slideTableRange.startR, slideTableRange.endR))
        : Math.min(totalRows - 1, focusCell!.rowIndex)
      : 0;
    const maxR = useSel
      ? slideTableRange
        ? Math.min(totalRows - 1, Math.max(slideTableRange.startR, slideTableRange.endR))
        : Math.min(totalRows - 1, focusCell!.rowIndex)
      : totalRows - 1;
    const minC = useSel
      ? slideTableRange
        ? Math.max(0, Math.min(slideTableRange.startC, slideTableRange.endC))
        : Math.min(totalCols - 1, focusCell!.colIndex)
      : 0;
    const maxC = useSel
      ? slideTableRange
        ? Math.min(totalCols - 1, Math.max(slideTableRange.startC, slideTableRange.endC))
        : Math.min(totalCols - 1, focusCell!.colIndex)
      : totalCols - 1;

    return {
      existingTable,
      totalRows,
      totalCols,
      minR,
      maxR,
      minC,
      maxC,
      hasSelection,
    };
  };

  const handleApplyBentangGarisSelBorder = (
    preset: GarisSelBorderPreset,
    opts?: { color: string; width: GarisSelLineWidth; style: GarisSelLineStyle }
  ) => {
    const {
      existingTable,
      totalRows,
      totalCols,
      minR,
      maxR,
      minC,
      maxC,
      hasSelection,
    } = resolveBentangTableAndBounds();

    if (bentangGarisScope === 'selection' && !hasSelection) {
      showNotice(
        'Sila pilih (highlight) kotak/baris pada meja dahulu, atau tukar skop ke "Semua Meja".'
      );
      return;
    }

    const color = opts?.color || bentangBorderColor || '#0A0A0A';
    const rawW = opts?.width ?? bentangBorderWidth;
    const style = opts?.style ?? bentangBorderStyle;
    const effW = style === 'double' ? Math.max(3, rawW) : rawW;
    const borderCss = `${effW}px ${style} ${color}`;

    const nextBorders: NonNullable<BentangSlide['tableCellBorders']> = {
      ...(currentSlide.tableCellBorders || {}),
    };
    const multiRows = maxR > minR;
    const multiCols = maxC > minC;

    // Segerakkan hanya sisi kongsi bersebelahan supaya border-collapse memaparkan tepat garis yang dipilih sahaja
    const setSharedEdge = (
      r: number,
      c: number,
      side: 'borderTop' | 'borderRight' | 'borderBottom' | 'borderLeft',
      val: string
    ) => {
      const key = `${r}-${c}`;
      nextBorders[key] = { ...(nextBorders[key] || {}), [side]: val };
      if (side === 'borderTop' && r > 0) {
        const adjKey = `${r - 1}-${c}`;
        nextBorders[adjKey] = {
          ...(nextBorders[adjKey] || {}),
          borderBottom: val,
        };
      } else if (side === 'borderBottom' && r < totalRows - 1) {
        const adjKey = `${r + 1}-${c}`;
        nextBorders[adjKey] = {
          ...(nextBorders[adjKey] || {}),
          borderTop: val,
        };
      } else if (side === 'borderLeft' && c > 0) {
        const adjKey = `${r}-${c - 1}`;
        nextBorders[adjKey] = {
          ...(nextBorders[adjKey] || {}),
          borderRight: val,
        };
      } else if (side === 'borderRight' && c < totalCols - 1) {
        const adjKey = `${r}-${c + 1}`;
        nextBorders[adjKey] = {
          ...(nextBorders[adjKey] || {}),
          borderLeft: val,
        };
      }
    };

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (preset === 'none') {
          setSharedEdge(r, c, 'borderTop', 'none');
          setSharedEdge(r, c, 'borderRight', 'none');
          setSharedEdge(r, c, 'borderBottom', 'none');
          setSharedEdge(r, c, 'borderLeft', 'none');
        } else if (preset === 'all') {
          setSharedEdge(r, c, 'borderTop', borderCss);
          setSharedEdge(r, c, 'borderRight', borderCss);
          setSharedEdge(r, c, 'borderBottom', borderCss);
          setSharedEdge(r, c, 'borderLeft', borderCss);
        } else if (preset === 'outer') {
          if (r === minR) setSharedEdge(r, c, 'borderTop', borderCss);
          if (r === maxR) setSharedEdge(r, c, 'borderBottom', borderCss);
          if (c === minC) setSharedEdge(r, c, 'borderLeft', borderCss);
          if (c === maxC) setSharedEdge(r, c, 'borderRight', borderCss);
        } else if (preset === 'top') {
          if (r === minR) setSharedEdge(r, c, 'borderTop', borderCss);
        } else if (preset === 'bottom') {
          if (r === maxR) setSharedEdge(r, c, 'borderBottom', borderCss);
        } else if (preset === 'left') {
          if (c === minC) setSharedEdge(r, c, 'borderLeft', borderCss);
        } else if (preset === 'right') {
          if (c === maxC) setSharedEdge(r, c, 'borderRight', borderCss);
        } else if (preset === 'insideHorizontal') {
          if (multiRows) {
            if (r < maxR) setSharedEdge(r, c, 'borderBottom', borderCss);
          } else {
            setSharedEdge(r, c, 'borderBottom', borderCss);
          }
        } else if (preset === 'insideVertical') {
          if (multiCols) {
            if (c < maxC) setSharedEdge(r, c, 'borderRight', borderCss);
          } else {
            setSharedEdge(r, c, 'borderRight', borderCss);
          }
        }
      }
    }

    updateCurrentSlide({
      tableData: existingTable,
      tableCellBorders: nextBorders,
    });
    const scopeLabel =
      bentangGarisScope === 'all'
        ? 'semua meja slaid'
        : minR === maxR && minC === maxC
        ? `kotak B${minR + 1}L${minC + 1}`
        : `julat B${minR + 1}L${minC + 1}:B${maxR + 1}L${maxC + 1}`;
    showNotice(`Garis Sel (${preset}) diterapkan pada ${scopeLabel}.`);
  };

  const handleApplyBentangGarisSelFillColor = (hex: string) => {
    const { existingTable, minR, maxR, minC, maxC, hasSelection } =
      resolveBentangTableAndBounds();

    if (bentangGarisScope === 'selection' && !hasSelection) {
      showNotice(
        'Sila pilih (highlight) kotak pada meja dahulu, atau tukar skop ke "Semua Meja".'
      );
      return;
    }

    const nextColors: Record<string, string> = {
      ...(currentSlide.tableCellColors || {}),
    };
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const key = `${r}-${c}`;
        if (hex) {
          nextColors[key] = hex;
        } else {
          delete nextColors[key];
        }
      }
    }
    setBentangCellFillColor(hex);
    updateCurrentSlide({
      tableData: existingTable,
      tableCellColors: nextColors,
    });
    const scopeLabel =
      bentangGarisScope === 'all'
        ? 'semua meja slaid'
        : minR === maxR && minC === maxC
        ? `kotak B${minR + 1}L${minC + 1}`
        : `julat B${minR + 1}L${minC + 1}:B${maxR + 1}L${maxC + 1}`;
    showNotice(
      hex
        ? `Warna Isian Sel (${hex}) diterapkan pada ${scopeLabel}.`
        : `Warna Isian Sel pada ${scopeLabel} dikosongkan.`
    );
  };

  // Handle uploading Background Image for Current Slide Only ("Gambar Latar")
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
      updateBatchOrCurrentSlides(
        {
          backgroundImageUrl: loaded.dataUrl,
          backgroundGradient: undefined,
        },
        `Gambar latar "${file.name}" dimasukkan pada Slaid ${activeSlideIndex + 1} sahaja.`,
        (n, locked) =>
          `Gambar latar "${file.name}" diterapkan pada ${n} slaid ditanda${
            locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
          }.`
      );
    } catch {
      showNotice('Gagal memuat naik gambar latar.');
    } finally {
      if (bgImageUploadRef.current) bgImageUploadRef.current.value = '';
    }
  };

  // Auto Fill Current Slide's Background (Solid / Gradient / Image + Transparency) to All Slides
  const handleAutoFillBackgroundToAllSlides = () => {
    const bgImg = currentSlide.backgroundImageUrl;
    const bgGrad = currentSlide.backgroundGradient;
    const bgSolid = currentSlide.pageColor;
    const bgTrans = currentSlide.backgroundTransparency ?? 0;

    commitSlidesUpdate(
      slides.map((s) => ({
        ...s,
        backgroundImageUrl: bgImg,
        backgroundGradient: bgGrad,
        pageColor: bgSolid,
        backgroundTransparency: bgTrans,
      }))
    );
    showNotice(
      `Gambar Latar & Ketelusan (${bgTrans}%) telah di-Auto Fill ke kesemua ${slides.length} slaid!`
    );
  };

  // Add an image to the current slide (supports multiple images + visual elements)
  const addImageToCurrentSlide = (
    dataUrl: string,
    label: string,
    extraMeta?: Partial<BentangVisualElement>
  ) => {
    const existingPrimary = currentSlide.imageDataUrl;
    const existingExtra = currentSlide.extraImages || [];
    const existingVisual = currentSlide.visualElements || [];

    const newVisualEl: BentangVisualElement = {
      id: `ve-img-user-${Date.now()}`,
      name: label,
      kind: 'image',
      xPct: existingVisual.length === 0 ? 52 : Math.min(62, 12 + existingVisual.length * 14),
      yPct: existingVisual.length === 0 ? 18 : Math.min(58, 16 + existingVisual.length * 10),
      wPct: 42,
      hPct: 58,
      zIndex: existingVisual.length + 25,
      imageDataUrl: dataUrl,
      objectFit: 'contain',
      animation: currentSlide.defaultElementAnimation || 'zoomIn',
      animationDurationMs: 650,
      animationDelayMs: existingVisual.length * 150,
      animationOrder: existingVisual.length + 1,
      ...extraMeta,
    };

    if (!existingPrimary) {
      updateCurrentSlide({
        imageDataUrl: dataUrl,
        visualElements: [...existingVisual, newVisualEl],
        layout:
          currentSlide.layout === 'title-only'
            ? 'media-split'
            : currentSlide.layout,
      });
    } else {
      updateCurrentSlide({
        extraImages: existingExtra.includes(dataUrl)
          ? existingExtra
          : [...existingExtra, dataUrl],
        visualElements: [...existingVisual, newVisualEl],
        layout:
          currentSlide.layout === 'title-only'
            ? 'media-split'
            : currentSlide.layout,
      });
    }
    setSelectedVisualElementId(newVisualEl.id);
    setAnimReplayKey((k) => k + 1);
  };

  // Upload Image from Device onto Slide
  const handleSlideImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    for (const file of files) {
      const check = validatePejabatFileForContext(file, 'image');
      if (!check.valid) {
        if (imageUploadRef.current) imageUploadRef.current.value = '';
        showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
    }
    try {
      const slideAspect = aspectRatio === '4:3' ? 4 / 3 : 16 / 9;
      for (const file of files) {
        const loaded = await loadImageFileToDataUrl(file);
        const natW = Math.max(1, loaded.width || 640);
        const natH = Math.max(1, loaded.height || 480);
        const imgAspect = natW / natH;
        let wPct = 46;
        let hPct = Math.round((wPct * slideAspect) / Math.max(0.05, imgAspect));
        if (hPct > 68) {
          hPct = 68;
          wPct = Math.max(12, Math.round((hPct * imgAspect) / slideAspect));
        } else if (hPct < 12) {
          hPct = 12;
          wPct = Math.min(86, Math.max(12, Math.round((hPct * imgAspect) / slideAspect)));
        }
        addImageToCurrentSlide(loaded.dataUrl, file.name, {
          wPct,
          hPct,
          objectFit: 'contain',
        });
      }
      showNotice(
        `${files.length} imej berjaya dimasukkan ke Slaid ${
          activeSlideIndex + 1
        } beserta sokongan animasi.`
      );
    } catch {
      showNotice('Gagal memuat naik imej.');
    } finally {
      if (imageUploadRef.current) imageUploadRef.current.value = '';
    }
  };

  const startDrawToolsDialogDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    drawToolsDragOffsetRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: drawToolsDialogPos.x,
      originY: drawToolsDialogPos.y,
    };

    const handleMove = (ev: PointerEvent) => {
      if (!drawToolsDragOffsetRef.current) return;
      const dx = ev.clientX - drawToolsDragOffsetRef.current.startClientX;
      const dy = ev.clientY - drawToolsDragOffsetRef.current.startClientY;
      const maxX = Math.max(120, window.innerWidth * 0.45);
      const maxUp = Math.max(200, window.innerHeight - 160);
      const nx = Math.max(
        -maxX,
        Math.min(maxX, drawToolsDragOffsetRef.current.originX + dx)
      );
      const ny = Math.max(
        -maxUp,
        Math.min(40, drawToolsDragOffsetRef.current.originY + dy)
      );
      setDrawToolsDialogPos({ x: nx, y: ny });
    };

    const handleUp = () => {
      drawToolsDragOffsetRef.current = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  // Freehand Drawing Handlers on Slide (Tab Draw / Alatan Studio + Custom Paint Layers)
  const getDrawCoords = (
    e: React.PointerEvent<HTMLCanvasElement>,
    canvasOverride?: HTMLCanvasElement | null
  ) => {
    const canvas = canvasOverride || getActiveSlideDrawCanvas();
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const commitBentangDrawingFromCanvas = (canvasOverride?: HTMLCanvasElement | null) => {
    const canvas = canvasOverride || getActiveSlideDrawCanvas();
    if (!canvas) return;
    const targetCustomLayer = (currentSlide.slideLayers || []).find(
      (sl) => sl.id === activeSlidePaintLayerId
    );
    if (targetCustomLayer) {
      const nextUrl = canvas.toDataURL('image/png');
      updateCurrentSlide({
        slideLayers: (currentSlide.slideLayers || []).map((sl) =>
          sl.id === targetCustomLayer.id ? { ...sl, dataUrl: nextUrl } : sl
        ),
      });
      return;
    }
    setDrawUndoStack((prev) => [
      ...prev.slice(-24),
      currentSlide.drawingDataUrl || '',
    ]);
    setDrawRedoStack([]);
    updateCurrentSlide({ drawingDataUrl: canvas.toDataURL('image/png') });
  };

  const applyBentangSpotBlurAt = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    pt: { x: number; y: number }
  ) => {
    const r = Math.max(12, drawBrushSize * 2.5);
    const d = r * 2;
    const sx = Math.max(0, Math.round(pt.x - r));
    const sy = Math.max(0, Math.round(pt.y - r));
    const sw = Math.min(canvas.width - sx, d);
    const sh = Math.min(canvas.height - sy, d);
    if (sw <= 2 || sh <= 2) return;

    const patch = document.createElement('canvas');
    patch.width = sw;
    patch.height = sh;
    const pCtx = patch.getContext('2d');
    if (!pCtx) return;

    pCtx.filter = 'blur(4px)';
    pCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);

    pCtx.filter = 'none';
    pCtx.globalCompositeOperation = 'destination-in';
    const localCx = pt.x - sx;
    const localCy = pt.y - sy;
    const grad = pCtx.createRadialGradient(
      localCx,
      localCy,
      r * 0.25,
      localCx,
      localCy,
      r
    );
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, sw, sh);

    ctx.drawImage(patch, sx, sy);
  };

  const applyBentangCloneStampAt = (
    ctx: CanvasRenderingContext2D,
    destPt: { x: number; y: number }
  ) => {
    const srcCanvas = cloneSourceCanvasRef.current;
    const offset = cloneOffsetRef.current;
    if (!srcCanvas || !offset) return;

    const r = Math.max(8, drawBrushSize * 2);
    const srcX = destPt.x + offset.dx;
    const srcY = destPt.y + offset.dy;

    ctx.save();
    ctx.beginPath();
    ctx.arc(destPt.x, destPt.y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      srcCanvas,
      srcX - r,
      srcY - r,
      r * 2,
      r * 2,
      destPt.x - r,
      destPt.y - r,
      r * 2,
      r * 2
    );
    ctx.restore();
  };

  const openBentangCutOutStudio = () => {
    const els = currentSlide.visualElements || [];
    const selectedImageEl = selectedVisualElementId
      ? els.find(
          (ve) => ve.id === selectedVisualElementId && Boolean(ve.imageDataUrl)
        )
      : undefined;
    if (selectedImageEl && selectedImageEl.imageDataUrl) {
      setBentangCutOutState({
        targetKind: 'visual-element',
        elementId: selectedImageEl.id,
        sourceDataUrl: selectedImageEl.imageDataUrl,
        targetLabel: selectedImageEl.name || 'Gambar Slaid Terpilih',
      });
      return;
    }

    const latestImageEl = [...els]
      .reverse()
      .find((ve) => Boolean(ve.imageDataUrl));
    if (latestImageEl && latestImageEl.imageDataUrl) {
      setSelectedVisualElementId(latestImageEl.id);
      setBentangCutOutState({
        targetKind: 'visual-element',
        elementId: latestImageEl.id,
        sourceDataUrl: latestImageEl.imageDataUrl,
        targetLabel: latestImageEl.name || 'Gambar Slaid',
      });
      return;
    }

    if (currentSlide.imageDataUrl) {
      setBentangCutOutState({
        targetKind: 'slide-image',
        sourceDataUrl: currentSlide.imageDataUrl,
        targetLabel: `Gambar Slaid ${activeSlideIndex + 1}`,
      });
      return;
    }

    const targetCustomLayer = (currentSlide.slideLayers || []).find(
      (sl) => sl.id === activeSlidePaintLayerId && Boolean(sl.dataUrl)
    );
    if (targetCustomLayer && targetCustomLayer.dataUrl) {
      setBentangCutOutState({
        targetKind: 'paint-layer',
        layerId: targetCustomLayer.id,
        sourceDataUrl: targetCustomLayer.dataUrl,
        targetLabel: targetCustomLayer.name || 'Lapisan Lukisan Slaid',
      });
      return;
    }

    if (currentSlide.drawingDataUrl) {
      setBentangCutOutState({
        targetKind: 'slide-drawing',
        sourceDataUrl: currentSlide.drawingDataUrl,
        targetLabel: `Lukisan Slaid ${activeSlideIndex + 1}`,
      });
      return;
    }

    if (currentSlide.backgroundImageUrl) {
      setBentangCutOutState({
        targetKind: 'bg-image',
        sourceDataUrl: currentSlide.backgroundImageUrl,
        targetLabel: `Gambar Latar Slaid ${activeSlideIndex + 1}`,
      });
      return;
    }

    showNotice(
      'Tiada gambar atau lukisan pada slaid untuk Cut Out. Sila masukkan gambar atau lukis dahulu.'
    );
  };

  const handleApplyBentangCutOut = (result: PejabatCutOutResult) => {
    const state = bentangCutOutState;
    if (!state) return;
    setBentangCutOutState(null);

    if (state.targetKind === 'visual-element' && state.elementId) {
      updateVisualElementOnCurrentSlide(state.elementId, {
        imageDataUrl: result.dataUrl,
      });
      showNotice(
        `Cut Out diterapkan pada gambar slaid (${result.width} × ${result.height} px).`
      );
      return;
    }

    if (state.targetKind === 'slide-image') {
      updateCurrentSlide({ imageDataUrl: result.dataUrl });
      showNotice(
        `Cut Out diterapkan pada gambar slaid (${result.width} × ${result.height} px).`
      );
      return;
    }

    if (state.targetKind === 'bg-image') {
      updateCurrentSlide({ backgroundImageUrl: result.dataUrl });
      showNotice(
        `Cut Out diterapkan pada gambar latar slaid (${result.width} × ${result.height} px).`
      );
      return;
    }

    if (state.targetKind === 'paint-layer' && state.layerId) {
      updateCurrentSlide({
        slideLayers: (currentSlide.slideLayers || []).map((sl) =>
          sl.id === state.layerId ? { ...sl, dataUrl: result.dataUrl } : sl
        ),
      });
      showNotice('Cut Out diterapkan pada lapisan lukisan slaid.');
      return;
    }

    setDrawUndoStack((prev) => [
      ...prev.slice(-24),
      currentSlide.drawingDataUrl || '',
    ]);
    setDrawRedoStack([]);
    updateCurrentSlide({ drawingDataUrl: result.dataUrl });
    showNotice(
      `Cut Out diterapkan pada lukisan slaid (${result.width} × ${result.height} px).`
    );
  };

  const handleDrawPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeDrawTool === 'select') return;
    const targetCustomLayer = (currentSlide.slideLayers || []).find(
      (sl) => sl.id === activeSlidePaintLayerId
    );
    const isTargetLocked = targetCustomLayer
      ? targetCustomLayer.locked
      : Boolean(currentSlide.backgroundLayerLocked);
    if (isTargetLocked) {
      showNotice('Layer lukisan ini dikunci. Buka kunci pada Panel Layer terlebih dahulu.');
      return;
    }
    const canvas = e.currentTarget;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getDrawCoords(e, canvas);

    if (activeDrawTool === 'eyedropper') {
      try {
        const px = ctx.getImageData(
          Math.max(0, Math.min(canvas.width - 1, Math.round(pt.x))),
          Math.max(0, Math.min(canvas.height - 1, Math.round(pt.y))),
          1,
          1
        ).data;
        if (px[3] > 10) {
          const hex = `#${[px[0], px[1], px[2]]
            .map((v) => v.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()}`;
          setDrawStrokeColor(hex);
          setActiveDrawTool('brush');
          showNotice(`Warna disedut (${hex}).`);
        } else {
          const fallbackHex = (currentSlide.pageColor || '#FFFFFF').toUpperCase();
          setDrawStrokeColor(fallbackHex);
          setActiveDrawTool('brush');
          showNotice(`Warna latar slaid disedut (${fallbackHex}).`);
        }
      } catch {
        // ignore eyedropper error
      }
      return;
    }

    if (activeDrawTool === 'clone') {
      if (e.altKey || !cloneSource) {
        const rounded = { x: Math.round(pt.x), y: Math.round(pt.y) };
        setCloneSource(rounded);
        showNotice(
          `Titik sumber Klon ditetapkan (${rounded.x}, ${rounded.y}). Seret pada kanvas untuk mengklon.`
        );
        return;
      }
      const srcSnapshot = document.createElement('canvas');
      srcSnapshot.width = canvas.width;
      srcSnapshot.height = canvas.height;
      srcSnapshot.getContext('2d')?.drawImage(canvas, 0, 0);
      cloneSourceCanvasRef.current = srcSnapshot;
      cloneOffsetRef.current = {
        dx: cloneSource.x - pt.x,
        dy: cloneSource.y - pt.y,
      };
      isDrawingActiveRef.current = true;
      drawStartPtRef.current = pt;
      drawPrevPtRef.current = pt;
      applyBentangCloneStampAt(ctx, pt);
      return;
    }

    if (activeDrawTool === 'blurry') {
      isDrawingActiveRef.current = true;
      drawStartPtRef.current = pt;
      drawPrevPtRef.current = pt;
      applyBentangSpotBlurAt(ctx, canvas, pt);
      return;
    }

    isDrawingActiveRef.current = true;
    drawStartPtRef.current = pt;
    drawPrevPtRef.current = pt;

    if (activeDrawTool === 'line') {
      drawSnapshotBeforeStrokeRef.current = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );
    } else if (activeDrawTool === 'spray') {
      ctx.fillStyle = drawStrokeColor;
      const radius = Math.max(6, drawBrushSize * 1.8);
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * radius;
        ctx.fillRect(
          pt.x + Math.cos(angle) * r,
          pt.y + Math.sin(angle) * r,
          1.6,
          1.6
        );
      }
    } else {
      ctx.save();
      ctx.globalCompositeOperation =
        activeDrawTool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.fillStyle = drawStrokeColor;
      const rad =
        activeDrawTool === 'pencil'
          ? Math.max(1, drawBrushSize * 0.4)
          : activeDrawTool === 'eraser'
          ? Math.max(4, drawBrushSize * 1.4)
          : Math.max(2, drawBrushSize * 0.65);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  const handleDrawPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingActiveRef.current || !drawPrevPtRef.current) return;
    const canvas = e.currentTarget;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getDrawCoords(e, canvas);

    if (activeDrawTool === 'clone') {
      applyBentangCloneStampAt(ctx, pt);
      drawPrevPtRef.current = pt;
      return;
    }

    if (activeDrawTool === 'blurry') {
      applyBentangSpotBlurAt(ctx, canvas, pt);
      drawPrevPtRef.current = pt;
      return;
    }

    if (activeDrawTool === 'line') {
      if (drawSnapshotBeforeStrokeRef.current && drawStartPtRef.current) {
        ctx.putImageData(drawSnapshotBeforeStrokeRef.current, 0, 0);
        ctx.save();
        ctx.strokeStyle = drawStrokeColor;
        ctx.lineWidth = Math.max(1.5, drawBrushSize);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(drawStartPtRef.current.x, drawStartPtRef.current.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
        ctx.restore();
      }
    } else if (activeDrawTool === 'spray') {
      ctx.fillStyle = drawStrokeColor;
      const radius = Math.max(6, drawBrushSize * 1.8);
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * radius;
        ctx.fillRect(
          pt.x + Math.cos(angle) * r,
          pt.y + Math.sin(angle) * r,
          1.6,
          1.6
        );
      }
    } else {
      ctx.save();
      ctx.globalCompositeOperation =
        activeDrawTool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = drawStrokeColor;
      ctx.lineWidth =
        activeDrawTool === 'pencil'
          ? Math.max(1, drawBrushSize * 0.65)
          : activeDrawTool === 'eraser'
          ? Math.max(8, drawBrushSize * 2.4)
          : Math.max(2, drawBrushSize * 1.2);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(drawPrevPtRef.current.x, drawPrevPtRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    }
    drawPrevPtRef.current = pt;
  };

  const handleDrawPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingActiveRef.current) return;
    isDrawingActiveRef.current = false;
    drawStartPtRef.current = null;
    drawPrevPtRef.current = null;
    drawSnapshotBeforeStrokeRef.current = null;
    cloneSourceCanvasRef.current = null;
    commitBentangDrawingFromCanvas(e.currentTarget);
  };

  const clearSlideDrawing = () => {
    const targetCustomLayer = (currentSlide.slideLayers || []).find(
      (sl) => sl.id === activeSlidePaintLayerId
    );
    if (targetCustomLayer) {
      const lCanvas = slidePaintCanvasRefs.current[targetCustomLayer.id];
      if (lCanvas) {
        lCanvas.getContext('2d')?.clearRect(0, 0, lCanvas.width, lCanvas.height);
      }
      updateCurrentSlide({
        slideLayers: (currentSlide.slideLayers || []).map((sl) =>
          sl.id === targetCustomLayer.id ? { ...sl, dataUrl: '' } : sl
        ),
      });
      showNotice(`Lukisan pada "${targetCustomLayer.name}" dipadamkan.`);
      return;
    }
    const canvas = drawCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setDrawUndoStack((prev) => [
      ...prev.slice(-24),
      currentSlide.drawingDataUrl || '',
    ]);
    setDrawRedoStack([]);
    updateCurrentSlide({ drawingDataUrl: undefined });
    showNotice('Lukisan pada slaid ini telah dipadamkan.');
  };

  const handleInsertBentangArrowPreset = (presetId: string) => {
    const newId = `bentang-arrow-${Date.now()}`;
    const nextArrow: LukisArrowItem = {
      id: newId,
      presetId,
      color: drawStrokeColor,
      strokeWidth: Math.max(3, Math.min(14, drawBrushSize * 1.2)),
      xPx: 80,
      yPx: 90,
      widthPx: 110,
      heightPx: 75,
      rotation: 0,
    };
    const existingArrows = currentSlide.arrowItems || [];
    updateCurrentSlide({ arrowItems: [...existingArrows, nextArrow] });
    setSelectedArrowId(newId);
    setSelectedVisualElementId(null);
    setShowDrawArrowsPopup(false);
    setActiveDrawTool('select');
    showNotice(`Anak panah dimasukkan ke Slaid ${activeSlideIndex + 1}.`);
  };

  const handleFillSlideWithDrawColor = () => {
    const selectedShape = (currentSlide.visualElements || []).find(
      (ve) => ve.id === selectedVisualElementId && ve.kind !== 'textart'
    );
    if (selectedShape) {
      updateVisualElementOnCurrentSlide(selectedShape.id, {
        fillColor: drawStrokeColor,
      });
      showNotice(
        `Warna isian bentuk ditetapkan kepada ${drawStrokeColor}.`
      );
    } else {
      updateCurrentSlide({ pageColor: drawStrokeColor });
      showNotice(
        `Warna latar Slaid ${activeSlideIndex + 1} ditetapkan kepada ${drawStrokeColor}.`
      );
    }
  };

  // Save As .PPTX / .PPSX / .PPT
  // Dual Save Flow ("Fail -> Simpan"): simultaneously saves to Laci AND downloads structured JSON (`bentang-${timestamp}.json`)
  const handleDirectDualSaveBentang = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ms-MY', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const workToSave: SavedBentangWork = {
      id: activeWork.id,
      type: 'bentang',
      title: title.trim() || 'Pembentangan_Pejabat',
      updatedAt: 'Hari ini, ' + timeStr,
      slides,
      activeSlideIndex,
      fileFormat,
      margins,
      aspectRatio,
      slideWidthPx,
      slideHeightPx,
      orientation,
      showRuler,
      showGridlines,
    };

    onSaveWork(workToSave, false);

    const timestamp = Date.now();
    const safeSlug = sanitizeFileName(
      workToSave.title,
      'pembentangan'
    ).toLowerCase();
    const fileName = `bentang-${safeSlug}-${timestamp}.json`;

    const payload = {
      format: 'pejabat-bentang-project-v1',
      version: '2.0',
      exportedAt: now.toISOString(),
      ...workToSave,
    };
    const jsonBlob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const dlRes = triggerReliableBlobDownload(jsonBlob, fileName, 15000);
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

  const handleSaveAsPresentation = async (ext: 'pptx' | 'ppsx' | 'ppt') => {
    setFileFormat(ext);
    const workToSave: SavedBentangWork = {
      id: activeWork.id,
      type: 'bentang',
      title: title.trim() || 'Pembentangan_Pejabat',
      updatedAt: 'Baru sahaja',
      slides,
      activeSlideIndex,
      fileFormat: ext,
      margins,
      aspectRatio,
      slideWidthPx,
      slideHeightPx,
      orientation,
      showRuler,
      showGridlines,
    };
    onSaveWork(workToSave, false);
    await downloadBentangAsPptx(workToSave, ext);
    showNotice(
      `Berjaya disimpan ke Laci & dimuat turun sebagai .${ext.toUpperCase()}`
    );
  };

  // Save As .WEBM Video Presentation (Strictly genuine video/webm — never invokes any image save helper)
  const handleSaveAsWebm = async () => {
    showNotice('Sedang menjana video pembentangan .WEBM (video/webm)...');
    try {
      const workToSave: SavedBentangWork = {
        id: activeWork.id,
        type: 'bentang',
        title: title.trim() || 'Pembentangan_Pejabat',
        updatedAt: 'Baru sahaja',
        slides,
        activeSlideIndex,
        fileFormat,
        margins,
        aspectRatio,
        slideWidthPx,
        slideHeightPx,
        orientation,
        showRuler,
        showGridlines,
      };
      onSaveWork(workToSave, false);

      const canvas = document.createElement('canvas');
      canvas.width = slideWidthPx || 1280;
      canvas.height = slideHeightPx || 720;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (
        !ctx ||
        typeof canvas.captureStream !== 'function' ||
        typeof MediaRecorder === 'undefined'
      ) {
        showNotice(
          'Ralat: Pelayar ini tidak menyokong rakaman video WebM (video/webm).'
        );
        return;
      }

      const slideImages: HTMLImageElement[] = [];
      for (let i = 0; i < slides.length; i++) {
        const dataUrl = await renderSlideToLayerDataUrl(
          slides[i],
          i,
          slides.length
        );
        const img = await new Promise<HTMLImageElement>((resolve) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => resolve(el);
          el.src = dataUrl;
        });
        slideImages.push(img);
      }

      const mimeCandidates = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      let chosenMime = '';
      for (const m of mimeCandidates) {
        try {
          if (MediaRecorder.isTypeSupported(m)) {
            chosenMime = m;
            break;
          }
        } catch {
          // ignore
        }
      }

      if (!chosenMime) {
        showNotice(
          'Ralat: Pengekodan video WebM (video/webm) tidak disokong pada peranti ini.'
        );
        return;
      }

      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: chosenMime,
        videoBitsPerSecond: 5_000_000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve, reject) => {
        recorder.onerror = () => {
          reject(new Error('Ralat semasa merakam strim video/webm.'));
        };
        recorder.onstop = () => {
          // Strictly wrap in bare 'video/webm' without codec suffix parameters
          resolve(new Blob(chunks, { type: 'video/webm' }));
        };
      });

      recorder.start(100);

      const framesPerSlide = 36; // ~1.2s per slide at 30fps
      const transitionFrames = 8;
      for (let sIdx = 0; sIdx < slideImages.length; sIdx++) {
        const currImg = slideImages[sIdx];
        const prevImg = sIdx > 0 ? slideImages[sIdx - 1] : null;
        for (let f = 0; f < framesPerSlide; f++) {
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          if (prevImg && f < transitionFrames) {
            const alpha = (f + 1) / transitionFrames;
            ctx.globalAlpha = 1 - alpha;
            ctx.drawImage(prevImg, 0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = alpha;
            ctx.drawImage(currImg, 0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = 1;
          } else {
            ctx.globalAlpha = 1;
            ctx.drawImage(currImg, 0, 0, canvas.width, canvas.height);
          }
          await new Promise((r) => window.setTimeout(r, 25));
        }
      }

      recorder.stop();
      const rawWebmBlob = await donePromise;
      try {
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore
      }

      const strictWebmBlob = new Blob([rawWebmBlob], { type: 'video/webm' });
      if (!strictWebmBlob || strictWebmBlob.size === 0) {
        showNotice(
          'Ralat: Fail video WebM (video/webm) menghasilkan 0-bait. Tiada fail disimpan.'
        );
        return;
      }

      const timestamp = Date.now();
      const safeName = sanitizeFileName(
        title.trim() || 'pembentangan',
        'pembentangan'
      ).toLowerCase();
      const fileName = `bentang-presentation-${safeName}-${timestamp}.webm`;

      const dlRes = triggerReliableBlobDownload(
        strictWebmBlob,
        fileName,
        20000
      );
      if (!dlRes.ok) {
        showNotice(
          dlRes.error || `Ralat memuat turun fail video ${fileName}.`
        );
        return;
      }

      const mbSize = (strictWebmBlob.size / (1024 * 1024)).toFixed(2);
      console.info(
        `[Bentang WebM Export] Saved file: ${fileName} | MIME: ${strictWebmBlob.type} | Size: ${strictWebmBlob.size} bytes`
      );
      showNotice(
        `Pembentangan (${slides.length} slaid) berjaya disimpan sebagai fail video ${fileName} (MIME: video/webm, ${mbSize} MB)!`
      );
    } catch (err) {
      showNotice(
        err instanceof Error && err.message
          ? `Ralat WebM: ${err.message}`
          : 'Ralat semasa menjana fail video .WEBM (video/webm).'
      );
    }
  };

  // Tab Insert new states: Ikon&Bentuk, Penombor, Kesan Garis Bentuk, Carta, Kotak Teks
  const [showShapesDialog, setShowShapesDialog] = useState<boolean>(false);
  const [showBentangPenomborMenu, setShowBentangPenomborMenu] =
    useState<boolean>(false);
  const [showKesanGarisBentukMenu, setShowKesanGarisBentukMenu] =
    useState<boolean>(false);
  const [shapeFillHex, setShapeFillHex] = useState<string>('#0B1D3A');
  const [shapeOutlineHex, setShapeOutlineHex] = useState<string>('#0A0A0A');
  const [shapeBorderPx, setShapeBorderPx] = useState<number>(2);
  const [showCartaMenu, setShowCartaMenu] = useState<boolean>(false);
  const [chartType, setChartType] = useState<'bar' | 'pie' | 'line'>('bar');
  const [chartTitleInput, setChartTitleInput] = useState<string>(
    'Prestasi Suku Tahunan (RM)'
  );
  const [chartLabelsInput, setChartLabelsInput] =
    useState<string>('Suku 1, Suku 2, Suku 3, Suku 4');
  const [chartValuesInput, setChartValuesInput] =
    useState<string>('45, 72, 60, 95');
  const [isTextArtModalOpen, setIsTextArtModalOpen] = useState<boolean>(false);
  const [editingTextArtId, setEditingTextArtId] = useState<string | null>(null);
  const [editingTaipTeksId, setEditingTaipTeksId] = useState<string | null>(null);
  const [editingVeTextBoxId, setEditingVeTextBoxId] = useState<string | null>(null);
  const taipTeksEditRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const veTextBoxEditRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const textArtInputRef = useRef<HTMLInputElement | null>(null);
  const lastTaipTeksTapRef = useRef<{ id: string | null; time: number }>({
    id: null,
    time: 0,
  });
  const lastVeTapRef = useRef<{ id: string | null; time: number }>({
    id: null,
    time: 0,
  });
  const taipTeksDragMovedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!editingTextArtId) return;
    const rafId = window.requestAnimationFrame(() => {
      if (textArtInputRef.current) {
        textArtInputRef.current.focus();
        textArtInputRef.current.select();
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [editingTextArtId]);
  const bentangStageRef = useRef<HTMLDivElement>(null);
  const [stageDims, setStageDims] = useState<{ w: number; h: number }>({
    w: 760,
    h: 428,
  });

  useEffect(() => {
    const el = bentangStageRef.current;
    if (!el) return;
    const syncDims = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        const nextW = el.clientWidth;
        const nextH = el.clientHeight;
        setStageDims((prev) =>
          prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }
        );
      }
    };
    syncDims();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncDims());
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncDims);
    return () => window.removeEventListener('resize', syncDims);
  }, [activeSlideIndex, slideViewMode, currentSlide?.visualElements?.length]);

  // Tab Page Layout & Insert states: Selari, Susun Slaid, Susun Objek
  const [showSelariMenu, setShowSelariMenu] = useState<boolean>(false);
  const [showSusunSlaidMenu, setShowSusunSlaidMenu] = useState<boolean>(false);
  const [showSusunObjekMenu, setShowSusunObjekMenu] = useState<boolean>(false);
  const [showGarisSelDialog, setShowGarisSelDialog] = useState<boolean>(false);
  const [bentangGarisScope, setBentangGarisScope] = useState<'selection' | 'all'>(
    'selection'
  );
  const [activeSlideTableCell, setActiveSlideTableCell] = useState<{
    rowIndex: number;
    colIndex: number;
  } | null>(null);
  const [bentangBorderColor, setBentangBorderColor] = useState<string>('#0A0A0A');
  const [bentangBorderWidth, setBentangBorderWidth] =
    useState<GarisSelLineWidth>(1);
  const [bentangBorderStyle, setBentangBorderStyle] =
    useState<GarisSelLineStyle>('solid');
  const [showWarnaMenu, setShowWarnaMenu] = useState<boolean>(false);
  const [showTembusMenu, setShowTembusMenu] = useState<boolean>(false);
  const [bentangShapeFillColor, setBentangShapeFillColor] =
    useState<string>('#EFF6FF');
  const [bentangShapeStrokeColor, setBentangShapeStrokeColor] =
    useState<string>('#0A0A0A');
  const [bentangShapeStrokeWidth, setBentangShapeStrokeWidth] =
    useState<number>(2);
  const [bentangCellFillColor, setBentangCellFillColor] = useState<string>('');
  const [isObjectsGrouped, setIsObjectsGrouped] = useState<boolean>(false);
  const [fileSubMenu, setFileSubMenu] = useState<
    'simpan' | 'cetak' | 'info' | null
  >(null);

  const closeRibbonMenus = () => {
    if (!focusRibbonMode) {
      setActiveRibbon(null);
    }
    setFileSubMenu(null);
    setShowBgMenu(false);
    setShowTindihFotoMenu(false);
    setShowWarnaMenu(false);
    setShowTembusMenu(false);
    setShowFontTypeMenu(false);
    setShowFontSizeMenu(false);
    setShowFontColorMenu(false);
    setShowFontBgMenu(false);
    setShowBentangPenomborMenu(false);
    setShowTextScalingMenu(false);
    setShowKesanGarisBentukMenu(false);
    setShowCartaMenu(false);
    setShowSelariMenu(false);
    setShowSusunSlaidMenu(false);
    setShowSusunObjekMenu(false);
    setShowGabungBentukMenu(false);
  };

  useEffect(() => {
    if (!activeRibbon || focusRibbonMode || activeRibbon === 'animations') return;
    const handleOutsideClick = (e: MouseEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (
        activeRibbon === 'shapes' &&
        (isMultiSelectMode || targetEl?.closest('[data-bentang-ve="true"]'))
      ) {
        return;
      }
      if (
        ribbonContainerRef.current &&
        !ribbonContainerRef.current.contains(e.target as Node)
      ) {
        closeRibbonMenus();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [activeRibbon, focusRibbonMode, isMultiSelectMode]);

  // Dynamically lift Mobile Floating Slide Dock above any active bottom toolbar / sub-toolbar
  useEffect(() => {
    if (typeof window === 'undefined' || isSlideShowOpen) return;

    const recomputeDockBottomClearance = () => {
      const vv = window.visualViewport;
      const vh = vv?.height || window.innerHeight || 760;
      const rawVvBottom = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--app-vv-bottom') || '0'
      );
      const vvBottom = Number.isFinite(rawVvBottom) ? Math.max(0, rawVvBottom) : 0;
      const bottomBaseline = window.innerHeight - vvBottom;

      let clearance = 66;
      const considerEl = (el: Element | null) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.height <= 0 || rect.width <= 0) return;
        if (rect.bottom > vh * 0.35 && rect.top > 48) {
          const needed = Math.round(bottomBaseline - rect.top) + 10;
          if (needed > clearance) {
            clearance = needed;
          }
        }
      };

      const ribbonEl = ribbonContainerRef.current;
      if (ribbonEl) {
        considerEl(ribbonEl);
        Array.from(ribbonEl.children).forEach((child) => considerEl(child));
      }
      if (isDrawToolsDialogOpen) {
        considerEl(drawToolsDialogRef.current);
      }

      const maxAllowed = Math.max(66, Math.round(vh - 156));
      const clamped = Math.max(66, Math.min(clearance, maxAllowed));
      setDockBottomOffsetPx((prev) => (prev === clamped ? prev : clamped));
    };

    recomputeDockBottomClearance();
    const rafId = window.requestAnimationFrame(recomputeDockBottomClearance);
    const timerId = window.setTimeout(recomputeDockBottomClearance, 70);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => recomputeDockBottomClearance());
      if (ribbonContainerRef.current) {
        ro.observe(ribbonContainerRef.current);
        Array.from(ribbonContainerRef.current.children).forEach((child) => ro?.observe(child));
      }
      if (isDrawToolsDialogOpen && drawToolsDialogRef.current) {
        ro.observe(drawToolsDialogRef.current);
      }
    }

    window.addEventListener('resize', recomputeDockBottomClearance);
    window.visualViewport?.addEventListener('resize', recomputeDockBottomClearance);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      ro?.disconnect();
      window.removeEventListener('resize', recomputeDockBottomClearance);
      window.visualViewport?.removeEventListener('resize', recomputeDockBottomClearance);
    };
  }, [
    isSlideShowOpen,
    activeRibbon,
    focusRibbonMode,
    fileSubMenu,
    isDrawToolsDialogOpen,
    showBgMenu,
    showTindihFotoMenu,
    showFontTypeMenu,
    showFontSizeMenu,
    showFontColorMenu,
    showFontBgMenu,
    showBentangPenomborMenu,
    showTextScalingMenu,
    showChangeCaseMenu,
    showDrawArrowsPopup,
    showDrawPalettePopup,
    showDrawSizePopup,
    showGabungBentukMenu,
    showSpeakerNotesEditor,
    showSlideList,
  ]);

  useEffect(() => {
    if (selectedVisualElementId) {
      setActiveAnimTargetId(`ve:${selectedVisualElementId}`);
    }
  }, [selectedVisualElementId]);

  const resolveSlideTransitionAnimConfig = (
    s: BentangSlide
  ): BentangAnimConfig =>
    s.slideAnimConfig ||
    legacySlideTransitionToAnimConfig(
      s.transition || 'fade',
      s.transitionDurationMs
    );

  const resolveTitleAnimConfig = (s: BentangSlide): BentangAnimConfig =>
    s.titleAnimConfig ||
    legacyElementAnimToAnimConfig(
      s.defaultElementAnimation || 'fadeIn',
      600,
      50
    );

  const resolveSubtitleAnimConfig = (s: BentangSlide): BentangAnimConfig =>
    s.subtitleAnimConfig ||
    legacyElementAnimToAnimConfig(
      s.defaultElementAnimation || 'fadeIn',
      600,
      110
    );

  const resolveBodyAnimConfig = (s: BentangSlide): BentangAnimConfig =>
    s.bodyAnimConfig ||
    legacyElementAnimToAnimConfig(
      s.defaultElementAnimation || 'fadeIn',
      650,
      160
    );

  const resolveRightColAnimConfig = (s: BentangSlide): BentangAnimConfig =>
    s.rightColumnAnimConfig ||
    legacyElementAnimToAnimConfig(
      s.defaultElementAnimation || 'zoomIn',
      700,
      240
    );

  const resolveTableAnimConfig = (s: BentangSlide): BentangAnimConfig =>
    s.tableAnimConfig ||
    s.bodyAnimConfig || {
      ...DEFAULT_BENTANG_ANIM_CONFIG,
      style: 'tiada',
    };

  const resolveVisualElementAnimConfig = (
    s: BentangSlide,
    ve: BentangVisualElement,
    idx: number
  ): BentangAnimConfig =>
    ve.animConfig ||
    legacyElementAnimToAnimConfig(
      ve.animation !== undefined
        ? ve.animation
        : s.defaultElementAnimation || 'fadeIn',
      ve.animationDurationMs || 650,
      ve.animationDelayMs ?? idx * 140
    );

  const resolveArrowAnimConfig = (
    ar: LukisArrowItem,
    idx: number
  ): BentangAnimConfig =>
    ar.animConfig || {
      ...DEFAULT_BENTANG_ANIM_CONFIG,
      style: 'tiada',
      delayMs: idx * 120,
    };

  // 2. Penombor (Bullets & Numbering for Taip Teks or Slide Body Text)
  const handleApplyBentangPenombor = (
    style: 'bullet' | 'number' | 'alpha' | 'roman'
  ) => {
    const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
    const targetTaipTeks = getActiveTaipTeksVe();
    if (targetTaipTeks) {
      const rawLines = (targetTaipTeks.text || '')
        .split('\n')
        .map((l) =>
          l
            .replace(
              /^(\s*[•\-*]\s+|\s*\d+[.)]\s+|\s*[a-zA-Z][.)]\s+|\s*[ivxIVX]+[.)]\s+)/,
              ''
            )
            .trim()
        )
        .filter(Boolean);
      const baseLines = rawLines.length > 0 ? rawLines : ['Taip teks...'];
      const formatted = baseLines.map((line, i) => {
        if (style === 'bullet') return `• ${line}`;
        if (style === 'number') return `${i + 1}. ${line}`;
        if (style === 'alpha')
          return `${String.fromCharCode(97 + (i % 26))}) ${line}`;
        return `${romans[i] || `${i + 1}`}. ${line}`;
      });
      const nextText = formatted.join('\n');
      updateVisualElementOnCurrentSlide(targetTaipTeks.id, { text: nextText });
      const editEl = taipTeksEditRefs.current[targetTaipTeks.id];
      if (editEl) {
        editEl.innerText = nextText;
      }
      showNotice(`Penombor (${style.toUpperCase()}) diterapkan pada Taip Teks.`);
      return;
    }

    const rawLines = (currentSlide.bodyText || '')
      .split('\n')
      .map((l) =>
        l
          .replace(/^(\s*[•\-*]\s+|\s*\d+[.)]\s+|\s*[a-zA-Z][.)]\s+|\s*[ivxIVX]+[.)]\s+)/, '')
          .trim()
      )
      .filter(Boolean);
    const baseLines =
      rawLines.length > 0
        ? rawLines
        : [
            'Perkara utama pembentangan pertama',
            'Analisis strategi & pelaksanaan kedua',
            'Rumusan tindakan susulan ketiga',
          ];
    const formatted = baseLines.map((line, i) => {
      if (style === 'bullet') return `• ${line}`;
      if (style === 'number') return `${i + 1}. ${line}`;
      if (style === 'alpha') return `${String.fromCharCode(97 + (i % 26))}) ${line}`;
      return `${romans[i] || `${i + 1}`}. ${line}`;
    });
    updateCurrentSlide({ bodyText: formatted.join('\n') });
    showNotice(
      `Penombor (${style.toUpperCase()}) diterapkan pada isi Slaid ${
        activeSlideIndex + 1
      }.`
    );
  };

  // 3. Kesan Garis Bentuk (Shape Fill, Outline & Effects)
  const handleApplyKesanGarisBentuk = (effectPreset?: 'shadow' | 'gradient' | 'solid') => {
    const existing = currentSlide.visualElements || [];
    if (existing.length === 0) {
      showNotice(
        'Tiada objek bentuk pada slaid. Sila tambah bentuk melalui butang "Ikon&Bentuk" atau "Kotak Teks" dahulu.'
      );
      return;
    }
    const targetId = selectedVisualElementId || existing[existing.length - 1].id;
    const nextEls = existing.map((ve) => {
      if (ve.id !== targetId && !isObjectsGrouped) return ve;
      return {
        ...ve,
        fillColor: shapeFillHex,
        fillGradient:
          effectPreset === 'gradient'
            ? `linear-gradient(135deg, ${shapeFillHex} 0%, #1E40AF 100%)`
            : undefined,
        borderColor: shapeOutlineHex,
        borderWidth: shapeBorderPx,
      };
    });
    updateCurrentSlide({ visualElements: nextEls });
    showNotice(
      `Kesan Garis Bentuk (Isian ${shapeFillHex}, Garis ${shapeOutlineHex}, Tebal ${shapeBorderPx}px) diterapkan.`
    );
  };

  // Helper Warna & Tembus untuk Shapes, TextArt, Gambar & Anak Panah pada Slaid
  const ensureTargetVisualElementId = (): string | null => {
    const existing = currentSlide.visualElements || [];
    const matched =
      (selectedVisualElementId &&
        existing.find((ve) => ve.id === selectedVisualElementId)) ||
      existing[existing.length - 1];
    if (matched) return matched.id;
    if (currentSlideAllImages.length > 0) {
      const promotedId = `ve-img-user-${Date.now()}`;
      const promotedEl: BentangVisualElement = {
        id: promotedId,
        name: 'Gambar Slaid',
        kind: 'image',
        xPct: 52,
        yPct: 18,
        wPct: 42,
        hPct: 58,
        zIndex: 25,
        rotation: 0,
        imageDataUrl: currentSlideAllImages[0],
        objectFit: 'contain',
        animation: currentSlide.defaultElementAnimation || 'fadeIn',
        animationDurationMs: 650,
      };
      updateCurrentSlide({ visualElements: [...existing, promotedEl] });
      if (slideViewMode === 'structured') setSlideViewMode('hybrid');
      setSelectedVisualElementId(promotedId);
      return promotedId;
    }
    return null;
  };

  const getActiveBentangMediaValues = () => {
    const ar = selectedArrowId
      ? (currentSlide.arrowItems || []).find((a) => a.id === selectedArrowId)
      : undefined;
    if (ar) {
      return {
        fillColor: bentangShapeFillColor,
        strokeColor: ar.color || '#0A0A0A',
        strokeWidth: ar.strokeWidth ?? 4,
        opacityPct: ar.opacityPct ?? 0,
        targetLabel: 'Anak Panah',
      };
    }
    const els = currentSlide.visualElements || [];
    const ve =
      (selectedVisualElementId &&
        els.find((item) => item.id === selectedVisualElementId)) ||
      els[els.length - 1];
    if (ve) {
      return {
        fillColor: ve.fillColor || '',
        strokeColor: ve.borderColor || '#0A0A0A',
        strokeWidth: ve.borderWidth ?? 2,
        opacityPct:
          ve.opacity !== undefined ? Math.round((1 - ve.opacity) * 100) : 0,
        targetLabel: ve.kind === 'textart' ? 'TextArt' : ve.name || 'Objek',
      };
    }
    return {
      fillColor: bentangShapeFillColor,
      strokeColor: bentangShapeStrokeColor,
      strokeWidth: bentangShapeStrokeWidth,
      opacityPct: 0,
      targetLabel: 'Shapes / TextArt / Gambar',
    };
  };

  const handleBentangWarnaFill = (hex: string) => {
    setBentangShapeFillColor(hex);
    if (selectedArrowId) {
      showNotice('Anak panah hanya menggunakan warna garisan.');
      return;
    }
    const els = currentSlide.visualElements || [];
    const targetId = ensureTargetVisualElementId();
    if (!targetId) {
      showNotice('Pilih atau tambah Shapes, TextArt, atau Gambar dahulu.');
      return;
    }
    const baseList =
      els.length > 0
        ? els
        : [
            {
              id: targetId,
              name: 'Gambar Slaid',
              kind: 'image' as const,
              xPct: 52,
              yPct: 18,
              wPct: 42,
              hPct: 58,
              zIndex: 25,
              rotation: 0,
              imageDataUrl: currentSlideAllImages[0],
              objectFit: 'contain' as const,
            },
          ];
    updateCurrentSlide({
      visualElements: baseList.map((ve) =>
        ve.id === targetId
          ? { ...ve, fillColor: hex || undefined, fillGradient: undefined }
          : ve
      ),
    });
  };

  const handleBentangWarnaStroke = async (hex: string) => {
    const cleanHex = hex === 'none' ? '' : hex;
    setBentangShapeStrokeColor(cleanHex || '#0A0A0A');
    if (selectedArrowId) {
      updateCurrentSlide({
        arrowItems: (currentSlide.arrowItems || []).map((ar) =>
          ar.id === selectedArrowId
            ? { ...ar, color: cleanHex || '#0A0A0A' }
            : ar
        ),
      });
      return;
    }
    const targetId = ensureTargetVisualElementId();
    if (!targetId) {
      showNotice('Pilih atau tambah Shapes, TextArt, atau Gambar dahulu.');
      return;
    }
    const els = currentSlide.visualElements || [];
    const targetVe = els.find((ve) => ve.id === targetId);
    let nextShapeDataUrl = targetVe?.imageDataUrl;
    if (
      targetVe &&
      (targetVe.name === 'Bentuk' || targetVe.kind === 'shape') &&
      targetVe.imageDataUrl &&
      cleanHex
    ) {
      nextShapeDataUrl = await recolorShapeDataUrl(
        targetVe.imageDataUrl,
        cleanHex
      );
    }
    updateCurrentSlide({
      visualElements: els.map((ve) =>
        ve.id === targetId
          ? {
              ...ve,
              imageDataUrl: nextShapeDataUrl ?? ve.imageDataUrl,
              borderColor: cleanHex || undefined,
              borderWidth: cleanHex
                ? ve.borderWidth ?? Math.max(2, bentangShapeStrokeWidth)
                : 0,
            }
          : ve
      ),
    });
  };

  const handleBentangWarnaStrokeWidth = (widthPx: number) => {
    setBentangShapeStrokeWidth(widthPx);
    if (selectedArrowId) {
      updateCurrentSlide({
        arrowItems: (currentSlide.arrowItems || []).map((ar) =>
          ar.id === selectedArrowId
            ? { ...ar, strokeWidth: Math.max(1, widthPx) }
            : ar
        ),
      });
      return;
    }
    const targetId = ensureTargetVisualElementId();
    if (!targetId) {
      showNotice('Pilih atau tambah Shapes, TextArt, atau Gambar dahulu.');
      return;
    }
    updateCurrentSlide({
      visualElements: (currentSlide.visualElements || []).map((ve) =>
        ve.id === targetId
          ? {
              ...ve,
              borderWidth: widthPx,
              borderColor:
                widthPx > 0
                  ? ve.borderColor || bentangShapeStrokeColor || '#0A0A0A'
                  : undefined,
            }
          : ve
      ),
    });
  };

  const handleBentangTembusPct = (pct: number) => {
    const clamped = Math.max(0, Math.min(100, pct));
    if (selectedArrowId) {
      updateCurrentSlide({
        arrowItems: (currentSlide.arrowItems || []).map((ar) =>
          ar.id === selectedArrowId ? { ...ar, opacityPct: clamped } : ar
        ),
      });
      return;
    }
    const opacityVal = Math.max(0, Math.min(1, 1 - clamped / 100));
    const existing = currentSlide.visualElements || [];
    const matched =
      (selectedVisualElementId &&
        existing.find((ve) => ve.id === selectedVisualElementId)) ||
      existing[existing.length - 1];

    if (matched) {
      setSelectedVisualElementId(matched.id);
      updateCurrentSlide({
        visualElements: existing.map((ve) =>
          ve.id === matched.id ? { ...ve, opacity: opacityVal } : ve
        ),
      });
      return;
    }

    if (currentSlideAllImages.length > 0) {
      const promotedId = `ve-img-user-${Date.now()}`;
      const promotedEl: BentangVisualElement = {
        id: promotedId,
        name: 'Gambar Slaid',
        kind: 'image',
        xPct: 52,
        yPct: 18,
        wPct: 42,
        hPct: 58,
        zIndex: 25,
        rotation: 0,
        imageDataUrl: currentSlideAllImages[0],
        objectFit: 'contain',
        opacity: opacityVal,
        animation: currentSlide.defaultElementAnimation || 'fadeIn',
        animationDurationMs: 650,
      };
      if (slideViewMode === 'structured') setSlideViewMode('hybrid');
      setSelectedVisualElementId(promotedId);
      updateCurrentSlide({ visualElements: [promotedEl] });
      return;
    }

    showNotice('Pilih atau tambah Gambar, Shapes, atau TextArt dahulu.');
  };

  // 4. Carta (Insert SVG Bar/Pie/Line Chart or Data Table onto Slide)
  const handleInsertCartaToSlide = () => {
    const labels = chartLabelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const values = chartValuesInput
      .split(',')
      .map((s) => Number(s.trim()) || 0);
    const count = Math.max(1, Math.min(labels.length, values.length, 8));
    const safeLabels = labels.slice(0, count);
    const safeValues = values.slice(0, count);
    const maxVal = Math.max(1, ...safeValues);
    const palette = ['#0B1D3A', '#1E3A8A', '#334155', '#64748B', '#0F172A', '#475569'];

    let svgBody = '';
    if (chartType === 'bar') {
      const barWidth = Math.floor(420 / count) - 18;
      const bars = safeValues
        .map((v, i) => {
          const barH = Math.round((v / maxVal) * 180);
          const x = 70 + i * (barWidth + 18);
          const y = 240 - barH;
          const color = palette[i % palette.length];
          const lbl = (safeLabels[i] || `#${i + 1}`).replace(/[<>&"']/g, '');
          return `<rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" fill="${color}" stroke="#0A0A0A" stroke-width="2"/><text x="${x + barWidth / 2}" y="${y - 6}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#0A0A0A">${v}</text><text x="${x + barWidth / 2}" y="262" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0B1D3A">${lbl}</text>`;
        })
        .join('');
      svgBody = `<line x1="55" y1="45" x2="55" y2="240" stroke="#0A0A0A" stroke-width="2"/><line x1="55" y1="240" x2="520" y2="240" stroke="#0A0A0A" stroke-width="2"/>${bars}`;
    } else if (chartType === 'line') {
      const stepX = count > 1 ? Math.floor(420 / (count - 1)) : 200;
      const pts = safeValues.map((v, i) => {
        const x = 75 + i * stepX;
        const y = 235 - Math.round((v / maxVal) * 175);
        return { x, y, v, lbl: (safeLabels[i] || `#${i + 1}`).replace(/[<>&"']/g, '') };
      });
      const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
      const circles = pts
        .map(
          (p) =>
            `<circle cx="${p.x}" cy="${p.y}" r="5" fill="#0B1D3A" stroke="#FFFFFF" stroke-width="2"/><text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#0B1D3A">${p.v}</text><text x="${p.x}" y="262" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0A0A0A">${p.lbl}</text>`
        )
        .join('');
      svgBody = `<line x1="55" y1="45" x2="55" y2="240" stroke="#0A0A0A" stroke-width="2"/><line x1="55" y1="240" x2="520" y2="240" stroke="#0A0A0A" stroke-width="2"/><polyline fill="none" stroke="#0B1D3A" stroke-width="3.5" points="${polyPoints}"/>${circles}`;
    } else {
      // Horizontal proportional comparison bars for Pie/Distribution view
      const total = Math.max(1, safeValues.reduce((a, b) => a + b, 0));
      const rowsSvg = safeValues
        .map((v, i) => {
          const pct = Math.round((v / total) * 100);
          const w = Math.max(12, Math.round((pct / 100) * 320));
          const y = 60 + i * 42;
          const color = palette[i % palette.length];
          const lbl = (safeLabels[i] || `#${i + 1}`).replace(/[<>&"']/g, '');
          return `<text x="20" y="${y + 18}" font-family="sans-serif" font-size="12" font-weight="bold" fill="#0A0A0A">${lbl}</text><rect x="130" y="${y}" width="${w}" height="26" fill="${color}" stroke="#0A0A0A" stroke-width="1.5"/><text x="${138 + w}" y="${y + 18}" font-family="monospace" font-size="12" font-weight="bold" fill="#0B1D3A">${v} (${pct}%)</text>`;
        })
        .join('');
      svgBody = rowsSvg;
    }

    const safeTitle = (chartTitleInput || 'Carta Data Pejabat').replace(/[<>&"']/g, '');
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="290" viewBox="0 0 560 290"><rect width="560" height="290" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="4"/><rect x="0" y="0" width="560" height="34" fill="#0B1D3A"/><text x="16" y="22" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF">${safeTitle}</text>${svgBody}</svg>`;
    const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;

    addImageToCurrentSlide(dataUrl, safeTitle);
    showNotice(
      `Carta "${safeTitle}" (${chartType.toUpperCase()}) dimasukkan ke Slaid ${
        activeSlideIndex + 1
      }.`
    );
  };

  // 5. Kotak Teks (TextArt Studio)
  const handleApplyBentangTextArtPreset = (presetId: string) => {
    const existing = currentSlide.visualElements || [];
    const offset = (existing.length % 4) * 5;
    const isVerticalPreset =
      presetId === 'r1c6' || presetId === 'r2c6' || presetId === 'r3c6';

    const newVe: BentangVisualElement = {
      id: `ve-textart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'textart',
      textArtPresetId: presetId,
      name: 'TextArt Studio',
      xPct: isVerticalPreset ? 38 + offset : 24 + offset,
      yPct: 22 + offset,
      wPct: isVerticalPreset ? 20 : 48,
      hPct: isVerticalPreset ? 52 : 28,
      rotation: 0,
      zIndex: existing.length + 25,
      text: 'Tajuk Anda',
      animation: 'fadeIn',
    };
    updateCurrentSlide({
      visualElements: [...existing, newVe],
    });
    if (slideViewMode === 'structured') {
      setSlideViewMode('hybrid');
    }
    setSelectedVisualElementId(newVe.id);
    setSelectedVisualElementIds([newVe.id]);
    setEditingTextArtId(newVe.id);
    setIsTextArtModalOpen(false);
    closeRibbonMenus();
    showNotice(`TextArt dimasukkan ke Slaid ${activeSlideIndex + 1}.`);
  };

  // Page Layout 1: Selari (Align & Distribute Objects on Slide)
  const handleAlignSlideObjects = (
    alignMode:
      | 'left'
      | 'center'
      | 'right'
      | 'top'
      | 'middle'
      | 'bottom'
      | 'distribute-h'
      | 'distribute-v'
  ) => {
    const existing = currentSlide.visualElements || [];
    if (existing.length === 0) {
      showNotice('Tiada objek visual pada slaid ini untuk dijajarkan.');
      return;
    }
    const targetId = selectedVisualElementId;
    let nextEls = [...existing];

    if (alignMode === 'distribute-h' && nextEls.length > 1) {
      const step = Math.floor(72 / nextEls.length);
      nextEls = nextEls.map((ve, i) => ({
        ...ve,
        xPct: 8 + i * step,
      }));
    } else if (alignMode === 'distribute-v' && nextEls.length > 1) {
      const step = Math.floor(70 / nextEls.length);
      nextEls = nextEls.map((ve, i) => ({
        ...ve,
        yPct: 10 + i * step,
      }));
    } else {
      nextEls = nextEls.map((ve) => {
        if (targetId && ve.id !== targetId && !isObjectsGrouped) return ve;
        const w = ve.wPct || 25;
        const h = ve.hPct || 18;
        if (alignMode === 'left') return { ...ve, xPct: 5 };
        if (alignMode === 'center') return { ...ve, xPct: Math.round((100 - w) / 2) };
        if (alignMode === 'right') return { ...ve, xPct: Math.max(5, 95 - w) };
        if (alignMode === 'top') return { ...ve, yPct: 6 };
        if (alignMode === 'middle') return { ...ve, yPct: Math.round((100 - h) / 2) };
        if (alignMode === 'bottom') return { ...ve, yPct: Math.max(5, 94 - h) };
        return ve;
      });
    }
    updateCurrentSlide({ visualElements: nextEls });
    showNotice(`Penjajaran Selari (${alignMode.toUpperCase()}) selesai.`);
  };

  // Page Layout 3: Susun Objek (Group / Ungroup & Bring Front / Send Back)
  const handleLayerOrderSlideObject = (
    order: 'front' | 'back' | 'forward' | 'backward'
  ) => {
    const existing = currentSlide.visualElements || [];
    if (existing.length === 0) {
      showNotice('Tiada objek pada slaid untuk disusun lapisan.');
      return;
    }
    const targets =
      selectedVisualElementIds.length > 0
        ? new Set(selectedVisualElementIds)
        : new Set([selectedVisualElementId || existing[existing.length - 1].id]);
    const maxZ = Math.max(20, ...existing.map((e) => e.zIndex || 10));
    const minZ = Math.min(10, ...existing.map((e) => e.zIndex || 10));

    const nextEls = existing.map((ve) => {
      if (!targets.has(ve.id)) return ve;
      const curZ = ve.zIndex ?? 10;
      if (order === 'front') return { ...ve, zIndex: maxZ + 2 };
      if (order === 'back') return { ...ve, zIndex: Math.max(1, minZ - 1) };
      if (order === 'forward') return { ...ve, zIndex: curZ + 2 };
      return { ...ve, zIndex: Math.max(1, curZ - 2) };
    });
    updateCurrentSlide({ visualElements: nextEls });
    showNotice(`Susunan lapisan objek dikemas kini (${order.toUpperCase()}).`);
  };

  // Helper: Select / Multi-select element (group-aware)
  const handleSelectVisualElement = (elId: string, shiftKey = false) => {
    const els = currentSlide.visualElements || [];
    const clickedEl = els.find((v) => v.id === elId);
    const groupSiblings =
      clickedEl?.groupId && !shiftKey && !isMultiSelectMode
        ? els.filter((v) => v.groupId === clickedEl.groupId).map((v) => v.id)
        : [elId];

    if (shiftKey || isMultiSelectMode) {
      setSelectedVisualElementIds((prev) => {
        const exists = prev.includes(elId);
        const next = exists ? prev.filter((id) => id !== elId) : [...prev, elId];
        setSelectedVisualElementId(next[next.length - 1] || null);
        return next;
      });
    } else {
      setSelectedVisualElementId(elId);
      setSelectedVisualElementIds(groupSiblings);
    }
    setSelectedArrowId(null);
    setActiveAnimTargetId(`ve:${elId}`);
  };

  // Insert live editable vector shape (from ShapesSheetDialog)
  const handleInsertVectorShapeToSlide = (shapeId: string) => {
    const meta = SHAPE_ITEMS.find((s) => s.id === shapeId);
    const existing = currentSlide.visualElements || [];
    const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
    const offset = (existing.length % 5) * 4;
    const newEl: BentangVisualElement = {
      id: `shape-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: meta?.label || 'Bentuk',
      kind: 'shape',
      shapePresetId: shapeId,
      xPct: 30 + offset,
      yPct: 26 + offset,
      wPct: 24,
      hPct: 32,
      rotation: 0,
      zIndex: maxZ + 1,
      fillColor: shapeFillHex || '#FA5500',
      borderColor: shapeOutlineHex || '#040D54',
      borderWidth: shapeBorderPx || 2,
      opacity: 1,
      text: '',
      textColor: '#FFFFFF',
      fontSizePt: 15,
      textAlign: 'center',
      verticalAlign: 'middle',
      visible: true,
      locked: false,
    };
    updateCurrentSlide({ visualElements: [...existing, newEl] });
    setSelectedVisualElementId(newEl.id);
    setSelectedVisualElementIds([newEl.id]);
    setActiveAnimTargetId(`ve:${newEl.id}`);
    setShowShapesDialog(false);
    showNotice(`Bentuk "${meta?.label || shapeId}" dimasukkan (boleh sunting & gabung).`);
  };

  const selectedMergeableShapesCount = (currentSlide.visualElements || []).filter(
    (ve) =>
      selectedVisualElementIds.includes(ve.id) &&
      (ve.kind === 'shape' ||
        Boolean(ve.shapePresetId) ||
        Boolean(ve.customSvgPath))
  ).length;

  // Merge Shapes (Gabung Bentuk: 5 operasi boolean — ikut urutan pilihan 1, 2, 3...)
  const handleMergeSelectedShapes = (op: MergeShapeOperation) => {
    const existing = currentSlide.visualElements || [];
    const byId = new Map(existing.map((ve) => [ve.id, ve]));
    const targetShapes: BentangVisualElement[] = [];
    for (const id of selectedVisualElementIds) {
      const ve = byId.get(id);
      if (
        ve &&
        (ve.kind === 'shape' ||
          Boolean(ve.shapePresetId) ||
          Boolean(ve.customSvgPath))
      ) {
        targetShapes.push(ve);
      }
    }
    if (targetShapes.length < 2) {
      showNotice('Sila pilih sekurang-kurangnya 2 bentuk menggunakan "Pilih Banyak" atau Panel Pilihan.');
      return;
    }
    const pieces = performMergeShapes(targetShapes, op);
    if (pieces.length === 0) {
      showNotice('Tiada kawasan pertindihan terhasil untuk operasi tersebut.');
      return;
    }
    const mergedSourceIds = new Set(targetShapes.map((t) => t.id));
    const remaining = existing.filter((ve) => !mergedSourceIds.has(ve.id));
    const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
    const newEls: BentangVisualElement[] = pieces.map((pc, idx) => ({
      id: `merged-shape-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      name: pc.name,
      kind: 'shape',
      customSvgPath: pc.customSvgPath,
      fillRule: pc.fillRule,
      xPct: pc.xPct,
      yPct: pc.yPct,
      wPct: pc.wPct,
      hPct: pc.hPct,
      rotation: 0,
      zIndex: maxZ + 1 + idx,
      fillColor: pc.fillColor || '#FA5500',
      borderColor: pc.borderColor || '#040D54',
      borderWidth: pc.borderWidth ?? 2,
      opacity: 1,
      text: '',
      textColor: '#FFFFFF',
      fontSizePt: 15,
      textAlign: 'center',
      verticalAlign: 'middle',
      visible: true,
      locked: false,
    }));
    updateCurrentSlide({ visualElements: [...remaining, ...newEls] });
    setSelectedVisualElementId(newEls[0].id);
    setSelectedVisualElementIds(newEls.map((e) => e.id));
    setIsMultiSelectMode(false);
    setShowGabungBentukMenu(false);
    showNotice(`Gabung Bentuk (${op.toUpperCase()}) menghasilkan ${newEls.length} bentuk baharu.`);
  };

  // Mengatur (Arrange): Layer, Group/Ungroup/Regroup, Align, Rotate
  const handleMengaturGroup = (action: 'group' | 'ungroup' | 'regroup') => {
    const existing = currentSlide.visualElements || [];
    if (action === 'group') {
      if (selectedVisualElementIds.length < 2) {
        showNotice('Pilih 2 atau lebih objek dahulu untuk dikumpulkan.');
        return;
      }
      const newGroupId = `grp-${Date.now()}`;
      const selSet = new Set(selectedVisualElementIds);
      const nextEls = existing.map((ve) =>
        selSet.has(ve.id) ? { ...ve, groupId: newGroupId } : ve
      );
      updateCurrentSlide({ visualElements: nextEls });
      setIsObjectsGrouped(true);
      showNotice(`${selectedVisualElementIds.length} objek telah dikumpulkan.`);
    } else if (action === 'ungroup') {
      const selSet = new Set(selectedVisualElementIds);
      const affected = existing.filter((ve) => selSet.has(ve.id) && ve.groupId);
      if (affected.length === 0 && !isObjectsGrouped) {
        showNotice('Tiada kumpulan aktif pada objek terpilih.');
        return;
      }
      const groupIds = Array.from(
        new Set(affected.map((ve) => ve.groupId!).filter(Boolean))
      );
      const ungroupedIds = existing
        .filter((ve) => (ve.groupId && groupIds.includes(ve.groupId)) || selSet.has(ve.id))
        .map((ve) => ve.id);
      setLastUngroupedGroupIds(ungroupedIds);
      const nextEls = existing.map((ve) =>
        ve.groupId && (groupIds.includes(ve.groupId) || selSet.has(ve.id))
          ? { ...ve, groupId: undefined }
          : ve
      );
      updateCurrentSlide({ visualElements: nextEls });
      setIsObjectsGrouped(false);
      showNotice('Kumpulan objek telah dilerai.');
    } else if (action === 'regroup') {
      if (lastUngroupedGroupIds.length < 2) return;
      const newGroupId = `grp-${Date.now()}`;
      const targetSet = new Set(lastUngroupedGroupIds);
      const nextEls = existing.map((ve) =>
        targetSet.has(ve.id) ? { ...ve, groupId: newGroupId } : ve
      );
      updateCurrentSlide({ visualElements: nextEls });
      setSelectedVisualElementIds(lastUngroupedGroupIds);
      setSelectedVisualElementId(lastUngroupedGroupIds[0]);
      showNotice('Objek telah dikumpul semula.');
    }
  };

  const handleMengaturAlign = (action: MengaturAlignAction) => {
    const existing = currentSlide.visualElements || [];
    const selSet = new Set(
      selectedVisualElementIds.length > 0
        ? selectedVisualElementIds
        : selectedVisualElementId
        ? [selectedVisualElementId]
        : []
    );
    if (selSet.size === 0) return;
    const nextEls = existing.map((ve) => {
      if (!selSet.has(ve.id)) return ve;
      const w = ve.wPct || 24;
      const h = ve.hPct || 24;
      if (action === 'left') return { ...ve, xPct: 4 };
      if (action === 'center') return { ...ve, xPct: Number(((100 - w) / 2).toFixed(2)) };
      if (action === 'right') return { ...ve, xPct: Number(Math.max(4, 96 - w).toFixed(2)) };
      if (action === 'top') return { ...ve, yPct: 5 };
      if (action === 'middle') return { ...ve, yPct: Number(((100 - h) / 2).toFixed(2)) };
      if (action === 'bottom') return { ...ve, yPct: Number(Math.max(5, 95 - h).toFixed(2)) };
      return ve;
    });
    updateCurrentSlide({ visualElements: nextEls });
    showNotice('Penjajaran objek dikemas kini.');
  };

  const handleMengaturRotate = (action: MengaturRotateAction) => {
    const existing = currentSlide.visualElements || [];
    const selSet = new Set(
      selectedVisualElementIds.length > 0
        ? selectedVisualElementIds
        : selectedVisualElementId
        ? [selectedVisualElementId]
        : []
    );
    if (selSet.size === 0) return;
    const nextEls = existing.map((ve) => {
      if (!selSet.has(ve.id)) return ve;
      const cur = ve.rotation ?? 0;
      if (action === 'cw90') return { ...ve, rotation: (cur + 90) % 360 };
      if (action === 'ccw90') return { ...ve, rotation: ((cur - 90) % 360 + 360) % 360 };
      if (action === 'flipH') return { ...ve, rotation: ((180 - cur) % 360 + 360) % 360 };
      return { ...ve, rotation: ((-cur) % 360 + 360) % 360 };
    });
    updateCurrentSlide({ visualElements: nextEls });
    showNotice('Putaran objek dikemas kini.');
  };

  // Upload Video / Audio clip onto current slide
  const handleUploadMediaClip = (kind: 'video' | 'audio', file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const nextClip = {
        id: `media-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        mimeType: file.type || (kind === 'video' ? 'video/mp4' : 'audio/mpeg'),
        dataUrl: reader.result,
        kind,
      };
      updateCurrentSlide({
        mediaClips: [...(currentSlide.mediaClips || []), nextClip],
      });
      showNotice(`${kind === 'video' ? 'Video' : 'Audio'} "${file.name}" dimasukkan ke slaid.`);
    };
    reader.readAsDataURL(file);
  };

  // Upload .ppt / .pptx / .ppsx / .odp / .pdf (OCR BM/EN) / .key file
  const handleUploadPresentationFile = async (file: File) => {
    const check = validatePejabatFileForContext(file, 'bentang');
    if (!check.valid) {
      showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    try {
      const lowerName = file.name.toLowerCase();
      const isExtended =
        lowerName.endsWith('.pdf') ||
        lowerName.endsWith('.odp') ||
        lowerName.endsWith('.key');
      const parsed = isExtended
        ? await parseExtendedBentangFile(file)
        : await parsePresentationFileToBentang(file);
      const normalizedSlides: BentangSlide[] = parsed.slides.map(
        normalizeSlideForEditor
      );
      const totalExtractedImages = normalizedSlides.reduce(
        (acc, sl) => acc + collectAllSlideImages(sl).length,
        0
      );
      const totalVisualElements = normalizedSlides.reduce(
        (acc, sl) => acc + (sl.visualElements?.length || 0),
        0
      );

      setTitle(parsed.title);
      setSlides(normalizedSlides);
      setActiveSlideIndex(0);
      setFileFormat(parsed.format);
      setHistory({ past: [], future: [] });
      setSlideViewMode('hybrid');
      setSelectedVisualElementId(null);
      setAnimReplayKey((k) => k + 1);

      const newWork: SavedBentangWork = {
        id: `bentang-${Date.now()}`,
        type: 'bentang',
        title: parsed.title,
        updatedAt: 'Baru sahaja · Diimport',
        slides: normalizedSlides,
        activeSlideIndex: 0,
        fileFormat: parsed.format,
        margins,
        aspectRatio,
        orientation,
        showRuler: false,
        showGridlines,
      };
      onSaveWork(newWork, false);
      onSelectLocalWork(newWork);
      const ocrNote =
        'ocrSummary' in parsed && parsed.ocrSummary
          ? ` — ${parsed.ocrSummary}`
          : '';
      showNotice(
        `Fail "${file.name}" (${normalizedSlides.length} slaid, ${totalExtractedImages} gambar, ${totalVisualElements} elemen visual) berjaya dibuka${ocrNote}!`
      );
    } catch {
      showNotice(`Ralat semasa membaca fail "${file.name}".`);
    }
  };

  const processedDeviceBatchRef = useRef<File[] | null>(null);
  useEffect(() => {
    if (!initialDeviceFiles || initialDeviceFiles.length === 0) return;
    if (processedDeviceBatchRef.current === initialDeviceFiles) return;
    processedDeviceBatchRef.current = initialDeviceFiles;
    const filesToOpen = [...initialDeviceFiles];
    // Clear parent batch BEFORE handleUploadPresentationFile triggers onSelectLocalWork remount
    onClearInitialDeviceFiles?.();
    void (async () => {
      for (const f of filesToOpen) {
        const check = validatePejabatFileForContext(f, 'bentang');
        if (!check.valid) {
          showNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
          notifyUnsupportedPejabatFile(f.name);
          continue;
        }
        await handleUploadPresentationFile(f);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDeviceFiles]);

  // Apply transition or default animation to ALL slides
  const handleApplyTransitionToAllSlides = () => {
    const trans = currentSlide.transition || 'fade';
    const dur = currentSlide.transitionDurationMs || 550;
    const defAnim = currentSlide.defaultElementAnimation || 'fadeIn';
    const next = slides.map((s) => ({
      ...s,
      transition: trans,
      transitionDurationMs: dur,
      defaultElementAnimation: defAnim,
      visualElements: s.visualElements?.map((ve, idx) => ({
        ...ve,
        animation:
          ve.animation && ve.animation !== 'none' ? ve.animation : defAnim,
        animationDurationMs: ve.animationDurationMs || 650,
        animationDelayMs: idx * 140,
      })),
    }));
    commitSlidesUpdate(next);
    setAnimReplayKey((k) => k + 1);
    showNotice(
      `Transisi "${trans.toUpperCase()}" & Animasi "${defAnim}" diterapkan ke semua ${
        slides.length
      } slaid.`
    );
  };

  const getSlideThemeClasses = (theme: SlideThemeVariant) => {
    if (theme === 'navy') return 'bg-[#0B1D3A] text-white border-[#0A0A0A]';
    if (theme === 'hitam' || theme === 'black')
      return 'bg-[#0A0A0A] text-white border-[#0A0A0A]';
    if (theme === 'kelabu' || theme === 'slate')
      return 'bg-[#F1F5F9] text-[#0A0A0A] border-[#0A0A0A]';
    return 'bg-white text-[#0A0A0A] border-[#0A0A0A]';
  };

  const slidePaddingStyle: React.CSSProperties = {
    paddingLeft: `${Math.round(margins.left * 1.3)}px`,
    paddingRight: `${Math.round(margins.right * 1.3)}px`,
    paddingTop: `${Math.round(margins.top * 1.25)}px`,
    paddingBottom: `${Math.round(margins.bottom * 1.25)}px`,
  };

  const lukisWorks = savedWorks.filter(
    (w): w is SavedLukisWork => w.type === 'lukis' && Boolean(w.imageDataUrl)
  );

  // Table resize activation via double-click or 3-second hold
  const handleTableCellDoubleClick = (rIdx: number, cIdx: number) => {
    if (tableHoldTimerRef.current) {
      window.clearTimeout(tableHoldTimerRef.current);
      tableHoldTimerRef.current = null;
    }
    setHoldingTableHint(null);
    setUnlockedSlideTableResize({ rowIndex: rIdx, colIndex: cIdx });
    showNotice(
      `Mod Laras Saiz Jadual Slaid Aktif (Lajur ${cIdx + 1}, Baris ${rIdx + 1}).`
    );
  };

  const handleTableCellPointerDown = (rIdx: number, cIdx: number) => {
    setActiveSlideTableCell({ rowIndex: rIdx, colIndex: cIdx });
    if (tableHoldTimerRef.current) {
      window.clearTimeout(tableHoldTimerRef.current);
    }
    setHoldingTableHint(
      `Menahan garisan sel (Lajur ${cIdx + 1}, Baris ${
        rIdx + 1
      }) selama 3 saat...`
    );
    tableHoldTimerRef.current = window.setTimeout(() => {
      tableHoldTimerRef.current = null;
      setHoldingTableHint(null);
      setUnlockedSlideTableResize({ rowIndex: rIdx, colIndex: cIdx });
      showNotice(
        `Mod Laras Saiz Jadual Slaid Diaktifkan (3 Saat: Lajur ${
          cIdx + 1
        }, Baris ${rIdx + 1}).`
      );
    }, 3000);
  };

  const handleTableCellPointerUp = () => {
    if (tableHoldTimerRef.current) {
      window.clearTimeout(tableHoldTimerRef.current);
      tableHoldTimerRef.current = null;
    }
    setHoldingTableHint(null);
  };

  const startSlideTableCornerDrag = (
    corner: 'tl' | 'br',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const cur = slideTableRange || {
      startR: activeSlideTableCell?.rowIndex ?? 0,
      startC: activeSlideTableCell?.colIndex ?? 0,
      endR: activeSlideTableCell?.rowIndex ?? 0,
      endC: activeSlideTableCell?.colIndex ?? 0,
    };
    const minR = Math.min(cur.startR, cur.endR);
    const maxR = Math.max(cur.startR, cur.endR);
    const minC = Math.min(cur.startC, cur.endC);
    const maxC = Math.max(cur.startC, cur.endC);
    const anchorR = corner === 'br' ? minR : maxR;
    const anchorC = corner === 'br' ? minC : maxC;

    const onMove = (ev: PointerEvent) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const td = el?.closest?.('[data-bentang-cell]') as HTMLElement | null;
      const attr = td?.getAttribute('data-bentang-cell');
      if (!attr) return;
      const [rStr, cStr] = attr.split('-');
      const r = Number(rStr);
      const c = Number(cStr);
      if (!Number.isNaN(r) && !Number.isNaN(c)) {
        setBentangGarisScope('selection');
        setSlideTableRange({
          startR: anchorR,
          startC: anchorC,
          endR: r,
          endC: c,
        });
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
  };

  const stopBentangContinuousImageMove = () => {
    if (bentangImgMoveIntervalRef.current) {
      window.clearInterval(bentangImgMoveIntervalRef.current);
      bentangImgMoveIntervalRef.current = null;
    }
  };

  const clearBentangImgLongPressTimer = () => {
    if (bentangImgPressTimerRef.current) {
      window.clearTimeout(bentangImgPressTimerRef.current);
      bentangImgPressTimerRef.current = null;
    }
    bentangImgPressCoordsRef.current = null;
  };

  const openBentangGimbalDialog = (preferredElId?: string) => {
    const existing = currentSlide.visualElements || [];
    const targetById = preferredElId
      ? existing.find((ve) => ve.id === preferredElId)
      : undefined;

    if (!targetById && existing.length === 0) {
      if (currentSlideAllImages.length > 0) {
        const promotedId = `ve-img-user-${Date.now()}`;
        const promotedEl: BentangVisualElement = {
          id: promotedId,
          name: 'Gambar Slaid',
          kind: 'image',
          xPct: 52,
          yPct: 18,
          wPct: 42,
          hPct: 58,
          zIndex: 25,
          rotation: 0,
          imageDataUrl: currentSlideAllImages[0],
          objectFit: 'contain',
          animation: currentSlide.defaultElementAnimation || 'fadeIn',
          animationDurationMs: 650,
        };
        updateCurrentSlide({
          visualElements: [...existing, promotedEl],
        });
        if (slideViewMode === 'structured') {
          setSlideViewMode('hybrid');
        }
        setSelectedVisualElementId(promotedId);
        setBentangGimbalState({
          elementId: promotedId,
          mode: 'dialog',
          layerMode: 'front',
        });
        showNotice(
          'Gimbal dibuka. Pilih Bawa Depan Teks, Bawa Belakang Teks atau Pusingkan.'
        );
        return;
      }
      showNotice(
        'Tiada gambar, bentuk atau TextArt ditemui pada slaid semasa.'
      );
      return;
    }

    const chosen =
      targetById ||
      (selectedVisualElementId &&
        existing.find((ve) => ve.id === selectedVisualElementId)) ||
      existing.find((ve) => Boolean(ve.imageDataUrl)) ||
      existing[existing.length - 1];

    if (!chosen) return;
    if (slideViewMode === 'structured') {
      setSlideViewMode('hybrid');
    }
    setSelectedVisualElementId(chosen.id);
    setBentangGimbalState({
      elementId: chosen.id,
      mode: 'dialog',
      layerMode: (chosen.zIndex ?? 10) <= 5 ? 'back' : 'front',
    });
    showNotice(
      'Gimbal dibuka. Pilih Bawa Depan Teks, Bawa Belakang Teks, Pusingkan atau Ubah saiz.'
    );
  };

  const openBentangGimbalQuickAction = (
    choice: 'front' | 'back' | 'rotate' | 'resize'
  ) => {
    const existing = currentSlide.visualElements || [];
    const chosen =
      (selectedVisualElementId &&
        existing.find((ve) => ve.id === selectedVisualElementId)) ||
      existing[existing.length - 1];
    if (!chosen) {
      showNotice('Tiada gambar, bentuk atau TextArt pada slaid semasa.');
      return;
    }
    if (slideViewMode === 'structured') {
      setSlideViewMode('hybrid');
    }
    setSelectedVisualElementId(chosen.id);
    if (choice === 'front' || choice === 'back') {
      const maxZ = Math.max(25, ...existing.map((ve) => ve.zIndex || 10));
      const nextEls = existing.map((ve) => {
        if (ve.id === chosen.id) {
          return { ...ve, zIndex: choice === 'front' ? maxZ + 2 : 1 };
        }
        if (choice === 'back' && (ve.zIndex ?? 10) <= 2) {
          return { ...ve, zIndex: 10 };
        }
        return ve;
      });
      updateCurrentSlide({ visualElements: nextEls });
      setBentangGimbalState(null);
      showNotice(
        choice === 'front'
          ? 'Elemen dibawa ke depan teks.'
          : 'Elemen dibawa ke belakang teks.'
      );
    }
  };

  const handleBentangGimbalDialogChoice = (
    choice: 'front' | 'back' | 'rotate' | 'resize'
  ) => {
    if (!bentangGimbalState) return;
    const targetId = bentangGimbalState.elementId;
    const existing = currentSlide.visualElements || [];
    if (choice === 'front' || choice === 'back') {
      const maxZ = Math.max(25, ...existing.map((ve) => ve.zIndex || 10));
      const nextEls = existing.map((ve) => {
        if (ve.id === targetId) {
          return {
            ...ve,
            zIndex: choice === 'front' ? maxZ + 2 : 1,
          };
        }
        if (choice === 'back' && (ve.zIndex ?? 10) <= 2) {
          return { ...ve, zIndex: 10 };
        }
        return ve;
      });
      updateCurrentSlide({ visualElements: nextEls });
      setBentangGimbalState({
        elementId: targetId,
        mode: 'move-arrows',
        layerMode: choice,
      });
      showNotice(
        choice === 'front'
          ? 'Elemen dibawa ke depan teks. Gunakan 4 anak panah untuk menggerakkannya.'
          : 'Elemen dibawa ke belakang teks. Gunakan 4 anak panah untuk menggerakkannya.'
      );
    } else if (choice === 'rotate') {
      setBentangGimbalState({
        ...bentangGimbalState,
        mode: 'rotate-arrows',
      });
      showNotice('Pilih butang pusingan ke kanan (20° atau 45°).');
    } else {
      setBentangGimbalState({
        ...bentangGimbalState,
        mode: 'resize-scale',
      });
      showNotice(
        'Gunakan butang + dan - untuk mengubah saiz (skala 10% sehingga 100%).'
      );
    }
  };

  const nudgeBentangGimbalImage = (dxPct: number, dyPct: number) => {
    if (!bentangGimbalState) return;
    const targetId = bentangGimbalState.elementId;
    setSlides((prev) =>
      prev.map((s, idx) => {
        if (idx !== activeSlideIndex) return s;
        return {
          ...s,
          visualElements: (s.visualElements || []).map((ve) =>
            ve.id === targetId
              ? {
                  ...ve,
                  xPct: Math.max(-25, Math.min(95, Number(((ve.xPct || 0) + dxPct).toFixed(2)))),
                  yPct: Math.max(-25, Math.min(95, Number(((ve.yPct || 0) + dyPct).toFixed(2)))),
                }
              : ve
          ),
        };
      })
    );
  };

  const startBentangContinuousImageMove = (dxPct: number, dyPct: number) => {
    setHistory((prev) => ({
      past: [...prev.past.slice(-25), slides],
      future: [],
    }));
    nudgeBentangGimbalImage(dxPct, dyPct);
    stopBentangContinuousImageMove();
    bentangImgMoveIntervalRef.current = window.setInterval(() => {
      nudgeBentangGimbalImage(dxPct, dyPct);
    }, 55);
  };

  const rotateBentangGimbalImageRight = (degrees: 20 | 45) => {
    if (!bentangGimbalState) return;
    const targetId = bentangGimbalState.elementId;
    const nextEls = (currentSlide.visualElements || []).map((ve) =>
      ve.id === targetId
        ? { ...ve, rotation: (ve.rotation || 0) + degrees }
        : ve
    );
    updateCurrentSlide({ visualElements: nextEls });
    showNotice(`Gambar dipusingkan ${degrees}° ke kanan.`);
  };

  const scaleBentangGimbalImageStep = (deltaStep: 10 | -10) => {
    if (!bentangGimbalState) return;
    const targetId = bentangGimbalState.elementId;
    const targetVe = (currentSlide.visualElements || []).find(
      (ve) => ve.id === targetId
    );
    if (!targetVe) return;
    const curDelta = targetVe.scaleDeltaPct || 0;
    const nextDelta = Math.max(-100, Math.min(100, curDelta + deltaStep));
    if (nextDelta === curDelta) {
      showNotice(
        deltaStep > 0
          ? 'Skala pembesaran maksimum +100% telah dicapai.'
          : 'Skala pengecilan maksimum -100% telah dicapai.'
      );
      return;
    }
    const nextEls = (currentSlide.visualElements || []).map((ve) =>
      ve.id === targetId ? { ...ve, scaleDeltaPct: nextDelta } : ve
    );
    updateCurrentSlide({ visualElements: nextEls });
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
    if (!bentangGimbalState) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopBentangContinuousImageMove();
        setBentangGimbalState(null);
        return;
      }
      if (bentangGimbalState.mode === 'move-arrows') {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          nudgeBentangGimbalImage(0, -3);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          nudgeBentangGimbalImage(0, 3);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          nudgeBentangGimbalImage(-3, 0);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          nudgeBentangGimbalImage(3, 0);
        }
      } else if (bentangGimbalState.mode === 'resize-scale') {
        if (e.key === '+' || e.key === '=' || e.key === 'ArrowUp') {
          e.preventDefault();
          scaleBentangGimbalImageStep(10);
        } else if (e.key === '-' || e.key === '_' || e.key === 'ArrowDown') {
          e.preventDefault();
          scaleBentangGimbalImageStep(-10);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [bentangGimbalState, currentSlide]);

  // Render 2D Positioned Visual Elements Canvas (for both Editor and Slide Show)
  const renderVisualElementsCanvas = (
    s: BentangSlide,
    isInteractiveEditor: boolean,
    replayKey: number
  ) => {
    const els = s.visualElements || [];
    if (els.length === 0 && !s.backgroundImageUrl) return null;

    return (
      <div
        key={`ve-stage-${s.id}-${replayKey}`}
        ref={isInteractiveEditor ? bentangStageRef : undefined}
        className={`absolute inset-0 w-full h-full z-20 pointer-events-none ${
          isInteractiveEditor ? 'overflow-visible' : 'overflow-hidden'
        } select-none`}
      >
        {els.map((ve, idx) => {
          if (ve.visible === false) return null;
          const isSelected =
            isInteractiveEditor &&
            (selectedVisualElementId === ve.id ||
              selectedVisualElementIds.includes(ve.id));
          const isVeLocked = Boolean(ve.locked);

          const veAnim = getBentangAnimClassAndVars(
            resolveVisualElementAnimConfig(s, ve, idx),
            !isInteractiveEditor
          );

          // Free-Floating Auto-Sized Inline Text Element (Taip Teks from PDF Module)
          if (ve.spid === 'user-taip-teks') {
            const isEditingTaipTeks =
              isInteractiveEditor && editingTaipTeksId === ve.id;
            const resolvedFontCss = ve.fontFamily
              ? ve.fontFamily.includes(',') || ve.fontFamily.includes(' ')
                ? ve.fontFamily
                : resolvePejabatFontCss(ve.fontFamily)
              : resolvePejabatFontCss(s.fontFamily);

            if (!isInteractiveEditor) {
              return (
                <div
                  key={ve.id}
                  style={{
                    position: 'absolute',
                    left: `${ve.xPct}%`,
                    top: `${ve.yPct}%`,
                    width: 'fit-content',
                    height: 'auto',
                    zIndex: ve.zIndex ?? idx + 30,
                    backgroundColor: ve.fillColor || 'transparent',
                    transform: ve.rotation
                      ? `rotate(${ve.rotation}deg)`
                      : undefined,
                    transformOrigin: 'center center',
                  }}
                  className="pointer-events-none"
                >
                  <div
                    style={{
                      ...(veAnim.styleVars as React.CSSProperties),
                      paddingTop: '3px',
                      paddingRight: '6px',
                      paddingBottom: `${3 + (ve.paragraphSpacingPx || 0)}px`,
                      paddingLeft: `${6 + (ve.indentPx || 0)}px`,
                      whiteSpace: 'pre',
                      fontFamily: resolvedFontCss,
                      fontSize: `${ve.fontSizePt || 18}pt`,
                      fontWeight: ve.bold ? 'bold' : 'normal',
                      fontStyle: ve.italic ? 'italic' : 'normal',
                      textDecorationLine:
                        [
                          ve.underline ? 'underline' : '',
                          ve.strike ? 'line-through' : '',
                        ]
                          .filter(Boolean)
                          .join(' ') || 'none',
                      color: ve.textColor || s.fontColor || '#0A0A0A',
                      textAlign: ve.textAlign || 'left',
                      lineHeight: ve.lineHeight || 1.3,
                      letterSpacing:
                        ve.letterSpacingPx !== undefined
                          ? `${ve.letterSpacingPx}px`
                          : undefined,
                    }}
                    className={veAnim.className}
                    {...(ve.html
                      ? {
                          dangerouslySetInnerHTML: {
                            __html: sanitizeRichTextHtml(ve.html),
                          },
                        }
                      : { children: ve.text || '' })}
                  />
                </div>
              );
            }

            const startTaipTeksMoveDrag = (
              e: React.PointerEvent,
              opts?: { fromHandle?: boolean }
            ) => {
              if (isVeLocked) return;
              if (e.pointerType === 'touch' && !e.isPrimary) return;
              if (e.pointerType === 'mouse' && e.button !== 0) return;

              const fromHandle = Boolean(opts?.fromHandle);
              e.stopPropagation();
              if (fromHandle || e.pointerType !== 'touch') {
                e.preventDefault();
              }

              // Cancel any prior active pointer drag
              activeVePointerDragCancelRef.current?.();

              savedBentangSelectionRef.current = null;
              setSelectedVisualElementId(ve.id);
              setSelectedVisualElementIds([ve.id]);
              setSelectedArrowId(null);
              setActiveAnimTargetId(`ve:${ve.id}`);
              activateWritingHomeMode();
              taipTeksDragMovedRef.current = false;

              const prevBodyUserSelect = document.body.style.userSelect;
              const prevBodyWebkitSelect =
                document.body.style.getPropertyValue('-webkit-user-select');
              let selectionLocked = false;
              const lockNoTextSelect = () => {
                if (!selectionLocked) {
                  selectionLocked = true;
                  document.body.style.userSelect = 'none';
                  document.body.style.setProperty('-webkit-user-select', 'none');
                }
                try {
                  window.getSelection()?.removeAllRanges();
                } catch {
                  // ignore
                }
              };
              const unlockTextSelect = () => {
                if (!selectionLocked) return;
                selectionLocked = false;
                document.body.style.userSelect = prevBodyUserSelect;
                if (prevBodyWebkitSelect) {
                  document.body.style.setProperty(
                    '-webkit-user-select',
                    prevBodyWebkitSelect
                  );
                } else {
                  document.body.style.removeProperty('-webkit-user-select');
                }
              };

              if (fromHandle) {
                lockNoTextSelect();
              }

              const activePointerId = e.pointerId;
              const startX = e.clientX;
              const startY = e.clientY;
              const origX = ve.xPct || 0;
              const origY = ve.yPct || 0;
              const stRect = (
                bentangStageRef.current || activeSlideBoxRef.current
              )?.getBoundingClientRect();
              const stW = Math.max(1, stRect?.width || 760);
              const stH = Math.max(1, stRect?.height || 428);
              const dragThreshold = fromHandle ? 2 : 5;

              const cleanup = () => {
                unlockTextSelect();
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                window.removeEventListener('pointercancel', onCancel);
                if (activeVePointerDragCancelRef.current === cleanup) {
                  activeVePointerDragCancelRef.current = null;
                }
              };
              activeVePointerDragCancelRef.current = cleanup;

              const onMove = (ev: PointerEvent) => {
                if (ev.pointerId !== activePointerId) return;
                const rawDx = ev.clientX - startX;
                const rawDy = ev.clientY - startY;
                if (
                  !taipTeksDragMovedRef.current &&
                  Math.hypot(rawDx, rawDy) > dragThreshold
                ) {
                  taipTeksDragMovedRef.current = true;
                  lockNoTextSelect();
                }
                if (taipTeksDragMovedRef.current) {
                  const nextX = Number(
                    Math.max(
                      -40,
                      Math.min(95, origX + (rawDx / stW) * 100)
                    ).toFixed(2)
                  );
                  const nextY = Number(
                    Math.max(
                      -35,
                      Math.min(95, origY + (rawDy / stH) * 100)
                    ).toFixed(2)
                  );
                  updateVisualElementOnCurrentSlide(ve.id, {
                    xPct: nextX,
                    yPct: nextY,
                  });
                }
              };

              const onUp = (ev: PointerEvent) => {
                if (ev.pointerId !== activePointerId) return;
                cleanup();
                if (!fromHandle && !taipTeksDragMovedRef.current && !isEditingTaipTeks) {
                  savedBentangSelectionRef.current = null;
                  const now = Date.now();
                  const isDoubleTap =
                    lastTaipTeksTapRef.current.id === ve.id &&
                    now - lastTaipTeksTapRef.current.time < 380;
                  lastTaipTeksTapRef.current = { id: ve.id, time: now };
                  if (isDoubleTap) {
                    lastTaipTeksTapRef.current = { id: null, time: 0 };
                    setSelectedVisualElementId(ve.id);
                    setSelectedVisualElementIds([ve.id]);
                    setEditingTaipTeksId(ve.id);
                    activateWritingHomeMode();
                    window.requestAnimationFrame(() => {
                      const el = taipTeksEditRefs.current[ve.id];
                      el?.focus();
                    });
                  } else {
                    setSelectedVisualElementId(ve.id);
                    setSelectedVisualElementIds([ve.id]);
                    activateWritingHomeMode();
                  }
                }
              };

              const onCancel = (ev: PointerEvent) => {
                if (ev.pointerId !== activePointerId) return;
                cleanup();
              };

              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
              window.addEventListener('pointercancel', onCancel);
            };

            const enterTaipTeksEditMode = () => {
              if (isVeLocked) return;
              savedBentangSelectionRef.current = null;
              setSelectedVisualElementId(ve.id);
              setSelectedVisualElementIds([ve.id]);
              setEditingTaipTeksId(ve.id);
              activateWritingHomeMode();
              window.requestAnimationFrame(() => {
                const el = taipTeksEditRefs.current[ve.id];
                el?.focus();
              });
            };

            return (
              <div
                key={ve.id}
                data-bentang-taip-teks="true"
                data-bentang-taip-teks-id={ve.id}
                onPointerDown={(e) => {
                  if (isEditingTaipTeks) return;
                  if ((e.target as HTMLElement).closest('[data-ve-handle], button')) {
                    return;
                  }
                  startTaipTeksMoveDrag(e, { fromHandle: false });
                }}
                onDoubleClick={(e) => {
                  if ((e.target as HTMLElement).closest('[data-ve-handle], button')) {
                    return;
                  }
                  e.stopPropagation();
                  enterTaipTeksEditMode();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isEditingTaipTeks) {
                    savedBentangSelectionRef.current = null;
                  }
                  activateWritingHomeMode();
                  setSelectedVisualElementId(ve.id);
                  setSelectedVisualElementIds([ve.id]);
                }}
                style={{
                  position: 'absolute',
                  left: `${ve.xPct}%`,
                  top: `${ve.yPct}%`,
                  width: 'fit-content',
                  height: 'auto',
                  zIndex:
                    isSelected || isEditingTaipTeks
                      ? 45
                      : ve.zIndex ?? idx + 30,
                  backgroundColor: ve.fillColor || 'transparent',
                  border: isEditingTaipTeks
                    ? '1.5px solid #FA5500'
                    : isSelected
                    ? '1.5px dashed #FA5500'
                    : 'none',
                  borderRadius: isSelected || isEditingTaipTeks ? '4px' : undefined,
                  transform: ve.rotation
                    ? `rotate(${ve.rotation}deg)`
                    : undefined,
                  touchAction: isEditingTaipTeks ? 'auto' : 'none',
                  userSelect: isEditingTaipTeks ? 'text' : 'none',
                  WebkitUserSelect: isEditingTaipTeks ? 'text' : 'none',
                }}
                className={`pointer-events-auto flex flex-col ${
                  isEditingTaipTeks ? 'cursor-text' : 'cursor-move'
                }`}
              >
                {/* Live Resize Dimension Preview Badge on Taip Teks */}
                {liveVeResizeBadge && liveVeResizeBadge.id === ve.id && (
                  <div
                    data-ve-handle="live-resize-badge"
                    style={{
                      transform: ve.rotation
                        ? `rotate(${-ve.rotation}deg)`
                        : undefined,
                    }}
                    className={`absolute ${
                      liveVeResizeBadge.dir === 'se'
                        ? '-bottom-9 right-0'
                        : liveVeResizeBadge.dir === 'sw'
                        ? '-bottom-9 left-0'
                        : '-top-14 left-0'
                    } bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]`}
                  >
                    {liveVeResizeBadge.w} × {liveVeResizeBadge.h} px
                  </div>
                )}

                {/* 4 Corner Handles + Reachable Free-Rotate Handle on Selected Taip Teks */}
                {isSelected && !isEditingTaipTeks && !isVeLocked && (
                  <>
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
                        data-ve-handle={`taip-resize-${h.dir}`}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const boxEl = (e.currentTarget as HTMLElement).closest(
                            '[data-bentang-taip-teks="true"]'
                          ) as HTMLElement | null;
                          const rect = boxEl?.getBoundingClientRect();
                          const startX = e.clientX;
                          const startY = e.clientY;
                          const origFontPt = ve.fontSizePt || 18;
                          const baseW = Math.max(24, rect?.width || 120);
                          const baseH = Math.max(20, rect?.height || 36);
                          const diagBase = Math.max(40, Math.hypot(baseW, baseH));
                          setLiveVeResizeBadge({
                            id: ve.id,
                            w: Math.round(baseW),
                            h: Math.round(baseH),
                            dir: h.dir,
                          });
                          const onMove = (ev: PointerEvent) => {
                            const proj =
                              ((ev.clientX - startX) * h.sx +
                                (ev.clientY - startY) * h.sy) /
                              1.4;
                            const ratio = Math.max(
                              0.35,
                              Math.min(4.5, 1 + proj / diagBase)
                            );
                            const nextPt = Math.max(
                              8,
                              Math.min(120, Math.round(origFontPt * ratio))
                            );
                            updateVisualElementOnCurrentSlide(ve.id, {
                              fontSizePt: nextPt,
                            });
                            const liveR = boxEl?.getBoundingClientRect();
                            if (liveR) {
                              const pw = Math.round(liveR.width);
                              const ph = Math.round(liveR.height);
                              setLiveVeResizeBadge((prev) =>
                                prev &&
                                prev.id === ve.id &&
                                prev.w === pw &&
                                prev.h === ph &&
                                prev.dir === h.dir
                                  ? prev
                                  : { id: ve.id, w: pw, h: ph, dir: h.dir }
                              );
                            }
                          };
                          const onUp = () => {
                            window.removeEventListener('pointermove', onMove);
                            window.removeEventListener('pointerup', onUp);
                            window.removeEventListener('pointercancel', onUp);
                            setLiveVeResizeBadge(null);
                          };
                          window.addEventListener('pointermove', onMove);
                          window.addEventListener('pointerup', onUp);
                          window.addEventListener('pointercancel', onUp);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ cursor: h.cursor }}
                        className={`absolute ${h.cls} w-3 h-3 bg-white border-2 border-[#FA5500] rounded-sm z-50 pointer-events-auto touch-none hover:bg-[#FA5500]`}
                      />
                    ))}
                  </>
                )}

                {/* Floating Mini Control Bar (Matching PDF Module Taip Teks — Seret Works on Touch + While Keyboard Open) */}
                {(isSelected || isEditingTaipTeks) && (
                  <div
                    data-ve-handle="taip-action-bar"
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('button')) return;
                      startTaipTeksMoveDrag(e, { fromHandle: true });
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      touchAction: 'none',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                    }}
                    className={`absolute ${
                      (ve.yPct ?? 0) < 10 ? '-bottom-10' : '-top-10'
                    } left-0 flex items-center gap-1 bg-[#0f1c30] text-white px-1.5 py-1 rounded-lg shadow-md cursor-move z-50 whitespace-nowrap select-none touch-none`}
                  >
                    <div
                      role="button"
                      tabIndex={-1}
                      data-ve-handle="taip-drag-btn"
                      onPointerDown={(e) =>
                        startTaipTeksMoveDrag(e, { fromHandle: true })
                      }
                      onClick={(e) => e.stopPropagation()}
                      title="Seret untuk alih kedudukan kotak teks"
                      style={{
                        touchAction: 'none',
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
                      }}
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FA5500] hover:bg-[#C93F00] text-white text-[10px] font-bold cursor-grab active:cursor-grabbing select-none touch-none"
                    >
                      <Move className="w-3 h-3 shrink-0" />
                      <span>Seret</span>
                    </div>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isEditingTaipTeks) {
                          taipTeksEditRefs.current[ve.id]?.blur();
                          setEditingTaipTeksId(null);
                        } else {
                          enterTaipTeksEditMode();
                        }
                      }}
                      title={isEditingTaipTeks ? 'Selesai Sunting Teks' : 'Sunting Teks'}
                      className="px-1.5 py-0.5 text-[10px] font-bold bg-white/15 hover:bg-white/25 rounded cursor-pointer flex items-center gap-0.5"
                    >
                      {isEditingTaipTeks ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>OK</span>
                        </>
                      ) : (
                        <>
                          <Pencil className="w-2.5 h-2.5" />
                          <span>Sunting</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateVisualElementOnCurrentSlide(ve.id, {
                          fillColor:
                            !ve.fillColor || ve.fillColor === 'transparent'
                              ? 'rgba(255,255,255,0.92)'
                              : 'transparent',
                        });
                      }}
                      title="Tukar Latar Telus / Putih"
                      className="px-1.5 py-0.5 text-[10px] font-bold bg-white/15 hover:bg-white/25 rounded cursor-pointer"
                    >
                      {!ve.fillColor || ve.fillColor === 'transparent'
                        ? 'Telus'
                        : 'Latar'}
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const boxEl = (e.currentTarget as HTMLElement).closest(
                          '[data-bentang-taip-teks="true"]'
                        ) as HTMLElement | null;
                        const rect = boxEl?.getBoundingClientRect();
                        const cx = rect ? rect.left + rect.width / 2 : e.clientX;
                        const cy = rect ? rect.top + rect.height / 2 : e.clientY;
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startAngle =
                          (Math.atan2(startY - cy, startX - cx) * 180) / Math.PI;
                        const origRot = ve.rotation || 0;
                        let movedFar = false;
                        const onMove = (ev: PointerEvent) => {
                          if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 3) {
                            movedFar = true;
                            const curAngle =
                              (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) /
                              Math.PI;
                            const nextRot = Math.round(
                              (((origRot + (curAngle - startAngle)) % 360) + 360) %
                                360
                            );
                            updateVisualElementOnCurrentSlide(ve.id, {
                              rotation: nextRot,
                            });
                          }
                        };
                        const onUp = () => {
                          window.removeEventListener('pointermove', onMove);
                          window.removeEventListener('pointerup', onUp);
                          window.removeEventListener('pointercancel', onUp);
                          if (!movedFar) {
                            updateVisualElementOnCurrentSlide(ve.id, {
                              rotation: ((origRot + 15) % 360 + 360) % 360,
                            });
                          }
                        };
                        window.addEventListener('pointermove', onMove);
                        window.addEventListener('pointerup', onUp);
                        window.addEventListener('pointercancel', onUp);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      title="Seret untuk putar bebas atau ketik untuk pusing 15°"
                      className="p-1 hover:bg-white/20 rounded cursor-grab active:cursor-grabbing touch-none"
                    >
                      <RotateCw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        const copyVe: BentangVisualElement = {
                          ...ve,
                          id: `taip-teks-${Date.now()}-${Math.random()
                            .toString(36)
                            .slice(2, 6)}`,
                          xPct: Math.min(85, (ve.xPct || 30) + 4),
                          yPct: Math.min(85, (ve.yPct || 40) + 4),
                        };
                        updateCurrentSlide({
                          visualElements: [
                            ...(currentSlide.visualElements || []),
                            copyVe,
                          ],
                        });
                        setSelectedVisualElementId(copyVe.id);
                        setSelectedVisualElementIds([copyVe.id]);
                      }}
                      title="Salin"
                      className="p-1 hover:bg-white/20 rounded cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        updateCurrentSlide({
                          visualElements: (
                            currentSlide.visualElements || []
                          ).filter((item) => item.id !== ve.id),
                        });
                        setSelectedVisualElementId(null);
                        setSelectedVisualElementIds([]);
                        setEditingTaipTeksId(null);
                      }}
                      title="Padam"
                      className="p-1 hover:bg-rose-600 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {isEditingTaipTeks ? (
                  <div
                    ref={(el) => {
                      taipTeksEditRefs.current[ve.id] = el;
                      if (el && document.activeElement !== el) {
                        const targetHtml = ve.html
                          ? sanitizeRichTextHtml(ve.html)
                          : plainTextToRichHtml(ve.text || '');
                        if (el.innerHTML !== targetHtml) {
                          el.innerHTML = targetHtml;
                        }
                      }
                    }}
                    data-taip-teks-id={ve.id}
                    contentEditable
                    suppressContentEditableWarning
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedVisualElementId(ve.id);
                    }}
                    onFocus={() => {
                      setSelectedVisualElementId(ve.id);
                      setEditingTaipTeksId(ve.id);
                      activateWritingHomeMode();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                        e.preventDefault();
                        handleBentangIndentStep(
                          e.shiftKey ? -DEFAULT_INDENT_STEP_PX : DEFAULT_INDENT_STEP_PX
                        );
                      }
                    }}
                    onInput={(e) => {
                      const val = (e.currentTarget.innerText || '')
                        .replace(/\u200B/g, '')
                        .replace(/\r\n/g, '\n');
                      const nextHtml = e.currentTarget.innerHTML;
                      updateVisualElementOnCurrentSlide(ve.id, {
                        text: val,
                        html: nextHtml,
                      });
                    }}
                    onBlur={() => {
                      setEditingTaipTeksId((prev) =>
                        prev === ve.id ? null : prev
                      );
                    }}
                    style={{
                      width: 'fit-content',
                      minWidth: '1ch',
                      height: 'auto',
                      whiteSpace: 'pre',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      paddingTop: '3px',
                      paddingRight: '6px',
                      paddingBottom: `${3 + (ve.paragraphSpacingPx || 0)}px`,
                      paddingLeft: `${6 + (ve.indentPx || 0)}px`,
                      fontFamily: resolvedFontCss,
                      fontSize: `${ve.fontSizePt || 18}pt`,
                      fontWeight: ve.bold ? 'bold' : 'normal',
                      fontStyle: ve.italic ? 'italic' : 'normal',
                      textDecorationLine:
                        [
                          ve.underline ? 'underline' : '',
                          ve.strike ? 'line-through' : '',
                        ]
                          .filter(Boolean)
                          .join(' ') || 'none',
                      color: ve.textColor || s.fontColor || '#0A0A0A',
                      textAlign: ve.textAlign || 'left',
                      lineHeight: ve.lineHeight || 1.3,
                      letterSpacing:
                        ve.letterSpacingPx !== undefined
                          ? `${ve.letterSpacingPx}px`
                          : undefined,
                      userSelect: 'text',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      ...(veAnim.styleVars as React.CSSProperties),
                      width: 'fit-content',
                      minWidth: '1ch',
                      height: 'auto',
                      whiteSpace: 'pre',
                      paddingTop: '3px',
                      paddingRight: '6px',
                      paddingBottom: `${3 + (ve.paragraphSpacingPx || 0)}px`,
                      paddingLeft: `${6 + (ve.indentPx || 0)}px`,
                      fontFamily: resolvedFontCss,
                      fontSize: `${ve.fontSizePt || 18}pt`,
                      fontWeight: ve.bold ? 'bold' : 'normal',
                      fontStyle: ve.italic ? 'italic' : 'normal',
                      textDecorationLine:
                        [
                          ve.underline ? 'underline' : '',
                          ve.strike ? 'line-through' : '',
                        ]
                          .filter(Boolean)
                          .join(' ') || 'none',
                      color: ve.textColor || s.fontColor || '#0A0A0A',
                      textAlign: ve.textAlign || 'left',
                      lineHeight: ve.lineHeight || 1.3,
                      letterSpacing:
                        ve.letterSpacingPx !== undefined
                          ? `${ve.letterSpacingPx}px`
                          : undefined,
                      userSelect: 'none',
                    }}
                    className={veAnim.className}
                    {...(ve.html
                      ? {
                          dangerouslySetInnerHTML: {
                            __html: sanitizeRichTextHtml(ve.html),
                          },
                        }
                      : { children: ve.text || 'Taip teks...' })}
                  />
                )}
              </div>
            );
          }

          if (ve.kind === 'textart' && !isInteractiveEditor) {
            return (
              <div
                key={ve.id}
                data-textart-id={ve.id}
                style={{
                  left: `${ve.xPct}%`,
                  top: `${ve.yPct}%`,
                  width: `${ve.wPct}%`,
                  height: `${ve.hPct}%`,
                  zIndex: ve.zIndex ?? idx + 20,
                  transform: ve.rotation
                    ? `rotate(${ve.rotation}deg)`
                    : undefined,
                  transformOrigin: 'center center',
                }}
                className="absolute pointer-events-none"
              >
                <div
                  style={veAnim.styleVars as React.CSSProperties}
                  className={`w-full h-full ${veAnim.className}`}
                >
                  <TextArtSvg
                    presetId={ve.textArtPresetId || 'r1c1'}
                    text={ve.text || 'Tajuk Anda'}
                    fillColor={ve.fillColor}
                    strokeColor={ve.borderColor}
                    strokeWidth={ve.borderWidth}
                    opacityPct={
                      ve.opacity !== undefined
                        ? Math.round((1 - ve.opacity) * 100)
                        : 0
                    }
                    className="w-full h-full"
                  />
                </div>
              </div>
            );
          }

          const animClass = veAnim.className;

          const shapeRadiusClass =
            ve.shapeType === 'ellipse'
              ? 'rounded-full'
              : ve.shapeType === 'roundRect'
              ? 'rounded-xl'
              : '';

          const scaleFactor = Math.max(
            0.05,
            (100 + (ve.scaleDeltaPct || 0)) / 100
          );
          const transformParts: string[] = [];
          if (ve.rotation) transformParts.push(`rotate(${ve.rotation}deg)`);
          if (ve.scaleDeltaPct) transformParts.push(`scale(${scaleFactor})`);

          const outerStyle: React.CSSProperties = {
            left: `${ve.xPct}%`,
            top: `${ve.yPct}%`,
            width: `${ve.wPct}%`,
            height: `${ve.hPct}%`,
            zIndex: ve.zIndex ?? idx + 10,
            transformOrigin: 'center center',
            transform:
              transformParts.length > 0 ? transformParts.join(' ') : undefined,
            opacity: ve.opacity !== undefined ? ve.opacity : 1,
          };

          const isVectorSvgShape =
            ve.kind === 'shape' &&
            !ve.imageDataUrl &&
            Boolean(ve.customSvgPath || ve.shapePresetId || ve.shapeType);

          const resolvedVectorShapeDef = ve.shapePresetId
            ? SHAPE_ITEMS.find((si) => si.id === ve.shapePresetId)
            : undefined;

          const innerStyle: React.CSSProperties =
            isVectorSvgShape || ve.kind === 'textart'
              ? {
                  color: ve.textColor || s.fontColor || undefined,
                  ...(veAnim.styleVars as React.CSSProperties),
                }
              : {
                  backgroundColor: ve.fillColor || undefined,
                  backgroundImage: ve.fillGradient || undefined,
                  borderColor: ve.borderColor || undefined,
                  borderWidth: ve.borderWidth ? `${ve.borderWidth}px` : undefined,
                  borderStyle: ve.borderWidth
                    ? ve.borderDash || 'solid'
                    : undefined,
                  borderRadius:
                    ve.borderRadiusPx !== undefined
                      ? `${ve.borderRadiusPx}px`
                      : undefined,
                  color: ve.textColor || s.fontColor || undefined,
                  ...(veAnim.styleVars as React.CSSProperties),
                };

          const isTextArt = ve.kind === 'textart';
          const isGeneralTextBox =
            ve.kind === 'textbox' && ve.spid !== 'user-taip-teks';
          const isTextOrArtVe = isTextArt || isGeneralTextBox;
          const isEditingThisTextArt =
            isInteractiveEditor && isTextArt && editingTextArtId === ve.id;
          const isEditingThisTextBox =
            isInteractiveEditor && isGeneralTextBox && editingVeTextBoxId === ve.id;

          const enterTextOrArtEditMode = () => {
            if (!isInteractiveEditor || isVeLocked) return;
            setSelectedVisualElementId(ve.id);
            setSelectedVisualElementIds([ve.id]);
            if (isTextArt) {
              setEditingTextArtId(ve.id);
            } else if (isGeneralTextBox) {
              setEditingVeTextBoxId(ve.id);
              window.requestAnimationFrame(() => {
                veTextBoxEditRefs.current[ve.id]?.focus();
              });
            }
          };

          const startUnifiedTextHandleDrag = (e: React.PointerEvent) => {
            if (!isInteractiveEditor || isVeLocked) return;
            if (e.pointerType === 'touch' && !e.isPrimary) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();

            activeVePointerDragCancelRef.current?.();
            setSelectedVisualElementId(ve.id);
            if (!selectedVisualElementIds.includes(ve.id)) {
              setSelectedVisualElementIds([ve.id]);
            }
            setSelectedArrowId(null);
            setActiveAnimTargetId(`ve:${ve.id}`);

            const prevBodyUserSelect = document.body.style.userSelect;
            const prevBodyWebkitSelect =
              document.body.style.getPropertyValue('-webkit-user-select');
            document.body.style.userSelect = 'none';
            document.body.style.setProperty('-webkit-user-select', 'none');
            try {
              window.getSelection()?.removeAllRanges();
            } catch {
              // ignore
            }

            const activePointerId = e.pointerId;
            const startX = e.clientX;
            const startY = e.clientY;
            const origX = ve.xPct ?? 0;
            const origY = ve.yPct ?? 0;
            const stRect = (
              bentangStageRef.current || activeSlideBoxRef.current
            )?.getBoundingClientRect();
            const stW = Math.max(1, stRect?.width || 760);
            const stH = Math.max(1, stRect?.height || 428);
            const minXPct = Math.min(-25, -((ve.wPct ?? 30) - 8));
            const minYPct = Math.min(-25, -((ve.hPct ?? 30) - 8));
            let movedHandle = false;

            const cleanupHandleDrag = () => {
              document.body.style.userSelect = prevBodyUserSelect;
              if (prevBodyWebkitSelect) {
                document.body.style.setProperty(
                  '-webkit-user-select',
                  prevBodyWebkitSelect
                );
              } else {
                document.body.style.removeProperty('-webkit-user-select');
              }
              window.removeEventListener('pointermove', onHandleMove);
              window.removeEventListener('pointerup', onHandleUp);
              window.removeEventListener('pointercancel', onHandleUp);
              if (activeVePointerDragCancelRef.current === cleanupHandleDrag) {
                activeVePointerDragCancelRef.current = null;
              }
            };
            activeVePointerDragCancelRef.current = cleanupHandleDrag;

            const onHandleMove = (ev: PointerEvent) => {
              if (ev.pointerId !== activePointerId) return;
              const rawDx = ev.clientX - startX;
              const rawDy = ev.clientY - startY;
              if (!movedHandle && Math.hypot(rawDx, rawDy) > 2) {
                movedHandle = true;
              }
              if (!movedHandle) return;
              try {
                window.getSelection()?.removeAllRanges();
              } catch {
                // ignore
              }
              const nextX = Number(
                Math.max(minXPct, Math.min(92, origX + (rawDx / stW) * 100)).toFixed(2)
              );
              const nextY = Number(
                Math.max(minYPct, Math.min(92, origY + (rawDy / stH) * 100)).toFixed(2)
              );
              updateVisualElementOnCurrentSlide(ve.id, {
                xPct: nextX,
                yPct: nextY,
              });
            };

            const onHandleUp = (ev: PointerEvent) => {
              if (ev.pointerId !== activePointerId) return;
              cleanupHandleDrag();
            };

            window.addEventListener('pointermove', onHandleMove);
            window.addEventListener('pointerup', onHandleUp);
            window.addEventListener('pointercancel', onHandleUp);
          };

          const multiSelIndex = selectedVisualElementIds.indexOf(ve.id);
          const showMultiBadge =
            isInteractiveEditor &&
            !isVeLocked &&
            multiSelIndex >= 0 &&
            (isMultiSelectMode || selectedVisualElementIds.length >= 2);

          return (
            <div
              key={ve.id}
              data-bentang-ve="true"
              data-bentang-ve-id={ve.id}
              data-textart-box={isTextArt ? 'true' : undefined}
              data-textart-id={isTextArt ? ve.id : undefined}
              onContextMenu={(e) => {
                if (!isInteractiveEditor) return;
                e.preventDefault();
                e.stopPropagation();
                handleSelectVisualElement(ve.id, false);
                setFormatBentukTargetId(ve.id);
              }}
              onPointerDown={(e) => {
                if (!isInteractiveEditor || isVeLocked) return;
                if (e.pointerType === 'touch' && !e.isPrimary) return;
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                const tgt = e.target as HTMLElement | null;
                if (tgt?.closest('[data-ve-handle], input, textarea, button')) {
                  return;
                }
                if (isEditingThisTextBox && tgt?.closest('[contenteditable="true"]')) {
                  e.stopPropagation();
                  return;
                }
                e.stopPropagation();
                if (e.pointerType !== 'touch') {
                  e.preventDefault();
                }

                // Cancel any prior active pointer drag/hold timer
                activeVePointerDragCancelRef.current?.();
                const clearLongPress = () => {
                  if (formatBentukHoldTimerRef.current !== null) {
                    window.clearTimeout(formatBentukHoldTimerRef.current);
                    formatBentukHoldTimerRef.current = null;
                  }
                  formatBentukHoldStartRef.current = null;
                };
                clearLongPress();

                const baseEls = currentSlideRef.current.visualElements || [];
                const isMultiGesture = e.shiftKey || isMultiSelectMode;
                const wasAlreadySelected = selectedVisualElementIds.includes(ve.id);

                let nextSelectedIds: string[];
                let deferToggleOffOnTap = false;
                let deferNarrowToSingleOnTap = false;

                if (isMultiGesture) {
                  if (wasAlreadySelected) {
                    // Keep selected during drag; if user just taps without dragging, toggle OFF on pointerup
                    nextSelectedIds = selectedVisualElementIds;
                    deferToggleOffOnTap = true;
                  } else {
                    nextSelectedIds = [...selectedVisualElementIds, ve.id];
                    setSelectedVisualElementIds(nextSelectedIds);
                    setSelectedVisualElementId(ve.id);
                  }
                } else {
                  const groupSiblings = ve.groupId
                    ? baseEls
                        .filter((item) => item.groupId === ve.groupId)
                        .map((item) => item.id)
                    : [ve.id];
                  if (wasAlreadySelected && selectedVisualElementIds.length >= 2) {
                    // Allow dragging a multi-selected group together; tap without drag narrows to single
                    nextSelectedIds = selectedVisualElementIds;
                    deferNarrowToSingleOnTap = true;
                  } else {
                    nextSelectedIds = groupSiblings;
                    setSelectedVisualElementIds(groupSiblings);
                    setSelectedVisualElementId(ve.id);
                  }
                }
                setSelectedArrowId(null);
                setActiveAnimTargetId(`ve:${ve.id}`);
                activatePhotoFocusMode();

                const activePointerId = e.pointerId;
                const startX = e.clientX;
                const startY = e.clientY;

                let workingEls = baseEls;
                let dragIds = nextSelectedIds.includes(ve.id)
                  ? nextSelectedIds
                  : [ve.id];

                if (e.pointerType !== 'touch' && (e.ctrlKey || e.metaKey)) {
                  const maxZ = baseEls.reduce(
                    (m, item) => Math.max(m, item.zIndex ?? 10),
                    12
                  );
                  const clones = baseEls
                    .filter((item) => dragIds.includes(item.id))
                    .map((item, cIdx) => ({
                      ...item,
                      id: `ve-cdrag-${Date.now()}-${cIdx}-${Math.random().toString(36).slice(2, 5)}`,
                      zIndex: maxZ + 1 + cIdx,
                    }));
                  workingEls = [...baseEls, ...clones];
                  dragIds = clones.map((c) => c.id);
                  updateCurrentSlide({ visualElements: workingEls });
                  setSelectedVisualElementIds(dragIds);
                  setSelectedVisualElementId(dragIds[0] || null);
                  showNotice('Duplikat pantas objek (Ctrl+Seret).');
                }

                const origMap = new Map(
                  workingEls
                    .filter((item) => dragIds.includes(item.id))
                    .map((item) => [
                      item.id,
                      { xPct: item.xPct ?? 0, yPct: item.yPct ?? 0 },
                    ])
                );
                const stRect = (
                  bentangStageRef.current || activeSlideBoxRef.current
                )?.getBoundingClientRect();
                const stW = Math.max(1, stRect?.width || 760);
                const stH = Math.max(1, stRect?.height || 428);
                let moved = false;
                let longPressOpened = false;

                const cleanupListeners = () => {
                  clearLongPress();
                  window.removeEventListener('pointermove', onMove);
                  window.removeEventListener('pointerup', onUp);
                  window.removeEventListener('pointercancel', onCancel);
                  if (activeVePointerDragCancelRef.current === cleanupListeners) {
                    activeVePointerDragCancelRef.current = null;
                  }
                };
                activeVePointerDragCancelRef.current = cleanupListeners;

                // 1-second long press on touch opens Format Bentuk (cancelled immediately if finger moves > 5px)
                if (e.pointerType === 'touch' && !isMultiGesture) {
                  formatBentukHoldStartRef.current = { x: startX, y: startY };
                  formatBentukHoldTimerRef.current = window.setTimeout(() => {
                    longPressOpened = true;
                    cleanupListeners();
                    setFormatBentukTargetId(ve.id);
                  }, 1000);
                }

                const onMove = (ev: PointerEvent) => {
                  if (ev.pointerId !== activePointerId || longPressOpened) return;
                  let rawDx = ev.clientX - startX;
                  let rawDy = ev.clientY - startY;
                  const dist = Math.hypot(rawDx, rawDy);
                  if (dist > 5) {
                    clearLongPress();
                    moved = true;
                  }
                  if (!moved) return;
                  if (ev.shiftKey) {
                    if (Math.abs(rawDx) >= Math.abs(rawDy)) {
                      rawDy = 0;
                    } else {
                      rawDx = 0;
                    }
                  }
                  const dXPct = (rawDx / stW) * 100;
                  const dYPct = (rawDy / stH) * 100;
                  const minXPct = Math.min(-25, -((ve.wPct ?? 30) - 8));
                  const minYPct = Math.min(-25, -((ve.hPct ?? 30) - 8));
                  const nextEls = workingEls.map((item) => {
                    const orig = origMap.get(item.id);
                    if (!orig) return item;
                    return {
                      ...item,
                      xPct: Number(
                        Math.max(
                          dragIds.length > 1 ? -25 : minXPct,
                          Math.min(92, orig.xPct + dXPct)
                        ).toFixed(2)
                      ),
                      yPct: Number(
                        Math.max(
                          dragIds.length > 1 ? -25 : minYPct,
                          Math.min(92, orig.yPct + dYPct)
                        ).toFixed(2)
                      ),
                    };
                  });
                  updateCurrentSlide({ visualElements: nextEls });
                };

                const onUp = (ev: PointerEvent) => {
                  if (ev.pointerId !== activePointerId) return;
                  cleanupListeners();
                  if (!moved && !longPressOpened) {
                    if (deferToggleOffOnTap) {
                      setSelectedVisualElementIds((prev) => {
                        const next = prev.filter((id) => id !== ve.id);
                        setSelectedVisualElementId(next[next.length - 1] || null);
                        return next;
                      });
                    } else if (deferNarrowToSingleOnTap) {
                      const groupSiblings = ve.groupId
                        ? (currentSlideRef.current.visualElements || [])
                            .filter((item) => item.groupId === ve.groupId)
                            .map((item) => item.id)
                        : [ve.id];
                      setSelectedVisualElementIds(groupSiblings);
                      setSelectedVisualElementId(ve.id);
                    } else if (isTextOrArtVe && !isMultiGesture) {
                      const now = Date.now();
                      const isDoubleTap =
                        lastVeTapRef.current.id === ve.id &&
                        now - lastVeTapRef.current.time < 380;
                      lastVeTapRef.current = { id: ve.id, time: now };
                      if (isDoubleTap) {
                        lastVeTapRef.current = { id: null, time: 0 };
                        enterTextOrArtEditMode();
                      }
                    }
                  }
                };

                const onCancel = (ev: PointerEvent) => {
                  if (ev.pointerId !== activePointerId) return;
                  cleanupListeners();
                };

                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
                window.addEventListener('pointercancel', onCancel);
              }}
              onDoubleClick={(e) => {
                if (!isInteractiveEditor || isVeLocked || !isTextOrArtVe) return;
                if ((e.target as HTMLElement).closest('[data-ve-handle], button, input')) {
                  return;
                }
                e.stopPropagation();
                enterTextOrArtEditMode();
              }}
              onClick={(e) => {
                if (!isInteractiveEditor || isVeLocked) return;
                e.stopPropagation();
              }}
              style={{
                ...outerStyle,
                touchAction: isEditingThisTextBox ? 'auto' : 'none',
                userSelect: isEditingThisTextBox ? 'text' : 'none',
                WebkitUserSelect: isEditingThisTextBox ? 'text' : 'none',
              }}
              className={`absolute overflow-visible ${
                isEditingThisTextBox ? '' : 'touch-none select-none'
              } ${shapeRadiusClass} ${
                isVeLocked
                  ? 'pointer-events-none'
                  : isInteractiveEditor
                  ? isEditingThisTextBox
                    ? 'pointer-events-auto cursor-text'
                    : 'pointer-events-auto cursor-move'
                  : 'pointer-events-none'
              } ${
                !isVeLocked && isSelected
                  ? 'ring-2 ring-[#FA5500] shadow-lg'
                  : isInteractiveEditor && !isVeLocked
                  ? 'hover:ring-1 hover:ring-[#FA5500]/60'
                  : ''
              }`}
            >
              {/* Multi-Select Numbered Order Badge (1, 2, 3...) */}
              {showMultiBadge && (
                <div
                  style={{
                    transform: ve.rotation
                      ? `rotate(${-ve.rotation}deg)`
                      : undefined,
                  }}
                  className="absolute -top-3 -left-3 z-[65] w-6 h-6 rounded-full bg-[#FA5500] text-white border-2 border-white shadow-[0_3px_10px_rgba(250,85,0,0.45)] text-[11px] font-black flex items-center justify-center pointer-events-none select-none"
                >
                  {multiSelIndex + 1}
                </div>
              )}

              <div
                style={innerStyle}
                className={`w-full h-full relative overflow-hidden flex flex-col ${
                  ve.verticalAlign === 'middle' || isVectorSvgShape
                    ? ve.verticalAlign === 'top'
                      ? 'justify-start'
                      : ve.verticalAlign === 'bottom'
                      ? 'justify-end'
                      : 'justify-center'
                    : ve.verticalAlign === 'bottom'
                    ? 'justify-end'
                    : ve.imageDataUrl && !ve.text && !ve.html
                    ? 'justify-center'
                    : 'justify-start'
                } ${shapeRadiusClass} ${animClass}`}
              >
                {isVectorSvgShape && (() => {
                  const svgFill =
                    ve.fillColor === 'transparent'
                      ? 'none'
                      : ve.fillColor || '#FA5500';
                  const hasStroke = (ve.borderWidth ?? 2) > 0;
                  const svgStroke = hasStroke
                    ? ve.borderColor || '#040D54'
                    : 'none';
                  const svgStrokeW = ve.borderWidth ?? 2;
                  const svgDash =
                    ve.borderDash === 'dashed'
                      ? '8 5'
                      : ve.borderDash === 'dotted'
                      ? '2 4'
                      : undefined;
                  return (
                    <div className="absolute inset-0 w-full h-full pointer-events-none">
                      {ve.customSvgPath ? (
                        <svg
                          viewBox="0 0 100 100"
                          preserveAspectRatio={ve.lockAspectRatio ? 'xMidYMid meet' : 'none'}
                          className="w-full h-full"
                        >
                          <path
                            d={ve.customSvgPath}
                            fillRule={ve.fillRule || 'evenodd'}
                            fill={svgFill}
                            stroke={svgStroke}
                            strokeWidth={svgStrokeW}
                            strokeDasharray={svgDash}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      ) : resolvedVectorShapeDef ? (
                        <svg
                          viewBox="0 0 48 48"
                          preserveAspectRatio={ve.lockAspectRatio ? 'xMidYMid meet' : 'none'}
                          className="w-full h-full"
                        >
                          {resolvedVectorShapeDef.primitives.map((prim, pIdx) =>
                            renderPrimitiveNode(
                              prim,
                              pIdx,
                              svgFill,
                              svgStroke,
                              svgStrokeW
                            )
                          )}
                        </svg>
                      ) : (
                        <svg
                          viewBox="0 0 100 100"
                          preserveAspectRatio={ve.lockAspectRatio ? 'xMidYMid meet' : 'none'}
                          className="w-full h-full"
                        >
                          {ve.shapeType === 'ellipse' ? (
                            <ellipse
                              cx="50"
                              cy="50"
                              rx="47"
                              ry="47"
                              fill={svgFill}
                              stroke={svgStroke}
                              strokeWidth={svgStrokeW}
                              strokeDasharray={svgDash}
                              vectorEffect="non-scaling-stroke"
                            />
                          ) : ve.shapeType === 'line' ? (
                            <line
                              x1="2"
                              y1="50"
                              x2="98"
                              y2="50"
                              stroke={
                                ve.borderColor ||
                                (ve.fillColor !== 'transparent'
                                  ? ve.fillColor
                                  : undefined) ||
                                '#0F172A'
                              }
                              strokeWidth={Math.max(1.5, svgStrokeW)}
                              strokeLinecap="round"
                              strokeDasharray={svgDash}
                              vectorEffect="non-scaling-stroke"
                            />
                          ) : ve.shapeType === 'arrow' ? (
                            <polygon
                              points="2,34 62,34 62,12 98,50 62,88 62,66 2,66"
                              fill={svgFill}
                              stroke={svgStroke}
                              strokeWidth={svgStrokeW}
                              strokeLinejoin="round"
                              vectorEffect="non-scaling-stroke"
                            />
                          ) : ve.shapeType === 'diamond' ? (
                            <polygon
                              points="50,4 96,50 50,96 4,50"
                              fill={svgFill}
                              stroke={svgStroke}
                              strokeWidth={svgStrokeW}
                              strokeLinejoin="round"
                              vectorEffect="non-scaling-stroke"
                            />
                          ) : ve.shapeType === 'banner' ? (
                            <polygon
                              points="2,10 98,10 88,50 98,90 2,90 12,50"
                              fill={svgFill}
                              stroke={svgStroke}
                              strokeWidth={svgStrokeW}
                              strokeLinejoin="round"
                              vectorEffect="non-scaling-stroke"
                            />
                          ) : ve.shapeType === 'callout' ? (
                            <path
                              d="M10,6 H90 A6,6 0 0 1 96,12 V68 A6,6 0 0 1 90,74 H36 L20,94 L24,74 H10 A6,6 0 0 1 4,68 V12 A6,6 0 0 1 10,6 Z"
                              fill={svgFill}
                              stroke={svgStroke}
                              strokeWidth={svgStrokeW}
                              strokeLinejoin="round"
                              vectorEffect="non-scaling-stroke"
                            />
                          ) : (
                            <rect
                              x={hasStroke ? 3 : 0}
                              y={hasStroke ? 3 : 0}
                              width={hasStroke ? 94 : 100}
                              height={hasStroke ? 94 : 100}
                              rx={
                                ve.borderRadiusPx !== undefined
                                  ? ve.borderRadiusPx
                                  : ve.shapeType === 'roundRect'
                                  ? 14
                                  : 0
                              }
                              fill={svgFill}
                              stroke={svgStroke}
                              strokeWidth={svgStrokeW}
                              strokeDasharray={svgDash}
                              vectorEffect="non-scaling-stroke"
                            />
                          )}
                        </svg>
                      )}
                    </div>
                  );
                })()}

                {ve.imageDataUrl &&
                  (!isInteractiveEditor &&
                  ve.hyperlinkUrl &&
                  isSafeTandaHref(ve.hyperlinkUrl) ? (
                    <a
                      href={ve.hyperlinkUrl}
                      target={
                        ve.hyperlinkUrl.startsWith('tel:') ? undefined : '_blank'
                      }
                      rel={
                        ve.hyperlinkUrl.startsWith('tel:')
                          ? undefined
                          : 'noopener noreferrer'
                      }
                      onClick={(e) => e.stopPropagation()}
                      title={`Buka pautan: ${ve.hyperlinkUrl}`}
                      className="block w-full h-full pointer-events-auto cursor-pointer"
                    >
                      <img
                        src={ve.imageDataUrl}
                        alt={ve.name || 'Pautan Slaid'}
                        className={`w-full h-full pointer-events-none select-none ${
                          ve.objectFit === 'cover'
                            ? 'object-cover'
                            : 'object-contain'
                        }`}
                      />
                    </a>
                  ) : (
                    <img
                      src={ve.imageDataUrl}
                      alt={ve.name || 'Gambar Slaid PPTX'}
                      className={`w-full h-full pointer-events-none select-none ${
                        ve.objectFit === 'cover'
                          ? 'object-cover'
                          : 'object-contain'
                      }`}
                    />
                  ))}

                {isTextArt && (
                  <div className="w-full h-full pointer-events-none select-none">
                    <TextArtSvg
                      presetId={ve.textArtPresetId || 'r1c1'}
                      text={ve.text || 'Tajuk Anda'}
                      fillColor={ve.fillColor}
                      strokeColor={ve.borderColor}
                      strokeWidth={ve.borderWidth}
                      opacityPct={
                        ve.opacity !== undefined
                          ? Math.round((1 - ve.opacity) * 100)
                          : 0
                      }
                      className="w-full h-full pointer-events-none select-none"
                    />
                  </div>
                )}

                {!isTextArt && (ve.html || ve.text || isEditingThisTextBox) && (() => {
                  const refWidthPt = aspectRatio === '4:3' ? 720 : 960;
                  const liveStageW = isInteractiveEditor
                    ? bentangStageRef.current?.clientWidth ||
                      activeSlideBoxRef.current?.clientWidth ||
                      stageDims.w ||
                      960
                    : typeof window !== 'undefined'
                    ? Math.min(1024, Math.max(320, window.innerWidth - 48))
                    : 960;
                  const ptScale = Math.max(0.35, Math.min(1.4, liveStageW / refWidthPt));
                  const scaledFallbackFontPx = ve.fontSizePt
                    ? `${Math.max(8, Math.round(ve.fontSizePt * ptScale * 10) / 10)}px`
                    : undefined;
                  const shapeTextPadStyle: React.CSSProperties = {
                    paddingTop: `${ve.paddingTopPx ?? 6}px`,
                    paddingRight: `${ve.paddingRightPx ?? 8}px`,
                    paddingBottom: `${ve.paddingBottomPx ?? 6}px`,
                    paddingLeft: `${ve.paddingLeftPx ?? 8}px`,
                  };

                  if (isEditingThisTextBox) {
                    return (
                      <div
                        ref={(el) => {
                          veTextBoxEditRefs.current[ve.id] = el;
                          if (el && document.activeElement !== el) {
                            const targetHtml = ve.html
                              ? sanitizeRichTextHtml(ve.html)
                              : plainTextToRichHtml(ve.text || '');
                            if (el.innerHTML !== targetHtml) {
                              el.innerHTML = targetHtml;
                            }
                          }
                        }}
                        contentEditable
                        suppressContentEditableWarning
                        onPointerDown={(e) => e.stopPropagation()}
                        onInput={(e) => {
                          const val = (e.currentTarget.innerText || '')
                            .replace(/\u200B/g, '')
                            .replace(/\r\n/g, '\n');
                          updateVisualElementOnCurrentSlide(ve.id, {
                            text: val,
                            html: e.currentTarget.innerHTML,
                          });
                        }}
                        onBlur={() => {
                          setEditingVeTextBoxId((prev) =>
                            prev === ve.id ? null : prev
                          );
                        }}
                        style={{
                          ...shapeTextPadStyle,
                          textAlign: ve.textAlign || 'left',
                          fontFamily: ve.fontFamily || undefined,
                          fontSize: scaledFallbackFontPx,
                          color: ve.textColor || s.fontColor || undefined,
                          outline: 'none',
                          userSelect: 'text',
                        }}
                        className={`relative z-10 leading-snug break-words whitespace-pre-wrap w-full min-h-[24px] cursor-text ${
                          ve.bold ? 'font-bold' : ''
                        } ${ve.italic ? 'italic' : ''} ${
                          ve.underline ? 'underline' : ''
                        }`}
                      />
                    );
                  }

                  if (ve.html && !ve.imageDataUrl) {
                    const safeScaledHtml = ve.html
                      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
                      .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
                      .replace(/font-size:\s*(\d+(?:\.\d+)?)pt/gi, (_m, ptStr) => {
                        const pt = parseFloat(ptStr);
                        const px = Math.max(8, Math.round(pt * ptScale * 10) / 10);
                        return `font-size:${px}px`;
                      });
                    return (
                      <div
                        style={{
                          ...shapeTextPadStyle,
                          textAlign: ve.textAlign || (isVectorSvgShape ? 'center' : 'left'),
                          fontFamily: ve.fontFamily || undefined,
                          fontSize: scaledFallbackFontPx,
                          color: ve.textColor || s.fontColor || undefined,
                          userSelect: 'none',
                        }}
                        className={`relative z-10 leading-snug break-words w-full select-none pointer-events-none [&_p]:my-0.5 ${
                          ve.bold ? 'font-bold' : ''
                        } ${ve.italic ? 'italic' : ''} ${
                          ve.underline ? 'underline' : ''
                        }`}
                        dangerouslySetInnerHTML={{ __html: safeScaledHtml }}
                      />
                    );
                  }

                  return (
                    <div
                      style={{
                        ...shapeTextPadStyle,
                        textAlign: ve.textAlign || (isVectorSvgShape ? 'center' : 'left'),
                        fontFamily: ve.fontFamily || undefined,
                        fontSize: scaledFallbackFontPx,
                        color: ve.textColor || s.fontColor || undefined,
                        userSelect: 'none',
                      }}
                      className={`relative z-10 leading-snug break-words whitespace-pre-wrap w-full select-none pointer-events-none ${
                        ve.imageDataUrl
                          ? 'absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs'
                          : 'text-xs sm:text-sm'
                      } ${ve.bold ? 'font-bold' : ''} ${
                        ve.italic ? 'italic' : ''
                      } ${ve.underline ? 'underline' : ''}`}
                    >
                      {ve.text}
                    </div>
                  );
                })()}
              </div>

              {/* Floating Dark Mini Control Bar for Selected TextArt & Kotak Teks (Live Seret Handle + Sunting + Salin + Padam) */}
              {isInteractiveEditor && !isVeLocked && isSelected && isTextOrArtVe && (
                <div
                  data-ve-handle="ve-text-action-bar"
                  onPointerDown={(e) => {
                    if ((e.target as HTMLElement).closest('button')) return;
                    startUnifiedTextHandleDrag(e);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    touchAction: 'none',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    transform: ve.rotation ? `rotate(${-ve.rotation}deg)` : undefined,
                  }}
                  className={`absolute ${
                    (ve.yPct ?? 0) < 10 ? '-bottom-10' : '-top-10'
                  } left-0 flex items-center gap-1 bg-[#0f1c30] text-white px-1.5 py-1 rounded-lg shadow-md cursor-move z-[55] whitespace-nowrap select-none touch-none`}
                >
                  <div
                    role="button"
                    tabIndex={-1}
                    data-ve-handle="ve-text-drag-btn"
                    onPointerDown={startUnifiedTextHandleDrag}
                    onClick={(e) => e.stopPropagation()}
                    title="Seret untuk alih kedudukan objek"
                    style={{
                      touchAction: 'none',
                      userSelect: 'none',
                      WebkitUserSelect: 'none',
                    }}
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FA5500] hover:bg-[#C93F00] text-white text-[10px] font-bold cursor-grab active:cursor-grabbing select-none touch-none"
                  >
                    <Move className="w-3 h-3 shrink-0" />
                    <span>Seret</span>
                  </div>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isEditingThisTextArt) {
                        setEditingTextArtId(null);
                      } else if (isEditingThisTextBox) {
                        veTextBoxEditRefs.current[ve.id]?.blur();
                        setEditingVeTextBoxId(null);
                      } else {
                        enterTextOrArtEditMode();
                      }
                    }}
                    title={
                      isEditingThisTextArt || isEditingThisTextBox
                        ? 'Selesai Sunting Teks'
                        : 'Sunting Teks'
                    }
                    className="px-1.5 py-0.5 text-[10px] font-bold bg-white/15 hover:bg-white/25 rounded cursor-pointer flex items-center gap-0.5"
                  >
                    {isEditingThisTextArt || isEditingThisTextBox ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>OK</span>
                      </>
                    ) : (
                      <>
                        <Pencil className="w-2.5 h-2.5" />
                        <span>Sunting</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const copyVe: BentangVisualElement = {
                        ...ve,
                        id: `${ve.kind}-${Date.now()}-${Math.random()
                          .toString(36)
                          .slice(2, 6)}`,
                        xPct: Math.min(82, (ve.xPct || 20) + 4),
                        yPct: Math.min(82, (ve.yPct || 20) + 4),
                      };
                      updateCurrentSlide({
                        visualElements: [
                          ...(currentSlide.visualElements || []),
                          copyVe,
                        ],
                      });
                      setSelectedVisualElementId(copyVe.id);
                      setSelectedVisualElementIds([copyVe.id]);
                    }}
                    title="Salin"
                    className="p-1 hover:bg-white/20 rounded cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      updateCurrentSlide({
                        visualElements: (
                          currentSlide.visualElements || []
                        ).filter((item) => item.id !== ve.id),
                      });
                      setSelectedVisualElementId(null);
                      setSelectedVisualElementIds([]);
                      setEditingTextArtId(null);
                      setEditingVeTextBoxId(null);
                    }}
                    title="Padam"
                    className="p-1 hover:bg-rose-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Inline Text Editor Bar for TextArt (Double-Tap or Sunting Button) */}
              {isInteractiveEditor && !isVeLocked && isEditingThisTextArt && (
                <div
                  data-ve-handle="textart-inline-editor"
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  style={{
                    transform: ve.rotation
                      ? `rotate(${-ve.rotation}deg)`
                      : undefined,
                  }}
                  className="absolute -bottom-12 left-1/2 -translate-x-1/2 z-[65] flex items-center gap-1 rounded-xl bg-white border-2 border-[#FA5500] shadow-[0_10px_28px_rgba(4,13,84,0.24)] p-1.5 min-w-[210px] pointer-events-auto"
                >
                  <input
                    ref={textArtInputRef}
                    type="text"
                    value={ve.text || ''}
                    onChange={(e) =>
                      updateVisualElementOnCurrentSlide(ve.id, {
                        text: e.target.value,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Escape') {
                        e.preventDefault();
                        setEditingTextArtId(null);
                      }
                    }}
                    placeholder="Tajuk Anda..."
                    className="flex-1 min-w-[140px] px-2.5 py-0.5 text-xs font-bold text-[#040D54] bg-[#FFF7ED] rounded-lg border border-orange-200 focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingTextArtId(null);
                    }}
                    title="Selesai Sunting Text Art"
                    className="px-2.5 py-1 rounded-lg bg-[#FA5500] hover:bg-[#C93F00] text-white text-[10px] font-black flex items-center gap-0.5 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>OK</span>
                  </button>
                </div>
              )}

              {/* Top-Right Hyperlink Action Pill when a Tanda badge is selected in editor */}
              {isInteractiveEditor &&
                !isVeLocked &&
                isSelected &&
                ve.hyperlinkUrl &&
                isSafeTandaHref(ve.hyperlinkUrl) && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute -top-7 right-0 z-40 flex items-center gap-1 pointer-events-auto select-none"
                  >
                    <a
                      href={ve.hyperlinkUrl}
                      target={
                        ve.hyperlinkUrl.startsWith('tel:') ? undefined : '_blank'
                      }
                      rel={
                        ve.hyperlinkUrl.startsWith('tel:')
                          ? undefined
                          : 'noopener noreferrer'
                      }
                      className="h-6 px-2 rounded-lg bg-[#0f1c30] text-white border border-black text-[10px] font-bold flex items-center gap-1 shadow hover:bg-[#1e293b]"
                      title={`Buka pautan: ${ve.hyperlinkUrl}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Buka</span>
                    </a>
                    {ve.hyperlinkType && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingBentangTanda({
                            targetId: ve.id,
                            linkType: ve.hyperlinkType!,
                            initialRawInput: ve.hyperlinkRawInput || ve.hyperlinkUrl,
                            initialLabel: ve.hyperlinkLabel || ve.name,
                            initialStyle: ve.hyperlinkStyle || 'pill',
                          })
                        }
                        className="h-6 px-2 rounded-lg bg-white text-black border border-black text-[10px] font-bold flex items-center gap-1 shadow hover:bg-orange-50 cursor-pointer"
                        title="Sunting pautan Tanda"
                      >
                        <Link2 className="w-3 h-3" />
                        <span>Pautan</span>
                      </button>
                    )}
                  </div>
                )}

              {/* 4 Corner Resize Handles + 1 Reachable Top-Center Rotation Handle (No Bottom Floating Buttons) */}
              {isInteractiveEditor && !isVeLocked && isSelected && (
                <>
                  {liveVeResizeBadge && liveVeResizeBadge.id === ve.id && (
                    <div
                      data-ve-handle="live-resize-badge"
                      style={{
                        transform: ve.rotation
                          ? `rotate(${-ve.rotation}deg)`
                          : undefined,
                      }}
                      className={`absolute ${
                        liveVeResizeBadge.dir === 'se'
                          ? '-bottom-9 right-0'
                          : liveVeResizeBadge.dir === 'sw'
                          ? '-bottom-9 left-0'
                          : liveVeResizeBadge.dir === 'e'
                          ? 'top-1/2 -right-28 -translate-y-1/2'
                          : liveVeResizeBadge.dir === 'w'
                          ? 'top-1/2 -left-28 -translate-y-1/2'
                          : '-top-9 left-0'
                      } bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]`}
                    >
                      {liveVeResizeBadge.w} × {liveVeResizeBadge.h} px
                    </div>
                  )}

                  {/* 4 Corner Square White Resize Handles (Rotation-Aware Center-Pivot Math) */}
                  {([
                    { dir: 'nw', cls: '-top-1.5 -left-1.5', cursor: 'nwse-resize' },
                    { dir: 'ne', cls: '-top-1.5 -right-1.5', cursor: 'nesw-resize' },
                    { dir: 'se', cls: '-bottom-1.5 -right-1.5', cursor: 'nwse-resize' },
                    { dir: 'sw', cls: '-bottom-1.5 -left-1.5', cursor: 'nesw-resize' },
                  ] as const).map((h) => (
                    <div
                      key={h.dir}
                      data-ve-handle={`resize-${h.dir}`}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const stRect = (
                          bentangStageRef.current || activeSlideBoxRef.current
                        )?.getBoundingClientRect();
                        const stW = Math.max(1, stRect?.width || 760);
                        const stH = Math.max(1, stRect?.height || 428);
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const origX = ve.xPct ?? 10;
                        const origY = ve.yPct ?? 10;
                        const origW = ve.wPct ?? 30;
                        const origH = ve.hPct ?? 30;
                        const origWPx = (origW / 100) * stW;
                        const origHPx = (origH / 100) * stH;
                        const origCxPx = ((origX + origW / 2) / 100) * stW;
                        const origCyPx = ((origY + origH / 2) / 100) * stH;
                        const theta = ((ve.rotation || 0) * Math.PI) / 180;
                        const cosT = Math.cos(theta);
                        const sinT = Math.sin(theta);
                        const scaleMult = Math.max(
                          0.1,
                          1 + (ve.scaleDeltaPct || 0) / 100
                        );
                        setLiveVeResizeBadge({
                          id: ve.id,
                          w: Math.round(origWPx * scaleMult),
                          h: Math.round(origHPx * scaleMult),
                          dir: h.dir,
                        });

                        const onMove = (ev: PointerEvent) => {
                          const worldDx = ev.clientX - startX;
                          const worldDy = ev.clientY - startY;
                          const localDx = worldDx * cosT + worldDy * sinT;
                          const localDy = -worldDx * sinT + worldDy * cosT;

                          const minPxW = 0.04 * stW;
                          const maxPxW = 2.0 * stW;
                          const minPxH = 0.04 * stH;
                          const maxPxH = 2.0 * stH;

                          const dwSigned = h.dir.includes('e')
                            ? localDx
                            : h.dir.includes('w')
                            ? -localDx
                            : 0;
                          const dhSigned = h.dir.includes('s')
                            ? localDy
                            : h.dir.includes('n')
                            ? -localDy
                            : 0;

                          let nextWPx = Math.max(minPxW, Math.min(maxPxW, origWPx + dwSigned));
                          let nextHPx = Math.max(minPxH, Math.min(maxPxH, origHPx + dhSigned));

                          if (ev.shiftKey) {
                            const aspect =
                              ve.kind === 'shape'
                                ? 1
                                : Math.max(0.2, origWPx / Math.max(1, origHPx));
                            nextHPx = Math.max(minPxH, Math.min(maxPxH, nextWPx / aspect));
                          }

                          const localCenterShiftX = h.dir.includes('e')
                            ? (nextWPx - origWPx) / 2
                            : h.dir.includes('w')
                            ? -(nextWPx - origWPx) / 2
                            : 0;
                          const localCenterShiftY = h.dir.includes('s')
                            ? (nextHPx - origHPx) / 2
                            : h.dir.includes('n')
                            ? -(nextHPx - origHPx) / 2
                            : 0;

                          const worldCenterShiftX =
                            localCenterShiftX * cosT - localCenterShiftY * sinT;
                          const worldCenterShiftY =
                            localCenterShiftX * sinT + localCenterShiftY * cosT;

                          const nextCxPx = origCxPx + worldCenterShiftX;
                          const nextCyPx = origCyPx + worldCenterShiftY;

                          const rX = Number(
                            (((nextCxPx - nextWPx / 2) / stW) * 100).toFixed(2)
                          );
                          const rY = Number(
                            (((nextCyPx - nextHPx / 2) / stH) * 100).toFixed(2)
                          );
                          const rW = Number(((nextWPx / stW) * 100).toFixed(2));
                          const rH = Number(((nextHPx / stH) * 100).toFixed(2));

                          updateVisualElementOnCurrentSlide(ve.id, {
                            xPct: rX,
                            yPct: rY,
                            wPct: rW,
                            hPct: rH,
                          });
                          const pxW = Math.round(nextWPx * scaleMult);
                          const pxH = Math.round(nextHPx * scaleMult);
                          setLiveVeResizeBadge((prev) =>
                            prev &&
                            prev.id === ve.id &&
                            prev.w === pxW &&
                            prev.h === pxH &&
                            prev.dir === h.dir
                              ? prev
                              : { id: ve.id, w: pxW, h: pxH, dir: h.dir }
                          );
                        };

                        const onUp = () => {
                          window.removeEventListener('pointermove', onMove);
                          window.removeEventListener('pointerup', onUp);
                          window.removeEventListener('pointercancel', onUp);
                          setLiveVeResizeBadge(null);
                        };

                        window.addEventListener('pointermove', onMove);
                        window.addEventListener('pointerup', onUp);
                        window.addEventListener('pointercancel', onUp);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{ cursor: h.cursor }}
                      className={`absolute ${h.cls} w-3 h-3 bg-white border-2 border-[#FA5500] rounded-sm z-50 pointer-events-auto touch-none hover:bg-[#FA5500]`}
                    />
                  ))}

                  {/* 1 Reachable Rotation Handle (Top-Center for Shapes/Images; Bottom-Center for TextArt/Kotak Teks when Mini Bar is at Top) */}
                  {!isEditingThisTextArt && (
                  <div
                    data-ve-handle="top-rotate-wrap"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute ${
                      isTextOrArtVe
                        ? (ve.yPct ?? 0) < 10
                          ? '-top-7'
                          : '-bottom-7'
                        : (ve.yPct ?? 0) < 6
                        ? 'top-1.5'
                        : '-top-7'
                    } left-1/2 -translate-x-1/2 flex flex-col items-center z-50 pointer-events-auto select-none`}
                  >
                    <button
                      type="button"
                      data-ve-handle="rotate-btn"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const stRect = (
                          bentangStageRef.current || activeSlideBoxRef.current
                        )?.getBoundingClientRect();
                        let cx: number;
                        let cy: number;
                        if (stRect && stRect.width > 0 && stRect.height > 0) {
                          cx =
                            stRect.left +
                            (((ve.xPct ?? 10) + (ve.wPct ?? 30) / 2) / 100) *
                              stRect.width;
                          cy =
                            stRect.top +
                            (((ve.yPct ?? 10) + (ve.hPct ?? 30) / 2) / 100) *
                              stRect.height;
                        } else {
                          const elNode = (e.currentTarget as HTMLElement).closest(
                            '[data-bentang-ve-id]'
                          ) as HTMLElement | null;
                          const rect = elNode?.getBoundingClientRect();
                          cx = rect ? rect.left + rect.width / 2 : e.clientX;
                          cy = rect ? rect.top + rect.height / 2 : e.clientY;
                        }
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const startAngle =
                          (Math.atan2(startY - cy, startX - cx) * 180) /
                          Math.PI;
                        const origRot = ve.rotation || 0;
                        let movedFar = false;
                        const onMove = (ev: PointerEvent) => {
                          if (
                            Math.hypot(ev.clientX - startX, ev.clientY - startY) >
                            2
                          ) {
                            movedFar = true;
                            const curAngle =
                              (Math.atan2(ev.clientY - cy, ev.clientX - cx) *
                                180) /
                              Math.PI;
                            const nextRot = Math.round(
                              (((origRot + (curAngle - startAngle)) % 360) +
                                360) %
                                360
                            );
                            updateVisualElementOnCurrentSlide(ve.id, {
                              rotation: nextRot,
                            });
                          }
                        };
                        const onUp = () => {
                          window.removeEventListener('pointermove', onMove);
                          window.removeEventListener('pointerup', onUp);
                          window.removeEventListener('pointercancel', onUp);
                          if (!movedFar) {
                            updateVisualElementOnCurrentSlide(ve.id, {
                              rotation: ((origRot + 15) % 360 + 360) % 360,
                            });
                          }
                        };
                        window.addEventListener('pointermove', onMove);
                        window.addEventListener('pointerup', onUp);
                        window.addEventListener('pointercancel', onUp);
                      }}
                      title={`Seret untuk putar bebas (${Math.round(ve.rotation || 0)}°)`}
                      aria-label="Putar Objek"
                      className="w-5 h-5 rounded-full bg-white text-[#040D54] border-2 border-[#FA5500] shadow-md flex items-center justify-center hover:bg-orange-50 active:bg-[#FA5500] active:text-white cursor-grab active:cursor-grabbing transition-colors touch-none"
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                    </button>
                    {!isTextOrArtVe && (ve.yPct ?? 0) >= 6 && (
                      <div className="w-0.5 h-2 bg-[#FA5500]/80 pointer-events-none" />
                    )}
                  </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const [liveVeResizeBadge, setLiveVeResizeBadge] = useState<{
    id: string;
    w: number;
    h: number;
    dir: string;
  } | null>(null);

  const [liveTableResizeBadge, setLiveTableResizeBadge] = useState<{
    w: number;
    h: number;
  } | null>(null);

  useEffect(() => {
    const clearStuck = () => {
      setLiveVeResizeBadge(null);
      setLiveTableResizeBadge(null);
    };
    window.addEventListener('blur', clearStuck);
    return () => window.removeEventListener('blur', clearStuck);
  }, []);

  const currentSlideRef = useRef(currentSlide);
  currentSlideRef.current = currentSlide;
  const updateVisualElementRef = useRef(updateVisualElementOnCurrentSlide);
  updateVisualElementRef.current = updateVisualElementOnCurrentSlide;

  // Multi-touch (1-finger all-direction move + 2-finger simultaneous pinch-in/pinch-out resize & twist rotate) on [data-bentang-ve-id] and [data-bentang-taip-teks-id]
  useEffect(() => {
    const slideEl = activeSlideBoxRef.current;
    if (!slideEl) return;

    let activeVeId: string | null = null;
    let activeKind: 've' | 'taip-teks' | null = null;
    let lastTouchCount = 0;
    let startX = 0;
    let startY = 0;
    let startMidX = 0;
    let startMidY = 0;
    let startDist = 1;
    let startTwoFingerAngle = 0;
    let origXPct = 0;
    let origYPct = 0;
    let origWPct = 30;
    let origHPct = 30;
    let origRotation = 0;
    let origFontPt = 18;
    let movedOrPinched = false;

    const getStageRect = () => {
      const el = bentangStageRef.current || activeSlideBoxRef.current;
      const r = el?.getBoundingClientRect();
      return {
        w: Math.max(1, r?.width || 760),
        h: Math.max(1, r?.height || 428),
      };
    };

    const syncBaseline = (touches: TouchList) => {
      if (!activeVeId) return;
      const cur = (currentSlideRef.current.visualElements || []).find(
        (v) => v.id === activeVeId
      );
      origXPct = cur?.xPct ?? 10;
      origYPct = cur?.yPct ?? 10;
      origWPct = cur?.wPct ?? 30;
      origHPct = cur?.hPct ?? 30;
      origRotation = cur?.rotation ?? 0;
      origFontPt = cur?.fontSizePt ?? 18;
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

    const clearFormatHoldTimer = () => {
      if (formatBentukHoldTimerRef.current !== null) {
        window.clearTimeout(formatBentukHoldTimerRef.current);
        formatBentukHoldTimerRef.current = null;
      }
      formatBentukHoldStartRef.current = null;
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-arrow-box="true"], [data-ve-handle], button, input, textarea')) {
        return;
      }
      if (!activeVeId) {
        // 1-finger drag, tap, double-tap, and 1s long-press for ALL visual objects (Shapes, Images, TextArt, Kotak Teks & Taip Teks)
        // are handled cleanly by unified onPointerDown/onPointerMove.
        // Only intercept TouchEvent here when 2+ fingers touch for pinch-resize & twist-rotate!
        if (e.touches.length < 2) return;
        const taipEl = target?.closest('[data-bentang-taip-teks-id]') as HTMLElement | null;
        const taipId = taipEl?.getAttribute('data-bentang-taip-teks-id');
        if (taipId) {
          if (taipEl?.querySelector('[contenteditable="true"]')) return;
          const veObj = (currentSlideRef.current.visualElements || []).find(
            (v) => v.id === taipId
          );
          if (!veObj || veObj.locked) return;
          activeVePointerDragCancelRef.current?.();
          clearFormatHoldTimer();
          activeVeId = taipId;
          activeKind = 'taip-teks';
          movedOrPinched = true;
        } else {
          const veEl = target?.closest('[data-bentang-ve-id]') as HTMLElement | null;
          const id = veEl?.getAttribute('data-bentang-ve-id');
          if (!id) return;
          const veObj = (currentSlideRef.current.visualElements || []).find(
            (v) => v.id === id
          );
          if (!veObj || veObj.locked) return;
          activeVePointerDragCancelRef.current?.();
          clearFormatHoldTimer();
          activeVeId = id;
          activeKind = 've';
          movedOrPinched = true;
        }
      }
      if (e.touches.length >= 2) {
        activeVePointerDragCancelRef.current?.();
        clearFormatHoldTimer();
        movedOrPinched = true;
      }
      e.preventDefault();
      e.stopPropagation();
      syncBaseline(e.touches);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!activeVeId) return;
      if (e.touches.length !== lastTouchCount) {
        syncBaseline(e.touches);
      }
      const { w: stW, h: stH } = getStageRect();
      if (e.touches.length === 1) {
        if (activeKind !== 'taip-teks') return;
        const t0 = e.touches[0];
        const rawDx = t0.clientX - startX;
        const rawDy = t0.clientY - startY;
        if (Math.hypot(rawDx, rawDy) > 5) {
          clearFormatHoldTimer();
          movedOrPinched = true;
        }
        if (movedOrPinched) {
          e.preventDefault();
          e.stopPropagation();
          const minX = activeKind === 'taip-teks' ? -40 : Math.min(-25, -(origWPct - 8));
          const minY = activeKind === 'taip-teks' ? -35 : Math.min(-25, -(origHPct - 8));
          const nextX = Number(
            Math.max(minX, Math.min(95, origXPct + (rawDx / stW) * 100)).toFixed(2)
          );
          const nextY = Number(
            Math.max(minY, Math.min(95, origYPct + (rawDy / stH) * 100)).toFixed(2)
          );
          updateVisualElementRef.current(activeVeId, {
            xPct: nextX,
            yPct: nextY,
          });
        }
      } else if (e.touches.length >= 2) {
        clearFormatHoldTimer();
        movedOrPinched = true;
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
        const dxPct = ((curMidX - startMidX) / stW) * 100;
        const dyPct = ((curMidY - startMidY) / stH) * 100;

        if (activeKind === 'taip-teks') {
          const nextFontPt = Math.max(8, Math.min(120, Math.round(origFontPt * ratio)));
          const nextX = Number(Math.max(-40, Math.min(95, origXPct + dxPct)).toFixed(2));
          const nextY = Number(Math.max(-35, Math.min(95, origYPct + dyPct)).toFixed(2));
          updateVisualElementRef.current(activeVeId, {
            xPct: nextX,
            yPct: nextY,
            fontSizePt: nextFontPt,
            rotation: nextRot,
          });
          const curId = activeVeId;
          const node = slideEl.querySelector(`[data-bentang-taip-teks-id="${CSS.escape(curId)}"]`) as HTMLElement | null;
          if (node) {
            const r = node.getBoundingClientRect();
            const pw = Math.round(r.width);
            const ph = Math.round(r.height);
            setLiveVeResizeBadge((prev) =>
              prev && prev.id === curId && prev.w === pw && prev.h === ph
                ? prev
                : { id: curId, w: pw, h: ph, dir: 'pinch' }
            );
          }
        } else {
          const nextW = Number(
            Math.max(4, Math.min(200, origWPct * ratio)).toFixed(2)
          );
          const nextH = Number(
            Math.max(4, Math.min(200, origHPct * ratio)).toFixed(2)
          );
          const minX = Math.min(-25, -(nextW - 8));
          const minY = Math.min(-25, -(nextH - 8));
          const nextX = Number(
            Math.max(
              minX,
              Math.min(92, origXPct + (origWPct - nextW) / 2 + dxPct)
            ).toFixed(2)
          );
          const nextY = Number(
            Math.max(
              minY,
              Math.min(92, origYPct + (origHPct - nextH) / 2 + dyPct)
            ).toFixed(2)
          );
          updateVisualElementRef.current(activeVeId, {
            xPct: nextX,
            yPct: nextY,
            wPct: nextW,
            hPct: nextH,
            rotation: nextRot,
          });
          const pxW = Math.round((nextW / 100) * stW);
          const pxH = Math.round((nextH / 100) * stH);
          const curId = activeVeId;
          setLiveVeResizeBadge((prev) =>
            prev && prev.id === curId && prev.w === pxW && prev.h === pxH
              ? prev
              : { id: curId, w: pxW, h: pxH, dir: 'pinch' }
          );
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      clearFormatHoldTimer();
      if (!activeVeId) return;
      if (e.touches.length > 0) {
        if (e.touches.length < 2) setLiveVeResizeBadge(null);
        syncBaseline(e.touches);
        return;
      }
      const endedId = activeVeId;
      const endedKind = activeKind;
      const wasMoved = movedOrPinched;
      activeVeId = null;
      activeKind = null;
      lastTouchCount = 0;
      setLiveVeResizeBadge(null);
      if (endedKind === 'taip-teks' && !wasMoved) {
        savedBentangSelectionRef.current = null;
        const now = Date.now();
        const isDoubleTap =
          lastTaipTeksTapRef.current.id === endedId &&
          now - lastTaipTeksTapRef.current.time < 380;
        lastTaipTeksTapRef.current = { id: endedId, time: now };
        if (isDoubleTap) {
          setSelectedVisualElementId(endedId);
          setEditingTaipTeksId(endedId);
          activateWritingHomeMode();
          window.requestAnimationFrame(() => {
            const el = taipTeksEditRefs.current[endedId];
            el?.focus();
          });
        } else {
          setSelectedVisualElementId(endedId);
          activateWritingHomeMode();
        }
      }
    };

    slideEl.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchcancel', onTouchEnd);
    return () => {
      clearFormatHoldTimer();
      slideEl.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [currentSlide.id]);

  return (
    <div className="space-y-4 pb-28">
      <LocalFileModal
        isOpen={isOpenModalOpen}
        mode="bentang"
        savedWorks={savedWorks}
        onClose={() => setIsOpenModalOpen(false)}
        onSelectLocalWork={(w) => onSelectLocalWork(w as SavedBentangWork)}
        onUploadDeviceFile={handleUploadPresentationFile}
      />

      {/* Modal: Choose Image / Collage from Lukis 2.0 */}
      {isLukisGalleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#040D54]/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl bg-white/95 backdrop-blur-md border border-orange-200 rounded-[26px] shadow-[0_24px_60px_rgba(4,13,84,0.28)] overflow-hidden">
            <div className="bg-gradient-to-r from-[#7C2D12] via-[#C93F00] to-[#FA5500] text-white px-5 py-3 flex items-center justify-between border-b border-orange-300/30">
              <span className="text-xs sm:text-sm font-bold">
                Sisip Imej / Kolaj dari Lukis 2.0 (Storan Laci)
              </span>
              <button
                type="button"
                onClick={() => setIsLukisGalleryOpen(false)}
                className="min-h-[32px] min-w-[32px] rounded-xl flex items-center justify-center hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto space-y-3">
              {lukisWorks.length === 0 ? (
                <p className="text-xs text-slate-600 py-6 text-center">
                  Tiada hasil Lukis / Kolaj ditemui dalam Laci. Sila cipta kolaj atau sunting imej di Tab 5 (Lukis) terlebih dahulu.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lukisWorks.map((lw) => (
                    <div
                      key={lw.id}
                      className="border border-orange-200 rounded-2xl p-2.5 bg-[#FFF7ED]/50 flex flex-col justify-between gap-2"
                    >
                      <img
                        src={lw.imageDataUrl}
                        alt={lw.title}
                        className="w-full h-32 object-contain bg-white border border-orange-100 rounded-xl"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#040D54] truncate">
                          {lw.title || 'Lukisan Tanpa Tajuk'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (lw.imageDataUrl) {
                              addImageToCurrentSlide(
                                lw.imageDataUrl,
                                lw.title || 'Kolaj Lukis 2.0'
                              );
                            }
                            setIsLukisGalleryOpen(false);
                            showNotice(
                              `Kolaj/Imej "${lw.title}" dimasukkan ke Slaid.`
                            );
                          }}
                          className="min-h-[34px] px-3.5 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                        >
                          Sisip
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Slide Show Overlay */}
      {isSlideShowOpen && (
        <div className="fixed inset-0 z-50 bg-[#0A0E24] text-white flex flex-col justify-between p-4 sm:p-8 select-none overflow-y-auto">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-3">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-[#FA5500] border border-orange-300/40 rounded-xl text-xs font-mono font-bold shadow">
                TAYANGAN SLAID · {slideShowIndex + 1} / {slides.length}
              </span>
              <span className="text-sm font-bold truncate">
                {title || 'Bentang 2.0'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideShowAnimKey((k) => k + 1)}
                className="min-h-[38px] px-3.5 py-1 bg-[#FA5500] border border-orange-300/40 rounded-xl hover:bg-[#C93F00] text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulang Animasi</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSlideShowIndex((prev) => getAdjacentVisibleSlideIndex(prev, -1, false))
                }
                disabled={slideShowIndex === 0}
                className="min-h-[38px] px-3 py-1 bg-white/10 hover:bg-white/20 rounded-xl disabled:opacity-40 text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelum</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSlideShowIndex((prev) => getAdjacentVisibleSlideIndex(prev, 1, false))
                }
                disabled={slideShowIndex === slides.length - 1}
                className="min-h-[38px] px-3 py-1 bg-white/10 hover:bg-white/20 rounded-xl disabled:opacity-40 text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <span>Seterusnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setSlideShowScreenOverlay((prev) =>
                    prev === 'black' ? 'none' : 'black'
                  )
                }
                title="Skrin Hitam (B)"
                className={`min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  slideShowScreenOverlay === 'black'
                    ? 'bg-black text-white border-[#FA5500]'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Skrin Hitam</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSlideShowScreenOverlay((prev) =>
                    prev === 'white' ? 'none' : 'white'
                  )
                }
                title="Skrin Putih (W)"
                className={`min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  slideShowScreenOverlay === 'white'
                    ? 'bg-white text-[#040D54] border-[#FA5500]'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Skrin Putih</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setAutoAdvanceSec((prev) => (prev > 0 ? 0 : 5))
                }
                title="Mula / Henti Auto Show (S)"
                className={`min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  autoAdvanceSec > 0
                    ? 'bg-emerald-600 text-white border-emerald-300'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                }`}
              >
                {autoAdvanceSec > 0 ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>
                  {autoAdvanceSec > 0 ? `Auto (${autoAdvanceSec}s)` : 'Auto Show'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsSlideShowOpen(false)}
                className="min-h-[38px] px-3.5 py-1 bg-white text-[#040D54] rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-orange-50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Tamat Tayangan (ESC)</span>
              </button>
            </div>
          </div>

          {/* Active Presentation Slide Stage with Transition & Element Animations */}
          {(() => {
            const s = slides[slideShowIndex] || currentSlide;
            const displayBody =
              s.bodyText ||
              (s.bodyHtml ? stripHtmlToLines(s.bodyHtml).join('\n') : '');
            const allImgs = collectAllSlideImages(s);
            const slideTransAnim = getBentangAnimClassAndVars(
              resolveSlideTransitionAnimConfig(s),
              true
            );
            const titleAnim = getBentangAnimClassAndVars(
              resolveTitleAnimConfig(s),
              true
            );
            const subtitleAnim = getBentangAnimClassAndVars(
              resolveSubtitleAnimConfig(s),
              true
            );
            const bodyAnim = getBentangAnimClassAndVars(
              resolveBodyAnimConfig(s),
              true
            );
            const rightColAnim = getBentangAnimClassAndVars(
              resolveRightColAnimConfig(s),
              true
            );

            const hasVisualTextBoxes =
              slideViewMode !== 'structured' &&
              Boolean(
                s.visualElements?.some(
                  (ve) =>
                    (ve.kind === 'textbox' && ve.spid !== 'user-taip-teks') ||
                    (ve.kind === 'shape' && Boolean(ve.text || ve.html))
                )
              );
            const hasVisualLayerOnly =
              hasVisualTextBoxes ||
              (slideViewMode !== 'structured' &&
                Boolean(s.visualElements && s.visualElements.length > 0 && !s.title?.trim() && !displayBody.trim()));

            return (
              <div
                key={`slideshow-slide-${s.id}-${slideShowAnimKey}`}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setLaserPos({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }}
                onMouseLeave={() => setLaserPos(null)}
                style={{
                  color: s.fontColor || undefined,
                  ...(slideWidthPx && slideHeightPx
                    ? { aspectRatio: `${slideWidthPx} / ${slideHeightPx}` }
                    : {}),
                  ...(slideTransAnim.styleVars as React.CSSProperties),
                }}
                className={`relative my-auto mx-auto w-full ${
                  slideWidthPx && slideHeightPx
                    ? slideWidthPx <= slideHeightPx
                      ? 'max-w-xl'
                      : aspectRatio === '4:3'
                      ? 'max-w-3xl'
                      : 'max-w-5xl'
                    : aspectRatio === '4:3'
                    ? 'max-w-3xl aspect-[4/3]'
                    : 'max-w-5xl aspect-video'
                } min-h-[360px] border-2 p-6 sm:p-12 flex flex-col justify-between shadow-2xl overflow-hidden ${getSlideThemeClasses(
                  s.theme
                )} ${slideTransAnim.className}`}
              >
                {/* Slide Background Layer with Transparency Support */}
                {(s.pageColor || s.backgroundGradient || s.backgroundImageUrl) && (
                  <div
                    style={{
                      backgroundColor: s.pageColor || undefined,
                      backgroundImage: s.backgroundImageUrl
                        ? `url(${s.backgroundImageUrl})`
                        : s.backgroundGradient || undefined,
                      backgroundSize: s.backgroundImageUrl ? 'contain' : 'cover',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'center',
                      opacity: Math.max(
                        0,
                        Math.min(1, 1 - (s.backgroundTransparency ?? 0) / 100)
                      ),
                    }}
                    className="absolute inset-0 pointer-events-none z-0"
                  />
                )}
                {laserPos && (
                  <div
                    style={{
                      transform: `translate(${laserPos.x - 8}px, ${
                        laserPos.y - 8
                      }px)`,
                    }}
                    className="pointer-events-none absolute top-0 left-0 w-4 h-4 rounded-full bg-red-600 shadow-[0_0_12px_4px_rgba(220,38,38,0.85)] z-30"
                  />
                )}

                {!hasVisualTextBoxes && (
                  <div className="space-y-2 z-10">
                    <h2
                      style={{
                        color: s.fontColor || undefined,
                        backgroundColor: s.fontBgColor || undefined,
                        fontFamily: s.fontFamily
                          ? resolvePejabatFontCss(s.fontFamily)
                          : undefined,
                        ...(titleAnim.styleVars as React.CSSProperties),
                      }}
                      className={`text-2xl sm:text-4xl font-bold tracking-tight ${
                        s.Bold ? 'font-extrabold' : ''
                      } ${s.Italic ? 'italic' : ''} ${
                        s.Underline ? 'underline' : ''
                      } ${titleAnim.className}`}
                    >
                      {s.titleHtml ? (
                        <span
                          dangerouslySetInnerHTML={{
                            __html: sanitizeRichTextHtml(s.titleHtml),
                          }}
                        />
                      ) : (
                        s.title
                      )}
                    </h2>
                    {s.subtitle && (
                      <p
                        style={{
                          color: s.fontColor || undefined,
                          backgroundColor: s.fontBgColor || undefined,
                          fontFamily: s.fontFamily
                            ? resolvePejabatFontCss(s.fontFamily)
                            : undefined,
                          ...(subtitleAnim.styleVars as React.CSSProperties),
                        }}
                        className={`text-sm sm:text-lg opacity-80 font-medium ${subtitleAnim.className}`}
                      >
                        {s.subtitleHtml ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: sanitizeRichTextHtml(s.subtitleHtml),
                            }}
                          />
                        ) : (
                          s.subtitle
                        )}
                      </p>
                    )}
                  </div>
                )}

                {/* 2D Visual Canvas in Slide Show spanning entire slide */}
                {s.visualElements &&
                  s.visualElements.length > 0 &&
                  renderVisualElementsCanvas(s, false, slideShowAnimKey)}

                {/* Free-Floating Table in Slide Show at exact saved top/left coordinates */}
                {s.tableData && s.tableData.length > 0 && (() => {
                  const slideTableAnim = getBentangAnimClassAndVars(
                    resolveTableAnimConfig(s),
                    true
                  );
                  return (
                  <div
                    className="slide-table-wrapper bg-transparent text-[#0A0A0A] overflow-hidden"
                    style={{
                      position: 'absolute',
                      top: `${s.tablePosY ?? 15}%`,
                      left: `${s.tablePosX ?? 5}%`,
                      width: `${s.tableWidthPct ?? 90}%`,
                      zIndex: 20,
                      fontFamily: resolvePejabatFontCss(s.fontFamily),
                      fontSize: s.fontSizePt ? `${s.fontSizePt}pt` : undefined,
                    }}
                  >
                    <div
                      style={slideTableAnim.styleVars as React.CSSProperties}
                      className={slideTableAnim.className}
                    >
                    <table className="w-full border-collapse text-xs sm:text-sm bg-transparent text-[#0A0A0A]">
                      <tbody>
                        {s.tableData.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => {
                              const cellFill =
                                s.tableCellColors?.[`${rIdx}-${cIdx}`];
                              const cellBorder =
                                s.tableCellBorders?.[`${rIdx}-${cIdx}`];
                              return (
                                <td
                                  key={cIdx}
                                  style={{
                                    borderTop:
                                      cellBorder?.borderTop ??
                                      '1px solid #0A0A0A',
                                    borderRight:
                                      cellBorder?.borderRight ??
                                      '1px solid #0A0A0A',
                                    borderBottom:
                                      cellBorder?.borderBottom ??
                                      '1px solid #0A0A0A',
                                    borderLeft:
                                      cellBorder?.borderLeft ??
                                      '1px solid #0A0A0A',
                                    backgroundColor: cellFill || 'transparent',
                                    color: '#0A0A0A',
                                  }}
                                  className="px-2.5 py-1.5"
                                >
                                  {cell}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                  );
                })()}

                {/* Structured Content, Extra Tables & All Images */}
                {!hasVisualLayerOnly ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 my-auto py-3 z-10">
                    <div
                      style={bodyAnim.styleVars as React.CSSProperties}
                      className={`${
                        allImgs.length > 0 ||
                        s.layout === 'two-column' ||
                        s.layout === 'comparison' ||
                        s.rightColumnText
                          ? s.layout === 'comparison'
                            ? 'md:col-span-6'
                            : 'md:col-span-7'
                          : 'md:col-span-12'
                      } whitespace-pre-wrap text-sm sm:text-xl leading-relaxed space-y-4 ${
                        bodyAnim.className
                      }`}
                    >
                      {s.layout === 'comparison' && (
                        <div className="pb-1.5 border-b-2 border-[#FA5500] font-bold text-base sm:text-xl">
                          {s.comparisonLeftTitle || 'Pilihan A'}
                        </div>
                      )}
                      {(displayBody || s.bodyHtml) && (
                        <div
                          style={{
                            color: s.fontColor || undefined,
                            backgroundColor: s.fontBgColor || undefined,
                            fontFamily: s.fontFamily
                              ? resolvePejabatFontCss(s.fontFamily)
                              : undefined,
                            fontSize: s.fontSizePt ? `${s.fontSizePt}pt` : undefined,
                          }}
                        >
                          {s.bodyHtml && /<span\b|style=/i.test(s.bodyHtml) ? (
                            <div
                              className="whitespace-pre-wrap break-words"
                              dangerouslySetInnerHTML={{
                                __html: sanitizeRichTextHtml(s.bodyHtml),
                              }}
                            />
                          ) : (
                            displayBody
                          )}
                        </div>
                      )}

                      {s.extraTables &&
                        s.extraTables.map((tbl, tIdx) => (
                          <table
                            key={tIdx}
                            className="w-full border-collapse border border-[#0A0A0A] mt-3 text-xs sm:text-sm bg-transparent text-[#0A0A0A]"
                          >
                            <tbody>
                              {tbl.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="border border-[#0A0A0A] px-2.5 py-1.5 bg-transparent"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ))}
                    </div>

                    {(allImgs.length > 0 ||
                      s.layout === 'two-column' ||
                      s.layout === 'comparison' ||
                      s.rightColumnText) && (
                      <div
                        style={rightColAnim.styleVars as React.CSSProperties}
                        className={`${
                          s.layout === 'comparison' ? 'md:col-span-6' : 'md:col-span-5'
                        } flex flex-col justify-center gap-3 ${rightColAnim.className}`}
                      >
                        {s.layout === 'comparison' && (
                          <div className="pb-1.5 border-b-2 border-[#040D54] font-bold text-base sm:text-xl">
                            {s.comparisonRightTitle || 'Pilihan B'}
                          </div>
                        )}
                        {allImgs.map((imgUrl, iIdx) => {
                          const matchingVe = (s.visualElements || []).find(
                            (ve) => ve.imageDataUrl === imgUrl
                          );
                          if (matchingVe?.visible === false) return null;
                          const imgVeAnim = matchingVe
                            ? getBentangAnimClassAndVars(
                                resolveVisualElementAnimConfig(s, matchingVe, iIdx),
                                true
                              )
                            : { className: '', styleVars: {} };
                          return (
                            <div
                              key={iIdx}
                              style={{
                                opacity:
                                  matchingVe?.opacity !== undefined
                                    ? matchingVe.opacity
                                    : 1,
                              }}
                            >
                              <img
                                src={imgUrl}
                                alt={`Gambar Slaid ${iIdx + 1}`}
                                style={imgVeAnim.styleVars as React.CSSProperties}
                                className={`max-h-64 w-full object-contain border border-current bg-white/95 p-1 ${imgVeAnim.className}`}
                              />
                            </div>
                          );
                        })}
                        {(s.rightColumnText || s.secondColumnHtml) && (
                          <div
                            style={{
                              fontFamily: s.fontFamily
                                ? resolvePejabatFontCss(s.fontFamily)
                                : undefined,
                              fontSize: s.fontSizePt ? `${s.fontSizePt}pt` : undefined,
                            }}
                            className="whitespace-pre-wrap text-sm sm:text-lg leading-relaxed"
                          >
                            {s.secondColumnHtml &&
                            /<span\b|style=/i.test(s.secondColumnHtml) ? (
                              <div
                                className="whitespace-pre-wrap break-words"
                                dangerouslySetInnerHTML={{
                                  __html: sanitizeRichTextHtml(
                                    s.secondColumnHtml
                                  ),
                                }}
                              />
                            ) : (
                              s.rightColumnText
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  s.extraTables &&
                  s.extraTables.length > 0 && (
                    <div
                      style={bodyAnim.styleVars as React.CSSProperties}
                      className={`z-25 my-auto space-y-2 max-w-[90%] mx-auto ${bodyAnim.className}`}
                    >
                      {s.extraTables.map((tbl, tIdx) => (
                        <table
                          key={tIdx}
                          className="w-full border-collapse border border-[#0A0A0A] text-xs sm:text-sm bg-transparent text-[#0A0A0A]"
                        >
                          <tbody>
                            {tbl.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="border border-[#0A0A0A] px-2.5 py-1.5 bg-transparent"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ))}
                    </div>
                  )
                )}

                {/* Embedded Video / Audio Clips in Slide Show */}
                {s.mediaClips && s.mediaClips.length > 0 && (
                  <div className="flex flex-wrap gap-3 my-2 z-10">
                    {s.mediaClips.map((clip) =>
                      clip.kind === 'video' ? (
                        <video
                          key={clip.id}
                          src={clip.dataUrl}
                          controls
                          className="max-h-56 border border-current bg-black"
                        />
                      ) : (
                        <audio
                          key={clip.id}
                          src={clip.dataUrl}
                          controls
                          className="w-full max-w-md"
                        />
                      )
                    )}
                  </div>
                )}

                {s.backgroundLayerVisible !== false && s.drawingDataUrl && (
                  <img
                    src={s.drawingDataUrl}
                    alt="Lukisan Slaid"
                    className="pointer-events-none absolute inset-0 w-full h-full object-fill z-20"
                  />
                )}

                {(s.slideLayers || [])
                  .filter((sl) => sl.visible && sl.dataUrl)
                  .map((sl) => (
                    <img
                      key={sl.id}
                      src={sl.dataUrl}
                      alt={sl.name}
                      style={{ zIndex: sl.zIndex }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-fill"
                    />
                  ))}

                {(s.arrowItems || [])
                  .filter((ar) => ar.visible !== false)
                  .map((ar, idx) => {
                    const arAnim = getBentangAnimClassAndVars(
                      resolveArrowAnimConfig(ar, idx),
                      true
                    );
                    return (
                      <div
                        key={ar.id}
                        style={{
                          left: `${ar.xPx}px`,
                          top: `${ar.yPx}px`,
                          width: `${ar.widthPx}px`,
                          height: `${ar.heightPx}px`,
                          zIndex: ar.zIndex ?? 22 + idx,
                          transform: ar.rotation
                            ? `rotate(${ar.rotation}deg)`
                            : undefined,
                          opacity:
                            ar.opacityPct !== undefined
                              ? Math.max(0, Math.min(1, 1 - ar.opacityPct / 100))
                              : 1,
                        }}
                        className="pointer-events-none absolute"
                      >
                        <div
                          style={arAnim.styleVars as React.CSSProperties}
                          className={`w-full h-full ${arAnim.className}`}
                        >
                          <ArrowSvg
                            presetId={ar.presetId}
                            color={ar.color}
                            strokeWidth={ar.strokeWidth}
                          />
                        </div>
                      </div>
                    );
                  })}

                <div className="flex items-center justify-between text-xs font-mono opacity-60 pt-2 border-t border-current/20 z-10">
                  <span>
                    PEJABAT · BENTANG 2.0 · TRANSISI:{' '}
                    {(s.transition || 'fade').toUpperCase()}
                  </span>
                  <span>
                    SLAID {slideShowIndex + 1} / {slides.length}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Presenter Notes Footer */}
          {showPresenterNotes && (
            <div className="max-w-5xl w-full mx-auto bg-white/10 border border-white/20 px-4 py-2.5 text-xs font-mono">
              <span className="font-bold text-white/80 mr-2">
                NOTA PEMBENTANG:
              </span>
              <span>
                {slides[slideShowIndex]?.speakerNotes ||
                  'Tiada nota pembentang bagi slaid ini.'}
              </span>
            </div>
          )}

          {/* Fullscreen Black / White Screen Overlay (B / W / Touch) */}
          {slideShowScreenOverlay !== 'none' && (
            <button
              type="button"
              onClick={() => setSlideShowScreenOverlay('none')}
              className={`fixed inset-0 z-[70] flex items-end justify-center p-6 cursor-pointer ${
                slideShowScreenOverlay === 'black'
                  ? 'bg-black text-white/80'
                  : 'bg-white text-slate-700'
              }`}
            >
              <span className="px-4 py-2 rounded-xl border border-current/25 text-xs font-bold">
                {slideShowScreenOverlay === 'black'
                  ? 'Skrin Hitam Aktif — Ketik skrin atau tekan B / ESC untuk kembali'
                  : 'Skrin Putih Aktif — Ketik skrin atau tekan W / ESC untuk kembali'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Main Bentang 2.0 Window Frame — Quick Bar + Responsive Sidebar + Top Stage */}
      <div className="rounded-[24px] overflow-visible border border-orange-200 bg-white/95 backdrop-blur-md shadow-[0_14px_34px_rgba(4,13,84,0.12)]">
        {/* Bar Alat Pantas (Quick Access Toolbar) */}
        <div className="relative rounded-t-[23px] bg-[#FFF7ED]/95 border-b border-orange-200 px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.past.length === 0}
              title="Buat Asal (Ctrl+Z)"
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 disabled:opacity-40 text-[13px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5 text-[#FA5500]" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={history.future.length === 0}
              title="Buat Semula (Ctrl+Y)"
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 disabled:opacity-40 text-[13px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5 text-[#FA5500]" />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSaveFormatDialogOpen(true)}
              title="Simpan / Eksport (Ctrl+S)"
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 text-[13px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-[#FA5500]" />
              <span className="hidden sm:inline">Simpan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSlideShowIndex(0);
                setIsSlideShowOpen(true);
              }}
              title="Mula Tayangan Dari Awal (F5)"
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] text-[13px] font-bold flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Tayangan</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNewSlideLayoutPicker((v) => !v)}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 text-[13px] font-bold flex items-center gap-1 cursor-pointer"
                title="Tambah Slaid Baharu Dengan Pilihan Susun Atur"
              >
                <Plus className="w-3.5 h-3.5 text-[#FA5500]" />
                <span>Slaid Baharu</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {showNewSlideLayoutPicker && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-full mt-1 z-[110] w-56 p-2 rounded-2xl bg-white border-2 border-[#FA5500] shadow-xl grid grid-cols-1 gap-1"
                >
                  {(
                    [
                      { id: 'title', label: 'Slaid Utama (Title Slide)' },
                      { id: 'title-body', label: 'Tajuk & Isi (Title & Content)' },
                      { id: 'two-column', label: 'Dua Kandungan (Two Content)' },
                      { id: 'comparison', label: 'Perbandingan (Comparison)' },
                      { id: 'image-caption', label: 'Imej & Keterangan' },
                      { id: 'title-only', label: 'Tajuk Sahaja' },
                      { id: 'blank', label: 'Kanvas Kosong' },
                    ] as Array<{ id: SlideLayoutType; label: string }>
                  ).map((lay) => (
                    <button
                      key={lay.id}
                      type="button"
                      onClick={() => handleAddSlide(lay.id)}
                      className="w-full px-2.5 py-1.5 text-left text-[13px] font-bold text-[#040D54] hover:bg-orange-50 rounded-xl cursor-pointer"
                    >
                      {lay.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsMultiSelectMode((v) => !v)}
              aria-pressed={isMultiSelectMode}
              title="Mod Pilih Banyak Bentuk untuk Gabung atau Kumpul"
              className={`min-h-[34px] px-2.5 py-1 rounded-xl border text-[13px] font-bold flex items-center gap-1 cursor-pointer ${
                isMultiSelectMode
                  ? 'bg-[#FA5500] text-white border-[#C93F00]'
                  : 'bg-white border-orange-200 text-[#040D54] hover:bg-orange-50'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>
                Pilih ({selectedVisualElementIds.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowSpeakerNotesEditor((v) => !v)}
              aria-pressed={showSpeakerNotesEditor}
              title="Buka / Tutup Nota Pembentang"
              className={`min-h-[34px] px-2.5 py-1 rounded-xl border text-[13px] font-bold flex items-center gap-1 cursor-pointer ${
                showSpeakerNotesEditor
                  ? 'bg-[#FA5500] text-white border-[#C93F00]'
                  : 'bg-white border-orange-200 text-[#040D54] hover:bg-orange-50'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Nota</span>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => stepBentangZoom(-10)}
              title="Zum Keluar"
              className="w-8 h-8 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 flex items-center justify-center cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleFitSlideToScreen}
              title="Sesuaikan Slaid ke Skrin (Fit)"
              className="min-h-[32px] px-2 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 text-[13px] font-mono font-bold tabular-nums cursor-pointer"
            >
              {editorZoomPct}%
            </button>
            <button
              type="button"
              onClick={() => stepBentangZoom(10)}
              title="Zum Masuk"
              className="w-8 h-8 rounded-xl bg-white border border-orange-200 text-[#040D54] hover:bg-orange-50 flex items-center justify-center cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Workspace Layout: Desktop Persistent Left Sidebar (md+) + Center/Right Slide Canvas */}
        <div className="flex flex-col md:flex-row items-stretch bg-[#FFF7ED]/40">
          <BentangSlideDesktopSidebar
            slides={slides}
            activeSlideIndex={activeSlideIndex}
            selectedSlideIds={selectedSlideIds}
            isOpenMobileSheet={showSlideList}
            onToggleMobileSheet={() => setShowSlideList((v) => !v)}
            onCloseMobileSheet={() => setShowSlideList(false)}
            onSelectSlide={(idx) => setActiveSlideIndex(idx)}
            onToggleSelectSlideId={handleToggleSelectSlideId}
            onSelectAllSlides={handleSelectAllSlides}
            onClearSelectedSlides={handleClearSelectedSlides}
            onBatchToggleHideSlides={handleBatchToggleHideSlides}
            onBatchDuplicateSlides={handleBatchDuplicateSlides}
            onBatchDeleteSlides={handleBatchDeleteSlides}
            onAddSlide={(layout) => handleAddSlide(layout || 'title-body')}
            onDuplicateSlide={handleDuplicateSlideAt}
            onDeleteSlide={handleDeleteSlideAt}
            onMoveSlideTo={handleMoveSlideTo}
            onToggleHideSlide={handleToggleHideSlideAt}
            onToggleLockSlide={handleToggleLockSlideAt}
            onChangeSlideLayout={handleChangeSlideLayoutAt}
            collectSlideImages={collectAllSlideImages}
            getThemeClasses={getSlideThemeClasses}
          />

          <div ref={workspaceScrollContainerRef} className="flex-1 min-w-0">
          {(() => {
            const naturalSlideW =
              slideWidthPx && slideHeightPx
                ? slideWidthPx <= slideHeightPx
                  ? 620
                  : aspectRatio === '4:3'
                  ? 768
                  : 960
                : aspectRatio === '4:3'
                ? 768
                : 960;
            const naturalSlideH =
              slideWidthPx && slideHeightPx
                ? Math.max(420, Math.round(naturalSlideW * (slideHeightPx / slideWidthPx)))
                : aspectRatio === '4:3'
                ? 576
                : 540;
            return (
          <WorkspaceScrollFrame
            scrollableMode={true}
            minContentWidth={naturalSlideW}
            minContentHeight={naturalSlideH}
            minInitialScale={0.18}
            minScale={0.2}
            maxScale={3.0}
            fitFullHeightInitially={true}
            showZoomResetButton={true}
            zoomResetPosition="bottom-left"
            enableDoubleTapReset={true}
            externalScale={manualZoomScale}
            fitSignal={fitSlideSignal}
            onScaleChange={(s) => setEditorZoomPct(Math.round(s * 100))}
            pageCount={slides.length}
            activePageIndex={activeSlideIndex}
            onChangePage={setActiveSlideIndex}
            pageLabelPrefix="Slaid"
            resetKey={`${activeWork.id}-${aspectRatio}-${slideWidthPx || 0}x${slideHeightPx || 0}`}
            viewportClassName="h-[calc(100dvh-212px)] sm:h-[calc(100dvh-220px)] min-h-[380px] bg-[#FFF7ED]/55"
            breathingClassName="px-5 pt-5 pb-28 pr-20 md:px-10 md:py-10"
            className="rounded-t-none rounded-b-none border-0 bg-[#FFF7ED]/40"
            contentClassName=""
          >
            <div className="overflow-visible w-full">
              <div className="w-full overflow-visible">
                {slides.map((slideItem, sIdx) => {
                  if (sIdx !== activeSlideIndex) {
                    return null;
                  }
                  const editorSlideAnim = getBentangAnimClassAndVars(
                    resolveSlideTransitionAnimConfig(currentSlide),
                    false
                  );
                  const editorTitleAnim = getBentangAnimClassAndVars(
                    resolveTitleAnimConfig(currentSlide),
                    false
                  );
                  const editorSubtitleAnim = getBentangAnimClassAndVars(
                    resolveSubtitleAnimConfig(currentSlide),
                    false
                  );
                  const editorBodyAnim = getBentangAnimClassAndVars(
                    resolveBodyAnimConfig(currentSlide),
                    false
                  );
                  const editorRightColAnim = getBentangAnimClassAndVars(
                    resolveRightColAnimConfig(currentSlide),
                    false
                  );

                  const editorHasVisualTextBoxes =
                    slideViewMode !== 'structured' &&
                    Boolean(
                      currentSlide.visualElements?.some(
                        (ve) =>
                          (ve.kind === 'textbox' &&
                            ve.spid !== 'user-taip-teks') ||
                          (ve.kind === 'shape' && Boolean(ve.text || ve.html))
                      )
                    );
                  const editorVisualCanvasLock =
                    editorHasVisualTextBoxes || slideViewMode === 'visual-canvas';

                  return (
                    <div key={slideItem.id} className="w-full shrink-0 px-1">
            {/* Auto-Expanding Slide Canvas (Displays All PPTX Images, Visual Elements, Shapes, Animations, Text & Tables) */}
            <div
              ref={activeSlideBoxRef}
              key={`editor-slide-${currentSlide.id}-${animReplayKey}`}
              onClick={() => {
                setSelectedVisualElementId(null);
                setSelectedVisualElementIds([]);
                setSelectedArrowId(null);
                setEditingTextArtId(null);
                setEditingTaipTeksId(null);
                setEditingVeTextBoxId(null);
              }}
              style={{
                ...slidePaddingStyle,
                color: currentSlide.fontColor || undefined,
                width: `${naturalSlideW}px`,
                minHeight: `${naturalSlideH}px`,
                ...(slideWidthPx && slideHeightPx
                  ? { aspectRatio: `${slideWidthPx} / ${slideHeightPx}` }
                  : {}),
                ...(editorSlideAnim.styleVars as React.CSSProperties),
              }}
              className={`relative mx-auto ${
                slideWidthPx && slideHeightPx
                  ? ''
                  : editorHasVisualTextBoxes ||
                    (currentSlide.visualElements &&
                      currentSlide.visualElements.length > 0)
                  ? aspectRatio === '4:3'
                    ? 'aspect-[4/3]'
                    : 'aspect-video'
                  : ''
              } h-auto border border-orange-200 shadow-[0_14px_34px_rgba(4,13,84,0.14)] flex flex-col justify-between overflow-visible ${getSlideThemeClasses(
                currentSlide.theme
              )} ${editorSlideAnim.className} ${
                showGridlines
                  ? 'bg-[linear-gradient(to_right,rgba(11,29,58,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(11,29,58,0.08)_1px,transparent_1px)] bg-[size:24px_24px]'
                  : ''
              }`}
            >
              {/* Slide Background Layer (Solid, Gradient, or Image + Transparency) */}
              {currentSlide.backgroundLayerVisible !== false &&
                (currentSlide.pageColor ||
                  currentSlide.backgroundGradient ||
                  currentSlide.backgroundImageUrl) && (
                  <div
                    style={{
                      backgroundColor: currentSlide.pageColor || undefined,
                      backgroundImage: currentSlide.backgroundImageUrl
                        ? `url(${currentSlide.backgroundImageUrl})`
                        : currentSlide.backgroundGradient || undefined,
                      backgroundSize: currentSlide.backgroundImageUrl ? 'contain' : 'cover',
                      backgroundRepeat: 'no-repeat',
                      backgroundPosition: 'center',
                      opacity: Math.max(
                        0,
                        Math.min(
                          1,
                          1 - (currentSlide.backgroundTransparency ?? 0) / 100
                        )
                      ),
                    }}
                    className="absolute inset-0 pointer-events-none z-0"
                  />
                )}
              {/* Slide Header Inputs (only shown when non-blank layout and not already positioned in visualElements) */}
              {!editorHasVisualTextBoxes &&
                (currentSlide.layout !== 'blank' ||
                  Boolean(currentSlide.title?.trim()) ||
                  Boolean(currentSlide.subtitle?.trim())) && (
                <div className="space-y-1.5 z-10">
                  <div
                    style={editorTitleAnim.styleVars as React.CSSProperties}
                    className={editorTitleAnim.className}
                  >
                    <RichEditableField
                      fieldId="title"
                      singleLine={true}
                      syncKey={`${currentSlide.id}-title-${bentangHistorySyncVersion}`}
                      valueText={currentSlide.title || ''}
                      valueHtml={currentSlide.titleHtml}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedVisualElementId(null);
                        setEditingTaipTeksId(null);
                        setActiveAnimTargetId('title');
                      }}
                      onFocus={() => {
                        setSelectedVisualElementId(null);
                        setEditingTaipTeksId(null);
                        setActiveAnimTargetId('title');
                      }}
                      onCommit={(nextText, nextHtml) => {
                        setActiveAnimTargetId('title');
                        activateWritingHomeMode();
                        updateCurrentSlide({
                          title: nextText,
                          titleHtml: nextHtml,
                        });
                      }}
                      onSelectionSave={(el, range, hasHighlight) => {
                        savedBentangSelectionRef.current = {
                          field: 'title',
                          el,
                          range,
                          hasHighlight,
                        };
                        if (hasHighlight) activateWritingHomeMode();
                      }}
                      placeholder=""
                      style={{
                        textAlign: currentSlide.textAlign,
                        color: currentSlide.fontColor || undefined,
                        backgroundColor: currentSlide.fontBgColor || undefined,
                        fontFamily: resolvePejabatFontCss(currentSlide.fontFamily),
                        textDecorationLine:
                          [
                            currentSlide.Underline ? 'underline' : '',
                            currentSlide.Strike ? 'line-through' : '',
                          ]
                            .filter(Boolean)
                            .join(' ') || undefined,
                        letterSpacing:
                          currentSlide.letterSpacingPx !== undefined
                            ? `${currentSlide.letterSpacingPx}px`
                            : undefined,
                      }}
                      className={`w-full min-h-[1.6em] bg-transparent border-b border-transparent focus:border-current text-lg sm:text-2xl font-bold focus:outline-none ${
                        currentSlide.Bold ? 'font-extrabold' : ''
                      } ${currentSlide.Italic ? 'italic' : ''}`}
                    />
                  </div>
                  <div
                    style={editorSubtitleAnim.styleVars as React.CSSProperties}
                    className={editorSubtitleAnim.className}
                  >
                    <RichEditableField
                      fieldId="subtitle"
                      singleLine={true}
                      syncKey={`${currentSlide.id}-subtitle-${bentangHistorySyncVersion}`}
                      valueText={currentSlide.subtitle || ''}
                      valueHtml={currentSlide.subtitleHtml}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedVisualElementId(null);
                        setEditingTaipTeksId(null);
                        setActiveAnimTargetId('subtitle');
                      }}
                      onFocus={() => {
                        setSelectedVisualElementId(null);
                        setEditingTaipTeksId(null);
                        setActiveAnimTargetId('subtitle');
                      }}
                      onCommit={(nextText, nextHtml) => {
                        setActiveAnimTargetId('subtitle');
                        activateWritingHomeMode();
                        updateCurrentSlide({
                          subtitle: nextText,
                          subtitleHtml: nextHtml,
                        });
                      }}
                      onSelectionSave={(el, range, hasHighlight) => {
                        savedBentangSelectionRef.current = {
                          field: 'subtitle',
                          el,
                          range,
                          hasHighlight,
                        };
                        if (hasHighlight) activateWritingHomeMode();
                      }}
                      placeholder=""
                      style={{
                        textAlign: currentSlide.textAlign,
                        color: currentSlide.fontColor || undefined,
                        backgroundColor: currentSlide.fontBgColor || undefined,
                        fontFamily: resolvePejabatFontCss(currentSlide.fontFamily),
                        fontWeight: currentSlide.Bold ? 700 : undefined,
                        fontStyle: currentSlide.Italic ? 'italic' : undefined,
                        textDecorationLine:
                          [
                            currentSlide.Underline ? 'underline' : '',
                            currentSlide.Strike ? 'line-through' : '',
                          ]
                            .filter(Boolean)
                            .join(' ') || undefined,
                        letterSpacing:
                          currentSlide.letterSpacingPx !== undefined
                            ? `${currentSlide.letterSpacingPx}px`
                            : undefined,
                      }}
                      className="w-full min-h-[1.4em] bg-transparent border-b border-transparent focus:border-current text-xs sm:text-sm opacity-85 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 1. Full-Slide Visual Elements Layer (Images, Shapes, TextArt can be placed in every corner of the slide) */}
              {(slideViewMode === 'hybrid' ||
                slideViewMode === 'visual-canvas') &&
                renderVisualElementsCanvas(currentSlide, true, animReplayKey)}

              {/* Extra tables when visual canvas hides stacked body textarea */}
              {editorVisualCanvasLock &&
                currentSlide.extraTables &&
                currentSlide.extraTables.length > 0 && (
                  <div
                    style={editorBodyAnim.styleVars as React.CSSProperties}
                    className={`z-25 my-auto space-y-2 max-w-[92%] mx-auto ${editorBodyAnim.className}`}
                  >
                    {currentSlide.extraTables.map((extraTbl, tIdx) => (
                      <div
                        key={tIdx}
                        className="overflow-x-auto bg-transparent text-[#0A0A0A]"
                      >
                        <table className="w-full border-collapse border border-[#0A0A0A] text-xs">
                          <tbody>
                            {extraTbl.map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="border border-[#0A0A0A] p-1.5 bg-transparent"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                )}

              {/* 2. Free Text & Table Editor Across the Slide */}
              {!editorVisualCanvasLock && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 z-10">
                  <div
                    style={editorBodyAnim.styleVars as React.CSSProperties}
                    className={`${
                      currentSlide.layout === 'two-column' ||
                      currentSlide.layout === 'comparison' ||
                      Boolean(currentSlide.rightColumnText?.trim())
                        ? currentSlide.layout === 'comparison'
                          ? 'md:col-span-6 flex flex-col gap-3'
                          : 'md:col-span-7 flex flex-col gap-3'
                        : 'md:col-span-12 flex flex-col gap-3'
                    } ${editorBodyAnim.className}`}
                  >
                    {currentSlide.layout === 'comparison' && (
                      <input
                        type="text"
                        value={currentSlide.comparisonLeftTitle || ''}
                        onChange={(e) =>
                          updateCurrentSlide({ comparisonLeftTitle: e.target.value })
                        }
                        placeholder="Tajuk Lajur Kiri (Pilihan A)"
                        className="w-full px-2 py-1 text-sm font-bold bg-transparent border-b-2 border-[#FA5500] focus:outline-none"
                      />
                    )}
                    <RichEditableField
                      fieldId="body"
                      singleLine={false}
                      syncKey={`${currentSlide.id}-body-${bentangHistorySyncVersion}`}
                      valueText={currentSlide.bodyText || ''}
                      valueHtml={currentSlide.bodyHtml}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedVisualElementId(null);
                        setSelectedArrowId(null);
                        setEditingTextArtId(null);
                        setEditingTaipTeksId(null);
                        setActiveAnimTargetId('body');
                      }}
                      onFocus={() => {
                        setSelectedVisualElementId(null);
                        setEditingTaipTeksId(null);
                        setActiveAnimTargetId('body');
                      }}
                      onCommit={(nextText, nextHtml) => {
                        setActiveAnimTargetId('body');
                        activateWritingHomeMode();
                        updateCurrentSlide({
                          bodyText: nextText,
                          bodyHtml: nextHtml,
                        });
                      }}
                      onSelectionSave={(el, range, hasHighlight) => {
                        savedBentangSelectionRef.current = {
                          field: 'body',
                          el,
                          range,
                          hasHighlight,
                        };
                        if (hasHighlight) activateWritingHomeMode();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                          e.preventDefault();
                          handleBentangIndentStep(
                            e.shiftKey ? -DEFAULT_INDENT_STEP_PX : DEFAULT_INDENT_STEP_PX
                          );
                        }
                      }}
                      placeholder=""
                      style={{
                        textAlign: currentSlide.textAlign,
                        color: currentSlide.fontColor || undefined,
                        backgroundColor: currentSlide.fontBgColor || undefined,
                        fontFamily: resolvePejabatFontCss(currentSlide.fontFamily),
                        fontSize: currentSlide.fontSizePt
                          ? `${currentSlide.fontSizePt}pt`
                          : undefined,
                        fontWeight: currentSlide.Bold ? 700 : undefined,
                        fontStyle: currentSlide.Italic ? 'italic' : undefined,
                        textDecorationLine:
                          [
                            currentSlide.Underline ? 'underline' : '',
                            currentSlide.Strike ? 'line-through' : '',
                          ]
                            .filter(Boolean)
                            .join(' ') || undefined,
                        lineHeight: currentSlide.lineHeight || undefined,
                        letterSpacing:
                          currentSlide.letterSpacingPx !== undefined
                            ? `${currentSlide.letterSpacingPx}px`
                            : undefined,
                        paddingLeft: currentSlide.indentPx
                          ? `${10 + currentSlide.indentPx}px`
                          : undefined,
                        marginBottom: currentSlide.paragraphSpacingPx
                          ? `${currentSlide.paragraphSpacingPx}px`
                          : undefined,
                      }}
                      className="w-full flex-1 min-h-[360px] bg-transparent text-[#0A0A0A] border-0 p-1 text-xs sm:text-sm leading-relaxed focus:outline-none"
                    />



                    {/* Additional Tables / Chart Data Tables from Imported PPTX */}
                    {currentSlide.extraTables &&
                      currentSlide.extraTables.map((extraTbl, tIdx) => (
                        <div
                          key={tIdx}
                          className="overflow-x-auto bg-transparent text-[#0A0A0A]"
                        >
                          <table className="w-full border-collapse border border-[#0A0A0A] text-xs">
                            <tbody>
                              {extraTbl.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="border border-[#0A0A0A] p-1.5 bg-transparent"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}
                  </div>

                  {/* Optional Second Column (two-column, comparison, or non-empty rightColumnText) */}
                  {(currentSlide.layout === 'two-column' ||
                    currentSlide.layout === 'comparison' ||
                    Boolean(currentSlide.rightColumnText?.trim())) && (
                    <div
                      style={editorRightColAnim.styleVars as React.CSSProperties}
                      className={`${
                        currentSlide.layout === 'comparison' ? 'md:col-span-6' : 'md:col-span-5'
                      } flex flex-col justify-center gap-3 ${editorRightColAnim.className}`}
                    >
                      {currentSlide.layout === 'comparison' && (
                        <input
                          type="text"
                          value={currentSlide.comparisonRightTitle || ''}
                          onChange={(e) =>
                            updateCurrentSlide({ comparisonRightTitle: e.target.value })
                          }
                          placeholder="Tajuk Lajur Kanan (Pilihan B)"
                          className="w-full px-2 py-1 text-sm font-bold bg-transparent border-b-2 border-[#040D54] focus:outline-none"
                        />
                      )}
                      <RichEditableField
                        fieldId="rightColumn"
                        singleLine={false}
                        syncKey={`${currentSlide.id}-rightCol-${bentangHistorySyncVersion}`}
                        valueText={currentSlide.rightColumnText || ''}
                        valueHtml={currentSlide.secondColumnHtml}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedVisualElementId(null);
                          setEditingTaipTeksId(null);
                          setActiveAnimTargetId('rightColumn');
                        }}
                        onFocus={() => {
                          setSelectedVisualElementId(null);
                          setEditingTaipTeksId(null);
                          setActiveAnimTargetId('rightColumn');
                        }}
                        onCommit={(nextText, nextHtml) => {
                          setActiveAnimTargetId('rightColumn');
                          activateWritingHomeMode();
                          updateCurrentSlide({
                            rightColumnText: nextText,
                            secondColumnHtml: nextHtml,
                          });
                        }}
                        onSelectionSave={(el, range, hasHighlight) => {
                          savedBentangSelectionRef.current = {
                            field: 'rightColumn',
                            el,
                            range,
                            hasHighlight,
                          };
                          if (hasHighlight) activateWritingHomeMode();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                            e.preventDefault();
                            handleBentangIndentStep(
                              e.shiftKey ? -DEFAULT_INDENT_STEP_PX : DEFAULT_INDENT_STEP_PX
                            );
                          }
                        }}
                        placeholder=""
                        style={{
                          textAlign: currentSlide.textAlign,
                          color: currentSlide.fontColor || undefined,
                          backgroundColor: currentSlide.fontBgColor || undefined,
                          fontFamily: resolvePejabatFontCss(currentSlide.fontFamily),
                          fontSize: currentSlide.fontSizePt
                            ? `${currentSlide.fontSizePt}pt`
                            : undefined,
                          fontWeight: currentSlide.Bold ? 700 : undefined,
                          fontStyle: currentSlide.Italic ? 'italic' : undefined,
                          textDecorationLine:
                            [
                              currentSlide.Underline ? 'underline' : '',
                              currentSlide.Strike ? 'line-through' : '',
                            ]
                              .filter(Boolean)
                              .join(' ') || undefined,
                          lineHeight: currentSlide.lineHeight || undefined,
                          letterSpacing:
                            currentSlide.letterSpacingPx !== undefined
                              ? `${currentSlide.letterSpacingPx}px`
                              : undefined,
                          paddingLeft: currentSlide.indentPx
                            ? `${10 + currentSlide.indentPx}px`
                            : undefined,
                          marginBottom: currentSlide.paragraphSpacingPx
                            ? `${currentSlide.paragraphSpacingPx}px`
                            : undefined,
                        }}
                        className="w-full flex-1 min-h-[110px] bg-transparent text-[#0A0A0A] border-0 p-2 text-xs sm:text-sm leading-relaxed focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Embedded Video / Audio Clips on Slide */}
              {currentSlide.mediaClips && currentSlide.mediaClips.length > 0 && (
                <div className="z-10 my-2 p-2 bg-white/95 text-[#0A0A0A] border border-[#0A0A0A] space-y-1.5">
                  <span className="text-xs font-mono font-bold text-[#0B1D3A]">
                    MEDIA AUDIO / VIDEO SLAID ({currentSlide.mediaClips.length}):
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {currentSlide.mediaClips.map((clip) =>
                      clip.kind === 'video' ? (
                        <video
                          key={clip.id}
                          src={clip.dataUrl}
                          controls
                          className="max-h-48 border border-[#0A0A0A] bg-black"
                        />
                      ) : (
                        <audio
                          key={clip.id}
                          src={clip.dataUrl}
                          controls
                          className="w-full max-w-md"
                        />
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Free-Floating Editable Slide Table Wrapper (Absolute Positioning + Top Drag Handle) */}
              {currentSlide.tableData &&
                currentSlide.tableData.length > 0 &&
                (() => {
                  const selRange = slideTableRange
                    ? {
                        minR: Math.min(slideTableRange.startR, slideTableRange.endR),
                        maxR: Math.max(slideTableRange.startR, slideTableRange.endR),
                        minC: Math.min(slideTableRange.startC, slideTableRange.endC),
                        maxC: Math.max(slideTableRange.startC, slideTableRange.endC),
                      }
                    : activeSlideTableCell
                    ? {
                        minR: activeSlideTableCell.rowIndex,
                        maxR: activeSlideTableCell.rowIndex,
                        minC: activeSlideTableCell.colIndex,
                        maxC: activeSlideTableCell.colIndex,
                      }
                    : null;
                  const isMultiSel = Boolean(
                    selRange &&
                      (selRange.maxR > selRange.minR ||
                        selRange.maxC > selRange.minC)
                  );
                  const colCount = currentSlide.tableData![0]?.length || 1;
                  const activeDrag =
                    draggingTablePos && draggingTablePos.slideId === currentSlide.id
                      ? draggingTablePos
                      : null;
                  const tblLeft = activeDrag
                    ? activeDrag.xPct
                    : currentSlide.tablePosX ?? 5;
                  const tblTop = activeDrag
                    ? activeDrag.yPct
                    : currentSlide.tablePosY ?? 15;
                  const tblWidth = currentSlide.tableWidthPct ?? 90;

                  const editorTableAnim = getBentangAnimClassAndVars(
                    resolveTableAnimConfig(currentSlide),
                    false
                  );

                  return (
                    <div
                      ref={slideTableWrapperRef}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveAnimTargetId('table');
                      }}
                      style={{
                        position: 'absolute',
                        top: `${tblTop}%`,
                        left: `${tblLeft}%`,
                        width: `${tblWidth}%`,
                        zIndex: 20,
                        fontFamily: resolvePejabatFontCss(currentSlide.fontFamily),
                      }}
                      className="slide-table-wrapper bg-transparent text-[#0A0A0A] overflow-visible"
                    >
                      {/* Top Bar with Dedicated Drag Handle (✥ Gerak) + Julat Pilihan */}
                      <div
                        onPointerDown={startSlideTableMoveDrag}
                        style={{ touchAction: 'none' }}
                        title="Pegang & seret untuk mengubah kedudukan jadual pada kanvas"
                        className="print:hidden flex flex-wrap items-center justify-between gap-2 px-2 py-1 bg-white/95 border border-b-0 border-[#0A0A0A] text-[11px] font-mono cursor-grab active:cursor-grabbing select-none"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            role="button"
                            aria-label="Seret untuk alih kedudukan jadual"
                            style={{ touchAction: 'none' }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white text-[#0A0A0A] border border-[#0A0A0A] font-sans font-bold text-[11px] cursor-grab active:cursor-grabbing"
                          >
                            <Move className="w-3 h-3" />
                            <span>✥ Gerak</span>
                          </span>
                          {selRange ? (
                            <span className="font-bold text-[#0A0A0A]">
                              Julat Pilihan: B{selRange.minR + 1}L{selRange.minC + 1}
                              {isMultiSel
                                ? `:B${selRange.maxR + 1}L${selRange.maxC + 1}`
                                : ''}
                            </span>
                          ) : (
                            <span className="font-semibold text-slate-600">
                              Jadual
                            </span>
                          )}
                        </div>
                        {selRange && (
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSlideTableRange(null);
                              setActiveSlideTableCell(null);
                              setIsSlideMultiSelectMode(false);
                            }}
                            className="px-2 py-0.5 bg-white text-[#0A0A0A] border border-slate-400 rounded font-sans font-bold hover:bg-slate-100 cursor-pointer"
                          >
                            Tutup Pilihan
                          </button>
                        )}
                      </div>

                      {/* Table Cells Area (Isolated from Drag Handle — Clicking/Typing edits cells normally) */}
                      <div
                        style={editorTableAnim.styleVars as React.CSSProperties}
                        className={`overflow-x-auto ${editorTableAnim.className}`}
                      >
                        <table className="w-full border-collapse text-xs bg-transparent">
                          {selRange && (
                            <thead className="print:hidden">
                              <tr>
                                <th
                                  onClick={() => {
                                    setBentangGarisScope('selection');
                                    setSlideTableRange({
                                      startR: 0,
                                      startC: 0,
                                      endR: currentSlide.tableData!.length - 1,
                                      endC: colCount - 1,
                                    });
                                  }}
                                  className="w-6 h-5 bg-slate-100 text-[#0A0A0A] border border-[#0A0A0A] text-[10px] font-mono font-bold text-center cursor-pointer"
                                  title="Pilih seluruh meja"
                                >
                                  #
                                </th>
                                {Array.from({ length: colCount }, (_, ci) => {
                                  const isColSelected =
                                    ci >= selRange.minC && ci <= selRange.maxC;
                                  return (
                                    <th
                                      key={ci}
                                      onClick={() => {
                                        setBentangGarisScope('selection');
                                        setSlideTableRange({
                                          startR: 0,
                                          startC: ci,
                                          endR: currentSlide.tableData!.length - 1,
                                          endC: ci,
                                        });
                                      }}
                                      className={`h-5 border border-[#0A0A0A] text-[10px] font-mono font-bold text-center cursor-pointer transition-colors ${
                                        isColSelected
                                          ? 'bg-slate-200 text-[#0A0A0A] underline'
                                          : 'bg-white text-[#0A0A0A] hover:bg-slate-100'
                                      }`}
                                    >
                                      {String.fromCharCode(65 + ci)}
                                    </th>
                                  );
                                })}
                              </tr>
                            </thead>
                          )}
                          <tbody>
                            {currentSlide.tableData!.map((row, rIdx) => {
                              const rHeight = currentSlide.tableRowHeights?.[rIdx];
                              const isRowSelected = Boolean(
                                selRange &&
                                  rIdx >= selRange.minR &&
                                  rIdx <= selRange.maxR
                              );
                              return (
                                <tr
                                  key={rIdx}
                                  style={
                                    rHeight ? { height: `${rHeight}px` } : undefined
                                  }
                                >
                                  {selRange && (
                                    <th
                                      onClick={() => {
                                        setBentangGarisScope('selection');
                                        setSlideTableRange({
                                          startR: rIdx,
                                          startC: 0,
                                          endR: rIdx,
                                          endC: colCount - 1,
                                        });
                                      }}
                                      className={`print:hidden w-6 border border-[#0A0A0A] text-[10px] font-mono font-bold text-center cursor-pointer transition-colors ${
                                        isRowSelected
                                          ? 'bg-slate-200 text-[#0A0A0A]'
                                          : 'bg-white text-[#0A0A0A] hover:bg-slate-100'
                                      }`}
                                    >
                                      {rIdx + 1}
                                    </th>
                                  )}
                                  {row.map((cell, cIdx) => {
                                    const cWidth = currentSlide.tableColWidths?.[cIdx];
                                    const cellFill =
                                      currentSlide.tableCellColors?.[`${rIdx}-${cIdx}`];
                                    const cellBorder =
                                      currentSlide.tableCellBorders?.[`${rIdx}-${cIdx}`];
                                    const inSel = Boolean(
                                      selRange &&
                                        rIdx >= selRange.minR &&
                                        rIdx <= selRange.maxR &&
                                        cIdx >= selRange.minC &&
                                        cIdx <= selRange.maxC
                                    );
                                    const isTL = Boolean(
                                      selRange &&
                                        rIdx === selRange.minR &&
                                        cIdx === selRange.minC
                                    );
                                    const isBR = Boolean(
                                      selRange &&
                                        rIdx === selRange.maxR &&
                                        cIdx === selRange.maxC
                                    );
                                    const boxShadows: string[] = [];
                                    if (inSel && selRange) {
                                      if (rIdx === selRange.minR)
                                        boxShadows.push('inset 0 2px 0 0 #0B1D3A');
                                      if (rIdx === selRange.maxR)
                                        boxShadows.push('inset 0 -2px 0 0 #0B1D3A');
                                      if (cIdx === selRange.minC)
                                        boxShadows.push('inset 2px 0 0 0 #0B1D3A');
                                      if (cIdx === selRange.maxC)
                                        boxShadows.push('inset -2px 0 0 0 #0B1D3A');
                                    }
                                    return (
                                      <td
                                        key={cIdx}
                                        data-bentang-cell={`${rIdx}-${cIdx}`}
                                        onDoubleClick={() =>
                                          handleTableCellDoubleClick(rIdx, cIdx)
                                        }
                                        onPointerDown={(e) => {
                                          if (e.button !== undefined && e.button !== 0) return;
                                          e.stopPropagation();
                                          activateTableFocusMode();
                                          setBentangGarisScope('selection');
                                          handleTableCellPointerDown(rIdx, cIdx);
                                          if (e.shiftKey && (slideTableRange || activeSlideTableCell)) {
                                            const anchorR =
                                              slideTableRange?.startR ??
                                              activeSlideTableCell!.rowIndex;
                                            const anchorC =
                                              slideTableRange?.startC ??
                                              activeSlideTableCell!.colIndex;
                                            setSlideTableRange({
                                              startR: anchorR,
                                              startC: anchorC,
                                              endR: rIdx,
                                              endC: cIdx,
                                            });
                                            isDraggingSlideTableCellsRef.current = false;
                                            return;
                                          }
                                          isDraggingSlideTableCellsRef.current = true;
                                          slideTableDragAnchorRef.current = {
                                            r: rIdx,
                                            c: cIdx,
                                          };
                                          setSlideTableRange({
                                            startR: rIdx,
                                            startC: cIdx,
                                            endR: rIdx,
                                            endC: cIdx,
                                          });
                                        }}
                                        onPointerEnter={() => {
                                          if (
                                            isDraggingSlideTableCellsRef.current &&
                                            slideTableDragAnchorRef.current
                                          ) {
                                            handleTableCellPointerUp();
                                            setBentangGarisScope('selection');
                                            setSlideTableRange({
                                              startR: slideTableDragAnchorRef.current.r,
                                              startC: slideTableDragAnchorRef.current.c,
                                              endR: rIdx,
                                              endC: cIdx,
                                            });
                                          }
                                        }}
                                        onPointerUp={handleTableCellPointerUp}
                                        onPointerLeave={handleTableCellPointerUp}
                                        style={{
                                          borderTop:
                                            cellBorder?.borderTop ??
                                            '1px solid #0A0A0A',
                                          borderRight:
                                            cellBorder?.borderRight ??
                                            '1px solid #0A0A0A',
                                          borderBottom:
                                            cellBorder?.borderBottom ??
                                            '1px solid #0A0A0A',
                                          borderLeft:
                                            cellBorder?.borderLeft ??
                                            '1px solid #0A0A0A',
                                          boxShadow:
                                            boxShadows.length > 0
                                              ? boxShadows.join(', ')
                                              : undefined,
                                          ...(cWidth
                                            ? {
                                                width: `${cWidth}px`,
                                                minWidth: `${cWidth}px`,
                                              }
                                            : {}),
                                          backgroundColor: cellFill
                                            ? cellFill
                                            : inSel
                                            ? isMultiSel
                                              ? 'rgba(59, 113, 246, 0.14)'
                                              : 'rgba(59, 113, 246, 0.06)'
                                            : undefined,
                                          color: cellFill ? '#0A0A0A' : undefined,
                                        }}
                                        className={`relative overflow-visible p-1 ${
                                          unlockedSlideTableResize &&
                                          (unlockedSlideTableResize.colIndex === cIdx ||
                                            unlockedSlideTableResize.rowIndex === rIdx)
                                            ? 'ring-1 ring-[#FA5500]'
                                            : ''
                                        }`}
                                      >
                                        {isTL && (
                                          <div
                                            role="slider"
                                            aria-label="Seret penjuru kiri atas"
                                            onPointerDown={(e) =>
                                              startSlideTableCornerDrag('tl', e)
                                            }
                                            onClick={(e) => e.stopPropagation()}
                                            className="absolute -top-3.5 -left-3.5 w-7 h-7 flex items-center justify-center touch-none cursor-nwse-resize z-30"
                                          >
                                            <span className="w-3.5 h-3.5 rounded-full bg-white border-[2.5px] border-[#0B1D3A] shadow-[0_1px_4px_rgba(4,13,84,0.45)]" />
                                          </div>
                                        )}
                                        {isBR && (
                                          <div
                                            role="slider"
                                            aria-label="Seret penjuru kanan bawah"
                                            onPointerDown={(e) =>
                                              startSlideTableCornerDrag('br', e)
                                            }
                                            onClick={(e) => e.stopPropagation()}
                                            className="absolute -bottom-3.5 -right-3.5 w-7 h-7 flex items-center justify-center touch-none cursor-nwse-resize z-30"
                                          >
                                            <span className="w-3.5 h-3.5 rounded-full bg-white border-[2.5px] border-[#0B1D3A] shadow-[0_1px_4px_rgba(4,13,84,0.45)]" />
                                          </div>
                                        )}
                                        <input
                                          type="text"
                                          value={cell}
                                          onFocus={() => {
                                            activateTableFocusMode();
                                            setBentangGarisScope('selection');
                                            setActiveSlideTableCell({
                                              rowIndex: rIdx,
                                              colIndex: cIdx,
                                            });
                                            setSlideTableRange((prev) => {
                                              if (
                                                prev &&
                                                (prev.startR !== prev.endR ||
                                                  prev.startC !== prev.endC)
                                              ) {
                                                return prev;
                                              }
                                              return {
                                                startR: rIdx,
                                                startC: cIdx,
                                                endR: rIdx,
                                                endC: cIdx,
                                              };
                                            });
                                          }}
                                          onChange={(e) => {
                                            const nextTable =
                                              currentSlide.tableData!.map((r, ri) =>
                                                ri === rIdx
                                                  ? r.map((c, ci) =>
                                                      ci === cIdx
                                                        ? e.target.value
                                                        : c
                                                    )
                                                  : r
                                              );
                                            updateCurrentSlide({
                                              tableData: nextTable,
                                            });
                                          }}
                                          onSelect={() => {
                                            activateTableFocusMode();
                                          }}
                                          style={{
                                            ...(cellFill ? { color: '#0A0A0A' } : {}),
                                            fontSize: currentSlide.fontSizePt
                                              ? `${currentSlide.fontSizePt}pt`
                                              : undefined,
                                          }}
                                          className="w-full bg-transparent focus:outline-none"
                                        />
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Table Bottom-Right Width Resize Handle + Live Resize Dimension Badge */}
                      {liveTableResizeBadge && (
                        <div className="absolute -bottom-8 right-0 bg-[#0f1c30] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-md shadow-[0_4px_12px_rgba(15,28,48,0.35)] border border-white/20 whitespace-nowrap pointer-events-none select-none z-[90]">
                          {liveTableResizeBadge.w} × {liveTableResizeBadge.h} px
                        </div>
                      )}
                      <div
                        data-ve-handle="table-width-resize"
                        title="Seret bucu ini untuk laras lebar jadual"
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const slideEl = activeSlideBoxRef.current;
                          const wrapEl = slideTableWrapperRef.current;
                          if (!slideEl || !wrapEl) return;
                          const slideW = Math.max(1, slideEl.getBoundingClientRect().width);
                          const startX = e.clientX;
                          const origWidthPct = currentSlide.tableWidthPct ?? 90;
                          const origRect = wrapEl.getBoundingClientRect();
                          setLiveTableResizeBadge({
                            w: Math.round(origRect.width),
                            h: Math.round(origRect.height),
                          });
                          const onMove = (ev: PointerEvent) => {
                            const dxPct = ((ev.clientX - startX) / slideW) * 100;
                            const nextWPct = Number(
                              Math.max(25, Math.min(160, origWidthPct + dxPct)).toFixed(2)
                            );
                            updateCurrentSlide({ tableWidthPct: nextWPct });
                            const liveR = slideTableWrapperRef.current?.getBoundingClientRect();
                            if (liveR) {
                              const pw = Math.round(liveR.width);
                              const ph = Math.round(liveR.height);
                              setLiveTableResizeBadge((prev) =>
                                prev && prev.w === pw && prev.h === ph
                                  ? prev
                                  : { w: pw, h: ph }
                              );
                            }
                          };
                          const onUp = () => {
                            window.removeEventListener('pointermove', onMove);
                            window.removeEventListener('pointerup', onUp);
                            window.removeEventListener('pointercancel', onUp);
                            setLiveTableResizeBadge(null);
                          };
                          window.addEventListener('pointermove', onMove);
                          window.addEventListener('pointerup', onUp);
                          window.addEventListener('pointercancel', onUp);
                        }}
                        className="print:hidden absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-white border-2 border-[#FA5500] rounded-sm cursor-nwse-resize z-30 touch-none hover:bg-[#FA5500]"
                      />
                    </div>
                  );
                })()}

              {/* Freehand Drawing Overlay Canvas (Base Background Draw Layer) */}
              <canvas
                ref={drawCanvasRef}
                width={960}
                height={540}
                onPointerDown={handleDrawPointerDown}
                onPointerMove={handleDrawPointerMove}
                onPointerUp={handleDrawPointerUp}
                onPointerCancel={handleDrawPointerUp}
                className={`absolute inset-0 w-full h-full z-20 ${
                  currentSlide.backgroundLayerVisible === false ? 'hidden' : ''
                } ${
                  activeDrawTool !== 'select' &&
                  activeSlidePaintLayerId === 'slide-background' &&
                  !currentSlide.backgroundLayerLocked
                    ? 'cursor-crosshair pointer-events-auto touch-none'
                    : 'pointer-events-none'
                }`}
              />

              {/* Custom Slide Paint Layers (Added from Layer Panel) */}
              {(currentSlide.slideLayers || []).map((sl) => (
                <canvas
                  key={sl.id}
                  ref={(el) => {
                    slidePaintCanvasRefs.current[sl.id] = el;
                  }}
                  width={960}
                  height={540}
                  onPointerDown={handleDrawPointerDown}
                  onPointerMove={handleDrawPointerMove}
                  onPointerUp={handleDrawPointerUp}
                  onPointerCancel={handleDrawPointerUp}
                  style={{ zIndex: sl.zIndex }}
                  className={`absolute inset-0 w-full h-full ${
                    !sl.visible ? 'hidden' : ''
                  } ${
                    activeDrawTool !== 'select' &&
                    activeSlidePaintLayerId === sl.id &&
                    !sl.locked
                      ? 'cursor-crosshair pointer-events-auto touch-none'
                      : 'pointer-events-none'
                  }`}
                />
              ))}

              {/* Arrow Overlays from Tab Draw (Alatan) */}
              {(currentSlide.arrowItems || [])
                .filter((ar) => ar.visible !== false)
                .map((ar, idx) => {
                  const arAnim = getBentangAnimClassAndVars(
                    resolveArrowAnimConfig(ar, idx),
                    false
                  );
                  return (
                    <ArrowCanvasBox
                      key={ar.id}
                      id={ar.id}
                      presetId={ar.presetId}
                      color={ar.color}
                      strokeWidth={ar.strokeWidth}
                      opacityPct={ar.opacityPct}
                      zIndex={ar.zIndex ?? 30 + idx}
                      locked={Boolean(ar.locked)}
                      animClassName={arAnim.className}
                      animStyleVars={arAnim.styleVars as React.CSSProperties}
                      box={{
                        leftPx: ar.xPx,
                        topPx: ar.yPx,
                        widthPx: ar.widthPx,
                        heightPx: ar.heightPx,
                        rotation: ar.rotation,
                      }}
                      isSelected={selectedArrowId === ar.id && !ar.locked}
                      onSelect={() => {
                        if (ar.locked) return;
                        setSelectedArrowId(ar.id);
                        setSelectedVisualElementId(null);
                        setActiveAnimTargetId(`arrow:${ar.id}`);
                        activatePhotoFocusMode();
                      }}
                      onChangeBox={(nextBox) =>
                        updateCurrentSlide({
                          arrowItems: (currentSlide.arrowItems || []).map(
                            (item) =>
                              item.id === ar.id
                                ? {
                                    ...item,
                                    xPx: nextBox.leftPx,
                                    yPx: nextBox.topPx,
                                    widthPx: nextBox.widthPx,
                                    heightPx: nextBox.heightPx,
                                    rotation: nextBox.rotation,
                                  }
                                : item
                          ),
                        })
                      }
                      onDelete={() => {
                        updateCurrentSlide({
                          arrowItems: (currentSlide.arrowItems || []).filter(
                            (item) => item.id !== ar.id
                          ),
                        });
                        if (selectedArrowId === ar.id) setSelectedArrowId(null);
                      }}
                      hideBottomMicroControls={true}
                    />
                  );
                })}

              {/* Fixed 4x4 Silver Pastel On-Screen Guide Grid (Non-destructive, non-interactive, adapts to slide aspect ratio) */}
              {showGarisGrid && (
                <div
                  aria-hidden="true"
                  data-bentang-garis-grid="true"
                  style={{
                    zIndex: 95,
                    opacity: 0.5,
                    borderColor: '#94A3B8',
                  }}
                  className="absolute inset-0 w-full h-full pointer-events-none select-none border box-border overflow-hidden print:hidden"
                >
                  <div
                    style={{ left: '25%', width: '1.5px', backgroundColor: '#94A3B8' }}
                    className="absolute top-0 bottom-0 -translate-x-1/2"
                  />
                  <div
                    style={{ left: '50%', width: '1.5px', backgroundColor: '#94A3B8' }}
                    className="absolute top-0 bottom-0 -translate-x-1/2"
                  />
                  <div
                    style={{ left: '75%', width: '1.5px', backgroundColor: '#94A3B8' }}
                    className="absolute top-0 bottom-0 -translate-x-1/2"
                  />
                  <div
                    style={{ top: '25%', height: '1.5px', backgroundColor: '#94A3B8' }}
                    className="absolute left-0 right-0 -translate-y-1/2"
                  />
                  <div
                    style={{ top: '50%', height: '1.5px', backgroundColor: '#94A3B8' }}
                    className="absolute left-0 right-0 -translate-y-1/2"
                  />
                  <div
                    style={{ top: '75%', height: '1.5px', backgroundColor: '#94A3B8' }}
                    className="absolute left-0 right-0 -translate-y-1/2"
                  />
                </div>
              )}

              {/* Garis Panduan (Center Crosshair & Safe Margin Guides) */}
              {showGuides && (
                <div
                  aria-hidden="true"
                  data-bentang-guides="true"
                  style={{ zIndex: 96 }}
                  className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden print:hidden"
                >
                  <div
                    style={{ left: '50%' }}
                    className="absolute top-0 bottom-0 -translate-x-1/2 border-l-2 border-dashed border-[#FA5500]/75"
                  />
                  <div
                    style={{ top: '50%' }}
                    className="absolute left-0 right-0 -translate-y-1/2 border-t-2 border-dashed border-[#FA5500]/75"
                  />
                  <div className="absolute inset-[5%] border border-dashed border-[#040D54]/45 rounded-sm" />
                </div>
              )}
            </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </WorkspaceScrollFrame>
            );
          })()}

          {showSpeakerNotesEditor && (
            <div className="bg-white/95 border-t border-orange-200 px-3.5 py-2.5 space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#040D54]">
                  Nota Pembentang (Slaid {activeSlideIndex + 1})
                </label>
                <button
                  type="button"
                  onClick={() => setShowSpeakerNotesEditor(false)}
                  className="text-[11px] font-bold text-[#C93F00] hover:underline cursor-pointer"
                >
                  Sembunyi Nota
                </button>
              </div>
              <textarea
                rows={2}
                value={currentSlide.speakerNotes || ''}
                onChange={(e) =>
                  updateCurrentSlide({ speakerNotes: e.target.value })
                }
                placeholder="Tulis skrip atau catatan penting untuk pembentang di sini..."
                className="w-full px-3 py-2 text-xs text-[#040D54] bg-[#FFF7ED]/50 border border-orange-200 rounded-xl focus:outline-none focus:border-[#FA5500]"
              />
            </div>
          )}
          </div>
        </div>



        {/* FLOATING DRAGGABLE POP-OUT LARAS SAIZ JADUAL SLAID (3-Second Hold / Double-Click) */}
        {unlockedSlideTableResize &&
          currentSlide.tableData &&
          currentSlide.tableData.length > 0 && (
            <div
              role="dialog"
              aria-modal="false"
              aria-label="Laras Saiz"
              style={{
                left: `${tableResizeBoxPos.x}px`,
                top: `${tableResizeBoxPos.y}px`,
              }}
              className="fixed z-[115] w-[300px] max-w-[92vw] bg-white/98 backdrop-blur-md border-2 border-[#FA5500] rounded-2xl shadow-[0_18px_42px_rgba(4,13,84,0.28)] overflow-hidden select-none"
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
                className="bg-gradient-to-r from-[#7C2D12] via-[#C93F00] to-[#FA5500] text-white px-3 py-2 flex items-center justify-between cursor-move touch-none"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Move className="w-3.5 h-3.5 text-orange-200" />
                  <span>Laras Saiz</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUnlockedSlideTableResize(null)}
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
                          const curW =
                            currentSlide.tableColWidths?.[
                              unlockedSlideTableResize.colIndex
                            ] || 140;
                          updateCurrentSlide({
                            tableColWidths: {
                              ...(currentSlide.tableColWidths || {}),
                              [unlockedSlideTableResize.colIndex]: Math.max(
                                60,
                                curW - 15
                              ),
                            },
                          });
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-xl font-mono font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] cursor-pointer"
                      >
                        -15px
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const curW =
                            currentSlide.tableColWidths?.[
                              unlockedSlideTableResize.colIndex
                            ] || 140;
                          updateCurrentSlide({
                            tableColWidths: {
                              ...(currentSlide.tableColWidths || {}),
                              [unlockedSlideTableResize.colIndex]: Math.min(
                                360,
                                curW + 15
                              ),
                            },
                          });
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-xl font-mono font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] cursor-pointer"
                      >
                        +15px
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={360}
                    value={
                      currentSlide.tableColWidths?.[
                        unlockedSlideTableResize.colIndex
                      ] || 140
                    }
                    onChange={(e) =>
                      updateCurrentSlide({
                        tableColWidths: {
                          ...(currentSlide.tableColWidths || {}),
                          [unlockedSlideTableResize.colIndex]: Number(
                            e.target.value
                          ),
                        },
                      })
                    }
                    className="w-full accent-[#FA5500] cursor-pointer"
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
                          const curH =
                            currentSlide.tableRowHeights?.[
                              unlockedSlideTableResize.rowIndex
                            ] || 36;
                          updateCurrentSlide({
                            tableRowHeights: {
                              ...(currentSlide.tableRowHeights || {}),
                              [unlockedSlideTableResize.rowIndex]: Math.max(
                                28,
                                curH - 8
                              ),
                            },
                          });
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-xl font-mono font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] cursor-pointer"
                      >
                        -8px
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const curH =
                            currentSlide.tableRowHeights?.[
                              unlockedSlideTableResize.rowIndex
                            ] || 36;
                          updateCurrentSlide({
                            tableRowHeights: {
                              ...(currentSlide.tableRowHeights || {}),
                              [unlockedSlideTableResize.rowIndex]: Math.min(
                                160,
                                curH + 8
                              ),
                            },
                          });
                        }}
                        className="px-2 py-0.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-xl font-mono font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] cursor-pointer"
                      >
                        +8px
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={28}
                    max={160}
                    value={
                      currentSlide.tableRowHeights?.[
                        unlockedSlideTableResize.rowIndex
                      ] || 36
                    }
                    onChange={(e) =>
                      updateCurrentSlide({
                        tableRowHeights: {
                          ...(currentSlide.tableRowHeights || {}),
                          [unlockedSlideTableResize.rowIndex]: Number(
                            e.target.value
                          ),
                        },
                      })
                    }
                    className="w-full accent-[#FA5500] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}



        {/* Mobile Responsive Floating Vertical Slide Dock & Full Slide Bottom Sheet */}
        <BentangMobileSlideDockAndSheet
          slides={slides}
          activeSlideIndex={activeSlideIndex}
          selectedSlideIds={selectedSlideIds}
          isOpenMobileSheet={showSlideList}
          onToggleMobileSheet={() => setShowSlideList((v) => !v)}
          onCloseMobileSheet={() => setShowSlideList(false)}
          onSelectSlide={(idx) => setActiveSlideIndex(idx)}
          onToggleSelectSlideId={handleToggleSelectSlideId}
          onSelectAllSlides={handleSelectAllSlides}
          onClearSelectedSlides={handleClearSelectedSlides}
          onBatchToggleHideSlides={handleBatchToggleHideSlides}
          onBatchDuplicateSlides={handleBatchDuplicateSlides}
          onBatchDeleteSlides={handleBatchDeleteSlides}
          onAddSlide={(layout) => handleAddSlide(layout || 'title-body')}
          onDuplicateSlide={handleDuplicateSlideAt}
          onDeleteSlide={handleDeleteSlideAt}
          onMoveSlideTo={handleMoveSlideTo}
          onToggleHideSlide={handleToggleHideSlideAt}
          onToggleLockSlide={handleToggleLockSlideAt}
          onChangeSlideLayout={handleChangeSlideLayoutAt}
          collectSlideImages={collectAllSlideImages}
          getThemeClasses={getSlideThemeClasses}
          dockBottomOffsetPx={dockBottomOffsetPx}
        />

        {showRuler && (
          <InteractiveRuler
            margins={margins}
            onChangeMargins={setMargins}
            maxWidthClass="max-w-5xl"
            labelPrefix="Pembaris & Margin Slaid Bentang 2.0 (mm)"
            visualOnly={true}
          />
        )}

        {/* Status Notification Banner */}
        {saveBanner && (
          <div className="bg-gradient-to-r from-[#C93F00] to-[#FA5500] text-white px-4 py-1.5 text-xs font-mono flex items-center gap-2 border-t border-orange-300/30">
            <Check className="w-3.5 h-3.5" />
            <span>{saveBanner}</span>
          </div>
        )}
      </div>

      {/* PRATONTON (PRINT PREVIEW) & PILIHAN FORMAT SAIZ KERTAS PDF MODAL */}
      <PrintPreviewAndPdfModal
        isOpen={printModalMode !== null}
        mode={printModalMode || 'preview'}
        moduleType="bentang"
        title={title || 'Bentang_Pejabat'}
        defaultOrientation={orientation}
        margins={margins}
        bentangWork={{
          id: activeWork.id,
          type: 'bentang',
          title: title || 'Bentang_Pejabat',
          updatedAt: 'Hari ini',
          slides,
          activeSlideIndex,
          fileFormat,
          margins,
          orientation,
        }}
        onClose={() => setPrintModalMode(null)}
        onConfirmSavePdf={(paperSize, chosenOrientation) => {
          exportBentangToPdf(
            {
              id: activeWork.id,
              type: 'bentang',
              title: title || 'Bentang_Pejabat',
              updatedAt: 'Hari ini',
              slides,
              activeSlideIndex,
              fileFormat,
              margins,
              orientation: chosenOrientation,
            },
            paperSize,
            chosenOrientation
          );
          showNotice(
            `Slaid PDF "${title || 'Bentang_Pejabat'}_${paperSize.toUpperCase()}.pdf" (${paperSize.toUpperCase()} · ${
              chosenOrientation === 'portrait' ? 'Potret' : 'Landskap'
            }) telah dijana dan disimpan!`
          );
        }}
        onSwitchMode={(nextMode) => setPrintModalMode(nextMode)}
      />

      {/* DIALOG PILIHAN JENIS FAIL SIMPAN (BENTANG) */}
      <SaveFormatDialog
        isOpen={isSaveFormatDialogOpen}
        onClose={() => setIsSaveFormatDialogOpen(false)}
        moduleType="bentang"
        fileName={title}
        onFileNameChange={setTitle}
        onSaveToLaciOnly={() => {
          const now = new Date();
          const timeStr = now.toLocaleTimeString('ms-MY', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const workToSave: SavedBentangWork = {
            id: activeWork.id,
            type: 'bentang',
            title: title.trim() || 'Pembentangan_Pejabat',
            updatedAt: 'Hari ini, ' + timeStr,
            slides,
            activeSlideIndex,
            fileFormat,
            margins,
            aspectRatio,
            orientation,
            showRuler,
            showGridlines,
          };
          onSaveWork(workToSave, false);
          showNotice(`"${workToSave.title}" berjaya disimpan ke Laci.`);
        }}
        options={[
          {
            id: 'pptx',
            ext: '.PPTX',
            label: 'Slaid Moden',
            description: 'Slaid lengkap warna, grafik, jadual, logo & animasi asal',
            recommended: true,
            onSelect: async () => {
              await handleSaveAsPresentation('pptx');
            },
          },
          {
            id: 'ppsx',
            ext: '.PPSX',
            label: 'Tayangan Slaid',
            description: 'Dibuka terus dalam mod persembahan skrin penuh',
            onSelect: async () => {
              await handleSaveAsPresentation('ppsx');
            },
          },
          {
            id: 'ppt',
            ext: '.PPT',
            label: 'Slaid Klasik',
            description: 'Format keserasian pembentangan lama',
            onSelect: async () => {
              await handleSaveAsPresentation('ppt');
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
            id: 'webm',
            ext: '.WEBM',
            label: 'Video Pembentangan',
            description: 'Eksport rakaman video slaid berformat WebM',
            onSelect: async () => {
              await handleSaveAsWebm();
            },
          },
          {
            id: 'json',
            ext: '.JSON',
            label: 'Projek Pejabat',
            description: 'Fail sandaran projek Bentang (.json) untuk dibuka semula',
            onSelect: () => {
              handleDirectDualSaveBentang();
            },
          },
        ]}
      />

      {/* Legacy Gimbal Dialog removed in favor of direct touch + micro bottom-center Rotate & Move controls */}


      {/* STICKY BOTTOM BAR: TUNJUK PEMBARIS + BAR MENU TAB UTAMA BENTANG 2.0 */}
      {!isSlideShowOpen && (
        <div
          style={{ bottom: 'var(--app-vv-bottom, 0px)' }}
          className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none"
        >
          <div className="max-w-7xl mx-auto px-2 sm:px-8 pointer-events-auto">
        <div
          ref={ribbonContainerRef}
          className="relative rounded-t-[20px] border-t border-x border-orange-200 bg-white/95 backdrop-blur-md shadow-[0_-10px_30px_rgba(4,13,84,0.14)]"
        >
          <input
            ref={imageUploadRef}
            type="file"
            multiple
            accept={ACCEPT_IMAGE_FILES}
            onChange={handleSlideImageUpload}
            className="hidden"
          />
          <input
            ref={bgImageUploadRef}
            type="file"
            accept={ACCEPT_IMAGE_FILES}
            onChange={handleBgImageFileUpload}
            className="hidden"
          />
          <input
            ref={videoUploadRef}
            type="file"
            accept="video/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadMediaClip('video', f);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={audioUploadRef}
            type="file"
            accept="audio/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadMediaClip('audio', f);
              e.target.value = '';
            }}
            className="hidden"
          />

          {focusRibbonMode === null && (
            <div className="bg-[#FFF7ED]/90 text-[#040D54] px-2.5 py-1.5 flex items-center justify-between gap-1 rounded-t-[19px]">
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto w-full pb-0.5">
                {(
                  [
                    { id: 'file', label: 'Fail' },
                    { id: 'home', label: 'Tulis' },
                    { id: 'insert', label: 'Bubuh' },
                    { id: 'shapes', label: 'Bentuk' },
                    { id: 'design', label: 'Reka' },
                    { id: 'transitions', label: 'Transisi' },
                    { id: 'animations', label: 'Animasi' },
                    { id: 'table', label: 'Jadual' },
                    { id: 'photo', label: 'Foto & Grafik' },
                    { id: 'pagelayout', label: 'Letak' },
                    { id: 'view', label: 'Paparan' },
                    { id: 'slideshow', label: 'Slaid Show' },
                  ] as Array<{
                    id: BentangRibbonTab;
                    label: string;
                  }>
                ).map((tab) => {
                  const isActive = activeRibbon === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-label={tab.label}
                      title={tab.label}
                      aria-expanded={isActive}
                      data-active={isActive ? 'true' : undefined}
                      onClick={() => {
                        setIsDrawToolsDialogOpen(false);
                        setActiveRibbon((prev) =>
                          prev === tab.id ? null : tab.id
                        );
                      }}
                      style={{ flexDirection: 'column' }}
                      className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 text-[11.5px] font-bold leading-none rounded-2xl border-2 transition-all whitespace-nowrap shrink-0 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        isActive
                          ? 'bg-[#FA5500] text-white border-[#7C2D12] shadow-[0_4px_12px_rgba(250,85,0,0.32)]'
                          : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12]'
                      }`}
                    >
                      {tab.id === 'file' ? (
                        <FolderOpen className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'home' ? (
                        <Pencil className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'insert' ? (
                        <Plus className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'shapes' ? (
                        <Shapes className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'design' ? (
                        <Palette className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'transitions' ? (
                        <Wand className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'animations' ? (
                        <Sparkles className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'table' ? (
                        <Table className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'photo' ? (
                        <ImageIcon className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'pagelayout' ? (
                        <Layout className="w-4 h-4 shrink-0" />
                      ) : tab.id === 'view' ? (
                        <Eye className="w-4 h-4 shrink-0" />
                      ) : (
                        <Play className="w-4 h-4 shrink-0" />
                      )}
                      <span className="leading-none">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* AUTO-LAUNCHED WRITING FOCUS HOME BAR (14 Icon-Only Controls + Top-Right ✓ Restore Tabs Button) */}
          {focusRibbonMode === 'home' && (
            <div className="relative bg-[#FFF7ED]/95 px-2.5 pt-2 pb-2 border-t border-orange-200">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocusRibbonMode(null);
                  setActiveRibbon(null);
                  setShowFontTypeMenu(false);
                  setShowFontSizeMenu(false);
                  setShowFontColorMenu(false);
                  setShowFontBgMenu(false);
                  setShowBentangPenomborMenu(false);
                  setShowTextScalingMenu(false);
                }}
                title="Tamat menulis — kembalikan tab menu utama"
                aria-label="Tamat menulis dan kembalikan tab menu"
                className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] shadow-md flex items-center justify-center cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4 stroke-[2.75]" />
              </button>

              {showFontTypeMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-2 flex flex-wrap items-center gap-1.5 max-w-[360px] max-h-56 overflow-y-auto">
                  {PEJABAT_FONT_OPTIONS.map((f) => (
                    <button
                      key={f.val}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleApplyBentangFontFamily(f.val);
                        setShowFontTypeMenu(false);
                      }}
                      style={{ fontFamily: f.css }}
                      className={`min-h-[32px] px-3 py-1 text-[14px] font-bold rounded-xl border cursor-pointer ${
                        activeBentangToolbarFont === f.val
                          ? 'bg-[#FA5500] text-white border-[#C93F00]'
                          : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              {showFontSizeMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-2 flex flex-wrap items-center gap-1.5 max-w-[340px]">
                  {BENTANG_FONT_SIZES.map((sz) => {
                    const activeTaipVe = getActiveTaipTeksVe();
                    const currentSize = activeTaipVe
                      ? activeTaipVe.fontSizePt || 18
                      : currentSlide.fontSizePt || 14;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleApplyBentangFontSize(sz);
                          setShowFontSizeMenu(false);
                        }}
                        className={`min-h-[32px] px-2.5 py-1 text-[14px] font-mono font-bold rounded-xl border cursor-pointer ${
                          currentSize === sz
                            ? 'bg-[#FA5500] text-white border-[#C93F00]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                        }`}
                      >
                        {sz}pt
                      </button>
                    );
                  })}
                </div>
              )}

              {showFontColorMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-2.5 space-y-1.5">
                  <ClassicPaletteGrid
                    selectedColor={activeBentangToolbarColor || '#0A0A0A'}
                    onSelectColor={(hex) => {
                      handleApplyBentangFontColor(hex);
                      setShowFontColorMenu(false);
                    }}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangFontColor('');
                      setShowFontColorMenu(false);
                    }}
                    className="px-3 py-1 text-[14px] font-bold bg-[#FFF7ED] text-[#040D54] rounded-lg border border-orange-200 cursor-pointer"
                  >
                    Reset Font Color
                  </button>
                </div>
              )}

              {showFontBgMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-2.5 space-y-1.5">
                  <ClassicPaletteGrid
                    selectedColor={
                      getActiveTaipTeksVe()?.fillColor &&
                      getActiveTaipTeksVe()?.fillColor !== 'transparent'
                        ? getActiveTaipTeksVe()!.fillColor!
                        : '#FFFF00'
                    }
                    onSelectColor={(hex) => {
                      handleApplyBentangFontBgColor(hex);
                      setShowFontBgMenu(false);
                    }}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangFontBgColor('');
                      setShowFontBgMenu(false);
                    }}
                    className="px-3 py-1 text-[14px] font-bold bg-[#FFF7ED] text-[#040D54] rounded-lg border border-orange-200 cursor-pointer"
                  >
                    Tiada Latar Teks
                  </button>
                </div>
              )}

              {showBentangPenomborMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-2 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('bullet');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-[#FA5500] text-white rounded-xl cursor-pointer"
                  >
                    • Bullet
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('number');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-orange-200 rounded-xl cursor-pointer"
                  >
                    1. 2. 3.
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('alpha');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-orange-200 rounded-xl cursor-pointer"
                  >
                    a) b) c)
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('roman');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-orange-200 rounded-xl cursor-pointer"
                  >
                    i. ii. iii.
                  </button>
                </div>
              )}

              {showTextScalingMenu && (
                <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#040D54]">
                    <span>Line Spacing:</span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLineHeight(-0.15)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono">
                      {getActiveTaipTeksVe()?.lineHeight ??
                        currentSlide.lineHeight ??
                        1.3}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLineHeight(0.15)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#040D54]">
                    <span>Text Spacing:</span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLetterSpacing(-0.5)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono">
                      {getActiveTaipTeksVe()?.letterSpacingPx ??
                        currentSlide.letterSpacingPx ??
                        0}
                      px
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLetterSpacing(0.5)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#040D54]">
                    <span>Paragraph Spacing:</span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangParagraphSpacing(-2)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono">
                      {getActiveTaipTeksVe()?.paragraphSpacingPx ??
                        currentSlide.paragraphSpacingPx ??
                        0}
                      px
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangParagraphSpacing(2)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                {/* Butang Taip Teks dari Modul PDF di sebelah kiri butang Bold */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleInsertBentangTaipTeks}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 border border-[#C93F00] rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer whitespace-nowrap shadow-xs"
                  title="Tambah Taip Teks pada Slaid"
                  aria-label="Taip Teks"
                >
                  <Type className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Taip Teks</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void handleBentangToolbarClipboardAction('cut')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#040D54] border-orange-200 hover:bg-orange-50"
                  title="Potong (Ctrl+X)"
                  aria-label="Potong (Ctrl+X)"
                >
                  <Scissors className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Potong</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void handleBentangToolbarClipboardAction('copy')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#040D54] border-orange-200 hover:bg-orange-50"
                  title="Salin (Ctrl+C)"
                  aria-label="Salin (Ctrl+C)"
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Salin</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    void handleBentangToolbarClipboardAction('paste')
                  }
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer bg-white text-[#040D54] border-orange-200 hover:bg-orange-50"
                  title="Tampal (Ctrl+V)"
                  aria-label="Tampal (Ctrl+V)"
                >
                  <ClipboardPaste className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tampal</span>
                </button>
                <div className="h-9 w-px bg-orange-200/90 mx-0.5 shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('bold')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.bold)
                      : Boolean(currentSlide.Bold))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Bold"
                  aria-label="Bold"
                >
                  <Bold className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tebal</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('italic')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.italic)
                      : Boolean(currentSlide.Italic))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Italic"
                  aria-label="Italic"
                >
                  <Italic className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Condong</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('strike')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.strike)
                      : Boolean(currentSlide.Strike))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Strike"
                  aria-label="Strike"
                >
                  <Strikethrough className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Coret</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('underline')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.underline)
                      : Boolean(currentSlide.Underline))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Underline"
                  aria-label="Underline"
                >
                  <Underline className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={cycleBentangAlign}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 cursor-pointer"
                  title="Tukar Jajar (Kiri / Justify / Tengah / Kanan)"
                  aria-label="Jajar Teks"
                >
                  {(getActiveTaipTeksVe()?.textAlign || currentSlide.textAlign) ===
                  'justify' ? (
                    <AlignJustify className="w-4 h-4 text-[#FA5500] shrink-0" />
                  ) : (getActiveTaipTeksVe()?.textAlign ||
                      currentSlide.textAlign) === 'center' ? (
                    <AlignCenter className="w-4 h-4 text-[#FA5500] shrink-0" />
                  ) : (getActiveTaipTeksVe()?.textAlign ||
                      currentSlide.textAlign) === 'right' ? (
                    <AlignRight className="w-4 h-4 text-[#FA5500] shrink-0" />
                  ) : (
                    <AlignLeft className="w-4 h-4 text-[#FA5500] shrink-0" />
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontTypeMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    showFontTypeMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Type"
                  aria-label="Font Type"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontSizeMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    showFontSizeMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Size"
                  aria-label="Font Size"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontColorMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    showFontColorMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Color"
                  aria-label="Font Color"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontBgMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    showFontBgMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Background"
                  aria-label="Font Background"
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
                    setShowBentangPenomborMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    showBentangPenomborMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Penombor"
                  aria-label="Penombor"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 cursor-pointer ${
                    showTextScalingMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Text Scaling (Line, Text & Paragraph Spacing)"
                  aria-label="Text Scaling"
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
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 cursor-pointer"
                  title="Kotak Teks (TextArt Studio)"
                  aria-label="Kotak Teks"
                >
                  <Sparkles className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kotak Teks</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleBentangIndentStep(DEFAULT_INDENT_STEP_PX);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 cursor-pointer"
                  title="Indent Right"
                  aria-label="Indent Right"
                >
                  <IndentIncrease className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Inden +</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleBentangIndentStep(-DEFAULT_INDENT_STEP_PX);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 cursor-pointer"
                  title="Indent Left"
                  aria-label="Indent Left"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowChangeCaseMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap ${
                    showChangeCaseMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Tukar Huruf (Change Case)"
                  aria-label="Tukar"
                >
                  <span className="text-[14px] font-extrabold leading-none">Aa</span>
                  <span className="leading-none">Tukar</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleOpenBentangPautanDialog();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                  title="Pautan (HTTP Hyperlink)"
                  aria-label="Pautan"
                >
                  <Link2 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Pautan</span>
                </button>
              </div>
              {showChangeCaseMenu && (
                <div className="mt-1.5">
                  <TukarCasePanel
                    isOpen={showChangeCaseMenu}
                    accentBorderClass="border-orange-200"
                    accentBgClass="hover:bg-orange-50"
                    onSelectMode={(mode) => {
                      handleApplyBentangChangeCase(mode);
                      setShowChangeCaseMenu(false);
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* AUTO-LAUNCHED TABLE FOCUS BAR (Swipe Kiri-Kanan + Top-Right ✓ Restore Tabs Button) */}
          {focusRibbonMode === 'table' && (
            <div className="relative bg-[#FFF7ED]/95 px-2.5 pt-2 pb-2 border-t border-orange-200">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFocusRibbonMode(null);
                  setActiveRibbon(null);
                  closeRibbonMenus();
                }}
                title="Tamat suntingan jadual — kembalikan tab menu utama"
                aria-label="Tamat suntingan jadual dan kembalikan tab menu"
                className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] shadow-md flex items-center justify-center cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4 stroke-[2.75]" />
              </button>

              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowGarisSelDialog(true)}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-[#FA5500] text-white text-[11.5px] font-bold leading-none hover:bg-[#C93F00] flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Grid className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis Sel</span>
                </button>

                <div className="min-h-[52px] flex items-center gap-1.5 px-2.5 py-1 bg-white border border-orange-200 rounded-xl shrink-0">
                  <span className="text-[12px] font-bold text-[#C93F00] whitespace-nowrap">
                    Jadual:
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    aria-label="Bilangan Baris Jadual"
                    value={customTableRows}
                    onChange={(e) =>
                      setCustomTableRows(
                        Math.max(1, Math.min(20, Number(e.target.value) || 1))
                      )
                    }
                    className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-orange-200 rounded-lg text-[#040D54]"
                  />
                  <span className="text-[13px] font-bold text-[#040D54]">×</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    aria-label="Bilangan Lajur Jadual"
                    value={customTableCols}
                    onChange={(e) =>
                      setCustomTableCols(
                        Math.max(1, Math.min(10, Number(e.target.value) || 1))
                      )
                    }
                    className="w-11 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-orange-200 rounded-lg text-[#040D54]"
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={handleInsertTableOnSlide}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[42px] min-w-[46px] px-2 py-1 bg-[#FA5500] text-white text-[11px] font-bold leading-none rounded-lg hover:bg-[#C93F00] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span className="leading-none">Meja</span>
                  </button>
                </div>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleToggleBentangPilihBarisLajur}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSlideMultiSelectMode || Boolean(slideTableRange)
                      ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <CopyCheck className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    {isSlideMultiSelectMode || Boolean(slideTableRange)
                      ? '✓ Pilih Baris/Lajur'
                      : 'Pilih Baris/Lajur'}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('add_row')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Rows3 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tambah Baris</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('delete_row')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="leading-none">Padam Baris</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('add_col')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Columns3 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tambah Lajur</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('delete_col')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="leading-none">Padam Lajur</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('split_cell')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Split className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kerat Sel</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('merge_cell')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Merge className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Gabung Sel</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('split_table')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Split className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kerat Meja</span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => executeBentangTableActionDirect('merge_table')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Merge className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Gabung Meja</span>
                </button>
              </div>
            </div>
          )}

          {/* AUTO-LAUNCHED PHOTO / SHAPES / TEXTART FOCUS BAR (Swipe Kiri-Kanan + Top-Right ✓ Restore Tabs Button) */}
          {focusRibbonMode === 'photo' && (() => {
            const mediaVals = getActiveBentangMediaValues();
            return (
              <div className="relative bg-[#FFF7ED]/95 px-2.5 pt-2 pb-2 border-t border-orange-200">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setFocusRibbonMode(null);
                    setActiveRibbon(null);
                    closeRibbonMenus();
                  }}
                  title="Tamat suntingan foto — kembalikan tab menu utama"
                  aria-label="Tamat suntingan foto dan kembalikan tab menu"
                  className="absolute top-1.5 right-1.5 z-30 w-7 h-7 rounded-full bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] shadow-md flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                </button>

                {showTindihFotoMenu && (
                  <div className="absolute left-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border border-orange-200 shadow-xl p-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        imageUploadRef.current?.click();
                        setShowTindihFotoMenu(false);
                      }}
                      className="min-h-[34px] px-3 py-1.5 bg-[#FA5500] text-white text-[14px] font-bold rounded-lg hover:bg-[#C93F00] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Dari Peranti</span>
                    </button>

                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setShowTindihFotoMenu(false);
                        setIsLukisGalleryOpen(true);
                      }}
                      className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-orange-200 text-[14px] font-bold rounded-lg hover:bg-orange-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#FA5500]" />
                      <span>Dari Lukis 2.0 ({lukisWorks.length})</span>
                    </button>
                  </div>
                )}

                {showBgMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 p-3 rounded-2xl bg-white border border-orange-200 shadow-xl space-y-2 max-h-[45vh] overflow-y-auto">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-200 pb-2">
                      <span className="text-[13px] font-bold text-[#C93F00]">
                        Tetapan Gambar Latar (Slaid {activeSlideIndex + 1}):
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleAutoFillBackgroundToAllSlides}
                          className="min-h-[32px] px-3 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white text-[14px] font-bold rounded-xl cursor-pointer"
                        >
                          Auto Fill Semua Slaid
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowBgMenu(false)}
                          className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <ClassicPaletteGrid
                      selectedColor={currentSlide.pageColor || '#FFFFFF'}
                      onSelectColor={(hex) => {
                        updateBatchOrCurrentSlides(
                          {
                            pageColor: hex,
                            backgroundGradient: undefined,
                            backgroundImageUrl: undefined,
                          },
                          `Warna latar (${hex}) diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                          (n, locked) =>
                            `Warna latar (${hex}) diterapkan pada ${n} slaid ditanda${
                              locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                            }.`
                        );
                        setShowBgMenu(false);
                      }}
                    />
                  </div>
                )}

                {showWarnaMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[55vh] overflow-y-auto">
                    <WarnaPanel
                      fillColor={mediaVals.fillColor}
                      strokeColor={mediaVals.strokeColor}
                      strokeWidth={mediaVals.strokeWidth}
                      targetLabel={mediaVals.targetLabel}
                      accentBgClass="bg-[#FA5500] text-white border-[#C93F00]"
                      accentTextClass="text-[#C93F00]"
                      borderClass="border-orange-200"
                      onSelectFillColor={handleBentangWarnaFill}
                      onSelectStrokeColor={handleBentangWarnaStroke}
                      onSelectStrokeWidth={handleBentangWarnaStrokeWidth}
                      onClose={() => setShowWarnaMenu(false)}
                    />
                  </div>
                )}

                {showTembusMenu && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 max-h-[45vh] overflow-y-auto">
                    <TembusPanel
                      valuePct={mediaVals.opacityPct}
                      targetLabel={mediaVals.targetLabel}
                      accentHex="#FA5500"
                      accentBgClass="bg-[#FA5500] text-white border-[#C93F00]"
                      borderClass="border-orange-200"
                      onChangePct={handleBentangTembusPct}
                      onClose={() => setShowTembusMenu(false)}
                    />
                  </div>
                )}

                {showGabungBentukMenu && selectedMergeableShapesCount >= 2 && (
                  <div className="absolute left-2 right-2 bottom-full mb-1.5 z-50 rounded-2xl bg-white border-2 border-[#FA5500] shadow-xl p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-extrabold text-[#C93F00] flex items-center gap-1.5">
                        <Combine className="w-4 h-4 text-[#FA5500]" />
                        Gabung Bentuk ({selectedMergeableShapesCount} bentuk dipilih)
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowGabungBentukMenu(false)}
                        className="w-7 h-7 rounded-lg bg-orange-50 text-[#040D54] flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {(
                        [
                          { op: 'union', label: 'Cantum' },
                          { op: 'combine', label: 'Gabung' },
                          { op: 'fragment', label: 'Pecah' },
                          { op: 'intersect', label: 'Silang' },
                          { op: 'subtract', label: 'Tolak' },
                        ] as Array<{ op: MergeShapeOperation; label: string }>
                      ).map((m) => (
                        <button
                          key={m.op}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleMergeSelectedShapes(m.op)}
                          style={{ flexDirection: 'column' }}
                          className="min-h-[50px] px-1.5 py-1.5 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer shadow-xs"
                        >
                          <Combine className="w-4 h-4 shrink-0" />
                          <span className="leading-none">{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pr-9 pb-0.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    aria-pressed={isMultiSelectMode}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setIsMultiSelectMode((v) => {
                        const next = !v;
                        showNotice(
                          next
                            ? 'Mod Pilih Banyak aktif — ketik bentuk/imej untuk menambah ke pilihan.'
                            : 'Mod Pilih Banyak dimatikan.'
                        );
                        return next;
                      });
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[74px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      isMultiSelectMode
                        ? 'bg-[#FA5500] text-white border-[#C93F00] shadow-sm'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <CheckSquare className="w-4 h-4 shrink-0" />
                    <span className="leading-none">
                      Pilih Banyak ({selectedVisualElementIds.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={selectedMergeableShapesCount < 2}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setShowGabungBentukMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    title="Gabung Bentuk (Pilih 2 atau lebih bentuk)"
                    className={`min-h-[52px] min-w-[76px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      selectedMergeableShapesCount >= 2
                        ? 'bg-[#FA5500] hover:bg-[#C93F00] text-white border-[#7C2D12] shadow-[0_4px_12px_rgba(250,85,0,0.35)] ring-2 ring-[#FA5500]/30'
                        : 'bg-white text-[#040D54] border-orange-200 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <Combine className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Gabung Bentuk</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      const target =
                        selectedVisualElementId ||
                        selectedVisualElementIds[0] ||
                        (currentSlide.visualElements || [])[0]?.id;
                      if (!target) {
                        showNotice('Sila pilih satu objek dahulu.');
                        return;
                      }
                      setFormatBentukTargetId(target);
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-[#FA5500] shrink-0" />
                    <span className="leading-none">Format Bentuk</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setMengaturDialogMode('selection')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Layers className="w-4 h-4 text-[#FA5500] shrink-0" />
                    <span className="leading-none">Panel Pilihan</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setShowGabungBentukMenu(false);
                      setShowTindihFotoMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showTindihFotoMenu || isLukisGalleryOpen
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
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
                    title="Alatan — Bar Alatan Modul Lukis"
                    aria-label="Alatan (Bar Alatan Modul Lukis)"
                    aria-expanded={isDrawToolsDialogOpen}
                    onClick={() => {
                      if (isDrawToolsDialogOpen) {
                        setShowDrawPalettePopup(false);
                        setShowDrawSizePopup(false);
                        setShowDrawArrowsPopup(false);
                        setIsDrawToolsDialogOpen(false);
                        setActiveDrawTool('select');
                      } else {
                        setShowTindihFotoMenu(false);
                        setShowBgMenu(false);
                        setShowWarnaMenu(false);
                        setShowTembusMenu(false);
                        setDrawToolsDialogPos({ x: 0, y: 0 });
                        setIsDrawToolsDialogOpen(true);
                      }
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      isDrawToolsDialogOpen
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <Palette
                      className={`w-4 h-4 shrink-0 ${
                        isDrawToolsDialogOpen ? 'text-white' : 'text-[#FA5500]'
                      }`}
                    />
                    <span className="leading-none">Alatan</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu(false);
                      setShowBgMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showBgMenu
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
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
                      setShowBgMenu(false);
                      setShowTembusMenu(false);
                      setShowWarnaMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showWarnaMenu
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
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
                      setShowBgMenu(false);
                      setShowWarnaMenu(false);
                      setShowTembusMenu((v) => !v);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      showTembusMenu
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <Layers className="w-4 h-4 shrink-0" />
                    <span className="leading-none">Tembus</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => openBentangGimbalQuickAction('front')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                  >
                    <BringToFront className="w-4 h-4 text-[#FA5500] shrink-0" />
                    <span className="leading-none">Bawa Depan Teks</span>
                  </button>

                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => openBentangGimbalQuickAction('back')}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                  >
                    <SendToBack className="w-4 h-4 text-[#FA5500] shrink-0" />
                    <span className="leading-none">Bawa Belakang Teks</span>
                  </button>

                  {currentSlideAllImages.length > 0 && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        updateCurrentSlide({
                          imageDataUrl: undefined,
                          extraImages: undefined,
                          backgroundImageUrl: undefined,
                          visualElements: currentSlide.visualElements?.filter(
                            (ve) => ve.kind !== 'image'
                          ),
                        });
                      }}
                      style={{ flexDirection: 'column' }}
                      className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="leading-none">Buang Semua Gambar Slaid</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* POP-OUT Ribbon Content Panel */}
          {activeRibbon !== null && focusRibbonMode === null && (
            <div className="absolute left-0 right-0 bottom-full mb-1 z-40 bg-white/98 backdrop-blur-md p-3.5 border-2 border-orange-200 rounded-2xl shadow-[0_-18px_40px_rgba(4,13,84,0.16)] max-h-[68vh] overflow-y-auto">
              {/* TAB 1: FAIL (Butang Berikon + Teks Menegak: Baru, Buka, Simpan, Cetak, Info) */}
              {activeRibbon === 'file' && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 w-full sm:w-auto">
                      {/* 1. Baru */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          setIsNewSizeDialogOpen(true);
                        }}
                        title="Baru"
                        aria-label="Baru"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] transition-all shadow-sm cursor-pointer"
                      >
                        <FilePlus2 className="w-5 h-5 text-[#FA5500] shrink-0" />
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
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] transition-all shadow-sm cursor-pointer"
                      >
                        <FolderOpen className="w-5 h-5 text-[#FA5500] shrink-0" />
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
                        className={`min-h-[58px] min-w-[68px] px-3 py-2 border-2 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 transition-all shadow-sm cursor-pointer ${
                          isSaveFormatDialogOpen
                            ? 'bg-[#FA5500] text-white border-[#7C2D12] shadow-[0_4px_12px_rgba(250,85,0,0.32)]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12]'
                        }`}
                      >
                        <Save
                          className={`w-5 h-5 shrink-0 ${
                            isSaveFormatDialogOpen ? 'text-white' : 'text-[#FA5500]'
                          }`}
                        />
                        <span>Simpan</span>
                      </button>

                      {/* 3b. Simpan Sebagai */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          setIsSaveFormatDialogOpen(true);
                        }}
                        title="Simpan Sebagai (Ctrl+Shift+S / F12)"
                        aria-label="Simpan Sebagai"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[78px] px-2.5 py-2 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[12px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] transition-all shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-5 h-5 text-[#FA5500] shrink-0" />
                        <span>Simpan Sbg</span>
                      </button>

                      {/* 3c. Tutup Fail */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          handleCloseBentangFile();
                        }}
                        title="Tutup Pembentangan (Ctrl+W)"
                        aria-label="Tutup"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[64px] px-2.5 py-2 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[12px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-rose-50 hover:text-rose-700 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] transition-all shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        <X className="w-5 h-5 text-[#FA5500] shrink-0" />
                        <span>Tutup</span>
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
                        className={`min-h-[58px] min-w-[68px] px-3 py-2 border-2 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 transition-all shadow-sm cursor-pointer ${
                          fileSubMenu === 'cetak'
                            ? 'bg-[#FA5500] text-white border-[#7C2D12] shadow-[0_4px_12px_rgba(250,85,0,0.32)]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12]'
                        }`}
                      >
                        <Printer
                          className={`w-5 h-5 shrink-0 ${
                            fileSubMenu === 'cetak' ? 'text-white' : 'text-[#FA5500]'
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
                        className={`min-h-[58px] min-w-[68px] px-3 py-2 border-2 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 transition-all shadow-sm cursor-pointer ${
                          fileSubMenu === 'info'
                            ? 'bg-[#FA5500] text-white border-[#7C2D12] shadow-[0_4px_12px_rgba(250,85,0,0.32)]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12]'
                        }`}
                      >
                        <Info
                          className={`w-5 h-5 shrink-0 ${
                            fileSubMenu === 'info' ? 'text-white' : 'text-[#FA5500]'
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
                            currentModule: 'bentang',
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
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] transition-all shadow-sm cursor-pointer"
                      >
                        <LayoutTemplate className="w-5 h-5 text-[#FA5500] shrink-0" />
                        <span>Templat</span>
                      </button>

                      {/* 7. Unsur */}
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          openUnsurBottomSheet({
                            currentModule: 'bentang',
                            onSelectUnsur: ({ dataUrl, title: unsurTitle }) => {
                              addImageToCurrentSlide(dataUrl, unsurTitle);
                            },
                          });
                        }}
                        title="Unsur"
                        aria-label="Unsur"
                        style={{ flexDirection: 'column' }}
                        className="min-h-[58px] min-w-[68px] px-3 py-2 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] transition-all shadow-sm cursor-pointer"
                      >
                        <Shapes className="w-5 h-5 text-[#FA5500] shrink-0" />
                        <span>Unsur</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
                      <label
                        htmlFor="bentang-doc-title"
                        className="text-[13px] font-bold text-[#040D54]"
                      >
                        Nama Fail:
                      </label>
                      <input
                        id="bentang-doc-title"
                        type="text"
                        value={title}
                        placeholder="Taip tajuk pembentangan..."
                        onChange={(e) => setTitle(e.target.value)}
                        className="min-h-[38px] flex-1 max-w-xs px-3 py-1 bg-white border-2 border-orange-200 rounded-2xl text-[13px] sm:text-[15px] font-semibold text-[#040D54] focus:outline-none focus:border-[#FA5500]"
                      />
                    </div>
                  </div>

                  {/* Sub-Menu Simpan */}
                  {fileSubMenu === 'simpan' && (
                    <div className="p-2.5 bg-[#FFF7ED] border-2 border-orange-200 rounded-2xl shadow-sm flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleDirectDualSaveBentang();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FA5500]" />
                        <span>Save As .json</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveAsPresentation('pptx');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FA5500]" />
                        <span>Save As .pptx</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveAsPresentation('ppt');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[92px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FA5500]" />
                        <span>Save As .ppt</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveAsPresentation('ppsx');
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FA5500]" />
                        <span>Save As .ppsx</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleSaveAsWebm();
                          closeRibbonMenus();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[104px] px-3 py-1.5 bg-white text-[#040D54] border-2 border-orange-300 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FA5500]" />
                        <span>Save as webm</span>
                      </button>
                    </div>
                  )}

                  {/* Sub-Menu Cetak */}
                  {fileSubMenu === 'cetak' && (
                    <div className="p-2.5 bg-[#FFF7ED] border-2 border-orange-200 rounded-2xl shadow-sm flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          setPrintModalMode('preview');
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[84px] px-3.5 py-1.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#FA5500]" />
                        <span>Pratonton</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closeRibbonMenus();
                          setPrintModalMode('pdf-size-picker');
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] min-w-[96px] px-3.5 py-1.5 bg-white text-[#040D54] border-2 border-orange-200 rounded-2xl text-[13px] font-bold hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer"
                      >
                        <Printer className="w-4 h-4 text-[#FA5500]" />
                        <span>Print as PDF</span>
                      </button>
                    </div>
                  )}

                  {/* Sub-Menu Info */}
                  {fileSubMenu === 'info' && (
                    <div className="p-2.5 bg-gradient-to-r from-[#7C2D12] via-[#C93F00] to-[#FA5500] text-white border-2 border-orange-300 rounded-2xl shadow-[0_12px_28px_rgba(4,13,84,0.14)] flex flex-wrap items-center justify-between gap-2 min-w-[280px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <Presentation className="w-4 h-4 text-white shrink-0" />
                        <span className="text-[13px] sm:text-[15px] font-bold tracking-tight truncate">
                          Bentang 2.0 — [{title || 'Slaid_Kosong'}.{fileFormat}]
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12px] font-mono bg-white/15 px-2.5 py-0.5 rounded-xl text-white flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          <span>{lastAutoSave}</span>
                        </span>
                        <span className="text-[12px] font-mono bg-white text-[#C93F00] px-2.5 py-0.5 rounded-xl font-bold shadow-sm">
                          SLAID {activeSlideIndex + 1}/{slides.length}
                          {slideWidthPx && slideHeightPx
                            ? ` · ${slideWidthPx}×${slideHeightPx}px`
                            : ''}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

          {/* TAB 2: HOME (14 Icon-Only Controls) */}
          {activeRibbon === 'home' && (
            <div className="space-y-2">
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                {/* Butang Taip Teks dari Modul PDF di sebelah kiri butang Bold */}
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleInsertBentangTaipTeks}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 border border-[#C93F00] rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-[11px] font-bold leading-none flex flex-col items-center justify-center gap-1 shrink-0 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  title="Tambah Taip Teks pada Slaid"
                  aria-label="Taip Teks"
                >
                  <Type className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Taip Teks</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void handleBentangToolbarClipboardAction('cut')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-white text-[#040D54] border-orange-200 hover:bg-orange-50"
                  title="Potong (Ctrl+X)"
                  aria-label="Potong (Ctrl+X)"
                >
                  <Scissors className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Potong</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void handleBentangToolbarClipboardAction('copy')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-white text-[#040D54] border-orange-200 hover:bg-orange-50"
                  title="Salin (Ctrl+C)"
                  aria-label="Salin (Ctrl+C)"
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Salin</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() =>
                    void handleBentangToolbarClipboardAction('paste')
                  }
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-white text-[#040D54] border-orange-200 hover:bg-orange-50"
                  title="Tampal (Ctrl+V)"
                  aria-label="Tampal (Ctrl+V)"
                >
                  <ClipboardPaste className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tampal</span>
                </button>
                <div className="h-9 w-px bg-orange-200/90 mx-0.5 shrink-0" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('bold')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.bold)
                      : Boolean(currentSlide.Bold))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Bold"
                  aria-label="Bold"
                >
                  <Bold className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tebal</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('italic')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.italic)
                      : Boolean(currentSlide.Italic))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Italic"
                  aria-label="Italic"
                >
                  <Italic className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Condong</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('strike')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.strike)
                      : Boolean(currentSlide.Strike))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Strike"
                  aria-label="Strike"
                >
                  <Strikethrough className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Coret</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangInlineFormat('underline')}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()
                      ? Boolean(getActiveTaipTeksVe()?.underline)
                      : Boolean(currentSlide.Underline))
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Underline"
                  aria-label="Underline"
                >
                  <Underline className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangSuperSub('superscript')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Superskrip (Ctrl+Shift+=)"
                  aria-label="Superskrip"
                >
                  <Superscript className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Superskrip</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToggleBentangSuperSub('subscript')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Subskrip (Ctrl+=)"
                  aria-label="Subskrip"
                >
                  <Subscript className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Subskrip</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleStepBentangFontSize(1)}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Besarkan Saiz Fon (Ctrl+Shift+>)"
                  aria-label="Besarkan Fon"
                >
                  <span className="text-[13px] font-black text-[#FA5500] leading-none">A+</span>
                  <span className="leading-none">Besar Fon</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleStepBentangFontSize(-1)}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Kecilkan Saiz Fon (Ctrl+Shift+<)"
                  aria-label="Kecilkan Fon"
                >
                  <span className="text-[13px] font-black text-[#FA5500] leading-none">A-</span>
                  <span className="leading-none">Kecil Fon</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const tv = getActiveTaipTeksVe();
                    if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'left' });
                    else updateCurrentSlide({ textAlign: 'left' });
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[46px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()?.textAlign || currentSlide.textAlign || 'left') === 'left'
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Jajar Kiri (Ctrl+L)"
                  aria-label="Jajar Kiri"
                >
                  <AlignLeft className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Kiri</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const tv = getActiveTaipTeksVe();
                    if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'center' });
                    else updateCurrentSlide({ textAlign: 'center' });
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[46px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()?.textAlign || currentSlide.textAlign) === 'center'
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Jajar Tengah (Ctrl+E)"
                  aria-label="Jajar Tengah"
                >
                  <AlignCenter className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tengah</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const tv = getActiveTaipTeksVe();
                    if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'right' });
                    else updateCurrentSlide({ textAlign: 'right' });
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[46px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()?.textAlign || currentSlide.textAlign) === 'right'
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Jajar Kanan (Ctrl+R)"
                  aria-label="Jajar Kanan"
                >
                  <AlignRight className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Kanan</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const tv = getActiveTaipTeksVe();
                    if (tv) updateVisualElementOnCurrentSlide(tv.id, { textAlign: 'justify' });
                    else updateCurrentSlide({ textAlign: 'justify' });
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (getActiveTaipTeksVe()?.textAlign || currentSlide.textAlign) === 'justify'
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Imbang / Justify (Ctrl+J)"
                  aria-label="Jajar Teks"
                >
                  <AlignJustify className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Imbang</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontTypeMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showFontTypeMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Type"
                  aria-label="Font Type"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontSizeMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showFontSizeMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Size"
                  aria-label="Font Size"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontColorMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showFontColorMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Color"
                  aria-label="Font Color"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowFontBgMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showFontBgMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Font Background"
                  aria-label="Font Background"
                >
                  <Highlighter className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Latar</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowTextScalingMenu(false);
                    setShowBentangPenomborMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showBentangPenomborMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Penombor"
                  aria-label="Penombor"
                >
                  <ListOrdered className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Penombor</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowFontTypeMenu(false);
                    setShowFontSizeMenu(false);
                    setShowFontColorMenu(false);
                    setShowFontBgMenu(false);
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showTextScalingMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Text Scaling (Line, Text & Paragraph Spacing)"
                  aria-label="Text Scaling"
                >
                  <Scaling className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Jarak</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    closeRibbonMenus();
                    setIsTextArtModalOpen(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Kotak Teks (TextArt Studio)"
                  aria-label="Kotak Teks"
                >
                  <Sparkles className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kotak Teks</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleBentangIndentStep(DEFAULT_INDENT_STEP_PX)}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Indent Right"
                  aria-label="Indent Right"
                >
                  <IndentIncrease className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Inden +</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleBentangIndentStep(-DEFAULT_INDENT_STEP_PX)}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none whitespace-nowrap shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="Indent Left"
                  aria-label="Indent Left"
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
                    setShowBentangPenomborMenu(false);
                    setShowTextScalingMenu(false);
                    setShowChangeCaseMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[50px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 transition-colors cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap ${
                    showChangeCaseMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Tukar Huruf (Change Case)"
                  aria-label="Tukar"
                >
                  <span className="text-[14px] font-extrabold leading-none">Aa</span>
                  <span className="leading-none">Tukar</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleOpenBentangPautanDialog}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[50px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                  title="Pautan (HTTP Hyperlink)"
                  aria-label="Pautan"
                >
                  <Link2 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Pautan</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleCopyFormatPainter}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 transition-colors cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap ${
                    isFormatPainterArmed
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                  title="Salin Format (Ctrl+Shift+C)"
                  aria-label="Salin Format"
                >
                  <Paintbrush className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Salin Format</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handlePasteFormatPainter}
                  disabled={!copiedTextFormat}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 disabled:opacity-45 transition-colors cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                  title="Tampal Format (Ctrl+Shift+V)"
                  aria-label="Tampal Format"
                >
                  <ClipboardPaste className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tampal Fmt</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowCariGantiDialog('find')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[48px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                  title="Cari Teks (Ctrl+F)"
                  aria-label="Cari"
                >
                  <Search className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Cari</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowCariGantiDialog('replace')}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 border rounded-xl flex flex-col items-center justify-center gap-1 shrink-0 bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 transition-colors cursor-pointer text-[11px] font-bold leading-none whitespace-nowrap"
                  title="Cari & Ganti (Ctrl+H)"
                  aria-label="Cari & Ganti"
                >
                  <Replace className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Cari &amp; Ganti</span>
                </button>
              </div>

              <TukarCasePanel
                isOpen={showChangeCaseMenu}
                accentBorderClass="border-orange-200"
                accentBgClass="hover:bg-orange-50"
                onSelectMode={(mode) => {
                  handleApplyBentangChangeCase(mode);
                  setShowChangeCaseMenu(false);
                }}
              />

              {showFontTypeMenu && (
                <div className="p-2 bg-white border border-orange-200 rounded-xl flex flex-wrap items-center gap-1.5 max-h-56 overflow-y-auto">
                  {PEJABAT_FONT_OPTIONS.map((f) => (
                    <button
                      key={f.val}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleApplyBentangFontFamily(f.val);
                        setShowFontTypeMenu(false);
                      }}
                      style={{ fontFamily: f.css }}
                      className={`min-h-[32px] px-3 py-1 text-[14px] font-bold rounded-lg border cursor-pointer ${
                        activeBentangToolbarFont === f.val
                          ? 'bg-[#FA5500] text-white border-[#C93F00]'
                          : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              {showFontSizeMenu && (
                <div className="p-2 bg-white border border-orange-200 rounded-xl flex flex-wrap items-center gap-1.5">
                  {BENTANG_FONT_SIZES.map((sz) => {
                    const activeTaipVe = getActiveTaipTeksVe();
                    const currentSize = activeTaipVe
                      ? activeTaipVe.fontSizePt || 18
                      : currentSlide.fontSizePt || 14;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          handleApplyBentangFontSize(sz);
                          setShowFontSizeMenu(false);
                        }}
                        className={`min-h-[32px] px-2.5 py-1 text-[14px] font-mono font-bold rounded-lg border cursor-pointer ${
                          currentSize === sz
                            ? 'bg-[#FA5500] text-white border-[#C93F00]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                        }`}
                      >
                        {sz}pt
                      </button>
                    );
                  })}
                </div>
              )}

              {showFontColorMenu && (
                <div className="p-2 bg-white border border-orange-200 rounded-xl space-y-1.5">
                  <ClassicPaletteGrid
                    selectedColor={activeBentangToolbarColor || '#0A0A0A'}
                    onSelectColor={(hex) => {
                      handleApplyBentangFontColor(hex);
                      setShowFontColorMenu(false);
                    }}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangFontColor('');
                      setShowFontColorMenu(false);
                    }}
                    className="px-3 py-1 text-[14px] font-bold bg-[#FFF7ED] text-[#040D54] rounded-lg border border-orange-200 cursor-pointer"
                  >
                    Reset Font Color
                  </button>
                </div>
              )}

              {showFontBgMenu && (
                <div className="p-2 bg-white border border-orange-200 rounded-xl space-y-1.5">
                  <ClassicPaletteGrid
                    selectedColor={
                      getActiveTaipTeksVe()?.fillColor &&
                      getActiveTaipTeksVe()?.fillColor !== 'transparent'
                        ? getActiveTaipTeksVe()!.fillColor!
                        : '#FFFF00'
                    }
                    onSelectColor={(hex) => {
                      handleApplyBentangFontBgColor(hex);
                      setShowFontBgMenu(false);
                    }}
                  />
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangFontBgColor('');
                      setShowFontBgMenu(false);
                    }}
                    className="px-3 py-1 text-[14px] font-bold bg-[#FFF7ED] text-[#040D54] rounded-lg border border-orange-200 cursor-pointer"
                  >
                    Tiada Latar Teks
                  </button>
                </div>
              )}

              {showBentangPenomborMenu && (
                <div className="p-2 bg-white border border-orange-200 rounded-xl flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('bullet');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-[#FA5500] text-white rounded-lg cursor-pointer"
                  >
                    • Bullet
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('number');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-orange-200 rounded-lg cursor-pointer"
                  >
                    1. 2. 3.
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('alpha');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-orange-200 rounded-lg cursor-pointer"
                  >
                    a) b) c)
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      handleApplyBentangPenombor('roman');
                      setShowBentangPenomborMenu(false);
                    }}
                    className="min-h-[32px] px-3 py-1 text-[14px] font-bold bg-white text-[#040D54] border border-orange-200 rounded-lg cursor-pointer"
                  >
                    i. ii. iii.
                  </button>
                </div>
              )}

              {showTextScalingMenu && (
                <div className="p-2.5 bg-white border border-orange-200 rounded-xl flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                    <span>Line Spacing:</span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLineHeight(-0.15)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono">
                      {getActiveTaipTeksVe()?.lineHeight ??
                        currentSlide.lineHeight ??
                        1.3}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLineHeight(0.15)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                    <span>Text Spacing:</span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLetterSpacing(-0.5)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono">
                      {getActiveTaipTeksVe()?.letterSpacingPx ??
                        currentSlide.letterSpacingPx ??
                        0}
                      px
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangLetterSpacing(0.5)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#040D54]">
                    <span>Paragraph Spacing:</span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangParagraphSpacing(-2)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono">
                      {getActiveTaipTeksVe()?.paragraphSpacingPx ??
                        currentSlide.paragraphSpacingPx ??
                        0}
                      px
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleStepBentangParagraphSpacing(2)}
                      className="w-7 h-7 rounded-lg border border-orange-200 bg-white font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB JADUAL [Table Icon] — Horizontal Swipe Strip */}
          {activeRibbon === 'table' && (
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
                      ? 'bg-[#FA5500] text-white border-[#7C2D12] shadow-sm'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12]'
                  }`}
                >
                  <Grid className={`w-4 h-4 shrink-0 ${showGarisSelDialog ? 'text-white' : 'text-[#FA5500]'}`} />
                  <span className="leading-none">Garis Sel</span>
                </button>

                <div className="min-h-[52px] flex items-center gap-1.5 px-2.5 py-1 bg-[#FFF7ED] border border-orange-200 rounded-xl shrink-0">
                  <span className="text-[12px] font-bold text-[#C93F00] whitespace-nowrap">
                    Jadual:
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    aria-label="Bilangan Baris Jadual"
                    value={customTableRows}
                    onChange={(e) =>
                      setCustomTableRows(
                        Math.max(1, Math.min(20, Number(e.target.value) || 1))
                      )
                    }
                    className="w-12 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-orange-200 rounded-lg text-[#040D54]"
                  />
                  <span className="text-[13px] font-bold text-[#040D54]">×</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    aria-label="Bilangan Lajur Jadual"
                    value={customTableCols}
                    onChange={(e) =>
                      setCustomTableCols(
                        Math.max(1, Math.min(10, Number(e.target.value) || 1))
                      )
                    }
                    className="w-12 h-8 px-1 text-center font-mono text-[13px] font-bold bg-white border border-orange-200 rounded-lg text-[#040D54]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      handleInsertTableOnSlide();
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[42px] min-w-[46px] px-2 py-1 bg-white text-[#040D54] border-2 border-orange-200 text-[11px] font-bold leading-none rounded-xl hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap cursor-pointer transition-all"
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
                    handleToggleBentangPilihBarisLajur();
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSlideMultiSelectMode || Boolean(slideTableRange)
                      ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <CopyCheck className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    {isSlideMultiSelectMode || Boolean(slideTableRange)
                      ? '✓ Pilih Baris/Lajur'
                      : 'Pilih Baris/Lajur'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('add_row');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Rows3 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tambah Baris</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('delete_row');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="leading-none">Padam Baris</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('add_col');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Columns3 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tambah Lajur</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('delete_col');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="leading-none">Padam Lajur</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('split_cell');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Split className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kerat Sel</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('merge_cell');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Merge className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Gabung Sel</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('split_table');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Split className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kerat Meja</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    executeBentangTableActionDirect('merge_table');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl bg-white text-[#040D54] border border-orange-200 text-[11.5px] font-bold leading-none hover:bg-orange-50 flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Merge className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Gabung Meja</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB FOTO & GRAFIK [Photo Icon] — Horizontal Swipe Strip */}
          {activeRibbon === 'photo' && (() => {
            const mediaVals = getActiveBentangMediaValues();
            return (
            <div className="space-y-2.5">
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowBgMenu(false);
                    setShowWarnaMenu(false);
                    setShowTembusMenu(false);
                    setShowTindihFotoMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[56px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showTindihFotoMenu || isLukisGalleryOpen
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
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
                  title="Alatan — Bar Alatan Modul Lukis"
                  aria-label="Alatan (Bar Alatan Modul Lukis)"
                  aria-expanded={isDrawToolsDialogOpen}
                  onClick={() => {
                    if (isDrawToolsDialogOpen) {
                      setShowDrawPalettePopup(false);
                      setShowDrawSizePopup(false);
                      setShowDrawArrowsPopup(false);
                      setIsDrawToolsDialogOpen(false);
                      setActiveDrawTool('select');
                    } else {
                      closeRibbonMenus();
                      setDrawToolsDialogPos({ x: 0, y: 0 });
                      setIsDrawToolsDialogOpen(true);
                    }
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    isDrawToolsDialogOpen
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Palette
                    className={`w-4 h-4 shrink-0 ${
                      isDrawToolsDialogOpen ? 'text-white' : 'text-[#FA5500]'
                    }`}
                  />
                  <span className="leading-none">Alatan</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowTindihFotoMenu(false);
                    setShowWarnaMenu(false);
                    setShowTembusMenu(false);
                    setShowBgMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[60px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showBgMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Gambar Latar</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowTindihFotoMenu(false);
                    setShowBgMenu(false);
                    setShowTembusMenu(false);
                    setShowWarnaMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showWarnaMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Warna</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowTindihFotoMenu(false);
                    setShowBgMenu(false);
                    setShowWarnaMenu(false);
                    setShowTembusMenu((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold leading-none border flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    showTembusMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Tembus</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    openBentangGimbalQuickAction('front');
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                >
                  <BringToFront className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Bawa Depan Teks</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    openBentangGimbalQuickAction('back');
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 rounded-2xl bg-white text-[#040D54] border-2 border-orange-200 hover:bg-orange-50 active:bg-[#FA5500] active:text-white active:border-[#7C2D12] text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                >
                  <SendToBack className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Bawa Belakang Teks</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    if (selectedVisualElementId) {
                      deleteVisualElementOnCurrentSlide(selectedVisualElementId);
                      showNotice('Objek terpilih dipadam.');
                    } else {
                      showNotice('Sila pilih gambar, shapes atau textart dahulu untuk dipadam.');
                    }
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 rounded-2xl bg-white text-rose-600 border-2 border-rose-200 hover:bg-orange-50 active:bg-rose-600 active:text-white active:border-rose-800 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all"
                >
                  <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="leading-none">Padam</span>
                </button>

                {currentSlideAllImages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      updateCurrentSlide({
                        imageDataUrl: undefined,
                        extraImages: undefined,
                        backgroundImageUrl: undefined,
                        visualElements: currentSlide.visualElements?.filter(
                          (ve) => ve.kind !== 'image'
                        ),
                      });
                      closeRibbonMenus();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="leading-none">Buang Semua Gambar Slaid</span>
                  </button>
                )}
              </div>

              {showWarnaMenu && (
                <WarnaPanel
                  fillColor={mediaVals.fillColor}
                  strokeColor={mediaVals.strokeColor}
                  strokeWidth={mediaVals.strokeWidth}
                  targetLabel={mediaVals.targetLabel}
                  accentBgClass="bg-[#FA5500] text-white border-[#C93F00]"
                  accentTextClass="text-[#C93F00]"
                  borderClass="border-orange-200"
                  onSelectFillColor={handleBentangWarnaFill}
                  onSelectStrokeColor={handleBentangWarnaStroke}
                  onSelectStrokeWidth={handleBentangWarnaStrokeWidth}
                  onClose={() => setShowWarnaMenu(false)}
                />
              )}

              {showTembusMenu && (
                <TembusPanel
                  valuePct={mediaVals.opacityPct}
                  targetLabel={mediaVals.targetLabel}
                  accentHex="#FA5500"
                  accentBgClass="bg-[#FA5500] text-white border-[#C93F00]"
                  borderClass="border-orange-200"
                  onChangePct={handleBentangTembusPct}
                  onClose={() => setShowTembusMenu(false)}
                />
              )}

              {showTindihFotoMenu && (
                <div className="p-2 bg-white border border-orange-200 rounded-xl flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      imageUploadRef.current?.click();
                      setShowTindihFotoMenu(false);
                      closeRibbonMenus();
                    }}
                    className="min-h-[34px] px-3 py-1.5 bg-[#FA5500] text-white text-[14px] font-bold rounded-lg hover:bg-[#C93F00] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Dari Peranti</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowTindihFotoMenu(false);
                      closeRibbonMenus();
                      setIsLukisGalleryOpen(true);
                    }}
                    className="min-h-[34px] px-3 py-1.5 bg-white text-[#040D54] border border-orange-200 text-[14px] font-bold rounded-lg hover:bg-orange-50 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#FA5500]" />
                    <span>Dari Lukis 2.0 ({lukisWorks.length})</span>
                  </button>
                </div>
              )}

              {/* EXPANDED "GAMBAR LATAR" PANEL INSIDE TAB FOTO */}
              {showBgMenu && (
                <div className="w-full mt-2 p-3 bg-[#FFF7ED]/50 border border-orange-200 rounded-2xl shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-200 pb-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[13px] font-bold text-[#C93F00] mr-1">
                        Tetapan Gambar Latar (Slaid {activeSlideIndex + 1} Sahaja):
                      </span>
                      {(
                        [
                          { id: 'solid', label: '1. Solid (Warna Padu)' },
                          { id: 'gradient', label: '2. Gradient (Cerun)' },
                          { id: 'image', label: '3. Pilih Gambar' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setBgModeTab(m.id)}
                          className={`min-h-[32px] px-3 py-1 text-[14px] font-bold border rounded-xl transition-colors cursor-pointer ${
                            bgModeTab === m.id
                              ? 'bg-[#FA5500] text-white border-[#C93F00]'
                              : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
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
                          handleAutoFillBackgroundToAllSlides();
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-3.5 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white text-[14px] font-bold border border-[#C93F00] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Terapkan latar slaid semasa kepada semua slaid dalam pembentangan"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Auto Fill Semua Slaid ({slides.length} Slaid)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          updateBatchOrCurrentSlides(
                            {
                              pageColor: undefined,
                              backgroundGradient: undefined,
                              backgroundImageUrl: undefined,
                              backgroundTransparency: 0,
                            },
                            `Latar Slaid ${activeSlideIndex + 1} ditetapkan semula.`,
                            (n, locked) =>
                              `Latar ${n} slaid ditanda ditetapkan semula${
                                locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                              }.`
                          );
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-2.5 py-1 bg-white hover:bg-orange-50 text-[#040D54] text-[14px] font-bold border border-orange-200 rounded-xl transition-colors cursor-pointer"
                      >
                        Reset Latar Slaid Ini
                      </button>
                    </div>
                  </div>

                  {bgModeTab === 'solid' && (
                    <div className="flex flex-wrap items-start gap-4">
                      <div className="space-y-1">
                        <span className="block text-[12px] font-bold text-[#040D54]">
                          {selectedSlideIds.length > 0
                            ? `Pilih Warna Latar Solid (${selectedSlideIds.length} Slaid Ditanda):`
                            : `Pilih Warna Latar Solid (Hanya Slaid ${activeSlideIndex + 1}):`}
                        </span>
                        <ClassicPaletteGrid
                          selectedColor={currentSlide.pageColor || '#FFFFFF'}
                          onSelectColor={(hex) => {
                            updateBatchOrCurrentSlides(
                              {
                                pageColor: hex,
                                backgroundGradient: undefined,
                                backgroundImageUrl: undefined,
                              },
                              `Warna latar Solid (${hex}) diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                              (n, locked) =>
                                `Warna latar Solid (${hex}) diterapkan pada ${n} slaid ditanda${
                                  locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                                }.`
                            );
                            closeRibbonMenus();
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {bgModeTab === 'gradient' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-bold text-[#040D54]">
                          Pilih Pratetap Gradient:
                        </span>
                        {[
                          {
                            label: 'Navy Eksekutif',
                            grad: 'linear-gradient(135deg, #0B1D3A 0%, #1E40AF 100%)',
                          },
                          {
                            label: 'Awan Biru Lembut',
                            grad: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 50%, #7DD3FC 100%)',
                          },
                          {
                            label: 'Senja Emas',
                            grad: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #F59E0B 100%)',
                          },
                          {
                            label: 'Zamrud Korporat',
                            grad: 'linear-gradient(135deg, #D1FAE5 0%, #34D399 100%)',
                          },
                          {
                            label: 'Kelabu Perak',
                            grad: 'linear-gradient(135deg, #F8FAFC 0%, #CBD5E1 100%)',
                          },
                          {
                            label: 'Malam Kontras',
                            grad: 'linear-gradient(135deg, #0A0A0A 0%, #334155 100%)',
                          },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              updateBatchOrCurrentSlides(
                                {
                                  backgroundGradient: preset.grad,
                                  backgroundImageUrl: undefined,
                                },
                                `Gradient "${preset.label}" diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                                (n, locked) =>
                                  `Gradient "${preset.label}" diterapkan pada ${n} slaid ditanda${
                                    locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                                  }.`
                              );
                              closeRibbonMenus();
                            }}
                            style={{ backgroundImage: preset.grad }}
                            className="min-h-[34px] px-3 py-1 border border-orange-200 rounded-xl text-[14px] font-bold text-[#040D54] bg-white shadow-sm cursor-pointer"
                          >
                            <span className="bg-white/90 px-1.5 py-0.5 rounded-md border border-orange-200">
                              {preset.label}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-orange-200">
                        <span className="text-[13px] font-bold text-[#C93F00]">
                          Atau Bina Gradient Sendiri:
                        </span>
                        <label className="flex items-center gap-1 text-[13px] font-semibold text-[#040D54]">
                          <span>Warna 1:</span>
                          <input
                            type="color"
                            value={bgGradColor1}
                            onChange={(e) => setBgGradColor1(e.target.value)}
                            className="w-8 h-7 border border-orange-200 rounded-lg cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-[13px] font-semibold text-[#040D54]">
                          <span>Warna 2:</span>
                          <input
                            type="color"
                            value={bgGradColor2}
                            onChange={(e) => setBgGradColor2(e.target.value)}
                            className="w-8 h-7 border border-orange-200 rounded-lg cursor-pointer"
                          />
                        </label>
                        <select
                          value={bgGradAngle}
                          onChange={(e) => setBgGradAngle(e.target.value)}
                          className="min-h-[32px] px-2 py-0.5 bg-white border border-orange-200 rounded-xl text-[13px] font-bold text-[#040D54]"
                        >
                          <option value="135deg">Pepenjuru (135°)</option>
                          <option value="90deg">Melintang (Kiri → Kanan)</option>
                          <option value="180deg">Menegak (Atas → Bawah)</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const customGrad = `linear-gradient(${bgGradAngle}, ${bgGradColor1} 0%, ${bgGradColor2} 100%)`;
                            updateBatchOrCurrentSlides(
                              {
                                backgroundGradient: customGrad,
                                backgroundImageUrl: undefined,
                              },
                              `Gradient tersuai diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                              (n, locked) =>
                                `Gradient tersuai diterapkan pada ${n} slaid ditanda${
                                  locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                                }.`
                            );
                            closeRibbonMenus();
                          }}
                          className="min-h-[32px] px-3 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white text-[14px] font-bold border border-[#C93F00] rounded-xl transition-colors cursor-pointer"
                        >
                          {selectedSlideIds.length > 0
                            ? `Terapkan Gradient (${selectedSlideIds.length} Slaid)`
                            : 'Terapkan Gradient Ke Slaid Ini'}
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
                            closeRibbonMenus();
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 bg-[#FA5500] hover:bg-[#C93F00] text-white text-[14px] font-bold border border-[#C93F00] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <ImageIcon className="w-4 h-4" />
                          <span>
                            {selectedSlideIds.length > 0
                              ? `Pilih Gambar Latar (${selectedSlideIds.length} Slaid Ditanda)`
                              : `Pilih Gambar Latar Dari Peranti (Slaid ${activeSlideIndex + 1})`}
                          </span>
                        </button>

                        {lukisWorks.length > 0 && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-bold text-[#040D54]">
                              Atau Pilih Dari Lukis 2.0:
                            </span>
                            {lukisWorks.slice(0, 4).map((lw) => (
                              <button
                                key={lw.id}
                                type="button"
                                onClick={() => {
                                  updateBatchOrCurrentSlides(
                                    {
                                      backgroundImageUrl: lw.imageDataUrl,
                                      backgroundGradient: undefined,
                                    },
                                    `Gambar latar "${lw.title}" diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                                    (n, locked) =>
                                      `Gambar latar "${lw.title}" diterapkan pada ${n} slaid ditanda${
                                        locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                                      }.`
                                  );
                                  closeRibbonMenus();
                                }}
                                className="min-h-[34px] px-2.5 py-1 bg-white hover:bg-orange-50 border border-orange-200 rounded-xl text-[14px] font-bold text-[#040D54] flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <img
                                  src={lw.imageDataUrl}
                                  alt={lw.title}
                                  className="w-5 h-5 object-cover border border-orange-200 rounded"
                                />
                                <span className="max-w-[110px] truncate">
                                  {lw.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {currentSlide.backgroundImageUrl && (
                        <div className="flex items-center gap-2 bg-white px-2.5 py-1 border border-orange-200 rounded-xl">
                          <img
                            src={currentSlide.backgroundImageUrl}
                            alt="Pratonton Gambar Latar"
                            className="w-8 h-6 object-cover border border-orange-200 rounded"
                          />
                          <span className="text-[13px] font-mono font-bold text-[#C93F00]">
                            Gambar Latar Aktif
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-orange-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[13px] font-bold text-[#C93F00]">
                        Adjust Transparency (Ketelusan Gambar Latar Slaid {activeSlideIndex + 1}):
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={90}
                        step={5}
                        value={currentSlide.backgroundTransparency ?? 0}
                        onChange={(e) =>
                          updateCurrentSlide({
                            backgroundTransparency: Number(e.target.value),
                          })
                        }
                        className="w-40 accent-[#FA5500]"
                      />
                      <span className="px-2.5 py-0.5 bg-white border border-orange-200 rounded-lg text-[13px] font-mono font-bold text-[#C93F00]">
                        {currentSlide.backgroundTransparency ?? 0}% Lutsinar
                      </span>
                    </div>

                    <span className="text-[12px] font-mono text-slate-600">
                      Nota: Perubahan hanya pada Slaid {activeSlideIndex + 1}. Tekan &quot;Auto Fill Semua Slaid&quot; jika mahu terapkan ke semua slaid.
                    </span>
                  </div>
                </div>
              )}
            </div>
            );
          })()}

          {/* TAB 3: INSERT (Slide Management + Second Column + Date + Shape Effects + Carta + Garis Sel) */}
          {activeRibbon === 'insert' && (
            <div className="space-y-2">
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleOpenBentangPautanDialog}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Link2 className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Pautan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAddSlide('title-body');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Slaid Baharu</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAddSlide(currentSlide.layout || 'title-body');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  title="Slaid Baharu dengan Layout Sama (Ctrl+Shift+M)"
                  className="min-h-[52px] min-w-[70px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Layout className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Layout Sama</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleInsertBentangTaipTeks();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  title="Sisip Kotak Teks"
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Type className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Kotak Teks</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    imageUploadRef.current?.click();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  title="Sisip Gambar"
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Gambar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDuplicateSlide();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[56px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Salin Slaid</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteSlide();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-rose-50 hover:text-rose-700 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-current shrink-0" />
                  <span className="leading-none">Padam</span>
                </button>

                <div className="min-h-[52px] flex items-center gap-1.5 px-2 bg-white border border-orange-200 rounded-xl shrink-0">
                  <Layout className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <select
                    value={currentSlide.layout}
                    onChange={(e) => {
                      updateCurrentSlide({
                        layout: e.target.value as SlideLayoutType,
                      });
                      closeRibbonMenus();
                    }}
                    className="min-h-[44px] py-1 bg-transparent text-[13px] font-bold text-[#040D54]"
                  >
                    <option value="title-body">Susun Atur: Tajuk &amp; Isi</option>
                    <option value="two-column">Susun Atur: 2 Lajur</option>
                    <option value="comparison">Susun Atur: Perbandingan</option>
                    <option value="media-split">Susun Atur: Teks &amp; Media</option>
                    <option value="title">Susun Atur: Slaid Utama</option>
                    <option value="image-caption">Susun Atur: Imej &amp; Keterangan</option>
                    <option value="title-only">Susun Atur: Tajuk Sahaja</option>
                    <option value="blank">Susun Atur: Kanvas Kosong</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowShapesDialog(true);
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Shapes className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Bentuk</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    openUnsurBottomSheet({
                      currentModule: 'bentang',
                      onSelectUnsur: ({ dataUrl, title: unsurTitle }) => {
                        addImageToCurrentSlide(dataUrl, unsurTitle);
                      },
                    });
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[52px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Ikon</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInsertExtrasMode('smartart');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <GitBranch className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">SmartArt</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    videoUploadRef.current?.click();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioUploadRef.current?.click();
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Music className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Audio</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInsertExtrasMode('equation');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Sigma className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Persamaan</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInsertExtrasMode('symbol');
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Type className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Simbol</span>
                </button>

                <div className="min-h-[52px] flex items-center gap-1.5 px-2 bg-white border border-orange-200 rounded-xl shrink-0">
                  <Palette className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <select
                    value={currentSlide.theme}
                    onChange={(e) => {
                      updateCurrentSlide({
                        theme: e.target.value as SlideThemeVariant,
                      });
                      closeRibbonMenus();
                    }}
                    className="min-h-[44px] py-1 bg-transparent text-[13px] font-bold text-[#040D54]"
                  >
                    <option value="putih">Tema: Putih Korporat</option>
                    <option value="navy">Tema: Biru Navy Pejabat</option>
                    <option value="hitam">Tema: Hitam Kontras</option>
                    <option value="kelabu">Tema: Kelabu Eksekutif</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateCurrentSlide({
                      layout: 'two-column',
                      rightColumnText:
                        currentSlide.rightColumnText || '• Butiran lajur kedua...',
                    });
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[74px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Columns className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tambah Lajur Kedua</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateCurrentSlide({
                      subtitle: currentSlide.subtitle
                        ? `${currentSlide.subtitle} · 10 November 2026`
                        : '10 November 2026',
                    });
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Tarikh Semasa</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowKesanGarisBentukMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[72px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showKesanGarisBentukMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    Kesan Garis Bentuk {showKesanGarisBentukMenu ? '▲' : '▼'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCartaMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showCartaMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Carta {showCartaMenu ? '▲' : '▼'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setShowGarisSelDialog(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showGarisSelDialog
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Grid className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis Sel</span>
                </button>
              </div>

              {showKesanGarisBentukMenu && (
                <div className="w-full mt-2 p-3 bg-[#FFF7ED]/50 border border-orange-200 rounded-2xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-black uppercase text-[#C93F00]">
                      Kesan Garis Bentuk (Shape Fill, Outline &amp; Effects):
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#040D54]">
                      <span>Warna Isian Bentuk (Shape Fill):</span>
                      <input
                        type="color"
                        value={shapeFillHex}
                        onChange={(e) => setShapeFillHex(e.target.value)}
                        className="w-8 h-7 border border-orange-200 rounded-lg cursor-pointer"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#040D54]">
                      <span>Warna Garis Luar (Outline):</span>
                      <input
                        type="color"
                        value={shapeOutlineHex}
                        onChange={(e) => setShapeOutlineHex(e.target.value)}
                        className="w-8 h-7 border border-orange-200 rounded-lg cursor-pointer"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#040D54]">
                      <span>Ketebalan Garis:</span>
                      <select
                        value={shapeBorderPx}
                        onChange={(e) => setShapeBorderPx(Number(e.target.value))}
                        className="min-h-[32px] px-2 py-0.5 bg-white border border-orange-200 rounded-xl text-[13px] font-mono font-bold text-[#040D54]"
                      >
                        <option value={0}>0px (Tiada Garis)</option>
                        <option value={1}>1px (Nipis)</option>
                        <option value={2}>2px (Piawai)</option>
                        <option value={4}>4px (Tebal)</option>
                        <option value={6}>6px (Bingkai Rasmi)</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyKesanGarisBentuk('solid');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] rounded-xl text-[14px] font-bold transition-colors cursor-pointer"
                    >
                      Terapkan Isian &amp; Garis
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApplyKesanGarisBentuk('gradient');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white hover:bg-orange-50 text-[#C93F00] border border-orange-200 rounded-xl text-[14px] font-bold transition-colors cursor-pointer"
                    >
                      ✨ Kesan Cerun Korporat (Gradient Effect)
                    </button>
                  </div>
                </div>
              )}

              {showCartaMenu && (
                <div className="w-full mt-2 p-3 bg-[#FFF7ED]/50 border border-orange-200 rounded-2xl shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-black uppercase text-[#C93F00]">
                      Sisip Carta &amp; Jadual Visual (Bar, Garis, Pai &amp; Jadual Data):
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'bar', label: '📊 Carta Palang (Bar Chart)' },
                        { id: 'line', label: '📈 Carta Garis (Line Chart)' },
                        { id: 'pie', label: '◔ Carta Agihan % (Pie/Share)' },
                      ] as const
                    ).map((ct) => (
                      <button
                        key={ct.id}
                        type="button"
                        onClick={() => setChartType(ct.id)}
                        className={`min-h-[34px] px-3 py-1 text-[14px] font-bold border rounded-xl transition-colors cursor-pointer ${
                          chartType === ct.id
                            ? 'bg-[#FA5500] text-white border-[#C93F00]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                        }`}
                      >
                        {ct.label}
                      </button>
                    ))}
                    <input
                      type="text"
                      value={chartTitleInput}
                      onChange={(e) => setChartTitleInput(e.target.value)}
                      placeholder="Tajuk Carta..."
                      className="min-h-[34px] px-2.5 py-1 text-[13px] font-bold bg-white border border-orange-200 rounded-xl w-48 text-[#040D54]"
                    />
                    <input
                      type="text"
                      value={chartLabelsInput}
                      onChange={(e) => setChartLabelsInput(e.target.value)}
                      placeholder="Label (cth: S1, S2, S3, S4)"
                      className="min-h-[34px] px-2.5 py-1 text-[13px] font-mono bg-white border border-orange-200 rounded-xl w-48 text-[#040D54]"
                    />
                    <input
                      type="text"
                      value={chartValuesInput}
                      onChange={(e) => setChartValuesInput(e.target.value)}
                      placeholder="Nilai (cth: 45, 72, 60, 95)"
                      className="min-h-[34px] px-2.5 py-1 text-[13px] font-mono bg-white border border-orange-200 rounded-xl w-40 text-[#040D54]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleInsertCartaToSlide();
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3.5 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] rounded-xl text-[14px] font-bold transition-colors cursor-pointer"
                    >
                      + Jana &amp; Sisip Carta
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleInsertTableOnSlide();
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[14px] font-bold transition-colors cursor-pointer"
                    >
                      + Sisip Jadual Data ({customTableRows}×{customTableCols})
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PAGE LAYOUT */}
          {activeRibbon === 'pagelayout' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value={aspectRatio}
                  onChange={(e) => {
                    const nextAr = e.target.value as '16:9' | '4:3';
                    setAspectRatio(nextAr);
                    setSlideWidthPx(nextAr === '4:3' ? 960 : 1280);
                    setSlideHeightPx(720);
                    closeRibbonMenus();
                  }}
                  className="min-h-[52px] px-3 py-1.5 bg-white border border-orange-200 rounded-xl text-[13px] font-bold text-[#040D54]"
                >
                  <option value="16:9">Saiz Slaid: Widescreen (16:9)</option>
                  <option value="4:3">Saiz Slaid: Standard (4:3)</option>
                </select>

                {/* 1. Butang Selari (Align & Distribute Objects) */}
                <button
                  type="button"
                  onClick={() => setShowSelariMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showSelariMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <AlignHorizontalJustifyCenter className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Selari {showSelariMenu ? '▲' : '▼'}</span>
                </button>

                {/* 2. Butang Susun Slaid (Slide Sorter / Reorder Slides) */}
                <button
                  type="button"
                  onClick={() => setShowSusunSlaidMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[64px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showSusunSlaidMenu
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Layout className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Susun Slaid {showSusunSlaidMenu ? '▲' : '▼'}</span>
                </button>

                {/* 3. Butang Susun Objek (Group / Ungroup Objects) */}
                <button
                  type="button"
                  onClick={() => setShowSusunObjekMenu((v) => !v)}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[68px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showSusunObjekMenu || isObjectsGrouped
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Group className="w-4 h-4 shrink-0" />
                  <span className="leading-none">
                    Susun Objek {isObjectsGrouped ? '(Digabung)' : ''}{' '}
                    {showSusunObjekMenu ? '▲' : '▼'}
                  </span>
                </button>

                {/* 4. Butang Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setIsTandaMenuOpen(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[52px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isTandaMenuOpen
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <PenTool
                    className={`w-4 h-4 shrink-0 ${
                      isTandaMenuOpen ? 'text-white' : 'text-[#FA5500]'
                    }`}
                  />
                  <span className="leading-none">Tanda</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={showGarisGrid}
                  onClick={() => {
                    setShowGarisGrid((v) => !v);
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showGarisGrid
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis Grid</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowGridlines((v) => !v);
                    closeRibbonMenus();
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[68px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showGridlines
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Grid className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis Grid Slaid</span>
                </button>

                <button
                  type="button"
                  aria-pressed={showGuides}
                  onClick={() => {
                    setShowGuides((v) => !v);
                  }}
                  title="Tunjuk / Sorok Garis Panduan (Alt+F9)"
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[70px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    showGuides
                      ? 'bg-[#FA5500] text-white border-[#C93F00]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <Ruler className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Garis Panduan</span>
                </button>
              </div>

              {/* EXPANDED 1: SELARI (ALIGN & DISTRIBUTE OBJECTS) PANEL */}
              {showSelariMenu && (
                <div className="w-full mt-2 p-3 bg-[#FFF7ED]/50 border border-orange-200 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-black uppercase text-[#C93F00] mr-1">
                      Selari (Align &amp; Distribute Objek Slaid):
                    </span>
                    {[
                      { id: 'left', label: '⇤ Jajar Kiri' },
                      { id: 'center', label: '↔ Tengah Melintang' },
                      { id: 'right', label: '⇥ Jajar Kanan' },
                      { id: 'top', label: '⇡ Jajar Atas' },
                      { id: 'middle', label: '↕ Tengah Menegak' },
                      { id: 'bottom', label: '⇣ Jajar Bawah' },
                      { id: 'distribute-h', label: '⇹ Agih Rata Melintang' },
                      { id: 'distribute-v', label: '⇳ Agih Rata Menegak' },
                    ].map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        onClick={() => {
                          handleAlignSlideObjects(
                            al.id as
                              | 'left'
                              | 'center'
                              | 'right'
                              | 'top'
                              | 'middle'
                              | 'bottom'
                              | 'distribute-h'
                              | 'distribute-v'
                          );
                          closeRibbonMenus();
                        }}
                        className="min-h-[34px] px-2.5 py-1 bg-white hover:bg-[#FA5500] hover:text-white text-[#040D54] text-[14px] font-bold border border-orange-200 rounded-xl transition-colors"
                      >
                        {al.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* EXPANDED 2: SUSUN SLAID (SLIDE SORTER / REORDER SLIDES) PANEL */}
              {showSusunSlaidMenu && (
                <div className="w-full mt-2 p-3 bg-[#FFF7ED]/50 border border-orange-200 rounded-2xl shadow-sm space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-black uppercase text-[#C93F00]">
                      Susun Slaid (Slide Sorter — {slides.length} Slaid):
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          handleMoveSlide(-1);
                          closeRibbonMenus();
                        }}
                        className="min-h-[32px] px-2.5 py-1 bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] rounded-xl text-[14px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                        <span>Gerak Slaid Aktif Ke Atas</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleMoveSlide(1);
                          closeRibbonMenus();
                        }}
                        className="min-h-[32px] px-2.5 py-1 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[14px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                        <span>Gerak Slaid Aktif Ke Bawah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleDuplicateSlide();
                          closeRibbonMenus();
                        }}
                        className="min-h-[32px] px-2.5 py-1 bg-white hover:bg-orange-50 text-[#C93F00] border border-orange-200 rounded-xl text-[14px] font-bold transition-colors"
                      >
                        Salin Slaid
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-44 overflow-y-auto p-1.5 bg-white/80 border border-orange-200 rounded-xl">
                    {slides.map((sl, idx) => (
                      <div
                        key={sl.id}
                        onClick={() => {
                          setActiveSlideIndex(idx);
                          closeRibbonMenus();
                        }}
                        className={`p-2 border rounded-xl cursor-pointer transition-colors ${
                          idx === activeSlideIndex
                            ? 'bg-[#FA5500] text-white border-[#C93F00]'
                            : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono font-bold mb-1">
                          <span>SLAID #{idx + 1}</span>
                          <div className="flex items-center gap-0.5">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const next = [...slides];
                                  const [m] = next.splice(idx, 1);
                                  next.splice(idx - 1, 0, m);
                                  commitSlidesUpdate(next);
                                  setActiveSlideIndex(idx - 1);
                                  closeRibbonMenus();
                                }}
                                className="px-1 bg-white/80 text-[#040D54] rounded text-[12px] font-bold"
                                title="Naik"
                              >
                                ↑
                              </button>
                            )}
                            {idx < slides.length - 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const next = [...slides];
                                  const [m] = next.splice(idx, 1);
                                  next.splice(idx + 1, 0, m);
                                  commitSlidesUpdate(next);
                                  setActiveSlideIndex(idx + 1);
                                  closeRibbonMenus();
                                }}
                                className="px-1 bg-white/80 text-[#040D54] rounded text-[12px] font-bold"
                                title="Turun"
                              >
                                ↓
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="text-[13px] font-bold truncate">
                          {sl.title || `Slaid ${idx + 1}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EXPANDED 3: SUSUN OBJEK (GROUP / UNGROUP OBJECTS & LAYER ORDER) PANEL */}
              {showSusunObjekMenu && (
                <div className="w-full mt-2 p-3 bg-[#FFF7ED]/50 border border-orange-200 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-black uppercase text-[#C93F00]">
                      Susun Objek (Group / Ungroup &amp; Susunan Lapisan):
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsObjectsGrouped(true);
                        showNotice(
                          `Semua objek visual pada Slaid ${
                            activeSlideIndex + 1
                          } telah digabungkan (Grouped).`
                        );
                        closeRibbonMenus();
                      }}
                      className={`min-h-[34px] px-3 py-1 text-[14px] font-bold border rounded-xl transition-colors ${
                        isObjectsGrouped
                          ? 'bg-[#FA5500] text-white border-[#C93F00]'
                          : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      🔗 Gabung Objek (Group Objects)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsObjectsGrouped(false);
                        showNotice(
                          `Gabungan objek pada Slaid ${
                            activeSlideIndex + 1
                          } telah dipisahkan (Ungrouped).`
                        );
                        closeRibbonMenus();
                      }}
                      className={`min-h-[34px] px-3 py-1 text-[14px] font-bold border rounded-xl transition-colors ${
                        !isObjectsGrouped
                          ? 'bg-[#FA5500] text-white border-[#C93F00]'
                          : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      ✂️ Pisah Objek (Ungroup)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleLayerOrderSlideObject('front');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[14px] font-bold transition-colors"
                    >
                      ⬆ Bawa Ke Hadapan Sekali (Bring to Front)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleLayerOrderSlideObject('back');
                        closeRibbonMenus();
                      }}
                      className="min-h-[34px] px-3 py-1 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[14px] font-bold transition-colors"
                    >
                      ⬇ Hantar Ke Belakang Sekali (Send to Back)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB BENTUK (Bentuk Vektor + Format Bentuk + Gabung Bentuk + Mengatur) */}
          {activeRibbon === 'shapes' && (
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setShowShapesDialog(true)}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shapes className="w-4 h-4 shrink-0" />
                <span className="leading-none">Sisip Bentuk</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target =
                    selectedVisualElementId ||
                    selectedVisualElementIds[0] ||
                    (currentSlide.visualElements || [])[0]?.id;
                  if (!target) {
                    showNotice('Sila sisip atau pilih satu bentuk terlebih dahulu.');
                    return;
                  }
                  setFormatBentukTargetId(target);
                }}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[74px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Format Bentuk</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setIsMultiSelectMode((v) => {
                    const next = !v;
                    showNotice(
                      next
                        ? 'Mod Pilih Banyak aktif — ketik bentuk/imej untuk menambah ke pilihan.'
                        : 'Mod Pilih Banyak dimatikan.'
                    );
                    return next;
                  })
                }
                aria-pressed={isMultiSelectMode}
                style={{ flexDirection: 'column' }}
                className={`min-h-[52px] min-w-[76px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  isMultiSelectMode
                    ? 'bg-[#FA5500] text-white border-[#C93F00] shadow-sm'
                    : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                }`}
              >
                <CheckSquare className="w-4 h-4 shrink-0" />
                <span className="leading-none">
                  Pilih Banyak ({selectedVisualElementIds.length})
                </span>
              </button>

              {(
                [
                  { op: 'union', label: 'Cantum' },
                  { op: 'combine', label: 'Gabung' },
                  { op: 'fragment', label: 'Pecah' },
                  { op: 'intersect', label: 'Silang' },
                  { op: 'subtract', label: 'Tolak' },
                ] as Array<{ op: MergeShapeOperation; label: string }>
              ).map((m) => {
                const mergeReady = selectedMergeableShapesCount >= 2;
                return (
                  <button
                    key={m.op}
                    type="button"
                    disabled={!mergeReady}
                    onClick={() => handleMergeSelectedShapes(m.op)}
                    style={{ flexDirection: 'column' }}
                    title={`Gabung Bentuk: ${m.label} (Pilih 2+ bentuk)`}
                    className={`min-h-[52px] min-w-[54px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all ${
                      mergeReady
                        ? 'bg-[#FA5500] hover:bg-[#C93F00] text-white border-[#7C2D12] shadow-[0_3px_10px_rgba(250,85,0,0.3)] cursor-pointer'
                        : 'bg-white text-[#040D54] border-orange-200 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <Combine
                      className={`w-4 h-4 shrink-0 ${
                        mergeReady ? 'text-white' : 'text-[#FA5500]'
                      }`}
                    />
                    <span className="leading-none">{m.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleCopyCanvasObjects}
                style={{ flexDirection: 'column' }}
                title="Salin Objek (Ctrl+C)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Salin</span>
              </button>

              <button
                type="button"
                onClick={handleCutCanvasObjects}
                style={{ flexDirection: 'column' }}
                title="Potong Objek (Ctrl+X)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Scissors className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Potong</span>
              </button>

              <button
                type="button"
                onClick={handlePasteCanvasObjects}
                disabled={copiedCanvasElements.length === 0}
                style={{ flexDirection: 'column' }}
                title="Tampal Objek (Ctrl+V)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 disabled:opacity-45 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardPaste className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Tampal</span>
              </button>

              <button
                type="button"
                onClick={handleDuplicateCanvasObjects}
                style={{ flexDirection: 'column' }}
                title="Duplikat Objek (Ctrl+D)"
                className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CopyCheck className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Duplikat</span>
              </button>

              <button
                type="button"
                onClick={() => handleMengaturGroup('group')}
                disabled={selectedVisualElementIds.length < 2}
                style={{ flexDirection: 'column' }}
                title="Kumpul Objek (Ctrl+G)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 disabled:opacity-45 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Group className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Kumpul</span>
              </button>

              <button
                type="button"
                onClick={() => handleMengaturGroup('ungroup')}
                style={{ flexDirection: 'column' }}
                title="Leraikan Kumpulan (Ctrl+Shift+G)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Ungroup className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Lerai</span>
              </button>

              <button
                type="button"
                onClick={() => handleLayerOrderSlideObject('forward')}
                style={{ flexDirection: 'column' }}
                title="Bawa Maju (Ctrl+])"
                className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Bawa Maju</span>
              </button>

              <button
                type="button"
                onClick={() => handleLayerOrderSlideObject('backward')}
                style={{ flexDirection: 'column' }}
                title="Hantar Mundur (Ctrl+[)"
                className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Hantar Mundur</span>
              </button>

              <button
                type="button"
                onClick={() => handleLayerOrderSlideObject('front')}
                style={{ flexDirection: 'column' }}
                title="Bawa ke Hadapan Sekali (Ctrl+Shift+])"
                className="min-h-[52px] min-w-[66px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BringToFront className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Bawa Depan</span>
              </button>

              <button
                type="button"
                onClick={() => handleLayerOrderSlideObject('back')}
                style={{ flexDirection: 'column' }}
                title="Hantar ke Belakang Sekali (Ctrl+Shift+[)"
                className="min-h-[52px] min-w-[74px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SendToBack className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Hantar Belakang</span>
              </button>

              <button
                type="button"
                onClick={() => setMengaturDialogMode('selection')}
                style={{ flexDirection: 'column' }}
                title="Panel Pilihan (Alt+F10)"
                className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Panel Pilihan</span>
              </button>

              <button
                type="button"
                onClick={() => setMengaturDialogMode('arrange')}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Group className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Mengatur</span>
              </button>
            </div>
          )}

          {/* TAB REKA (Tema + Saiz Slaid + Susun Atur + Latar) */}
          {activeRibbon === 'design' && (
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5">
              {selectedSlideIds.length > 0 && (
                <div className="min-h-[52px] px-2.5 py-1 rounded-xl bg-[#FFF7ED] border border-[#FA5500] text-[#C93F00] text-[11.5px] font-extrabold flex flex-col items-center justify-center shrink-0">
                  <span>{selectedSlideIds.length} Slaid</span>
                  <span className="text-[10.5px] font-bold text-[#040D54]">Ditanda</span>
                </div>
              )}
              {(
                [
                  { id: 'putih', label: 'Putih Korporat', bg: '#FFFFFF', fg: '#040D54' },
                  { id: 'navy', label: 'Biru Navy', bg: '#0B1D3A', fg: '#FFFFFF' },
                  { id: 'hitam', label: 'Hitam Kontras', bg: '#0A0A0A', fg: '#FFFFFF' },
                  { id: 'kelabu', label: 'Kelabu Eksekutif', bg: '#F1F5F9', fg: '#040D54' },
                ] as Array<{ id: SlideThemeVariant; label: string; bg: string; fg: string }>
              ).map((thm) => (
                <button
                  key={thm.id}
                  type="button"
                  onClick={() => {
                    updateBatchOrCurrentSlides(
                      { theme: thm.id },
                      `Tema "${thm.label}" diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                      (n, locked) =>
                        `Tema "${thm.label}" diterapkan pada ${n} slaid ditanda${
                          locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                        }.`
                    );
                  }}
                  style={{ flexDirection: 'column' }}
                  className={`min-h-[52px] min-w-[78px] px-2.5 py-1.5 rounded-xl border-2 text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    currentSlide.theme === thm.id
                      ? 'bg-[#FA5500] text-white border-[#7C2D12]'
                      : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                  }`}
                >
                  <span
                    style={{ backgroundColor: thm.bg, color: thm.fg }}
                    className="w-6 h-4 rounded border border-black/25 inline-block"
                  />
                  <span className="leading-none">{thm.label}</span>
                </button>
              ))}

              <select
                value={aspectRatio}
                onChange={(e) => {
                  const nextAr = e.target.value as '16:9' | '4:3';
                  setAspectRatio(nextAr);
                  setSlideWidthPx(nextAr === '4:3' ? 960 : 1280);
                  setSlideHeightPx(720);
                }}
                className="min-h-[52px] px-3 py-1 bg-white border border-orange-200 rounded-xl text-[13px] font-bold text-[#040D54] shrink-0"
              >
                <option value="16:9">Saiz: 16:9 Widescreen</option>
                <option value="4:3">Saiz: 4:3 Standard</option>
              </select>

              <button
                type="button"
                onClick={() => bgImageUploadRef.current?.click()}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[74px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Gambar Latar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = slides.map((s) => ({
                    ...s,
                    theme: currentSlide.theme,
                    pageColor: currentSlide.pageColor,
                    backgroundGradient: currentSlide.backgroundGradient,
                  }));
                  commitSlidesUpdate(next);
                  showNotice(`Tema & latar diterapkan ke semua ${slides.length} slaid.`);
                }}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[82px] px-2.5 py-1.5 bg-[#040D54] hover:bg-[#0B1D3A] text-white border border-[#040D54] rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CopyCheck className="w-4 h-4 shrink-0" />
                <span className="leading-none">Terap Semua</span>
              </button>
            </div>
          )}

          {/* TAB TRANSISI (Kesan Transisi Slaid + Durasi + Terap Semua) */}
          {activeRibbon === 'transitions' && (
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
              {selectedSlideIds.length > 0 && (
                <div className="min-h-[52px] px-2.5 py-1 rounded-xl bg-[#FFF7ED] border border-[#FA5500] text-[#C93F00] text-[11.5px] font-extrabold flex flex-col items-center justify-center shrink-0">
                  <span>{selectedSlideIds.length} Slaid</span>
                  <span className="text-[10.5px] font-bold text-[#040D54]">Ditanda</span>
                </div>
              )}
              {TRANSITION_OPTIONS.map((tr) => {
                const active = (currentSlide.transition || 'none') === tr.value;
                return (
                  <button
                    key={tr.value}
                    type="button"
                    onClick={() => {
                      updateBatchOrCurrentSlides(
                        (s) => ({
                          transition: tr.value,
                          slideAnimConfig: legacySlideTransitionToAnimConfig(
                            tr.value,
                            s.transitionDurationMs || 550
                          ),
                        }),
                        `Transisi "${tr.label.split(' ')[0]}" diterapkan pada Slaid ${activeSlideIndex + 1}.`,
                        (n, locked) =>
                          `Transisi "${tr.label.split(' ')[0]}" diterapkan ke ${n} slaid ditanda${
                            locked > 0 ? ` (${locked} dikunci dilangkau)` : ''
                          }.`
                      );
                      setAnimReplayKey((k) => k + 1);
                    }}
                    style={{ flexDirection: 'column' }}
                    className={`min-h-[52px] min-w-[66px] px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    <Wand className="w-4 h-4 shrink-0" />
                    <span className="leading-none">{tr.label.split(' ')[0]}</span>
                  </button>
                );
              })}

              <div className="min-h-[52px] px-2.5 py-1 bg-white border border-orange-200 rounded-xl flex items-center gap-1.5 shrink-0">
                <span className="text-[12px] font-bold text-[#040D54]">Durasi (s):</span>
                <input
                  type="number"
                  min={0.2}
                  max={5}
                  step={0.1}
                  value={Number(((currentSlide.transitionDurationMs || 550) / 1000).toFixed(1))}
                  onChange={(e) => {
                    const sec = Math.max(0.2, Math.min(5, Number(e.target.value) || 0.5));
                    const ms = Math.round(sec * 1000);
                    updateBatchOrCurrentSlides(
                      (s) => ({
                        transitionDurationMs: ms,
                        slideAnimConfig: {
                          ...resolveSlideTransitionAnimConfig(s),
                          durationMs: ms,
                        },
                      }),
                      '',
                      (n) => `Durasi transisi (${sec}s) dikemas kini untuk ${n} slaid ditanda.`
                    );
                  }}
                  className="w-14 px-1.5 py-1 text-[13px] font-mono font-bold border border-orange-200 rounded-lg text-[#040D54]"
                />
              </div>

              <button
                type="button"
                onClick={() => setAnimReplayKey((k) => k + 1)}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[64px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Pratonton</span>
              </button>

              <button
                type="button"
                onClick={handleApplyTransitionToAllSlides}
                style={{ flexDirection: 'column' }}
                className="min-h-[52px] min-w-[78px] px-2.5 py-1.5 bg-[#040D54] hover:bg-[#0B1D3A] text-white border border-[#040D54] rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CopyCheck className="w-4 h-4 shrink-0" />
                <span className="leading-none">Terap Semua</span>
              </button>
            </div>
          )}

          {/* TAB ANIMASI (Horizontal Carousel + Floating Settings Panel + Multi-Element Simultaneous Animations) */}
          {activeRibbon === 'animations' &&
            (() => {
              const animTargets: BentangAnimTargetOption[] = [
                {
                  id: 'slide',
                  label: `Transisi Slaid ${activeSlideIndex + 1}`,
                  config: resolveSlideTransitionAnimConfig(currentSlide),
                },
                {
                  id: 'title',
                  label: 'Tajuk Slaid',
                  config: resolveTitleAnimConfig(currentSlide),
                },
                {
                  id: 'subtitle',
                  label: 'Subtajuk',
                  config: resolveSubtitleAnimConfig(currentSlide),
                },
                {
                  id: 'body',
                  label: 'Teks Isi & Jadual',
                  config: resolveBodyAnimConfig(currentSlide),
                },
              ];

              if (
                currentSlide.layout === 'two-column' ||
                currentSlide.layout === 'comparison' ||
                currentSlide.rightColumnText ||
                currentSlideAllImages.length > 0
              ) {
                animTargets.push({
                  id: 'rightColumn',
                  label: 'Lajur Kanan / Galeri',
                  config: resolveRightColAnimConfig(currentSlide),
                });
              }

              if (currentSlide.tableData && currentSlide.tableData.length > 0) {
                animTargets.push({
                  id: 'table',
                  label: 'Jadual Slaid',
                  config: resolveTableAnimConfig(currentSlide),
                });
              }

              (currentSlide.visualElements || []).forEach((ve, idx) => {
                const kindLabel =
                  ve.kind === 'textart'
                    ? `TextArt: ${ve.text || `#${idx + 1}`}`
                    : ve.kind === 'image'
                    ? `Gambar: ${ve.name || `#${idx + 1}`}`
                    : ve.kind === 'shape'
                    ? `Bentuk: ${ve.name || `#${idx + 1}`}`
                    : `Kotak Teks: ${ve.name || `#${idx + 1}`}`;
                animTargets.push({
                  id: `ve:${ve.id}`,
                  label: kindLabel,
                  config: resolveVisualElementAnimConfig(currentSlide, ve, idx),
                });
              });

              (currentSlide.arrowItems || []).forEach((ar, idx) => {
                animTargets.push({
                  id: `arrow:${ar.id}`,
                  label: ar.layerName || `Anak Panah #${idx + 1}`,
                  config: resolveArrowAnimConfig(ar, idx),
                });
              });

              const resolvedActiveTarget =
                animTargets.find((t) => t.id === activeAnimTargetId) ||
                animTargets[0];

              const handleSelectAnimTarget = (targetId: string) => {
                setActiveAnimTargetId(targetId);
                if (targetId.startsWith('ve:')) {
                  const veId = targetId.slice(3);
                  setSelectedVisualElementId(veId);
                  setSelectedArrowId(null);
                } else if (targetId.startsWith('arrow:')) {
                  const arId = targetId.slice(6);
                  setSelectedArrowId(arId);
                  setSelectedVisualElementId(null);
                } else {
                  setSelectedVisualElementId(null);
                  setSelectedArrowId(null);
                }
              };

              const updateConfigByTargetId = (
                tid: string,
                nextCfg: BentangAnimConfig
              ) => {
                if (tid === 'slide') {
                  updateCurrentSlide({ slideAnimConfig: nextCfg });
                } else if (tid === 'title') {
                  updateCurrentSlide({ titleAnimConfig: nextCfg });
                } else if (tid === 'subtitle') {
                  updateCurrentSlide({ subtitleAnimConfig: nextCfg });
                } else if (tid === 'body') {
                  updateCurrentSlide({ bodyAnimConfig: nextCfg });
                } else if (tid === 'rightColumn') {
                  updateCurrentSlide({ rightColumnAnimConfig: nextCfg });
                } else if (tid === 'table') {
                  updateCurrentSlide({ tableAnimConfig: nextCfg });
                } else if (tid.startsWith('ve:')) {
                  const veId = tid.slice(3);
                  updateVisualElementOnCurrentSlide(veId, {
                    animConfig: nextCfg,
                  });
                } else if (tid.startsWith('arrow:')) {
                  const arId = tid.slice(6);
                  updateCurrentSlide({
                    arrowItems: (currentSlide.arrowItems || []).map((ar) =>
                      ar.id === arId ? { ...ar, animConfig: nextCfg } : ar
                    ),
                  });
                }
                setAnimReplayKey((k) => k + 1);
              };

              const handleReorderAnimTarget = (
                targetId: string,
                direction: 'up' | 'down'
              ) => {
                if (!targetId.startsWith('ve:')) return;
                const veId = targetId.slice(3);
                const list = [...(currentSlide.visualElements || [])];
                const idx = list.findIndex((item) => item.id === veId);
                if (idx < 0) return;
                const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
                if (swapIdx < 0 || swapIdx >= list.length) return;
                [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
                updateCurrentSlide({ visualElements: list });
              };

              return (
                <BentangAnimasiPanel
                  targets={animTargets}
                  activeTargetId={resolvedActiveTarget.id}
                  onSelectTarget={handleSelectAnimTarget}
                  activeConfig={resolvedActiveTarget.config}
                  onChangeConfig={(nextCfg) =>
                    updateConfigByTargetId(resolvedActiveTarget.id, nextCfg)
                  }
                  onUpdateTargetConfig={updateConfigByTargetId}
                  onReorderTarget={handleReorderAnimTarget}
                  onReplayAll={() => setAnimReplayKey((k) => k + 1)}
                  onApplySlideToAllSlides={handleApplyTransitionToAllSlides}
                  totalSlidesCount={slides.length}
                />
              );
            })()}

          {/* TAB PAPARAN (Zum, Sesuaikan Skrin, Garis Panduan, Navigasi Slaid) */}
          {activeRibbon === 'view' && (
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => stepBentangZoom(10)}
                style={{ flexDirection: 'column' }}
                title="Zum Masuk (Ctrl+Shift+I)"
                className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Zum Masuk</span>
              </button>
              <button
                type="button"
                onClick={() => stepBentangZoom(-10)}
                style={{ flexDirection: 'column' }}
                title="Zum Keluar (Ctrl+Shift+O)"
                className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Zum Keluar</span>
              </button>
              <button
                type="button"
                onClick={handleFitSlideToScreen}
                style={{ flexDirection: 'column' }}
                title="Sesuaikan Slaid ke Skrin"
                className="min-h-[52px] min-w-[68px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Muat Skrin</span>
              </button>
              <button
                type="button"
                aria-pressed={showGuides}
                onClick={() => setShowGuides((v) => !v)}
                style={{ flexDirection: 'column' }}
                title="Tunjuk / Sorok Garis Panduan (Alt+F9)"
                className={`min-h-[52px] min-w-[68px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  showGuides
                    ? 'bg-[#FA5500] text-white border-[#C93F00]'
                    : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                }`}
              >
                <Ruler className="w-4 h-4 shrink-0" />
                <span className="leading-none">Garis Panduan</span>
              </button>
              <button
                type="button"
                aria-pressed={showGarisGrid}
                onClick={() => setShowGarisGrid((v) => !v)}
                style={{ flexDirection: 'column' }}
                className={`min-h-[52px] min-w-[58px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  showGarisGrid
                    ? 'bg-[#FA5500] text-white border-[#C93F00]'
                    : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                }`}
              >
                <Grid3X3 className="w-4 h-4 shrink-0" />
                <span className="leading-none">Garis Grid</span>
              </button>
              <button
                type="button"
                aria-pressed={showSpeakerNotesEditor}
                onClick={() => setShowSpeakerNotesEditor((v) => !v)}
                style={{ flexDirection: 'column' }}
                className={`min-h-[52px] min-w-[68px] px-2.5 py-1.5 border rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  showSpeakerNotesEditor
                    ? 'bg-[#FA5500] text-white border-[#C93F00]'
                    : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span className="leading-none">Nota Slaid</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIndex(0)}
                style={{ flexDirection: 'column' }}
                title="Slaid Pertama (Ctrl+Home)"
                className="min-h-[52px] min-w-[62px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronsLeft className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Slaid Awal</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                style={{ flexDirection: 'column' }}
                title="Slaid Sebelum (PageUp)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Sebelum</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))
                }
                style={{ flexDirection: 'column' }}
                title="Slaid Seterusnya (PageDown)"
                className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Seterusnya</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIndex(Math.max(0, slides.length - 1))}
                style={{ flexDirection: 'column' }}
                title="Slaid Terakhir (Ctrl+End)"
                className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronsRight className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Slaid Akhir</span>
              </button>
              <button
                type="button"
                onClick={() => handleMoveSlide(-1)}
                disabled={activeSlideIndex === 0}
                style={{ flexDirection: 'column' }}
                title="Gerak Slaid Ke Atas (Ctrl+↑)"
                className="min-h-[52px] min-w-[54px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 disabled:opacity-45 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Naik Slaid</span>
              </button>
              <button
                type="button"
                onClick={() => handleMoveSlide(1)}
                disabled={activeSlideIndex >= slides.length - 1}
                style={{ flexDirection: 'column' }}
                title="Gerak Slaid Ke Bawah (Ctrl+↓)"
                className="min-h-[52px] min-w-[58px] px-2.5 py-1.5 bg-white text-[#040D54] hover:bg-orange-50 disabled:opacity-45 border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowDown className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span className="leading-none">Turun Slaid</span>
              </button>
            </div>
          )}

          {/* TAB 8: SLIDE SHOW */}
          {activeRibbon === 'slideshow' && (
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setSlideShowIndex(0);
                    setIsSlideShowOpen(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[96px] px-3 py-1.5 bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors shadow-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 shrink-0" />
                  <span className="leading-none">Dari Awal (F5)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setSlideShowIndex(activeSlideIndex);
                    setIsSlideShowOpen(true);
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[96px] px-3 py-1.5 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Slaid Semasa ({activeSlideIndex + 1})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setPresenterMode('presenter');
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[92px] px-3 py-1.5 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Presentation className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Paparan Pembentang</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeRibbonMenus();
                    setPresenterMode('rehearse');
                  }}
                  style={{ flexDirection: 'column' }}
                  className="min-h-[52px] min-w-[78px] px-3 py-1.5 bg-white hover:bg-orange-50 text-[#040D54] border border-orange-200 rounded-xl text-[11.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Clock className="w-4 h-4 text-[#FA5500] shrink-0" />
                  <span className="leading-none">Latih Masa</span>
                </button>

                <div className="min-h-[52px] flex items-center gap-1.5 px-2.5 py-1 bg-white border border-orange-200 rounded-xl shrink-0">
                  <span className="text-[13px] font-bold text-[#040D54]">Auto-Maju:</span>
                  <select
                    value={autoAdvanceSec}
                    onChange={(e) => {
                      setAutoAdvanceSec(Number(e.target.value));
                      closeRibbonMenus();
                    }}
                    className="min-h-[40px] text-[13px] font-mono font-bold bg-transparent text-[#040D54]"
                  >
                    <option value={0}>Manual (Mati)</option>
                    <option value={3}>Setiap 3 Saat</option>
                    <option value={5}>Setiap 5 Saat</option>
                    <option value={10}>Setiap 10 Saat</option>
                  </select>
                </div>

                <label className="min-h-[52px] flex items-center gap-1.5 text-[13px] font-bold text-[#040D54] cursor-pointer px-2.5 py-1 bg-white border border-orange-200 rounded-xl">
                  <input
                    type="checkbox"
                    checked={showPresenterNotes}
                    onChange={(e) => {
                      setShowPresenterNotes(e.target.checked);
                      closeRibbonMenus();
                    }}
                    className="w-4 h-4 accent-[#FA5500]"
                  />
                  <span>Nota Pembentang</span>
                </label>
            </div>
          )}
            </div>
          )}
        </div>

          </div>
        </div>
      )}

      {/* TEXTART STUDIO MODAL (TRIGGERED FROM TAB INSERT -> KOTAK TEKS) */}
      <TextArtStudioModal
        isOpen={isTextArtModalOpen}
        onApply={handleApplyBentangTextArtPreset}
        onClose={() => setIsTextArtModalOpen(false)}
      />
      {/* DIALOG IKON & BENTUK (DARIPADA TAB INSERT -> BENTUK BENTANG) */}
      <ShapesSheetDialog
        isOpen={showShapesDialog}
        onClose={() => setShowShapesDialog(false)}
        theme="bentang"
        strokeColor={drawStrokeColor}
        onSelectShape={(dataUrl, _w, _h, shapeId) => {
          if (shapeId) {
            handleInsertVectorShapeToSlide(shapeId);
          } else {
            addImageToCurrentSlide(dataUrl, 'Bentuk');
            setShowShapesDialog(false);
            showNotice('Bentuk telah dimasukkan ke dalam slaid.');
          }
        }}
        onNotice={showNotice}
      />

      {/* FLOATING BOTTOM HORIZONTAL BAR ALATAN (DARI MODUL LUKIS) */}
      {isDrawToolsDialogOpen && (
        <div
          ref={drawToolsDialogRef}
          role="dialog"
          aria-modal="false"
          aria-label="Dialog Alatan Bentang (Bar Alatan Modul Lukis)"
          style={{
            position: 'fixed',
            bottom: 'calc(var(--app-vv-bottom, 0px) + 64px)',
            left: '50%',
            transform:
              drawToolsDialogPos.x === 0 && drawToolsDialogPos.y === 0
                ? 'translateX(-50%)'
                : `translate(calc(-50% + ${drawToolsDialogPos.x}px), ${drawToolsDialogPos.y}px)`,
            borderRadius: '16px',
            backgroundColor: '#ffffff',
            border: '2px solid #000000',
          }}
          className="z-[55] w-[96vw] max-w-[820px] text-[#000000] shadow-[0_14px_34px_rgba(15,28,48,0.22)] overflow-hidden select-none"
        >
          {/* Companion Panel for Arrows / Kotak Warna (Swipeable) / Saiz Garis (Slider 2-60px) */}
          {(showDrawArrowsPopup || showDrawPalettePopup || showDrawSizePopup) && (
            <div className="bg-[#EFF6FF] p-2.5 border-b border-[#000000] space-y-2 max-h-[42vh] overflow-y-auto">
              {showDrawArrowsPopup && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#000000]">
                      Pilihan Anak Panah (Arrows):
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDrawArrowsPopup(false)}
                      className="px-2 py-0.5 bg-[#ffffff] hover:bg-[#0f1c30] hover:text-[#ffffff] border border-[#000000] rounded-lg text-[10px] font-bold text-[#000000] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                    {ARROW_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleInsertBentangArrowPreset(preset.id)}
                        title={preset.label}
                        aria-label={preset.label}
                        className="w-full h-10 bg-[#ffffff] border border-[#000000] rounded-xl shadow-xs flex items-center justify-center p-1 hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                      >
                        <ArrowSvg
                          presetId={preset.id}
                          color="#000000"
                          strokeWidth={Math.max(
                            2,
                            Math.min(10, Math.round(drawBrushSize * 0.55))
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showDrawPalettePopup && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#000000]">
                      Pilihan Warna ({drawStrokeColor}) · Leret kiri / kanan:
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDrawPalettePopup(false)}
                      className="px-2 py-0.5 bg-[#ffffff] hover:bg-[#0f1c30] hover:text-[#ffffff] border border-[#000000] rounded-lg text-[10px] font-bold text-[#000000] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        drawColorStripRef.current?.scrollBy({
                          left: -180,
                          behavior: 'smooth',
                        });
                      }}
                      aria-label="Leret warna ke kiri"
                      className="hidden sm:flex w-6 h-9 shrink-0 items-center justify-center rounded-lg bg-[#ffffff] hover:bg-[#DBEAFE] text-[#000000] border border-[#000000] cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <div
                      ref={drawColorStripRef}
                      onWheel={(e) => {
                        const el = drawColorStripRef.current;
                        if (!el) return;
                        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                          el.scrollLeft += e.deltaY;
                        }
                      }}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        overflowX: 'auto',
                        gap: '8px',
                        WebkitOverflowScrolling: 'touch',
                      }}
                      className="flex-1 py-1 px-0.5 scrollbar-none"
                    >
                      {CLASSIC_48_COLORS.map((hex, idx) => {
                        const isSelected =
                          drawStrokeColor.toUpperCase() === hex.toUpperCase();
                        const isLightSwatch =
                          hex === '#FFFFFF' ||
                          hex === '#FFFF80' ||
                          hex === '#FFFF00' ||
                          hex === '#80FFFF' ||
                          hex === '#80FF80' ||
                          hex === '#C0C0C0';
                        return (
                          <button
                            key={`${hex}-${idx}`}
                            type="button"
                            onClick={() => {
                              setDrawStrokeColor(hex);
                              if (selectedArrowId) {
                                updateCurrentSlide({
                                  arrowItems: (currentSlide.arrowItems || []).map(
                                    (ar) =>
                                      ar.id === selectedArrowId
                                        ? { ...ar, color: hex }
                                        : ar
                                  ),
                                });
                              }
                            }}
                            title={`Warna ${hex}`}
                            aria-label={`Pilih warna ${hex}`}
                            style={{ backgroundColor: hex }}
                            className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center cursor-pointer transition-transform ${
                              isSelected
                                ? 'border-2 border-[#000000] ring-2 ring-[#0f1c30] scale-105'
                                : 'border border-[#000000] hover:scale-105'
                            }`}
                          >
                            {isSelected && (
                              <Check
                                className={`w-4 h-4 ${
                                  isLightSwatch ? 'text-[#000000]' : 'text-[#ffffff]'
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        drawColorStripRef.current?.scrollBy({
                          left: 180,
                          behavior: 'smooth',
                        });
                      }}
                      aria-label="Leret warna ke kanan"
                      className="hidden sm:flex w-6 h-9 shrink-0 items-center justify-center rounded-lg bg-[#ffffff] hover:bg-[#DBEAFE] text-[#000000] border border-[#000000] cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {showDrawSizePopup && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#000000]">
                      Saiz Garis ({drawBrushSize}px):
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDrawSizePopup(false)}
                      className="px-2 py-0.5 bg-[#ffffff] hover:bg-[#0f1c30] hover:text-[#ffffff] border border-[#000000] rounded-lg text-[10px] font-bold text-[#000000] cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex items-center gap-3 px-1 py-1 bg-[#ffffff] rounded-xl border border-[#000000]">
                    <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] border border-[#000000]/25 flex items-center justify-center shrink-0">
                      <span
                        style={{
                          width: `${Math.max(3, Math.min(34, Math.round(drawBrushSize * 0.56)))}px`,
                          height: `${Math.max(3, Math.min(34, Math.round(drawBrushSize * 0.56)))}px`,
                          backgroundColor: drawStrokeColor,
                        }}
                        className="rounded-full border border-[#000000]/40 block"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                      <input
                        id="bentang-linesize-slider"
                        type="range"
                        min={2}
                        max={60}
                        step={1}
                        value={Math.min(60, Math.max(2, drawBrushSize))}
                        aria-label="Pelaras Saiz Garis 2px hingga 60px"
                        onChange={(e) => {
                          const sz = Math.min(
                            60,
                            Math.max(2, Number(e.target.value))
                          );
                          setDrawBrushSize(sz);
                          if (selectedArrowId) {
                            updateCurrentSlide({
                              arrowItems: (currentSlide.arrowItems || []).map(
                                (ar) =>
                                  ar.id === selectedArrowId
                                    ? { ...ar, strokeWidth: sz }
                                    : ar
                              ),
                            });
                          }
                        }}
                        className="w-full accent-[#0f1c30] cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[10px] font-bold text-[#000000]/70 tabular-nums">
                        <span>2px</span>
                        <span className="text-[#0f1c30] font-extrabold text-[11px]">
                          {drawBrushSize}px
                        </span>
                        <span>60px</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Compact Pastel Pejabat Drag / Status Header Strip */}
          <div
            onPointerDown={startDrawToolsDialogDrag}
            title="Seret untuk alih bar Alatan (kiri, kanan, atas, bawah)"
            className="bg-[#E0F2FE] text-[#000000] px-3 py-1 flex items-center justify-between gap-2 border-b border-[#000000] cursor-move touch-none"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Move className="w-3.5 h-3.5 shrink-0 text-[#000000]" />
              <Palette className="w-3.5 h-3.5 shrink-0 text-[#000000]" />
              <span className="text-xs font-bold truncate text-[#000000]">
                Alatan
              </span>
              <span
                style={{ backgroundColor: drawStrokeColor }}
                className="w-3.5 h-3.5 rounded-full border border-[#000000] shrink-0"
                title={`Warna: ${drawStrokeColor}`}
              />
              <span className="text-[11px] font-bold tabular-nums bg-[#ffffff] border border-[#000000] px-1.5 py-0.5 rounded-md text-[#000000] shrink-0 leading-none">
                {drawBrushSize}px
              </span>
              {(activeDrawTool !== 'select' ||
                Boolean(currentSlide.drawingDataUrl)) && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="hidden sm:flex items-center gap-2 ml-2 text-[10px] font-bold text-[#0f1c30]"
                >
                  {activeDrawTool === 'clone' && cloneSource && (
                    <button
                      type="button"
                      onClick={() => setCloneSource(null)}
                      className="underline cursor-pointer"
                    >
                      Ubah Sumber
                    </button>
                  )}
                  {currentSlide.drawingDataUrl && (
                    <button
                      type="button"
                      onClick={clearSlideDrawing}
                      className="underline text-rose-700 cursor-pointer"
                    >
                      Padam Lukisan
                    </button>
                  )}
                  {activeDrawTool !== 'select' && (
                    <button
                      type="button"
                      onClick={() => setActiveDrawTool('select')}
                      className="underline cursor-pointer"
                    >
                      Pilih Slaid
                    </button>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setShowDrawPalettePopup(false);
                setShowDrawSizePopup(false);
                setShowDrawArrowsPopup(false);
                setIsDrawToolsDialogOpen(false);
              }}
              aria-label="Tutup dialog Alatan"
              title="Tutup"
              className="w-6 h-6 bg-[#ffffff] hover:bg-[#0f1c30] hover:text-[#ffffff] text-[#000000] border border-[#000000] rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Horizontal Scrollable Strip: Pinned Left (Warna + Saiz Garis) + Scrollable Tools */}
          <div className="bg-[#ffffff] px-1.5 py-1.5 flex items-center gap-1">
            {/* Pinned Far-Left Controls (Kekal di kiri semasa swipe) */}
            <div className="shrink-0 flex items-center gap-1.5 pr-1.5 mr-0.5 border-r-2 border-[#000000]/25">
              {/* Kotak Warna (Pinned #1) */}
              <button
                id="bentang-btn-palette"
                type="button"
                onClick={() => {
                  setShowDrawSizePopup(false);
                  setShowDrawArrowsPopup(false);
                  setShowDrawPalettePopup((v) => !v);
                }}
                title="Kotak Warna (Pilihan 48 Warna Utama)"
                aria-label="Kotak Warna"
                className={`min-w-[54px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                  showDrawPalettePopup
                )}`}
              >
                <div className="flex items-center gap-1">
                  <span
                    style={{ backgroundColor: drawStrokeColor }}
                    className="w-4 h-4 rounded-sm border border-[#000000] shrink-0"
                  />
                  <span className="grid grid-cols-2 gap-[1px] bg-[#000000]/20 rounded-[2px] p-[1px] shrink-0">
                    <span className="w-1.5 h-1.5 bg-[#000000]" />
                    <span className="w-1.5 h-1.5 bg-[#FF0000]" />
                    <span className="w-1.5 h-1.5 bg-[#FFFF00]" />
                    <span className="w-1.5 h-1.5 bg-[#0000FF]" />
                  </span>
                </div>
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  Warna
                </span>
              </button>

              {/* Saiz Garis (Pinned #2) */}
              {(() => {
                const isActive = showDrawSizePopup;
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    id="bentang-btn-linesize"
                    type="button"
                    onClick={() => {
                      setShowDrawPalettePopup(false);
                      setShowDrawArrowsPopup(false);
                      setShowDrawSizePopup((v) => !v);
                    }}
                    title={`Saiz Garis (Semasa: ${drawBrushSize}px)`}
                    aria-label="Saiz Garis"
                    className={`min-w-[54px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <div className="flex flex-col items-center justify-center gap-[2.5px] h-5">
                      <span
                        style={{ backgroundColor: ink }}
                        className="w-4 h-[1px] block"
                      />
                      <span
                        style={{ backgroundColor: ink }}
                        className="w-5 h-[2px] block"
                      />
                      <span
                        style={{ backgroundColor: ink }}
                        className="w-6 h-[3px] block"
                      />
                      <span
                        style={{ backgroundColor: ink }}
                        className="w-7 h-[4px] block"
                      />
                    </div>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap tabular-nums">
                      {drawBrushSize}px
                    </span>
                  </button>
                );
              })()}
            </div>

            <button
              type="button"
              onClick={() => {
                drawToolsScrollStripRef.current?.scrollBy({
                  left: -180,
                  behavior: 'smooth',
                });
              }}
              aria-label="Tatal kiri bar Alatan"
              title="Tatal Kiri"
              className="hidden sm:flex w-6 h-[50px] shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#000000] border border-[#000000] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={drawToolsScrollStripRef}
              onWheel={(e) => {
                const el = drawToolsScrollStripRef.current;
                if (!el) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  el.scrollLeft += e.deltaY;
                }
              }}
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                overflowX: 'auto',
                gap: '8px',
                WebkitOverflowScrolling: 'touch',
              }}
              className="flex-1 px-1 py-0.5 scrollbar-none"
            >
              {/* 1. Undo */}
              <button
                type="button"
                disabled={drawUndoStack.length === 0 && history.past.length === 0}
                onClick={() => {
                  if (drawUndoStack.length > 0) {
                    const prev = drawUndoStack[drawUndoStack.length - 1];
                    setDrawUndoStack((s) => s.slice(0, -1));
                    setDrawRedoStack((s) => [
                      ...s,
                      currentSlide.drawingDataUrl || '',
                    ]);
                    updateCurrentSlide({
                      drawingDataUrl: prev || undefined,
                    });
                  } else {
                    handleUndo();
                  }
                }}
                title="Undo (Batalkan Tindakan)"
                aria-label="Undo"
                className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                  false,
                  drawUndoStack.length === 0 && history.past.length === 0
                )}`}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                  <path
                    d="M10 6L4 11.5L10 17V13.5C14.5 13.5 17.5 15 19 18C18.2 12.5 15 9.5 10 9.5V6Z"
                    fill={
                      drawUndoStack.length === 0 && history.past.length === 0
                        ? '#64748B'
                        : '#000000'
                    }
                  />
                </svg>
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  Undur
                </span>
              </button>

              {/* 2. Redo */}
              <button
                type="button"
                disabled={
                  drawRedoStack.length === 0 && history.future.length === 0
                }
                onClick={() => {
                  if (drawRedoStack.length > 0) {
                    const next = drawRedoStack[drawRedoStack.length - 1];
                    setDrawRedoStack((s) => s.slice(0, -1));
                    setDrawUndoStack((s) => [
                      ...s,
                      currentSlide.drawingDataUrl || '',
                    ]);
                    updateCurrentSlide({
                      drawingDataUrl: next || undefined,
                    });
                  } else {
                    handleRedo();
                  }
                }}
                title="Redo (Ulangi Tindakan)"
                aria-label="Redo"
                className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                  false,
                  drawRedoStack.length === 0 && history.future.length === 0
                )}`}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                  <path
                    d="M14 6L20 11.5L14 17V13.5C9.5 13.5 6.5 15 5 18C5.8 12.5 9 9.5 14 9.5V6Z"
                    fill={
                      drawRedoStack.length === 0 && history.future.length === 0
                        ? '#64748B'
                        : '#000000'
                    }
                  />
                </svg>
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  Semula
                </span>
              </button>

              {/* 3. Pilih / Select */}
              {(() => {
                const isActive = activeDrawTool === 'select';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => setActiveDrawTool('select')}
                    title="Pilih / Select (Edit Elemen Slaid)"
                    aria-label="Pilih / Select"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.8"
                        strokeDasharray="3 2"
                      />
                      <path
                        d="M8 6L8 17L11.2 14.2L13.3 18.5L15.2 17.6L13.1 13.3L17 13.3L8 6Z"
                        fill={ink}
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Pilih
                    </span>
                  </button>
                );
              })()}

              {/* 4. Berus */}
              {(() => {
                const isActive = activeDrawTool === 'brush';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'brush' ? 'select' : 'brush'
                      )
                    }
                    title="Berus (Brush)"
                    aria-label="Berus"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M18.5 3.5L20.5 5.5L12.5 13.5L10.5 11.5L18.5 3.5Z"
                        fill="#2B44FF"
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                      <path
                        d="M10.5 11.5L12.5 13.5L10.5 15.5C9 17 7 18.5 4 18.5C4.5 16 6 13.5 8.5 12.5L10.5 11.5Z"
                        fill="#9C5A25"
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Berus
                    </span>
                  </button>
                );
              })()}

              {/* 5. Pensel */}
              {(() => {
                const isActive = activeDrawTool === 'pencil';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'pencil' ? 'select' : 'pencil'
                      )
                    }
                    title="Pensel (Pencil)"
                    aria-label="Pensel"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M16.5 4.5L19.5 7.5L8.5 18.5L5.5 15.5L16.5 4.5Z"
                        fill="#E5C846"
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                      <path
                        d="M16.5 4.5L18 3C18.8 2.2 19.8 2.2 20.5 3L21 3.5C21.8 4.2 21.8 5.2 21 6L19.5 7.5L16.5 4.5Z"
                        fill="#EA5B5B"
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                      <path
                        d="M5.5 15.5L8.5 18.5L4 20L5.5 15.5Z"
                        fill="#F4D799"
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                      <path d="M4 20L6 19.3L4.7 18L4 20Z" fill={ink} />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Pensel
                    </span>
                  </button>
                );
              })()}

              {/* 6. Pemadam */}
              {(() => {
                const isActive = activeDrawTool === 'eraser';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'eraser' ? 'select' : 'eraser'
                      )
                    }
                    title="Pemadam (Eraser)"
                    aria-label="Pemadam"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M14 4L20 10L12 18L6 12L14 4Z"
                        fill="#F05454"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M6 12L12 18L9 20.5L3.5 15L6 12Z"
                        fill="#FFFFFF"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Padam
                    </span>
                  </button>
                );
              })()}

              {/* 7. Garis */}
              {(() => {
                const isActive = activeDrawTool === 'line';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'line' ? 'select' : 'line'
                      )
                    }
                    title="Garis (Line)"
                    aria-label="Garis"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <line
                        x1="4"
                        y1="20"
                        x2="20"
                        y2="4"
                        stroke={ink}
                        strokeWidth="2.2"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Garis
                    </span>
                  </button>
                );
              })()}

              {/* 8. Free Form */}
              {(() => {
                const isActive = activeDrawTool === 'freeform';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'freeform' ? 'select' : 'freeform'
                      )
                    }
                    title="Free Form (Garisan Lasso Bebas)"
                    aria-label="Free Form"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M5 13C4 8 9 5 15 6C20 7 20 12 16 15C12 17.5 6 16.5 5 13Z"
                        fill="none"
                        stroke={ink}
                        strokeWidth="2"
                      />
                      <path
                        d="M9 15C10 13 12 14 10 17C9 18.5 7.5 20 6 20.5"
                        fill="none"
                        stroke={ink}
                        strokeWidth="2"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Bebas
                    </span>
                  </button>
                );
              })()}

              {/* 9. Shapes (Bentuk) */}
              {(() => {
                const isActive = showShapesDialog;
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDrawPalettePopup(false);
                      setShowDrawSizePopup(false);
                      setShowDrawArrowsPopup(false);
                      setShowShapesDialog(true);
                    }}
                    title="Bentuk (Shapes)"
                    aria-label="Shapes"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <rect
                        x="3.2"
                        y="3.8"
                        width="9"
                        height="8.5"
                        fill="#FFFFFF"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <circle
                        cx="15.8"
                        cy="9.2"
                        r="5"
                        fill="#2B44FF"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <polygon
                        points="10,11 4.2,20.2 15.8,20.2"
                        fill="#DFDFDF"
                        stroke={ink}
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Bentuk
                    </span>
                  </button>
                );
              })()}

              {/* 10. Kotak Teks (TextArt) */}
              {(() => {
                const isActive = isTextArtModalOpen;
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => setIsTextArtModalOpen(true)}
                    title="Kotak Teks (TextArt Studio)"
                    aria-label="Kotak Teks"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <text
                        x="2"
                        y="19"
                        fontFamily="serif"
                        fontWeight="bold"
                        fontSize="12"
                        fill={ink}
                      >
                        A
                      </text>
                      <text
                        x="10"
                        y="19"
                        fontFamily="serif"
                        fontWeight="bold"
                        fontSize="19"
                        fill={ink}
                      >
                        T
                      </text>
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Teks
                    </span>
                  </button>
                );
              })()}

              {/* 11. Fill Color */}
              {(() => {
                const isActive = activeDrawTool === 'fill';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeDrawTool === 'fill') {
                        setActiveDrawTool('select');
                        return;
                      }
                      setActiveDrawTool('fill');
                      handleFillSlideWithDrawColor();
                    }}
                    title={`Fill Color / Isi Latar Slaid ${activeSlideIndex + 1} atau Bentuk`}
                    aria-label="Fill Color / Isi Latar"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M9 7C9 4.5 13 4.5 13 7"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.6"
                      />
                      <polygon
                        points="5,13 11,7 17,13 11,19"
                        fill="#3348FF"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M16.5 12.5C19 13 20 15.5 20 18.5C20 19.6 19.2 20.3 18.2 20.3C17.2 20.3 16.5 19.5 16.8 18.2C17.2 16.5 17 14.5 16 13.5Z"
                        fill="#3348FF"
                        stroke={ink}
                        strokeWidth="1.1"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Isi
                    </span>
                  </button>
                );
              })()}

              {/* 12. Clone */}
              {(() => {
                const isActive = activeDrawTool === 'clone';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => {
                      const willRelease = activeDrawTool === 'clone';
                      setActiveDrawTool(willRelease ? 'select' : 'clone');
                      if (!willRelease) {
                        showNotice(
                          cloneSource
                            ? `Alat Clone aktif (Sumber: ${cloneSource.x}, ${cloneSource.y}). Seret untuk mengklon.`
                            : 'Alat Clone aktif! Klik pada kawasan lukisan slaid untuk tetapkan titik sumber klon.'
                        );
                      }
                    }}
                    title="Clone (Klon Gambar)"
                    aria-label="Clone"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M15 4.2C13.9 4.2 13 5 13 6C13 6.8 13.5 7.4 14 8L13.5 11.2L10.8 12.2V14.4H19.8V12.2L17.1 11.2L16.6 8C17.1 7.4 17.5 6.8 17.5 6C17.5 5 16.5 4.2 15 4.2Z"
                        fill="#ECE9D8"
                        stroke={ink}
                        strokeWidth="1.3"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="11.5"
                        y1="4.8"
                        x2="11.5"
                        y2="8.8"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <line
                        x1="9.5"
                        y1="6.8"
                        x2="13.5"
                        y2="6.8"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M8.5 7.8C7.2 7.8 6.2 8.7 6.2 9.8C6.2 10.6 6.7 11.3 7.3 12L6.8 15.2L3.5 16.4V19H13.5V16.4L10.2 15.2L9.7 12C10.3 11.3 10.8 10.6 10.8 9.8C10.8 8.7 9.8 7.8 8.5 7.8Z"
                        fill="#DFDFDF"
                        stroke={ink}
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="3.5"
                        y1="17.7"
                        x2="13.5"
                        y2="17.7"
                        stroke={ink}
                        strokeWidth="1.2"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Klon
                    </span>
                  </button>
                );
              })()}

              {/* 13. Cut Out */}
              {(() => {
                const isActive = Boolean(bentangCutOutState);
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => openBentangCutOutStudio()}
                    title="Cut Out (Potong Objek / Latar Lutsinar)"
                    aria-label="Cut Out"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <line
                        x1="12"
                        y1="3.5"
                        x2="21"
                        y2="3.5"
                        stroke={ink}
                        strokeWidth="1.6"
                        strokeDasharray="2.2 2"
                      />
                      <circle
                        cx="6.5"
                        cy="7.5"
                        r="2.7"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.8"
                      />
                      <circle
                        cx="6.5"
                        cy="16.5"
                        r="2.7"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.8"
                      />
                      <line
                        x1="8.8"
                        y1="9.2"
                        x2="19.5"
                        y2="16.5"
                        stroke={ink}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="8.8"
                        y1="14.8"
                        x2="19.5"
                        y2="7.5"
                        stroke={ink}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Cut Out
                    </span>
                  </button>
                );
              })()}

              {/* 14. Spray */}
              {(() => {
                const isActive = activeDrawTool === 'spray';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'spray' ? 'select' : 'spray'
                      )
                    }
                    title="Spray (Semburan Aerosol)"
                    aria-label="Spray"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <rect
                        x="6.8"
                        y="4.5"
                        width="3"
                        height="2.4"
                        fill={ink}
                      />
                      <path
                        d="M5.2 9.5L6.8 6.9H9.8L11.4 9.5Z"
                        fill="none"
                        stroke={ink}
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <rect
                        x="5.2"
                        y="9.5"
                        width="6.2"
                        height="10.2"
                        fill="#DFDFDF"
                        stroke={ink}
                        strokeWidth="1.4"
                      />
                      <line
                        x1="11.5"
                        y1="5.4"
                        x2="19.5"
                        y2="3.6"
                        stroke={ink}
                        strokeWidth="1.3"
                        strokeDasharray="1.5 1.8"
                      />
                      <line
                        x1="11.5"
                        y1="6.4"
                        x2="20.2"
                        y2="6.4"
                        stroke={ink}
                        strokeWidth="1.3"
                        strokeDasharray="1.5 1.8"
                      />
                      <line
                        x1="11.5"
                        y1="7.4"
                        x2="19.5"
                        y2="9.4"
                        stroke={ink}
                        strokeWidth="1.3"
                        strokeDasharray="1.5 1.8"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Spray
                    </span>
                  </button>
                );
              })()}

              {/* 15. Blurry */}
              {(() => {
                const isActive = activeDrawTool === 'blurry';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => {
                      const willRelease = activeDrawTool === 'blurry';
                      setActiveDrawTool(willRelease ? 'select' : 'blurry');
                      if (!willRelease) {
                        showNotice(
                          'Alat Blurry aktif! Sapukan pada kawasan lukisan slaid untuk mengaburinya.'
                        );
                      }
                    }}
                    title="Blurry (Kaburkan Spot Imej)"
                    aria-label="Blurry"
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <circle
                        cx="9"
                        cy="15.2"
                        r="4.2"
                        fill={ink}
                        fillOpacity="0.28"
                      />
                      <circle
                        cx="15"
                        cy="15.2"
                        r="4.2"
                        fill={ink}
                        fillOpacity="0.52"
                      />
                      <circle
                        cx="12"
                        cy="8.6"
                        r="3.8"
                        fill={ink}
                        fillOpacity="0.95"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Kabur
                    </span>
                  </button>
                );
              })()}

              {/* 16. Arrows */}
              {(() => {
                const isActive = showDrawArrowsPopup;
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDrawPalettePopup(false);
                      setShowDrawSizePopup(false);
                      setShowDrawArrowsPopup((v) => !v);
                    }}
                    title="Arrows (20 Jenis Anak Panah)"
                    aria-label="Arrows"
                    aria-expanded={showDrawArrowsPopup}
                    className={`min-w-[52px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <line
                        x1="4"
                        y1="8.5"
                        x2="18.5"
                        y2="8.5"
                        stroke={ink}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <polyline
                        points="14,4.5 19,8.5 14,12.5"
                        fill="none"
                        stroke={ink}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="20"
                        y1="16"
                        x2="5.5"
                        y2="16"
                        stroke={ink}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <polyline
                        points="10,12 5,16 10,20"
                        fill="none"
                        stroke={ink}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Panah
                    </span>
                  </button>
                );
              })()}

              {/* 17. Eye Dropper */}
              {(() => {
                const isActive = activeDrawTool === 'eyedropper';
                const ink = isActive ? '#ffffff' : '#000000';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDrawTool((prev) =>
                        prev === 'eyedropper' ? 'select' : 'eyedropper'
                      )
                    }
                    title="Eye Dropper (Penyedut Warna daripada Slaid)"
                    aria-label="Eye Dropper"
                    className={`min-w-[56px] h-[50px] px-1.5 py-1 shrink-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${getBentangAlatanButtonClass(
                      isActive
                    )}`}
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                      <path
                        d="M15.5 3.5C16.8 2.2 18.8 2.2 20 3.5C21.2 4.8 21.2 6.8 20 8L17.8 10.2L19 11.4L17.4 13L11 6.6L12.6 5L13.8 6.2L15.5 3.5Z"
                        fill={ink}
                      />
                      <path
                        d="M11.8 7.4L16.6 12.2L9.5 19.3L5 20.5L6.2 16L11.8 7.4Z"
                        fill="#FFFFFF"
                        stroke={ink}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M8.2 13L11 15.8L9.5 19.3L5 20.5L6.2 16L8.2 13Z"
                        fill={isActive ? '#60A5FA' : '#3348FF'}
                        stroke={ink}
                        strokeWidth="1.2"
                      />
                    </svg>
                    <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                      Sedut
                    </span>
                  </button>
                );
              })()}
            </div>

            <button
              type="button"
              onClick={() => {
                drawToolsScrollStripRef.current?.scrollBy({
                  left: 180,
                  behavior: 'smooth',
                });
              }}
              aria-label="Tatal kanan bar Alatan"
              title="Tatal Kanan"
              className="hidden sm:flex w-6 h-[50px] shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#000000] border border-[#000000] cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* DIALOG BOX GARIS SEL (4x3 MINIMALIS BABY BLUE, PUTIH & HITAM) */}
      <GarisSelDialog
        isOpen={showGarisSelDialog}
        onClose={() => setShowGarisSelDialog(false)}
        rangeLabel={
          bentangGarisScope === 'all'
            ? 'Semua Meja Slaid'
            : !(slideTableRange || activeSlideTableCell || unlockedSlideTableResize)
            ? 'Tiada Kotak Dipilih'
            : slideTableRange
            ? (() => {
                const minR = Math.min(slideTableRange.startR, slideTableRange.endR);
                const maxR = Math.max(slideTableRange.startR, slideTableRange.endR);
                const minC = Math.min(slideTableRange.startC, slideTableRange.endC);
                const maxC = Math.max(slideTableRange.startC, slideTableRange.endC);
                return minR === maxR && minC === maxC
                  ? `B${minR + 1}L${minC + 1}`
                  : `B${minR + 1}L${minC + 1}:B${maxR + 1}L${maxC + 1}`;
              })()
            : `B${
                (activeSlideTableCell || unlockedSlideTableResize)!.rowIndex + 1
              }L${
                (activeSlideTableCell || unlockedSlideTableResize)!.colIndex + 1
              }`
        }
        scopeMode={bentangGarisScope}
        onScopeModeChange={setBentangGarisScope}
        hasActiveSelection={Boolean(
          slideTableRange || unlockedSlideTableResize || activeSlideTableCell
        )}
        borderColor={bentangBorderColor}
        onBorderColorChange={setBentangBorderColor}
        lineWidth={bentangBorderWidth}
        onLineWidthChange={setBentangBorderWidth}
        lineStyle={bentangBorderStyle}
        onLineStyleChange={setBentangBorderStyle}
        fillColor={bentangCellFillColor}
        onApplyBorder={handleApplyBentangGarisSelBorder}
        onApplyFillColor={handleApplyBentangGarisSelFillColor}
      />

      {/* PANEL LAYER SLIDE BENTANG 2.0 */}
      {(() => {
        const visualLayers: WorkspaceLayerEntry[] = (
          currentSlide.visualElements || []
        ).map((ve, idx) => ({
          id: `ve:${ve.id}`,
          name:
            ve.name ||
            (ve.kind === 'image'
              ? `Foto ${idx + 1}`
              : ve.kind === 'textart'
              ? `TextArt: ${(ve.text || '').slice(0, 14) || idx + 1}`
              : ve.kind === 'shape'
              ? `Bentuk ${idx + 1}`
              : `Kotak Teks ${idx + 1}`),
          kind:
            ve.kind === 'image'
              ? 'photo'
              : ve.kind === 'textart'
              ? 'textart'
              : 'shape',
          visible: ve.visible !== false,
          locked: Boolean(ve.locked),
          zIndex: ve.zIndex ?? 10 + idx,
        }));

        const arrowLayers: WorkspaceLayerEntry[] = (
          currentSlide.arrowItems || []
        ).map((ar, idx) => ({
          id: `ar:${ar.id}`,
          name: ar.layerName || `Anak Panah ${idx + 1}`,
          kind: 'arrow',
          visible: ar.visible !== false,
          locked: Boolean(ar.locked),
          zIndex: ar.zIndex ?? 30 + idx,
        }));

        const customPaintLayers: WorkspaceLayerEntry[] = (
          currentSlide.slideLayers || []
        ).map((sl, idx) => ({
          id: `pl:${sl.id}`,
          name: sl.name || `Layer ${idx + 1}`,
          kind: 'paint',
          visible: sl.visible,
          locked: sl.locked,
          zIndex: sl.zIndex,
        }));

        const movableSorted = [
          ...visualLayers,
          ...arrowLayers,
          ...customPaintLayers,
        ].sort((a, b) => b.zIndex - a.zIndex);

        const backgroundEntry: WorkspaceLayerEntry = {
          id: 'slide-background',
          name: 'Background',
          kind: 'background',
          visible: currentSlide.backgroundLayerVisible !== false,
          locked: Boolean(currentSlide.backgroundLayerLocked),
          zIndex: 0,
          isProtected: true,
          canDelete: false,
        };

        const allSlideLayers: WorkspaceLayerEntry[] = [
          ...movableSorted,
          backgroundEntry,
        ];

        const activePanelLayerId = selectedVisualElementId
          ? `ve:${selectedVisualElementId}`
          : selectedArrowId
          ? `ar:${selectedArrowId}`
          : activeSlidePaintLayerId !== 'slide-background' &&
            (currentSlide.slideLayers || []).some(
              (sl) => sl.id === activeSlidePaintLayerId
            )
          ? `pl:${activeSlidePaintLayerId}`
          : 'slide-background';

        const applyZOrder = (orderedMovableIds: string[]) => {
          const total = orderedMovableIds.length;
          const zMap = new Map<string, number>();
          orderedMovableIds.forEach((lid, i) => {
            zMap.set(lid, 10 + (total - i) * 5);
          });
          updateCurrentSlide({
            visualElements: (currentSlide.visualElements || []).map((ve) => ({
              ...ve,
              zIndex: zMap.get(`ve:${ve.id}`) ?? ve.zIndex,
            })),
            arrowItems: (currentSlide.arrowItems || []).map((ar) => ({
              ...ar,
              zIndex: zMap.get(`ar:${ar.id}`) ?? ar.zIndex,
            })),
            slideLayers: (currentSlide.slideLayers || []).map((sl) => ({
              ...sl,
              zIndex: zMap.get(`pl:${sl.id}`) ?? sl.zIndex,
            })),
          });
        };

        return (
          <LayerPanelDrawer
            isOpen={isLayerPanelOpen}
            onClose={() => onCloseLayerPanel?.()}
            layers={allSlideLayers}
            activeLayerId={activePanelLayerId}
            contextSubtitle={`Slaid ${activeSlideIndex + 1}`}
            onSelectLayer={(lid) => {
              if (lid === 'slide-background') {
                setSelectedVisualElementId(null);
                setSelectedArrowId(null);
                updateCurrentSlide({ activeSlideLayerId: 'slide-background' });
                return;
              }
              if (lid.startsWith('ve:')) {
                const veId = lid.slice(3);
                setSelectedVisualElementId(veId);
                setSelectedArrowId(null);
                return;
              }
              if (lid.startsWith('ar:')) {
                const arId = lid.slice(3);
                setSelectedArrowId(arId);
                setSelectedVisualElementId(null);
                return;
              }
              if (lid.startsWith('pl:')) {
                const plId = lid.slice(3);
                setSelectedVisualElementId(null);
                setSelectedArrowId(null);
                updateCurrentSlide({ activeSlideLayerId: plId });
              }
            }}
            onToggleVisibility={(lid) => {
              if (lid === 'slide-background') {
                updateCurrentSlide({
                  backgroundLayerVisible:
                    currentSlide.backgroundLayerVisible === false,
                });
                return;
              }
              if (lid.startsWith('ve:')) {
                const veId = lid.slice(3);
                updateCurrentSlide({
                  visualElements: (currentSlide.visualElements || []).map((ve) =>
                    ve.id === veId ? { ...ve, visible: ve.visible === false } : ve
                  ),
                });
                return;
              }
              if (lid.startsWith('ar:')) {
                const arId = lid.slice(3);
                updateCurrentSlide({
                  arrowItems: (currentSlide.arrowItems || []).map((ar) =>
                    ar.id === arId ? { ...ar, visible: ar.visible === false } : ar
                  ),
                });
                return;
              }
              if (lid.startsWith('pl:')) {
                const plId = lid.slice(3);
                updateCurrentSlide({
                  slideLayers: (currentSlide.slideLayers || []).map((sl) =>
                    sl.id === plId ? { ...sl, visible: !sl.visible } : sl
                  ),
                });
              }
            }}
            onToggleLock={(lid) => {
              if (lid === 'slide-background') {
                updateCurrentSlide({
                  backgroundLayerLocked: !currentSlide.backgroundLayerLocked,
                });
                return;
              }
              if (lid.startsWith('ve:')) {
                const veId = lid.slice(3);
                updateCurrentSlide({
                  visualElements: (currentSlide.visualElements || []).map((ve) =>
                    ve.id === veId ? { ...ve, locked: !ve.locked } : ve
                  ),
                });
                return;
              }
              if (lid.startsWith('ar:')) {
                const arId = lid.slice(3);
                updateCurrentSlide({
                  arrowItems: (currentSlide.arrowItems || []).map((ar) =>
                    ar.id === arId ? { ...ar, locked: !ar.locked } : ar
                  ),
                });
                return;
              }
              if (lid.startsWith('pl:')) {
                const plId = lid.slice(3);
                updateCurrentSlide({
                  slideLayers: (currentSlide.slideLayers || []).map((sl) =>
                    sl.id === plId ? { ...sl, locked: !sl.locked } : sl
                  ),
                });
              }
            }}
            onAddLayer={() => {
              const existingLayers = currentSlide.slideLayers || [];
              const maxZ = movableSorted.reduce(
                (m, l) => Math.max(m, l.zIndex),
                40
              );
              const newLayer: LukisPaintLayer = {
                id: `slayer-${Date.now()}`,
                name: `Layer ${existingLayers.length + 1}`,
                dataUrl: '',
                visible: true,
                locked: false,
                zIndex: maxZ + 5,
              };
              setSelectedVisualElementId(null);
              setSelectedArrowId(null);
              updateCurrentSlide({
                slideLayers: [...existingLayers, newLayer],
                activeSlideLayerId: newLayer.id,
              });
              showNotice(
                `${newLayer.name} ditambah & diaktifkan untuk lukisan slaid.`
              );
            }}
            onDeleteLayer={(lid) => {
              if (lid === 'slide-background') return;
              if (lid.startsWith('ve:')) {
                deleteVisualElementOnCurrentSlide(lid.slice(3));
                return;
              }
              if (lid.startsWith('ar:')) {
                const arId = lid.slice(3);
                updateCurrentSlide({
                  arrowItems: (currentSlide.arrowItems || []).filter(
                    (a) => a.id !== arId
                  ),
                });
                if (selectedArrowId === arId) setSelectedArrowId(null);
                showNotice('Anak panah dipadam dari slaid.');
                return;
              }
              if (lid.startsWith('pl:')) {
                const plId = lid.slice(3);
                const nextLayers = (currentSlide.slideLayers || []).filter(
                  (sl) => sl.id !== plId
                );
                updateCurrentSlide({
                  slideLayers: nextLayers,
                  activeSlideLayerId:
                    activeSlidePaintLayerId === plId
                      ? 'slide-background'
                      : activeSlidePaintLayerId,
                });
                showNotice('Layer lukisan dipadamkan.');
              }
            }}
            onMoveLayer={(lid, dir) => {
              if (lid === 'slide-background') return;
              const ids = movableSorted.map((l) => l.id);
              const idx = ids.indexOf(lid);
              if (idx === -1) return;
              const target = dir === 'up' ? idx - 1 : idx + 1;
              if (target < 0 || target >= ids.length) return;
              const next = [...ids];
              const [moved] = next.splice(idx, 1);
              next.splice(target, 0, moved);
              applyZOrder(next);
            }}
            onReorderLayers={(fromIndex, toIndex) => {
              const ids = movableSorted.map((l) => l.id);
              if (
                fromIndex < 0 ||
                fromIndex >= ids.length ||
                toIndex < 0 ||
                toIndex >= ids.length
              ) {
                return;
              }
              const next = [...ids];
              const [moved] = next.splice(fromIndex, 1);
              next.splice(toIndex, 0, moved);
              applyZOrder(next);
            }}
            onMergeLayers={async (selectedIds) => {
              if (selectedIds.length < 2) return;
              const selectedSet = new Set(selectedIds);
              const stageEl = bentangStageRef.current || activeSlideBoxRef.current;
              const stW = stageEl?.clientWidth || stageDims.w || 960;
              const stH = stageEl?.clientHeight || stageDims.h || 540;
              const canvasW = 960;
              const canvasH = Math.max(360, Math.round(960 * (stH / Math.max(1, stW))));

              const getRotatedCanvasBounds = (
                x: number,
                y: number,
                w: number,
                h: number,
                rotationDeg = 0
              ) => {
                const cx = x + w / 2;
                const cy = y + h / 2;
                const rad = (rotationDeg * Math.PI) / 180;
                const absCos = Math.abs(Math.cos(rad));
                const absSin = Math.abs(Math.sin(rad));
                const halfW = (w / 2) * absCos + (h / 2) * absSin;
                const halfH = (w / 2) * absSin + (h / 2) * absCos;
                return {
                  minX: cx - halfW,
                  minY: cy - halfH,
                  maxX: cx + halfW,
                  maxY: cy + halfH,
                };
              };

              const includesBackground = selectedSet.has('slide-background');
              const orderedBottomUp = allSlideLayers
                .filter((l) => selectedSet.has(l.id))
                .sort((a, b) => a.zIndex - b.zIndex);

              let minCanvasX = includesBackground ? 0 : Infinity;
              let minCanvasY = includesBackground ? 0 : Infinity;
              let maxCanvasX = includesBackground ? canvasW : -Infinity;
              let maxCanvasY = includesBackground ? canvasH : -Infinity;

              orderedBottomUp.forEach((l) => {
                if (l.id.startsWith('pl:')) {
                  minCanvasX = Math.min(minCanvasX, 0);
                  minCanvasY = Math.min(minCanvasY, 0);
                  maxCanvasX = Math.max(maxCanvasX, canvasW);
                  maxCanvasY = Math.max(maxCanvasY, canvasH);
                } else if (l.id.startsWith('ve:')) {
                  const ve = (currentSlide.visualElements || []).find(
                    (v) => v.id === l.id.slice(3)
                  );
                  if (ve) {
                    const scaleFactor =
                      ve.kind !== 'textart'
                        ? Math.max(0.05, (100 + (ve.scaleDeltaPct || 0)) / 100)
                        : 1;
                    const baseW = (ve.wPct / 100) * canvasW;
                    const baseH = (ve.hPct / 100) * canvasH;
                    const effW = baseW * scaleFactor;
                    const effH = baseH * scaleFactor;
                    const cx = (ve.xPct / 100) * canvasW + baseW / 2;
                    const cy = (ve.yPct / 100) * canvasH + baseH / 2;
                    const b = getRotatedCanvasBounds(
                      cx - effW / 2,
                      cy - effH / 2,
                      effW,
                      effH,
                      ve.rotation || 0
                    );
                    minCanvasX = Math.min(minCanvasX, b.minX);
                    minCanvasY = Math.min(minCanvasY, b.minY);
                    maxCanvasX = Math.max(maxCanvasX, b.maxX);
                    maxCanvasY = Math.max(maxCanvasY, b.maxY);
                  }
                } else if (l.id.startsWith('ar:')) {
                  const ar = (currentSlide.arrowItems || []).find(
                    (a) => a.id === l.id.slice(3)
                  );
                  if (ar) {
                    const ax = (ar.xPx / Math.max(1, stW)) * canvasW;
                    const ay = (ar.yPx / Math.max(1, stH)) * canvasH;
                    const aw = (ar.widthPx / Math.max(1, stW)) * canvasW;
                    const ah = (ar.heightPx / Math.max(1, stH)) * canvasH;
                    const b = getRotatedCanvasBounds(
                      ax,
                      ay,
                      aw,
                      ah,
                      ar.rotation || 0
                    );
                    minCanvasX = Math.min(minCanvasX, b.minX);
                    minCanvasY = Math.min(minCanvasY, b.minY);
                    maxCanvasX = Math.max(maxCanvasX, b.maxX);
                    maxCanvasY = Math.max(maxCanvasY, b.maxY);
                  }
                }
              });

              if (
                !Number.isFinite(minCanvasX) ||
                maxCanvasX <= minCanvasX ||
                maxCanvasY <= minCanvasY
              ) {
                minCanvasX = 0;
                minCanvasY = 0;
                maxCanvasX = canvasW;
                maxCanvasY = canvasH;
              }

              const cropX = includesBackground ? 0 : Math.floor(minCanvasX);
              const cropY = includesBackground ? 0 : Math.floor(minCanvasY);
              const outW = includesBackground
                ? canvasW
                : Math.max(32, Math.ceil(maxCanvasX) - cropX);
              const outH = includesBackground
                ? canvasH
                : Math.max(32, Math.ceil(maxCanvasY) - cropY);

              const minXPct = (cropX / canvasW) * 100;
              const minYPct = (cropY / canvasH) * 100;
              const boxWPct = (outW / canvasW) * 100;
              const boxHPct = (outH / canvasH) * 100;

              const outCanvas = document.createElement('canvas');
              outCanvas.width = outW;
              outCanvas.height = outH;
              const ctx = outCanvas.getContext('2d');
              if (!ctx) return;

              const visibleArrows = (currentSlide.arrowItems || []).filter(
                (a) => a.visible !== false
              );
              const arrowBoxes = stageEl
                ? Array.from(stageEl.querySelectorAll('[data-arrow-box="true"]'))
                : [];

              for (const entry of orderedBottomUp) {
                if (entry.id === 'slide-background') {
                  ctx.fillStyle = currentSlide.pageColor || '#FFFFFF';
                  ctx.fillRect(0, 0, outW, outH);
                  if (currentSlide.backgroundImageUrl) {
                    await new Promise<void>((resolve) => {
                      const img = new Image();
                      img.onload = () => {
                        ctx.drawImage(img, 0, 0, outW, outH);
                        resolve();
                      };
                      img.onerror = () => resolve();
                      img.src = currentSlide.backgroundImageUrl!;
                    });
                  }
                  if (drawCanvasRef.current) {
                    ctx.drawImage(drawCanvasRef.current, 0, 0, outW, outH);
                  }
                } else if (entry.id.startsWith('pl:')) {
                  const pCanvas = slidePaintCanvasRefs.current[entry.id.slice(3)];
                  if (pCanvas) {
                    ctx.drawImage(pCanvas, -cropX, -cropY, canvasW, canvasH);
                  }
                } else if (entry.id.startsWith('ve:')) {
                  const ve = (currentSlide.visualElements || []).find(
                    (v) => v.id === entry.id.slice(3)
                  );
                  if (!ve) continue;
                  const scaleFactor =
                    ve.kind !== 'textart'
                      ? Math.max(0.05, (100 + (ve.scaleDeltaPct || 0)) / 100)
                      : 1;
                  const baseW = (ve.wPct / 100) * canvasW;
                  const baseH = (ve.hPct / 100) * canvasH;
                  const vw = baseW * scaleFactor;
                  const vh = baseH * scaleFactor;
                  const cx = (ve.xPct / 100) * canvasW + baseW / 2 - cropX;
                  const cy = (ve.yPct / 100) * canvasH + baseH / 2 - cropY;

                  if (ve.kind === 'image' && ve.imageDataUrl) {
                    await new Promise<void>((resolve) => {
                      const img = new Image();
                      img.onload = () => {
                        ctx.save();
                        ctx.globalAlpha = ve.opacity !== undefined ? ve.opacity : 1;
                        ctx.translate(cx, cy);
                        if (ve.rotation) ctx.rotate((ve.rotation * Math.PI) / 180);
                        const natW = Math.max(1, img.naturalWidth || vw);
                        const natH = Math.max(1, img.naturalHeight || vh);
                        if (ve.objectFit === 'fill') {
                          ctx.drawImage(img, -vw / 2, -vh / 2, vw, vh);
                        } else if (ve.objectFit === 'cover') {
                          ctx.beginPath();
                          ctx.rect(-vw / 2, -vh / 2, vw, vh);
                          ctx.clip();
                          const sCov = Math.max(vw / natW, vh / natH);
                          const dw = natW * sCov;
                          const dh = natH * sCov;
                          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
                        } else {
                          const sCon = Math.min(vw / natW, vh / natH);
                          const dw = natW * sCon;
                          const dh = natH * sCon;
                          ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
                        }
                        ctx.restore();
                        resolve();
                      };
                      img.onerror = () => resolve();
                      img.src = ve.imageDataUrl!;
                    });
                  } else if (ve.kind === 'shape') {
                    ctx.save();
                    ctx.globalAlpha = ve.opacity !== undefined ? ve.opacity : 1;
                    ctx.translate(cx, cy);
                    if (ve.rotation) ctx.rotate((ve.rotation * Math.PI) / 180);
                    const isTrans = ve.fillColor === 'transparent';
                    if (!isTrans) {
                      ctx.fillStyle = ve.fillColor || '#E2E8F0';
                    }
                    if (ve.borderDash === 'dashed') ctx.setLineDash([8, 5]);
                    else if (ve.borderDash === 'dotted') ctx.setLineDash([2, 4]);
                    if (ve.shapeType === 'line') {
                      ctx.beginPath();
                      ctx.moveTo(-vw / 2, 0);
                      ctx.lineTo(vw / 2, 0);
                      ctx.lineWidth = Math.max(1.5, ve.borderWidth ?? 2);
                      ctx.strokeStyle = ve.borderColor || ve.fillColor || '#0F172A';
                      ctx.stroke();
                    } else if (ve.shapeType === 'ellipse') {
                      ctx.beginPath();
                      ctx.ellipse(0, 0, vw / 2, vh / 2, 0, 0, Math.PI * 2);
                      if (!isTrans) ctx.fill();
                      if (ve.borderWidth) {
                        ctx.lineWidth = ve.borderWidth;
                        ctx.strokeStyle = ve.borderColor || '#0F172A';
                        ctx.stroke();
                      }
                    } else if (ve.shapeType === 'arrow') {
                      ctx.beginPath();
                      ctx.moveTo(-vw / 2, -vh * 0.16);
                      ctx.lineTo(vw * 0.12, -vh * 0.16);
                      ctx.lineTo(vw * 0.12, -vh * 0.38);
                      ctx.lineTo(vw / 2, 0);
                      ctx.lineTo(vw * 0.12, vh * 0.38);
                      ctx.lineTo(vw * 0.12, vh * 0.16);
                      ctx.lineTo(-vw / 2, vh * 0.16);
                      ctx.closePath();
                      if (!isTrans) ctx.fill();
                      if (ve.borderWidth) {
                        ctx.lineWidth = ve.borderWidth;
                        ctx.strokeStyle = ve.borderColor || '#0F172A';
                        ctx.stroke();
                      }
                    } else if (ve.shapeType === 'diamond') {
                      ctx.beginPath();
                      ctx.moveTo(0, -vh / 2);
                      ctx.lineTo(vw / 2, 0);
                      ctx.lineTo(0, vh / 2);
                      ctx.lineTo(-vw / 2, 0);
                      ctx.closePath();
                      if (!isTrans) ctx.fill();
                      if (ve.borderWidth) {
                        ctx.lineWidth = ve.borderWidth;
                        ctx.strokeStyle = ve.borderColor || '#0F172A';
                        ctx.stroke();
                      }
                    } else if (ve.shapeType === 'roundRect') {
                      ctx.beginPath();
                      const r = Math.min(ve.borderRadiusPx ?? 12, vw / 2, vh / 2);
                      if (typeof ctx.roundRect === 'function') {
                        ctx.roundRect(-vw / 2, -vh / 2, vw, vh, r);
                      } else {
                        ctx.rect(-vw / 2, -vh / 2, vw, vh);
                      }
                      if (!isTrans) ctx.fill();
                      if (ve.borderWidth) {
                        ctx.lineWidth = ve.borderWidth;
                        ctx.strokeStyle = ve.borderColor || '#0F172A';
                        ctx.stroke();
                      }
                    } else {
                      if (!isTrans) ctx.fillRect(-vw / 2, -vh / 2, vw, vh);
                      if (ve.borderWidth) {
                        ctx.lineWidth = ve.borderWidth;
                        ctx.strokeStyle = ve.borderColor || '#0F172A';
                        ctx.strokeRect(-vw / 2, -vh / 2, vw, vh);
                      }
                    }
                    ctx.restore();
                  } else if (ve.kind === 'textart' && stageEl) {
                    const taEl = stageEl.querySelector(
                      `[data-textart-id="${ve.id}"] svg`
                    ) as SVGSVGElement | null;
                    if (taEl) {
                      const clonedSvg = taEl.cloneNode(true) as SVGSVGElement;
                      if (!clonedSvg.getAttribute('xmlns')) {
                        clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                      }
                      clonedSvg.setAttribute('width', String(Math.max(1, Math.round(vw))));
                      clonedSvg.setAttribute('height', String(Math.max(1, Math.round(vh))));
                      const serialized = new XMLSerializer().serializeToString(clonedSvg);
                      const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
                      await new Promise<void>((resolve) => {
                        const img = new Image();
                        img.onload = () => {
                          ctx.save();
                          ctx.globalAlpha = ve.opacity !== undefined ? ve.opacity : 1;
                          ctx.translate(cx, cy);
                          if (ve.rotation) ctx.rotate((ve.rotation * Math.PI) / 180);
                          ctx.drawImage(img, -vw / 2, -vh / 2, vw, vh);
                          ctx.restore();
                          resolve();
                        };
                        img.onerror = () => resolve();
                        img.src = svgUrl;
                      });
                    }
                  }
                } else if (entry.id.startsWith('ar:')) {
                  const arId = entry.id.slice(3);
                  const arIdx = visibleArrows.findIndex((a) => a.id === arId);
                  const ar = (currentSlide.arrowItems || []).find(
                    (a) => a.id === arId
                  );
                  const svgEl =
                    arIdx >= 0
                      ? (arrowBoxes[arIdx] as HTMLElement | undefined)?.querySelector(
                          'svg'
                        )
                      : null;
                  if (ar && svgEl) {
                    const aw = (ar.widthPx / Math.max(1, stW)) * canvasW;
                    const ah = (ar.heightPx / Math.max(1, stH)) * canvasH;
                    const ax = (ar.xPx / Math.max(1, stW)) * canvasW - cropX;
                    const ay = (ar.yPx / Math.max(1, stH)) * canvasH - cropY;
                    const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;
                    if (!clonedSvg.getAttribute('xmlns')) {
                      clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                    }
                    clonedSvg.setAttribute('width', String(Math.max(1, Math.round(aw))));
                    clonedSvg.setAttribute('height', String(Math.max(1, Math.round(ah))));
                    const serialized = new XMLSerializer().serializeToString(clonedSvg);
                    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
                    await new Promise<void>((resolve) => {
                      const img = new Image();
                      img.onload = () => {
                        ctx.save();
                        ctx.globalAlpha = Math.max(
                          0,
                          Math.min(1, 1 - (ar.opacityPct ?? 0) / 100)
                        );
                        ctx.translate(ax + aw / 2, ay + ah / 2);
                        if (ar.rotation) ctx.rotate((ar.rotation * Math.PI) / 180);
                        ctx.drawImage(img, -aw / 2, -ah / 2, aw, ah);
                        ctx.restore();
                        resolve();
                      };
                      img.onerror = () => resolve();
                      img.src = svgUrl;
                    });
                  }
                }
              }

              const mergedDataUrl = outCanvas.toDataURL('image/png');
              const maxZ = orderedBottomUp.reduce(
                (m, l) => Math.max(m, l.zIndex),
                20
              );
              const mergedEl: BentangVisualElement = {
                id: `bve-merged-${Date.now()}`,
                name: 'Gabungan Layer',
                kind: 'image',
                xPct: Number(minXPct.toFixed(2)),
                yPct: Number(minYPct.toFixed(2)),
                wPct: Number(boxWPct.toFixed(2)),
                hPct: Number(boxHPct.toFixed(2)),
                rotation: 0,
                zIndex: maxZ,
                imageDataUrl: mergedDataUrl,
                objectFit: 'contain',
                opacity: 1,
                visible: true,
                locked: false,
              };

              const remainingVe = (currentSlide.visualElements || []).filter(
                (ve) => !selectedSet.has(`ve:${ve.id}`)
              );
              const remainingAr = (currentSlide.arrowItems || []).filter(
                (ar) => !selectedSet.has(`ar:${ar.id}`)
              );
              const remainingPl = (currentSlide.slideLayers || []).filter(
                (sl) => !selectedSet.has(`pl:${sl.id}`)
              );

              updateCurrentSlide({
                visualElements: [...remainingVe, mergedEl],
                arrowItems: remainingAr,
                slideLayers: remainingPl,
                ...(includesBackground
                  ? { backgroundImageUrl: undefined, drawingDataUrl: undefined }
                  : {}),
              });
              setSelectedVisualElementId(mergedEl.id);
              setSelectedArrowId(null);
              showNotice(`${selectedIds.length} layer berjaya digabungkan menjadi satu gambar.`);
            }}
          />
        );
      })()}

      <PautanDialogModal
        isOpen={pautanDialogState.open}
        selectedText={pautanDialogState.selectedText}
        initialUrl={pautanDialogState.initialUrl}
        accentButtonClass="bg-[#FA5500] hover:bg-[#C93F00]"
        onConfirm={handleConfirmBentangPautan}
        onRemove={() => handleConfirmBentangPautan('')}
        onClose={() => {
          pautanBentangTargetRef.current = null;
          setPautanDialogState({ open: false, selectedText: '', initialUrl: '' });
        }}
      />

      {/* Studio Cut Out (Potong Imej / Latar Belakang) — Pintasan dari Bar Alatan Bentang */}
      <PejabatCutOutModal
        isOpen={Boolean(bentangCutOutState)}
        sourceDataUrl={bentangCutOutState?.sourceDataUrl || ''}
        targetLabel={bentangCutOutState?.targetLabel}
        themeVariant="bentang"
        onCancel={() => setBentangCutOutState(null)}
        onApply={handleApplyBentangCutOut}
      />

      {/* Dialog Pilihan Saiz Slaid Baharu (4×4 / 12 Saiz px) */}
      <CanvasSizePickerDialog
        isOpen={isNewSizeDialogOpen}
        moduleType="bentang"
        onSelectSize={(w, h) => {
          setIsNewSizeDialogOpen(false);
          handleNewBlankBentang(w, h);
        }}
        onClose={() => setIsNewSizeDialogOpen(false)}
      />

      {/* Modal Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
      <TandaStudioModals
        isMenuOpen={isTandaMenuOpen}
        onCloseMenu={() => setIsTandaMenuOpen(false)}
        editingHyperlink={editingBentangTanda}
        onCloseEditHyperlink={() => setEditingBentangTanda(null)}
        onInsertSignature={(dataUrl, width, height) => {
          const slideAr = aspectRatio === '4:3' ? 4 / 3 : 16 / 9;
          const imgAr = Math.max(0.4, Math.min(4, width / Math.max(1, height)));
          const wPct = 24;
          const hPct = Math.max(10, Math.min(34, Math.round((wPct * slideAr) / imgAr)));
          addImageToCurrentSlide(dataUrl, 'Tandatangan', {
            wPct,
            hPct,
            xPct: 38,
            yPct: 58,
          });
          showNotice('Tandatangan berjaya dimasukkan ke dalam slaid.');
        }}
        onInsertHyperlink={(payload) => {
          if (payload.editingTargetId) {
            const existingVisual = currentSlide.visualElements || [];
            const nextVisual = existingVisual.map((el) =>
              el.id === payload.editingTargetId
                ? {
                    ...el,
                    name: payload.label || TANDA_LINK_META[payload.linkType].label,
                    imageDataUrl: payload.dataUrl,
                    hyperlinkUrl: payload.url,
                    hyperlinkType: payload.linkType,
                    hyperlinkRawInput: payload.rawInput,
                    hyperlinkLabel: payload.label,
                    hyperlinkStyle: payload.style,
                  }
                : el
            );
            updateCurrentSlide({ visualElements: nextVisual });
            showNotice(
              `Pautan ${TANDA_LINK_META[payload.linkType].label} berjaya dikemas kini.`
            );
            return;
          }
          const slideAr = aspectRatio === '4:3' ? 4 / 3 : 16 / 9;
          const imgAr = Math.max(
            0.6,
            Math.min(5, payload.width / Math.max(1, payload.height))
          );
          const wPct = payload.style === 'circle' ? 12 : 28;
          const hPct = Math.max(9, Math.min(26, Math.round((wPct * slideAr) / imgAr)));
          addImageToCurrentSlide(
            payload.dataUrl,
            payload.label || TANDA_LINK_META[payload.linkType].label,
            {
              wPct,
              hPct,
              xPct: 36,
              yPct: 62,
              hyperlinkUrl: payload.url,
              hyperlinkType: payload.linkType,
              hyperlinkRawInput: payload.rawInput,
              hyperlinkLabel: payload.label,
              hyperlinkStyle: payload.style,
            }
          );
          showNotice(
            `Pautan ${TANDA_LINK_META[payload.linkType].label} berjaya dimasukkan ke dalam slaid.`
          );
        }}
      />

      {/* PANEL FORMAT BENTUK (Klik Kanan / Tekan 1 Saat / Butang Format Bentuk) */}
      {formatBentukTargetId && (
        <BentangFormatBentukPanel
          element={
            (currentSlide.visualElements || []).find(
              (v) => v.id === formatBentukTargetId
            ) || null
          }
          slideWidthPx={slideWidthPx || 1280}
          slideHeightPx={slideHeightPx || 720}
          onUpdate={(patch) => {
            updateVisualElementOnCurrentSlide(formatBentukTargetId, patch);
          }}
          onClose={() => setFormatBentukTargetId(null)}
        />
      )}

      {/* DIALOG MENGATUR & PANEL PILIHAN */}
      {mengaturDialogMode && (
        <BentangMengaturDialog
          mode={mengaturDialogMode}
          elements={currentSlide.visualElements || []}
          selectedIds={selectedVisualElementIds}
          canGroup={selectedVisualElementIds.length >= 2}
          canUngroup={Boolean(
            (currentSlide.visualElements || []).some(
              (ve) => selectedVisualElementIds.includes(ve.id) && ve.groupId
            ) || isObjectsGrouped
          )}
          canRegroup={lastUngroupedGroupIds.length >= 2}
          onOrderAction={(act) => handleLayerOrderSlideObject(act)}
          onGroupAction={handleMengaturGroup}
          onAlignAction={handleMengaturAlign}
          onRotateAction={handleMengaturRotate}
          onMergeShapes={handleMergeSelectedShapes}
          onSelectIds={(ids) => {
            setSelectedVisualElementIds(ids);
            setSelectedVisualElementId(ids[ids.length - 1] || null);
          }}
          onToggleVisibility={(id) => {
            const target = (currentSlide.visualElements || []).find(
              (v) => v.id === id
            );
            if (!target) return;
            updateVisualElementOnCurrentSlide(id, {
              visible: target.visible === false ? true : false,
            });
          }}
          onToggleLock={(id) => {
            const target = (currentSlide.visualElements || []).find(
              (v) => v.id === id
            );
            if (!target) return;
            updateVisualElementOnCurrentSlide(id, { locked: !target.locked });
          }}
          onMoveElementLayer={(id, dir) => {
            const list = [...(currentSlide.visualElements || [])];
            const idx = list.findIndex((v) => v.id === id);
            if (idx < 0) return;
            const swapIdx = dir === 'up' ? idx + 1 : idx - 1;
            if (swapIdx < 0 || swapIdx >= list.length) return;
            [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];
            updateCurrentSlide({ visualElements: list });
          }}
          onSwitchMode={(nextMode) => setMengaturDialogMode(nextMode)}
          onClose={() => setMengaturDialogMode(null)}
        />
      )}

      {/* MODAL SISIP PERSAMAAN, SIMBOL & SMARTART */}
      <BentangInsertExtrasModal
        mode={insertExtrasMode}
        onInsertTextBox={(txt, fontSizePt = 20, label = 'Kotak Teks') => {
          const existing = currentSlide.visualElements || [];
          const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
          const newEl: BentangVisualElement = {
            id: `extra-txt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: label,
            kind: 'textbox',
            xPct: 24,
            yPct: 34,
            wPct: 52,
            hPct: 22,
            rotation: 0,
            zIndex: maxZ + 1,
            text: txt,
            fontSizePt,
            textAlign: 'center',
            verticalAlign: 'middle',
            textColor: currentSlide.fontColor || '#040D54',
            fillColor: 'transparent',
            visible: true,
            locked: false,
          };
          updateCurrentSlide({ visualElements: [...existing, newEl] });
          setSelectedVisualElementId(newEl.id);
          setSelectedVisualElementIds([newEl.id]);
          showNotice(`${label} telah dimasukkan ke slaid.`);
        }}
        onInsertSmartArt={(els) => {
          const existing = currentSlide.visualElements || [];
          const maxZ = existing.reduce((m, v) => Math.max(m, v.zIndex ?? 10), 12);
          const created: BentangVisualElement[] = els.map((e, i) => ({
            ...e,
            id: `smartart-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
            zIndex: maxZ + 1 + i,
          }));
          updateCurrentSlide({ visualElements: [...existing, ...created] });
          setSelectedVisualElementIds(created.map((c) => c.id));
          setSelectedVisualElementId(created[0]?.id || null);
          showNotice(`Rajah SmartArt (${created.length} bentuk) telah dimasukkan.`);
        }}
        onClose={() => setInsertExtrasMode(null)}
      />

      {/* PAPARAN PEMBENTANG & LATIH MASA */}
      {presenterMode && (
        <BentangPresenterView
          mode={presenterMode}
          slides={slides}
          activeSlideIndex={activeSlideIndex}
          onChangeSlide={(nextIdx) => setActiveSlideIndex(nextIdx)}
          onUpdateSlideNotes={(slideIdx, notes) => {
            const next = slides.map((s, idx) =>
              idx === slideIdx ? { ...s, speakerNotes: notes } : s
            );
            commitSlidesUpdate(next);
          }}
          onSaveRehearsedTimings={(timingsBySlideId) => {
            const next = slides.map((s) => ({
              ...s,
              rehearsedDurationSec:
                timingsBySlideId[s.id] ?? s.rehearsedDurationSec,
            }));
            commitSlidesUpdate(next);
            showNotice('Masa latihan pembentangan berjaya disimpan pada slaid.');
          }}
          onExit={() => setPresenterMode(null)}
          renderSlidePreview={(sl, compact) => (
            <div
              style={{
                backgroundColor: sl.pageColor || undefined,
                backgroundImage: sl.backgroundImageUrl
                  ? `url(${sl.backgroundImageUrl})`
                  : sl.backgroundGradient || undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              className={`relative w-full h-full p-4 flex flex-col justify-between overflow-hidden ${getSlideThemeClasses(
                sl.theme
              )}`}
            >
              <div className="z-10">
                <div className={`${compact ? 'text-xs' : 'text-lg sm:text-2xl'} font-bold truncate`}>
                  {sl.title || 'Slaid Tanpa Tajuk'}
                </div>
                {!compact && sl.subtitle && (
                  <div className="text-xs opacity-80 truncate">{sl.subtitle}</div>
                )}
              </div>
              {!compact && sl.bodyText && (
                <div className="z-10 text-xs sm:text-sm whitespace-pre-wrap line-clamp-6 my-auto">
                  {sl.bodyText}
                </div>
              )}
              {sl.visualElements &&
                sl.visualElements.length > 0 &&
                renderVisualElementsCanvas(sl, false, 1)}
            </div>
          )}
        />
      )}

      {/* DIALOG CARI & GANTI TEKS MERENTAS SLAID (Ctrl+F / Ctrl+H) */}
      {showCariGantiDialog && (
        <div
          className="fixed inset-0 z-[210] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowCariGantiDialog(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border-2 border-[#FA5500] shadow-2xl overflow-hidden text-[#040D54]"
          >
            <div className="px-4 py-3 bg-[#FFF7ED] border-b border-orange-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#FA5500]" />
                <h3 className="text-sm font-extrabold">
                  {showCariGantiDialog === 'replace'
                    ? 'Cari & Ganti Teks Slaid'
                    : 'Cari Teks Dalam Slaid'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCariGantiDialog(null)}
                className="w-8 h-8 rounded-xl bg-white border border-orange-200 flex items-center justify-center cursor-pointer hover:bg-orange-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold block">Cari teks:</label>
                <input
                  type="text"
                  autoFocus
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder="Taip perkataan untuk dicari..."
                  className="w-full px-3 py-2 text-sm border border-orange-200 rounded-xl focus:outline-none focus:border-[#FA5500]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold block">Gantikan dengan:</label>
                <input
                  type="text"
                  value={replaceQuery}
                  onChange={(e) => setReplaceQuery(e.target.value)}
                  placeholder="Teks gantian baharu..."
                  className="w-full px-3 py-2 text-sm border border-orange-200 rounded-xl focus:outline-none focus:border-[#FA5500]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={findCaseSensitive}
                  onChange={(e) => setFindCaseSensitive(e.target.checked)}
                  className="w-4 h-4 accent-[#FA5500]"
                />
                <span>Peka huruf besar/kecil</span>
              </label>

              {findQuery.trim() && (
                <div className="max-h-36 overflow-y-auto rounded-xl border border-orange-100 bg-[#FFF7ED]/50 p-2 space-y-1">
                  {slides
                    .map((sl, idx) => {
                      const q = findQuery.trim();
                      const hay = [
                        sl.title,
                        sl.subtitle,
                        sl.bodyText,
                        sl.rightColumnText,
                        sl.speakerNotes,
                        ...(sl.visualElements || []).map((v) => v.text || ''),
                      ]
                        .filter(Boolean)
                        .join(' ');
                      const matched = findCaseSensitive
                        ? hay.includes(q)
                        : hay.toLowerCase().includes(q.toLowerCase());
                      if (!matched) return null;
                      return (
                        <button
                          key={sl.id}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            idx === activeSlideIndex
                              ? 'bg-[#FA5500] text-white'
                              : 'bg-white text-[#040D54] hover:bg-orange-50'
                          }`}
                        >
                          Slaid {idx + 1}: {sl.title || '(Tanpa Tajuk)'}
                        </button>
                      );
                    })
                    .filter(Boolean)}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-orange-100">
                <button
                  type="button"
                  onClick={handleFindNextInSlides}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-orange-200 text-xs font-bold hover:bg-orange-50 cursor-pointer"
                >
                  Cari Seterusnya
                </button>
                <button
                  type="button"
                  onClick={() => handleReplaceInSlides(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-orange-200 text-xs font-bold hover:bg-orange-50 cursor-pointer"
                >
                  Ganti Slaid Ini
                </button>
                <button
                  type="button"
                  onClick={() => handleReplaceInSlides(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FA5500] text-white text-xs font-bold hover:bg-[#C93F00] cursor-pointer"
                >
                  Ganti Semua
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
