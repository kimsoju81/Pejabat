import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Plus,
  Trash2,
  Save,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  CloudUpload,
  Palette,
  Phone,
  FileText,
  Smartphone,
  FileJson,
  Info,
  LayoutTemplate,
  Upload,
  Image as ImageIcon,
  EyeOff,
  Eye,
  VolumeX,
  Volume2,
  X,
} from 'lucide-react';
import {
  KadFontPairingId,
  KadFrameCategory,
  KadFrameLayout,
  KadFrameLayoutGroup,
  KadFrameStyle,
  KadJemputanData,
  KadOccasionPresetId,
  KadTemplateCategoryKey,
  KadTemplateId,
  SavedKadJemputanWork,
} from '../types/pejabat';
import {
  DEFAULT_KAD_ACCENT_COLOR,
  DEFAULT_KAD_BG_COLOR,
  DEFAULT_KAD_FONT_PAIRING,
  DEFAULT_KAD_FRAME_CATEGORY,
  DEFAULT_KAD_FRAME_LAYOUT,
  DEFAULT_KAD_FRAME_STYLE,
  DEFAULT_KAD_OCCASION_PRESET,
  DEFAULT_KAD_TEMPLATE_ID,
  KAD_CATEGORY_TABS,
  KAD_FONT_PAIRINGS,
  KAD_FRAME_CATEGORIES,
  KAD_FRAME_LAYOUT_GROUPS,
  KAD_OCCASION_PRESETS,
  KadFrameOption,
  KadTemplateDefinition,
  buildKadSlug,
  buildKadTemplateThumbnailSvg,
  compressKadImageFileToDataUrl,
  generateKadJemputanHtml,
  getFramesByCategory,
  getKadFrameCategoryOfStyle,
  getKadFrameLayoutGroupOfLayout,
  getKadOccasionPresetById,
  getKadTemplateById,
  getKadTemplatesByCategoryKey,
  getLayoutsByGroup,
  parseKadImportFile,
  publishKadToCloud,
} from '../utils/kadJemputanGenerator';
import { saveModuleIsolatedDraft } from '../utils/offlineStorage';
import { triggerReliableBlobDownload } from '../utils/fileOperations';

export interface KadJemputanModuleProps {
  activeWork: SavedKadJemputanWork;
  onSaveToLaci: (work: SavedKadJemputanWork) => void;
  onDraftChange?: (work: SavedKadJemputanWork) => void;
  onDirtyStateChange?: (isDirty: boolean) => void;
  onRegisterFlushSave?: (fn: (() => void) | null) => void;
  initialDeviceFiles?: File[] | null;
  onClearInitialDeviceFiles?: () => void;
}

type EditorTab = 'templat' | 'butiran' | 'kenalan' | 'media';
type TemplatSubTab = 'semua' | KadTemplateCategoryKey;
type ButiranSubTab = 'asas' | 'lokasi' | 'aturcara' | 'ucapan';
type KenalanSubTab = 'telefon' | 'peta';
type RekaSubTab =
  | 'warna'
  | 'gambar'
  | 'bingkai'
  | 'susunatur'
  | 'fon'
  | 'galeri'
  | 'muzik';

const HORIZONTAL_PILLS_CLASS =
  'flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

const ACCENT_SWATCHES = [
  '#8a7356',
  '#7c3aed',
  '#0f2942',
  '#d4af37',
  '#111827',
  '#ec4899',
  '#059669',
  '#2563eb',
  '#fbbf24',
];

const BG_SWATCHES = [
  '#faf7f2',
  '#ffffff',
  '#f1f5f9',
  '#062c22',
  '#f3e8ff',
  '#fef08a',
  '#fdf2f8',
  '#ecfdf5',
  '#0f172a',
];

function formatNowLabel(): string {
  return new Date().toLocaleString('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatMalayDateFromIso(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const dt = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString('ms-MY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const TemplateMiniPreview: React.FC<{ tpl: KadTemplateDefinition }> = ({ tpl }) => {
  const thumbSvg = useMemo(
    () => buildKadTemplateThumbnailSvg(tpl, `kad-ed-${tpl.id}`),
    [tpl]
  );

  return (
    <div
      className="relative w-full h-28 rounded-xl overflow-hidden bg-white border border-slate-100"
      dangerouslySetInnerHTML={{ __html: thumbSvg }}
    />
  );
};

const FrameOptionMiniPreview: React.FC<{
  frame: KadFrameOption;
  selected: boolean;
}> = ({ frame, selected }) => {
  if (frame.category === 'asas') {
    return (
      <span
        className={`w-9 h-10 block ${
          frame.id === 'none'
            ? 'border border-dashed border-slate-300 rounded-md'
            : frame.id === 'arch'
              ? 'border-2 border-current rounded-t-full rounded-b-md'
              : frame.id === 'circle'
                ? 'border-2 border-current rounded-full h-9'
                : frame.id === 'double'
                  ? 'border-2 border-current rounded-md ring-1 ring-inset ring-current/45'
                  : frame.id === 'bold-offset'
                    ? 'border-2 border-slate-900 rounded-md shadow-[2px_2px_0_#111]'
                    : 'border-2 border-current rounded-xl'
        }`}
      />
    );
  }

  const isPolaroid = frame.id === 'vintaj-polaroid';
  const isStamp = frame.id === 'vintaj-setem';
  const borderClass = isStamp
    ? 'border-2 border-dashed border-current rounded-xs'
    : isPolaroid
      ? 'border border-current border-b-[7px] rounded-[3px]'
      : frame.borderVariant === 'double'
        ? 'border border-current rounded-md ring-1 ring-inset ring-current/35'
        : frame.borderVariant === 'dotted'
          ? 'border border-dotted border-current rounded-md'
          : frame.borderVariant === 'dashed'
            ? 'border border-dashed border-current rounded-md'
            : 'border border-current/45 rounded-md';

  return (
    <span
      className={`relative w-11 h-11 block overflow-hidden ${
        selected ? 'bg-white' : 'bg-[#FAF8FF]'
      } ${borderClass}`}
    >
      {frame.cornerSvgInner && (
        <>
          <svg
            viewBox="0 0 100 100"
            className="absolute top-0 left-0 w-7 h-7 pointer-events-none"
            dangerouslySetInnerHTML={{ __html: frame.cornerSvgInner }}
          />
          <svg
            viewBox="0 0 100 100"
            className="absolute bottom-0 right-0 w-7 h-7 pointer-events-none -scale-100"
            dangerouslySetInnerHTML={{ __html: frame.cornerSvgInner }}
          />
        </>
      )}
    </span>
  );
};

const FrameLayoutMiniWireframe: React.FC<{ layoutId: KadFrameLayout }> = ({
  layoutId,
}) => {
  return (
    <span className="relative w-10 h-12 rounded-md bg-white border border-slate-200 block overflow-hidden">
      {layoutId === 'penuh-rapat' && (
        <span className="absolute inset-0 border-2 border-current rounded-md" />
      )}
      {layoutId === 'penuh-berjarak' && (
        <span className="absolute inset-1.5 border-2 border-current rounded-sm" />
      )}
      {layoutId === 'penuh-berlapis' && (
        <>
          <span className="absolute inset-0.5 border-2 border-current rounded-sm" />
          <span className="absolute inset-1.5 border border-current/70 rounded-[2px]" />
        </>
      )}
      {layoutId === 'sudut-bertentangan' && (
        <>
          <span className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-current" />
          <span className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-current" />
        </>
      )}
      {layoutId === 'sudut-empat' && (
        <>
          <span className="absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-current" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-current" />
          <span className="absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-current" />
          <span className="absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-current" />
        </>
      )}
      {layoutId === 'sudut-atas' && (
        <>
          <span className="absolute top-1 left-1 right-1 h-2.5 border-t-2 border-l-2 border-r-2 border-current rounded-t-xs" />
        </>
      )}
      {layoutId === 'medallion-bujur' && (
        <span className="absolute inset-1.5 border-2 border-current rounded-[50%/48%]" />
      )}
      {layoutId === 'medallion-bulat' && (
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 border-2 border-current rounded-full" />
      )}
      {layoutId === 'medallion-lengkung' && (
        <span className="absolute inset-1.5 border-2 border-current rounded-t-full rounded-b-xs" />
      )}
      {layoutId === 'asimetri-l' && (
        <span className="absolute inset-1.5 border-l-[3px] border-b-[3px] border-current rounded-bl-sm" />
      )}
      {layoutId === 'asimetri-kanan' && (
        <>
          <span className="absolute top-3 left-1.5 w-4 h-0.5 bg-current/45 rounded-full" />
          <span className="absolute top-5 left-1.5 w-5 h-0.5 bg-current/35 rounded-full" />
          <span className="absolute top-7 left-1.5 w-3.5 h-0.5 bg-current/35 rounded-full" />
          <span className="absolute top-1.5 bottom-1.5 right-1 w-1 bg-current rounded-full" />
        </>
      )}
      {layoutId === 'asimetri-diagonal' && (
        <>
          <span className="absolute top-1 right-1 w-3.5 h-3.5 border-t-2 border-r-2 border-current" />
          <span className="absolute bottom-1.5 left-1.5 h-5 w-1 bg-current rounded-full" />
        </>
      )}
    </span>
  );
};

export const KadJemputanModule: React.FC<KadJemputanModuleProps> = ({
  activeWork,
  onSaveToLaci,
  onDraftChange,
  onDirtyStateChange,
  onRegisterFlushSave,
  initialDeviceFiles = null,
  onClearInitialDeviceFiles,
}) => {
  const [workId, setWorkId] = useState<string>(activeWork.id);
  const [kadData, setKadData] = useState<KadJemputanData>(() => {
    const raw = activeWork.kadData;
    const tpl = getKadTemplateById(raw.templateId);
    const initialFrameStyle = raw.frameStyle || tpl.frameStyle || DEFAULT_KAD_FRAME_STYLE;
    const initialPresetId: KadOccasionPresetId =
      raw.occasionPreset || DEFAULT_KAD_OCCASION_PRESET;
    const initialPreset = getKadOccasionPresetById(initialPresetId);
    return {
      ...raw,
      templateId: tpl.id,
      layoutVariant: raw.layoutVariant || tpl.layoutVariant,
      borderStyle: raw.borderStyle || tpl.borderStyle,
      sectionStyle: raw.sectionStyle || tpl.sectionStyle,
      backgroundColor: raw.backgroundColor || tpl.backgroundColor || DEFAULT_KAD_BG_COLOR,
      frameCategory: raw.frameCategory || getKadFrameCategoryOfStyle(initialFrameStyle),
      frameStyle: initialFrameStyle,
      frameLayout: raw.frameLayout || DEFAULT_KAD_FRAME_LAYOUT,
      fontPairing: raw.fontPairing || tpl.fontPairing || DEFAULT_KAD_FONT_PAIRING,
      occasionPreset: initialPresetId,
      openingText: raw.openingText !== undefined ? raw.openingText : initialPreset.openingText,
      salutationText:
        raw.salutationText !== undefined ? raw.salutationText : initialPreset.salutationText,
      greetingText:
        raw.greetingText !== undefined ? raw.greetingText : initialPreset.greetingText,
      hideSecondaryDate: Boolean(raw.hideSecondaryDate),
      showWishes: raw.showWishes !== false,
      wishSectionTitle:
        raw.wishSectionTitle !== undefined
          ? raw.wishSectionTitle
          : initialPreset.wishSectionTitle,
      wishPromptText:
        raw.wishPromptText !== undefined
          ? raw.wishPromptText
          : initialPreset.wishPromptText,
      footerText:
        raw.footerText !== undefined
          ? raw.footerText
          : initialPreset.footerText,
      heroImageUrl: raw.heroImageUrl || '',
      hideHeroImage: Boolean(raw.hideHeroImage),
      noMusic: Boolean(raw.noMusic),
    };
  });
  const [activeTab, setActiveTab] = useState<EditorTab>('templat');
  const [templatSubTab, setTemplatSubTab] = useState<TemplatSubTab>('semua');
  const [butiranSubTab, setButiranSubTab] = useState<ButiranSubTab>('asas');
  const [kenalanSubTab, setKenalanSubTab] = useState<KenalanSubTab>('telefon');
  const [rekaSubTab, setRekaSubTab] = useState<RekaSubTab>('warna');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [mobilePreviewMetrics, setMobilePreviewMetrics] = useState<{
    scale: number;
    width: number;
    height: number;
  }>({ scale: 0.48, width: 390, height: 620 });
  const [toast, setToast] = useState<string | null>(null);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishedUrl, setPublishedUrl] = useState<string>(
    activeWork.publishedUrl || ''
  );
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [previewKey, setPreviewKey] = useState<number>(0);

  const toastTimerRef = useRef<number | null>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const isFirstRenderRef = useRef<boolean>(true);
  const editSeqRef = useRef<number>(0);
  const savedSeqRef = useRef<number>(0);
  const processedFilesRef = useRef<File[] | null>(null);
  const blobUrlPoolRef = useRef<string[]>([]);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);
  const galleryFileInputRefs = useRef<Array<HTMLInputElement | null>>([null, null, null]);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const onSaveToLaciRef = useRef(onSaveToLaci);
  onSaveToLaciRef.current = onSaveToLaci;
  const onDraftChangeRef = useRef(onDraftChange);
  onDraftChangeRef.current = onDraftChange;
  const onDirtyStateChangeRef = useRef(onDirtyStateChange);
  onDirtyStateChangeRef.current = onDirtyStateChange;

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncDesktop = () => setIsDesktop(mq.matches);
    syncDesktop();
    if (mq.addEventListener) {
      mq.addEventListener('change', syncDesktop);
      return () => mq.removeEventListener('change', syncDesktop);
    }
    mq.addListener(syncDesktop);
    return () => mq.removeListener(syncDesktop);
  }, []);

  // Compute crisp proportional scale for the sticky mobile Live Preview box
  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el || isDesktop) return;
    const LOGICAL_W = 390;
    const LOGICAL_H = 620;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const scale = Math.min(1, rect.width / LOGICAL_W, rect.height / LOGICAL_H);
      setMobilePreviewMetrics({
        scale: Math.max(0.32, scale),
        width: LOGICAL_W,
        height: LOGICAL_H,
      });
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isDesktop]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      blobUrlPoolRef.current.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      });
    };
  }, []);

  // Re-import .html or .json file passed from Launch Modal "Buka Fail Peranti"
  useEffect(() => {
    if (!initialDeviceFiles || initialDeviceFiles.length === 0) return;
    if (processedFilesRef.current === initialDeviceFiles) return;
    processedFilesRef.current = initialDeviceFiles;
    const file = initialDeviceFiles[0];
    onClearInitialDeviceFiles?.();
    void (async () => {
      try {
        const imported = await parseKadImportFile(file);
        setKadData(imported);
        setPreviewKey((k) => k + 1);
        showToast(`Fail "${file.name}" berjaya dimuatkan untuk disunting.`);
      } catch (err) {
        showToast(
          err instanceof Error && err.message
            ? err.message
            : 'Gagal membaca fail Kad.'
        );
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDeviceFiles]);

  const buildLatestWork = (): SavedKadJemputanWork => {
    const slug = buildKadSlug(kadData.shortCoupleName);
    return {
      id: workId || `kad-${Date.now()}`,
      type: 'kad',
      title: `${kadData.title || 'Kad'} · ${kadData.shortCoupleName || 'Acara'}`,
      fileFormat: 'html',
      updatedAt: formatNowLabel(),
      kadData: { ...kadData, slug },
      ...(publishedUrl ? { publishedUrl } : {}),
    };
  };

  const latestWorkBuilderRef = useRef(buildLatestWork);
  latestWorkBuilderRef.current = buildLatestWork;

  const commitSaveToLaciNow = (): SavedKadJemputanWork => {
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    const updatedWork = latestWorkBuilderRef.current();
    savedSeqRef.current = editSeqRef.current;
    onSaveToLaciRef.current(updatedWork);
    void saveModuleIsolatedDraft('kad', updatedWork);
    onDraftChangeRef.current?.(updatedWork);
    onDirtyStateChangeRef.current?.(false);
    return updatedWork;
  };

  // Expose synchronous flush-save trigger for parent exit guard
  useEffect(() => {
    if (!onRegisterFlushSave) return;
    onRegisterFlushSave(() => {
      commitSaveToLaciNow();
    });
    return () => {
      onRegisterFlushSave(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onRegisterFlushSave]);

  // Cleanup timers and warn on tab close if edits haven't auto-saved yet
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (editSeqRef.current > savedSeqRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, []);

  // Auto-save every edited draft directly to Laci after a brief debounce
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    editSeqRef.current += 1;
    const targetSeq = editSeqRef.current;
    onDirtyStateChangeRef.current?.(true);

    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = window.setTimeout(() => {
      autoSaveTimerRef.current = null;
      const updatedWork = latestWorkBuilderRef.current();
      onSaveToLaciRef.current(updatedWork);
      void saveModuleIsolatedDraft('kad', updatedWork);
      onDraftChangeRef.current?.(updatedWork);
      if (editSeqRef.current === targetSeq) {
        savedSeqRef.current = targetSeq;
        onDirtyStateChangeRef.current?.(false);
      }
    }, 1000);

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [kadData, workId, publishedUrl]);

  const previewHtml = useMemo(
    () => generateKadJemputanHtml(kadData),
    [kadData]
  );

  const coupleSlug = useMemo(
    () => buildKadSlug(kadData.shortCoupleName),
    [kadData.shortCoupleName]
  );

  const updateField = <K extends keyof KadJemputanData>(
    key: K,
    value: KadJemputanData[K]
  ) => {
    setKadData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectTemplate = (templateId: KadTemplateId) => {
    const tpl = getKadTemplateById(templateId);
    const d = tpl.defaults;
    setKadData((prev) => ({
      ...prev,
      templateId: tpl.id,
      layoutVariant: tpl.layoutVariant,
      borderStyle: tpl.borderStyle,
      sectionStyle: tpl.sectionStyle,
      accentColor: tpl.accentColor,
      backgroundColor: tpl.backgroundColor,
      frameCategory: getKadFrameCategoryOfStyle(tpl.frameStyle),
      frameStyle: tpl.frameStyle,
      fontPairing: tpl.fontPairing,
      title: d.eventTitle,
      shortCoupleName: d.shortCoupleName,
      parentsNames: d.parentsNames,
      groomFullName: d.groomFullName,
      brideFullName: d.brideFullName,
      occasionPreset: d.occasionPreset,
      openingText: d.openingText,
      salutationText: d.salutationText,
      greetingText: d.greetingText,
      hijriDate: d.hijriDate,
      hideSecondaryDate: !d.hijriDate,
      eventTime: d.eventTime,
      venueName: d.venueName,
      venueAddress: d.venueAddress,
      schedule: d.schedule.map((item, idx) => ({
        ...item,
        id: `sch-${tpl.id}-${idx + 1}`,
      })),
      wishSectionTitle: d.wishSectionTitle,
      wishPromptText: d.wishPromptText,
      footerText: d.footerText,
      wishes: d.wishes.map((w, idx) => ({
        ...w,
        id: `w-${tpl.id}-${idx + 1}`,
      })),
      slug: buildKadSlug(d.shortCoupleName),
    }));
    setPreviewKey((k) => k + 1);
    showToast(`Templat "${tpl.name}" diterapkan.`);
  };

  const handleChangeFrameCategory = (nextCategory: KadFrameCategory) => {
    const list = getFramesByCategory(nextCategory);
    setKadData((prev) => {
      const stillInCategory = list.some((f) => f.id === prev.frameStyle);
      return {
        ...prev,
        frameCategory: nextCategory,
        frameStyle: stillInCategory ? prev.frameStyle : list[0]?.id || DEFAULT_KAD_FRAME_STYLE,
      };
    });
  };

  const handleChangeFrameLayoutGroup = (nextGroup: KadFrameLayoutGroup) => {
    const list = getLayoutsByGroup(nextGroup);
    setKadData((prev) => {
      const stillInGroup = list.some((l) => l.id === prev.frameLayout);
      return {
        ...prev,
        frameLayout: stillInGroup ? prev.frameLayout : list[0]?.id || DEFAULT_KAD_FRAME_LAYOUT,
      };
    });
  };

  const handleEventDateChange = (isoDate: string) => {
    const formatted = formatMalayDateFromIso(isoDate);
    setKadData((prev) => ({
      ...prev,
      eventDate: isoDate,
      eventDateDisplay: formatted || prev.eventDateDisplay,
    }));
  };

  const handleSelectOccasionPreset = (presetId: KadOccasionPresetId) => {
    const preset = getKadOccasionPresetById(presetId);
    setKadData((prev) => {
      if (presetId === 'tersuai') {
        return {
          ...prev,
          occasionPreset: 'tersuai',
        };
      }
      return {
        ...prev,
        occasionPreset: preset.id,
        openingText: preset.openingText,
        salutationText: preset.salutationText,
        greetingText: preset.greetingText,
        hijriDate: preset.clearSecondaryDate ? '' : prev.hijriDate,
        hideSecondaryDate: preset.clearSecondaryDate
          ? false
          : prev.hideSecondaryDate,
        wishSectionTitle: preset.wishSectionTitle,
        wishPromptText: preset.wishPromptText,
        footerText: preset.footerText,
        wishes: preset.defaultWishes.map((w, idx) => ({
          ...w,
          id: `w-${preset.id}-${idx + 1}`,
        })),
      };
    });
    showToast(`Jenis sambutan "${preset.label}" diterapkan.`);
  };

  // Hero photo upload
  const handleHeroImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressKadImageFileToDataUrl(file);
      setKadData((prev) => ({
        ...prev,
        heroImageUrl: dataUrl,
        hideHeroImage: false,
      }));
      showToast('Gambar muka depan dimuatkan.');
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : 'Gagal memuat naik gambar muka depan.'
      );
    }
  };

  // Gallery photo upload
  const handleGalleryImageUpload = async (
    index: 0 | 1 | 2,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressKadImageFileToDataUrl(file);
      handleUpdateGalleryUrl(index, dataUrl);
      showToast(`Gambar galeri ${index + 1} dimuatkan.`);
    } catch (err) {
      showToast(
        err instanceof Error && err.message
          ? err.message
          : `Gagal memuat naik gambar galeri ${index + 1}.`
      );
    }
  };

  // Schedule CRUD
  const handleAddScheduleRow = () => {
    setKadData((prev) => ({
      ...prev,
      schedule: [
        ...prev.schedule,
        { id: `sch-${Date.now()}`, time: '2:00 Petang', activity: 'Acara Baharu' },
      ],
    }));
  };

  const handleUpdateScheduleRow = (
    id: string,
    patch: { time?: string; activity?: string }
  ) => {
    setKadData((prev) => ({
      ...prev,
      schedule: prev.schedule.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
  };

  const handleDeleteScheduleRow = (id: string) => {
    setKadData((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((row) => row.id !== id),
    }));
  };

  // Sample wishes CRUD
  const handleAddWishRow = () => {
    setKadData((prev) => ({
      ...prev,
      wishes: [
        ...prev.wishes,
        {
          id: `w-${Date.now()}`,
          sender: '',
          message: '',
          createdAt: 'Baru sahaja',
        },
      ],
    }));
  };

  const handleUpdateWishRow = (
    id: string,
    patch: { sender?: string; message?: string; createdAt?: string }
  ) => {
    setKadData((prev) => ({
      ...prev,
      wishes: prev.wishes.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
  };

  const handleDeleteWishRow = (id: string) => {
    setKadData((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((row) => row.id !== id),
    }));
  };

  // Contacts CRUD
  const handleAddContactRow = () => {
    setKadData((prev) => ({
      ...prev,
      contacts: [
        ...prev.contacts,
        { id: `ct-${Date.now()}`, name: '', role: 'Penganjur', phone: '' },
      ],
    }));
  };

  const handleUpdateContactRow = (
    id: string,
    patch: { name?: string; role?: string; phone?: string }
  ) => {
    setKadData((prev) => ({
      ...prev,
      contacts: prev.contacts.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    }));
  };

  const handleDeleteContactRow = (id: string) => {
    setKadData((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((row) => row.id !== id),
    }));
  };

  // Gallery URL slots
  const handleUpdateGalleryUrl = (index: 0 | 1 | 2, value: string) => {
    setKadData((prev) => {
      const next: [string, string, string] = [
        prev.galleryUrls[0] || '',
        prev.galleryUrls[1] || '',
        prev.galleryUrls[2] || '',
      ];
      next[index] = value;
      return { ...prev, galleryUrls: next };
    });
  };

  // Primary Action 1: Download single self-contained HTML5 file
  const handleDownloadHtml = () => {
    const html = generateKadJemputanHtml(kadData);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const fileName = `kad-${coupleSlug}.html`;
    triggerReliableBlobDownload(blob, fileName, 15000);
    showToast(`Kad dimuat turun sebagai ${fileName}`);
  };

  // Primary Action 2: Open interactive card in new browser tab using Blob URL
  const handleOpenInNewTab = () => {
    const html = generateKadJemputanHtml(kadData);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    blobUrlPoolRef.current.push(url);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      try {
        document.body.removeChild(a);
      } catch {
        // ignore
      }
    }, 300);
    showToast('Kad interaktif dibuka di tab baharu.');
  };

  // Save draft to Laci immediately
  const handleSaveToLaci = () => {
    const savedWork = commitSaveToLaciNow();
    setWorkId(savedWork.id);
    showToast(`"${savedWork.title}" disimpan ke Laci.`);
  };

  // Optional JSON backup download
  const handleDownloadJsonBackup = () => {
    const payload = {
      format: 'pejabat-kad-v2',
      exportedAt: new Date().toISOString(),
      kadData: { ...kadData, slug: coupleSlug },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const fileName = `sandaran-kad-${coupleSlug}.json`;
    triggerReliableBlobDownload(blob, fileName, 15000);
    showToast(`Sandaran JSON dimuat turun: ${fileName}`);
  };

  // Alternative Action: Cloud URL stub
  const handlePublishStub = async () => {
    setIsPublishing(true);
    try {
      const result = await publishKadToCloud(kadData);
      setPublishedUrl(result.url);
      showToast('Pautan pratonton dijana (mod setempat / stub).');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopyPublishedUrl = async () => {
    if (!publishedUrl) return;
    try {
      await navigator.clipboard.writeText(publishedUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
      showToast('Pautan disalin ke papan keratan.');
    } catch {
      showToast('Tidak dapat menyalin secara automatik. Sila salin manual.');
    }
  };

  const activeTemplateId = kadData.templateId || DEFAULT_KAD_TEMPLATE_ID;
  const activeBgColor = kadData.backgroundColor || DEFAULT_KAD_BG_COLOR;
  const activeFrameStyle: KadFrameStyle = kadData.frameStyle || DEFAULT_KAD_FRAME_STYLE;
  const activeFrameCategory: KadFrameCategory =
    kadData.frameCategory || DEFAULT_KAD_FRAME_CATEGORY;
  const activeFrameLayout: KadFrameLayout =
    kadData.frameLayout || DEFAULT_KAD_FRAME_LAYOUT;
  const activeLayoutGroup: KadFrameLayoutGroup =
    getKadFrameLayoutGroupOfLayout(activeFrameLayout);
  const visibleFrames = getFramesByCategory(activeFrameCategory);
  const visibleLayouts = getLayoutsByGroup(activeLayoutGroup);
  const activeLayoutGroupMeta =
    KAD_FRAME_LAYOUT_GROUPS.find((g) => g.id === activeLayoutGroup) ||
    KAD_FRAME_LAYOUT_GROUPS[0];
  const activeFontPairing: KadFontPairingId =
    kadData.fontPairing || DEFAULT_KAD_FONT_PAIRING;
  const isHeroDataUrl = (kadData.heroImageUrl || '').startsWith('data:image/');

  const filteredTemplates = useMemo(
    () => getKadTemplatesByCategoryKey(templatSubTab),
    [templatSubTab]
  );

  return (
    <div className="w-full max-w-7xl mx-auto space-y-3 lg:space-y-4 pb-20 lg:pb-0">
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-2xl bg-[#1E1B4B] text-white text-xs sm:text-sm font-bold shadow-xl border border-white/15 max-w-[92vw] text-center"
        >
          {toast}
        </div>
      )}

      {/* Responsive Split-View: Mobile Sticky Top Preview + Compact Controls | Desktop 2-Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 items-start">
        {/* LEFT COLUMN (Desktop) / BOTTOM PANEL (Mobile): 4-Tab Editor */}
        <div className="order-2 lg:order-1 lg:col-span-6 xl:col-span-6 space-y-3 lg:space-y-4">
          {/* Desktop Primary Action Card */}
          <div className="hidden lg:block bg-white rounded-3xl border border-purple-200/80 shadow-[0_8px_28px_rgba(124,58,237,0.08)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-[#1E293B]">Kad</h2>
                <p className="text-xs text-slate-500 font-medium">
                  Fail HTML5 tunggal interaktif · sedia dikongsi melalui WhatsApp &amp; web
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSaveToLaci}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Laci</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  title="Muat turun sandaran JSON untuk sunting semula"
                  className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>.json</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.99] text-white font-extrabold text-sm shadow-[0_8px_20px_rgba(124,58,237,0.28)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Muat Turun Kad (.html)</span>
              </button>

              <button
                type="button"
                onClick={handleOpenInNewTab}
                className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F5F3FF] hover:bg-[#EDE9FE] active:scale-[0.99] text-[#6D28D9] border-2 border-[#C4B5FD] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Buka di Tab Baharu</span>
              </button>
            </div>
          </div>

          {/* 4-Tab Compact Editor Panel */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.06)] overflow-hidden">
            {/* Main 4-Tab Bar: [ Templat ] [ Butiran ] [ Kenalan ] [ Reka ] */}
            <div
              role="tablist"
              aria-label="Tab Suntingan Kad"
              className="grid grid-cols-4 bg-[#F8F6FF] border-b border-purple-100 p-1.5 gap-1"
            >
              {(
                [
                  { id: 'templat', label: 'Templat', icon: LayoutTemplate },
                  { id: 'butiran', label: 'Butiran', icon: FileText },
                  { id: 'kenalan', label: 'Kenalan', icon: Phone },
                  { id: 'media', label: 'Reka', icon: Palette },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[42px] px-1.5 sm:px-2.5 py-1.5 rounded-2xl text-[11px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#7C3AED] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-purple-100/70 hover:text-[#6D28D9]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="leading-none whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents (compact single-tool views) */}
            <div className="p-3.5 sm:p-5 space-y-3">
              {/* TAB 1: TEMPLAT with horizontal sub-tab filter pills */}
              {activeTab === 'templat' && (
                <div className="space-y-3">
                  <div
                    role="tablist"
                    aria-label="Tapis Kategori Templat"
                    className={HORIZONTAL_PILLS_CLASS}
                  >
                    {KAD_CATEGORY_TABS.map((sub) => {
                      const active = templatSubTab === sub.id;
                      const count = getKadTemplatesByCategoryKey(sub.id).length;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setTemplatSubTab(sub.id)}
                          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
                              : 'bg-[#F8F6FF] text-slate-600 border-purple-100 hover:border-purple-300 hover:text-[#6D28D9]'
                          }`}
                        >
                          {sub.label} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {filteredTemplates.map((tpl) => {
                      const selected = activeTemplateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectTemplate(tpl.id)}
                          className={`group relative text-left p-1.5 rounded-2xl border-2 transition-all cursor-pointer bg-white ${
                            selected
                              ? 'border-[#7C3AED] ring-2 ring-purple-200 shadow-[0_6px_18px_rgba(124,58,237,0.16)]'
                              : 'border-slate-200/90 hover:border-purple-300 hover:shadow-sm'
                          }`}
                        >
                          {selected && (
                            <span
                              aria-label="Dipilih"
                              className="absolute top-2.5 right-2.5 z-20 w-5 h-5 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shadow-sm"
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                          <TemplateMiniPreview tpl={tpl} />
                          <div className="mt-1.5 px-0.5 space-y-0.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11.5px] font-extrabold text-slate-800 truncate">
                                {tpl.name}
                              </span>
                              <span className="flex items-center gap-0.5 shrink-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-slate-300/70"
                                  style={{ backgroundColor: tpl.backgroundColor }}
                                />
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-white shadow-xs"
                                  style={{ backgroundColor: tpl.accentColor }}
                                />
                              </span>
                            </div>
                            <p className="text-[10px] font-medium text-slate-500 line-clamp-1">
                              {tpl.shortTag}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: BUTIRAN with horizontal sub-tabs [ Asas ] [ Lokasi ] [ Atur Cara ] [ Ucapan ] */}
              {activeTab === 'butiran' && (
                <div className="space-y-3">
                  <div
                    role="tablist"
                    aria-label="Sub-tab Butiran Majlis"
                    className={HORIZONTAL_PILLS_CLASS}
                  >
                    {(
                      [
                        { id: 'asas', label: 'Asas' },
                        { id: 'lokasi', label: 'Tarikh & Lokasi' },
                        { id: 'aturcara', label: 'Atur Cara' },
                        { id: 'ucapan', label: 'Ucapan' },
                      ] as const
                    ).map((sub) => {
                      const active = butiranSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setButiranSubTab(sub.id)}
                          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
                              : 'bg-[#F8F6FF] text-slate-600 border-purple-100 hover:border-purple-300 hover:text-[#6D28D9]'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>

                  {butiranSubTab === 'asas' && (
                    <div className="space-y-3">
                      <div className="p-3 rounded-2xl bg-[#F8F6FF] border border-purple-200/80 space-y-2.5">
                        <label className="block space-y-1">
                          <span className="text-xs font-extrabold text-[#6D28D9]">
                            Jenis Sambutan / Teks Pembuka
                          </span>
                          <select
                            value={kadData.occasionPreset || DEFAULT_KAD_OCCASION_PRESET}
                            onChange={(e) =>
                              handleSelectOccasionPreset(
                                e.target.value as KadOccasionPresetId
                              )
                            }
                            className="w-full h-10 px-3 rounded-xl border border-purple-200 bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm font-bold text-slate-800 cursor-pointer"
                          >
                            {KAD_OCCASION_PRESETS.map((preset) => (
                              <option key={preset.id} value={preset.id}>
                                {preset.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700">
                              Teks Pembuka (Kosong = disembunyikan)
                            </span>
                            {(kadData.openingText || '').length > 0 && (
                              <button
                                type="button"
                                onClick={() => updateField('openingText', '')}
                                className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>Kosongkan</span>
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={kadData.openingText ?? ''}
                            onChange={(e) => updateField('openingText', e.target.value)}
                            placeholder="Kosongkan untuk tiada teks pembuka"
                            className="w-full h-9 px-3 rounded-xl border border-purple-200/80 bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm font-medium text-slate-800"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700">
                              Salam
                            </span>
                            {(kadData.salutationText || '').length > 0 && (
                              <button
                                type="button"
                                onClick={() => updateField('salutationText', '')}
                                className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>Kosongkan</span>
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={kadData.salutationText ?? ''}
                            onChange={(e) => updateField('salutationText', e.target.value)}
                            placeholder="cth: Salam Sejahtera & Salam Hormat"
                            className="w-full h-9 px-3 rounded-xl border border-purple-200/80 bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm font-medium text-slate-800"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700">
                              Teks Jemputan
                            </span>
                            {(kadData.greetingText || '').length > 0 && (
                              <button
                                type="button"
                                onClick={() => updateField('greetingText', '')}
                                className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>Kosongkan</span>
                              </button>
                            )}
                          </div>
                          <textarea
                            rows={2}
                            value={kadData.greetingText ?? ''}
                            onChange={(e) => updateField('greetingText', e.target.value)}
                            placeholder="Tulis ayat jemputan anda atau kosongkan jika tidak diperlukan."
                            className="w-full p-2.5 rounded-xl border border-purple-200/80 bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-xs sm:text-sm font-medium text-slate-800 resize-y"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Tajuk Majlis
                          </span>
                          <input
                            type="text"
                            value={kadData.title}
                            onChange={(e) => updateField('title', e.target.value)}
                            placeholder="cth: Hari Jadi / Rumah Terbuka / Walimatulurus"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Nama Utama / Yang Diraikan
                          </span>
                          <input
                            type="text"
                            value={kadData.shortCoupleName}
                            onChange={(e) =>
                              updateField('shortCoupleName', e.target.value)
                            }
                            placeholder="cth: Rayyan ke-5 / Aisyah & Daniel"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-700">
                          Teks Pengenalan / Tuan Rumah
                        </span>
                        <textarea
                          rows={2}
                          value={kadData.parentsNames}
                          onChange={(e) =>
                            updateField('parentsNames', e.target.value)
                          }
                          placeholder="cth: En. Ahmad & Pn. Aminah / Jabatan Pemasaran"
                          className="w-full p-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800 resize-y"
                        />
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Nama 1 (Pilihan)
                          </span>
                          <input
                            type="text"
                            value={kadData.groomFullName}
                            onChange={(e) =>
                              updateField('groomFullName', e.target.value)
                            }
                            placeholder="Nama penuh yang diraikan / penganjur"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Nama 2 (Pilihan)
                          </span>
                          <input
                            type="text"
                            value={kadData.brideFullName}
                            onChange={(e) =>
                              updateField('brideFullName', e.target.value)
                            }
                            placeholder="Kosongkan jika seorang / acara tunggal"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {butiranSubTab === 'lokasi' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Tarikh Majlis
                          </span>
                          <input
                            type="date"
                            value={kadData.eventDate}
                            onChange={(e) => handleEventDateChange(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-700 leading-tight">
                              Tarikh Tambahan / Catatan Kalendar (Pilihan)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateField(
                                  'hideSecondaryDate',
                                  !kadData.hideSecondaryDate
                                )
                              }
                              aria-pressed={Boolean(kadData.hideSecondaryDate)}
                              className={`shrink-0 px-2 py-0.5 rounded-lg text-[10.5px] font-bold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                kadData.hideSecondaryDate
                                  ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-purple-300 hover:text-[#6D28D9]'
                              }`}
                            >
                              {kadData.hideSecondaryDate ? (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>Tunjuk</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>Sembunyikan</span>
                                </>
                              )}
                            </button>
                          </div>
                          <input
                            type="text"
                            value={kadData.hijriDate}
                            disabled={Boolean(kadData.hideSecondaryDate)}
                            onChange={(e) => updateField('hijriDate', e.target.value)}
                            placeholder="cth: 10 Muharram 1448H / 15 Tahun Baru Cina"
                            className={`w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800 ${
                              kadData.hideSecondaryDate
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Teks Paparan Tarikh
                          </span>
                          <input
                            type="text"
                            value={kadData.eventDateDisplay}
                            onChange={(e) =>
                              updateField('eventDateDisplay', e.target.value)
                            }
                            placeholder="Sabtu, 25 Julai 2026"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Masa Majlis
                          </span>
                          <input
                            type="text"
                            value={kadData.eventTime}
                            onChange={(e) => updateField('eventTime', e.target.value)}
                            placeholder="11:00 Pagi – 4:00 Petang"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-700">
                          Nama Lokasi / Dewan
                        </span>
                        <input
                          type="text"
                          value={kadData.venueName}
                          onChange={(e) => updateField('venueName', e.target.value)}
                          placeholder="Dewan Seri Melati, Putrajaya"
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-700">
                          Alamat Penuh Lokasi
                        </span>
                        <textarea
                          rows={2}
                          value={kadData.venueAddress}
                          onChange={(e) =>
                            updateField('venueAddress', e.target.value)
                          }
                          className="w-full p-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800 resize-y"
                        />
                      </label>
                    </div>
                  )}

                  {butiranSubTab === 'aturcara' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                          Atur Cara Majlis
                        </span>
                        <button
                          type="button"
                          onClick={handleAddScheduleRow}
                          className="min-h-[32px] px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah Baris</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {kadData.schedule.map((row) => (
                          <div
                            key={row.id}
                            className="grid grid-cols-12 gap-2 items-center"
                          >
                            <input
                              type="text"
                              value={row.time}
                              onChange={(e) =>
                                handleUpdateScheduleRow(row.id, {
                                  time: e.target.value,
                                })
                              }
                              placeholder="Masa"
                              className="col-span-4 h-9 px-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] outline-none text-xs font-semibold text-slate-800"
                            />
                            <input
                              type="text"
                              value={row.activity}
                              onChange={(e) =>
                                handleUpdateScheduleRow(row.id, {
                                  activity: e.target.value,
                                })
                              }
                              placeholder="Aktiviti"
                              className="col-span-7 h-9 px-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] outline-none text-xs font-medium text-slate-800"
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteScheduleRow(row.id)}
                              aria-label="Padam baris atur cara"
                              className="col-span-1 h-9 flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {butiranSubTab === 'ucapan' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F8F6FF] border border-purple-200/80">
                        <div>
                          <div className="text-xs font-extrabold text-[#6D28D9]">
                            Papar Ruangan Ucapan
                          </div>
                          <p className="text-[11px] font-medium text-slate-500">
                            Matikan jika acara rasmi/korporat tidak memerlukan buku ucapan.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={kadData.showWishes !== false}
                          onClick={() =>
                            updateField('showWishes', kadData.showWishes === false)
                          }
                          className={`relative shrink-0 w-12 h-6 rounded-full transition-colors cursor-pointer ${
                            kadData.showWishes !== false
                              ? 'bg-[#7C3AED]'
                              : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                              kadData.showWishes !== false
                                ? 'translate-x-6'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        <label
                          className={`block space-y-1 ${
                            kadData.showWishes === false ? 'opacity-50' : ''
                          }`}
                        >
                          <span className="text-xs font-bold text-slate-700">
                            Tajuk Seksyen Ucapan
                          </span>
                          <input
                            type="text"
                            disabled={kadData.showWishes === false}
                            value={kadData.wishSectionTitle ?? ''}
                            onChange={(e) =>
                              updateField('wishSectionTitle', e.target.value)
                            }
                            placeholder="cth: UCAPAN & PESANAN"
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800 disabled:bg-slate-100"
                          />
                        </label>

                        <label
                          className={`block space-y-1 ${
                            kadData.showWishes === false ? 'opacity-50' : ''
                          }`}
                        >
                          <span className="text-xs font-bold text-slate-700">
                            Teks Penerangan Ucapan
                          </span>
                          <input
                            type="text"
                            disabled={kadData.showWishes === false}
                            value={kadData.wishPromptText ?? ''}
                            onChange={(e) =>
                              updateField('wishPromptText', e.target.value)
                            }
                            placeholder="cth: Sampaikan ucapan dan pesanan anda buat kami."
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800 disabled:bg-slate-100"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-bold text-slate-700">
                            Ayat Penutup (Footer)
                          </span>
                          <textarea
                            rows={2}
                            value={kadData.footerText ?? ''}
                            onChange={(e) =>
                              updateField('footerText', e.target.value)
                            }
                            placeholder="cth: Kehadiran anda amat kami hargai. Terima kasih!"
                            className="w-full p-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800 resize-y"
                          />
                        </label>
                      </div>

                      {kadData.showWishes !== false && (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                              Contoh Ucapan Awal ({kadData.wishes.length})
                            </span>
                            <button
                              type="button"
                              onClick={handleAddWishRow}
                              className="min-h-[30px] px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Tambah</span>
                            </button>
                          </div>

                          {kadData.wishes.length === 0 ? (
                            <p className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3 text-center">
                              Tiada contoh ucapan awal. Tetamu boleh menambah ucapan sendiri nanti.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {kadData.wishes.map((w, idx) => (
                                <div
                                  key={w.id}
                                  className="p-2.5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-1.5"
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={w.sender}
                                      onChange={(e) =>
                                        handleUpdateWishRow(w.id, {
                                          sender: e.target.value,
                                        })
                                      }
                                      placeholder={`Nama pengirim ${idx + 1}`}
                                      className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white focus:border-[#7C3AED] outline-none text-xs font-bold text-slate-800"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteWishRow(w.id)}
                                      aria-label="Padam contoh ucapan"
                                      className="w-8 h-8 flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={w.message}
                                    onChange={(e) =>
                                      handleUpdateWishRow(w.id, {
                                        message: e.target.value,
                                      })
                                    }
                                    placeholder="Tulis isi contoh ucapan..."
                                    className="w-full p-2 rounded-lg border border-slate-200 bg-white focus:border-[#7C3AED] outline-none text-xs font-medium text-slate-700 resize-y"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: KENALAN with horizontal sub-tabs [ Telefon ] [ Peta ] */}
              {activeTab === 'kenalan' && (
                <div className="space-y-3">
                  <div
                    role="tablist"
                    aria-label="Sub-tab Kenalan & Peta"
                    className={HORIZONTAL_PILLS_CLASS}
                  >
                    {(
                      [
                        { id: 'telefon', label: 'Telefon' },
                        { id: 'peta', label: 'Peta & Waze' },
                      ] as const
                    ).map((sub) => {
                      const active = kenalanSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setKenalanSubTab(sub.id)}
                          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
                              : 'bg-[#F8F6FF] text-slate-600 border-purple-100 hover:border-purple-300 hover:text-[#6D28D9]'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>

                  {kenalanSubTab === 'telefon' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                          Nombor Telefon Untuk Dihubungi
                        </span>
                        <button
                          type="button"
                          onClick={handleAddContactRow}
                          className="min-h-[32px] px-2.5 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {kadData.contacts.map((ct) => (
                          <div
                            key={ct.id}
                            className="p-2.5 rounded-2xl bg-[#FAF8FF] border border-purple-100 space-y-2"
                          >
                            <div className="grid grid-cols-12 gap-2 items-center">
                              <input
                                type="text"
                                value={ct.name}
                                onChange={(e) =>
                                  handleUpdateContactRow(ct.id, {
                                    name: e.target.value,
                                  })
                                }
                                placeholder="Nama (cth: En. Ahmad)"
                                className="col-span-6 h-9 px-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#7C3AED] outline-none text-xs font-semibold text-slate-800"
                              />
                              <input
                                type="text"
                                value={ct.role}
                                onChange={(e) =>
                                  handleUpdateContactRow(ct.id, {
                                    role: e.target.value,
                                  })
                                }
                                placeholder="Peranan"
                                className="col-span-5 h-9 px-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#7C3AED] outline-none text-xs font-medium text-slate-800"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteContactRow(ct.id)}
                                aria-label="Padam kenalan"
                                className="col-span-1 h-9 flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <input
                              type="tel"
                              value={ct.phone}
                              onChange={(e) =>
                                handleUpdateContactRow(ct.id, {
                                  phone: e.target.value,
                                })
                              }
                              placeholder="No. Telefon / WhatsApp (cth: 60123456789)"
                              className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-white focus:border-[#7C3AED] outline-none text-xs font-medium text-slate-800"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {kenalanSubTab === 'peta' && (
                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-700">
                          Pautan Google Maps
                        </span>
                        <input
                          type="url"
                          value={kadData.googleMapsUrl}
                          onChange={(e) =>
                            updateField('googleMapsUrl', e.target.value)
                          }
                          placeholder="https://maps.google.com/?q=..."
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-bold text-slate-700">
                          Pautan Waze
                        </span>
                        <input
                          type="url"
                          value={kadData.wazeUrl}
                          onChange={(e) => updateField('wazeUrl', e.target.value)}
                          placeholder="https://waze.com/ul?q=..."
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-sm font-medium text-slate-800"
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: REKA — Horizontal scrollable single-tool sub-tabs */}
              {activeTab === 'media' && (
                <div className="space-y-3">
                  <div
                    role="tablist"
                    aria-label="Alatan Reka Bentuk"
                    className={HORIZONTAL_PILLS_CLASS}
                  >
                    {(
                      [
                        { id: 'warna', label: 'Warna' },
                        { id: 'gambar', label: 'Gambar' },
                        { id: 'bingkai', label: 'Gaya Bingkai' },
                        { id: 'susunatur', label: 'Susun Atur' },
                        { id: 'fon', label: 'Jenis Fon' },
                        { id: 'galeri', label: 'Galeri' },
                        { id: 'muzik', label: 'Muzik' },
                      ] as const
                    ).map((sub) => {
                      const active = rekaSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setRekaSubTab(sub.id)}
                          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
                              : 'bg-[#F8F6FF] text-slate-600 border-purple-100 hover:border-purple-300 hover:text-[#6D28D9]'
                          }`}
                        >
                          {sub.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* SUB-TAB: WARNA */}
                  {rekaSubTab === 'warna' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-700 block">
                          Warna Utama Kad
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="color"
                            value={kadData.accentColor || DEFAULT_KAD_ACCENT_COLOR}
                            onChange={(e) =>
                              updateField('accentColor', e.target.value)
                            }
                            aria-label="Pilih warna utama kad"
                            className="w-10 h-10 rounded-xl border border-slate-200 p-0.5 bg-white cursor-pointer"
                          />
                          <input
                            type="text"
                            value={kadData.accentColor}
                            onChange={(e) =>
                              updateField('accentColor', e.target.value)
                            }
                            placeholder="#8a7356"
                            className="w-24 h-10 px-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] outline-none text-xs font-mono font-bold text-slate-800"
                          />
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {ACCENT_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => updateField('accentColor', hex)}
                                title={hex}
                                style={{ backgroundColor: hex }}
                                className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                                  (kadData.accentColor || '').toLowerCase() ===
                                  hex.toLowerCase()
                                    ? 'border-slate-900 scale-110'
                                    : 'border-white shadow-sm'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-slate-100">
                        <span className="text-xs font-bold text-slate-700 block">
                          Warna Latar Kad
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="color"
                            value={activeBgColor}
                            onChange={(e) =>
                              updateField('backgroundColor', e.target.value)
                            }
                            aria-label="Pilih warna latar kad"
                            className="w-10 h-10 rounded-xl border border-slate-200 p-0.5 bg-white cursor-pointer"
                          />
                          <input
                            type="text"
                            value={activeBgColor}
                            onChange={(e) =>
                              updateField('backgroundColor', e.target.value)
                            }
                            placeholder="#faf7f2"
                            className="w-24 h-10 px-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] outline-none text-xs font-mono font-bold text-slate-800"
                          />
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {BG_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => updateField('backgroundColor', hex)}
                                title={hex}
                                style={{ backgroundColor: hex }}
                                className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                                  activeBgColor.toLowerCase() === hex.toLowerCase()
                                    ? 'border-[#7C3AED] scale-110 ring-1 ring-purple-300'
                                    : 'border-slate-300/80 shadow-xs'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB: GAMBAR (HERO) */}
                  {rekaSubTab === 'gambar' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                          Gambar Muka Depan / Hero
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateField('hideHeroImage', !kadData.hideHeroImage)
                          }
                          className={`min-h-[30px] px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            kadData.hideHeroImage
                              ? 'bg-amber-50 border-amber-300 text-amber-800'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-purple-50 hover:text-[#6D28D9]'
                          }`}
                        >
                          {kadData.hideHeroImage ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {kadData.hideHeroImage
                              ? 'Disorok'
                              : 'Sembunyikan'}
                          </span>
                        </button>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-16 h-20 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                          {kadData.heroImageUrl && !kadData.hideHeroImage ? (
                            <img
                              src={kadData.heroImageUrl}
                              alt="Hero"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-slate-300" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              ref={heroFileInputRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => void handleHeroImageUpload(e)}
                            />
                            <button
                              type="button"
                              onClick={() => heroFileInputRef.current?.click()}
                              className="min-h-[34px] px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Muat Naik Peranti</span>
                            </button>
                            {kadData.heroImageUrl && (
                              <button
                                type="button"
                                onClick={() => updateField('heroImageUrl', '')}
                                className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Padam</span>
                              </button>
                            )}
                          </div>
                          <input
                            type="url"
                            value={isHeroDataUrl ? '' : kadData.heroImageUrl || ''}
                            onChange={(e) =>
                              setKadData((prev) => ({
                                ...prev,
                                heroImageUrl: e.target.value,
                                hideHeroImage: false,
                              }))
                            }
                            placeholder={
                              isHeroDataUrl
                                ? 'Imej peranti dimuatkan (tampal URL untuk tukar)'
                                : 'Atau tampal URL gambar muka depan...'
                            }
                            className="w-full h-9 px-2.5 rounded-xl border border-slate-200 focus:border-[#7C3AED] outline-none text-xs font-medium text-slate-800"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB: GAYA BINGKAI */}
                  {rekaSubTab === 'bingkai' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                          Gaya Bingkai (Frame)
                        </span>
                        <span className="text-[10.5px] font-bold text-slate-400">
                          5 kategori · 30 pilihan
                        </span>
                      </div>

                      <select
                        value={activeFrameCategory}
                        onChange={(e) =>
                          handleChangeFrameCategory(
                            e.target.value as KadFrameCategory
                          )
                        }
                        aria-label="Kategori Bingkai"
                        className="w-full h-10 px-3 rounded-xl border border-purple-200 bg-[#FAF8FF] focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-xs font-extrabold text-slate-800 cursor-pointer"
                      >
                        {KAD_FRAME_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>

                      <div className="grid grid-cols-3 gap-2">
                        {visibleFrames.map((frame) => {
                          const selected = activeFrameStyle === frame.id;
                          return (
                            <button
                              key={frame.id}
                              type="button"
                              onClick={() =>
                                setKadData((prev) => ({
                                  ...prev,
                                  frameCategory: frame.category,
                                  frameStyle: frame.id,
                                }))
                              }
                              className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                                selected
                                  ? 'border-[#7C3AED] bg-purple-50/70 text-[#6D28D9] shadow-xs'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-purple-200'
                              }`}
                            >
                              <FrameOptionMiniPreview
                                frame={frame}
                                selected={selected}
                              />
                              <span className="text-[10.5px] font-bold leading-tight">
                                {frame.shortLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB: SUSUN ATUR BINGKAI */}
                  {rekaSubTab === 'susunatur' && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                          Susun Atur Bingkai
                        </span>
                        <span className="text-[10.5px] font-bold text-slate-400">
                          12 variasi
                        </span>
                      </div>

                      <div
                        role="tablist"
                        aria-label="Kumpulan Susun Atur Bingkai"
                        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#F8F6FF] border border-purple-100"
                      >
                        {KAD_FRAME_LAYOUT_GROUPS.map((grp) => {
                          const active = activeLayoutGroup === grp.id;
                          return (
                            <button
                              key={grp.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => handleChangeFrameLayoutGroup(grp.id)}
                              className={`min-h-[32px] px-1.5 py-1 rounded-xl text-[10.5px] font-extrabold transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#7C3AED] text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-purple-100/70 hover:text-[#6D28D9]'
                              }`}
                            >
                              {grp.shortLabel}
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-[11px] font-medium text-slate-500">
                        {activeLayoutGroupMeta.description}
                      </p>

                      <div className="grid grid-cols-3 gap-2">
                        {visibleLayouts.map((layout) => {
                          const selected = activeFrameLayout === layout.id;
                          return (
                            <button
                              key={layout.id}
                              type="button"
                              onClick={() =>
                                updateField('frameLayout', layout.id)
                              }
                              className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                                selected
                                  ? 'border-[#7C3AED] bg-purple-50/70 text-[#6D28D9] shadow-xs'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-purple-200'
                              }`}
                            >
                              <FrameLayoutMiniWireframe layoutId={layout.id} />
                              <span className="text-[10.5px] font-bold leading-tight">
                                {layout.shortLabel}
                              </span>
                              <span className="text-[9.5px] text-slate-400 leading-tight line-clamp-1">
                                {layout.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB: JENIS FON */}
                  {rekaSubTab === 'fon' && (
                    <div className="space-y-1.5">
                      {KAD_FONT_PAIRINGS.map((fontOpt) => {
                        const selected = activeFontPairing === fontOpt.id;
                        return (
                          <button
                            key={fontOpt.id}
                            type="button"
                            onClick={() => updateField('fontPairing', fontOpt.id)}
                            className={`w-full px-3 py-2.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              selected
                                ? 'border-[#7C3AED] bg-purple-50/70'
                                : 'border-slate-200 bg-white hover:border-purple-200'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-slate-800 truncate">
                                {fontOpt.label}
                              </div>
                              <div className="text-[10.5px] font-medium text-slate-500">
                                {fontOpt.sampleLabel}
                              </div>
                            </div>
                            {selected && (
                              <span className="w-5 h-5 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* SUB-TAB: GALERI (3 Slot) */}
                  {rekaSubTab === 'galeri' && (
                    <div className="space-y-2">
                      {([0, 1, 2] as const).map((idx) => {
                        const val = kadData.galleryUrls[idx] || '';
                        const isDataUrl = val.startsWith('data:image/');
                        return (
                          <div
                            key={idx}
                            className="p-2.5 rounded-2xl bg-[#FAF8FF] border border-purple-100 flex items-start gap-2.5"
                          >
                            <div className="w-12 h-14 rounded-lg border border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center">
                              {val ? (
                                <img
                                  src={val}
                                  alt={`Galeri ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-[10px] font-extrabold text-slate-300">
                                  0{idx + 1}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-700">
                                  Slot Galeri {idx + 1}
                                </span>
                                <div className="flex items-center gap-1">
                                  <input
                                    ref={(el) => {
                                      galleryFileInputRefs.current[idx] = el;
                                    }}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      void handleGalleryImageUpload(idx, e)
                                    }
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      galleryFileInputRefs.current[idx]?.click()
                                    }
                                    className="px-2 py-1 rounded-lg bg-white hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Upload className="w-3 h-3" />
                                    <span>Peranti</span>
                                  </button>
                                  {val && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateGalleryUrl(idx, '')
                                      }
                                      aria-label={`Padam gambar galeri ${idx + 1}`}
                                      className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <input
                                type="url"
                                value={isDataUrl ? '' : val}
                                onChange={(e) =>
                                  handleUpdateGalleryUrl(idx, e.target.value)
                                }
                                placeholder={
                                  isDataUrl
                                    ? 'Imej peranti dimuatkan (tampal URL untuk tukar)'
                                    : `https://contoh.com/gambar-${idx + 1}.jpg`
                                }
                                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white focus:border-[#7C3AED] outline-none text-[11.5px] font-medium text-slate-800"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* SUB-TAB: MUZIK */}
                  {rekaSubTab === 'muzik' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700">
                          Audio MP3 Latar Belakang
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setKadData((prev) => ({
                              ...prev,
                              noMusic: !prev.noMusic,
                            }))
                          }
                          className={`min-h-[30px] px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            kadData.noMusic
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-purple-50 text-[#6D28D9] border-purple-200 hover:bg-purple-100'
                          }`}
                        >
                          {kadData.noMusic ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>{kadData.noMusic ? 'Tanpa Muzik ✓' : 'Tanpa Muzik'}</span>
                        </button>
                      </div>
                      <input
                        type="url"
                        disabled={Boolean(kadData.noMusic)}
                        value={kadData.musicUrl}
                        onChange={(e) => updateField('musicUrl', e.target.value)}
                        placeholder="https://contoh.com/muzik-latar.mp3"
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none text-xs font-medium text-slate-800 disabled:opacity-50 disabled:bg-slate-50"
                      />
                      <p className="text-[11px] text-slate-500">
                        {kadData.noMusic
                          ? 'Muzik dinyahaktifkan pada kad ini.'
                          : 'Muzik dimainkan apabila tetamu mengetuk butang OPEN pada skrin pembuka.'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Alternative Action: Collapsible Web URL Share Stub */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setIsAdvancedOpen((v) => !v)}
              aria-expanded={isAdvancedOpen}
              className="w-full px-4 sm:px-5 py-3 flex items-center justify-between gap-2 text-left hover:bg-purple-50/50 transition-colors cursor-pointer"
            >
              <span className="text-xs sm:text-sm font-extrabold text-slate-700 inline-flex items-center gap-2">
                <CloudUpload className="w-4 h-4 text-[#7C3AED]" />
                <span>Pilihan Lanjutan: Kongsi Pautan Web (URL)</span>
              </span>
              {isAdvancedOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </button>

            {isAdvancedOpen && (
              <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-slate-100 space-y-3">
                <div className="flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 p-3 text-[11.5px] text-amber-900 font-medium leading-relaxed">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Fungsi ini menyimpan data JSON kad secara setempat sebagai contoh pautan dinamik (stub). Ia memerlukan sambungan pangkalan data awan (<strong>Firebase / Supabase</strong>) untuk capaian awam sebenar.
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={() => void handlePublishStub()}
                  className="min-h-[40px] w-full px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>
                    {isPublishing
                      ? 'Menjana pautan...'
                      : 'Jana Pautan Web (publishKadToCloud)'}
                  </span>
                </button>

                {publishedUrl && (
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#F8F6FF] border border-purple-200">
                    <input
                      type="text"
                      readOnly
                      value={publishedUrl}
                      className="flex-1 min-w-0 bg-transparent text-xs font-mono text-slate-700 outline-none px-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyPublishedUrl()}
                      className="min-h-[32px] px-3 py-1 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedUrl ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedUrl ? 'Disalin' : 'Salin Pautan'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* MOBILE STICKY TOP / DESKTOP STICKY RIGHT: Single Live Preview Iframe */}
        <div className="order-1 lg:order-2 lg:col-span-6 xl:col-span-6 sticky top-0 z-20 lg:top-4">
          <div className="max-w-[480px] mx-auto w-full rounded-2xl lg:rounded-none bg-white/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border border-purple-100 lg:border-0 shadow-[0_8px_22px_rgba(124,58,237,0.08)] lg:shadow-none p-2 lg:p-0 space-y-1.5 lg:space-y-2.5">
            <div className="flex items-center justify-between px-1.5 lg:px-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] lg:text-xs font-extrabold text-[#6D28D9] uppercase tracking-wider">
                <Smartphone className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
                <span>Pratonton Langsung</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="text-[11px] font-bold text-slate-500 hover:text-[#6D28D9] cursor-pointer"
              >
                Papar Semula Cover
              </button>
            </div>

            <div className="rounded-[22px] lg:rounded-[38px] bg-[#1E1B24] p-1.5 lg:p-3 shadow-[0_14px_32px_rgba(30,27,36,0.2)] lg:shadow-[0_24px_60px_rgba(30,27,36,0.28)] border border-slate-700/70">
              <div
                className="hidden lg:block mx-auto mb-2 w-24 h-1.5 rounded-full bg-slate-700"
                aria-hidden="true"
              />
              <div
                ref={previewContainerRef}
                className="relative rounded-[16px] lg:rounded-[28px] overflow-hidden h-[38vh] min-h-[248px] max-h-[340px] lg:h-[740px] lg:min-h-0 lg:max-h-none flex justify-center items-start"
                style={{ backgroundColor: activeBgColor }}
              >
                <div
                  style={
                    isDesktop
                      ? { width: '100%', height: '100%' }
                      : {
                          width: `${mobilePreviewMetrics.width}px`,
                          height: `${mobilePreviewMetrics.height}px`,
                          transform: `scale(${mobilePreviewMetrics.scale})`,
                          transformOrigin: 'top center',
                          flexShrink: 0,
                        }
                  }
                >
                  <iframe
                    key={previewKey}
                    title="Pratonton Kad"
                    srcDoc={previewHtml}
                    sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-same-origin"
                    className="w-full h-full border-0 block"
                    style={{ backgroundColor: activeBgColor }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2.5 pt-2 pb-[calc(10px+env(safe-area-inset-bottom,0px))] bg-white/95 backdrop-blur-md border-t border-purple-200/80 shadow-[0_-10px_28px_rgba(124,58,237,0.1)]">
        <div className="max-w-lg mx-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="flex-1 min-h-[42px] px-3 py-2 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.98] text-white font-extrabold text-xs shadow-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Muat Turun (.html)</span>
          </button>
          <button
            type="button"
            onClick={handleOpenInNewTab}
            className="flex-1 min-h-[42px] px-3 py-2 rounded-2xl bg-[#F5F3FF] hover:bg-[#EDE9FE] active:scale-[0.98] text-[#6D28D9] border border-[#C4B5FD] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>Tab Baharu</span>
          </button>
          <button
            type="button"
            onClick={handleSaveToLaci}
            title="Simpan ke Laci"
            aria-label="Simpan ke Laci"
            className="min-h-[42px] w-10 rounded-2xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleDownloadJsonBackup}
            title="Muat turun sandaran JSON"
            aria-label="Muat turun sandaran JSON"
            className="min-h-[42px] w-10 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
