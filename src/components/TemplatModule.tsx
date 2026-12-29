import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  LayoutTemplate,
  Shapes,
  Sparkles,
  ArrowRight,
  Filter,
  FileText,
  Eye,
  X,
  Plus,
  Image as ImageIcon,
  Upload,
  Film,
  Play,
  Video,
  Trash2,
  Lock,
} from 'lucide-react';
import {
  ActiveModule,
  SavedLembarWork,
  SavedSuratWork,
  SavedBentangWork,
  SavedLayarWork,
  SavedKadJemputanWork,
  KadTemplateCategoryKey,
  SuratPageItem,
  DEFAULT_SURAT_MARGINS,
  DEFAULT_LEMBAR_MARGINS,
  DEFAULT_BENTANG_MARGINS,
} from '../types/pejabat';
import {
  parseExcelFileToRows,
  parseWordFileToSurat,
  splitHtmlIntoA4PageChunks,
} from '../utils/fileOperations';
import { parsePresentationFileToBentang } from '../utils/bentangOperations';
import {
  parseExtendedSuratFile,
  parseExtendedLembarFile,
  parseExtendedBentangFile,
} from '../utils/multiFormatAndOcr';
import { loadImageFileToDataUrl } from '../utils/imageOperations';
import {
  registerLayarMediaObjectUrl,
  saveLayarMediaBlob,
  saveLayarProjectIsolated,
  setActiveLayarProjectId,
} from '../utils/offlineStorage';
import {
  ACCEPT_TEMPLAT_FILES,
  IMAGE_EXTENSIONS,
  LAYAR_VIDEO_EXTENSIONS,
  SURAT_DOC_EXTENSIONS,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  isValidPejabatProjectJsonText,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import {
  UnsurStockItem,
  unsurSvgToPngDataUrl,
} from '../utils/unsurSvgAssets';
import {
  UNSUR_DSLR_250_ASSETS,
  UNSUR_DSLR_25_CATEGORIES,
} from '../utils/unsurDslr250Assets';
import { buildTemplateThumbnailSvgMarkup } from '../utils/templatGraphicsEngine';
import {
  ALL_30_TEMPLATES,
  TemplateItem,
  STORAGE_KEYS_TEMPLAT,
  readTemplatIdb,
  writeTemplatIdb,
  buildFullTemplateContent,
} from '../utils/templatCatalog';
import {
  KAD_CATEGORY_TABS,
  buildKadTemplateThumbnailSvg,
  getKadTemplateById,
} from '../utils/kadJemputanGenerator';
import { TemplatVideoStudioModal } from './TemplatVideoStudioModal';

export { buildFullTemplateContent };

interface TemplatModuleProps {
  onSelectModule: (module: ActiveModule) => void;
  onOpenNewTemplateWork?: (
    work:
      | SavedLembarWork
      | SavedSuratWork
      | SavedBentangWork
      | SavedLayarWork
      | SavedKadJemputanWork
  ) => void;
  onUseUnsurImage?: (dataUrl: string, title: string) => void;
  onEditVideoTemplateInLayar?: (templateId: string) => void;
}

type UnsurAssetItem = UnsurStockItem & {
  fullImageUrl?: string;
  fallbackUrl?: string;
};

const DSLR_UNSUR_ITEMS: UnsurAssetItem[] = UNSUR_DSLR_250_ASSETS.map((p) => ({
  id: p.id,
  title: p.title,
  category: p.category as unknown as UnsurStockItem['category'],
  categoryLabel: p.categoryLabel,
  description: p.description,
  badge: p.badge,
  svgType: 'custom',
  bgTint: '#FFFFFF',
  styleTag: 'foto',
  imageUrl: p.imageUrl,
  fullImageUrl: p.fullImageUrl,
  fallbackUrl: p.fallbackUrl,
  fileFormat: 'jpg',
  assetKind: 'photo-realistic',
  sourceProvider: p.sourceProvider,
  license: p.license,
}));

// Template catalog and IDB helpers imported from ../utils/templatCatalog

export const TemplatModule: React.FC<TemplatModuleProps> = ({
  onSelectModule,
  onOpenNewTemplateWork,
  onUseUnsurImage,
  onEditVideoTemplateInLayar,
}) => {
  const [activeMainTab, setActiveMainTab] = useState<'templat' | 'unsur'>('templat');
  const [selectedTemplateCategory, setSelectedTemplateCategory] = useState<string>('semua');
  const [selectedKadSubCategory, setSelectedKadSubCategory] = useState<'semua' | KadTemplateCategoryKey>('semua');
  const [selectedUnsurCategory, setSelectedUnsurCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [activeVideoStudioTemplateId, setActiveVideoStudioTemplateId] = useState<string | null>(null);
  const [previewUnsur, setPreviewUnsur] = useState<UnsurAssetItem | null>(null);
  const [isIdbHydrated, setIsIdbHydrated] = useState<boolean>(false);

  const [customTemplates, setCustomTemplates] = useState<TemplateItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS_TEMPLAT.TEMPLATES);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  const [customUnsurAssets, setCustomUnsurAssets] = useState<UnsurAssetItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS_TEMPLAT.UNSUR);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  // Hydrate from IndexedDB (supports large templates with images/slides beyond localStorage 5MB quota)
  useEffect(() => {
    let active = true;
    (async () => {
      const [idbTmpls, idbUnsur] = await Promise.all([
        readTemplatIdb<TemplateItem[]>(STORAGE_KEYS_TEMPLAT.TEMPLATES),
        readTemplatIdb<UnsurAssetItem[]>(STORAGE_KEYS_TEMPLAT.UNSUR),
      ]);
      if (!active) return;
      if (Array.isArray(idbTmpls) && idbTmpls.length > 0) {
        setCustomTemplates(idbTmpls);
      }
      if (Array.isArray(idbUnsur) && idbUnsur.length > 0) {
        setCustomUnsurAssets(idbUnsur);
      }
      setIsIdbHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isIdbHydrated && customTemplates.length === 0) return;
    void writeTemplatIdb(STORAGE_KEYS_TEMPLAT.TEMPLATES, customTemplates);
    try {
      localStorage.setItem(STORAGE_KEYS_TEMPLAT.TEMPLATES, JSON.stringify(customTemplates));
    } catch {
      // ignore quota — full data safely persisted in IndexedDB
    }
  }, [customTemplates, isIdbHydrated]);

  useEffect(() => {
    if (!isIdbHydrated && customUnsurAssets.length === 0) return;
    void writeTemplatIdb(STORAGE_KEYS_TEMPLAT.UNSUR, customUnsurAssets);
    try {
      localStorage.setItem(STORAGE_KEYS_TEMPLAT.UNSUR, JSON.stringify(customUnsurAssets));
    } catch {
      // ignore quota — full data safely persisted in IndexedDB
    }
  }, [customUnsurAssets, isIdbHydrated]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [isUploadingTemplate, setIsUploadingTemplate] = useState<boolean>(false);
  const [selectedCustomTemplateIds, setSelectedCustomTemplateIds] = useState<string[]>([]);
  const [selectedCustomUnsurIds, setSelectedCustomUnsurIds] = useState<string[]>([]);

  const customTemplateIdSet = useMemo(
    () => new Set(customTemplates.map((t) => t.id)),
    [customTemplates]
  );

  const customUnsurIdSet = useMemo(
    () => new Set(customUnsurAssets.map((u) => u.id)),
    [customUnsurAssets]
  );

  const showTempMessage = (msg: string, duration = 4000) => {
    setUploadMessage(msg);
    setTimeout(() => setUploadMessage(null), duration);
  };

  const toggleCustomTemplateSelect = (id: string) => {
    if (!customTemplateIdSet.has(id)) return;
    setSelectedCustomTemplateIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllCustomTemplates = () => {
    const allUploadedIds = customTemplates.map((t) => t.id);
    if (allUploadedIds.length === 0) return;
    const allSelected = allUploadedIds.every((id) => selectedCustomTemplateIds.includes(id));
    setSelectedCustomTemplateIds(allSelected ? [] : allUploadedIds);
  };

  const handleDeleteSelectedTemplates = (explicitId?: string) => {
    const idsToDelete = explicitId
      ? customTemplateIdSet.has(explicitId)
        ? [explicitId]
        : []
      : selectedCustomTemplateIds.filter((id) => customTemplateIdSet.has(id));

    if (idsToDelete.length === 0) {
      if (customTemplates.length === 0) {
        showTempMessage(
          'Tiada templat muat naik pengguna untuk dipadam. Templat asal sistem adalah kekal dan tidak boleh dipadam.'
        );
      } else {
        setSelectedTemplateCategory('muatnaik');
        showTempMessage(
          'Sila tandakan kotak semak (checkbox) pada templat yang dimuat naik oleh anda untuk dipadam.'
        );
      }
      return;
    }

    const deleteSet = new Set(idsToDelete);
    const nextCustomTemplates = customTemplates.filter((t) => !deleteSet.has(t.id));
    setCustomTemplates(nextCustomTemplates);
    setSelectedCustomTemplateIds((prev) => prev.filter((id) => !deleteSet.has(id)));
    if (previewTemplate && deleteSet.has(previewTemplate.id)) {
      setPreviewTemplate(null);
    }
    if (nextCustomTemplates.length === 0 && selectedTemplateCategory === 'muatnaik') {
      setSelectedTemplateCategory('semua');
    }
    showTempMessage(
      `${idsToDelete.length} templat muat naik pengguna telah berjaya dipadam.`
    );
  };

  const toggleCustomUnsurSelect = (id: string) => {
    if (!customUnsurIdSet.has(id)) return;
    setSelectedCustomUnsurIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllCustomUnsur = () => {
    const allUploadedIds = customUnsurAssets.map((u) => u.id);
    if (allUploadedIds.length === 0) return;
    const allSelected = allUploadedIds.every((id) => selectedCustomUnsurIds.includes(id));
    setSelectedCustomUnsurIds(allSelected ? [] : allUploadedIds);
  };

  const handleDeleteSelectedUnsur = (explicitId?: string) => {
    const idsToDelete = explicitId
      ? customUnsurIdSet.has(explicitId)
        ? [explicitId]
        : []
      : selectedCustomUnsurIds.filter((id) => customUnsurIdSet.has(id));

    if (idsToDelete.length === 0) {
      if (customUnsurAssets.length === 0) {
        showTempMessage(
          'Tiada unsur muat naik pengguna untuk dipadam. Unsur asal sistem adalah kekal dan tidak boleh dipadam.'
        );
      } else {
        setSelectedUnsurCategory('muatnaik');
        showTempMessage(
          'Sila tandakan kotak semak (checkbox) pada unsur yang dimuat naik oleh anda untuk dipadam.'
        );
      }
      return;
    }

    const deleteSet = new Set(idsToDelete);
    const nextCustomUnsur = customUnsurAssets.filter((u) => !deleteSet.has(u.id));
    setCustomUnsurAssets(nextCustomUnsur);
    setSelectedCustomUnsurIds((prev) => prev.filter((id) => !deleteSet.has(id)));
    if (previewUnsur && deleteSet.has(previewUnsur.id)) {
      setPreviewUnsur(null);
    }
    if (nextCustomUnsur.length === 0 && selectedUnsurCategory === 'muatnaik') {
      setSelectedUnsurCategory('all');
    }
    showTempMessage(
      `${idsToDelete.length} unsur muat naik pengguna telah berjaya dipadam.`
    );
  };

  // Upload handler: Strict allowlist validation + faithful format-preserving parsing for Lembar, Surat, Bentang, Layar video/project, and Unsur images
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const fileName = file.name;
    if (fileInputRef.current) fileInputRef.current.value = '';

    const validation = validatePejabatFileForContext(file, 'templat');
    if (!validation.valid) {
      showTempMessage(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(fileName);
      return;
    }

    const ext = validation.ext;
    const baseTitle = fileName.replace(/\.[^/.]+$/, '') || 'Templat';
    const imageSet = new Set<string>(IMAGE_EXTENSIONS);
    const videoSet = new Set<string>(LAYAR_VIDEO_EXTENSIONS);
    const suratSet = new Set<string>(SURAT_DOC_EXTENSIONS);

    // 1. Photos / Graphics (designated image formats) -> Upload into Unsur!
    if (imageSet.has(ext)) {
      try {
        const loaded = await loadImageFileToDataUrl(file);
        const newUnsur: UnsurAssetItem = {
          id: `custom-unsur-${Date.now()}`,
          title: loaded.title || baseTitle,
          category: 'muatnaik',
          categoryLabel: `Foto ${ext.toUpperCase()}`,
          description: `Foto peribadi format .${ext} dimuat naik oleh pengguna (${fileName}).`,
          badge: ext.toUpperCase(),
          svgType: 'custom',
          bgTint: '#EFF6FF',
          imageUrl: loaded.dataUrl,
          fileFormat: ext,
        };
        setCustomUnsurAssets((prev) => [newUnsur, ...prev]);
        setActiveMainTab('unsur');
        setSelectedUnsurCategory('all');
        showTempMessage(`Foto "${newUnsur.title}.${ext}" berjaya dimuat naik ke dalam Unsur!`);
      } catch {
        showTempMessage(`Ralat memproses "${fileName}": Gagal membaca fail gambar.`);
      }
      return;
    }

    setIsUploadingTemplate(true);
    setUploadMessage(`Sedang memproses & mengekalkan susun atur asal "${fileName}"...`);

    try {
      // 2. Templates for Lembar (xls, xlsx, xlsm, xlsb, ods, csv, numbers)
      if (['xlsx', 'xls', 'xlsm', 'xlsb', 'ods', 'csv', 'numbers'].includes(ext)) {
        const isExtendedLembar = ext === 'ods' || ext === 'numbers';
        const parsed = isExtendedLembar
          ? await parseExtendedLembarFile(file)
          : await parseExcelFileToRows(file);

        const firstSheet = parsed.sheets?.[0];
        const customWork: SavedLembarWork = {
          id: `lembar-tmpl-${Date.now()}`,
          type: 'lembar',
          title: parsed.title || baseTitle,
          fileFormat: parsed.format,
          updatedAt: `Templat Lembar (.${ext.toUpperCase()}) · Susun Atur Asal`,
          rows: parsed.rows,
          columnCount: parsed.columnCount,
          cellStyles: parsed.cellStyles || firstSheet?.cellStyles || {},
          merges: parsed.merges || firstSheet?.merges || [],
          colWidths: parsed.colWidths || firstSheet?.colWidths || {},
          rowHeights: parsed.rowHeights || firstSheet?.rowHeights || {},
          margins: parsed.margins || firstSheet?.margins || { ...DEFAULT_LEMBAR_MARGINS },
          orientation: parsed.orientation || firstSheet?.orientation || 'portrait',
          pageColor: firstSheet?.pageColor || '#FFFFFF',
          headerText: firstSheet?.headerText || '',
          footerText: firstSheet?.footerText || '',
          attachedImages: parsed.attachedImages || firstSheet?.attachedImages || [],
          sheets: parsed.sheets,
          activeSheetIndex: 0,
          isBlankSheet: true,
        };

        const sheetCount = parsed.sheets?.length || 1;
        const mergeCount = (parsed.merges || []).length;
        const styleCount = Object.keys(parsed.cellStyles || {}).length;
        const newTmpl: TemplateItem = {
          id: `custom-tmpl-${Date.now()}`,
          title: parsed.title || baseTitle,
          category: 'lembar',
          badge: `Templat .${ext.toUpperCase()}`,
          bgGradient: 'from-[#064E3B] to-[#179448]',
          targetModule: 'lembar',
          description: `Templat Lembar asal (${fileName}) — ${sheetCount} helaian, ${parsed.rows.length} baris × ${parsed.columnCount} lajur, ${styleCount} gaya sel, ${mergeCount} cantuman.`,
          customData: customWork,
        };
        setCustomTemplates((prev) => [newTmpl, ...prev]);
        setActiveMainTab('templat');
        setSelectedTemplateCategory('lembar');
        setUploadMessage(`Templat Lembar "${newTmpl.title}" berjaya dimuat naik dengan format asal penuh!`);
      }
      // 3. Templates for Bentang (pot, potx, potm, pptx, ppt, ppsx, pps, odp, key)
      else if (['pot', 'potx', 'potm', 'pptx', 'ppt', 'ppsx', 'pps', 'odp', 'key'].includes(ext)) {
        const isExtendedBentang = ext === 'odp' || ext === 'key';
        const parsed = isExtendedBentang
          ? await parseExtendedBentangFile(file)
          : await parsePresentationFileToBentang(file);

        const totalVisual = parsed.slides.reduce(
          (acc, s) => acc + (s.visualElements?.length || 0),
          0
        );
        const totalImages = parsed.slides.reduce(
          (acc, s) =>
            acc +
            (s.extraImages?.length || 0) +
            (s.imageDataUrl ? 1 : 0) +
            (s.visualElements?.filter((ve) => Boolean(ve.imageDataUrl)).length || 0),
          0
        );

        const customWork: SavedBentangWork = {
          id: `bentang-tmpl-${Date.now()}`,
          type: 'bentang',
          title: parsed.title || baseTitle,
          updatedAt: `Templat Bentang (.${ext.toUpperCase()}) · Susun Atur Asal`,
          slides: parsed.slides,
          activeSlideIndex: 0,
          fileFormat: parsed.format,
          margins: { ...DEFAULT_BENTANG_MARGINS },
          aspectRatio: '16:9',
          orientation: 'landscape',
          isBlankDeck: true,
        };

        const newTmpl: TemplateItem = {
          id: `custom-tmpl-${Date.now()}`,
          title: parsed.title || baseTitle,
          category: 'bentang',
          badge: `Templat .${ext.toUpperCase()}`,
          bgGradient: 'from-[#7C2D12] to-[#FA5500]',
          targetModule: 'bentang',
          description: `Templat Bentang asal (${fileName}) — ${parsed.slides.length} slaid, ${totalVisual} elemen/teks/bentuk visual, ${totalImages} gambar.`,
          customData: customWork,
        };
        setCustomTemplates((prev) => [newTmpl, ...prev]);
        setActiveMainTab('templat');
        setSelectedTemplateCategory('bentang');
        setUploadMessage(`Templat Bentang "${newTmpl.title}" (${parsed.slides.length} slaid) berjaya dimuat naik dengan reka letak asal!`);
      }
      // 4. Video Templates for Layar (mp4, webm, mov, etc.)
      else if (videoSet.has(ext)) {
        const stamp = Date.now();
        const projId = `layar-tmpl-${stamp}`;
        const blobKey = `layar-tmpl-vid-${stamp}-${Math.random().toString(36).slice(2, 7)}`;
        await saveLayarMediaBlob(blobKey, file, {
          name: fileName,
          mimeType: file.type || 'video/mp4',
        });
        const objectUrl = registerLayarMediaObjectUrl(blobKey, file);
        const nowStr = new Date().toLocaleTimeString('ms-MY', {
          hour: '2-digit',
          minute: '2-digit',
        });
        const updatedAtStr = `Templat Layar (.${ext.toUpperCase()}) · ${nowStr}`;
        const projectState = {
          projectId: projId,
          projectTitle: baseTitle,
          aspectRatio: '16:9' as const,
          playbackSpeed: 1,
          targetFps: 30 as const,
          playhead: 0,
          layers: [],
          baseClips: [
            {
              id: `base-vid-${stamp}`,
              src: objectUrl,
              mediaBlobKey: blobKey,
              mediaType: 'video' as const,
              color: '#1E293B',
              name: `VID · ${baseTitle}`,
              startTime: 0,
              endTime: 10,
            },
          ],
          audioTracks: [],
          filterId: 'normal',
          adjustments: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            hue: 0,
            blur: 0,
          },
          subtitles: [],
          trackAudioMap: {},
          updatedAt: updatedAtStr,
        };
        const customWork: SavedLayarWork = {
          id: projId,
          type: 'layar',
          title: baseTitle,
          fileFormat: 'layar',
          updatedAt: updatedAtStr,
          aspectRatio: '16:9',
          targetFps: '30',
          playbackSpeed: 1,
          playhead: 0,
          layerCount: 0,
          clipCount: 1,
          audioCount: 0,
          projectDataJson: JSON.stringify(projectState),
        };
        const newTmpl: TemplateItem = {
          id: `custom-tmpl-${stamp}`,
          title: baseTitle,
          category: 'layar',
          badge: `Video .${ext.toUpperCase()}`,
          bgGradient: 'from-[#334155] to-[#64748B]',
          targetModule: 'layar',
          description: `Templat video Layar (${fileName}) dimuat naik dari peranti.`,
          customData: customWork,
        };
        setCustomTemplates((prev) => [newTmpl, ...prev]);
        setActiveMainTab('templat');
        setSelectedTemplateCategory('layar');
        setUploadMessage(`Templat Video "${newTmpl.title}" berjaya dimuat naik ke Templat Layar!`);
      }
      // 5. Validated Pejabat / Layar Project (.layar or Pejabat .json)
      else if (ext === 'layar' || ext === 'json') {
        const text = await file.text();
        const jsonCheck = isValidPejabatProjectJsonText(text);
        if (!jsonCheck.valid || !jsonCheck.parsed || jsonCheck.kind !== 'layar') {
          setUploadMessage(UNSUPPORTED_FILE_INFO_MESSAGE);
          notifyUnsupportedPejabatFile(fileName);
          return;
        }
        const parsed = jsonCheck.parsed;
        const payload = (
          parsed.projectState && typeof parsed.projectState === 'object'
            ? parsed.projectState
            : parsed
        ) as Record<string, unknown>;
        const stamp = Date.now();
        const projId = `layar-tmpl-${stamp}`;
        const projTitle =
          (typeof payload.projectTitle === 'string' && payload.projectTitle) ||
          (typeof parsed.title === 'string' && parsed.title) ||
          baseTitle;
        const updatedAtStr = `Templat .${ext.toUpperCase()}`;
        const normalizedState: Record<string, unknown> = {
          ...payload,
          projectId: projId,
          projectTitle: projTitle,
          updatedAt: updatedAtStr,
        };
        const customWork: SavedLayarWork = {
          id: projId,
          type: 'layar',
          title: projTitle,
          fileFormat: 'layar',
          updatedAt: updatedAtStr,
          aspectRatio: ((typeof normalizedState.aspectRatio === 'string'
            ? normalizedState.aspectRatio
            : '16:9') as SavedLayarWork['aspectRatio']),
          targetFps: String(normalizedState.targetFps || '30') as SavedLayarWork['targetFps'],
          playbackSpeed:
            typeof normalizedState.playbackSpeed === 'number' ? normalizedState.playbackSpeed : 1,
          playhead: typeof normalizedState.playhead === 'number' ? normalizedState.playhead : 0,
          layerCount: Array.isArray(normalizedState.layers) ? normalizedState.layers.length : 0,
          clipCount: Array.isArray(normalizedState.baseClips)
            ? normalizedState.baseClips.length
            : 0,
          audioCount: Array.isArray(normalizedState.audioTracks)
            ? normalizedState.audioTracks.length
            : 0,
          projectDataJson: JSON.stringify(normalizedState),
        };
        const newTmpl: TemplateItem = {
          id: `custom-tmpl-${stamp}`,
          title: projTitle,
          category: 'layar',
          badge: `Templat .${ext.toUpperCase()}`,
          bgGradient: 'from-[#334155] to-[#64748B]',
          targetModule: 'layar',
          description: `Templat projek Layar (${fileName}) dimuat naik dari peranti.`,
          customData: customWork,
        };
        setCustomTemplates((prev) => [newTmpl, ...prev]);
        setActiveMainTab('templat');
        setSelectedTemplateCategory('layar');
        setUploadMessage(`Templat Layar "${newTmpl.title}" berjaya dimuat naik!`);
      }
      // 6. Templates for Surat (docx, doc, dotx, dot, odt, rtf, pages, pdf, txt, md, html, htm)
      else if (suratSet.has(ext)) {
        const isExtendedSurat = ext === 'odt' || ext === 'pdf' || ext === 'pages';
        let resolvedTitle = baseTitle;
        let resolvedSubject = '';
        let resolvedBodyHtml = '';
        let resolvedFormat: SavedSuratWork['fileFormat'] = 'docx';
        let explicitPagesHtml: string[] | null = null;
        let resolvedMargins = { ...DEFAULT_SURAT_MARGINS };
        let resolvedOrientation: 'portrait' | 'landscape' = 'portrait';

        if (isExtendedSurat) {
          const extParsed = await parseExtendedSuratFile(file);
          resolvedTitle = extParsed.title || baseTitle;
          resolvedSubject = extParsed.subject || '';
          resolvedBodyHtml = extParsed.bodyHtml || '';
          resolvedFormat = extParsed.format;
          if (extParsed.pagesHtml && extParsed.pagesHtml.length > 0) {
            explicitPagesHtml = extParsed.pagesHtml;
          }
        } else {
          const parsed = await parseWordFileToSurat(file);
          resolvedTitle = parsed.title || baseTitle;
          resolvedSubject = parsed.subject || '';
          resolvedBodyHtml = parsed.bodyHtml || '';
          resolvedFormat = parsed.format;
          if (parsed.margins) resolvedMargins = { ...parsed.margins };
          if (parsed.orientation) resolvedOrientation = parsed.orientation;
        }

        const pageChunks =
          explicitPagesHtml && explicitPagesHtml.length > 0
            ? explicitPagesHtml
            : splitHtmlIntoA4PageChunks(resolvedBodyHtml);

        const separatedPages: SuratPageItem[] = pageChunks.map((chunkHtml, idx) => ({
          id: `surat-tmpl-page-${Date.now()}-${idx + 1}`,
          pageNumber: idx + 1,
          bodyHtml: chunkHtml,
          pageColor: '#FFFFFF',
          backgroundTransparency: 0,
        }));

        const customWork: SavedSuratWork = {
          id: `surat-tmpl-${Date.now()}`,
          type: 'surat',
          title: resolvedTitle,
          fileFormat: resolvedFormat,
          updatedAt: `Templat Surat (.${ext.toUpperCase()}) · Susun Atur Asal`,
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
          fontFamily: 'serif',
          fontSize: '12pt',
          margins: resolvedMargins,
          orientation: resolvedOrientation,
          lineSpacing: '1.5',
          showRuler: false,
          isBlankSheet: true,
          showPageNumber: false,
          pages: separatedPages,
          activePageIndex: 0,
        };

        const newTmpl: TemplateItem = {
          id: `custom-tmpl-${Date.now()}`,
          title: resolvedTitle,
          category: 'surat',
          badge: `Templat .${(ext || 'DOCX').toUpperCase()}`,
          bgGradient: 'from-[#001F3F] to-[#3B71F6]',
          targetModule: 'surat',
          description: `Templat Surat asal (${fileName}) — ${separatedPages.length} muka surat A4 lengkap dengan warna, jadual & format asal.`,
          customData: customWork,
        };
        setCustomTemplates((prev) => [newTmpl, ...prev]);
        setActiveMainTab('templat');
        setSelectedTemplateCategory('surat');
        setUploadMessage(`Templat Surat "${newTmpl.title}" (${separatedPages.length} muka surat) berjaya dimuat naik dengan format asal!`);
      } else {
        setUploadMessage(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(fileName);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Format fail tidak dapat dibaca.';
      setUploadMessage(`Ralat memproses "${fileName}": ${msg}`);
    } finally {
      setIsUploadingTemplate(false);
      setTimeout(() => setUploadMessage(null), 5000);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredTemplates = useMemo(() => {
    const combined = [...customTemplates, ...ALL_30_TEMPLATES];
    return combined.filter((tmpl) => {
      const matchCat =
        selectedTemplateCategory === 'semua' ||
        (selectedTemplateCategory === 'muatnaik'
          ? customTemplateIdSet.has(tmpl.id)
          : selectedTemplateCategory === 'resume'
          ? tmpl.id.startsWith('resume-') || tmpl.badge.toLowerCase().includes('resume')
          : selectedTemplateCategory === 'kad'
          ? tmpl.category === 'kad' &&
            (selectedKadSubCategory === 'semua' || tmpl.subCategory === selectedKadSubCategory)
          : tmpl.category === selectedTemplateCategory);
      const q = searchQuery.toLowerCase();
      const matchQuery =
        tmpl.title.toLowerCase().includes(q) ||
        tmpl.description.toLowerCase().includes(q) ||
        tmpl.badge.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [customTemplates, customTemplateIdSet, selectedTemplateCategory, selectedKadSubCategory, searchQuery]);

  const filteredUnsurAssets = useMemo(() => {
    const combined = [...customUnsurAssets, ...DSLR_UNSUR_ITEMS];
    const q = searchQuery.trim().toLowerCase();
    return combined.filter((item) => {
      const matchCat =
        selectedUnsurCategory === 'all' || String(item.category) === selectedUnsurCategory;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [customUnsurAssets, selectedUnsurCategory, searchQuery]);

  // SMART TEMPLATE GENERATOR ENGINE: Returns full rich pre-filled content for all templates + opens Interactive Video Generator Studio for stock 'layar' templates
  const handleUseTemplate = (tmpl: TemplateItem) => {
    if (tmpl.customData) {
      const stamp = Date.now();
      const cloned = JSON.parse(JSON.stringify(tmpl.customData)) as
        | SavedLembarWork
        | SavedSuratWork
        | SavedBentangWork
        | SavedLayarWork
        | SavedKadJemputanWork;
      cloned.id = `${cloned.type}-use-${stamp}`;
      cloned.updatedAt = 'Baru sahaja · Dari Templat';
      if (cloned.type === 'layar') {
        try {
          const parsedState = cloned.projectDataJson
            ? JSON.parse(cloned.projectDataJson)
            : {};
          const nextState = {
            ...parsedState,
            projectId: cloned.id,
            projectTitle: cloned.title,
            updatedAt: cloned.updatedAt,
          };
          cloned.projectDataJson = JSON.stringify(nextState);
          void saveLayarProjectIsolated(
            {
              id: cloned.id,
              title: cloned.title,
              updatedAt: cloned.updatedAt,
              updatedAtMs: stamp,
              aspectRatio: cloned.aspectRatio || '16:9',
              targetFps: cloned.targetFps || '30',
              playbackSpeed: cloned.playbackSpeed || 1,
              playhead: cloned.playhead || 0,
              layerCount: cloned.layerCount || 0,
              clipCount: cloned.clipCount || 1,
              audioCount: cloned.audioCount || 0,
            },
            nextState
          );
          setActiveLayarProjectId(cloned.id);
        } catch {
          // ignore
        }
      } else if (cloned.type === 'surat') {
        cloned.isBlankSheet = true;
        if (Array.isArray(cloned.pages)) {
          cloned.pages = cloned.pages.map((p, i) => ({
            ...p,
            id: `surat-page-${stamp}-${i + 1}`,
          }));
        }
      } else if (cloned.type === 'lembar') {
        cloned.isBlankSheet = true;
        if (Array.isArray(cloned.sheets)) {
          cloned.sheets = cloned.sheets.map((s, i) => ({
            ...s,
            id: `lembar-sheet-${stamp}-${i + 1}`,
          }));
        }
      } else if (cloned.type === 'bentang') {
        cloned.isBlankDeck = true;
        if (Array.isArray(cloned.slides)) {
          cloned.slides = cloned.slides.map((s, i) => ({
            ...s,
            id: `bentang-slide-${stamp}-${i + 1}`,
          }));
        }
      }
      if (onOpenNewTemplateWork) {
        onOpenNewTemplateWork(cloned);
      }
      onSelectModule(tmpl.targetModule);
      return;
    }

    if (tmpl.category === 'layar') {
      setActiveVideoStudioTemplateId(tmpl.id);
      return;
    }

    const generatedWork = buildFullTemplateContent(
      tmpl.id,
      tmpl.category,
      tmpl.title,
      tmpl.description
    );
    if (onOpenNewTemplateWork) {
      onOpenNewTemplateWork(generatedWork);
    }
    onSelectModule(tmpl.targetModule);
  };

  const handleUseUnsur = async (asset: UnsurAssetItem) => {
    const targetUrl = asset.fullImageUrl || asset.imageUrl;
    if (targetUrl) {
      if (onUseUnsurImage) {
        onUseUnsurImage(targetUrl, asset.title);
        return;
      }
      onSelectModule('lukis');
      return;
    }
    const pngOrSvgUrl = await unsurSvgToPngDataUrl(asset.svgType);
    if (onUseUnsurImage) {
      onUseUnsurImage(pngOrSvgUrl, asset.title);
    } else {
      onSelectModule('lukis');
    }
  };

  const activeSelectedCount =
    activeMainTab === 'templat'
      ? selectedCustomTemplateIds.length
      : selectedCustomUnsurIds.length;

  const activeUploadedTotal =
    activeMainTab === 'templat' ? customTemplates.length : customUnsurAssets.length;

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FFFFFF] text-slate-900 font-sans select-none pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#001F3F] flex items-center justify-center text-white shadow-md">
            <LayoutTemplate className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight font-sans">
              Urus Templat
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              activeMainTab === 'templat'
                ? handleDeleteSelectedTemplates()
                : handleDeleteSelectedUnsur()
            }
            title="Padam templat atau unsur yang dimuat naik oleh pengguna (Templat & Unsur asal sistem tidak boleh dipadam)"
            aria-label="Padam Muat Naik Pengguna"
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs border ${
              activeSelectedCount > 0
                ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600 shadow-sm'
                : 'bg-white hover:bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>
              Padam{activeSelectedCount > 0 ? ` (${activeSelectedCount})` : ''}
            </span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => void handleFileUpload(e)}
            className="hidden"
            accept={ACCEPT_TEMPLAT_FILES}
          />
          <button
            type="button"
            disabled={isUploadingTemplate}
            onClick={() => fileInputRef.current?.click()}
            title="Muat naik templat Slaid (.pptx/.ppt), Dokumen (.docx/.doc), Hamparan (.xlsx/.xls), Video Layar (.mp4) atau foto Unsur"
            aria-label="Muat Naik Templat atau Unsur"
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full p-1 bg-[#1E90FF] shadow-md transition-transform flex items-center justify-center ${
              isUploadingTemplate
                ? 'opacity-60 cursor-wait'
                : 'hover:scale-105 active:scale-95 cursor-pointer'
            }`}
          >
            <div className="w-full h-full rounded-full bg-[#111111] flex items-center justify-center text-slate-200">
              <Upload className={`w-5 h-5 text-slate-300 ${isUploadingTemplate ? 'animate-pulse' : ''}`} />
            </div>
          </button>
        </div>
      </header>

      {uploadMessage && (
        <div
          className={`${
            uploadMessage.startsWith('Ralat') ||
            uploadMessage.startsWith('Tiada') ||
            uploadMessage.startsWith('Sila') ||
            uploadMessage.startsWith('Jenis fail')
              ? 'bg-red-600'
              : uploadMessage.startsWith('Sedang')
              ? 'bg-[#001F3F]'
              : 'bg-emerald-600'
          } text-white text-xs font-bold px-4 py-2 text-center transition-all animate-fade-in`}
        >
          {uploadMessage}
        </div>
      )}

      {/* Main Content Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6 flex-1">
        {/* Main Switcher: Templat vs Unsur */}
        <div className="flex items-center justify-center gap-2 max-w-sm mx-auto bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveMainTab('templat')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMainTab === 'templat'
                ? 'bg-[#001F3F] text-white shadow-md'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <LayoutTemplate className="w-4 h-4 text-amber-400" />
            <span>Templat</span>
          </button>

          <button
            type="button"
            id="btn-unsur-main"
            onClick={() => setActiveMainTab('unsur')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeMainTab === 'unsur'
                ? 'bg-[#001F3F] text-white shadow-md'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Shapes className="w-4 h-4 text-amber-400" />
            <span>Unsur</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center gap-3 bg-white rounded-2xl px-4 sm:px-5 h-12 sm:h-13 shadow-sm border border-slate-200 focus-within:ring-2 focus-within:ring-[#001F3F]">
            <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeMainTab === 'templat'
                  ? 'Cari templat, resume, surat, slaid, lembar...'
                  : 'Cari 250 foto DSLR (nature, marble, studio, coffee, astronomy...)'
              }
              className="w-full bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 px-2 py-1"
              >
                Bersih
              </button>
            )}
          </div>
        </div>

        {/* User Upload Management & Delete Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Lock className="w-3.5 h-3.5 text-[#001F3F] shrink-0" />
            <span>
              Semua <strong>Templat</strong> &amp; <strong>Unsur</strong> asal sistem adalah kekal dan tidak boleh dipadam. Hanya item yang <strong>dimuat naik oleh anda</strong> mempunyai kotak semak (checkbox) untuk dipadam.
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeUploadedTotal > 0 && (
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-slate-100">
                <input
                  type="checkbox"
                  checked={
                    activeUploadedTotal > 0 &&
                    activeSelectedCount === activeUploadedTotal
                  }
                  onChange={() =>
                    activeMainTab === 'templat'
                      ? toggleSelectAllCustomTemplates()
                      : toggleSelectAllCustomUnsur()
                  }
                  className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                />
                <span>Pilih Semua Muat Naik ({activeUploadedTotal})</span>
              </label>
            )}

            <button
              type="button"
              onClick={() =>
                activeMainTab === 'templat'
                  ? handleDeleteSelectedTemplates()
                  : handleDeleteSelectedUnsur()
              }
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                activeSelectedCount > 0
                  ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600 shadow-xs'
                  : 'bg-white hover:bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                Padam{activeSelectedCount > 0 ? ` (${activeSelectedCount})` : ''}
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        {activeMainTab === 'templat' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <span className="text-xs font-bold text-slate-500 shrink-0 flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" /> Kategori:
              </span>
              {[
                { id: 'semua', label: `Semua (${ALL_30_TEMPLATES.length + customTemplates.length})` },
                ...(customTemplates.length > 0
                  ? [{ id: 'muatnaik', label: `Muat Naik (${customTemplates.length})` }]
                  : []),
                { id: 'resume', label: `Resume DOCX (${ALL_30_TEMPLATES.filter((t) => t.id.startsWith('resume-')).length})` },
                { id: 'layar', label: `🎬 Video Layar (${ALL_30_TEMPLATES.filter((t) => t.category === 'layar').length + customTemplates.filter((t) => t.category === 'layar').length})` },
                { id: 'surat', label: `Surat / DOCX (${ALL_30_TEMPLATES.filter((t) => t.category === 'surat').length + customTemplates.filter((t) => t.category === 'surat').length})` },
                { id: 'lembar', label: `Lembar (${ALL_30_TEMPLATES.filter((t) => t.category === 'lembar').length + customTemplates.filter((t) => t.category === 'lembar').length})` },
                { id: 'bentang', label: `Bentang (${ALL_30_TEMPLATES.filter((t) => t.category === 'bentang').length + customTemplates.filter((t) => t.category === 'bentang').length})` },
                { id: 'kad', label: `Kad (${ALL_30_TEMPLATES.filter((t) => t.category === 'kad').length + customTemplates.filter((t) => t.category === 'kad').length})` },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedTemplateCategory(cat.id);
                    if (cat.id !== 'kad') setSelectedKadSubCategory('semua');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTemplateCategory === cat.id
                      ? 'bg-[#001F3F] text-white shadow-md'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {selectedTemplateCategory === 'kad' && (
              <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {KAD_CATEGORY_TABS.map((sub) => {
                  const active = selectedKadSubCategory === sub.id;
                  const count = ALL_30_TEMPLATES.filter(
                    (t) =>
                      t.category === 'kad' &&
                      (sub.id === 'semua' || t.subCategory === sub.id)
                  ).length;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedKadSubCategory(sub.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                        active
                          ? 'bg-[#7C3AED] text-white border-[#7C3AED] shadow-xs'
                          : 'bg-[#F8F6FF] text-slate-700 border-purple-200/80 hover:border-[#7C3AED] hover:text-[#6D28D9]'
                      }`}
                    >
                      {sub.label} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2 font-[Arial,Helvetica,sans-serif]">
            <div className="flex items-center justify-start gap-2 overflow-x-auto pb-1.5 scrollbar-none">
              <span className="text-xs font-bold text-black shrink-0 flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5 text-[#1e3a8a]" /> 25 Kategori DSLR:
              </span>
              {[
                { id: 'all', label: `Semua (${DSLR_UNSUR_ITEMS.length + customUnsurAssets.length})` },
                ...(customUnsurAssets.length > 0
                  ? [{ id: 'muatnaik', label: `Muat Naik (${customUnsurAssets.length})` }]
                  : []),
                ...UNSUR_DSLR_25_CATEGORIES.map((cat) => ({
                  id: cat.id,
                  label: `${cat.label} (10)`,
                })),
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedUnsurCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                    selectedUnsurCategory === cat.id
                      ? 'bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-xs'
                      : 'bg-white text-black border-slate-300 hover:border-[#1e3a8a] hover:bg-blue-50/40'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Content View: Templat vs Unsur */}
        {activeMainTab === 'templat' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredTemplates.length === 0 ? (
              <div className="col-span-full py-16 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200">
                Tiada templat ditemui untuk &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredTemplates.map((tmpl) => {
                const isUserUploaded = customTemplateIdSet.has(tmpl.id);
                const isChecked = isUserUploaded && selectedCustomTemplateIds.includes(tmpl.id);

                return (
                  <div
                    key={tmpl.id}
                    className={`bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgba(15,23,42,0.06)] border flex flex-col justify-between hover:shadow-xl transition-all group ${
                      isChecked
                        ? 'border-rose-500 ring-2 ring-rose-500/30'
                        : 'border-slate-200/80'
                    }`}
                  >
                    <div className="space-y-3.5">
                      {/* Crisp Vivid Mini Visual SVG Thumbnail Preview */}
                      <div
                        onClick={() =>
                          tmpl.category === 'layar'
                            ? setActiveVideoStudioTemplateId(tmpl.id)
                            : setPreviewTemplate(tmpl)
                        }
                        className="w-full h-44 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden cursor-pointer group-hover:scale-[1.01] transition-transform"
                      >
                        <div
                          className="w-full h-full"
                          dangerouslySetInnerHTML={{
                            __html:
                              tmpl.category === 'kad'
                                ? buildKadTemplateThumbnailSvg(
                                    getKadTemplateById(tmpl.id),
                                    `tmpl-card-${tmpl.id}`
                                  )
                                : buildTemplateThumbnailSvgMarkup(
                                    tmpl.id,
                                    tmpl.category,
                                    tmpl.title,
                                    tmpl.badge,
                                    `card-${tmpl.id}`
                                  ),
                          }}
                        />

                        {/* Checkbox strictly ONLY for user-uploaded templates */}
                        {isUserUploaded && (
                          <label
                            onClick={(e) => e.stopPropagation()}
                            title="Tandakan untuk padam templat muat naik ini"
                            className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-rose-50 border border-slate-300 shadow-sm cursor-pointer text-xs font-bold text-slate-800"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleCustomTemplateSelect(tmpl.id)}
                              className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                            />
                            <span className="text-[11px] text-rose-700">Pilih</span>
                          </label>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (tmpl.category === 'layar') {
                              setActiveVideoStudioTemplateId(tmpl.id);
                            } else {
                              setPreviewTemplate(tmpl);
                            }
                          }}
                          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-white/95 hover:bg-[#001F3F] text-[#001F3F] hover:text-white border border-slate-200 shadow-sm flex items-center justify-center transition-colors z-10 cursor-pointer"
                          title="Pratonton Templat"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1e3a8a] bg-blue-50 px-2 py-0.5 rounded">
                              {tmpl.badge}
                            </span>
                            {isUserUploaded && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                Muat Naik
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            {tmpl.targetModule.toUpperCase()}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-[#001F3F] transition-colors line-clamp-1">
                          {tmpl.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {tmpl.description}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            tmpl.category === 'layar' && !tmpl.customData
                              ? setActiveVideoStudioTemplateId(tmpl.id)
                              : setPreviewTemplate(tmpl)
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          {tmpl.category === 'layar' && !tmpl.customData ? (
                            <>
                              <Play className="w-3.5 h-3.5 text-emerald-600 fill-current" />
                              <span>Pratonton Langsung</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-slate-600" />
                              <span>Pratonton</span>
                            </>
                          )}
                        </button>

                        {isUserUploaded && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSelectedTemplates(tmpl.id)}
                            title="Padam templat muat naik ini"
                            className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Padam</span>
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (tmpl.category === 'layar' && !tmpl.customData && onEditVideoTemplateInLayar) {
                            onEditVideoTemplateInLayar(tmpl.id);
                            return;
                          }
                          handleUseTemplate(tmpl);
                        }}
                        className={`min-h-[36px] px-4 py-1.5 rounded-xl text-white font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer shadow-sm ${
                          tmpl.category === 'layar'
                            ? 'bg-[#065F46] hover:bg-[#047857]'
                            : tmpl.category === 'kad'
                            ? 'bg-[#7C3AED] hover:bg-[#6D28D9]'
                            : 'bg-[#FA5500] hover:bg-[#D94600]'
                        }`}
                      >
                        {tmpl.category === 'layar' ? (
                          <>
                            <Film className="w-3.5 h-3.5 text-amber-300" />
                            <span>Sunting di Layar</span>
                          </>
                        ) : (
                          <>
                            <span>Guna Templat</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-4 sm:p-5 font-[Arial,Helvetica,sans-serif] text-[#000000]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-200">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#000000]">
                  Pustaka Foto DSLR Unsur ({filteredUnsurAssets.length} Foto Realistik)
                </h2>
                <p className="text-xs text-slate-700">
                  25 Kategori × 10 Foto Fotorealistik Standard DSLR · Tanpa Muat Turun · Klik foto untuk pratonton atau masukkan terus ke kanvas.
                </p>
              </div>
              <span className="text-[11px] font-bold text-[#1e3a8a]">
                Fotografi DSLR · Resolusi Penuh
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {filteredUnsurAssets.length === 0 ? (
                <div className="col-span-full py-16 text-center text-sm text-[#000000] bg-white rounded-xl border border-slate-200">
                  Tiada foto DSLR ditemui untuk &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                filteredUnsurAssets.map((asset) => {
                  const isUserUploaded = customUnsurIdSet.has(asset.id);
                  const isChecked = isUserUploaded && selectedCustomUnsurIds.includes(asset.id);

                  return (
                    <div
                      key={asset.id}
                      onClick={() => void handleUseUnsur(asset)}
                      className={`bg-white border rounded-xl p-2 shadow-xs hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group ${
                        isChecked
                          ? 'border-rose-500 ring-2 ring-rose-500/30'
                          : 'border-slate-200 hover:border-[#1e3a8a]'
                      }`}
                    >
                      <div className="w-full aspect-[3/2] rounded-lg border border-slate-200/80 bg-slate-100 relative overflow-hidden">
                        <img
                          src={asset.imageUrl}
                          alt={asset.title}
                          loading="lazy"
                          crossOrigin="anonymous"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (target.dataset.dslrFb || !asset.fallbackUrl) return;
                            target.dataset.dslrFb = '1';
                            target.src = asset.fallbackUrl;
                          }}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />

                        {/* Checkbox strictly ONLY for user-uploaded Unsur items */}
                        {isUserUploaded && (
                          <label
                            onClick={(e) => e.stopPropagation()}
                            title="Tandakan untuk padam unsur muat naik ini"
                            className="absolute top-1.5 left-1.5 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/95 hover:bg-rose-50 border border-slate-300 shadow-xs cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleCustomUnsurSelect(asset.id)}
                              className="w-3.5 h-3.5 accent-rose-600 rounded cursor-pointer"
                            />
                            <span className="text-[10px] font-bold text-rose-700">Pilih</span>
                          </label>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewUnsur(asset);
                          }}
                          title="Pratonton Foto DSLR"
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-white/95 hover:bg-[#1e3a8a] text-[#1e3a8a] hover:text-white border border-slate-200 shadow-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <div className="absolute inset-0 bg-[#1e3a8a]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10 pointer-events-none">
                          <span className="bg-[#1e3a8a] text-white font-bold text-[10px] px-2.5 py-1 rounded shadow-sm">
                            Sisip Foto
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 space-y-1">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                          <span className="text-[#1e3a8a] truncate">
                            {asset.categoryLabel}
                          </span>
                          <span className="text-slate-600 shrink-0">
                            {asset.badge}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-xs font-bold text-[#000000] group-hover:text-[#1e3a8a] transition-colors line-clamp-1">
                            {asset.title}
                          </h4>
                          {isUserUploaded && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSelectedUnsur(asset.id);
                              }}
                              title="Padam unsur muat naik ini"
                              className="px-1.5 py-0.5 rounded bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 text-[10px] font-bold flex items-center gap-0.5 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                              <span>Padam</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal for Templat */}
      {previewTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 relative">
            <button
              type="button"
              onClick={() => setPreviewTemplate(null)}
              aria-label="Tutup"
              className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-600 text-slate-700 hover:text-white font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
              <span>Tutup</span>
            </button>

            <div className="flex items-center gap-3 pr-20">
              <div className="w-11 h-11 rounded-2xl bg-[#001F3F] flex items-center justify-center text-white shadow-md shrink-0">
                <FileText className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#1e3a8a] border border-blue-200">
                  {previewTemplate.badge} · {previewTemplate.targetModule.toUpperCase()}
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                  {previewTemplate.title}
                </h2>
              </div>
            </div>

            <div className="w-full h-44 rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-inner">
              <div
                className="w-full h-full"
                dangerouslySetInnerHTML={{
                  __html:
                    previewTemplate.category === 'kad'
                      ? buildKadTemplateThumbnailSvg(
                          getKadTemplateById(previewTemplate.id),
                          `tmpl-modal-${previewTemplate.id}`
                        )
                      : buildTemplateThumbnailSvgMarkup(
                          previewTemplate.id,
                          previewTemplate.category,
                          previewTemplate.title,
                          previewTemplate.badge,
                          `modal-${previewTemplate.id}`
                        ),
                }}
              />
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Kandungan Penuh Sedia Digunakan:
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {previewTemplate.description}
              </p>
              <div className="pt-1 text-xs text-slate-600 font-medium">
                {previewTemplate.category === 'surat'
                  ? 'Merangkumi Header Rasmi, Jata, Rujukan, 4 Perenggan Penuh, Jadual Struktur, Tandatangan Digital & Cop Rasmi.'
                  : previewTemplate.category === 'lembar'
                  ? 'Merangkumi Banner Tajuk, KPI Ringkasan, 11 Baris Data Sampel Malaysia, Formula =SUM() / =AVERAGE() & Carta KPI.'
                  : previewTemplate.category === 'layar'
                  ? 'Merangkumi 4 Babak Video Penuh (Intro, Isi Utama, Transisi, Outro), Watak Manusia + Haiwan + Alam + Kartun, 56 Kesan Bunyi & Eksport WebM/MP4.'
                  : previewTemplate.category === 'kad'
                  ? 'Merangkumi Kad Jemputan Digital HTML5 interaktif dengan susun atur unik, motif SVG inline, muzik, galeri, peta lokasi, RSVP/ucapan & simpan ke Laci.'
                  : 'Merangkumi 6 Slaid Lengkap Beranimasi (Kulit, Pengenalan, Carta Data, Garis Masa 4-Langkah, Jadual & Penutup).'}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              {customTemplateIdSet.has(previewTemplate.id) && (
                <button
                  type="button"
                  onClick={() => handleDeleteSelectedTemplates(previewTemplate.id)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Padam Muat Naik</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Tutup
              </button>
              {previewTemplate.category === 'layar' && !previewTemplate.customData && (
                <button
                  type="button"
                  onClick={() => {
                    const tmplId = previewTemplate.id;
                    setPreviewTemplate(null);
                    setActiveVideoStudioTemplateId(tmplId);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Video className="w-4 h-4" />
                  <span>Pratonton &amp; Jana WebM/MP4</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const tmpl = previewTemplate;
                  setPreviewTemplate(null);
                  if (tmpl.category === 'layar' && !tmpl.customData && onEditVideoTemplateInLayar) {
                    onEditVideoTemplateInLayar(tmpl.id);
                    return;
                  }
                  handleUseTemplate(tmpl);
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#FA5500] hover:bg-[#D94600] transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>
                  {previewTemplate.category === 'layar'
                    ? 'Sunting di Modul Layar'
                    : 'Guna Templat Ini'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Video Generator & Live Preview Studio Modal for Layar Video Templates */}
      {activeVideoStudioTemplateId && (
        <TemplatVideoStudioModal
          initialTemplateId={activeVideoStudioTemplateId}
          onClose={() => setActiveVideoStudioTemplateId(null)}
          onOpenInLayarModule={(tmplId) => {
            setActiveVideoStudioTemplateId(null);
            if (onEditVideoTemplateInLayar) {
              onEditVideoTemplateInLayar(tmplId);
            } else {
              onSelectModule('layar');
            }
          }}
        />
      )}

      {/* Preview Modal for Unsur Asset */}
      {previewUnsur && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in font-[Arial,Helvetica,sans-serif]"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 relative">
            <button
              type="button"
              onClick={() => setPreviewUnsur(null)}
              aria-label="Tutup"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8">
              <span className="text-[11px] font-bold text-[#1e3a8a] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                {previewUnsur.categoryLabel}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-black mt-1.5 line-clamp-1">
                {previewUnsur.title}
              </h2>
            </div>

            <div className="w-full h-60 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center relative overflow-hidden shadow-inner">
              <img
                src={previewUnsur.fullImageUrl || previewUnsur.imageUrl}
                alt={previewUnsur.title}
                crossOrigin="anonymous"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.dataset.dslrFb || !previewUnsur.fallbackUrl) return;
                  target.dataset.dslrFb = '1';
                  target.src = previewUnsur.fallbackUrl;
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
              <p className="text-xs text-[#000000] font-bold">{previewUnsur.description}</p>
              <p className="text-[11px] text-slate-600">
                Standard &amp; Sumber:{' '}
                <strong className="text-[#1e3a8a]">
                  Fotografi DSLR · {previewUnsur.sourceProvider || 'Unsplash / Stock'} (Resolusi Penuh)
                </strong>
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              {customUnsurIdSet.has(previewUnsur.id) && (
                <button
                  type="button"
                  onClick={() => handleDeleteSelectedUnsur(previewUnsur.id)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Padam Muat Naik</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewUnsur(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const asset = previewUnsur;
                  setPreviewUnsur(null);
                  void handleUseUnsur(asset);
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#1e3a8a] hover:bg-[#001F3F] transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>Gunakan di Lukis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
