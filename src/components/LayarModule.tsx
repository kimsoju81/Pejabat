import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Play,
  Pause,
  Scissors,
  SplitSquareHorizontal,
  Copy,
  ClipboardPaste,
  Trash2,
  Undo2,
  Redo2,
  Rewind,
  Snowflake,
  PenLine,
  Plus,
  Mic,
  Music,
  Sparkles,
  Crop,
  Wand2,
  Gauge,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Layers,
  Volume2,
  VolumeX,
  RotateCcw,
  RotateCw,
  Type,
  Captions,
  Palette,
  Sliders,
  Sticker,
  Square,
  Square as SquareIcon,
  Check,
  X,
  Upload,
  LayoutTemplate,
  Film,
  Maximize2,
  Minimize2,
  ChevronLeft,
  Split,
  Activity,
  FolderOpen,
  Save,
  Download,
  HardDrive,
  Atom,
  Crosshair,
  Droplets,
  ChevronDown,
  ArrowLeftRight,
  Shapes,
  FlipHorizontal2,
  PenTool,
  Eraser,
  Sun,
  Unlink,
} from 'lucide-react';
import {
  ALL_EXTENDED_EFFECTS,
  LayarHijauConfig,
  DEFAULT_HIJAU_CONFIG,
  LayarChromaKeyConfig,
  DEFAULT_CHROMA_KEY_CONFIG,
  LayarSpeedRampPreset,
  evaluateSpeedRampRate,
  integrateSpeedRampOffset,
  ChromaScratchBuffer,
  createChromaScratchBuffer,
  processChromaKeyFrame,
  processGenericChromaKeyFrame,
  drawHijauBackgroundLayer,
  computeExtendedEffectTransform,
} from '../utils/layarProSainsHijau';
import { LayarProSainsDrawer, LayarHijauDrawer } from './LayarProSainsHijauDrawers';
import {
  CompactInlineSlider,
  LATAR_GRADIENT_PRESETS,
  LATAR_PATTERN_PRESETS,
  LayarCompactStripShell,
  MaskShapeIcon,
  RatioFrameIcon,
  TransitionIcon,
  buildLatarGradientDataUrl,
  buildLatarPatternDataUrl,
  scaleCssFilterIntensity,
} from './LayarCompactStrip';
import {
  LAYAR_STABILIZE_PROFILES,
  OPTICAL_FLOW_STEPS,
  LayarStabilDeblurEngine,
  createLayarStabilDeblurEngine,
  resetLayarStabilDeblurEngine,
  resolveClipStabilDeblur,
  normalizeOpticalFlowValue,
  computeRealTimeStabilization,
  processOpticalFlowFrame,
} from '../utils/layarStabilDeblur';
import {
  KABUR_ALGORITHMS,
  KABUR_DEBLUR_ITERATIONS,
  LayarKaburEngine,
  cloneKaburConfig,
  createLayarKaburEngine,
  getClipDetectedMotionAngle,
  hasActiveKaburEffect,
  isDeblurActive,
  isGaussianBlurActive,
  isMotionReductionActive,
  mapIterationsToTimes,
  processClipKaburFrame,
  resetLayarKaburEngineCache,
  resolveClipKaburConfig,
} from '../utils/layarKaburEngine';
import {
  BG_REMOVAL_CHROMA_PRESETS,
  DEFAULT_BG_REMOVAL_CONFIG,
  LayarBgModelState,
  LayarBgRemovalConfig,
  LayarBgRemovalMode,
  applyBgRemovalChromaKeyToCanvas,
  applyCachedMaskToCanvas,
  clearClipBgMaskCache,
  cloneBgRemovalConfig,
  drawCheckerboardBackdrop,
  ensureBgModelLoaded,
  requestLiveBgSegmentation,
  resolveClipBgRemovalConfig,
  segmentClipFrameForExport,
  subscribeBgModelState,
} from '../utils/layarBgRemovalEngine';
import { LayarClipFilmstrip } from './LayarClipFilmstrip';
import { TextArtSvg } from './TextArtStudio';
import { LayarTextBottomSheet } from './LayarTextBottomSheet';
import {
  DEFAULT_TEXT_ANIMATION,
  DEFAULT_TEXT_STYLE,
  LayarTextAnimationConfig,
  LayarTextStyleConfig,
  buildPlainTextDataUrl,
  cloneTextAnimation,
  cloneTextStyle,
  computeTextAnimEnvelope,
  renderTextLayerOnCanvas,
} from '../utils/layarTextEngine';
import { BentangAnimasiPanel } from './BentangAnimasiPanel';
import { openTemplatBottomSheet, openUnsurBottomSheet } from '../utils/designBottomSheets';
import { PejabatCutOutModal, PejabatCutOutResult } from './PejabatCutOutModal';
import { PejabatResizeModal } from './PejabatResizeModal';
import { PejabatCropModal, PejabatCropResult } from './PejabatCropModal';
import { TandaStudioModals, TANDA_LINK_META } from './LukisTandaModals';
import { DEFAULT_BENTANG_ANIM_CONFIG } from '../utils/bentangAnimStyles';
import { ActiveModule, SavedWork, SavedLayarWork } from '../types/pejabat';
import { triggerReliableBlobDownload } from '../utils/fileOperations';
import { loadImageFileToDataUrl } from '../utils/imageOperations';
import {
  LayarAspectRatio,
  LayarFilterId,
  LayarColorAdjustments,
  LayarSubtitleCue,
  LayarAnimationType,
  LayarAnimationCategory,
  LayarTransitionType,
  LayarTransitionConfig,
  LayarVisualEffectId,
  LayarVisualEffectCategory,
  LayarMediaType,
  LayarPhotoLayer,
  LayarCropRect,
  LayarAudioTrack,
  LayarLayerSlotIndex,
  LayarAudioSlotIndex,
  MAX_LAYER_SLOTS,
  MAX_AUDIO_SLOTS,
  LayarStabilizeLevel,
  LayarOpticalFlowValue,
  LayarMotionBlurTimes,
  LayarMotionBlurConfig,
  LayarKaburMode,
  LayarKaburConfig,
  LayarDeblurAlgorithm,
  LayarDeblurIterations,
  DEFAULT_LAYAR_KABUR_CONFIG,
  DEFAULT_MOTION_BLUR_CONFIG,
  DEFAULT_LAYAR_TRANSITION_DURATION,
  ASPECT_RATIO_DIMENSIONS,
  LAYAR_ANIMATION_PRESETS,
  LAYAR_TRANSITION_PRESETS,
  LAYAR_VISUAL_EFFECT_PRESETS,
  LAYAR_FILTER_PRESETS,
  LAYAR_STICKER_PRESETS,
  DEFAULT_COLOR_ADJUSTMENTS,
  LAYER_ACCENT_COLORS,
  TIMELINE_DURATION_SEC,
  getBuiltInSampleAssets,
  removeBackgroundSmart,
  removeBackgroundFromDrawable,
  createVideoPlaceholderDataUrl,
  captureVideoMetadataAndThumbnail,
  renderSlideToLayerDataUrl,
  generateSynthAudioBuffer,
  LAYAR_AUDIO_LIBRARY,
  LayarAudioPresetId,
  previewLayarAudioPreset,
  stopLayarAudioPreview,
  extractWaveformPeaks,
  computeLayerAnimationTransform,
  getMaxTransitionDuration,
  clampTransitionDuration,
  areBaseClipsAdjacent,
  findActiveTransitionAtTime,
  mapBentangAnimStyleToLayarAnim,
  buildCanvasFilterString,
  getVisualEffectCssFilter,
  applyCanvasVisualEffectOverlay,
  createTextOverlayDataUrl,
  createStickerDataUrl,
} from '../utils/layarEngine';
import {
  LayarMaskShape,
  LayarMaskConfig,
  LAYAR_MASK_PRESETS,
  createDefaultLayarMask,
  applyLayarMaskToScratchCanvas,
  getMaskHandleGeometry,
  formatMaskAngleDeg,
} from '../utils/layarMaskEngine';
import {
  LAYAR_VIDEO_TEMPLATES,
  preloadLayarTemplateImages,
  renderLayarTemplateFrame,
  getScenePhotoUrl,
} from '../utils/templatLayarVideoEngine';
import {
  exportCanvasToMp4WebCodecs,
  renderLayarAudioTracksOffline,
} from '../utils/layarMp4Exporter';
import { exportCanvasToWebmWebCodecs } from '../utils/layarWebmExporter';
import {
  LayarExportSettings,
  DEFAULT_LAYAR_EXPORT_SETTINGS,
  getVideoShortSidePx,
  getGifShortSidePx,
  computeExportDimensionsForAspect,
  exportCanvasToGif,
} from '../utils/layarGifExporter';
import { LayarResolusiModal } from './LayarResolusiModal';
import {
  createLiveNoiseReductionChain,
  LiveNoiseReductionChain,
} from '../utils/layarNoiseReduction';
import {
  LayarReverseFrameCacheManager,
  buildReverseCacheKey,
  computeClipSourceTime,
  seekVideoElementAndWait,
} from '../utils/layarReverseEngine';
import { parsePresentationFileToBentang } from '../utils/bentangOperations';
import {
  saveOfflineData,
  loadOfflineData,
  LayarProjectIndexItem,
  getActiveLayarProjectId,
  setActiveLayarProjectId,
  loadLayarProjectsIndex,
  saveLayarProjectIsolated,
  loadLayarProjectIsolated,
  deleteLayarProjectIsolated,
  PejabatStorageUsageReport,
  estimatePejabatStorageUsage,
  formatStorageBytes,
  registerLayarMediaObjectUrl,
  preRegisterLayarDeviceFile,
  getPreRegisteredLayarDeviceFile,
  saveLayarMediaBlob,
  loadLayarMediaBlob,
  resolveLayarMediaBlobUrl,
  persistExistingBlobUrlToIdb,
} from '../utils/offlineStorage';
import {
  ACCEPT_IMAGE_FILES,
  ACCEPT_LAYAR_AUDIO_FILES,
  ACCEPT_LAYAR_IMPORT_FILES,
  ACCEPT_LAYAR_MEDIA_FILES,
  ACCEPT_LAYAR_PROJECT_FILES,
  ACCEPT_LAYAR_VIDEO_FILES,
  IMAGE_EXTENSIONS,
  LAYAR_AUDIO_EXTENSIONS,
  LAYAR_VIDEO_EXTENSIONS,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  isValidPejabatProjectJsonText,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import {
  useAlwaysOnDisplay,
  requestScreenWakeLock,
} from '../utils/wakeLock';
import {
  ConnectedDeviceFolderInfo,
  disconnectDeviceFolder,
  getConnectedFolderInfo,
  saveBlobToConnectedDeviceFolder,
  subscribeDeviceFolderChange,
} from '../utils/deviceFolderAccess';
import { DeviceFolderBrowserModal } from './DeviceFolderBrowserModal';

const LAYAR_OFFLINE_AUTOSAVE_KEY = 'pejabat_layar_project_autosave_v1';

interface LayarSerializableProjectState {
  projectId: string;
  projectTitle: string;
  aspectRatio: LayarAspectRatio;
  playbackSpeed: number;
  targetFps: LayarFpsValue;
  playhead: number;
  layers: LayarSlottedLayer[];
  baseClips: LayarBaseClip[];
  audioTracks: LayarAudioTrack[];
  filterId: LayarFilterId;
  adjustments: LayarColorAdjustments;
  subtitles: LayarSubtitleCue[];
  trackAudioMap: Record<string, { volume: number; muted: boolean }>;
  hijauConfig?: LayarHijauConfig;
  updatedAt: string;
  isFromTemplate?: boolean;
  thumbnailDataUrl?: string;
}

interface LayarModuleProps {
  onSelectModule: (module: ActiveModule) => void;
  savedWorks: SavedWork[];
  onSaveWork?: (work: SavedWork) => void;
  onDeleteWork?: (id: string) => void;
  activeLayarProjectId?: string | null;
  projectsSignal?: number;
  saveProjectSignal?: number;
  shareSignal?: number;
  resolutionSignal?: number;
  exportSignal?: number;
  exportFormat?: 'webm' | 'mp4';
  settingsSignal?: number;
  onExportStateChange?: (isExporting: boolean, progress: number) => void;
  initialLayarTemplateId?: string | null;
  onClearInitialLayarTemplate?: () => void;
  launchMode?: 'recent' | 'new' | 'device';
  initialDeviceFile?: File | null;
  initialDeviceFiles?: File[] | null;
  onClearInitialDeviceFile?: () => void;
  onClearInitialDeviceFiles?: () => void;
  onHasUploadedMediaChange?: (hasMedia: boolean) => void;
  registerFlushSave?: (fn: (() => Promise<void>) | null) => void;
  onOpenLaciVideoDrafts?: () => void;
  alwaysOnDisplayEnabled?: boolean;
  onToggleAlwaysOnDisplay?: () => void;
  onDeviceFolderGranted?: () => void;
}

export const PASTEL_CANVAS_COLORS = [
  { id: 'pastel-pink', name: 'Pastel Merah Jambu', hex: '#FFD1DC' },
  { id: 'pastel-peach', name: 'Pastel Pic Lembut', hex: '#FFE5B4' },
  { id: 'pastel-butter', name: 'Pastel Mentega', hex: '#FEF9C3' },
  { id: 'pastel-mint', name: 'Pastel Hijau Pudina', hex: '#A7F3D0' },
  { id: 'pastel-sky', name: 'Pastel Biru Langit', hex: '#BAE6FD' },
  { id: 'pastel-lavender', name: 'Pastel Ungu Lavender', hex: '#E9D5FF' },
  { id: 'pastel-lilac', name: 'Pastel Ungu Lilac', hex: '#DDD6FE' },
  { id: 'pastel-coral', name: 'Pastel Ros Karang', hex: '#FECDD3' },
  { id: 'pastel-sage', name: 'Pastel Hijau Sage', hex: '#D9F99D' },
  { id: 'pastel-ice', name: 'Pastel Akuamarin Ais', hex: '#CFFAFE' },
] as const;

export const NEUTRAL_CANVAS_COLORS = [
  { id: 'slate-dark', name: 'Arang Gelap (Layar)', hex: '#1E293B' },
  { id: 'midnight', name: 'Hitam Tengah Malam', hex: '#0F172A' },
  { id: 'black', name: 'Hitam Tulen', hex: '#000000' },
  { id: 'pure-white', name: 'Putih Bersih', hex: '#FFFFFF' },
] as const;

export type LayarFpsValue = 24 | 30 | 60 | 120 | 'unlimited';

const LAYAR_FPS_PRESETS: Array<{
  value: LayarFpsValue;
  label: string;
  subtitle: string;
}> = [
  { value: 24, label: '24 fps', subtitle: 'Cinematic' },
  { value: 30, label: '30 fps', subtitle: 'Standard / Social Media' },
  { value: 60, label: '60 fps', subtitle: 'Smooth' },
  { value: 120, label: '120 fps', subtitle: 'High Refresh' },
  { value: 'unlimited', label: 'Unlimited', subtitle: 'Native requestAnimationFrame' },
];

type PrimaryBottomTab =
  | 'sunting'
  | 'audio'
  | 'bising'
  | 'fps'
  | 'templat'
  | 'unsur'
  | 'rakam'
  | 'teks'
  | 'animasi'
  | 'kesan'
  | 'tindihan'
  | 'cutout'
  | 'sarikata'
  | 'penapis'
  | 'laras'
  | 'pelekat'
  | 'potong'
  | 'diahan'
  | 'latar'
  | 'nisbah'
  | 'transkrip'
  | 'sains'
  | 'stabil'
  | 'kabur'
  | 'hapuslatar'
  | 'suara'
  | 'kesan_menu'
  | 'pusing90';

const STABILIZE_STOPS = LAYAR_STABILIZE_PROFILES;

const KABUR_TIMES_OPTIONS: { value: LayarMotionBlurTimes; label: string }[] = [
  { value: 1, label: 'Once' },
  { value: 2, label: '2x' },
  { value: 3, label: '3x' },
  { value: 4, label: '4x' },
  { value: 6, label: '6x' },
  { value: 8, label: '8x' },
];

const LAYER_SLOT_PASTEL_STYLES: Record<
  number,
  {
    clipBg: string;
    clipBorder: string;
    clipSelectedBorder: string;
    sidebarText: string;
    iconTint: string;
  }
> = {
  0: {
    clipBg: 'bg-[#FED7AA]/90', // L01: soft pastel peach
    clipBorder: 'border-[#FB923C]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#C2410C]',
    iconTint: 'text-[#C2410C]',
  },
  1: {
    clipBg: 'bg-[#FBCFE8]/90', // L02: soft pastel rose-pink
    clipBorder: 'border-[#F472B6]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#BE185D]',
    iconTint: 'text-[#BE185D]',
  },
  2: {
    clipBg: 'bg-[#BAE6FD]/90', // L03: soft pastel sky-cyan
    clipBorder: 'border-[#38BDF8]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#0369A1]',
    iconTint: 'text-[#0369A1]',
  },
  3: {
    clipBg: 'bg-[#DDD6FE]/90', // L04: soft pastel lavender
    clipBorder: 'border-[#A78BFA]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#6D28D9]',
    iconTint: 'text-[#6D28D9]',
  },
  4: {
    clipBg: 'bg-[#FEF08A]/90', // L05: soft pastel butter-lemon
    clipBorder: 'border-[#FACC15]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#A16207]',
    iconTint: 'text-[#A16207]',
  },
  5: {
    clipBg: 'bg-[#BBF7D0]/90', // L06: soft pastel mint
    clipBorder: 'border-[#4ADE80]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#15803D]',
    iconTint: 'text-[#15803D]',
  },
  6: {
    clipBg: 'bg-[#FECDD3]/90', // L07: soft pastel coral-rose
    clipBorder: 'border-[#FB7185]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#BE123C]',
    iconTint: 'text-[#BE123C]',
  },
  7: {
    clipBg: 'bg-[#99F6E4]/90', // L08: soft pastel teal
    clipBorder: 'border-[#2DD4BF]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#0F766E]',
    iconTint: 'text-[#0F766E]',
  },
  8: {
    clipBg: 'bg-[#C7D2FE]/90', // L09: soft pastel indigo
    clipBorder: 'border-[#818CF8]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#4338CA]',
    iconTint: 'text-[#4338CA]',
  },
  9: {
    clipBg: 'bg-[#FDE68A]/90', // L10: soft pastel amber
    clipBorder: 'border-[#F59E0B]',
    clipSelectedBorder: 'border-[#334155] ring-1 ring-[#64748B]/80',
    sidebarText: 'text-[#B45309]',
    iconTint: 'text-[#B45309]',
  },
};

const LAYER_SLOT_INDICES: readonly LayarLayerSlotIndex[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const AUDIO_SLOT_INDICES: readonly LayarAudioSlotIndex[] = [0, 1, 2, 3, 4, 5, 6];

function formatLayerSlotLabel(slotIdx: number): string {
  return `L${String(slotIdx + 1).padStart(2, '0')}`;
}
function formatLayerFullLabel(slotIdx: number): string {
  return `Lapisan ${String(slotIdx + 1).padStart(2, '0')}`;
}
function formatAudioSlotLabel(slotIdx: number): string {
  return `Aud${String(slotIdx + 1).padStart(2, '0')}`;
}
function formatAudioFullLabel(slotIdx: number): string {
  return `Audio ${String(slotIdx + 1).padStart(2, '0')}`;
}
function parseAudioTrackSlot(key: string): LayarAudioSlotIndex | null {
  if (!key.startsWith('audio-')) return null;
  const idx = Number(key.slice(6));
  if (Number.isInteger(idx) && idx >= 0 && idx < MAX_AUDIO_SLOTS) {
    return idx as LayarAudioSlotIndex;
  }
  return null;
}
function parseLayerTrackSlot(key: string): LayarLayerSlotIndex | null {
  if (!key.startsWith('slot-')) return null;
  const idx = Number(key.slice(5));
  if (Number.isInteger(idx) && idx >= 0 && idx < MAX_LAYER_SLOTS) {
    return idx as LayarLayerSlotIndex;
  }
  return null;
}
const AUDIO_SLOT_STYLES = [
  { text: 'text-[#047857]', clipBg: 'bg-[#A7F3D0]', clipBorder: 'border-[#34D399]', barA: 'bg-[#059669]', barB: 'bg-[#10B981]', badgeBg: 'bg-[#D1FAE5] border-[#10B981] text-[#065F46]' },
  { text: 'text-[#7E22CE]', clipBg: 'bg-[#E9D5FF]', clipBorder: 'border-[#C084FC]', barA: 'bg-[#9333EA]', barB: 'bg-[#A855F7]', badgeBg: 'bg-[#E9D5FF] border-[#A855F7] text-[#6B21A8]' },
  { text: 'text-[#0369A1]', clipBg: 'bg-[#BAE6FD]', clipBorder: 'border-[#38BDF8]', barA: 'bg-[#0284C7]', barB: 'bg-[#0EA5E9]', badgeBg: 'bg-[#E0F2FE] border-[#38BDF8] text-[#075985]' },
  { text: 'text-[#B45309]', clipBg: 'bg-[#FDE68A]', clipBorder: 'border-[#F59E0B]', barA: 'bg-[#D97706]', barB: 'bg-[#F59E0B]', badgeBg: 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]' },
  { text: 'text-[#BE185D]', clipBg: 'bg-[#FBCFE8]', clipBorder: 'border-[#F472B6]', barA: 'bg-[#DB2777]', barB: 'bg-[#EC4899]', badgeBg: 'bg-[#FCE7F3] border-[#F472B6] text-[#9D174D]' },
  { text: 'text-[#0F766E]', clipBg: 'bg-[#99F6E4]', clipBorder: 'border-[#2DD4BF]', barA: 'bg-[#0D9488]', barB: 'bg-[#14B8A6]', badgeBg: 'bg-[#CCFBF1] border-[#2DD4BF] text-[#115E59]' },
  { text: 'text-[#4338CA]', clipBg: 'bg-[#C7D2FE]', clipBorder: 'border-[#818CF8]', barA: 'bg-[#4F46E5]', barB: 'bg-[#6366F1]', badgeBg: 'bg-[#E0E7FF] border-[#818CF8] text-[#3730A3]' },
] as const;
function getAudioSlotStyle(slotIdx: number) {
  return AUDIO_SLOT_STYLES[slotIdx % AUDIO_SLOT_STYLES.length];
}

const VALID_LAYAR_ASPECT_RATIOS: LayarAspectRatio[] = [
  '16:9',
  '9:16',
  '4:5',
  '1:1',
  '4:3',
  '21:9',
];

function isValidLayarAspectRatio(val: unknown): val is LayarAspectRatio {
  return typeof val === 'string' && (VALID_LAYAR_ASPECT_RATIOS as string[]).includes(val);
}

type SubDrawerMode =
  | null
  | 'diahan'
  | 'audio'
  | 'bising'
  | 'fps'
  | 'animasi'
  | 'peralihan'
  | 'topeng'
  | 'kesan'
  | 'nisbah'
  | 'transkrip'
  | 'latar'
  | 'templat'
  | 'potong'
  | 'susunan'
  | 'teks'
  | 'sarikata'
  | 'penapis'
  | 'laras'
  | 'pelekat'
  | 'slot-picker'
  | 'cutout'
  | 'rakam'
  | 'sains'
  | 'hijau'
  | 'stabil'
  | 'kabur'
  | 'hapuslatar'
  | 'kuatkan'
  | 'optik';

type ParamStripMode =
  | 'kelegapan'
  | 'potong'
  | 'diahan'
  | 'audio'
  | 'bising'
  | 'kuatkan'
  | 'laras'
  | 'latar';

interface LayarSlottedLayer extends LayarPhotoLayer {
  slotIndex: LayarLayerSlotIndex; // 0 = L01 (back), 9 = L10 (front)
  textArtPresetId?: string;
  textStyle?: LayarTextStyleConfig;
  textAnimation?: LayarTextAnimationConfig;
  volume?: number;
  muted?: boolean;
  speed?: number;
  reversed?: boolean;
  noiseReduction?: number;
  volumeBoostPct?: number; // 100..300 (%) audio boost gain
  adjustments?: LayarColorAdjustments;
  bgColor?: string;
  bgBlurPx?: number;
  visualEffect?: LayarVisualEffectId;
  visualEffectIntensityPct?: number;
  chromaKey?: LayarChromaKeyConfig;
  bgRemoval?: LayarBgRemovalConfig;
  speedRampPreset?: LayarSpeedRampPreset;
  cutout?: {
    maskDataUrl: string;
    dataUrl?: string;
    width?: number;
    height?: number;
  };
  animDurationSec?: number;
  transitionOut?: LayarTransitionConfig;
  mask?: LayarMaskConfig;
  freezeMeta?: {
    mode: 'split' | 'outro' | 'start';
    partAId?: string;
    partBId?: string;
    duration: number;
    origEndTime?: number;
    origTransitionOut?: LayarTransitionConfig;
  };
  cacheCanvas?: HTMLCanvasElement;
  isStartingPlay?: boolean;
  lastDrawnVideoTime?: number;
}

interface LayarBaseClip {
  id: string;
  src: string | null;
  mediaBlobKey?: string;
  mediaType?: LayarMediaType;
  thumbnailSrc?: string;
  videoDuration?: number;
  mediaOffset?: number;
  color: string;
  name: string;
  startTime: number;
  endTime: number;
  volume?: number;
  muted?: boolean;
  speed?: number;
  reversed?: boolean;
  noiseReduction?: number;
  volumeBoostPct?: number; // 100..300 (%) audio boost gain
  adjustments?: LayarColorAdjustments;
  animations?: LayarAnimationType[];
  animDurationSec?: number;
  transitionOut?: LayarTransitionConfig;
  mask?: LayarMaskConfig;
  crop?: LayarCropRect;
  visualEffect?: LayarVisualEffectId;
  visualEffectIntensityPct?: number;
  bgBlurPx?: number;
  chromaKey?: LayarChromaKeyConfig;
  bgRemoval?: LayarBgRemovalConfig;
  speedRampPreset?: LayarSpeedRampPreset;
  cutout?: {
    maskDataUrl: string;
    dataUrl?: string;
    width?: number;
    height?: number;
  };
  rotation?: number;
  stabilizeLevel?: LayarStabilizeLevel;
  opticalFlow?: LayarOpticalFlowValue;
  deblurAmount?: number; // 0..100 (%)
  blendAmount?: number; // 0..100 (%, default 100)
  timesCount?: LayarMotionBlurTimes; // 1 | 2 | 3 | 4 | 6 | 8 (default 1)
  motionBlur?: LayarMotionBlurConfig;
  kaburConfig?: LayarKaburConfig;
  isFreezeFrame?: boolean;
  freeze?: boolean;
  freezeMeta?: {
    mode: 'split' | 'outro' | 'start';
    partAId?: string;
    partBId?: string;
    duration: number;
    origEndTime?: number;
    origTransitionOut?: LayarTransitionConfig;
  };
  cacheCanvas?: HTMLCanvasElement;
  isStartingPlay?: boolean;
  lastDrawnVideoTime?: number;
}

interface LayarHistorySnapshot {
  layers: LayarSlottedLayer[];
  baseClips: LayarBaseClip[];
  audioTracks: LayarAudioTrack[];
  filterId: LayarFilterId;
  adjustments: LayarColorAdjustments;
  subtitles: LayarSubtitleCue[];
  hijauConfig: LayarHijauConfig;
}

type CanvasDragMode =
  | { type: 'none' }
  | {
      type: 'move';
      layerId: string;
      startX: number;
      startY: number;
      origLayerX: number;
      origLayerY: number;
    }
  | {
      type: 'resize';
      layerId: string;
      startDist: number;
      origScale: number;
      centerX: number;
      centerY: number;
    }
  | {
      type: 'rotate';
      layerId: string;
      centerX: number;
      centerY: number;
      startAngle: number;
      origRotation: number;
    }
  | {
      type: 'crop-handle';
      layerId: string;
      handle: 'tl' | 'tr' | 'bl' | 'br';
      startX: number;
      startY: number;
      origCrop: { x: number; y: number; w: number; h: number };
    };

const CLIP_LONG_PRESS_MS = 1100;
const CLIP_HOLD_CANCEL_PX = 10;
const MAGNETIC_SNAP_THRESHOLD_SEC = 0.15;

type TimelineTrackTarget =
  | { kind: 'layer'; slotIndex: LayarLayerSlotIndex }
  | { kind: 'base' }
  | { kind: 'audio'; slotIndex: LayarAudioSlotIndex };

interface ActiveClipDragState {
  clipId: string;
  sourceKind: 'photo' | 'base' | 'audio';
  sourceTrackKey: string;
  targetTrack: TimelineTrackTarget;
  targetTrackKey: string;
  origStartTime: number;
  origEndTime: number;
  duration: number;
  currentStartTime: number;
  currentEndTime: number;
  snappedTime: number | null;
  snappedLabel: string | null;
  clipLabel: string;
  thumbnailSrc?: string;
  mediaType?: LayarMediaType;
  layerKind?: 'photo' | 'video' | 'ppt' | 'text' | 'sticker';
  color?: string;
  isAudioGreen?: boolean;
  waveformPeaks?: number[];
}

function timelineTrackTargetToKey(target: TimelineTrackTarget): string {
  if (target.kind === 'base') return 'base';
  if (target.kind === 'layer') return `slot-${target.slotIndex}`;
  return `audio-${target.slotIndex}`;
}

function parseTimelineTrackDropKey(key: string): TimelineTrackTarget | null {
  if (key === 'base') return { kind: 'base' };
  const layerIdx = parseLayerTrackSlot(key);
  if (layerIdx !== null) return { kind: 'layer', slotIndex: layerIdx };
  const audioIdx = parseAudioTrackSlot(key);
  if (audioIdx !== null) return { kind: 'audio', slotIndex: audioIdx };
  return null;
}

function formatTrackShortLabel(target: TimelineTrackTarget): string {
  if (target.kind === 'base') return 'Vid';
  if (target.kind === 'layer') return formatLayerSlotLabel(target.slotIndex);
  return formatAudioSlotLabel(target.slotIndex);
}

function resolveNonOverlappingStartTime(
  desiredStart: number,
  duration: number,
  otherIntervals: Array<{ start: number; end: number }>
): { start: number; adjusted: boolean; dockedEdge: number | null } {
  const safeDuration = Math.max(0.1, duration);
  const clampedDesired = Math.max(0, desiredStart);
  const EPS = 0.005;

  const hasOverlap = (candidateStart: number): boolean => {
    const candEnd = candidateStart + safeDuration;
    for (const iv of otherIntervals) {
      if (candidateStart < iv.end - EPS && candEnd > iv.start + EPS) {
        return true;
      }
    }
    return false;
  };

  if (!hasOverlap(clampedDesired)) {
    return { start: clampedDesired, adjusted: false, dockedEdge: null };
  }

  let maxEnd = 0;
  const candidateStarts: Array<{ start: number; edge: number }> = [{ start: 0, edge: 0 }];
  for (const iv of otherIntervals) {
    if (iv.end > maxEnd) maxEnd = iv.end;
    candidateStarts.push({ start: Math.max(0, iv.end), edge: iv.end });
    const beforeStart = iv.start - safeDuration;
    if (beforeStart >= -EPS) {
      candidateStarts.push({ start: Math.max(0, beforeStart), edge: iv.start });
    }
  }
  candidateStarts.push({ start: maxEnd, edge: maxEnd });

  let best: { start: number; edge: number; dist: number } | null = null;
  for (const cand of candidateStarts) {
    if (hasOverlap(cand.start)) continue;
    const dist = Math.abs(cand.start - clampedDesired);
    if (!best || dist < best.dist) {
      best = { start: cand.start, edge: cand.edge, dist };
    }
  }

  if (best) {
    return { start: best.start, adjusted: true, dockedEdge: best.edge };
  }
  return { start: maxEnd, adjusted: true, dockedEdge: maxEnd };
}

function createSolidColorBackdropDataUrl(hexColor: string): string {
  const safeHex = /^#[0-9a-fA-F]{3,8}$/.test(hexColor) ? hexColor : '#0F172A';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="${safeHex}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const LayarModule: React.FC<LayarModuleProps> = ({
  onSelectModule,
  savedWorks,
  onSaveWork,
  onDeleteWork,
  activeLayarProjectId = null,
  projectsSignal = 0,
  saveProjectSignal = 0,
  shareSignal = 0,
  resolutionSignal = 0,
  exportSignal = 0,
  exportFormat = 'webm',
  settingsSignal = 0,
  onExportStateChange,
  initialLayarTemplateId = null,
  onClearInitialLayarTemplate,
  launchMode = 'recent',
  initialDeviceFile = null,
  initialDeviceFiles = null,
  onClearInitialDeviceFile,
  onClearInitialDeviceFiles,
  onHasUploadedMediaChange,
  registerFlushSave,
  onOpenLaciVideoDrafts,
  alwaysOnDisplayEnabled = true,
  onToggleAlwaysOnDisplay,
  onDeviceFolderGranted,
}) => {

  // Project & Canvas Settings (Isolated per unique projectId)
  const [projectId, setProjectId] = useState<string>(
    () => activeLayarProjectId || getActiveLayarProjectId() || 'layar-proj-default'
  );
  const projectIdRef = useRef<string>(projectId);
  projectIdRef.current = projectId;
  const [projectTitle, setProjectTitle] = useState<string>('Keynote & Reels Studio');
  const [aspectRatio, setAspectRatio] = useState<LayarAspectRatio>('16:9');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [targetFps, setTargetFps] = useState<LayarFpsValue>(60);
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState<boolean>(false);
  const [savedProjectsList, setSavedProjectsList] = useState<LayarProjectIndexItem[]>([]);
  const [lastAutoSavedTimeStr, setLastAutoSavedTimeStr] = useState<string>('');
  const [storageReport, setStorageReport] = useState<PejabatStorageUsageReport | null>(null);
  const projectImportInputRef = useRef<HTMLInputElement | null>(null);
  const isDeviceLaunchBoot =
    launchMode === 'device' &&
    ((initialDeviceFiles && initialDeviceFiles.length > 0) || Boolean(initialDeviceFile));
  const [baseClips, setBaseClips] = useState<LayarBaseClip[]>(() =>
    isDeviceLaunchBoot
      ? []
      : [
          {
            id: 'base-clip-1',
            src: getBuiltInSampleAssets()[0]?.dataUrl || null,
            color: '#1E293B',
            name: 'Video Utama',
            startTime: 0,
            endTime: TIMELINE_DURATION_SEC,
          },
        ]
  );
  const [selectedBaseClipId, setSelectedBaseClipId] = useState<string | null>(() =>
    isDeviceLaunchBoot ? null : 'base-clip-1'
  );
  const [selectedAudioClipId, setSelectedAudioClipId] = useState<string | null>(null);
  const [filterId, setFilterId] = useState<LayarFilterId>('normal');
  const [adjustments, setAdjustments] = useState<LayarColorAdjustments>(
    DEFAULT_COLOR_ADJUSTMENTS
  );
  const [audioLibFilter, setAudioLibFilter] = useState<'semua' | 'bgm' | 'sfx'>('semua');
  const [audioTargetSlot, setAudioTargetSlot] = useState<LayarAudioSlotIndex>(0);
  const [previewingAudioId, setPreviewingAudioId] = useState<LayarAudioPresetId | null>(null);

  // Playback & Export State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playhead, setPlayhead] = useState<number>(() => (isDeviceLaunchBoot ? 0 : 3));
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportFormatChoice, setExportFormatChoice] = useState<'webm' | 'mp4' | 'gif'>('webm');
  const [exportSettings, setExportSettings] = useState<LayarExportSettings>(
    DEFAULT_LAYAR_EXPORT_SETTINGS
  );
  const [isResolusiModalOpen, setIsResolusiModalOpen] = useState<boolean>(false);
  const [exportMimeLabel, setExportMimeLabel] = useState<string>('video/webm');
  const [exportFrameLabel, setExportFrameLabel] = useState<string>('');
  const [exportActiveFps, setExportActiveFps] = useState<number>(30);
  const [notice, setNotice] = useState<string | null>(null);
  const [isProcessingBg, setIsProcessingBg] = useState<boolean>(false);
  const [isCropMode, setIsCropMode] = useState<boolean>(false);
  const [layarCutOutState, setLayarCutOutState] = useState<{
    targetKind: 'layer' | 'base';
    targetId: string;
    targetLabel: string;
    sourceDataUrl: string;
    isVideo?: boolean;
    initialMaskDataUrl?: string;
  } | null>(null);
  const [layarCropState, setLayarCropState] = useState<{
    targetKind: 'layer' | 'base';
    targetId: string;
    targetLabel: string;
    sourceDataUrl: string;
    isVideo: boolean;
    initialCrop?: { x: number; y: number; w: number; h: number };
  } | null>(null);
  const [layarResizeState, setLayarResizeState] = useState<{
    targetKind: 'layer' | 'canvas';
    targetId: string;
    targetLabel: string;
    width: number;
    height: number;
    baseWidth: number;
    baseScale: number;
    isVideo: boolean;
  } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // UI Navigation State (click active button again to release highlight & hide all menus/sliders)
  const [activeBottomTab, setActiveBottomTab] = useState<PrimaryBottomTab | null>(null);
  const [isSuntingOverlayOpen, setIsSuntingOverlayOpen] = useState<boolean>(false);
  const [isSecondarySuntingOpen, setIsSecondarySuntingOpen] = useState<boolean>(false);
  const [isSecondarySuaraOpen, setIsSecondarySuaraOpen] = useState<boolean>(false);
  const [isSecondaryKesanOpen, setIsSecondaryKesanOpen] = useState<boolean>(false);
  const [isTandaMenuOpen, setIsTandaMenuOpen] = useState<boolean>(false);
  const [activeSuntingTool, setActiveSuntingTool] = useState<string | null>(null);
  const [activeSuaraTool, setActiveSuaraTool] = useState<string | null>(null);
  const [activeKesanTool, setActiveKesanTool] = useState<string | null>(null);
  const [clipboardLayer, setClipboardLayer] = useState<LayarSlottedLayer | null>(null);
  const [subDrawer, setSubDrawer] = useState<SubDrawerMode>(null);
  const [paramMode, setParamMode] = useState<ParamStripMode | null>(null);
  const [animasiCategory, setAnimasiCategory] = useState<LayarAnimationCategory>('masuk');
  const [selectedTransitionClipAId, setSelectedTransitionClipAId] = useState<string | null>(null);
  const [selectedTransitionTrack, setSelectedTransitionTrack] = useState<
    { kind: 'base' } | { kind: 'slot'; slotIndex: LayarLayerSlotIndex }
  >({ kind: 'base' });
  const transitionScratchARef = useRef<HTMLCanvasElement | null>(null);
  const transitionScratchBRef = useRef<HTMLCanvasElement | null>(null);
  const maskAlphaScratchRef = useRef<HTMLCanvasElement | null>(null);
  const maskContentScratchRef = useRef<HTMLCanvasElement | null>(null);
  const [maskAngleBadge, setMaskAngleBadge] = useState<string | null>(null);
  const [maskFeatherBadge, setMaskFeatherBadge] = useState<string | null>(null);
  const [maskScaleBadge, setMaskScaleBadge] = useState<string | null>(null);
  const maskOverlayRef = useRef<HTMLDivElement | null>(null);
  const maskPointersRef = useRef<Map<number, { clientX: number; clientY: number }>>(new Map());
  const maskRafRef = useRef<number | null>(null);
  const maskPendingUpdateRef = useRef<{
    targetKind: 'layer' | 'base';
    targetId: string;
    mask: LayarMaskConfig;
  } | null>(null);
  const maskDragRef = useRef<{
    active: boolean;
    mode:
      | 'move'
      | 'rotate'
      | 'resize-right'
      | 'resize-bottom'
      | 'resize-corner'
      | 'feather'
      | 'pinch';
    startClientX: number;
    startClientY: number;
    startMask: LayarMaskConfig;
    latestMask: LayarMaskConfig;
    startAngleDeg: number;
    startDist: number;
    startMidX: number;
    startMidY: number;
    targetKind: 'layer' | 'base';
    targetId: string;
    undoCaptured: boolean;
  } | null>(null);
  const [kesanCategory, setKesanCategory] = useState<LayarVisualEffectCategory>('Basic');
  const [latarTab, setLatarTab] = useState<'kabur' | 'warna' | 'gradien' | 'corak' | 'imej'>('warna');
  const [pelekatCategory, setPelekatCategory] = useState<'semua' | 'creator' | 'emoji'>('semua');
  const [hijauConfig, setHijauConfig] = useState<LayarHijauConfig>(DEFAULT_HIJAU_CONFIG);
  const hijauConfigRef = useRef<LayarHijauConfig>(hijauConfig);
  hijauConfigRef.current = hijauConfig;
  const chromaBaseScratchRef = useRef<ChromaScratchBuffer | null>(null);
  const chromaLayerScratchRef = useRef<ChromaScratchBuffer | null>(null);
  const cutoutMaskImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const cutoutBaseScratchRef = useRef<HTMLCanvasElement | null>(null);
  const cutoutLayerScratchRef = useRef<HTMLCanvasElement | null>(null);
  const stabilDeblurEngineRef = useRef<LayarStabilDeblurEngine | null>(null);
  const getStabilDeblurEngine = useCallback((): LayarStabilDeblurEngine => {
    if (!stabilDeblurEngineRef.current) {
      stabilDeblurEngineRef.current = createLayarStabilDeblurEngine();
    }
    return stabilDeblurEngineRef.current;
  }, []);
  const kaburEngineRef = useRef<LayarKaburEngine | null>(null);
  const getKaburEngine = useCallback((): LayarKaburEngine => {
    if (!kaburEngineRef.current) {
      kaburEngineRef.current = createLayarKaburEngine();
    }
    return kaburEngineRef.current;
  }, []);
  const [kaburPanelTab, setKaburPanelTab] = useState<LayarKaburMode>('deblur');
  const [isKaburTimesMenuOpen, setIsKaburTimesMenuOpen] = useState<boolean>(false);
  // Dedicated per-clip local Undo stack strictly for Kabur panel (independent from top toolbar Undo)
  const kaburLocalHistoryRef = useRef<Map<string, LayarKaburConfig[]>>(new Map());
  const [, setKaburLocalHistoryTick] = useState<number>(0);
  const [bgModelState, setBgModelState] = useState<LayarBgModelState>({
    status: 'idle',
    message: '',
    cached: false,
  });
  useEffect(() => subscribeBgModelState(setBgModelState), []);
  const bgRemovalRerenderRef = useRef<(() => void) | null>(null);
  const hijauBgImageRef = useRef<HTMLImageElement | null>(null);
  const hijauBgVideoRef = useRef<HTMLVideoElement | null>(null);
  const hijauBgVideoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hijauImageInputRef = useRef<HTMLInputElement | null>(null);
  const hijauMovieInputRef = useRef<HTMLInputElement | null>(null);
  const [timelineViewportWidth, setTimelineViewportWidth] = useState<number>(685);
  const leftSidebarRef = useRef<HTMLDivElement | null>(null);
  const syncingVerticalScrollRef = useRef<'left' | 'right' | null>(null);
  const activeScrubCleanupRef = useRef<(() => void) | null>(null);
  const [pixelsPerSecond, setPixelsPerSecond] = useState<number>(40);
  const pixelsPerSecondRef = useRef<number>(40);
  pixelsPerSecondRef.current = pixelsPerSecond;
  const hasInitializedPpsRef = useRef<boolean>(false);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const timelinePinchRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    midX: number;
    contentRatio: number;
  }>({
    active: false,
    startDist: 0,
    startZoom: 40,
    midX: 0,
    contentRatio: 0.5,
  });
  const [trimPreviewTooltip, setTrimPreviewTooltip] = useState<string | null>(null);
  const [activeClipDrag, setActiveClipDrag] = useState<ActiveClipDragState | null>(null);
  const [pendingHoldClipId, setPendingHoldClipId] = useState<string | null>(null);
  const isClipDraggingRef = useRef<boolean>(false);
  const suppressClipClickUntilRef = useRef<number>(0);
  const activeClipDragCleanupRef = useRef<(() => void) | null>(null);
  const [targetSlotForAdd, setTargetSlotForAdd] = useState<LayarLayerSlotIndex | 'base' | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isFolderBrowserOpen, setIsFolderBrowserOpen] = useState<boolean>(false);
  const [connectedFolderInfo, setConnectedFolderInfo] = useState<ConnectedDeviceFolderInfo | null>(
    () => getConnectedFolderInfo()
  );
  useAlwaysOnDisplay({ enabled: alwaysOnDisplayEnabled, highPriority: true });
  useEffect(() => {
    return subscribeDeviceFolderChange(() => {
      setConnectedFolderInfo(getConnectedFolderInfo());
    });
  }, []);
  const [isTitleModalOpen, setIsTitleModalOpen] = useState<boolean>(false);
  const [isTextArtModalOpen, setIsTextArtModalOpen] = useState<boolean>(false);
  const [editingTextArtLayerId, setEditingTextArtLayerId] = useState<string | null>(null);
  const [isAnimasiModalOpen, setIsAnimasiModalOpen] = useState<boolean>(false);
  const [isLayarInsertModalOpen, setIsLayarInsertModalOpen] = useState<boolean>(false);
  const liveTextArtRenderRef = useRef<HTMLDivElement | null>(null);

  // Voice Recording State (Rakam Suara Sendiri)
  const [voiceRecordState, setVoiceRecordState] = useState<'idle' | 'recording' | 'paused' | 'stopped'>('idle');
  const [voiceRecordDuration, setVoiceRecordDuration] = useState<number>(0);
  const [voiceRecordAudioUrl, setVoiceRecordAudioUrl] = useState<string | null>(null);
  const [, setVoiceRecordAudioBlob] = useState<Blob | null>(null);
  const [voiceRecordTargetSlot, setVoiceRecordTargetSlot] = useState<LayarAudioSlotIndex>(1);

  const voiceRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceStreamRef = useRef<MediaStream | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<number | null>(null);

  // Per-Track Mute & Volume State for L05..L01 and Vid (matches Aud01 & Aud02)
  const [trackAudioMap, setTrackAudioMap] = useState<
    Record<string, { volume: number; muted: boolean }>
  >({
    'slot-0': { volume: 0.85, muted: false },
    'slot-1': { volume: 0.85, muted: false },
    'slot-2': { volume: 0.85, muted: false },
    'slot-3': { volume: 0.85, muted: false },
    'slot-4': { volume: 0.85, muted: false },
    base: { volume: 0.9, muted: false },
  });
  const trackAudioMapRef = useRef(trackAudioMap);
  trackAudioMapRef.current = trackAudioMap;

  // Video Preview Pinch-to-Zoom State
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [previewPan, setPreviewPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const previewZoomRef = useRef<number>(1);
  const previewPanRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchGestureRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    startMidX: number;
    startMidY: number;
    startPanX: number;
    startPanY: number;
  }>({
    active: false,
    startDist: 0,
    startZoom: 1,
    startMidX: 0,
    startMidY: 0,
    startPanX: 0,
    startPanY: 0,
  });

  // Text & Subtitle Creator State
  const [textDraft, setTextDraft] = useState<string>('DANCING IN THE SUNSET');
  const [textStyleChoice, setTextStyleChoice] = useState<'bold-gold' | 'indigo-badge' | 'clean-white'>('bold-gold');
  const [subtitleInput, setSubtitleInput] = useState<string>('Selamat datang ke pembentangan rasmi 2026');
  const [subtitles, setSubtitles] = useState<LayarSubtitleCue[]>([
    { id: 'sub-1', text: 'Pembentangan & Studio Video Layar', startTime: 0.5, endTime: 7.5 },
  ]);

  // 5 Photo / Overlay Layers (Lapisan 01 .. Lapisan 05) - Empty by default (auto-hide)
  const [layers, setLayers] = useState<LayarSlottedLayer[]>([]);

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [selectedTimelineTrack, setSelectedTimelineTrack] = useState<string>('base');

  // Undo / Redo Stacks
  const [historyPast, setHistoryPast] = useState<LayarHistorySnapshot[]>([]);
  const [historyFuture, setHistoryFuture] = useState<LayarHistorySnapshot[]>([]);

  // 2 Simultaneous Audio Track Lanes (only Aud01 shown by default; Aud02 dynamically reveals when audio added)
  const [audioTracks, setAudioTracks] = useState<LayarAudioTrack[]>([
    {
      id: 'audio-track-1',
      slotIndex: 0,
      name: 'Corp Beat',
      sourceLabel: 'Built-in Loop · 120 BPM',
      volume: 0.75,
      muted: false,
      trimStart: 0,
      trimEnd: TIMELINE_DURATION_SEC,
      duration: TIMELINE_DURATION_SEC,
      waveformPeaks: Array.from({ length: 64 }, (_, i) => 0.35 + 0.55 * Math.abs(Math.sin(i * 0.45))),
      buffer: null,
      bufferOffset: 0,
      synthPresetId: 'corporate-beat',
    },
  ]);

  // Refs for Canvas, Per-Layer Frame Cache, Off-screen Video Pool, Image Cache, AudioContext, MediaRecorder & Dragging
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const videoCacheRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const videoFrameBufferRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const videoLastCapturedTimeRef = useRef<Map<string, number>>(new Map());
  const videoLastBufferTsRef = useRef<Map<string, number>>(new Map());
  const videoLastSeekTsRef = useRef<Map<string, number>>(new Map());
  const videoStartingPlayRef = useRef<Map<string, boolean>>(new Map());
  const videoActiveRangeRef = useRef<Map<string, boolean>>(new Map());
  const videoPlayBlockedRef = useRef<Map<string, boolean>>(new Map());
  const reverseCacheRef = useRef<LayarReverseFrameCacheManager | null>(null);
  const getReverseCacheManager = useCallback(() => {
    if (!reverseCacheRef.current) {
      reverseCacheRef.current = new LayarReverseFrameCacheManager();
    }
    return reverseCacheRef.current;
  }, []);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeAudioNodesRef = useRef<
    Array<{
      trackId: string;
      source: AudioBufferSourceNode;
      gain: GainNode;
      nrChain: LiveNoiseReductionChain;
      limiter: DynamicsCompressorNode;
    }>
  >([]);
  const videoAudioPipelineRef = useRef<
    Map<
      HTMLVideoElement,
      {
        ctx: AudioContext;
        mediaSource: MediaElementAudioSourceNode;
        nrChain: LiveNoiseReductionChain;
        gain: GainNode;
        limiter: DynamicsCompressorNode;
      }
    >
  >(new Map());
  const playheadRef = useRef<number>(playhead);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const isExportingRef = useRef<boolean>(isExporting);
  const layersRef = useRef<LayarSlottedLayer[]>(layers);
  const baseClipsRef = useRef<LayarBaseClip[]>(baseClips);
  const filterIdRef = useRef<LayarFilterId>(filterId);
  const adjustmentsRef = useRef<LayarColorAdjustments>(adjustments);
  const subtitlesRef = useRef<LayarSubtitleCue[]>(subtitles);
  const selectedLayerIdRef = useRef<string | null>(selectedLayerId);
  const isCropModeRef = useRef<boolean>(isCropMode);
  const speedRef = useRef<number>(playbackSpeed);
  const targetFpsRef = useRef<LayarFpsValue>(targetFps);
  const audioTracksRef = useRef<LayarAudioTrack[]>(audioTracks);
  const totalProjectDuration = useMemo(() => {
    const allEnds = [
      ...baseClips.map((b) => (Number.isFinite(b.endTime) ? b.endTime : 0)),
      ...layers.map((l) => (Number.isFinite(l.endTime) ? l.endTime : 0)),
      ...audioTracks.map((a) => (Number.isFinite(a.trimEnd) ? a.trimEnd : 0)),
      ...subtitles.map((s) => (Number.isFinite(s.endTime) ? s.endTime : 0)),
    ];
    const maxEnd = allEnds.length > 0 ? Math.max(...allEnds) : 0;
    return Math.max(TIMELINE_DURATION_SEC, Number(maxEnd.toFixed(2)));
  }, [baseClips, layers, audioTracks, subtitles]);
  const totalProjectDurationRef = useRef<number>(totalProjectDuration);
  totalProjectDurationRef.current = totalProjectDuration;

  const dragModeRef = useRef<CanvasDragMode>({ type: 'none' });
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const exportAbortRef = useRef<boolean>(false);
  const deterministicExportRef = useRef<boolean>(false);

  const photoUploadInputRef = useRef<HTMLInputElement | null>(null);
  const baseUploadInputRef = useRef<HTMLInputElement | null>(null);
  const audioUploadDynamicRef = useRef<HTMLInputElement | null>(null);
  const audioUploadTargetSlotRef = useRef<LayarAudioSlotIndex>(0);
  const triggerAudioUploadForSlot = (slotIdx: LayarAudioSlotIndex) => {
    audioUploadTargetSlotRef.current = slotIdx;
    audioUploadDynamicRef.current?.click();
  };
  const timelineTracksRef = useRef<HTMLDivElement | null>(null);
  const isUserScrollingTimelineRef = useRef<boolean>(false);
  const userScrollIdleTimerRef = useRef<number | null>(null);
  const expectedScrollLeftRef = useRef<number>(0);
  const lastObservedScrollLeftRef = useRef<number>(0);
  const suppressScrollScrubUntilRef = useRef<number>(0);
  const suppressLaneClickAfterScrollRef = useRef<number>(0);
  const halfViewportWRef = useRef<number>(342);
  const hasSyncedInitialCenterScrollRef = useRef<boolean>(false);

  const scrollTimelineToTime = useCallback((timeSec: number, ppsOverride?: number) => {
    const container = timelineContainerRef.current;
    if (!container) return;
    const pps = Math.max(0.0001, ppsOverride ?? pixelsPerSecondRef.current);
    const maxByDur = Math.max(0, totalProjectDurationRef.current * pps);
    const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
    const targetLeft = Math.max(
      0,
      Math.min(maxByDur, maxScrollLeft > 0 ? maxScrollLeft : maxByDur, timeSec * pps)
    );
    expectedScrollLeftRef.current = targetLeft;
    lastObservedScrollLeftRef.current = targetLeft;
    suppressScrollScrubUntilRef.current = performance.now() + 140;
    container.scrollLeft = targetLeft;
  }, []);
  const bottomBarRef = useRef<HTMLDivElement | null>(null);
  const bottomBarDragRef = useRef<{
    active: boolean;
    startX: number;
    scrollLeft: number;
    dragged: boolean;
  }>({ active: false, startX: 0, scrollLeft: 0, dragged: false });
  const suntingBarRef = useRef<HTMLDivElement | null>(null);
  const suntingBarDragRef = useRef<{
    active: boolean;
    startX: number;
    scrollLeft: number;
    dragged: boolean;
  }>({ active: false, startX: 0, scrollLeft: 0, dragged: false });
  const suaraBarRef = useRef<HTMLDivElement | null>(null);
  const suaraBarDragRef = useRef<{
    active: boolean;
    startX: number;
    scrollLeft: number;
    dragged: boolean;
  }>({ active: false, startX: 0, scrollLeft: 0, dragged: false });
  const kesanBarRef = useRef<HTMLDivElement | null>(null);
  const kesanBarDragRef = useRef<{
    active: boolean;
    startX: number;
    scrollLeft: number;
    dragged: boolean;
  }>({ active: false, startX: 0, scrollLeft: 0, dragged: false });

  useEffect(() => {
    playheadRef.current = playhead;
    isPlayingRef.current = isPlaying;
    isExportingRef.current = isExporting;
    layersRef.current = layers;
    baseClipsRef.current = baseClips;
    filterIdRef.current = filterId;
    adjustmentsRef.current = adjustments;
    subtitlesRef.current = subtitles;
    selectedLayerIdRef.current = selectedLayerId;
    isCropModeRef.current = isCropMode;
    speedRef.current = playbackSpeed;
    targetFpsRef.current = targetFps;
    audioTracksRef.current = audioTracks;
    previewZoomRef.current = previewZoom;
    previewPanRef.current = previewPan;
    totalProjectDurationRef.current = totalProjectDuration;
  });

  const onExportStateChangeRef = useRef(onExportStateChange);
  onExportStateChangeRef.current = onExportStateChange;

  useEffect(() => {
    onExportStateChangeRef.current?.(isExporting, exportProgress);
  }, [isExporting, exportProgress]);

  const showToast = useCallback((msg: string) => setNotice(msg), []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [notice]);

  // History Helper
  const pushUndoSnapshot = useCallback(() => {
    const snap: LayarHistorySnapshot = {
      layers: layersRef.current.map((l) => ({
        ...l,
        crop: { ...l.crop },
        animations: [...l.animations],
        ...(l.transitionOut ? { transitionOut: { ...l.transitionOut } } : {}),
        ...(l.mask ? { mask: { ...l.mask } } : {}),
        ...(l.motionBlur ? { motionBlur: { ...l.motionBlur } } : {}),
        ...(l.kaburConfig ? { kaburConfig: cloneKaburConfig(l.kaburConfig) } : {}),
        ...(l.textStyle ? { textStyle: cloneTextStyle(l.textStyle) } : {}),
        ...(l.textAnimation ? { textAnimation: cloneTextAnimation(l.textAnimation) } : {}),
      })),
      baseClips: baseClipsRef.current.map((b) => ({
        ...b,
        ...(b.animations ? { animations: [...b.animations] } : {}),
        ...(b.transitionOut ? { transitionOut: { ...b.transitionOut } } : {}),
        ...(b.mask ? { mask: { ...b.mask } } : {}),
        ...(b.motionBlur ? { motionBlur: { ...b.motionBlur } } : {}),
        ...(b.kaburConfig ? { kaburConfig: cloneKaburConfig(b.kaburConfig) } : {}),
      })),
      audioTracks: audioTracksRef.current.map((a) => ({ ...a, waveformPeaks: [...a.waveformPeaks] })),
      filterId: filterIdRef.current,
      adjustments: { ...adjustmentsRef.current },
      subtitles: subtitlesRef.current.map((s) => ({ ...s })),
      hijauConfig: { ...hijauConfigRef.current },
    };
    setHistoryPast((prev) => [...prev.slice(-24), snap]);
    setHistoryFuture([]);
  }, []);

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const currentSnap: LayarHistorySnapshot = {
      layers: layers.map((l) => ({
        ...l,
        crop: { ...l.crop },
        animations: [...l.animations],
        ...(l.transitionOut ? { transitionOut: { ...l.transitionOut } } : {}),
        ...(l.mask ? { mask: { ...l.mask } } : {}),
        ...(l.motionBlur ? { motionBlur: { ...l.motionBlur } } : {}),
        ...(l.kaburConfig ? { kaburConfig: cloneKaburConfig(l.kaburConfig) } : {}),
        ...(l.textStyle ? { textStyle: cloneTextStyle(l.textStyle) } : {}),
        ...(l.textAnimation ? { textAnimation: cloneTextAnimation(l.textAnimation) } : {}),
      })),
      baseClips: baseClips.map((b) => ({
        ...b,
        ...(b.animations ? { animations: [...b.animations] } : {}),
        ...(b.transitionOut ? { transitionOut: { ...b.transitionOut } } : {}),
        ...(b.mask ? { mask: { ...b.mask } } : {}),
        ...(b.motionBlur ? { motionBlur: { ...b.motionBlur } } : {}),
        ...(b.kaburConfig ? { kaburConfig: cloneKaburConfig(b.kaburConfig) } : {}),
      })),
      audioTracks: audioTracks.map((a) => ({ ...a, waveformPeaks: [...a.waveformPeaks] })),
      filterId,
      adjustments: { ...adjustments },
      subtitles: subtitles.map((s) => ({ ...s })),
      hijauConfig: { ...hijauConfigRef.current },
    };
    const prev = historyPast[historyPast.length - 1];
    setHistoryPast((p) => p.slice(0, -1));
    setHistoryFuture((f) => [currentSnap, ...f]);
    setLayers(prev.layers);
    setBaseClips(prev.baseClips);
    setAudioTracks(prev.audioTracks);
    setFilterId(prev.filterId);
    setAdjustments(prev.adjustments);
    setSubtitles(prev.subtitles);
    if (prev.hijauConfig) {
      const restoredHijau = { ...DEFAULT_HIJAU_CONFIG, ...prev.hijauConfig };
      setHijauConfig(restoredHijau);
      hijauConfigRef.current = restoredHijau;
    }
    showToast('Tindakan diundur.');
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const currentSnap: LayarHistorySnapshot = {
      layers: layers.map((l) => ({
        ...l,
        crop: { ...l.crop },
        animations: [...l.animations],
        ...(l.transitionOut ? { transitionOut: { ...l.transitionOut } } : {}),
        ...(l.mask ? { mask: { ...l.mask } } : {}),
        ...(l.motionBlur ? { motionBlur: { ...l.motionBlur } } : {}),
        ...(l.kaburConfig ? { kaburConfig: cloneKaburConfig(l.kaburConfig) } : {}),
        ...(l.textStyle ? { textStyle: cloneTextStyle(l.textStyle) } : {}),
        ...(l.textAnimation ? { textAnimation: cloneTextAnimation(l.textAnimation) } : {}),
      })),
      baseClips: baseClips.map((b) => ({
        ...b,
        ...(b.animations ? { animations: [...b.animations] } : {}),
        ...(b.transitionOut ? { transitionOut: { ...b.transitionOut } } : {}),
        ...(b.mask ? { mask: { ...b.mask } } : {}),
        ...(b.motionBlur ? { motionBlur: { ...b.motionBlur } } : {}),
        ...(b.kaburConfig ? { kaburConfig: cloneKaburConfig(b.kaburConfig) } : {}),
      })),
      audioTracks: audioTracks.map((a) => ({ ...a, waveformPeaks: [...a.waveformPeaks] })),
      filterId,
      adjustments: { ...adjustments },
      subtitles: subtitles.map((s) => ({ ...s })),
      hijauConfig: { ...hijauConfigRef.current },
    };
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((p) => [...p, currentSnap]);
    setLayers(next.layers);
    setBaseClips(next.baseClips);
    setAudioTracks(next.audioTracks);
    setFilterId(next.filterId);
    setAdjustments(next.adjustments);
    setSubtitles(next.subtitles);
    if (next.hijauConfig) {
      const restoredHijau = { ...DEFAULT_HIJAU_CONFIG, ...next.hijauConfig };
      setHijauConfig(restoredHijau);
      hijauConfigRef.current = restoredHijau;
    }
    showToast('Tindakan dimajukan.');
  };

  // Pre-generate real OfflineAudioContext buffers on mount
  useEffect(() => {
    try {
      const OfflineCtx =
        window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
          .webkitOfflineAudioContext;
      if (!OfflineCtx) return;
      const offCtx = new OfflineCtx(2, 44100 * TIMELINE_DURATION_SEC, 44100);
      const buf1 = generateSynthAudioBuffer(offCtx, 'corporate-beat', TIMELINE_DURATION_SEC);
      const buf2 = generateSynthAudioBuffer(offCtx, 'voice-chime', TIMELINE_DURATION_SEC);
      const peaks1 = extractWaveformPeaks(buf1, 64);
      const peaks2 = extractWaveformPeaks(buf2, 64);
      setAudioTracks((prev) =>
        prev.map((tr) =>
          tr.slotIndex === 0
            ? { ...tr, buffer: buf1, waveformPeaks: peaks1 }
            : { ...tr, buffer: buf2, waveformPeaks: peaks2 }
        )
      );
    } catch {
      // Fallback if OfflineAudioContext is restricted
    }
  }, []);

  // Rule 4: Unthrottled Video Frame Capture + Per-Layer Offscreen Frame Cache (`layer.cacheCanvas`)
  // Updates `layer.cacheCanvas` ONLY when `readyState >= 2 && !seeking && videoWidth > 0`
  // AND `vid.currentTime !== lastDrawnVideoTime`, preventing redundant GPU texture uploads.
  const captureVideoFrameToBuffer = useCallback(
    (
      clipId: string,
      vid: HTMLVideoElement,
      layerOwner?: { cacheCanvas?: HTMLCanvasElement; lastDrawnVideoTime?: number },
      forceNewFrame?: boolean
    ): HTMLCanvasElement | null => {
      let cacheCanvas = layerOwner?.cacheCanvas || videoFrameBufferRef.current.get(clipId);

      if (
        vid.getAttribute('data-failed') === 'true' ||
        vid.readyState < 2 ||
        vid.seeking ||
        vid.videoWidth <= 0 ||
        vid.videoHeight <= 0
      ) {
        return cacheCanvas || null;
      }

      const lastDrawnTime =
        layerOwner?.lastDrawnVideoTime ?? videoLastCapturedTimeRef.current.get(clipId);
      const vidTime = vid.currentTime;
      if (
        !forceNewFrame &&
        cacheCanvas &&
        lastDrawnTime !== undefined &&
        Math.abs(vidTime - lastDrawnTime) < 0.0001
      ) {
        if (layerOwner) {
          layerOwner.cacheCanvas = cacheCanvas;
          layerOwner.lastDrawnVideoTime = lastDrawnTime;
        }
        return cacheCanvas;
      }

      if (!cacheCanvas) {
        cacheCanvas = document.createElement('canvas');
        videoFrameBufferRef.current.set(clipId, cacheCanvas);
      }
      if (layerOwner && layerOwner.cacheCanvas !== cacheCanvas) {
        layerOwner.cacheCanvas = cacheCanvas;
      }

      if (cacheCanvas.width !== vid.videoWidth || cacheCanvas.height !== vid.videoHeight) {
        cacheCanvas.width = vid.videoWidth;
        cacheCanvas.height = vid.videoHeight;
      }

      const cacheCtx = cacheCanvas.getContext('2d', { alpha: false });
      if (cacheCtx) {
        cacheCtx.imageSmoothingEnabled = true;
        try {
          cacheCtx.drawImage(vid, 0, 0, cacheCanvas.width, cacheCanvas.height);
          videoLastCapturedTimeRef.current.set(clipId, vidTime);
          videoLastBufferTsRef.current.set(clipId, performance.now());
          if (layerOwner) {
            layerOwner.lastDrawnVideoTime = vidTime;
          }
        } catch {
          // Keep existing cached frame intact on transient decode error
        }
      }
      return cacheCanvas;
    },
    []
  );

  // Load/cache HTMLImageElement and hidden preloaded HTMLVideoElement for layers + baseClips
  useEffect(() => {
    const imageUrlsToLoad: string[] = [];
    const activeVideoMap = new Map<
      string,
      { src: string; name: string; thumb?: string; mediaBlobKey?: string }
    >();

    for (const l of layers) {
      if (l.mediaType === 'video' && l.src) {
        const fallbackThumb =
          l.thumbnailSrc || createVideoPlaceholderDataUrl(l.name || 'Klip Video Lapisan');
        activeVideoMap.set(l.id, {
          src: l.src,
          name: l.name,
          thumb: fallbackThumb,
          mediaBlobKey: l.mediaBlobKey,
        });
        imageUrlsToLoad.push(fallbackThumb);
      } else if (l.src) {
        imageUrlsToLoad.push(l.src);
      }
    }

    for (const b of baseClips) {
      if (!b.src) continue;
      if (b.mediaType === 'video') {
        const fallbackThumb =
          b.thumbnailSrc || createVideoPlaceholderDataUrl(b.name || 'Video Utama');
        activeVideoMap.set(b.id, {
          src: b.src,
          name: b.name,
          thumb: fallbackThumb,
          mediaBlobKey: b.mediaBlobKey,
        });
        imageUrlsToLoad.push(fallbackThumb);
      } else {
        imageUrlsToLoad.push(b.src);
      }
    }

    // Cache images & fallback video thumbnails
    imageUrlsToLoad.forEach((srcUrl) => {
      if (!imageCacheRef.current.has(srcUrl)) {
        const img = new Image();
        if (!srcUrl.startsWith('blob:') && !srcUrl.startsWith('data:')) {
          img.crossOrigin = 'anonymous';
        }
        img.onload = () => {
          imageCacheRef.current.set(srcUrl, img);
          renderCanvasFrame(playheadRef.current);
        };
        img.src = srcUrl;
      }
    });

    // Manage hidden preloaded <video> elements per video clip ID (preload="auto", muted, playsInline)
    activeVideoMap.forEach(({ src: srcUrl, name: clipName, thumb, mediaBlobKey }, clipId) => {
      const existing = videoCacheRef.current.get(clipId);
      if (existing && existing.getAttribute('data-src') === srcUrl) {
        return;
      }
      if (existing) {
        try {
          const existingPipe = videoAudioPipelineRef.current.get(existing);
          if (existingPipe) {
            try {
              existingPipe.mediaSource.disconnect();
            } catch {
              // ignore
            }
            existingPipe.nrChain.dispose();
            try {
              existingPipe.gain.disconnect();
            } catch {
              // ignore
            }
            videoAudioPipelineRef.current.delete(existing);
          }
          const cleanupFn = (existing as HTMLVideoElement & { _layarCleanup?: () => void })._layarCleanup;
          if (cleanupFn) cleanupFn();
          existing.pause();
          existing.removeAttribute('src');
          existing.load();
          if (existing.parentNode) existing.parentNode.removeChild(existing);
        } catch {
          // ignore
        }
        videoFrameBufferRef.current.delete(clipId);
        videoLastCapturedTimeRef.current.delete(clipId);
        videoLastSeekTsRef.current.delete(clipId);
        videoStartingPlayRef.current.delete(clipId);
        videoActiveRangeRef.current.delete(clipId);
        videoPlayBlockedRef.current.delete(clipId);
      }

      const vid = document.createElement('video') as HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: () => void) => number;
        cancelVideoFrameCallback?: (id: number) => void;
        _layarCleanup?: () => void;
      };
      vid.preload = 'auto';
      vid.muted = true;
      vid.playsInline = true;
      vid.loop = false;
      if (!srcUrl.startsWith('blob:') && !srcUrl.startsWith('data:')) {
        vid.crossOrigin = 'anonymous';
      }
      vid.setAttribute('data-src', srcUrl);
      vid.setAttribute('data-fallback-thumb', thumb || '');
      vid.style.position = 'fixed';
      vid.style.left = '-9999px';
      vid.style.top = '-9999px';
      vid.style.width = '1px';
      vid.style.height = '1px';
      vid.style.opacity = '0';
      vid.style.pointerEvents = 'none';
      document.body.appendChild(vid);

      let clipVfcId = 0;
      let clipVfcDisposed = false;

      const scheduleClipVfc = () => {
        if (
          clipVfcDisposed ||
          clipVfcId !== 0 ||
          typeof vid.requestVideoFrameCallback !== 'function'
        ) {
          return;
        }
        const onDecodedFrame = () => {
          clipVfcId = 0;
          if (clipVfcDisposed) return;
          if (vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0) {
            captureVideoFrameToBuffer(clipId, vid, undefined, true);
          }
          if (!vid.paused && !vid.ended && typeof vid.requestVideoFrameCallback === 'function') {
            clipVfcId = vid.requestVideoFrameCallback(onDecodedFrame);
          }
        };
        clipVfcId = vid.requestVideoFrameCallback(onDecodedFrame);
      };

      const stopClipVfc = () => {
        if (clipVfcId !== 0 && typeof vid.cancelVideoFrameCallback === 'function') {
          try {
            vid.cancelVideoFrameCallback(clipVfcId);
          } catch {
            // ignore
          }
          clipVfcId = 0;
        }
      };

      const handleVideoReady = () => {
        if (vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0) {
          vid.removeAttribute('data-failed');
          captureVideoFrameToBuffer(clipId, vid, undefined, true);
          const revBase = baseClipsRef.current.find(
            (b) => b.id === clipId && (Boolean(b.reversed) || b.visualEffect === 'pro-reverse-motion')
          );
          const revLayer = layersRef.current.find(
            (l) => l.id === clipId && (Boolean(l.reversed) || l.visualEffect === 'pro-reverse-motion')
          );
          const revClip = revLayer || revBase;
          if (revClip && revClip.src && revClip.endTime > revClip.startTime) {
            const vidDur =
              Number.isFinite(vid.duration) && vid.duration > 0.05
                ? vid.duration
                : revClip.videoDuration || 0;
            const { trimStart, trimEnd } = computeClipSourceTime({
              clipStart: revClip.startTime,
              clipEnd: revClip.endTime,
              mediaOffset: revClip.mediaOffset ?? 0,
              globalTimeSec: revClip.startTime,
              videoDuration: vidDur,
              clipSpeed: revClip.speed ?? speedRef.current,
              isReversed: true,
            });
            void getReverseCacheManager().ensureExtracted({
              clipId: revClip.id,
              src: revClip.src,
              trimStart,
              trimEnd,
              targetFps: targetFpsRef.current,
              maxDim: 480,
              maxFrames: 160,
              onFrameChunk: () => {
                if (!isPlayingRef.current && !isExportingRef.current) {
                  renderCanvasFrame(playheadRef.current);
                }
              },
            });
          }
          if (!isPlayingRef.current && !isExportingRef.current) {
            renderCanvasFrame(playheadRef.current);
          }
        }
      };

      const handleCanPlay = () => {
        if (vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0) {
          vid.removeAttribute('data-failed');
          captureVideoFrameToBuffer(clipId, vid);
        }
      };

      const handleSeeked = () => {
        if (vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0) {
          captureVideoFrameToBuffer(clipId, vid, undefined, true);
          if (!isPlayingRef.current && !isExportingRef.current) {
            renderCanvasFrame(playheadRef.current);
          }
        }
      };

      const handlePlay = () => {
        scheduleClipVfc();
      };

      const handlePause = () => {
        stopClipVfc();
        if (vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0) {
          captureVideoFrameToBuffer(clipId, vid);
        }
      };

      const handleError = () => {
        // Auto-recover video binary from IndexedDB if an old blob: URL expired
        if (mediaBlobKey && !vid.getAttribute('data-blob-retried')) {
          vid.setAttribute('data-blob-retried', '1');
          void resolveLayarMediaBlobUrl(mediaBlobKey, true).then((freshUrl) => {
            if (freshUrl && !clipVfcDisposed) {
              vid.removeAttribute('data-failed');
              vid.setAttribute('data-src', freshUrl);
              vid.src = freshUrl;
              vid.load();
              setBaseClips((prev) =>
                prev.some((b) => b.id === clipId && b.src !== freshUrl)
                  ? prev.map((b) => (b.id === clipId ? { ...b, src: freshUrl } : b))
                  : prev
              );
              setLayers((prev) =>
                prev.some((l) => l.id === clipId && l.src !== freshUrl)
                  ? prev.map((l) =>
                      l.id === clipId ? { ...l, src: freshUrl, originalSrc: freshUrl } : l
                    )
                  : prev
              );
            }
          });
          return;
        }
        stopClipVfc();
        vid.setAttribute('data-failed', 'true');
        videoFrameBufferRef.current.delete(clipId);
        videoLastCapturedTimeRef.current.delete(clipId);
        videoLastSeekTsRef.current.delete(clipId);
        videoStartingPlayRef.current.delete(clipId);
        videoActiveRangeRef.current.delete(clipId);
        videoPlayBlockedRef.current.delete(clipId);
        const placeholderUrl =
          thumb || createVideoPlaceholderDataUrl(clipName || 'Video Tidak Dapat Dimuatkan');
        vid.setAttribute('data-fallback-thumb', placeholderUrl);
        if (!imageCacheRef.current.has(placeholderUrl)) {
          const fallbackImg = new Image();
          fallbackImg.onload = () => {
            imageCacheRef.current.set(placeholderUrl, fallbackImg);
            renderCanvasFrame(playheadRef.current);
          };
          fallbackImg.src = placeholderUrl;
        } else {
          renderCanvasFrame(playheadRef.current);
        }
      };

      vid.addEventListener('loadeddata', handleVideoReady);
      vid.addEventListener('canplay', handleCanPlay);
      vid.addEventListener('canplaythrough', handleVideoReady);
      vid.addEventListener('seeked', handleSeeked);
      vid.addEventListener('play', handlePlay);
      vid.addEventListener('pause', handlePause);
      vid.addEventListener('ended', handlePause);
      vid.addEventListener('error', handleError);

      vid._layarCleanup = () => {
        clipVfcDisposed = true;
        stopClipVfc();
        vid.removeEventListener('loadeddata', handleVideoReady);
        vid.removeEventListener('canplay', handleCanPlay);
        vid.removeEventListener('canplaythrough', handleVideoReady);
        vid.removeEventListener('seeked', handleSeeked);
        vid.removeEventListener('play', handlePlay);
        vid.removeEventListener('pause', handlePause);
        vid.removeEventListener('ended', handlePause);
        vid.removeEventListener('error', handleError);
      };

      vid.src = srcUrl;
      vid.load();
      videoCacheRef.current.set(clipId, vid);
    });

    // Clean up removed video elements & frame buffers
    Array.from(videoCacheRef.current.keys()).forEach((clipId) => {
      if (!activeVideoMap.has(clipId)) {
        const oldVid = videoCacheRef.current.get(clipId) as
          | (HTMLVideoElement & { _layarCleanup?: () => void })
          | undefined;
        if (oldVid) {
          try {
            const oldPipe = videoAudioPipelineRef.current.get(oldVid);
            if (oldPipe) {
              try {
                oldPipe.mediaSource.disconnect();
              } catch {
                // ignore
              }
              oldPipe.nrChain.dispose();
              try {
                oldPipe.gain.disconnect();
              } catch {
                // ignore
              }
              videoAudioPipelineRef.current.delete(oldVid);
            }
            if (oldVid._layarCleanup) oldVid._layarCleanup();
            oldVid.pause();
            oldVid.removeAttribute('src');
            oldVid.load();
            if (oldVid.parentNode) oldVid.parentNode.removeChild(oldVid);
          } catch {
            // ignore
          }
        }
        videoCacheRef.current.delete(clipId);
        videoFrameBufferRef.current.delete(clipId);
        videoLastCapturedTimeRef.current.delete(clipId);
        videoLastBufferTsRef.current.delete(clipId);
        videoLastSeekTsRef.current.delete(clipId);
        videoStartingPlayRef.current.delete(clipId);
        videoActiveRangeRef.current.delete(clipId);
        videoPlayBlockedRef.current.delete(clipId);
        reverseCacheRef.current?.clearClip(clipId);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers, baseClips, captureVideoFrameToBuffer]);

  // Pause all off-screen videos when playback/export stops or component unmounts
  useEffect(() => {
    if (!isPlaying && !isExporting) {
      videoCacheRef.current.forEach((vid, clipId) => {
        videoStartingPlayRef.current.set(clipId, false);
        videoActiveRangeRef.current.set(clipId, false);
        videoPlayBlockedRef.current.set(clipId, false);
        if (!vid.paused) {
          try {
            vid.pause();
          } catch {
            // ignore
          }
        }
      });
    }
  }, [isPlaying, isExporting]);

  useEffect(() => {
    const videoMap = videoCacheRef.current;
    const bufferMap = videoFrameBufferRef.current;
    const timeMap = videoLastCapturedTimeRef.current;
    const tsMap = videoLastBufferTsRef.current;
    const seekMap = videoLastSeekTsRef.current;
    const startMap = videoStartingPlayRef.current;
    const rangeMap = videoActiveRangeRef.current;
    const blockedMap = videoPlayBlockedRef.current;
    const videoPipeMap = videoAudioPipelineRef.current;
    return () => {
      videoPipeMap.forEach((pipe) => {
        try {
          pipe.mediaSource.disconnect();
        } catch {
          // ignore
        }
        pipe.nrChain.dispose();
        try {
          pipe.gain.disconnect();
          pipe.limiter.disconnect();
        } catch {
          // ignore
        }
      });
      videoPipeMap.clear();
      videoMap.forEach((vid) => {
        try {
          const cleanupFn = (vid as HTMLVideoElement & { _layarCleanup?: () => void })._layarCleanup;
          if (cleanupFn) cleanupFn();
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
          if (vid.parentNode) vid.parentNode.removeChild(vid);
        } catch {
          // ignore
        }
      });
      videoMap.clear();
      bufferMap.clear();
      timeMap.clear();
      tsMap.clear();
      seekMap.clear();
      startMap.clear();
      rangeMap.clear();
      blockedMap.clear();
      reverseCacheRef.current?.clearAll();
    };
  }, []);

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) || null,
    [layers, selectedLayerId]
  );

  // Audio Engine (Web Audio API)
  const stopAudioEngine = useCallback(() => {
    activeAudioNodesRef.current.forEach(({ source, gain, nrChain, limiter }) => {
      try {
        source.stop();
      } catch {
        // ignore
      }
      try {
        source.disconnect();
        nrChain.dispose();
        gain.disconnect();
        limiter.disconnect();
      } catch {
        // ignore
      }
    });
    activeAudioNodesRef.current = [];
  }, []);

  const ensureAudioContext = useCallback(async () => {
    if (!audioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Routes a live <video> element through Web Audio (MediaElementAudioSourceNode -> LiveNoiseReductionChain -> GainNode -> destination).
  // Lazily attaches when noiseReduction > 0 (or updates an already-attached pipeline cleanly, including dry bypass at 0%).
  const syncLiveVideoAudioPipeline = useCallback(
    (
      vid: HTMLVideoElement,
      nrPct: number,
      targetVolume: number,
      isMuted: boolean
    ): boolean => {
      const clampedNr = Math.max(0, Math.min(100, nrPct));
      const safeVol = isMuted ? 0 : Math.max(0, Math.min(3, targetVolume));
      let pipe = videoAudioPipelineRef.current.get(vid);

      if (!pipe) {
        if (clampedNr <= 0 && safeVol <= 1.001) return false;
        const ctx = audioCtxRef.current;
        if (!ctx || ctx.state !== 'running') return false;
        try {
          const mediaSource = ctx.createMediaElementSource(vid);
          const nrChain = createLiveNoiseReductionChain(ctx, clampedNr);
          const gain = ctx.createGain();
          gain.gain.value = safeVol;
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -2.5;
          limiter.knee.value = 10;
          limiter.ratio.value = 8;
          limiter.attack.value = 0.004;
          limiter.release.value = 0.12;
          mediaSource.connect(nrChain.input);
          nrChain.output.connect(gain);
          gain.connect(limiter);
          limiter.connect(ctx.destination);
          pipe = { ctx, mediaSource, nrChain, gain, limiter };
          videoAudioPipelineRef.current.set(vid, pipe);
        } catch {
          return false;
        }
      } else {
        if (Math.abs(pipe.nrChain.getIntensity() - clampedNr) > 0.01) {
          pipe.nrChain.updateIntensity(clampedNr);
        }
        try {
          pipe.gain.gain.setTargetAtTime(safeVol, pipe.ctx.currentTime, 0.012);
        } catch {
          pipe.gain.gain.value = safeVol;
        }
      }

      return true;
    },
    []
  );

  const videoDecodedAudioCacheRef = useRef<Map<string, AudioBuffer | null>>(
    new Map()
  );
  const exportDecodedVideoIdsRef = useRef<Set<string>>(new Set());

  const startAudioEngineAt = useCallback(
    async (
      fromSec: number,
      speed: number,
      extraDestination?: MediaStreamAudioDestinationNode,
      overrideTracks?: Array<LayarAudioTrack & { loop?: boolean }>
    ) => {
      stopAudioEngine();
      try {
        const ctx = await ensureAudioContext();
        const tracks: Array<LayarAudioTrack & { loop?: boolean }> =
          overrideTracks ?? audioTracksRef.current;
        const safeTimelineSpeed = Math.max(0.5, Math.min(8, speed));
        const totalDur = Math.max(0.5, totalProjectDurationRef.current);

        // Pre-hydrate any missing buffers before scheduling so all tracks start in sync
        const resolvedBuffers = new Map<string, AudioBuffer>();
        for (const track of tracks) {
          if (track.muted || track.volume <= 0.001) continue;
          let buf = track.buffer;
          if (!buf && track.mediaBlobKey) {
            try {
              const blob = await loadLayarMediaBlob(track.mediaBlobKey);
              if (blob) {
                const arrBuf = await blob.arrayBuffer();
                buf = await ctx.decodeAudioData(arrBuf.slice(0));
              }
            } catch {
              // ignore
            }
          }
          if (!buf && track.synthPresetId) {
            buf = generateSynthAudioBuffer(
              ctx,
              track.synthPresetId,
              Math.max(TIMELINE_DURATION_SEC, totalDur)
            );
          }
          if (buf && buf.duration > 0) {
            resolvedBuffers.set(track.id, buf);
          }
        }

        const now = ctx.currentTime;

        for (const track of tracks) {
          if (track.muted || track.volume <= 0.001) continue;
          const buf = resolvedBuffers.get(track.id) || track.buffer;
          if (!buf || buf.duration <= 0) continue;

          const clipStart = Math.max(0, track.trimStart);
          const clipEnd = Math.min(totalDur, track.trimEnd);
          if (fromSec >= clipEnd || clipEnd <= clipStart) continue;

          const source = ctx.createBufferSource();
          source.buffer = buf;
          const isLoopable =
            Boolean(track.synthPresetId) ||
            Boolean(track.loop) ||
            Boolean(track.sourceLabel?.includes('Loop')) ||
            Boolean(track.sourceLabel?.includes('Pratetap'));
          source.loop = isLoopable;
          if (isLoopable) {
            source.loopStart = 0;
            source.loopEnd = buf.duration;
          }
          const trackSpeed = Math.max(
            0.5,
            Math.min(8, track.speed ?? safeTimelineSpeed)
          );
          source.playbackRate.value = trackSpeed;

          const boostMult = Math.max(0.1, Math.min(3, (track.volumeBoostPct ?? 100) / 100));
          const gain = ctx.createGain();
          gain.gain.value = track.muted ? 0 : Math.max(0, Math.min(3, track.volume * boostMult));
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -2.5;
          limiter.knee.value = 10;
          limiter.ratio.value = 8;
          limiter.attack.value = 0.004;
          limiter.release.value = 0.12;

          // Web Audio API Multi-Stage Noise Reduction ("Bising") Filter + Gate Chain
          const nrPct = Math.max(0, Math.min(100, track.noiseReduction ?? 0));
          const nrChain = createLiveNoiseReductionChain(ctx, nrPct);
          source.connect(nrChain.input);
          nrChain.output.connect(gain);
          gain.connect(limiter);

          if (extraDestination) {
            // Connect full gain to MediaStreamAudioDestinationNode for MediaRecorder export
            limiter.connect(extraDestination);
            // Also connect a near-silent pull node to ctx.destination so Chromium audio graph always ticks
            const pullGain = ctx.createGain();
            pullGain.gain.value = 0.0001;
            limiter.connect(pullGain);
            pullGain.connect(ctx.destination);
          } else {
            limiter.connect(ctx.destination);
          }

          const safeBufDur = Math.max(0.001, buf.duration);
          const clipOffset = Math.max(0, track.bufferOffset ?? 0);
          if (fromSec < clipStart) {
            const delayRealSec = (clipStart - fromSec) / safeTimelineSpeed;
            const wallSpanSec = (clipEnd - clipStart) / safeTimelineSpeed;
            const startOffset = isLoopable
              ? clipOffset % safeBufDur
              : Math.min(clipOffset, Math.max(0, safeBufDur - 0.005));
            if (
              wallSpanSec > 0.005 &&
              (isLoopable || startOffset < safeBufDur - 0.005)
            ) {
              source.start(now + delayRealSec, startOffset);
              source.stop(now + delayRealSec + wallSpanSec);
            }
          } else {
            const offsetInClip = fromSec - clipStart;
            const remainingClip = clipEnd - fromSec;
            const wallRemainingSec = remainingClip / safeTimelineSpeed;
            const rawBufOffset =
              clipOffset + offsetInClip * (trackSpeed / safeTimelineSpeed);
            const startOffset = isLoopable
              ? rawBufOffset % safeBufDur
              : rawBufOffset;
            if (
              wallRemainingSec > 0.005 &&
              (isLoopable || startOffset < safeBufDur - 0.005)
            ) {
              source.start(now, startOffset);
              source.stop(now + wallRemainingSec);
            }
          }

          activeAudioNodesRef.current.push({ trackId: track.id, source, gain, nrChain, limiter });
        }
      } catch {
        // Ignore if autoplay blocked
      }
    },
    [ensureAudioContext, stopAudioEngine]
  );

  useEffect(() => {
    if (!isPlaying && !isExporting) return;
    activeAudioNodesRef.current.forEach((node) => {
      const tr = audioTracks.find((t) => t.id === node.trackId);
      if (tr) {
        const boostMult = Math.max(0.1, Math.min(3, (tr.volumeBoostPct ?? 100) / 100));
        node.gain.gain.value = tr.muted ? 0 : Math.max(0, Math.min(3, tr.volume * boostMult));
        node.nrChain.updateIntensity(tr.noiseReduction ?? 0);
      }
    });
  }, [audioTracks, isPlaying, isExporting]);

  // Rules 1, 2 & 3: Strict Video State Guard + Smooth Clip Boundary & Loop Handling
  // - NEVER calls `vid.play()` if `!vid.paused` or `isStartingPlay === true`.
  // - Only triggers `vid.play()` ONCE on paused->playing transition or when playhead first enters clip boundary.
  // - Does NOT loop a clip unless timeline duration exceeds source duration; cleanly pauses at clip end.
  // - Master Video is NEVER micro-seeked during playback (it drives the timeline clock);
  //   secondary overlay videos (`LO1`–`LO5`) are only resynced if drift > 0.85s AND !vid.seeking.
  const syncOffscreenVideo = useCallback(
    (
      clipId: string,
      vid: HTMLVideoElement,
      clipStart: number,
      clipEnd: number,
      mediaOffset: number,
      globalTimeSec: number,
      trackKey?: string,
      fallbackDuration?: number,
      isReversed?: boolean,
      clipSpeed?: number,
      forceSeek?: boolean,
      isMasterVideo?: boolean,
      layerOwner?: { isStartingPlay?: boolean }
    ) => {
      if (vid.getAttribute('data-failed') === 'true') {
        return false;
      }

      const inRange =
        globalTimeSec >= clipStart &&
        (globalTimeSec < clipEnd ||
          (clipEnd >= totalProjectDurationRef.current && globalTimeSec <= clipEnd));

      if (!inRange) {
        videoActiveRangeRef.current.set(clipId, false);
        videoPlayBlockedRef.current.set(clipId, false);
        if (!vid.paused) {
          try {
            vid.pause();
          } catch {
            // ignore
          }
        }
        return false;
      }

      const effectiveSpeed = clipSpeed ?? speedRef.current;
      const desiredRate = Math.max(0.25, Math.min(8, effectiveSpeed));
      if (Math.abs(vid.playbackRate - desiredRate) > 0.01) {
        try {
          vid.playbackRate = desiredRate;
        } catch {
          try {
            vid.playbackRate = Math.max(0.25, Math.min(4, desiredRate));
          } catch {
            // ignore
          }
        }
      }

      const rawClipTime = Math.max(0, (globalTimeSec - clipStart) * effectiveSpeed + mediaOffset);
      const hasKnownFiniteDur = Number.isFinite(vid.duration) && vid.duration > 0.05;
      const vidDur = hasKnownFiniteDur
        ? vid.duration
        : fallbackDuration && fallbackDuration > 0.05
        ? fallbackDuration
        : 0;

      const {
        targetTime: targetClipTime,
        trimStart,
        trimEnd,
        shouldLoop,
      } = computeClipSourceTime({
        clipStart,
        clipEnd,
        mediaOffset,
        globalTimeSec,
        videoDuration: vidDur,
        clipSpeed: effectiveSpeed,
        isReversed: Boolean(isReversed),
      });

      if (vid.loop !== shouldLoop) {
        vid.loop = shouldLoop;
      }

      const reachedSourceLimit =
        !isReversed && !shouldLoop && vidDur > 0.05 && rawClipTime >= vidDur - 0.02;

      const activePlayback =
        isPlayingRef.current || (isExportingRef.current && !deterministicExportRef.current);

      if (trackKey) {
        const audioCfg = trackAudioMapRef.current[trackKey];
        if (audioCfg) {
          const isExportAudioHandled =
            isExportingRef.current &&
            exportDecodedVideoIdsRef.current.has(clipId);
          const isEffectivelyMuted =
            audioCfg.muted ||
            isExportAudioHandled ||
            !activePlayback ||
            Boolean(isReversed);
          const clipNrPct =
            trackKey === 'base'
              ? baseClipsRef.current.find((b) => b.id === clipId)?.noiseReduction ?? 0
              : layersRef.current.find((l) => l.id === clipId)?.noiseReduction ?? 0;
          const clipBoostPct =
            trackKey === 'base'
              ? baseClipsRef.current.find((b) => b.id === clipId)?.volumeBoostPct ?? 100
              : layersRef.current.find((l) => l.id === clipId)?.volumeBoostPct ?? 100;
          const boostedTargetVol = Math.max(
            0,
            Math.min(3, audioCfg.volume * Math.max(0.1, Math.min(3, clipBoostPct / 100)))
          );
          const routedViaWebAudio = syncLiveVideoAudioPipeline(
            vid,
            clipNrPct,
            boostedTargetVol,
            isEffectivelyMuted
          );
          if (routedViaWebAudio) {
            // GainNode + limiter handles boosted volume cleanly; keep element volume at unity
            vid.volume = isEffectivelyMuted ? 0 : 1;
            vid.muted = isEffectivelyMuted;
          } else {
            vid.volume = Math.max(
              0,
              Math.min(1, audioCfg.muted || isExportAudioHandled ? 0 : boostedTargetVol)
            );
            vid.muted = isEffectivelyMuted;
          }
        }
      }

      if (activePlayback && !isReversed) {
        // Rule 3: Cleanly pause at source duration limit when clip does not loop
        if (reachedSourceLimit || (!shouldLoop && vid.ended)) {
          videoActiveRangeRef.current.set(clipId, true);
          if (!vid.paused) {
            try {
              vid.pause();
            } catch {
              // ignore
            }
          }
          return vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0;
        }

        const wasInRange = videoActiveRangeRef.current.get(clipId) === true;
        const justEntered = !wasInRange;
        if (justEntered) {
          videoActiveRangeRef.current.set(clipId, true);
          videoPlayBlockedRef.current.set(clipId, false);
        }

        const nowMs = performance.now();
        const lastSeekMs = videoLastSeekTsRef.current.get(clipId) ?? 0;

        if (forceSeek || justEntered) {
          const entryDrift = Math.abs(vid.currentTime - targetClipTime);
          if (vid.readyState >= 1 && !vid.seeking && (forceSeek || entryDrift > 0.08)) {
            try {
              videoLastSeekTsRef.current.set(clipId, nowMs);
              vid.currentTime = targetClipTime;
            } catch {
              // ignore
            }
          }
        } else if (!isMasterVideo) {
          // Rule 2: Secondary overlay video (`LO1`–`LO5`) only resyncs if drift > 0.85s AND !vid.seeking
          const rawDrift = Math.abs(vid.currentTime - targetClipTime);
          const circularDrift =
            shouldLoop && vidDur > 0.5
              ? Math.min(rawDrift, Math.abs(vidDur - rawDrift))
              : rawDrift;

          if (
            vid.readyState >= 1 &&
            !vid.seeking &&
            circularDrift > 0.85 &&
            nowMs - lastSeekMs > 900
          ) {
            try {
              videoLastSeekTsRef.current.set(clipId, nowMs);
              vid.currentTime = targetClipTime;
            } catch {
              // ignore
            }
          }
        }

        // Rule 2: Strict State Guard for `vid.play()`
        const isStartingPlay =
          layerOwner?.isStartingPlay === true ||
          videoStartingPlayRef.current.get(clipId) === true;
        const playBlocked = videoPlayBlockedRef.current.get(clipId) === true;

        if (
          vid.paused &&
          !isStartingPlay &&
          !playBlocked &&
          vid.readyState >= 2 &&
          !vid.seeking
        ) {
          videoStartingPlayRef.current.set(clipId, true);
          if (layerOwner) layerOwner.isStartingPlay = true;
          videoLastSeekTsRef.current.set(clipId, nowMs);
          vid
            .play()
            .catch(() => {
              videoPlayBlockedRef.current.set(clipId, true);
            })
            .finally(() => {
              videoStartingPlayRef.current.set(clipId, false);
              if (layerOwner) layerOwner.isStartingPlay = false;
            });
        }
      } else {
        // When paused OR when playing in reverse ("Undur")
        videoActiveRangeRef.current.set(clipId, false);
        videoPlayBlockedRef.current.set(clipId, false);
        if (!vid.paused) {
          try {
            vid.pause();
          } catch {
            // ignore
          }
        }
        const vidSrcAttr = vid.getAttribute('data-src') || '';
        const revCached =
          isReversed && activePlayback && vidSrcAttr
            ? reverseCacheRef.current?.lookupFrame(
                clipId,
                buildReverseCacheKey(clipId, vidSrcAttr, trimStart, trimEnd),
                targetClipTime
              )
            : null;
        // Skip redundant reverse seeking during deterministic frame-by-frame export
        // (prepareExportFrameAt already awaited seekVideoElementAndWait + captured frame)
        if (!deterministicExportRef.current && (!revCached || revCached.diff > 0.06 || forceSeek)) {
          const activeFpsNum =
            targetFpsRef.current === 'unlimited'
              ? 30
              : Math.max(12, Number(targetFpsRef.current) || 24);
          const reverseStepThreshold =
            isReversed && activePlayback ? Math.max(0.025, 0.85 / activeFpsNum) : isReversed ? 0.02 : 0.04;
          const pausedDrift = Math.abs(vid.currentTime - targetClipTime);
          if (
            vid.readyState >= 1 &&
            !vid.seeking &&
            (forceSeek || pausedDrift > reverseStepThreshold)
          ) {
            try {
              videoLastSeekTsRef.current.set(clipId, performance.now());
              vid.currentTime = targetClipTime;
            } catch {
              // ignore
            }
          }
        }
      }
      return vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0;
    },
    []
  );

  // Rule 4: Resolve per-layer offscreen `layer.cacheCanvas` (updates ONLY on genuinely new decoded video frames)
  const getBufferedVideoCanvas = useCallback(
    (
      clipId: string,
      vid: HTMLVideoElement | undefined,
      layerOwner?: { cacheCanvas?: HTMLCanvasElement; lastDrawnVideoTime?: number }
    ): HTMLCanvasElement | null => {
      if (!vid || vid.getAttribute('data-failed') === 'true') {
        return layerOwner?.cacheCanvas || videoFrameBufferRef.current.get(clipId) || null;
      }
      if (vid.readyState >= 2 && !vid.seeking && vid.videoWidth > 0 && vid.videoHeight > 0) {
        return captureVideoFrameToBuffer(clipId, vid, layerOwner, false);
      }
      // Guarantee last valid video frame remains solidly rendered during decoding or seeking
      return layerOwner?.cacheCanvas || videoFrameBufferRef.current.get(clipId) || null;
    },
    [captureVideoFrameToBuffer]
  );

  // Resolve drawable source & intrinsic dimensions for any image or video layer (ALWAYS from `layer.cacheCanvas` for video)
  const getLayerDrawableSource = useCallback(
    (
      layer: LayarSlottedLayer,
      timeSec: number,
      forceSeek?: boolean,
      isMasterVideo?: boolean
    ): {
      drawable: CanvasImageSource;
      sourceW: number;
      sourceH: number;
    } | null => {
      if (layer.mediaType === 'video') {
        const vid = videoCacheRef.current.get(layer.id);
        const isLayerRev =
          Boolean(layer.reversed) || layer.visualEffect === 'pro-reverse-motion';
        const layerRampSpeed =
          layer.visualEffect === 'pro-speed-ramp'
            ? (() => {
                const dur = Math.max(0.2, layer.endTime - layer.startTime);
                const p = Math.max(0, Math.min(1, (timeSec - layer.startTime) / dur));
                return (layer.speed ?? speedRef.current) * evaluateSpeedRampRate(layer.speedRampPreset, p);
              })()
            : layer.speed;
        let chosenCanvas: HTMLCanvasElement | null = null;
        if (vid) {
          syncOffscreenVideo(
            layer.id,
            vid,
            layer.startTime,
            layer.endTime,
            layer.mediaOffset ?? 0,
            timeSec,
            `slot-${layer.slotIndex}`,
            layer.videoDuration,
            isLayerRev,
            layerRampSpeed,
            forceSeek,
            isMasterVideo && layer.visualEffect !== 'pro-speed-ramp',
            layer
          );
          chosenCanvas = getBufferedVideoCanvas(layer.id, vid, layer);
        }
        if (isLayerRev && layer.src) {
          const vidDur =
            vid && Number.isFinite(vid.duration) && vid.duration > 0.05
              ? vid.duration
              : layer.videoDuration || 0;
          const { targetTime, trimStart, trimEnd } = computeClipSourceTime({
            clipStart: layer.startTime,
            clipEnd: layer.endTime,
            mediaOffset: layer.mediaOffset ?? 0,
            globalTimeSec: timeSec,
            videoDuration: vidDur,
            clipSpeed: layer.speed ?? speedRef.current,
            isReversed: true,
          });
          const revHit = reverseCacheRef.current?.lookupFrame(
            layer.id,
            buildReverseCacheKey(layer.id, layer.src, trimStart, trimEnd),
            targetTime
          );
          const lastVidTime = videoLastCapturedTimeRef.current.get(layer.id);
          if (
            revHit &&
            (!chosenCanvas ||
              !vid ||
              vid.seeking ||
              lastVidTime === undefined ||
              (isExportingRef.current
                ? Math.abs(lastVidTime - targetTime) > 0.02 &&
                  revHit.diff < Math.abs(lastVidTime - targetTime)
                : revHit.diff <= Math.abs(lastVidTime - targetTime) + 0.02))
          ) {
            chosenCanvas = revHit.canvas;
          }
        }
        if (chosenCanvas && chosenCanvas.width > 0 && chosenCanvas.height > 0) {
          const vw = chosenCanvas.width;
          const vh = chosenCanvas.height;
          if (layer.bgRemoved) {
            const keyed = removeBackgroundFromDrawable(
              chosenCanvas,
              vw,
              vh,
              layer.bgThreshold
            );
            if (keyed) {
              return { drawable: keyed, sourceW: keyed.width, sourceH: keyed.height };
            }
          }
          return { drawable: chosenCanvas, sourceW: vw, sourceH: vh };
        }
        const fallbackUrl =
          layer.thumbnailSrc ||
          vid?.getAttribute('data-fallback-thumb') ||
          createVideoPlaceholderDataUrl(layer.name || 'Klip Video');
        if (fallbackUrl) {
          let thumbImg = imageCacheRef.current.get(fallbackUrl);
          if (!thumbImg) {
            thumbImg = new Image();
            thumbImg.src = fallbackUrl;
            imageCacheRef.current.set(fallbackUrl, thumbImg);
          }
          if (thumbImg.complete && thumbImg.naturalWidth > 0) {
            return {
              drawable: thumbImg,
              sourceW: thumbImg.naturalWidth,
              sourceH: thumbImg.naturalHeight,
            };
          }
        }
        return null;
      }

      const img = imageCacheRef.current.get(layer.src);
      if (!img || !img.complete || img.naturalWidth === 0) return null;
      return {
        drawable: img,
        sourceW: img.naturalWidth,
        sourceH: img.naturalHeight,
      };
    },
    [getBufferedVideoCanvas, syncOffscreenVideo]
  );

  // Rule 1: Authoritative Master Clock Driven by Active Video
  // Returns the authoritative global playhead time derived from the active playing `<video>` element,
  // or `null` when no video is actively driving playback (so the caller falls back to `performance.now()` delta-time).
  const getMasterVideoClipAtTime = useCallback((timeSec: number) => {
    const activeBase = baseClipsRef.current.find(
      (b) =>
        b.mediaType === 'video' &&
        Boolean(b.src) &&
        !b.reversed &&
        b.endTime > b.startTime &&
        timeSec >= b.startTime &&
        timeSec < b.endTime
    );
    if (activeBase) {
      return {
        id: activeBase.id,
        startTime: activeBase.startTime,
        endTime: activeBase.endTime,
        trimStart: activeBase.mediaOffset ?? 0,
        speed: activeBase.speed,
        fallbackDuration: activeBase.videoDuration,
      };
    }

    const sortedLayers = [...layersRef.current].sort((a, b) => a.slotIndex - b.slotIndex);
    const activeVideoLayer = sortedLayers.find(
      (l) =>
        l.visible &&
        l.mediaType === 'video' &&
        Boolean(l.src) &&
        !l.reversed &&
        l.endTime > l.startTime &&
        timeSec >= l.startTime &&
        timeSec < l.endTime
    );
    if (activeVideoLayer) {
      return {
        id: activeVideoLayer.id,
        startTime: activeVideoLayer.startTime,
        endTime: activeVideoLayer.endTime,
        trimStart: activeVideoLayer.mediaOffset ?? 0,
        speed: activeVideoLayer.speed,
        fallbackDuration: activeVideoLayer.videoDuration,
      };
    }
    return null;
  }, []);

  const readAuthoritativeVideoPlayhead = useCallback(
    (currentPlayhead: number): number | null => {
      const masterClip = getMasterVideoClipAtTime(currentPlayhead);
      if (!masterClip) return null;

      const vid = videoCacheRef.current.get(masterClip.id);
      if (
        !vid ||
        vid.getAttribute('data-failed') === 'true' ||
        vid.paused ||
        vid.ended ||
        vid.seeking ||
        vid.readyState < 2 ||
        videoStartingPlayRef.current.get(masterClip.id) === true
      ) {
        return null;
      }

      const effectiveSpeed = masterClip.speed ?? speedRef.current;
      const vidDur =
        Number.isFinite(vid.duration) && vid.duration > 0.05
          ? vid.duration
          : masterClip.fallbackDuration && masterClip.fallbackDuration > 0.05
          ? masterClip.fallbackDuration
          : 0;
      const clipTimelineDur = Math.max(0, masterClip.endTime - masterClip.startTime);
      const requiredMediaDur = clipTimelineDur * effectiveSpeed + masterClip.trimStart;
      const shouldLoop = vidDur > 0.05 && requiredMediaDur > vidDur + 0.05;

      // If this non-looping clip has reached the end of its source video, let delta-time finish the track span cleanly
      if (!shouldLoop && vidDur > 0.05 && vid.currentTime >= vidDur - 0.025) {
        return null;
      }

      if (!shouldLoop || vidDur <= 0.05) {
        const directTime =
          masterClip.startTime + (vid.currentTime - masterClip.trimStart) / effectiveSpeed;
        if (!Number.isFinite(directTime) || directTime < currentPlayhead - 0.05) {
          return null;
        }
        return Math.max(currentPlayhead, directTime);
      }

      // Looped clip (timeline duration > source duration): resolve loop cycle closest to currentPlayhead
      const elapsedMedia = Math.max(
        0,
        (currentPlayhead - masterClip.startTime) * effectiveSpeed + masterClip.trimStart
      );
      const approxCycle = Math.floor(elapsedMedia / vidDur);
      let bestTime =
        masterClip.startTime +
        (approxCycle * vidDur + vid.currentTime - masterClip.trimStart) / effectiveSpeed;
      const halfCycleTimeline = (vidDur * 0.5) / effectiveSpeed;
      if (bestTime < currentPlayhead - halfCycleTimeline) {
        bestTime += vidDur / effectiveSpeed;
      } else if (bestTime > currentPlayhead + halfCycleTimeline && approxCycle > 0) {
        bestTime -= vidDur / effectiveSpeed;
      }

      if (!Number.isFinite(bestTime) || bestTime < currentPlayhead - 0.05) {
        return null;
      }
      return Math.max(currentPlayhead, bestTime);
    },
    [getMasterVideoClipAtTime]
  );

  // Compute Layer Geometry on Canvas (supports both Image and Video dimensions + 15 Animations)
  const getLayerRenderMetrics = useCallback(
    (
      layer: LayarSlottedLayer,
      sourceW: number,
      sourceH: number,
      canvasW: number,
      canvasH: number,
      timeSec: number
    ) => {
      const clipTime = Math.max(0, timeSec - layer.startTime);
      const clipDur = Math.max(0.25, layer.endTime - layer.startTime);
      const anim = computeLayerAnimationTransform(
        layer.animations,
        clipTime,
        clipDur,
        layer.animDurationSec
      );

      const srcX = layer.crop.x * sourceW;
      const srcY = layer.crop.y * sourceH;
      const srcW = Math.max(1, layer.crop.w * sourceW);
      const srcH = Math.max(1, layer.crop.h * sourceH);

      const baseTarget = Math.min(canvasW, canvasH) * 0.56;
      const aspect = srcW / srcH;
      let drawW = baseTarget;
      let drawH = baseTarget;
      if (aspect >= 1) {
        drawW = baseTarget;
        drawH = baseTarget / aspect;
      } else {
        drawH = baseTarget;
        drawW = baseTarget * aspect;
      }

      const extTransform = computeExtendedEffectTransform(
        layer.visualEffect,
        timeSec,
        layer.startTime,
        layer.endTime,
        canvasW,
        canvasH
      );

      const finalScale = layer.scale * anim.scaleMult * extTransform.scaleMult;
      const finalW = drawW * finalScale * (anim.scaleXMult ?? 1) * extTransform.scaleXMult;
      const finalH = drawH * finalScale * (anim.scaleYMult ?? 1) * extTransform.scaleYMult;
      let shakeX = extTransform.offsetX;
      let shakeY = extTransform.offsetY;
      if (layer.visualEffect === 'camera-shake') {
        shakeX += Math.sin(timeSec * 46) * (canvasW * 0.012);
        shakeY += Math.cos(timeSec * 39) * (canvasH * 0.012);
      }
      const centerX = (layer.x + anim.offsetX) * canvasW + shakeX;
      const centerY = (layer.y + anim.offsetY) * canvasH + shakeY;
      const rotRad = ((layer.rotation + anim.rotationDeg) * Math.PI) / 180 + extTransform.rotationRad;
      const finalOpacity = Math.max(
        0,
        Math.min(1, layer.opacity * anim.opacityMult * extTransform.opacityMult)
      );

      return {
        srcX,
        srcY,
        srcW,
        srcH,
        centerX,
        centerY,
        finalW,
        finalH,
        rotRad,
        finalOpacity,
        wipeProgress: anim.wipeProgress,
        blurPx: anim.blurPx,
        neonGlow: anim.neonGlow,
        glitchShiftPx: anim.glitchShiftPx,
      };
    },
    []
  );

  // Rule 3: Strict Main Canvas State Isolation
  // NEVER set or reassign `mainCanvas.width` or `mainCanvas.height` inside `requestAnimationFrame`.
  // Initialize main canvas context with `{ alpha: false }` and fill base with `#0f1115` instead of `clearRect()`.
  const renderCanvasFrame = useCallback(
    (timeSec: number, forceVideoSeek?: boolean) => {
      const mainCanvas = canvasRef.current;
      if (!mainCanvas) return;
      const ctx = mainCanvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const W = mainCanvas.width || 1280;
      const H = mainCanvas.height || 720;

      ctx.globalAlpha = 1;
      ctx.filter = 'none';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      // Show checkerboard preview behind transparent cutout layers when no base media/color is present
      if (!isExportingRef.current && !hijauConfigRef.current.enabled) {
        const hasBaseMediaOrColorAtT = baseClipsRef.current.some(
          (b) =>
            timeSec >= b.startTime &&
            timeSec <= b.endTime &&
            (Boolean(b.src) || (Boolean(b.color) && b.color !== '#1E293B'))
        );
        const hasLayerBgCutoutAtT = layersRef.current.some(
          (l) =>
            l.visible &&
            l.bgRemoval?.enabled &&
            timeSec >= l.startTime &&
            timeSec <= l.endTime
        );
        if (!hasBaseMediaOrColorAtT && hasLayerBgCutoutAtT) {
          drawCheckerboardBackdrop(ctx, W, H, 16);
        }
      }

      // Detect active transition between adjacent Vid clips
      const activeTransition = findActiveTransitionAtTime(baseClipsRef.current, timeSec);

      // Pause any non-active base video clips (keep both transition clips unpaused during seam window)
      for (const b of baseClipsRef.current) {
        if (b.mediaType === 'video') {
          const vid = videoCacheRef.current.get(b.id);
          const inBaseRange =
            timeSec >= b.startTime &&
            (timeSec < b.endTime ||
              (b.endTime >= totalProjectDurationRef.current && timeSec <= b.endTime));
          const inTransition =
            Boolean(activeTransition) &&
            (b.id === activeTransition!.clipA.id || b.id === activeTransition!.clipB.id);
          if (vid && !inBaseRange && !inTransition && !vid.paused) {
            try {
              vid.pause();
            } catch {
              // ignore
            }
          }
        }
      }

      const activeHijau = hijauConfigRef.current;
      const masterClipInfo = getMasterVideoClipAtTime(timeSec);
      const masterClipId = masterClipInfo?.id || null;

      // Sync optional Hijau Movie background cleanly without flicker
      let hijauBgMovieSource: CanvasImageSource | null = null;
      const anyBaseChroma =
        activeHijau.enabled ||
        baseClipsRef.current.some((b) => b.visualEffect === 'pro-chroma-key');
      if (anyBaseChroma && activeHijau.bgMode === 'movie' && hijauBgVideoRef.current) {
        const bgVid = hijauBgVideoRef.current;
        const activePlayback =
          isPlayingRef.current || (isExportingRef.current && !deterministicExportRef.current);
        if (activePlayback) {
          if (bgVid.paused && bgVid.readyState >= 2) {
            bgVid.play().catch(() => {});
          }
        } else if (!bgVid.paused) {
          bgVid.pause();
        }
        if (bgVid.readyState >= 2 && bgVid.videoWidth > 0 && bgVid.videoHeight > 0) {
          if (!hijauBgVideoCanvasRef.current) {
            hijauBgVideoCanvasRef.current = document.createElement('canvas');
          }
          const bgBuf = hijauBgVideoCanvasRef.current;
          if (bgBuf.width !== bgVid.videoWidth || bgBuf.height !== bgVid.videoHeight) {
            bgBuf.width = bgVid.videoWidth;
            bgBuf.height = bgVid.videoHeight;
          }
          const bctx = bgBuf.getContext('2d');
          if (bctx) {
            bctx.drawImage(bgVid, 0, 0, bgBuf.width, bgBuf.height);
            hijauBgMovieSource = bgBuf;
          }
        } else if (hijauBgVideoCanvasRef.current && hijauBgVideoCanvasRef.current.width > 0) {
          hijauBgMovieSource = hijauBgVideoCanvasRef.current;
        }
      }

      const ensureScratchCanvas = (
        refObj: React.MutableRefObject<HTMLCanvasElement | null>
      ): HTMLCanvasElement => {
        if (!refObj.current) {
          refObj.current = document.createElement('canvas');
        }
        const buf = refObj.current;
        if (buf.width !== W || buf.height !== H) {
          buf.width = W;
          buf.height = H;
        }
        return buf;
      };

      const drawBaseClipToContext = (
        targetCtx: CanvasRenderingContext2D,
        clip: LayarBaseClip,
        evalTimeSec: number,
        isMasterAllowed: boolean,
        skipChromaBg = false
      ) => {
        const baseAdj = clip.adjustments || adjustmentsRef.current;
        const baseEffFilterRaw = getVisualEffectCssFilter(clip.visualEffect, evalTimeSec);
        const baseEffFilter = scaleCssFilterIntensity(
          baseEffFilterRaw,
          clip.visualEffectIntensityPct ?? 100
        );
        const baseStabilDeblur = resolveClipStabilDeblur(clip);
        const clipDur = Math.max(0.1, clip.endTime - clip.startTime);
        const timeInClip = Math.max(0, Math.min(clipDur, evalTimeSec - clip.startTime));
        const baseAnimTr = computeLayerAnimationTransform(
          clip.animations || [],
          timeInClip,
          clipDur,
          clip.animDurationSec
        );
        const animBlurCss =
          baseAnimTr.blurPx > 0.2 ? `blur(${baseAnimTr.blurPx.toFixed(1)}px)` : '';
        const bgBlurCss =
          clip.bgBlurPx && clip.bgBlurPx > 0.2 ? `blur(${clip.bgBlurPx.toFixed(1)}px)` : '';
        const baseCssFilter = [
          buildCanvasFilterString(filterIdRef.current, baseAdj),
          baseEffFilter,
          animBlurCss,
          bgBlurCss,
        ]
          .filter((s) => s && s !== 'none')
          .join(' ');

        const isClipChromaKeyActive = Boolean(
          clip.chromaKey?.enabled || clip.visualEffect === 'pro-chroma-key'
        );
        const isBaseChromaActive = activeHijau.enabled || isClipChromaKeyActive;

        targetCtx.save();
        if (baseCssFilter) {
          targetCtx.filter = baseCssFilter;
        }

        // Draw Hijau tab backdrop ONLY when Hijau tab itself is explicitly enabled (never paint solid green for Pro Chroma Key!)
        if (!skipChromaBg) {
          if (activeHijau.enabled) {
            targetCtx.save();
            targetCtx.filter = 'none';
            drawHijauBackgroundLayer(
              targetCtx,
              W,
              H,
              activeHijau,
              evalTimeSec,
              hijauBgImageRef.current,
              hijauBgMovieSource
            );
            targetCtx.restore();
          } else if (clip.color && clip.color !== '#1E293B') {
            targetCtx.fillStyle = clip.color;
            targetCtx.fillRect(0, 0, W, H);
          } else if (clip.bgRemoval?.enabled && !isExportingRef.current) {
            drawCheckerboardBackdrop(targetCtx, W, H, 16);
          }
        }

        if (clip.src && clip.endTime > clip.startTime) {
          let baseDrawable: CanvasImageSource | null = null;
          let baseW = 0;
          let baseH = 0;

          if (clip.mediaType === 'video') {
            const baseVid = videoCacheRef.current.get(clip.id);
            const isBaseFrozen = clip.visualEffect === 'sains-time-freeze';
            const isBaseRev =
              Boolean(clip.reversed) || clip.visualEffect === 'pro-reverse-motion';
            const baseRampSpeed =
              clip.visualEffect === 'pro-speed-ramp'
                ? (() => {
                    const dur = Math.max(0.2, clip.endTime - clip.startTime);
                    const p = Math.max(0, Math.min(1, (evalTimeSec - clip.startTime) / dur));
                    return (clip.speed ?? speedRef.current) * evaluateSpeedRampRate(clip.speedRampPreset, p);
                  })()
                : clip.speed;
            const baseEvalTime = isBaseFrozen
              ? clip.startTime + Math.min(0.6, (clip.endTime - clip.startTime) * 0.25)
              : evalTimeSec;
            let chosenBaseCanvas: HTMLCanvasElement | null = null;
            if (baseVid) {
              syncOffscreenVideo(
                clip.id,
                baseVid,
                clip.startTime,
                clip.endTime,
                clip.mediaOffset ?? 0,
                baseEvalTime,
                'base',
                clip.videoDuration,
                isBaseRev,
                baseRampSpeed,
                forceVideoSeek || isBaseFrozen,
                isMasterAllowed &&
                  masterClipId === clip.id &&
                  !isBaseFrozen &&
                  !isBaseRev &&
                  clip.visualEffect !== 'pro-speed-ramp',
                clip
              );
              chosenBaseCanvas = getBufferedVideoCanvas(clip.id, baseVid, clip);
            }
            if (isBaseRev && !isBaseFrozen && clip.src) {
              const vidDur =
                baseVid && Number.isFinite(baseVid.duration) && baseVid.duration > 0.05
                  ? baseVid.duration
                  : clip.videoDuration || 0;
              const { targetTime, trimStart, trimEnd } = computeClipSourceTime({
                clipStart: clip.startTime,
                clipEnd: clip.endTime,
                mediaOffset: clip.mediaOffset ?? 0,
                globalTimeSec: baseEvalTime,
                videoDuration: vidDur,
                clipSpeed: baseRampSpeed ?? speedRef.current,
                isReversed: true,
              });
              const revHit = reverseCacheRef.current?.lookupFrame(
                clip.id,
                buildReverseCacheKey(clip.id, clip.src, trimStart, trimEnd),
                targetTime
              );
              const lastVidTime = videoLastCapturedTimeRef.current.get(clip.id);
              if (
                revHit &&
                (!chosenBaseCanvas ||
                  !baseVid ||
                  baseVid.seeking ||
                  lastVidTime === undefined ||
                  (isExportingRef.current
                    ? Math.abs(lastVidTime - targetTime) > 0.02 &&
                      revHit.diff < Math.abs(lastVidTime - targetTime)
                    : revHit.diff <= Math.abs(lastVidTime - targetTime) + 0.02))
              ) {
                chosenBaseCanvas = revHit.canvas;
              }
            }
            if (chosenBaseCanvas && chosenBaseCanvas.width > 0 && chosenBaseCanvas.height > 0) {
              baseDrawable = chosenBaseCanvas;
              baseW = chosenBaseCanvas.width;
              baseH = chosenBaseCanvas.height;
            }
            if (!baseDrawable) {
              const fallbackUrl =
                clip.thumbnailSrc ||
                baseVid?.getAttribute('data-fallback-thumb') ||
                createVideoPlaceholderDataUrl(clip.name || 'Video Utama');
              if (fallbackUrl) {
                let thumb = imageCacheRef.current.get(fallbackUrl);
                if (!thumb) {
                  thumb = new Image();
                  thumb.src = fallbackUrl;
                  imageCacheRef.current.set(fallbackUrl, thumb);
                }
                if (thumb.complete && thumb.naturalWidth > 0) {
                  baseDrawable = thumb;
                  baseW = thumb.naturalWidth;
                  baseH = thumb.naturalHeight;
                }
              }
            }
          } else {
            const bgImg = imageCacheRef.current.get(clip.src);
            if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
              baseDrawable = bgImg;
              baseW = bgImg.naturalWidth;
              baseH = bgImg.naturalHeight;
            }
          }

          if (baseDrawable && baseW > 0 && baseH > 0) {
            const bCrop = clip.crop || { x: 0, y: 0, w: 1, h: 1 };
            const cropX = Math.max(0, Math.min(0.95, bCrop.x));
            const cropY = Math.max(0, Math.min(0.95, bCrop.y));
            const cropW = Math.max(0.05, Math.min(1 - cropX, bCrop.w));
            const cropH = Math.max(0.05, Math.min(1 - cropY, bCrop.h));
            const croppedIntrinsicW = Math.max(1, baseW * cropW);
            const croppedIntrinsicH = Math.max(1, baseH * cropH);

            const baseRotDeg = (((clip.rotation ?? 0) % 360) + 360) % 360;
            const baseRotRad = (baseRotDeg * Math.PI) / 180;
            const isQuarterTurn = baseRotDeg === 90 || baseRotDeg === 270;

            let dw = W;
            let dh = H;
            let dx = 0;
            let dy = 0;

            if (isQuarterTurn) {
              const fitScale = Math.min(W / croppedIntrinsicH, H / croppedIntrinsicW);
              dw = croppedIntrinsicW * fitScale;
              dh = croppedIntrinsicH * fitScale;
              dx = (W - dw) / 2;
              dy = (H - dh) / 2;
            } else {
              const fitScale = Math.min(W / croppedIntrinsicW, H / croppedIntrinsicH);
              dw = croppedIntrinsicW * fitScale;
              dh = croppedIntrinsicH * fitScale;
              dx = (W - dw) / 2;
              dy = (H - dh) / 2;
            }

            const baseExtTr = computeExtendedEffectTransform(
              clip.visualEffect,
              evalTimeSec,
              clip.startTime,
              clip.endTime,
              W,
              H
            );
            const baseStabProfile =
              STABILIZE_STOPS[baseStabilDeblur.stabilizeLevel] || STABILIZE_STOPS[0];
            if (clip.visualEffect === 'camera-shake') {
              const shakeAtten = 1 - baseStabProfile.compensation * 0.85;
              dx += Math.sin(evalTimeSec * 46) * (W * 0.01) * shakeAtten;
              dy += Math.cos(evalTimeSec * 39) * (H * 0.01) * shakeAtten;
            }

            let finalBaseDrawable: CanvasImageSource = baseDrawable;
            let finalBaseSrcX = cropX * baseW;
            let finalBaseSrcY = cropY * baseH;
            let finalBaseSrcW = croppedIntrinsicW;
            let finalBaseSrcH = croppedIntrinsicH;

            if (isBaseChromaActive) {
              if (!chromaBaseScratchRef.current) {
                chromaBaseScratchRef.current = createChromaScratchBuffer();
              }
              if (chromaBaseScratchRef.current) {
                const ck = clip.chromaKey;
                const keyedBase = isClipChromaKeyActive
                  ? processGenericChromaKeyFrame(
                      chromaBaseScratchRef.current,
                      baseDrawable,
                      finalBaseSrcX,
                      finalBaseSrcY,
                      finalBaseSrcW,
                      finalBaseSrcH,
                      dw,
                      dh,
                      ck?.color || DEFAULT_CHROMA_KEY_CONFIG.color,
                      ck?.similarity ?? DEFAULT_CHROMA_KEY_CONFIG.similarity,
                      ck?.smoothness ?? DEFAULT_CHROMA_KEY_CONFIG.smoothness,
                      isExportingRef.current
                    )
                  : processChromaKeyFrame(
                      chromaBaseScratchRef.current,
                      baseDrawable,
                      finalBaseSrcX,
                      finalBaseSrcY,
                      finalBaseSrcW,
                      finalBaseSrcH,
                      dw,
                      dh,
                      activeHijau.sensitivity,
                      activeHijau.smoothness,
                      activeHijau.spillSuppression,
                      isExportingRef.current
                    );
                finalBaseDrawable = keyedBase;
                finalBaseSrcX = 0;
                finalBaseSrcY = 0;
                finalBaseSrcW = keyedBase.width || dw;
                finalBaseSrcH = keyedBase.height || dh;
              }
            }

            if (clip.cutout?.maskDataUrl && clip.mediaType === 'video') {
              let maskImg = cutoutMaskImgCacheRef.current.get(clip.cutout.maskDataUrl);
              if (!maskImg) {
                maskImg = new Image();
                maskImg.src = clip.cutout.maskDataUrl;
                cutoutMaskImgCacheRef.current.set(clip.cutout.maskDataUrl, maskImg);
              }
              if (maskImg.complete && maskImg.naturalWidth > 0) {
                const mw = Math.max(32, Math.round(dw));
                const mh = Math.max(32, Math.round(dh));
                if (!cutoutBaseScratchRef.current) {
                  cutoutBaseScratchRef.current = document.createElement('canvas');
                }
                const cBuf = cutoutBaseScratchRef.current;
                if (cBuf.width !== mw || cBuf.height !== mh) {
                  cBuf.width = mw;
                  cBuf.height = mh;
                }
                const cCtx = cBuf.getContext('2d');
                if (cCtx) {
                  cCtx.save();
                  cCtx.globalCompositeOperation = 'source-over';
                  cCtx.clearRect(0, 0, mw, mh);
                  cCtx.drawImage(
                    finalBaseDrawable,
                    finalBaseSrcX,
                    finalBaseSrcY,
                    finalBaseSrcW,
                    finalBaseSrcH,
                    0,
                    0,
                    mw,
                    mh
                  );
                  cCtx.globalCompositeOperation = 'destination-in';
                  cCtx.drawImage(maskImg, 0, 0, mw, mh);
                  cCtx.restore();
                  finalBaseDrawable = cBuf;
                  finalBaseSrcX = 0;
                  finalBaseSrcY = 0;
                  finalBaseSrcW = mw;
                  finalBaseSrcH = mh;
                }
              }
            }

            if (clip.bgRemoval?.enabled) {
              const bgCfg = resolveClipBgRemovalConfig(clip);
              const bgClipKey = `base-${clip.id}`;
              if (bgCfg.mode === 'chroma') {
                const keyedBg = applyBgRemovalChromaKeyToCanvas(
                  finalBaseDrawable,
                  finalBaseSrcX,
                  finalBaseSrcY,
                  finalBaseSrcW,
                  finalBaseSrcH,
                  dw,
                  dh,
                  bgCfg,
                  isExportingRef.current
                );
                if (keyedBg) {
                  finalBaseDrawable = keyedBg;
                  finalBaseSrcX = 0;
                  finalBaseSrcY = 0;
                  finalBaseSrcW = keyedBg.width || dw;
                  finalBaseSrcH = keyedBg.height || dh;
                }
              } else {
                const maskFrameKey =
                  clip.mediaType === 'video'
                    ? isExportingRef.current
                      ? `vid:${clip.id}:${Math.round(evalTimeSec * 1000)}`
                      : `vid:${clip.id}:${Math.round(evalTimeSec * 12)}`
                    : `img:${clip.src || clip.id}`;
                if (!isExportingRef.current) {
                  requestLiveBgSegmentation(
                    bgClipKey,
                    finalBaseDrawable,
                    finalBaseSrcX,
                    finalBaseSrcY,
                    finalBaseSrcW,
                    finalBaseSrcH,
                    maskFrameKey,
                    () => {
                      bgRemovalRerenderRef.current?.();
                    }
                  );
                }
                const maskedBg = applyCachedMaskToCanvas(
                  bgClipKey,
                  finalBaseDrawable,
                  finalBaseSrcX,
                  finalBaseSrcY,
                  finalBaseSrcW,
                  finalBaseSrcH,
                  dw,
                  dh,
                  bgCfg
                );
                if (maskedBg) {
                  finalBaseDrawable = maskedBg;
                  finalBaseSrcX = 0;
                  finalBaseSrcY = 0;
                  finalBaseSrcW = maskedBg.width || dw;
                  finalBaseSrcH = maskedBg.height || dh;
                }
              }
            }

            const baseOpticalFlow = normalizeOpticalFlowValue(clip.opticalFlow);
            const stabilEngine =
              baseStabilDeblur.stabilizeLevel > 0 ||
              baseStabilDeblur.deblurAmount > 0 ||
              baseOpticalFlow > 0
                ? getStabilDeblurEngine()
                : null;
            const baseClipTrackKey = `base-${clip.id}`;
            const baseStabRes = stabilEngine
              ? computeRealTimeStabilization(
                  stabilEngine,
                  baseClipTrackKey,
                  finalBaseDrawable,
                  finalBaseSrcX,
                  finalBaseSrcY,
                  finalBaseSrcW,
                  finalBaseSrcH,
                  W,
                  H,
                  evalTimeSec,
                  baseStabilDeblur.stabilizeLevel,
                  baseStabilDeblur.blendAmount,
                  baseStabilDeblur.deblurAmount > 0
                )
              : {
                  offsetX: 0,
                  offsetY: 0,
                  rotationRad: 0,
                  scale: 1,
                  motionDxNorm: 0,
                  motionDyNorm: 0,
                };

            const baseKaburCfg = resolveClipKaburConfig(clip);
            const baseHasKabur =
              isDeblurActive(baseKaburCfg) ||
              isMotionReductionActive(baseKaburCfg) ||
              isGaussianBlurActive(baseKaburCfg);
            if (baseHasKabur) {
              const kaburRes = processClipKaburFrame(
                getKaburEngine(),
                baseClipTrackKey,
                finalBaseDrawable,
                finalBaseSrcX,
                finalBaseSrcY,
                finalBaseSrcW,
                finalBaseSrcH,
                dw,
                dh,
                baseKaburCfg,
                evalTimeSec,
                isExportingRef.current,
                isPlayingRef.current
              );
              if (kaburRes?.canvas) {
                finalBaseDrawable = kaburRes.canvas;
                finalBaseSrcX = 0;
                finalBaseSrcY = 0;
                finalBaseSrcW = kaburRes.canvas.width || dw;
                finalBaseSrcH = kaburRes.canvas.height || dh;
              }
            }

            if (stabilEngine && baseOpticalFlow > 0) {
              const flowedBase = processOpticalFlowFrame(
                stabilEngine,
                baseClipTrackKey,
                finalBaseDrawable,
                finalBaseSrcX,
                finalBaseSrcY,
                finalBaseSrcW,
                finalBaseSrcH,
                dw,
                dh,
                baseOpticalFlow,
                baseStabRes.motionDxNorm,
                baseStabRes.motionDyNorm,
                evalTimeSec,
                isExportingRef.current
              );
              if (flowedBase) {
                finalBaseDrawable = flowedBase;
                finalBaseSrcX = 0;
                finalBaseSrcY = 0;
                finalBaseSrcW = flowedBase.width || dw;
                finalBaseSrcH = flowedBase.height || dh;
              }
            }

            const renderMediaInto = (rCtx: CanvasRenderingContext2D) => {
              rCtx.save();
              if (baseCssFilter) {
                rCtx.filter = baseCssFilter;
              }
              const totalAlpha = Math.max(0, Math.min(1, baseExtTr.opacityMult * baseAnimTr.opacityMult));
              if (totalAlpha < 0.999) {
                rCtx.globalAlpha = totalAlpha;
              }
              if (baseAnimTr.neonGlow) {
                rCtx.shadowColor = '#2ECC71';
                rCtx.shadowBlur = 24;
              }
              if (baseAnimTr.wipeProgress < 0.999) {
                rCtx.beginPath();
                rCtx.rect(0, 0, W * baseAnimTr.wipeProgress, H);
                rCtx.clip();
              }

              const totalBaseRotRad =
                baseRotRad +
                baseExtTr.rotationRad +
                baseStabRes.rotationRad +
                (baseAnimTr.rotationDeg * Math.PI) / 180;
              const totalBaseScaleX =
                baseExtTr.scaleMult *
                baseExtTr.scaleXMult *
                baseStabRes.scale *
                baseAnimTr.scaleMult *
                baseAnimTr.scaleXMult;
              const totalBaseScaleY =
                baseExtTr.scaleMult *
                baseExtTr.scaleYMult *
                baseStabRes.scale *
                baseAnimTr.scaleMult *
                baseAnimTr.scaleYMult;
              const totalBaseOffsetX =
                baseExtTr.offsetX + baseStabRes.offsetX + baseAnimTr.offsetX * W;
              const totalBaseOffsetY =
                baseExtTr.offsetY + baseStabRes.offsetY + baseAnimTr.offsetY * H;

              if (
                totalBaseScaleX !== 1 ||
                totalBaseScaleY !== 1 ||
                totalBaseRotRad !== 0 ||
                totalBaseOffsetX !== 0 ||
                totalBaseOffsetY !== 0
              ) {
                rCtx.translate(W / 2 + totalBaseOffsetX, H / 2 + totalBaseOffsetY);
                rCtx.rotate(totalBaseRotRad);
                rCtx.scale(totalBaseScaleX, totalBaseScaleY);
                rCtx.translate(-W / 2, -H / 2);
              }

              rCtx.drawImage(
                finalBaseDrawable,
                finalBaseSrcX,
                finalBaseSrcY,
                finalBaseSrcW,
                finalBaseSrcH,
                dx,
                dy,
                dw,
                dh
              );
              if (baseAnimTr.glitchShiftPx > 0.5) {
                rCtx.save();
                rCtx.globalAlpha = totalAlpha * 0.42;
                rCtx.drawImage(
                  finalBaseDrawable,
                  finalBaseSrcX,
                  finalBaseSrcY,
                  finalBaseSrcW,
                  finalBaseSrcH,
                  dx + baseAnimTr.glitchShiftPx,
                  dy,
                  dw,
                  dh
                );
                rCtx.restore();
              }

              // Strictly clip ALL Pro & Sains overlays inside the transformed clip frame (dx, dy, dw, dh)!
              if (clip.visualEffect && clip.visualEffect !== 'none') {
                applyCanvasVisualEffectOverlay(
                  rCtx,
                  dx,
                  dy,
                  dw,
                  dh,
                  clip.visualEffect,
                  evalTimeSec,
                  finalBaseDrawable,
                  {
                    srcX: finalBaseSrcX,
                    srcY: finalBaseSrcY,
                    srcW: finalBaseSrcW,
                    srcH: finalBaseSrcH,
                    clipProgress: Math.max(0, Math.min(1, timeInClip / clipDur)),
                  }
                );
              }
              rCtx.restore();
            };

            const hasActiveMask = Boolean(clip.mask && clip.mask.type !== 'none');
            if (hasActiveMask && clip.mask) {
              const contentBuf = ensureScratchCanvas(maskContentScratchRef);
              const alphaBuf = ensureScratchCanvas(maskAlphaScratchRef);
              const cctx = contentBuf.getContext('2d');
              if (cctx) {
                cctx.save();
                cctx.setTransform(1, 0, 0, 1, 0, 0);
                cctx.clearRect(0, 0, W, H);
                cctx.restore();
                renderMediaInto(cctx);
                applyLayarMaskToScratchCanvas(contentBuf, alphaBuf, clip.mask);
                targetCtx.save();
                targetCtx.filter = 'none';
                targetCtx.drawImage(contentBuf, 0, 0, W, H);
                targetCtx.restore();
              }
            } else {
              renderMediaInto(targetCtx);
            }
          }
        }
        targetCtx.restore();
      };

      // 1. Base Backdrop / Video Utama (`Vid` track — supports single clip or dual-clip Transition)
      if (activeTransition) {
        const bufA = ensureScratchCanvas(transitionScratchARef);
        const bufB = ensureScratchCanvas(transitionScratchBRef);
        const ctxA = bufA.getContext('2d');
        const ctxB = bufB.getContext('2d');

        if (ctxA && ctxB) {
          ctxA.save();
          ctxA.setTransform(1, 0, 0, 1, 0, 0);
          ctxA.clearRect(0, 0, W, H);
          ctxA.restore();

          ctxB.save();
          ctxB.setTransform(1, 0, 0, 1, 0, 0);
          ctxB.clearRect(0, 0, W, H);
          ctxB.restore();

          const clipA = activeTransition.clipA as LayarBaseClip;
          const clipB = activeTransition.clipB as LayarBaseClip;
          const clampedTimeA = Math.min(clipA.endTime - 0.01, Math.max(clipA.startTime, timeSec));
          const clampedTimeB = Math.max(clipB.startTime, Math.min(clipB.endTime - 0.01, timeSec));

          drawBaseClipToContext(ctxA, clipA, clampedTimeA, false);
          drawBaseClipToContext(ctxB, clipB, clampedTimeB, false);

          const compositeTransitionBuffers = (
            targetCtx: CanvasRenderingContext2D,
            aBuf: HTMLCanvasElement,
            bBuf: HTMLCanvasElement,
            trType: LayarTransitionType,
            rawT: number,
            isOverlay: boolean
          ) => {
            const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
            targetCtx.save();
            targetCtx.filter = 'none';
            switch (trType) {
              case 'crossfade': {
                if (isOverlay) {
                  targetCtx.globalAlpha = Math.max(0, 1 - ease);
                  targetCtx.drawImage(aBuf, 0, 0, W, H);
                  targetCtx.globalAlpha = ease;
                  targetCtx.drawImage(bBuf, 0, 0, W, H);
                } else {
                  targetCtx.globalAlpha = 1;
                  targetCtx.drawImage(aBuf, 0, 0, W, H);
                  targetCtx.globalAlpha = ease;
                  targetCtx.drawImage(bBuf, 0, 0, W, H);
                }
                break;
              }
              case 'fade-to-black':
              case 'fade-to-white': {
                const rgb = trType === 'fade-to-black' ? '0, 0, 0' : '255, 255, 255';
                const activeBuf = rawT < 0.5 ? aBuf : bBuf;
                const tintAlpha =
                  rawT < 0.5 ? Math.min(1, rawT * 2) : Math.max(0, (1 - rawT) * 2);
                if (isOverlay) {
                  // Tint only the overlay's own pixels so the video underneath stays clean
                  const tCtx = activeBuf.getContext('2d');
                  if (tCtx && tintAlpha > 0.005) {
                    tCtx.save();
                    tCtx.globalCompositeOperation = 'source-atop';
                    tCtx.fillStyle = `rgba(${rgb}, ${tintAlpha.toFixed(3)})`;
                    tCtx.fillRect(0, 0, W, H);
                    tCtx.restore();
                  }
                  targetCtx.globalAlpha = 1;
                  targetCtx.drawImage(activeBuf, 0, 0, W, H);
                } else {
                  targetCtx.globalAlpha = 1;
                  targetCtx.drawImage(activeBuf, 0, 0, W, H);
                  targetCtx.fillStyle = `rgba(${rgb}, ${tintAlpha.toFixed(3)})`;
                  targetCtx.fillRect(0, 0, W, H);
                }
                break;
              }
              case 'slide-left': {
                targetCtx.drawImage(aBuf, -ease * W, 0, W, H);
                targetCtx.drawImage(bBuf, (1 - ease) * W, 0, W, H);
                break;
              }
              case 'slide-right': {
                targetCtx.drawImage(aBuf, ease * W, 0, W, H);
                targetCtx.drawImage(bBuf, -(1 - ease) * W, 0, W, H);
                break;
              }
              case 'slide-up': {
                targetCtx.drawImage(aBuf, 0, -ease * H, W, H);
                targetCtx.drawImage(bBuf, 0, (1 - ease) * H, W, H);
                break;
              }
              case 'wipe': {
                if (isOverlay) {
                  targetCtx.save();
                  targetCtx.beginPath();
                  targetCtx.rect(W * ease, 0, W * (1 - ease), H);
                  targetCtx.clip();
                  targetCtx.drawImage(aBuf, 0, 0, W, H);
                  targetCtx.restore();

                  targetCtx.save();
                  targetCtx.beginPath();
                  targetCtx.rect(0, 0, W * ease, H);
                  targetCtx.clip();
                  targetCtx.drawImage(bBuf, 0, 0, W, H);
                  targetCtx.restore();
                } else {
                  targetCtx.drawImage(aBuf, 0, 0, W, H);
                  targetCtx.save();
                  targetCtx.beginPath();
                  targetCtx.rect(0, 0, W * ease, H);
                  targetCtx.clip();
                  targetCtx.drawImage(bBuf, 0, 0, W, H);
                  targetCtx.restore();
                }
                break;
              }
              case 'zoom-in': {
                const scaleA = 1 + ease * 0.25;
                targetCtx.save();
                targetCtx.globalAlpha = Math.max(0, 1 - ease);
                targetCtx.translate(W / 2, H / 2);
                targetCtx.scale(scaleA, scaleA);
                targetCtx.drawImage(aBuf, -W / 2, -H / 2, W, H);
                targetCtx.restore();

                const scaleB = 0.88 + ease * 0.12;
                targetCtx.save();
                targetCtx.globalAlpha = ease;
                targetCtx.translate(W / 2, H / 2);
                targetCtx.scale(scaleB, scaleB);
                targetCtx.drawImage(bBuf, -W / 2, -H / 2, W, H);
                targetCtx.restore();
                break;
              }
              case 'blur-dissolve': {
                const blurPx = Math.sin(rawT * Math.PI) * 18;
                targetCtx.save();
                targetCtx.filter = blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
                targetCtx.globalAlpha = Math.max(0, 1 - ease);
                targetCtx.drawImage(aBuf, 0, 0, W, H);
                targetCtx.globalAlpha = ease;
                targetCtx.drawImage(bBuf, 0, 0, W, H);
                targetCtx.restore();
                break;
              }
              default: {
                targetCtx.drawImage(rawT < 0.5 ? aBuf : bBuf, 0, 0, W, H);
              }
            }
            targetCtx.restore();
          };

          compositeTransitionBuffers(
            ctx,
            bufA,
            bufB,
            activeTransition.config.type,
            activeTransition.progress,
            false
          );
        }
      } else {
        const activeBase =
          baseClipsRef.current.find(
            (b) =>
              b.endTime > b.startTime &&
              timeSec >= b.startTime &&
              (timeSec < b.endTime ||
                (b.endTime >= totalProjectDurationRef.current && timeSec <= b.endTime))
          ) ||
          baseClipsRef.current.find((b) => b.endTime > b.startTime) ||
          null;
        if (activeBase) {
          drawBaseClipToContext(ctx, activeBase, timeSec, true);
        }
      }

      // Reusable transition compositor for overlay slots L01 -> L05
      const compositeOverlayTransition = (
        targetCtx: CanvasRenderingContext2D,
        aBuf: HTMLCanvasElement,
        bBuf: HTMLCanvasElement,
        trType: LayarTransitionType,
        rawT: number
      ) => {
        const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        targetCtx.save();
        targetCtx.filter = 'none';
        switch (trType) {
          case 'crossfade': {
            targetCtx.globalAlpha = Math.max(0, 1 - ease);
            targetCtx.drawImage(aBuf, 0, 0, W, H);
            targetCtx.globalAlpha = ease;
            targetCtx.drawImage(bBuf, 0, 0, W, H);
            break;
          }
          case 'fade-to-black':
          case 'fade-to-white': {
            const rgb = trType === 'fade-to-black' ? '0, 0, 0' : '255, 255, 255';
            const activeBuf = rawT < 0.5 ? aBuf : bBuf;
            const tintAlpha = rawT < 0.5 ? Math.min(1, rawT * 2) : Math.max(0, (1 - rawT) * 2);
            const tCtx = activeBuf.getContext('2d');
            if (tCtx && tintAlpha > 0.005) {
              tCtx.save();
              tCtx.globalCompositeOperation = 'source-atop';
              tCtx.fillStyle = `rgba(${rgb}, ${tintAlpha.toFixed(3)})`;
              tCtx.fillRect(0, 0, W, H);
              tCtx.restore();
            }
            targetCtx.globalAlpha = 1;
            targetCtx.drawImage(activeBuf, 0, 0, W, H);
            break;
          }
          case 'slide-left': {
            targetCtx.drawImage(aBuf, -ease * W, 0, W, H);
            targetCtx.drawImage(bBuf, (1 - ease) * W, 0, W, H);
            break;
          }
          case 'slide-right': {
            targetCtx.drawImage(aBuf, ease * W, 0, W, H);
            targetCtx.drawImage(bBuf, -(1 - ease) * W, 0, W, H);
            break;
          }
          case 'slide-up': {
            targetCtx.drawImage(aBuf, 0, -ease * H, W, H);
            targetCtx.drawImage(bBuf, 0, (1 - ease) * H, W, H);
            break;
          }
          case 'wipe': {
            targetCtx.save();
            targetCtx.beginPath();
            targetCtx.rect(W * ease, 0, W * (1 - ease), H);
            targetCtx.clip();
            targetCtx.drawImage(aBuf, 0, 0, W, H);
            targetCtx.restore();

            targetCtx.save();
            targetCtx.beginPath();
            targetCtx.rect(0, 0, W * ease, H);
            targetCtx.clip();
            targetCtx.drawImage(bBuf, 0, 0, W, H);
            targetCtx.restore();
            break;
          }
          case 'zoom-in': {
            const scaleA = 1 + ease * 0.25;
            targetCtx.save();
            targetCtx.globalAlpha = Math.max(0, 1 - ease);
            targetCtx.translate(W / 2, H / 2);
            targetCtx.scale(scaleA, scaleA);
            targetCtx.drawImage(aBuf, -W / 2, -H / 2, W, H);
            targetCtx.restore();

            const scaleB = 0.88 + ease * 0.12;
            targetCtx.save();
            targetCtx.globalAlpha = ease;
            targetCtx.translate(W / 2, H / 2);
            targetCtx.scale(scaleB, scaleB);
            targetCtx.drawImage(bBuf, -W / 2, -H / 2, W, H);
            targetCtx.restore();
            break;
          }
          case 'blur-dissolve': {
            const blurPx = Math.sin(rawT * Math.PI) * 18;
            targetCtx.save();
            targetCtx.filter = blurPx > 0.4 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
            targetCtx.globalAlpha = Math.max(0, 1 - ease);
            targetCtx.drawImage(aBuf, 0, 0, W, H);
            targetCtx.globalAlpha = ease;
            targetCtx.drawImage(bBuf, 0, 0, W, H);
            targetCtx.restore();
            break;
          }
          default: {
            targetCtx.drawImage(rawT < 0.5 ? aBuf : bBuf, 0, 0, W, H);
          }
        }
        targetCtx.restore();
      };

      // 2. Render L01 -> L05 in ascending slotIndex order (with per-slot Transitions & Mask support)
      const activeSelectedId = selectedLayerIdRef.current;
      const showCropHandles = isCropModeRef.current && !isExportingRef.current;

      const drawOverlayLayerFrame = (
        destCtx: CanvasRenderingContext2D,
        layer: LayarSlottedLayer,
        evalTimeSec: number,
        allowMasterClock: boolean,
        drawHandles: boolean
      ) => {
        const resolved = getLayerDrawableSource(
          layer,
          evalTimeSec,
          forceVideoSeek,
          allowMasterClock && masterClipId === layer.id
        );
        if (!resolved) return;
        const { drawable, sourceW, sourceH } = resolved;

        const m = getLayerRenderMetrics(layer, sourceW, sourceH, W, H, evalTimeSec);
        const layerAdj = layer.adjustments || adjustmentsRef.current;
        const layerEffCssRaw = getVisualEffectCssFilter(layer.visualEffect, evalTimeSec);
        const layerEffCss = scaleCssFilterIntensity(
          layerEffCssRaw,
          layer.visualEffectIntensityPct ?? 100
        );
        const layerStabilDeblur = resolveClipStabilDeblur(layer);
        const animBlurCss = m.blurPx > 0.2 ? `blur(${m.blurPx.toFixed(1)}px)` : '';
        const layerBgBlurCss =
          layer.bgBlurPx && layer.bgBlurPx > 0.2 ? `blur(${layer.bgBlurPx.toFixed(1)}px)` : '';
        const layerFilterStr = [
          buildCanvasFilterString(filterIdRef.current, layerAdj),
          layerEffCss,
          animBlurCss,
          layerBgBlurCss,
        ]
          .filter((s) => s && s !== 'none')
          .join(' ');

        const layerOpticalFlow = normalizeOpticalFlowValue(layer.opticalFlow);
        const layerStabilEngine =
          layerStabilDeblur.stabilizeLevel > 0 ||
          layerStabilDeblur.deblurAmount > 0 ||
          layerOpticalFlow > 0
            ? getStabilDeblurEngine()
            : null;
        const layerClipTrackKey = `layer-${layer.id}`;
        const layerStabRes = layerStabilEngine
          ? computeRealTimeStabilization(
              layerStabilEngine,
              layerClipTrackKey,
              drawable,
              m.srcX,
              m.srcY,
              m.srcW,
              m.srcH,
              m.finalW,
              m.finalH,
              evalTimeSec,
              layerStabilDeblur.stabilizeLevel,
              layerStabilDeblur.blendAmount,
              layerStabilDeblur.deblurAmount > 0
            )
          : {
              offsetX: 0,
              offsetY: 0,
              rotationRad: 0,
              scale: 1,
              motionDxNorm: 0,
              motionDyNorm: 0,
            };

        const shouldMaskLayer =
          Boolean(layer.mask && layer.mask.type !== 'none') &&
          !(showCropHandles && layer.id === activeSelectedId);

        const isPlainTextLayer =
          layer.layerKind === 'text' &&
          (!layer.textArtPresetId || layer.textArtPresetId === 'plain');
        const textEnv =
          layer.layerKind === 'text'
            ? computeTextAnimEnvelope(
                layer.textAnimation,
                Math.max(0, evalTimeSec - layer.startTime),
                Math.max(0.25, layer.endTime - layer.startTime)
              )
            : null;

        const drawLayerMediaOnto = (targetCtx: CanvasRenderingContext2D) => {
          targetCtx.save();
          if (layerFilterStr) {
            targetCtx.filter = layerFilterStr;
          }
          targetCtx.translate(
            m.centerX + (textEnv ? textEnv.offsetXNorm * m.finalW : 0),
            m.centerY + (textEnv ? textEnv.offsetYNorm * m.finalH : 0)
          );
          targetCtx.rotate(m.rotRad + (textEnv ? textEnv.rotationRad : 0));
          if (textEnv && textEnv.scaleMult !== 1) {
            targetCtx.scale(textEnv.scaleMult, textEnv.scaleMult);
          }
          targetCtx.globalAlpha = m.finalOpacity * (textEnv ? textEnv.opacityMult : 1);

          if (textEnv && textEnv.glowBoost > 0.05 && !isPlainTextLayer) {
            targetCtx.shadowColor = '#C084FC';
            targetCtx.shadowBlur = Math.max(10, 30 * textEnv.glowBoost);
          } else if (m.neonGlow) {
            targetCtx.shadowColor = '#2ECC71';
            targetCtx.shadowBlur = 24;
          }

          const combinedWipe = Math.min(
            m.wipeProgress,
            textEnv && !isPlainTextLayer ? textEnv.wipeProgress : 1
          );
          if (combinedWipe < 0.999) {
            targetCtx.beginPath();
            targetCtx.rect(-m.finalW / 2, -m.finalH / 2, m.finalW * combinedWipe, m.finalH);
            targetCtx.clip();
          } else if (layerStabRes.scale > 1.001) {
            targetCtx.beginPath();
            targetCtx.rect(-m.finalW / 2, -m.finalH / 2, m.finalW, m.finalH);
            targetCtx.clip();
          }

          if (
            layerStabRes.scale > 1.001 ||
            layerStabRes.offsetX !== 0 ||
            layerStabRes.offsetY !== 0 ||
            layerStabRes.rotationRad !== 0
          ) {
            targetCtx.translate(layerStabRes.offsetX, layerStabRes.offsetY);
            targetCtx.rotate(layerStabRes.rotationRad);
            targetCtx.scale(layerStabRes.scale, layerStabRes.scale);
          }

          if (layer.bgColor) {
            targetCtx.fillStyle = layer.bgColor;
            targetCtx.fillRect(-m.finalW / 2, -m.finalH / 2, m.finalW, m.finalH);
          }

          const isLayerClipChroma = Boolean(
            layer.chromaKey?.enabled || layer.visualEffect === 'pro-chroma-key'
          );
          const shouldChromaKeyLayer =
            !isPlainTextLayer &&
            (isLayerClipChroma ||
              (activeHijau.enabled && (layer.mediaType === 'video' || layer.layerKind === 'photo')));

          if (isPlainTextLayer && textEnv) {
            renderTextLayerOnCanvas(
              targetCtx,
              layer.textContent || 'Teks Anda',
              layer.textStyle,
              textEnv,
              m.finalW,
              m.finalH
            );
          } else if (showCropHandles && layer.id === activeSelectedId) {
            const uncroppedBaseW = m.finalW / Math.max(0.05, layer.crop.w);
            const uncroppedBaseH = m.finalH / Math.max(0.05, layer.crop.h);
            const fullOffsetX = -uncroppedBaseW * (layer.crop.x + layer.crop.w / 2);
            const fullOffsetY = -uncroppedBaseH * (layer.crop.y + layer.crop.h / 2);

            targetCtx.save();
            targetCtx.globalAlpha = m.finalOpacity * 0.35;
            targetCtx.drawImage(
              drawable,
              0,
              0,
              sourceW,
              sourceH,
              fullOffsetX,
              fullOffsetY,
              uncroppedBaseW,
              uncroppedBaseH
            );
            targetCtx.restore();

            targetCtx.drawImage(
              drawable,
              m.srcX,
              m.srcY,
              m.srcW,
              m.srcH,
              -m.finalW / 2,
              -m.finalH / 2,
              m.finalW,
              m.finalH
            );
          } else if (shouldChromaKeyLayer) {
            if (!chromaLayerScratchRef.current) {
              chromaLayerScratchRef.current = createChromaScratchBuffer();
            }
            const ck = layer.chromaKey;
            const keyedLayerCanvas = chromaLayerScratchRef.current
              ? isLayerClipChroma
                ? processGenericChromaKeyFrame(
                    chromaLayerScratchRef.current,
                    drawable,
                    m.srcX,
                    m.srcY,
                    m.srcW,
                    m.srcH,
                    m.finalW,
                    m.finalH,
                    ck?.color || DEFAULT_CHROMA_KEY_CONFIG.color,
                    ck?.similarity ?? DEFAULT_CHROMA_KEY_CONFIG.similarity,
                    ck?.smoothness ?? DEFAULT_CHROMA_KEY_CONFIG.smoothness,
                    isExportingRef.current
                  )
                : processChromaKeyFrame(
                    chromaLayerScratchRef.current,
                    drawable,
                    m.srcX,
                    m.srcY,
                    m.srcW,
                    m.srcH,
                    m.finalW,
                    m.finalH,
                    activeHijau.sensitivity,
                    activeHijau.smoothness,
                    activeHijau.spillSuppression,
                    isExportingRef.current
                  )
              : null;
            if (keyedLayerCanvas) {
              let maskedKeyedCanvas: HTMLCanvasElement = keyedLayerCanvas;
              if (layer.cutout?.maskDataUrl && layer.mediaType === 'video') {
                let maskImg = cutoutMaskImgCacheRef.current.get(layer.cutout.maskDataUrl);
                if (!maskImg) {
                  maskImg = new Image();
                  maskImg.src = layer.cutout.maskDataUrl;
                  cutoutMaskImgCacheRef.current.set(layer.cutout.maskDataUrl, maskImg);
                }
                if (maskImg.complete && maskImg.naturalWidth > 0) {
                  const mw = Math.max(32, Math.round(keyedLayerCanvas.width));
                  const mh = Math.max(32, Math.round(keyedLayerCanvas.height));
                  if (!cutoutLayerScratchRef.current) {
                    cutoutLayerScratchRef.current = document.createElement('canvas');
                  }
                  const cBuf = cutoutLayerScratchRef.current;
                  if (cBuf.width !== mw || cBuf.height !== mh) {
                    cBuf.width = mw;
                    cBuf.height = mh;
                  }
                  const cCtx = cBuf.getContext('2d');
                  if (cCtx) {
                    cCtx.save();
                    cCtx.globalCompositeOperation = 'source-over';
                    cCtx.clearRect(0, 0, mw, mh);
                    cCtx.drawImage(keyedLayerCanvas, 0, 0, mw, mh);
                    cCtx.globalCompositeOperation = 'destination-in';
                    cCtx.drawImage(maskImg, 0, 0, mw, mh);
                    cCtx.restore();
                    maskedKeyedCanvas = cBuf;
                  }
                }
              }
              const layerKaburCfgKeyed = resolveClipKaburConfig(layer);
              const layerHasKaburKeyed =
                isDeblurActive(layerKaburCfgKeyed) ||
                isMotionReductionActive(layerKaburCfgKeyed) ||
                isGaussianBlurActive(layerKaburCfgKeyed);
              const kaburKeyedRes = layerHasKaburKeyed
                ? processClipKaburFrame(
                    getKaburEngine(),
                    layerClipTrackKey,
                    maskedKeyedCanvas,
                    0,
                    0,
                    maskedKeyedCanvas.width,
                    maskedKeyedCanvas.height,
                    m.finalW,
                    m.finalH,
                    layerKaburCfgKeyed,
                    evalTimeSec,
                    isExportingRef.current,
                    isPlayingRef.current
                  )
                : null;
              const deblurredKeyed = kaburKeyedRes?.canvas || null;
              let renderedKeyed: CanvasImageSource = deblurredKeyed || maskedKeyedCanvas;
              if (layerStabilEngine && layerOpticalFlow > 0) {
                const flowedKeyed = processOpticalFlowFrame(
                  layerStabilEngine,
                  layerClipTrackKey,
                  renderedKeyed,
                  0,
                  0,
                  deblurredKeyed ? deblurredKeyed.width : maskedKeyedCanvas.width,
                  deblurredKeyed ? deblurredKeyed.height : maskedKeyedCanvas.height,
                  m.finalW,
                  m.finalH,
                  layerOpticalFlow,
                  layerStabRes.motionDxNorm,
                  layerStabRes.motionDyNorm,
                  evalTimeSec,
                  isExportingRef.current
                );
                if (flowedKeyed) renderedKeyed = flowedKeyed;
              }
              targetCtx.drawImage(
                renderedKeyed,
                -m.finalW / 2,
                -m.finalH / 2,
                m.finalW,
                m.finalH
              );
            } else {
              targetCtx.drawImage(
                drawable,
                m.srcX,
                m.srcY,
                m.srcW,
                m.srcH,
                -m.finalW / 2,
                -m.finalH / 2,
                m.finalW,
                m.finalH
              );
            }
          } else {
            const layerKaburCfg = resolveClipKaburConfig(layer);
            const layerHasKabur =
              isDeblurActive(layerKaburCfg) ||
              isMotionReductionActive(layerKaburCfg) ||
              isGaussianBlurActive(layerKaburCfg);
            const kaburLayerRes = layerHasKabur
              ? processClipKaburFrame(
                  getKaburEngine(),
                  layerClipTrackKey,
                  drawable,
                  m.srcX,
                  m.srcY,
                  m.srcW,
                  m.srcH,
                  m.finalW,
                  m.finalH,
                  layerKaburCfg,
                  evalTimeSec,
                  isExportingRef.current,
                  isPlayingRef.current
                )
              : null;
            const deblurredLayer = kaburLayerRes?.canvas || null;
            const flowSrc = deblurredLayer || drawable;
            const flowedLayer =
              layerStabilEngine && layerOpticalFlow > 0
                ? processOpticalFlowFrame(
                    layerStabilEngine,
                    layerClipTrackKey,
                    flowSrc,
                    deblurredLayer ? 0 : m.srcX,
                    deblurredLayer ? 0 : m.srcY,
                    deblurredLayer ? deblurredLayer.width : m.srcW,
                    deblurredLayer ? deblurredLayer.height : m.srcH,
                    m.finalW,
                    m.finalH,
                    layerOpticalFlow,
                    layerStabRes.motionDxNorm,
                    layerStabRes.motionDyNorm,
                    evalTimeSec,
                    isExportingRef.current
                  )
                : null;
            const finalLayerDrawable = flowedLayer || deblurredLayer;
            let drawLayerEl: CanvasImageSource = finalLayerDrawable || drawable;
            let dSrcX = finalLayerDrawable ? 0 : m.srcX;
            let dSrcY = finalLayerDrawable ? 0 : m.srcY;
            let dSrcW = finalLayerDrawable ? finalLayerDrawable.width : m.srcW;
            let dSrcH = finalLayerDrawable ? finalLayerDrawable.height : m.srcH;

            if (layer.cutout?.maskDataUrl && layer.mediaType === 'video') {
              let maskImg = cutoutMaskImgCacheRef.current.get(layer.cutout.maskDataUrl);
              if (!maskImg) {
                maskImg = new Image();
                maskImg.src = layer.cutout.maskDataUrl;
                cutoutMaskImgCacheRef.current.set(layer.cutout.maskDataUrl, maskImg);
              }
              if (maskImg.complete && maskImg.naturalWidth > 0) {
                const mw = Math.max(32, Math.round(m.finalW));
                const mh = Math.max(32, Math.round(m.finalH));
                if (!cutoutLayerScratchRef.current) {
                  cutoutLayerScratchRef.current = document.createElement('canvas');
                }
                const cBuf = cutoutLayerScratchRef.current;
                if (cBuf.width !== mw || cBuf.height !== mh) {
                  cBuf.width = mw;
                  cBuf.height = mh;
                }
                const cCtx = cBuf.getContext('2d');
                if (cCtx) {
                  cCtx.save();
                  cCtx.globalCompositeOperation = 'source-over';
                  cCtx.clearRect(0, 0, mw, mh);
                  cCtx.drawImage(drawLayerEl, dSrcX, dSrcY, dSrcW, dSrcH, 0, 0, mw, mh);
                  cCtx.globalCompositeOperation = 'destination-in';
                  cCtx.drawImage(maskImg, 0, 0, mw, mh);
                  cCtx.restore();
                  drawLayerEl = cBuf;
                  dSrcX = 0;
                  dSrcY = 0;
                  dSrcW = mw;
                  dSrcH = mh;
                }
              }
            }

            if (layer.bgRemoval?.enabled) {
              const bgCfg = resolveClipBgRemovalConfig(layer);
              const bgLayerKey = `layer-${layer.id}`;
              if (bgCfg.mode === 'chroma') {
                const keyedBg = applyBgRemovalChromaKeyToCanvas(
                  drawLayerEl,
                  dSrcX,
                  dSrcY,
                  dSrcW,
                  dSrcH,
                  m.finalW,
                  m.finalH,
                  bgCfg,
                  isExportingRef.current
                );
                if (keyedBg) {
                  drawLayerEl = keyedBg;
                  dSrcX = 0;
                  dSrcY = 0;
                  dSrcW = keyedBg.width || m.finalW;
                  dSrcH = keyedBg.height || m.finalH;
                }
              } else {
                const maskFrameKey =
                  layer.mediaType === 'video'
                    ? isExportingRef.current
                      ? `vid:${layer.id}:${Math.round(evalTimeSec * 1000)}`
                      : `vid:${layer.id}:${Math.round(evalTimeSec * 12)}`
                    : `img:${layer.src || layer.id}`;
                if (!isExportingRef.current) {
                  requestLiveBgSegmentation(
                    bgLayerKey,
                    drawLayerEl,
                    dSrcX,
                    dSrcY,
                    dSrcW,
                    dSrcH,
                    maskFrameKey,
                    () => {
                      bgRemovalRerenderRef.current?.();
                    }
                  );
                }
                const maskedBg = applyCachedMaskToCanvas(
                  bgLayerKey,
                  drawLayerEl,
                  dSrcX,
                  dSrcY,
                  dSrcW,
                  dSrcH,
                  m.finalW,
                  m.finalH,
                  bgCfg
                );
                if (maskedBg) {
                  drawLayerEl = maskedBg;
                  dSrcX = 0;
                  dSrcY = 0;
                  dSrcW = maskedBg.width || m.finalW;
                  dSrcH = maskedBg.height || m.finalH;
                }
              }
            }

            if (drawLayerEl !== drawable || finalLayerDrawable) {
              targetCtx.drawImage(
                drawLayerEl,
                dSrcX,
                dSrcY,
                dSrcW,
                dSrcH,
                -m.finalW / 2,
                -m.finalH / 2,
                m.finalW,
                m.finalH
              );
            } else {
              targetCtx.drawImage(
                drawable,
                m.srcX,
                m.srcY,
                m.srcW,
                m.srcH,
                -m.finalW / 2,
                -m.finalH / 2,
                m.finalW,
                m.finalH
              );
            }
            if (m.glitchShiftPx > 0.5) {
              targetCtx.save();
              targetCtx.globalAlpha = 0.4;
              targetCtx.drawImage(
                drawable,
                m.srcX,
                m.srcY,
                m.srcW,
                m.srcH,
                -m.finalW / 2 + m.glitchShiftPx,
                -m.finalH / 2,
                m.finalW,
                m.finalH
              );
              targetCtx.restore();
            }
          }

          if (layer.visualEffect && layer.visualEffect !== 'none') {
            const layerDur = Math.max(0.2, layer.endTime - layer.startTime);
            const layerProg = Math.max(0, Math.min(1, (evalTimeSec - layer.startTime) / layerDur));
            applyCanvasVisualEffectOverlay(
              targetCtx,
              -m.finalW / 2,
              -m.finalH / 2,
              m.finalW,
              m.finalH,
              layer.visualEffect,
              evalTimeSec,
              drawable,
              {
                srcX: m.srcX,
                srcY: m.srcY,
                srcW: m.srcW,
                srcH: m.srcH,
                clipProgress: layerProg,
              }
            );
          }
          targetCtx.restore();
        };

        if (shouldMaskLayer && layer.mask) {
          const contentBuf = ensureScratchCanvas(maskContentScratchRef);
          const alphaBuf = ensureScratchCanvas(maskAlphaScratchRef);
          const cctx = contentBuf.getContext('2d');
          if (cctx) {
            cctx.save();
            cctx.setTransform(1, 0, 0, 1, 0, 0);
            cctx.clearRect(0, 0, W, H);
            cctx.restore();
            drawLayerMediaOnto(cctx);
            applyLayarMaskToScratchCanvas(contentBuf, alphaBuf, layer.mask);
            destCtx.save();
            destCtx.filter = 'none';
            destCtx.globalAlpha = 1;
            destCtx.drawImage(contentBuf, 0, 0, W, H);
            destCtx.restore();
          }
        } else {
          drawLayerMediaOnto(destCtx);
        }

        if (drawHandles && !isExportingRef.current && layer.id === activeSelectedId) {
          destCtx.save();
          destCtx.filter = 'none';
          destCtx.translate(m.centerX, m.centerY);
          destCtx.rotate(m.rotRad);
          destCtx.globalAlpha = 1;
          destCtx.strokeStyle = showCropHandles ? '#2ECC71' : '#4F46E5';
          destCtx.lineWidth = 3;
          if (showCropHandles) destCtx.setLineDash([8, 6]);
          destCtx.strokeRect(-m.finalW / 2, -m.finalH / 2, m.finalW, m.finalH);
          destCtx.setLineDash([]);

          const handleSize = 14;
          const corners = [
            [-m.finalW / 2, -m.finalH / 2],
            [m.finalW / 2, -m.finalH / 2],
            [-m.finalW / 2, m.finalH / 2],
            [m.finalW / 2, m.finalH / 2],
          ];
          corners.forEach(([cx, cy]) => {
            destCtx.fillStyle = '#FFFFFF';
            destCtx.strokeStyle = showCropHandles ? '#2ECC71' : '#4F46E5';
            destCtx.lineWidth = 3;
            destCtx.fillRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
            destCtx.strokeRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
          });

          if (!showCropHandles && !layer.locked) {
            destCtx.beginPath();
            destCtx.moveTo(0, -m.finalH / 2);
            destCtx.lineTo(0, -m.finalH / 2 - 26);
            destCtx.strokeStyle = '#4F46E5';
            destCtx.lineWidth = 2.5;
            destCtx.stroke();

            destCtx.beginPath();
            destCtx.arc(0, -m.finalH / 2 - 32, 8, 0, Math.PI * 2);
            destCtx.fillStyle = '#4F46E5';
            destCtx.fill();
            destCtx.strokeStyle = '#FFFFFF';
            destCtx.lineWidth = 2;
            destCtx.stroke();
          }
          destCtx.restore();
        }
      };

      const slotOrder: readonly LayarLayerSlotIndex[] = LAYER_SLOT_INDICES;
      const slotTransitionedIds = new Set<string>();

      for (const sIdx of slotOrder) {
        const slotVisibleLayers = layersRef.current
          .filter((l) => l.slotIndex === sIdx && l.visible && l.endTime > l.startTime)
          .sort((a, b) => a.startTime - b.startTime);
        const slotAllLayers = layersRef.current.filter((l) => l.slotIndex === sIdx);
        const slotTr = findActiveTransitionAtTime(slotVisibleLayers, timeSec);

        if (slotTr) {
          const layerA = slotTr.clipA as LayarSlottedLayer;
          const layerB = slotTr.clipB as LayarSlottedLayer;
          slotTransitionedIds.add(layerA.id);
          slotTransitionedIds.add(layerB.id);
          const bufA = ensureScratchCanvas(transitionScratchARef);
          const bufB = ensureScratchCanvas(transitionScratchBRef);
          const ctxA = bufA.getContext('2d');
          const ctxB = bufB.getContext('2d');
          if (ctxA && ctxB) {
            ctxA.save();
            ctxA.setTransform(1, 0, 0, 1, 0, 0);
            ctxA.clearRect(0, 0, W, H);
            ctxA.restore();

            ctxB.save();
            ctxB.setTransform(1, 0, 0, 1, 0, 0);
            ctxB.clearRect(0, 0, W, H);
            ctxB.restore();

            const tA = Math.min(layerA.endTime - 0.01, Math.max(layerA.startTime, timeSec));
            const tB = Math.max(layerB.startTime, Math.min(layerB.endTime - 0.01, timeSec));
            drawOverlayLayerFrame(ctxA, layerA, tA, false, false);
            drawOverlayLayerFrame(ctxB, layerB, tB, false, false);
            compositeOverlayTransition(ctx, bufA, bufB, slotTr.config.type, slotTr.progress);
          }
        }

        for (const layer of slotAllLayers) {
          if (slotTransitionedIds.has(layer.id)) continue;
          const inRange =
            timeSec >= layer.startTime &&
            (timeSec < layer.endTime ||
              (layer.endTime >= totalProjectDurationRef.current && timeSec <= layer.endTime));

          if (!layer.visible || !inRange) {
            videoActiveRangeRef.current.set(layer.id, false);
            if (layer.mediaType === 'video') {
              const vid = videoCacheRef.current.get(layer.id);
              if (vid && !vid.paused) {
                try {
                  vid.pause();
                } catch {
                  // ignore
                }
              }
            }
            continue;
          }
          drawOverlayLayerFrame(ctx, layer, timeSec, true, true);
        }
      }

      // 3. Render Active Sari Kata / Subtitle Cue
      const activeSub = subtitlesRef.current.find(
        (s) => timeSec >= s.startTime && timeSec <= s.endTime && s.text.trim().length > 0
      );
      if (activeSub) {
        ctx.save();
        ctx.font = `bold ${Math.round(Math.min(W, H) * 0.036)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const metrics = ctx.measureText(activeSub.text);
        const padX = 28;
        const boxW = Math.min(W - 40, metrics.width + padX * 2);
        const boxH = Math.round(Math.min(W, H) * 0.075);
        const bx = (W - boxW) / 2;
        const by = H - boxH - 28;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 12);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(activeSub.text, W / 2, by + boxH / 2, W - 70);
        ctx.restore();
      }
    },
    [
      getBufferedVideoCanvas,
      getLayerDrawableSource,
      getLayerRenderMetrics,
      getKaburEngine,
      getMasterVideoClipAtTime,
      getStabilDeblurEngine,
      syncOffscreenVideo,
    ]
  );

  // Rule 3: ONLY update mainCanvas.width and mainCanvas.height when aspectRatio changes (never inside rAF loop)
  useEffect(() => {
    const mainCanvas = canvasRef.current;
    if (!mainCanvas) return;
    const dims = ASPECT_RATIO_DIMENSIONS[aspectRatio];
    if (mainCanvas.width !== dims.width || mainCanvas.height !== dims.height) {
      mainCanvas.width = dims.width;
      mainCanvas.height = dims.height;
    }
    renderCanvasFrame(playheadRef.current);
  }, [aspectRatio, renderCanvasFrame]);

  useEffect(() => {
    bgRemovalRerenderRef.current = () => {
      if (!isExportingRef.current) {
        renderCanvasFrame(playheadRef.current);
      }
    };
    return () => {
      bgRemovalRerenderRef.current = null;
    };
  }, [renderCanvasFrame]);

  useEffect(() => {
    if (isPlayingRef.current || isExportingRef.current) return;
    renderCanvasFrame(playhead);
  }, [
    layers,
    selectedLayerId,
    playhead,
    isCropMode,
    isExporting,
    baseClips,
    selectedBaseClipId,
    filterId,
    adjustments,
    subtitles,
    hijauConfig,
    renderCanvasFrame,
  ]);

  // Background pre-extraction & cleanup for clips with "Undur" (Reverse) enabled
  useEffect(() => {
    const revMgr = getReverseCacheManager();
    const activeReversedIds = new Set<string>();

    const scheduleClipReverseCache = (clip: {
      id: string;
      src: string | null;
      mediaType?: LayarMediaType;
      startTime: number;
      endTime: number;
      mediaOffset?: number;
      videoDuration?: number;
      speed?: number;
      reversed?: boolean;
      visualEffect?: LayarVisualEffectId;
    }) => {
      const isRev = Boolean(clip.reversed) || clip.visualEffect === 'pro-reverse-motion';
      if (!isRev || clip.mediaType !== 'video' || !clip.src || clip.endTime <= clip.startTime) {
        return;
      }
      activeReversedIds.add(clip.id);
      const cachedVid = videoCacheRef.current.get(clip.id);
      const vidDur =
        cachedVid && Number.isFinite(cachedVid.duration) && cachedVid.duration > 0.05
          ? cachedVid.duration
          : clip.videoDuration || 0;
      if (vidDur <= 0.05) return;
      const { trimStart, trimEnd } = computeClipSourceTime({
        clipStart: clip.startTime,
        clipEnd: clip.endTime,
        mediaOffset: clip.mediaOffset ?? 0,
        globalTimeSec: clip.startTime,
        videoDuration: vidDur,
        clipSpeed: clip.speed ?? speedRef.current,
        isReversed: true,
      });
      void revMgr.ensureExtracted({
        clipId: clip.id,
        src: clip.src,
        trimStart,
        trimEnd,
        targetFps,
        maxDim: 480,
        maxFrames: 160,
        onFrameChunk: () => {
          if (!isPlayingRef.current && !isExportingRef.current) {
            renderCanvasFrame(playheadRef.current);
          }
        },
      });
    };

    for (const b of baseClips) scheduleClipReverseCache(b);
    for (const l of layers) scheduleClipReverseCache(l);

    for (const b of baseClips) {
      if (!activeReversedIds.has(b.id)) revMgr.clearClip(b.id);
    }
    for (const l of layers) {
      if (!activeReversedIds.has(l.id)) revMgr.clearClip(l.id);
    }
  }, [baseClips, layers, targetFps, getReverseCacheManager, renderCanvasFrame]);

  // Rule 1: Master Clock Driven by Active Video (Eliminates Clock Tug-of-War & Micro-Looping)
  // Uses active `<video>.currentTime` as the authoritative Master Clock when a video is playing;
  // only falls back to `performance.now()` delta-time on image/audio-only timeline segments.
  useEffect(() => {
    if (!isPlaying || isExporting) return;

    let rafId = 0;
    let cancelled = false;
    let lastTimestamp = performance.now();

    // Sync video currentTime and start native playback once when playback starts
    renderCanvasFrame(playheadRef.current, true);

    const step = (now: number) => {
      if (cancelled) return;

      const activeFps = targetFpsRef.current;
      const isUnlimited = activeFps === 'unlimited';
      const targetInterval = isUnlimited ? 0 : 1000 / activeFps;
      const delta = now - lastTimestamp;

      if (isUnlimited || delta >= targetInterval - 0.5) {
        const effectiveDeltaMs = isUnlimited
          ? Math.min(Math.max(0, delta), 100)
          : Math.min(Math.max(targetInterval, delta), 100);
        const fallbackDtSec = (effectiveDeltaMs / 1000) * speedRef.current;
        lastTimestamp = isUnlimited ? now : now - (delta % targetInterval);

        const currentPlayhead = playheadRef.current;
        if (isUserScrollingTimelineRef.current || timelinePinchRef.current.active) {
          if (!cancelled) {
            rafId = requestAnimationFrame(step);
          }
          return;
        }
        const masterVideoPlayhead = readAuthoritativeVideoPlayhead(currentPlayhead);
        let nextTime =
          masterVideoPlayhead !== null
            ? masterVideoPlayhead
            : currentPlayhead + fallbackDtSec;

        const activeProjectDur = totalProjectDurationRef.current;
        if (nextTime >= activeProjectDur) {
          nextTime = activeProjectDur;
          playheadRef.current = nextTime;
          setPlayhead(nextTime);
          scrollTimelineToTime(nextTime);
          isPlayingRef.current = false;
          setIsPlaying(false);
          stopAudioEngine();
          renderCanvasFrame(nextTime, true);
          return;
        }

        playheadRef.current = nextTime;
        setPlayhead(nextTime);
        scrollTimelineToTime(nextTime);
        renderCanvasFrame(nextTime, false);
      }

      if (!cancelled) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [
    isPlaying,
    isExporting,
    targetFps,
    readAuthoritativeVideoPlayhead,
    renderCanvasFrame,
    scrollTimelineToTime,
    stopAudioEngine,
  ]);

  const handleTogglePlay = async () => {
    if (isExporting) return;
    if (isPlaying) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      stopAudioEngine();
      renderCanvasFrame(playheadRef.current, true);
    } else {
      const activeProjectDur = totalProjectDurationRef.current;
      const startFrom = playhead >= activeProjectDur - 0.05 ? 0 : playhead;
      if (startFrom !== playhead) {
        setPlayhead(startFrom);
        playheadRef.current = startFrom;
        scrollTimelineToTime(startFrom);
      }
      if (alwaysOnDisplayEnabled) {
        void requestScreenWakeLock();
      }
      try {
        await ensureAudioContext();
      } catch {
        // ignore if audio context unavailable
      }
      isPlayingRef.current = true;
      setIsPlaying(true);
      await startAudioEngineAt(startFrom, playbackSpeed);
    }
  };

  const handleSeek = async (newTime: number) => {
    const clamped = Math.max(0, Math.min(totalProjectDurationRef.current, newTime));
    setPlayhead(clamped);
    playheadRef.current = clamped;
    scrollTimelineToTime(clamped);
    renderCanvasFrame(clamped, true);
    if (isPlaying) {
      await startAudioEngineAt(clamped, playbackSpeed);
    }
  };

  const handleSpeedChange = async (newSpeed: number) => {
    const clampedSpeed = Math.max(0.5, Math.min(8, newSpeed));
    setPlaybackSpeed(clampedSpeed);
    speedRef.current = clampedSpeed;
    if (isPlaying) {
      await startAudioEngineAt(playheadRef.current, clampedSpeed);
    }
  };

  const lastExportedVideoRef = useRef<{
    blob: Blob;
    fileName: string;
    mimeType: 'video/mp4' | 'video/webm';
  } | null>(null);

  // Rule 4: Deterministic Export Recording Loop
  // MP4 uses WebCodecs + mp4-muxer (ISO BMFF) with offline audio mixing & MediaRecorder video/mp4 fallback;
  // WebM uses MediaRecorder with VP9/VP8 + Web Audio synchronization.
  const handleExportWebM = async (
    requestedFormat?: 'webm' | 'mp4' | 'gif',
    settingsOverride?: LayarExportSettings
  ) => {
    if (isExportingRef.current || isExporting) return;
    const canvas = canvasRef.current;
    if (!canvas) {
      showToast('Kanvas video belum sedia untuk dieksport.');
      return;
    }

    if (alwaysOnDisplayEnabled) {
      void requestScreenWakeLock();
    }

    const activeCfg: LayarExportSettings = settingsOverride || exportSettings;
    const targetFormat: 'mp4' | 'webm' | 'gif' =
      requestedFormat || (exportFormatChoice === 'gif' ? 'webm' : exportFormatChoice);
    setExportFormatChoice(targetFormat);

    // Ensure canvas has valid non-zero dimensions before encoding/capture
    const aspectDims = ASPECT_RATIO_DIMENSIONS[aspectRatio] || { width: 1280, height: 720 };
    if (canvas.width < 2 || canvas.height < 2) {
      canvas.width = aspectDims.width;
      canvas.height = aspectDims.height;
    }
    const origCanvasWidth = canvas.width;
    const origCanvasHeight = canvas.height;

    const targetShortSide =
      targetFormat === 'gif'
        ? getGifShortSidePx(activeCfg.gifResolution)
        : getVideoShortSidePx(activeCfg.videoResolution);
    const targetExportDims = computeExportDimensionsForAspect(
      aspectDims.width,
      aspectDims.height,
      targetShortSide
    );
    const exportBitrateBps = activeCfg.videoBitrateMbps * 1_000_000;

    const safeFileName =
      (projectTitle || 'layar-video')
        .trim()
        .replace(/[^a-zA-Z0-9-_]+/g, '_') || 'layar-video';

    const triggerBlobDownload = async (
      rawBlob: Blob,
      ext: 'mp4' | 'webm' | 'gif',
      customMsg?: string
    ) => {
      const strictMime: 'video/mp4' | 'video/webm' | 'image/gif' =
        ext === 'mp4' ? 'video/mp4' : ext === 'gif' ? 'image/gif' : 'video/webm';
      const strictBlob = new Blob([rawBlob], { type: strictMime });
      if (!strictBlob || strictBlob.size === 0) {
        showToast(
          `Ralat: Fail .${ext} (${strictMime}) kosong (0-bait). Tiada fail disimpan.`
        );
        return;
      }

      const timestamp = Date.now();
      const downloadFileName = `layar-export-${safeFileName}-${timestamp}.${ext}`;
      if (ext !== 'gif') {
        lastExportedVideoRef.current = {
          blob: strictBlob,
          fileName: downloadFileName,
          mimeType: strictMime as 'video/mp4' | 'video/webm',
        };
      }

      const mbSize = (strictBlob.size / (1024 * 1024)).toFixed(2);
      const folderSave = await saveBlobToConnectedDeviceFolder(
        strictBlob,
        downloadFileName
      );
      if (folderSave.saved) {
        showToast(
          customMsg ||
            `Eksport ${ext.toUpperCase()} selesai & disimpan ke folder "${folderSave.folderName}": ${downloadFileName} (${targetExportDims.width}×${targetExportDims.height}, ${mbSize} MB)`
        );
        return;
      }

      const dlRes = triggerReliableBlobDownload(
        strictBlob,
        downloadFileName,
        20000
      );
      if (!dlRes.ok) {
        showToast(
          dlRes.error ||
            `Ralat memuat turun fail ${downloadFileName} (${strictMime}).`
        );
        return;
      }

      console.info(
        `[Layar Export] Saved file: ${downloadFileName} | MIME: ${strictBlob.type} | Size: ${strictBlob.size} bytes`
      );
      showToast(
        customMsg ||
          `Eksport ${ext.toUpperCase()} selesai: ${downloadFileName} (${targetExportDims.width}×${targetExportDims.height}, ${mbSize} MB) dimuat turun!`
      );
    };

    const pauseAllCachedVideos = () => {
      videoCacheRef.current.forEach((vid) => {
        try {
          if (!vid.paused) vid.pause();
        } catch {
          // ignore
        }
      });
    };

    isPlayingRef.current = false;
    setIsPlaying(false);
    stopAudioEngine();
    exportAbortRef.current = false;
    setIsExporting(true);
    isExportingRef.current = true;
    setExportProgress(1);
    setPlayhead(0);
    playheadRef.current = 0;

    try {
      // 1. Seek active <video> elements once to t = 0 and wait for readyState >= 2 before recording starts
      const videos = Array.from(videoCacheRef.current.values());
      if (videos.length > 0) {
        await Promise.all(
          videos.map(
            (vid) =>
              new Promise<void>((res) => {
                if (vid.getAttribute('data-failed') === 'true') {
                  res();
                  return;
                }
                const done = () => {
                  vid.removeEventListener('seeked', done);
                  vid.removeEventListener('loadeddata', done);
                  vid.removeEventListener('canplay', done);
                  vid.removeEventListener('error', done);
                  res();
                };
                vid.addEventListener('seeked', done);
                vid.addEventListener('loadeddata', done);
                vid.addEventListener('canplay', done);
                vid.addEventListener('error', done);
                try {
                  vid.pause();
                  vid.currentTime = 0;
                } catch {
                  done();
                  return;
                }
                if (vid.readyState >= 2 && !vid.seeking) {
                  setTimeout(done, 40);
                } else {
                  setTimeout(done, 800);
                }
              })
          )
        );
      }

      // Apply user-configured fixed FPS from Tetapan Resolusi (Video: 24/25/30/50/60, GIF: 8/10/15)
      const exportCaptureFps: number =
        targetFormat === 'gif' ? activeCfg.gifFps : activeCfg.videoFps;
      setExportActiveFps(exportCaptureFps);

      // Compute exact active timeline duration from real clips (zero padded black tail)
      const visualEndTimes = [
        ...baseClipsRef.current
          .filter((b) => Number.isFinite(b.endTime) && b.endTime > b.startTime)
          .map((b) => b.endTime),
        ...layersRef.current
          .filter((l) => l.visible && Number.isFinite(l.endTime) && l.endTime > l.startTime)
          .map((l) => l.endTime),
        ...subtitlesRef.current
          .filter(
            (s) =>
              Number.isFinite(s.endTime) &&
              s.endTime > s.startTime &&
              s.text.trim().length > 0
          )
          .map((s) => s.endTime),
      ];
      const audioEndTimes = audioTracksRef.current
        .filter((a) => !a.muted && Number.isFinite(a.trimEnd) && a.trimEnd > a.trimStart)
        .map((a) => a.trimEnd);
      const exportTotalDur =
        visualEndTimes.length > 0
          ? Math.max(0.25, Number(Math.max(...visualEndTimes).toFixed(3)))
          : audioEndTimes.length > 0
          ? Math.max(0.25, Number(Math.max(...audioEndTimes).toFixed(3)))
          : Math.max(0.5, totalProjectDurationRef.current);

      const safeExportSpeed = Math.max(0.5, Math.min(8, speedRef.current));
      const expectedTotalFrames = Math.max(
        1,
        Math.round((exportTotalDur / safeExportSpeed) * exportCaptureFps)
      );
      setExportFrameLabel(`Bingkai 0 / ${expectedTotalFrames}`);

      // Helper to decode embedded audio from a video clip (Vid or L01..L05) into an AudioBuffer
      const decodeVideoClipAudioBuffer = async (
        clipId: string,
        src?: string,
        mediaBlobKey?: string
      ): Promise<AudioBuffer | null> => {
        const cacheKey = mediaBlobKey || src || clipId;
        if (videoDecodedAudioCacheRef.current.has(cacheKey)) {
          return videoDecodedAudioCacheRef.current.get(cacheKey) || null;
        }
        try {
          let arrBuf: ArrayBuffer | null = null;
          if (mediaBlobKey) {
            const storedBlob = await loadLayarMediaBlob(mediaBlobKey);
            if (storedBlob && storedBlob.size > 0) {
              arrBuf = await storedBlob.arrayBuffer();
            }
          }
          if (!arrBuf && src) {
            const res = await fetch(src);
            if (res.ok) {
              arrBuf = await res.arrayBuffer();
            }
          }
          if (!arrBuf || arrBuf.byteLength === 0) {
            return null;
          }

          const OfflineCtx =
            window.OfflineAudioContext ||
            (
              window as unknown as {
                webkitOfflineAudioContext?: typeof OfflineAudioContext;
              }
            ).webkitOfflineAudioContext;
          const decodeCtx = OfflineCtx
            ? new OfflineCtx(2, 48_000, 48_000)
            : await ensureAudioContext();
          const decoded = await decodeCtx.decodeAudioData(arrBuf.slice(0));
          if (decoded && decoded.duration > 0 && decoded.numberOfChannels > 0) {
            videoDecodedAudioCacheRef.current.set(cacheKey, decoded);
            return decoded;
          }
        } catch {
          // Video clip has no audio stream or container could not be decoded as audio
        }
        videoDecodedAudioCacheRef.current.set(cacheKey, null);
        return null;
      };

      // Collect all active, unmuted audio sources: Aud01, Aud02, Vid (baseClips), and L01..L05 (layers)
      const collectAllActiveExportAudioTracks = async (): Promise<
        Array<LayarAudioTrack & { loop?: boolean }>
      > => {
        exportDecodedVideoIdsRef.current.clear();
        const combinedTracks: Array<LayarAudioTrack & { loop?: boolean }> = [];

        const OfflineCtx =
          window.OfflineAudioContext ||
          (
            window as unknown as {
              webkitOfflineAudioContext?: typeof OfflineAudioContext;
            }
          ).webkitOfflineAudioContext;
        const synthCtx = OfflineCtx
          ? (new OfflineCtx(
              2,
              Math.max(1, Math.ceil(Math.max(TIMELINE_DURATION_SEC, exportTotalDur) * 44100)),
              44100
            ) as unknown as AudioContext)
          : null;

        // A. Timeline Audio Lanes (Aud01 & Aud02)
        for (const tr of audioTracksRef.current) {
          if (tr.muted || tr.volume <= 0.001 || tr.trimEnd <= tr.trimStart) {
            continue;
          }
          let buf = tr.buffer;
          if (!buf && tr.mediaBlobKey) {
            try {
              const storedBlob = await loadLayarMediaBlob(tr.mediaBlobKey);
              if (storedBlob && storedBlob.size > 0) {
                const arrBuf = await storedBlob.arrayBuffer();
                const decodeCtx =
                  synthCtx || (await ensureAudioContext());
                buf = await decodeCtx.decodeAudioData(arrBuf.slice(0));
              }
            } catch {
              // ignore
            }
          }
          if (!buf && tr.synthPresetId && synthCtx) {
            try {
              buf = generateSynthAudioBuffer(
                synthCtx,
                tr.synthPresetId,
                Math.max(TIMELINE_DURATION_SEC, exportTotalDur)
              );
            } catch {
              // ignore
            }
          }
          if (buf && buf.duration > 0) {
            const isLoop =
              Boolean(tr.synthPresetId) ||
              Boolean(tr.sourceLabel?.includes('Loop')) ||
              Boolean(tr.sourceLabel?.includes('Pratetap'));
            combinedTracks.push({
              ...tr,
              buffer: buf,
              loop: isLoop,
            });
          }
        }

        // B. Base Video Track (`Vid` / baseClips) — respects `trackAudioMap['base']`
        const baseAudioCfg = trackAudioMapRef.current['base'] ?? {
          volume: 0.9,
          muted: false,
        };
        if (!baseAudioCfg.muted && baseAudioCfg.volume > 0.001) {
          for (const b of baseClipsRef.current) {
            if (
              b.mediaType !== 'video' ||
              Boolean(b.reversed) ||
              b.visualEffect === 'pro-reverse-motion' ||
              b.visualEffect === 'sains-time-freeze' ||
              b.endTime <= b.startTime ||
              (!b.src && !b.mediaBlobKey)
            ) {
              continue;
            }
            const decodedVidBuf = await decodeVideoClipAudioBuffer(
              b.id,
              b.src ?? undefined,
              b.mediaBlobKey
            );
            if (decodedVidBuf && decodedVidBuf.duration > 0) {
              exportDecodedVideoIdsRef.current.add(b.id);
              const clipEffSpeed = Math.max(
                0.5,
                Math.min(8, b.speed ?? speedRef.current)
              );
              const mediaOff = Math.max(0, b.mediaOffset ?? 0);
              const requiredDur =
                (b.endTime - b.startTime) * clipEffSpeed + mediaOff;
              const shouldLoop =
                decodedVidBuf.duration > 0.05 &&
                requiredDur > decodedVidBuf.duration + 0.05;
              combinedTracks.push({
                id: `export-vid-base-${b.id}`,
                slotIndex: 0,
                name: b.name || 'Audio Video Utama',
                sourceLabel: 'Audio Video Utama',
                volume: Math.max(0, Math.min(3, baseAudioCfg.volume)),
                muted: false,
                trimStart: b.startTime,
                trimEnd: b.endTime,
                duration: decodedVidBuf.duration,
                waveformPeaks: [],
                buffer: decodedVidBuf,
                bufferOffset: mediaOff,
                speed: clipEffSpeed,
                loop: shouldLoop,
                noiseReduction: b.noiseReduction ?? 0,
                volumeBoostPct: b.volumeBoostPct ?? 100,
              });
            }
          }
        }

        // C. Slotted Video Overlay Layers (`L01..L05` / layers) — respects `trackAudioMap['slot-0'..'slot-4']`
        const sortedVideoLayers = [...layersRef.current].sort(
          (a, b) => a.slotIndex - b.slotIndex
        );
        for (const l of sortedVideoLayers) {
          if (
            !l.visible ||
            l.mediaType !== 'video' ||
            Boolean(l.reversed) ||
            l.visualEffect === 'pro-reverse-motion' ||
            l.visualEffect === 'sains-time-freeze' ||
            l.endTime <= l.startTime ||
            (!l.src && !l.mediaBlobKey)
          ) {
            continue;
          }
          const slotAudioCfg = trackAudioMapRef.current[
            `slot-${l.slotIndex}`
          ] ?? {
            volume: 0.85,
            muted: false,
          };
          if (slotAudioCfg.muted || slotAudioCfg.volume <= 0.001) {
            continue;
          }
          const decodedLayerBuf = await decodeVideoClipAudioBuffer(
            l.id,
            l.src ?? undefined,
            l.mediaBlobKey
          );
          if (decodedLayerBuf && decodedLayerBuf.duration > 0) {
            exportDecodedVideoIdsRef.current.add(l.id);
            const clipEffSpeed = Math.max(
              0.5,
              Math.min(8, l.speed ?? speedRef.current)
            );
            const mediaOff = Math.max(0, l.mediaOffset ?? 0);
            const requiredDur =
              (l.endTime - l.startTime) * clipEffSpeed + mediaOff;
            const shouldLoop =
              decodedLayerBuf.duration > 0.05 &&
              requiredDur > decodedLayerBuf.duration + 0.05;
            combinedTracks.push({
              id: `export-vid-layer-${l.id}`,
              slotIndex: 1,
              name: l.name || `Audio ${formatLayerSlotLabel(l.slotIndex)}`,
              sourceLabel: `Audio ${formatLayerSlotLabel(l.slotIndex)}`,
              volume: Math.max(0, Math.min(3, slotAudioCfg.volume)),
              muted: false,
              trimStart: l.startTime,
              trimEnd: l.endTime,
              duration: decodedLayerBuf.duration,
              waveformPeaks: [],
              buffer: decodedLayerBuf,
              bufferOffset: mediaOff,
              speed: clipEffSpeed,
              loop: shouldLoop,
              noiseReduction: l.noiseReduction ?? 0,
              volumeBoostPct: l.volumeBoostPct ?? 100,
            });
          }
        }

        return combinedTracks;
      };

      const activeExportAudioTracks = await collectAllActiveExportAudioTracks();

      const hasReversedVideoClips =
        baseClipsRef.current.some(
          (b) =>
            b.mediaType === 'video' &&
            b.endTime > b.startTime &&
            Boolean(b.src) &&
            (Boolean(b.reversed) || b.visualEffect === 'pro-reverse-motion')
        ) ||
        layersRef.current.some(
          (l) =>
            l.visible &&
            l.mediaType === 'video' &&
            l.endTime > l.startTime &&
            Boolean(l.src) &&
            (Boolean(l.reversed) || l.visualEffect === 'pro-reverse-motion')
        );

      const hasAutoBgRemovalClips =
        baseClipsRef.current.some(
          (b) =>
            b.endTime > b.startTime &&
            Boolean(b.src) &&
            b.bgRemoval?.enabled &&
            b.bgRemoval.mode === 'auto'
        ) ||
        layersRef.current.some(
          (l) =>
            l.visible &&
            l.endTime > l.startTime &&
            Boolean(l.src) &&
            l.bgRemoval?.enabled &&
            l.bgRemoval.mode === 'auto'
        );

      const prepareExportFrameAt = async (timeSec: number) => {
        const activeTransitionAtT = findActiveTransitionAtTime(baseClipsRef.current, timeSec);
        for (const b of baseClipsRef.current) {
          if (!b.src || b.endTime <= b.startTime) continue;
          const inRange =
            timeSec >= b.startTime &&
            (timeSec < b.endTime ||
              (b.endTime >= exportTotalDur && timeSec <= b.endTime));
          const inTransition =
            Boolean(activeTransitionAtT) &&
            (b.id === activeTransitionAtT!.clipA.id || b.id === activeTransitionAtT!.clipB.id);
          if (!inRange && !inTransition) continue;

          if (b.mediaType === 'video') {
            const vid = videoCacheRef.current.get(b.id);
            if (!vid) continue;
            const isBaseFrozen = b.visualEffect === 'sains-time-freeze';
            const isBaseRev = Boolean(b.reversed) || b.visualEffect === 'pro-reverse-motion';
            const baseRampSpeed =
              b.visualEffect === 'pro-speed-ramp'
                ? (() => {
                    const dur = Math.max(0.2, b.endTime - b.startTime);
                    const p = Math.max(0, Math.min(1, (timeSec - b.startTime) / dur));
                    const avgRate = integrateSpeedRampOffset(b.speedRampPreset, p) / Math.max(0.001, p);
                    return (b.speed ?? speedRef.current) * (p > 0.001 ? avgRate : evaluateSpeedRampRate(b.speedRampPreset, 0));
                  })()
                : b.speed;
            const evalT = isBaseFrozen
              ? b.startTime + Math.min(0.6, (b.endTime - b.startTime) * 0.25)
              : Math.max(b.startTime, Math.min(b.endTime, timeSec));
            const vidDur =
              Number.isFinite(vid.duration) && vid.duration > 0.05
                ? vid.duration
                : b.videoDuration || 0;
            const { targetTime } = computeClipSourceTime({
              clipStart: b.startTime,
              clipEnd: b.endTime,
              mediaOffset: b.mediaOffset ?? 0,
              globalTimeSec: evalT,
              videoDuration: vidDur,
              clipSpeed: baseRampSpeed ?? speedRef.current,
              isReversed: isBaseRev,
            });
            const ready = await seekVideoElementAndWait(vid, targetTime, 1200);
            if (ready) {
              captureVideoFrameToBuffer(b.id, vid, b, true);
            }
            if (b.bgRemoval?.enabled && b.bgRemoval.mode === 'auto') {
              const srcBuf = videoFrameBufferRef.current.get(b.id) || vid;
              const sw = srcBuf instanceof HTMLCanvasElement ? srcBuf.width : vid.videoWidth;
              const sh = srcBuf instanceof HTMLCanvasElement ? srcBuf.height : vid.videoHeight;
              if (sw > 0 && sh > 0) {
                await segmentClipFrameForExport(
                  `base-${b.id}`,
                  srcBuf,
                  0,
                  0,
                  sw,
                  sh,
                  `vid:${b.id}:${Math.round(evalT * 1000)}`
                );
              }
            }
          } else if (b.bgRemoval?.enabled && b.bgRemoval.mode === 'auto') {
            const img = imageCacheRef.current.get(b.src);
            if (img && img.complete && img.naturalWidth > 0) {
              await segmentClipFrameForExport(
                `base-${b.id}`,
                img,
                0,
                0,
                img.naturalWidth,
                img.naturalHeight,
                `img:${b.src}`
              );
            }
          }
        }
        for (const l of layersRef.current) {
          if (!l.visible || !l.src || l.endTime <= l.startTime) continue;
          const inRange =
            timeSec >= l.startTime &&
            (timeSec < l.endTime ||
              (l.endTime >= exportTotalDur && timeSec <= l.endTime));
          if (!inRange) continue;

          if (l.mediaType === 'video') {
            const vid = videoCacheRef.current.get(l.id);
            if (!vid) continue;
            const isLayerRev = Boolean(l.reversed) || l.visualEffect === 'pro-reverse-motion';
            const vidDur =
              Number.isFinite(vid.duration) && vid.duration > 0.05
                ? vid.duration
                : l.videoDuration || 0;
            const { targetTime } = computeClipSourceTime({
              clipStart: l.startTime,
              clipEnd: l.endTime,
              mediaOffset: l.mediaOffset ?? 0,
              globalTimeSec: timeSec,
              videoDuration: vidDur,
              clipSpeed: l.speed ?? speedRef.current,
              isReversed: isLayerRev,
            });
            const ready = await seekVideoElementAndWait(vid, targetTime, 1200);
            if (ready) {
              captureVideoFrameToBuffer(l.id, vid, l, true);
            }
            if (l.bgRemoval?.enabled && l.bgRemoval.mode === 'auto') {
              const srcBuf = l.cacheCanvas || videoFrameBufferRef.current.get(l.id) || vid;
              const sw = srcBuf instanceof HTMLCanvasElement ? srcBuf.width : vid.videoWidth;
              const sh = srcBuf instanceof HTMLCanvasElement ? srcBuf.height : vid.videoHeight;
              if (sw > 0 && sh > 0) {
                await segmentClipFrameForExport(
                  `layer-${l.id}`,
                  srcBuf,
                  0,
                  0,
                  sw,
                  sh,
                  `vid:${l.id}:${Math.round(timeSec * 1000)}`
                );
              }
            }
          } else if (l.bgRemoval?.enabled && l.bgRemoval.mode === 'auto') {
            const img = imageCacheRef.current.get(l.src);
            if (img && img.complete && img.naturalWidth > 0) {
              await segmentClipFrameForExport(
                `layer-${l.id}`,
                img,
                0,
                0,
                img.naturalWidth,
                img.naturalHeight,
                `img:${l.src}`
              );
            }
          }
        }
        // Keep optional Hijau movie background strictly synced to frame timestamp
        const activeHijauCfg = hijauConfigRef.current;
        if (activeHijauCfg.enabled && activeHijauCfg.bgMode === 'movie' && hijauBgVideoRef.current) {
          const bgVid = hijauBgVideoRef.current;
          const bgDur = Number.isFinite(bgVid.duration) && bgVid.duration > 0.05 ? bgVid.duration : 0;
          if (bgDur > 0) {
            await seekVideoElementAndWait(bgVid, timeSec % bgDur, 900);
          }
        }
      };

      const hasLiveVideoClips =
        baseClipsRef.current.some(
          (b) => b.mediaType === 'video' && b.endTime > b.startTime && Boolean(b.src)
        ) ||
        layersRef.current.some(
          (l) => l.visible && l.mediaType === 'video' && l.endTime > l.startTime && Boolean(l.src)
        );
      const needsAsyncFramePrep = hasLiveVideoClips || hasAutoBgRemovalClips;

      const finishExportCleanup = (restorePlayhead = true) => {
        deterministicExportRef.current = false;
        pauseAllCachedVideos();
        exportDecodedVideoIdsRef.current.clear();
        stopAudioEngine();
        if (canvas.width !== origCanvasWidth || canvas.height !== origCanvasHeight) {
          canvas.width = origCanvasWidth;
          canvas.height = origCanvasHeight;
        }
        setIsExporting(false);
        isExportingRef.current = false;
        setExportProgress(0);
        setExportFrameLabel('');
        if (restorePlayhead) {
          renderCanvasFrame(playheadRef.current);
        }
      };

      // Pre-render all timeline & video audio tracks offline once (skip for silent GIF export)
      let offlineAudioBuf: AudioBuffer | null = null;
      try {
        if (targetFormat !== 'gif' && activeExportAudioTracks.length > 0) {
          setExportMimeLabel(
            targetFormat === 'mp4'
              ? `video/mp4 · ${activeCfg.videoResolution} · ${exportCaptureFps} FPS · ${activeCfg.videoBitrateMbps} Mbps`
              : `video/webm · ${activeCfg.videoResolution} · ${exportCaptureFps} FPS · ${activeCfg.videoBitrateMbps} Mbps`
          );
          offlineAudioBuf = await renderLayarAudioTracksOffline(
            activeExportAudioTracks,
            exportTotalDur,
            safeExportSpeed
          );
        }
      } catch {
        offlineAudioBuf = null;
      }

      if (exportAbortRef.current) {
        finishExportCleanup(true);
        showToast('Eksport video dibatalkan.');
        return;
      }

      // Activate deterministic mode so renderCanvasFrame never calls vid.play() during seek-by-seek export
      deterministicExportRef.current = true;
      pauseAllCachedVideos();
      resetLayarStabilDeblurEngine(stabilDeblurEngineRef.current);
      resetLayarKaburEngineCache(kaburEngineRef.current);

      // Pre-load local MediaPipe model once before fixed-timestep export loop if any clip uses Auto Hapus Latar
      if (hasAutoBgRemovalClips) {
        setExportMimeLabel('Memuat turun model tempatan (sekali sahaja)...');
        await ensureBgModelLoaded();
      }

      // Resize canvas natively to the user's selected export resolution (restored in finishExportCleanup)
      if (canvas.width !== targetExportDims.width || canvas.height !== targetExportDims.height) {
        canvas.width = targetExportDims.width;
        canvas.height = targetExportDims.height;
      }

      // 1B. DIRECT SILENT LOOPING GIF EXPORT PATH (Fixed-FPS GIF89a)
      if (targetFormat === 'gif') {
        setExportMimeLabel(
          `image/gif · ${activeCfg.gifResolution} (${targetExportDims.width}×${targetExportDims.height}) · ${activeCfg.gifFps} FPS`
        );
        try {
          const gifResult = await exportCanvasToGif({
            canvas,
            width: targetExportDims.width,
            height: targetExportDims.height,
            totalDurationSec: exportTotalDur,
            fps: activeCfg.gifFps,
            speedMultiplier: safeExportSpeed,
            prepareFrameAt: needsAsyncFramePrep
              ? async (t) => {
                  await prepareExportFrameAt(t);
                }
              : undefined,
            renderFrameAt: (t, forceSeek) => {
              playheadRef.current = t;
              setPlayhead(t);
              renderCanvasFrame(t, forceSeek);
            },
            onProgress: (pct) => setExportProgress(pct),
            onFrameProgress: (cur, total) => {
              setExportFrameLabel(`Bingkai ${cur} / ${total}`);
            },
            isAborted: () => exportAbortRef.current,
          });

          if (gifResult && gifResult.blob.size > 0) {
            await triggerBlobDownload(gifResult.blob, 'gif');
            finishExportCleanup(true);
            return;
          }
          finishExportCleanup(true);
          showToast('Ralat: Fail GIF gagal dijana.');
          return;
        } catch (err) {
          if (exportAbortRef.current || (err instanceof DOMException && err.name === 'AbortError')) {
            finishExportCleanup(true);
            showToast('Eksport GIF dibatalkan.');
            return;
          }
          finishExportCleanup(true);
          showToast('Ralat semasa menjana fail GIF.');
          return;
        }
      }

      // 2. PRIMARY REAL MP4 PATH: Fixed-FPS Frame-by-Frame WebCodecs + mp4-muxer
      if (targetFormat === 'mp4') {
        setExportMimeLabel(
          `video/mp4 · ${activeCfg.videoResolution} · ${exportCaptureFps} FPS · ${activeCfg.videoBitrateMbps} Mbps`
        );
        try {
          const mp4Result = await exportCanvasToMp4WebCodecs({
            canvas,
            totalDurationSec: exportTotalDur,
            fps: exportCaptureFps,
            hasLiveVideoClips: needsAsyncFramePrep,
            hasReversedVideoClips,
            bitrate: exportBitrateBps,
            prepareFrameAt: needsAsyncFramePrep
              ? async (t) => {
                  await prepareExportFrameAt(t);
                }
              : undefined,
            renderFrameAt: (t, forceSeek) => {
              playheadRef.current = t;
              setPlayhead(t);
              renderCanvasFrame(t, forceSeek);
            },
            speedMultiplier: safeExportSpeed,
            audioBuffer: offlineAudioBuf,
            onProgress: (pct) => setExportProgress(pct),
            onFrameProgress: (cur, total) => {
              setExportFrameLabel(`Bingkai ${cur} / ${total}`);
            },
            onCodecSelected: (label) =>
              setExportMimeLabel(
                `${label} · ${activeCfg.videoResolution} · ${activeCfg.videoBitrateMbps} Mbps`
              ),
            isAborted: () => exportAbortRef.current,
          });

          if (mp4Result && mp4Result.blob.size > 0) {
            const strictMp4Blob = new Blob([mp4Result.blob], { type: 'video/mp4' });
            await triggerBlobDownload(strictMp4Blob, 'mp4');
            finishExportCleanup(true);
            return;
          }
        } catch (err) {
          if (exportAbortRef.current || (err instanceof DOMException && err.name === 'AbortError')) {
            finishExportCleanup(true);
            showToast('Eksport video dibatalkan.');
            return;
          }
          // Fall through to deterministic WebM/MediaRecorder fallback if MP4 WebCodecs fails
        }
      }

      // 3. PRIMARY REAL WEBM PATH: Fixed-FPS Frame-by-Frame WebCodecs (VP9/VP8 + Opus) + Exact EBML Duration
      if (targetFormat === 'webm') {
        setExportMimeLabel(
          `video/webm · ${activeCfg.videoResolution} · ${exportCaptureFps} FPS · ${activeCfg.videoBitrateMbps} Mbps`
        );
        try {
          const webmResult = await exportCanvasToWebmWebCodecs({
            canvas,
            totalDurationSec: exportTotalDur,
            fps: exportCaptureFps,
            bitrate: exportBitrateBps,
            prepareFrameAt: needsAsyncFramePrep
              ? async (t) => {
                  await prepareExportFrameAt(t);
                }
              : undefined,
            renderFrameAt: (t, forceSeek) => {
              playheadRef.current = t;
              setPlayhead(t);
              renderCanvasFrame(t, forceSeek);
            },
            speedMultiplier: safeExportSpeed,
            audioBuffer: offlineAudioBuf,
            onProgress: (pct) => setExportProgress(pct),
            onFrameProgress: (cur, total) => {
              setExportFrameLabel(`Bingkai ${cur} / ${total}`);
            },
            onCodecSelected: (label) => setExportMimeLabel(`${label} · video/webm`),
            isAborted: () => exportAbortRef.current,
          });

          if (webmResult && webmResult.blob.size > 0) {
            const strictWebmBlob = new Blob([webmResult.blob], { type: 'video/webm' });
            await triggerBlobDownload(strictWebmBlob, 'webm');
            finishExportCleanup(true);
            return;
          }
        } catch (err) {
          if (exportAbortRef.current || (err instanceof DOMException && err.name === 'AbortError')) {
            finishExportCleanup(true);
            showToast('Eksport video dibatalkan.');
            return;
          }
          // Fall through cleanly to manual captureStream(0) fallback below
        }
      }

      // 4. LEGACY FALLBACK (only when WebCodecs isn't available):
      // Uses canvas.captureStream(0) + manual requestFrame() paced strictly by fixed frame steps (NO rAF wall-clock & NO 220ms black tail)
      if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        finishExportCleanup(true);
        showToast('Pelayar tidak menyokong eksport video (WebCodecs / MediaRecorder).');
        return;
      }

      resetLayarStabilDeblurEngine(stabilDeblurEngineRef.current);
      resetLayarKaburEngineCache(kaburEngineRef.current);
      if (needsAsyncFramePrep) {
        await prepareExportFrameAt(0);
      }
      renderCanvasFrame(0, false);

      let audioDest: MediaStreamAudioDestinationNode | null = null;
      let offlineFallbackNode: AudioBufferSourceNode | null = null;
      try {
        if (offlineAudioBuf && offlineAudioBuf.length > 0) {
          const ctx = await ensureAudioContext();
          audioDest = ctx.createMediaStreamDestination();
          offlineFallbackNode = ctx.createBufferSource();
          offlineFallbackNode.buffer = offlineAudioBuf;
          offlineFallbackNode.connect(audioDest);
        }
      } catch {
        audioDest = null;
        offlineFallbackNode = null;
      }

      const videoStream = canvas.captureStream(0);
      const videoTrack = videoStream.getVideoTracks()[0] as
        | (MediaStreamTrack & { requestFrame?: () => void })
        | undefined;
      const supportsManualFrame = typeof videoTrack?.requestFrame === 'function';
      const audioTracksToAttach = audioDest ? audioDest.stream.getAudioTracks() : [];
      const combinedStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioTracksToAttach,
      ]);

      const mp4OnlyMimes = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4;codecs=avc1.42001E,mp4a.40.2',
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4;codecs=avc1,opus',
        'video/mp4;codecs=vp9,opus',
        'video/mp4;codecs=avc1',
        'video/mp4',
      ];
      const webmOnlyMimes = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
      const supportedMimes = (targetFormat === 'mp4' ? mp4OnlyMimes : webmOnlyMimes).filter(
        (m) => {
          try {
            return MediaRecorder.isTypeSupported(m);
          } catch {
            return false;
          }
        }
      );
      const selectedMime =
        supportedMimes[0] || (targetFormat === 'webm' ? 'video/webm' : '');

      const cleanupStreamsNow = () => {
        try {
          offlineFallbackNode?.stop();
          offlineFallbackNode?.disconnect();
        } catch {
          // ignore
        }
        try {
          videoStream.getTracks().forEach((t) => t.stop());
          audioDest?.stream.getTracks().forEach((t) => t.stop());
          combinedStream.getTracks().forEach((t) => t.stop());
        } catch {
          // ignore
        }
      };

      if (targetFormat === 'mp4' && !selectedMime) {
        cleanupStreamsNow();
        finishExportCleanup(true);
        showToast(
          'Ralat: Pengekodan fail video MP4 (video/mp4) tidak disokong pada peranti ini.'
        );
        return;
      }

      let recorder: MediaRecorder | null = null;
      let activeStream = combinedStream;
      for (const streamCandidate of [combinedStream, videoStream]) {
        for (const mimeCandidate of [...supportedMimes, selectedMime, '']) {
          if (targetFormat === 'mp4' && !mimeCandidate) continue;
          try {
            const opts: MediaRecorderOptions = { videoBitsPerSecond: exportBitrateBps };
            if (streamCandidate.getAudioTracks().length > 0) {
              opts.audioBitsPerSecond = 128_000;
            }
            if (mimeCandidate) opts.mimeType = mimeCandidate;
            recorder = new MediaRecorder(streamCandidate, opts);
            activeStream = streamCandidate;
            break;
          } catch {
            // Try next candidate
          }
        }
        if (recorder) break;
      }

      if (!recorder) {
        cleanupStreamsNow();
        finishExportCleanup(true);
        showToast(`Ralat: Gagal memulakan pengekod video/${targetFormat}.`);
        return;
      }

      const strictTargetMime: 'video/mp4' | 'video/webm' =
        targetFormat === 'mp4' ? 'video/mp4' : 'video/webm';
      setExportMimeLabel(`${strictTargetMime} (Sandaran Bingkai Tetap)`);
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];
      let recorderFailed = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onerror = () => {
        recorderFailed = true;
        cleanupStreamsNow();
        finishExportCleanup(true);
        showToast(`Ralat semasa merakam fail video .${targetFormat} (${strictTargetMime}).`);
      };

      const stopPromise = new Promise<void>((resolveStop) => {
        recorder!.onstop = () => resolveStop();
      });

      try {
        if (activeStream === combinedStream && offlineFallbackNode) {
          offlineFallbackNode.start(0);
        }
      } catch {
        // ignore
      }

      try {
        recorder.start();
      } catch {
        recorder.start(100);
      }

      const frameIntervalMs = 1000 / exportCaptureFps;
      for (let i = 0; i < expectedTotalFrames; i++) {
        if (exportAbortRef.current || recorderFailed) break;
        const stepStart = performance.now();
        const t =
          expectedTotalFrames <= 1
            ? 0
            : Math.min(exportTotalDur, (i / expectedTotalFrames) * exportTotalDur);

        if (needsAsyncFramePrep) {
          await prepareExportFrameAt(t);
          if (exportAbortRef.current || recorderFailed) break;
        }
        playheadRef.current = t;
        setPlayhead(t);
        renderCanvasFrame(t, false);

        if (supportsManualFrame) {
          videoTrack!.requestFrame!();
        }

        const pct = Math.min(
          98,
          Math.max(1, Math.round(((i + 1) / expectedTotalFrames) * 98))
        );
        setExportProgress(pct);
        setExportFrameLabel(`Bingkai ${i + 1} / ${expectedTotalFrames}`);

        // Pace strictly to frame interval so MediaRecorder timestamps match fixed FPS cleanly
        const elapsed = performance.now() - stepStart;
        const waitMs = Math.max(0, frameIntervalMs - elapsed);
        if (waitMs > 0) {
          await new Promise((r) => setTimeout(r, waitMs));
        } else {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      if (recorder.state !== 'inactive') {
        try {
          if (recorder.state === 'recording') recorder.requestData();
        } catch {
          // ignore
        }
        recorder.stop();
      }
      await stopPromise;
      cleanupStreamsNow();

      if (recorderFailed) return;
      if (exportAbortRef.current) {
        finishExportCleanup(true);
        showToast('Eksport video dibatalkan.');
        return;
      }

      if (chunks.length > 0) {
        const strictBlob = new Blob(chunks, { type: strictTargetMime });
        if (strictBlob.size > 0) {
          setExportProgress(100);
          await triggerBlobDownload(strictBlob, targetFormat);
        } else {
          showToast(
            `Ralat: Fail video .${targetFormat} (${strictTargetMime}) menghasilkan 0-bait.`
          );
        }
      } else {
        showToast(
          `Ralat: Tiada data video .${targetFormat} (${strictTargetMime}) dirakam.`
        );
      }
      finishExportCleanup(true);
    } catch (err) {
      deterministicExportRef.current = false;
      pauseAllCachedVideos();
      exportDecodedVideoIdsRef.current.clear();
      setIsExporting(false);
      isExportingRef.current = false;
      setExportProgress(0);
      setExportFrameLabel('');
      stopAudioEngine();
      const errMsg = err instanceof Error && err.message ? err.message : 'Sila cuba lagi.';
      showToast(`Gagal mengeksport video: ${errMsg}`);
    }
  };

  const handleCancelExport = () => {
    exportAbortRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // Interactive Canvas Drag, Resize, Rotate & Crop
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  // Multi-Touch Pinch-In / Pinch-Out & Trackpad Zoom on Video Preview
  const handlePreviewPointerDownCapture = (e: React.PointerEvent<HTMLElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      dragModeRef.current = { type: 'none' };
      pinchGestureRef.current = {
        active: true,
        startDist: dist,
        startZoom: previewZoomRef.current,
        startMidX: midX,
        startMidY: midY,
        startPanX: previewPanRef.current.x,
        startPanY: previewPanRef.current.y,
      };
    }
  };

  const handlePreviewPointerMoveCapture = (e: React.PointerEvent<HTMLElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointersRef.current.size >= 2 && pinchGestureRef.current.active) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const ratio = dist / Math.max(10, pinchGestureRef.current.startDist);
      const nextZoom = Math.max(0.5, Math.min(4, Number((pinchGestureRef.current.startZoom * ratio).toFixed(3))));
      setPreviewZoom(nextZoom);
      if (nextZoom <= 1.02) {
        setPreviewPan({ x: 0, y: 0 });
      } else {
        setPreviewPan({
          x: pinchGestureRef.current.startPanX + (midX - pinchGestureRef.current.startMidX),
          y: pinchGestureRef.current.startPanY + (midY - pinchGestureRef.current.startMidY),
        });
      }
    }
  };

  const handlePreviewPointerUpCapture = (e: React.PointerEvent<HTMLElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchGestureRef.current.active = false;
    }
  };

  const handlePreviewWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    setPreviewZoom((prev) => {
      const next = Math.max(0.5, Math.min(4, Number((prev * factor).toFixed(3))));
      if (next <= 1.02) setPreviewPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetPreviewZoom = () => {
    setPreviewZoom(1);
    setPreviewPan({ x: 0, y: 0 });
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isExporting) return;
    if (pinchGestureRef.current.active || activePointersRef.current.size >= 2) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);
    const W = canvas.width;
    const H = canvas.height;
    const t = playheadRef.current;

    if (selectedLayer && selectedLayer.visible && !selectedLayer.locked) {
      const resolved = getLayerDrawableSource(selectedLayer, t);
      if (resolved) {
        const m = getLayerRenderMetrics(
          selectedLayer,
          resolved.sourceW,
          resolved.sourceH,
          W,
          H,
          t
        );
        const dx = pt.x - m.centerX;
        const dy = pt.y - m.centerY;
        const cos = Math.cos(-m.rotRad);
        const sin = Math.sin(-m.rotRad);
        const localX = dx * cos - dy * sin;
        const localY = dx * sin + dy * cos;

        if (isCropMode) {
          const corners: Array<{ id: 'tl' | 'tr' | 'bl' | 'br'; x: number; y: number }> = [
            { id: 'tl', x: -m.finalW / 2, y: -m.finalH / 2 },
            { id: 'tr', x: m.finalW / 2, y: -m.finalH / 2 },
            { id: 'bl', x: -m.finalW / 2, y: m.finalH / 2 },
            { id: 'br', x: m.finalW / 2, y: m.finalH / 2 },
          ];
          for (const c of corners) {
            if (Math.hypot(localX - c.x, localY - c.y) <= 32) {
              canvas.setPointerCapture(e.pointerId);
              dragModeRef.current = {
                type: 'crop-handle',
                layerId: selectedLayer.id,
                handle: c.id,
                startX: pt.x,
                startY: pt.y,
                origCrop: { ...selectedLayer.crop },
              };
              return;
            }
          }
        } else {
          if (Math.hypot(localX - 0, localY - (-m.finalH / 2 - 32)) <= 26) {
            canvas.setPointerCapture(e.pointerId);
            dragModeRef.current = {
              type: 'rotate',
              layerId: selectedLayer.id,
              centerX: m.centerX,
              centerY: m.centerY,
              startAngle: Math.atan2(pt.y - m.centerY, pt.x - m.centerX),
              origRotation: selectedLayer.rotation,
            };
            return;
          }

          const corners = [
            [-m.finalW / 2, -m.finalH / 2],
            [m.finalW / 2, -m.finalH / 2],
            [-m.finalW / 2, m.finalH / 2],
            [m.finalW / 2, m.finalH / 2],
          ];
          for (const [cx, cy] of corners) {
            if (Math.hypot(localX - cx, localY - cy) <= 28) {
              canvas.setPointerCapture(e.pointerId);
              dragModeRef.current = {
                type: 'resize',
                layerId: selectedLayer.id,
                startDist: Math.max(10, Math.hypot(pt.x - m.centerX, pt.y - m.centerY)),
                origScale: selectedLayer.scale,
                centerX: m.centerX,
                centerY: m.centerY,
              };
              return;
            }
          }
        }
      }
    }

    // Hit test top-to-bottom (slot 4 down to slot 0)
    const frontToBack = [...layers].sort((a, b) => b.slotIndex - a.slotIndex);
    for (const layer of frontToBack) {
      if (!layer.visible) continue;
      const inRange =
        t >= layer.startTime &&
        (t < layer.endTime ||
          (layer.endTime >= totalProjectDurationRef.current && t <= layer.endTime));
      if (!inRange) continue;
      const resolved = getLayerDrawableSource(layer, t);
      if (!resolved) continue;

      const m = getLayerRenderMetrics(layer, resolved.sourceW, resolved.sourceH, W, H, t);
      const dx = pt.x - m.centerX;
      const dy = pt.y - m.centerY;
      const cos = Math.cos(-m.rotRad);
      const sin = Math.sin(-m.rotRad);
      const localX = dx * cos - dy * sin;
      const localY = dx * sin + dy * cos;

      if (Math.abs(localX) <= m.finalW / 2 && Math.abs(localY) <= m.finalH / 2) {
        setSelectedLayerId(layer.id);
        setSelectedTimelineTrack(`slot-${layer.slotIndex}`);
        if (!layer.locked) {
          canvas.setPointerCapture(e.pointerId);
          dragModeRef.current = {
            type: 'move',
            layerId: layer.id,
            startX: pt.x,
            startY: pt.y,
            origLayerX: layer.x,
            origLayerY: layer.y,
          };
        }
        return;
      }
    }

    setSelectedLayerId(null);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mode = dragModeRef.current;
    if (mode.type === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);
    const W = canvas.width;
    const H = canvas.height;

    if (mode.type === 'move') {
      const dx = (pt.x - mode.startX) / W;
      const dy = (pt.y - mode.startY) / H;
      setLayers((prev) =>
        prev.map((l) =>
          l.id === mode.layerId
            ? {
                ...l,
                x: Math.max(-0.2, Math.min(1.2, mode.origLayerX + dx)),
                y: Math.max(-0.2, Math.min(1.2, mode.origLayerY + dy)),
              }
            : l
        )
      );
    } else if (mode.type === 'resize') {
      const dist = Math.max(10, Math.hypot(pt.x - mode.centerX, pt.y - mode.centerY));
      const ratio = dist / mode.startDist;
      const nextScale = Math.max(0.15, Math.min(3.0, Number((mode.origScale * ratio).toFixed(2))));
      setLayers((prev) =>
        prev.map((l) => (l.id === mode.layerId ? { ...l, scale: nextScale } : l))
      );
    } else if (mode.type === 'rotate') {
      const angle = Math.atan2(pt.y - mode.centerY, pt.x - mode.centerX);
      const deltaDeg = ((angle - mode.startAngle) * 180) / Math.PI;
      let nextRot = Math.round(mode.origRotation + deltaDeg);
      while (nextRot > 180) nextRot -= 360;
      while (nextRot < -180) nextRot += 360;
      setLayers((prev) =>
        prev.map((l) => (l.id === mode.layerId ? { ...l, rotation: nextRot } : l))
      );
    } else if (mode.type === 'crop-handle') {
      const dxNorm = (pt.x - mode.startX) / (W * 0.45);
      const dyNorm = (pt.y - mode.startY) / (H * 0.45);
      const o = mode.origCrop;
      let nx = o.x;
      let ny = o.y;
      let nw = o.w;
      let nh = o.h;

      if (mode.handle === 'tl') {
        nx = Math.max(0, Math.min(o.x + o.w - 0.15, o.x + dxNorm));
        ny = Math.max(0, Math.min(o.y + o.h - 0.15, o.y + dyNorm));
        nw = o.w - (nx - o.x);
        nh = o.h - (ny - o.y);
      } else if (mode.handle === 'tr') {
        ny = Math.max(0, Math.min(o.y + o.h - 0.15, o.y + dyNorm));
        nw = Math.max(0.15, Math.min(1 - o.x, o.w + dxNorm));
        nh = o.h - (ny - o.y);
      } else if (mode.handle === 'bl') {
        nx = Math.max(0, Math.min(o.x + o.w - 0.15, o.x + dxNorm));
        nw = o.w - (nx - o.x);
        nh = Math.max(0.15, Math.min(1 - o.y, o.h + dyNorm));
      } else if (mode.handle === 'br') {
        nw = Math.max(0.15, Math.min(1 - o.x, o.w + dxNorm));
        nh = Math.max(0.15, Math.min(1 - o.y, o.h + dyNorm));
      }

      setLayers((prev) =>
        prev.map((l) =>
          l.id === mode.layerId
            ? {
                ...l,
                crop: {
                  x: Number(nx.toFixed(2)),
                  y: Number(ny.toFixed(2)),
                  w: Number(nw.toFixed(2)),
                  h: Number(nh.toFixed(2)),
                },
              }
            : l
        )
      );
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragModeRef.current.type !== 'none') {
      dragModeRef.current = { type: 'none' };
      try {
        canvasRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  // Find next free slot (0..9) or use explicit slot (always read live layersRef to avoid stale closures)
  const findAvailableSlot = (preferred?: LayarLayerSlotIndex | null): LayarLayerSlotIndex | null => {
    const used = new Set(layersRef.current.map((l) => l.slotIndex));
    if (preferred !== null && preferred !== undefined && !used.has(preferred)) {
      return preferred;
    }
    for (const s of LAYER_SLOT_INDICES) {
      if (!used.has(s)) return s;
    }
    return null;
  };

  const addLayerToSlot = (
    name: string,
    srcUrl: string,
    opts?: {
      slot?: LayarLayerSlotIndex;
      kind?: 'photo' | 'video' | 'ppt' | 'text' | 'sticker';
      mediaType?: LayarMediaType;
      mediaBlobKey?: string;
      thumbnailSrc?: string;
      videoDuration?: number;
      mediaOffset?: number;
      startTime?: number;
      endTime?: number;
      x?: number;
      y?: number;
      scale?: number;
      textContent?: string;
      textArtPresetId?: string;
      textStyle?: LayarTextStyleConfig;
      textAnimation?: LayarTextAnimationConfig;
      preserveExistingInSlot?: boolean;
      skipCloseSubDrawer?: boolean;
    }
  ) => {
    const slot = opts?.slot !== undefined ? opts.slot : findAvailableSlot();
    if (slot === null) {
      showToast(`Maksimum ${MAX_LAYER_SLOTS} lapisan dicapai. Padam atau gantikan satu lapisan.`);
      return;
    }
    pushUndoSnapshot();
    const initialStart = opts?.startTime ?? 0;
    const defaultImageDuration = 5;
    const newLayer: LayarSlottedLayer = {
      id: `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      slotIndex: slot,
      layerKind: opts?.kind || 'photo',
      mediaType: opts?.mediaType || 'image',
      name,
      textContent: opts?.textContent,
      textArtPresetId: opts?.textArtPresetId,
      ...(opts?.textStyle ? { textStyle: cloneTextStyle(opts.textStyle) } : {}),
      ...(opts?.textAnimation ? { textAnimation: cloneTextAnimation(opts.textAnimation) } : {}),
      src: srcUrl,
      originalSrc: srcUrl,
      mediaBlobKey: opts?.mediaBlobKey,
      thumbnailSrc: opts?.thumbnailSrc,
      videoDuration: opts?.videoDuration,
      mediaOffset: opts?.mediaOffset ?? 0,
      x: opts?.x ?? 0.5,
      y: opts?.y ?? 0.5,
      scale: opts?.scale ?? 0.85,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      crop: { x: 0, y: 0, w: 1, h: 1 },
      bgRemoved: false,
      bgThreshold: 42,
      startTime: initialStart,
      endTime: opts?.endTime ?? Number((initialStart + defaultImageDuration).toFixed(2)),
      animations: opts?.kind === 'text' ? [] : ['fade-in'],
      accentColor: LAYER_ACCENT_COLORS[slot % LAYER_ACCENT_COLORS.length],
    };

    layersRef.current = opts?.preserveExistingInSlot
      ? [...layersRef.current, newLayer]
      : [...layersRef.current.filter((l) => l.slotIndex !== slot), newLayer];
    setLayers((prev) =>
      opts?.preserveExistingInSlot
        ? [...prev, newLayer]
        : [...prev.filter((l) => l.slotIndex !== slot), newLayer]
    );
    setSelectedLayerId(newLayer.id);
    setSelectedBaseClipId(null);
    setSelectedAudioClipId(null);
    setSelectedTimelineTrack(`slot-${slot}`);
    if (!opts?.skipCloseSubDrawer) {
      setSubDrawer(null);
    }
    showToast(`Ditambah ke ${formatLayerSlotLabel(slot)}: ${name}`);
    return newLayer.id;
  };

  // Multi-format Media Upload Handler (.mp4, .webm, .svg, .ppt, .pptx, .jpg, .jpeg, .png, .mp3, .wav)
  const processUploadedMediaFile = async (
    file: File,
    explicitTarget?: LayarLayerSlotIndex | 'base' | `audio-${LayarAudioSlotIndex}` | null
  ) => {
    const target = explicitTarget !== undefined ? explicitTarget : targetSlotForAdd;
    const explicitAudioSlot = typeof target === 'string' ? parseAudioTrackSlot(target) : null;
    const isAudioTarget = explicitAudioSlot !== null;
    const check = validatePejabatFileForContext(
      file,
      isAudioTarget ? 'layarAudio' : 'layarMedia'
    );
    if (!check.valid) {
      showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    const ext = check.ext;
    const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'Media';

    // 0. Audio Upload (.mp3, .wav, .ogg, .m4a, .aac, .flac, .opus)
    if (
      (LAYAR_AUDIO_EXTENSIONS as readonly string[]).includes(ext) ||
      isAudioTarget
    ) {
      const usedAudioSlots = new Set(audioTracksRef.current.map((t) => t.slotIndex));
      const firstEmptyAudioSlot: LayarAudioSlotIndex =
        AUDIO_SLOT_INDICES.find((s) => !usedAudioSlots.has(s)) ?? 0;
      const audioSlot: LayarAudioSlotIndex =
        explicitAudioSlot !== null ? explicitAudioSlot : firstEmptyAudioSlot;
      try {
        const ctx = await ensureAudioContext();
        const audioBlobKey = `layar-aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        await saveLayarMediaBlob(audioBlobKey, file, {
          name: file.name,
          mimeType: file.type || 'audio/mpeg',
        });
        const arrBuf = await file.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrBuf);
        const peaks = extractWaveformPeaks(decoded, 64);

        pushUndoSnapshot();
        const nativeAudioDur = Math.max(0.5, Number(decoded.duration.toFixed(2)));
        setAudioTracks((prev) => {
          const others = prev.filter((t) => t.slotIndex !== audioSlot);
          const newClip: LayarAudioTrack = {
            id: `audio-upload-${audioSlot}-${Date.now()}`,
            slotIndex: audioSlot,
            name: cleanName,
            sourceLabel: `Fail Audio · ${nativeAudioDur.toFixed(1)}s`,
            volume: 0.85,
            muted: false,
            trimStart: 0,
            trimEnd: nativeAudioDur,
            duration: decoded.duration,
            waveformPeaks: peaks,
            buffer: decoded,
            bufferOffset: 0,
            synthPresetId: undefined,
            mediaBlobKey: audioBlobKey,
          };
          return [...others, newClip].sort(
            (a, b) => a.slotIndex - b.slotIndex || a.trimStart - b.trimStart
          );
        });
        setSelectedTimelineTrack(`audio-${audioSlot}`);
        setTargetSlotForAdd(null);
        setSubDrawer(null);
        showToast(`${formatAudioFullLabel(audioSlot)} dimuatkan (${nativeAudioDur}s): ${file.name}`);
      } catch {
        showToast('Gagal membaca fail audio. Cuba MP3, WAV, atau OGG.');
      }
      return;
    }

    // 1. Video Upload (.mp4, .webm, .mov, .m4v, etc.) — Persist binary to IndexedDB non-blockingly!
    if ((LAYAR_VIDEO_EXTENSIONS as readonly string[]).includes(ext)) {
      if (file.size === 0) {
        showToast('Fail video kosong atau tidak dapat dibaca dari peranti.');
        return;
      }
      if (file.size > 500 * 1024 * 1024) {
        showToast('Saiz fail video terlalu besar (maksimum 500 MB).');
        return;
      }
      showToast(`Memuatkan video "${file.name}" ke trek Vid...`);
      const preReg = getPreRegisteredLayarDeviceFile(file);
      const videoBlobKey =
        preReg?.mediaKey || `layar-vid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const videoUrl = preReg?.objectUrl || registerLayarMediaObjectUrl(videoBlobKey, file);
      void saveLayarMediaBlob(videoBlobKey, file, {
        name: file.name,
        mimeType: file.type || 'video/mp4',
      }).catch(() => {});
      const meta = await captureVideoMetadataAndThumbnail(videoUrl, cleanName);
      const clipEnd = Math.max(0.5, Number(meta.duration.toFixed(2)));

      if (target === 'base') {
        pushUndoSnapshot();
        const prevClips = baseClipsRef.current;
        const newClip: LayarBaseClip = {
          id: `base-vid-${Date.now()}`,
          src: videoUrl,
          mediaBlobKey: videoBlobKey,
          mediaType: 'video',
          thumbnailSrc: meta.thumbnailUrl || createVideoPlaceholderDataUrl(cleanName),
          videoDuration: meta.duration,
          mediaOffset: 0,
          color: '#1E293B',
          name: `VID · ${cleanName}`,
          startTime: 0,
          endTime: clipEnd,
        };
        const nextBaseClips =
          prevClips.length === 0
            ? [newClip]
            : prevClips.map((b, idx) =>
                b.id === selectedBaseClipId || (!selectedBaseClipId && idx === 0)
                  ? { ...newClip, id: b.id }
                  : b
              );
        const activeClipId =
          prevClips.length === 0
            ? newClip.id
            : prevClips.find(
                (b, idx) => b.id === selectedBaseClipId || (!selectedBaseClipId && idx === 0)
              )?.id || newClip.id;
        baseClipsRef.current = nextBaseClips;
        setBaseClips(nextBaseClips);
        setSelectedBaseClipId(activeClipId);
        setSelectedTimelineTrack('base');
        setTargetSlotForAdd(null);
        setSubDrawer(null);
        setPlayhead(0);
        playheadRef.current = 0;
        requestAnimationFrame(() => {
          if (isMountedLayarRef.current) {
            renderCanvasFrame(0, true);
          }
        });
        showToast(`Video Utama (.${ext || 'mp4'}, ${clipEnd}s) disegerakkan: ${file.name}`);
      } else {
        const slot =
          typeof target === 'number' ? target : findAvailableSlot();
        if (slot === null) {
          showToast(`Maksimum ${MAX_LAYER_SLOTS} lapisan penuh.`);
          return;
        }
        addLayerToSlot(`VID · ${cleanName}`, videoUrl, {
          slot,
          kind: 'video',
          mediaType: 'video',
          mediaBlobKey: videoBlobKey,
          thumbnailSrc: meta.thumbnailUrl || createVideoPlaceholderDataUrl(cleanName),
          videoDuration: meta.duration,
          mediaOffset: 0,
          startTime: 0,
          endTime: clipEnd,
          scale: 0.9,
        });
        setTargetSlotForAdd(null);
      }
      return;
    }

    // 2. Presentation Upload (.ppt, .pptx)
    if (ext === 'ppt' || ext === 'pptx') {
      try {
        showToast(`Membaca slaid pembentangan "${file.name}"...`);
        const parsed = await parsePresentationFileToBentang(file);
        const slides = parsed.slides || [];
        if (slides.length === 0) {
          showToast('Tiada slaid ditemui dalam fail pembentangan.');
          return;
        }

        if (target === 'base') {
          const renderedUrls: string[] = [];
          const maxSlides = Math.min(slides.length, 6);
          for (let i = 0; i < maxSlides; i++) {
            renderedUrls.push(await renderSlideToLayerDataUrl(slides[i], i, slides.length));
          }
          pushUndoSnapshot();
          const segDur = Number((TIMELINE_DURATION_SEC / renderedUrls.length).toFixed(2));
          const newBaseClips: LayarBaseClip[] = renderedUrls.map((url, idx) => ({
            id: `ppt-base-${Date.now()}-${idx}`,
            src: url,
            mediaType: 'ppt',
            color: '#1E293B',
            name: `${cleanName} · Slaid ${idx + 1}`,
            startTime: Number((idx * segDur).toFixed(2)),
            endTime:
              idx === renderedUrls.length - 1
                ? TIMELINE_DURATION_SEC
                : Number(((idx + 1) * segDur).toFixed(2)),
          }));
          setBaseClips(newBaseClips);
          setSelectedBaseClipId(newBaseClips[0]?.id || null);
          setTargetSlotForAdd(null);
          setSubDrawer(null);
          showToast(`${renderedUrls.length} slaid PPT dimuatkan ke trek Vid.`);
          return;
        }

        if (typeof target === 'number') {
          const slideUrl = await renderSlideToLayerDataUrl(slides[0], 0, slides.length);
          addLayerToSlot(`PPT · ${slides[0].title || cleanName}`, slideUrl, {
            slot: target,
            kind: 'ppt',
            mediaType: 'ppt',
            scale: 0.92,
          });
          setTargetSlotForAdd(null);
          return;
        }

        // Populate up to 10 slides across L01..L10
        pushUndoSnapshot();
        const maxLayers = Math.min(slides.length, MAX_LAYER_SLOTS);
        const newPptLayers: LayarSlottedLayer[] = [];
        for (let i = 0; i < maxLayers; i++) {
          const slideUrl = await renderSlideToLayerDataUrl(slides[i], i, slides.length);
          newPptLayers.push({
            id: `ppt-layer-${Date.now()}-${i}`,
            slotIndex: i as LayarLayerSlotIndex,
            layerKind: 'ppt',
            mediaType: 'ppt',
            name: `PPT S${i + 1} · ${(slides[i].title || cleanName).slice(0, 16)}`,
            src: slideUrl,
            originalSrc: slideUrl,
            x: 0.5,
            y: 0.5,
            scale: 0.9,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            crop: { x: 0, y: 0, w: 1, h: 1 },
            bgRemoved: false,
            bgThreshold: 42,
            startTime: Number((i * 0.4).toFixed(2)),
            endTime: TIMELINE_DURATION_SEC,
            animations: ['fade-in'],
            accentColor: LAYER_ACCENT_COLORS[i % LAYER_ACCENT_COLORS.length],
          });
        }
        setLayers(newPptLayers);
        setSelectedLayerId(newPptLayers[0]?.id || null);
        setTargetSlotForAdd(null);
        setSubDrawer(null);
        showToast(`${newPptLayers.length} slaid pembentangan dimuatkan ke L01–${formatLayerSlotLabel(Math.max(0, newPptLayers.length - 1))}.`);
      } catch {
        showToast('Gagal memproses fail .ppt/.pptx.');
      }
      return;
    }

    // 3. Image Upload (designated image extensions only)
    if (!(IMAGE_EXTENSIONS as readonly string[]).includes(ext)) {
      showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }
    try {
      const loaded = await loadImageFileToDataUrl(file, {
        maxDimension: 1920,
        quality: 0.88,
      });
      const dataUrl = loaded.dataUrl;
      if (!dataUrl) return;
      if (target === 'base') {
        pushUndoSnapshot();
        setBaseClips((prev) => {
          const newClip: LayarBaseClip = {
            id: `base-img-${Date.now()}`,
            src: dataUrl,
            mediaType: 'image',
            thumbnailSrc: undefined,
            color: '#1E293B',
            name: cleanName,
            startTime: 0,
            endTime: TIMELINE_DURATION_SEC,
          };
          if (prev.length === 0) return [newClip];
          return prev.map((b, idx) =>
            b.id === selectedBaseClipId || (!selectedBaseClipId && idx === 0)
              ? {
                  ...b,
                  src: dataUrl,
                  mediaType: 'image',
                  thumbnailSrc: undefined,
                  name: cleanName,
                  startTime: b.endTime > b.startTime ? b.startTime : 0,
                  endTime: b.endTime > b.startTime ? b.endTime : TIMELINE_DURATION_SEC,
                }
              : b
          );
        });
        setTargetSlotForAdd(null);
        setSubDrawer(null);
        showToast(`Latar Vid dikemas kini: ${file.name}`);
      } else {
        const slot =
          typeof target === 'number' ? target : findAvailableSlot();
        if (slot === null) {
          showToast(`Maksimum ${MAX_LAYER_SLOTS} lapisan penuh.`);
          return;
        }
        addLayerToSlot(cleanName, dataUrl, {
          slot,
          kind: 'photo',
          mediaType: 'image',
        });
        setTargetSlotForAdd(null);
      }
    } catch {
      showToast(`Gagal memuatkan gambar "${file.name}". Cuba fail lain.`);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    void processUploadedMediaFile(files[0]);
  };

  // Built-in Sample WebM Video Generator so users can test live <video> layer sync with 1 click
  const handleAddSampleVideoLayer = async () => {
    const target = targetSlotForAdd;
    const slot =
      target === 'base'
        ? 'base'
        : typeof target === 'number'
        ? target
        : findAvailableSlot();
    if (slot === null) {
      showToast(`Maksimum ${MAX_LAYER_SLOTS} lapisan penuh. Kosongkan satu slot dahulu.`);
      return;
    }

    showToast('Menjana klip sampel video (.webm) untuk penyegerakan kanvas...');
    try {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = 640;
      offCanvas.height = 360;
      const ctx = offCanvas.getContext('2d')!;

      const drawSampleFrame = (p: number) => {
        const g = ctx.createLinearGradient(0, 0, 640, 360);
        g.addColorStop(0, '#0F172A');
        g.addColorStop(0.5, '#1E1B4B');
        g.addColorStop(1, '#064E3B');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 640, 360);

        // Moving orbital rings
        const cx = 320 + Math.cos(p * Math.PI * 2) * 110;
        const cy = 180 + Math.sin(p * Math.PI * 4) * 55;
        const rad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 130);
        rad.addColorStop(0, '#2ECC71');
        rad.addColorStop(0.5, 'rgba(79, 70, 229, 0.65)');
        rad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(cx, cy, 130, 0, Math.PI * 2);
        ctx.fill();

        // Animated progress equalizer bars
        for (let i = 0; i < 16; i++) {
          const bh = 28 + 90 * Math.abs(Math.sin(p * Math.PI * 4 + i * 0.45));
          ctx.fillStyle = i % 2 === 0 ? '#38BDF8' : '#2ECC71';
          ctx.fillRect(64 + i * 32, 310 - bh, 20, bh);
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 32px sans-serif';
        ctx.fillText('LIVE VIDEO LAYER (.WEBM)', 58, 72);
        ctx.fillStyle = '#A5B4FC';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(`HTML5 <video> Sync · ${(p * 4).toFixed(1)}s`, 58, 108);
      };

      drawSampleFrame(0.15);
      const thumbUrl = offCanvas.toDataURL('image/jpeg', 0.85);

      if (typeof offCanvas.captureStream === 'function' && typeof MediaRecorder !== 'undefined') {
        const stream = offCanvas.captureStream(30);
        const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
        const chunks: BlobPart[] = [];
        rec.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        const sampleBlob = await new Promise<Blob>((resolve) => {
          rec.onstop = () => {
            resolve(new Blob(chunks, { type: 'video/webm' }));
          };
          rec.start();
          let step = 0;
          const totalSteps = 36;
          const timer = window.setInterval(() => {
            step++;
            drawSampleFrame(step / totalSteps);
            if (step >= totalSteps) {
              window.clearInterval(timer);
              rec.stop();
            }
          }, 33);
        });
        const sampleBlobKey = `layar-sample-vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await saveLayarMediaBlob(sampleBlobKey, sampleBlob, {
          name: 'Sampel Motion WebM',
          mimeType: 'video/webm',
        });
        const videoBlobUrl = registerLayarMediaObjectUrl(sampleBlobKey, sampleBlob);

        if (slot === 'base') {
          pushUndoSnapshot();
          setBaseClips((prev) =>
            prev.map((b, idx) =>
              b.id === selectedBaseClipId || (!selectedBaseClipId && idx === 0)
                ? {
                    ...b,
                    src: videoBlobUrl,
                    mediaBlobKey: sampleBlobKey,
                    mediaType: 'video',
                    thumbnailSrc: thumbUrl,
                    videoDuration: 4,
                    mediaOffset: 0,
                    startTime: 0,
                    endTime: 4,
                    name: 'VID · Sampel Motion WebM',
                  }
                : b
            )
          );
          setTargetSlotForAdd(null);
          setSubDrawer(null);
          showToast('Sampel Video (.webm) dimuatkan ke trek Vid.');
        } else {
          addLayerToSlot('VID · Sampel Motion (.webm)', videoBlobUrl, {
            slot,
            kind: 'video',
            mediaType: 'video',
            mediaBlobKey: sampleBlobKey,
            thumbnailSrc: thumbUrl,
            videoDuration: 4,
            mediaOffset: 0,
            startTime: 0,
            endTime: 4,
            scale: 0.82,
          });
          setTargetSlotForAdd(null);
        }
      }
    } catch {
      showToast('Gagal menjana sampel video.');
    }
  };


  // Kerat: Split active Audio, Video Utama, or Image/Layer clip into two parts at playhead
  const handleKeratSelectedClip = () => {
    const cut = Number(playhead.toFixed(2));

    // 1. Audio track selected -> Split Audio into 2 segments
    const keratAudioSlot = parseAudioTrackSlot(selectedTimelineTrack);
    if (keratAudioSlot !== null) {
      const slotIdx: LayarAudioSlotIndex = keratAudioSlot;
      const targetAudio =
        audioTracks.find(
          (a) =>
            a.slotIndex === slotIdx &&
            (selectedAudioClipId ? a.id === selectedAudioClipId : true) &&
            cut > a.trimStart + 0.25 &&
            cut < a.trimEnd - 0.25
        ) ||
        audioTracks.find(
          (a) => a.slotIndex === slotIdx && cut > a.trimStart + 0.25 && cut < a.trimEnd - 0.25
        );

      if (!targetAudio) {
        showToast('Gerakkan penunjuk merah ke tengah klip audio untuk mengerat.');
        return;
      }

      pushUndoSnapshot();
      const totalDur = Math.max(0.5, targetAudio.trimEnd - targetAudio.trimStart);
      const ratio = Math.max(0.1, Math.min(0.9, (cut - targetAudio.trimStart) / totalDur));
      const splitIdx = Math.max(
        2,
        Math.min(targetAudio.waveformPeaks.length - 2, Math.round(targetAudio.waveformPeaks.length * ratio))
      );
      const leftPeaks = targetAudio.waveformPeaks.slice(0, splitIdx);
      const rightPeaks = targetAudio.waveformPeaks.slice(splitIdx);
      const elapsedInClip = cut - targetAudio.trimStart;
      const rightId = `audio-kerat-${Date.now()}`;

      const leftPart: LayarAudioTrack = {
        ...targetAudio,
        trimEnd: cut,
        waveformPeaks: leftPeaks.length > 0 ? leftPeaks : targetAudio.waveformPeaks,
      };
      const rightPart: LayarAudioTrack = {
        ...targetAudio,
        id: rightId,
        name: `${targetAudio.name} (2)`,
        trimStart: cut,
        bufferOffset: (targetAudio.bufferOffset ?? 0) + elapsedInClip,
        waveformPeaks: rightPeaks.length > 0 ? rightPeaks : targetAudio.waveformPeaks,
      };

      setAudioTracks((prev) =>
        prev.flatMap((tr) => (tr.id === targetAudio.id ? [leftPart, rightPart] : [tr]))
      );
      setSelectedAudioClipId(rightId);
      showToast(`${formatAudioFullLabel(slotIdx)} dikerat kepada 2 bahagian pada ${formatTimecode(cut)}.`);
      return;
    }

    // 2. Video Utama selected -> Split Video Utama into 2 segments
    if (selectedTimelineTrack === 'base') {
      const targetBase =
        baseClips.find(
          (b) =>
            (selectedBaseClipId ? b.id === selectedBaseClipId : true) &&
            cut > b.startTime + 0.25 &&
            cut < b.endTime - 0.25
        ) || baseClips.find((b) => cut > b.startTime + 0.25 && cut < b.endTime - 0.25);

      if (!targetBase) {
        showToast('Gerakkan penunjuk merah ke tengah klip Video Utama untuk mengerat.');
        return;
      }

      pushUndoSnapshot();
      const elapsedBase = cut - targetBase.startTime;
      const rightId = `base-kerat-${Date.now()}`;
      const leftPart: LayarBaseClip = {
        ...targetBase,
        endTime: cut,
      };
      const rightPart: LayarBaseClip = {
        ...targetBase,
        id: rightId,
        name: `${targetBase.name} (2)`,
        startTime: cut,
        mediaOffset: (targetBase.mediaOffset ?? 0) + elapsedBase,
      };
      setBaseClips((prev) =>
        prev.flatMap((b) => (b.id === targetBase.id ? [leftPart, rightPart] : [b]))
      );
      setSelectedBaseClipId(rightId);
      showToast(`Video Utama dikerat kepada 2 bahagian pada ${formatTimecode(cut)}.`);
      return;
    }

    // 3. Image / Video / PPT / Text / Sticker layer on L01..L05 -> Split into 2 parts on the same track
    let targetLayer = selectedLayer;
    if (
      !targetLayer ||
      !(cut > targetLayer.startTime + 0.25 && cut < targetLayer.endTime - 0.25)
    ) {
      if (selectedTimelineTrack.startsWith('slot-')) {
        const slotIdx = Number(selectedTimelineTrack.replace('slot-', ''));
        targetLayer =
          layers.find(
            (l) =>
              l.slotIndex === slotIdx && cut > l.startTime + 0.25 && cut < l.endTime - 0.25
          ) || null;
      }
    }

    if (!targetLayer) {
      showToast('Pilih klip imej, video, atau audio dan letak penunjuk di tengah klip.');
      return;
    }

    if (cut <= targetLayer.startTime + 0.25 || cut >= targetLayer.endTime - 0.25) {
      showToast('Gerakkan penunjuk merah ke tengah klip untuk mengerat.');
      return;
    }

    pushUndoSnapshot();
    const elapsedInLayer = cut - targetLayer.startTime;
    const rightId = `kerat-${Date.now()}`;
    const leftPart: LayarSlottedLayer = {
      ...targetLayer,
      endTime: cut,
    };
    const rightPart: LayarSlottedLayer = {
      ...targetLayer,
      id: rightId,
      name: `${targetLayer.name} (2)`,
      startTime: cut,
      mediaOffset: (targetLayer.mediaOffset ?? 0) + elapsedInLayer,
      crop: { ...targetLayer.crop },
      animations: [...targetLayer.animations],
    };

    setLayers((prev) =>
      prev.flatMap((l) => (l.id === targetLayer!.id ? [leftPart, rightPart] : [l]))
    );
    setSelectedLayerId(rightId);
    setSelectedTimelineTrack(`slot-${targetLayer.slotIndex}`);
    showToast(`"${targetLayer.name}" dikerat kepada 2 bahagian pada ${formatTimecode(cut)}.`);
  };

  // Transport Quick Actions: Pisah, Salin, Padam
  const handleSplitSelectedLayer = () => {
    if (!selectedLayer) {
      showToast('Pilih lapisan pada garis masa untuk dipisah.');
      return;
    }
    const t = playhead;
    if (t <= selectedLayer.startTime + 0.3 || t >= selectedLayer.endTime - 0.3) {
      showToast('Gerakkan penunjuk merah ke tengah klip untuk memisah.');
      return;
    }
    pushUndoSnapshot();
    const freeSlot = findAvailableSlot();
    if (freeSlot !== null) {
      const elapsed = Number((t - selectedLayer.startTime).toFixed(2));
      const rightPart: LayarSlottedLayer = {
        ...selectedLayer,
        id: `split-${Date.now()}`,
        slotIndex: freeSlot,
        name: `${selectedLayer.name} (B)`,
        startTime: Number(t.toFixed(2)),
        mediaOffset: (selectedLayer.mediaOffset ?? 0) + elapsed,
        x: Math.min(0.9, selectedLayer.x + 0.03),
      };
      setLayers((prev) => [
        ...prev.map((l) =>
          l.id === selectedLayer.id ? { ...l, endTime: Number(t.toFixed(2)) } : l
        ),
        rightPart,
      ]);
      showToast(`Klip dipisah pada ${formatTimecode(t)} ke ${formatLayerSlotLabel(freeSlot)}.`);
    } else {
      handleKeratSelectedClip();
    }
  };

  const handleDuplicateSelectedLayer = () => {
    if (!selectedLayer) {
      showToast('Pilih lapisan dahulu untuk disalin.');
      return;
    }
    setClipboardLayer({
      ...selectedLayer,
      crop: { ...selectedLayer.crop },
      animations: [...selectedLayer.animations],
    });
    const freeSlot = findAvailableSlot();
    if (freeSlot === null) {
      showToast('Disalin ke papan keratan — tekan Tampal atau kosongkan satu slot.');
      return;
    }
    pushUndoSnapshot();
    const copyLayer: LayarSlottedLayer = {
      ...selectedLayer,
      id: `copy-${Date.now()}`,
      slotIndex: freeSlot,
      name: `${selectedLayer.name} (Salin)`,
      x: Math.min(0.92, selectedLayer.x + 0.05),
      y: Math.min(0.92, selectedLayer.y + 0.05),
      crop: { ...selectedLayer.crop },
      animations: [...selectedLayer.animations],
    };
    setLayers((prev) => [...prev, copyLayer]);
    setSelectedLayerId(copyLayer.id);
    setSelectedTimelineTrack(`slot-${freeSlot}`);
    showToast(`Lapisan disalin ke ${formatLayerSlotLabel(freeSlot)}.`);
  };

  const handlePasteLayer = () => {
    const source = clipboardLayer || selectedLayer;
    if (!source) {
      showToast('Tiada klip disalin — pilih klip dan tekan Salin dahulu.');
      return;
    }
    const freeSlot = findAvailableSlot();
    if (freeSlot === null) {
      showToast(`Semua ${MAX_LAYER_SLOTS} slot L01–L10 penuh. Padam satu lapisan sebelum Tampal.`);
      return;
    }
    pushUndoSnapshot();
    const dur = Math.max(1, source.endTime - source.startTime);
    const startT = Number(Math.max(0, playheadRef.current).toFixed(2));
    const endT = Number((startT + dur).toFixed(2));
    const pasted: LayarSlottedLayer = {
      ...source,
      id: `paste-${Date.now()}`,
      slotIndex: freeSlot,
      name: `${source.name.replace(/ \(Salin\)| \(Tampal\)/g, '')} (Tampal)`,
      startTime: startT,
      endTime: endT,
      x: Math.min(0.9, source.x + 0.04),
      y: Math.min(0.9, source.y + 0.04),
      crop: { ...source.crop },
      animations: [...source.animations],
    };
    setLayers((prev) => [...prev, pasted]);
    setSelectedLayerId(pasted.id);
    setSelectedTimelineTrack(`slot-${freeSlot}`);
    showToast(`Klip ditampal ke ${formatLayerSlotLabel(freeSlot)} pada ${formatTimecode(startT)}.`);
  };

  const captureVideoElementFrameDataUrl = (
    videoEl: HTMLVideoElement | undefined,
    fallbackCanvas: HTMLCanvasElement | null | undefined,
    preferPng: boolean
  ): string | null => {
    try {
      if (videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
        const snap = document.createElement('canvas');
        snap.width = videoEl.videoWidth;
        snap.height = videoEl.videoHeight;
        const sCtx = snap.getContext('2d');
        if (sCtx) {
          sCtx.drawImage(videoEl, 0, 0, snap.width, snap.height);
          return preferPng ? snap.toDataURL('image/png') : snap.toDataURL('image/jpeg', 0.92);
        }
      }
      if (fallbackCanvas && fallbackCanvas.width > 0 && fallbackCanvas.height > 0) {
        return preferPng
          ? fallbackCanvas.toDataURL('image/png')
          : fallbackCanvas.toDataURL('image/jpeg', 0.92);
      }
    } catch {
      return null;
    }
    return null;
  };

  const handleRemoveFreezeFrameLayer = (freezeLayer: LayarSlottedLayer) => {
    pushUndoSnapshot();
    const meta = freezeLayer.freezeMeta;
    const freezeDur = Number(
      Math.max(0.1, freezeLayer.endTime - freezeLayer.startTime).toFixed(2)
    );
    const freezeStart = freezeLayer.startTime;
    const slotIdx = freezeLayer.slotIndex;
    let selectNextId: string | null = null;

    setLayers((prev) => {
      const hasPartA =
        meta?.mode === 'split' && meta.partAId && prev.some((l) => l.id === meta.partAId);
      const hasPartB =
        meta?.mode === 'split' && meta.partBId && prev.some((l) => l.id === meta.partBId);

      if (meta?.mode === 'split' && hasPartA && hasPartB) {
        const partA = prev.find((l) => l.id === meta.partAId)!;
        const partB = prev.find((l) => l.id === meta.partBId)!;
        const mergedEnd = Number(Math.max(partA.endTime + 0.1, partB.endTime - freezeDur).toFixed(2));
        selectNextId = partA.id;
        return prev
          .filter((l) => l.id !== freezeLayer.id && l.id !== partB.id)
          .map((l) => {
            if (l.id === partA.id) {
              return {
                ...l,
                endTime: mergedEnd,
                transitionOut: meta.origTransitionOut ?? partB.transitionOut,
              };
            }
            if (l.slotIndex === slotIdx && l.startTime >= partB.endTime - 0.05) {
              return {
                ...l,
                startTime: Number(Math.max(0, l.startTime - freezeDur).toFixed(2)),
                endTime: Number(Math.max(0.2, l.endTime - freezeDur).toFixed(2)),
              };
            }
            return l;
          });
      }

      if (meta?.partAId && prev.some((l) => l.id === meta.partAId)) {
        selectNextId = meta.partAId;
      } else if (meta?.partBId && prev.some((l) => l.id === meta.partBId)) {
        selectNextId = meta.partBId;
      }

      return prev
        .filter((l) => l.id !== freezeLayer.id)
        .map((l) => {
          if (l.slotIndex === slotIdx && l.startTime >= freezeStart - 0.05) {
            return {
              ...l,
              startTime: Number(Math.max(0, l.startTime - freezeDur).toFixed(2)),
              endTime: Number(Math.max(0.2, l.endTime - freezeDur).toFixed(2)),
            };
          }
          return l;
        });
    });

    setSelectedLayerId(selectNextId);
    showToast('Klip beku dipadam dan klip video dipulihkan.');
  };

  const handleRemoveFreezeFrameBase = (freezeClip: LayarBaseClip) => {
    pushUndoSnapshot();
    const meta = freezeClip.freezeMeta;
    const freezeDur = Number(
      Math.max(0.1, freezeClip.endTime - freezeClip.startTime).toFixed(2)
    );
    const freezeStart = freezeClip.startTime;
    let selectNextId: string | null = null;

    setBaseClips((prev) => {
      const hasPartA =
        meta?.mode === 'split' && meta.partAId && prev.some((b) => b.id === meta.partAId);
      const hasPartB =
        meta?.mode === 'split' && meta.partBId && prev.some((b) => b.id === meta.partBId);

      if (meta?.mode === 'split' && hasPartA && hasPartB) {
        const partA = prev.find((b) => b.id === meta.partAId)!;
        const partB = prev.find((b) => b.id === meta.partBId)!;
        const mergedEnd = Number(Math.max(partA.endTime + 0.1, partB.endTime - freezeDur).toFixed(2));
        selectNextId = partA.id;
        return prev
          .filter((b) => b.id !== freezeClip.id && b.id !== partB.id)
          .map((b) => {
            if (b.id === partA.id) {
              return {
                ...b,
                endTime: mergedEnd,
                transitionOut: meta.origTransitionOut ?? partB.transitionOut,
              };
            }
            if (b.startTime >= partB.endTime - 0.05) {
              return {
                ...b,
                startTime: Number(Math.max(0, b.startTime - freezeDur).toFixed(2)),
                endTime: Number(Math.max(0.2, b.endTime - freezeDur).toFixed(2)),
              };
            }
            return b;
          });
      }

      if (meta?.partAId && prev.some((b) => b.id === meta.partAId)) {
        selectNextId = meta.partAId;
      } else if (meta?.partBId && prev.some((b) => b.id === meta.partBId)) {
        selectNextId = meta.partBId;
      }

      return prev
        .filter((b) => b.id !== freezeClip.id)
        .map((b) => {
          if (b.startTime >= freezeStart - 0.05) {
            return {
              ...b,
              startTime: Number(Math.max(0, b.startTime - freezeDur).toFixed(2)),
              endTime: Number(Math.max(0.2, b.endTime - freezeDur).toFixed(2)),
            };
          }
          return b;
        });
    });

    setSelectedBaseClipId(selectNextId);
    showToast('Klip beku dipadam dan video asal disambung semula.');
  };

  const handleFreezeFrame = () => {
    const FREEZE_DUR = 3.0;
    const t = Number(Math.max(0, playheadRef.current).toFixed(2));
    setIsPlaying(false);
    stopAudioEngine();

    // 1. Determine explicit target or auto-target under playhead
    const isSlotSelected = selectedTimelineTrack.startsWith('slot-');
    const isBaseSelected = selectedTimelineTrack === 'base';

    let targetKind: 'layer' | 'base' | null = null;
    let targetLayer: LayarSlottedLayer | null = null;
    let targetBase: LayarBaseClip | null = null;

    if (isSlotSelected) {
      const slotIdx = parseLayerTrackSlot(selectedTimelineTrack);
      const explicitLayer =
        selectedLayer && (slotIdx === null || selectedLayer.slotIndex === slotIdx)
          ? selectedLayer
          : slotIdx !== null
          ? layers.find(
              (l) => l.slotIndex === slotIdx && t >= l.startTime - 0.05 && t <= l.endTime + 0.05
            ) || null
          : null;

      if (explicitLayer) {
        if (explicitLayer.mediaType !== 'video' || explicitLayer.isFreezeFrame || explicitLayer.freeze) {
          showToast('Fungsi Beku memerlukan klip video yang sedang bergerak.');
          return;
        }
        targetKind = 'layer';
        targetLayer = explicitLayer;
      }
    } else if (isBaseSelected) {
      const explicitBase =
        selectedBaseClip ||
        baseClips.find((b) => t >= b.startTime - 0.05 && t <= b.endTime + 0.05) ||
        null;
      if (explicitBase) {
        if (explicitBase.mediaType !== 'video' || explicitBase.isFreezeFrame || explicitBase.freeze) {
          showToast('Fungsi Beku memerlukan klip video yang sedang bergerak.');
          return;
        }
        targetKind = 'base';
        targetBase = explicitBase;
      }
    }

    // Auto-find a video clip under playhead if none explicitly matched
    if (!targetKind) {
      const baseVidUnder = baseClips.find(
        (b) =>
          b.mediaType === 'video' &&
          !b.isFreezeFrame &&
          !b.freeze &&
          t >= b.startTime - 0.05 &&
          t <= b.endTime + 0.05
      );
      if (baseVidUnder) {
        targetKind = 'base';
        targetBase = baseVidUnder;
      } else {
        const layerVidUnder = [...layers]
          .sort((a, b) => b.slotIndex - a.slotIndex)
          .find(
            (l) =>
              l.mediaType === 'video' &&
              !l.isFreezeFrame &&
              !l.freeze &&
              t >= l.startTime - 0.05 &&
              t <= l.endTime + 0.05
          );
        if (layerVidUnder) {
          targetKind = 'layer';
          targetLayer = layerVidUnder;
        }
      }
    }

    if (!targetKind) {
      showToast('Fungsi Beku memerlukan klip video yang sedang bergerak.');
      return;
    }

    // 2. Overlay Layer video freeze (L01-L10)
    if (targetKind === 'layer' && targetLayer) {
      if (t < targetLayer.startTime - 0.05 || t > targetLayer.endTime + 0.05) {
        showToast('Gerakkan penunjuk merah ke dalam klip video untuk membekukan bingkai.');
        return;
      }
      const freezeT = Number(
        Math.max(targetLayer.startTime, Math.min(targetLayer.endTime, t)).toFixed(2)
      );
      const preferPng = Boolean(
        targetLayer.chromaKey?.enabled ||
          targetLayer.cutout?.maskDataUrl ||
          targetLayer.bgRemoved
      );
      const vidEl = videoCacheRef.current.get(targetLayer.id);
      const buffered = vidEl
        ? getBufferedVideoCanvas(targetLayer.id, vidEl, targetLayer)
        : targetLayer.cacheCanvas;
      const snapUrl =
        captureVideoElementFrameDataUrl(vidEl, buffered, preferPng) ||
        extractLayerSnapshotDataUrl(targetLayer) ||
        targetLayer.thumbnailSrc ||
        '';
      if (!snapUrl) {
        showToast('Gagal menangkap bingkai video semasa. Cuba main/pause seketika.');
        return;
      }

      pushUndoSnapshot();
      const now = Date.now();
      const freezeId = `freeze-layer-${now}`;
      const isOutro = freezeT >= targetLayer.endTime - 0.15;
      const isStart = freezeT <= targetLayer.startTime + 0.15;
      const freezeStart = isOutro
        ? targetLayer.endTime
        : isStart
        ? targetLayer.startTime
        : freezeT;
      const freezeEnd = Number((freezeStart + FREEZE_DUR).toFixed(2));
      const slotIdx = targetLayer.slotIndex;
      const effSpeed =
        typeof targetLayer.speed === 'number' && targetLayer.speed > 0 ? targetLayer.speed : 1;

      const baseFreezeLayer: LayarSlottedLayer = {
        ...targetLayer,
        id: freezeId,
        slotIndex: slotIdx,
        layerKind: 'photo',
        mediaType: 'image',
        name: `Beku ${formatTimecode(freezeStart)}`,
        src: snapUrl,
        originalSrc: snapUrl,
        thumbnailSrc: snapUrl,
        mediaBlobKey: undefined,
        videoDuration: undefined,
        mediaOffset: undefined,
        startTime: freezeStart,
        endTime: freezeEnd,
        speed: 1,
        reversed: false,
        animations: [],
        transitionOut: undefined,
        isFreezeFrame: true,
        freeze: true,
        cacheCanvas: undefined,
        isStartingPlay: false,
        lastDrawnVideoTime: undefined,
      };

      if (isOutro) {
        baseFreezeLayer.freezeMeta = {
          mode: 'outro',
          partAId: targetLayer.id,
          duration: FREEZE_DUR,
          origEndTime: targetLayer.endTime,
        };
        setLayers((prev) => [
          ...prev.map((l) =>
            l.slotIndex === slotIdx && l.id !== targetLayer!.id && l.startTime >= targetLayer!.endTime - 0.05
              ? {
                  ...l,
                  startTime: Number((l.startTime + FREEZE_DUR).toFixed(2)),
                  endTime: Number((l.endTime + FREEZE_DUR).toFixed(2)),
                }
              : l
          ),
          baseFreezeLayer,
        ]);
      } else if (isStart) {
        baseFreezeLayer.freezeMeta = {
          mode: 'start',
          partBId: targetLayer.id,
          duration: FREEZE_DUR,
        };
        setLayers((prev) => [
          ...prev.map((l) =>
            l.slotIndex === slotIdx && l.startTime >= targetLayer!.startTime - 0.05
              ? {
                  ...l,
                  startTime: Number((l.startTime + FREEZE_DUR).toFixed(2)),
                  endTime: Number((l.endTime + FREEZE_DUR).toFixed(2)),
                }
              : l
          ),
          baseFreezeLayer,
        ]);
      } else {
        const rightId = `freeze-partb-${now}`;
        const elapsed = Math.max(0, freezeT - targetLayer.startTime);
        const origTransition = targetLayer.transitionOut;
        const partA: LayarSlottedLayer = {
          ...targetLayer,
          endTime: freezeT,
          transitionOut: undefined,
        };
        const partB: LayarSlottedLayer = {
          ...targetLayer,
          id: rightId,
          name: `${targetLayer.name} (2)`,
          startTime: freezeEnd,
          endTime: Number((targetLayer.endTime + FREEZE_DUR).toFixed(2)),
          mediaOffset: (targetLayer.mediaOffset ?? 0) + elapsed * effSpeed,
          transitionOut: origTransition,
          crop: { ...targetLayer.crop },
          animations: [...targetLayer.animations],
        };
        baseFreezeLayer.freezeMeta = {
          mode: 'split',
          partAId: partA.id,
          partBId: partB.id,
          duration: FREEZE_DUR,
          origEndTime: targetLayer.endTime,
          origTransitionOut: origTransition,
        };
        setLayers((prev) =>
          prev.flatMap((l) => {
            if (l.id === targetLayer!.id) {
              return [partA, baseFreezeLayer, partB];
            }
            if (l.slotIndex === slotIdx && l.startTime >= targetLayer!.endTime - 0.05) {
              return [
                {
                  ...l,
                  startTime: Number((l.startTime + FREEZE_DUR).toFixed(2)),
                  endTime: Number((l.endTime + FREEZE_DUR).toFixed(2)),
                },
              ];
            }
            return [l];
          })
        );
      }

      setSelectedLayerId(freezeId);
      setSelectedBaseClipId(null);
      setSelectedTimelineTrack(`slot-${slotIdx}`);
      void handleSeek(freezeStart);
      showToast(
        `Bingkai dibekukan (3.0s) pada ${formatLayerSlotLabel(slotIdx)} (${formatTimecode(freezeStart)}–${formatTimecode(freezeEnd)}).`
      );
      return;
    }

    // 3. Base Video Utama freeze (Vid)
    if (targetKind === 'base' && targetBase) {
      if (t < targetBase.startTime - 0.05 || t > targetBase.endTime + 0.05) {
        showToast('Gerakkan penunjuk merah ke dalam klip video untuk membekukan bingkai.');
        return;
      }
      const freezeT = Number(
        Math.max(targetBase.startTime, Math.min(targetBase.endTime, t)).toFixed(2)
      );
      const preferPng = Boolean(
        targetBase.chromaKey?.enabled || targetBase.cutout?.maskDataUrl
      );
      const vidEl = videoCacheRef.current.get(targetBase.id);
      const buffered = vidEl
        ? getBufferedVideoCanvas(targetBase.id, vidEl, targetBase)
        : targetBase.cacheCanvas;
      const snapUrl =
        captureVideoElementFrameDataUrl(vidEl, buffered, preferPng) ||
        extractBaseClipSnapshotDataUrl(targetBase) ||
        targetBase.thumbnailSrc ||
        '';
      if (!snapUrl) {
        showToast('Gagal menangkap bingkai video semasa. Cuba main/pause seketika.');
        return;
      }

      pushUndoSnapshot();
      const now = Date.now();
      const freezeId = `freeze-base-${now}`;
      const isOutro = freezeT >= targetBase.endTime - 0.15;
      const isStart = freezeT <= targetBase.startTime + 0.15;
      const freezeStart = isOutro
        ? targetBase.endTime
        : isStart
        ? targetBase.startTime
        : freezeT;
      const freezeEnd = Number((freezeStart + FREEZE_DUR).toFixed(2));
      const effSpeed =
        typeof targetBase.speed === 'number' && targetBase.speed > 0 ? targetBase.speed : 1;

      const freezeBaseClip: LayarBaseClip = {
        ...targetBase,
        id: freezeId,
        src: snapUrl,
        thumbnailSrc: snapUrl,
        mediaBlobKey: undefined,
        mediaType: 'image',
        videoDuration: undefined,
        mediaOffset: undefined,
        name: `Beku ${formatTimecode(freezeStart)}`,
        startTime: freezeStart,
        endTime: freezeEnd,
        speed: 1,
        reversed: false,
        animations: [],
        transitionOut: undefined,
        isFreezeFrame: true,
        freeze: true,
        cacheCanvas: undefined,
        isStartingPlay: false,
        lastDrawnVideoTime: undefined,
      };

      if (isOutro) {
        freezeBaseClip.freezeMeta = {
          mode: 'outro',
          partAId: targetBase.id,
          duration: FREEZE_DUR,
          origEndTime: targetBase.endTime,
        };
        setBaseClips((prev) => [
          ...prev.map((b) =>
            b.id !== targetBase!.id && b.startTime >= targetBase!.endTime - 0.05
              ? {
                  ...b,
                  startTime: Number((b.startTime + FREEZE_DUR).toFixed(2)),
                  endTime: Number((b.endTime + FREEZE_DUR).toFixed(2)),
                }
              : b
          ),
          freezeBaseClip,
        ]);
      } else if (isStart) {
        freezeBaseClip.freezeMeta = {
          mode: 'start',
          partBId: targetBase.id,
          duration: FREEZE_DUR,
        };
        setBaseClips((prev) => [
          ...prev.map((b) =>
            b.startTime >= targetBase!.startTime - 0.05
              ? {
                  ...b,
                  startTime: Number((b.startTime + FREEZE_DUR).toFixed(2)),
                  endTime: Number((b.endTime + FREEZE_DUR).toFixed(2)),
                }
              : b
          ),
          freezeBaseClip,
        ]);
      } else {
        const rightId = `freeze-base-partb-${now}`;
        const elapsed = Math.max(0, freezeT - targetBase.startTime);
        const origTransition = targetBase.transitionOut;
        const partA: LayarBaseClip = {
          ...targetBase,
          endTime: freezeT,
          transitionOut: undefined,
        };
        const partB: LayarBaseClip = {
          ...targetBase,
          id: rightId,
          name: `${targetBase.name} (2)`,
          startTime: freezeEnd,
          endTime: Number((targetBase.endTime + FREEZE_DUR).toFixed(2)),
          mediaOffset: (targetBase.mediaOffset ?? 0) + elapsed * effSpeed,
          transitionOut: origTransition,
          animations: targetBase.animations ? [...targetBase.animations] : undefined,
        };
        freezeBaseClip.freezeMeta = {
          mode: 'split',
          partAId: partA.id,
          partBId: partB.id,
          duration: FREEZE_DUR,
          origEndTime: targetBase.endTime,
          origTransitionOut: origTransition,
        };
        setBaseClips((prev) =>
          prev.flatMap((b) => {
            if (b.id === targetBase!.id) {
              return [partA, freezeBaseClip, partB];
            }
            if (b.startTime >= targetBase!.endTime - 0.05) {
              return [
                {
                  ...b,
                  startTime: Number((b.startTime + FREEZE_DUR).toFixed(2)),
                  endTime: Number((b.endTime + FREEZE_DUR).toFixed(2)),
                },
              ];
            }
            return [b];
          })
        );
      }

      setSelectedBaseClipId(freezeId);
      setSelectedLayerId(null);
      setSelectedTimelineTrack('base');
      void handleSeek(freezeStart);
      showToast(
        `Bingkai dibekukan (3.0s) pada Video Utama (${formatTimecode(freezeStart)}–${formatTimecode(freezeEnd)}).`
      );
    }
  };

  const handleRewindPlayhead = () => {
    const nextT = playhead <= 0.4 ? 0 : Math.max(0, Number((playhead - 2).toFixed(2)));
    void handleSeek(nextT);
    showToast(`Penunjuk diundur ke ${formatTimecode(nextT)}.`);
  };

  // Helper to serialize live TextArt SVG or generate high-contrast SVG when editing text inline
  const buildEditableTextArtDataUrl = useCallback(
    (textValue: string, presetId = '1'): string => {
      const cleanText = textValue.trim() || 'Teks Anda';
      if (liveTextArtRenderRef.current) {
        const svgEl = liveTextArtRenderRef.current.querySelector('svg');
        if (svgEl) {
          try {
            const clone = svgEl.cloneNode(true) as SVGSVGElement;
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            if (!clone.getAttribute('width')) clone.setAttribute('width', '640');
            if (!clone.getAttribute('height')) clone.setAttribute('height', '240');
            const xml = new XMLSerializer().serializeToString(clone);
            return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
          } catch {
            // fallback below
          }
        }
      }
      const escaped = cleanText
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
      const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" width="640" height="220"><rect width="100%" height="100%" fill="none"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="64" fill="#2ECC71" stroke="#0F172A" stroke-width="8" paint-order="stroke fill">${escaped}</text></svg>`;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
    },
    []
  );

  const handleUpdateTextArtLayerText = useCallback(
    (layerId: string, newText: string, presetId?: string, explicitSvgDataUrl?: string) => {
      const cleanText = newText.trim() || 'Teks Anda';
      setLayers((prev) =>
        prev.map((l) => {
          if (l.id !== layerId) return l;
          const nextPreset = presetId !== undefined ? presetId : l.textArtPresetId || 'plain';
          const nextUrl =
            explicitSvgDataUrl ||
            (nextPreset === 'plain'
              ? buildPlainTextDataUrl(cleanText, l.textStyle)
              : buildEditableTextArtDataUrl(cleanText, nextPreset));
          return {
            ...l,
            layerKind: 'text',
            textContent: newText,
            textArtPresetId: nextPreset,
            name: `TEKS · ${cleanText.slice(0, 14)}`,
            src: nextUrl,
            originalSrc: nextUrl,
          };
        })
      );
    },
    [buildEditableTextArtDataUrl]
  );

  // Create a brand new independent text layer on the timeline (never overwrites existing layers!)
  const handleAddNewTextLayer = useCallback(
    (overrides?: {
      text?: string;
      presetId?: string;
      style?: LayarTextStyleConfig;
      animation?: LayarTextAnimationConfig;
      svgDataUrl?: string;
    }) => {
      const cleanText = (overrides?.text ?? 'Teks Baharu').trim() || 'Teks Baharu';
      const style = cloneTextStyle(overrides?.style || DEFAULT_TEXT_STYLE)!;
      const animation = cloneTextAnimation(overrides?.animation || DEFAULT_TEXT_ANIMATION)!;
      const presetId = overrides?.presetId || 'plain';
      const url =
        overrides?.svgDataUrl ||
        (presetId === 'plain'
          ? buildPlainTextDataUrl(cleanText, style)
          : buildEditableTextArtDataUrl(cleanText, presetId));
      // Always allocate a brand-new empty L0X track (never append into an existing occupied slot)
      const usedSlots = new Set(layersRef.current.map((l) => l.slotIndex));
      const freeSlot = LAYER_SLOT_INDICES.find((s) => !usedSlots.has(s)) ?? null;
      if (freeSlot === null) {
        showToast(
          `Maksimum ${MAX_LAYER_SLOTS} lapisan (${formatLayerSlotLabel(0)}–${formatLayerSlotLabel(
            (MAX_LAYER_SLOTS - 1) as LayarLayerSlotIndex
          )}) penuh. Padam satu lapisan dahulu sebelum menambah teks baharu.`
        );
        return undefined;
      }
      const targetSlot: LayarLayerSlotIndex = freeSlot;
      const startT = Math.max(0, Number(playheadRef.current.toFixed(2)));
      const maxDur = Math.max(startT + 2, totalProjectDurationRef.current || TIMELINE_DURATION_SEC);
      const endT = Number(Math.min(maxDur, startT + 5).toFixed(2));
      setTextDraft(cleanText);
      const newId = addLayerToSlot(`TEKS · ${cleanText.slice(0, 14)}`, url, {
        slot: targetSlot,
        kind: 'text',
        mediaType: 'image',
        textContent: cleanText,
        textArtPresetId: presetId,
        textStyle: style,
        textAnimation: animation,
        startTime: startT,
        endTime: endT,
        x: 0.5,
        y: 0.35,
        scale: 0.85,
        preserveExistingInSlot: false,
        skipCloseSubDrawer: true,
      });
      if (newId) setEditingTextArtLayerId(newId);
      setSubDrawer('teks');
      return newId;
    },
    [buildEditableTextArtDataUrl, showToast]
  );

  const handleUpdateTextLayerStyle = useCallback(
    (layerId: string, nextStyle: LayarTextStyleConfig) => {
      setLayers((prev) =>
        prev.map((l) => {
          if (l.id !== layerId) return l;
          const isPlain = !l.textArtPresetId || l.textArtPresetId === 'plain';
          const textStr = l.textContent || 'Teks Anda';
          const nextUrl = isPlain ? buildPlainTextDataUrl(textStr, nextStyle) : l.src;
          return {
            ...l,
            textStyle: { ...nextStyle },
            src: nextUrl,
            originalSrc: nextUrl,
          };
        })
      );
    },
    []
  );

  const handleUpdateTextLayerAnimation = useCallback(
    (
      layerId: string,
      nextAnim: LayarTextAnimationConfig,
      previewPhase?: 'in' | 'out' | 'loop'
    ) => {
      const targetLayer = layersRef.current.find((l) => l.id === layerId);
      setLayers((prev) =>
        prev.map((l) =>
          l.id === layerId
            ? { ...l, textAnimation: cloneTextAnimation(nextAnim) }
            : l
        )
      );
      if (targetLayer && previewPhase && !isPlayingRef.current) {
        const dur = Math.max(0.25, targetLayer.endTime - targetLayer.startTime);
        let previewT = targetLayer.startTime;
        if (previewPhase === 'in') {
          previewT = targetLayer.startTime + Math.min(dur * 0.45, Math.max(0.18, nextAnim.in.duration * 0.52));
        } else if (previewPhase === 'out') {
          previewT = targetLayer.endTime - Math.min(dur * 0.45, Math.max(0.18, nextAnim.out.duration * 0.45));
        } else {
          previewT = targetLayer.startTime + Math.min(dur * 0.5, 0.8);
        }
        const clampedT = Number(Math.max(targetLayer.startTime, Math.min(targetLayer.endTime - 0.05, previewT)).toFixed(2));
        playheadRef.current = clampedT;
        setPlayhead(clampedT);
      }
    },
    []
  );

  const hasCustomColorAdj = useCallback((adj?: LayarColorAdjustments): boolean => {
    if (!adj) return false;
    return (
      Math.abs((adj.brightness ?? 100) - DEFAULT_COLOR_ADJUSTMENTS.brightness) > 0.5 ||
      Math.abs((adj.contrast ?? 100) - DEFAULT_COLOR_ADJUSTMENTS.contrast) > 0.5 ||
      Math.abs((adj.saturation ?? 100) - DEFAULT_COLOR_ADJUSTMENTS.saturation) > 0.5
    );
  }, []);

  const isCustomBaseClipColor = useCallback((color?: string): boolean => {
    if (!color) return false;
    const norm = color.trim().toLowerCase();
    return norm !== '' && norm !== '#1e293b' && norm !== '#e2e8f0';
  }, []);

  const getClipEffectSummaryCount = useCallback(
    (
      clip: {
        animations?: LayarAnimationType[];
        mask?: LayarMaskConfig;
        visualEffect?: LayarVisualEffectId;
        chromaKey?: LayarChromaKeyConfig;
        bgRemoval?: LayarBgRemovalConfig;
        adjustments?: LayarColorAdjustments;
        speed?: number;
        reversed?: boolean;
        rotation?: number;
        stabilizeLevel?: LayarStabilizeLevel;
        deblurAmount?: number;
        motionBlur?: LayarMotionBlurConfig;
        kaburConfig?: LayarKaburConfig;
        bgColor?: string;
        bgRemoved?: boolean;
        cutout?: { maskDataUrl?: string };
        color?: string;
        textAnimation?: LayarTextAnimationConfig;
        isFreezeFrame?: boolean;
        freeze?: boolean;
      },
      extra?: {
        globalChroma?: boolean;
        globalFilter?: boolean;
        globalAdjustments?: boolean;
        isBaseClip?: boolean;
      }
    ): number => {
      let count = 0;
      if (clip.isFreezeFrame || clip.freeze) count += 1;
      count += clip.animations?.length || 0;
      if (clip.textAnimation) {
        if (clip.textAnimation.in.type !== 'none') count += 1;
        if (clip.textAnimation.out.type !== 'none') count += 1;
        if (clip.textAnimation.loop.type !== 'none') count += 1;
      }
      if (clip.mask && clip.mask.type !== 'none') count += 1;
      if (clip.visualEffect && clip.visualEffect !== 'none') count += 1;
      if (clip.chromaKey?.enabled && clip.visualEffect !== 'pro-chroma-key') count += 1;
      if (hasCustomColorAdj(clip.adjustments) || (!clip.adjustments && extra?.globalAdjustments)) {
        count += 1;
      }
      if (typeof clip.speed === 'number' && Math.abs(clip.speed - 1) > 0.01) count += 1;
      if (clip.reversed) count += 1;
      const normRot = ((Math.round(clip.rotation ?? 0) % 360) + 360) % 360;
      if (normRot !== 0) count += 1;
      if (clip.stabilizeLevel && clip.stabilizeLevel > 0) count += 1;
      if (hasActiveKaburEffect(clip)) count += 1;
      if (clip.bgColor) count += 1;
      if (clip.bgRemoved || clip.cutout?.maskDataUrl || clip.bgRemoval?.enabled) count += 1;
      if (extra?.isBaseClip && isCustomBaseClipColor(clip.color)) count += 1;
      if (
        extra?.globalChroma &&
        !clip.chromaKey?.enabled &&
        clip.visualEffect !== 'pro-chroma-key'
      ) {
        count += 1;
      }
      if (extra?.globalFilter) count += 1;
      return count;
    },
    [hasCustomColorAdj, isCustomBaseClipColor]
  );

  // Confirmation Dialog State for all Delete buttons/icons ("Sahkan tindakan padam" with "Ya" & "Batal")
  const [pendingDeleteConfirm, setPendingDeleteConfirm] = useState<{
    targetLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const requestDeleteConfirmation = useCallback(
    (targetLabel: string, onConfirm: () => void) => {
      setPendingDeleteConfirm({ targetLabel, onConfirm });
    },
    []
  );

  // ============================================================================
  // ISOLATED PROJECT MANAGER: SERIALIZATION, RECOVERY, AUTO-SAVE & .LAYAR I/O
  // Ensures user edits are saved per unique projectId and never overwritten by
  // built-in templates or lost when deleting tracks.
  // ============================================================================

  const hydrateAudioTracksBuffers = useCallback((rawTracks: LayarAudioTrack[]): LayarAudioTrack[] => {
    try {
      const OfflineCtx =
        window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
          .webkitOfflineAudioContext;
      if (!OfflineCtx) return rawTracks;
      const offCtx = new OfflineCtx(2, 44100 * TIMELINE_DURATION_SEC, 44100);
      return rawTracks.map((tr) => {
        if (tr.buffer || (tr.mediaBlobKey && !tr.synthPresetId)) return tr;
        const preset =
          tr.synthPresetId ||
          (tr.slotIndex === 0 ? 'corporate-beat' : 'voice-chime');
        const buf = generateSynthAudioBuffer(offCtx, preset, TIMELINE_DURATION_SEC);
        const peaks =
          Array.isArray(tr.waveformPeaks) && tr.waveformPeaks.length > 0
            ? tr.waveformPeaks
            : extractWaveformPeaks(buf, 64);
        return {
          ...tr,
          buffer: buf,
          waveformPeaks: peaks,
        };
      });
    } catch {
      return rawTracks;
    }
  }, []);

  const buildSerializableProjectState = useCallback(
    (overrideId?: string, overrideTitle?: string): LayarSerializableProjectState => {
      const pid = overrideId || projectIdRef.current || 'layar-proj-default';
      const ptitle = (overrideTitle ?? projectTitle).trim() || 'Projek Tanpa Tajuk';
      return {
        projectId: pid,
        projectTitle: ptitle,
        aspectRatio,
        playbackSpeed,
        targetFps,
        playhead: Number(playheadRef.current.toFixed(2)),
        layers: layersRef.current.map(
          ({ cacheCanvas: _cc, isStartingPlay: _sp, lastDrawnVideoTime: _lt, ...l }) => ({
            ...l,
            crop: { ...l.crop },
            animations: [...l.animations],
            ...(l.transitionOut ? { transitionOut: { ...l.transitionOut } } : {}),
            ...(l.mask ? { mask: { ...l.mask } } : {}),
            ...(l.motionBlur ? { motionBlur: { ...l.motionBlur } } : {}),
            ...(l.textStyle ? { textStyle: cloneTextStyle(l.textStyle) } : {}),
            ...(l.textAnimation ? { textAnimation: cloneTextAnimation(l.textAnimation) } : {}),
          })
        ),
        baseClips: baseClipsRef.current.map(
          ({ cacheCanvas: _bc, isStartingPlay: _spb, lastDrawnVideoTime: _ltb, ...b }) => ({
            ...b,
            ...(b.animations ? { animations: [...b.animations] } : {}),
            ...(b.transitionOut ? { transitionOut: { ...b.transitionOut } } : {}),
            ...(b.mask ? { mask: { ...b.mask } } : {}),
            ...(b.motionBlur ? { motionBlur: { ...b.motionBlur } } : {}),
          })
        ),
        audioTracks: audioTracksRef.current.map((a) => ({
          ...a,
          buffer: null,
          waveformPeaks: Array.isArray(a.waveformPeaks) ? [...a.waveformPeaks] : [],
        })),
        filterId,
        adjustments: { ...adjustments },
        subtitles: subtitles.map((s) => ({ ...s })),
        trackAudioMap: { ...trackAudioMapRef.current },
        hijauConfig: { ...hijauConfigRef.current },
        updatedAt: new Date().toISOString(),
      };
    },
    [
      projectTitle,
      aspectRatio,
      playbackSpeed,
      targetFps,
      filterId,
      adjustments,
      subtitles,
    ]
  );

  const applyLoadedProjectState = useCallback(
    (saved: Partial<LayarSerializableProjectState>, explicitId?: string) => {
      const nextId = explicitId || saved.projectId || projectIdRef.current || `layar-proj-${Date.now()}`;
      setProjectId(nextId);
      projectIdRef.current = nextId;
      setActiveLayarProjectId(nextId);

      if (typeof saved.projectTitle === 'string' && saved.projectTitle.trim()) {
        setProjectTitle(saved.projectTitle);
      }
      if (isValidLayarAspectRatio(saved.aspectRatio)) {
        setAspectRatio(saved.aspectRatio);
      }
      if (typeof saved.playbackSpeed === 'number' && saved.playbackSpeed > 0) {
        setPlaybackSpeed(saved.playbackSpeed);
      }
      if (typeof saved.playhead === 'number' && Number.isFinite(saved.playhead)) {
        const clamped = Math.max(0, saved.playhead);
        setPlayhead(clamped);
        playheadRef.current = clamped;
      }
      // Preserve exact user layer & baseClip state (including empty arrays when user deleted clips!)
      const rawLayers = Array.isArray(saved.layers) ? saved.layers : null;
      const rawBaseClips = Array.isArray(saved.baseClips) ? saved.baseClips : null;
      const rawAudioTracks = Array.isArray(saved.audioTracks) ? saved.audioTracks : null;
      const rawHijau = saved.hijauConfig || null;

      if (rawLayers) {
        setLayers(rawLayers);
        setSelectedLayerId(rawLayers[0]?.id || null);
      }
      if (rawBaseClips) {
        setBaseClips(rawBaseClips);
        setSelectedBaseClipId(rawBaseClips[0]?.id || null);
      }
      if (rawAudioTracks) {
        setAudioTracks(hydrateAudioTracksBuffers(rawAudioTracks));
      }
      if (rawHijau) {
        const mergedHijau = { ...DEFAULT_HIJAU_CONFIG, ...rawHijau };
        setHijauConfig(mergedHijau);
        hijauConfigRef.current = mergedHijau;
      }
      if (saved.filterId) setFilterId(saved.filterId);
      if (saved.adjustments) setAdjustments(saved.adjustments);
      if (Array.isArray(saved.subtitles)) setSubtitles(saved.subtitles);
      if (saved.trackAudioMap) setTrackAudioMap(saved.trackAudioMap);
      if (
        saved.targetFps === 24 ||
        saved.targetFps === 30 ||
        saved.targetFps === 60 ||
        saved.targetFps === 120 ||
        saved.targetFps === 'unlimited' ||
        saved.targetFps === ('24' as unknown as LayarFpsValue) ||
        saved.targetFps === ('30' as unknown as LayarFpsValue) ||
        saved.targetFps === ('60' as unknown as LayarFpsValue) ||
        saved.targetFps === ('120' as unknown as LayarFpsValue)
      ) {
        const normalizedFps: LayarFpsValue =
          saved.targetFps === 'unlimited'
            ? 'unlimited'
            : (Number(saved.targetFps) as 24 | 30 | 60 | 120);
        setTargetFps(normalizedFps);
      }

      // Rehydrate persistent binary media blobs (MP4 / WebM / Audio / Hijau media) from IndexedDB
      // so videos ALWAYS play normally instead of turning into static thumbnails after reload/re-entry!
      void (async () => {
        if (rawBaseClips && rawBaseClips.some((b) => Boolean(b.mediaBlobKey))) {
          const resolvedBase = await Promise.all(
            rawBaseClips.map(async (b) => {
              if (!b.mediaBlobKey) return b;
              const liveUrl = await resolveLayarMediaBlobUrl(b.mediaBlobKey);
              return liveUrl ? { ...b, src: liveUrl } : b;
            })
          );
          if (projectIdRef.current === nextId) {
            setBaseClips(resolvedBase);
          }
        }

        if (rawLayers && rawLayers.some((l) => Boolean(l.mediaBlobKey))) {
          const resolvedLayers = await Promise.all(
            rawLayers.map(async (l) => {
              if (!l.mediaBlobKey) return l;
              const liveUrl = await resolveLayarMediaBlobUrl(l.mediaBlobKey);
              return liveUrl ? { ...l, src: liveUrl, originalSrc: liveUrl } : l;
            })
          );
          if (projectIdRef.current === nextId) {
            setLayers(resolvedLayers);
          }
        }

        if (rawAudioTracks && rawAudioTracks.some((a) => Boolean(a.mediaBlobKey))) {
          try {
            const audioCtx = await ensureAudioContext();
            const resolvedTracks = await Promise.all(
              rawAudioTracks.map(async (tr) => {
                if (!tr.mediaBlobKey) return tr;
                const blob = await loadLayarMediaBlob(tr.mediaBlobKey);
                if (!blob) return tr;
                try {
                  const arrBuf = await blob.arrayBuffer();
                  const decoded = await audioCtx.decodeAudioData(arrBuf);
                  return {
                    ...tr,
                    buffer: decoded,
                    duration: decoded.duration,
                    waveformPeaks:
                      Array.isArray(tr.waveformPeaks) && tr.waveformPeaks.length > 0
                        ? tr.waveformPeaks
                        : extractWaveformPeaks(decoded, 64),
                  };
                } catch {
                  return tr;
                }
              })
            );
            if (projectIdRef.current === nextId) {
              setAudioTracks(hydrateAudioTracksBuffers(resolvedTracks));
            }
          } catch {
            // keep synth fallback if WebAudio is suspended
          }
        }

        if (rawHijau?.bgMediaBlobKey) {
          const liveHijauUrl = await resolveLayarMediaBlobUrl(rawHijau.bgMediaBlobKey);
          if (liveHijauUrl && projectIdRef.current === nextId) {
            const nextHijau: LayarHijauConfig = {
              ...DEFAULT_HIJAU_CONFIG,
              ...rawHijau,
              bgMediaUrl: liveHijauUrl,
            };
            setHijauConfig(nextHijau);
            hijauConfigRef.current = nextHijau;
            if (nextHijau.bgMode === 'image') {
              const img = new Image();
              img.onload = () => {
                hijauBgImageRef.current = img;
                renderCanvasFrame(playheadRef.current);
              };
              img.src = liveHijauUrl;
            } else if (nextHijau.bgMode === 'movie') {
              const vid = document.createElement('video');
              vid.src = liveHijauUrl;
              vid.muted = true;
              vid.loop = true;
              vid.playsInline = true;
              vid.preload = 'auto';
              vid.onloadeddata = () => {
                hijauBgVideoRef.current = vid;
                renderCanvasFrame(playheadRef.current);
              };
              vid.load();
            }
          }
        }
      })();
    },
    [ensureAudioContext, hydrateAudioTracksBuffers, renderCanvasFrame]
  );

  const onSaveWorkRef = useRef(onSaveWork);
  onSaveWorkRef.current = onSaveWork;

  const persistProjectSnapshot = useCallback(
    async (
      snapshot: LayarSerializableProjectState,
      options?: { syncToLaci?: boolean; showToastMsg?: string }
    ) => {
      // Safety net: ensure ANY blob: URL in baseClips / layers / hijauConfig is backed up to IndexedDB binary store
      let safeBaseClips = snapshot.baseClips;
      let baseChanged = false;
      if (safeBaseClips.some((b) => b.src && b.src.startsWith('blob:') && !b.mediaBlobKey)) {
        safeBaseClips = await Promise.all(
          safeBaseClips.map(async (b) => {
            if (b.src && b.src.startsWith('blob:') && !b.mediaBlobKey) {
              const key = `layar-base-auto-${b.id}-${Date.now()}`;
              const savedKey = await persistExistingBlobUrlToIdb(b.src, key, {
                name: b.name,
                mimeType: b.mediaType === 'video' ? 'video/mp4' : 'image/png',
              });
              if (savedKey) {
                baseChanged = true;
                return { ...b, mediaBlobKey: savedKey };
              }
            }
            return b;
          })
        );
      }

      let safeLayers = snapshot.layers;
      let layersChanged = false;
      if (safeLayers.some((l) => l.src && l.src.startsWith('blob:') && !l.mediaBlobKey)) {
        safeLayers = await Promise.all(
          safeLayers.map(async (l) => {
            if (l.src && l.src.startsWith('blob:') && !l.mediaBlobKey) {
              const key = `layar-layer-auto-${l.id}-${Date.now()}`;
              const savedKey = await persistExistingBlobUrlToIdb(l.src, key, {
                name: l.name,
                mimeType: l.mediaType === 'video' ? 'video/mp4' : 'image/png',
              });
              if (savedKey) {
                layersChanged = true;
                return { ...l, mediaBlobKey: savedKey };
              }
            }
            return l;
          })
        );
      }

      let safeHijau = snapshot.hijauConfig;
      if (
        safeHijau &&
        safeHijau.bgMediaUrl &&
        safeHijau.bgMediaUrl.startsWith('blob:') &&
        !safeHijau.bgMediaBlobKey
      ) {
        const hKey = `layar-hijau-auto-${Date.now()}`;
        const savedHKey = await persistExistingBlobUrlToIdb(safeHijau.bgMediaUrl, hKey, {
          name: safeHijau.bgMediaName || 'Latar Hijau',
          mimeType: safeHijau.bgMode === 'movie' ? 'video/mp4' : 'image/png',
        });
        if (savedHKey) {
          safeHijau = { ...safeHijau, bgMediaBlobKey: savedHKey };
        }
      }

      const finalSnapshot: LayarSerializableProjectState =
        baseChanged || layersChanged || safeHijau !== snapshot.hijauConfig
          ? {
              ...snapshot,
              baseClips: safeBaseClips,
              layers: safeLayers,
              hijauConfig: safeHijau,
            }
          : snapshot;

      const nowTimeStr = new Date().toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const updatedLabel = `Auto-Simpan · ${nowTimeStr}`;
      const fpsStr: '24' | '30' | '60' | '120' | 'unlimited' =
        finalSnapshot.targetFps === 'unlimited'
          ? 'unlimited'
          : (String(finalSnapshot.targetFps) as '24' | '30' | '60' | '120');

      // Capture a compact preview thumbnail (~360px wide JPEG) for instant Laci previews
      let capturedThumb: string | undefined = finalSnapshot.thumbnailDataUrl;
      try {
        const liveCanvas = canvasRef.current;
        if (liveCanvas && liveCanvas.width > 0 && liveCanvas.height > 0) {
          const maxW = 360;
          const scale = Math.min(1, maxW / liveCanvas.width);
          const tw = Math.max(120, Math.round(liveCanvas.width * scale));
          const th = Math.max(68, Math.round(liveCanvas.height * scale));
          const off = document.createElement('canvas');
          off.width = tw;
          off.height = th;
          const octx = off.getContext('2d');
          if (octx) {
            octx.fillStyle = '#0F172A';
            octx.fillRect(0, 0, tw, th);
            octx.drawImage(liveCanvas, 0, 0, tw, th);
            const jpegUrl = off.toDataURL('image/jpeg', 0.72);
            if (jpegUrl && jpegUrl.startsWith('data:image/')) {
              capturedThumb = jpegUrl;
            }
          }
        }
      } catch {
        // Canvas may be tainted or unavailable; fall back to clip thumbnail below
      }
      if (!capturedThumb) {
        const firstBaseThumb = finalSnapshot.baseClips.find(
          (b) =>
            (b.thumbnailSrc && b.thumbnailSrc.startsWith('data:image/')) ||
            (b.mediaType !== 'video' && b.src && b.src.startsWith('data:image/'))
        );
        const firstLayerThumb = finalSnapshot.layers.find(
          (l) =>
            (l.thumbnailSrc && l.thumbnailSrc.startsWith('data:image/')) ||
            (l.mediaType !== 'video' && l.src && l.src.startsWith('data:image/'))
        );
        capturedThumb =
          firstBaseThumb?.thumbnailSrc ||
          (firstBaseThumb?.mediaType !== 'video' ? firstBaseThumb?.src : undefined) ||
          firstLayerThumb?.thumbnailSrc ||
          (firstLayerThumb?.mediaType !== 'video' ? firstLayerThumb?.src : undefined);
      }

      const snapshotWithThumb: LayarSerializableProjectState = capturedThumb
        ? { ...finalSnapshot, thumbnailDataUrl: capturedThumb }
        : finalSnapshot;

      const summary: LayarProjectIndexItem = {
        id: snapshotWithThumb.projectId,
        title: snapshotWithThumb.projectTitle || 'Projek Tanpa Tajuk',
        updatedAt: updatedLabel,
        updatedAtMs: Date.now(),
        aspectRatio: snapshotWithThumb.aspectRatio,
        targetFps: fpsStr,
        playbackSpeed: snapshotWithThumb.playbackSpeed,
        playhead: snapshotWithThumb.playhead,
        layerCount: snapshotWithThumb.layers.length,
        clipCount: snapshotWithThumb.baseClips.length,
        audioCount: snapshotWithThumb.audioTracks.length,
        isFromTemplate: snapshotWithThumb.isFromTemplate,
        thumbnailDataUrl: capturedThumb,
      };

      const updatedList = await saveLayarProjectIsolated(summary, snapshotWithThumb);
      await saveOfflineData(LAYAR_OFFLINE_AUTOSAVE_KEY, snapshotWithThumb);
      setSavedProjectsList(updatedList);
      setLastAutoSavedTimeStr(nowTimeStr);

      if (options?.syncToLaci && onSaveWorkRef.current) {
        let compactJson = '';
        try {
          compactJson = JSON.stringify({
            format: 'pejabat-layar-project-v1',
            exportedAt: snapshotWithThumb.updatedAt,
            projectState: snapshotWithThumb,
          });
        } catch {
          compactJson = '';
        }
        const laciWork: SavedLayarWork = {
          id: snapshotWithThumb.projectId,
          type: 'layar',
          title: snapshotWithThumb.projectTitle || 'Projek Tanpa Tajuk',
          fileFormat: 'layar',
          updatedAt: updatedLabel,
          aspectRatio: snapshotWithThumb.aspectRatio,
          targetFps: fpsStr,
          playbackSpeed: snapshotWithThumb.playbackSpeed,
          playhead: snapshotWithThumb.playhead,
          layerCount: snapshotWithThumb.layers.length,
          clipCount: snapshotWithThumb.baseClips.length,
          audioCount: snapshotWithThumb.audioTracks.length,
          thumbnailDataUrl: capturedThumb,
          projectDataJson: compactJson,
        };
        onSaveWorkRef.current(laciWork);
      }

      if (options?.showToastMsg) {
        showToast(options.showToastMsg);
      }
    },
    [showToast]
  );

  // Explicit "Simpan Projek" handler (saves to Isolated LocalStorage/IndexedDB + Laci "Layar" tab)
  const handleManualSaveProject = useCallback(async () => {
    const snap = buildSerializableProjectState();
    await persistProjectSnapshot(snap, {
      syncToLaci: true,
      showToastMsg: `Projek "${snap.projectTitle}" disimpan ke Draf Tempatan & Laci (Tab Layar)!`,
    });
    const rep = await estimatePejabatStorageUsage();
    setStorageReport(rep);
  }, [buildSerializableProjectState, persistProjectSnapshot]);

  // Start a clean "Projek Baharu" with a unique isolated ID without overwriting previous drafts
  const handleCreateNewProject = useCallback(async () => {
    // First save current project so nothing is lost
    const currentSnap = buildSerializableProjectState();
    await persistProjectSnapshot(currentSnap, { syncToLaci: true });

    const newId = `layar-proj-${Date.now()}`;
    const newTitle = `Projek Layar Baharu ${savedProjectsList.length + 1}`;
    setIsPlaying(false);
    stopAudioEngine();
    pushUndoSnapshot();

    setProjectId(newId);
    projectIdRef.current = newId;
    setActiveLayarProjectId(newId);
    setProjectTitle(newTitle);
    setAspectRatio('16:9');
    setPlaybackSpeed(1);
    setTargetFps(60);
    setPlayhead(0);
    playheadRef.current = 0;
    setLayers([]);
    setSelectedLayerId(null);
    const freshBase: LayarBaseClip = {
      id: `base-clip-${Date.now()}`,
      src: null,
      color: '#1E293B',
      name: 'Video Utama (Kosong)',
      startTime: 0,
      endTime: TIMELINE_DURATION_SEC,
    };
    setBaseClips([freshBase]);
    setSelectedBaseClipId(freshBase.id);
    setSubtitles([]);
    setFilterId('normal');
    setAdjustments(DEFAULT_COLOR_ADJUSTMENTS);
    setIsProjectsModalOpen(false);

    const newSnap: LayarSerializableProjectState = {
      projectId: newId,
      projectTitle: newTitle,
      aspectRatio: '16:9',
      playbackSpeed: 1,
      targetFps: 60,
      playhead: 0,
      layers: [],
      baseClips: [freshBase],
      audioTracks: audioTracksRef.current.map((a) => ({
        ...a,
        buffer: null,
        waveformPeaks: Array.isArray(a.waveformPeaks) ? [...a.waveformPeaks] : [],
      })),
      filterId: 'normal',
      adjustments: DEFAULT_COLOR_ADJUSTMENTS,
      subtitles: [],
      trackAudioMap: { ...trackAudioMapRef.current },
      updatedAt: new Date().toISOString(),
    };
    await persistProjectSnapshot(newSnap, {
      syncToLaci: true,
      showToastMsg: `Projek baharu "${newTitle}" dibuka. Draf terdahulu kekal selamat!`,
    });
  }, [
    buildSerializableProjectState,
    persistProjectSnapshot,
    pushUndoSnapshot,
    savedProjectsList.length,
    stopAudioEngine,
  ]);

  // Switch to an existing saved local project by ID
  const handleSwitchToProject = useCallback(
    async (targetId: string) => {
      if (!targetId) return;
      // Save current project state before switching
      if (isInitialLayarHydratedRef.current && projectIdRef.current) {
        const currentSnap = buildSerializableProjectState();
        await persistProjectSnapshot(currentSnap, { syncToLaci: false });
      }
      setIsPlaying(false);
      stopAudioEngine();

      const loaded = await loadLayarProjectIsolated<LayarSerializableProjectState>(targetId);
      if (loaded) {
        applyLoadedProjectState(loaded, targetId);
        setIsProjectsModalOpen(false);
        showToast(`Draf projek "${loaded.projectTitle || 'Projek Layar'}" dipulihkan!`);
        return;
      }

      // Check if project JSON exists inside savedWorks (from Laci)
      const fromLaci = savedWorks.find(
        (w): w is SavedLayarWork => w.type === 'layar' && w.id === targetId
      );
      if (fromLaci && fromLaci.projectDataJson) {
        try {
          const parsed = JSON.parse(fromLaci.projectDataJson);
          const state = parsed.projectState || parsed;
          applyLoadedProjectState(state, targetId);
          setIsProjectsModalOpen(false);
          showToast(`Projek "${fromLaci.title}" dibuka dari Laci!`);
          return;
        } catch {
          // ignore parse error
        }
      }
      showToast('Tidak dapat memuatkan draf projek tersebut.');
    },
    [
      applyLoadedProjectState,
      buildSerializableProjectState,
      persistProjectSnapshot,
      savedWorks,
      showToast,
      stopAudioEngine,
    ]
  );

  // Delete a saved local project from "Projek Saya / Draf" & Laci
  const handleDeleteSavedProject = useCallback(
    async (targetId: string, targetTitle: string) => {
      requestDeleteConfirmation(`Projek Draf "${targetTitle}"`, async () => {
        const nextList = await deleteLayarProjectIsolated(targetId);
        setSavedProjectsList(nextList);
        onDeleteWork?.(targetId);
        const rep = await estimatePejabatStorageUsage();
        setStorageReport(rep);
        if (projectIdRef.current === targetId) {
          if (nextList.length > 0) {
            await handleSwitchToProject(nextList[0].id);
          } else {
            const fallbackId = `layar-proj-${Date.now()}`;
            setProjectId(fallbackId);
            projectIdRef.current = fallbackId;
            setActiveLayarProjectId(fallbackId);
          }
        }
        showToast(`Projek "${targetTitle}" telah dipadam.`);
      });
    },
    [handleSwitchToProject, onDeleteWork, requestDeleteConfirmation, showToast]
  );

  // Export current (or specified) project as a portable .layar JSON file
  const handleExportProjectFile = useCallback(
    async (targetId?: string) => {
      let stateToExport: LayarSerializableProjectState | null = null;
      if (targetId && targetId !== projectIdRef.current) {
        stateToExport = await loadLayarProjectIsolated<LayarSerializableProjectState>(targetId);
      }
      if (!stateToExport) {
        stateToExport = buildSerializableProjectState();
        await persistProjectSnapshot(stateToExport, { syncToLaci: true });
      }
      const payload = {
        format: 'pejabat-layar-project-v1',
        version: '1.0',
        exportedAt: new Date().toISOString(),
        projectState: stateToExport,
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const safeName = (stateToExport.projectTitle || 'projek-layar')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_');
      const fileName = `${safeName || 'projek-layar'}.layar`;
      const folderSave = await saveBlobToConnectedDeviceFolder(blob, fileName);
      if (folderSave.saved) {
        showToast(
          `Fail projek "${fileName}" disimpan ke folder "${folderSave.folderName}"!`
        );
        return;
      }
      triggerReliableBlobDownload(blob, fileName, 15000);
      showToast(`Fail projek "${fileName}" dimuat turun!`);
    },
    [buildSerializableProjectState, persistProjectSnapshot, showToast]
  );

  // Import a .layar / .json project file from device storage
  const handleImportProjectFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (e.target) e.target.value = '';
      if (!file) return;
      const check = validatePejabatFileForContext(file, 'layarProject');
      if (!check.valid) {
        showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
      const baseTitle = file.name.replace(/\.[^/.]+$/, '');
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const text = String(ev.target?.result || '');
          const jsonCheck = isValidPejabatProjectJsonText(text);
          if (!jsonCheck.valid || !jsonCheck.parsed || jsonCheck.kind !== 'layar') {
            showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
            notifyUnsupportedPejabatFile(file.name);
            return;
          }
          const parsed = jsonCheck.parsed as Record<string, any>;
          const rawState: Partial<LayarSerializableProjectState> =
            parsed.projectState || parsed;
          if (!rawState || typeof rawState !== 'object') {
            showToast('Format fail .layar tidak sah.');
            return;
          }
          // Save current draft first so importing never overwrites existing work
          if (isInitialLayarHydratedRef.current) {
            await persistProjectSnapshot(buildSerializableProjectState(), {
              syncToLaci: false,
            });
          }
          const importedId = `layar-import-${Date.now()}`;
          const importedTitle =
            rawState.projectTitle || parsed.title || baseTitle || 'Projek Import Layar';
          const normalized: LayarSerializableProjectState = {
            projectId: importedId,
            projectTitle: importedTitle,
            aspectRatio: isValidLayarAspectRatio(rawState.aspectRatio)
              ? rawState.aspectRatio
              : '16:9',
            playbackSpeed:
              typeof rawState.playbackSpeed === 'number' ? rawState.playbackSpeed : 1,
            targetFps:
              rawState.targetFps === 24 ||
              rawState.targetFps === 30 ||
              rawState.targetFps === 60 ||
              rawState.targetFps === 120 ||
              rawState.targetFps === 'unlimited'
                ? rawState.targetFps
                : 60,
            playhead: typeof rawState.playhead === 'number' ? rawState.playhead : 0,
            layers: Array.isArray(rawState.layers) ? rawState.layers : [],
            baseClips: Array.isArray(rawState.baseClips) ? rawState.baseClips : [],
            audioTracks: Array.isArray(rawState.audioTracks) ? rawState.audioTracks : [],
            filterId: rawState.filterId || 'normal',
            adjustments: rawState.adjustments || DEFAULT_COLOR_ADJUSTMENTS,
            subtitles: Array.isArray(rawState.subtitles) ? rawState.subtitles : [],
            trackAudioMap: rawState.trackAudioMap || trackAudioMapRef.current,
            updatedAt: new Date().toISOString(),
          };
          applyLoadedProjectState(normalized, importedId);
          await persistProjectSnapshot(normalized, {
            syncToLaci: true,
            showToastMsg: `Projek "${importedTitle}.layar" berjaya diimport & dibuka!`,
          });
          setIsProjectsModalOpen(false);
          setIsSettingsModalOpen(false);
        } catch {
          showToast('Gagal membaca fail projek (.layar / .json).');
        }
      };
      reader.readAsText(file);
    },
    [applyLoadedProjectState, buildSerializableProjectState, persistProjectSnapshot, showToast]
  );

  // Multi-file "Buka Peranti" importer into the "Vid" timeline track (up to 6 videos + up to 30 photos simultaneously)
  const isMountedLayarRef = useRef<boolean>(true);
  useEffect(() => {
    isMountedLayarRef.current = true;
    return () => {
      isMountedLayarRef.current = false;
    };
  }, []);

  const importDeviceFilesToVidTrack = async (rawFiles: File[]) => {
    const files = (Array.isArray(rawFiles) ? rawFiles : []).filter(
      (f): f is File => Boolean(f)
    );
    if (files.length === 0) return;

    const MAX_LAYAR_DEVICE_FILE_BYTES = 500 * 1024 * 1024;
    const classifyFile = (
      f: File
    ): 'project' | 'video' | 'photo' | 'ppt' | 'audio' | 'unknown' => {
      const check = validatePejabatFileForContext(f, 'layarImport');
      if (check.valid) {
        const ext = check.ext;
        if (ext === 'layar' || ext === 'json') return 'project';
        if ((LAYAR_VIDEO_EXTENSIONS as readonly string[]).includes(ext)) return 'video';
        if ((IMAGE_EXTENSIONS as readonly string[]).includes(ext)) return 'photo';
        if (ext === 'ppt' || ext === 'pptx') return 'ppt';
        if ((LAYAR_AUDIO_EXTENSIONS as readonly string[]).includes(ext)) return 'audio';
        return 'unknown';
      }
      // Fallback for mobile document pickers that omit file extension while providing a safe media MIME type
      if (!check.ext && f.type) {
        const mime = f.type.toLowerCase();
        if (
          mime === 'video/mp4' ||
          mime === 'video/webm' ||
          mime === 'video/quicktime' ||
          mime === 'video/x-matroska' ||
          mime === 'video/3gpp' ||
          mime === 'video/ogg' ||
          mime === 'video/x-msvideo' ||
          mime === 'video/mpeg'
        ) {
          return 'video';
        }
        if (
          mime === 'image/jpeg' ||
          mime === 'image/png' ||
          mime === 'image/webp' ||
          mime === 'image/gif' ||
          mime === 'image/bmp'
        ) {
          return 'photo';
        }
        if (mime.startsWith('audio/')) {
          return 'audio';
        }
      }
      return 'unknown';
    };

    const invalidFiles = files.filter((f) => classifyFile(f) === 'unknown');
    if (invalidFiles.length > 0) {
      showToast('Format fail tidak disokong oleh modul Layar.');
      notifyUnsupportedPejabatFile(invalidFiles[0].name);
    }
    const emptyFiles = files.filter((f) => classifyFile(f) !== 'unknown' && f.size === 0);
    if (emptyFiles.length > 0) {
      showToast('Fail media kosong atau tidak dapat dibaca dari peranti.');
    }
    const oversizedFiles = files.filter(
      (f) => classifyFile(f) !== 'unknown' && f.size > MAX_LAYAR_DEVICE_FILE_BYTES
    );
    if (oversizedFiles.length > 0) {
      showToast('Saiz fail terlalu besar (maksimum 500 MB). Sila pilih fail yang lebih kecil.');
    }
    const allowedFiles = files.filter(
      (f) =>
        classifyFile(f) !== 'unknown' &&
        f.size > 0 &&
        f.size <= MAX_LAYAR_DEVICE_FILE_BYTES
    );
    if (allowedFiles.length === 0) return;

    const firstFile = allowedFiles[0];
    const firstKind = classifyFile(firstFile);
    const firstBaseName = firstFile.name.replace(/\.[^/.]+$/, '') || 'Projek Peranti';

    // 1. Saved Layar project file (.layar / validated Pejabat .json)
    if (allowedFiles.length === 1 && firstKind === 'project') {
      try {
        const text = await firstFile.text();
        const jsonCheck = isValidPejabatProjectJsonText(text);
        if (!jsonCheck.valid || !jsonCheck.parsed || jsonCheck.kind !== 'layar') {
          showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
          notifyUnsupportedPejabatFile(firstFile.name);
          return;
        }
        const parsed = jsonCheck.parsed as Record<string, any>;
        const rawState = parsed.projectState || parsed;
        const importedId = `layar-import-${Date.now()}`;
        applyLoadedProjectState(
          {
            ...rawState,
            projectId: importedId,
            projectTitle: rawState.projectTitle || parsed.title || firstBaseName,
          },
          importedId
        );
        showToast(`Projek "${firstBaseName}" dibuka dari peranti!`);
      } catch {
        showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(firstFile.name);
      }
      return;
    }

    const freshId = activeLayarProjectId || `layar-device-${Date.now()}`;
    setProjectId(freshId);
    projectIdRef.current = freshId;
    setActiveLayarProjectId(freshId);
    setLayers([]);
    layersRef.current = [];
    setSelectedLayerId(null);
    setSubtitles([]);
    setPlayhead(0);
    playheadRef.current = 0;

    // 2. Single presentation file (.ppt / .pptx)
    if (allowedFiles.length === 1 && firstKind === 'ppt') {
      setProjectTitle(firstBaseName);
      try {
        await processUploadedMediaFile(firstFile, 'base');
      } catch {
        showToast('Gagal membaca fail pembentangan ke trek Vid.');
      }
      return;
    }

    // 3. Separate videos (max 6), photos (max 30), and optional audio files while preserving user order
    const MAX_VIDEOS = 6;
    const MAX_PHOTOS = 30;
    const orderedVidTrackEntries: Array<{ file: File; kind: 'video' | 'photo' }> = [];
    const audioFiles: File[] = [];
    let keptVideos = 0;
    let keptPhotos = 0;
    let droppedVideos = 0;
    let droppedPhotos = 0;

    for (const f of allowedFiles) {
      const k = classifyFile(f);
      if (k === 'video') {
        if (keptVideos < MAX_VIDEOS) {
          orderedVidTrackEntries.push({ file: f, kind: 'video' });
          keptVideos += 1;
        } else {
          droppedVideos += 1;
        }
      } else if (k === 'photo') {
        if (keptPhotos < MAX_PHOTOS) {
          orderedVidTrackEntries.push({ file: f, kind: 'photo' });
          keptPhotos += 1;
        } else {
          droppedPhotos += 1;
        }
      } else if (k === 'audio') {
        audioFiles.push(f);
      }
    }

    // Audio-only selection
    if (orderedVidTrackEntries.length === 0 && audioFiles.length > 0) {
      setProjectTitle(firstBaseName);
      for (let i = 0; i < Math.min(MAX_AUDIO_SLOTS, audioFiles.length); i++) {
        try {
          await processUploadedMediaFile(audioFiles[i], `audio-${i as LayarAudioSlotIndex}`);
        } catch {
          // continue loading remaining audio files
        }
      }
      return;
    }

    if (orderedVidTrackEntries.length === 0) {
      setProjectTitle(firstBaseName);
      return;
    }

    const totalPicked = orderedVidTrackEntries.length;
    setProjectTitle(
      totalPicked === 1 ? firstBaseName : `${firstBaseName} (+${totalPicked - 1} media)`
    );

    const batchTs = Date.now();
    const initialBaseClips: LayarBaseClip[] = [];
    const videoJobs: Array<{
      clipId: string;
      videoUrl: string;
      cleanName: string;
    }> = [];
    let initialCursorSec = 0;

    // PHASE 1: Synchronously construct & insert ALL selected clips into the "Vid" track immediately
    for (let i = 0; i < orderedVidTrackEntries.length; i++) {
      const { file, kind } = orderedVidTrackEntries[i];
      const cleanName =
        file.name.replace(/\.[^/.]+$/, '') || (kind === 'video' ? 'Video' : 'Foto');
      const rand = Math.random().toString(36).slice(2, 7);
      const preReg = (() => {
        try {
          return getPreRegisteredLayarDeviceFile(file) || preRegisterLayarDeviceFile(file);
        } catch {
          return null;
        }
      })();

      if (kind === 'video') {
        let videoBlobKey = preReg?.mediaKey || `layar-vid-${batchTs}-${i}-${rand}`;
        let videoUrl = preReg?.objectUrl || '';
        if (!videoUrl) {
          try {
            videoUrl = registerLayarMediaObjectUrl(videoBlobKey, file);
          } catch {
            showToast(`Gagal membaca fail video "${file.name}" dari peranti.`);
            continue;
          }
        }
        const provisionalDur = orderedVidTrackEntries.length === 1 ? TIMELINE_DURATION_SEC : 5.0;
        const startTime = Number(initialCursorSec.toFixed(2));
        const endTime = Number((initialCursorSec + provisionalDur).toFixed(2));
        const clipId = `base-vid-${batchTs}-${i}-${rand}`;

        initialBaseClips.push({
          id: clipId,
          src: videoUrl,
          mediaBlobKey: videoBlobKey,
          mediaType: 'video',
          thumbnailSrc: createVideoPlaceholderDataUrl(cleanName),
          videoDuration: provisionalDur,
          mediaOffset: 0,
          color: '#1E293B',
          name: `VID · ${cleanName}`,
          startTime,
          endTime,
        });
        initialCursorSec = endTime;
        videoJobs.push({ clipId, videoUrl, cleanName });

        // Persist binary blob to IndexedDB asynchronously (non-blocking)
        void saveLayarMediaBlob(videoBlobKey, file, {
          name: file.name,
          mimeType: file.type || 'video/mp4',
        }).catch(() => {});
      } else {
        let photoBlobKey = preReg?.mediaKey || `layar-img-${batchTs}-${i}-${rand}`;
        let photoUrl = preReg?.objectUrl || '';
        if (!photoUrl) {
          try {
            photoUrl = registerLayarMediaObjectUrl(photoBlobKey, file);
          } catch {
            showToast(`Gagal membaca fail imej "${file.name}" dari peranti.`);
            continue;
          }
        }
        const photoDur = orderedVidTrackEntries.length === 1 ? TIMELINE_DURATION_SEC : 3.0;
        const startTime = Number(initialCursorSec.toFixed(2));
        const endTime = Number((initialCursorSec + photoDur).toFixed(2));

        initialBaseClips.push({
          id: `base-img-${batchTs}-${i}-${rand}`,
          src: photoUrl,
          mediaBlobKey: photoBlobKey,
          mediaType: 'image',
          thumbnailSrc: photoUrl,
          color: '#1E293B',
          name: cleanName,
          startTime,
          endTime,
        });
        initialCursorSec = endTime;

        // Persist image blob to IndexedDB asynchronously (non-blocking)
        void saveLayarMediaBlob(photoBlobKey, file, {
          name: file.name,
          mimeType: file.type || 'image/jpeg',
        }).catch(() => {});
      }
    }

    if (initialBaseClips.length > 0 && isMountedLayarRef.current) {
      baseClipsRef.current = initialBaseClips;
      setBaseClips(initialBaseClips);
      setSelectedBaseClipId(initialBaseClips[0].id);
      setSelectedTimelineTrack('base');
      setTargetSlotForAdd(null);
      setSubDrawer(null);
      setPlayhead(0);
      playheadRef.current = 0;

      requestAnimationFrame(() => {
        if (isMountedLayarRef.current) {
          renderCanvasFrame(0, true);
        }
      });

      const summaryParts: string[] = [];
      if (keptVideos > 0) summaryParts.push(`${keptVideos} video`);
      if (keptPhotos > 0) summaryParts.push(`${keptPhotos} foto`);
      const limitNote =
        droppedVideos > 0 || droppedPhotos > 0 ? ' (Had maks: 6 video & 30 foto)' : '';
      showToast(
        `${summaryParts.join(' & ')} berjaya dimasukkan ke trek Vid!${limitNote}`
      );
    }

    // PHASE 2: Resolve exact video durations & real thumbnails in parallel, then tighten Vid timeline seamlessly
    if (videoJobs.length > 0) {
      const settledMeta = await Promise.allSettled(
        videoJobs.map(async (job) => {
          try {
            const meta = await captureVideoMetadataAndThumbnail(job.videoUrl, job.cleanName);
            return { clipId: job.clipId, meta };
          } catch {
            return {
              clipId: job.clipId,
              meta: {
                duration: TIMELINE_DURATION_SEC,
                width: 1280,
                height: 720,
                thumbnailUrl: createVideoPlaceholderDataUrl(job.cleanName),
              },
            };
          }
        })
      );

      if (!isMountedLayarRef.current) return;

      const metaByClipId = new Map<
        string,
        { duration: number; thumbnailUrl: string }
      >();
      for (const item of settledMeta) {
        if (item.status === 'fulfilled' && item.value) {
          metaByClipId.set(item.value.clipId, {
            duration: Math.max(0.5, Number(item.value.meta.duration.toFixed(2))),
            thumbnailUrl: item.value.meta.thumbnailUrl,
          });
        }
      }

      if (metaByClipId.size > 0) {
        const importedIdSet = new Set(initialBaseClips.map((c) => c.id));
        const currentClips = baseClipsRef.current;
        // Only recompute sequential ranges if the batch clips are still present
        if (currentClips.some((c) => importedIdSet.has(c.id))) {
          let cursorSec = 0;
          const refinedClips = currentClips.map((clip) => {
            const resolved = metaByClipId.get(clip.id);
            const dur = resolved
              ? resolved.duration
              : Math.max(0.5, Number((clip.endTime - clip.startTime).toFixed(2)));
            const startTime = Number(cursorSec.toFixed(2));
            const endTime = Number((cursorSec + dur).toFixed(2));
            cursorSec = endTime;
            if (!resolved) {
              return { ...clip, startTime, endTime };
            }
            return {
              ...clip,
              thumbnailSrc: resolved.thumbnailUrl || clip.thumbnailSrc,
              videoDuration: resolved.duration,
              startTime,
              endTime,
            };
          });
          baseClipsRef.current = refinedClips;
          setBaseClips(refinedClips);
          requestAnimationFrame(() => {
            if (isMountedLayarRef.current) {
              renderCanvasFrame(playheadRef.current, true);
            }
          });
        }
      }
    }

    // PHASE 3: Attach up to 7 optional audio files if selected alongside video/photo
    for (let i = 0; i < Math.min(MAX_AUDIO_SLOTS, audioFiles.length); i++) {
      if (!isMountedLayarRef.current) break;
      try {
        await processUploadedMediaFile(audioFiles[i], `audio-${i as LayarAudioSlotIndex}`);
      } catch {
        // Never fail the Vid batch if an optional audio track cannot decode
      }
    }
  };

  // Startup Recovery & Draft Restoration:
  // Checks isolated project storage (and Laci) on startup and loads the exact last-saved session
  const isInitialLayarHydratedRef = useRef(false);
  const processedDeviceBatchRef = useRef<File[] | null>(null);
  const isDeviceImportInProgressRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const incomingDeviceFiles =
        initialDeviceFiles && initialDeviceFiles.length > 0
          ? initialDeviceFiles
          : initialDeviceFile
          ? [initialDeviceFile]
          : [];

      // Prioritize "Buka Peranti" launch immediately without blocking on project index hydration
      if (launchMode === 'device' && incomingDeviceFiles.length > 0) {
        processedDeviceBatchRef.current = initialDeviceFiles ?? incomingDeviceFiles;
        isDeviceImportInProgressRef.current = true;
        void loadLayarProjectsIndex()
          .then((idxList) => {
            if (mounted) setSavedProjectsList(idxList);
          })
          .catch(() => {});
        try {
          await importDeviceFilesToVidTrack(incomingDeviceFiles);
        } catch {
          if (mounted) {
            showToast('Sebahagian fail peranti gagal diproses ke trek Vid.');
          }
        } finally {
          if (mounted && baseClipsRef.current.length === 0) {
            const fallbackBase: LayarBaseClip = {
              id: `base-clip-${Date.now()}`,
              src: null,
              color: '#1E293B',
              name: 'Video Utama (Kosong)',
              startTime: 0,
              endTime: TIMELINE_DURATION_SEC,
            };
            baseClipsRef.current = [fallbackBase];
            setBaseClips([fallbackBase]);
            setSelectedBaseClipId(fallbackBase.id);
            setSelectedTimelineTrack('base');
          }
          isDeviceImportInProgressRef.current = false;
          isInitialLayarHydratedRef.current = true;
          if (mounted) {
            onClearInitialDeviceFiles?.();
            onClearInitialDeviceFile?.();
          }
        }
        return;
      }

      const indexList = await loadLayarProjectsIndex();
      if (!mounted) return;
      setSavedProjectsList(indexList);

      // If explicitly launching a template from Templat module, preserve existing draft first
      if (initialLayarTemplateId) {
        isInitialLayarHydratedRef.current = true;
        return;
      }

      // If launched via "Buat Baharu" from the Launch Modal Dialog: initialize a clean blank project
      if (launchMode === 'new' && incomingDeviceFiles.length === 0) {
        const freshId = activeLayarProjectId || `layar-proj-${Date.now()}`;
        const freshTitle = `Projek Layar Baharu ${indexList.length + 1}`;
        const freshBase: LayarBaseClip = {
          id: `base-clip-${Date.now()}`,
          src: null,
          color: '#1E293B',
          name: 'Video Utama (Kosong)',
          startTime: 0,
          endTime: TIMELINE_DURATION_SEC,
        };
        setProjectId(freshId);
        projectIdRef.current = freshId;
        setActiveLayarProjectId(freshId);
        setProjectTitle(freshTitle);
        setAspectRatio('16:9');
        setPlaybackSpeed(1);
        setTargetFps(60);
        setPlayhead(0);
        playheadRef.current = 0;
        setLayers([]);
        setSelectedLayerId(null);
        setBaseClips([freshBase]);
        setSelectedBaseClipId(freshBase.id);
        setSubtitles([]);
        setFilterId('normal');
        setAdjustments(DEFAULT_COLOR_ADJUSTMENTS);
        isInitialLayarHydratedRef.current = true;
        showToast(`Kanvas kosong "${freshTitle}" sedia untuk disunting.`);
        return;
      }

      const preferredId =
        activeLayarProjectId ||
        getActiveLayarProjectId() ||
        (indexList.length > 0 ? indexList[0].id : null);

      if (preferredId) {
        const isolatedSaved =
          await loadLayarProjectIsolated<LayarSerializableProjectState>(preferredId);
        if (!mounted) return;
        if (isolatedSaved) {
          applyLoadedProjectState(isolatedSaved, preferredId);
          isInitialLayarHydratedRef.current = true;
          return;
        }
        // Fallback: check if Laci has this project's JSON
        const laciWork = savedWorks.find(
          (w): w is SavedLayarWork => w.type === 'layar' && w.id === preferredId
        );
        if (laciWork && laciWork.projectDataJson) {
          try {
            const parsed = JSON.parse(laciWork.projectDataJson);
            const state = parsed.projectState || parsed;
            applyLoadedProjectState(state, preferredId);
            isInitialLayarHydratedRef.current = true;
            return;
          } catch {
            // continue to legacy fallback
          }
        }
      }

      // Legacy fallback: check LAYAR_OFFLINE_AUTOSAVE_KEY and migrate to isolated project manager
      const legacySaved = await loadOfflineData<Partial<LayarSerializableProjectState>>(
        LAYAR_OFFLINE_AUTOSAVE_KEY
      );
      if (!mounted) return;
      if (legacySaved) {
        const migratedId = legacySaved.projectId || 'layar-proj-default';
        applyLoadedProjectState(legacySaved, migratedId);
      }
      isInitialLayarHydratedRef.current = true;
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reactive fallback: if new initialDeviceFiles arrive while LayarModule is already mounted
  useEffect(() => {
    if (launchMode !== 'device') return;
    if (!initialDeviceFiles || initialDeviceFiles.length === 0) return;
    if (processedDeviceBatchRef.current === initialDeviceFiles) return;
    processedDeviceBatchRef.current = initialDeviceFiles;
    isDeviceImportInProgressRef.current = true;
    void (async () => {
      try {
        await importDeviceFilesToVidTrack(initialDeviceFiles);
      } catch {
        if (isMountedLayarRef.current) {
          showToast('Sebahagian fail peranti gagal diproses ke trek Vid.');
        }
      } finally {
        isDeviceImportInProgressRef.current = false;
        isInitialLayarHydratedRef.current = true;
        if (isMountedLayarRef.current) {
          onClearInitialDeviceFiles?.();
          onClearInitialDeviceFile?.();
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchMode, initialDeviceFiles]);

  // Watch activeLayarProjectId prop when user opens a different Layar project from Laci
  const prevActiveLayarPropRef = useRef<string | null>(activeLayarProjectId);
  useEffect(() => {
    if (
      launchMode === 'device' &&
      (isDeviceImportInProgressRef.current ||
        (initialDeviceFiles && initialDeviceFiles.length > 0))
    ) {
      prevActiveLayarPropRef.current = activeLayarProjectId;
      return;
    }
    if (
      activeLayarProjectId &&
      activeLayarProjectId !== prevActiveLayarPropRef.current &&
      activeLayarProjectId !== projectIdRef.current
    ) {
      prevActiveLayarPropRef.current = activeLayarProjectId;
      void handleSwitchToProject(activeLayarProjectId);
    }
  }, [activeLayarProjectId, handleSwitchToProject, launchMode, initialDeviceFiles]);

  // Track whether user has uploaded/inserted any video, slide, or image in Layar
  const hasUploadedUserMedia = useMemo(() => {
    const hasBaseMedia = baseClips.some((b) => Boolean(b.src));
    const hasLayerMedia = layers.some(
      (l) =>
        Boolean(l.src) &&
        (l.mediaType === 'video' ||
          l.mediaType === 'ppt' ||
          l.mediaType === 'image' ||
          l.layerKind === 'video' ||
          l.layerKind === 'ppt' ||
          l.layerKind === 'photo')
    );
    const hasHijauMedia = Boolean(hijauConfig.bgMediaUrl);
    return hasBaseMedia || hasLayerMedia || hasHijauMedia;
  }, [baseClips, layers, hijauConfig.bgMediaUrl]);

  const hasUploadedUserMediaRef = useRef<boolean>(hasUploadedUserMedia);
  hasUploadedUserMediaRef.current = hasUploadedUserMedia;

  useEffect(() => {
    onHasUploadedMediaChange?.(hasUploadedUserMedia);
  }, [hasUploadedUserMedia, onHasUploadedMediaChange]);

  // Expose synchronous/async flush-save hook so App.tsx can guarantee full Laci persistence before exit
  const flushSaveNow = useCallback(async () => {
    if (!isInitialLayarHydratedRef.current) return;
    const snap = buildSerializableProjectState();
    await persistProjectSnapshot(snap, { syncToLaci: true });
  }, [buildSerializableProjectState, persistProjectSnapshot]);

  useEffect(() => {
    registerFlushSave?.(flushSaveNow);
    return () => {
      registerFlushSave?.(null);
    };
  }, [flushSaveNow, registerFlushSave]);

  // Automatic fast Auto-Save on every edit (180ms) — guarantees power-loss safety in IndexedDB + Laci
  useEffect(() => {
    if (!isInitialLayarHydratedRef.current) return;
    if (isPlaying || isExporting || activeClipDrag) return;
    const timer = window.setTimeout(() => {
      const snap = buildSerializableProjectState();
      void persistProjectSnapshot(snap, { syncToLaci: true });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [
    projectId,
    projectTitle,
    aspectRatio,
    playbackSpeed,
    isPlaying,
    isExporting,
    activeClipDrag,
    layers,
    baseClips,
    audioTracks,
    filterId,
    adjustments,
    subtitles,
    trackAudioMap,
    hijauConfig,
    targetFps,
    buildSerializableProjectState,
    persistProjectSnapshot,
  ]);

  // Emergency Offline / Power-Loss / Sudden Close Protection:
  // Saves complete lossless project + video blobs into Laci immediately without error,
  // and blocks abrupt browser refresh/close when uploaded video/slide/image exists.
  useEffect(() => {
    const emergencyFlushToLaci = (toastMsg?: string) => {
      if (!isInitialLayarHydratedRef.current) return;
      const snap = buildSerializableProjectState();
      void persistProjectSnapshot(snap, {
        syncToLaci: true,
        showToastMsg: toastMsg,
      });
    };

    const handleOffline = () => {
      emergencyFlushToLaci(
        'Talian internet terputus — kerja Layar disimpan sepenuhnya ke Laci tanpa ralat.'
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        emergencyFlushToLaci();
      }
    };

    const handlePageHide = () => {
      emergencyFlushToLaci();
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      emergencyFlushToLaci();
      if (hasUploadedUserMediaRef.current) {
        e.preventDefault();
        e.returnValue = 'Simpan dahulu kerja anda dalam peranti';
        return 'Simpan dahulu kerja anda dalam peranti';
      }
      return undefined;
    };

    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [buildSerializableProjectState, persistProjectSnapshot]);

  // Execute Track & Layer Deletion after user confirms "Ya" in "Sahkan tindakan padam" dialog
  const executeDeleteTrackByKey = useCallback(
    (trackKey: string, specificClipId?: string) => {
      // 1. Audio 01..Audio 07
      const delAudioSlot = parseAudioTrackSlot(trackKey);
      if (delAudioSlot !== null) {
        const slotIdx: LayarAudioSlotIndex = delAudioSlot;
        const laneClips = audioTracks.filter((a) => a.slotIndex === slotIdx);
        if (laneClips.length === 0) {
          showToast(`${formatAudioFullLabel(slotIdx)} sudah kosong.`);
          return;
        }
        pushUndoSnapshot();
        stopAudioEngine();
        if (specificClipId && laneClips.length > 1) {
          const target = laneClips.find((a) => a.id === specificClipId);
          setAudioTracks((prev) => prev.filter((a) => a.id !== specificClipId));
          setSelectedAudioClipId(null);
          showToast(`Segmen audio "${target?.name || formatAudioSlotLabel(slotIdx)}" dipadam.`);
        } else {
          setAudioTracks((prev) => prev.filter((a) => a.slotIndex !== slotIdx));
          setSelectedAudioClipId(null);
          showToast(`Trek ${formatAudioFullLabel(slotIdx)} dipadam sepenuhnya (Slot kosong).`);
        }
        return;
      }

      // 2. Video Utama (Base track)
      if (trackKey === 'base') {
        const hasBaseContent = baseClips.some((b) => b.src !== null || b.endTime > b.startTime);
        if (!hasBaseContent || baseClips.length === 0) {
          showToast('Trek Video Utama (Vid) sudah kosong.');
          return;
        }
        pushUndoSnapshot();
        if (specificClipId && baseClips.length > 1) {
          const vidEl = videoCacheRef.current.get(specificClipId) as
            | (HTMLVideoElement & { _layarCleanup?: () => void })
            | undefined;
          if (vidEl) {
            try {
              if (vidEl._layarCleanup) vidEl._layarCleanup();
              vidEl.pause();
              vidEl.removeAttribute('src');
              vidEl.load();
              if (vidEl.parentNode) vidEl.parentNode.removeChild(vidEl);
            } catch {
              // ignore
            }
            videoCacheRef.current.delete(specificClipId);
          }
          videoFrameBufferRef.current.delete(specificClipId);
          videoLastCapturedTimeRef.current.delete(specificClipId);
          setBaseClips((prev) => prev.filter((b) => b.id !== specificClipId));
          setSelectedBaseClipId(null);
          showToast('Segmen Video Utama dipadam.');
        } else {
          baseClips.forEach((b) => {
            const vidEl = videoCacheRef.current.get(b.id) as
              | (HTMLVideoElement & { _layarCleanup?: () => void })
              | undefined;
            if (vidEl) {
              try {
                if (vidEl._layarCleanup) vidEl._layarCleanup();
                vidEl.pause();
                vidEl.removeAttribute('src');
                vidEl.load();
                if (vidEl.parentNode) vidEl.parentNode.removeChild(vidEl);
              } catch {
                // ignore
              }
              videoCacheRef.current.delete(b.id);
            }
            videoFrameBufferRef.current.delete(b.id);
            videoLastCapturedTimeRef.current.delete(b.id);
          });
          setBaseClips([]);
          setSelectedBaseClipId(null);
          showToast('Trek Video Utama (Vid) dipadam & dikosongkan.');
        }
        return;
      }

      // 3. Visual Media Layers L01..L10 ('slot-0'..'slot-9')
      const delLayerSlot = parseLayerTrackSlot(trackKey);
      if (delLayerSlot !== null) {
        const slotIdx: LayarLayerSlotIndex = delLayerSlot;
        const slotLayers = layers.filter((l) => l.slotIndex === slotIdx);
        if (slotLayers.length === 0) {
          showToast(`Lapisan ${formatLayerSlotLabel(slotIdx)} sudah kosong.`);
          return;
        }
        pushUndoSnapshot();
        const toRemove =
          specificClipId && slotLayers.some((l) => l.id === specificClipId)
            ? slotLayers.filter((l) => l.id === specificClipId)
            : slotLayers;

        toRemove.forEach((l) => {
          const vidEl = videoCacheRef.current.get(l.id) as
            | (HTMLVideoElement & { _layarCleanup?: () => void })
            | undefined;
          if (vidEl) {
            try {
              if (vidEl._layarCleanup) vidEl._layarCleanup();
              vidEl.pause();
              vidEl.removeAttribute('src');
              vidEl.load();
              if (vidEl.parentNode) vidEl.parentNode.removeChild(vidEl);
            } catch {
              // ignore
            }
            videoCacheRef.current.delete(l.id);
          }
          videoFrameBufferRef.current.delete(l.id);
          videoLastCapturedTimeRef.current.delete(l.id);
        });

        const removeIds = new Set(toRemove.map((l) => l.id));
        setLayers((prev) => prev.filter((l) => !removeIds.has(l.id)));
        if (selectedLayerId && removeIds.has(selectedLayerId)) {
          setSelectedLayerId(null);
        }
        showToast(
          toRemove.length === 1
            ? `Lapisan "${toRemove[0].name}" (${formatLayerSlotLabel(slotIdx)}) dipadam.`
            : `Semua klip pada ${formatLayerSlotLabel(slotIdx)} dipadam (Slot kosong).`
        );
      }
    },
    [audioTracks, baseClips, layers, pushUndoSnapshot, selectedLayerId, showToast, stopAudioEngine]
  );

  // Full Track & Layer Deletion wrapper that always opens the "Sahkan tindakan padam" dialog box
  const handleDeleteTrackByKey = useCallback(
    (trackKey: string, specificClipId?: string) => {
      const aSlot = parseAudioTrackSlot(trackKey);
      const lSlot = parseLayerTrackSlot(trackKey);
      const label =
        aSlot !== null
          ? `Trek ${formatAudioFullLabel(aSlot)} (${formatAudioSlotLabel(aSlot)})`
          : trackKey === 'base'
          ? 'Trek Video Utama (Vid)'
          : lSlot !== null
          ? `Lapisan ${formatLayerSlotLabel(lSlot)}`
          : 'Klip / Trek Terpilih';

      requestDeleteConfirmation(label, () => {
        executeDeleteTrackByKey(trackKey, specificClipId);
      });
    },
    [executeDeleteTrackByKey, requestDeleteConfirmation]
  );

  const handleDeleteSelectedLayer = useCallback(() => {
    if (parseAudioTrackSlot(selectedTimelineTrack) !== null) {
      handleDeleteTrackByKey(selectedTimelineTrack, selectedAudioClipId || undefined);
      return;
    }
    if (selectedTimelineTrack === 'base') {
      handleDeleteTrackByKey('base', selectedBaseClipId || undefined);
      return;
    }
    if (selectedLayer) {
      handleDeleteTrackByKey(`slot-${selectedLayer.slotIndex}`, selectedLayer.id);
      return;
    }
    if (selectedTimelineTrack.startsWith('slot-')) {
      handleDeleteTrackByKey(selectedTimelineTrack);
      return;
    }
    requestDeleteConfirmation('Klip / Trek Terpilih', () => {
      showToast('Pilih mana-mana trek (L01–L10, Vid, Aud01–Aud07) untuk dipadam.');
    });
  }, [
    handleDeleteTrackByKey,
    requestDeleteConfirmation,
    selectedAudioClipId,
    selectedBaseClipId,
    selectedLayer,
    selectedTimelineTrack,
    showToast,
  ]);

  // Keyboard Delete / Backspace listener for Layar-style track/clip deletion (shows confirmation dialog)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (
        isTextArtModalOpen ||
        isAnimasiModalOpen ||
        isSettingsModalOpen ||
        isTitleModalOpen ||
        subDrawer === 'rakam' ||
        isLayarInsertModalOpen ||
        isFullscreen ||
        pendingDeleteConfirm !== null
      ) {
        return;
      }
      e.preventDefault();
      handleDeleteSelectedLayer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleDeleteSelectedLayer,
    isAnimasiModalOpen,
    isSettingsModalOpen,
    isTextArtModalOpen,
    isTitleModalOpen,
    subDrawer,
    isLayarInsertModalOpen,
    isFullscreen,
    pendingDeleteConfirm,
  ]);

  // Escape key listener to exit full screen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isFullscreen]);

  const moveLayerSlotOrder = (layerId: string, dir: 'up' | 'down') => {
    const target = layers.find((l) => l.id === layerId);
    if (!target) return;
    const nextSlot = dir === 'up' ? target.slotIndex + 1 : target.slotIndex - 1;
    if (nextSlot < 0 || nextSlot >= MAX_LAYER_SLOTS) return;

    pushUndoSnapshot();
    setLayers((prev) =>
      prev.map((l) => {
        if (l.id === layerId) return { ...l, slotIndex: nextSlot as LayarLayerSlotIndex };
        if (l.slotIndex === nextSlot) return { ...l, slotIndex: target.slotIndex };
        return l;
      })
    );
    setSelectedTimelineTrack(`slot-${nextSlot}`);
  };

  const updateSelectedLayer = (patch: Partial<LayarSlottedLayer>) => {
    if (!selectedLayerId) return;
    setLayers((prev) => prev.map((l) => (l.id === selectedLayerId ? { ...l, ...patch } : l)));
  };

  const selectedBaseClip = useMemo(
    () =>
      baseClips.find((b) => b.id === selectedBaseClipId) ||
      baseClips[0] ||
      null,
    [baseClips, selectedBaseClipId]
  );

  const selectedAudioClip = useMemo(() => {
    const slotIdx = parseAudioTrackSlot(selectedTimelineTrack);
    if (slotIdx !== null) {
      return (
        audioTracks.find((a) => a.id === selectedAudioClipId && a.slotIndex === slotIdx) ||
        audioTracks.find((a) => a.slotIndex === slotIdx) ||
        null
      );
    }
    return audioTracks.find((a) => a.id === selectedAudioClipId) || audioTracks[0] || null;
  }, [audioTracks, selectedAudioClipId, selectedTimelineTrack]);

  // Toggle up to 3 simultaneous animations on the user's selected layer or base video clip
  const toggleLayerAnimation = (animType: LayarAnimationType) => {
    if (selectedLayer) {
      const exists = selectedLayer.animations.includes(animType);
      pushUndoSnapshot();
      if (exists) {
        updateSelectedLayer({
          animations: selectedLayer.animations.filter((a) => a !== animType),
        });
      } else {
        if (selectedLayer.animations.length >= 3) {
          showToast('Maksimum 3 animasi serentak setiap lapisan.');
          return;
        }
        updateSelectedLayer({
          animations: [...selectedLayer.animations, animType],
        });
      }
      return;
    }

    if (selectedBaseClip) {
      const curAnims = selectedBaseClip.animations || [];
      const exists = curAnims.includes(animType);
      pushUndoSnapshot();
      const nextAnims = exists
        ? curAnims.filter((a) => a !== animType)
        : curAnims.length >= 3
        ? curAnims
        : [...curAnims, animType];
      if (!exists && curAnims.length >= 3) {
        showToast('Maksimum 3 animasi serentak setiap klip.');
        return;
      }
      setBaseClips((prev) =>
        prev.map((b) => (b.id === selectedBaseClip.id ? { ...b, animations: nextAnims } : b))
      );
      return;
    }

    showToast('Pilih klip video atau lapisan dahulu untuk menetapkan animasi.');
  };

  // Update animation duration (seconds) on selected layer or base clip
  const handleUpdateAnimDuration = (durationSec: number) => {
    const safeDur = Math.max(0.2, Math.min(3.0, Number(durationSec) || 0.9));
    if (selectedLayer) {
      updateSelectedLayer({ animDurationSec: safeDur });
      return;
    }
    if (selectedBaseClip) {
      setBaseClips((prev) =>
        prev.map((b) => (b.id === selectedBaseClip.id ? { ...b, animDurationSec: safeDur } : b))
      );
    }
  };

  // --- Transition (Peralihan) helpers for Vid & overlay lanes (L01-L05) ---
  const sortedActiveBaseClips = useMemo(
    () => baseClips.filter((b) => b.endTime > b.startTime).sort((a, b) => a.startTime - b.startTime),
    [baseClips]
  );

  const getTransitionPairForTarget = useCallback(
    (
      track: { kind: 'base' } | { kind: 'slot'; slotIndex: LayarLayerSlotIndex },
      clipAId: string | null
    ) => {
      if (!clipAId) return null;
      const list: Array<LayarBaseClip | LayarSlottedLayer> =
        track.kind === 'base'
          ? sortedActiveBaseClips
          : layers
              .filter((l) => l.slotIndex === track.slotIndex && l.endTime > l.startTime)
              .sort((a, b) => a.startTime - b.startTime);
      const idx = list.findIndex((c) => c.id === clipAId);
      if (idx < 0 || idx >= list.length - 1) return null;
      const clipA = list[idx];
      const clipB = list[idx + 1];
      if (!areBaseClipsAdjacent(clipA, clipB)) return null;
      const clipADur = Math.max(0.1, clipA.endTime - clipA.startTime);
      const clipBDur = Math.max(0.1, clipB.endTime - clipB.startTime);
      const maxDuration = getMaxTransitionDuration(clipADur, clipBDur);
      return { clipA, clipB, clipADur, clipBDur, maxDuration };
    },
    [sortedActiveBaseClips, layers]
  );

  const handleOpenTransitionPicker = (
    clipAId: string,
    track: { kind: 'base' } | { kind: 'slot'; slotIndex: LayarLayerSlotIndex } = { kind: 'base' }
  ) => {
    setSelectedTransitionClipAId(clipAId);
    setSelectedTransitionTrack(track);
    if (track.kind === 'base') {
      setSelectedTimelineTrack('base');
      setSelectedBaseClipId(clipAId);
      setSelectedLayerId(null);
    } else {
      setSelectedTimelineTrack(`slot-${track.slotIndex}`);
      setSelectedLayerId(clipAId);
      setSelectedBaseClipId(null);
    }
    setSelectedAudioClipId(null);
    setSubDrawer('peralihan');
    setParamMode(null);
    setActiveSuntingTool(null);
  };

  const handleUpdateTransition = (
    clipAId: string,
    patch: Partial<LayarTransitionConfig>,
    track: { kind: 'base' } | { kind: 'slot'; slotIndex: LayarLayerSlotIndex } = selectedTransitionTrack
  ) => {
    const pair = getTransitionPairForTarget(track, clipAId);
    if (!pair) return;
    pushUndoSnapshot();
    const cur = pair.clipA.transitionOut || {
      type: 'crossfade' as LayarTransitionType,
      duration: Math.min(DEFAULT_LAYAR_TRANSITION_DURATION, pair.maxDuration),
    };
    const nextType = patch.type ?? cur.type;
    const nextConfig: LayarTransitionConfig | undefined =
      nextType === 'none'
        ? undefined
        : {
            type: nextType,
            duration: clampTransitionDuration(
              patch.duration ?? cur.duration,
              pair.clipADur,
              pair.clipBDur
            ),
          };
    if (track.kind === 'base') {
      setBaseClips((prev) =>
        prev.map((b) => (b.id === clipAId ? { ...b, transitionOut: nextConfig } : b))
      );
    } else {
      setLayers((prev) =>
        prev.map((l) => (l.id === clipAId ? { ...l, transitionOut: nextConfig } : l))
      );
    }
  };

  const handleApplyTransitionToAll = (
    type: LayarTransitionType,
    duration: number,
    track: { kind: 'base' } | { kind: 'slot'; slotIndex: LayarLayerSlotIndex } = selectedTransitionTrack
  ) => {
    const trackLabel = track.kind === 'base' ? 'Video Utama (Vid)' : formatLayerSlotLabel(track.slotIndex);
    const sorted = (
      track.kind === 'base'
        ? baseClips.filter((b) => b.endTime > b.startTime)
        : layers.filter((l) => l.slotIndex === track.slotIndex && l.endTime > l.startTime)
    ).sort((a, b) => a.startTime - b.startTime);

    if (sorted.length < 2) {
      showToast(`Perlukan sekurang-kurangnya 2 klip bersambung pada trek ${trackLabel}.`);
      return;
    }
    pushUndoSnapshot();
    const updates = new Map<string, LayarTransitionConfig | undefined>();
    let count = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i];
      const b = sorted[i + 1];
      if (!areBaseClipsAdjacent(a, b)) continue;
      if (type === 'none') {
        updates.set(a.id, undefined);
      } else {
        const clamped = clampTransitionDuration(
          duration,
          Math.max(0.1, a.endTime - a.startTime),
          Math.max(0.1, b.endTime - b.startTime)
        );
        updates.set(a.id, { type, duration: clamped });
      }
      count++;
    }
    if (count === 0) {
      showToast(`Tiada sambungan klip bersebelahan ditemui pada trek ${trackLabel}.`);
      return;
    }
    if (track.kind === 'base') {
      setBaseClips((prev) =>
        prev.map((clip) =>
          updates.has(clip.id) ? { ...clip, transitionOut: updates.get(clip.id) } : clip
        )
      );
    } else {
      setLayers((prev) =>
        prev.map((layer) =>
          updates.has(layer.id) ? { ...layer, transitionOut: updates.get(layer.id) } : layer
        )
      );
    }
    showToast(
      type === 'none'
        ? `Peralihan dibuang daripada ${count} sambungan pada ${trackLabel}.`
        : `Peralihan diterapkan pada ${count} sambungan klip pada ${trackLabel}.`
    );
  };

  const handleRemoveTransition = (
    clipAId: string,
    track: { kind: 'base' } | { kind: 'slot'; slotIndex: LayarLayerSlotIndex } = selectedTransitionTrack
  ) => {
    pushUndoSnapshot();
    if (track.kind === 'base') {
      setBaseClips((prev) =>
        prev.map((b) => (b.id === clipAId ? { ...b, transitionOut: undefined } : b))
      );
    } else {
      setLayers((prev) =>
        prev.map((l) => (l.id === clipAId ? { ...l, transitionOut: undefined } : l))
      );
    }
    showToast('Peralihan dibuang.');
  };

  // --- Topeng (Mask) helpers for both Vid base clips and L01-L05 overlay layers ---
  const activeMaskTarget:
    | { kind: 'layer'; id: string; name: string; mask?: LayarMaskConfig }
    | { kind: 'base'; id: string; name: string; mask?: LayarMaskConfig }
    | null = selectedLayer
    ? { kind: 'layer', id: selectedLayer.id, name: selectedLayer.name, mask: selectedLayer.mask }
    : selectedBaseClip
    ? {
        kind: 'base',
        id: selectedBaseClip.id,
        name: selectedBaseClip.name || 'Video Utama',
        mask: selectedBaseClip.mask,
      }
    : null;

  const updateTargetMaskById = useCallback(
    (targetKind: 'layer' | 'base', targetId: string, nextMask: LayarMaskConfig | undefined) => {
      if (targetKind === 'layer') {
        setLayers((prev) => prev.map((l) => (l.id === targetId ? { ...l, mask: nextMask } : l)));
      } else {
        setBaseClips((prev) => prev.map((b) => (b.id === targetId ? { ...b, mask: nextMask } : b)));
      }
    },
    []
  );

  const handleSelectMaskShape = (shape: LayarMaskShape) => {
    if (!activeMaskTarget) {
      showToast('Pilih klip video atau lapisan dahulu untuk menggunakan Topeng.');
      return;
    }
    pushUndoSnapshot();
    if (shape === 'none') {
      updateTargetMaskById(activeMaskTarget.kind, activeMaskTarget.id, undefined);
      setMaskAngleBadge(null);
      setMaskFeatherBadge(null);
      return;
    }
    const prev = activeMaskTarget.mask;
    const base = createDefaultLayarMask(shape);
    const merged: LayarMaskConfig =
      prev && prev.type !== 'none'
        ? {
            ...base,
            feather: prev.feather ?? 0,
            invert: Boolean(prev.invert),
          }
        : base;
    updateTargetMaskById(activeMaskTarget.kind, activeMaskTarget.id, merged);
  };

  const handleUpdateActiveMask = (patch: Partial<LayarMaskConfig>, captureUndo = false) => {
    if (!activeMaskTarget?.mask || activeMaskTarget.mask.type === 'none') return;
    if (captureUndo) pushUndoSnapshot();
    updateTargetMaskById(activeMaskTarget.kind, activeMaskTarget.id, {
      ...activeMaskTarget.mask,
      ...patch,
    });
  };

  const scheduleMaskCommit = useCallback(
    (targetKind: 'layer' | 'base', targetId: string, nextMask: LayarMaskConfig) => {
      maskPendingUpdateRef.current = { targetKind, targetId, mask: nextMask };
      if (maskRafRef.current !== null) return;
      maskRafRef.current = window.requestAnimationFrame(() => {
        maskRafRef.current = null;
        const pending = maskPendingUpdateRef.current;
        maskPendingUpdateRef.current = null;
        if (pending) {
          updateTargetMaskById(pending.targetKind, pending.targetId, pending.mask);
        }
      });
    },
    [updateTargetMaskById]
  );

  const flushMaskCommit = useCallback(() => {
    if (maskRafRef.current !== null) {
      window.cancelAnimationFrame(maskRafRef.current);
      maskRafRef.current = null;
    }
    const pending = maskPendingUpdateRef.current;
    maskPendingUpdateRef.current = null;
    if (pending) {
      updateTargetMaskById(pending.targetKind, pending.targetId, pending.mask);
    }
  }, [updateTargetMaskById]);

  const startMaskPinchFromPointers = (
    baseMask: LayarMaskConfig,
    targetKind: 'layer' | 'base',
    targetId: string,
    undoCaptured: boolean
  ) => {
    const pts = Array.from(maskPointersRef.current.values());
    if (pts.length < 2) return;
    const p1 = pts[0];
    const p2 = pts[1];
    const dist = Math.max(12, Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY));
    const midX = (p1.clientX + p2.clientX) * 0.5;
    const midY = (p1.clientY + p2.clientY) * 0.5;
    const angleDeg = (Math.atan2(p2.clientY - p1.clientY, p2.clientX - p1.clientX) * 180) / Math.PI;
    maskDragRef.current = {
      active: true,
      mode: 'pinch',
      startClientX: midX,
      startClientY: midY,
      startMask: { ...baseMask },
      latestMask: { ...baseMask },
      startAngleDeg: angleDeg,
      startDist: dist,
      startMidX: midX,
      startMidY: midY,
      targetKind,
      targetId,
      undoCaptured,
    };
    setMaskAngleBadge(formatMaskAngleDeg(baseMask.rotation));
    const avgScale =
      baseMask.type === 'mirror'
        ? baseMask.height
        : (baseMask.width + baseMask.height) * 0.5;
    setMaskScaleBadge(`${Math.round(avgScale * 100)}%`);
  };

  const handleMaskHandlePointerDown = (
    e: React.PointerEvent,
    mode: 'move' | 'rotate' | 'resize-right' | 'resize-bottom' | 'resize-corner' | 'feather'
  ) => {
    if (!activeMaskTarget?.mask || activeMaskTarget.mask.type === 'none') return;
    e.stopPropagation();
    e.preventDefault();
    const overlayEl = maskOverlayRef.current;
    if (!overlayEl) return;
    const rect = overlayEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    try {
      overlayEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture issues on older browsers
    }
    maskPointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });

    // If a second finger touches down while manipulating a handle, smoothly promote to pinch
    if (maskPointersRef.current.size >= 2) {
      const prevDrag = maskDragRef.current;
      const baseMask = prevDrag?.active ? prevDrag.latestMask : activeMaskTarget.mask;
      startMaskPinchFromPointers(
        baseMask,
        activeMaskTarget.kind,
        activeMaskTarget.id,
        Boolean(prevDrag?.undoCaptured)
      );
      return;
    }

    const cx = rect.left + activeMaskTarget.mask.x * rect.width;
    const cy = rect.top + activeMaskTarget.mask.y * rect.height;
    const startAngleDeg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    maskDragRef.current = {
      active: true,
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startMask: { ...activeMaskTarget.mask },
      latestMask: { ...activeMaskTarget.mask },
      startAngleDeg,
      startDist: 1,
      startMidX: e.clientX,
      startMidY: e.clientY,
      targetKind: activeMaskTarget.kind,
      targetId: activeMaskTarget.id,
      undoCaptured: false,
    };
    if (mode === 'rotate') {
      setMaskAngleBadge(formatMaskAngleDeg(activeMaskTarget.mask.rotation));
    } else if (mode === 'feather') {
      setMaskFeatherBadge(`${Math.round(activeMaskTarget.mask.feather)}%`);
    }
  };

  // Multi-touch handler on the entire Topeng overlay surface (pinch-to-zoom, 2-finger rotate & pan, 1-finger drag)
  const handleMaskOverlayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeMaskTarget?.mask || activeMaskTarget.mask.type === 'none') return;
    e.stopPropagation();
    e.preventDefault();
    const overlayEl = maskOverlayRef.current;
    if (!overlayEl) return;
    try {
      overlayEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    maskPointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });

    if (maskPointersRef.current.size >= 2) {
      const prevDrag = maskDragRef.current;
      const baseMask = prevDrag?.active ? prevDrag.latestMask : activeMaskTarget.mask;
      startMaskPinchFromPointers(
        baseMask,
        activeMaskTarget.kind,
        activeMaskTarget.id,
        Boolean(prevDrag?.undoCaptured)
      );
      return;
    }

    maskDragRef.current = {
      active: true,
      mode: 'move',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startMask: { ...activeMaskTarget.mask },
      latestMask: { ...activeMaskTarget.mask },
      startAngleDeg: 0,
      startDist: 1,
      startMidX: e.clientX,
      startMidY: e.clientY,
      targetKind: activeMaskTarget.kind,
      targetId: activeMaskTarget.id,
      undoCaptured: false,
    };
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (maskPointersRef.current.has(e.pointerId)) {
        maskPointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
      }
      const drag = maskDragRef.current;
      if (!drag || !drag.active) return;
      const overlayEl = maskOverlayRef.current;
      if (!overlayEl) return;
      const rect = overlayEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      if (!drag.undoCaptured) {
        drag.undoCaptured = true;
        pushUndoSnapshot();
      }

      // Two-finger pinch-to-zoom, rotate, and midpoint pan
      if (drag.mode === 'pinch' && maskPointersRef.current.size >= 2) {
        const pts = Array.from(maskPointersRef.current.values());
        const p1 = pts[0];
        const p2 = pts[1];
        const curDist = Math.max(12, Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY));
        const curMidX = (p1.clientX + p2.clientX) * 0.5;
        const curMidY = (p1.clientY + p2.clientY) * 0.5;
        const curAngleDeg =
          (Math.atan2(p2.clientY - p1.clientY, p2.clientX - p1.clientX) * 180) / Math.PI;

        const start = drag.startMask;
        const scaleFactor = curDist / Math.max(12, drag.startDist);
        const nx = Math.max(0.0, Math.min(1.0, start.x + (curMidX - drag.startMidX) / rect.width));
        const ny = Math.max(0.0, Math.min(1.0, start.y + (curMidY - drag.startMidY) / rect.height));

        let nextRot = start.rotation + (curAngleDeg - drag.startAngleDeg);
        nextRot = (((nextRot + 180) % 360) + 360) % 360 - 180;
        for (const snap of [-180, -90, 0, 90, 180]) {
          if (Math.abs(nextRot - snap) < 1.5) {
            nextRot = snap;
            break;
          }
        }

        // Size bounds: 10% (0.10) to 300% (3.0) of canvas size
        let nextW = start.width;
        let nextH = start.height;
        if (start.type === 'mirror') {
          nextH = Math.max(0.1, Math.min(3.0, start.height * scaleFactor));
        } else if (start.type !== 'split') {
          nextW = Math.max(0.1, Math.min(3.0, start.width * scaleFactor));
          nextH = Math.max(0.1, Math.min(3.0, start.height * scaleFactor));
        }

        const nextMask: LayarMaskConfig = {
          ...start,
          x: Number(nx.toFixed(4)),
          y: Number(ny.toFixed(4)),
          width: Number(nextW.toFixed(3)),
          height: Number(nextH.toFixed(3)),
          rotation: Number(nextRot.toFixed(1)),
        };
        drag.latestMask = nextMask;
        setMaskAngleBadge(formatMaskAngleDeg(nextRot));
        if (start.type !== 'split') {
          const avgScale = start.type === 'mirror' ? nextH : (nextW + nextH) * 0.5;
          setMaskScaleBadge(`${Math.round(avgScale * 100)}%`);
        } else {
          setMaskScaleBadge(null);
        }
        scheduleMaskCommit(drag.targetKind, drag.targetId, nextMask);
        return;
      }

      const start = drag.startMask;
      const dxPx = e.clientX - drag.startClientX;
      const dyPx = e.clientY - drag.startClientY;
      const rotRad = (start.rotation * Math.PI) / 180;
      const cos = Math.cos(-rotRad);
      const sin = Math.sin(-rotRad);
      const localDx = dxPx * cos - dyPx * sin;
      const localDy = dxPx * sin + dyPx * cos;
      const minRectDim = Math.max(40, Math.min(rect.width, rect.height));
      const isCircleLike = start.type === 'circle' || start.type === 'heart';

      let nextMask: LayarMaskConfig | null = null;
      if (drag.mode === 'move') {
        const nx = Math.max(0.0, Math.min(1.0, start.x + dxPx / rect.width));
        const ny = Math.max(0.0, Math.min(1.0, start.y + dyPx / rect.height));
        nextMask = { ...start, x: nx, y: ny };
      } else if (drag.mode === 'rotate') {
        const cx = rect.left + start.x * rect.width;
        const cy = rect.top + start.y * rect.height;
        const curAngleDeg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
        let nextRot = start.rotation + (curAngleDeg - drag.startAngleDeg);
        nextRot = (((nextRot + 180) % 360) + 360) % 360 - 180;
        for (const snap of [-180, -90, 0, 90, 180]) {
          if (Math.abs(nextRot - snap) < 2.2) {
            nextRot = snap;
            break;
          }
        }
        setMaskAngleBadge(formatMaskAngleDeg(nextRot));
        nextMask = { ...start, rotation: Number(nextRot.toFixed(1)) };
      } else if (drag.mode === 'resize-right') {
        const denom = isCircleLike ? minRectDim : rect.width;
        const nextW = Math.max(0.1, Math.min(3.0, start.width + (localDx * 2) / denom));
        setMaskScaleBadge(`${Math.round(nextW * 100)}%`);
        nextMask = { ...start, width: Number(nextW.toFixed(3)) };
      } else if (drag.mode === 'resize-bottom') {
        const denom = isCircleLike ? minRectDim : rect.height;
        const nextH = Math.max(0.1, Math.min(3.0, start.height + (localDy * 2) / denom));
        setMaskScaleBadge(`${Math.round(nextH * 100)}%`);
        nextMask = { ...start, height: Number(nextH.toFixed(3)) };
      } else if (drag.mode === 'resize-corner') {
        const denomW = isCircleLike ? minRectDim : rect.width;
        const denomH = isCircleLike ? minRectDim : rect.height;
        const nextW = Math.max(0.1, Math.min(3.0, start.width + (localDx * 2) / denomW));
        const nextH = Math.max(0.1, Math.min(3.0, start.height + (localDy * 2) / denomH));
        setMaskScaleBadge(`${Math.round(((nextW + nextH) * 0.5) * 100)}%`);
        nextMask = {
          ...start,
          width: Number(nextW.toFixed(3)),
          height: Number(nextH.toFixed(3)),
        };
      } else if (drag.mode === 'feather') {
        const nextFeather = Math.max(0, Math.min(100, start.feather + (localDy / 85) * 100));
        setMaskFeatherBadge(`${Math.round(nextFeather)}%`);
        nextMask = { ...start, feather: Math.round(nextFeather) };
      }

      if (nextMask) {
        drag.latestMask = nextMask;
        scheduleMaskCommit(drag.targetKind, drag.targetId, nextMask);
      }
    };

    const onUp = (e: PointerEvent) => {
      maskPointersRef.current.delete(e.pointerId);
      const drag = maskDragRef.current;
      if (!drag || !drag.active) return;

      // Flush final queued rAF mask state cleanly
      flushMaskCommit();

      // If transitioning from 2-finger pinch down to 1 remaining finger, seamlessly continue as 1-finger move
      if (drag.mode === 'pinch' && maskPointersRef.current.size === 1) {
        const remaining = Array.from(maskPointersRef.current.values())[0];
        maskDragRef.current = {
          active: true,
          mode: 'move',
          startClientX: remaining.clientX,
          startClientY: remaining.clientY,
          startMask: { ...drag.latestMask },
          latestMask: { ...drag.latestMask },
          startAngleDeg: 0,
          startDist: 1,
          startMidX: remaining.clientX,
          startMidY: remaining.clientY,
          targetKind: drag.targetKind,
          targetId: drag.targetId,
          undoCaptured: drag.undoCaptured,
        };
        setMaskAngleBadge(null);
        setMaskScaleBadge(null);
        return;
      }

      if (maskPointersRef.current.size === 0) {
        maskDragRef.current = null;
        setMaskAngleBadge(null);
        setMaskFeatherBadge(null);
        setMaskScaleBadge(null);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (maskRafRef.current !== null) {
        window.cancelAnimationFrame(maskRafRef.current);
        maskRafRef.current = null;
      }
    };
  }, [flushMaskCommit, pushUndoSnapshot, scheduleMaskCommit]);

  // Update Hijau (Green Screen) configuration cleanly with optional Undo history snapshot
  const handleUpdateHijauConfig = useCallback(
    (patch: Partial<LayarHijauConfig>, recordUndo = false) => {
      if (recordUndo) {
        pushUndoSnapshot();
      }
      setHijauConfig((prev) => {
        const next = { ...prev, ...patch };
        hijauConfigRef.current = next;
        return next;
      });
    },
    [pushUndoSnapshot]
  );

  // Completely delete/disable Chroma Key (both global hijauConfig and any per-clip chromaKey/pro-chroma-key) with Undo support
  const handleResetChromaKey = useCallback(() => {
    pushUndoSnapshot();
    const resetCfg = { ...DEFAULT_HIJAU_CONFIG };
    setHijauConfig(resetCfg);
    hijauConfigRef.current = resetCfg;
    hijauBgImageRef.current = null;
    if (hijauBgVideoRef.current) {
      try {
        hijauBgVideoRef.current.pause();
        hijauBgVideoRef.current.src = '';
      } catch {
        // ignore
      }
      hijauBgVideoRef.current = null;
    }
    setLayers((prev) =>
      prev.map((l) =>
        l.visualEffect === 'pro-chroma-key' || l.chromaKey?.enabled
          ? {
              ...l,
              visualEffect: l.visualEffect === 'pro-chroma-key' ? 'none' : l.visualEffect,
              chromaKey: undefined,
            }
          : l
      )
    );
    setBaseClips((prev) =>
      prev.map((b) =>
        b.visualEffect === 'pro-chroma-key' || b.chromaKey?.enabled
          ? {
              ...b,
              visualEffect: b.visualEffect === 'pro-chroma-key' ? 'none' : b.visualEffect,
              chromaKey: undefined,
            }
          : b
      )
    );
    showToast('Chroma Key dipadam (boleh diundur dengan Undo).');
  }, [pushUndoSnapshot, showToast]);

  const handleUpdateClipChromaKey = useCallback(
    (patch: Partial<LayarChromaKeyConfig>, recordUndo = false) => {
      if (recordUndo) pushUndoSnapshot();
      const targetLayer = selectedLayer;
      const targetBase = selectedBaseClip || baseClips[0] || null;
      if (targetLayer) {
        setLayers((prev) =>
          prev.map((l) => {
            if (l.id !== targetLayer.id) return l;
            const cur = l.chromaKey || DEFAULT_CHROMA_KEY_CONFIG;
            return { ...l, chromaKey: { ...cur, ...patch, enabled: patch.enabled ?? true } };
          })
        );
        return;
      }
      if (targetBase) {
        setBaseClips((prev) =>
          prev.map((b) => {
            if (b.id !== targetBase.id) return b;
            const cur = b.chromaKey || DEFAULT_CHROMA_KEY_CONFIG;
            return { ...b, chromaKey: { ...cur, ...patch, enabled: patch.enabled ?? true } };
          })
        );
      }
    },
    [selectedLayer, selectedBaseClip, baseClips, pushUndoSnapshot]
  );

  const handleUpdateClipSpeedRampPreset = useCallback(
    (preset: LayarSpeedRampPreset) => {
      pushUndoSnapshot();
      const targetLayer = selectedLayer;
      const targetBase = selectedBaseClip || baseClips[0] || null;
      if (targetLayer) {
        updateSelectedLayer({ speedRampPreset: preset });
        showToast(`Speed Ramp ditukar kepada "${preset}".`);
        return;
      }
      if (targetBase) {
        setBaseClips((prev) =>
          prev.map((b) => (b.id === targetBase.id ? { ...b, speedRampPreset: preset } : b))
        );
        showToast(`Speed Ramp ditukar kepada "${preset}".`);
      }
    },
    [selectedLayer, selectedBaseClip, baseClips, pushUndoSnapshot, showToast]
  );

  const handleHijauImageFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      const check = validatePejabatFileForContext(file, 'image');
      if (!check.valid) {
        showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
      const blobKey = `layar-hijau-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      void saveLayarMediaBlob(blobKey, file, {
        name: file.name,
        mimeType: file.type || 'image/png',
      });
      const url = registerLayarMediaObjectUrl(blobKey, file);
      const img = new Image();
      img.onload = () => {
        hijauBgImageRef.current = img;
        handleUpdateHijauConfig(
          {
            enabled: true,
            bgMode: 'image',
            bgMediaUrl: url,
            bgMediaBlobKey: blobKey,
            bgMediaName: file.name,
          },
          true
        );
        showToast(`Latar Image "${file.name}" dilapiskan di bawah Skrin Hijau.`);
      };
      img.src = url;
    },
    [handleUpdateHijauConfig, showToast]
  );

  const handleHijauMovieFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      const check = validatePejabatFileForContext(file, 'layarVideo');
      if (!check.valid) {
        showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
      const blobKey = `layar-hijau-vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      void saveLayarMediaBlob(blobKey, file, {
        name: file.name,
        mimeType: file.type || 'video/mp4',
      });
      const url = registerLayarMediaObjectUrl(blobKey, file);
      if (hijauBgVideoRef.current) {
        try {
          hijauBgVideoRef.current.pause();
          hijauBgVideoRef.current.src = '';
        } catch {
          // ignore
        }
      }
      const vid = document.createElement('video');
      vid.src = url;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.onloadeddata = () => {
        hijauBgVideoRef.current = vid;
        handleUpdateHijauConfig(
          {
            enabled: true,
            bgMode: 'movie',
            bgMediaUrl: url,
            bgMediaBlobKey: blobKey,
            bgMediaName: file.name,
          },
          true
        );
        showToast(`Latar Movie "${file.name}" dilapiskan di bawah Skrin Hijau.`);
      };
      vid.load();
    },
    [handleUpdateHijauConfig, showToast]
  );

  // Apply or toggle Visual Aesthetic / Pro / Sains Effect directly to the timeline clip
  const handleSelectVisualEffect = (effectId: LayarVisualEffectId) => {
    const meta =
      LAYAR_VISUAL_EFFECT_PRESETS.find((e) => e.id === effectId) ||
      ALL_EXTENDED_EFFECTS.find((e) => e.id === effectId);

    const targetLayer = selectedLayer;
    const targetBase = selectedBaseClip || baseClips[0] || null;

    if (targetLayer) {
      pushUndoSnapshot();
      const prevEff = targetLayer.visualEffect;
      const nextEff = prevEff === effectId ? 'none' : effectId;
      updateSelectedLayer({
        visualEffect: nextEff,
        ...(effectId === 'pro-reverse-motion'
          ? { reversed: nextEff === 'pro-reverse-motion' }
          : {}),
        ...(nextEff === 'pro-chroma-key'
          ? { chromaKey: targetLayer.chromaKey || { ...DEFAULT_CHROMA_KEY_CONFIG } }
          : prevEff === 'pro-chroma-key' || nextEff === 'none'
          ? { chromaKey: undefined }
          : {}),
        ...(nextEff === 'pro-speed-ramp' && !targetLayer.speedRampPreset
          ? { speedRampPreset: 'montage' as LayarSpeedRampPreset }
          : {}),
      });
      showToast(
        nextEff === 'none'
          ? `Kesan dimatikan pada "${targetLayer.name}".`
          : `Kesan "${meta?.label || effectId}" diterapkan pada "${targetLayer.name}".`
      );
      return;
    }

    if (targetBase) {
      pushUndoSnapshot();
      const prevEff = targetBase.visualEffect;
      const nextEff = prevEff === effectId ? 'none' : effectId;
      setBaseClips((prev) =>
        prev.map((b) =>
          b.id === targetBase.id
            ? {
                ...b,
                visualEffect: nextEff,
                ...(effectId === 'pro-reverse-motion'
                  ? { reversed: nextEff === 'pro-reverse-motion' }
                  : {}),
                ...(nextEff === 'pro-chroma-key'
                  ? { chromaKey: b.chromaKey || { ...DEFAULT_CHROMA_KEY_CONFIG } }
                  : prevEff === 'pro-chroma-key' || nextEff === 'none'
                  ? { chromaKey: undefined }
                  : {}),
                ...(nextEff === 'pro-speed-ramp' && !b.speedRampPreset
                  ? { speedRampPreset: 'montage' as LayarSpeedRampPreset }
                  : {}),
              }
            : b
        )
      );
      showToast(
        nextEff === 'none'
          ? 'Kesan dimatikan pada Video Utama.'
          : `Kesan "${meta?.label || effectId}" diterapkan terus pada garis masa.`
      );
      return;
    }

    showToast('Tambah atau pilih klip video pada garis masa dahulu.');
  };

  // Per-clip Speed ("Laju") handler acting on the selected audio, video, or layer clip
  const getActiveClipSpeed = (): number => {
    if (parseAudioTrackSlot(selectedTimelineTrack) !== null) {
      return selectedAudioClip?.speed ?? playbackSpeed;
    }
    if (selectedLayer) {
      return selectedLayer.speed ?? playbackSpeed;
    }
    if (selectedBaseClip) {
      return selectedBaseClip.speed ?? playbackSpeed;
    }
    return playbackSpeed;
  };

  const handleSelectedClipSpeedChange = async (nextSpd: number) => {
    const clamped = Math.max(0.25, Math.min(8, Number(nextSpd.toFixed(2))));
    pushUndoSnapshot();
    const speedAudioSlot = parseAudioTrackSlot(selectedTimelineTrack);
    if (speedAudioSlot !== null) {
      const slotIdx: LayarAudioSlotIndex = speedAudioSlot;
      setAudioTracks((prev) =>
        prev.map((tr) =>
          (selectedAudioClip && tr.id === selectedAudioClip.id) || tr.slotIndex === slotIdx
            ? { ...tr, speed: clamped }
            : tr
        )
      );
      if (isPlaying) {
        await startAudioEngineAt(playheadRef.current, playbackSpeed);
      }
      showToast(`Kelajuan ${formatAudioFullLabel(slotIdx)} ditetapkan kepada ${clamped}x.`);
      return;
    }
    if (selectedLayer) {
      updateSelectedLayer({ speed: clamped });
      showToast(`Kelajuan "${selectedLayer.name}" ditetapkan kepada ${clamped}x.`);
      return;
    }
    if (selectedBaseClip) {
      setBaseClips((prev) =>
        prev.map((b) => (b.id === selectedBaseClip.id ? { ...b, speed: clamped } : b))
      );
      showToast(`Kelajuan "${selectedBaseClip.name}" ditetapkan kepada ${clamped}x.`);
      return;
    }
    await handleSpeedChange(clamped);
  };

  // Per-clip Color Adjustments ("Laras") acting on the selected video or layer clip
  const getActiveClipAdjustments = (): LayarColorAdjustments => {
    if (selectedLayer?.adjustments) return selectedLayer.adjustments;
    if (selectedBaseClip?.adjustments) return selectedBaseClip.adjustments;
    return adjustments;
  };

  const updateActiveClipAdjustments = (patch: Partial<LayarColorAdjustments>) => {
    if (selectedLayer) {
      const cur = selectedLayer.adjustments || adjustments;
      updateSelectedLayer({ adjustments: { ...cur, ...patch } });
      return;
    }
    if (selectedBaseClip) {
      const cur = selectedBaseClip.adjustments || adjustments;
      setBaseClips((prev) =>
        prev.map((b) =>
          b.id === selectedBaseClip.id ? { ...b, adjustments: { ...cur, ...patch } } : b
        )
      );
      return;
    }
    setAdjustments((p) => ({ ...p, ...patch }));
  };

  // Per-clip Noise Reduction ("Bising") acting on the selected audio or video clip
  // Prioritizes actual audio-bearing clips (audio track, video layer, or base video clip)
  // so selecting a silent text/image sticker overlay does not mask the active video/audio track.
  const resolveNoiseReductionTarget = ():
    | { kind: 'audio'; id: string; slotIndex: LayarAudioSlotIndex; name: string; noiseReduction: number }
    | { kind: 'layer'; id: string; slotIndex: number; name: string; noiseReduction: number }
    | { kind: 'base'; id: string; name: string; noiseReduction: number }
    | null => {
    const nrAudioSlot = parseAudioTrackSlot(selectedTimelineTrack);
    if (nrAudioSlot !== null && selectedAudioClip) {
      return {
        kind: 'audio',
        id: selectedAudioClip.id,
        slotIndex: nrAudioSlot,
        name: selectedAudioClip.name || 'Audio',
        noiseReduction: selectedAudioClip.noiseReduction ?? 0,
      };
    }
    if (selectedLayer && selectedLayer.mediaType === 'video') {
      return {
        kind: 'layer',
        id: selectedLayer.id,
        slotIndex: selectedLayer.slotIndex,
        name: selectedLayer.name || formatLayerSlotLabel(selectedLayer.slotIndex),
        noiseReduction: selectedLayer.noiseReduction ?? 0,
      };
    }
    if (selectedBaseClip && selectedBaseClip.mediaType === 'video') {
      return {
        kind: 'base',
        id: selectedBaseClip.id,
        name: selectedBaseClip.name || 'Video Utama',
        noiseReduction: selectedBaseClip.noiseReduction ?? 0,
      };
    }
    if (selectedAudioClip) {
      return {
        kind: 'audio',
        id: selectedAudioClip.id,
        slotIndex: selectedAudioClip.slotIndex,
        name: selectedAudioClip.name || 'Audio',
        noiseReduction: selectedAudioClip.noiseReduction ?? 0,
      };
    }
    if (selectedLayer) {
      return {
        kind: 'layer',
        id: selectedLayer.id,
        slotIndex: selectedLayer.slotIndex,
        name: selectedLayer.name || formatLayerSlotLabel(selectedLayer.slotIndex),
        noiseReduction: selectedLayer.noiseReduction ?? 0,
      };
    }
    if (selectedBaseClip) {
      return {
        kind: 'base',
        id: selectedBaseClip.id,
        name: selectedBaseClip.name || 'Klip Utama',
        noiseReduction: selectedBaseClip.noiseReduction ?? 0,
      };
    }
    return null;
  };

  const getActiveClipNoiseReduction = (): number => {
    return resolveNoiseReductionTarget()?.noiseReduction ?? 0;
  };

  const handleUpdateNoiseReduction = async (nrVal: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nrVal)));
    const target = resolveNoiseReductionTarget();
    if (!target) return;

    if (target.kind === 'audio') {
      const nextTracks = audioTracksRef.current.map((tr) =>
        tr.id === target.id || tr.slotIndex === target.slotIndex
          ? { ...tr, noiseReduction: clamped }
          : tr
      );
      audioTracksRef.current = nextTracks;
      setAudioTracks(nextTracks);

      // Dynamically update live Web Audio filter + gate nodes in place (zero glitch/restart)
      if (isPlayingRef.current) {
        let updatedLive = false;
        activeAudioNodesRef.current.forEach((node) => {
          const matched = nextTracks.find((t) => t.id === node.trackId);
          if (matched && (matched.id === target.id || matched.slotIndex === target.slotIndex)) {
            node.nrChain.updateIntensity(clamped);
            updatedLive = true;
          }
        });
        if (!updatedLive) {
          await startAudioEngineAt(playheadRef.current, speedRef.current);
        }
      }
      return;
    }

    if (target.kind === 'layer') {
      const nextLayers = layersRef.current.map((l) =>
        l.id === target.id ? { ...l, noiseReduction: clamped } : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);

      // Immediately route/update live video clip Web Audio noise-reduction pipeline
      const vid = videoCacheRef.current.get(target.id);
      if (vid) {
        if (clamped > 0) {
          try {
            await ensureAudioContext();
          } catch {
            // ignore
          }
        }
        const cfg = trackAudioMapRef.current[`slot-${target.slotIndex}`] ?? {
          volume: 0.85,
          muted: false,
        };
        const isMutedNow = cfg.muted || !isPlayingRef.current;
        const routed = syncLiveVideoAudioPipeline(vid, clamped, cfg.volume, isMutedNow);
        if (routed) {
          vid.volume = isMutedNow ? 0 : 1;
          vid.muted = isMutedNow;
        }
      }
      return;
    }

    if (target.kind === 'base') {
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === target.id ? { ...b, noiseReduction: clamped } : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);

      // Immediately route/update live base video Web Audio noise-reduction pipeline
      const vid = videoCacheRef.current.get(target.id);
      if (vid) {
        if (clamped > 0) {
          try {
            await ensureAudioContext();
          } catch {
            // ignore
          }
        }
        const cfg = trackAudioMapRef.current['base'] ?? {
          volume: 0.9,
          muted: false,
        };
        const isMutedNow = cfg.muted || !isPlayingRef.current;
        const routed = syncLiveVideoAudioPipeline(vid, clamped, cfg.volume, isMutedNow);
        if (routed) {
          vid.volume = isMutedNow ? 0 : 1;
          vid.muted = isMutedNow;
        }
      }
    }
  };

  // Volume Boost ("Kuatkan" 100%..300% with Web Audio GainNode + DynamicsCompressorNode limiter)
  const resolveVolumeBoostTarget = () => {
    const audioSlot = parseAudioTrackSlot(selectedTimelineTrack);
    if (audioSlot !== null) {
      const tr =
        audioTracksRef.current.find(
          (a) => a.id === selectedAudioClipId && a.slotIndex === audioSlot
        ) || audioTracksRef.current.find((a) => a.slotIndex === audioSlot);
      if (tr) {
        return {
          kind: 'audio' as const,
          id: tr.id,
          slotIndex: tr.slotIndex,
          name: tr.name || formatAudioFullLabel(audioSlot),
          boostPct: tr.volumeBoostPct ?? 100,
        };
      }
    }
    if (selectedLayer && selectedLayer.mediaType === 'video') {
      return {
        kind: 'layer' as const,
        id: selectedLayer.id,
        slotIndex: selectedLayer.slotIndex,
        name: selectedLayer.name || formatLayerFullLabel(selectedLayer.slotIndex),
        boostPct: selectedLayer.volumeBoostPct ?? 100,
      };
    }
    const targetBase = selectedBaseClip || baseClips[0];
    if (targetBase && targetBase.mediaType === 'video') {
      return {
        kind: 'base' as const,
        id: targetBase.id,
        name: targetBase.name || 'Vid Utama',
        boostPct: targetBase.volumeBoostPct ?? 100,
      };
    }
    if (audioTracksRef.current[0]) {
      const firstAud = audioTracksRef.current[0];
      return {
        kind: 'audio' as const,
        id: firstAud.id,
        slotIndex: firstAud.slotIndex,
        name: firstAud.name || 'Audio',
        boostPct: firstAud.volumeBoostPct ?? 100,
      };
    }
    return null;
  };

  const getActiveClipVolumeBoostPct = (): number => {
    return resolveVolumeBoostTarget()?.boostPct ?? 100;
  };

  const handleUpdateVolumeBoost = async (boostVal: number) => {
    const clamped = Math.max(100, Math.min(300, Math.round(boostVal)));
    const target = resolveVolumeBoostTarget();
    if (!target) {
      showToast('Pilih klip audio atau video terlebih dahulu untuk Kuatkan.');
      return;
    }

    if (target.kind === 'audio') {
      const nextTracks = audioTracksRef.current.map((tr) =>
        tr.id === target.id || tr.slotIndex === target.slotIndex
          ? { ...tr, volumeBoostPct: clamped }
          : tr
      );
      audioTracksRef.current = nextTracks;
      setAudioTracks(nextTracks);

      if (isPlayingRef.current) {
        activeAudioNodesRef.current.forEach((node) => {
          const matched = nextTracks.find((t) => t.id === node.trackId);
          if (matched && (matched.id === target.id || matched.slotIndex === target.slotIndex)) {
            const boostMult = clamped / 100;
            node.gain.gain.value = matched.muted
              ? 0
              : Math.max(0, Math.min(3, matched.volume * boostMult));
          }
        });
      }
      return;
    }

    if (target.kind === 'layer') {
      const nextLayers = layersRef.current.map((l) =>
        l.id === target.id ? { ...l, volumeBoostPct: clamped } : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);

      const vid = videoCacheRef.current.get(target.id);
      if (vid) {
        try {
          if (clamped > 100) await ensureAudioContext();
        } catch {
          // ignore
        }
        const cfg = trackAudioMapRef.current[`slot-${target.slotIndex}`] ?? {
          volume: 0.85,
          muted: false,
        };
        const isMutedNow = cfg.muted || !isPlayingRef.current;
        const nrPct =
          nextLayers.find((l) => l.id === target.id)?.noiseReduction ?? 0;
        const boostedVol = Math.max(0, Math.min(3, cfg.volume * (clamped / 100)));
        const routed = syncLiveVideoAudioPipeline(vid, nrPct, boostedVol, isMutedNow);
        if (routed) {
          vid.volume = isMutedNow ? 0 : 1;
          vid.muted = isMutedNow;
        }
      }
      return;
    }

    if (target.kind === 'base') {
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === target.id ? { ...b, volumeBoostPct: clamped } : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);

      const vid = videoCacheRef.current.get(target.id);
      if (vid) {
        try {
          if (clamped > 100) await ensureAudioContext();
        } catch {
          // ignore
        }
        const cfg = trackAudioMapRef.current['base'] ?? {
          volume: 0.9,
          muted: false,
        };
        const isMutedNow = cfg.muted || !isPlayingRef.current;
        const nrPct =
          nextBase.find((b) => b.id === target.id)?.noiseReduction ?? 0;
        const boostedVol = Math.max(0, Math.min(3, cfg.volume * (clamped / 100)));
        const routed = syncLiveVideoAudioPipeline(vid, nrPct, boostedVol, isMutedNow);
        if (routed) {
          vid.volume = isMutedNow ? 0 : 1;
          vid.muted = isMutedNow;
        }
      }
    }
  };

  // Button "Undur" (Reverse playback from end of clip to start of clip)
  const handleToggleReverseSelectedClip = () => {
    if (selectedLayer) {
      if (selectedLayer.mediaType !== 'video') {
        showToast('Mod Undur hanya tersedia untuk klip video.');
        return;
      }
      pushUndoSnapshot();
      const nextRev = !selectedLayer.reversed;
      const nextLayers = layersRef.current.map((l) =>
        l.id === selectedLayer.id ? { ...l, reversed: nextRev } : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);
      if (!nextRev) {
        reverseCacheRef.current?.clearClip(selectedLayer.id);
      }
      renderCanvasFrame(playheadRef.current, true);
      showToast(
        nextRev
          ? `Mod Undur (Reverse) Aktif: "${selectedLayer.name}" dimainkan secara songsang dari akhir ke permulaan!`
          : `Mod Undur dimatikan: "${selectedLayer.name}" dimainkan secara normal.`
      );
      return;
    }
    if (selectedBaseClip) {
      if (selectedBaseClip.mediaType !== 'video') {
        showToast('Mod Undur hanya tersedia untuk klip video.');
        return;
      }
      pushUndoSnapshot();
      const nextRev = !selectedBaseClip.reversed;
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === selectedBaseClip.id ? { ...b, reversed: nextRev } : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);
      if (!nextRev) {
        reverseCacheRef.current?.clearClip(selectedBaseClip.id);
      }
      renderCanvasFrame(playheadRef.current, true);
      showToast(
        nextRev
          ? `Mod Undur (Reverse) Aktif: "${selectedBaseClip.name}" dimainkan secara songsang dari akhir ke permulaan!`
          : `Mod Undur dimatikan: "${selectedBaseClip.name}" dimainkan secara normal.`
      );
      return;
    }
    showToast('Pilih klip video pada garis masa untuk dimainkan secara songsang (Undur).');
  };

  // Smart Background Removal (supports both static images and real-time video keying)
  const handleRemoveBackground = async () => {
    if (!selectedLayer) {
      showToast('Pilih satu lapisan foto atau video dahulu.');
      return;
    }
    if (selectedLayer.mediaType === 'video') {
      pushUndoSnapshot();
      updateSelectedLayer({ bgRemoved: true });
      showToast(`Buang Latar Pintar masa-nyata diaktifkan untuk video "${selectedLayer.name}".`);
      return;
    }
    setIsProcessingBg(true);
    try {
      pushUndoSnapshot();
      const processedUrl = await removeBackgroundSmart(
        selectedLayer.originalSrc,
        selectedLayer.bgThreshold
      );
      updateSelectedLayer({ src: processedUrl, bgRemoved: true });
      showToast(`Latar belakang dibuang untuk "${selectedLayer.name}".`);
    } catch {
      showToast('Gagal memproses pembuangan latar.');
    } finally {
      setIsProcessingBg(false);
    }
  };

  const handleRestoreOriginalImage = () => {
    if (!selectedLayer) return;
    pushUndoSnapshot();
    updateSelectedLayer({ src: selectedLayer.originalSrc, bgRemoved: false });
    showToast('Latar belakang asal dipulihkan.');
  };

  // Extract a clean PNG snapshot for any Layar layer (photo, slide, sticker, text, or current video frame)
  const extractLayerSnapshotDataUrl = (
    layer: LayarSlottedLayer
  ): string | null => {
    if (layer.mediaType !== 'video' && layer.src) {
      return layer.src;
    }
    const resolved = getLayerDrawableSource(layer, playhead);
    if (resolved && resolved.sourceW > 0 && resolved.sourceH > 0) {
      try {
        const snap = document.createElement('canvas');
        snap.width = resolved.sourceW;
        snap.height = resolved.sourceH;
        const sCtx = snap.getContext('2d');
        if (sCtx) {
          sCtx.drawImage(resolved.drawable, 0, 0, snap.width, snap.height);
          return snap.toDataURL('image/png');
        }
      } catch {
        // Fallback below
      }
    }
    return layer.thumbnailSrc || layer.src || null;
  };

  const openLayarCutOutStudio = (explicitLayer?: LayarSlottedLayer | null) => {
    const getLayerKindLabel = (layer: LayarSlottedLayer) => {
      const slotLbl = formatLayerSlotLabel(layer.slotIndex);
      const kindLbl =
        layer.mediaType === 'video'
          ? 'Video'
          : layer.layerKind === 'text'
          ? 'Teks'
          : layer.layerKind === 'sticker'
          ? 'Pelekat'
          : 'Imej';
      return `Lapisan ${slotLbl} (${kindLbl})`;
    };

    // 1. Explicit overlay layer passed in OR explicitly selected on L01–L10 (including Text if explicitly selected!)
    const explicitOverlay =
      explicitLayer ||
      (selectedTimelineTrack.startsWith('slot-') && selectedLayer ? selectedLayer : null);

    if (explicitOverlay) {
      // Load originalSrc for static images/stickers with existing cutout so Pulih restores cleanly
      const snapUrl =
        explicitOverlay.mediaType !== 'video' && explicitOverlay.cutout && explicitOverlay.originalSrc
          ? explicitOverlay.originalSrc
          : extractLayerSnapshotDataUrl(explicitOverlay);
      if (snapUrl) {
        setSelectedLayerId(explicitOverlay.id);
        setLayarCutOutState({
          targetKind: 'layer',
          targetId: explicitOverlay.id,
          targetLabel: getLayerKindLabel(explicitOverlay),
          sourceDataUrl: snapUrl,
          isVideo: explicitOverlay.mediaType === 'video',
          initialMaskDataUrl: explicitOverlay.cutout?.maskDataUrl,
        });
        return;
      }
    }

    // 2. Vid explicitly selected OR auto-target active Vid clip under playhead
    const activeBase =
      (selectedTimelineTrack === 'base' && selectedBaseClipId
        ? baseClips.find((b) => b.id === selectedBaseClipId)
        : null) ||
      baseClips.find((b) => playhead >= b.startTime && playhead <= b.endTime && b.src) ||
      baseClips.find((b) => b.src) ||
      baseClips[0] ||
      null;

    if (activeBase && activeBase.src) {
      const baseVid = videoCacheRef.current.get(activeBase.id);
      let baseSnap: string | null = null;
      if (activeBase.mediaType !== 'video') {
        baseSnap = activeBase.src;
      } else if (baseVid) {
        const buf = getBufferedVideoCanvas(activeBase.id, baseVid, activeBase);
        if (buf && buf.width > 0 && buf.height > 0) {
          try {
            baseSnap = buf.toDataURL('image/png');
          } catch {
            baseSnap = null;
          }
        }
        if (!baseSnap && baseVid.readyState >= 2 && baseVid.videoWidth > 0 && baseVid.videoHeight > 0) {
          try {
            const snap = document.createElement('canvas');
            snap.width = baseVid.videoWidth;
            snap.height = baseVid.videoHeight;
            const sCtx = snap.getContext('2d');
            if (sCtx) {
              sCtx.drawImage(baseVid, 0, 0, snap.width, snap.height);
              baseSnap = snap.toDataURL('image/png');
            }
          } catch {
            baseSnap = null;
          }
        }
      }
      if (!baseSnap) baseSnap = activeBase.thumbnailSrc || activeBase.src;

      if (baseSnap) {
        setLayarCutOutState({
          targetKind: 'base',
          targetId: activeBase.id,
          targetLabel:
            activeBase.mediaType === 'video'
              ? 'Video Utama (Vid)'
              : 'Latar Utama (Vid)',
          sourceDataUrl: baseSnap,
          isVideo: activeBase.mediaType === 'video',
          initialMaskDataUrl: activeBase.cutout?.maskDataUrl,
        });
        return;
      }
    }

    // 3. Fallback: topmost visible non-text overlay layer under playhead (never hijack to text unless selected)
    const fallbackLayer =
      [...layers]
        .reverse()
        .find(
          (l) =>
            l.visible &&
            l.layerKind !== 'text' &&
            playhead >= l.startTime &&
            playhead <= l.endTime
        ) ||
      [...layers].reverse().find((l) => l.visible && l.layerKind !== 'text') ||
      null;

    if (fallbackLayer) {
      const snapUrl =
        fallbackLayer.mediaType !== 'video' && fallbackLayer.cutout && fallbackLayer.originalSrc
          ? fallbackLayer.originalSrc
          : extractLayerSnapshotDataUrl(fallbackLayer);
      if (snapUrl) {
        setSelectedLayerId(fallbackLayer.id);
        setLayarCutOutState({
          targetKind: 'layer',
          targetId: fallbackLayer.id,
          targetLabel: getLayerKindLabel(fallbackLayer),
          sourceDataUrl: snapUrl,
          isVideo: fallbackLayer.mediaType === 'video',
          initialMaskDataUrl: fallbackLayer.cutout?.maskDataUrl,
        });
        return;
      }
    }

    showToast('Sila muat naik foto atau pilih lapisan untuk Cut Out.');
  };

  const handleApplyLayarCutOut = (result: PejabatCutOutResult) => {
    if (!layarCutOutState) return;
    pushUndoSnapshot();

    const cutoutObj = result.maskDataUrl
      ? {
          maskDataUrl: result.maskDataUrl,
          dataUrl: layarCutOutState.isVideo ? undefined : result.dataUrl,
          width: result.originalWidth,
          height: result.originalHeight,
        }
      : undefined;

    if (layarCutOutState.targetKind === 'layer') {
      setLayers((prev) =>
        prev.map((l) => {
          if (l.id !== layarCutOutState.targetId) return l;
          if (layarCutOutState.isVideo && cutoutObj) {
            // Keep video live with real-time alpha mask compositing!
            return {
              ...l,
              cutout: cutoutObj,
              bgRemoved: true,
            };
          }
          return {
            ...l,
            src: result.dataUrl,
            bgRemoved: true,
            cutout: cutoutObj,
          };
        })
      );
      setLayarCutOutState(null);
      showToast(
        `Cut Out diterapkan pada ${layarCutOutState.targetLabel} (${result.width} × ${result.height} px).`
      );
      return;
    }

    // Vid base clip: preserve video stream when isVideo is true, apply live alpha mask!
    setBaseClips((prev) =>
      prev.map((b) => {
        if (b.id !== layarCutOutState.targetId) return b;
        if (layarCutOutState.isVideo && cutoutObj) {
          return {
            ...b,
            cutout: cutoutObj,
          };
        }
        return {
          ...b,
          src: result.dataUrl,
          mediaType: 'image',
          cutout: cutoutObj,
        };
      })
    );
    setLayarCutOutState(null);
    showToast(
      `Cut Out diterapkan pada ${layarCutOutState.targetLabel} (${result.width} × ${result.height} px).`
    );
  };

  const extractBaseClipSnapshotDataUrl = (clip: LayarBaseClip): string | null => {
    if (clip.mediaType !== 'video' && clip.src) {
      return clip.src;
    }
    const baseVid = videoCacheRef.current.get(clip.id);
    if (baseVid) {
      const buf = getBufferedVideoCanvas(clip.id, baseVid, clip);
      if (buf && buf.width > 0 && buf.height > 0) {
        try {
          return buf.toDataURL('image/png');
        } catch {
          // fallback below
        }
      }
      if (baseVid.readyState >= 2 && baseVid.videoWidth > 0 && baseVid.videoHeight > 0) {
        try {
          const snap = document.createElement('canvas');
          snap.width = baseVid.videoWidth;
          snap.height = baseVid.videoHeight;
          const sCtx = snap.getContext('2d');
          if (sCtx) {
            sCtx.drawImage(baseVid, 0, 0, snap.width, snap.height);
            return snap.toDataURL('image/png');
          }
        } catch {
          // fallback below
        }
      }
    }
    return clip.thumbnailSrc || clip.src || null;
  };

  const openLayarCropStudio = (explicitLayer?: LayarSlottedLayer | null) => {
    // 1. Explicit overlay layer passed in or currently selected on L01–L10
    const explicitOverlay =
      explicitLayer ||
      (selectedTimelineTrack.startsWith('slot-') && selectedLayer ? selectedLayer : null);

    if (explicitOverlay) {
      const snapUrl = extractLayerSnapshotDataUrl(explicitOverlay);
      if (snapUrl) {
        const slotLbl = formatLayerSlotLabel(explicitOverlay.slotIndex);
        const kindLbl =
          explicitOverlay.mediaType === 'video'
            ? 'Video'
            : explicitOverlay.layerKind === 'text'
            ? 'Teks'
            : explicitOverlay.layerKind === 'sticker'
            ? 'Pelekat'
            : 'Imej';
        setSelectedLayerId(explicitOverlay.id);
        setIsCropMode(false);
        setLayarCropState({
          targetKind: 'layer',
          targetId: explicitOverlay.id,
          targetLabel: `Lapisan ${slotLbl} (${kindLbl})`,
          sourceDataUrl: snapUrl,
          isVideo: explicitOverlay.mediaType === 'video',
          initialCrop: explicitOverlay.crop ? { ...explicitOverlay.crop } : undefined,
        });
        return;
      }
    }

    // 2. Vid explicitly selected OR auto-target the Vid clip under playhead
    const activeBase =
      (selectedTimelineTrack === 'base' && selectedBaseClipId
        ? baseClips.find((b) => b.id === selectedBaseClipId)
        : null) ||
      baseClips.find((b) => playhead >= b.startTime && playhead <= b.endTime && b.src) ||
      baseClips.find((b) => b.src) ||
      baseClips[0] ||
      null;

    if (activeBase && activeBase.src) {
      const baseSnap = extractBaseClipSnapshotDataUrl(activeBase);
      if (baseSnap) {
        setIsCropMode(false);
        setLayarCropState({
          targetKind: 'base',
          targetId: activeBase.id,
          targetLabel:
            activeBase.mediaType === 'video'
              ? 'Video Utama (Vid)'
              : 'Latar Utama (Vid)',
          sourceDataUrl: baseSnap,
          isVideo: activeBase.mediaType === 'video',
          initialCrop: activeBase.crop ? { ...activeBase.crop } : undefined,
        });
        return;
      }
    }

    // 3. Fallback to any visible overlay layer under playhead
    const fallbackLayer =
      [...layers]
        .reverse()
        .find((l) => l.visible && playhead >= l.startTime && playhead <= l.endTime) ||
      layers[layers.length - 1] ||
      null;
    if (fallbackLayer) {
      const snapUrl = extractLayerSnapshotDataUrl(fallbackLayer);
      if (snapUrl) {
        const slotLbl = formatLayerSlotLabel(fallbackLayer.slotIndex);
        const kindLbl =
          fallbackLayer.mediaType === 'video'
            ? 'Video'
            : fallbackLayer.layerKind === 'text'
            ? 'Teks'
            : fallbackLayer.layerKind === 'sticker'
            ? 'Pelekat'
            : 'Imej';
        setSelectedLayerId(fallbackLayer.id);
        setIsCropMode(false);
        setLayarCropState({
          targetKind: 'layer',
          targetId: fallbackLayer.id,
          targetLabel: `Lapisan ${slotLbl} (${kindLbl})`,
          sourceDataUrl: snapUrl,
          isVideo: fallbackLayer.mediaType === 'video',
          initialCrop: fallbackLayer.crop ? { ...fallbackLayer.crop } : undefined,
        });
        return;
      }
    }

    showToast('Sila muat naik foto atau video dahulu untuk Potong (Crop).');
  };

  const handleApplyLayarCrop = (result: PejabatCropResult) => {
    if (!layarCropState) return;
    pushUndoSnapshot();

    const normCrop = {
      x: Math.max(0, Math.min(0.95, result.normalizedCrop.x)),
      y: Math.max(0, Math.min(0.95, result.normalizedCrop.y)),
      w: Math.max(0.05, Math.min(1, result.normalizedCrop.w)),
      h: Math.max(0.05, Math.min(1, result.normalizedCrop.h)),
    };

    if (layarCropState.targetKind === 'layer') {
      setLayers((prev) =>
        prev.map((l) => {
          if (l.id !== layarCropState.targetId) return l;
          return {
            ...l,
            crop: normCrop,
            rotation: ((l.rotation || 0) + result.rotationDeg) % 360,
          };
        })
      );
      setLayarCropState(null);
      showToast(
        `Pangkas (Crop) diterapkan pada ${layarCropState.targetLabel} (${result.width} × ${result.height} px).`
      );
      return;
    }

    // Non-destructive crop on Vid base clip (preserves video stream, audio, mask, chroma key, & Undo!)
    setBaseClips((prev) =>
      prev.map((b) =>
        b.id === layarCropState.targetId
          ? {
              ...b,
              crop: normCrop,
              rotation: ((b.rotation || 0) + result.rotationDeg) % 360,
            }
          : b
      )
    );
    setLayarCropState(null);
    showToast(
      `Pangkas (Crop) diterapkan pada ${layarCropState.targetLabel} (${result.width} × ${result.height} px).`
    );
  };

  const openLayarResizeModal = () => {
    const dims = ASPECT_RATIO_DIMENSIONS[aspectRatio] || { width: 1280, height: 720 };
    if (selectedLayer) {
      const resolved = getLayerDrawableSource(selectedLayer, playhead);
      const srcW = resolved?.sourceW || 512;
      const srcH = resolved?.sourceH || 512;
      const displayW = Math.max(32, Math.round(srcW * (selectedLayer.scale || 1)));
      const displayH = Math.max(32, Math.round(srcH * (selectedLayer.scale || 1)));
      setLayarResizeState({
        targetKind: 'layer',
        targetId: selectedLayer.id,
        targetLabel: `Lapisan Terapung: ${selectedLayer.name}`,
        width: displayW,
        height: displayH,
        baseWidth: displayW,
        baseScale: selectedLayer.scale || 1,
        isVideo: selectedLayer.mediaType === 'video',
      });
      return;
    }

    setLayarResizeState({
      targetKind: 'canvas',
      targetId: 'canvas',
      targetLabel: `Kanvas Layar (${aspectRatio})`,
      width: dims.width,
      height: dims.height,
      baseWidth: dims.width,
      baseScale: 1,
      isVideo: false,
    });
  };

  const handleApplyLayarResize = (nextWidth: number, nextHeight: number) => {
    if (!layarResizeState) return;
    pushUndoSnapshot();

    if (layarResizeState.targetKind === 'layer') {
      const targetLayer = layers.find((l) => l.id === layarResizeState.targetId);
      if (!targetLayer) {
        setLayarResizeState(null);
        return;
      }
      const scaleRatio = nextWidth / Math.max(16, layarResizeState.baseWidth);
      const nextScale = Math.max(
        0.1,
        Math.min(3.5, Number((layarResizeState.baseScale * scaleRatio).toFixed(3)))
      );

      if (layarResizeState.isVideo || !targetLayer.src) {
        setLayers((prev) =>
          prev.map((l) =>
            l.id === layarResizeState.targetId ? { ...l, scale: nextScale } : l
          )
        );
        setLayarResizeState(null);
        showToast(`Saiz lapisan dikemas kini kepada ${nextWidth} × ${nextHeight} px.`);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = Math.max(16, Math.round(nextWidth));
        off.height = Math.max(16, Math.round(nextHeight));
        const oCtx = off.getContext('2d');
        if (oCtx) {
          oCtx.imageSmoothingEnabled = true;
          oCtx.imageSmoothingQuality = 'high';
          oCtx.drawImage(img, 0, 0, off.width, off.height);
        }
        const resizedUrl = off.toDataURL('image/png');
        setLayers((prev) =>
          prev.map((l) =>
            l.id === layarResizeState.targetId
              ? { ...l, src: resizedUrl, scale: nextScale }
              : l
          )
        );
        showToast(`Saiz lapisan dikemas kini kepada ${off.width} × ${off.height} px.`);
      };
      img.src = targetLayer.src;
      setLayarResizeState(null);
      return;
    }

    const activeBase =
      baseClips.find((b) => b.id === selectedBaseClipId) || baseClips[0];
    if (activeBase?.src && activeBase.mediaType !== 'video') {
      const img = new Image();
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = Math.max(16, Math.round(nextWidth));
        off.height = Math.max(16, Math.round(nextHeight));
        const oCtx = off.getContext('2d');
        if (oCtx) {
          oCtx.imageSmoothingEnabled = true;
          oCtx.imageSmoothingQuality = 'high';
          oCtx.drawImage(img, 0, 0, off.width, off.height);
        }
        const resizedUrl = off.toDataURL('image/png');
        setBaseClips((prev) =>
          prev.map((b) =>
            b.id === activeBase.id ? { ...b, src: resizedUrl } : b
          )
        );
        showToast(`Saiz latar kanvas dikemas kini kepada ${off.width} × ${off.height} px.`);
      };
      img.src = activeBase.src;
    } else {
      showToast(`Dimensi sasaran ditetapkan kepada ${nextWidth} × ${nextHeight} px.`);
    }
    setLayarResizeState(null);
  };

  // Cleanup voice recording on unmount
  useEffect(() => {
    return () => {
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
      if (voiceRecorderRef.current && voiceRecorderRef.current.state !== 'inactive') {
        try {
          voiceRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (voiceStreamRef.current) {
        voiceStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Voice Recording Functions for "Rakam" Button
  const startVoiceRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Pelayar tidak menyokong rakaman mikrofon.');
        return;
      }
      if (voiceStreamRef.current) {
        voiceStreamRef.current.getTracks().forEach((track) => track.stop());
        voiceStreamRef.current = null;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceStreamRef.current = stream;
      voiceChunksRef.current = [];

      let mimeType = '';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          mimeType = 'audio/webm';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        }
      }

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      voiceRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          voiceChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const finalBlob = new Blob(voiceChunksRef.current, {
          type: mimeType || 'audio/webm',
        });
        setVoiceRecordAudioBlob(finalBlob);
        const url = URL.createObjectURL(finalBlob);
        setVoiceRecordAudioUrl(url);

        try {
          const voiceBlobKey = `layar-voice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          await saveLayarMediaBlob(voiceBlobKey, finalBlob, {
            name: `rakaman-suara-${Date.now()}.webm`,
            mimeType: finalBlob.type || 'audio/webm',
          });
          const ctx = await ensureAudioContext();
          const arrBuf = await finalBlob.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arrBuf);
          const peaks = extractWaveformPeaks(decoded, 64);
          const clipDuration = Math.max(1, decoded.duration);

          const recStart = Math.max(0, Number(playheadRef.current.toFixed(2)));
          const newAudioClip: LayarAudioTrack = {
            id: `voice-rec-${Date.now()}`,
            slotIndex: voiceRecordTargetSlot,
            name: `Suara Layar ${formatTimecode(clipDuration)}`,
            sourceLabel: `Mikrofon Peribadi · ${clipDuration.toFixed(1)}s`,
            volume: 0.95,
            muted: false,
            trimStart: recStart,
            trimEnd: Number((recStart + clipDuration).toFixed(2)),
            duration: clipDuration,
            waveformPeaks: peaks,
            buffer: decoded,
            bufferOffset: 0,
            synthPresetId: undefined,
            mediaBlobKey: voiceBlobKey,
          };

          setAudioTracks((prev) => {
            const others = prev.filter((t) => t.slotIndex !== voiceRecordTargetSlot);
            return [...others, newAudioClip].sort((a, b) => a.slotIndex - b.slotIndex || a.trimStart - b.trimStart);
          });
          showToast(`Rakaman disimpan ke ${formatAudioFullLabel(voiceRecordTargetSlot)} (${clipDuration.toFixed(1)}s)!`);
        } catch (err) {
          console.warn('Audio decode warning:', err);
          showToast('Rakaman disimpan!');
        }
      };

      recorder.start(100);
      setVoiceRecordState('recording');
      setVoiceRecordDuration(0);

      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = window.setInterval(() => {
        setVoiceRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      const errName = err instanceof DOMException ? err.name : '';
      console.warn('Microphone access unavailable:', err);
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        showToast('Tiada mikrofon dikesan pada peranti ini.');
      } else if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        showToast('Sila benarkan akses mikrofon pada pelayar untuk merakam suara.');
      } else {
        showToast('Akses mikrofon ditolak atau tidak tersedia.');
      }
    }
  };

  const pauseVoiceRecording = () => {
    const rec = voiceRecorderRef.current;
    if (!rec) return;
    if (voiceRecordState === 'recording' && rec.state === 'recording') {
      rec.pause();
      if (voiceTimerRef.current) {
        clearInterval(voiceTimerRef.current);
        voiceTimerRef.current = null;
      }
      setVoiceRecordState('paused');
      showToast('Rakaman suara direhatkan (dijeda).');
    } else if (voiceRecordState === 'paused' && rec.state === 'paused') {
      rec.resume();
      setVoiceRecordState('recording');
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = window.setInterval(() => {
        setVoiceRecordDuration((prev) => prev + 1);
      }, 1000);
      showToast('Rakaman suara disambung semula.');
    }
  };

  const stopVoiceRecording = () => {
    const rec = voiceRecorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
    if (voiceStreamRef.current) {
      voiceStreamRef.current.getTracks().forEach((track) => track.stop());
      voiceStreamRef.current = null;
    }
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    setVoiceRecordState('stopped');
  };

  const closeVoiceRecorder = () => {
    if (voiceRecordState === 'recording' || voiceRecordState === 'paused') {
      stopVoiceRecording();
    }
    setSubDrawer(null);
    setActiveBottomTab(null);
  };

  // Audio Upload & Preset Assignment
  const handleAudioFileUpload = async (
    slotIndex: LayarAudioSlotIndex,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validatePejabatFileForContext(file, 'layarAudio');
    if (!check.valid) {
      showToast(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }

    try {
      const audioBlobKey = `layar-aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveLayarMediaBlob(audioBlobKey, file, {
        name: file.name,
        mimeType: file.type || 'audio/mpeg',
      });
      const ctx = await ensureAudioContext();
      const arrBuf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrBuf);
      const peaks = extractWaveformPeaks(decoded, 64);

      const nativeAudioDur = Math.max(0.5, Number(decoded.duration.toFixed(2)));
      setAudioTracks((prev) => {
        const others = prev.filter((t) => t.slotIndex !== slotIndex);
        const newClip: LayarAudioTrack = {
          id: `audio-upload-${slotIndex}-${Date.now()}`,
          slotIndex,
          name: file.name.replace(/\.[^/.]+$/, ''),
          sourceLabel: `Fail Audio · ${nativeAudioDur.toFixed(1)}s`,
          volume: 0.8,
          muted: false,
          trimStart: 0,
          trimEnd: nativeAudioDur,
          duration: decoded.duration,
          waveformPeaks: peaks,
          buffer: decoded,
          bufferOffset: 0,
          synthPresetId: undefined,
          mediaBlobKey: audioBlobKey,
        };
        return [...others, newClip].sort((a, b) => a.slotIndex - b.slotIndex || a.trimStart - b.trimStart);
      });
      showToast(`${formatAudioFullLabel(slotIndex)} dikemas kini (${nativeAudioDur}s): ${file.name}`);
    } catch {
      showToast('Gagal membaca fail audio. Cuba MP3, WAV, atau OGG.');
    }
  };

  const handleAssignSynthLoop = async (
    slotIndex: LayarAudioSlotIndex,
    presetId: LayarAudioPresetId,
    label: string,
    explicitDurationSec?: number
  ) => {
    try {
      const ctx = await ensureAudioContext();
      const targetDur = Math.max(
        10,
        Math.round(explicitDurationSec ?? Math.max(TIMELINE_DURATION_SEC, totalProjectDurationRef.current))
      );
      const buf = generateSynthAudioBuffer(ctx, presetId, targetDur);
      const peaks = extractWaveformPeaks(buf, 64);
      setAudioTracks((prev) => {
        const others = prev.filter((t) => t.slotIndex !== slotIndex);
        const newClip: LayarAudioTrack = {
          id: `audio-preset-${slotIndex}-${Date.now()}`,
          slotIndex,
          name: label,
          sourceLabel: 'Pustaka Audio Studio',
          volume: slotIndex === 0 ? 0.72 : 0.6,
          muted: false,
          trimStart: 0,
          trimEnd: targetDur,
          duration: targetDur,
          waveformPeaks: peaks,
          buffer: buf,
          bufferOffset: 0,
          synthPresetId: presetId,
        };
        return [...others, newClip].sort((a, b) => a.slotIndex - b.slotIndex || a.trimStart - b.trimStart);
      });
      showToast(`${formatAudioFullLabel(slotIndex)}: ${label} (${targetDur}s) dimuatkan.`);
    } catch {
      showToast('Gagal memuatkan gelung audio.');
    }
  };

  // Dynamic Timeline Zoom Boundaries (Pixels Per Second)
  // timelineContainerRef is strictly the Right Track Clip Viewport (already excluding the 115px Fixed Left Header)
  useEffect(() => {
    const containerEl = timelineContainerRef.current;
    if (!containerEl) return;
    const measure = () => {
      const cw = containerEl.clientWidth;
      if (cw > 0) setTimelineViewportWidth(cw);
    };
    measure();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(containerEl);
    }
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const halfViewportW = Math.max(0, Math.round(timelineViewportWidth / 2));
  halfViewportWRef.current = halfViewportW;
  const availableTrackWidth = Math.max(200, timelineViewportWidth - 40);
  const fitPixelsPerSecond = availableTrackWidth / Math.max(totalProjectDuration, TIMELINE_DURATION_SEC);
  const minPixelsPerSecond = Math.min(2, fitPixelsPerSecond);
  const maxPixelsPerSecond = Math.max(240, fitPixelsPerSecond * 16);
  const effectiveTimelineDuration = Math.max(
    totalProjectDuration,
    activeClipDrag ? activeClipDrag.currentEndTime : 0
  );
  const timelineInnerWidthPx = Math.max(
    1,
    Math.ceil(effectiveTimelineDuration * pixelsPerSecond)
  );
  // Half-viewport left & right padding ensures 00:00 and the end of clips can both sit directly beneath the static center playhead
  const totalTimelineWidthPx = Math.max(
    Math.max(240, timelineViewportWidth),
    timelineInnerWidthPx + halfViewportW * 2
  );

  const minPpsRef = useRef<number>(minPixelsPerSecond);
  minPpsRef.current = minPixelsPerSecond;
  const maxPpsRef = useRef<number>(maxPixelsPerSecond);
  maxPpsRef.current = maxPixelsPerSecond;
  const fitPpsRef = useRef<number>(fitPixelsPerSecond);
  fitPpsRef.current = fitPixelsPerSecond;

  useEffect(() => {
    if (!hasInitializedPpsRef.current && timelineViewportWidth > 0) {
      hasInitializedPpsRef.current = true;
      const initial = Math.max(minPixelsPerSecond, Math.min(maxPixelsPerSecond, fitPixelsPerSecond));
      pixelsPerSecondRef.current = initial;
      setPixelsPerSecond(initial);
      return;
    }
    if (pixelsPerSecondRef.current < minPixelsPerSecond) {
      pixelsPerSecondRef.current = minPixelsPerSecond;
      setPixelsPerSecond(minPixelsPerSecond);
    } else if (pixelsPerSecondRef.current > maxPixelsPerSecond) {
      pixelsPerSecondRef.current = maxPixelsPerSecond;
      setPixelsPerSecond(maxPixelsPerSecond);
    }
  }, [timelineViewportWidth, minPixelsPerSecond, maxPixelsPerSecond, fitPixelsPerSecond]);

  // Align initial scrollLeft so starting playhead sits accurately beneath the static center needle
  useEffect(() => {
    if (hasSyncedInitialCenterScrollRef.current || timelineViewportWidth <= 0) return;
    hasSyncedInitialCenterScrollRef.current = true;
    requestAnimationFrame(() => {
      scrollTimelineToTime(playheadRef.current, pixelsPerSecondRef.current);
    });
  }, [timelineViewportWidth, scrollTimelineToTime]);

  useEffect(() => {
    return () => {
      if (userScrollIdleTimerRef.current !== null) {
        window.clearTimeout(userScrollIdleTimerRef.current);
        userScrollIdleTimerRef.current = null;
      }
    };
  }, []);

  const handleLeftSidebarScroll = useCallback(() => {
    if (syncingVerticalScrollRef.current === 'right') return;
    const left = leftSidebarRef.current;
    const right = timelineContainerRef.current;
    if (!left || !right) return;
    syncingVerticalScrollRef.current = 'left';
    right.scrollTop = left.scrollTop;
    requestAnimationFrame(() => {
      if (syncingVerticalScrollRef.current === 'left') {
        syncingVerticalScrollRef.current = null;
      }
    });
  }, []);

  const handleRightTimelineScroll = useCallback(() => {
    const left = leftSidebarRef.current;
    const right = timelineContainerRef.current;
    if (!right) return;

    // 1. Vertical scroll sync with fixed left sidebar
    if (left && syncingVerticalScrollRef.current !== 'left') {
      syncingVerticalScrollRef.current = 'right';
      left.scrollTop = right.scrollTop;
      requestAnimationFrame(() => {
        if (syncingVerticalScrollRef.current === 'right') {
          syncingVerticalScrollRef.current = null;
        }
      });
    }

    // 2. Horizontal scroll-driven scrubbing beneath the static center playhead
    const nextScrollLeft = right.scrollLeft;
    const prevScrollLeft = lastObservedScrollLeftRef.current;
    lastObservedScrollLeftRef.current = nextScrollLeft;

    // Ignore pure vertical scrolls
    if (Math.abs(nextScrollLeft - prevScrollLeft) < 0.5) return;

    // Ignore programmatic scroll updates (playback auto-scroll, seek, zoom) to avoid feedback loops
    if (
      performance.now() < suppressScrollScrubUntilRef.current &&
      Math.abs(nextScrollLeft - expectedScrollLeftRef.current) <= 3
    ) {
      return;
    }

    isUserScrollingTimelineRef.current = true;
    const pps = Math.max(0.0001, pixelsPerSecondRef.current);
    const nextTime = Math.max(
      0,
      Math.min(totalProjectDurationRef.current, Number((nextScrollLeft / pps).toFixed(3)))
    );
    playheadRef.current = nextTime;
    setPlayhead(nextTime);
    renderCanvasFrame(nextTime, false);

    if (userScrollIdleTimerRef.current !== null) {
      window.clearTimeout(userScrollIdleTimerRef.current);
    }
    userScrollIdleTimerRef.current = window.setTimeout(() => {
      userScrollIdleTimerRef.current = null;
      isUserScrollingTimelineRef.current = false;
      renderCanvasFrame(playheadRef.current, true);
      if (isPlayingRef.current) {
        void startAudioEngineAt(playheadRef.current, speedRef.current);
      }
    }, 160);
  }, [renderCanvasFrame, startAudioEngineAt]);

  // Center-Playhead-Anchored Timeline Zoom (Dynamic minPixelsPerSecond .. maxPixelsPerSecond)
  const applyPlayheadCenteredZoom = useCallback(
    (rawNextPps: number) => {
      const clampedPps = Math.max(
        minPpsRef.current,
        Math.min(maxPpsRef.current, Number(rawNextPps.toFixed(4)))
      );
      pixelsPerSecondRef.current = clampedPps;
      setPixelsPerSecond(clampedPps);
      requestAnimationFrame(() => {
        scrollTimelineToTime(playheadRef.current, clampedPps);
      });
    },
    [scrollTimelineToTime]
  );

  const fitTimelineToScreen = useCallback(() => {
    const targetPps = Math.max(
      minPpsRef.current,
      Math.min(maxPpsRef.current, Number(fitPpsRef.current.toFixed(4)))
    );
    pixelsPerSecondRef.current = targetPps;
    setPixelsPerSecond(targetPps);
    requestAnimationFrame(() => {
      scrollTimelineToTime(playheadRef.current, targetPps);
    });
  }, [scrollTimelineToTime]);

  // Timeline Multi-Track Pinch-to-Zoom (Strictly bound to Right Track Clip Viewport)
  useEffect(() => {
    const el = timelineContainerRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      if (isClipDraggingRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (e.touches.length === 2) {
        if (e.cancelable) e.preventDefault();
        // Cancel any active 1-finger scrub so pinch-zoom never fights playhead dragging
        activeScrubCleanupRef.current?.();
        activeScrubCleanupRef.current = null;

        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const midX = (t1.clientX + t2.clientX) / 2;
        const activeDur = Math.max(1, totalProjectDurationRef.current);
        const playheadRatio = Math.max(0, Math.min(1, playheadRef.current / activeDur));

        timelinePinchRef.current = {
          active: true,
          startDist: Math.max(12, dist),
          startZoom: pixelsPerSecondRef.current,
          midX,
          contentRatio: playheadRatio,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isClipDraggingRef.current) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (e.touches.length === 2 && timelinePinchRef.current.active) {
        if (e.cancelable) e.preventDefault();
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const ratio = dist / Math.max(10, timelinePinchRef.current.startDist);
        const nextPps = timelinePinchRef.current.startZoom * ratio;
        applyPlayheadCenteredZoom(nextPps);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        timelinePinchRef.current.active = false;
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchEnd);

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [applyPlayheadCenteredZoom]);

  const handleTimelineWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      applyPlayheadCenteredZoom(pixelsPerSecondRef.current * factor);
    }
  };

  const scrubTimelineFromClientX = (clientX: number) => {
    if (timelinePinchRef.current.active || isClipDraggingRef.current) return;
    if (performance.now() < suppressLaneClickAfterScrollRef.current) return;
    const el = timelineTracksRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pps = Math.max(0.0001, pixelsPerSecondRef.current);
    const timeSec = Math.max(
      0,
      Math.min(totalProjectDurationRef.current, (clientX - (rect.left + halfViewportWRef.current)) / pps)
    );
    void handleSeek(timeSec);
  };

  // Mouse drag-to-scroll tracks smoothly under the fixed center playhead (touch uses native inertial pan-x)
  const handleTimelineScrubDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType !== 'mouse' ||
      e.button !== 0 ||
      timelinePinchRef.current.active ||
      isClipDraggingRef.current ||
      !e.isPrimary
    ) {
      return;
    }
    const container = timelineContainerRef.current;
    if (!container) return;
    activeScrubCleanupRef.current?.();
    const startX = e.clientX;
    const startScrollLeft = container.scrollLeft;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      if (timelinePinchRef.current.active || !ev.isPrimary) {
        cleanup();
        return;
      }
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      if (moved) {
        const maxScrollLeft = Math.max(0, container.scrollWidth - container.clientWidth);
        container.scrollLeft = Math.max(0, Math.min(maxScrollLeft, startScrollLeft - dx));
      }
    };
    const cleanup = () => {
      if (moved) {
        suppressLaneClickAfterScrollRef.current = performance.now() + 120;
      }
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      if (activeScrubCleanupRef.current === cleanup) {
        activeScrubCleanupRef.current = null;
      }
    };
    activeScrubCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

  const startClipTrimDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    kind: 'photo' | 'base' | 'audio',
    clipId: string,
    edge: 'start' | 'end',
    origStart: number,
    origEnd: number
  ) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch {}
    const trackEl = timelineTracksRef.current;
    if (!trackEl) return;
    const startClientX = e.clientX;
    pushUndoSnapshot();

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const pps = Math.max(0.0001, pixelsPerSecondRef.current);
      const deltaSec = (ev.clientX - startClientX) / pps;
      if (kind === 'photo') {
        setLayers((prev) =>
          prev.map((l) => {
            if (l.id !== clipId) return l;
            if (edge === 'start') {
              const ns = Math.max(0, Math.min(origEnd - 0.3, origStart + deltaSec));
              const fixedNs = Number(ns.toFixed(2));
              setTrimPreviewTooltip(
                `${l.name}: ${fixedNs.toFixed(1)}s – ${origEnd.toFixed(1)}s (Dur: ${(origEnd - fixedNs).toFixed(1)}s)`
              );
              return { ...l, startTime: fixedNs };
            }
            const ne = Math.max(origStart + 0.3, origEnd + deltaSec);
            const fixedNe = Number(ne.toFixed(2));
            setTrimPreviewTooltip(
              `${l.name}: ${origStart.toFixed(1)}s – ${fixedNe.toFixed(1)}s (Dur: ${(fixedNe - origStart).toFixed(1)}s)`
            );
            return { ...l, endTime: fixedNe };
          })
        );
      } else if (kind === 'base') {
        setBaseClips((prev) =>
          prev.map((b) => {
            if (b.id !== clipId) return b;
            if (edge === 'start') {
              const ns = Math.max(0, Math.min(origEnd - 0.3, origStart + deltaSec));
              const fixedNs = Number(ns.toFixed(2));
              setTrimPreviewTooltip(
                `Vid: ${fixedNs.toFixed(1)}s – ${origEnd.toFixed(1)}s (Dur: ${(origEnd - fixedNs).toFixed(1)}s)`
              );
              return { ...b, startTime: fixedNs };
            }
            const ne = Math.max(origStart + 0.3, origEnd + deltaSec);
            const fixedNe = Number(ne.toFixed(2));
            setTrimPreviewTooltip(
              `Vid: ${origStart.toFixed(1)}s – ${fixedNe.toFixed(1)}s (Dur: ${(fixedNe - origStart).toFixed(1)}s)`
            );
            return { ...b, endTime: fixedNe };
          })
        );
      } else {
        setAudioTracks((prev) =>
          prev.map((tr) => {
            if (tr.id !== clipId) return tr;
            if (edge === 'start') {
              const ns = Math.max(0, Math.min(origEnd - 0.3, origStart + deltaSec));
              const fixedNs = Number(ns.toFixed(2));
              setTrimPreviewTooltip(
                `${tr.name}: ${fixedNs.toFixed(1)}s – ${origEnd.toFixed(1)}s (Dur: ${(origEnd - fixedNs).toFixed(1)}s)`
              );
              return { ...tr, trimStart: fixedNs };
            }
            const ne = Math.max(origStart + 0.3, origEnd + deltaSec);
            const fixedNe = Number(ne.toFixed(2));
            setTrimPreviewTooltip(
              `${tr.name}: ${origStart.toFixed(1)}s – ${fixedNe.toFixed(1)}s (Dur: ${(fixedNe - origStart).toFixed(1)}s)`
            );
            return { ...tr, trimEnd: fixedNe };
          })
        );
      }
    };

    const onUp = (ev: PointerEvent) => {
      setTrimPreviewTooltip(null);
      try {
        (e.target as HTMLElement).releasePointerCapture?.(ev.pointerId);
      } catch {}
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Cleanup any active Long-Press & Drag session on unmount
  useEffect(() => {
    return () => {
      activeClipDragCleanupRef.current?.();
      activeClipDragCleanupRef.current = null;
      isClipDraggingRef.current = false;
    };
  }, []);

  // Long-Press & Drag (Tekan & Seret) for Timeline Clips (1.0s–1.5s hold -> horizontal + vertical track drag with magnetic snapping)
  const startClipLongPress = (
    e: React.PointerEvent<HTMLDivElement>,
    kind: 'photo' | 'base' | 'audio',
    clipId: string
  ) => {
    if (!e.isPrimary || timelinePinchRef.current.active || isExportingRef.current || isClipDraggingRef.current) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }
    // Prevent mouse hold on a clip from triggering playhead scrub on the lane below;
    // keep touch default intact during pending hold so quick swipes still scroll natively.
    if (e.pointerType === 'mouse') {
      e.stopPropagation();
    }

    const origLayer = kind === 'photo' ? layersRef.current.find((l) => l.id === clipId) : undefined;
    const origBase = kind === 'base' ? baseClipsRef.current.find((b) => b.id === clipId) : undefined;
    const origAudio = kind === 'audio' ? audioTracksRef.current.find((a) => a.id === clipId) : undefined;
    if (!origLayer && !origBase && !origAudio) return;

    const origStartTime = origLayer
      ? origLayer.startTime
      : origBase
      ? origBase.startTime
      : origAudio!.trimStart;
    const origEndTime = origLayer
      ? origLayer.endTime
      : origBase
      ? origBase.endTime
      : origAudio!.trimEnd;
    const duration = Math.max(0.2, Number((origEndTime - origStartTime).toFixed(2)));
    const initialTarget: TimelineTrackTarget = origLayer
      ? { kind: 'layer', slotIndex: origLayer.slotIndex }
      : origBase
      ? { kind: 'base' }
      : { kind: 'audio', slotIndex: origAudio!.slotIndex };
    const sourceTrackKey = timelineTrackTargetToKey(initialTarget);

    const clipLabel = origLayer
      ? origLayer.layerKind === 'text'
        ? `TEXT: ${origLayer.textContent || origLayer.name}`
        : origLayer.layerKind === 'sticker'
        ? 'PELEKAT'
        : origLayer.name
      : origBase
      ? origBase.name || 'Video Utama'
      : origAudio!.name;

    activeClipDragCleanupRef.current?.();
    activeClipDragCleanupRef.current = null;

    const pointerId = e.pointerId;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const containerEl = timelineContainerRef.current;
    const startScrollLeft = containerEl ? containerEl.scrollLeft : 0;
    const startScrollTop = containerEl ? containerEl.scrollTop : 0;

    let phase: 'pending' | 'dragging' | 'done' = 'pending';
    let holdTimer: number | null = null;
    let latestState: ActiveClipDragState = {
      clipId,
      sourceKind: kind,
      sourceTrackKey,
      targetTrack: initialTarget,
      targetTrackKey: sourceTrackKey,
      origStartTime,
      origEndTime,
      duration,
      currentStartTime: origStartTime,
      currentEndTime: origEndTime,
      snappedTime: null,
      snappedLabel: null,
      clipLabel,
      thumbnailSrc: origLayer?.thumbnailSrc || (origLayer && origLayer.mediaType !== 'video' ? origLayer.src : undefined) || origBase?.thumbnailSrc || (origBase?.src && origBase.mediaType !== 'video' ? origBase.src : undefined),
      mediaType: origLayer?.mediaType || origBase?.mediaType,
      layerKind: origLayer?.layerKind,
      color: origBase?.color || origLayer?.bgColor,
      isAudioGreen: origAudio ? origAudio.slotIndex === 0 : undefined,
      waveformPeaks: origAudio?.waveformPeaks,
    };

    setPendingHoldClipId(clipId);

    const resolveTargetTrackFromClientY = (clientY: number, fallback: TimelineTrackTarget): TimelineTrackTarget => {
      const tracksRoot = timelineTracksRef.current;
      if (!tracksRoot) return fallback;
      const laneNodes = Array.from(
        tracksRoot.querySelectorAll<HTMLElement>('[data-track-drop-key]')
      );
      let bestTarget: TimelineTrackTarget | null = null;
      let bestDistance = Infinity;

      for (const node of laneNodes) {
        const dropKey = node.dataset.trackDropKey;
        if (!dropKey) continue;
        const parsed = parseTimelineTrackDropKey(dropKey);
        if (!parsed) continue;
        // Keep audio strictly in audio tracks, visual clips in Vid/L01..L05
        if (kind === 'audio' && parsed.kind !== 'audio') continue;
        if (kind !== 'audio' && parsed.kind === 'audio') continue;

        const rect = node.getBoundingClientRect();
        if (clientY >= rect.top && clientY <= rect.bottom) {
          return parsed;
        }
        const dist = clientY < rect.top ? rect.top - clientY : clientY - rect.bottom;
        if (dist < bestDistance) {
          bestDistance = dist;
          bestTarget = parsed;
        }
      }
      return bestTarget || fallback;
    };

    const computeNextDragState = (clientX: number, clientY: number): ActiveClipDragState => {
      const pps = Math.max(0.0001, pixelsPerSecondRef.current);
      const currentScrollLeft = timelineContainerRef.current
        ? timelineContainerRef.current.scrollLeft
        : startScrollLeft;
      const deltaPx = clientX - startClientX + (currentScrollLeft - startScrollLeft);
      const rawStart = Math.max(0, origStartTime + deltaPx / pps);
      const targetTrack = resolveTargetTrackFromClientY(clientY, latestState.targetTrack);
      const targetTrackKey = timelineTrackTargetToKey(targetTrack);

      // Build Magnetic Snap candidates: 00:00, red playhead, and start/end edges of all other clips
      const snapCandidates: Array<{ time: number; label: string }> = [
        { time: 0, label: '00:00' },
        { time: Math.max(0, playheadRef.current), label: 'Playhead' },
      ];
      for (const l of layersRef.current) {
        if (l.id === clipId) continue;
        snapCandidates.push({ time: l.startTime, label: formatLayerSlotLabel(l.slotIndex) });
        snapCandidates.push({ time: l.endTime, label: formatLayerSlotLabel(l.slotIndex) });
      }
      for (const b of baseClipsRef.current) {
        if (b.id === clipId || b.endTime <= b.startTime) continue;
        snapCandidates.push({ time: b.startTime, label: 'Vid' });
        snapCandidates.push({ time: b.endTime, label: 'Vid' });
      }
      for (const a of audioTracksRef.current) {
        if (a.id === clipId) continue;
        snapCandidates.push({ time: a.trimStart, label: formatAudioSlotLabel(a.slotIndex) });
        snapCandidates.push({ time: a.trimEnd, label: formatAudioSlotLabel(a.slotIndex) });
      }

      let snappedStart = rawStart;
      let snappedTime: number | null = null;
      let snappedLabel: string | null = null;
      let bestSnapDist = MAGNETIC_SNAP_THRESHOLD_SEC;

      for (const cand of snapCandidates) {
        const startDist = Math.abs(rawStart - cand.time);
        if (startDist <= bestSnapDist) {
          bestSnapDist = startDist;
          snappedStart = Math.max(0, cand.time);
          snappedTime = cand.time;
          snappedLabel = cand.label;
        }
        const rawEnd = rawStart + duration;
        const endDist = Math.abs(rawEnd - cand.time);
        if (endDist <= bestSnapDist && cand.time - duration >= -0.005) {
          bestSnapDist = endDist;
          snappedStart = Math.max(0, cand.time - duration);
          snappedTime = cand.time;
          snappedLabel = cand.label;
        }
      }

      // Prevent overlap on target track cleanly by docking adjacent or into open space
      let targetIntervals: Array<{ start: number; end: number }> = [];
      if (targetTrack.kind === 'layer') {
        targetIntervals = layersRef.current
          .filter((l) => l.slotIndex === targetTrack.slotIndex && l.id !== clipId)
          .map((l) => ({ start: l.startTime, end: l.endTime }));
      } else if (targetTrack.kind === 'base') {
        targetIntervals = baseClipsRef.current
          .filter((b) => b.id !== clipId && b.endTime > b.startTime)
          .map((b) => ({ start: b.startTime, end: b.endTime }));
      } else {
        targetIntervals = audioTracksRef.current
          .filter((a) => a.slotIndex === targetTrack.slotIndex && a.id !== clipId)
          .map((a) => ({ start: a.trimStart, end: a.trimEnd }));
      }

      const resolved = resolveNonOverlappingStartTime(snappedStart, duration, targetIntervals);
      const finalStart = Number(Math.max(0, resolved.start).toFixed(2));
      const finalEnd = Number((finalStart + duration).toFixed(2));
      let finalSnappedTime = snappedTime;
      let finalSnappedLabel = snappedLabel;
      if (resolved.adjusted) {
        finalSnappedTime = resolved.dockedEdge;
        finalSnappedLabel = formatTrackShortLabel(targetTrack);
      }

      return {
        ...latestState,
        targetTrack,
        targetTrackKey,
        currentStartTime: finalStart,
        currentEndTime: finalEnd,
        snappedTime: finalSnappedTime,
        snappedLabel: finalSnappedLabel,
      };
    };

    const commitDrag = () => {
      const committed = latestState;
      const finalStart = committed.currentStartTime;
      const finalEnd = committed.currentEndTime;
      const target = committed.targetTrack;
      const movedTrack = committed.targetTrackKey !== committed.sourceTrackKey;
      const movedTime = Math.abs(finalStart - committed.origStartTime) >= 0.01;

      if (movedTrack || movedTime) {
        if (kind === 'audio' && target.kind === 'audio') {
          setAudioTracks((prev) =>
            prev
              .map((tr) =>
                tr.id === clipId
                  ? {
                      ...tr,
                      slotIndex: target.slotIndex,
                      trimStart: finalStart,
                      trimEnd: finalEnd,
                    }
                  : tr
              )
              .sort((a, b) => a.slotIndex - b.slotIndex || a.trimStart - b.trimStart)
          );
          setSelectedTimelineTrack(`audio-${target.slotIndex}`);
          setSelectedAudioClipId(clipId);
          setSelectedLayerId(null);
          setSelectedBaseClipId(null);
          setParamMode('audio');
        } else if (kind === 'photo' && target.kind === 'layer') {
          setLayers((prev) =>
            prev.map((l) =>
              l.id === clipId
                ? {
                    ...l,
                    slotIndex: target.slotIndex,
                    startTime: finalStart,
                    endTime: finalEnd,
                  }
                : l
            )
          );
          setSelectedTimelineTrack(`slot-${target.slotIndex}`);
          setSelectedLayerId(clipId);
          setSelectedBaseClipId(null);
          setSelectedAudioClipId(null);
        } else if (kind === 'base' && target.kind === 'base') {
          setBaseClips((prev) =>
            prev
              .map((b) =>
                b.id === clipId
                  ? {
                      ...b,
                      startTime: finalStart,
                      endTime: finalEnd,
                    }
                  : b
              )
              .sort((a, b) => a.startTime - b.startTime)
          );
          setSelectedTimelineTrack('base');
          setSelectedBaseClipId(clipId);
          setSelectedLayerId(null);
          setSelectedAudioClipId(null);
        } else if (kind === 'base' && target.kind === 'layer' && origBase) {
          // Move Vid clip up into L01..L05 while preserving clip.id & cached media metadata
          const fallbackSrc = origBase.src || createSolidColorBackdropDataUrl(origBase.color);
          const promotedLayer: LayarSlottedLayer = {
            id: origBase.id,
            slotIndex: target.slotIndex,
            name: origBase.name || 'Klip Video',
            layerKind:
              origBase.mediaType === 'video'
                ? 'video'
                : origBase.mediaType === 'ppt'
                ? 'ppt'
                : 'photo',
            mediaType: origBase.mediaType || 'image',
            src: fallbackSrc,
            originalSrc: fallbackSrc,
            mediaBlobKey: origBase.mediaBlobKey,
            thumbnailSrc: origBase.thumbnailSrc,
            videoDuration: origBase.videoDuration,
            mediaOffset: origBase.mediaOffset,
            x: 0.5,
            y: 0.5,
            scale: 1,
            rotation: origBase.rotation ?? 0,
            opacity: 1,
            visible: true,
            locked: false,
            crop: { x: 0, y: 0, w: 1, h: 1 },
            bgRemoved: false,
            bgThreshold: 35,
            startTime: finalStart,
            endTime: finalEnd,
            animations: origBase.animations ? [...origBase.animations] : [],
            accentColor: LAYER_ACCENT_COLORS[target.slotIndex] || '#2ECC71',
            volume: origBase.volume,
            muted: origBase.muted,
            speed: origBase.speed,
            reversed: origBase.reversed,
            noiseReduction: origBase.noiseReduction,
            adjustments: origBase.adjustments ? { ...origBase.adjustments } : undefined,
            bgColor: origBase.color,
            visualEffect: origBase.visualEffect,
            cacheCanvas: origBase.cacheCanvas,
            lastDrawnVideoTime: origBase.lastDrawnVideoTime,
          };
          setBaseClips((prev) => prev.filter((b) => b.id !== clipId));
          setLayers((prev) => [...prev.filter((l) => l.id !== clipId), promotedLayer]);
          setSelectedTimelineTrack(`slot-${target.slotIndex}`);
          setSelectedLayerId(clipId);
          setSelectedBaseClipId(null);
          setSelectedAudioClipId(null);
        } else if (kind === 'photo' && target.kind === 'base' && origLayer) {
          // Move L01..L05 clip down into Vid while preserving clip.id & cached media metadata
          const demotedBase: LayarBaseClip = {
            id: origLayer.id,
            src: origLayer.src,
            mediaBlobKey: origLayer.mediaBlobKey,
            mediaType: origLayer.mediaType || 'image',
            thumbnailSrc: origLayer.thumbnailSrc,
            videoDuration: origLayer.videoDuration,
            mediaOffset: origLayer.mediaOffset,
            color: origLayer.bgColor || '#0F172A',
            name: origLayer.name,
            startTime: finalStart,
            endTime: finalEnd,
            volume: origLayer.volume,
            muted: origLayer.muted,
            speed: origLayer.speed,
            reversed: origLayer.reversed,
            noiseReduction: origLayer.noiseReduction,
            adjustments: origLayer.adjustments ? { ...origLayer.adjustments } : undefined,
            animations: origLayer.animations ? [...origLayer.animations] : [],
            visualEffect: origLayer.visualEffect,
            rotation: origLayer.rotation,
            cacheCanvas: origLayer.cacheCanvas,
            lastDrawnVideoTime: origLayer.lastDrawnVideoTime,
          };
          setLayers((prev) => prev.filter((l) => l.id !== clipId));
          setBaseClips((prev) =>
            [...prev.filter((b) => b.id !== clipId), demotedBase].sort(
              (a, b) => a.startTime - b.startTime
            )
          );
          setSelectedTimelineTrack('base');
          setSelectedBaseClipId(clipId);
          setSelectedLayerId(null);
          setSelectedAudioClipId(null);
        }

        showToast(
          `Klip dialihkan ke ${formatTrackShortLabel(target)} (${formatTimecode(finalStart)} – ${formatTimecode(finalEnd)})`
        );
        window.setTimeout(() => {
          void flushSaveNow();
        }, 60);
      }
    };

    const cleanup = (shouldCommit: boolean) => {
      if (phase === 'done') return;
      const wasDragging = phase === 'dragging';
      phase = 'done';
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('touchstart', onWindowTouchStart);
      window.removeEventListener('touchmove', onWindowTouchMove);
      window.removeEventListener('touchend', onWindowTouchEnd);
      window.removeEventListener('touchcancel', onWindowTouchCancel);
      window.removeEventListener('contextmenu', onWindowContextMenu);
      containerEl?.removeEventListener('scroll', onContainerScroll);

      if (activeClipDragCleanupRef.current === forceAbort) {
        activeClipDragCleanupRef.current = null;
      }

      setPendingHoldClipId((cur) => (cur === clipId ? null : cur));
      if (wasDragging) {
        isClipDraggingRef.current = false;
        suppressClipClickUntilRef.current = performance.now() + 350;
        if (shouldCommit) {
          commitDrag();
        }
        setActiveClipDrag(null);
      }
    };

    const forceAbort = () => cleanup(false);
    activeClipDragCleanupRef.current = forceAbort;

    const onContainerScroll = () => {
      if (phase !== 'pending' || !containerEl) return;
      const scrollDelta =
        Math.abs(containerEl.scrollLeft - startScrollLeft) +
        Math.abs(containerEl.scrollTop - startScrollTop);
      if (scrollDelta > 8) {
        cleanup(false);
      }
    };

    const onWindowContextMenu = (ev: MouseEvent) => {
      if (phase === 'pending' || phase === 'dragging') {
        ev.preventDefault();
      }
    };

    const onWindowTouchStart = (ev: TouchEvent) => {
      if (phase === 'pending' && ev.touches.length >= 2) {
        // User started a 2-finger pinch-zoom before long-press completed
        cleanup(false);
      } else if (phase === 'dragging' && ev.cancelable) {
        ev.preventDefault();
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      if (phase === 'pending') {
        const dist = Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY);
        if (dist > CLIP_HOLD_CANCEL_PX) {
          cleanup(false);
        }
        return;
      }
      if (phase === 'dragging') {
        if (ev.cancelable) ev.preventDefault();
        latestState = computeNextDragState(ev.clientX, ev.clientY);
        setActiveClipDrag(latestState);
      }
    };

    const onWindowTouchMove = (ev: TouchEvent) => {
      if (phase === 'pending') {
        if (ev.touches.length >= 2) {
          cleanup(false);
          return;
        }
        const t = ev.touches[0];
        if (t && Math.hypot(t.clientX - startClientX, t.clientY - startClientY) > CLIP_HOLD_CANCEL_PX) {
          cleanup(false);
        }
        return;
      }
      if (phase === 'dragging') {
        if (ev.cancelable) ev.preventDefault();
        const t = ev.touches[0];
        if (t) {
          latestState = computeNextDragState(t.clientX, t.clientY);
          setActiveClipDrag(latestState);
        }
      }
    };

    const onPointerEnd = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup(true);
    };

    const onPointerCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      cleanup(phase === 'dragging');
    };

    const onWindowTouchEnd = (ev: TouchEvent) => {
      if (ev.touches.length === 0) {
        cleanup(true);
      }
    };

    const onWindowTouchCancel = () => {
      cleanup(phase === 'dragging');
    };

    holdTimer = window.setTimeout(() => {
      if (phase !== 'pending') return;
      if (timelinePinchRef.current.active || isExportingRef.current) {
        cleanup(false);
        return;
      }
      phase = 'dragging';
      isClipDraggingRef.current = true;
      activeScrubCleanupRef.current?.();
      activeScrubCleanupRef.current = null;
      setPendingHoldClipId(null);

      try {
        navigator.vibrate?.(30);
      } catch {}

      pushUndoSnapshot();
      // Select the dragged clip immediately for clarity
      setSelectedTimelineTrack(sourceTrackKey);
      if (kind === 'photo') {
        setSelectedLayerId(clipId);
        setSelectedBaseClipId(null);
        setSelectedAudioClipId(null);
      } else if (kind === 'base') {
        setSelectedBaseClipId(clipId);
        setSelectedLayerId(null);
        setSelectedAudioClipId(null);
      } else {
        setSelectedAudioClipId(clipId);
        setSelectedLayerId(null);
        setSelectedBaseClipId(null);
      }

      setActiveClipDrag(latestState);
    }, CLIP_LONG_PRESS_MS);

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('touchstart', onWindowTouchStart, { passive: false });
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    window.addEventListener('touchend', onWindowTouchEnd);
    window.addEventListener('touchcancel', onWindowTouchCancel);
    window.addEventListener('contextmenu', onWindowContextMenu);
    containerEl?.addEventListener('scroll', onContainerScroll, { passive: true });
  };

  // Load a Layar Influencer Video Template (layar-1 .. layar-10) directly into the multi-track timeline for full editing
  const handleLoadLayarVideoTemplate = useCallback(
    async (templateId: string) => {
      const spec =
        LAYAR_VIDEO_TEMPLATES.find((t) => t.templateId === templateId) ||
        LAYAR_VIDEO_TEMPLATES[0];
      if (!spec) return;

      showToast(`Memuatkan templat video "${spec.title}" ke garis masa Layar untuk disunting...`);
      await preloadLayarTemplateImages();

      // Isolate user drafts: save current draft first and assign a separate projectId for the template
      if (isInitialLayarHydratedRef.current) {
        const currentDraft = buildSerializableProjectState();
        await persistProjectSnapshot(currentDraft, { syncToLaci: true });
      }
      const tmplProjectId = `layar-tmpl-${spec.templateId}-${Date.now()}`;
      setProjectId(tmplProjectId);
      projectIdRef.current = tmplProjectId;
      setActiveLayarProjectId(tmplProjectId);

      pushUndoSnapshot();
      setProjectTitle(spec.title);
      setAspectRatio(spec.aspectRatio === '9:16' ? '9:16' : '16:9');

      // 1. Render all 4 scenes using THIS template's exact strict duration (10s–20s) and disjoint unique media
      const sceneWidth = spec.aspectRatio === '9:16' ? 720 : 1280;
      const sceneHeight = spec.aspectRatio === '9:16' ? 1280 : 720;
      const offCanvas = document.createElement('canvas');
      offCanvas.width = sceneWidth;
      offCanvas.height = sceneHeight;
      const offCtx = offCanvas.getContext('2d');

      const totalSpecDur = Math.max(
        10,
        Math.min(20, spec.scenes.reduce((acc, s) => acc + s.durationSec, 0))
      );
      const newBaseClips: LayarBaseClip[] = [];

      let accumStart = 0;
      for (let i = 0; i < spec.scenes.length; i++) {
        const sc = spec.scenes[i];
        const segDur = Number(sc.durationSec.toFixed(2));
        const sampleTime = accumStart + segDur * 0.45;

        let sceneDataUrl = getScenePhotoUrl(sc.photoAssetIndex, spec.templateId);
        if (offCtx) {
          renderLayarTemplateFrame(offCtx, sceneWidth, sceneHeight, spec, sampleTime, {
            showLikeFollowBadge: false,
            showViewfinderFrame: true,
            showFloatingEmojis: true,
          });
          sceneDataUrl = offCanvas.toDataURL('image/jpeg', 0.9);
        }

        const startT = Number(accumStart.toFixed(2));
        const endT =
          i === spec.scenes.length - 1
            ? totalSpecDur
            : Number((accumStart + segDur).toFixed(2));
        accumStart += segDur;

        newBaseClips.push({
          id: `layar-tmpl-base-${spec.templateId}-${i}-${Date.now()}`,
          src: sceneDataUrl,
          mediaType: 'image',
          thumbnailSrc: sceneDataUrl,
          color: spec.accentColor || '#1E293B',
          name: `Babak ${i + 1}: ${sc.segmentType}`,
          startTime: startT,
          endTime: endT,
          adjustments: { ...spec.colorAdjustments },
          transitionOut:
            i < spec.scenes.length - 1
              ? { type: spec.transitionType, duration: 0.6 }
              : undefined,
        });
      }

      // Apply template's unique Filter & Color Adjustments
      setFilterId(spec.filterId || 'normal');
      setAdjustments({ ...spec.colorAdjustments });
      setBaseClips(newBaseClips);
      setSelectedBaseClipId(newBaseClips[0]?.id || null);

      // 2. Build varied editable layers on L04..L01 using THIS template's own layout, TextArt, sticker, animations & disjoint media
      const cleanTitle = spec.title.toUpperCase();
      const titleSvgUrl = buildEditableTextArtDataUrl(cleanTitle, spec.textArtPresetId || '1');
      const stickerUrl = createStickerDataUrl(spec.stickerType || 'subscribe');
      const pipPhotoA = getScenePhotoUrl(1, spec.templateId);
      const pipPhotoB = getScenePhotoUrl(0, spec.templateId);

      // Distinct coordinate presets per layoutVariant so templates look & teach differently
      const layoutCoords = {
        'top-left': { tx: 0.44, ty: 0.14, sx: 0.8, sy: 0.25, p1x: 0.24, p1y: 0.56, p1r: -4, p2x: 0.78, p2y: 0.62, p2r: 3 },
        'split-diag': { tx: 0.52, ty: 0.17, sx: 0.22, sy: 0.3, p1x: 0.76, p1y: 0.48, p1r: 4, p2x: 0.24, p2y: 0.66, p2r: -3 },
        'bottom-pop': { tx: 0.5, ty: 0.2, sx: 0.78, sy: 0.72, p1x: 0.22, p1y: 0.5, p1r: -2, p2x: 0.76, p2y: 0.46, p2r: 2 },
        'center-hero': { tx: 0.5, ty: 0.15, sx: 0.5, sy: 0.34, p1x: 0.22, p1y: 0.62, p1r: -6, p2x: 0.78, p2y: 0.62, p2r: 6 },
        'frame-polaroid': { tx: 0.5, ty: 0.16, sx: 0.8, sy: 0.24, p1x: 0.28, p1y: 0.6, p1r: -5, p2x: 0.74, p2y: 0.58, p2r: 4 },
      }[spec.layoutVariant || 'top-left'];

      const firstSegEnd = Number((spec.scenes[0]?.durationSec || 3).toFixed(2));
      const thirdSegEnd = Number(
        (totalSpecDur - (spec.scenes[3]?.durationSec || 3)).toFixed(2)
      );

      const editableLayers: LayarSlottedLayer[] = [
        {
          id: `tmpl-l04-text-${spec.templateId}-${Date.now()}`,
          slotIndex: 3, // L04: Editable TextArt Title
          layerKind: 'text',
          mediaType: 'image',
          name: `TEXT · ${cleanTitle.slice(0, 18)}`,
          textContent: cleanTitle,
          textArtPresetId: spec.textArtPresetId || '1',
          src: titleSvgUrl,
          originalSrc: titleSvgUrl,
          x: layoutCoords.tx,
          y: layoutCoords.ty,
          scale: 0.84,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          crop: { x: 0, y: 0, w: 1, h: 1 },
          bgRemoved: false,
          bgThreshold: 42,
          startTime: 0,
          endTime: totalSpecDur,
          animations: spec.titleAnimation || ['fade-in-out'],
          accentColor: LAYER_ACCENT_COLORS[3],
        },
        {
          id: `tmpl-l03-sticker-${spec.templateId}-${Date.now()}`,
          slotIndex: 2, // L03: Varied Sticker Preset
          layerKind: 'sticker',
          mediaType: 'image',
          name: spec.stickerLabel || 'Pelekat · CTA',
          src: stickerUrl,
          originalSrc: stickerUrl,
          x: layoutCoords.sx,
          y: layoutCoords.sy,
          scale: 0.54,
          rotation: 0,
          opacity: 0.96,
          visible: true,
          locked: false,
          crop: { x: 0, y: 0, w: 1, h: 1 },
          bgRemoved: false,
          bgThreshold: 42,
          startTime: 0.4,
          endTime: totalSpecDur,
          animations: spec.stickerAnimation || ['pop-bounce'],
          accentColor: LAYER_ACCENT_COLORS[2],
        },
        {
          id: `tmpl-l02-scene-${spec.templateId}-${Date.now()}`,
          slotIndex: 1, // L02: Template's Own Disjoint Scene Illustration PiP
          layerKind: 'photo',
          mediaType: 'image',
          name: `Babak · ${spec.scenes[1]?.animalName || 'Visual Unik'}`,
          src: pipPhotoA,
          originalSrc: pipPhotoA,
          x: layoutCoords.p1x,
          y: layoutCoords.p1y,
          scale: 0.46,
          rotation: layoutCoords.p1r,
          opacity: 0.95,
          visible: true,
          locked: false,
          crop: { x: 0, y: 0, w: 1, h: 1 },
          bgRemoved: false,
          bgThreshold: 42,
          startTime: firstSegEnd,
          endTime: totalSpecDur,
          animations: spec.pipAnimation || ['slide-up-down', 'fade-in-out'],
          accentColor: LAYER_ACCENT_COLORS[1],
        },
        {
          id: `tmpl-l01-hero-${spec.templateId}-${Date.now()}`,
          slotIndex: 0, // L01: Template's Exclusive Hero Photo PiP
          layerKind: 'photo',
          mediaType: 'image',
          name: `Hero · ${spec.creatorHandle}`,
          src: pipPhotoB,
          originalSrc: pipPhotoB,
          x: layoutCoords.p2x,
          y: layoutCoords.p2y,
          scale: 0.44,
          rotation: layoutCoords.p2r,
          opacity: 0.95,
          visible: true,
          locked: false,
          crop: { x: 0, y: 0, w: 1, h: 1 },
          bgRemoved: false,
          bgThreshold: 42,
          startTime: 0,
          endTime: thirdSegEnd,
          animations: spec.pipAnimation || ['pan-zoom'],
          accentColor: LAYER_ACCENT_COLORS[0],
        },
      ];

      setLayers(editableLayers);
      setSelectedLayerId(editableLayers[0].id);
      setSelectedTimelineTrack('slot-3');
      setTextDraft(cleanTitle);

      // 3. Populate Sari Kata (Subtitles) synced to exact per-scene durations (10–20s total)
      let subCursor = 0;
      const newSubs: LayarSubtitleCue[] = spec.scenes.map((sc, idx) => {
        const sStart = Number(subCursor.toFixed(2));
        const sEnd =
          idx === spec.scenes.length - 1
            ? totalSpecDur
            : Number((subCursor + sc.durationSec - 0.05).toFixed(2));
        subCursor += sc.durationSec;
        return {
          id: `sub-${spec.templateId}-${idx}-${Date.now()}`,
          text: `${sc.floatingEmojis[0] || '✨'} ${sc.captionScript}`,
          startTime: sStart,
          endTime: sEnd,
        };
      });
      setSubtitles(newSubs);
      if (newSubs[0]) setSubtitleInput(newSubs[0].text);

      // 4. Assign UNIQUE BGM (Aud01) & UNIQUE SFX (Aud02) from the 24-track Audio Library
      const bgmMeta = LAYAR_AUDIO_LIBRARY.find((a) => a.id === spec.bgmPresetId);
      const sfxMeta = LAYAR_AUDIO_LIBRARY.find((a) => a.id === spec.sfxPresetId);
      void handleAssignSynthLoop(
        0,
        spec.bgmPresetId,
        `BGM · ${bgmMeta?.label || spec.bgmPresetId}`,
        totalSpecDur
      );
      void handleAssignSynthLoop(
        1,
        spec.sfxPresetId,
        `SFX · ${sfxMeta?.label || spec.sfxPresetId}`,
        totalSpecDur
      );

      setPlayhead(0.2);
      playheadRef.current = 0.2;
      setSubDrawer(null);
      showToast(
        `Templat "${spec.title}" (${totalSpecDur}s • ${spec.filterId} • ${bgmMeta?.label || spec.bgmPresetId}) dimuatkan!`
      );
    },
    [
      buildEditableTextArtDataUrl,
      buildSerializableProjectState,
      persistProjectSnapshot,
      pushUndoSnapshot,
      showToast,
    ]
  );

  // Automatically load initialLayarTemplateId when opened from Modul Templat or Studio Video Modal
  useEffect(() => {
    if (initialLayarTemplateId) {
      void handleLoadLayarVideoTemplate(initialLayarTemplateId);
      onClearInitialLayarTemplate?.();
    }
  }, [initialLayarTemplateId, handleLoadLayarVideoTemplate, onClearInitialLayarTemplate]);

  // Handler to open Bentang-Fail-Templat bottom sheet and load selected template into Layar
  const handleOpenBentangTemplatSheet = () => {
    openTemplatBottomSheet({
      currentModule: 'layar',
      onSelectTemplate: async (work, tmpl) => {
        try {
          if (tmpl.category === 'layar' || tmpl.id.startsWith('layar-')) {
            await handleLoadLayarVideoTemplate(tmpl.id);
            return;
          }
          if (work.type === 'bentang' && Array.isArray(work.slides) && work.slides.length > 0) {
            const slides = work.slides;
            pushUndoSnapshot();
            const firstSlideUrl = await renderSlideToLayerDataUrl(slides[0], 0, slides.length);
            setBaseClips([
              {
                id: `tmpl-base-${Date.now()}`,
                src: firstSlideUrl,
                mediaType: 'ppt',
                color: '#1E293B',
                name: `Templat · ${tmpl.title}`,
                startTime: 0,
                endTime: TIMELINE_DURATION_SEC,
              },
            ]);
            const maxOverlay = Math.min(slides.length - 1, MAX_LAYER_SLOTS);
            const overlayLayers: LayarSlottedLayer[] = [];
            for (let i = 0; i < maxOverlay; i++) {
              const sIdx = i + 1;
              const slideUrl = await renderSlideToLayerDataUrl(slides[sIdx], sIdx, slides.length);
              overlayLayers.push({
                id: `tmpl-layer-${Date.now()}-${i}`,
                slotIndex: i as LayarLayerSlotIndex,
                layerKind: 'ppt',
                mediaType: 'ppt',
                name: `${tmpl.title.slice(0, 12)} · S${sIdx + 1}`,
                src: slideUrl,
                originalSrc: slideUrl,
                x: 0.5,
                y: 0.5,
                scale: 0.85,
                rotation: 0,
                opacity: 1,
                visible: true,
                locked: false,
                crop: { x: 0, y: 0, w: 1, h: 1 },
                bgRemoved: false,
                bgThreshold: 42,
                startTime: Number((i * 1.2).toFixed(2)),
                endTime: TIMELINE_DURATION_SEC,
                animations: ['fade-in'],
                accentColor: LAYER_ACCENT_COLORS[i % LAYER_ACCENT_COLORS.length],
              });
            }
            if (overlayLayers.length > 0) {
              setLayers(overlayLayers);
              setSelectedLayerId(overlayLayers[0].id);
            } else {
              addLayerToSlot(`Templat · ${tmpl.title}`, firstSlideUrl, {
                kind: 'ppt',
                mediaType: 'ppt',
                scale: 0.88,
              });
            }
            showToast(`Templat "${tmpl.title}" (Bentang-Fail-Templat) dimuatkan ke Layar!`);
          } else {
            const cardUrl = createTextOverlayDataUrl(tmpl.title || 'Templat Studio', 'indigo-badge');
            addLayerToSlot(`Templat · ${tmpl.title}`, cardUrl, {
              kind: 'photo',
              mediaType: 'image',
              scale: 0.85,
            });
            showToast(`Templat "${tmpl.title}" dimasukkan ke Layar.`);
          }
        } catch {
          showToast('Gagal memuatkan templat.');
        }
      },
    });
  };

  // Release all highlights and hide all menus, drawers, and sliders ("pelaras")
  const releaseAllHighlightsAndMenus = () => {
    if (voiceRecorderRef.current && voiceRecorderRef.current.state !== 'inactive') {
      stopVoiceRecording();
    }
    setActiveBottomTab(null);
    setIsSuntingOverlayOpen(false);
    setIsSecondarySuntingOpen(false);
    setIsSecondarySuaraOpen(false);
    setIsSecondaryKesanOpen(false);
    setActiveSuntingTool(null);
    setActiveSuaraTool(null);
    setActiveKesanTool(null);
    setSubDrawer(null);
    setParamMode(null);
    setIsCropMode(false);
    setIsKaburTimesMenuOpen(false);
  };

  // Resolve target clip (selected timeline clip or active clip at playhead) for Stabil & Kabur
  const getActiveVisualClipTarget = ():
    | { kind: 'layer'; layer: LayarSlottedLayer }
    | { kind: 'base'; clip: LayarBaseClip }
    | null => {
    const curT = playheadRef.current;
    const findActiveBase = () =>
      baseClipsRef.current.find(
        (b) => b.id === selectedBaseClipId && b.endTime > b.startTime && Boolean(b.src)
      ) ||
      baseClipsRef.current.find(
        (b) => b.endTime > b.startTime && Boolean(b.src) && curT >= b.startTime && curT <= b.endTime
      ) ||
      baseClipsRef.current.find((b) => b.endTime > b.startTime && Boolean(b.src)) ||
      baseClipsRef.current.find((b) => b.id === selectedBaseClipId && b.endTime > b.startTime) ||
      baseClipsRef.current.find(
        (b) => b.endTime > b.startTime && curT >= b.startTime && curT <= b.endTime
      ) ||
      baseClipsRef.current.find((b) => b.endTime > b.startTime) ||
      null;

    const findActiveLayerAtPlayhead = () =>
      layersRef.current.find(
        (l) => l.visible && curT >= l.startTime && curT <= l.endTime && l.mediaType === 'video'
      ) ||
      layersRef.current.find((l) => l.visible && curT >= l.startTime && curT <= l.endTime) ||
      null;

    if (selectedTimelineTrack === 'base') {
      const targetBase = findActiveBase();
      if (targetBase && targetBase.src) {
        return { kind: 'base', clip: targetBase };
      }
      if (selectedLayer) {
        return { kind: 'layer', layer: selectedLayer };
      }
      const activeLayer = findActiveLayerAtPlayhead();
      if (activeLayer) {
        return { kind: 'layer', layer: activeLayer };
      }
      if (targetBase) {
        return { kind: 'base', clip: targetBase };
      }
      return null;
    }

    if (selectedTimelineTrack.startsWith('slot-') && selectedLayer) {
      return { kind: 'layer', layer: selectedLayer };
    }

    if (selectedLayer && curT >= selectedLayer.startTime && curT <= selectedLayer.endTime) {
      return { kind: 'layer', layer: selectedLayer };
    }

    const activeBase = findActiveBase();
    if (activeBase && activeBase.src) {
      return { kind: 'base', clip: activeBase };
    }

    const activeLayer = findActiveLayerAtPlayhead();
    if (activeLayer) {
      return { kind: 'layer', layer: activeLayer };
    }

    if (selectedLayer) {
      return { kind: 'layer', layer: selectedLayer };
    }

    if (activeBase) {
      return { kind: 'base', clip: activeBase };
    }

    return null;
  };

  const handleUpdateClipStabilize = (level: LayarStabilizeLevel) => {
    const target = getActiveVisualClipTarget();
    if (!target) {
      showToast('Pilih klip video atau imej terlebih dahulu untuk laras Stabil.');
      return;
    }
    pushUndoSnapshot();
    if (target.kind === 'layer') {
      const nextLayers = layersRef.current.map((l) =>
        l.id === target.layer.id ? { ...l, stabilizeLevel: level } : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);
    } else {
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === target.clip.id ? { ...b, stabilizeLevel: level } : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);
    }
    renderCanvasFrame(playheadRef.current);
  };

  const getKaburClipHistoryKey = (target: { kind: 'layer' | 'base'; layer?: LayarSlottedLayer; clip?: LayarBaseClip }): string =>
    target.kind === 'layer' ? `layer-${target.layer?.id || ''}` : `base-${target.clip?.id || ''}`;

  const pushKaburLocalSnapshot = (
    target: { kind: 'layer' | 'base'; layer?: LayarSlottedLayer; clip?: LayarBaseClip },
    cfg: LayarKaburConfig
  ) => {
    const key = getKaburClipHistoryKey(target);
    const prevStack = kaburLocalHistoryRef.current.get(key) || [];
    kaburLocalHistoryRef.current.set(key, [...prevStack.slice(-29), cloneKaburConfig(cfg)]);
    setKaburLocalHistoryTick((t) => t + 1);
  };

  const applyKaburConfigToClip = (
    target: { kind: 'layer'; layer: LayarSlottedLayer } | { kind: 'base'; clip: LayarBaseClip },
    nextCfg: LayarKaburConfig
  ) => {
    const mirroredTimes = mapIterationsToTimes(nextCfg.deblurIterations);
    const mirroredMotionBlur: LayarMotionBlurConfig = {
      blur: nextCfg.deblurAmount,
      blend: nextCfg.deblurBlend,
      times: mirroredTimes,
    };
    if (target.kind === 'layer') {
      const nextLayers = layersRef.current.map((l) =>
        l.id === target.layer.id
          ? {
              ...l,
              kaburConfig: cloneKaburConfig(nextCfg),
              deblurAmount: nextCfg.deblurAmount,
              blendAmount: nextCfg.deblurBlend,
              timesCount: mirroredTimes,
              motionBlur: mirroredMotionBlur,
            }
          : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);
    } else {
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === target.clip.id
          ? {
              ...b,
              kaburConfig: cloneKaburConfig(nextCfg),
              deblurAmount: nextCfg.deblurAmount,
              blendAmount: nextCfg.deblurBlend,
              timesCount: mirroredTimes,
              motionBlur: mirroredMotionBlur,
            }
          : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);
    }
    renderCanvasFrame(playheadRef.current);
  };

  const handleUpdateClipKabur = (
    patch: Partial<LayarKaburConfig>,
    recordLocalUndo = true
  ) => {
    const target = getActiveVisualClipTarget();
    if (!target) {
      showToast('Pilih klip video atau imej terlebih dahulu untuk laras Kabur.');
      return;
    }
    const cur = resolveClipKaburConfig(target.kind === 'layer' ? target.layer : target.clip);
    if (recordLocalUndo) {
      pushKaburLocalSnapshot(target, cur);
    }
    const nextCfg: LayarKaburConfig = {
      ...cur,
      ...patch,
      deblurAmount: Math.max(0, Math.min(100, Math.round(patch.deblurAmount ?? cur.deblurAmount))),
      deblurBlend: Math.max(0, Math.min(100, Math.round(patch.deblurBlend ?? cur.deblurBlend))),
      motionAngleDeg: Math.max(0, Math.min(180, Math.round(patch.motionAngleDeg ?? cur.motionAngleDeg))),
      motionLengthPx: Math.max(1, Math.min(24, Math.round(patch.motionLengthPx ?? cur.motionLengthPx))),
      motionStrength: Math.max(0, Math.min(100, Math.round(patch.motionStrength ?? cur.motionStrength))),
      motionBlend: Math.max(0, Math.min(100, Math.round(patch.motionBlend ?? cur.motionBlend))),
      blurAmount: Math.max(0, Math.min(100, Math.round(patch.blurAmount ?? cur.blurAmount))),
    };
    applyKaburConfigToClip(target, nextCfg);
  };

  const handleUndoKaburLocal = () => {
    const target = getActiveVisualClipTarget();
    if (!target) return;
    const key = getKaburClipHistoryKey(target);
    const stack = kaburLocalHistoryRef.current.get(key) || [];
    if (stack.length === 0) {
      showToast('Tiada langkah Kabur sebelumnya untuk diundur.');
      return;
    }
    const prevCfg = stack[stack.length - 1];
    kaburLocalHistoryRef.current.set(key, stack.slice(0, -1));
    setKaburLocalHistoryTick((t) => t + 1);
    applyKaburConfigToClip(target, prevCfg);
    showToast('Langkah Kabur terakhir diundur.');
  };

  const handleResetKaburLocal = () => {
    const target = getActiveVisualClipTarget();
    if (!target) return;
    const cur = resolveClipKaburConfig(target.kind === 'layer' ? target.layer : target.clip);
    const isTabModified =
      kaburPanelTab === 'deblur'
        ? cur.deblurAlgorithm !== 'unsharp' ||
          cur.deblurAmount !== 0 ||
          cur.deblurBlend !== 100 ||
          cur.deblurIterations !== 4
        : kaburPanelTab === 'motion'
        ? cur.motionEnabled ||
          !cur.motionAutoAngle ||
          cur.motionAngleDeg !== 0 ||
          cur.motionLengthPx !== 6 ||
          cur.motionStrength !== 0 ||
          cur.motionBlend !== 100
        : cur.blurAmount !== 0;
    if (!isTabModified) return;
    pushKaburLocalSnapshot(target, cur);
    const resetCfg: LayarKaburConfig =
      kaburPanelTab === 'deblur'
        ? {
            ...cur,
            deblurAlgorithm: 'unsharp',
            deblurAmount: 0,
            deblurBlend: 100,
            deblurIterations: 4,
          }
        : kaburPanelTab === 'motion'
        ? {
            ...cur,
            motionEnabled: false,
            motionAutoAngle: true,
            motionAngleDeg: 0,
            motionLengthPx: 6,
            motionStrength: 0,
            motionBlend: 100,
          }
        : {
            ...cur,
            blurAmount: 0,
          };
    applyKaburConfigToClip(target, resetCfg);
    showToast(
      kaburPanelTab === 'deblur'
        ? 'Tetapan Deblur ditetapkan semula.'
        : kaburPanelTab === 'motion'
        ? 'Tetapan Motion Blur ditetapkan semula.'
        : 'Tahap Kabur (Blur) ditetapkan semula.'
    );
  };

  // Dedicated 100% client-side Hapus Latar handlers (MediaPipe local cached model + offline Chroma Key)
  const applyBgRemovalConfigToClip = (
    target: { kind: 'layer'; layer: LayarSlottedLayer } | { kind: 'base'; clip: LayarBaseClip },
    nextCfg: LayarBgRemovalConfig
  ) => {
    const clean = cloneBgRemovalConfig(nextCfg);
    if (target.kind === 'layer') {
      const nextLayers = layersRef.current.map((l) =>
        l.id === target.layer.id ? { ...l, bgRemoval: clean } : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);
    } else {
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === target.clip.id ? { ...b, bgRemoval: clean } : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);
    }
    if (!clean.enabled) {
      clearClipBgMaskCache(
        target.kind === 'layer' ? `layer-${target.layer.id}` : `base-${target.clip.id}`
      );
    }
    if (clean.enabled && clean.mode === 'auto') {
      void ensureBgModelLoaded().then((ok) => {
        if (ok) renderCanvasFrame(playheadRef.current);
      });
    }
    renderCanvasFrame(playheadRef.current);
  };

  const handleUpdateClipBgRemoval = (patch: Partial<LayarBgRemovalConfig>, pushUndo = false) => {
    const target = getActiveVisualClipTarget();
    if (!target) {
      showToast('Pilih klip video atau imej terlebih dahulu untuk Hapus Latar.');
      return;
    }
    const cur = resolveClipBgRemovalConfig(target.kind === 'layer' ? target.layer : target.clip);
    if (pushUndo) {
      pushUndoSnapshot();
    }
    applyBgRemovalConfigToClip(target, { ...cur, ...patch });
  };

  const handleResetClipBgRemoval = () => {
    const target = getActiveVisualClipTarget();
    if (!target) return;
    pushUndoSnapshot();
    applyBgRemovalConfigToClip(target, { ...DEFAULT_BG_REMOVAL_CONFIG });
    showToast('Tetapan Hapus Latar ditetapkan semula.');
  };

  const handleUpdateClipDeblur = (
    patch: Partial<{
      deblurAmount: number;
      blendAmount: number;
      timesCount: LayarMotionBlurTimes;
    }>,
    recordUndo = false
  ) => {
    handleUpdateClipKabur(
      {
        ...(patch.deblurAmount !== undefined ? { deblurAmount: patch.deblurAmount } : {}),
        ...(patch.blendAmount !== undefined ? { deblurBlend: patch.blendAmount } : {}),
        ...(patch.timesCount !== undefined
          ? {
              deblurIterations:
                patch.timesCount <= 2
                  ? 2
                  : patch.timesCount <= 4
                  ? 4
                  : patch.timesCount <= 6
                  ? 8
                  : 12,
            }
          : {}),
      },
      recordUndo
    );
  };

  const getActiveClipOpticalFlow = (): LayarOpticalFlowValue => {
    const target = getActiveVisualClipTarget();
    if (!target) return 0;
    return target.kind === 'layer'
      ? normalizeOpticalFlowValue(target.layer.opticalFlow)
      : normalizeOpticalFlowValue(target.clip.opticalFlow);
  };

  const handleUpdateClipOpticalFlow = (val: LayarOpticalFlowValue, recordUndo = true) => {
    const normalized = normalizeOpticalFlowValue(val);
    const target = getActiveVisualClipTarget();
    if (!target) {
      showToast('Pilih klip video atau imej terlebih dahulu untuk laras Optical Flow.');
      return;
    }
    if (recordUndo) {
      pushUndoSnapshot();
    }
    if (target.kind === 'layer') {
      const nextLayers = layersRef.current.map((l) =>
        l.id === target.layer.id ? { ...l, opticalFlow: normalized } : l
      );
      layersRef.current = nextLayers;
      setLayers(nextLayers);
    } else {
      const nextBase = baseClipsRef.current.map((b) =>
        b.id === target.clip.id ? { ...b, opticalFlow: normalized } : b
      );
      baseClipsRef.current = nextBase;
      setBaseClips(nextBase);
    }
    renderCanvasFrame(playheadRef.current);
  };

  // Open Media/Asset Insert Picker Modal from Bottom Dock + Button (Auto-routes to next free layer)
  const handleOpenAddMedia = () => {
    setTargetSlotForAdd(null);
    setIsLayarInsertModalOpen(true);
  };

  // Bottom Navigation Tab Switch Handler (Click highlighted button again to release highlight & hide all menus/sliders)
  const handleSelectBottomTab = (tab: PrimaryBottomTab) => {
    if (bottomBarDragRef.current.dragged) {
      bottomBarDragRef.current.dragged = false;
      return;
    }

    if (tab === 'pusing90') {
      const currentT = playheadRef.current;
      const preferBase =
        selectedTimelineTrack === 'base' ||
        !selectedLayer;
      const targetBase =
        baseClipsRef.current.find((b) => b.id === selectedBaseClipId && Boolean(b.src)) ||
        baseClipsRef.current.find(
          (b) => Boolean(b.src) && currentT >= b.startTime && currentT <= b.endTime
        ) ||
        baseClipsRef.current.find((b) => Boolean(b.src)) ||
        null;

      if (!preferBase && selectedLayer) {
        if (selectedLayer.locked) {
          showToast(`Lapisan "${selectedLayer.name}" dikunci. Buka kunci untuk pusing 90°.`);
          return;
        }
        const nextDeg = (((Math.round(selectedLayer.rotation || 0) + 90) % 360) + 360) % 360;
        pushUndoSnapshot();
        updateSelectedLayer({ rotation: nextDeg });
        showToast(`"${selectedLayer.name}" dipusing kepada ${nextDeg}°.`);
        return;
      }

      if (targetBase) {
        const nextDeg = (((Math.round(targetBase.rotation || 0) + 90) % 360) + 360) % 360;
        pushUndoSnapshot();
        setBaseClips((prev) =>
          prev.map((clip) =>
            clip.id === targetBase.id ? { ...clip, rotation: nextDeg } : clip
          )
        );
        showToast(`"${targetBase.name || 'Media Utama'}" dipusing kepada ${nextDeg}°.`);
        return;
      }

      if (selectedLayer) {
        const nextDeg = (((Math.round(selectedLayer.rotation || 0) + 90) % 360) + 360) % 360;
        pushUndoSnapshot();
        updateSelectedLayer({ rotation: nextDeg });
        showToast(`"${selectedLayer.name}" dipusing kepada ${nextDeg}°.`);
        return;
      }

      showToast('Pilih imej atau video terlebih dahulu untuk dipusing 90°.');
      return;
    }

    const isCurrentlyHighlighted =
      (tab === 'sunting' && isSecondarySuntingOpen) ||
      (tab === 'suara' && isSecondarySuaraOpen) ||
      (tab === 'kesan_menu' && isSecondaryKesanOpen) ||
      (tab === 'potong' && isCropMode) ||
      activeBottomTab === tab ||
      (tab === 'tindihan' && subDrawer === 'susunan') ||
      (tab !== 'sunting' &&
        tab !== 'suara' &&
        tab !== 'kesan_menu' &&
        tab !== 'tindihan' &&
        subDrawer === tab);

    if (isCurrentlyHighlighted) {
      releaseAllHighlightsAndMenus();
      return;
    }

    setActiveBottomTab(tab);
    setActiveSuntingTool(null);
    setActiveSuaraTool(null);
    setActiveKesanTool(null);

    if (tab === 'sunting') {
      setSubDrawer(null);
      setParamMode(null);
      setIsSuntingOverlayOpen(false);
      setIsSecondarySuaraOpen(false);
      setIsSecondaryKesanOpen(false);
      setIsSecondarySuntingOpen(true);
      return;
    }

    if (tab === 'suara') {
      setSubDrawer(null);
      setParamMode(null);
      setIsSuntingOverlayOpen(false);
      setIsSecondarySuntingOpen(false);
      setIsSecondaryKesanOpen(false);
      setIsSecondarySuaraOpen(true);
      return;
    }

    if (tab === 'kesan_menu') {
      setSubDrawer(null);
      setParamMode(null);
      setIsSuntingOverlayOpen(false);
      setIsSecondarySuntingOpen(false);
      setIsSecondarySuaraOpen(false);
      setIsKaburTimesMenuOpen(false);
      setIsSecondaryKesanOpen(true);
      return;
    }

    setIsSuntingOverlayOpen(false);
    setIsSecondarySuntingOpen(false);
    setIsSecondarySuaraOpen(false);
    setIsSecondaryKesanOpen(false);

    if (tab === 'audio') {
      setParamMode('audio');
      setSubDrawer('audio');
    } else if (tab === 'bising') {
      setParamMode('bising');
      setSubDrawer('bising');
    } else if (tab === 'fps') {
      setParamMode(null);
      setSubDrawer('fps');
    } else if (tab === 'templat') {
      setSubDrawer('templat');
      setParamMode(null);
      handleOpenBentangTemplatSheet();
    } else if (tab === 'unsur') {
      setSubDrawer(null);
      setParamMode(null);
      openUnsurBottomSheet({
        currentModule: 'layar',
        onSelectUnsur: ({ dataUrl, title }) => {
          addLayerToSlot(title || 'Unsur', dataUrl, {
            mediaType: 'image',
          });
          setActiveBottomTab(null);
          showToast(`Unsur "${title || 'Unsur'}" berjaya dimasukkan ke Layar.`);
        },
      });
    } else if (tab === 'rakam') {
      setSubDrawer('rakam');
      setParamMode(null);
    } else if (tab === 'cutout') {
      setParamMode('latar');
      setSubDrawer('cutout');
      openLayarCutOutStudio();
    } else if (tab === 'teks') {
      if (selectedLayer && selectedLayer.layerKind === 'text') {
        setEditingTextArtLayerId(selectedLayer.id);
        setTextDraft(selectedLayer.textContent || 'Teks Anda');
        setSubDrawer('teks');
      } else {
        handleAddNewTextLayer({ text: textDraft.trim() || 'Teks Baharu' });
      }
      setParamMode(null);
    } else if (tab === 'tindihan') {
      setParamMode('kelegapan');
      setSubDrawer('susunan');
    } else if (tab === 'animasi') {
      setParamMode(null);
      setSubDrawer('animasi');
    } else if (tab === 'kesan') {
      setParamMode(null);
      setSubDrawer('kesan');
    } else if (tab === 'sarikata') {
      setParamMode(null);
      setSubDrawer('sarikata');
    } else if (tab === 'penapis') {
      setParamMode(null);
      setSubDrawer('penapis');
    } else if (tab === 'laras') {
      setParamMode('laras');
      setSubDrawer('laras');
    } else if (tab === 'pelekat') {
      setParamMode(null);
      setSubDrawer('pelekat');
    } else if (tab === 'potong') {
      setParamMode('potong');
      setSubDrawer('potong');
      openLayarCropStudio();
    } else if (tab === 'diahan') {
      setParamMode('diahan');
      setSubDrawer('diahan');
    } else if (tab === 'latar') {
      setParamMode('latar');
      setSubDrawer('latar');
    } else if (tab === 'nisbah') {
      setParamMode(null);
      setSubDrawer('nisbah');
    } else if (tab === 'transkrip') {
      setParamMode(null);
      setSubDrawer('transkrip');
    } else if (tab === 'sains') {
      setParamMode(null);
      setSubDrawer('sains');
    } else if (tab === 'stabil') {
      setParamMode(null);
      setIsKaburTimesMenuOpen(false);
      setSubDrawer('stabil');
    } else if (tab === 'kabur') {
      setParamMode(null);
      setIsKaburTimesMenuOpen(false);
      setSubDrawer('kabur');
    } else if (tab === 'hapuslatar') {
      setParamMode(null);
      setIsKaburTimesMenuOpen(false);
      setSubDrawer('hapuslatar');
    }
  };

  const handleShareProject = useCallback(async () => {
    const summary = `Projek Layar: ${projectTitle} (${aspectRatio}, ${layers.length} lapisan, ${playbackSpeed}x)`;
    try {
      const exportedVid = lastExportedVideoRef.current;
      if (exportedVid && exportedVid.blob.size > 0 && typeof navigator.share === 'function') {
        const strictMime: 'video/mp4' | 'video/webm' =
          exportedVid.mimeType === 'video/mp4' ? 'video/mp4' : 'video/webm';
        const strictExt = strictMime === 'video/mp4' ? 'mp4' : 'webm';
        const safeShareName = exportedVid.fileName.endsWith(`.${strictExt}`)
          ? exportedVid.fileName
          : `layar-video.${strictExt}`;
        const videoFile = new File([exportedVid.blob], safeShareName, {
          type: strictMime,
        });
        if (
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [videoFile] })
        ) {
          await navigator.share({
            title: projectTitle,
            text: `${summary} (${strictMime})`,
            files: [videoFile],
          });
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: projectTitle, text: summary });
        return;
      }
      await navigator.clipboard.writeText(summary);
      showToast('Pautan ringkasan projek disalin ke papan keratan.');
    } catch {
      showToast(summary);
    }
  }, [projectTitle, aspectRatio, layers.length, playbackSpeed, showToast]);

  const prevShareSignalRef = useRef(shareSignal);
  useEffect(() => {
    if (shareSignal !== prevShareSignalRef.current) {
      prevShareSignalRef.current = shareSignal;
      void handleShareProject();
    }
  }, [shareSignal, handleShareProject]);

  const prevExportSignalRef = useRef(exportSignal);
  useEffect(() => {
    if (exportSignal !== prevExportSignalRef.current) {
      prevExportSignalRef.current = exportSignal;
      if (isExportingRef.current) {
        handleCancelExport();
      } else {
        void handleExportWebM(exportFormat);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exportSignal, exportFormat]);

  const prevSettingsSignalRef = useRef(settingsSignal);
  useEffect(() => {
    if (settingsSignal !== prevSettingsSignalRef.current) {
      prevSettingsSignalRef.current = settingsSignal;
      setIsSettingsModalOpen(true);
    }
  }, [settingsSignal]);

  const prevResolutionSignalRef = useRef(resolutionSignal);
  useEffect(() => {
    if (resolutionSignal !== prevResolutionSignalRef.current) {
      prevResolutionSignalRef.current = resolutionSignal;
      setIsResolusiModalOpen(true);
    }
  }, [resolutionSignal]);

  const prevProjectsSignalRef = useRef(projectsSignal);
  useEffect(() => {
    if (projectsSignal !== prevProjectsSignalRef.current) {
      prevProjectsSignalRef.current = projectsSignal;
      setIsProjectsModalOpen(true);
    }
  }, [projectsSignal]);

  const prevSaveProjectSignalRef = useRef(saveProjectSignal);
  useEffect(() => {
    if (saveProjectSignal !== prevSaveProjectSignalRef.current) {
      prevSaveProjectSignalRef.current = saveProjectSignal;
      void handleManualSaveProject();
    }
  }, [saveProjectSignal, handleManualSaveProject]);

  // Refresh storage usage report & project index whenever Settings or Projek Saya / Draf modal opens
  useEffect(() => {
    if (!isSettingsModalOpen && !isProjectsModalOpen) return;
    let active = true;
    void (async () => {
      const [list, report] = await Promise.all([
        loadLayarProjectsIndex(),
        estimatePejabatStorageUsage(),
      ]);
      if (!active) return;
      setSavedProjectsList(list);
      setStorageReport(report);
    })();
    return () => {
      active = false;
    };
  }, [isSettingsModalOpen, isProjectsModalOpen]);

  const playheadPx = Math.max(
    0,
    Math.min(totalProjectDuration * pixelsPerSecond, playhead * pixelsPerSecond)
  );
  const zoomMultiplierDisplay = pixelsPerSecond / Math.max(0.0001, fitPixelsPerSecond);

  const timelineRulerTicks = useMemo(() => {
    const dur = Math.max(TIMELINE_DURATION_SEC, totalProjectDuration);
    const pps = Math.max(0.0001, pixelsPerSecond);
    const minLabelGapPx = dur >= 3600 ? 88 : 68;
    const minStepSec = minLabelGapPx / pps;
    const niceSteps = [
      1, 2, 3, 5, 10, 15, 30,
      60, 120, 180, 300, 600, 900, 1800, 3600, 7200,
    ];
    const step =
      niceSteps.find((s) => s >= minStepSec) || Math.ceil(minStepSec / 3600) * 3600;
    const ticks: number[] = [];
    for (let t = 0; t <= dur; t += step) {
      const rounded = Number(t.toFixed(1));
      if (rounded > 0 && (dur - rounded) * pps < minLabelGapPx * 0.72 && rounded < dur) {
        continue;
      }
      ticks.push(rounded);
    }
    const endRounded = Number(dur.toFixed(1));
    if (
      ticks.length === 0 ||
      (ticks[ticks.length - 1] < endRounded - 0.05 &&
        (endRounded - ticks[ticks.length - 1]) * pps >= 42)
    ) {
      ticks.push(endRounded);
    }
    return ticks;
  }, [totalProjectDuration, pixelsPerSecond]);

  const canvasCssAspectRatio =
    aspectRatio === '16:9'
      ? '16 / 9'
      : aspectRatio === '9:16'
      ? '9 / 16'
      : aspectRatio === '4:5'
      ? '4 / 5'
      : aspectRatio === '4:3'
      ? '4 / 3'
      : aspectRatio === '21:9'
      ? '21 / 9'
      : '1 / 1';

  // Slot track display order: L10 -> L01
  const orderedSlots: readonly LayarLayerSlotIndex[] = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
  const nextEmptyLayerSlot: LayarLayerSlotIndex | null =
    LAYER_SLOT_INDICES.find((idx) => !layers.some((l) => l.slotIndex === idx)) ?? null;
  const nextEmptyAudioSlot: LayarAudioSlotIndex | null =
    AUDIO_SLOT_INDICES.find((idx) => !audioTracks.some((t) => t.slotIndex === idx)) ?? null;
  const isVisualClipDragging = Boolean(activeClipDrag && activeClipDrag.sourceKind !== 'audio');
  const isAudioClipDragging = Boolean(activeClipDrag && activeClipDrag.sourceKind === 'audio');
  const visibleLayerSlots = orderedSlots.filter(
    (slotIdx) =>
      layers.some((l) => l.slotIndex === slotIdx) ||
      (isVisualClipDragging && nextEmptyLayerSlot === slotIdx)
  );
  const visibleAudioSlots = AUDIO_SLOT_INDICES.filter(
    (slotIdx) =>
      slotIdx === 0 ||
      audioTracks.some((t) => t.slotIndex === slotIdx) ||
      (isAudioClipDragging && nextEmptyAudioSlot === slotIdx)
  );

  const renderDraggedClipPreview = (laneKey: string) => {
    if (!activeClipDrag || activeClipDrag.targetTrackKey !== laneKey) return null;
    const leftPx = Math.max(0, activeClipDrag.currentStartTime * pixelsPerSecond);
    const widthPx = Math.max(24, activeClipDrag.duration * pixelsPerSecond);
    const isAudioPreview = activeClipDrag.sourceKind === 'audio';
    return (
      <div
        style={{
          left: `${leftPx}px`,
          width: `${widthPx}px`,
          pointerEvents: 'none',
        }}
        className={`absolute ${
          isAudioPreview ? 'top-0.5 bottom-0.5' : 'top-1 bottom-1'
        } rounded-md border-2 border-[#475569] ring-2 ring-[#94A3B8]/60 shadow-[0_10px_24px_rgba(15,23,42,0.28)] scale-[1.03] z-30 flex items-center overflow-hidden select-none ${
          isAudioPreview
            ? activeClipDrag.isAudioGreen
              ? 'bg-[#A7F3D0]'
              : 'bg-[#E9D5FF]'
            : activeClipDrag.sourceKind === 'base'
            ? 'bg-[#CBD5E1]'
            : 'bg-white'
        }`}
      >
        <div className="flex-1 h-full flex items-center gap-1 px-1.5 overflow-hidden">
          {!isAudioPreview && activeClipDrag.thumbnailSrc ? (
            <img
              src={activeClipDrag.thumbnailSrc}
              alt={activeClipDrag.clipLabel}
              className="h-6 w-8 rounded-xs object-cover border border-[#64748B]/70 shrink-0 bg-slate-200"
            />
          ) : isAudioPreview ? (
            activeClipDrag.isAudioGreen ? (
              <Mic className="w-3.5 h-3.5 text-[#047857] shrink-0" />
            ) : (
              <Music className="w-3.5 h-3.5 text-[#7E22CE] shrink-0" />
            )
          ) : (
            <div
              className="h-6 w-6 rounded-xs border border-[#64748B]/70 shrink-0 flex items-center justify-center"
              style={{ backgroundColor: activeClipDrag.color || '#E2E8F0' }}
            >
              <Film className="w-3 h-3 text-[#475569]" />
            </div>
          )}
          <span className="text-[10px] font-black uppercase tracking-tight truncate text-slate-900">
            {activeClipDrag.clipLabel}
          </span>
          <span className="ml-auto px-1 py-0.5 rounded bg-[#475569] text-white text-[9px] font-mono font-bold tabular-nums shrink-0">
            {formatTimecode(activeClipDrag.currentStartTime)}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      className="w-full h-full max-h-full flex-1 min-h-0 overflow-hidden flex flex-col select-none"
      style={{
        height: '100%',
        maxHeight: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'linear-gradient(180deg, #F8FAFC 0%, #EEF2F6 42%, #E8EDF4 42.1%, #E2E8F0 100%)',
      }}
    >
      {/* Hidden File Inputs (.mp4, .webm, .svg, .ppt, .pptx, .jpg, .jpeg, .png) */}
      <input
        ref={photoUploadInputRef}
        type="file"
        accept={ACCEPT_LAYAR_MEDIA_FILES}
        onChange={handlePhotoUpload}
        className="hidden"
      />
      <input
        ref={baseUploadInputRef}
        type="file"
        multiple
        accept={ACCEPT_LAYAR_IMPORT_FILES}
        onChange={(e) => {
          const picked = Array.from(e.target.files || []);
          e.target.value = '';
          if (picked.length === 0) return;
          if (picked.length === 1) {
            void processUploadedMediaFile(picked[0], 'base');
          } else {
            void importDeviceFilesToVidTrack(picked);
          }
        }}
        className="hidden"
      />
      <input
        ref={audioUploadDynamicRef}
        type="file"
        accept={ACCEPT_LAYAR_AUDIO_FILES}
        onChange={(e) => handleAudioFileUpload(audioUploadTargetSlotRef.current, e)}
        className="hidden"
      />
      <input
        ref={projectImportInputRef}
        type="file"
        accept={ACCEPT_LAYAR_PROJECT_FILES}
        onChange={handleImportProjectFile}
        className="hidden"
      />

      {/* ====================================================================
          ZONE 2: ALWAYS-VISIBLE VIDEO PREVIEW CANVAS (supports Full Screen Toggle)
          ==================================================================== */}
      <section
        aria-label={isFullscreen ? 'Pratonton Video Layar (Skrin Penuh)' : 'Pratonton Video Layar'}
        onPointerDownCapture={handlePreviewPointerDownCapture}
        onPointerMoveCapture={handlePreviewPointerMoveCapture}
        onPointerUpCapture={handlePreviewPointerUpCapture}
        onPointerCancelCapture={handlePreviewPointerUpCapture}
        onWheel={handlePreviewWheel}
        onDoubleClick={handleResetPreviewZoom}
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#0F172A] p-3 sm:p-5 flex flex-col justify-between items-center touch-none overflow-hidden select-none shadow-2xl'
            : 'w-full bg-gradient-to-b from-[#F8FAFC] to-[#E9EEF5] px-2 pt-0 pb-1 flex flex-col items-center justify-center relative touch-none overflow-hidden select-none'
        }
        style={
          isFullscreen
            ? undefined
            : {
                flex: '1 1 50%',
                minHeight: '50%',
                maxHeight: '50%',
                height: '50%',
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }
        }
      >
        {/* Fullscreen Top Navigation Bar with Exit Full Screen Button */}
        {isFullscreen ? (
          <div className="w-full flex items-center justify-between gap-3 shrink-0 mb-2 max-w-5xl z-10">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#1E293B] bg-[#F8FAFC]/95 px-2.5 py-1 rounded-lg border border-[#CBD5E1] shadow-sm">
                {projectTitle}
              </span>
              <span className="text-[11px] font-bold text-[#334155] bg-[#E2E8F0] px-2 py-0.5 rounded border border-[#CBD5E1] tabular-nums">
                {aspectRatio} · {playbackSpeed}x
              </span>
            </div>

            {/* Exit Full Screen Button at Top Right */}
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-white text-[#1E293B] text-xs font-bold flex items-center gap-2 border border-[#CBD5E1] shadow-xl cursor-pointer transition-all active:scale-95"
              title="Keluar Skrin Penuh (Exit Full Screen)"
              aria-label="Keluar Skrin Penuh"
            >
              <Minimize2 className="w-4 h-4 text-[#475569]" />
              <span>Keluar Skrin Penuh</span>
            </button>
          </div>
        ) : (
          <>
            {/* Subtle top corner aspect / speed readout in normal view */}
            <div className="absolute top-1 left-2.5 z-10 text-[10px] font-bold text-[#334155] bg-white/85 backdrop-blur-xs border border-[#CBD5E1] px-1.5 py-0.5 rounded tabular-nums pointer-events-none shadow-xs">
              {aspectRatio} · {playbackSpeed}x
            </div>

            {/* Zoom Reset Pill when pinched in/out */}
            {Math.abs(previewZoom - 1) > 0.03 && (
              <button
                type="button"
                onClick={handleResetPreviewZoom}
                className="absolute top-1 right-2.5 z-20 text-[10px] font-bold text-white bg-[#475569] hover:bg-[#334155] px-2 py-0.5 rounded shadow-sm cursor-pointer tabular-nums"
              >
                {previewZoom.toFixed(1)}x · Set Semula
              </button>
            )}

            {isCropMode && (
              <div className="absolute bottom-2 right-2.5 z-20 flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-[#334155] bg-white/95 border border-[#CBD5E1] px-2 py-0.5 rounded shadow-xs">
                  Mod Potong Aktif
                </span>
                <button
                  type="button"
                  onClick={() => setIsCropMode(false)}
                  className="text-[10px] font-bold bg-[#475569] hover:bg-[#334155] text-white px-2 py-0.5 rounded cursor-pointer shadow-xs"
                >
                  Selesai
                </button>
              </div>
            )}
          </>
        )}

        {/* Central Canvas Container */}
        <div
          className={
            isFullscreen
              ? 'relative flex-1 w-full max-h-[calc(100vh-140px)] flex items-center justify-center overflow-hidden my-auto'
              : 'relative flex items-center justify-center rounded-b-lg overflow-hidden shadow-[0_8px_24px_rgba(100,116,139,0.22)] border-x border-b border-[#CBD5E1] bg-[#0F172A] max-h-full max-w-full'
          }
          style={
            isFullscreen
              ? undefined
              : {
                  aspectRatio: canvasCssAspectRatio,
                  height: '100%',
                  maxHeight: '100%',
                  maxWidth: '100%',
                  width: 'auto',
                }
          }
        >
          <div
            className={
              isFullscreen
                ? 'relative flex items-center justify-center rounded-xl overflow-hidden shadow-2xl border border-slate-700 bg-slate-950'
                : 'relative w-full h-full flex items-center justify-center transition-transform duration-75 ease-out will-change-transform'
            }
            style={
              isFullscreen
                ? {
                    aspectRatio: canvasCssAspectRatio,
                    height: '100%',
                    maxHeight: '100%',
                    maxWidth: '100%',
                    width: 'auto',
                  }
                : {
                    transform: `translate(${previewPan.x}px, ${previewPan.y}px) scale(${previewZoom})`,
                    transformOrigin: 'center center',
                  }
            }
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              style={{ objectFit: 'contain' }}
              className="w-full h-full object-contain block touch-none cursor-crosshair"
            />

            {/* INTERACTIVE TOPENG (MASK) HANDLES OVERLAY */}
            {!isExporting &&
              subDrawer === 'topeng' &&
              activeMaskTarget?.mask &&
              activeMaskTarget.mask.type !== 'none' &&
              (() => {
                const m = activeMaskTarget.mask;
                const dims = ASPECT_RATIO_DIMENSIONS[aspectRatio];
                const W = dims.width;
                const H = dims.height;
                const g = getMaskHandleGeometry(m, W, H);
                const rotDeg = m.rotation;
                const strokeColor = '#FACC15'; // high-contrast yellow guide line
                const accentColor = '#7C3AED'; // purple handle accent
                const handleR = Math.max(10, Math.round(Math.min(W, H) * 0.017));
                const showWidthResize =
                  m.type === 'circle' || m.type === 'rectangle' || m.type === 'heart';
                const showHeightResize =
                  m.type === 'mirror' ||
                  m.type === 'circle' ||
                  m.type === 'rectangle' ||
                  m.type === 'heart';
                const showCornerResize =
                  m.type === 'circle' || m.type === 'rectangle' || m.type === 'heart';
                const minDim = Math.min(W, H);
                const rx = Math.max(6, m.width * minDim * 0.5);
                const ry = Math.max(6, m.height * minDim * 0.5);
                const rectW = Math.max(12, m.width * W);
                const rectH = Math.max(12, m.height * H);
                const rectCornerR = Math.max(
                  0,
                  Math.min(Math.min(rectW, rectH) * 0.5, (m.radius / 100) * Math.min(rectW, rectH) * 0.5)
                );
                const heartW = Math.max(14, m.width * minDim);
                const heartH = Math.max(14, m.height * minDim);
                const hTopY = -heartH * 0.42;
                const hBotY = heartH * 0.52;
                const heartD = `M 0 ${hBotY} C ${-heartW * 0.58} ${heartH * 0.14}, ${-heartW * 0.56} ${-heartH * 0.44}, 0 ${hTopY + heartH * 0.18} C ${heartW * 0.56} ${-heartH * 0.44}, ${heartW * 0.58} ${heartH * 0.14}, 0 ${hBotY} Z`;

                return (
                  <div
                    ref={maskOverlayRef}
                    onPointerDown={handleMaskOverlayPointerDown}
                    style={{ touchAction: 'none' }}
                    className="absolute inset-0 z-20 pointer-events-auto select-none touch-none"
                  >
                    {(maskAngleBadge || maskScaleBadge) && (
                      <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-amber-400/80 text-white text-[11px] font-bold shadow-lg tabular-nums">
                        {maskAngleBadge && (
                          <span className="text-amber-300">{maskAngleBadge}</span>
                        )}
                        {maskAngleBadge && maskScaleBadge && (
                          <span className="text-slate-400">·</span>
                        )}
                        {maskScaleBadge && (
                          <span className="text-violet-200">{maskScaleBadge}</span>
                        )}
                      </div>
                    )}
                    <svg
                      viewBox={`0 0 ${W} ${H}`}
                      className="w-full h-full overflow-visible"
                    >
                      {/* Rotated guide outline & drag body */}
                      <g transform={`translate(${g.cx}, ${g.cy}) rotate(${rotDeg})`}>
                        {m.type === 'split' && (
                          <>
                            <line
                              x1={-W * 1.5}
                              y1={0}
                              x2={W * 1.5}
                              y2={0}
                              stroke={strokeColor}
                              strokeWidth={3.5}
                              strokeDasharray="10 6"
                            />
                            <line
                              x1={-W * 1.5}
                              y1={0}
                              x2={W * 1.5}
                              y2={0}
                              stroke="transparent"
                              strokeWidth={44}
                              className="pointer-events-auto cursor-move"
                              onPointerDown={(e) => handleMaskHandlePointerDown(e, 'move')}
                            />
                          </>
                        )}
                        {m.type === 'mirror' && (
                          <>
                            <rect
                              x={-W * 1.5}
                              y={-g.boxH * 0.5}
                              width={W * 3}
                              height={g.boxH}
                              fill="rgba(250,204,21,0.06)"
                              stroke={strokeColor}
                              strokeWidth={3}
                              strokeDasharray="10 6"
                              className="pointer-events-auto cursor-move"
                              onPointerDown={(e) => handleMaskHandlePointerDown(e, 'move')}
                            />
                          </>
                        )}
                        {m.type === 'circle' && (
                          <ellipse
                            cx={0}
                            cy={0}
                            rx={rx}
                            ry={ry}
                            fill="rgba(250,204,21,0.06)"
                            stroke={strokeColor}
                            strokeWidth={3}
                            className="pointer-events-auto cursor-move"
                            onPointerDown={(e) => handleMaskHandlePointerDown(e, 'move')}
                          />
                        )}
                        {m.type === 'rectangle' && (
                          <rect
                            x={-rectW * 0.5}
                            y={-rectH * 0.5}
                            width={rectW}
                            height={rectH}
                            rx={rectCornerR}
                            ry={rectCornerR}
                            fill="rgba(250,204,21,0.06)"
                            stroke={strokeColor}
                            strokeWidth={3}
                            className="pointer-events-auto cursor-move"
                            onPointerDown={(e) => handleMaskHandlePointerDown(e, 'move')}
                          />
                        )}
                        {m.type === 'heart' && (
                          <path
                            d={heartD}
                            fill="rgba(250,204,21,0.06)"
                            stroke={strokeColor}
                            strokeWidth={3}
                            className="pointer-events-auto cursor-move"
                            onPointerDown={(e) => handleMaskHandlePointerDown(e, 'move')}
                          />
                        )}

                        {/* Center Move Dot */}
                        <circle
                          cx={0}
                          cy={0}
                          r={handleR * 0.72}
                          fill="#FFFFFF"
                          stroke={strokeColor}
                          strokeWidth={3}
                          className="pointer-events-auto cursor-move"
                          onPointerDown={(e) => handleMaskHandlePointerDown(e, 'move')}
                        />
                      </g>

                      {/* Stem + Rotate Handle */}
                      <line
                        x1={g.cx}
                        y1={g.cy}
                        x2={g.rotateHandle.x}
                        y2={g.rotateHandle.y}
                        stroke={accentColor}
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                      />
                      <g
                        transform={`translate(${g.rotateHandle.x}, ${g.rotateHandle.y})`}
                        className="pointer-events-auto cursor-grab active:cursor-grabbing"
                        onPointerDown={(e) => handleMaskHandlePointerDown(e, 'rotate')}
                      >
                        <circle
                          cx={0}
                          cy={0}
                          r={handleR * 1.15}
                          fill={accentColor}
                          stroke="#FFFFFF"
                          strokeWidth={3}
                        />
                        <path
                          d={`M ${-handleR * 0.45} 0 A ${handleR * 0.45} ${handleR * 0.45} 0 1 1 ${handleR * 0.15} ${-handleR * 0.42}`}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                        />
                      </g>

                      {/* Live Angle Badge */}
                      <g transform={`translate(${g.rotateHandle.x}, ${g.rotateHandle.y - handleR * 2.15})`}>
                        <rect
                          x={-30}
                          y={-13}
                          width={60}
                          height={24}
                          rx={12}
                          fill="rgba(15, 23, 42, 0.88)"
                          stroke={maskAngleBadge ? strokeColor : 'rgba(255,255,255,0.28)'}
                          strokeWidth={1.5}
                        />
                        <text
                          x={0}
                          y={3}
                          textAnchor="middle"
                          fill={maskAngleBadge ? strokeColor : '#FFFFFF'}
                          fontSize={13}
                          fontWeight="bold"
                        >
                          {maskAngleBadge || formatMaskAngleDeg(m.rotation)}
                        </text>
                      </g>

                      {/* Feather Pull Arrow Handle */}
                      <line
                        x1={g.cx}
                        y1={g.cy}
                        x2={g.featherHandle.x}
                        y2={g.featherHandle.y}
                        stroke={strokeColor}
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        opacity={0.75}
                      />
                      <g
                        transform={`translate(${g.featherHandle.x}, ${g.featherHandle.y})`}
                        className="pointer-events-auto cursor-ns-resize"
                        onPointerDown={(e) => handleMaskHandlePointerDown(e, 'feather')}
                      >
                        <circle
                          cx={0}
                          cy={0}
                          r={handleR * 1.05}
                          fill={strokeColor}
                          stroke="#0F172A"
                          strokeWidth={2.5}
                        />
                        <path
                          d={`M ${-handleR * 0.4} ${-handleR * 0.15} L 0 ${handleR * 0.35} L ${handleR * 0.4} ${-handleR * 0.15}`}
                          fill="none"
                          stroke="#0F172A"
                          strokeWidth={2.8}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </g>
                      {maskFeatherBadge && (
                        <g transform={`translate(${g.featherHandle.x}, ${g.featherHandle.y + handleR * 2.15})`}>
                          <rect
                            x={-30}
                            y={-12}
                            width={60}
                            height={22}
                            rx={11}
                            fill="rgba(15, 23, 42, 0.9)"
                            stroke={strokeColor}
                            strokeWidth={1.5}
                          />
                          <text
                            x={0}
                            y={3}
                            textAnchor="middle"
                            fill={strokeColor}
                            fontSize={12}
                            fontWeight="bold"
                          >
                            {maskFeatherBadge}
                          </text>
                        </g>
                      )}

                      {/* Resize Handles */}
                      {showWidthResize && (
                        <rect
                          x={g.resizeRight.x - handleR * 0.85}
                          y={g.resizeRight.y - handleR * 0.85}
                          width={handleR * 1.7}
                          height={handleR * 1.7}
                          rx={4}
                          fill="#FFFFFF"
                          stroke={strokeColor}
                          strokeWidth={3}
                          className="pointer-events-auto cursor-ew-resize"
                          onPointerDown={(e) => handleMaskHandlePointerDown(e, 'resize-right')}
                        />
                      )}
                      {showHeightResize && (
                        <rect
                          x={g.resizeBottom.x - handleR * 0.85}
                          y={g.resizeBottom.y - handleR * 0.85}
                          width={handleR * 1.7}
                          height={handleR * 1.7}
                          rx={4}
                          fill="#FFFFFF"
                          stroke={strokeColor}
                          strokeWidth={3}
                          className="pointer-events-auto cursor-ns-resize"
                          onPointerDown={(e) => handleMaskHandlePointerDown(e, 'resize-bottom')}
                        />
                      )}
                      {showCornerResize && (
                        <circle
                          cx={g.resizeCorner.x}
                          cy={g.resizeCorner.y}
                          r={handleR * 0.95}
                          fill={strokeColor}
                          stroke="#FFFFFF"
                          strokeWidth={3}
                          className="pointer-events-auto cursor-nwse-resize"
                          onPointerDown={(e) => handleMaskHandlePointerDown(e, 'resize-corner')}
                        />
                      )}
                    </svg>
                  </div>
                );
              })()}
          </div>

          {/* LOADING SPINNER / PROGRESS NOTIFICATION OVERLAY DURING WEBM / MP4 EXPORT */}
          {isExporting && (
            <div className="absolute inset-0 z-40 bg-slate-900/85 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center select-none">
              <div className="w-11 h-11 rounded-full border-4 border-slate-400/40 border-t-white animate-spin mb-2.5" />
              <div className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
                Sedang menjana video ({exportFormatChoice.toUpperCase()})... {exportProgress}%
              </div>
              <div className="text-[10px] font-mono text-slate-200 mt-0.5">
                {exportMimeLabel} · {exportActiveFps} FPS Tetap
                {exportFrameLabel ? ` · ${exportFrameLabel}` : ''}
              </div>
              <div className="w-48 sm:w-60 h-2 bg-slate-700 rounded-full overflow-hidden border border-slate-500 mt-2.5">
                <div
                  className="h-full bg-[#CBD5E1] transition-all duration-150"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
              <button
                type="button"
                onClick={handleCancelExport}
                className="mt-3 px-3 py-1 rounded-lg bg-red-600/90 hover:bg-red-500 text-white text-[11px] font-bold cursor-pointer shadow-md"
              >
                Batal Eksport
              </button>
            </div>
          )}
        </div>

        {/* Fullscreen Bottom Playback Dock with Exit Full Screen Button */}
        {isFullscreen && (
          <div className="w-full max-w-2xl shrink-0 mt-2 bg-[#F8FAFC]/95 backdrop-blur-md border border-[#CBD5E1] rounded-2xl px-4 py-2 flex items-center justify-between gap-3 shadow-2xl z-10">
            {/* Play/Pause */}
            <button
              type="button"
              onClick={() => void handleTogglePlay()}
              disabled={isExporting}
              className="w-9 h-9 rounded-xl bg-[#475569] hover:bg-[#334155] text-white flex items-center justify-center cursor-pointer shadow-md transition-all active:scale-95 shrink-0"
              title={isPlaying ? 'Jeda' : 'Main'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            {/* Scrubber slider and timecode */}
            <div className="flex-1 flex items-center gap-2.5 min-w-0">
              <input
                type="range"
                min={0}
                max={totalProjectDuration}
                step={0.05}
                value={playhead}
                onChange={(e) => {
                  const t = Number(e.target.value);
                  void handleSeek(t);
                }}
                className="flex-1 accent-[#475569] cursor-pointer h-1.5"
              />
              <div className="text-xs font-bold tabular-nums whitespace-nowrap text-[#1E293B] shrink-0">
                <span>{formatTimecode(playhead)}</span>
                <span className="text-[#64748B] font-medium"> / {formatTimecode(totalProjectDuration)}</span>
              </div>
            </div>

            {/* Exit Full Screen Button in transport bar */}
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="px-3 py-1.5 rounded-xl bg-[#E2E8F0] hover:bg-[#CBD5E1] border border-[#94A3B8] text-[#1E293B] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm shrink-0"
              title="Keluar Skrin Penuh (Exit Full Screen)"
              aria-label="Keluar Skrin Penuh"
            >
              <Minimize2 className="w-3.5 h-3.5 text-[#475569]" />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </section>

      {/* Hidden offscreen live SVG renderer for editable TextArt updates */}
      <div
        ref={liveTextArtRenderRef}
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-[640px] h-[240px] pointer-events-none opacity-0 overflow-hidden"
      >
        <TextArtSvg
          presetId={selectedLayer?.textArtPresetId || 'r1c1'}
          text={textDraft || selectedLayer?.textContent || 'Teks Anda'}
        />
      </div>

      {/* ====================================================================
          BOTTOM PANEL (TIMELINE & TOOLS): STRICT 50% VIEWPORT HEIGHT
          Handles its own internal scrolling for tracks LO5 to Aud02
          ==================================================================== */}
      <div
        className="w-full bg-[#F4F7FA] flex flex-col overflow-hidden z-20"
        style={{
          flex: '1 1 50%',
          minHeight: '50%',
          maxHeight: '50%',
          height: '50%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* ====================================================================
            ZONE 3: QUICK ACTION TRANSPORT BAR (Play, Timecode, Undo/Redo)
            Placed at the very top of Bottom Panel
            ==================================================================== */}
        <div className="shrink-0 bg-[#F4F7FA] border-b border-[#CBD5E1] px-3 py-1 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          {selectedLayer?.layerKind === 'text' && (
            <button
              type="button"
              onClick={() => {
                setEditingTextArtLayerId(selectedLayer.id);
                setTextDraft(selectedLayer.textContent || 'Teks Anda');
                setSubDrawer('teks');
              }}
              className="px-2.5 py-1 rounded-md bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              title="Sunting Teks"
            >
              <Type className="w-3 h-3" />
              <span>Sunting Teks</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Undo & Redo Buttons placed to the left, beside Play/Pause button */}
          <div className="flex items-center gap-1 mr-1 pr-2 border-r border-[#CBD5E1] shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyPast.length === 0}
              title="Undur Tindakan (Undo)"
              aria-label="Undo"
              className="px-2 py-1 rounded-md bg-white hover:bg-[#E2E8F0] disabled:opacity-35 text-[#334155] hover:text-[#0F172A] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors border border-[#CBD5E1] shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyFuture.length === 0}
              title="Ulang Tindakan (Redo)"
              aria-label="Redo"
              className="px-2 py-1 rounded-md bg-white hover:bg-[#E2E8F0] disabled:opacity-35 text-[#334155] hover:text-[#0F172A] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors border border-[#CBD5E1] shrink-0"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
          </div>

          {/* Play/Pause Button */}
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            disabled={isExporting}
            aria-label={isPlaying ? 'Jeda' : 'Main'}
            className="w-8 h-8 rounded-lg bg-[#475569] hover:bg-[#334155] text-white flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-xs"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          {/* Live Timecode */}
          <div className="text-[13px] sm:text-[15px] font-bold tabular-nums whitespace-nowrap shrink-0">
            <span className="text-[#1E293B]">{formatTimecode(playhead)}</span>
            <span className="text-[#64748B] font-medium">
              {' '}
              / {formatTimecode(totalProjectDuration)}
            </span>
          </div>
        </div>

        {/* Toggle Full Screen Button */}
        <div className="flex items-center justify-end gap-1.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            title={isFullscreen ? 'Keluar Skrin Penuh (Exit Full Screen)' : 'Skrin Penuh (Toggle Full Screen)'}
            aria-label={isFullscreen ? 'Keluar Skrin Penuh' : 'Skrin Penuh'}
            className="px-2.5 py-1 rounded-md bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#334155] hover:text-[#0F172A] text-[12px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-[#475569]" />
                <span className="hidden sm:inline">Keluar</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-[#475569]" />
                <span className="hidden sm:inline">Skrin Penuh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ====================================================================
          ZONE 4: CONTAINED MULTI-TRACK SCROLLABLE TIMELINE (flex: 1)
          Supports Pinch-to-Zoom (0.5x..4.0x) & Precision Trimming
          ==================================================================== */}
      <div
        style={{
          flex: '1 1 0%',
          minHeight: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
        className="flex-1 min-h-0 bg-[#F5F7FA] relative flex flex-col overflow-hidden"
      >
        {/* ACTIVE EFFECTS STRIP */}
        {(() => {
          const isOverlaySelected = Boolean(selectedLayer && selectedTimelineTrack.startsWith('slot-'));
          const isBaseSelected = Boolean(
            !isOverlaySelected &&
              (selectedTimelineTrack === 'base' || (!selectedLayerId && Boolean(selectedBaseClipId))) &&
              selectedBaseClip
          );
          if (!isOverlaySelected && !isBaseSelected) return null;

          type ActiveFxChip = {
            key: string;
            label: string;
            kind:
              | 'anim'
              | 'mask'
              | 'effect'
              | 'laras'
              | 'speed'
              | 'rev'
              | 'rotate'
              | 'stabil'
              | 'kabur'
              | 'latar'
              | 'filter'
              | 'textanim'
              | 'freeze';
            drawer: SubDrawerMode;
            onRemove: () => void;
          };

          const chips: ActiveFxChip[] = [];

          if (isOverlaySelected && selectedLayer) {
            const targetId = selectedLayer.id;
            (selectedLayer.animations || []).forEach((anim) => {
              const meta = LAYAR_ANIMATION_PRESETS.find((p) => p.type === anim);
              chips.push({
                key: `anim-${anim}`,
                label: meta?.label || anim,
                kind: 'anim',
                drawer: 'animasi',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) =>
                      l.id === targetId
                        ? { ...l, animations: l.animations.filter((a) => a !== anim) }
                        : l
                    )
                  );
                },
              });
            });
            if (selectedLayer.layerKind === 'text' && selectedLayer.textAnimation) {
              const ta = selectedLayer.textAnimation;
              if (ta.in.type !== 'none') {
                chips.push({
                  key: `ta-in-${ta.in.type}`,
                  label: `T·Masuk: ${ta.in.type}`,
                  kind: 'textanim',
                  drawer: 'teks',
                  onRemove: () => {
                    pushUndoSnapshot();
                    setLayers((prev) =>
                      prev.map((l) =>
                        l.id === targetId && l.textAnimation
                          ? { ...l, textAnimation: { ...l.textAnimation, in: { ...l.textAnimation.in, type: 'none' } } }
                          : l
                      )
                    );
                  },
                });
              }
              if (ta.out.type !== 'none') {
                chips.push({
                  key: `ta-out-${ta.out.type}`,
                  label: `T·Keluar: ${ta.out.type}`,
                  kind: 'textanim',
                  drawer: 'teks',
                  onRemove: () => {
                    pushUndoSnapshot();
                    setLayers((prev) =>
                      prev.map((l) =>
                        l.id === targetId && l.textAnimation
                          ? { ...l, textAnimation: { ...l.textAnimation, out: { ...l.textAnimation.out, type: 'none' } } }
                          : l
                      )
                    );
                  },
                });
              }
              if (ta.loop.type !== 'none') {
                chips.push({
                  key: `ta-loop-${ta.loop.type}`,
                  label: `T·Gelung: ${ta.loop.type}`,
                  kind: 'textanim',
                  drawer: 'teks',
                  onRemove: () => {
                    pushUndoSnapshot();
                    setLayers((prev) =>
                      prev.map((l) =>
                        l.id === targetId && l.textAnimation
                          ? { ...l, textAnimation: { ...l.textAnimation, loop: { ...l.textAnimation.loop, type: 'none' } } }
                          : l
                      )
                    );
                  },
                });
              }
            }
            if (selectedLayer.mask && selectedLayer.mask.type !== 'none') {
              const maskMeta = LAYAR_MASK_PRESETS.find((p) => p.type === selectedLayer.mask?.type);
              chips.push({
                key: 'mask',
                label: maskMeta?.label || selectedLayer.mask.type,
                kind: 'mask',
                drawer: 'topeng',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) => (l.id === targetId ? { ...l, mask: undefined } : l))
                  );
                },
              });
            }
            if (selectedLayer.visualEffect && selectedLayer.visualEffect !== 'none') {
              const effId = selectedLayer.visualEffect;
              const efMeta =
                LAYAR_VISUAL_EFFECT_PRESETS.find((e) => e.id === effId) ||
                ALL_EXTENDED_EFFECTS.find((e) => e.id === effId);
              const isPro = effId.startsWith('pro-');
              const isSains = effId.startsWith('sains-');
              const isChroma = effId === 'pro-chroma-key';
              chips.push({
                key: 'effect',
                label:
                  efMeta && 'shortLabel' in efMeta && efMeta.shortLabel
                    ? efMeta.shortLabel
                    : efMeta?.label || effId,
                kind: 'effect',
                drawer: isPro || isSains ? 'sains' : 'kesan',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) =>
                      l.id === targetId
                        ? {
                            ...l,
                            visualEffect: 'none',
                            ...(isChroma ? { chromaKey: undefined } : {}),
                          }
                        : l
                    )
                  );
                },
              });
            }
            if (hasCustomColorAdj(selectedLayer.adjustments || adjustments)) {
              const usesGlobalAdj = !selectedLayer.adjustments;
              chips.push({
                key: 'laras',
                label: 'Laras',
                kind: 'laras',
                drawer: 'laras',
                onRemove: () => {
                  pushUndoSnapshot();
                  if (usesGlobalAdj) {
                    setAdjustments({ ...DEFAULT_COLOR_ADJUSTMENTS });
                  }
                  setLayers((prev) =>
                    prev.map((l) =>
                      l.id === targetId ? { ...l, adjustments: { ...DEFAULT_COLOR_ADJUSTMENTS } } : l
                    )
                  );
                },
              });
            }
            if (typeof selectedLayer.speed === 'number' && Math.abs(selectedLayer.speed - 1) > 0.01) {
              chips.push({
                key: 'speed',
                label: `${Number(selectedLayer.speed.toFixed(2))}x`,
                kind: 'speed',
                drawer: 'diahan',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) => (l.id === targetId ? { ...l, speed: 1 } : l))
                  );
                },
              });
            }
            if (selectedLayer.reversed) {
              chips.push({
                key: 'rev',
                label: 'Songsang',
                kind: 'rev',
                drawer: 'diahan',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) => (l.id === targetId ? { ...l, reversed: false } : l))
                  );
                },
              });
            }
            if (selectedLayer.stabilizeLevel && selectedLayer.stabilizeLevel > 0) {
              chips.push({
                key: 'stabil',
                label: 'Stabil',
                kind: 'stabil',
                drawer: 'stabil',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) => (l.id === targetId ? { ...l, stabilizeLevel: 0 } : l))
                  );
                },
              });
            }
            if (hasActiveKaburEffect(selectedLayer)) {
              chips.push({
                key: 'kabur',
                label: 'Kabur',
                kind: 'kabur',
                drawer: 'kabur',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) =>
                      l.id === targetId
                        ? {
                            ...l,
                            deblurAmount: 0,
                            motionBlur: undefined,
                            kaburConfig: { ...DEFAULT_LAYAR_KABUR_CONFIG },
                          }
                        : l
                    )
                  );
                },
              });
            }
            {
              const normRot = ((Math.round(selectedLayer.rotation ?? 0) % 360) + 360) % 360;
              if (normRot !== 0) {
                chips.push({
                  key: 'rotate',
                  label: `${normRot}°`,
                  kind: 'rotate',
                  drawer: 'laras',
                  onRemove: () => {
                    pushUndoSnapshot();
                    setLayers((prev) =>
                      prev.map((l) => (l.id === targetId ? { ...l, rotation: 0 } : l))
                    );
                  },
                });
              }
            }
            if (selectedLayer.bgColor) {
              chips.push({
                key: 'latar',
                label: 'Latar',
                kind: 'latar',
                drawer: 'latar',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) => (l.id === targetId ? { ...l, bgColor: undefined } : l))
                  );
                },
              });
            }
            if (selectedLayer.bgRemoved || selectedLayer.cutout?.maskDataUrl) {
              const hasCutOut = Boolean(selectedLayer.cutout?.maskDataUrl);
              chips.push({
                key: hasCutOut ? 'cutout' : 'bg-removed',
                label: hasCutOut ? 'Cut Out' : 'Buang Latar',
                kind: 'latar',
                drawer: 'cutout',
                onRemove: () => {
                  pushUndoSnapshot();
                  setLayers((prev) =>
                    prev.map((l) =>
                      l.id === targetId
                        ? { ...l, src: l.originalSrc, bgRemoved: false, cutout: undefined }
                        : l
                    )
                  );
                },
              });
            }
            if (selectedLayer.isFreezeFrame || selectedLayer.freeze) {
              const targetFreeze = selectedLayer;
              chips.unshift({
                key: 'freeze',
                label: 'Beku',
                kind: 'freeze',
                drawer: 'sains',
                onRemove: () => handleRemoveFreezeFrameLayer(targetFreeze),
              });
            }
          } else if (isBaseSelected && selectedBaseClip) {
            const targetId = selectedBaseClip.id;
            (selectedBaseClip.animations || []).forEach((anim) => {
              const meta = LAYAR_ANIMATION_PRESETS.find((p) => p.type === anim);
              chips.push({
                key: `anim-${anim}`,
                label: meta?.label || anim,
                kind: 'anim',
                drawer: 'animasi',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) =>
                      b.id === targetId
                        ? { ...b, animations: (b.animations || []).filter((a) => a !== anim) }
                        : b
                    )
                  );
                },
              });
            });
            if (selectedBaseClip.mask && selectedBaseClip.mask.type !== 'none') {
              const maskMeta = LAYAR_MASK_PRESETS.find((p) => p.type === selectedBaseClip.mask?.type);
              chips.push({
                key: 'mask',
                label: maskMeta?.label || selectedBaseClip.mask.type,
                kind: 'mask',
                drawer: 'topeng',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === targetId ? { ...b, mask: undefined } : b))
                  );
                },
              });
            }
            if (selectedBaseClip.visualEffect && selectedBaseClip.visualEffect !== 'none') {
              const effId = selectedBaseClip.visualEffect;
              const efMeta =
                LAYAR_VISUAL_EFFECT_PRESETS.find((e) => e.id === effId) ||
                ALL_EXTENDED_EFFECTS.find((e) => e.id === effId);
              const isPro = effId.startsWith('pro-');
              const isSains = effId.startsWith('sains-');
              const isChroma = effId === 'pro-chroma-key';
              chips.push({
                key: 'effect',
                label:
                  efMeta && 'shortLabel' in efMeta && efMeta.shortLabel
                    ? efMeta.shortLabel
                    : efMeta?.label || effId,
                kind: 'effect',
                drawer: isPro || isSains ? 'sains' : 'kesan',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) =>
                      b.id === targetId
                        ? {
                            ...b,
                            visualEffect: 'none',
                            ...(isChroma ? { chromaKey: undefined } : {}),
                          }
                        : b
                    )
                  );
                },
              });
            }
            if (hasCustomColorAdj(selectedBaseClip.adjustments || adjustments)) {
              const usesGlobalAdj = !selectedBaseClip.adjustments;
              chips.push({
                key: 'laras',
                label: 'Laras',
                kind: 'laras',
                drawer: 'laras',
                onRemove: () => {
                  pushUndoSnapshot();
                  if (usesGlobalAdj) {
                    setAdjustments({ ...DEFAULT_COLOR_ADJUSTMENTS });
                  }
                  setBaseClips((prev) =>
                    prev.map((b) =>
                      b.id === targetId ? { ...b, adjustments: { ...DEFAULT_COLOR_ADJUSTMENTS } } : b
                    )
                  );
                },
              });
            }
            if (typeof selectedBaseClip.speed === 'number' && Math.abs(selectedBaseClip.speed - 1) > 0.01) {
              chips.push({
                key: 'speed',
                label: `${Number(selectedBaseClip.speed.toFixed(2))}x`,
                kind: 'speed',
                drawer: 'diahan',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === targetId ? { ...b, speed: 1 } : b))
                  );
                },
              });
            }
            if (selectedBaseClip.reversed) {
              chips.push({
                key: 'rev',
                label: 'Songsang',
                kind: 'rev',
                drawer: 'diahan',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === targetId ? { ...b, reversed: false } : b))
                  );
                },
              });
            }
            if (selectedBaseClip.stabilizeLevel && selectedBaseClip.stabilizeLevel > 0) {
              chips.push({
                key: 'stabil',
                label: 'Stabil',
                kind: 'stabil',
                drawer: 'stabil',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === targetId ? { ...b, stabilizeLevel: 0 } : b))
                  );
                },
              });
            }
            if (hasActiveKaburEffect(selectedBaseClip)) {
              chips.push({
                key: 'kabur',
                label: 'Kabur',
                kind: 'kabur',
                drawer: 'kabur',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) =>
                      b.id === targetId
                        ? {
                            ...b,
                            deblurAmount: 0,
                            motionBlur: undefined,
                            kaburConfig: { ...DEFAULT_LAYAR_KABUR_CONFIG },
                          }
                        : b
                    )
                  );
                },
              });
            }
            {
              const normRot = ((Math.round(selectedBaseClip.rotation ?? 0) % 360) + 360) % 360;
              if (normRot !== 0) {
                chips.push({
                  key: 'rotate',
                  label: `${normRot}°`,
                  kind: 'rotate',
                  drawer: 'laras',
                  onRemove: () => {
                    pushUndoSnapshot();
                    setBaseClips((prev) =>
                      prev.map((b) => (b.id === targetId ? { ...b, rotation: 0 } : b))
                    );
                  },
                });
              }
            }
            if (selectedBaseClip.cutout?.maskDataUrl) {
              chips.push({
                key: 'cutout',
                label: 'Cut Out',
                kind: 'latar',
                drawer: 'cutout',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === targetId ? { ...b, cutout: undefined } : b))
                  );
                },
              });
            }
            if (isCustomBaseClipColor(selectedBaseClip.color)) {
              chips.push({
                key: 'latar',
                label: 'Latar',
                kind: 'latar',
                drawer: 'latar',
                onRemove: () => {
                  pushUndoSnapshot();
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === targetId ? { ...b, color: '#1E293B' } : b))
                  );
                },
              });
            }
            if (filterId && filterId !== 'normal') {
              const fMeta = LAYAR_FILTER_PRESETS.find((f) => f.id === filterId);
              chips.push({
                key: 'filter',
                label: fMeta?.label || filterId,
                kind: 'filter',
                drawer: 'penapis',
                onRemove: () => {
                  pushUndoSnapshot();
                  setFilterId('normal');
                },
              });
            }
            if (selectedBaseClip.isFreezeFrame || selectedBaseClip.freeze) {
              const targetFreeze = selectedBaseClip;
              chips.unshift({
                key: 'freeze',
                label: 'Beku',
                kind: 'freeze',
                drawer: 'sains',
                onRemove: () => handleRemoveFreezeFrameBase(targetFreeze),
              });
            }
          }

          const activeChromaOnSelected = isOverlaySelected
            ? Boolean(selectedLayer?.chromaKey?.enabled)
            : Boolean(selectedBaseClip?.chromaKey?.enabled);
          const hasChromaChip =
            chips.some((c) => c.key === 'effect' && c.label.toLowerCase().includes('chroma'));
          if ((activeChromaOnSelected || hijauConfig.enabled) && !hasChromaChip) {
            chips.push({
              key: 'global-chroma-key',
              label: 'Chroma Key',
              kind: 'effect',
              drawer: 'sains',
              onRemove: handleResetChromaKey,
            });
          }

          if (chips.length === 0) return null;

          const renderChipIcon = (kind: ActiveFxChip['kind']) => {
            switch (kind) {
              case 'anim':
                return <Sparkles className="w-3 h-3 shrink-0" />;
              case 'textanim':
                return <Wand2 className="w-3 h-3 shrink-0" />;
              case 'mask':
                return <Shapes className="w-3 h-3 shrink-0" />;
              case 'laras':
              case 'filter':
                return <Sliders className="w-3 h-3 shrink-0" />;
              case 'speed':
                return <Gauge className="w-3 h-3 shrink-0" />;
              case 'rev':
                return <FlipHorizontal2 className="w-3 h-3 shrink-0" />;
              case 'rotate':
                return <RotateCw className="w-3 h-3 shrink-0" />;
              case 'stabil':
                return <Activity className="w-3 h-3 shrink-0" />;
              case 'kabur':
                return <Droplets className="w-3 h-3 shrink-0" />;
              case 'latar':
                return <Palette className="w-3 h-3 shrink-0" />;
              case 'freeze':
                return <Snowflake className="w-3 h-3 shrink-0" />;
              default:
                return <Sparkles className="w-3 h-3 shrink-0" />;
            }
          };

          return (
            <div className="shrink-0 bg-white border-b border-slate-200 px-2.5 py-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto whitespace-nowrap touch-pan-x scrollbar-none">
              <span className="text-[9px] font-extrabold uppercase tracking-wide text-slate-400 shrink-0 mr-0.5">
                KESAN ({chips.length}):
              </span>
              {chips.map((chip) => (
                <div
                  key={chip.key}
                  className="inline-flex items-center rounded-full bg-violet-50 border border-violet-200 text-[#6d28d9] text-[10px] font-bold shrink-0 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (chip.drawer === 'teks' && isOverlaySelected && selectedLayer) {
                        setEditingTextArtLayerId(selectedLayer.id);
                        setTextDraft(selectedLayer.textContent || 'Teks Anda');
                      }
                      if (chip.drawer === 'laras') {
                        setParamMode('laras');
                        setActiveBottomTab('laras');
                      } else if (chip.drawer === 'diahan') {
                        setParamMode('diahan');
                        setActiveBottomTab('diahan');
                      } else if (chip.drawer === 'latar') {
                        setParamMode('latar');
                        setActiveBottomTab('latar');
                      } else if (
                        chip.drawer === 'animasi' ||
                        chip.drawer === 'kesan' ||
                        chip.drawer === 'teks' ||
                        chip.drawer === 'stabil' ||
                        chip.drawer === 'kabur'
                      ) {
                        setParamMode(null);
                        setActiveBottomTab(chip.drawer);
                      } else {
                        setParamMode(null);
                      }
                      setSubDrawer(chip.drawer);
                    }}
                    title={`Sunting ${chip.label}`}
                    className="pl-2 pr-1.5 py-0.5 inline-flex items-center gap-1 hover:bg-violet-100 cursor-pointer transition-colors"
                  >
                    {renderChipIcon(chip.kind)}
                    <span className="whitespace-nowrap">{chip.label}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      chip.onRemove();
                      if (chip.kind !== 'freeze') {
                        showToast(`Kesan "${chip.label}" dibuang.`);
                      }
                    }}
                    title={`Buang ${chip.label}`}
                    aria-label={`Buang ${chip.label}`}
                    className="pr-1.5 pl-1 py-0.5 hover:bg-rose-100 hover:text-rose-600 cursor-pointer transition-colors border-l border-violet-200/70"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          );
        })()}

        {/* Live Trim Precision / Clip Drag Tooltip or Toast Bar inside timeline top */}
        {(activeClipDrag || trimPreviewTooltip || notice) && (
          <div className="shrink-0 bg-[#E8EDF4] text-[#1E293B] text-[11px] font-medium px-3 py-1 border-b border-[#CBD5E1] flex items-center justify-between gap-2 truncate">
            <span className="truncate">
              {activeClipDrag
                ? `${activeClipDrag.clipLabel} → ${formatTrackShortLabel(activeClipDrag.targetTrack)} · ${formatTimecode(activeClipDrag.currentStartTime)} – ${formatTimecode(activeClipDrag.currentEndTime)}${
                    activeClipDrag.snappedTime !== null
                      ? ` · Snap ${activeClipDrag.snappedLabel || formatTimecode(activeClipDrag.snappedTime)}`
                      : ''
                  }`
                : trimPreviewTooltip || notice}
            </span>
            {activeClipDrag ? (
              <span className="px-1.5 py-0.5 rounded bg-[#475569] text-white text-[10px] font-black shrink-0">
                {activeClipDrag.snappedTime !== null ? 'SERET · SNAP' : 'MOD SERET KLIP'}
              </span>
            ) : trimPreviewTooltip ? (
              <span className="px-1.5 py-0.5 rounded bg-[#475569] text-white text-[10px] font-black shrink-0">
                TRIM TEPAT
              </span>
            ) : null}
          </div>
        )}

        {/* Physically Isolated Two-Column Timeline Viewport:
            Column 1: Fixed 115px Opaque Left Track Header (overflow: hidden, #212529, 2px solid #343a40 border-right)
            Column 2: Right Track Clip Viewport (flex: 1, overflow-x: auto, clip-path: inset(0))
            Clips and playhead live exclusively inside Column 2 starting at x = 0 right next to the trash/bin border
            so ZERO bleed into Vid/Aud01/L01/Volume/Trash is physically possible during scroll or pinch-in/out. */}
        <div
          style={{
            flex: '1 1 0%',
            minHeight: 0,
            display: 'flex',
            flexDirection: 'row',
            overflow: 'hidden',
            position: 'relative',
          }}
          className="flex-1 min-h-0 flex flex-row overflow-hidden relative select-none"
        >
          {/* ==============================================================
              ZONE A (COLUMN 1): FIXED LEFT TRACK HEADER (115px, Solid #1D202A)
              ============================================================== */}
          <div
            ref={leftSidebarRef}
            onScroll={handleLeftSidebarScroll}
            style={{
              width: '115px',
              minWidth: '115px',
              maxWidth: '115px',
              flexShrink: 0,
              position: 'sticky',
              left: 0,
              zIndex: 30,
              backgroundColor: '#E5EBF2',
              borderRight: '2px solid #CBD5E1',
              overflowX: 'hidden',
              overflowY: activeClipDrag ? 'hidden' : 'auto',
              minHeight: 0,
              scrollbarWidth: 'none',
            }}
            className="min-h-0 flex flex-col select-none shadow-[3px_0_8px_rgba(148,163,184,0.22)] [&::-webkit-scrollbar]:hidden"
          >
            {/* Top-Left Sticky Header: Masa + Zoom Controls (h-6 = 24px) */}
            <div
              style={{
                position: 'sticky',
                top: 0,
                zIndex: 40,
                backgroundColor: '#E5EBF2',
                height: '24px',
                minHeight: '24px',
                flexShrink: 0,
              }}
              className="h-6 shrink-0 px-1.5 border-b border-[#CBD5E1] flex items-center justify-between text-[10px] font-bold text-[#475569] overflow-hidden"
            >
              <span className="text-[9px] truncate shrink-0">Masa</span>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => applyPlayheadCenteredZoom(pixelsPerSecondRef.current / 1.35)}
                  title="Kecilkan Garis Masa (Pinch In / Fit)"
                  className="px-1 rounded bg-white hover:bg-[#CBD5E1] text-[#334155] border border-[#CBD5E1] text-[10px] cursor-pointer"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={fitTimelineToScreen}
                  title="Muat Penuh Skrin (Fit to Screen)"
                  className="text-[9px] text-[#334155] hover:underline font-mono font-bold tabular-nums cursor-pointer px-0.5"
                >
                  {zoomMultiplierDisplay.toFixed(1)}x
                </button>
                <button
                  type="button"
                  onClick={() => applyPlayheadCenteredZoom(pixelsPerSecondRef.current * 1.35)}
                  title="Besarkan Garis Masa (Pinch Out)"
                  className="px-1 rounded bg-white hover:bg-[#CBD5E1] text-[#334155] border border-[#CBD5E1] text-[10px] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Left Track Headers: L05 -> L01 (h-11 = 44px) */}
            {visibleLayerSlots.map((slotIdx) => {
                const slotLayers = layers
                  .filter((l) => l.slotIndex === slotIdx)
                  .sort((a, b) => a.startTime - b.startTime);
                const primaryLayer = slotLayers[0] || null;
                const trackKey = `slot-${slotIdx}`;
                const trackAudio = trackAudioMap[trackKey] || { volume: 0.85, muted: false };
                const isSelected =
                  slotLayers.some((l) => l.id === selectedLayerId) ||
                  selectedTimelineTrack === trackKey;
                const isDropHighlighted = activeClipDrag?.targetTrackKey === trackKey;
                const isNewRevealSlot = slotLayers.length === 0 && isVisualClipDragging;
                const slotPastel = LAYER_SLOT_PASTEL_STYLES[slotIdx] || LAYER_SLOT_PASTEL_STYLES[0];

                return (
                  <div
                    key={`sidebar-${trackKey}`}
                    onClick={() => {
                      setSelectedTimelineTrack(trackKey);
                      setSelectedBaseClipId(null);
                      setSelectedAudioClipId(null);
                      if (primaryLayer) {
                        setSelectedLayerId(primaryLayer.id);
                      } else {
                        setSelectedLayerId(null);
                      }
                    }}
                    style={{
                      backgroundColor: isDropHighlighted ? '#DBEAFE' : '#E5EBF2',
                      overflow: 'hidden',
                      height: '44px',
                      minHeight: '44px',
                      flexShrink: 0,
                    }}
                    className={`h-11 shrink-0 px-1.5 border-b border-[#CBD5E1] flex items-center justify-between gap-1 cursor-pointer select-none transition-colors ${
                      isDropHighlighted ? 'ring-1 ring-inset ring-[#64748B]/80' : ''
                    }`}
                  >
                    <div className="flex items-center gap-1 min-w-0">
                      <span
                        className={`text-xs font-semibold truncate ${
                          isDropHighlighted || isSelected
                            ? slotPastel.sidebarText
                            : isNewRevealSlot
                            ? slotPastel.sidebarText
                            : 'text-[#334155]'
                        }`}
                      >
                        {isNewRevealSlot ? `+ ${formatLayerSlotLabel(slotIdx)}` : formatLayerSlotLabel(slotIdx)}
                      </span>
                      {primaryLayer && !primaryLayer.visible && (
                        <EyeOff className="w-3 h-3 text-amber-600 shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTimelineTrack(trackKey);
                          setParamMode('audio');
                          setTrackAudioMap((prev) => ({
                            ...prev,
                            [trackKey]: {
                              volume: prev[trackKey]?.volume ?? 0.85,
                              muted: !(prev[trackKey]?.muted ?? false),
                            },
                          }));
                        }}
                        title={
                          trackAudio.muted
                            ? `Nyahbisu ${formatLayerSlotLabel(slotIdx)} (${Math.round(trackAudio.volume * 100)}%)`
                            : `Bisu / Laras Vol ${formatLayerSlotLabel(slotIdx)} (${Math.round(trackAudio.volume * 100)}%)`
                        }
                        className={`p-1 rounded hover:bg-[#CBD5E1]/70 cursor-pointer transition-colors ${
                          trackAudio.muted ? 'text-red-500' : slotPastel.iconTint
                        }`}
                      >
                        {trackAudio.muted ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTrackByKey(trackKey);
                        }}
                        title={`Padam Lapisan ${formatLayerSlotLabel(slotIdx)}`}
                        aria-label={`Padam Lapisan ${formatLayerSlotLabel(slotIdx)}`}
                        className={`p-1 rounded hover:bg-red-500/15 text-[#64748B] hover:text-red-600 cursor-pointer transition-colors ${
                          slotLayers.length === 0 ? 'opacity-40' : ''
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

            {/* Left Track Header: VIDEO UTAMA (Vid) (h-12 = 48px) */}
            {(() => {
              const baseAudio = trackAudioMap.base || { volume: 0.9, muted: false };
              const activeBaseClips = baseClips.filter((b) => b.endTime > b.startTime);
              const hasBaseContent = activeBaseClips.some((b) => b.src !== null);
              return (
                <div
                  onClick={() => {
                    setSelectedTimelineTrack('base');
                    setSelectedLayerId(null);
                    setSelectedAudioClipId(null);
                    if (!selectedBaseClipId && activeBaseClips[0]) {
                      setSelectedBaseClipId(activeBaseClips[0].id);
                    }
                  }}
                  style={{
                    backgroundColor:
                      activeClipDrag?.targetTrackKey === 'base' ? '#DBEAFE' : '#E5EBF2',
                    overflow: 'hidden',
                    height: '48px',
                    minHeight: '48px',
                    flexShrink: 0,
                  }}
                  className={`h-12 shrink-0 px-1.5 border-b border-[#CBD5E1] flex items-center justify-between gap-1 cursor-pointer select-none transition-colors ${
                    activeClipDrag?.targetTrackKey === 'base'
                      ? 'ring-1 ring-inset ring-[#64748B]/80'
                      : ''
                  }`}
                >
                  <span
                    className={`text-xs font-semibold truncate ${
                      activeClipDrag?.targetTrackKey === 'base' || selectedTimelineTrack === 'base'
                        ? 'text-[#0F172A]'
                        : 'text-[#334155]'
                    }`}
                  >
                    Vid
                  </span>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTimelineTrack('base');
                        setParamMode('audio');
                        setTrackAudioMap((prev) => ({
                          ...prev,
                          base: {
                            volume: prev.base?.volume ?? 0.9,
                            muted: !(prev.base?.muted ?? false),
                          },
                        }));
                      }}
                      title={
                        baseAudio.muted
                          ? `Nyahbisu Video Utama (${Math.round(baseAudio.volume * 100)}%)`
                          : `Bisu / Laras Vol Video Utama (${Math.round(baseAudio.volume * 100)}%)`
                      }
                      className={`p-1 rounded hover:bg-[#CBD5E1]/70 cursor-pointer transition-colors ${
                        baseAudio.muted ? 'text-red-500' : 'text-[#475569]'
                      }`}
                    >
                      {baseAudio.muted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTrackByKey('base', selectedBaseClipId || undefined);
                      }}
                      title="Padam Trek Video Utama (Vid)"
                      aria-label="Padam Trek Video Utama"
                      className={`p-1 rounded hover:bg-red-500/15 text-[#64748B] hover:text-red-600 cursor-pointer transition-colors ${
                        !hasBaseContent && activeBaseClips.length === 0 ? 'opacity-40' : ''
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Left Track Headers: AUDIO 01..AUDIO 07 (h-10 = 40px) */}
            {visibleAudioSlots.map((slotIdx) => {
                const aStyle = getAudioSlotStyle(slotIdx);
                const trackKey = `audio-${slotIdx}`;
                const laneClips = audioTracks
                  .filter((t) => t.slotIndex === slotIdx)
                  .sort((a, b) => a.trimStart - b.trimStart);
                const isLaneMuted = laneClips.length > 0 && laneClips.every((c) => c.muted);
                const isSelected = selectedTimelineTrack === trackKey;
                const isDropHighlighted = activeClipDrag?.targetTrackKey === trackKey;
                const isNewRevealAudio =
                  slotIdx === nextEmptyAudioSlot && laneClips.length === 0 && isAudioClipDragging;

                return (
                  <div
                    key={`sidebar-audio-${slotIdx}`}
                    onClick={() => {
                      setSelectedTimelineTrack(trackKey);
                      setSelectedLayerId(null);
                      setSelectedBaseClipId(null);
                      if (laneClips[0]) setSelectedAudioClipId(laneClips[0].id);
                      setParamMode('audio');
                    }}
                    style={{
                      backgroundColor: isDropHighlighted ? '#D1FAE5' : '#E5EBF2',
                      overflow: 'hidden',
                      height: '44px',
                      minHeight: '44px',
                      flexShrink: 0,
                    }}
                    className={`h-11 shrink-0 px-1.5 border-b border-[#CBD5E1] flex items-center justify-between gap-1 cursor-pointer select-none transition-colors ${
                      isDropHighlighted ? 'ring-1 ring-inset ring-[#10B981]/80' : ''
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold truncate ${
                        isDropHighlighted || isSelected || isNewRevealAudio
                          ? aStyle.text
                          : 'text-[#334155]'
                      }`}
                    >
                      {isNewRevealAudio ? `+ ${formatAudioSlotLabel(slotIdx)}` : formatAudioSlotLabel(slotIdx)}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTimelineTrack(trackKey);
                          setParamMode('audio');
                          setAudioTracks((prev) =>
                            prev.map((tr) =>
                              tr.slotIndex === slotIdx ? { ...tr, muted: !isLaneMuted } : tr
                            )
                          );
                        }}
                        title={isLaneMuted ? 'Nyahbisu Audio' : 'Bisu Audio'}
                        className={`p-1 rounded hover:bg-[#CBD5E1]/70 cursor-pointer ${
                          isLaneMuted ? 'text-red-500' : aStyle.text
                        }`}
                      >
                        {isLaneMuted ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTrackByKey(trackKey, selectedAudioClipId || undefined);
                        }}
                        title={`Padam ${formatAudioFullLabel(slotIdx)}`}
                        aria-label={`Padam ${formatAudioFullLabel(slotIdx)}`}
                        className={`p-1 rounded hover:bg-red-500/15 text-[#64748B] hover:text-red-600 cursor-pointer transition-colors ${
                          laneClips.length === 0 ? 'opacity-40' : ''
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

            {/* Bottom spacer matching horizontal scrollbar height in Column 2 */}
            <div className="h-4 shrink-0" style={{ backgroundColor: '#E5EBF2' }} />
          </div>

          {/* ==============================================================
              ZONE B (COLUMN 2): RIGHT TRACK CLIP VIEWPORT
              Fixed center playhead needle sits above scrollable ruler & tracks.
              Half-viewport left/right padding lets 00:00 and clip end align right beneath the needle.
              ============================================================== */}
          <div className="flex-1 min-w-0 min-h-0 relative overflow-hidden flex flex-col">
            {/* Static Center Playhead (Non-draggable, pointer-events: none so swipes pass straight through) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: `${halfViewportW}px`,
                transform: 'translateX(-50%)',
                zIndex: 45,
                pointerEvents: 'none',
              }}
              className="flex flex-col items-center pointer-events-none select-none"
            >
              <div className="w-2.5 h-2 rounded-b-sm bg-[#0F172A] border border-white/80 shadow-[0_1px_3px_rgba(15,23,42,0.35)] shrink-0" />
              <div className="flex-1 w-[2px] bg-[#0F172A] shadow-[0_0_5px_rgba(15,23,42,0.35)]" />
            </div>

            <div
              ref={timelineContainerRef}
              onScroll={handleRightTimelineScroll}
              onWheel={handleTimelineWheel}
              style={{
                flex: '1 1 0%',
                minWidth: 0,
                minHeight: 0,
                position: 'relative',
                overflowX: activeClipDrag ? 'hidden' : 'auto',
                overflowY: activeClipDrag ? 'hidden' : 'auto',
                touchAction: activeClipDrag ? 'none' : 'pan-x pan-y',
                isolation: 'isolate',
                clipPath: 'inset(0)',
                WebkitClipPath: 'inset(0)',
              }}
              className="flex-1 min-w-0 min-h-0 relative select-none scrollbar-thin scrollbar-thumb-slate-400 scrollbar-track-slate-200"
            >
              <div
                ref={timelineTracksRef}
                style={{
                  width: `${totalTimelineWidthPx}px`,
                  minWidth: '100%',
                  position: 'relative',
                }}
                className="flex flex-col relative"
              >
                {/* Top Sticky Time Ruler (h-6 = 24px, aligned with Masa header) */}
                <div
                  onPointerDown={handleTimelineScrubDown}
                  onClick={(e) => {
                    if (!timelinePinchRef.current.active && !isClipDraggingRef.current) {
                      scrubTimelineFromClientX(e.clientX);
                    }
                  }}
                  style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 30,
                    backgroundColor: '#EEF2F6',
                    touchAction: activeClipDrag ? 'none' : 'pan-x pan-y',
                    width: `${totalTimelineWidthPx}px`,
                    minWidth: '100%',
                    height: '24px',
                    minHeight: '24px',
                    flexShrink: 0,
                  }}
                  className="h-6 shrink-0 bg-[#EEF2F6] border-b border-[#CBD5E1] relative cursor-grab active:cursor-grabbing select-none"
                >
                  <div
                    style={{
                      marginLeft: `${halfViewportW}px`,
                      width: `${timelineInnerWidthPx}px`,
                    }}
                    className="relative h-full pointer-events-none"
                  >
                    {timelineRulerTicks.map((sec) => {
                      const isEndTick = sec >= totalProjectDuration - 0.05;
                      const leftPx = Math.max(0, Math.round(sec * pixelsPerSecond));
                      return (
                        <div
                          key={sec}
                          style={{
                            left: `${leftPx}px`,
                          }}
                          className={`absolute bottom-0 flex items-end pointer-events-none ${
                            isEndTick ? '-translate-x-full' : ''
                          }`}
                        >
                          {!isEndTick && <span className="w-px h-2 bg-[#94A3B8] mr-1" />}
                          <span className="text-[9px] font-mono text-[#475569] tabular-nums pb-0.5 whitespace-nowrap">
                            {formatTimecode(sec)}
                          </span>
                          {isEndTick && <span className="w-px h-2 bg-[#94A3B8] ml-1" />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Magnetic Snap Guide Line (tracks content origin offset by halfViewportW) */}
                {activeClipDrag && activeClipDrag.snappedTime !== null && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '24px',
                      bottom: 0,
                      left: `${halfViewportW}px`,
                      width: `${timelineInnerWidthPx}px`,
                      pointerEvents: 'none',
                      zIndex: 20,
                    }}
                  >
                    <div
                      style={{
                        left: `${Math.max(0, activeClipDrag.snappedTime * pixelsPerSecond)}px`,
                      }}
                      className="absolute top-0 bottom-0 w-[1.5px] border-l border-dashed border-[#475569]"
                    >
                      <span className="absolute top-0.5 left-1 px-1 py-0.5 rounded bg-[#475569] text-white text-[8px] font-mono font-black leading-none whitespace-nowrap">
                        {formatTimecode(activeClipDrag.snappedTime)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Right Track Clip Lanes: L05 -> L01 (h-11 = 44px, distinct soft pastel per track) */}
              {visibleLayerSlots.map((slotIdx) => {
                  const slotLayers = layers
                    .filter((l) => l.slotIndex === slotIdx)
                    .sort((a, b) => a.startTime - b.startTime);
                  const primaryLayer = slotLayers[0] || null;
                  const trackKey = `slot-${slotIdx}`;
                  const isSelected =
                    slotLayers.some((l) => l.id === selectedLayerId) ||
                    selectedTimelineTrack === trackKey;
                  const isDropTarget = activeClipDrag?.targetTrackKey === trackKey;
                  const slotPastel = LAYER_SLOT_PASTEL_STYLES[slotIdx] || LAYER_SLOT_PASTEL_STYLES[0];

                  return (
                    <div
                      key={`lane-${trackKey}`}
                      data-track-drop-key={trackKey}
                      onClick={(e) => {
                        if (performance.now() < suppressClipClickUntilRef.current) return;
                        setSelectedTimelineTrack(trackKey);
                        setSelectedBaseClipId(null);
                        setSelectedAudioClipId(null);
                        if (primaryLayer) {
                          setSelectedLayerId(primaryLayer.id);
                        } else {
                          setSelectedLayerId(null);
                        }
                        if (!timelinePinchRef.current.active && !isClipDraggingRef.current) {
                          scrubTimelineFromClientX(e.clientX);
                        }
                      }}
                      onPointerDown={(e) => {
                        if (e.pointerType === 'mouse' && !isClipDraggingRef.current) {
                          handleTimelineScrubDown(e);
                        }
                      }}
                      style={{
                        touchAction: activeClipDrag ? 'none' : 'pan-x pan-y',
                        width: `${totalTimelineWidthPx}px`,
                        minWidth: '100%',
                        height: '44px',
                        minHeight: '44px',
                        flexShrink: 0,
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                      className={`h-11 shrink-0 border-b border-[#CBD5E1] transition-colors cursor-pointer ${
                        isDropTarget
                          ? 'bg-[#CBD5E1]/60 ring-1 ring-inset ring-[#64748B]/70'
                          : isSelected
                          ? 'bg-[#E2E8F0]'
                          : 'bg-[#F5F7FA] hover:bg-[#EDF1F7]'
                      }`}
                    >
                      <div
                        style={{
                          marginLeft: `${halfViewportW}px`,
                          width: `${timelineInnerWidthPx}px`,
                        }}
                        className="relative h-full"
                      >
                      {slotLayers.length > 0 ? (
                        <>
                          {slotLayers.map((layer) => {
                            const leftPx = Math.max(0, layer.startTime * pixelsPerSecond);
                            const widthPx = Math.max(
                              18,
                              (layer.endTime - layer.startTime) * pixelsPerSecond
                            );
                            const isBeingDragged = activeClipDrag?.clipId === layer.id;
                            const isHoldPending = pendingHoldClipId === layer.id;
                            return (
                              <div
                                key={layer.id}
                                onPointerDown={(e) => startClipLongPress(e, 'photo', layer.id)}
                                onContextMenu={(e) => e.preventDefault()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (performance.now() < suppressClipClickUntilRef.current) return;
                                  setSelectedLayerId(layer.id);
                                  setSelectedBaseClipId(null);
                                  setSelectedAudioClipId(null);
                                  setSelectedTimelineTrack(trackKey);
                                }}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  if (layer.layerKind === 'text') {
                                    setSelectedLayerId(layer.id);
                                    setSelectedBaseClipId(null);
                                    setSelectedAudioClipId(null);
                                    setSelectedTimelineTrack(trackKey);
                                    setEditingTextArtLayerId(layer.id);
                                    setTextDraft(layer.textContent || 'Teks Anda');
                                    setSubDrawer('teks');
                                  }
                                }}
                                style={{
                                  left: `${leftPx}px`,
                                  width: `${widthPx}px`,
                                }}
                                className={`absolute top-1.5 bottom-1.5 rounded-md overflow-hidden flex items-center border transition-all ${
                                  isBeingDragged
                                    ? 'opacity-25 border-dashed border-[#64748B] bg-slate-200/60 pointer-events-none'
                                    : isHoldPending
                                    ? `${slotPastel.clipBg} border-[#334155] ring-2 ring-[#64748B] z-[8] shadow-md`
                                    : layer.id === selectedLayerId
                                    ? `${slotPastel.clipBg} ${slotPastel.clipSelectedBorder} z-[5] shadow-xs`
                                    : `${slotPastel.clipBg} ${slotPastel.clipBorder}`
                                }`}
                              >
                                {/* Left Trim Handle */}
                                <div
                                  onPointerDown={(e) =>
                                    startClipTrimDrag(
                                      e,
                                      'photo',
                                      layer.id,
                                      'start',
                                      layer.startTime,
                                      layer.endTime
                                    )
                                  }
                                  style={{ touchAction: 'none' }}
                                  title="Potong / Raras permulaan klip (Trim Kiri)"
                                  className="w-2.5 sm:w-2 h-full bg-[#475569]/85 hover:bg-[#334155] active:bg-[#1E293B] flex items-center justify-center cursor-ew-resize shrink-0 z-[6] border-r border-white/50 select-none"
                                >
                                  <span className="w-0.5 h-3.5 bg-white/90 rounded-full pointer-events-none" />
                                </div>

                                {/* Full-Width Filmstrip / Tiled Thumbnails & Semi-Transparent Overlaid Labels */}
                                <div className="flex-1 h-full flex items-center gap-1 px-1 overflow-hidden relative">
                                  {layer.layerKind !== 'text' && (
                                    <LayarClipFilmstrip
                                      src={layer.src}
                                      thumbnailSrc={layer.thumbnailSrc}
                                      mediaType={layer.mediaType}
                                      widthPx={widthPx}
                                      tileHeightPx={36}
                                      mediaOffset={layer.mediaOffset ?? 0}
                                      clipDurationSec={Math.max(0.1, layer.endTime - layer.startTime)}
                                      videoDurationSec={layer.videoDuration}
                                      clipSpeed={layer.speed ?? playbackSpeed}
                                      fallbackBgColor={slotPastel.clipBg}
                                    />
                                  )}
                                  {layer.layerKind === 'text' ? (
                                    <div className="relative z-[2] h-6 w-6 rounded-xs bg-[#7c3aed] text-white flex items-center justify-center shrink-0 text-[11px] font-black shadow-2xs pointer-events-none">
                                      T
                                    </div>
                                  ) : null}
                                  {(layer.isFreezeFrame || layer.freeze) && (
                                    <span className="relative z-[2] px-1 py-0.5 rounded bg-sky-600/90 text-white text-[8px] font-black leading-none shrink-0 inline-flex items-center gap-0.5 backdrop-blur-[1px]">
                                      <Snowflake className="w-2 h-2 shrink-0" />
                                      {widthPx >= 80 && 'Beku'}
                                    </span>
                                  )}
                                  {layer.mediaType === 'video' && widthPx >= 100 && (
                                    <span className="relative z-[2] px-1 py-0.5 rounded bg-slate-900/70 text-white text-[8px] font-black leading-none shrink-0 backdrop-blur-[1px]">
                                      VID
                                    </span>
                                  )}
                                  {layer.mediaType === 'ppt' && widthPx >= 100 && (
                                    <span className="relative z-[2] px-1 py-0.5 rounded bg-amber-600/90 text-white text-[8px] font-black leading-none shrink-0 backdrop-blur-[1px]">
                                      PPT
                                    </span>
                                  )}
                                  {widthPx >= 95 && (
                                    <span
                                      className={`relative z-[2] text-[10px] font-black tracking-tight truncate shrink ${
                                        layer.layerKind === 'text'
                                          ? 'text-slate-900'
                                          : 'text-white bg-slate-900/55 px-1.5 py-0.5 rounded backdrop-blur-[1px] drop-shadow-xs'
                                      }`}
                                    >
                                      {layer.layerKind === 'text'
                                        ? layer.textContent || layer.name
                                        : layer.layerKind === 'sticker'
                                        ? 'PELEKAT'
                                        : layer.name}
                                    </span>
                                  )}
                                  {(() => {
                                    const fxCount = getClipEffectSummaryCount(layer, {
                                      globalChroma: hijauConfig.enabled,
                                      globalAdjustments: hasCustomColorAdj(adjustments),
                                    });
                                    if (fxCount === 0) return null;
                                    if (widthPx < 140) {
                                      return (
                                        <span
                                          className="relative z-[2] pointer-events-none ml-auto px-1.5 py-0.5 rounded-full bg-[#7c3aed]/90 text-white text-[8px] font-extrabold leading-none shrink-0 whitespace-nowrap shadow-2xs backdrop-blur-[1px]"
                                          title={`${fxCount} kesan aktif`}
                                        >
                                          fx {fxCount}
                                        </span>
                                      );
                                    }
                                    const textAnimCount = layer.textAnimation
                                      ? (layer.textAnimation.in.type !== 'none' ? 1 : 0) +
                                        (layer.textAnimation.out.type !== 'none' ? 1 : 0) +
                                        (layer.textAnimation.loop.type !== 'none' ? 1 : 0)
                                      : 0;
                                    return (
                                      <div className="relative z-[2] flex items-center gap-0.5 ml-auto shrink-0 bg-slate-900/35 px-1 py-0.5 rounded backdrop-blur-[1px]">
                                        {layer.animations.slice(0, 2).map((anim) => {
                                          const meta = LAYAR_ANIMATION_PRESETS.find((p) => p.type === anim);
                                          return (
                                            <span
                                              key={anim}
                                              className="px-1 py-0.5 rounded bg-[#475569] text-white text-[9px] font-bold leading-none whitespace-nowrap"
                                            >
                                              {meta?.shortLabel || anim}
                                            </span>
                                          );
                                        })}
                                        {layer.animations.length > 2 && (
                                          <span className="px-1 py-0.5 rounded bg-[#334155] text-white text-[8px] font-bold leading-none whitespace-nowrap">
                                            +{layer.animations.length - 2}
                                          </span>
                                        )}
                                        {textAnimCount > 0 && (
                                          <span className="px-1 py-0.5 rounded bg-[#7c3aed] text-white text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            T·fx{textAnimCount}
                                          </span>
                                        )}
                                        {layer.mask && layer.mask.type !== 'none' && (
                                          <span className="px-1 py-0.5 rounded bg-amber-400/95 text-[#0F172A] text-[8px] font-extrabold leading-none flex items-center gap-0.5 whitespace-nowrap">
                                            <Shapes className="w-2 h-2" />
                                            {layer.mask.type.slice(0, 4)}
                                          </span>
                                        )}
                                        {layer.visualEffect && layer.visualEffect !== 'none' && (
                                          <span className="px-1 py-0.5 rounded bg-fuchsia-100/95 text-fuchsia-800 border border-fuchsia-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            Tona
                                          </span>
                                        )}
                                        {hasCustomColorAdj(layer.adjustments) && (
                                          <span className="px-1 py-0.5 rounded bg-violet-100 text-[#6d28d9] border border-violet-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            Laras
                                          </span>
                                        )}
                                        {typeof layer.speed === 'number' && Math.abs(layer.speed - 1) > 0.01 && (
                                          <span className="px-1 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            {Number(layer.speed.toFixed(1))}x
                                          </span>
                                        )}
                                        {layer.reversed && (
                                          <span className="px-1 py-0.5 rounded bg-indigo-100 text-indigo-800 border border-indigo-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            Rev
                                          </span>
                                        )}
                                        {layer.stabilizeLevel && layer.stabilizeLevel > 0 && (
                                          <span className="px-1 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            Stab
                                          </span>
                                        )}
                                        {hasActiveKaburEffect(layer) && (
                                          <span className="px-1 py-0.5 rounded bg-cyan-100 text-cyan-800 border border-cyan-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            Kabur
                                          </span>
                                        )}
                                        {(((Math.round(layer.rotation ?? 0) % 360) + 360) % 360) !== 0 && (
                                          <span className="px-1 py-0.5 rounded bg-slate-200 text-slate-800 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            {((Math.round(layer.rotation ?? 0) % 360) + 360) % 360}°
                                          </span>
                                        )}
                                        {(layer.bgColor || layer.bgRemoved) && (
                                          <span className="px-1 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 text-[8px] font-extrabold leading-none whitespace-nowrap">
                                            Latar
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </div>

                                {/* Right Trim Handle */}
                                <div
                                  onPointerDown={(e) =>
                                    startClipTrimDrag(
                                      e,
                                      'photo',
                                      layer.id,
                                      'end',
                                      layer.startTime,
                                      layer.endTime
                                    )
                                  }
                                  style={{ touchAction: 'none' }}
                                  title="Potong / Raras penghujung klip (Trim Kanan)"
                                  className="w-2.5 sm:w-2 h-full bg-[#475569]/85 hover:bg-[#334155] active:bg-[#1E293B] flex items-center justify-center cursor-ew-resize shrink-0 z-[6] border-l border-white/50 select-none"
                                >
                                  <span className="w-0.5 h-3.5 bg-white/90 rounded-full pointer-events-none" />
                                </div>
                              </div>
                            );
                          })}

                          {/* Seam Transition Buttons between adjacent clips on L01-L05 */}
                          {slotLayers.slice(0, -1).map((layerA, idx) => {
                            const layerB = slotLayers[idx + 1];
                            if (!areBaseClipsAdjacent(layerA, layerB)) return null;
                            const seamSec = (layerA.endTime + layerB.startTime) * 0.5;
                            const seamLeftPx = Math.max(10, seamSec * pixelsPerSecond);
                            const tr = layerA.transitionOut;
                            const isSet = Boolean(tr && tr.type !== 'none');
                            const isSelectedBtn =
                              subDrawer === 'peralihan' &&
                              selectedTransitionTrack.kind === 'slot' &&
                              selectedTransitionTrack.slotIndex === slotIdx &&
                              selectedTransitionClipAId === layerA.id;
                            return (
                              <button
                                key={`tr-slot-${slotIdx}-${layerA.id}-${layerB.id}`}
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenTransitionPicker(layerA.id, {
                                    kind: 'slot',
                                    slotIndex: slotIdx as LayarLayerSlotIndex,
                                  });
                                }}
                                style={{ left: `${seamLeftPx}px` }}
                                title={
                                  isSet
                                    ? `Peralihan ${formatLayerSlotLabel(slotIdx)}: ${
                                        LAYAR_TRANSITION_PRESETS.find((p) => p.type === tr!.type)?.label || tr!.type
                                      } (${tr!.duration.toFixed(1)}s)`
                                    : `Tambah Peralihan pada ${formatLayerSlotLabel(slotIdx)}`
                                }
                                aria-label={`Tetapkan peralihan pada ${formatLayerSlotLabel(slotIdx)}`}
                                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] flex flex-col items-center justify-center rounded-md border shadow-sm transition-all cursor-pointer ${
                                  isSet
                                    ? isSelectedBtn
                                      ? 'bg-[#312E81] border-white text-white px-1 py-0.5 ring-2 ring-[#818CF8]'
                                      : 'bg-[#334155] hover:bg-[#1E293B] border-[#818CF8] text-white px-1 py-0.5'
                                    : isSelectedBtn
                                    ? 'bg-[#CBD5E1] border-[#334155] text-[#0F172A] w-5 h-5 ring-2 ring-[#475569]'
                                    : 'bg-white/95 hover:bg-[#E2E8F0] border-[#94A3B8] text-[#475569] w-5 h-5'
                                }`}
                              >
                                <ArrowLeftRight className="w-3 h-3 shrink-0" />
                                {isSet && (
                                  <span className="text-[8px] font-bold leading-none tabular-nums mt-0.5">
                                    {tr!.duration.toFixed(1)}s
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center">
                          <span className={`text-[10px] opacity-85 px-2 ${slotPastel.sidebarText}`}>
                            {isVisualClipDragging
                              ? `Lepaskan klip di sini untuk letak pada ${formatLayerSlotLabel(slotIdx)}`
                              : 'Slot kosong — tekan butang [+ Media] di bawah untuk tambah media'}
                          </span>
                        </div>
                      )}
                      {renderDraggedClipPreview(trackKey)}
                      </div>
                    </div>
                  );
                })}

              {/* Right Track Clip Lane: VIDEO UTAMA (Vid) (h-12 = 48px, soft periwinkle / lavender-blue) */}
              {(() => {
                const activeBaseClips = baseClips
                  .filter((b) => b.endTime > b.startTime)
                  .sort((a, b) => a.startTime - b.startTime);
                const isDropTarget = activeClipDrag?.targetTrackKey === 'base';
                return (
                  <div
                    data-track-drop-key="base"
                    onClick={(e) => {
                      if (performance.now() < suppressClipClickUntilRef.current) return;
                      setSelectedTimelineTrack('base');
                      setSelectedLayerId(null);
                      setSelectedAudioClipId(null);
                      if (!selectedBaseClipId && activeBaseClips[0]) {
                        setSelectedBaseClipId(activeBaseClips[0].id);
                      }
                      if (!timelinePinchRef.current.active && !isClipDraggingRef.current) {
                        scrubTimelineFromClientX(e.clientX);
                      }
                    }}
                    onPointerDown={(e) => {
                      if (e.pointerType === 'mouse' && !isClipDraggingRef.current) {
                        handleTimelineScrubDown(e);
                      }
                    }}
                    style={{
                      touchAction: activeClipDrag ? 'none' : 'pan-x pan-y',
                      width: `${totalTimelineWidthPx}px`,
                      minWidth: '100%',
                      height: '48px',
                      minHeight: '48px',
                      flexShrink: 0,
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                    className={`h-12 shrink-0 border-b border-[#CBD5E1] transition-colors cursor-pointer ${
                      isDropTarget
                        ? 'bg-[#CBD5E1]/60 ring-1 ring-inset ring-[#64748B]/80'
                        : selectedTimelineTrack === 'base'
                        ? 'bg-[#E2E8F0]'
                        : 'bg-[#F5F7FA] hover:bg-[#EDF1F7]'
                    }`}
                  >
                    <div
                      style={{
                        marginLeft: `${halfViewportW}px`,
                        width: `${timelineInnerWidthPx}px`,
                      }}
                      className="relative h-full"
                    >
                    {activeBaseClips.length > 0 ? (
                      <>
                        {activeBaseClips.map((clip) => {
                          const leftPx = Math.max(0, clip.startTime * pixelsPerSecond);
                          const widthPx = Math.max(
                            18,
                            (clip.endTime - clip.startTime) * pixelsPerSecond
                          );
                          const isClipActive =
                            selectedTimelineTrack === 'base' && selectedBaseClipId === clip.id;
                          const isBeingDragged = activeClipDrag?.clipId === clip.id;
                          const isHoldPending = pendingHoldClipId === clip.id;
                          const hasAnims = Boolean(clip.animations && clip.animations.length > 0);
                          const hasMask = Boolean(clip.mask && clip.mask.type !== 'none');
                          return (
                            <div
                              key={clip.id}
                              onPointerDown={(e) => startClipLongPress(e, 'base', clip.id)}
                              onContextMenu={(e) => e.preventDefault()}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (performance.now() < suppressClipClickUntilRef.current) return;
                                setSelectedTimelineTrack('base');
                                setSelectedBaseClipId(clip.id);
                                setSelectedLayerId(null);
                                setSelectedAudioClipId(null);
                              }}
                              style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
                              className={`absolute top-1.5 bottom-1.5 rounded-md border-2 overflow-hidden flex bg-[#CBD5E1] transition-all ${
                                isBeingDragged
                                  ? 'opacity-25 border-dashed border-[#64748B] pointer-events-none'
                                  : isHoldPending
                                  ? 'border-[#334155] ring-2 ring-[#64748B] z-[8] shadow-md'
                                  : isClipActive
                                  ? 'border-[#334155] ring-1 ring-[#64748B]/85 z-[5] shadow-sm'
                                  : 'border-[#94A3B8]'
                              }`}
                            >
                              <div
                                onPointerDown={(e) =>
                                  startClipTrimDrag(
                                    e,
                                    'base',
                                    clip.id,
                                    'start',
                                    clip.startTime,
                                    clip.endTime
                                  )
                                }
                                style={{ touchAction: 'none' }}
                                title="Potong / Raras permulaan video (Trim Kiri)"
                                className="w-2.5 sm:w-2 h-full bg-[#F8FAFC] hover:bg-[#64748B] active:bg-[#475569] flex items-center justify-center shrink-0 cursor-ew-resize z-[6] select-none border-r border-[#CBD5E1]"
                              >
                                <span className="w-0.5 h-3.5 bg-[#475569] rounded-full pointer-events-none" />
                              </div>
                              <div className="flex-1 bg-[#CBD5E1] overflow-hidden relative">
                                <LayarClipFilmstrip
                                  src={clip.src}
                                  thumbnailSrc={clip.thumbnailSrc}
                                  mediaType={clip.mediaType}
                                  widthPx={widthPx}
                                  tileHeightPx={42}
                                  mediaOffset={clip.mediaOffset ?? 0}
                                  clipDurationSec={Math.max(0.1, clip.endTime - clip.startTime)}
                                  videoDurationSec={clip.videoDuration}
                                  clipSpeed={clip.speed ?? playbackSpeed}
                                  fallbackBgColor={
                                    !clip.color || clip.color === '#1E293B' ? '#E2E8F0' : clip.color
                                  }
                                />
                                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/60 z-[3]" />
                                {(clip.isFreezeFrame || clip.freeze) && (
                                  <div className="pointer-events-none absolute left-1 top-0.5 z-[4]">
                                    <span className="px-1.5 py-0.5 rounded bg-sky-600/95 text-white text-[8px] font-extrabold leading-none shadow-2xs inline-flex items-center gap-0.5">
                                      <Snowflake className="w-2 h-2 shrink-0" />
                                      {widthPx >= 64 ? 'Beku' : ''}
                                    </span>
                                  </div>
                                )}
                                {(() => {
                                  const fxCount = getClipEffectSummaryCount(clip, {
                                    globalChroma: hijauConfig.enabled,
                                    globalFilter: Boolean(filterId && filterId !== 'normal'),
                                    globalAdjustments: hasCustomColorAdj(adjustments),
                                    isBaseClip: true,
                                  });
                                  if (fxCount === 0) return null;
                                  if (widthPx < 140) {
                                    return (
                                      <div className="pointer-events-none absolute left-1 bottom-0.5 z-[4]">
                                        <span
                                          className="px-1.5 py-0.5 rounded-full bg-[#7c3aed] text-white text-[8px] font-extrabold leading-none shadow-2xs"
                                          title={`${fxCount} kesan aktif`}
                                        >
                                          fx {fxCount}
                                        </span>
                                      </div>
                                    );
                                  }
                                  return (
                                    <div className="pointer-events-none absolute left-1 bottom-0.5 flex items-center gap-0.5 z-[4]">
                                      {hasAnims &&
                                        clip.animations!.slice(0, 2).map((a) => (
                                          <span
                                            key={a}
                                            className="px-1 py-0 rounded bg-[#1E293B]/85 text-white text-[8px] font-bold leading-[12px]"
                                          >
                                            {a.replace('-in-out', '').replace('-out', '').slice(0, 6)}
                                          </span>
                                        ))}
                                      {hasAnims && clip.animations!.length > 2 && (
                                        <span className="px-1 py-0 rounded bg-[#475569]/90 text-white text-[8px] font-bold leading-[12px]">
                                          +{clip.animations!.length - 2}
                                        </span>
                                      )}
                                      {hasMask && (
                                        <span className="px-1 py-0 rounded bg-amber-400/95 text-[#0F172A] text-[8px] font-extrabold leading-[12px] flex items-center gap-0.5">
                                          <Shapes className="w-2 h-2" />
                                          {clip.mask!.type.slice(0, 4)}
                                        </span>
                                      )}
                                      {clip.visualEffect && clip.visualEffect !== 'none' && (
                                        <span className="px-1 py-0 rounded bg-fuchsia-100/95 text-fuchsia-900 text-[8px] font-extrabold leading-[12px]">
                                          Tona
                                        </span>
                                      )}
                                      {hasCustomColorAdj(clip.adjustments) && (
                                        <span className="px-1 py-0 rounded bg-violet-100/95 text-[#6d28d9] text-[8px] font-extrabold leading-[12px]">
                                          Laras
                                        </span>
                                      )}
                                      {typeof clip.speed === 'number' && Math.abs(clip.speed - 1) > 0.01 && (
                                        <span className="px-1 py-0 rounded bg-sky-100/95 text-sky-900 text-[8px] font-extrabold leading-[12px]">
                                          {Number(clip.speed.toFixed(1))}x
                                        </span>
                                      )}
                                      {clip.reversed && (
                                        <span className="px-1 py-0 rounded bg-indigo-100/95 text-indigo-900 text-[8px] font-extrabold leading-[12px]">
                                          Rev
                                        </span>
                                      )}
                                      {clip.stabilizeLevel && clip.stabilizeLevel > 0 && (
                                        <span className="px-1 py-0 rounded bg-emerald-100/95 text-emerald-900 text-[8px] font-extrabold leading-[12px]">
                                          Stab
                                        </span>
                                      )}
                                      {hasActiveKaburEffect(clip) && (
                                        <span className="px-1 py-0 rounded bg-cyan-100/95 text-cyan-900 text-[8px] font-extrabold leading-[12px]">
                                          Kabur
                                        </span>
                                      )}
                                      {(((Math.round(clip.rotation ?? 0) % 360) + 360) % 360) !== 0 && (
                                        <span className="px-1 py-0 rounded bg-slate-200/95 text-slate-900 text-[8px] font-extrabold leading-[12px]">
                                          {((Math.round(clip.rotation ?? 0) % 360) + 360) % 360}°
                                        </span>
                                      )}
                                      {isCustomBaseClipColor(clip.color) && (
                                        <span className="px-1 py-0 rounded bg-rose-100/95 text-rose-900 text-[8px] font-extrabold leading-[12px]">
                                          Latar
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}
                              </div>
                              <div
                                onPointerDown={(e) =>
                                  startClipTrimDrag(
                                    e,
                                    'base',
                                    clip.id,
                                    'end',
                                    clip.startTime,
                                    clip.endTime
                                  )
                                }
                                style={{ touchAction: 'none' }}
                                title="Potong / Raras penghujung video (Trim Kanan)"
                                className="w-2.5 sm:w-2 h-full bg-[#F8FAFC] hover:bg-[#64748B] active:bg-[#475569] flex items-center justify-center shrink-0 cursor-ew-resize z-[6] select-none border-l border-[#CBD5E1]"
                              >
                                <span className="w-0.5 h-3.5 bg-[#475569] rounded-full pointer-events-none" />
                              </div>
                            </div>
                          );
                        })}

                        {/* Seam Transition Buttons between adjacent Vid clips */}
                        {activeBaseClips.slice(0, -1).map((clipA, idx) => {
                          const clipB = activeBaseClips[idx + 1];
                          if (!areBaseClipsAdjacent(clipA, clipB)) return null;
                          const seamSec = (clipA.endTime + clipB.startTime) * 0.5;
                          const seamLeftPx = Math.max(10, seamSec * pixelsPerSecond);
                          const tr = clipA.transitionOut;
                          const isSet = Boolean(tr && tr.type !== 'none');
                          const isSelected =
                            subDrawer === 'peralihan' &&
                            selectedTransitionTrack.kind === 'base' &&
                            selectedTransitionClipAId === clipA.id;
                          return (
                            <button
                              key={`tr-${clipA.id}-${clipB.id}`}
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenTransitionPicker(clipA.id, { kind: 'base' });
                              }}
                              style={{ left: `${seamLeftPx}px` }}
                              title={
                                isSet
                                  ? `Peralihan: ${LAYAR_TRANSITION_PRESETS.find((p) => p.type === tr!.type)?.label || tr!.type} (${tr!.duration.toFixed(1)}s)`
                                  : 'Tambah Peralihan antara klip'
                              }
                              aria-label="Tetapkan peralihan antara klip"
                              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] flex flex-col items-center justify-center rounded-md border shadow-sm transition-all cursor-pointer ${
                                isSet
                                  ? isSelected
                                    ? 'bg-[#312E81] border-white text-white px-1 py-0.5 ring-2 ring-[#818CF8]'
                                    : 'bg-[#334155] hover:bg-[#1E293B] border-[#818CF8] text-white px-1 py-0.5'
                                  : isSelected
                                  ? 'bg-[#CBD5E1] border-[#334155] text-[#0F172A] w-5 h-5 ring-2 ring-[#475569]'
                                  : 'bg-white/95 hover:bg-[#E2E8F0] border-[#94A3B8] text-[#475569] w-5 h-5'
                              }`}
                            >
                              <ArrowLeftRight className="w-3 h-3 shrink-0" />
                              {isSet && (
                                <span className="text-[8px] font-bold leading-none tabular-nums mt-0.5">
                                  {tr!.duration.toFixed(1)}s
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center">
                        <span className="text-[10px] text-[#64748B] px-2">
                          Video Utama kosong — tekan butang [+ Media] di bawah untuk tambah video/latar
                        </span>
                      </div>
                    )}
                    {renderDraggedClipPreview('base')}
                    </div>
                  </div>
                );
              })()}

              {/* Right Track Clip Lanes: AUDIO 01..AUDIO 07 */}
              {visibleAudioSlots.map((slotIdx) => {
                  const isGreen = slotIdx === 0;
                  const aStyle = getAudioSlotStyle(slotIdx);
                  const trackKey = `audio-${slotIdx}`;
                  const laneClips = audioTracks
                    .filter((t) => t.slotIndex === slotIdx)
                    .sort((a, b) => a.trimStart - b.trimStart);
                  const isSelected = selectedTimelineTrack === trackKey;
                  const isDropTarget = activeClipDrag?.targetTrackKey === trackKey;

                  return (
                    <div
                      key={`lane-audio-${slotIdx}`}
                      data-track-drop-key={trackKey}
                      onClick={(e) => {
                        if (performance.now() < suppressClipClickUntilRef.current) return;
                        setSelectedTimelineTrack(trackKey);
                        setSelectedLayerId(null);
                        setSelectedBaseClipId(null);
                        if (laneClips[0]) setSelectedAudioClipId(laneClips[0].id);
                        setParamMode('audio');
                        if (!timelinePinchRef.current.active && !isClipDraggingRef.current) {
                          scrubTimelineFromClientX(e.clientX);
                        }
                      }}
                      onPointerDown={(e) => {
                        if (e.pointerType === 'mouse' && !isClipDraggingRef.current) {
                          handleTimelineScrubDown(e);
                        }
                      }}
                      style={{
                        touchAction: activeClipDrag ? 'none' : 'pan-x pan-y',
                        width: `${totalTimelineWidthPx}px`,
                        minWidth: '100%',
                        height: '44px',
                        minHeight: '44px',
                        flexShrink: 0,
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                      className={`h-11 shrink-0 border-b border-[#CBD5E1] transition-colors cursor-pointer ${
                        isDropTarget
                          ? 'bg-[#D1FAE5] ring-1 ring-inset ring-[#10B981]/70'
                          : isSelected
                          ? 'bg-[#E2E8F0]'
                          : 'bg-[#F5F7FA] hover:bg-[#EDF1F7]'
                      }`}
                    >
                      <div
                        style={{
                          marginLeft: `${halfViewportW}px`,
                          width: `${timelineInnerWidthPx}px`,
                        }}
                        className="relative h-full"
                      >
                      {laneClips.length > 0 ? (
                        laneClips.map((track) => {
                          const leftPx = Math.max(0, track.trimStart * pixelsPerSecond);
                          const widthPx = Math.max(
                            18,
                            (track.trimEnd - track.trimStart) * pixelsPerSecond
                          );
                          const isClipSelected = isSelected && selectedAudioClipId === track.id;
                          const isBeingDragged = activeClipDrag?.clipId === track.id;
                          const isHoldPending = pendingHoldClipId === track.id;
                          return (
                            <div
                              key={track.id}
                              onPointerDown={(e) => startClipLongPress(e, 'audio', track.id)}
                              onContextMenu={(e) => e.preventDefault()}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (performance.now() < suppressClipClickUntilRef.current) return;
                                setSelectedTimelineTrack(trackKey);
                                setSelectedAudioClipId(track.id);
                                setSelectedLayerId(null);
                                setSelectedBaseClipId(null);
                                setParamMode('audio');
                              }}
                              style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
                              className={`absolute top-1 bottom-1 rounded-md border flex items-center overflow-hidden transition-all ${
                                isBeingDragged
                                  ? 'opacity-25 border-dashed border-[#64748B] bg-slate-200 pointer-events-none'
                                  : track.muted
                                  ? 'bg-slate-200 border-slate-400 opacity-60'
                                  : `${aStyle.clipBg} ${aStyle.clipBorder}`
                              } ${
                                isHoldPending
                                  ? 'ring-2 ring-[#475569] z-[8] shadow-md'
                                  : isClipSelected && !isBeingDragged
                                  ? 'ring-1 ring-[#334155] z-[5]'
                                  : ''
                              }`}
                            >
                              <div
                                onPointerDown={(e) =>
                                  startClipTrimDrag(
                                    e,
                                    'audio',
                                    track.id,
                                    'start',
                                    track.trimStart,
                                    track.trimEnd
                                  )
                                }
                                style={{ touchAction: 'none' }}
                                title="Potong / Raras permulaan audio (Trim Kiri)"
                                className="w-2.5 sm:w-2 h-full bg-white/85 hover:bg-white active:bg-[#64748B] flex items-center justify-center cursor-ew-resize shrink-0 z-[6] select-none border-r border-black/10"
                              >
                                <span className="w-0.5 h-3 bg-slate-600 rounded-full pointer-events-none" />
                              </div>

                              <div className="px-1.5 shrink-0 flex items-center gap-1">
                                {isGreen ? (
                                  <Mic className={`w-3.5 h-3.5 ${aStyle.text}`} />
                                ) : (
                                  <Music className={`w-3.5 h-3.5 ${aStyle.text}`} />
                                )}
                              </div>

                              {/* Waveform Bars */}
                              <div className="flex-1 h-full flex items-center gap-px pr-1 overflow-hidden">
                                {track.waveformPeaks.map((pk, barIdx) => (
                                  <div
                                    key={barIdx}
                                    style={{ height: `${Math.max(16, Math.round(pk * 88))}%` }}
                                    className={`flex-1 rounded-full ${
                                      track.muted
                                        ? 'bg-slate-400'
                                        : barIdx % 2 === 0
                                        ? aStyle.barA
                                        : aStyle.barB
                                    }`}
                                  />
                                ))}
                              </div>

                              <div
                                onPointerDown={(e) =>
                                  startClipTrimDrag(
                                    e,
                                    'audio',
                                    track.id,
                                    'end',
                                    track.trimStart,
                                    track.trimEnd
                                  )
                                }
                                style={{ touchAction: 'none' }}
                                title="Potong / Raras penghujung audio (Trim Kanan)"
                                className="w-2.5 sm:w-2 h-full bg-white/85 hover:bg-white active:bg-[#64748B] flex items-center justify-center cursor-ew-resize shrink-0 z-[6] select-none border-l border-black/10"
                              >
                                <span className="w-0.5 h-3 bg-slate-600 rounded-full pointer-events-none" />
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="w-full h-full flex items-center">
                          <span className="text-[10px] text-[#64748B] px-2">
                            {isAudioClipDragging
                              ? `Lepaskan klip audio di sini untuk letak pada ${formatAudioSlotLabel(slotIdx)}`
                              : `Slot ${formatAudioFullLabel(slotIdx)} kosong — tekan [+ Media] atau [Audio] di bawah`}
                          </span>
                        </div>
                      )}
                      {renderDraggedClipPreview(trackKey)}
                      </div>
                    </div>
                  );
                })}
            </div>
            </div>
          </div>
        </div>

        {/* COMPACT CONTEXTUAL DRAWER SHEET (Anchored inside Zone 4 bottom — NEVER covers Zone 2 Video Preview!) */}
        {subDrawer !== null && subDrawer !== 'teks' && subDrawer !== 'kuatkan' && (() => {
          const isCompactStripMode =
            subDrawer === 'sains' ||
            subDrawer === 'nisbah' ||
            subDrawer === 'pelekat' ||
            subDrawer === 'animasi' ||
            subDrawer === 'topeng' ||
            subDrawer === 'kesan' ||
            subDrawer === 'latar' ||
            subDrawer === 'hapuslatar' ||
            subDrawer === 'peralihan';
          return (
          <div
            className={
              isCompactStripMode
                ? 'shrink-0 bg-transparent text-[#1E293B] z-30'
                : `shrink-0 ${
                    subDrawer === 'stabil' || subDrawer === 'kabur'
                      ? 'overflow-visible'
                      : subDrawer === 'rakam'
                      ? 'max-h-[142px] overflow-y-auto'
                      : 'max-h-[35vh] sm:max-h-[196px] overflow-y-auto'
                  } bg-[#F4F7FA]/98 ${
                    subDrawer === 'rakam' ? 'px-3 py-1.5' : 'px-3 py-2'
                  } border-t border-slate-200 text-[#1E293B] z-30 shadow-[0_-10px_28px_rgba(148,163,184,0.18)]`
            }
          >
            {isCompactStripMode ? null : subDrawer === 'stabil' ? (
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 mb-2.5">
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsKaburTimesMenuOpen(false);
                      setSubDrawer('kabur');
                      setActiveBottomTab('kabur');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[12px] font-semibold text-[#334155] hover:text-[#0F172A] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Droplets className="w-3.5 h-3.5 text-[#475569]" />
                    <span>Kabur</span>
                  </button>
                </div>

                <span className="text-[15px] font-bold text-[#1E293B] tracking-tight text-center">
                  Stabil
                </span>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={releaseAllHighlightsAndMenus}
                    aria-label="Sahkan dan Tutup Panel"
                    title="Sahkan"
                    className="p-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] border border-[#334155] text-white cursor-pointer transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : subDrawer === 'kabur' ? (() => {
              const target = getActiveVisualClipTarget();
              const curCfg = resolveClipKaburConfig(
                target?.kind === 'layer' ? target.layer : target?.kind === 'base' ? target.clip : null
              );
              const historyKey = target ? getKaburClipHistoryKey(target) : '';
              const canUndoLocal = (kaburLocalHistoryRef.current.get(historyKey)?.length || 0) > 0;
              return (
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  {/* 3 mini mode tabs */}
                  <div
                    role="tablist"
                    aria-label="Mod Kabur Lokal"
                    className="flex items-center gap-1 bg-white border border-[#CBD5E1] p-0.5 rounded-lg overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  >
                    {(
                      [
                        { id: 'deblur', label: 'Deblur', active: isDeblurActive(curCfg) },
                        { id: 'motion', label: 'Motion Blur', active: isMotionReductionActive(curCfg) },
                        { id: 'blur', label: 'Kabur (Blur)', active: isGaussianBlurActive(curCfg) },
                      ] as const
                    ).map((tab) => {
                      const selected = kaburPanelTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            setIsKaburTimesMenuOpen(false);
                            setKaburPanelTab(tab.id);
                          }}
                          className={`relative px-2 py-1 rounded-md text-[12px] font-bold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1 ${
                            selected
                              ? 'bg-[#475569] text-white shadow-xs'
                              : 'text-[#334155] hover:bg-[#E2E8F0]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {tab.active && (
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                selected ? 'bg-cyan-300' : 'bg-[#0EA5E9]'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Right compact actions: Undo (local) + Reset + Done */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={handleUndoKaburLocal}
                      disabled={!canUndoLocal}
                      aria-label="Undur Langkah Kabur"
                      title="Undur Kabur"
                      className={`p-1.5 rounded-lg border transition-colors ${
                        canUndoLocal
                          ? 'bg-white hover:bg-[#E2E8F0] border-[#CBD5E1] text-[#334155] cursor-pointer'
                          : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                      }`}
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleResetKaburLocal}
                      aria-label="Reset Tab Kabur"
                      title="Reset"
                      className="p-1.5 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#334155] cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={releaseAllHighlightsAndMenus}
                      aria-label="Selesai dan Guna"
                      title="Selesai"
                      className="p-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] border border-[#334155] text-white cursor-pointer transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })() : (
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[13px] font-bold text-[#334155]">
                {subDrawer === 'diahan' &&
                  `Kelajuan Klip (Laju · ${
                    selectedTimelineTrack.startsWith('audio-')
                      ? selectedAudioClip?.name || 'Audio'
                      : selectedLayer?.name || selectedBaseClip?.name || 'Klip Aktif'
                  })`}
                {subDrawer === 'optik' &&
                  `Optik · Optical Flow (${
                    selectedLayer?.name || selectedBaseClip?.name || 'Klip Aktif'
                  })`}
                {subDrawer === 'audio' && `Audio 01–${formatAudioSlotLabel(MAX_AUDIO_SLOTS - 1)} (Serentak)`}
                {subDrawer === 'bising' &&
                  `Kurangkan Bising Audio/Video (${
                    resolveNoiseReductionTarget()?.name || 'Klip Aktif'
                  })`}
                {subDrawer === 'rakam' && 'Perakam Suara (Voice Recorder) Layar'}
                {subDrawer === 'hijau' &&
                  'Hijau · Skrin Hijau (Chroma Key) & Lapisan Latar'}
                {subDrawer === 'transkrip' && 'Transkrip & Teks Auto'}
                {subDrawer === 'cutout' &&
                  `Cut Out Gambar · Buang Latar Pintar (${selectedLayer?.name || 'Pilih Lapisan'})`}
                {subDrawer === 'fps' &&
                  `Kadar Bingkai Main Balik Kanvas (${
                    targetFps === 'unlimited' ? 'Unlimited' : `${targetFps} fps`
                  })`}
                {subDrawer === 'templat' && 'Templat Studio'}
                {subDrawer === 'potong' &&
                  `Potong (Crop) · ${selectedLayer?.name || 'Pilih Lapisan'}`}
                {subDrawer === 'susunan' && `Susunan Lapisan & Kawalan (Maks ${MAX_LAYER_SLOTS})`}
                {subDrawer === 'sarikata' && 'Sari Kata (Subtitles)'}
                {subDrawer === 'penapis' && 'Penapis Warna Sinematik'}
                {subDrawer === 'laras' &&
                  `Laras Warna & Transformasi (${
                    selectedLayer?.name || selectedBaseClip?.name || 'Klip Aktif'
                  })`}
                {subDrawer === 'slot-picker' &&
                  (targetSlotForAdd === 'base'
                    ? 'Pilih Gambar Video Utama'
                    : `Tambah Media ke ${formatLayerFullLabel(Number(targetSlotForAdd ?? 0))}`)}
              </span>

              <div className="flex items-center gap-1.5">
                {subDrawer !== 'fps' &&
                  subDrawer !== 'rakam' &&
                  subDrawer !== 'diahan' &&
                  subDrawer !== 'optik' &&
                  subDrawer !== 'audio' &&
                  subDrawer !== 'bising' &&
                  subDrawer !== 'susunan' &&
                  subDrawer !== 'laras' &&
                  subDrawer !== 'sarikata' &&
                  subDrawer !== 'transkrip' &&
                  activeSuntingTool !== 'beku' &&
                  activeSuntingTool !== 'undur' && (
                  <button
                    type="button"
                    onClick={handleDeleteSelectedLayer}
                    title="Padam Lapisan / Trek Aktif"
                    aria-label="Padam Lapisan atau Trek Aktif"
                    className="px-2 py-1 rounded bg-red-500/20 hover:bg-red-500/35 text-red-300 text-[12px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Padam</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={releaseAllHighlightsAndMenus}
                  aria-label="Tutup Panel"
                  className="p-1 rounded bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#475569] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            )}

            {/* 0A. Stabil (4-Detent Video Stabilization Slider) */}
            {subDrawer === 'stabil' && (() => {
              const target = getActiveVisualClipTarget();
              const activeLevel: LayarStabilizeLevel =
                target?.kind === 'layer'
                  ? target.layer.stabilizeLevel ?? 0
                  : target?.kind === 'base'
                  ? target.clip.stabilizeLevel ?? 0
                  : 0;
              const activeStop = STABILIZE_STOPS[activeLevel] || STABILIZE_STOPS[0];
              const pct = (activeLevel / 3) * 100;
              const targetName =
                target?.kind === 'layer'
                  ? target.layer.name
                  : target?.kind === 'base'
                  ? target.clip.name || 'Vid'
                  : 'Tiada klip';

              return (
                <div className="space-y-2.5 px-1 pb-1">
                  <div className="relative pt-2 pb-1 px-2">
                    {/* Track + Detent Ticks + Thumb */}
                    <div className="relative h-6 flex items-center">
                      {/* Base Track */}
                      <div className="w-full h-1 bg-[#CBD5E1] rounded-full relative">
                        {/* Silver Slate Active Fill */}
                        <div
                          className="absolute left-0 top-0 bottom-0 rounded-full bg-gradient-to-r from-[#64748B] to-[#475569] transition-all duration-150"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {/* 4 Vertical Tick Marks */}
                      {STABILIZE_STOPS.map((stop, idx) => {
                        const stopPct = (idx / 3) * 100;
                        const isPassed = idx <= activeLevel;
                        return (
                          <div
                            key={stop.level}
                            style={{ left: `${stopPct}%` }}
                            className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[2px] h-3.5 rounded-full pointer-events-none transition-colors ${
                              isPassed ? 'bg-[#475569]' : 'bg-[#94A3B8]'
                            }`}
                          />
                        );
                      })}

                      {/* Circular White-Ring Thumb Knob */}
                      <div
                        style={{ left: `${pct}%` }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white shadow-[0_0_0_2px_#475569,0_2px_8px_rgba(15,23,42,0.2)] flex items-center justify-center pointer-events-none transition-all duration-150 z-10"
                      >
                        <div className="w-2 h-2 rounded-full bg-[#475569]" />
                      </div>

                      {/* Accessible Interactive Range Overlay */}
                      <input
                        type="range"
                        aria-label="Tahap Penstabilan Video"
                        min={0}
                        max={3}
                        step={1}
                        value={activeLevel}
                        onChange={(e) =>
                          handleUpdateClipStabilize(Number(e.target.value) as LayarStabilizeLevel)
                        }
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                      />
                    </div>

                    {/* 4 Tappable Labels Directly Below Detent Stops */}
                    <div className="grid grid-cols-4 mt-1.5">
                      {STABILIZE_STOPS.map((stop, idx) => {
                        const isCurrent = activeLevel === stop.level;
                        const alignClass =
                          idx === 0
                            ? 'text-left'
                            : idx === 3
                            ? 'text-right'
                            : 'text-center';
                        return (
                          <button
                            key={stop.label}
                            type="button"
                            onClick={() => handleUpdateClipStabilize(stop.level)}
                            className={`text-[13px] font-semibold cursor-pointer transition-colors py-0.5 ${alignClass} ${
                              isCurrent
                                ? 'text-[#0F172A] font-bold'
                                : 'text-[#64748B] hover:text-[#334155]'
                            }`}
                          >
                            {stop.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[12px] text-[#64748B] px-2">
                    <span className="truncate">Klip: {targetName}</span>
                    <span className="font-mono text-[#334155] font-semibold shrink-0">
                      {activeStop.label} · Potong Auto {activeStop.cropPercentLabel}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* 0B. Kabur Panel (100% Local DSP: Deblur | Motion Blur | Gaussian Blur) */}
            {subDrawer === 'kabur' && (() => {
              const target = getActiveVisualClipTarget();
              const curCfg = resolveClipKaburConfig(
                target?.kind === 'layer'
                  ? target.layer
                  : target?.kind === 'base'
                  ? target.clip
                  : null
              );
              const targetName =
                target?.kind === 'layer'
                  ? target.layer.name
                  : target?.kind === 'base'
                  ? target.clip.name || 'Vid'
                  : 'Tiada klip';
              const clipTrackKey = target ? getKaburClipHistoryKey(target) : '';
              const detected = clipTrackKey
                ? getClipDetectedMotionAngle(kaburEngineRef.current, clipTrackKey)
                : null;
              const displayAngle =
                curCfg.motionAutoAngle && detected ? detected.angleDeg : curCfg.motionAngleDeg;

              const renderSlider = (
                label: string,
                value: number,
                min: number,
                max: number,
                suffix: string,
                ariaLabel: string,
                onChangeVal: (val: number) => void,
                disabled = false
              ) => {
                const pct = ((value - min) / Math.max(1, max - min)) * 100;
                return (
                  <div className={`flex items-center gap-2 ${disabled ? 'opacity-55' : ''}`}>
                    <span className="w-[62px] text-[12px] font-semibold text-[#334155] shrink-0 truncate">
                      {label}
                    </span>
                    <div className="relative flex-1 h-5 flex items-center">
                      <div className="w-full h-1 bg-[#CBD5E1] rounded-full relative">
                        <div
                          className="absolute left-0 top-0 bottom-0 rounded-full bg-gradient-to-r from-[#64748B] to-[#475569]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div
                        style={{ left: `${pct}%` }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_0_2px_#475569,0_1px_4px_rgba(15,23,42,0.2)] flex items-center justify-center pointer-events-none z-10"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-[#475569]" />
                      </div>
                      <input
                        type="range"
                        aria-label={ariaLabel}
                        min={min}
                        max={max}
                        value={value}
                        disabled={disabled}
                        onPointerDown={() => {
                          if (!disabled && target) {
                            pushKaburLocalSnapshot(target, curCfg);
                          }
                        }}
                        onChange={(e) => onChangeVal(Number(e.target.value))}
                        className={`absolute inset-0 w-full h-full opacity-0 z-20 ${
                          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      />
                    </div>
                    <span className="w-[40px] text-right text-[12px] font-mono font-semibold text-[#334155] tabular-nums shrink-0">
                      {value}
                      {suffix}
                    </span>
                  </div>
                );
              };

              return (
                <div className="space-y-2 px-0.5 pb-0.5">
                  {kaburPanelTab === 'deblur' && (
                    <>
                      {/* Algorithm selector row + optional Times chips for Richardson-Lucy */}
                      <div className="flex items-center justify-between gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        <div className="flex items-center gap-1 shrink-0">
                          {KABUR_ALGORITHMS.map((alg) => {
                            const selected = curCfg.deblurAlgorithm === alg.id;
                            return (
                              <button
                                key={alg.id}
                                type="button"
                                onClick={() =>
                                  handleUpdateClipKabur(
                                    { deblurAlgorithm: alg.id as LayarDeblurAlgorithm },
                                    true
                                  )
                                }
                                className={`px-2 py-1 rounded-md text-[11.5px] font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#334155] text-white border-[#334155]'
                                    : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                                }`}
                              >
                                {alg.shortLabel}
                              </button>
                            );
                          })}
                        </div>

                        {curCfg.deblurAlgorithm === 'richardson-lucy' && (
                          <div className="relative flex items-center gap-1 shrink-0">
                            <span className="text-[11px] font-semibold text-[#64748B]">Times</span>
                            <button
                              type="button"
                              onClick={() => setIsKaburTimesMenuOpen((p) => !p)}
                              aria-haspopup="listbox"
                              aria-expanded={isKaburTimesMenuOpen}
                              className="px-2 py-1 rounded-md bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#1E293B] text-[11.5px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <span>{curCfg.deblurIterations}x</span>
                              <ChevronDown
                                className={`w-3 h-3 text-[#64748B] transition-transform ${
                                  isKaburTimesMenuOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            {isKaburTimesMenuOpen && (
                              <div
                                role="listbox"
                                aria-label="Iterasi Richardson-Lucy"
                                className="absolute right-0 bottom-full mb-1 w-20 bg-white border border-[#CBD5E1] rounded-lg shadow-xl py-1 z-50"
                              >
                                {KABUR_DEBLUR_ITERATIONS.map((iter) => {
                                  const sel = curCfg.deblurIterations === iter;
                                  return (
                                    <button
                                      key={iter}
                                      type="button"
                                      role="option"
                                      aria-selected={sel}
                                      onClick={() => {
                                        handleUpdateClipKabur(
                                          { deblurIterations: iter as LayarDeblurIterations },
                                          true
                                        );
                                        setIsKaburTimesMenuOpen(false);
                                      }}
                                      className={`w-full px-2.5 py-1 text-left text-[12px] font-semibold flex items-center justify-between cursor-pointer ${
                                        sel
                                          ? 'bg-[#E2E8F0] text-[#0F172A]'
                                          : 'text-[#334155] hover:bg-[#F1F5F9]'
                                      }`}
                                    >
                                      <span>{iter}x</span>
                                      {sel && <Check className="w-3 h-3 text-[#475569]" />}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {renderSlider(
                        'Deblur',
                        curCfg.deblurAmount,
                        0,
                        100,
                        '%',
                        'Kekuatan Deblur',
                        (val) => handleUpdateClipKabur({ deblurAmount: val }, false)
                      )}
                      {renderSlider(
                        'Blend',
                        curCfg.deblurBlend,
                        0,
                        100,
                        '%',
                        'Campuran Frame Asal dan Deblur',
                        (val) => handleUpdateClipKabur({ deblurBlend: val }, false)
                      )}
                    </>
                  )}

                  {kaburPanelTab === 'motion' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateClipKabur(
                                {
                                  motionEnabled: !curCfg.motionEnabled,
                                  motionStrength:
                                    !curCfg.motionEnabled && curCfg.motionStrength === 0
                                      ? 55
                                      : curCfg.motionStrength,
                                },
                                true
                              )
                            }
                            className={`px-2 py-1 rounded-md text-[11.5px] font-bold border transition-colors cursor-pointer ${
                              curCfg.motionEnabled
                                ? 'bg-[#334155] text-white border-[#334155]'
                                : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                            }`}
                          >
                            {curCfg.motionEnabled ? 'Aktif' : 'Mati'}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateClipKabur(
                                {
                                  motionEnabled: true,
                                  motionAutoAngle: !curCfg.motionAutoAngle,
                                  motionStrength:
                                    curCfg.motionStrength === 0 ? 55 : curCfg.motionStrength,
                                },
                                true
                              )
                            }
                            className={`px-2 py-1 rounded-md text-[11.5px] font-bold border transition-colors cursor-pointer ${
                              curCfg.motionAutoAngle
                                ? 'bg-[#E2E8F0] text-[#0F172A] border-[#64748B]'
                                : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                            }`}
                          >
                            {curCfg.motionAutoAngle
                              ? `Auto · ${displayAngle}°`
                              : 'Sudut Manual'}
                          </button>
                        </div>
                        <span className="text-[11.5px] font-medium text-[#64748B] truncate">
                          Klip: {targetName}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5">
                        {renderSlider(
                          'Sudut',
                          displayAngle,
                          0,
                          180,
                          '°',
                          'Sudut Arah Motion Blur',
                          (val) =>
                            handleUpdateClipKabur(
                              { motionEnabled: true, motionAutoAngle: false, motionAngleDeg: val },
                              false
                            ),
                          curCfg.motionAutoAngle
                        )}
                        {renderSlider(
                          'Panjang',
                          curCfg.motionLengthPx,
                          1,
                          24,
                          'px',
                          'Panjang Blur PSF',
                          (val) =>
                            handleUpdateClipKabur(
                              { motionEnabled: true, motionLengthPx: val },
                              false
                            )
                        )}
                        {renderSlider(
                          'Kekuatan',
                          curCfg.motionStrength,
                          0,
                          100,
                          '%',
                          'Kekuatan Pemulihan Motion Blur',
                          (val) =>
                            handleUpdateClipKabur(
                              { motionEnabled: val > 0, motionStrength: val },
                              false
                            )
                        )}
                        {renderSlider(
                          'Blend',
                          curCfg.motionBlend,
                          0,
                          100,
                          '%',
                          'Campuran Motion Blur',
                          (val) => handleUpdateClipKabur({ motionBlend: val }, false)
                        )}
                      </div>
                    </>
                  )}

                  {kaburPanelTab === 'blur' && (
                    <div className="space-y-2">
                      {renderSlider(
                        'Kabur',
                        curCfg.blurAmount,
                        0,
                        100,
                        '%',
                        'Tahap Kabur Gaussian',
                        (val) => handleUpdateClipKabur({ blurAmount: val }, false)
                      )}
                      <div className="flex items-center justify-between text-[11.5px] text-[#64748B] px-1">
                        <span className="truncate">Klip: {targetName}</span>
                        <span className="font-mono font-semibold text-[#334155] shrink-0">
                          Gaussian σ {((curCfg.blurAmount / 100) * 18).toFixed(1)} px
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* 0. Fps Selector (Frame-Rate Limit & Anti-Flickering Control) */}
            {subDrawer === 'fps' && (
              <div className="space-y-2">
                <p className="text-[12px] text-[#475569]">
                  Pilih kadar bingkai sasaran untuk menyegerakkan penimbal video dan mengelakkan kelipan pada kanvas:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {LAYAR_FPS_PRESETS.map((opt) => {
                    const isSelected = targetFps === opt.value;
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => {
                          setTargetFps(opt.value);
                          targetFpsRef.current = opt.value;
                          showToast(`Kadar bingkai ditetapkan kepada ${opt.label} (${opt.subtitle}).`);
                        }}
                        className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer flex flex-col gap-0.5 ${
                          isSelected
                            ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                            : 'bg-white text-[#1E293B] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <span className="text-[13px] font-extrabold tabular-nums leading-tight">
                          {opt.label}
                        </span>
                        <span
                          className={`text-[11px] leading-tight ${
                            isSelected ? 'text-[#334155] font-semibold' : 'text-[#64748B]'
                          }`}
                        >
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 1. Diahan / Laju (Per-Clip Speed for Selected Audio or Video) */}
            {subDrawer === 'diahan' && (
              <div className="flex flex-wrap items-center gap-2">
                {[0.5, 0.75, 1, 1.5, 2, 4, 8].map((spd) => {
                  const curSpd = getActiveClipSpeed();
                  return (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => void handleSelectedClipSpeedChange(spd)}
                      className={`px-3 py-1.5 rounded-lg text-[13px] font-bold tabular-nums cursor-pointer border ${
                        Math.abs(curSpd - spd) < 0.05
                          ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                          : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                      }`}
                    >
                      {spd}x {spd >= 4 ? 'Timelapse' : spd === 1 ? 'Normal' : ''}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 1A. Optik (Pelaras Optical Flow 0, 30, 50, 60, 80) */}
            {subDrawer === 'optik' && (
              <div className="space-y-2">
                {(() => {
                  const activeFlow = getActiveClipOpticalFlow();
                  const stepIdx = Math.max(0, OPTICAL_FLOW_STEPS.indexOf(activeFlow));
                  const pct = (stepIdx / (OPTICAL_FLOW_STEPS.length - 1)) * 100;
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-bold text-[#1E293B]">
                          Optical Flow (Interpolasi Gerakan)
                        </span>
                        <span className="text-[13px] font-bold tabular-nums text-[#334155]">
                          {activeFlow === 0 ? '0 (Mati)' : activeFlow}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="relative flex-1 h-5 flex items-center">
                          <div className="w-full h-1.5 rounded-full bg-[#CBD5E1] overflow-hidden">
                            <div
                              className="h-full bg-[#475569] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div
                            className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#475569] shadow pointer-events-none absolute -translate-x-1/2"
                            style={{ left: `${pct}%` }}
                          />
                          <input
                            type="range"
                            aria-label="Pelaras Optical Flow"
                            min={0}
                            max={OPTICAL_FLOW_STEPS.length - 1}
                            step={1}
                            value={stepIdx}
                            onChange={(e) => {
                              const idx = Math.max(
                                0,
                                Math.min(
                                  OPTICAL_FLOW_STEPS.length - 1,
                                  Number(e.target.value)
                                )
                              );
                              handleUpdateClipOpticalFlow(OPTICAL_FLOW_STEPS[idx], false);
                            }}
                            onPointerUp={() => pushUndoSnapshot()}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        {OPTICAL_FLOW_STEPS.map((val) => {
                          const isSelected = activeFlow === val;
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => {
                                handleUpdateClipOpticalFlow(val, true);
                                showToast(
                                  val === 0
                                    ? 'Optical Flow dimatikan (0).'
                                    : `Optical Flow ditetapkan kepada ${val}.`
                                );
                              }}
                              className={`py-1.5 rounded-lg text-[13px] font-bold tabular-nums cursor-pointer border transition-colors ${
                                isSelected
                                  ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                              }`}
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {/* 1B. Bising (Audio & Video Noise Reduction) */}
            {subDrawer === 'bising' && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] text-[#475569]">
                    Penapis Web Audio (High-Pass + Low-Pass + Gate) mengurangkan desiran & hingar latar pada klip terpilih:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[0, 35, 65, 85, 100].map((presetPct) => {
                      const activeNr = getActiveClipNoiseReduction();
                      return (
                        <button
                          key={presetPct}
                          type="button"
                          onClick={() => {
                            void handleUpdateNoiseReduction(presetPct);
                            showToast(
                              presetPct === 0
                                ? 'Pengurangan bising dimatikan (0%).'
                                : `Kurangkan Bising diaktifkan pada ${presetPct}%!`
                            );
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[13px] font-bold cursor-pointer border ${
                            activeNr === presetPct
                              ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                              : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          {presetPct === 0 ? 'Matikan (0%)' : `${presetPct}%`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 2. Audio (Aud01..Aud07 Upload + Pustaka 24 Lagu Latar & Kesan Bunyi) */}
            {subDrawer === 'audio' && (
              <div className="space-y-2.5">
                {/* Baris Pemilihan Slot & Penapis Kategori Pustaka Audio */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2 rounded-lg border border-[#CBD5E1]">
                  <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                    {(
                      [
                        { id: 'semua', label: `Semua (${LAYAR_AUDIO_LIBRARY.length})` },
                        { id: 'bgm', label: `Lagu Latar (${LAYAR_AUDIO_LIBRARY.filter((a) => a.category === 'bgm').length})` },
                        { id: 'sfx', label: `Kesan Bunyi (${LAYAR_AUDIO_LIBRARY.filter((a) => a.category === 'sfx').length})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setAudioLibFilter(tab.id)}
                        className={`px-2.5 py-1 rounded-md text-[12px] font-bold whitespace-nowrap cursor-pointer border ${
                          audioLibFilter === tab.id
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#475569]">Slot:</span>
                    <select
                      value={audioTargetSlot}
                      onChange={(e) =>
                        setAudioTargetSlot(Number(e.target.value) as LayarAudioSlotIndex)
                      }
                      className="text-[12px] font-bold px-2 py-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] cursor-pointer"
                    >
                      {AUDIO_SLOT_INDICES.map((s) => (
                        <option key={`aud-opt-${s}`} value={s}>
                          {formatAudioFullLabel(s)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => triggerAudioUploadForSlot(audioTargetSlot)}
                      className="px-2 py-1 rounded bg-[#475569] hover:bg-[#334155] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      + Muat Naik
                    </button>
                  </div>
                </div>

                {/* Pustaka 24 Audio (12 BGM + 12 SFX) dengan Pratonton Bunyi & Guna Terus */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-[210px] overflow-y-auto pr-0.5">
                  {LAYAR_AUDIO_LIBRARY.filter(
                    (item) => audioLibFilter === 'semua' || item.category === audioLibFilter
                  ).map((item) => {
                    const activeSlotTrack = audioTracks.find(
                      (a) => a.slotIndex === audioTargetSlot
                    );
                    const isAssigned = activeSlotTrack?.synthPresetId === item.id;
                    const isPreviewing = previewingAudioId === item.id;
                    return (
                      <div
                        key={`aud-lib-${item.id}`}
                        className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                          isAssigned
                            ? 'bg-[#EEF2FF] border-[#6366F1]'
                            : 'bg-white border-[#CBD5E1]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <span
                              className={`px-1 py-0.2 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                                item.category === 'bgm'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {item.category}
                            </span>
                            <span className="text-[12px] font-bold text-[#0F172A] truncate">
                              {item.label}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                            {item.mood} · {item.bpmOrNote}
                            {item.templateHint ? ` · ${item.templateHint}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (isPreviewing) {
                                stopLayarAudioPreview();
                                setPreviewingAudioId(null);
                              } else {
                                setPreviewingAudioId(item.id);
                                previewLayarAudioPreset(item.id, 3.2);
                                window.setTimeout(() => {
                                  setPreviewingAudioId((cur) =>
                                    cur === item.id ? null : cur
                                  );
                                }, 3300);
                              }
                            }}
                            title={isPreviewing ? 'Henti pratonton' : 'Dengar pratonton'}
                            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer border ${
                              isPreviewing
                                ? 'bg-red-500 text-white border-red-600'
                                : 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                            }`}
                          >
                            {isPreviewing ? (
                              <Square className="w-2.5 h-2.5 fill-current" />
                            ) : (
                              <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              stopLayarAudioPreview();
                              setPreviewingAudioId(null);
                              void handleAssignSynthLoop(
                                audioTargetSlot,
                                item.id,
                                `${item.category.toUpperCase()} · ${item.label}`
                              );
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                              isAssigned
                                ? 'bg-[#4F46E5] text-white'
                                : 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                            }`}
                          >
                            {isAssigned ? 'Aktif' : 'Guna'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Ringkasan Slot Audio Aktif (Aud01..Aud07) */}
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#E2E8F0]">
                  {AUDIO_SLOT_INDICES.map((slotIdx) => {
                    const tr = audioTracks.find((a) => a.slotIndex === slotIdx);
                    if (!tr) return null;
                    return (
                      <div
                        key={`audio-active-chip-${slotIdx}`}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[11px] font-bold text-[#1E293B]"
                      >
                        <Volume2 className="w-3 h-3 text-[#475569]" />
                        <span className="truncate max-w-[140px]">
                          {formatAudioFullLabel(slotIdx)}: {tr.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteTrackByKey(`audio-${slotIdx}`)}
                          title={`Padam ${formatAudioFullLabel(slotIdx)}`}
                          className="text-red-500 hover:text-red-700 cursor-pointer ml-0.5"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3A. Animasi (Compact 1-row tabs + Durasi slider + horizontal card strip) */}
            {subDrawer === 'animasi' && (() => {
              const activeAnims =
                selectedLayer?.animations || selectedBaseClip?.animations || [];
              const curAnimDur =
                selectedLayer?.animDurationSec ??
                selectedBaseClip?.animDurationSec ??
                0.9;
              return (
                <LayarCompactStripShell
                  accent="violet"
                  resetDisabled={activeAnims.length === 0}
                  resetTitle="Buang semua animasi klip"
                  onReset={() => {
                    pushUndoSnapshot();
                    if (selectedLayer) {
                      updateSelectedLayer({ animations: [] });
                    } else if (selectedBaseClip || baseClips[0]) {
                      const targetId = (selectedBaseClip || baseClips[0]).id;
                      setBaseClips((prev) =>
                        prev.map((b) => (b.id === targetId ? { ...b, animations: [] } : b))
                      );
                    }
                    showToast('Animasi klip ditetapkan semula.');
                  }}
                  onDone={() => {
                    if (isSecondarySuntingOpen) {
                      setSubDrawer(null);
                      setActiveSuntingTool(null);
                    } else {
                      releaseAllHighlightsAndMenus();
                    }
                  }}
                  topBar={
                    <div className="flex items-center gap-2 w-full min-w-0">
                      <div className="flex items-center gap-1 shrink-0">
                        {(
                          [
                            { id: 'masuk', label: 'Masuk' },
                            { id: 'keluar', label: 'Keluar' },
                            { id: 'kekombo', label: 'Gelung' },
                          ] as const
                        ).map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setAnimasiCategory(cat.id)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                              animasiCategory === cat.id
                                ? 'bg-[#7C3AED] text-white'
                                : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-violet-50'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                      <CompactInlineSlider
                        label="Durasi"
                        value={curAnimDur}
                        min={0.2}
                        max={3.0}
                        step={0.1}
                        accent="violet"
                        formatValue={(v) => `${v.toFixed(1)}s`}
                        onChange={(v) => handleUpdateAnimDuration(v)}
                        trailing={
                          <button
                            type="button"
                            onClick={() => setIsAnimasiModalOpen(true)}
                            className="px-1.5 py-0.5 rounded bg-white hover:bg-violet-50 border border-[#CBD5E1] text-[10.5px] font-bold text-[#6D28D9] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Semua
                          </button>
                        }
                      />
                    </div>
                  }
                >
                  {LAYAR_ANIMATION_PRESETS.filter((p) => p.category === animasiCategory).map(
                    (preset) => {
                      const active = activeAnims.includes(preset.type);
                      return (
                        <button
                          key={preset.type}
                          type="button"
                          onClick={() => toggleLayerAnimation(preset.type)}
                          title={preset.description}
                          className={`min-h-[56px] min-w-[78px] max-w-[116px] shrink-0 px-2 py-1.5 rounded-lg text-[11.5px] font-bold leading-tight flex flex-col items-center justify-center gap-1 cursor-pointer border transition-all ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#6D28D9] shadow-xs'
                              : 'bg-white text-[#1E293B] border-[#CBD5E1] hover:border-violet-400'
                          }`}
                        >
                          <Sparkles
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-white' : 'text-[#7C3AED]'
                            }`}
                          />
                          <span className="truncate w-full text-center">{preset.label}</span>
                        </button>
                      );
                    }
                  )}
                </LayarCompactStripShell>
              );
            })()}

            {/* 3A-ii. Peralihan (Compact horizontal strip + Durasi slider + Guna Semua) */}
            {subDrawer === 'peralihan' && (() => {
              const pair = getTransitionPairForTarget(
                selectedTransitionTrack,
                selectedTransitionClipAId
              );
              const laneLabel =
                selectedTransitionTrack.kind === 'base'
                  ? 'Vid'
                  : formatLayerSlotLabel(selectedTransitionTrack.slotIndex);
              if (!pair) {
                return (
                  <LayarCompactStripShell
                    topBar={
                      <span className="text-[11.5px] font-semibold text-[#475569] truncate">
                        Ketik ikon peralihan (⇄) antara dua klip bersebelahan pada trek {laneLabel}.
                      </span>
                    }
                    resetDisabled
                    onDone={() => {
                      setSubDrawer(null);
                      setSelectedTransitionClipAId(null);
                    }}
                  >
                    <div className="flex items-center px-2 py-3 text-[12px] text-[#64748B]">
                      Tiada pasangan klip aktif dipilih.
                    </div>
                  </LayarCompactStripShell>
                );
              }
              const activeTr = pair.clipA.transitionOut;
              const activeType: LayarTransitionType = activeTr?.type || 'none';
              const activeDur = clampTransitionDuration(
                activeTr?.duration ?? DEFAULT_LAYAR_TRANSITION_DURATION,
                pair.clipADur,
                pair.clipBDur
              );
              return (
                <LayarCompactStripShell
                  resetDisabled={activeType === 'none'}
                  resetTitle="Buang peralihan"
                  onReset={() => handleRemoveTransition(pair.clipA.id, selectedTransitionTrack)}
                  onDone={() => {
                    setSubDrawer(null);
                    setSelectedTransitionClipAId(null);
                  }}
                  topBar={
                    <CompactInlineSlider
                      label="Durasi"
                      value={Math.min(pair.maxDuration, Math.max(0.2, activeDur))}
                      min={0.2}
                      max={pair.maxDuration}
                      step={0.1}
                      disabled={activeType === 'none'}
                      formatValue={(v) => `${v.toFixed(1)}s`}
                      onChange={(v) =>
                        handleUpdateTransition(
                          pair.clipA.id,
                          {
                            type: activeType === 'none' ? 'crossfade' : activeType,
                            duration: v,
                          },
                          selectedTransitionTrack
                        )
                      }
                      trailing={
                        <button
                          type="button"
                          onClick={() =>
                            handleApplyTransitionToAll(
                              activeType,
                              activeDur,
                              selectedTransitionTrack
                            )
                          }
                          className="px-2 py-0.5 rounded bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#0F172A] text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Guna Semua ({laneLabel})
                        </button>
                      }
                    />
                  }
                >
                  {LAYAR_TRANSITION_PRESETS.map((preset) => {
                    const active = activeType === preset.type;
                    return (
                      <button
                        key={preset.type}
                        type="button"
                        onClick={() =>
                          handleUpdateTransition(
                            pair.clipA.id,
                            {
                              type: preset.type,
                              duration: activeDur,
                            },
                            selectedTransitionTrack
                          )
                        }
                        title={preset.description}
                        className={`min-h-[56px] w-[72px] shrink-0 px-1.5 py-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                          active
                            ? 'bg-[#334155] text-white border-[#334155] shadow-xs'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <TransitionIcon type={preset.type} active={active} />
                        <span className="text-[11px] font-bold whitespace-nowrap leading-none truncate w-full text-center">
                          {preset.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </LayarCompactStripShell>
              );
            })()}

            {/* 3A-iii. Topeng (Compact horizontal strip + Kabur Tepi slider) */}
            {subDrawer === 'topeng' && (() => {
              const curMask = activeMaskTarget?.mask;
              const activeShape: LayarMaskShape = curMask?.type || 'none';
              return (
                <LayarCompactStripShell
                  resetDisabled={activeShape === 'none'}
                  resetTitle="Buang topeng"
                  onReset={() => handleSelectMaskShape('none')}
                  onDone={() => {
                    if (isSecondarySuntingOpen) {
                      setSubDrawer(null);
                      setActiveSuntingTool(null);
                    } else {
                      releaseAllHighlightsAndMenus();
                    }
                  }}
                  topBar={
                    <div className="flex items-center gap-2 w-full min-w-0">
                      <CompactInlineSlider
                        label="Kabur Tepi"
                        value={Math.round(curMask?.feather || 0)}
                        min={0}
                        max={100}
                        disabled={activeShape === 'none' || !curMask}
                        onChange={(v) => handleUpdateActiveMask({ feather: v })}
                      />
                      {activeShape === 'rectangle' && curMask && (
                        <div className="flex items-center gap-1 shrink-0 w-[98px]">
                          <span className="text-[11px] font-bold text-[#334155]">Bucu</span>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={Math.round(curMask.radius || 0)}
                            onChange={(e) =>
                              handleUpdateActiveMask({ radius: Number(e.target.value) })
                            }
                            className="flex-1 h-1.5 accent-[#475569] cursor-pointer"
                          />
                        </div>
                      )}
                      <button
                        type="button"
                        disabled={activeShape === 'none'}
                        onClick={() =>
                          curMask && handleUpdateActiveMask({ invert: !curMask.invert }, true)
                        }
                        className={`px-2 py-0.5 rounded border text-[11px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                          curMask?.invert
                            ? 'bg-[#7C3AED] text-white border-[#6D28D9]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <FlipHorizontal2 className="w-3 h-3" />
                        <span>Songsang</span>
                      </button>
                    </div>
                  }
                >
                  {LAYAR_MASK_PRESETS.map((preset) => {
                    const active = activeShape === preset.type;
                    return (
                      <button
                        key={preset.type}
                        type="button"
                        onClick={() => handleSelectMaskShape(preset.type)}
                        title={preset.description}
                        className={`min-h-[56px] w-[70px] shrink-0 px-1.5 py-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                          active
                            ? 'bg-[#334155] text-white border-[#334155] shadow-xs'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <MaskShapeIcon shape={preset.type} active={active} />
                        <span className="text-[11px] font-bold whitespace-nowrap leading-none truncate w-full text-center">
                          {preset.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </LayarCompactStripShell>
              );
            })()}

            {/* 3B. Kesan (Live preview thumbnails strip + Keamatan slider) */}
            {subDrawer === 'kesan' && (() => {
              const activeEff =
                selectedLayer?.visualEffect || selectedBaseClip?.visualEffect || 'none';
              const activeEffInt =
                selectedLayer?.visualEffectIntensityPct ??
                selectedBaseClip?.visualEffectIntensityPct ??
                100;
              const liveThumbSrc =
                selectedLayer?.src ||
                selectedBaseClip?.thumbnailSrc ||
                selectedBaseClip?.src ||
                baseClips[0]?.thumbnailSrc ||
                baseClips[0]?.src ||
                null;
              const handleEffInt = (pct: number) => {
                if (selectedLayer) {
                  updateSelectedLayer({ visualEffectIntensityPct: pct });
                } else {
                  const target = selectedBaseClip || baseClips[0];
                  if (target) {
                    setBaseClips((prev) =>
                      prev.map((b) =>
                        b.id === target.id ? { ...b, visualEffectIntensityPct: pct } : b
                      )
                    );
                  }
                }
              };
              return (
                <LayarCompactStripShell
                  resetDisabled={activeEff === 'none'}
                  resetTitle="Buang kesan visual"
                  onReset={() => handleSelectVisualEffect('none')}
                  onDone={releaseAllHighlightsAndMenus}
                  topBar={
                    <div className="flex items-center gap-2 w-full min-w-0">
                      <div className="flex items-center gap-1 shrink-0">
                        {(['Basic', 'Retro/Vibe', 'Glitch', 'Cinematic'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setKesanCategory(cat)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer border whitespace-nowrap shrink-0 transition-colors ${
                              kesanCategory === cat
                                ? 'bg-[#334155] text-white border-[#334155]'
                                : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                            }`}
                          >
                            {cat === 'Retro/Vibe' ? 'Retro' : cat}
                          </button>
                        ))}
                      </div>
                      <CompactInlineSlider
                        label="Keamatan"
                        value={activeEffInt}
                        min={10}
                        max={100}
                        disabled={activeEff === 'none'}
                        onChange={handleEffInt}
                      />
                    </div>
                  }
                >
                  {LAYAR_VISUAL_EFFECT_PRESETS.filter((e) => e.category === kesanCategory).map(
                    (eff) => {
                      const isActive = activeEff === eff.id;
                      const previewCss = scaleCssFilterIntensity(
                        getVisualEffectCssFilter(eff.id, 0.5),
                        isActive ? activeEffInt : 85
                      );
                      return (
                        <button
                          key={eff.id}
                          type="button"
                          onClick={() => handleSelectVisualEffect(eff.id)}
                          title={eff.desc}
                          className={`w-[78px] shrink-0 rounded-lg border p-1 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                            isActive
                              ? 'bg-[#334155] text-white border-[#334155] shadow-xs'
                              : 'bg-white text-[#1E293B] border-[#CBD5E1] hover:border-[#64748B]'
                          }`}
                        >
                          <div
                            className={`w-full h-[38px] rounded-md overflow-hidden border relative flex items-center justify-center shrink-0 ${
                              isActive ? 'border-white/50' : 'border-slate-200'
                            }`}
                            style={{
                              background: `linear-gradient(135deg, ${eff.accent}55 0%, #1E293B 100%)`,
                            }}
                          >
                            {liveThumbSrc ? (
                              <img
                                src={liveThumbSrc}
                                alt={eff.label}
                                draggable={false}
                                className="w-full h-full object-cover"
                                style={{ filter: previewCss || undefined }}
                              />
                            ) : (
                              <Sparkles className="w-4 h-4 text-white/90" />
                            )}
                            {isActive && (
                              <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-white text-[#334155] flex items-center justify-center">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold leading-tight text-center truncate w-full">
                            {eff.label}
                          </span>
                        </button>
                      );
                    }
                  )}
                </LayarCompactStripShell>
              );
            })()}

            {/* 3C. Sains (Compact horizontal strip + inline Keamatan/Chroma/Speed Ramp) */}
            {subDrawer === 'sains' && (() => {
              const activeEffInt =
                selectedLayer?.visualEffectIntensityPct ??
                selectedBaseClip?.visualEffectIntensityPct ??
                100;
              const liveThumbSrc =
                selectedLayer?.src ||
                selectedBaseClip?.thumbnailSrc ||
                selectedBaseClip?.src ||
                baseClips[0]?.thumbnailSrc ||
                baseClips[0]?.src ||
                null;
              return (
                <LayarProSainsDrawer
                  mode="sains"
                  targetLabel={selectedLayer?.name || selectedBaseClip?.name || 'Video Utama'}
                  previewSrc={liveThumbSrc}
                  intensityPct={activeEffInt}
                  onChangeIntensityPct={(pct) => {
                    if (selectedLayer) {
                      updateSelectedLayer({ visualEffectIntensityPct: pct });
                    } else {
                      const target = selectedBaseClip || baseClips[0];
                      if (target) {
                        setBaseClips((prev) =>
                          prev.map((b) =>
                            b.id === target.id ? { ...b, visualEffectIntensityPct: pct } : b
                          )
                        );
                      }
                    }
                  }}
                  activeEffectId={
                    selectedLayer?.visualEffect ||
                    selectedBaseClip?.visualEffect ||
                    baseClips[0]?.visualEffect ||
                    'none'
                  }
                  chromaKey={
                    selectedLayer?.chromaKey ||
                    selectedBaseClip?.chromaKey ||
                    baseClips[0]?.chromaKey
                  }
                  onUpdateChromaKey={handleUpdateClipChromaKey}
                  onResetChromaKey={handleResetChromaKey}
                  speedRampPreset={
                    selectedLayer?.speedRampPreset ||
                    selectedBaseClip?.speedRampPreset ||
                    baseClips[0]?.speedRampPreset ||
                    'montage'
                  }
                  onUpdateSpeedRampPreset={handleUpdateClipSpeedRampPreset}
                  onSelectEffect={(effId) => handleSelectVisualEffect(effId)}
                  onClose={releaseAllHighlightsAndMenus}
                />
              );
            })()}

            {/* 3E. Hijau */}
            {subDrawer === 'hijau' && (
              <LayarHijauDrawer
                config={hijauConfig}
                onUpdateConfig={handleUpdateHijauConfig}
                onResetChromaKey={handleResetChromaKey}
                onPickImageFile={() => hijauImageInputRef.current?.click()}
                onPickMovieFile={() => hijauMovieInputRef.current?.click()}
                onClose={() => {
                  setSubDrawer(null);
                  setActiveBottomTab(null);
                }}
              />
            )}

            {/* 3F. Rakam Suara */}
            {subDrawer === 'rakam' && (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    {AUDIO_SLOT_INDICES.map((slotIdx) => {
                      const aStyle = getAudioSlotStyle(slotIdx);
                      const active = voiceRecordTargetSlot === slotIdx;
                      return (
                        <button
                          key={`rec-slot-${slotIdx}`}
                          type="button"
                          disabled={voiceRecordState === 'recording'}
                          onClick={() => setVoiceRecordTargetSlot(slotIdx)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                            active
                              ? aStyle.badgeBg
                              : 'bg-white border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          {formatAudioSlotLabel(slotIdx)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        voiceRecordState === 'recording'
                          ? 'bg-red-500 animate-ping'
                          : voiceRecordState === 'paused'
                          ? 'bg-amber-400'
                          : voiceRecordState === 'stopped'
                          ? 'bg-emerald-500'
                          : 'bg-slate-400'
                      }`}
                    />
                    <span className="text-[12px] font-semibold text-[#334155] whitespace-nowrap">
                      {voiceRecordState === 'recording' && 'Merakam...'}
                      {voiceRecordState === 'paused' && 'Direhatkan'}
                      {voiceRecordState === 'stopped' && 'Disimpan ke Trek'}
                      {voiceRecordState === 'idle' && 'Sedia'}
                    </span>
                    <span className="text-[15px] font-black font-mono tabular-nums text-[#0F172A] ml-1">
                      {formatTimecode(voiceRecordDuration)}
                    </span>
                    <div className="hidden sm:flex items-center gap-0.5 h-4 ml-1">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-1 rounded-full transition-all duration-150 ${
                            voiceRecordState === 'recording'
                              ? 'bg-[#475569]'
                              : voiceRecordState === 'paused'
                              ? 'bg-amber-400'
                              : 'bg-[#CBD5E1]'
                          }`}
                          style={{
                            height:
                              voiceRecordState === 'recording'
                                ? `${Math.max(4, Math.sin(i * 0.8 + voiceRecordDuration * 4) * 10 + 8)}px`
                                : '4px',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={voiceRecordState === 'recording'}
                    onClick={startVoiceRecording}
                    className="flex-1 min-w-[74px] py-1.5 px-2.5 rounded-lg bg-[#475569] hover:bg-[#334155] disabled:opacity-40 text-white text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>{voiceRecordState === 'stopped' ? 'Rakam Semula' : 'Mula'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={voiceRecordState === 'idle' || voiceRecordState === 'stopped'}
                    onClick={pauseVoiceRecording}
                    className="flex-1 min-w-[74px] py-1.5 px-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {voiceRecordState === 'paused' ? (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Sambung</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Rehat</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={voiceRecordState === 'idle' || voiceRecordState === 'stopped'}
                    onClick={stopVoiceRecording}
                    className="flex-1 min-w-[74px] py-1.5 px-2.5 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Henti</span>
                  </button>

                  {voiceRecordState === 'stopped' && voiceRecordAudioUrl && (
                    <audio controls src={voiceRecordAudioUrl} className="h-7 max-w-[180px] shrink-0" />
                  )}

                  {voiceRecordState === 'stopped' && (
                    <button
                      type="button"
                      onClick={closeVoiceRecorder}
                      className="px-3 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-[13px] font-bold text-white cursor-pointer shrink-0"
                    >
                      Selesai
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 4. Nisbah (Compact horizontal frame strip + Zum / Isi Skrin slider) */}
            {subDrawer === 'nisbah' && (
              <LayarCompactStripShell
                resetDisabled={aspectRatio === '16:9' && Math.abs(previewZoom - 1) < 0.01}
                resetTitle="Tetap semula nisbah & zum"
                onReset={() => {
                  setAspectRatio('16:9');
                  handleResetPreviewZoom();
                  showToast('Nisbah ditetapkan semula kepada 16:9.');
                }}
                onDone={() => {
                  setSubDrawer(null);
                  setActiveBottomTab(null);
                }}
                topBar={
                  <CompactInlineSlider
                    label="Zum / Isi Skrin"
                    value={Math.round(previewZoom * 100)}
                    min={50}
                    max={250}
                    step={5}
                    onChange={(v) => setPreviewZoom(v / 100)}
                  />
                }
              >
                {(['9:16', '16:9', '1:1', '4:5', '4:3', '21:9'] as LayarAspectRatio[]).map(
                  (ratio) => {
                    const active = aspectRatio === ratio;
                    return (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        className={`min-h-[56px] w-[66px] shrink-0 px-1.5 py-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                          active
                            ? 'bg-[#334155] text-white border-[#334155] shadow-xs'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <RatioFrameIcon ratio={ratio} active={active} />
                        <span className="text-[11.5px] font-bold leading-none">{ratio}</span>
                      </button>
                    );
                  }
                )}
              </LayarCompactStripShell>
            )}

            {/* 5. Transkrip (Alat Teks telah dipindahkan ke LayarTextBottomSheet) */}
            {subDrawer === 'transkrip' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={textDraft}
                  onChange={(e) => setTextDraft(e.target.value)}
                  placeholder="Taip transkrip ringkas..."
                  className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[13px] text-[#1E293B] focus:outline-none focus:border-[#7c3aed]"
                />
                <button
                  type="button"
                  onClick={() => {
                    handleAddNewTextLayer({ text: textDraft.trim() || 'Teks Baharu' });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-[13px] font-bold cursor-pointer"
                >
                  + Tambah Sebagai Teks
                </button>
              </div>
            )}

            {/* 5B. Hapus Latar (100% Lokal: MediaPipe Tasks Vision + Chroma Key Offline) */}
            {subDrawer === 'hapuslatar' && (() => {
              const target = getActiveVisualClipTarget();
              const curBgCfg = resolveClipBgRemovalConfig(
                target?.kind === 'layer'
                  ? target.layer
                  : target?.kind === 'base'
                  ? target.clip
                  : null
              );
              const isResetDisabled =
                !curBgCfg.enabled &&
                curBgCfg.mode === DEFAULT_BG_REMOVAL_CONFIG.mode &&
                curBgCfg.threshold === DEFAULT_BG_REMOVAL_CONFIG.threshold &&
                curBgCfg.feather === DEFAULT_BG_REMOVAL_CONFIG.feather &&
                curBgCfg.chromaColor === DEFAULT_BG_REMOVAL_CONFIG.chromaColor;

              return (
                <LayarCompactStripShell
                  accent="slate"
                  resetDisabled={isResetDisabled}
                  resetTitle="Tetap semula Hapus Latar"
                  onReset={handleResetClipBgRemoval}
                  onDone={releaseAllHighlightsAndMenus}
                  topBar={
                    <div className="flex items-center gap-2 w-full min-w-0">
                      {/* Aktifkan Toggle */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={curBgCfg.enabled}
                        onClick={() =>
                          handleUpdateClipBgRemoval({ enabled: !curBgCfg.enabled }, true)
                        }
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1 shrink-0 ${
                          curBgCfg.enabled
                            ? 'bg-[#334155] text-white border-[#1E293B]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            curBgCfg.enabled ? 'bg-emerald-400' : 'bg-slate-300'
                          }`}
                        />
                        <span>Aktifkan</span>
                      </button>

                      {/* Mode Selector */}
                      <div className="flex items-center gap-1 shrink-0">
                        {(
                          [
                            { id: 'auto' as LayarBgRemovalMode, label: 'Automatik (Subjek)' },
                            { id: 'chroma' as LayarBgRemovalMode, label: 'Chroma Key (Warna)' },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              handleUpdateClipBgRemoval(
                                { mode: m.id, enabled: true },
                                true
                              )
                            }
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                              curBgCfg.mode === m.id
                                ? 'bg-[#475569] text-white border-[#334155]'
                                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>

                      {/* Local model status / first-time download indicator */}
                      {curBgCfg.mode === 'auto' && bgModelState.status === 'loading' && (
                        <span className="text-[11px] font-semibold text-[#0F172A] bg-amber-100 border border-amber-300 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 animate-pulse">
                          {bgModelState.message || 'Memuat turun model tempatan (sekali sahaja)...'}
                        </span>
                      )}
                      {curBgCfg.mode === 'auto' && bgModelState.status === 'error' && (
                        <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0">
                          {bgModelState.message}
                        </span>
                      )}
                      {curBgCfg.mode === 'auto' &&
                        bgModelState.status === 'ready' &&
                        curBgCfg.enabled && (
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0">
                            Model lokal sedia
                          </span>
                        )}
                    </div>
                  }
                >
                  {/* Compact Horizontal Row: Sliders + Optional Chroma Key Color Swatches */}
                  <div className="flex items-center gap-2 shrink-0 min-w-[175px] bg-white border border-[#CBD5E1] rounded-lg px-2 py-1.5">
                    <CompactInlineSlider
                      label="Ambang"
                      value={curBgCfg.threshold}
                      min={0}
                      max={100}
                      unit="%"
                      disabled={!curBgCfg.enabled}
                      onChange={(v) => handleUpdateClipBgRemoval({ threshold: v }, false)}
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0 min-w-[175px] bg-white border border-[#CBD5E1] rounded-lg px-2 py-1.5">
                    <CompactInlineSlider
                      label="Feather"
                      value={curBgCfg.feather}
                      min={0}
                      max={100}
                      unit="%"
                      disabled={!curBgCfg.enabled}
                      onChange={(v) => handleUpdateClipBgRemoval({ feather: v }, false)}
                    />
                  </div>
                  {curBgCfg.mode === 'chroma' && (
                    <div className="flex items-center gap-1.5 shrink-0 bg-white border border-[#CBD5E1] rounded-lg px-2 py-1">
                      <span className="text-[11px] font-bold text-[#334155] whitespace-nowrap">
                        Warna:
                      </span>
                      <input
                        type="color"
                        aria-label="Warna Chroma Key"
                        value={curBgCfg.chromaColor}
                        onChange={(e) =>
                          handleUpdateClipBgRemoval(
                            { chromaColor: e.target.value, enabled: true },
                            false
                          )
                        }
                        className="w-6 h-6 rounded border border-[#CBD5E1] cursor-pointer p-0 bg-transparent shrink-0"
                      />
                      {BG_REMOVAL_CHROMA_PRESETS.map((preset) => {
                        const isPicked =
                          curBgCfg.chromaColor.toUpperCase() === preset.hex.toUpperCase();
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            title={preset.label}
                            onClick={() =>
                              handleUpdateClipBgRemoval(
                                { chromaColor: preset.hex, enabled: true },
                                true
                              )
                            }
                            className={`w-5 h-5 rounded-full border shrink-0 cursor-pointer transition-transform ${
                              isPicked
                                ? 'border-[#0F172A] scale-110 ring-1 ring-[#475569]'
                                : 'border-[#CBD5E1] hover:scale-105'
                            }`}
                            style={{ backgroundColor: preset.hex }}
                          />
                        );
                      })}
                    </div>
                  )}
                  <div className="flex items-center gap-1 shrink-0 bg-white border border-[#CBD5E1] rounded-lg px-2 py-1 text-[11px] text-[#475569]">
                    <span className="whitespace-nowrap font-semibold">
                      {target
                        ? `Klip: ${
                            target.kind === 'layer'
                              ? target.layer.name
                              : target.clip.name || 'Vid'
                          }`
                        : 'Pilih klip'}
                    </span>
                  </div>
                </LayarCompactStripShell>
              );
            })()}

            {/* 6. Latar Belakang (Compact horizontal strip: Kabur, Warna, Gradien, Corak, Imej) */}
            {subDrawer === 'latar' && (() => {
              const shortColorNames: Record<string, string> = {
                'pastel-pink': 'Jambu',
                'pastel-peach': 'Pic',
                'pastel-butter': 'Kuning',
                'pastel-mint': 'Mint',
                'pastel-sky': 'Biru',
                'pastel-lavender': 'Lavender',
                'pastel-lilac': 'Lilac',
                'pastel-coral': 'Ros',
                'pastel-sage': 'Sage',
                'pastel-ice': 'Ais',
                'slate-dark': 'Arang',
                'midnight': 'Gelap',
                'black': 'Hitam',
                'pure-white': 'Putih',
              };
              const allBgColors = [...PASTEL_CANVAS_COLORS, ...NEUTRAL_CANVAS_COLORS];
              const activeBase =
                baseClips.find((b) => b.id === selectedBaseClipId) || baseClips[0];
              const curBlurPx = Math.round(
                selectedLayer?.bgBlurPx ?? activeBase?.bgBlurPx ?? 0
              );
              const setBgBlur = (px: number) => {
                if (selectedLayer) {
                  updateSelectedLayer({ bgBlurPx: px });
                } else if (activeBase) {
                  setBaseClips((prev) =>
                    prev.map((b) => (b.id === activeBase.id ? { ...b, bgBlurPx: px } : b))
                  );
                }
              };
              const applyCanvasColor = (hex: string, label: string) => {
                pushUndoSnapshot();
                if (selectedLayer) {
                  updateSelectedLayer({ bgColor: hex });
                }
                setBaseClips((prev) => {
                  if (prev.length === 0) {
                    return [
                      {
                        id: `base-col-${Date.now()}`,
                        src: null,
                        color: hex,
                        name: label,
                        startTime: 0,
                        endTime: TIMELINE_DURATION_SEC,
                      },
                    ];
                  }
                  return prev.map((b) =>
                    !selectedBaseClipId || b.id === selectedBaseClipId
                      ? { ...b, color: hex }
                      : b
                  );
                });
                showToast(`Warna latar: ${label}`);
              };
              const applyBackdropImage = (url: string, label: string) => {
                if (!url) return;
                pushUndoSnapshot();
                setBaseClips((prev) => {
                  if (prev.length === 0) {
                    return [
                      {
                        id: `base-bg-${Date.now()}`,
                        src: url,
                        color: '#1E293B',
                        name: label,
                        startTime: 0,
                        endTime: TIMELINE_DURATION_SEC,
                      },
                    ];
                  }
                  return prev.map((b) =>
                    !selectedBaseClipId || b.id === selectedBaseClipId
                      ? { ...b, src: url, name: label, mediaType: 'image' }
                      : b
                  );
                });
                showToast(`Latar digunakan: ${label}`);
              };
              return (
                <LayarCompactStripShell
                  accent="violet"
                  resetDisabled={!selectedLayer?.bgColor && curBlurPx === 0}
                  resetTitle="Tetap semula latar & kabur"
                  onReset={() => {
                    pushUndoSnapshot();
                    if (selectedLayer) {
                      updateSelectedLayer({ bgColor: undefined, bgBlurPx: 0 });
                    }
                    if (activeBase) {
                      setBaseClips((prev) =>
                        prev.map((b) =>
                          b.id === activeBase.id ? { ...b, bgBlurPx: 0 } : b
                        )
                      );
                    }
                    showToast('Latar & kabur ditetapkan semula.');
                  }}
                  onDone={releaseAllHighlightsAndMenus}
                  topBar={
                    <div className="flex items-center gap-1.5 w-full min-w-0">
                      <div className="flex items-center gap-1 shrink-0">
                        {(
                          [
                            { id: 'kabur', label: 'Kabur' },
                            { id: 'warna', label: 'Warna' },
                            { id: 'gradien', label: 'Gradien' },
                            { id: 'corak', label: 'Corak' },
                            { id: 'imej', label: 'Imej' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setLatarTab(t.id)}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                              latarTab === t.id
                                ? 'bg-[#7C3AED] text-white border-[#6D28D9]'
                                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-violet-50'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                      {latarTab === 'kabur' && (
                        <CompactInlineSlider
                          label="Tahap"
                          value={curBlurPx}
                          min={0}
                          max={24}
                          unit="px"
                          accent="violet"
                          onChange={setBgBlur}
                        />
                      )}
                    </div>
                  }
                >
                  {latarTab === 'kabur' &&
                    [0, 4, 8, 12, 16, 20, 24].map((px) => {
                      const active = curBlurPx === px;
                      return (
                        <button
                          key={px}
                          type="button"
                          onClick={() => setBgBlur(px)}
                          className={`min-h-[56px] w-[62px] shrink-0 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#6D28D9]'
                              : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-violet-400'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-md bg-gradient-to-br from-slate-700 to-violet-500 border border-black/15"
                            style={{ filter: px > 0 ? `blur(${Math.min(6, px / 3)}px)` : undefined }}
                          />
                          <span className="text-[11px] font-bold leading-none">
                            {px === 0 ? 'Tiada' : `${px}px`}
                          </span>
                        </button>
                      );
                    })}

                  {latarTab === 'warna' &&
                    allBgColors.map((col) => {
                      const isSelected = selectedLayer
                        ? selectedLayer.bgColor?.toLowerCase() === col.hex.toLowerCase()
                        : Boolean(
                            activeBase &&
                              !activeBase.src &&
                              activeBase.color.toLowerCase() === col.hex.toLowerCase()
                          );
                      const shortName = shortColorNames[col.id] || col.name;
                      const isDark =
                        col.id === 'slate-dark' || col.id === 'midnight' || col.id === 'black';
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => applyCanvasColor(col.hex, col.name)}
                          title={col.name}
                          className={`min-h-[56px] w-[54px] shrink-0 px-1 py-1 rounded-lg border flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-violet-50 border-[#7C3AED] ring-1 ring-[#7C3AED]/40'
                              : 'bg-white border-[#CBD5E1] hover:border-violet-400'
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-full border border-black/15 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: col.hex }}
                          >
                            {isSelected && (
                              <Check
                                className={`w-3.5 h-3.5 stroke-[3] ${
                                  isDark ? 'text-white' : 'text-slate-900'
                                }`}
                              />
                            )}
                          </span>
                          <span className="text-[10.5px] font-bold text-[#334155] leading-none truncate w-full text-center">
                            {shortName}
                          </span>
                        </button>
                      );
                    })}

                  {latarTab === 'gradien' &&
                    LATAR_GRADIENT_PRESETS.map((gp) => (
                      <button
                        key={gp.id}
                        type="button"
                        onClick={() =>
                          applyBackdropImage(buildLatarGradientDataUrl(gp), `Gradien ${gp.label}`)
                        }
                        className="min-h-[56px] w-[68px] shrink-0 p-1 rounded-lg border border-[#CBD5E1] bg-white hover:border-violet-400 flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <span
                          className="w-full h-8 rounded border border-black/10"
                          style={{
                            background: `linear-gradient(${gp.angleDeg}deg, ${gp.from}, ${gp.to})`,
                          }}
                        />
                        <span className="text-[10.5px] font-bold text-[#334155] leading-none">
                          {gp.label}
                        </span>
                      </button>
                    ))}

                  {latarTab === 'corak' &&
                    LATAR_PATTERN_PRESETS.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() =>
                          applyBackdropImage(buildLatarPatternDataUrl(pt), `Corak ${pt.label}`)
                        }
                        className="min-h-[56px] w-[68px] shrink-0 p-1 rounded-lg border border-[#CBD5E1] bg-white hover:border-violet-400 flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <span
                          className="w-full h-8 rounded border border-black/10"
                          style={{
                            backgroundColor: pt.bg,
                            backgroundImage:
                              pt.kind === 'dots'
                                ? `radial-gradient(${pt.fg} 1.5px, transparent 1.5px)`
                                : pt.kind === 'grid'
                                ? `linear-gradient(${pt.fg} 1px, transparent 1px), linear-gradient(90deg, ${pt.fg} 1px, transparent 1px)`
                                : `repeating-linear-gradient(45deg, ${pt.fg}44 0 4px, transparent 4px 10px)`,
                            backgroundSize: '8px 8px',
                          }}
                        />
                        <span className="text-[10.5px] font-bold text-[#334155] leading-none">
                          {pt.label}
                        </span>
                      </button>
                    ))}

                  {latarTab === 'imej' && (
                    <>
                      <button
                        type="button"
                        onClick={() => baseUploadInputRef.current?.click()}
                        className="min-h-[56px] min-w-[96px] shrink-0 px-3 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-300 text-[#6D28D9] text-[11.5px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Muat Naik Imej</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubDrawer('hijau');
                          setActiveBottomTab(null);
                        }}
                        className="min-h-[56px] min-w-[96px] shrink-0 px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11.5px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer"
                      >
                        <Layers className="w-4 h-4" />
                        <span>Latar Skrin Hijau</span>
                      </button>
                    </>
                  )}
                </LayarCompactStripShell>
              );
            })()}

            {/* Cut Out (Buang Latar Pintar & Studio Cut Out 6 Alat) */}
            {subDrawer === 'cutout' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openLayarCutOutStudio()}
                    className="px-3.5 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white border border-[#334155] text-[13px] font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                    style={{ fontFamily: 'Arial, sans-serif' }}
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>Buka Bar Alat Cut Out</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessingBg || !selectedLayer}
                    onClick={() => void handleRemoveBackground()}
                    className="px-3 py-1.5 rounded-lg bg-[#64748B] hover:bg-[#475569] disabled:opacity-45 text-white text-[13px] font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isProcessingBg
                        ? 'Memproses Cut Out...'
                        : selectedLayer?.bgRemoved
                        ? 'Cut Out Automatik Selesai'
                        : `Auto Cut Out (${selectedLayer?.name || 'Pilih Lapisan'})`}
                    </span>
                  </button>

                  {selectedLayer?.bgRemoved && (
                    <button
                      type="button"
                      onClick={handleRestoreOriginalImage}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[13px] font-semibold cursor-pointer text-[#334155]"
                    >
                      Pulih Asal
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => photoUploadInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-[13px] font-bold flex items-center gap-1 cursor-pointer shrink-0 ml-auto"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>+ Muat Naik Foto</span>
                  </button>
                </div>

                {/* Tolerance slider for Cut Out */}
                {selectedLayer && (
                  <div className="flex items-center gap-3 pt-1 border-t border-[#CBD5E1]">
                    <span className="text-[12px] font-medium text-[#475569] whitespace-nowrap shrink-0">
                      Kepekaan Ambang Latar (Tolerance):
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={120}
                      value={selectedLayer.bgThreshold}
                      onChange={(e) =>
                        updateSelectedLayer({ bgThreshold: Number(e.target.value) })
                      }
                      className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                    />
                    <span className="text-[13px] font-semibold tabular-nums text-[#1E293B] w-8 text-right shrink-0">
                      {selectedLayer.bgThreshold}
                    </span>
                  </div>
                )}

                {/* Quick picker of layers to cut out if multiple exist */}
                <div className="flex items-center gap-2 overflow-x-auto pt-1">
                  <span className="text-[11px] text-[#64748B] shrink-0">Pilih Lapisan:</span>
                  {layers.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setSelectedLayerId(l.id)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded text-[12px] font-medium border cursor-pointer ${
                        selectedLayerId === l.id
                          ? 'bg-[#CBD5E1] border-[#475569] text-[#0F172A] font-bold'
                          : 'bg-white border-[#CBD5E1] text-[#334155]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.accentColor }} />
                      <span className="truncate max-w-[120px]">{l.name}</span>
                      {l.bgRemoved && (
                        <span className="text-[10px] px-1 rounded bg-[#E2E8F0] text-[#334155]">
                          Cut Out
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Templat Studio / Slot Picker */}
            {(subDrawer === 'templat' || subDrawer === 'slot-picker') && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setIsProjectsModalOpen(true)}
                  className="px-3 py-2 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#64748B] text-[#1E293B] text-[13px] font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#475569]" />
                  <span>Projek Saya / Draf ({savedProjectsList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCreateNewProject()}
                  className="px-3 py-2 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-[13px] font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Projek Baharu</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    targetSlotForAdd === 'base'
                      ? baseUploadInputRef.current?.click()
                      : photoUploadInputRef.current?.click()
                  }
                  className="px-3 py-2 rounded-lg bg-[#64748B] hover:bg-[#475569] text-white text-[13px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Muat Naik (Video/Foto/PPT)</span>
                </button>
                {LAYAR_VIDEO_TEMPLATES.map((vt) => (
                  <button
                    key={vt.templateId}
                    type="button"
                    onClick={() => void handleLoadLayarVideoTemplate(vt.templateId)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#F59E0B]/60 text-[#78350F] text-[13px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Film className="w-3.5 h-3.5 text-[#B45309]" />
                    <span className="max-w-[140px] truncate">Sunting: {vt.title}</span>
                  </button>
                ))}
              </div>
            )}

            {/* 8. Potong (Crop 3x3 & Nisbah Aspek) */}
            {subDrawer === 'potong' && selectedLayer && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openLayarCropStudio()}
                    className="px-3.5 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white border border-[#334155] text-[13px] font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                    style={{ fontFamily: 'Arial, sans-serif' }}
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>Buka Bingkai Potong 3×3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCropMode((p) => !p)}
                    className={`px-3 py-1 rounded-lg text-[13px] font-bold cursor-pointer border ${
                      isCropMode ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]' : 'bg-[#64748B] text-white border-[#475569]'
                    }`}
                  >
                    {isCropMode ? 'Tamat Potong Kanvas' : 'Potong Interaktif di Kanvas'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedLayer({ crop: { x: 0, y: 0, w: 1, h: 1 } })
                    }
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#334155] text-[13px] font-semibold cursor-pointer"
                  >
                    Set Semula
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px] text-[#334155]">
                  <label className="flex flex-col gap-0.5">
                    <span>X ({Math.round(selectedLayer.crop.x * 100)}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.round((1 - selectedLayer.crop.w) * 100)}
                      value={Math.round(selectedLayer.crop.x * 100)}
                      onChange={(e) =>
                        updateSelectedLayer({
                          crop: { ...selectedLayer.crop, x: Number(e.target.value) / 100 },
                        })
                      }
                      className="accent-[#475569]"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span>Y ({Math.round(selectedLayer.crop.y * 100)}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.round((1 - selectedLayer.crop.h) * 100)}
                      value={Math.round(selectedLayer.crop.y * 100)}
                      onChange={(e) =>
                        updateSelectedLayer({
                          crop: { ...selectedLayer.crop, y: Number(e.target.value) / 100 },
                        })
                      }
                      className="accent-[#475569]"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span>Lebar ({Math.round(selectedLayer.crop.w * 100)}%)</span>
                    <input
                      type="range"
                      min={15}
                      max={Math.round((1 - selectedLayer.crop.x) * 100)}
                      value={Math.round(selectedLayer.crop.w * 100)}
                      onChange={(e) =>
                        updateSelectedLayer({
                          crop: { ...selectedLayer.crop, w: Number(e.target.value) / 100 },
                        })
                      }
                      className="accent-[#475569]"
                    />
                  </label>
                  <label className="flex flex-col gap-0.5">
                    <span>Tinggi ({Math.round(selectedLayer.crop.h * 100)}%)</span>
                    <input
                      type="range"
                      min={15}
                      max={Math.round((1 - selectedLayer.crop.y) * 100)}
                      value={Math.round(selectedLayer.crop.h * 100)}
                      onChange={(e) =>
                        updateSelectedLayer({
                          crop: { ...selectedLayer.crop, h: Number(e.target.value) / 100 },
                        })
                      }
                      className="accent-[#475569]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* 9. Susunan Lapisan (Layer Manager) */}
            {subDrawer === 'susunan' && (
              <div className="space-y-1.5">
                {[...layers]
                  .sort((a, b) => b.slotIndex - a.slotIndex)
                  .map((layer) => (
                    <div
                      key={layer.id}
                      onClick={() => setSelectedLayerId(layer.id)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                        layer.id === selectedLayerId
                          ? 'bg-[#E2E8F0] border-[#475569]'
                          : 'bg-white border-[#CBD5E1]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {layer.thumbnailSrc || layer.mediaType !== 'video' ? (
                          <img
                            src={layer.thumbnailSrc || layer.src}
                            alt={layer.name}
                            className="w-6 h-6 rounded object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded bg-slate-200 flex items-center justify-center shrink-0">
                            <Film className="w-3.5 h-3.5 text-[#475569]" />
                          </div>
                        )}
                        <span className="text-[13px] font-bold truncate text-[#1E293B]">
                          {formatLayerSlotLabel(layer.slotIndex)} · {layer.name}
                        </span>
                      </div>
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setLayers((prev) =>
                              prev.map((l) =>
                                l.id === layer.id ? { ...l, visible: !l.visible } : l
                              )
                            )
                          }
                          className="p-1 rounded hover:bg-[#CBD5E1]/70 cursor-pointer"
                        >
                          {layer.visible ? (
                            <Eye className="w-3.5 h-3.5 text-[#334155]" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setLayers((prev) =>
                              prev.map((l) =>
                                l.id === layer.id ? { ...l, locked: !l.locked } : l
                              )
                            )
                          }
                          className="p-1 rounded hover:bg-[#CBD5E1]/70 cursor-pointer"
                        >
                          {layer.locked ? (
                            <Lock className="w-3.5 h-3.5 text-[#475569]" />
                          ) : (
                            <Unlock className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={layer.slotIndex === MAX_LAYER_SLOTS - 1}
                          onClick={() => moveLayerSlotOrder(layer.id, 'up')}
                          className="p-1 rounded hover:bg-[#CBD5E1]/70 text-[#334155] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={layer.slotIndex === 0}
                          onClick={() => moveLayerSlotOrder(layer.id, 'down')}
                          className="p-1 rounded hover:bg-[#CBD5E1]/70 text-[#334155] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            requestDeleteConfirmation(
                              `Lapisan "${layer.name}" (${formatLayerSlotLabel(layer.slotIndex)})`,
                              () => {
                                pushUndoSnapshot();
                                setLayers((prev) => prev.filter((l) => l.id !== layer.id));
                                showToast(`Lapisan "${layer.name}" dipadam.`);
                              }
                            )
                          }
                          title={`Padam ${layer.name}`}
                          aria-label={`Padam ${layer.name}`}
                          className="p-1 rounded hover:bg-red-100 text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* 11. Sari Kata */}
            {subDrawer === 'sarikata' && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={subtitleInput}
                    onChange={(e) => setSubtitleInput(e.target.value)}
                    placeholder="Taip sari kata pada kedudukan penunjuk..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[13px] text-[#1E293B]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      pushUndoSnapshot();
                      const start = Number(playhead.toFixed(1));
                      const end = Number((start + 4).toFixed(1));
                      setSubtitles((prev) => [
                        ...prev,
                        { id: `sub-${Date.now()}`, text: subtitleInput, startTime: start, endTime: end },
                      ]);
                      showToast(`Sari kata ditambah (${formatTimecode(start)}–${formatTimecode(end)})`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-[13px] font-bold cursor-pointer"
                  >
                    + Sari Kata
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {subtitles.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#1E293B] text-[12px]"
                    >
                      <span className="truncate max-w-[180px]">{s.text}</span>
                      <button
                        type="button"
                        onClick={() =>
                          requestDeleteConfirmation(`Sari Kata "${s.text}"`, () => {
                            setSubtitles((prev) => prev.filter((item) => item.id !== s.id));
                            showToast('Sari kata dipadam.');
                          })
                        }
                        title="Padam Sari Kata"
                        aria-label="Padam Sari Kata"
                        className="text-red-500 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 12. Penapis (Filters) */}
            {subDrawer === 'penapis' && (
              <div className="flex flex-wrap gap-2">
                {LAYAR_FILTER_PRESETS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      pushUndoSnapshot();
                      setFilterId(f.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-bold cursor-pointer border ${
                      filterId === f.id
                        ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            {/* 13. Laras (Acts on selected clip/layer: Brightness, Contrast, Saturation, Scale, Rotation, Resize) */}
            {subDrawer === 'laras' && (
              <div className="space-y-2">
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => openLayarResizeModal()}
                    className="px-3 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white border border-[#334155] text-[13px] font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                    style={{ fontFamily: 'Arial, sans-serif' }}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Resize / Ubah Saiz</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[12px] text-[#334155]">
                {(() => {
                  const curAdj = getActiveClipAdjustments();
                  return (
                    <>
                      <label className="flex flex-col gap-0.5">
                        <span>Kecerahan ({curAdj.brightness}%)</span>
                        <input
                          type="range"
                          min={50}
                          max={150}
                          value={curAdj.brightness}
                          onChange={(e) =>
                            updateActiveClipAdjustments({ brightness: Number(e.target.value) })
                          }
                          className="accent-[#475569]"
                        />
                      </label>
                      <label className="flex flex-col gap-0.5">
                        <span>Kontras ({curAdj.contrast}%)</span>
                        <input
                          type="range"
                          min={50}
                          max={150}
                          value={curAdj.contrast}
                          onChange={(e) =>
                            updateActiveClipAdjustments({ contrast: Number(e.target.value) })
                          }
                          className="accent-[#475569]"
                        />
                      </label>
                      <label className="flex flex-col gap-0.5">
                        <span>Ketepuan ({curAdj.saturation}%)</span>
                        <input
                          type="range"
                          min={0}
                          max={200}
                          value={curAdj.saturation}
                          onChange={(e) =>
                            updateActiveClipAdjustments({ saturation: Number(e.target.value) })
                          }
                          className="accent-[#475569]"
                        />
                      </label>
                    </>
                  );
                })()}
                {selectedLayer && (
                  <>
                    <label className="flex flex-col gap-0.5">
                      <span>Saiz ({Math.round(selectedLayer.scale * 100)}%)</span>
                      <input
                        type="range"
                        min={20}
                        max={250}
                        value={Math.round(selectedLayer.scale * 100)}
                        onChange={(e) =>
                          updateSelectedLayer({ scale: Number(e.target.value) / 100 })
                        }
                        className="accent-[#475569]"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span>Putaran ({selectedLayer.rotation}°)</span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        value={selectedLayer.rotation}
                        onChange={(e) =>
                          updateSelectedLayer({ rotation: Number(e.target.value) })
                        }
                        className="accent-[#475569]"
                      />
                    </label>
                  </>
                )}
                </div>
              </div>
            )}

            {/* 14. Pelekat (Compact horizontal strip with Creator + Emoji tabs) */}
            {subDrawer === 'pelekat' && (() => {
              const EMOJI_STICKERS = ['🔥', '⭐', '❤️', '🎉', '✨', '👍', '🚀', '✅', '💯', '😂', '👏', '🎵'];
              const addEmojiSticker = (emoji: string) => {
                const c = document.createElement('canvas');
                c.width = 220;
                c.height = 220;
                const ctx = c.getContext('2d');
                if (ctx) {
                  ctx.font = '156px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(emoji, 110, 118);
                }
                addLayerToSlot(`EMOJI · ${emoji}`, c.toDataURL('image/png'), {
                  kind: 'sticker',
                  scale: 0.48,
                  x: 0.5,
                  y: 0.5,
                });
              };
              const showCreator = pelekatCategory === 'semua' || pelekatCategory === 'creator';
              const showEmoji = pelekatCategory === 'semua' || pelekatCategory === 'emoji';
              const hasStickerSelected = selectedLayer?.layerKind === 'sticker';
              return (
                <LayarCompactStripShell
                  resetDisabled={!hasStickerSelected}
                  resetLabel="Padam"
                  resetTitle="Padam pelekat dipilih"
                  onReset={() => {
                    if (hasStickerSelected) {
                      handleDeleteSelectedLayer();
                    }
                  }}
                  onDone={releaseAllHighlightsAndMenus}
                  topBar={
                    <div className="flex items-center gap-1 w-full">
                      {(
                        [
                          { id: 'semua', label: 'Semua' },
                          { id: 'creator', label: 'Creator' },
                          { id: 'emoji', label: 'Emoji' },
                        ] as const
                      ).map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setPelekatCategory(cat.id)}
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                            pelekatCategory === cat.id
                              ? 'bg-[#334155] text-white border-[#334155]'
                              : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                      <span className="text-[11px] text-[#64748B] ml-auto whitespace-nowrap">
                        Ketik untuk tambah ke kanvas
                      </span>
                    </div>
                  }
                >
                  {showCreator &&
                    LAYAR_STICKER_PRESETS.map((st) => {
                      const previewUrl = createStickerDataUrl(st.id);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            addLayerToSlot(`PELEKAT · ${st.label}`, previewUrl, {
                              kind: 'sticker',
                              scale: 0.6,
                              x: 0.5,
                              y: 0.78,
                            });
                          }}
                          className="min-h-[56px] w-[82px] shrink-0 p-1 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <img
                            src={previewUrl}
                            alt={st.label}
                            draggable={false}
                            className="h-7 w-full object-contain"
                          />
                          <span className="text-[10.5px] font-bold text-[#334155] truncate w-full text-center leading-none">
                            {st.label}
                          </span>
                        </button>
                      );
                    })}
                  {showEmoji &&
                    EMOJI_STICKERS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => addEmojiSticker(em)}
                        className="min-h-[56px] w-[52px] shrink-0 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] flex items-center justify-center text-2xl cursor-pointer transition-colors"
                      >
                        {em}
                      </button>
                    ))}
                </LayarCompactStripShell>
              );
            })()}
          </div>
          );
        })()}
      </div>

      {/* ====================================================================
          ZONE 5: CONTEXTUAL PARAMETER STRIP & SINGLE-ROW SWIPEABLE BOTTOM PANEL
          Clicking any highlighted button a second time hides all menus & sliders!
          ==================================================================== */}
      <footer className="relative shrink-0 bg-[#E8EDF4] text-[#1E293B] border-t border-[#CBD5E1] z-30">
        {/* Top Strip: Contextual Slider Bar (Only visible when a tool/tab is highlighted; hidden for Latar since it's built into the panel) */}
        {(activeBottomTab !== null ||
          subDrawer !== null ||
          isSecondarySuntingOpen ||
          isSecondarySuaraOpen ||
          isSecondaryKesanOpen) &&
          paramMode !== null &&
          !(subDrawer === 'latar' && paramMode === 'latar') && (
            <div className="bg-[#F1F4F9] px-3 sm:px-5 py-2 border-b border-[#CBD5E1] flex items-center gap-3">
              {paramMode === 'kelegapan' && (
                <>
                  <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                    Kelegapan
                  </span>
                  <input
                    type="range"
                    aria-label="Kelegapan Lapisan"
                    min={0}
                    max={100}
                    disabled={!selectedLayer}
                    value={selectedLayer ? Math.round(selectedLayer.opacity * 100) : 75}
                    onChange={(e) =>
                      updateSelectedLayer({ opacity: Number(e.target.value) / 100 })
                    }
                    className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                  />
                  <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-9 text-right shrink-0">
                    {selectedLayer ? Math.round(selectedLayer.opacity * 100) : 75}%
                  </span>
                </>
              )}

              {paramMode === 'bising' && (
                <>
                  <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                    Kurangkan Bising
                  </span>
                  <input
                    type="range"
                    aria-label="Tahap Pengurangan Bising Audio dan Video"
                    min={0}
                    max={100}
                    value={getActiveClipNoiseReduction()}
                    onChange={(e) => void handleUpdateNoiseReduction(Number(e.target.value))}
                    className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                  />
                  <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-10 text-right shrink-0">
                    {getActiveClipNoiseReduction()}%
                  </span>
                </>
              )}

              {paramMode === 'kuatkan' && (() => {
                const boostTarget = resolveVolumeBoostTarget();
                const boostPct = boostTarget?.boostPct ?? 100;
                return (
                  <div className="flex-1 flex items-center gap-2 min-w-0">
                    <div className="flex flex-col shrink-0 leading-tight">
                      <span className="text-[12px] font-bold text-[#0F172A] whitespace-nowrap">
                        Kuatkan {boostTarget ? `· ${boostTarget.name}` : ''}
                      </span>
                      {boostPct > 100 && (
                        <span className="text-[10px] font-semibold text-emerald-700 whitespace-nowrap">
                          Limiter aktif (anti-pecah)
                        </span>
                      )}
                    </div>
                    <input
                      type="range"
                      aria-label="Penguatan Audio (Kuatkan 100% hingga 300%)"
                      min={100}
                      max={300}
                      step={5}
                      value={boostPct}
                      onChange={(e) => void handleUpdateVolumeBoost(Number(e.target.value))}
                      className="flex-1 accent-[#475569] cursor-pointer h-1.5 min-w-[80px]"
                    />
                    <span className="text-[13px] font-extrabold tabular-nums text-[#0F172A] w-11 text-right shrink-0">
                      {boostPct}%
                    </span>
                    <button
                      type="button"
                      disabled={boostPct === 100}
                      onClick={() => void handleUpdateVolumeBoost(100)}
                      title="Tetap semula kepada 100%"
                      aria-label="Reset Kuatkan kepada 100%"
                      className="px-2 py-1 rounded-lg bg-white hover:bg-[#E2E8F0] disabled:opacity-40 text-[#334155] border border-[#CBD5E1] text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setParamMode(null);
                        setSubDrawer(null);
                        setActiveSuaraTool(null);
                      }}
                      title="Selesai"
                      aria-label="Selesai pelaras Kuatkan"
                      className="px-2 py-1 rounded-lg bg-[#475569] hover:bg-[#334155] text-white border border-[#334155] text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                    >
                      <Check className="w-3 h-3 stroke-[2.75]" />
                    </button>
                  </div>
                );
              })()}

              {paramMode === 'diahan' && (
                <>
                  <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                    Laju Klip
                  </span>
                  <div className="flex-1 flex items-center gap-1.5">
                    {[0.5, 1, 2, 4, 8].map((spd) => {
                      const curSpd = getActiveClipSpeed();
                      return (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => void handleSelectedClipSpeedChange(spd)}
                          className={`flex-1 py-0.5 rounded text-[12px] font-bold tabular-nums cursor-pointer border ${
                            Math.abs(curSpd - spd) < 0.05
                              ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                              : 'bg-white text-[#334155] border-[#CBD5E1]'
                          }`}
                        >
                          {spd}x
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[13px] font-bold tabular-nums text-[#334155] shrink-0">
                    {getActiveClipSpeed()}x
                  </span>
                </>
              )}

              {paramMode === 'audio' && (() => {
                const paramAudioSlot = parseAudioTrackSlot(selectedTimelineTrack);
                return (
                <>
                  {paramAudioSlot !== null ? (
                    <>
                      <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                        Vol {formatAudioFullLabel(paramAudioSlot)}
                      </span>
                      {(() => {
                        const slotIdx: LayarAudioSlotIndex = paramAudioSlot;
                        const tr =
                          audioTracks.find(
                            (a) => a.id === selectedAudioClipId && a.slotIndex === slotIdx
                          ) || audioTracks.find((a) => a.slotIndex === slotIdx);
                        const volPct = tr ? Math.round(tr.volume * 100) : 75;
                        return (
                          <>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              disabled={!tr}
                              value={volPct}
                              onChange={(e) => {
                                const val = Number(e.target.value) / 100;
                                setAudioTracks((prev) =>
                                  prev.map((item) =>
                                    tr && (item.id === tr.id || item.slotIndex === slotIdx)
                                      ? { ...item, volume: val, muted: val === 0 ? true : false }
                                      : item
                                  )
                                );
                              }}
                              className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                            />
                            <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-9 text-right shrink-0">
                              {volPct}%
                            </span>
                          </>
                        );
                      })()}
                    </>
                  ) : (
                    <>
                      {(() => {
                        const trackKey =
                          selectedTimelineTrack === 'base' ||
                          selectedTimelineTrack.startsWith('slot-')
                            ? selectedTimelineTrack
                            : 'base';
                        const layerSlotNum = parseLayerTrackSlot(trackKey);
                        const trackLabel =
                          trackKey === 'base' || layerSlotNum === null
                            ? 'Vol Vid'
                            : `Vol ${formatLayerSlotLabel(layerSlotNum)}`;
                        const trackState = trackAudioMap[trackKey] || {
                          volume: 0.85,
                          muted: false,
                        };
                        const volPct = trackState.muted ? 0 : Math.round(trackState.volume * 100);
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setTrackAudioMap((prev) => ({
                                  ...prev,
                                  [trackKey]: {
                                    volume: prev[trackKey]?.volume ?? 0.85,
                                    muted: !(prev[trackKey]?.muted ?? false),
                                  },
                                }))
                              }
                              className={`p-1 rounded cursor-pointer shrink-0 ${
                                trackState.muted ? 'text-red-500' : 'text-[#475569]'
                              }`}
                              title={trackState.muted ? 'Nyahbisu Trek' : 'Bisu Trek'}
                            >
                              {trackState.muted ? (
                                <VolumeX className="w-4 h-4" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                            </button>
                            <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                              {trackLabel}
                            </span>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={volPct}
                              onChange={(e) => {
                                const val = Number(e.target.value) / 100;
                                setTrackAudioMap((prev) => ({
                                  ...prev,
                                  [trackKey]: {
                                    volume: val,
                                    muted: val === 0,
                                  },
                                }));
                              }}
                              className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                            />
                            <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-9 text-right shrink-0">
                              {volPct}%
                            </span>
                          </>
                        );
                      })()}
                    </>
                  )}
                </>
                );
              })()}

              {paramMode === 'potong' && (
                <>
                  <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                    Lebar Potong
                  </span>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    disabled={!selectedLayer}
                    value={selectedLayer ? Math.round(selectedLayer.crop.w * 100) : 100}
                    onChange={(e) =>
                      selectedLayer &&
                      updateSelectedLayer({
                        crop: {
                          ...selectedLayer.crop,
                          w: Math.min(1 - selectedLayer.crop.x, Number(e.target.value) / 100),
                        },
                      })
                    }
                    className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                  />
                  <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-9 text-right shrink-0">
                    {selectedLayer ? Math.round(selectedLayer.crop.w * 100) : 100}%
                  </span>
                </>
              )}

              {paramMode === 'latar' && (
                <>
                  <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                    Ambang Latar
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={120}
                    disabled={!selectedLayer}
                    value={selectedLayer ? selectedLayer.bgThreshold : 42}
                    onChange={(e) =>
                      updateSelectedLayer({ bgThreshold: Number(e.target.value) })
                    }
                    className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                  />
                  <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-9 text-right shrink-0">
                    {selectedLayer ? selectedLayer.bgThreshold : 42}
                  </span>
                </>
              )}

              {paramMode === 'laras' && (
                <>
                  <span className="text-[13px] font-medium text-[#334155] whitespace-nowrap shrink-0">
                    Kecerahan Klip
                  </span>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={getActiveClipAdjustments().brightness}
                    onChange={(e) =>
                      updateActiveClipAdjustments({ brightness: Number(e.target.value) })
                    }
                    className="flex-1 accent-[#475569] cursor-pointer h-1.5"
                  />
                  <span className="text-[13px] font-semibold tabular-nums text-[#334155] w-10 text-right shrink-0">
                    {getActiveClipAdjustments().brightness}%
                  </span>
                </>
              )}

              {/* Direct Trash / Delete Icon on Active Layer Parameter Strip */}
              <button
                type="button"
                onClick={handleDeleteSelectedLayer}
                title="Padam Lapisan / Trek Terpilih"
                aria-label="Padam Lapisan atau Trek Terpilih"
                className="p-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-500 cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        {/* Wrapper around the Silver Pastel Bottom Tab Bar & Slide-Up Secondary Toolbar */}
        <div className="relative overflow-hidden">
          {/* Secondary Toolbar Bottom Sheet (Sunting) with smooth CSS slide-up transition */}
          <div
            role="toolbar"
            aria-label="Bar Alat Sekunder Sunting"
            aria-hidden={!isSecondarySuntingOpen}
            className={`absolute inset-0 z-40 bg-[#E5EBF2] px-2 py-1.5 flex items-center gap-1.5 transform transition-all duration-300 ease-out ${
              isSecondarySuntingOpen
                ? 'translate-y-0 opacity-100'
                : 'translate-y-full opacity-0 pointer-events-none'
            }`}
          >
            {/* Static Back Button "<" pinned on the far left */}
            <button
              type="button"
              onClick={() => {
                setIsSecondarySuntingOpen(false);
                setActiveSuntingTool(null);
                if (activeBottomTab === 'sunting') {
                  setActiveBottomTab(null);
                }
              }}
              title="Kembali ke Bar Alat Utama"
              aria-label="Kembali ke Bar Alat Utama"
              className="shrink-0 h-full px-3 py-1.5 rounded-xl bg-white hover:bg-[#CBD5E1] text-[#1E293B] text-[15px] font-bold flex items-center justify-center cursor-pointer border border-[#94A3B8] shadow-xs"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Swipeable Secondary Toolbar Actions */}
            <div
              ref={suntingBarRef}
              onPointerDown={(e) => {
                if (e.pointerType === 'touch') return;
                const el = suntingBarRef.current;
                if (!el) return;
                suntingBarDragRef.current = {
                  active: true,
                  startX: e.clientX,
                  scrollLeft: el.scrollLeft,
                  dragged: false,
                };
              }}
              onPointerMove={(e) => {
                const drag = suntingBarDragRef.current;
                const el = suntingBarRef.current;
                if (!drag.active || !el) return;
                const dx = e.clientX - drag.startX;
                if (Math.abs(dx) > 6) drag.dragged = true;
                el.scrollLeft = drag.scrollLeft - dx;
              }}
              onPointerUp={() => {
                suntingBarDragRef.current.active = false;
                window.setTimeout(() => {
                  suntingBarDragRef.current.dragged = false;
                }, 60);
              }}
              onPointerLeave={() => {
                suntingBarDragRef.current.active = false;
              }}
              onWheel={(e) => {
                const el = suntingBarRef.current;
                if (!el) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  el.scrollLeft += e.deltaY;
                }
              }}
              className="flex-1 flex items-center gap-1.5 overflow-x-auto touch-pan-x scrollbar-none cursor-grab active:cursor-grabbing px-0.5"
            >
              {[
                {
                  id: 'kerat',
                  label: 'Kerat',
                  icon: SplitSquareHorizontal,
                  onClick: handleKeratSelectedClip,
                },
                {
                  id: 'pisah',
                  label: 'Pisah',
                  icon: Split,
                  onClick: handleSplitSelectedLayer,
                },
                {
                  id: 'salin',
                  label: 'Salin',
                  icon: Copy,
                  onClick: handleDuplicateSelectedLayer,
                },
                {
                  id: 'padam',
                  label: 'Padam',
                  icon: Trash2,
                  onClick: handleDeleteSelectedLayer,
                },
                {
                  id: 'kesan',
                  label: 'Tona',
                  icon: Wand2,
                  onClick: () => {
                    setSubDrawer('kesan');
                    setParamMode(null);
                  },
                },
                {
                  id: 'beku',
                  label: 'Beku',
                  icon: Snowflake,
                  onClick: handleFreezeFrame,
                },
                {
                  id: 'latar',
                  label: 'Latar',
                  icon: Palette,
                  onClick: () => {
                    setSubDrawer('latar');
                    setParamMode('latar');
                  },
                },
                {
                  id: 'tanda',
                  label: 'Tanda',
                  icon: PenTool,
                  onClick: () => {
                    setIsTandaMenuOpen(true);
                  },
                },
              ].map((tool) => {
                const Icon = tool.icon;
                const isHighlighted =
                  tool.id === 'tanda'
                    ? isTandaMenuOpen
                    : activeSuntingTool === tool.id ||
                      (tool.id === 'kesan' && subDrawer === 'kesan') ||
                      (tool.id === 'latar' && subDrawer === 'latar');
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (suntingBarDragRef.current.dragged) {
                        suntingBarDragRef.current.dragged = false;
                        return;
                      }
                      if (tool.id === 'tanda') {
                        setActiveSuntingTool(null);
                        tool.onClick();
                        return;
                      }
                      if (
                        (activeSuntingTool === tool.id ||
                          (tool.id === 'latar' && subDrawer === 'latar')) &&
                        (tool.id === 'kesan' || tool.id === 'latar')
                      ) {
                        setActiveSuntingTool(null);
                        setSubDrawer(null);
                        setParamMode(null);
                        return;
                      }
                      setActiveSuntingTool(tool.id);
                      tool.onClick();
                    }}
                    className={`min-w-[58px] flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border cursor-pointer shrink-0 transition-colors ${
                      isHighlighted
                        ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                        : 'bg-white hover:bg-[#F1F5F9] text-[#334155] hover:text-[#0F172A] border-[#CBD5E1]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#475569]" />
                    <span className="text-[11px] font-semibold whitespace-nowrap leading-none">
                      {tool.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Toolbar Bottom Sheet (Suara) with smooth CSS slide-up transition */}
          <div
            role="toolbar"
            aria-label="Bar Alat Sekunder Suara"
            aria-hidden={!isSecondarySuaraOpen}
            className={`absolute inset-0 z-40 bg-[#E5EBF2] px-2 py-1.5 flex items-center gap-1.5 transform transition-all duration-300 ease-out ${
              isSecondarySuaraOpen
                ? 'translate-y-0 opacity-100'
                : 'translate-y-full opacity-0 pointer-events-none'
            }`}
          >
            {/* Static Back Button "<" pinned on the far left */}
            <button
              type="button"
              onClick={() => {
                setIsSecondarySuaraOpen(false);
                setActiveSuaraTool(null);
                if (
                  subDrawer === 'audio' ||
                  subDrawer === 'rakam' ||
                  subDrawer === 'bising' ||
                  subDrawer === 'kuatkan'
                ) {
                  setSubDrawer(null);
                }
                if (
                  paramMode === 'audio' ||
                  paramMode === 'bising' ||
                  paramMode === 'kuatkan'
                ) {
                  setParamMode(null);
                }
                if (
                  activeBottomTab === 'suara' ||
                  activeBottomTab === 'audio' ||
                  activeBottomTab === 'rakam' ||
                  activeBottomTab === 'bising'
                ) {
                  setActiveBottomTab(null);
                }
              }}
              title="Kembali ke Bar Alat Utama"
              aria-label="Kembali ke Bar Alat Utama"
              className="shrink-0 h-full px-3 py-1.5 rounded-xl bg-white hover:bg-[#CBD5E1] text-[#1E293B] text-[15px] font-bold flex items-center justify-center cursor-pointer border border-[#94A3B8] shadow-xs"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Swipeable Secondary Toolbar Actions (Suara) */}
            <div
              ref={suaraBarRef}
              onPointerDown={(e) => {
                if (e.pointerType === 'touch') return;
                const el = suaraBarRef.current;
                if (!el) return;
                suaraBarDragRef.current = {
                  active: true,
                  startX: e.clientX,
                  scrollLeft: el.scrollLeft,
                  dragged: false,
                };
              }}
              onPointerMove={(e) => {
                const drag = suaraBarDragRef.current;
                const el = suaraBarRef.current;
                if (!drag.active || !el) return;
                const dx = e.clientX - drag.startX;
                if (Math.abs(dx) > 6) drag.dragged = true;
                el.scrollLeft = drag.scrollLeft - dx;
              }}
              onPointerUp={() => {
                suaraBarDragRef.current.active = false;
                window.setTimeout(() => {
                  suaraBarDragRef.current.dragged = false;
                }, 60);
              }}
              onPointerLeave={() => {
                suaraBarDragRef.current.active = false;
              }}
              onWheel={(e) => {
                const el = suaraBarRef.current;
                if (!el) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  el.scrollLeft += e.deltaY;
                }
              }}
              className="flex-1 flex items-center gap-1.5 overflow-x-auto touch-pan-x scrollbar-none cursor-grab active:cursor-grabbing px-0.5"
            >
              {[
                {
                  id: 'audio',
                  label: 'Audio',
                  icon: Music,
                  onClick: () => {
                    setParamMode('audio');
                    setSubDrawer('audio');
                  },
                },
                {
                  id: 'rakam',
                  label: 'Rakam',
                  icon: Mic,
                  onClick: () => {
                    setSubDrawer('rakam');
                    setParamMode(null);
                  },
                },
                {
                  id: 'bising',
                  label: 'Bising',
                  icon: Volume2,
                  onClick: () => {
                    setParamMode('bising');
                    setSubDrawer('bising');
                  },
                },
                {
                  id: 'kuatkan',
                  label: 'Kuatkan',
                  icon: Sliders,
                  onClick: () => {
                    setSubDrawer('kuatkan');
                    setParamMode('kuatkan');
                  },
                },
              ].map((tool) => {
                const Icon = tool.icon;
                const isHighlighted =
                  activeSuaraTool === tool.id ||
                  (tool.id === 'audio' && subDrawer === 'audio') ||
                  (tool.id === 'rakam' && subDrawer === 'rakam') ||
                  (tool.id === 'bising' && subDrawer === 'bising') ||
                  (tool.id === 'kuatkan' && (subDrawer === 'kuatkan' || paramMode === 'kuatkan'));
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (suaraBarDragRef.current.dragged) {
                        suaraBarDragRef.current.dragged = false;
                        return;
                      }
                      if (isHighlighted) {
                        setActiveSuaraTool(null);
                        setSubDrawer(null);
                        setParamMode(null);
                        return;
                      }
                      setActiveSuaraTool(tool.id);
                      tool.onClick();
                    }}
                    className={`min-w-[68px] flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-lg border cursor-pointer shrink-0 transition-colors ${
                      isHighlighted
                        ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                        : 'bg-white hover:bg-[#F1F5F9] text-[#334155] hover:text-[#0F172A] border-[#CBD5E1]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#475569]" />
                    <span className="text-[11px] font-semibold whitespace-nowrap leading-none">
                      {tool.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Toolbar Bottom Sheet (Kesan) with smooth CSS slide-up transition */}
          <div
            role="toolbar"
            aria-label="Bar Alat Sekunder Kesan"
            aria-hidden={!isSecondaryKesanOpen}
            className={`absolute inset-0 z-40 bg-[#E5EBF2] px-2 py-1.5 flex items-center gap-1.5 transform transition-all duration-300 ease-out ${
              isSecondaryKesanOpen
                ? 'translate-y-0 opacity-100'
                : 'translate-y-full opacity-0 pointer-events-none'
            }`}
          >
            {/* Static Back Button "<" pinned on the far left */}
            <button
              type="button"
              onClick={() => {
                setIsSecondaryKesanOpen(false);
                setActiveKesanTool(null);
                setIsKaburTimesMenuOpen(false);
                if (
                  subDrawer === 'sains' ||
                  subDrawer === 'stabil' ||
                  subDrawer === 'kabur' ||
                  subDrawer === 'hapuslatar' ||
                  subDrawer === 'animasi' ||
                  subDrawer === 'topeng' ||
                  subDrawer === 'optik'
                ) {
                  setSubDrawer(null);
                  setParamMode(null);
                }
                if (
                  activeBottomTab === 'kesan_menu' ||
                  activeBottomTab === 'sains' ||
                  activeBottomTab === 'stabil' ||
                  activeBottomTab === 'kabur' ||
                  activeBottomTab === 'hapuslatar' ||
                  activeBottomTab === 'animasi'
                ) {
                  setActiveBottomTab(null);
                }
              }}
              title="Kembali ke Bar Alat Utama"
              aria-label="Kembali ke Bar Alat Utama"
              className="shrink-0 h-full px-3 py-1.5 rounded-xl bg-white hover:bg-[#CBD5E1] text-[#1E293B] text-[15px] font-bold flex items-center justify-center cursor-pointer border border-[#94A3B8] shadow-xs"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Swipeable Secondary Toolbar Actions (Kesan) */}
            <div
              ref={kesanBarRef}
              onPointerDown={(e) => {
                if (e.pointerType === 'touch') return;
                const el = kesanBarRef.current;
                if (!el) return;
                kesanBarDragRef.current = {
                  active: true,
                  startX: e.clientX,
                  scrollLeft: el.scrollLeft,
                  dragged: false,
                };
              }}
              onPointerMove={(e) => {
                const drag = kesanBarDragRef.current;
                const el = kesanBarRef.current;
                if (!drag.active || !el) return;
                const dx = e.clientX - drag.startX;
                if (Math.abs(dx) > 6) drag.dragged = true;
                el.scrollLeft = drag.scrollLeft - dx;
              }}
              onPointerUp={() => {
                kesanBarDragRef.current.active = false;
                window.setTimeout(() => {
                  kesanBarDragRef.current.dragged = false;
                }, 60);
              }}
              onPointerLeave={() => {
                kesanBarDragRef.current.active = false;
              }}
              onWheel={(e) => {
                const el = kesanBarRef.current;
                if (!el) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  el.scrollLeft += e.deltaY;
                }
              }}
              className="flex-1 flex items-center gap-1.5 overflow-x-auto touch-pan-x scrollbar-none cursor-grab active:cursor-grabbing px-0.5"
            >
              {[
                {
                  id: 'sains',
                  label: 'Sains',
                  icon: Atom,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('sains');
                  },
                },
                {
                  id: 'stabil',
                  label: 'Stabil',
                  icon: Crosshair,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('stabil');
                  },
                },
                {
                  id: 'kabur',
                  label: 'Kabur',
                  icon: Droplets,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('kabur');
                  },
                },
                {
                  id: 'hapuslatar',
                  label: 'Hapus Latar',
                  icon: Eraser,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('hapuslatar');
                  },
                },
                {
                  id: 'animasi',
                  label: 'Animasi',
                  icon: Sparkles,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('animasi');
                  },
                },
                {
                  id: 'topeng',
                  label: 'Topeng',
                  icon: Shapes,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('topeng');
                  },
                },
                {
                  id: 'optik',
                  label: 'Optik',
                  icon: Gauge,
                  onClick: () => {
                    setParamMode(null);
                    setIsKaburTimesMenuOpen(false);
                    setSubDrawer('optik');
                  },
                },
                {
                  id: 'undur',
                  label: (selectedLayer
                    ? Boolean(selectedLayer.reversed || selectedLayer.visualEffect === 'pro-reverse-motion')
                    : Boolean(selectedBaseClip?.reversed || selectedBaseClip?.visualEffect === 'pro-reverse-motion'))
                    ? 'Undur (Aktif)'
                    : 'Undur',
                  icon: Rewind,
                  onClick: handleToggleReverseSelectedClip,
                },
              ].map((tool) => {
                const Icon = tool.icon;
                const isSelectedClipReversed = selectedLayer
                  ? Boolean(selectedLayer.reversed || selectedLayer.visualEffect === 'pro-reverse-motion')
                  : Boolean(selectedBaseClip?.reversed || selectedBaseClip?.visualEffect === 'pro-reverse-motion');
                const isHighlighted =
                  tool.id === 'undur'
                    ? isSelectedClipReversed
                    : activeKesanTool === tool.id || subDrawer === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      if (kesanBarDragRef.current.dragged) {
                        kesanBarDragRef.current.dragged = false;
                        return;
                      }
                      if (tool.id === 'undur') {
                        setActiveKesanTool(null);
                        tool.onClick();
                        return;
                      }
                      if (isHighlighted) {
                        setActiveKesanTool(null);
                        setSubDrawer(null);
                        setParamMode(null);
                        setIsKaburTimesMenuOpen(false);
                        return;
                      }
                      setActiveKesanTool(tool.id);
                      tool.onClick();
                    }}
                    className={`min-w-[62px] flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border cursor-pointer shrink-0 transition-colors ${
                      isHighlighted
                        ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                        : 'bg-white hover:bg-[#F1F5F9] text-[#334155] hover:text-[#0F172A] border-[#CBD5E1]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#475569]" />
                    <span className="text-[11px] font-semibold whitespace-nowrap leading-none">
                      {tool.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single-Row Merged Swipeable Bottom Navigation Bar:
              "Kesan" groups Sains, Stabil, Kabur, Hapus Latar, Animasi, Topeng, Optik & Undur;
              "Suara" groups Audio, Rakam, Bising & Kuatkan (Templat moved into + Media) */}
          <div
            ref={bottomBarRef}
            onPointerDown={(e) => {
              if (e.pointerType === 'touch') return;
              const el = bottomBarRef.current;
              if (!el) return;
              bottomBarDragRef.current = {
                active: true,
                startX: e.clientX,
                scrollLeft: el.scrollLeft,
                dragged: false,
              };
            }}
            onPointerMove={(e) => {
              const drag = bottomBarDragRef.current;
              const el = bottomBarRef.current;
              if (!drag.active || !el) return;
              const dx = e.clientX - drag.startX;
              if (Math.abs(dx) > 6) drag.dragged = true;
              el.scrollLeft = drag.scrollLeft - dx;
            }}
            onPointerUp={() => {
              bottomBarDragRef.current.active = false;
              window.setTimeout(() => {
                bottomBarDragRef.current.dragged = false;
              }, 60);
            }}
            onPointerLeave={() => {
              bottomBarDragRef.current.active = false;
            }}
            onWheel={(e) => {
              const el = bottomBarRef.current;
              if (!el) return;
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                el.scrollLeft += e.deltaY;
              }
            }}
            className="px-2 py-2 flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto touch-pan-x scrollbar-none bg-[#E8EDF4] cursor-grab active:cursor-grabbing"
          >
            {(
              [
                { id: 'suara', label: 'Suara', icon: Volume2 },
                { id: 'kesan_menu', label: 'Kesan', icon: Sparkles },
                { id: 'sunting', label: 'Sunting', icon: Scissors },
                { id: 'teks', label: 'Teks', icon: Type },
                { id: 'pusing90', label: 'Pusing 90°', icon: RotateCw },
                { id: 'nisbah', label: 'Nisbah', icon: SquareIcon },
                { id: 'fps', label: 'Fps', icon: Activity },
                { id: 'unsur', label: 'Unsur', icon: Film },
                { id: 'tindihan', label: 'Tindihan', icon: Layers },
                { id: 'cutout', label: 'Cut Out', icon: Wand2 },
                { id: 'potong', label: 'Potong', icon: Crop },
                { id: 'diahan', label: 'Laju', icon: Gauge },
                { id: 'sarikata', label: 'Sari Kata', icon: Captions },
                { id: 'laras', label: 'Laras', icon: Sliders },
                { id: 'pelekat', label: 'Pelekat', icon: Sticker },
                { id: 'transkrip', label: 'Transkrip', icon: Captions },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active =
                (tab.id === 'sunting' && isSecondarySuntingOpen) ||
                (tab.id === 'suara' && isSecondarySuaraOpen) ||
                (tab.id === 'kesan_menu' && isSecondaryKesanOpen) ||
                (tab.id !== 'sunting' &&
                  tab.id !== 'suara' &&
                  tab.id !== 'kesan_menu' &&
                  activeBottomTab === tab.id) ||
                (tab.id === 'potong' && isCropMode) ||
                (tab.id === 'tindihan' && subDrawer === 'susunan') ||
                (tab.id !== 'sunting' &&
                  tab.id !== 'suara' &&
                  tab.id !== 'kesan_menu' &&
                  tab.id !== 'tindihan' &&
                  subDrawer === tab.id);
              return (
                <React.Fragment key={tab.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectBottomTab(tab.id)}
                    className={`min-w-[62px] flex flex-col items-center justify-center gap-1 px-2 py-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'text-[#0F172A] bg-white ring-1 ring-[#64748B] shadow-xs'
                        : 'text-[#334155] hover:text-[#0F172A] hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] font-semibold whitespace-nowrap leading-none">
                      {tab.label}
                    </span>
                  </button>

                  {/* Clean dedicated + (Tambah Media / Lapisan) button placed neatly right next to Teks */}
                  {tab.id === 'teks' && (
                    <button
                      type="button"
                      onClick={handleOpenAddMedia}
                      title="Tambah Media & Lapisan (Video, Gambar, Audio)"
                      aria-label="Tambah Media atau Lapisan"
                      className="min-w-[68px] flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer shrink-0 bg-[#475569] hover:bg-[#334155] active:scale-95 text-white font-extrabold shadow-sm"
                    >
                      <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center">
                        <Plus className="w-4 h-4 stroke-[3] text-white" />
                      </div>
                      <span className="text-[11px] font-extrabold whitespace-nowrap leading-none tracking-tight text-white">
                        + Media
                      </span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </footer>
      </div>

      {/* COMPACT PROJECT TITLE MODAL */}
      {isTitleModalOpen && (
        <div
          onClick={() => setIsTitleModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#F8FAFC] text-[#1E293B] border-2 border-[#CBD5E1] rounded-xl p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Nama Projek Layar</h3>
              <button
                type="button"
                onClick={() => setIsTitleModalOpen(false)}
                className="text-[#64748B] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#CBD5E1] text-sm text-[#1E293B] focus:outline-none focus:border-[#64748B]"
            />
            <button
              type="button"
              onClick={() => setIsTitleModalOpen(false)}
              className="w-full py-2 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-xs font-bold cursor-pointer"
            >
              Simpan Tajuk
            </button>
          </div>
        </div>
      )}

      {/* COMPACT PROJECT SETTINGS MODAL WITH STORAGE QUOTA & .LAYAR EXPORT/IMPORT */}
      {isSettingsModalOpen && (
        <div
          onClick={() => setIsSettingsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#F8FAFC] text-[#1E293B] border-2 border-[#CBD5E1] rounded-2xl p-4 space-y-3.5 shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-2.5">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-[#475569]" />
                <div>
                  <h3 className="text-sm font-bold leading-tight">Tetapan Studio & Storan Layar</h3>
                  <p className="text-[10px] text-[#64748B] font-mono">
                    ID Projek: {projectId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="text-[#64748B] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-[#334155] font-semibold">Tajuk Projek</span>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#1E293B]"
              />
            </label>

            <div className="space-y-1 text-xs">
              <span className="text-[#334155] font-semibold">Nisbah Aspek</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['16:9', '9:16', '4:5', '1:1', '4:3', '21:9'] as LayarAspectRatio[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAspectRatio(r)}
                    className={`py-1.5 rounded-lg font-bold cursor-pointer border ${
                      aspectRatio === r
                        ? 'bg-[#CBD5E1] border-[#475569] text-[#0F172A]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* STORAGE MENU & QUOTA MANAGEMENT (IndexedDB + LocalStorage) */}
            <div className="p-3 rounded-xl bg-[#E8EDF4] border border-[#CBD5E1] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#334155] flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-[#475569]" />
                  <span>Storan Tempatan & Kuota (IndexedDB)</span>
                </span>
                <span className="text-[10px] font-mono text-[#475569]">
                  {storageReport
                    ? `${formatStorageBytes(storageReport.usedTotalBytes)} / ${formatStorageBytes(
                        storageReport.quotaBytes
                      )}`
                    : 'Mengira...'}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-white overflow-hidden border border-[#CBD5E1]">
                <div
                  className="h-full bg-[#475569] transition-all duration-300"
                  style={{
                    width: `${storageReport ? Math.max(2, Math.min(100, storageReport.usagePercent)) : 3}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-[10px] text-[#334155] pt-0.5">
                <div className="p-1.5 rounded-lg bg-white border border-[#CBD5E1]">
                  <div className="text-[#64748B]">IndexedDB Media</div>
                  <div className="font-bold text-[#1E293B] font-mono">
                    {storageReport ? formatStorageBytes(storageReport.idbTotalBytes) : '0 KB'}
                  </div>
                </div>
                <div className="p-1.5 rounded-lg bg-white border border-[#CBD5E1]">
                  <div className="text-[#64748B]">Projek Layar</div>
                  <div className="font-bold text-[#334155] font-mono">
                    {storageReport ? formatStorageBytes(storageReport.layarProjectsBytes) : '0 KB'}
                  </div>
                </div>
                <div className="p-1.5 rounded-lg bg-white border border-[#CBD5E1]">
                  <div className="text-[#64748B]">Draf Tersimpan</div>
                  <div className="font-bold text-[#1E293B] font-mono">
                    {savedProjectsList.length} Projek
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleManualSaveProject()}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Projek</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsModalOpen(false);
                    setIsProjectsModalOpen(true);
                  }}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#1E293B] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#475569]" />
                  <span>Projek Saya / Draf</span>
                </button>
              </div>
            </div>

            {/* PORTABLE PROJECT FILE (.LAYAR / JSON) EXPORT & IMPORT */}
            <div className="p-3 rounded-xl bg-[#E8EDF4] border border-[#CBD5E1] space-y-2">
              <div className="text-xs font-bold text-[#1E293B]">
                Sandaran & Pindah Fail Projek (.layar / JSON)
              </div>
              <p className="text-[10px] text-[#64748B] leading-relaxed">
                Eksport projek sebagai fail <strong>.layar</strong> untuk disimpan atau dipindahkan ke peranti lain tanpa kehilangan susunan garis masa.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleExportProjectFile()}
                  className="py-2 px-3 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Eksport .layar</span>
                </button>
                <button
                  type="button"
                  onClick={() => projectImportInputRef.current?.click()}
                  className="py-2 px-3 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#1E293B] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#475569]" />
                  <span>Import .layar</span>
                </button>
              </div>
            </div>

            {/* ALWAYS-ON DISPLAY & AKSES FOLDER PERANTI */}
            <div className="p-3 rounded-xl bg-[#E8EDF4] border border-[#CBD5E1] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sun className="w-4 h-4 text-[#D97706] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1E293B]">
                      Always-On Display (Skrin Sentiasa Aktif)
                    </div>
                    <div className="text-[10px] text-[#64748B]">
                      Halang skrin padam semasa menyunting atau mengeksport video.
                    </div>
                  </div>
                </div>
                {onToggleAlwaysOnDisplay && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!alwaysOnDisplayEnabled) {
                        void requestScreenWakeLock();
                      }
                      onToggleAlwaysOnDisplay();
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 cursor-pointer transition-colors ${
                      alwaysOnDisplayEnabled
                        ? 'bg-[#179448] text-white'
                        : 'bg-white border border-[#CBD5E1] text-[#334155]'
                    }`}
                  >
                    {alwaysOnDisplayEnabled ? 'Aktif' : 'Mati'}
                  </button>
                )}
              </div>

              <div className="pt-2 border-t border-[#CBD5E1] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
                    <FolderOpen className="w-3.5 h-3.5 text-[#475569]" />
                    <span>Akses Folder Peranti</span>
                  </span>
                  <span className="text-[10px] font-semibold text-[#475569] truncate max-w-[160px]">
                    {connectedFolderInfo
                      ? connectedFolderInfo.folderName
                      : 'Belum disambung'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSettingsModalOpen(false);
                      setIsFolderBrowserOpen(true);
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>
                      {connectedFolderInfo ? 'Buka / Tukar Folder' : 'Pilih Folder Peranti'}
                    </span>
                  </button>
                  {connectedFolderInfo && (
                    <button
                      type="button"
                      onClick={() => {
                        void disconnectDeviceFolder().then(() => {
                          setConnectedFolderInfo(null);
                          showToast('Sambungan folder peranti diputuskan.');
                        });
                      }}
                      className="py-1.5 px-2.5 rounded-lg bg-white hover:bg-red-50 border border-[#CBD5E1] text-[#334155] hover:text-red-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Unlink className="w-3.5 h-3.5" />
                      <span>Putus</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#CBD5E1]">
              <button
                type="button"
                onClick={() => {
                  setAdjustments(DEFAULT_COLOR_ADJUSTMENTS);
                  setFilterId('normal');
                  setPlaybackSpeed(1);
                  showToast('Tetapan warna & kelajuan diset semula.');
                }}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#334155] text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Set Semula</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-xs font-bold cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROJEK SAYA / DRAF MODAL (View, Switch, Save, New Project, Delete, Export/Import .layar) */}
      {isProjectsModalOpen && (
        <div
          onClick={() => setIsProjectsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#F8FAFC] text-[#1E293B] border-2 border-[#CBD5E1] rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl max-h-[88vh] flex flex-col"
          >
            <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#E2E8F0] border border-[#94A3B8] text-[#475569] flex items-center justify-center">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1E293B] leading-tight">
                    Projek Saya / Draf Tempatan Layar
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Auto-Simpan diasingkan mengikut ID Projek & disegerakkan ke modul Laci (Tab Layar)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsProjectsModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleManualSaveProject()}
                className="py-2 px-2.5 rounded-xl bg-[#475569] hover:bg-[#334155] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>Simpan Projek</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCreateNewProject()}
                className="py-2 px-2.5 rounded-xl bg-[#64748B] hover:bg-[#475569] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Projek Baharu</span>
              </button>
              <button
                type="button"
                onClick={() => void handleExportProjectFile()}
                className="py-2 px-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#1E293B] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                <span>Eksport .layar</span>
              </button>
              <button
                type="button"
                onClick={() => projectImportInputRef.current?.click()}
                className="py-2 px-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#1E293B] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#475569] shrink-0" />
                <span>Import .layar</span>
              </button>
            </div>

            {/* Storage Quota Readout Bar */}
            {storageReport && (
              <div className="px-3 py-2 rounded-xl bg-[#E8EDF4] border border-[#CBD5E1] flex items-center justify-between gap-2 text-[11px] shrink-0">
                <span className="text-[#334155] flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-[#475569]" />
                  <span>
                    Storan IndexedDB: <strong>{formatStorageBytes(storageReport.idbTotalBytes)}</strong>
                  </span>
                </span>
                <span className="font-mono text-[#64748B]">
                  Kuota: {formatStorageBytes(storageReport.usedTotalBytes)} / {formatStorageBytes(storageReport.quotaBytes)}
                </span>
              </div>
            )}

            {/* Saved Local Projects List */}
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {savedProjectsList.length === 0 ? (
                <div className="p-6 rounded-xl bg-white border border-[#CBD5E1] text-center space-y-2">
                  <p className="text-xs font-bold text-[#334155]">
                    Tiada draf projek tersimpan lagi.
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Tekan butang <strong>Simpan Projek</strong> di atas atau sunting garis masa untuk mengaktifkan Auto-Simpan.
                  </p>
                </div>
              ) : (
                savedProjectsList.map((proj) => {
                  const isCurrent = proj.id === projectId;
                  return (
                    <div
                      key={proj.id}
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-[#E2E8F0] border-[#475569] ring-1 ring-[#64748B]/50'
                          : 'bg-white border-[#CBD5E1] hover:border-[#94A3B8]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#1E293B] truncate">
                            {proj.title}.layar
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded bg-[#475569] text-white text-[9px] font-black uppercase shrink-0">
                              Aktif
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{proj.aspectRatio}</span>
                          <span>•</span>
                          <span>
                            {proj.targetFps === 'unlimited' ? 'Unlimited FPS' : `${proj.targetFps} FPS`}
                          </span>
                          <span>•</span>
                          <span>
                            {proj.clipCount} Vid / {proj.layerCount} Lapisan / {proj.audioCount} Audio
                          </span>
                          <span>•</span>
                          <span className="text-[#475569] font-medium">{proj.updatedAt}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => void handleSwitchToProject(proj.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#475569] hover:bg-[#334155] text-white text-xs font-extrabold cursor-pointer"
                          >
                            Buka
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleExportProjectFile(proj.id)}
                          title="Eksport fail .layar"
                          className="p-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] hover:text-[#0F172A] cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSavedProject(proj.id, proj.title)}
                          title="Padam draf projek ini"
                          className="p-1.5 rounded-lg bg-white hover:bg-red-50 border border-[#CBD5E1] text-[#64748B] hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TABBED TEXT BOTTOM SHEET (Replaces fullscreen TextArt modal — preview canvas stays visible!) */}
      {subDrawer === 'teks' && (() => {
        const activeTextLayer =
          selectedLayer?.layerKind === 'text'
            ? selectedLayer
            : layers.find((l) => l.id === editingTextArtLayerId && l.layerKind === 'text') || null;
        return (
          <LayarTextBottomSheet
            selectedLayerId={activeTextLayer?.id || null}
            textValue={activeTextLayer ? (activeTextLayer.textContent ?? textDraft) : textDraft}
            presetId={activeTextLayer?.textArtPresetId || 'plain'}
            styleConfig={activeTextLayer?.textStyle || DEFAULT_TEXT_STYLE}
            animationConfig={activeTextLayer?.textAnimation || DEFAULT_TEXT_ANIMATION}
            onChangeText={(nextText) => {
              setTextDraft(nextText);
              if (activeTextLayer) {
                handleUpdateTextArtLayerText(
                  activeTextLayer.id,
                  nextText,
                  activeTextLayer.textArtPresetId || 'plain'
                );
              }
            }}
            onChangeStyle={(nextStyle) => {
              if (activeTextLayer) {
                handleUpdateTextLayerStyle(activeTextLayer.id, nextStyle);
              } else {
                handleAddNewTextLayer({
                  text: textDraft.trim() || 'Teks Baharu',
                  presetId: 'plain',
                  style: nextStyle,
                });
              }
            }}
            onSelectPlainTemplate={(nextStyle, nextAnim, suggestedText) => {
              const mergedAnim: LayarTextAnimationConfig = {
                in: { ...DEFAULT_TEXT_ANIMATION.in, ...(activeTextLayer?.textAnimation?.in || {}), ...(nextAnim?.in || {}) },
                out: { ...DEFAULT_TEXT_ANIMATION.out, ...(activeTextLayer?.textAnimation?.out || {}), ...(nextAnim?.out || {}) },
                loop: { ...DEFAULT_TEXT_ANIMATION.loop, ...(activeTextLayer?.textAnimation?.loop || {}), ...(nextAnim?.loop || {}) },
              };
              const textToUse = suggestedText ?? (activeTextLayer?.textContent || textDraft || 'Teks Anda');
              setTextDraft(textToUse);
              if (activeTextLayer) {
                pushUndoSnapshot();
                const nextUrl = buildPlainTextDataUrl(textToUse, nextStyle);
                setLayers((prev) =>
                  prev.map((l) =>
                    l.id === activeTextLayer.id
                      ? {
                          ...l,
                          textContent: textToUse,
                          textArtPresetId: 'plain',
                          textStyle: { ...nextStyle },
                          textAnimation: cloneTextAnimation(mergedAnim),
                          name: `TEKS · ${textToUse.trim().slice(0, 14) || 'Teks'}`,
                          src: nextUrl,
                          originalSrc: nextUrl,
                        }
                      : l
                  )
                );
              } else {
                handleAddNewTextLayer({
                  text: textToUse,
                  presetId: 'plain',
                  style: nextStyle,
                  animation: mergedAnim,
                });
              }
            }}
            onSelectTextArtPreset={(nextPresetId, svgDataUrl) => {
              const textToUse = activeTextLayer?.textContent || textDraft || 'Teks Anda';
              if (activeTextLayer) {
                handleUpdateTextArtLayerText(
                  activeTextLayer.id,
                  textToUse,
                  nextPresetId,
                  svgDataUrl
                );
              } else if (svgDataUrl) {
                handleAddNewTextLayer({
                  text: textToUse,
                  presetId: nextPresetId,
                  svgDataUrl,
                });
              }
            }}
            onChangeAnimation={(nextAnim, previewPhase) => {
              if (activeTextLayer) {
                handleUpdateTextLayerAnimation(activeTextLayer.id, nextAnim, previewPhase);
              } else {
                handleAddNewTextLayer({
                  text: textDraft.trim() || 'Teks Baharu',
                  animation: nextAnim,
                });
              }
            }}
            onAddNewText={() => {
              handleAddNewTextLayer({
                text: 'Teks Baharu',
                presetId: 'plain',
                style: DEFAULT_TEXT_STYLE,
                animation: DEFAULT_TEXT_ANIMATION,
              });
            }}
            onDeleteSelected={() => {
              if (!activeTextLayer) return;
              requestDeleteConfirmation(`lapisan teks "${activeTextLayer.textContent || activeTextLayer.name}"`, () => {
                pushUndoSnapshot();
                setLayers((prev) => prev.filter((l) => l.id !== activeTextLayer.id));
                setSelectedLayerId(null);
                setEditingTextArtLayerId(null);
                showToast('Lapisan teks dipadam.');
              });
            }}
            onDone={() => {
              setSubDrawer(null);
              setEditingTextArtLayerId(null);
            }}
          />
        );
      })()}

      {/* LAYAR-STYLE MAIN MEDIA INSERT MODAL / DRAWER */}
      {isLayarInsertModalOpen && (
        <div
          onClick={() => setIsLayarInsertModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#F8FAFC] text-[#1E293B] border-t-2 sm:border-2 border-[#CBD5E1] rounded-t-2xl sm:rounded-2xl p-4 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#475569] text-white flex items-center justify-center font-black">
                  +
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">
                    Tambah Media & Lapisan (Layar Timeline)
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Muat naik fail tempatan (.mp4, .webm, .jpg, .png, .mp3, .ppt) atau pilih templat studio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLayarInsertModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Target Track Selector */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-[#334155]">
                Sasaran Trek Garis Masa:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Auto (Slot Kosong)', val: null },
                  { label: 'Vid (Video Utama)', val: 'base' as const },
                  ...LAYER_SLOT_INDICES.map((idx) => ({
                    label: formatLayerSlotLabel(idx),
                    val: idx,
                  })),
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setTargetSlotForAdd(opt.val)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                      targetSlotForAdd === opt.val
                        ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Local File Upload & Laci Drafts Buttons (2x2 Grid) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsLayarInsertModalOpen(false);
                  if (targetSlotForAdd === 'base') {
                    baseUploadInputRef.current?.click();
                  } else {
                    photoUploadInputRef.current?.click();
                  }
                }}
                className="p-3 rounded-xl bg-[#475569] hover:bg-[#334155] text-white flex flex-col items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Upload className="w-5 h-5" />
                <span className="text-xs font-bold">Muat Naik Video / Foto</span>
                <span className="text-[10px] text-slate-200">.mp4, .webm, .jpg, .png, .ppt</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLayarInsertModalOpen(false);
                  const usedAud = new Set(audioTracks.map((t) => t.slotIndex));
                  const freeAudSlot: LayarAudioSlotIndex =
                    AUDIO_SLOT_INDICES.find((s) => !usedAud.has(s)) ?? 0;
                  triggerAudioUploadForSlot(freeAudSlot);
                }}
                className="p-3 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#6EE7B7] text-[#065F46] flex flex-col items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Music className="w-5 h-5" />
                <span className="text-xs font-bold">Muat Naik Fail Audio</span>
                <span className="text-[10px] text-[#047857]">.mp3, .wav, .ogg (Aud01–Aud07)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLayarInsertModalOpen(false);
                  setActiveBottomTab('templat');
                  setSubDrawer('templat');
                  setParamMode(null);
                  handleOpenBentangTemplatSheet();
                }}
                className="p-3 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#7DD3FC] text-[#0C4A6E] flex flex-col items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <LayoutTemplate className="w-5 h-5" />
                <span className="text-xs font-bold">Templat</span>
                <span className="text-[10px] text-[#0369A1]">Templat Video & Slaid Studio</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setIsLayarInsertModalOpen(false);
                  try {
                    const snap = buildSerializableProjectState();
                    await persistProjectSnapshot(snap, { syncToLaci: true });
                  } catch {
                    // ignore flush errors before navigation
                  }
                  if (onOpenLaciVideoDrafts) {
                    onOpenLaciVideoDrafts();
                  } else {
                    onSelectModule('laci');
                  }
                }}
                className="p-3 rounded-xl bg-[#FCE7F3] hover:bg-[#FBCFE8] border border-[#F9A8D4] text-[#831843] flex flex-col items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <FolderOpen className="w-5 h-5" />
                <span className="text-xs font-bold">Buka Laci</span>
                <span className="text-[10px] text-[#9D174D]">Draf Video di Laci</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsLayarInsertModalOpen(false);
                  setIsFolderBrowserOpen(true);
                }}
                className="col-span-2 p-2.5 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#A5B4FC] text-[#1E3A8A] flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <FolderOpen className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold">
                  {connectedFolderInfo
                    ? `Buka Folder Peranti (${connectedFolderInfo.folderName})`
                    : 'Buka Folder Peranti (Import Media Terus)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ANIMASI PANEL MODAL */}
      {isAnimasiModalOpen && (
        <div
          onClick={() => setIsAnimasiModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] bg-[#F8FAFC] text-[#1E293B] border-2 border-[#CBD5E1] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#CBD5E1] bg-[#E8EDF4]">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#475569]" />
                <span>Menu Animasi (Bentang-Animasi)</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAnimasiModalOpen(false)}
                className="text-[#64748B] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
              <BentangAnimasiPanel
                targets={[
                  ...layers.map((l, idx) => ({
                    id: `layer:${l.id}`,
                    label: l.name || `Lapisan ${idx + 1}`,
                    config: DEFAULT_BENTANG_ANIM_CONFIG,
                  })),
                  ...sortedActiveBaseClips.map((b, idx) => ({
                    id: `base:${b.id}`,
                    label: b.name || `Vid ${idx + 1}`,
                    config: DEFAULT_BENTANG_ANIM_CONFIG,
                  })),
                ]}
                activeTargetId={
                  selectedLayer
                    ? `layer:${selectedLayer.id}`
                    : selectedBaseClip
                    ? `base:${selectedBaseClip.id}`
                    : layers[0]
                    ? `layer:${layers[0].id}`
                    : sortedActiveBaseClips[0]
                    ? `base:${sortedActiveBaseClips[0].id}`
                    : ''
                }
                onSelectTarget={(tId) => {
                  if (tId.startsWith('layer:')) {
                    const id = tId.slice('layer:'.length);
                    const found = layers.find((l) => l.id === id);
                    setSelectedLayerId(id);
                    setSelectedBaseClipId(null);
                    setSelectedTimelineTrack(found ? `slot-${found.slotIndex}` : 'slot-0');
                  } else if (tId.startsWith('base:')) {
                    const id = tId.slice('base:'.length);
                    setSelectedBaseClipId(id);
                    setSelectedLayerId(null);
                    setSelectedTimelineTrack('base');
                  }
                }}
                activeConfig={DEFAULT_BENTANG_ANIM_CONFIG}
                onChangeConfig={(cfg) => {
                  const mapped = mapBentangAnimStyleToLayarAnim(cfg.style);
                  const speedDur =
                    cfg.speed === 'laju' ? 0.4 : cfg.speed === 'perlahan' ? 1.5 : 0.9;
                  pushUndoSnapshot();
                  if (selectedLayer) {
                    const nextAnims = mapped
                      ? [mapped, ...selectedLayer.animations.filter((a) => a !== mapped)].slice(0, 3)
                      : [];
                    updateSelectedLayer({ animations: nextAnims, animDurationSec: speedDur });
                    showToast(
                      mapped
                        ? `Animasi ${cfg.style} diterapkan pada ${selectedLayer.name}.`
                        : `Animasi dibuang daripada ${selectedLayer.name}.`
                    );
                  } else if (selectedBaseClip) {
                    const curAnims = selectedBaseClip.animations || [];
                    const nextAnims = mapped
                      ? [mapped, ...curAnims.filter((a) => a !== mapped)].slice(0, 3)
                      : [];
                    setBaseClips((prev) =>
                      prev.map((b) =>
                        b.id === selectedBaseClip.id
                          ? { ...b, animations: nextAnims, animDurationSec: speedDur }
                          : b
                      )
                    );
                    showToast(
                      mapped
                        ? `Animasi ${cfg.style} diterapkan pada ${selectedBaseClip.name || 'Video Utama'}.`
                        : `Animasi dibuang daripada ${selectedBaseClip.name || 'Video Utama'}.`
                    );
                  } else {
                    showToast('Pilih klip video atau lapisan dahulu.');
                  }
                }}
                onReplayAll={() => {
                  const startSec = selectedLayer
                    ? selectedLayer.startTime
                    : selectedBaseClip
                    ? selectedBaseClip.startTime
                    : 0;
                  setIsAnimasiModalOpen(false);
                  setPlayhead(startSec);
                  playheadRef.current = startSec;
                  renderCanvasFrame(startSec, true);
                  setIsPlaying(true);
                  isPlayingRef.current = true;
                  showToast('Memainkan pratonton animasi.');
                }}
                totalSlidesCount={layers.length + sortedActiveBaseClips.length}
              />
            </div>
          </div>
        </div>
      )}

      {/* DIALOG BOX PENGESAHAN PADAM ("Sahkan tindakan padam" dengan button "Ya" dan "Batal") */}
      {pendingDeleteConfirm !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="layar-delete-confirm-title"
          onClick={() => setPendingDeleteConfirm(null)}
          className="fixed inset-0 z-[80] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#F8FAFC] text-[#1E293B] border-2 border-[#CBD5E1] rounded-2xl p-5 space-y-4 shadow-2xl text-center"
          >
            <div className="w-11 h-11 mx-auto rounded-full bg-red-100 border border-red-300 text-red-600 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <h3
                id="layar-delete-confirm-title"
                className="text-base font-extrabold text-[#1E293B] tracking-tight"
              >
                Sahkan tindakan padam
              </h3>
              <p className="text-xs text-[#475569]">
                Adakah anda pasti mahu memadam{' '}
                <strong className="text-[#0F172A]">{pendingDeleteConfirm.targetLabel}</strong>?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const action = pendingDeleteConfirm.onConfirm;
                  setPendingDeleteConfirm(null);
                  action();
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                Ya
              </button>
              <button
                type="button"
                onClick={() => setPendingDeleteConfirm(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#E2E8F0] border border-[#CBD5E1] text-[#334155] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Hidden File Pickers for Hijau (Green Screen) Image & Movie Background Layers */}
      <input
        ref={hijauImageInputRef}
        type="file"
        accept={ACCEPT_IMAGE_FILES}
        className="hidden"
        onChange={handleHijauImageFileChange}
      />
      <input
        ref={hijauMovieInputRef}
        type="file"
        accept={ACCEPT_LAYAR_VIDEO_FILES}
        className="hidden"
        onChange={handleHijauMovieFileChange}
      />

      {/* Studio Cut Out (Potong Imej / Latar Belakang) untuk Layar */}
      <PejabatCutOutModal
        isOpen={Boolean(layarCutOutState)}
        sourceDataUrl={layarCutOutState?.sourceDataUrl || ''}
        targetLabel={layarCutOutState?.targetLabel}
        initialMaskDataUrl={layarCutOutState?.initialMaskDataUrl}
        themeVariant="layar"
        onCancel={() => setLayarCutOutState(null)}
        onApply={handleApplyLayarCutOut}
      />

      {/* Studio Potong (Crop 3x3 & Nisbah Aspek) untuk Layar */}
      <PejabatCropModal
        isOpen={Boolean(layarCropState)}
        sourceDataUrl={layarCropState?.sourceDataUrl || ''}
        targetLabel={layarCropState?.targetLabel}
        initialNormalizedCrop={layarCropState?.initialCrop}
        themeVariant="layar"
        onCancel={() => setLayarCropState(null)}
        onApply={handleApplyLayarCrop}
      />

      {/* Modal Resize (Ubah Saiz: SIZE & RATIO) untuk Layar */}
      <PejabatResizeModal
        isOpen={Boolean(layarResizeState)}
        currentWidth={layarResizeState?.width || 1280}
        currentHeight={layarResizeState?.height || 720}
        targetDescription={layarResizeState?.targetLabel}
        themeVariant="layar"
        onCancel={() => setLayarResizeState(null)}
        onApply={handleApplyLayarResize}
      />

      {/* Modal Tanda (Tandatangan & Pautan Interaktif dari Lukis) */}
      <TandaStudioModals
        isMenuOpen={isTandaMenuOpen}
        onCloseMenu={() => setIsTandaMenuOpen(false)}
        onInsertSignature={(dataUrl) => {
          addLayerToSlot('Tandatangan', dataUrl, {
            kind: 'sticker',
            mediaType: 'image',
            scale: 0.45,
          });
        }}
        onInsertHyperlink={(payload) => {
          addLayerToSlot(
            payload.label || TANDA_LINK_META[payload.linkType].label,
            payload.dataUrl,
            {
              kind: 'sticker',
              mediaType: 'image',
              scale: 0.48,
            }
          );
        }}
      />
      {/* Modal Tetapan Resolusi Eksport (Tab Video & GIF) */}
      <LayarResolusiModal
        isOpen={isResolusiModalOpen}
        onClose={() => setIsResolusiModalOpen(false)}
        settings={exportSettings}
        onSaveSettings={(next) => {
          setExportSettings(next);
          if (next.activeTab === 'video') {
            showToast(
              `Tetapan eksport disimpan: ${next.videoResolution} · ${next.videoFps} FPS · ${next.videoBitrateMbps} Mbps`
            );
          } else {
            showToast(
              `Tetapan GIF disimpan: ${next.gifResolution} · ${next.gifFps} FPS`
            );
          }
        }}
        onExportGif={(next) => {
          setExportSettings(next);
          void handleExportWebM('gif', next);
        }}
        baseWidth={(ASPECT_RATIO_DIMENSIONS[aspectRatio] || { width: 1280, height: 720 }).width}
        baseHeight={(ASPECT_RATIO_DIMENSIONS[aspectRatio] || { width: 1280, height: 720 }).height}
        projectDurationSec={Math.max(0.5, totalProjectDuration)}
      />

      <DeviceFolderBrowserModal
        isOpen={isFolderBrowserOpen}
        onClose={() => setIsFolderBrowserOpen(false)}
        context="layarImport"
        title="Buka Folder Peranti (Layar)"
        subtitle="Pilih folder peranti untuk mengimport terus video, foto, audio atau slaid ke garis masa Layar, serta menyimpan hasil eksport."
        multiSelect={true}
        onSelectFiles={(files) => {
          if (files.length > 0) {
            void importDeviceFilesToVidTrack(files);
          }
        }}
        onFolderAccessGranted={(info) => {
          setConnectedFolderInfo(info);
          onDeviceFolderGranted?.();
          showToast(
            `Folder peranti "${info.folderName}" disambungkan (${info.fileCount ?? 0} fail).`
          );
        }}
      />
    </div>
  );
};
