import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  MoreHorizontal,
  Plus,
  Film,
  Download,
  Upload,
  LayoutGrid,
  List,
  Archive,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  X,
  Link2,
  ChevronLeft,
  FileJson,
  FolderOpen,
} from 'lucide-react';
import { DeviceFolderBrowserModal } from './DeviceFolderBrowserModal';
import {
  ActiveModule,
  INITIAL_USER_PROFILE,
  MemoTask,
  SavedWork,
  SavedBentangWork,
  SavedLembarWork,
  SavedSuratWork,
  SavedLukisWork,
  SavedLayarWork,
  SavedPdfWork,
  SavedKadJemputanWork,
  TextScaleOption,
  UserProfile,
} from '../types/pejabat';
import { PejabatPermissionsState } from './MandatoryPermissionsGate';
import {
  PejabatActiveDraftsBundle,
  PejabatBackupDocument,
  PejabatBackupRecordMeta,
  PejabatReferenceBackupInfo,
  PejabatRestoredLiveState,
  applyPejabatBackupToDevice,
  canonicalJsonStringify,
  computeSha256Hex,
  exportFullPejabatBackupToDevice,
  loadLastBackupMeta,
  parseAndVerifyPejabatBackupFile,
  runAutoPejabatBackup,
} from '../utils/pejabatBackup';
import { LaciBoxIllustration } from './MainMenuScreen';
import { LaciWorkThumbnail } from './LaciWorkThumbnail';
import {
  registerLayarMediaObjectUrl,
  saveLayarMediaBlob,
  saveLayarProjectIsolated,
  setActiveLayarProjectId,
} from '../utils/offlineStorage';
import {
  parseExcelFileToRows,
  parseWordFileToSurat,
  splitHtmlIntoA4PageChunks,
  triggerReliableBlobDownload,
} from '../utils/fileOperations';
import { parsePresentationFileToBentang } from '../utils/bentangOperations';
import {
  parseExtendedBentangFile,
  parseExtendedLembarFile,
  parseExtendedSuratFile,
} from '../utils/multiFormatAndOcr';
import { loadImageFileToDataUrl } from '../utils/imageOperations';
import {
  importAiFileToLayer,
  importEpsFileToLayer,
  importSvgFileToLayer,
} from '../utils/lukisVectorOperations';
import { importPdfFileToPages } from '../utils/pdfModuleUtils';
import {
  ACCEPT_LACI_FILES,
  BENTANG_DOC_EXTENSIONS,
  IMAGE_EXTENSIONS,
  LAYAR_AUDIO_EXTENSIONS,
  LAYAR_VIDEO_EXTENSIONS,
  LEMBAR_DOC_EXTENSIONS,
  SURAT_DOC_EXTENSIONS,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  isValidPejabatProjectJsonText,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';
import {
  DEFAULT_BENTANG_MARGINS,
  DEFAULT_LEMBAR_MARGINS,
  DEFAULT_SURAT_MARGINS,
} from '../types/pejabat';
import { parseKadImportFile } from '../utils/kadJemputanGenerator';

export const LayarCircularIcon: React.FC = () => (
  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#F1F5F9] to-[#CBD5E1] border-2 border-[#94A3B8] flex items-center justify-center shadow-sm">
    <Film className="w-6 h-6 text-[#475569]" />
  </div>
);

interface LaciModuleProps {
  savedWorks: SavedWork[];
  onOpenWork: (work: SavedWork) => void;
  onDeleteWork: (id: string) => void;
  onDuplicateWork: (work: SavedWork) => void;
  onNewLembar: () => void;
  onNewSurat: () => void;
  onNavigateHome: () => void;
  onNavigateModule: (mod: ActiveModule) => void;
  onSelectModule?: (mod: ActiveModule) => void;
  onRequestKeluar: () => void;
  onSaveWork?: (work: SavedWork) => void;
  initialFilter?: 'all' | 'surat' | 'bentang' | 'lembar' | 'lukis' | 'layar' | 'pdf' | 'kad';
  userProfile?: UserProfile;
  onUpdateProfile?: (profile: UserProfile) => void;
  memoTasks?: MemoTask[];
  textScale?: TextScaleOption;
  permissions?: PejabatPermissionsState;
  onUpdatePermissions?: (next: PejabatPermissionsState) => void;
  activeDrafts?: Partial<PejabatActiveDraftsBundle>;
  onRestoreBackupState?: (restored: PejabatRestoredLiveState) => void;
}

const MODULE_DISPLAY_LABEL: Record<SavedWork['type'], string> = {
  bentang: 'Bentang',
  lukis: 'Lukis',
  lembar: 'Lembar',
  surat: 'Surat',
  layar: 'Layar',
  pdf: 'PDF',
  kad: 'Kad',
};

export const LaciModule: React.FC<LaciModuleProps> = ({
  savedWorks,
  onOpenWork,
  onDeleteWork,
  onDuplicateWork,
  onSaveWork,
  initialFilter = 'all',
  userProfile = INITIAL_USER_PROFILE,
  memoTasks = [],
  textScale = 'Asal',
  permissions,
  onUpdatePermissions,
  activeDrafts,
  onRestoreBackupState,
}) => {
  const [archiveFilter, setArchiveFilter] = useState<
    'all' | 'surat' | 'bentang' | 'lembar' | 'lukis' | 'layar' | 'pdf' | 'kad'
  >(initialFilter);

  useEffect(() => {
    setArchiveFilter(initialFilter);
    setViewMode('auto');
  }, [initialFilter]);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'auto' | 'gallery' | 'list'>('auto');
  const [activeContextWorkId, setActiveContextWorkId] = useState<string | null>(
    null
  );
  const listContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupImportInputRef = useRef<HTMLInputElement>(null);
  const backupRefInputRef = useRef<HTMLInputElement>(null);
  const [deviceFileNotice, setDeviceFileNotice] = useState<string | null>(null);
  const [isFolderBrowserOpen, setIsFolderBrowserOpen] = useState(false);

  // Sandaran (Backup & Restore) Modal State — tanpa kata laluan & tanpa ID profil sandaran
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [backupModalView, setBackupModalView] = useState<'main' | 'import'>(
    'main'
  );
  const [isBackupBusy, setIsBackupBusy] = useState(false);
  const [lastBackupMeta, setLastBackupMeta] =
    useState<PejabatBackupRecordMeta | null>(null);
  const [linkedRefBackup, setLinkedRefBackup] =
    useState<PejabatReferenceBackupInfo | null>(null);
  const [backupStatusNotice, setBackupStatusNotice] = useState<{
    kind: 'success' | 'info';
    title: string;
    detail?: string;
  } | null>(null);
  const [backupImportError, setBackupImportError] = useState<{
    title: string;
    detail: string;
  } | null>(null);
  const [selectedImportFile, setSelectedImportFile] = useState<File | null>(
    null
  );
  const [verifiedImportCandidate, setVerifiedImportCandidate] = useState<{
    document: PejabatBackupDocument;
    fileName: string;
    fileSizeBytes: number;
  } | null>(null);

  useEffect(() => {
    if (!isBackupModalOpen) return;
    let active = true;
    void loadLastBackupMeta().then((meta) => {
      if (active) setLastBackupMeta(meta);
    });
    return () => {
      active = false;
    };
  }, [isBackupModalOpen]);

  useEffect(() => {
    if (!isBackupModalOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !isBackupBusy) {
        setIsBackupModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBackupModalOpen, isBackupBusy]);

  const buildCollectInput = (overrideProfile?: UserProfile) => {
    const prof = overrideProfile || userProfile;
    return {
      savedWorks,
      memoTasks,
      userProfile: prof,
      textScale,
      permissions,
      activeDrafts,
    };
  };

  const handleOpenBackupDialog = () => {
    setBackupImportError(null);
    setVerifiedImportCandidate(null);
    setBackupStatusNotice(null);
    setSelectedImportFile(null);
    setBackupModalView('main');
    setIsBackupModalOpen(true);
  };

  const handleCloseBackupModal = () => {
    if (isBackupBusy) return;
    setIsBackupModalOpen(false);
  };

  const handleOpenImportSubView = () => {
    setBackupStatusNotice(null);
    setSelectedImportFile(null);
    setVerifiedImportCandidate(null);
    setBackupImportError(null);
    setBackupModalView('import');
  };

  const executeExportAllBackup = async () => {
    setIsBackupBusy(true);
    setBackupImportError(null);
    setVerifiedImportCandidate(null);
    try {
      const res = await exportFullPejabatBackupToDevice(buildCollectInput());
      setLastBackupMeta(res.meta);
      setBackupStatusNotice({
        kind: 'success',
        title: `Sandaran penuh berjaya dieksport: ${res.fileName}`,
        detail:
          'Fail sandaran .json berjaya dijana dengan semakan integriti SHA-256 (tanpa kata laluan dan tanpa ID).',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setBackupImportError({
        title: 'Gagal menjana fail sandaran Pejabat.',
        detail:
          msg || 'Sila cuba lagi atau pastikan storan peranti mencukupi.',
      });
    } finally {
      setIsBackupBusy(false);
    }
  };

  const executeAutoBackup = async () => {
    setIsBackupBusy(true);
    setBackupImportError(null);
    setVerifiedImportCandidate(null);
    try {
      const res = await runAutoPejabatBackup(
        buildCollectInput(),
        linkedRefBackup
      );
      setLastBackupMeta(res.meta);
      setBackupStatusNotice({
        kind: res.matched ? 'success' : 'info',
        title: res.matched
          ? `Sandaran Auto Dikemas Kini: ${res.fileName}`
          : `Sandaran Auto Baharu Dicipta: ${res.fileName}`,
        detail: res.statusMessage,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setBackupImportError({
        title: 'Gagal menjalankan Sandaran Auto Pejabat.',
        detail: msg || 'Sila cuba semula.',
      });
    } finally {
      setIsBackupBusy(false);
    }
  };

  const handleImportFileChosen = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (backupImportInputRef.current) backupImportInputRef.current.value = '';

    setSelectedImportFile(file);
    setVerifiedImportCandidate(null);
    setBackupImportError(null);
    setIsBackupBusy(true);

    try {
      const result = await parseAndVerifyPejabatBackupFile(file);
      if (!result.ok) {
        setBackupImportError({
          title: result.title,
          detail: result.detail,
        });
        return;
      }
      setVerifiedImportCandidate({
        document: result.document,
        fileName: result.fileName,
        fileSizeBytes: result.fileSizeBytes,
      });
    } finally {
      setIsBackupBusy(false);
    }
  };

  const handleLinkReferenceBackupFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (backupRefInputRef.current) backupRefInputRef.current.value = '';

    setIsBackupBusy(true);
    setBackupImportError(null);
    setBackupStatusNotice(null);
    try {
      const result = await parseAndVerifyPejabatBackupFile(file);
      if (!result.ok) {
        setBackupImportError({
          title: result.title,
          detail: `Fail rujukan "${file.name}" tidak sah: ${result.detail}`,
        });
        return;
      }
      const payloadHash = await computeSha256Hex(
        canonicalJsonStringify(result.document.payload)
      );
      const refInfo: PejabatReferenceBackupInfo = {
        fileName: result.fileName,
        exportedAt: result.document.exportedAt,
        checksum: result.document.checksum,
        payloadHash,
        profileSummary: result.document.profileSummary,
      };
      setLinkedRefBackup(refInfo);
      setBackupStatusNotice({
        kind: 'success',
        title: `Fail rujukan dipautkan (${refInfo.fileName})`,
        detail:
          'Fail sandaran .json rujukan disahkan. Tekan "Auto" untuk menjana fail sandaran kemas kini baharu.',
      });
    } finally {
      setIsBackupBusy(false);
    }
  };

  const handleConfirmRestoreBackup = async (mode: 'replace' | 'merge') => {
    if (!verifiedImportCandidate || isBackupBusy) return;
    setIsBackupBusy(true);
    setBackupImportError(null);
    try {
      const restored = await applyPejabatBackupToDevice(
        verifiedImportCandidate.document,
        mode,
        buildCollectInput(),
        verifiedImportCandidate.fileName
      );
      onRestoreBackupState?.(restored);
      const updatedMeta = await loadLastBackupMeta();
      setLastBackupMeta(updatedMeta);
      const restoredFileName = verifiedImportCandidate.fileName;

      setVerifiedImportCandidate(null);
      setSelectedImportFile(null);
      setBackupModalView('main');
      setBackupStatusNotice({
        kind: 'success',
        title:
          mode === 'replace'
            ? `Semua data Pejabat berjaya dipulihkan daripada "${restoredFileName}"`
            : `Data daripada "${restoredFileName}" berjaya digabungkan dengan selamat`,
        detail: `${restored.savedWorks.length} rekod Laci & ${restored.memoTasks.length} tugasan Kalendar kini aktif.`,
      });
    } catch {
      setBackupImportError({
        title: 'Pemulihan sandaran gagal diselesaikan.',
        detail: 'Data sedia ada dikekalkan tanpa perubahan penuh.',
      });
    } finally {
      setIsBackupBusy(false);
    }
  };

  const isVisualPriorityFilter =
    archiveFilter === 'bentang' ||
    archiveFilter === 'lukis' ||
    archiveFilter === 'layar';
  const effectiveViewMode: 'gallery' | 'list' =
    viewMode === 'auto'
      ? isVisualPriorityFilter
        ? 'gallery'
        : 'list'
      : viewMode;


  const processOpenedDeviceFile = async (file: File) => {
    const validation = validatePejabatFileForContext(file, 'laci');
    if (!validation.valid) {
      setDeviceFileNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
      notifyUnsupportedPejabatFile(file.name);
      return;
    }

    const ext = validation.ext;
    const baseTitle = file.name.replace(/\.[^/.]+$/, '') || 'Fail Pejabat';
    setDeviceFileNotice(null);

    const imageSet = new Set<string>(IMAGE_EXTENSIONS);
    const lembarSet = new Set<string>(LEMBAR_DOC_EXTENSIONS);
    const bentangSet = new Set<string>(BENTANG_DOC_EXTENSIONS);
    const suratSet = new Set<string>(SURAT_DOC_EXTENSIONS);
    const videoSet = new Set<string>(LAYAR_VIDEO_EXTENSIONS);
    const audioSet = new Set<string>(LAYAR_AUDIO_EXTENSIONS);

    // 1. Image & vector formats -> Open in Lukis
    if (imageSet.has(ext) || ext === 'eps' || ext === 'ai') {
      try {
        let loadedTitle = baseTitle;
        let loadedUrl = '';
        let loadedW = 960;
        let loadedH = 640;
        if (ext === 'svg') {
          const res = await importSvgFileToLayer(file);
          loadedTitle = res.title;
          loadedUrl = res.dataUrl;
          loadedW = res.width;
          loadedH = res.height;
        } else if (ext === 'eps') {
          const res = await importEpsFileToLayer(file);
          loadedTitle = res.title;
          loadedUrl = res.dataUrl;
          loadedW = res.width;
          loadedH = res.height;
        } else if (ext === 'ai') {
          const res = await importAiFileToLayer(file);
          loadedTitle = res.title;
          loadedUrl = res.dataUrl;
          loadedW = res.width;
          loadedH = res.height;
        } else {
          const loaded = await loadImageFileToDataUrl(file);
          loadedTitle = loaded.title || baseTitle;
          loadedUrl = loaded.dataUrl;
          loadedW = loaded.width || 960;
          loadedH = loaded.height || 640;
        }

        const mappedFmt: SavedLukisWork['fileFormat'] =
          ext === 'jpg' || ext === 'jpeg' || ext === 'jfif'
            ? 'jpg'
            : ext === 'webp'
            ? 'webp'
            : ext === 'gif'
            ? 'gif'
            : ext === 'bmp'
            ? 'bmp'
            : ext === 'tif' || ext === 'tiff'
            ? 'tif'
            : ext === 'raw'
            ? 'raw'
            : ext === 'heic'
            ? 'heic'
            : ext === 'heif'
            ? 'heif'
            : ext === 'svg'
            ? 'svg'
            : ext === 'eps'
            ? 'eps'
            : ext === 'ai'
            ? 'ai'
            : 'png';
        const newWork: SavedLukisWork = {
          id: `lukis-${Date.now()}`,
          type: 'lukis',
          title: loadedTitle || baseTitle,
          updatedAt: 'Baru dimuat naik dari peranti',
          imageDataUrl: loadedUrl,
          width: loadedW || 960,
          height: loadedH || 640,
          fileFormat: mappedFmt,
          collageCount: 4,
          collageSlots: [],
        };
        if (onSaveWork) onSaveWork(newWork);
        onOpenWork(newWork);
      } catch (err) {
        setDeviceFileNotice(
          err instanceof Error && err.message
            ? err.message
            : 'Gagal membaca fail gambar atau vektor yang dipilih.'
        );
      }
      return;
    }

    // 2. PDF files -> Open directly in PDF Module
    if (ext === 'pdf') {
      try {
        const { pages, orientation } = await importPdfFileToPages(file);
        const newPdfWork: SavedPdfWork = {
          id: `pdf-${Date.now()}`,
          type: 'pdf',
          title: baseTitle,
          fileFormat: 'pdf',
          updatedAt: 'Baru dimuat naik dari peranti',
          paperSize: 'a4',
          orientation,
          fontFamily: 'arial',
          fontSizePt: 12,
          lineSpacing: '1.5',
          pageColor: '#FFFFFF',
          pages,
          activePageIndex: 0,
          isBlankDocument: false,
        };
        if (onSaveWork) onSaveWork(newPdfWork);
        onOpenWork(newPdfWork);
      } catch {
        setDeviceFileNotice('Gagal membaca fail PDF. Pastikan fail PDF sah dan tidak berkunci.');
      }
      return;
    }

    // 3. Spreadsheets (xlsx, xls, xlsm, xlsb, ods, csv, numbers) -> Open in Lembar
    if (lembarSet.has(ext)) {
      try {
        const isExtendedLembar = ext === 'ods' || ext === 'numbers';
        const parsed = isExtendedLembar
          ? await parseExtendedLembarFile(file)
          : await parseExcelFileToRows(file);
        const firstSheet = parsed.sheets?.[0];
        const newWork: SavedLembarWork = {
          id: `lembar-${Date.now()}`,
          type: 'lembar',
          title: parsed.title || baseTitle,
          fileFormat: parsed.format,
          updatedAt: 'Baru dimuat naik dari peranti',
          rows: parsed.rows,
          columnCount: parsed.columnCount,
          cellStyles: parsed.cellStyles || firstSheet?.cellStyles || {},
          merges: parsed.merges || firstSheet?.merges || [],
          colWidths: parsed.colWidths || firstSheet?.colWidths || {},
          rowHeights: parsed.rowHeights || firstSheet?.rowHeights || {},
          margins: parsed.margins || firstSheet?.margins || { ...DEFAULT_LEMBAR_MARGINS },
          orientation:
            parsed.orientation ||
            firstSheet?.orientation ||
            (parsed.columnCount > 7 ? 'landscape' : 'portrait'),
          headerText: parsed.headerText || firstSheet?.headerText || '',
          footerText: parsed.footerText || firstSheet?.footerText || '',
          attachedImages: parsed.attachedImages || firstSheet?.attachedImages || [],
          sheets: parsed.sheets,
          activeSheetIndex: 0,
          isBlankSheet: true,
        };
        if (onSaveWork) onSaveWork(newWork);
        onOpenWork(newWork);
      } catch {
        setDeviceFileNotice(`Gagal membuka fail Lembar "${file.name}".`);
      }
      return;
    }

    // 4. Presentations (pptx, ppt, potx, pot, potm, ppsx, pps, odp, key) -> Open in Bentang
    if (bentangSet.has(ext)) {
      try {
        const isExtendedBentang = ext === 'odp' || ext === 'key';
        const parsed = isExtendedBentang
          ? await parseExtendedBentangFile(file)
          : await parsePresentationFileToBentang(file);
        const newWork: SavedBentangWork = {
          id: `bentang-${Date.now()}`,
          type: 'bentang',
          title: parsed.title || baseTitle,
          updatedAt: 'Baru dimuat naik dari peranti',
          slides: parsed.slides,
          activeSlideIndex: 0,
          fileFormat: parsed.format,
          margins: { ...DEFAULT_BENTANG_MARGINS },
          aspectRatio: '16:9',
          orientation: 'landscape',
          isBlankDeck: true,
        };
        if (onSaveWork) onSaveWork(newWork);
        onOpenWork(newWork);
      } catch {
        setDeviceFileNotice(`Gagal membuka fail Bentang "${file.name}".`);
      }
      return;
    }

    // 5. Video / Audio designated for Layar (mp4, webm, mov, mp3, wav, etc.) -> Save & Open in Layar
    if (videoSet.has(ext) || audioSet.has(ext)) {
      try {
        const projId = `layar-${Date.now()}`;
        const nowStr = new Date().toLocaleTimeString('ms-MY', {
          hour: '2-digit',
          minute: '2-digit',
        });
        const updatedAtStr = `Baru dimuat naik · ${nowStr}`;
        const isVideo = videoSet.has(ext);
        const blobKey = `${isVideo ? 'layar-vid' : 'layar-aud'}-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        await saveLayarMediaBlob(blobKey, file, {
          name: file.name,
          mimeType: file.type || (isVideo ? 'video/mp4' : 'audio/mpeg'),
        });
        const objectUrl = registerLayarMediaObjectUrl(blobKey, file);

        const baseClips = isVideo
          ? [
              {
                id: `base-vid-${Date.now()}`,
                src: objectUrl,
                mediaBlobKey: blobKey,
                mediaType: 'video' as const,
                color: '#1E293B',
                name: `VID · ${baseTitle}`,
                startTime: 0,
                endTime: 10,
              },
            ]
          : [
              {
                id: `base-clip-${Date.now()}`,
                src: null,
                color: '#1E293B',
                name: baseTitle,
                startTime: 0,
                endTime: 10,
              },
            ];

        const audioTracks = !isVideo
          ? [
              {
                id: `audio-upload-0-${Date.now()}`,
                slotIndex: 0 as const,
                name: baseTitle,
                sourceLabel: `Fail Audio (.${ext.toUpperCase()})`,
                volume: 0.85,
                muted: false,
                trimStart: 0,
                trimEnd: 10,
                duration: 10,
                waveformPeaks: Array.from({ length: 32 }, () => 0.45),
                bufferOffset: 0,
                mediaBlobKey: blobKey,
              },
            ]
          : [];

        const projectState = {
          projectId: projId,
          projectTitle: baseTitle,
          aspectRatio: '16:9' as const,
          playbackSpeed: 1,
          targetFps: 30 as const,
          playhead: 0,
          layers: [],
          baseClips,
          audioTracks,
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

        await saveLayarProjectIsolated(
          {
            id: projId,
            title: baseTitle,
            updatedAt: updatedAtStr,
            updatedAtMs: Date.now(),
            aspectRatio: '16:9',
            targetFps: '30',
            playbackSpeed: 1,
            playhead: 0,
            layerCount: 0,
            clipCount: baseClips.length,
            audioCount: audioTracks.length,
          },
          projectState
        );
        setActiveLayarProjectId(projId);

        const newLayarWork: SavedLayarWork = {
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
          clipCount: baseClips.length,
          audioCount: audioTracks.length,
          projectDataJson: JSON.stringify(projectState),
        };
        if (onSaveWork) onSaveWork(newLayarWork);
        onOpenWork(newLayarWork);
      } catch {
        setDeviceFileNotice(`Gagal menyimpan fail media "${file.name}" ke Laci.`);
      }
      return;
    }

    // 6. Layar / Kad Jemputan / Pejabat Project File (.layar or validated Pejabat .json)
    if (ext === 'layar' || ext === 'json') {
      try {
        const text = await file.text();
        try {
          const maybeBackup = JSON.parse(text) as { suite?: unknown };
          if (maybeBackup && maybeBackup.suite === 'pejabat') {
            setDeviceFileNotice(
              'Fail ini ialah fail sandaran penuh Pejabat. Sila tekan butang "Sandaran" -> "Import Pejabat dari Peranti" untuk memulihkan data.'
            );
            return;
          }
        } catch {
          // fall through to standard validator
        }
        if (ext === 'json') {
          try {
            const parsedKad = await parseKadImportFile(file);
            if (parsedKad) {
              const kadWork: SavedKadJemputanWork = {
                id: `kad-${Date.now()}`,
                type: 'kad',
                title: `${parsedKad.title || 'Kad'} · ${parsedKad.shortCoupleName || baseTitle}`,
                fileFormat: 'json',
                updatedAt: 'Baru dimuat naik dari peranti',
                kadData: parsedKad,
              };
              if (onSaveWork) onSaveWork(kadWork);
              onOpenWork(kadWork);
              return;
            }
          } catch {
            // fall through to standard Pejabat JSON validator
          }
        }
        const jsonCheck = isValidPejabatProjectJsonText(text);
        if (!jsonCheck.valid || !jsonCheck.parsed) {
          setDeviceFileNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
          notifyUnsupportedPejabatFile(file.name);
          return;
        }
        const parsed = jsonCheck.parsed;
        if (jsonCheck.kind === 'layar') {
          const payload = (
            parsed.projectState && typeof parsed.projectState === 'object'
              ? parsed.projectState
              : parsed
          ) as Record<string, unknown>;
          const projId =
            (typeof payload.projectId === 'string' && payload.projectId) ||
            (typeof parsed.id === 'string' && parsed.id) ||
            `layar-proj-${Date.now()}`;
          const projTitle =
            (typeof payload.projectTitle === 'string' && payload.projectTitle) ||
            (typeof parsed.title === 'string' && parsed.title) ||
            baseTitle ||
            'Projek Layar Import';
          const nowStr = new Date().toLocaleTimeString('ms-MY', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const updatedAtStr = `Diimport · ${nowStr}`;
          const normalizedState: Record<string, unknown> = {
            ...payload,
            projectId: projId,
            projectTitle: projTitle,
            updatedAt: updatedAtStr,
          };
          const aspectRatio =
            (typeof normalizedState.aspectRatio === 'string'
              ? normalizedState.aspectRatio
              : '16:9') as SavedLayarWork['aspectRatio'];
          const targetFps = String(normalizedState.targetFps || '30') as SavedLayarWork['targetFps'];
          const playbackSpeed =
            typeof normalizedState.playbackSpeed === 'number' ? normalizedState.playbackSpeed : 1;
          const playhead =
            typeof normalizedState.playhead === 'number' ? normalizedState.playhead : 0;
          const layerCount = Array.isArray(normalizedState.layers) ? normalizedState.layers.length : 0;
          const clipCount = Array.isArray(normalizedState.baseClips)
            ? normalizedState.baseClips.length
            : 0;
          const audioCount = Array.isArray(normalizedState.audioTracks)
            ? normalizedState.audioTracks.length
            : 0;
          const thumb =
            (typeof normalizedState.thumbnailDataUrl === 'string'
              ? normalizedState.thumbnailDataUrl
              : undefined) ||
            (typeof parsed.thumbnailDataUrl === 'string' ? parsed.thumbnailDataUrl : undefined);

          void saveLayarProjectIsolated(
            {
              id: projId,
              title: projTitle,
              updatedAt: updatedAtStr,
              updatedAtMs: Date.now(),
              aspectRatio: aspectRatio || '16:9',
              targetFps: targetFps || '30',
              playbackSpeed,
              playhead,
              layerCount,
              clipCount,
              audioCount,
              thumbnailDataUrl: thumb,
            },
            normalizedState
          );
          setActiveLayarProjectId(projId);
          const layarWork: SavedLayarWork = {
            id: projId,
            type: 'layar',
            title: projTitle,
            fileFormat: 'layar',
            updatedAt: updatedAtStr,
            aspectRatio,
            targetFps,
            playbackSpeed,
            playhead,
            layerCount,
            clipCount,
            audioCount,
            thumbnailDataUrl: thumb,
            projectDataJson: JSON.stringify(normalizedState),
          };
          if (onSaveWork) onSaveWork(layarWork);
          onOpenWork(layarWork);
          return;
        }
        const savedWorkObj = parsed as unknown as SavedWork;
        if (onSaveWork) onSaveWork(savedWorkObj);
        onOpenWork(savedWorkObj);
      } catch {
        setDeviceFileNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
      }
      return;
    }

    // 7. Rich Text Documents (docx, doc, dotx, dot, odt, rtf, pages, txt, md, html, htm) -> Open in Surat
    if (suratSet.has(ext)) {
      try {
        let resolvedTitle = baseTitle;
        let resolvedSubject = '';
        let resolvedBodyHtml = '';
        let resolvedFormat: SavedSuratWork['fileFormat'] = 'docx';
        let resolvedMargins = { ...DEFAULT_SURAT_MARGINS };
        let resolvedOrientation: 'portrait' | 'landscape' = 'portrait';

        if (ext === 'txt' || ext === 'md') {
          const textContent = await file.text();
          const esc = (raw: string) =>
            raw
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
          resolvedBodyHtml =
            textContent
              .replace(/\r\n?/g, '\n')
              .split('\n')
              .map((line) => (line.trim().length > 0 ? `<p>${esc(line)}</p>` : '<p><br/></p>'))
              .join('') || '<p></p>';
          resolvedFormat = 'txt';
        } else if (ext === 'html' || ext === 'htm') {
          const rawHtml = await file.text();
          if (rawHtml.includes('id="pejabat-kad-data"')) {
            const parsedKad = await parseKadImportFile(file);
            if (parsedKad) {
              const kadWork: SavedKadJemputanWork = {
                id: `kad-${Date.now()}`,
                type: 'kad',
                title: `${parsedKad.title || 'Kad'} · ${parsedKad.shortCoupleName || baseTitle}`,
                fileFormat: 'html',
                updatedAt: 'Baru dimuat naik dari peranti',
                kadData: parsedKad,
              };
              if (onSaveWork) onSaveWork(kadWork);
              onOpenWork(kadWork);
              return;
            }
          }
          const bodyMatch = rawHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
          resolvedBodyHtml = (bodyMatch ? bodyMatch[1] : rawHtml)
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<style[\s\S]*?<\/style>/gi, '')
            .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
            .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
          resolvedFormat = 'docx';
        } else if (ext === 'odt' || ext === 'pages') {
          const extParsed = await parseExtendedSuratFile(file);
          resolvedTitle = extParsed.title || baseTitle;
          resolvedSubject = extParsed.subject || '';
          resolvedBodyHtml = extParsed.bodyHtml || '';
          resolvedFormat = extParsed.format;
        } else {
          const parsed = await parseWordFileToSurat(file);
          resolvedTitle = parsed.title || baseTitle;
          resolvedSubject = parsed.subject || '';
          resolvedBodyHtml = parsed.bodyHtml || '';
          resolvedFormat = parsed.format;
          if (parsed.margins) resolvedMargins = { ...parsed.margins };
          if (parsed.orientation) resolvedOrientation = parsed.orientation;
        }

        const chunks = splitHtmlIntoA4PageChunks(resolvedBodyHtml || '<p></p>');
        const pages = chunks.map((chunkHtml, idx) => ({
          id: `surat-page-${Date.now()}-${idx + 1}`,
          pageNumber: idx + 1,
          bodyHtml: chunkHtml || '<p></p>',
          pageColor: '#FFFFFF',
          backgroundTransparency: 0,
        }));

        const newWork: SavedSuratWork = {
          id: `surat-${Date.now()}`,
          type: 'surat',
          title: resolvedTitle,
          fileFormat: resolvedFormat,
          updatedAt: 'Baru dimuat naik dari peranti',
          senderName: '',
          senderAddress: '',
          recipientTitle: '',
          recipientAddress: '',
          dateText: '',
          salutation: '',
          subject: resolvedSubject || resolvedTitle,
          bodyHtml: pages[0]?.bodyHtml || resolvedBodyHtml,
          motto: '',
          signOffName: '',
          signOffRole: '',
          fontFamily: 'serif',
          fontSize: '12pt',
          margins: resolvedMargins,
          orientation: resolvedOrientation,
          pages,
          activePageIndex: 0,
        };
        if (onSaveWork) onSaveWork(newWork);
        onOpenWork(newWork);
      } catch {
        setDeviceFileNotice(`Gagal membuka dokumen "${file.name}".`);
      }
      return;
    }

    setDeviceFileNotice(UNSUPPORTED_FILE_INFO_MESSAGE);
    notifyUnsupportedPejabatFile(file.name);
  };

  const handleOpenDeviceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (fileInputRef.current) fileInputRef.current.value = '';
    await processOpenedDeviceFile(file);
  };

  // Close pop-up menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        listContainerRef.current &&
        !listContainerRef.current.contains(e.target as Node)
      ) {
        setActiveContextWorkId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredWorks = useMemo(() => {
    return savedWorks.filter((work) => {
      const matchesType =
        archiveFilter === 'all' || work.type === archiveFilter;
      const matchesQuery =
        !searchQuery.trim() ||
        work.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        work.updatedAt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (MODULE_DISPLAY_LABEL[work.type] || '')
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchesType && matchesQuery;
    });
  }, [savedWorks, archiveFilter, searchQuery]);

  const suratCount = savedWorks.filter((w) => w.type === 'surat').length;
  const bentangCount = savedWorks.filter((w) => w.type === 'bentang').length;
  const lembarCount = savedWorks.filter((w) => w.type === 'lembar').length;
  const lukisCount = savedWorks.filter((w) => w.type === 'lukis').length;
  const layarCount = savedWorks.filter((w) => w.type === 'layar').length;
  const pdfCount = savedWorks.filter((w) => w.type === 'pdf').length;
  const kadCount = savedWorks.filter((w) => w.type === 'kad').length;

  const getWorkExtension = (work: SavedWork): string => {
    if (work.type === 'lembar') return work.fileFormat || 'xlsx';
    if (work.type === 'surat') return work.fileFormat || 'docx';
    if (work.type === 'bentang')
      return (work as SavedBentangWork).fileFormat || 'pptx';
    if (work.type === 'layar') return 'layar';
    if (work.type === 'pdf') return 'pdf';
    if (work.type === 'kad') return work.fileFormat || 'html';
    return work.fileFormat || 'png';
  };

  const formatUpdatedSubtitle = (work: SavedWork): string => {
    const raw = (work.updatedAt || '').trim();
    const moduleName = MODULE_DISPLAY_LABEL[work.type] || 'Pejabat';
    if (work.type === 'layar') {
      const lw = work as SavedLayarWork;
      const ratio = lw.aspectRatio || '16:9';
      const fps = lw.targetFps === 'unlimited' ? 'Unlimited FPS' : `${lw.targetFps || '30'} FPS`;
      return `${moduleName} (${ratio} · ${fps}) • ${raw || 'Draf Tersimpan'}`;
    }
    if (!raw) return `${moduleName} • Baru dicipta`;
    if (/^dikemaskini/i.test(raw)) return `${moduleName} • ${raw}`;
    return `${moduleName} • Dikemaskini ${raw}`;
  };

  const handleExportLayarWorkJson = (work: SavedLayarWork) => {
    const rawJson =
      work.projectDataJson ||
      JSON.stringify(
        {
          format: 'pejabat-layar-project-v1',
          exportedAt: new Date().toISOString(),
          id: work.id,
          title: work.title,
          aspectRatio: work.aspectRatio || '16:9',
          targetFps: work.targetFps || '30',
        },
        null,
        2
      );
    const blob = new Blob([rawJson], { type: 'application/json' });
    const safeName = (work.title || 'projek-layar')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    triggerReliableBlobDownload(
      blob,
      `${safeName || 'projek-layar'}.layar`,
      15000
    );
  };

  return (
    <>
      <div className="max-w-4xl mx-auto">
        {/* Main Laci Card matching mockup with Pejabat colors & typography */}
        <div className="bg-white/95 backdrop-blur-md rounded-[28px] border border-white/80 shadow-[0_14px_38px_rgba(30,41,59,0.08)] p-4 sm:p-6 space-y-4">
          {/* Header: Drawer Icon + Laci */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-11 h-9 flex items-center justify-center shrink-0 [&>svg]:w-full [&>svg]:h-full">
                <LaciBoxIllustration />
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] truncate">
                Laci
              </h1>
            </div>

            {/* Action buttons: Sandaran on the left of Muat naik */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenBackupDialog}
                title="Sandaran & pulihkan semua data Pejabat (.json)"
                aria-label="Sandaran data Pejabat"
                className="inline-flex min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#EEF2FF] hover:bg-[#040D54] text-[#040D54] hover:text-white text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs active:scale-95"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Sandaran</span>
              </button>

              {/* Hidden device storage file input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => void handleOpenDeviceFile(e)}
                className="hidden"
                accept={ACCEPT_LACI_FILES}
              />
              <button
                type="button"
                onClick={() => setIsFolderBrowserOpen(true)}
                title="Buka dan layari fail terus daripada folder peranti"
                aria-label="Buka folder peranti"
                className="inline-flex min-h-[36px] px-3 py-1.5 rounded-full bg-[#EEF2FF] hover:bg-[#3B71F6] text-[#040D54] hover:text-white text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs active:scale-95"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Folder</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Buka fail dalam storan peranti (termasuk fail projek .layar)"
                aria-label="Buka fail dalam storan peranti"
                className="inline-flex min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#EEF2FF] hover:bg-[#3B71F6] text-[#040D54] hover:text-white text-xs font-bold items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>muat naik</span>
              </button>
            </div>
          </div>

          {deviceFileNotice && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-900 flex items-center justify-between">
              <span>{deviceFileNotice}</span>
              <button
                type="button"
                onClick={() => setDeviceFileNotice(null)}
                className="text-amber-700 font-bold cursor-pointer ml-2"
              >
                ✕
              </button>
            </div>
          )}

          {/* Search Pill */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari dokumen atau projek Layar anda..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-white rounded-full border border-indigo-200/90 shadow-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
            />
          </div>

          {/* Filter Pills in Mockup Order: Semua, Surat, Bentang, Lembar, Lukis, Layar */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {
                  id: 'all',
                  label: `Semua (${savedWorks.length})`,
                  activeCls: 'bg-[#040D54] text-white shadow-sm',
                },
                {
                  id: 'surat',
                  label: `Surat (${suratCount})`,
                  activeCls: 'bg-[#3B71F6] text-white shadow-sm',
                },
                {
                  id: 'bentang',
                  label: `Bentang (${bentangCount})`,
                  activeCls: 'bg-[#FA5500] text-white shadow-sm',
                },
                {
                  id: 'lembar',
                  label: `Lembar (${lembarCount})`,
                  activeCls: 'bg-[#179448] text-white shadow-sm',
                },
                {
                  id: 'lukis',
                  label: `Lukis (${lukisCount})`,
                  activeCls: 'bg-[#C026D3] text-white shadow-sm',
                },
                {
                  id: 'pdf',
                  label: `PDF (${pdfCount})`,
                  activeCls: 'bg-[#86EFAC] text-[#064E3B] ring-2 ring-[#10B981] shadow-sm',
                },
                {
                  id: 'layar',
                  label: `Layar (${layarCount})`,
                  activeCls: 'bg-[#1E2229] text-[#2ECC71] ring-2 ring-[#2ECC71] shadow-sm',
                },
                {
                  id: 'kad',
                  label: `Kad (${kadCount})`,
                  activeCls: 'bg-[#7C3AED] text-white shadow-sm',
                },
              ] as const
            ).map((pill) => {
              const isActive = archiveFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setArchiveFilter(pill.id);
                    setViewMode('auto');
                  }}
                  className={`min-h-[34px] px-3.5 py-1 text-xs sm:text-[13px] font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? pill.activeCls
                      : 'bg-[#EEF2FF] text-[#1E293B] hover:bg-indigo-100'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Section Title + Gallery/List Thumbnail View Switcher */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] truncate">
              {archiveFilter === 'layar'
                ? 'Arkib Projek & Draf Video Layar (.layar)'
                : archiveFilter === 'bentang'
                ? 'Arkib Slaid Bentang'
                : archiveFilter === 'lukis'
                ? 'Arkib Karya & Imej Lukis'
                : archiveFilter === 'kad'
                ? 'Arkib Kad'
                : 'Arkib Fail Tersimpan'}
            </h2>

            <div className="inline-flex items-center rounded-xl bg-[#EEF2FF] p-0.5 border border-indigo-200/70 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                title="Paparan Galeri Thumbnail Besar"
                aria-label="Paparan Galeri Thumbnail"
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  effectiveViewMode === 'gallery'
                    ? 'bg-[#040D54] text-white shadow-xs'
                    : 'text-[#1E293B] hover:text-[#040D54]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Galeri</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                title="Paparan Senarai dengan Thumbnail"
                aria-label="Paparan Senarai Thumbnail"
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                  effectiveViewMode === 'list'
                    ? 'bg-[#040D54] text-white shadow-xs'
                    : 'text-[#1E293B] hover:text-[#040D54]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Senarai</span>
              </button>
            </div>
          </div>

          {/* Archive Cards with Rich Visual Preview Thumbnails */}
          {filteredWorks.length === 0 ? (
            <div className="rounded-2xl border border-indigo-100 bg-[#F8FAFF] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#1E293B]">
                Tiada fail ditemui dalam Laci bagi tapisan ini.
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Anda boleh mencipta fail atau projek baharu dalam modul Surat, Bentang,
                Lembar, Lukis, PDF, Layar atau Kad.
              </p>
            </div>
          ) : (
            <div
              ref={listContainerRef}
              className={
                effectiveViewMode === 'gallery'
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                  : 'space-y-3'
              }
            >
              {filteredWorks.map((work) => {
                const ext = getWorkExtension(work);
                const fullFileName = `${work.title || 'Tanpa Tajuk'}.${ext}`;
                const subtitle = formatUpdatedSubtitle(work);
                const isMenuOpen = activeContextWorkId === work.id;
                const isGalleryCard = effectiveViewMode === 'gallery';

                return (
                  <div key={work.id} className="relative">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => onOpenWork(work)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenWork(work);
                        }
                      }}
                      className={`w-full rounded-[20px] transition-all select-none cursor-pointer ${
                        isGalleryCard
                          ? 'p-3 flex flex-col gap-2.5'
                          : 'p-2.5 sm:p-3 flex items-center gap-3 sm:gap-3.5'
                      } ${
                        isMenuOpen
                          ? 'bg-white border-2 border-[#3B71F6] shadow-[0_12px_26px_rgba(59,113,246,0.18)]'
                          : 'bg-white border border-indigo-100/90 shadow-[0_6px_18px_rgba(30,41,59,0.06)] hover:border-indigo-200 hover:shadow-[0_10px_24px_rgba(59,113,246,0.12)]'
                      }`}
                    >
                      {/* Visual Preview Thumbnail */}
                      <LaciWorkThumbnail
                        work={work}
                        variant={isGalleryCard ? 'gallery' : 'compact'}
                      />

                      {/* Title + Subtitle + Overflow Action Dots */}
                      <div
                        className={`flex items-center gap-2 min-w-0 ${
                          isGalleryCard ? 'w-full px-0.5' : 'flex-1'
                        }`}
                      >
                        <div className="flex-1 min-w-0 text-left">
                          <p
                            data-no-translate="true"
                            className="text-sm sm:text-[15px] font-bold text-[#0F172A] leading-snug line-clamp-2 break-words"
                          >
                            {fullFileName}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5 truncate">
                            {subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-label={`Tindakan untuk ${fullFileName}`}
                          aria-expanded={isMenuOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveContextWorkId((prev) =>
                              prev === work.id ? null : work.id
                            );
                          }}
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-[#EEF2FF] transition-colors shrink-0 cursor-pointer"
                        >
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Action Popover */}
                    {isMenuOpen && (
                      <div
                        role="menu"
                        aria-label={`Menu fail ${fullFileName}`}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-3 top-full mt-1.5 z-30 w-48 bg-white rounded-2xl p-1.5 border border-indigo-100 shadow-[0_16px_36px_rgba(30,41,59,0.18)] flex flex-col gap-0.5"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveContextWorkId(null);
                            onOpenWork(work);
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-[#1E293B] hover:bg-[#3B71F6] hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <span aria-hidden="true">↗</span>
                          <span>Buka Fail</span>
                        </button>

                        {work.type === 'layar' && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setActiveContextWorkId(null);
                              handleExportLayarWorkJson(work as SavedLayarWork);
                            }}
                            className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-[#1E293B] hover:bg-[#2ECC71] hover:text-slate-950 flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 shrink-0" />
                            <span>Eksport .layar</span>
                          </button>
                        )}

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveContextWorkId(null);
                            onDuplicateWork(work);
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-[#1E293B] hover:bg-[#3B71F6] hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <span aria-hidden="true">❐</span>
                          <span>Salin</span>
                        </button>

                        <div className="my-0.5 border-t border-slate-100" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveContextWorkId(null);
                            onDeleteWork(work.id);
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-600 hover:bg-rose-600 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <span aria-hidden="true">🗑</span>
                          <span>Padam</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sandaran Pejabat Dialog (2 Views: Main Sandaran & Import Pejabat dari Peranti — Tanpa Kata Laluan & Tanpa ID) */}
      {isBackupModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            backupModalView === 'import'
              ? 'Import Pejabat dari Peranti'
              : 'Sandaran Pejabat'
          }
          onClick={handleCloseBackupModal}
          className="fixed inset-0 z-[10020] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-indigo-200 max-h-[92dvh] overflow-y-auto rounded-[28px] shadow-[0_24px_60px_rgba(4,13,84,0.28)]"
          >
            {/* Hidden file inputs for Import and optional Reference .json */}
            <input
              ref={backupImportInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => void handleImportFileChosen(e)}
            />
            <input
              ref={backupRefInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => void handleLinkReferenceBackupFile(e)}
            />

            {/* VIEW 1: MAIN SANDARAN DIALOG */}
            {backupModalView === 'main' && (
              <>
                <div className="bg-gradient-to-r from-[#040D54] to-[#1B3B8B] text-white px-5 py-4 flex items-center justify-between gap-3 rounded-t-[27px]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Archive className="w-4 h-4 text-amber-200" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-extrabold tracking-tight truncate">
                        Sandaran Pejabat
                      </h2>
                      <p className="text-[11px] text-indigo-100 truncate">
                        Eksport, Import &amp; Semakan Integriti Fail (.json)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseBackupModal}
                    aria-label="Tutup dialog Sandaran"
                    className="min-h-[34px] min-w-[34px] rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  {/* Device Last Backup Info Card */}
                  <div className="rounded-2xl border border-indigo-100 bg-[#F8FAFF] p-3.5 space-y-2.5 text-xs">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-indigo-100/80">
                      <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-indigo-200 bg-[#E5E0FA] shrink-0 flex items-center justify-center">
                        {userProfile?.avatarDataUrl ? (
                          <img
                            src={userProfile.avatarDataUrl}
                            alt="Avatar Profil"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-[#040D54]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#040D54] truncate">
                          {userProfile?.fullName?.trim() || 'Sandaran Peranti'}
                        </p>
                        <p className="text-[11px] text-slate-600 truncate">
                          Fail sandaran .json dijana terus tanpa kata laluan dan tanpa ID.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-slate-500">
                        Sandaran Terakhir Peranti:
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#3B71F6] truncate max-w-[240px]">
                        {lastBackupMeta
                          ? lastBackupMeta.lastFileName
                          : 'Belum ada rekod'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-indigo-100/80">
                      <button
                        type="button"
                        disabled={isBackupBusy}
                        onClick={() => backupRefInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#2952C2] hover:underline cursor-pointer disabled:opacity-50"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>
                          {linkedRefBackup
                            ? `Fail rujukan: ${linkedRefBackup.fileName} (Tukar)`
                            : 'Pautkan fail sandaran .json rujukan untuk Auto (Pilihan)'}
                        </span>
                      </button>
                      {linkedRefBackup && (
                        <button
                          type="button"
                          onClick={() => setLinkedRefBackup(null)}
                          className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          Nyahpaut
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Validation Error / Alert Box */}
                  {backupImportError && (
                    <div
                      role="alert"
                      className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div className="space-y-1 flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-rose-900 leading-snug">
                            {backupImportError.title}
                          </p>
                          <p className="text-xs font-medium text-rose-800 leading-relaxed">
                            Punca: {backupImportError.detail}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setBackupImportError(null)}
                          className="min-h-[34px] px-4 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Tutup
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Success / Status Feedback Banner */}
                  {backupStatusNotice && (
                    <div
                      role="status"
                      className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${
                        backupStatusNotice.kind === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-indigo-50 border-indigo-200 text-[#040D54]'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          backupStatusNotice.kind === 'success'
                            ? 'text-emerald-600'
                            : 'text-[#3B71F6]'
                        }`}
                      />
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <p className="text-xs font-extrabold leading-snug break-words">
                          {backupStatusNotice.title}
                        </p>
                        {backupStatusNotice.detail && (
                          <p className="text-[11px] opacity-90 leading-relaxed break-words">
                            {backupStatusNotice.detail}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setBackupStatusNotice(null)}
                        aria-label="Tutup status"
                        className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Two Main Buttons: Eksport semua ke peranti & Import Pejabat dari Peranti */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isBackupBusy}
                      onClick={() => void executeExportAllBackup()}
                      className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(59,113,246,0.28)] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>Eksport semua ke peranti</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBackupBusy}
                      onClick={handleOpenImportSubView}
                      className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#040D54] hover:bg-[#1B3B8B] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(4,13,84,0.22)] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4 shrink-0" />
                      <span>Import Pejabat dari Peranti</span>
                    </button>
                  </div>

                  {/* "Auto" Button Directly Below the Two Main Buttons */}
                  <button
                    type="button"
                    disabled={isBackupBusy}
                    onClick={() => void executeAutoBackup()}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl border-2 border-[#3B71F6]/35 bg-[#EEF2FF] hover:bg-[#3B71F6] text-[#040D54] hover:text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-4 h-4 shrink-0 ${
                        isBackupBusy ? 'animate-spin' : ''
                      }`}
                    />
                    <span>Auto</span>
                  </button>
                </div>
              </>
            )}

            {/* VIEW 2: IMPORT PEJABAT DARI PERANTI (Direct JSON + SHA-256 Verification, No Password & No ID) */}
            {backupModalView === 'import' && (
              <>
                <div className="bg-gradient-to-r from-[#040D54] to-[#1B3B8B] text-white px-5 py-4 flex items-center justify-between gap-3 rounded-t-[27px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      disabled={isBackupBusy}
                      onClick={() => {
                        setBackupImportError(null);
                        setVerifiedImportCandidate(null);
                        setSelectedImportFile(null);
                        setBackupModalView('main');
                      }}
                      aria-label="Kembali"
                      className="min-h-[34px] min-w-[34px] rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="text-base font-extrabold tracking-tight truncate">
                        Import Pejabat dari Peranti
                      </h2>
                      <p className="text-[11px] text-indigo-100 truncate">
                        Pilih fail .json · Semakan Struktur &amp; Checksum SHA-256
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseBackupModal}
                    aria-label="Tutup dialog Import"
                    className="min-h-[34px] min-w-[34px] rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  {/* Validation Error / Tampering Alert Box */}
                  {backupImportError && (
                    <div
                      role="alert"
                      className="rounded-2xl border-2 border-rose-200 bg-rose-50 p-4 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div className="space-y-1 flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-rose-900 leading-snug">
                            {backupImportError.title}
                          </p>
                          <p className="text-xs font-medium text-rose-800 leading-relaxed">
                            Punca: {backupImportError.detail}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setBackupImportError(null)}
                          className="min-h-[34px] px-4 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          Tutup
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Verified Import Preview & Safe Replace/Merge Confirmation */}
                  {verifiedImportCandidate ? (
                    <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/75 p-4 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                        <div className="space-y-1 flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-extrabold text-emerald-950">
                            Fail Sandaran Disahkan (Struktur JSON &amp; Checksum Sah)
                          </p>
                          <p className="text-[11px] font-mono text-emerald-900 break-all">
                            Fail: {verifiedImportCandidate.fileName}
                            {verifiedImportCandidate.document.exportedAt
                              ? ` · ${new Date(
                                  verifiedImportCandidate.document.exportedAt
                                ).toLocaleString('ms-MY', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}`
                              : ''}
                          </p>
                          <p className="text-xs text-emerald-900">
                            Kandungan:{' '}
                            <strong>
                              {
                                verifiedImportCandidate.document.payload.laci
                                  .savedWorks.length
                              }
                            </strong>{' '}
                            fail Laci,{' '}
                            <strong>
                              {verifiedImportCandidate.document.payload.kalendar
                                ?.memoTasks?.length || 0}
                            </strong>{' '}
                            acara Kalendar, dan{' '}
                            <strong>
                              {verifiedImportCandidate.document.payload.layar
                                ?.projectsIndex?.length || 0}
                            </strong>{' '}
                            projek Layar.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBackupBusy}
                          onClick={() => void handleConfirmRestoreBackup('merge')}
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Gabung Dengan Data Sedia Ada
                        </button>
                        <button
                          type="button"
                          disabled={isBackupBusy}
                          onClick={() =>
                            void handleConfirmRestoreBackup('replace')
                          }
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-[#040D54] hover:bg-[#1B3B8B] text-white text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Ganti Semua Data Semasa
                        </button>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={isBackupBusy}
                          onClick={() => {
                            setVerifiedImportCandidate(null);
                            setSelectedImportFile(null);
                          }}
                          className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Pilih Fail Lain
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#040D54]">
                          Fail Sandaran Pejabat (.json)
                        </label>
                        <button
                          type="button"
                          disabled={isBackupBusy}
                          onClick={() => backupImportInputRef.current?.click()}
                          className="w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 border-dashed border-indigo-300 bg-[#F8FAFF] hover:bg-[#EEF2FF] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileJson className="w-5 h-5 text-[#3B71F6] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-extrabold text-[#040D54] truncate">
                                {isBackupBusy
                                  ? 'Menyemak fail sandaran...'
                                  : selectedImportFile
                                  ? selectedImportFile.name
                                  : 'Pilih fail sandaran (.json) dari peranti'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {selectedImportFile
                                  ? `${Math.max(1, Math.round(selectedImportFile.size / 1024))} KB · Klik untuk tukar fail`
                                  : 'Contoh: pejabat291126ab78z.json (fail lama atau terkini)'}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-extrabold text-[#3B71F6] whitespace-nowrap shrink-0">
                            {selectedImportFile ? 'Tukar' : 'Pilih'}
                          </span>
                        </button>
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          Tiada kata laluan atau ID diperlukan. Fail akan disemak secara automatik berdasarkan struktur JSON dan checksum SHA-256 sebelum dipulihkan.
                        </p>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={isBackupBusy}
                          onClick={() => setBackupModalView('main')}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Kembali
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <DeviceFolderBrowserModal
        isOpen={isFolderBrowserOpen}
        onClose={() => setIsFolderBrowserOpen(false)}
        context="laci"
        title="Buka Folder Peranti (Laci)"
        subtitle="Pilih folder di peranti untuk melayari dokumen, gambar, PDF, audio atau video terus ke Pejabat."
        multiSelect={false}
        onSelectFiles={(files) => {
          if (files[0]) {
            void processOpenedDeviceFile(files[0]);
          }
        }}
        onFolderAccessGranted={(info) => {
          setDeviceFileNotice(
            `Folder peranti "${info.folderName}" kini bersambung (${info.fileCount ?? 0} fail).`
          );
          if (onUpdatePermissions && permissions && !permissions.deviceFolder) {
            onUpdatePermissions({ ...permissions, deviceFolder: true });
          }
        }}
      />
    </>
  );
};


