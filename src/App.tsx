/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Power,
  Home,
  Undo2,
  Redo2,
  Inbox,
  Calendar as CalendarIcon,
  Settings,
  LogOut,
  Layers,
  LayoutTemplate,
  SlidersHorizontal,
  X,
  Film,
  ChevronDown,
  FolderOpen,
  Save,
  Download,
  Loader2,
  Check,
  Trash2,
} from 'lucide-react';
import {
  ActiveModule,
  TextScaleOption,
  SavedWork,
  SavedLembarWork,
  SavedSuratWork,
  SavedBentangWork,
  SavedLukisWork,
  SavedLayarWork,
  SavedPdfWork,
  SavedKadJemputanWork,
  MemoTask,
  UserProfile,
  SuratPageItem,
  DEFAULT_LEMBAR_MARGINS,
  DEFAULT_SURAT_MARGINS,
  DEFAULT_BENTANG_MARGINS,
  INITIAL_SAVED_WORKS,
  INITIAL_MEMO_TASKS,
  INITIAL_USER_PROFILE,
} from './types/pejabat';
import { LaciModule } from './components/LaciModule';
import { LembarModule } from './components/LembarModule';
import { SuratModule } from './components/SuratModule';
import { BentangModule } from './components/BentangModule';
import { LukisModule } from './components/LukisModule';
import { LayarModule } from './components/LayarModule';
import { PdfModule } from './components/PdfModule';
import { KadJemputanModule } from './components/KadJemputanModule';
import { TemplatModule } from './components/TemplatModule';
import { UnsupportedFileInfoModal } from './components/UnsupportedFileInfoModal';
import { KeluarModal } from './components/KeluarModal';
import { SplashScreen } from './components/SplashScreen';
import {
  MainMenuScreen,
  SuratCircularIcon,
  LembarCircularIcon,
  BentangCircularIcon,
  LukisCircularIcon,
  KolajCircularIcon,
  PdfCircularIcon,
  LayarCircularIcon,
  TemplatCircularIcon,
  KadJemputanCircularIcon,
  LaciBoxIllustration,
} from './components/MainMenuScreen';
import { createFreshSavedPdfWork } from './utils/pdfModuleUtils';
import { buildFreshSavedKadWork } from './utils/kadJemputanGenerator';
import { KolajStudioController } from './components/KolajStudioController';
import { LocalFileModal } from './components/LocalFileModal';
import {
  inferLukisImageFormat,
  readImageNaturalDimensions,
  readRawImageFileWithDimensions,
} from './utils/imageOperations';
import {
  KolajModuleWorkspace,
  KolajWorkspaceSaveState,
} from './components/LukisKolajModal';
import {
  PhoneSystemNotificationOverlay,
  ActivePhoneNotification,
} from './components/PhoneSystemNotificationOverlay';
import {
  MandatoryPermissionsGate,
  PejabatPermissionsState,
} from './components/MandatoryPermissionsGate';
import {
  formatDateDDMMYYYY,
  getDeviceTimeHHMM,
  getTaskScheduleTimestamps,
  playPhoneNotificationSound,
  fireNativeLocalNotification,
  registerPejabatNotificationServiceWorker,
  ensureNotificationPermission,
} from './utils/calendarNotifications';
import {
  saveOfflineData,
  loadOfflineData,
  clearOfflineData,
  useOnlineConnectivity,
  deleteLayarProjectIsolated,
  setActiveLayarProjectId,
  getActiveLayarProjectId,
  loadLayarProjectsIndex,
  LaunchableWorkspaceModule,
  MODULE_LAST_SAVE_KEYS,
  saveModuleIsolatedDraft,
  loadModuleIsolatedDraft,
  preRegisterLayarDeviceFile,
} from './utils/offlineStorage';
import { ModuleLaunchModal } from './components/ModuleLaunchModal';
import { CanvasSizePickerDialog } from './components/CanvasSizePickerDialog';
import {
  PWAInstallButton,
  OfflineToastBanner,
} from './components/PWAInstallButton';
import {
  PejabatRestoredLiveState,
  ensurePersistentProfileId,
  hydratePersistentProfileId,
  loadProfileSessionState,
  runAutoPejabatBackup,
} from './utils/pejabatBackup';
import { useAlwaysOnDisplay } from './utils/wakeLock';

const STORAGE_KEYS = {
  WORKS: 'pejabat_my_saved_works_v1',
  MEMOS: 'pejabat_my_memo_tasks_v1',
  PROFILE: 'pejabat_my_user_profile_v1',
  FIRED_NOTIFS: 'pejabat_my_fired_notifs_v1',
  PERMISSIONS: 'pejabat_my_mandatory_permissions_v1',
  TEXT_SCALE: 'pejabat_my_text_scale_v1',
  ACTIVE_DRAFTS: 'pejabat_my_active_drafts_v1',
};

const TEXT_SCALE_ROOT_FONT_SIZE: Record<TextScaleOption, string> = {
  Asal: '',
  '+1': '18px',
  '+2': '20px',
  '+3': '22px',
  '+4': '24px',
};

const MODULE_LABELS: Record<ActiveModule, string> = {
  laci: 'Laci',
  lembar: 'Lembar',
  surat: 'Surat',
  bentang: 'Bentang',
  lukis: 'Lukis',
  kolaj: 'Kolaj',
  tetapan: 'Tetapan',
  kad: 'Kad',
  templat: 'Templat',
  layar: 'Layar',
  pdf: 'PDF',
};

const MODULE_ACCENT_CLASSES: Record<ActiveModule, string> = {
  laci: 'bg-[#3B71F6] text-white',
  lembar: 'bg-[#179448] text-white',
  surat: 'bg-[#3B71F6] text-white',
  bentang: 'bg-[#FA5500] text-white',
  lukis: 'bg-[#C026D3] text-white',
  kolaj: 'bg-[#DB2777] text-white',
  tetapan: 'bg-[#334155] text-white',
  kad: 'bg-[#8D3DF8] text-white',
  templat: 'bg-[#F59E0B] text-white',
  layar: 'bg-[#FFFFFF] text-[#334155] border border-[#94A3B8]',
  pdf: 'bg-[#86EFAC] text-[#064E3B] border border-[#34D399]',
};

export default function App() {
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [activeModule, setActiveModule] = useState<ActiveModule>('laci');
  const [showQuickModuleBar, setShowQuickModuleBar] = useState(false);
  const [isWelcomeScreenOpen, setIsWelcomeScreenOpen] = useState(true);
  const [isKolajFlowOpen, setIsKolajFlowOpen] = useState(false);
  const [kolajImages, setKolajImages] = useState<{ url: string; title: string }[]>([]);
  const [kolajPickerMode, setKolajPickerMode] = useState<'new' | 'add'>('new');
  const [kolajDirectSaveSignal, setKolajDirectSaveSignal] = useState(0);
  const [kolajSaveLaciSignal, setKolajSaveLaciSignal] = useState(0);
  const [kolajWhatsappShareSignal, setKolajWhatsappShareSignal] = useState(0);
  const [kolajSaveState, setKolajSaveState] = useState<KolajWorkspaceSaveState>({
    isSavingLaci: false,
    isDirectSaving: false,
    directSaveSuccess: false,
    isWhatsappSharing: false,
  });
  const kolajSessionIdRef = useRef<string>(`lukis-kolaj-${Date.now()}`);
  const [isKeluarModalOpen, setIsKeluarModalOpen] = useState(false);
  const [isHomeConfirmOpen, setIsHomeConfirmOpen] = useState(false);
  const [isTerminated, setIsTerminated] = useState(false);
  const [canActiveModuleUndo, setCanActiveModuleUndo] = useState(false);
  const [moduleUndoSignal, setModuleUndoSignal] = useState(0);
  const [canActiveModuleRedo, setCanActiveModuleRedo] = useState(false);
  const [moduleRedoSignal, setModuleRedoSignal] = useState(0);
  const [canActiveModuleLayers, setCanActiveModuleLayers] = useState(false);
  const [isLayerPanelOpen, setIsLayerPanelOpen] = useState(false);
  const [layarShareSignal, setLayarShareSignal] = useState(0);
  const [layarExportSignal, setLayarExportSignal] = useState(0);
  const [layarExportFormat, setLayarExportFormat] = useState<'webm' | 'mp4'>('webm');
  const [layarResolutionSignal, setLayarResolutionSignal] = useState(0);
  const [layarSettingsSignal, setLayarSettingsSignal] = useState(0);
  const [layarExportState, setLayarExportState] = useState<{
    isExporting: boolean;
    progress: number;
  }>({ isExporting: false, progress: 0 });
  const { isOnline, markAutoSaved } = useOnlineConnectivity();

  useEffect(() => {
    if (activeModule !== 'layar') {
      setLayarExportState({ isExporting: false, progress: 0 });
      setIsLayarExportMenuOpen(false);
    }
    if (activeModule !== 'kolaj') {
      setIsKolajSaveMenuOpen(false);
    }
  }, [activeModule]);
  const quickBarRef = useRef<HTMLDivElement>(null);
  const quickBarDialogRef = useRef<HTMLDivElement>(null);
  const fontResizeRef = useRef<HTMLDivElement>(null);
  const layarExportMenuRef = useRef<HTMLDivElement>(null);
  const kolajSaveMenuRef = useRef<HTMLDivElement>(null);
  const [isFontResizeOpen, setIsFontResizeOpen] = useState(false);
  const [isLayarExportMenuOpen, setIsLayarExportMenuOpen] = useState(false);
  const [isKolajSaveMenuOpen, setIsKolajSaveMenuOpen] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        quickBarRef.current &&
        !quickBarRef.current.contains(target) &&
        (!quickBarDialogRef.current ||
          !quickBarDialogRef.current.contains(target))
      ) {
        setShowQuickModuleBar(false);
      }
      if (
        fontResizeRef.current &&
        !fontResizeRef.current.contains(target)
      ) {
        setIsFontResizeOpen(false);
      }
      if (
        layarExportMenuRef.current &&
        !layarExportMenuRef.current.contains(target)
      ) {
        setIsLayarExportMenuOpen(false);
      }
      if (
        kolajSaveMenuRef.current &&
        !kolajSaveMenuRef.current.contains(target)
      ) {
        setIsKolajSaveMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showQuickModuleBar) {
        setShowQuickModuleBar(false);
      }
    };
    if (
      showQuickModuleBar ||
      isFontResizeOpen ||
      isLayarExportMenuOpen ||
      isKolajSaveMenuOpen
    ) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    showQuickModuleBar,
    isFontResizeOpen,
    isLayarExportMenuOpen,
    isKolajSaveMenuOpen,
  ]);
  const [visualViewportHeight, setVisualViewportHeight] = useState<
    number | null
  >(() =>
    typeof window !== 'undefined' && window.visualViewport
      ? Math.round(window.visualViewport.height)
      : null
  );
  const isEditorWorkspace =
    activeModule === 'surat' ||
    activeModule === 'lembar' ||
    activeModule === 'lukis' ||
    activeModule === 'bentang' ||
    activeModule === 'pdf';
  const isLayerWorkspace =
    activeModule === 'lukis' || activeModule === 'bentang';

  useEffect(() => {
    setIsLayerPanelOpen(false);
    setIsHomeConfirmOpen(false);
    if (activeModule !== 'lukis' && activeModule !== 'bentang') {
      setCanActiveModuleLayers(false);
    }
  }, [activeModule]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncVisualViewport = () => {
      const vv = window.visualViewport;
      if (!vv) {
        const fallbackH = window.innerHeight;
        setVisualViewportHeight(fallbackH);
        document.documentElement.style.setProperty(
          '--app-vv-height',
          `${fallbackH}px`
        );
        document.documentElement.style.setProperty('--app-vv-bottom', '0px');
        return;
      }
      const nextHeight = Math.round(vv.height);
      const bottomInset = Math.max(
        0,
        Math.round(window.innerHeight - vv.height - vv.offsetTop)
      );
      setVisualViewportHeight(nextHeight);
      document.documentElement.style.setProperty(
        '--app-vv-height',
        `${nextHeight}px`
      );
      document.documentElement.style.setProperty(
        '--app-vv-bottom',
        `${bottomInset}px`
      );
    };

    syncVisualViewport();
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', syncVisualViewport);
      vv.addEventListener('scroll', syncVisualViewport);
    }
    window.addEventListener('resize', syncVisualViewport);

    return () => {
      if (vv) {
        vv.removeEventListener('resize', syncVisualViewport);
        vv.removeEventListener('scroll', syncVisualViewport);
      }
      window.removeEventListener('resize', syncVisualViewport);
    };
  }, []);

  // Mandatory Permissions State (Background, Calendar, Notifications) + Always-On Display & Device Folder
  const [appPermissions, setAppPermissions] = useState<PejabatPermissionsState>(
    () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.PERMISSIONS);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            background: Boolean(parsed.background),
            calendar: Boolean(parsed.calendar),
            notifications: Boolean(parsed.notifications),
            alwaysOnDisplay:
              parsed.alwaysOnDisplay !== undefined
                ? Boolean(parsed.alwaysOnDisplay)
                : true,
            deviceFolder: Boolean(parsed.deviceFolder),
          };
        }
      } catch {
        // ignore storage read error
      }
      const browserNotifGranted =
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted';
      return {
        background: false,
        calendar: false,
        notifications: browserNotifGranted,
        alwaysOnDisplay: true,
        deviceFolder: false,
      };
    }
  );

  // Keep screen awake whenever app is open (especially prioritized in Layar)
  useAlwaysOnDisplay({
    enabled: !isTerminated && (appPermissions.alwaysOnDisplay ?? true),
    highPriority: !isWelcomeScreenOpen && activeModule === 'layar',
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PERMISSIONS,
        JSON.stringify(appPermissions)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [appPermissions]);

  // Keep shortcut strip collapsed and reset Undo/Redo availability when switching modules
  useEffect(() => {
    setShowQuickModuleBar(false);
    setCanActiveModuleUndo(false);
    setCanActiveModuleRedo(false);
  }, [activeModule]);

  const [pendingLayarTemplateId, setPendingLayarTemplateId] = useState<string | null>(null);
  const [activeLayarProjectId, setActiveLayarProjectIdState] = useState<string | null>(null);
  const [layarProjectsSignal, setLayarProjectsSignal] = useState(0);
  const [layarSaveProjectSignal, setLayarSaveProjectSignal] = useState(0);
  const [layarLaunchMode, setLayarLaunchMode] = useState<'recent' | 'new' | 'device'>('recent');
  const [layarDeviceFiles, setLayarDeviceFiles] = useState<File[] | null>(null);
  const [pendingModuleDeviceFiles, setPendingModuleDeviceFiles] = useState<{
    module: Exclude<LaunchableWorkspaceModule, 'layar'>;
    files: File[];
  } | null>(null);

  // Mandatory Launch Modal Dialog State for Bentang, Lukis, Layar, Lembar & Surat
  const [pendingLaunchModule, setPendingLaunchModule] =
    useState<LaunchableWorkspaceModule | null>(null);
  const [pendingNewSizeModule, setPendingNewSizeModule] = useState<
    'lukis' | 'bentang' | null
  >(null);
  const [isLukisNewLaciPickerOpen, setIsLukisNewLaciPickerOpen] = useState(false);
  const [moduleSessionKey, setModuleSessionKey] = useState<number>(0);
  const [laciInitialFilter, setLaciInitialFilter] = useState<
    'all' | 'surat' | 'bentang' | 'lembar' | 'lukis' | 'layar' | 'pdf' | 'kad'
  >('all');
  const skipLaunchModalOnceRef = useRef<boolean>(false);

  // Layar Exit Guard State ("Simpan dahulu kerja anda dalam peranti" when user uploaded video/slide/image)
  const [layarHasUploadedMedia, setLayarHasUploadedMedia] = useState<boolean>(false);
  const layarHasUploadedMediaRef = useRef<boolean>(false);
  layarHasUploadedMediaRef.current = layarHasUploadedMedia;
  const layarFlushSaveRef = useRef<(() => Promise<void>) | null>(null);
  const [isLayarExitGuardOpen, setIsLayarExitGuardOpen] = useState<boolean>(false);
  const [isLayarExitSaving, setIsLayarExitSaving] = useState<boolean>(false);
  const pendingLayarExitActionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (activeModule !== 'layar' || isWelcomeScreenOpen) {
      setLayarHasUploadedMedia(false);
    }
  }, [activeModule, isWelcomeScreenOpen]);

  // Intercept browser / mobile hardware Back button while editing uploaded media in Layar
  useEffect(() => {
    if (activeModule !== 'layar' || isWelcomeScreenOpen || !layarHasUploadedMedia) {
      return;
    }
    try {
      window.history.pushState({ pejabatLayarGuard: true }, '');
    } catch {
      // ignore sandboxed history restrictions
    }
    const handlePopState = () => {
      if (layarHasUploadedMediaRef.current) {
        try {
          window.history.pushState({ pejabatLayarGuard: true }, '');
        } catch {
          // ignore
        }
        pendingLayarExitActionRef.current = () => setIsWelcomeScreenOpen(true);
        setIsLayarExitGuardOpen(true);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeModule, isWelcomeScreenOpen, layarHasUploadedMedia]);

  const registerLayarFlushSave = useCallback((fn: (() => Promise<void>) | null) => {
    layarFlushSaveRef.current = fn;
  }, []);

  const guardLayarExit = (proceed: () => void) => {
    if (
      activeModule === 'layar' &&
      !isWelcomeScreenOpen &&
      layarHasUploadedMediaRef.current
    ) {
      pendingLayarExitActionRef.current = proceed;
      setIsLayarExitGuardOpen(true);
      return;
    }
    proceed();
  };

  // Kad Exit Guard State (only warns if edits have not yet auto-saved to Laci)
  const [kadHasUnsavedChanges, setKadHasUnsavedChanges] = useState<boolean>(false);
  const kadHasUnsavedChangesRef = useRef<boolean>(false);
  kadHasUnsavedChangesRef.current = kadHasUnsavedChanges;
  const kadFlushSaveRef = useRef<(() => void) | null>(null);
  const [isKadExitGuardOpen, setIsKadExitGuardOpen] = useState<boolean>(false);
  const pendingKadExitActionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (activeModule !== 'kad' || isWelcomeScreenOpen) {
      setKadHasUnsavedChanges(false);
    }
  }, [activeModule, isWelcomeScreenOpen]);

  // Intercept browser / mobile hardware Back button only when Kad has unsaved edits
  useEffect(() => {
    if (activeModule !== 'kad' || isWelcomeScreenOpen || !kadHasUnsavedChanges) {
      return;
    }
    try {
      window.history.pushState({ pejabatKadGuard: true }, '');
    } catch {
      // ignore sandboxed history restrictions
    }
    const handlePopState = () => {
      if (kadHasUnsavedChangesRef.current) {
        try {
          window.history.pushState({ pejabatKadGuard: true }, '');
        } catch {
          // ignore
        }
        pendingKadExitActionRef.current = () => setIsWelcomeScreenOpen(true);
        setIsKadExitGuardOpen(true);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeModule, isWelcomeScreenOpen, kadHasUnsavedChanges]);

  const registerKadFlushSave = useCallback((fn: (() => void) | null) => {
    kadFlushSaveRef.current = fn;
  }, []);

  const guardKadExit = (proceed: () => void) => {
    if (
      activeModule === 'kad' &&
      !isWelcomeScreenOpen &&
      kadHasUnsavedChangesRef.current
    ) {
      pendingKadExitActionRef.current = proceed;
      setIsKadExitGuardOpen(true);
      return;
    }
    proceed();
  };

  const isLaunchableWorkspaceModule = (
    mod: ActiveModule
  ): mod is LaunchableWorkspaceModule =>
    mod === 'bentang' ||
    mod === 'lukis' ||
    mod === 'layar' ||
    mod === 'lembar' ||
    mod === 'surat' ||
    mod === 'pdf' ||
    mod === 'kad';

  const executeOpenModule = (mod: ActiveModule) => {
    setShowQuickModuleBar(false);
    if (mod === 'kolaj') {
      setKolajPickerMode('new');
      setIsKolajFlowOpen(true);
      return;
    }
    if (skipLaunchModalOnceRef.current) {
      skipLaunchModalOnceRef.current = false;
      setIsWelcomeScreenOpen(false);
      setActiveModule(mod);
      return;
    }
    if (isLaunchableWorkspaceModule(mod)) {
      setPendingLaunchModule(mod);
      return;
    }
    if (mod === 'laci') {
      setLaciInitialFilter('all');
    }
    setIsWelcomeScreenOpen(false);
    setActiveModule(mod);
  };

  const requestOpenModule = (mod: ActiveModule) => {
    setShowQuickModuleBar(false);
    if (
      activeModule === 'layar' &&
      !isWelcomeScreenOpen &&
      mod !== 'layar' &&
      layarHasUploadedMediaRef.current
    ) {
      guardLayarExit(() => executeOpenModule(mod));
      return;
    }
    if (
      activeModule === 'kad' &&
      !isWelcomeScreenOpen &&
      mod !== 'kad' &&
      kadHasUnsavedChangesRef.current
    ) {
      guardKadExit(() => executeOpenModule(mod));
      return;
    }
    executeOpenModule(mod);
  };

  const handleSelectWelcomeModule = (mod: ActiveModule) => {
    requestOpenModule(mod);
  };

  const handleLaunchReturnToMainMenu = () => {
    setPendingLaunchModule(null);
    setShowQuickModuleBar(false);
    setIsWelcomeScreenOpen(true);
  };

  // Persistent Saved Works (Lembar, Surat, Bentang, Lukis)
  const [savedWorks, setSavedWorks] = useState<SavedWork[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.WORKS);
      if (!raw) return INITIAL_SAVED_WORKS;
      const parsed: SavedWork[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 0) {
        return [];
      }
      const hasBentang = parsed.some((w) => w.type === 'bentang');
      if (!hasBentang) {
        const defaultBentang = INITIAL_SAVED_WORKS.find(
          (w) => w.type === 'bentang'
        );
        if (defaultBentang) return [...parsed, defaultBentang];
      }
      return parsed;
    } catch {
      return INITIAL_SAVED_WORKS;
    }
  });

  // Persistent Memo / Tasks
  const [memoTasks, setMemoTasks] = useState<MemoTask[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.MEMOS);
      return raw ? JSON.parse(raw) : INITIAL_MEMO_TASKS;
    } catch {
      return INITIAL_MEMO_TASKS;
    }
  });

  // Persistent User Profile (always bound to a persistent unique profileId)
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (raw) {
        const parsed: UserProfile = JSON.parse(raw);
        if (
          parsed.fullName === 'Ahmad Firdaus bin Kamarudin' &&
          parsed.icNumber === '890412-10-5481'
        ) {
          const pid = ensurePersistentProfileId(INITIAL_USER_PROFILE);
          return { ...INITIAL_USER_PROFILE, profileId: pid };
        }
        const session = loadProfileSessionState(parsed);
        if (!session.isSignedIn && session.signedOutAt && !parsed.icNumber) {
          return { ...INITIAL_USER_PROFILE, ...parsed, profileId: '' };
        }
        const pid = ensurePersistentProfileId(parsed);
        return { ...parsed, profileId: pid };
      }
    } catch {
      // ignore profile read error
    }
    const pid = ensurePersistentProfileId(INITIAL_USER_PROFILE);
    return { ...INITIAL_USER_PROFILE, profileId: pid };
  });

  // Persistent Global Text Scale ("Besarkan Teks")
  const [textScale, setTextScale] = useState<TextScaleOption>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TEXT_SCALE);
      if (
        raw === 'Asal' ||
        raw === '+1' ||
        raw === '+2' ||
        raw === '+3' ||
        raw === '+4'
      ) {
        return raw;
      }
    } catch {
      // ignore storage read error
    }
    return 'Asal';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = TEXT_SCALE_ROOT_FONT_SIZE[textScale];
    root.setAttribute('data-text-scale', textScale);
    try {
      localStorage.setItem(STORAGE_KEYS.TEXT_SCALE, textScale);
    } catch {
      // ignore storage quota errors
    }
  }, [textScale]);

  // Active working documents for Lembar, Surat, Bentang & Lukis (Initialized as blank sheets without templates on first open)
  const [currentLembar, setCurrentLembar] = useState<SavedLembarWork>(() => ({
    id: `lembar-${Date.now()}`,
    type: 'lembar',
    title: '',
    fileFormat: 'xlsx',
    updatedAt: 'Helaian Kosong Baharu',
    rows: Array.from({ length: 15 }, (_, idx) => {
      const r: { id: number; [k: string]: string | number } = { id: idx + 1 };
      for (let c = 0; c < 16; c++) {
        r[String.fromCharCode(65 + c)] = '';
      }
      return r as SavedLembarWork['rows'][number];
    }),
    columnCount: 16,
    notes: '',
    isBlankSheet: true,
  }));

  const [currentSurat, setCurrentSurat] = useState<SavedSuratWork>(() => ({
    id: `surat-${Date.now()}`,
    type: 'surat',
    title: '',
    fileFormat: 'docx',
    updatedAt: 'Helaian Kosong Baharu',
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
    fontFamily: 'serif',
    fontSize: '12pt',
    isBlankSheet: true,
  }));

  const [currentBentang, setCurrentBentang] = useState<SavedBentangWork>(() => ({
    id: `bentang-${Date.now()}`,
    type: 'bentang',
    title: '',
    updatedAt: 'Slaid Kosong Baharu',
    slides: [
      {
        id: `slide-${Date.now()}-1`,
        title: '',
        subtitle: '',
        bodyText: '',
        bodyHtml: '',
        speakerNotes: '',
        layout: 'blank',
        theme: 'putih',
      },
    ],
    activeSlideIndex: 0,
    fileFormat: 'pptx',
    isBlankDeck: true,
  }));

  const [currentLukis, setCurrentLukis] = useState<SavedLukisWork>(() => ({
    id: `lukis-${Date.now()}`,
    type: 'lukis',
    title: '',
    updatedAt: 'Kanvas Kosong Baharu',
    imageDataUrl: '',
    width: 960,
    height: 640,
    fileFormat: 'png',
    collageCount: 4,
    collageSlots: [],
  }));

  const [currentPdf, setCurrentPdf] = useState<SavedPdfWork>(() =>
    createFreshSavedPdfWork('')
  );

  const [currentKad, setCurrentKad] = useState<SavedKadJemputanWork>(() =>
    buildFreshSavedKadWork()
  );

  // Hydrate from IndexedDB on startup so large offline works (Lukis, Bentang, Lembar, Surat, Layar, PDF, Kad) are restored seamlessly
  const isDraftsHydratedRef = useRef<boolean>(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      const [idbWorks, idbMemos, idbProfile, idbDrafts] = await Promise.all([
        loadOfflineData<SavedWork[]>(STORAGE_KEYS.WORKS),
        loadOfflineData<MemoTask[]>(STORAGE_KEYS.MEMOS),
        loadOfflineData<UserProfile>(STORAGE_KEYS.PROFILE),
        loadOfflineData<{
          lembar?: SavedLembarWork;
          surat?: SavedSuratWork;
          bentang?: SavedBentangWork;
          lukis?: SavedLukisWork;
          pdf?: SavedPdfWork;
          kad?: SavedKadJemputanWork;
        }>(STORAGE_KEYS.ACTIVE_DRAFTS),
      ]);
      if (!active) return;
      if (Array.isArray(idbWorks) && idbWorks.length > 0) {
        setSavedWorks(idbWorks);
      }
      if (Array.isArray(idbMemos) && idbMemos.length > 0) {
        setMemoTasks(idbMemos);
      }
      const currentSession = loadProfileSessionState(idbProfile);
      const isExplicitlySignedOut =
        !currentSession.isSignedIn && Boolean(currentSession.signedOutAt);
      if (isExplicitlySignedOut) {
        setUserProfile((prev) => ({
          ...INITIAL_USER_PROFILE,
          profileId: '',
          acceptedTerms: prev.acceptedTerms || Boolean(idbProfile?.acceptedTerms),
          acceptedTermsAt:
            prev.acceptedTermsAt || idbProfile?.acceptedTermsAt || '',
        }));
      } else {
        const hydratedPid = await hydratePersistentProfileId();
        if (idbProfile && (idbProfile.fullName || idbProfile.profileId)) {
          setUserProfile({
            ...INITIAL_USER_PROFILE,
            ...idbProfile,
            profileId: ensurePersistentProfileId({
              ...idbProfile,
              profileId: idbProfile.profileId || hydratedPid,
            }),
          });
        } else {
          setUserProfile((prev) => ({
            ...prev,
            profileId: prev.profileId || hydratedPid,
          }));
        }
      }
      if (idbDrafts) {
        if (idbDrafts.lembar) setCurrentLembar(idbDrafts.lembar);
        if (idbDrafts.surat) setCurrentSurat(idbDrafts.surat);
        if (idbDrafts.bentang) setCurrentBentang(idbDrafts.bentang);
        if (idbDrafts.lukis) setCurrentLukis(idbDrafts.lukis);
        if (idbDrafts.pdf) setCurrentPdf(idbDrafts.pdf);
        if (idbDrafts.kad) setCurrentKad(idbDrafts.kad);
      }
      isDraftsHydratedRef.current = true;
    })();
    return () => {
      active = false;
    };
  }, []);

  // Sync to localStorage (compact only) + IndexedDB (debounced to prevent overlapping giant writes)
  const latestSavedWorksRef = useRef(savedWorks);
  latestSavedWorksRef.current = savedWorks;
  const latestActiveDraftsRef = useRef({
    lembar: currentLembar,
    surat: currentSurat,
    bentang: currentBentang,
    lukis: currentLukis,
    pdf: currentPdf,
    kad: currentKad,
  });
  latestActiveDraftsRef.current = {
    lembar: currentLembar,
    surat: currentSurat,
    bentang: currentBentang,
    lukis: currentLukis,
    pdf: currentPdf,
    kad: currentKad,
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void saveOfflineData(STORAGE_KEYS.WORKS, latestSavedWorksRef.current);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [savedWorks]);

  useEffect(() => {
    void saveOfflineData(STORAGE_KEYS.MEMOS, memoTasks);
  }, [memoTasks]);

  useEffect(() => {
    void saveOfflineData(STORAGE_KEYS.PROFILE, userProfile);
  }, [userProfile]);

  useEffect(() => {
    if (!isDraftsHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveOfflineData(STORAGE_KEYS.ACTIVE_DRAFTS, latestActiveDraftsRef.current);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [currentLembar, currentSurat, currentBentang, currentLukis, currentPdf, currentKad]);

  useEffect(() => {
    const flushOnLeave = () => {
      void saveOfflineData(STORAGE_KEYS.WORKS, latestSavedWorksRef.current);
      if (isDraftsHydratedRef.current) {
        void saveOfflineData(STORAGE_KEYS.ACTIVE_DRAFTS, latestActiveDraftsRef.current);
      }
    };
    window.addEventListener('pagehide', flushOnLeave);
    return () => window.removeEventListener('pagehide', flushOnLeave);
  }, []);

  // Handlers for Laci Archive & Search Launch
  const handleOpenWorkFromLaci = (work: SavedWork) => {
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setModuleSessionKey((k) => k + 1);
    void saveModuleIsolatedDraft(work.type, work);
    if (work.type === 'lembar') {
      setCurrentLembar(work);
      setActiveModule('lembar');
    } else if (work.type === 'surat') {
      setCurrentSurat(work);
      setActiveModule('surat');
    } else if (work.type === 'bentang') {
      setCurrentBentang(work);
      setActiveModule('bentang');
    } else if (work.type === 'lukis') {
      setCurrentLukis(work);
      setActiveModule('lukis');
    } else if (work.type === 'pdf') {
      setCurrentPdf(work);
      setActiveModule('pdf');
    } else if (work.type === 'kad') {
      setCurrentKad(work);
      setActiveModule('kad');
    } else if (work.type === 'layar') {
      setLayarLaunchMode('recent');
      setActiveLayarProjectId(work.id);
      setActiveLayarProjectIdState(work.id);
      setActiveModule('layar');
    }
  };

  const handleSaveWorkToLaci = (work: SavedWork) => {
    markAutoSaved();
    void saveModuleIsolatedDraft(work.type, work);
    setSavedWorks((prev) => {
      const exists = prev.some((w) => w.id === work.id);
      return exists
        ? prev.map((w) => (w.id === work.id ? work : w))
        : [work, ...prev];
    });
    if (work.type === 'lembar') {
      setCurrentLembar(work);
    } else if (work.type === 'surat') {
      setCurrentSurat(work);
    } else if (work.type === 'bentang') {
      setCurrentBentang(work);
    } else if (work.type === 'lukis') {
      setCurrentLukis(work);
    } else if (work.type === 'pdf') {
      setCurrentPdf(work);
    } else if (work.type === 'kad') {
      setCurrentKad(work);
    } else if (work.type === 'layar') {
      setActiveLayarProjectId(work.id);
      setActiveLayarProjectIdState(work.id);
    }
  };

  // Direct Integration from Lukis 2.0 -> Surat 2.0, Lembar 2.0, Bentang 2.0
  const handleSendImageToSurat = (dataUrl: string, imgTitle: string) => {
    const figureHtml = `<div style="margin: 14px 0; text-align: center;"><img src="${dataUrl}" alt="${imgTitle}" style="max-width: 100%; height: auto; border: 1px solid #0A0A0A;" /><p style="font-size: 10pt; color: #334155; margin-top: 4px;">Rajah: ${imgTitle}</p></div>`;
    const updatedSurat: SavedSuratWork = {
      ...currentSurat,
      bodyHtml: `${currentSurat.bodyHtml || ''}${figureHtml}`,
      updatedAt: 'Baru sahaja · Lampiran Lukis 2.0',
    };
    handleSaveWorkToLaci(updatedSurat);
    setActiveModule('surat');
  };

  const handleSendImageToLembar = (dataUrl: string, imgTitle: string) => {
    const existing = currentLembar.attachedImages || [];
    const updatedLembar: SavedLembarWork = {
      ...currentLembar,
      attachedImages: [
        ...existing,
        {
          id: `img-${Date.now()}`,
          title: imgTitle || 'Kolaj Lukis 2.0',
          dataUrl,
        },
      ],
      updatedAt: 'Baru sahaja · Lampiran Lukis 2.0',
    };
    handleSaveWorkToLaci(updatedLembar);
    setActiveModule('lembar');
  };

  const handleSendImageToBentang = (dataUrl: string, imgTitle: string) => {
    const slideIdx = Math.min(
      currentBentang.activeSlideIndex || 0,
      Math.max(0, currentBentang.slides.length - 1)
    );
    const updatedSlides = currentBentang.slides.map((s, idx) =>
      idx === slideIdx
        ? {
            ...s,
            imageDataUrl: dataUrl,
            subtitle: s.subtitle || imgTitle,
            layout: s.layout === 'title-only' ? 'media-split' : s.layout,
          }
        : s
    );
    const updatedBentang: SavedBentangWork = {
      ...currentBentang,
      slides: updatedSlides,
      updatedAt: 'Baru sahaja · Lampiran Lukis 2.0',
    };
    handleSaveWorkToLaci(updatedBentang);
    setActiveModule('bentang');
  };

  const handleSaveKolajToLaci = (result: {
    dataUrl: string;
    width: number;
    height: number;
    photoCount: number;
  }) => {
    const newKolajWork: SavedLukisWork = {
      id: kolajSessionIdRef.current,
      type: 'lukis',
      title: `Kolaj Foto (${result.photoCount} Foto)`,
      updatedAt: 'Baru sahaja · Disimpan di Laci',
      imageDataUrl: result.dataUrl,
      width: result.width || 960,
      height: result.height || 960,
      fileFormat: 'png',
      collageCount: result.photoCount,
      collageSlots: [],
    };
    handleSaveWorkToLaci(newKolajWork);
  };

  const handleConfirmKolajImages = (picked: { url: string; title: string }[]) => {
    if (kolajPickerMode === 'new') {
      kolajSessionIdRef.current = `lukis-kolaj-${Date.now()}`;
      setKolajImages(picked.slice(0, 16));
      setIsKolajFlowOpen(false);
      setPendingLaunchModule(null);
      setIsWelcomeScreenOpen(false);
      setActiveModule('kolaj');
    } else {
      setKolajImages((prev) => [...prev, ...picked].slice(0, 16));
      setIsKolajFlowOpen(false);
    }
  };

  const handleApplyTemplateFromBottomSheet = (
    work: SavedSuratWork | SavedLembarWork | SavedBentangWork
  ) => {
    if (work.type === 'surat') {
      setCurrentSurat(work);
      setActiveModule('surat');
    } else if (work.type === 'lembar') {
      setCurrentLembar(work);
      setActiveModule('lembar');
    } else if (work.type === 'bentang') {
      setCurrentBentang(work);
      setActiveModule('bentang');
    }
  };

  const handleDeleteWorkFromLaci = (id: string) => {
    setSavedWorks((prev) => prev.filter((w) => w.id !== id));
    void deleteLayarProjectIsolated(id);
  };

  const handleDuplicateWork = (work: SavedWork) => {
    const copy: SavedWork = {
      ...work,
      id: `${work.type}-${Date.now()}`,
      title: `${work.title} (Salinan)`,
      updatedAt: '09 Nov 2026 · Baru disalin',
    };
    setSavedWorks((prev) => [copy, ...prev]);
  };

  const buildFreshBlankLembar = (): SavedLembarWork => {
    const blankRows = Array.from({ length: 15 }, (_, idx) => {
      const r: { id: number; [k: string]: string | number } = { id: idx + 1 };
      for (let c = 0; c < 16; c++) {
        r[String.fromCharCode(65 + c)] = '';
      }
      return r as SavedLembarWork['rows'][number];
    });
    return {
      id: `lembar-${Date.now()}`,
      type: 'lembar',
      title: '',
      fileFormat: 'xlsx',
      updatedAt: 'Helaian Kosong Baharu',
      rows: blankRows,
      columnCount: 16,
      notes: '',
      isBlankSheet: true,
    };
  };

  const buildFreshBlankSurat = (): SavedSuratWork => ({
    id: `surat-${Date.now()}`,
    type: 'surat',
    title: '',
    fileFormat: 'docx',
    updatedAt: 'Helaian Kosong Baharu',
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
    fontFamily: 'serif',
    fontSize: '12pt',
    isBlankSheet: true,
  });

  const buildFreshBlankBentang = (
    widthPx = 1280,
    heightPx = 720
  ): SavedBentangWork => {
    const ratio = widthPx / Math.max(1, heightPx);
    const derivedAspect: '16:9' | '4:3' =
      Math.abs(ratio - 4 / 3) < Math.abs(ratio - 16 / 9) ? '4:3' : '16:9';
    return {
      id: `bentang-${Date.now()}`,
      type: 'bentang',
      title: '',
      updatedAt: 'Slaid Kosong Baharu',
      slides: [
        {
          id: `slide-${Date.now()}-1`,
          title: '',
          subtitle: '',
          bodyText: '',
          bodyHtml: '',
          speakerNotes: '',
          layout: 'blank',
          theme: 'putih',
        },
      ],
      activeSlideIndex: 0,
      aspectRatio: derivedAspect,
      slideWidthPx: widthPx,
      slideHeightPx: heightPx,
      fileFormat: 'pptx',
      isBlankDeck: true,
    };
  };

  const buildFreshBlankLukis = (
    widthPx = 960,
    heightPx = 640
  ): SavedLukisWork => ({
    id: `lukis-${Date.now()}`,
    type: 'lukis',
    title: '',
    updatedAt: 'Kanvas Kosong Baharu',
    imageDataUrl: '',
    width: widthPx,
    height: heightPx,
    fileFormat: 'png',
    collageCount: 4,
    collageSlots: [],
  });

  const handleCreateNewLembar = () => {
    setCurrentLembar(buildFreshBlankLembar());
    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule('lembar');
  };

  const handleCreateNewSurat = () => {
    setCurrentSurat(buildFreshBlankSurat());
    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule('surat');
  };

  // ==========================================================================
  // 4 MANDATORY LAUNCH MODAL DIALOG ACTIONS (Buka yang Lalu, Buat Baharu, Buka Laci, Buka Peranti)
  // ==========================================================================

  // 1. "Buka yang Lalu" (Open Recent / Isolated Module Last Save)
  const handleLaunchOpenRecent = async (
    mod: LaunchableWorkspaceModule
  ): Promise<boolean> => {
    if (mod === 'layar') {
      const indexList = await loadLayarProjectsIndex();
      if (indexList.length > 0) {
        const recentId = getActiveLayarProjectId() || indexList[0].id;
        setActiveLayarProjectId(recentId);
        setActiveLayarProjectIdState(recentId);
        setLayarLaunchMode('recent');
        setLayarDeviceFiles(null);
        setModuleSessionKey((k) => k + 1);
        setPendingLaunchModule(null);
        setIsWelcomeScreenOpen(false);
        setActiveModule('layar');
        return true;
      }
      const legacyAuto =
        (await loadOfflineData<{ projectId?: string }>('pejabat_layar_project_autosave_v1')) ||
        (await loadOfflineData<{ projectId?: string }>(MODULE_LAST_SAVE_KEYS.layar));
      if (legacyAuto) {
        const fallbackId = legacyAuto.projectId || 'layar-proj-default';
        setActiveLayarProjectId(fallbackId);
        setActiveLayarProjectIdState(fallbackId);
        setLayarLaunchMode('recent');
        setLayarDeviceFiles(null);
        setModuleSessionKey((k) => k + 1);
        setPendingLaunchModule(null);
        setIsWelcomeScreenOpen(false);
        setActiveModule('layar');
        return true;
      }
      const laciLayar = savedWorks.find(
        (w): w is SavedLayarWork => w.type === 'layar'
      );
      if (laciLayar) {
        setActiveLayarProjectId(laciLayar.id);
        setActiveLayarProjectIdState(laciLayar.id);
        setLayarLaunchMode('recent');
        setLayarDeviceFiles(null);
        setModuleSessionKey((k) => k + 1);
        setPendingLaunchModule(null);
        setIsWelcomeScreenOpen(false);
        setActiveModule('layar');
        return true;
      }
      return false;
    }

    // For Bentang, Lukis, Lembar, Surat: check isolated per-module last-save draft first
    const isolatedDraft = await loadModuleIsolatedDraft<SavedWork>(mod);
    const fallbackSaved = savedWorks.find((w) => w.type === mod) || null;
    const targetWork =
      isolatedDraft && isolatedDraft.type === mod ? isolatedDraft : fallbackSaved;

    if (!targetWork) {
      return false;
    }

    if (mod === 'lembar' && targetWork.type === 'lembar') {
      setCurrentLembar(targetWork);
    } else if (mod === 'surat' && targetWork.type === 'surat') {
      setCurrentSurat(targetWork);
    } else if (mod === 'bentang' && targetWork.type === 'bentang') {
      setCurrentBentang(targetWork);
    } else if (mod === 'lukis' && targetWork.type === 'lukis') {
      setCurrentLukis(targetWork);
    } else if (mod === 'pdf' && targetWork.type === 'pdf') {
      setCurrentPdf(targetWork);
    } else if (mod === 'kad' && targetWork.type === 'kad') {
      setCurrentKad(targetWork);
    }

    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule(mod);
    return true;
  };

  // 2. "Buat Baharu" (Create New Blank Workspace for the selected module)
  const handleLaunchCreateNew = (mod: LaunchableWorkspaceModule) => {
    if (mod === 'lukis' || mod === 'bentang') {
      setPendingNewSizeModule(mod);
      return;
    }
    if (mod === 'lembar') {
      setCurrentLembar(buildFreshBlankLembar());
    } else if (mod === 'surat') {
      setCurrentSurat(buildFreshBlankSurat());
    } else if (mod === 'pdf') {
      setCurrentPdf(createFreshSavedPdfWork(''));
    } else if (mod === 'kad') {
      setCurrentKad(buildFreshSavedKadWork());
    } else if (mod === 'layar') {
      const freshLayarId = `layar-proj-${Date.now()}`;
      setActiveLayarProjectId(freshLayarId);
      setActiveLayarProjectIdState(freshLayarId);
      setLayarLaunchMode('new');
      setLayarDeviceFiles(null);
    }

    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule(mod);
  };

  const handleConfirmNewSizedLaunch = (width: number, height: number) => {
    const mod = pendingNewSizeModule;
    if (!mod) return;
    if (mod === 'lukis') {
      setCurrentLukis(buildFreshBlankLukis(width, height));
    } else {
      setCurrentBentang(buildFreshBlankBentang(width, height));
    }
    setPendingNewSizeModule(null);
    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule(mod);
  };

  const handleOpenLukisFromDeviceFile = async (file: File) => {
    const loaded = await readRawImageFileWithDimensions(file);
    const freshLukis: SavedLukisWork = {
      id: `lukis-${Date.now()}`,
      type: 'lukis',
      title: loaded.title,
      updatedAt: 'Imej Peranti Baharu',
      imageDataUrl: loaded.dataUrl,
      width: loaded.width,
      height: loaded.height,
      fileFormat: loaded.fileFormat,
      collageCount: 4,
      collageSlots: [],
      preserveOriginalSize: true,
    };
    setCurrentLukis(freshLukis);
    setIsLukisNewLaciPickerOpen(false);
    setPendingNewSizeModule(null);
    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule('lukis');
  };

  const handleOpenLukisFromLaciPicker = (work: SavedWork) => {
    const lw = work as SavedLukisWork;
    const srcUrl = lw.imageDataUrl || lw.canvasDataUrl;
    if (!srcUrl) {
      setIsLukisNewLaciPickerOpen(false);
      return;
    }
    void readImageNaturalDimensions(srcUrl)
      .then((decoded) => ({ w: decoded.width, h: decoded.height }))
      .catch(() => ({ w: lw.width || 960, h: lw.height || 640 }))
      .then(({ w, h }) => {
        const freshLukis: SavedLukisWork = {
          id: `lukis-${Date.now()}`,
          type: 'lukis',
          title: lw.title || 'Imej Laci',
          updatedAt: 'Dari Laci',
          imageDataUrl: srcUrl,
          width: w,
          height: h,
          fileFormat: lw.fileFormat || inferLukisImageFormat(srcUrl),
          collageCount: 4,
          collageSlots: [],
          preserveOriginalSize: true,
        };
        setCurrentLukis(freshLukis);
        setIsLukisNewLaciPickerOpen(false);
        setPendingNewSizeModule(null);
        setModuleSessionKey((k) => k + 1);
        setPendingLaunchModule(null);
        setIsWelcomeScreenOpen(false);
        setActiveModule('lukis');
      });
  };

  // 3. "Buka Laci" (Open Central Archive Vault filtered to that module)
  const handleLaunchOpenLaci = (mod: LaunchableWorkspaceModule) => {
    setLaciInitialFilter(mod);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule('laci');
  };

  // 4. "Buka Fail Peranti" (Pick file from device storage and load directly into module)
  const handleLaunchOpenDeviceFile = (
    mod: LaunchableWorkspaceModule,
    file: File
  ) => {
    if (mod === 'lukis') {
      void handleOpenLukisFromDeviceFile(file);
      return;
    }
    if (mod === 'layar') {
      try {
        preRegisterLayarDeviceFile(file);
      } catch {
        // LayarModule will report a Malay error toast if the file cannot be read
      }
      const freshLayarId = `layar-proj-${Date.now()}`;
      setActiveLayarProjectId(freshLayarId);
      setActiveLayarProjectIdState(freshLayarId);
      setLayarLaunchMode('device');
      setLayarDeviceFiles([file]);
      setModuleSessionKey((k) => k + 1);
      setPendingLaunchModule(null);
      setIsWelcomeScreenOpen(false);
      setActiveModule('layar');
      return;
    }
    if (mod === 'lembar') {
      setCurrentLembar(buildFreshBlankLembar());
    } else if (mod === 'surat') {
      setCurrentSurat(buildFreshBlankSurat());
    } else if (mod === 'bentang') {
      setCurrentBentang(buildFreshBlankBentang(1280, 720));
    } else if (mod === 'pdf') {
      setCurrentPdf(createFreshSavedPdfWork(''));
    } else if (mod === 'kad') {
      setCurrentKad(buildFreshSavedKadWork());
    }
    setPendingModuleDeviceFiles({ module: mod, files: [file] });
    setModuleSessionKey((k) => k + 1);
    setPendingLaunchModule(null);
    setIsWelcomeScreenOpen(false);
    setActiveModule(mod);
  };

  // Background Notification Engine State
  const [activePhoneNotifications, setActivePhoneNotifications] = useState<
    ActivePhoneNotification[]
  >([]);
  const [firedNotificationKeys, setFiredNotificationKeys] = useState<string[]>(
    () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.FIRED_NOTIFS);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }
  );
  const [focusedCalendarTaskId, setFocusedCalendarTaskId] = useState<
    string | null
  >(null);
  const [focusedCalendarDate, setFocusedCalendarDate] = useState<string | null>(
    null
  );

  // Register Service Worker (/sw-notifications.js) & handle notificationclick from Phone Notification Drawer
  useEffect(() => {
    void registerPejabatNotificationServiceWorker();

    // Check if app was opened/re-opened via clients.openWindow('/?module=...')
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const targetModule = params.get('module');
      const paramTaskId = params.get('taskId');
      const paramDate = params.get('date');
      const paramAction = params.get('action');
      const paramProtocol = params.get('protocol');

      const validModules = new Set([
        'surat',
        'lembar',
        'bentang',
        'lukis',
        'pdf',
        'layar',
        'laci',
        'templat',
        'kad',
      ]);

      let resolvedModule = targetModule;
      if (!resolvedModule && paramProtocol) {
        const cleaned = paramProtocol
          .replace(/^web\+pejabat:\/\//i, '')
          .replace(/^web\+pejabat:/i, '')
          .split(/[/?#]/)[0]
          ?.toLowerCase();
        if (cleaned && validModules.has(cleaned)) {
          resolvedModule = cleaned;
        } else {
          resolvedModule = 'surat';
        }
      } else if (!resolvedModule && paramAction === 'new-note') {
        resolvedModule = 'surat';
      } else if (!resolvedModule && paramAction === 'share-target') {
        resolvedModule = 'laci';
      }

      if (resolvedModule === 'kad') {
        setIsWelcomeScreenOpen(false);
        setActiveModule('kad');
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      } else if (
        resolvedModule === 'surat' ||
        resolvedModule === 'lembar' ||
        resolvedModule === 'bentang' ||
        resolvedModule === 'lukis' ||
        resolvedModule === 'layar' ||
        resolvedModule === 'laci' ||
        resolvedModule === 'templat' ||
        resolvedModule === 'pdf'
      ) {
        setIsWelcomeScreenOpen(false);
        setActiveModule(resolvedModule);
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      } else if (paramAction === 'confirm' && paramTaskId) {
        setMemoTasks((prev) =>
          prev.map((m) =>
            m.id === paramTaskId ? { ...m, completed: true } : m
          )
        );
        if (paramDate) setFocusedCalendarDate(paramDate);
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }

    // Listen to Service Worker notificationclick postMessage events
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const handleServiceWorkerMessage = (event: MessageEvent) => {
        const data = event.data;
        if (!data) return;

        if (data.type === 'PEJABAT_NOTIFICATION_CLICK') {
          try {
            window.focus();
          } catch {
            // ignore focus restriction
          }
          setIsWelcomeScreenOpen(false);
          setActiveModule('laci');

          if (data.date) {
            setFocusedCalendarDate(data.date);
          }
          if (data.taskId) {
            setFocusedCalendarTaskId(data.taskId);
            setActivePhoneNotifications((prev) =>
              prev.filter((n) => n.task.id !== data.taskId)
            );
          }
          if (data.action === 'confirm' && data.taskId) {
            setMemoTasks((prev) =>
              prev.map((m) =>
                m.id === data.taskId ? { ...m, completed: true } : m
              )
            );
          }
        } else if (
          data.type === 'PEJABAT_NOTIFICATION_ACTION' &&
          data.action === 'close' &&
          data.taskId
        ) {
          setActivePhoneNotifications((prev) =>
            prev.filter((n) => n.task.id !== data.taskId)
          );
        }
      };

      navigator.serviceWorker.addEventListener(
        'message',
        handleServiceWorkerMessage
      );
      return () => {
        navigator.serviceWorker.removeEventListener(
          'message',
          handleServiceWorkerMessage
        );
      };
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.FIRED_NOTIFS,
        JSON.stringify(firedNotificationKeys)
      );
    } catch {
      // ignore storage errors
    }
  }, [firedNotificationKeys]);

  // Trigger a Phone System Notification (sends to Phone Notification Drawer via Service Worker / Web Notifications API + in-app card)
  const triggerPhoneNotification = (task: MemoTask, isManualTest = false) => {
    const nowTimeStr = getDeviceTimeHHMM(new Date());
    const notifId = `notif-${task.id}-${Date.now()}`;

    playPhoneNotificationSound();
    void fireNativeLocalNotification(
      task,
      () => {
        try {
          window.focus();
        } catch {
          // ignore focus restriction
        }
        setIsWelcomeScreenOpen(false);
        setFocusedCalendarDate(task.date);
        setFocusedCalendarTaskId(task.id);
        setActiveModule('laci');
      },
      isManualTest
    );

    setActivePhoneNotifications((prev) => {
      const filtered = prev.filter((n) => n.task.id !== task.id);
      return [
        {
          notifId,
          task,
          triggeredAtTimeStr: nowTimeStr,
          isManualTest,
        },
        ...filtered,
      ];
    });
  };

  // Background Check against User's Device Time (runs every 3 seconds)
  useEffect(() => {
    const checkScheduledNotifications = () => {
      const nowMs = Date.now();
      memoTasks.forEach((task) => {
        if (task.completed) return;
        const schedule = getTaskScheduleTimestamps(task);
        if (!schedule) return;

        const triggerMs = schedule.triggerDateObj.getTime();
        const eventEndWindowMs =
          schedule.eventDateObj.getTime() + 15 * 60 * 1000;
        const triggerKey = `${task.id}__${task.date}__${task.time || '09:00'}__${
          task.notificationTiming || '10_min_before'
        }`;

        // Fire when current device time reaches or passes the scheduled notification time
        if (
          nowMs >= triggerMs &&
          nowMs <= eventEndWindowMs &&
          !firedNotificationKeys.includes(triggerKey)
        ) {
          setFiredNotificationKeys((prev) =>
            prev.includes(triggerKey) ? prev : [...prev, triggerKey]
          );
          triggerPhoneNotification(task, false);
        }
      });
    };

    checkScheduledNotifications();
    const timer = window.setInterval(checkScheduledNotifications, 3000);
    return () => window.clearInterval(timer);
  }, [memoTasks, firedNotificationKeys]);

  // Quick Action 1: [ ✓ Sahkan ] — Confirm & complete task without opening full app/calendar
  const handleConfirmPhoneNotificationTask = (
    notifId: string,
    taskId: string
  ) => {
    setMemoTasks((prev) =>
      prev.map((m) => (m.id === taskId ? { ...m, completed: true } : m))
    );
    setActivePhoneNotifications((prev) =>
      prev.filter((n) => n.notifId !== notifId)
    );
  };

  // Quick Action 2: [ ✕ Tutup ] — Dismiss notification card
  const handleDismissPhoneNotification = (notifId: string) => {
    setActivePhoneNotifications((prev) =>
      prev.filter((n) => n.notifId !== notifId)
    );
  };

  // Quick Action 3: [ ↗ Buka Acara ] — Open event directly in Kalender
  const handleOpenPhoneNotificationEvent = (
    notifId: string,
    task: MemoTask
  ) => {
    setActivePhoneNotifications((prev) =>
      prev.filter((n) => n.notifId !== notifId)
    );
    try {
      window.focus();
    } catch {
      // ignore focus error
    }
    setIsWelcomeScreenOpen(false);
    setFocusedCalendarDate(task.date);
    setFocusedCalendarTaskId(task.id);
    setActiveModule('laci');
  };

  // Memo / Task Handlers
  const handleAddMemoTask = (
    task: Omit<MemoTask, 'id' | 'createdAt' | 'completed'>
  ) => {
    void ensureNotificationPermission();
    const newMemo: MemoTask = {
      ...task,
      id: `memo-${Date.now()}`,
      completed: false,
      createdAt: formatDateDDMMYYYY(new Date()),
    };
    setMemoTasks((prev) => [newMemo, ...prev]);
  };

  const handleToggleMemoTask = (id: string) => {
    setMemoTasks((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
  };

  const handleDeleteMemoTask = (id: string) => {
    setMemoTasks((prev) => prev.filter((m) => m.id !== id));
    setActivePhoneNotifications((prev) =>
      prev.filter((n) => n.task.id !== id)
    );
  };

  const handleResetAllData = () => {
    const pid = ensurePersistentProfileId(userProfile);
    setSavedWorks(INITIAL_SAVED_WORKS);
    setMemoTasks(INITIAL_MEMO_TASKS);
    setUserProfile({ ...INITIAL_USER_PROFILE, profileId: pid });
    setFiredNotificationKeys([]);
    setTextScale('Asal');
    void clearOfflineData(STORAGE_KEYS.WORKS);
    void clearOfflineData(STORAGE_KEYS.MEMOS);
    void clearOfflineData(STORAGE_KEYS.PROFILE);
    void clearOfflineData(STORAGE_KEYS.ACTIVE_DRAFTS);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.bentang);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.lukis);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.layar);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.lembar);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.surat);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.pdf);
    void clearOfflineData(MODULE_LAST_SAVE_KEYS.kad);
    localStorage.removeItem(STORAGE_KEYS.FIRED_NOTIFS);
    localStorage.removeItem(STORAGE_KEYS.TEXT_SCALE);
  };

  const handleRestoreBackupState = (restored: PejabatRestoredLiveState) => {
    setSavedWorks(restored.savedWorks);
    setMemoTasks(restored.memoTasks);
    setFiredNotificationKeys(restored.firedNotificationKeys);
    setUserProfile(restored.userProfile);
    setTextScale(restored.textScale);
    if (restored.permissions) {
      setAppPermissions({
        background: Boolean(restored.permissions.background),
        calendar: Boolean(restored.permissions.calendar),
        notifications: Boolean(restored.permissions.notifications),
        alwaysOnDisplay:
          restored.permissions.alwaysOnDisplay !== undefined
            ? Boolean(restored.permissions.alwaysOnDisplay)
            : true,
        deviceFolder: Boolean(restored.permissions.deviceFolder),
      });
    }
    if (restored.activeDrafts.lembar) setCurrentLembar(restored.activeDrafts.lembar);
    if (restored.activeDrafts.surat) setCurrentSurat(restored.activeDrafts.surat);
    if (restored.activeDrafts.bentang) setCurrentBentang(restored.activeDrafts.bentang);
    if (restored.activeDrafts.lukis) setCurrentLukis(restored.activeDrafts.lukis);
    if (restored.activeDrafts.pdf) setCurrentPdf(restored.activeDrafts.pdf);
    if (restored.activeDrafts.kad) setCurrentKad(restored.activeDrafts.kad);
    setModuleSessionKey((k) => k + 1);
  };

  const handleClearLaciData = () => {
    setSavedWorks([]);
    try {
      localStorage.setItem(STORAGE_KEYS.WORKS, '[]');
    } catch {
      // ignore localStorage quota error
    }
    void saveOfflineData(STORAGE_KEYS.WORKS, []);
  };

  const handleRunAutoBackupForSignOut = async (): Promise<{
    fileName: string;
    statusMessage: string;
  }> => {
    const result = await runAutoPejabatBackup({
      savedWorks,
      memoTasks,
      userProfile,
      textScale,
      permissions: appPermissions,
      activeDrafts: {
        lembar: currentLembar,
        surat: currentSurat,
        bentang: currentBentang,
        lukis: currentLukis,
        pdf: currentPdf,
        kad: currentKad,
      },
    });
    return {
      fileName: result.fileName,
      statusMessage: result.statusMessage,
    };
  };

  const handleQuickSelectModule = (mod: ActiveModule) => {
    setShowQuickModuleBar(false);
    requestOpenModule(mod);
  };

  // Terminated / Closed Application State (Triggered after confirming "Keluar")
  if (isTerminated) {
    return (
      <div
        className="min-h-screen text-[#0F172A] flex items-center justify-center p-6"
        style={{
          backgroundImage:
            'linear-gradient(180deg, #7B9BFA 0%, #B4BFF9 20%, #EDF2FF 52%, #FCE7F3 80%, #FAD5CD 100%)',
        }}
      >
        <div className="max-w-md w-full bg-white/95 backdrop-blur-md text-[#0F172A] rounded-[28px] border border-white/80 shadow-[0_18px_42px_rgba(30,41,59,0.14)] p-6 sm:p-8 space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#040D54] text-white flex items-center justify-center shadow-md">
            <Power className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-mono font-bold text-[#3B71F6]">
              PROSES DITAMATKAN · KOD 0
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">
              Sesi Aplikasi Pejabat Telah Ditutup
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Terima kasih kerana menggunakan aplikasi <strong>Pejabat</strong>. Semua fail Lembar, Surat, Bentang, Lukis dan Kad di dalam Laci telah disimpan dengan selamat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsTerminated(false);
              setIsSplashVisible(true);
              setIsWelcomeScreenOpen(true);
              setActiveModule('laci');
              setShowQuickModuleBar(false);
            }}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer"
          >
            Mulakan Semula Aplikasi Pejabat
          </button>
        </div>
      </div>
    );
  }

  // Menu Utama Screen on Launch (No auto-Laci countdown timer)
  if (isWelcomeScreenOpen) {
    return (
      <>
        {isSplashVisible && (
          <SplashScreen onFinish={() => setIsSplashVisible(false)} />
        )}
        {/* MANDATORY PERMISSIONS GATE: Forces user to enable Background, Calendar & Notifications */}
        <MandatoryPermissionsGate
          permissions={appPermissions}
          onUpdatePermissions={setAppPermissions}
        />

        <PhoneSystemNotificationOverlay
          notifications={activePhoneNotifications}
          onConfirmTask={handleConfirmPhoneNotificationTask}
          onDismissNotification={handleDismissPhoneNotification}
          onOpenEvent={handleOpenPhoneNotificationEvent}
        />

        {/* MANDATORY LAUNCH MODAL DIALOG FOR BENTANG, LUKIS, LAYAR, LEMBAR & SURAT */}
        <ModuleLaunchModal
          targetModule={pendingLaunchModule}
          savedWorks={savedWorks}
          onSelectOpenRecent={handleLaunchOpenRecent}
          onSelectCreateNew={handleLaunchCreateNew}
          onSelectOpenLaci={handleLaunchOpenLaci}
          onSelectOpenDeviceFile={handleLaunchOpenDeviceFile}
          onBackToMainMenu={handleLaunchReturnToMainMenu}
        />

        <CanvasSizePickerDialog
          isOpen={pendingNewSizeModule !== null}
          moduleType={pendingNewSizeModule || 'lukis'}
          onSelectSize={handleConfirmNewSizedLaunch}
          onOpenDeviceFile={
            pendingNewSizeModule === 'lukis'
              ? (file) => {
                  void handleOpenLukisFromDeviceFile(file);
                }
              : undefined
          }
          onOpenLaci={
            pendingNewSizeModule === 'lukis'
              ? () => {
                  setPendingNewSizeModule(null);
                  setIsLukisNewLaciPickerOpen(true);
                }
              : undefined
          }
          onClose={() => setPendingNewSizeModule(null)}
        />

        <LocalFileModal
          isOpen={isLukisNewLaciPickerOpen}
          mode="lukis"
          savedWorks={savedWorks}
          titleOverride="Buka Imej dari Laci"
          uploadButtonLabel="Buka Fail Peranti"
          selectActionLabel="Buka Imej"
          onClose={() => setIsLukisNewLaciPickerOpen(false)}
          onSelectLocalWork={handleOpenLukisFromLaciPicker}
          onUploadDeviceFile={handleOpenLukisFromDeviceFile}
        />

        <MainMenuScreen
          savedWorks={savedWorks}
          onSelectModule={handleSelectWelcomeModule}
          onOpenWork={handleOpenWorkFromLaci}
          userProfile={userProfile}
          onUpdateProfile={setUserProfile}
          onClearLaciData={handleClearLaciData}
          onRunAutoBackup={handleRunAutoBackupForSignOut}
          onResetAllData={handleResetAllData}
          memoTasks={memoTasks}
          onAddMemoTask={handleAddMemoTask}
          onToggleMemoTask={handleToggleMemoTask}
          onDeleteMemoTask={handleDeleteMemoTask}
          permissions={appPermissions}
          onUpdatePermissions={setAppPermissions}
          textScale={textScale}
          onChangeTextScale={setTextScale}
        />

        <KolajStudioController
          isOpen={isKolajFlowOpen}
          savedWorks={savedWorks}
          existingImageCount={kolajPickerMode === 'add' ? kolajImages.length : 0}
          onClose={() => setIsKolajFlowOpen(false)}
          onConfirmImages={handleConfirmKolajImages}
        />

        <OfflineToastBanner isOnline={isOnline} />
        <UnsupportedFileInfoModal />
      </>
    );
  }

  const activeLayerThemeClass =
    activeModule === 'surat'
      ? 'pejabat-layer-surat'
      : activeModule === 'lembar'
      ? 'pejabat-layer-lembar'
      : activeModule === 'bentang'
      ? 'pejabat-layer-bentang'
      : activeModule === 'lukis'
      ? 'pejabat-layer-lukis'
      : activeModule === 'layar'
      ? 'pejabat-layer-layar'
      : 'pejabat-layer-default';

  return (
    <div
      className={`h-[100dvh] w-[100vw] overflow-hidden overscroll-none flex flex-col text-[#0F172A] ${activeLayerThemeClass}`}
      style={{
        height: '100dvh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        backgroundImage:
          'linear-gradient(180deg, #7B9BFA 0%, #B4BFF9 20%, #EDF2FF 52%, #FCE7F3 80%, #FAD5CD 100%)',
        backgroundAttachment: 'fixed',
      }}
    >
      {isSplashVisible && (
        <SplashScreen onFinish={() => setIsSplashVisible(false)} />
      )}
      {/* MANDATORY PERMISSIONS GATE: Forces user to enable Background, Calendar & Notifications if any is missing */}
      <MandatoryPermissionsGate
        permissions={appPermissions}
        onUpdatePermissions={setAppPermissions}
      />

      {/* MODERN PHONE SYSTEM BACKGROUND NOTIFICATION OVERLAY (QUICK ACTIONS: SAHKAN, TUTUP, BUKA ACARA) */}
      <PhoneSystemNotificationOverlay
        notifications={activePhoneNotifications}
        onConfirmTask={handleConfirmPhoneNotificationTask}
        onDismissNotification={handleDismissPhoneNotification}
        onOpenEvent={handleOpenPhoneNotificationEvent}
      />

      {/* PEJABAT THEME TOP PANEL */}
      <header
        style={
          activeModule === 'layar'
            ? {
                flexShrink: 0,
                background:
                  'linear-gradient(115deg, #F8FAFC 0%, #EEF2F6 45%, #E2E8F0 80%, #D5DDE7 100%)',
              }
            : { flexShrink: 0 }
        }
        className={`shrink-0 flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 ${
          activeModule === 'layar'
            ? 'py-1 sm:py-1.5 border-b border-[#CBD5E1] shadow-[0_4px_16px_rgba(100,116,139,0.16)] text-[#1E293B]'
            : 'py-1.5 sm:py-2.5 bg-[#040D54]/92 backdrop-blur-md border-b border-indigo-300/35 shadow-[0_4px_16px_rgba(30,41,59,0.16)] text-white'
        } select-none overflow-visible z-50`}
      >
        <div ref={quickBarRef} className="relative flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowQuickModuleBar((prev) => !prev)}
            title="Buka pintasan Surat, Lembar, Bentang, Lukis, Templat & Laci"
            aria-label="Pintasan Pejabat"
            aria-expanded={showQuickModuleBar}
            className={`rounded-2xl p-0.5 border-2 transition-all shrink-0 cursor-pointer ${
              showQuickModuleBar
                ? 'border-white bg-[#3B71F6] shadow-md'
                : 'border-transparent hover:border-white/60'
            }`}
          >
            <img
              src="./assets/aistudio/Kanvas_Lukis_Baharu_1c92800e.png"
              alt="Pejabat"
              className="w-8 h-8 rounded-xl object-cover shadow-sm shrink-0"
            />
          </button>

          {showQuickModuleBar && activeModule === 'layar' && (
            <div
              role="menu"
              aria-label="Pintasan Pantas Modul Pejabat"
              className="absolute top-full left-0 mt-3 z-[999] bg-transparent flex flex-col gap-2"
            >
              {/* 0. Menu Utama (Di atas Surat) */}
              <button
                type="button"
                onClick={() => {
                  setShowQuickModuleBar(false);
                  if (activeModule === 'layar' && layarHasUploadedMediaRef.current) {
                    guardLayarExit(() => setIsWelcomeScreenOpen(true));
                  } else if (isEditorWorkspace) {
                    setIsHomeConfirmOpen(true);
                  } else {
                    setIsWelcomeScreenOpen(true);
                  }
                }}
                title="Menu Utama"
                aria-label="Menu Utama"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer bg-[#2563EB] hover:bg-[#1D4ED8] ring-2 ring-white/80 text-white"
              >
                <Home className="w-5 h-5 shrink-0" />
              </button>

              {/* 1. Surat */}
              <button
                type="button"
                onClick={() => handleQuickSelectModule('surat')}
                title="Surat"
                aria-label="Surat"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-2 ring-white/80"
              >
                <span className="scale-[0.85] origin-center flex items-center justify-center w-full h-full">
                  <SuratCircularIcon />
                </span>
              </button>

              {/* 2. Bentang */}
              <button
                type="button"
                onClick={() => handleQuickSelectModule('bentang')}
                title="Bentang"
                aria-label="Bentang"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-2 ring-white/80"
              >
                <span className="scale-[0.85] origin-center flex items-center justify-center w-full h-full">
                  <BentangCircularIcon />
                </span>
              </button>

              {/* 3. Lembar */}
              <button
                type="button"
                onClick={() => handleQuickSelectModule('lembar')}
                title="Lembar"
                aria-label="Lembar"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-2 ring-white/80"
              >
                <span className="scale-[0.85] origin-center flex items-center justify-center w-full h-full">
                  <LembarCircularIcon />
                </span>
              </button>

              {/* 4. Lukis */}
              <button
                type="button"
                onClick={() => handleQuickSelectModule('lukis')}
                title="Lukis"
                aria-label="Lukis"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-2 ring-white/80"
              >
                <span className="scale-[0.85] origin-center flex items-center justify-center w-full h-full">
                  <LukisCircularIcon />
                </span>
              </button>

              {/* 5. Kolaj */}
              <button
                type="button"
                onClick={() => handleQuickSelectModule('kolaj')}
                title="Kolaj"
                aria-label="Kolaj"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-2 ring-white/80"
              >
                <span className="scale-[0.85] origin-center flex items-center justify-center w-full h-full">
                  <KolajCircularIcon />
                </span>
              </button>

              {/* 6. PDF */}
              <button
                type="button"
                onClick={() => handleQuickSelectModule('pdf')}
                title="PDF"
                aria-label="PDF"
                className="w-10 h-10 rounded-full shrink-0 overflow-hidden flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-2 ring-white/80"
              >
                <span className="scale-[0.85] origin-center flex items-center justify-center w-full h-full">
                  <PdfCircularIcon />
                </span>
              </button>

              </div>
          )}

          <span
            className={`text-xs font-bold px-3 py-1 rounded-full shadow-sm whitespace-nowrap shrink-0 ${MODULE_ACCENT_CLASSES[activeModule]}`}
          >
            {MODULE_LABELS[activeModule]}
          </span>
          {!isOnline && (
            <span
              title="Talian internet terputus — Mod Luar Talian & Auto-Simpan Tempatan Aktif"
              className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow-xs whitespace-nowrap shrink-0"
            >
              Offline · Auto-Simpan Aktif
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs font-bold text-white/95 shrink-0">
          {isEditorWorkspace && (canActiveModuleUndo || canActiveModuleRedo) && (
            <>
              <button
                type="button"
                disabled={!canActiveModuleUndo}
                onClick={(e) => {
                  e.stopPropagation();
                  setModuleUndoSignal((n) => n + 1);
                }}
                className="min-h-[36px] min-w-[36px] px-2 py-1.5 rounded-2xl border-2 border-white/25 bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center transition-all shrink-0 cursor-pointer"
                title="Undo"
                aria-label="Undo"
              >
                <Undo2 className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                disabled={!canActiveModuleRedo}
                onClick={(e) => {
                  e.stopPropagation();
                  setModuleRedoSignal((n) => n + 1);
                }}
                className="min-h-[36px] min-w-[36px] px-2 py-1.5 rounded-2xl border-2 border-white/25 bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center transition-all shrink-0 cursor-pointer"
                title="Redo"
                aria-label="Redo"
              >
                <Redo2 className="w-4 h-4 shrink-0" />
              </button>
            </>
          )}

          {activeModule === 'lukis' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                window.dispatchEvent(new CustomEvent('lukis-delete-active-target'));
              }}
              aria-label="Padam"
              title="Padam elemen atau layer terpilih"
              className="min-h-[36px] min-w-[36px] px-2 py-1.5 rounded-2xl border-2 border-white/25 bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center justify-center transition-all shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
            </button>
          )}

          {isLayerWorkspace && canActiveModuleLayers && activeModule !== 'lukis' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLayerPanelOpen((prev) => !prev);
              }}
              aria-expanded={isLayerPanelOpen}
              aria-label="Panel Layer"
              title="Buka / Sembunyikan Panel Layer"
              className={`min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-2xl border-2 text-xs font-semibold flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                isLayerPanelOpen
                  ? 'bg-white text-[#040D54] border-white shadow-sm'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
            </button>
          )}

          {activeModule === 'layar' && (
            <>
              {layarExportState.isExporting ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLayarExportSignal((n) => n + 1);
                  }}
                  title="Batal Eksport Video"
                  aria-label="Batal Eksport Video"
                  className="min-h-[36px] px-2.5 py-1.5 rounded-2xl border-2 border-red-300/70 bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm shrink-0 cursor-pointer tabular-nums whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5 shrink-0" />
                  <span>{layarExportState.progress}% · Batal</span>
                </button>
              ) : (
                <div ref={layarExportMenuRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLayarExportMenuOpen((prev) => !prev);
                    }}
                    aria-expanded={isLayarExportMenuOpen}
                    title="Menu SIMPAN (Simpan Projek, Projek Saya / Draf, Resolusi, WebM, MP4)"
                    aria-label="SIMPAN"
                    className="min-h-[36px] px-3 py-1.5 rounded-2xl border-2 border-[#64748B]/70 bg-[#FFFFFF] hover:bg-[#F1F5F9] text-[#1E293B] text-xs font-extrabold shadow-[0_2px_10px_rgba(100,116,139,0.22)] flex items-center gap-1 transition-all shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <span>SIMPAN</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isLayarExportMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isLayarExportMenuOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-full mt-2 w-56 bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1.5 text-[#1E293B]"
                    >
                      <div className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        Projek & Eksport
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLayarExportMenuOpen(false);
                          setLayarSaveProjectSignal((n) => n + 1);
                        }}
                        title="Simpan Projek ke Storan Tempatan & Laci (Tab Layar)"
                        className="w-full px-3 py-2 rounded-xl bg-[#E2E8F0] hover:bg-[#CBD5E1] border border-[#94A3B8] text-[#1E293B] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <Save className="w-3.5 h-3.5 shrink-0 text-[#475569]" />
                        <span>Simpan Projek</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLayarExportMenuOpen(false);
                          setLayarProjectsSignal((n) => n + 1);
                        }}
                        title="Buka Menu Projek Saya / Draf Tempatan"
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#CBD5E1] text-[#334155] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <FolderOpen className="w-3.5 h-3.5 shrink-0 text-[#64748B]" />
                        <span>Projek Saya / Draf</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLayarExportMenuOpen(false);
                          setLayarResolutionSignal((n) => n + 1);
                        }}
                        title="Tetapan Resolusi, FPS, Bitrate & Eksport GIF"
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-[#EEF2F6] border border-[#CBD5E1] text-[#334155] text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-[#475569]" />
                        <span>Resolusi</span>
                      </button>

                      <div className="my-0.5 border-t border-[#CBD5E1]" />
                      <div className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        Eksport Video
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setLayarExportFormat('webm');
                          setIsLayarExportMenuOpen(false);
                          setLayarExportSignal((n) => n + 1);
                        }}
                        title="Eksport & Muat Turun Fail Video WebM (VP9/Opus)"
                        className="w-full px-3 py-2 rounded-xl bg-[#64748B] hover:bg-[#475569] text-white text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors shadow-xs"
                      >
                        <span className="flex items-center gap-1.5">
                          <Film className="w-3.5 h-3.5" />
                          <span>WebM</span>
                        </span>
                        <span className="text-[10px] font-semibold text-slate-200">VP9/Opus</span>
                      </button>
                      <button
                        id="simpan-mp4"
                        type="button"
                        onClick={() => {
                          setLayarExportFormat('mp4');
                          setIsLayarExportMenuOpen(false);
                          setLayarExportSignal((n) => n + 1);
                        }}
                        title="Eksport & Muat Turun Fail Video MP4"
                        className="w-full px-3 py-2 rounded-xl bg-[#475569] hover:bg-[#334155] text-white text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors shadow-xs"
                      >
                        <span className="flex items-center gap-1.5">
                          <Film className="w-3.5 h-3.5" />
                          <span>MP4</span>
                        </span>
                        <span className="text-[10px] font-semibold text-slate-200">H.264/AAC</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeModule === 'kolaj' && (
            <div ref={kolajSaveMenuRef} className="relative shrink-0">
              <button
                type="button"
                disabled={kolajImages.length === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsKolajSaveMenuOpen((prev) => !prev);
                }}
                aria-expanded={isKolajSaveMenuOpen}
                title="Menu Simpan (Simpan di Peranti / Simpan di Laci / WhatsApp)"
                aria-label="Simpan"
                className="min-h-[36px] px-3 py-1.5 rounded-2xl border-2 border-emerald-200/80 bg-[#22C55E] hover:bg-[#2ECC71] text-slate-950 text-xs font-extrabold shadow-[0_2px_10px_rgba(16,185,129,0.35)] flex items-center gap-1.5 transition-all shrink-0 cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {kolajSaveState.isDirectSaving ||
                kolajSaveState.isSavingLaci ||
                kolajSaveState.isWhatsappSharing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : kolajSaveState.directSaveSuccess ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Save className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {kolajSaveState.isWhatsappSharing
                    ? 'Menghantar...'
                    : kolajSaveState.isDirectSaving || kolajSaveState.isSavingLaci
                    ? 'Menyimpan...'
                    : kolajSaveState.directSaveSuccess
                    ? 'Disimpan (.jpg)'
                    : 'Simpan'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isKolajSaveMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isKolajSaveMenuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-full mt-2 w-56 bg-[#040D54]/95 backdrop-blur-md border-2 border-white/30 rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1.5"
                >
                  <button
                    type="button"
                    disabled={
                      kolajImages.length === 0 ||
                      kolajSaveState.isDirectSaving ||
                      kolajSaveState.isSavingLaci ||
                      kolajSaveState.isWhatsappSharing
                    }
                    onClick={() => {
                      setIsKolajSaveMenuOpen(false);
                      setKolajDirectSaveSignal((n) => n + 1);
                    }}
                    title="Muat turun hasil kolaj terus ke peranti sebagai fail .JPG"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0 text-sky-300" />
                    <span>Simpan di Peranti</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      kolajImages.length === 0 ||
                      kolajSaveState.isSavingLaci ||
                      kolajSaveState.isDirectSaving ||
                      kolajSaveState.isWhatsappSharing
                    }
                    onClick={() => {
                      setIsKolajSaveMenuOpen(false);
                      setKolajSaveLaciSignal((n) => n + 1);
                    }}
                    title="Simpan kolaj ini ke dalam Laci"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#22C55E] hover:bg-[#2ECC71] border border-emerald-200/80 text-slate-950 text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    <Save className="w-4 h-4 shrink-0" />
                    <span>Simpan di Laci</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      kolajImages.length === 0 ||
                      kolajSaveState.isWhatsappSharing ||
                      kolajSaveState.isDirectSaving ||
                      kolajSaveState.isSavingLaci
                    }
                    onClick={() => {
                      setIsKolajSaveMenuOpen(false);
                      setKolajWhatsappShareSignal((n) => n + 1);
                    }}
                    title="Hantar kolaj terus ke WhatsApp"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#2BE070] border border-emerald-200/90 text-slate-950 text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0 fill-current"
                      aria-hidden="true"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.38.79-.38.2 0 .4.01.57.01.18.01.43-.07.67.51.24.59.82 2.04.9 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.13.08.73-.16 1.41z" />
                    </svg>
                    <span>WhatsApp</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <PWAInstallButton variant="header" tone={activeModule === 'layar' ? 'light' : 'dark'} />

          {/* SAIZ (Resize Font) Button & Floating Pelaras */}
          <div ref={fontResizeRef} className="relative shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFontResizeOpen((prev) => !prev);
              }}
              className={`min-h-[42px] px-2.5 py-1 rounded-2xl border-2 flex flex-col items-center justify-center transition-all shrink-0 cursor-pointer ${
                isFontResizeOpen
                  ? 'bg-white text-[#040D54] border-white shadow-sm'
                  : activeModule === 'layar'
                  ? 'bg-white/80 hover:bg-white text-[#1E293B] border-[#94A3B8]/80 shadow-xs'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
              }`}
              title="SAIZ"
              aria-label="SAIZ"
              aria-expanded={isFontResizeOpen}
            >
              {/* Icon A+ */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M3.5 19L8.5 5L13.5 19" />
                <path d="M5.3 14H11.7" />
                <path d="M18.5 8.5V15.5" />
                <path d="M15 12H22" />
              </svg>
              <span className="text-[9px] sm:text-[10px] font-black tracking-wider leading-none mt-1 whitespace-nowrap">
                SAIZ
              </span>
            </button>

            {isFontResizeOpen && (
              <div
                role="dialog"
                aria-label="Pelaras Saiz Font"
                onClick={(e) => e.stopPropagation()}
                className="absolute top-full right-0 mt-2 z-[999] bg-[#040D54]/95 backdrop-blur-md border-2 border-white/30 rounded-2xl shadow-[0_14px_36px_rgba(4,13,84,0.45)] py-3 px-2 flex flex-col items-center select-none min-w-[48px]"
              >
                {/* Tanda + di atas */}
                <button
                  type="button"
                  onClick={() => {
                    const steps: TextScaleOption[] = ['Asal', '+1', '+2', '+3', '+4'];
                    const idx = steps.indexOf(textScale);
                    if (idx < steps.length - 1) {
                      setTextScale(steps[idx + 1]);
                    }
                  }}
                  disabled={textScale === '+4'}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 disabled:opacity-30 disabled:pointer-events-none text-white text-xl font-bold flex items-center justify-center cursor-pointer transition-all leading-none"
                  aria-label="Besarkan Saiz Font"
                >
                  +
                </button>

                {/* Pelaras Level Notches / Track (tiada tulisan melainkan pips) */}
                <div className="flex flex-col items-center justify-between my-2.5 py-1 h-28 relative">
                  <div className="absolute top-2 bottom-2 w-1 bg-white/25 rounded-full" />
                  {(['+4', '+3', '+2', '+1', 'Asal'] as TextScaleOption[]).map((step) => {
                    const isSelected = textScale === step;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => setTextScale(step)}
                        aria-label={`Tahap ${step}`}
                        className={`relative z-10 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'w-5 h-5 bg-white border-2 border-[#040D54] shadow-md scale-110'
                            : 'w-3 h-3 bg-white/50 hover:bg-white/90'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#3B71F6]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Tanda - di bawah */}
                <button
                  type="button"
                  onClick={() => {
                    const steps: TextScaleOption[] = ['Asal', '+1', '+2', '+3', '+4'];
                    const idx = steps.indexOf(textScale);
                    if (idx > 0) {
                      setTextScale(steps[idx - 1]);
                    }
                  }}
                  disabled={textScale === 'Asal'}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 disabled:opacity-30 disabled:pointer-events-none text-white text-xl font-bold flex items-center justify-center cursor-pointer transition-all leading-none"
                  aria-label="Kecilkan Saiz Font"
                >
                  −
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT VIEWPORT */}
      <main
        className={`flex-1 min-h-0 w-full mx-auto ${
          activeModule === 'layar' || activeModule === 'kolaj' || activeModule === 'pdf'
            ? 'flex flex-col overflow-hidden p-0'
            : activeModule === 'lembar'
            ? 'max-w-7xl flex flex-col overflow-hidden px-2 sm:px-6 pt-1 pb-0'
            : activeModule === 'laci'
            ? 'max-w-7xl overflow-y-auto overscroll-contain px-3 sm:px-6 pt-4 pb-24'
            : activeModule === 'kad' || activeModule === 'templat'
            ? 'max-w-7xl overflow-y-auto overscroll-contain px-3 sm:px-6 pt-4 pb-24'
            : activeModule === 'surat' ||
              activeModule === 'bentang' ||
              activeModule === 'lukis'
            ? 'max-w-7xl overflow-y-auto overscroll-contain px-2 sm:px-6 pt-2 pb-6'
            : 'max-w-7xl overflow-y-auto overscroll-contain px-4 sm:px-8 py-6 sm:py-8'
        }`}
      >
        {activeModule === 'laci' && (
          <LaciModule
            savedWorks={savedWorks}
            onOpenWork={handleOpenWorkFromLaci}
            onDeleteWork={handleDeleteWorkFromLaci}
            onDuplicateWork={handleDuplicateWork}
            onNewLembar={handleCreateNewLembar}
            onNewSurat={handleCreateNewSurat}
            onNavigateHome={() => setIsWelcomeScreenOpen(true)}
            onNavigateModule={(mod) => requestOpenModule(mod)}
            onRequestKeluar={() => setIsKeluarModalOpen(true)}
            onSaveWork={handleSaveWorkToLaci}
            initialFilter={laciInitialFilter}
            userProfile={userProfile}
            onUpdateProfile={setUserProfile}
            memoTasks={memoTasks}
            textScale={textScale}
            permissions={appPermissions}
            onUpdatePermissions={setAppPermissions}
            activeDrafts={{
              lembar: currentLembar,
              surat: currentSurat,
              bentang: currentBentang,
              lukis: currentLukis,
              pdf: currentPdf,
              kad: currentKad,
            }}
            onRestoreBackupState={handleRestoreBackupState}
          />
        )}

        {activeModule === 'lembar' && (
          <LembarModule
            key={`lembar-${moduleSessionKey}`}
            activeWork={currentLembar}
            savedWorks={savedWorks}
            onSaveToLaci={handleSaveWorkToLaci}
            onOpenWork={handleOpenWorkFromLaci}
            undoSignal={moduleUndoSignal}
            onUndoAvailabilityChange={setCanActiveModuleUndo}
            redoSignal={moduleRedoSignal}
            onRedoAvailabilityChange={setCanActiveModuleRedo}
            onSelectModule={(mod) => requestOpenModule(mod)}
            onApplyTemplateWork={handleApplyTemplateFromBottomSheet}
            initialDeviceFiles={
              pendingModuleDeviceFiles?.module === 'lembar'
                ? pendingModuleDeviceFiles.files
                : null
            }
            onClearInitialDeviceFiles={() =>
              setPendingModuleDeviceFiles((prev) =>
                prev?.module === 'lembar' ? null : prev
              )
            }
          />
        )}

        {activeModule === 'surat' && (
          <SuratModule
            key={`surat-${moduleSessionKey}`}
            activeWork={currentSurat}
            savedWorks={savedWorks}
            userProfile={userProfile}
            onSaveToLaci={handleSaveWorkToLaci}
            onOpenWork={handleOpenWorkFromLaci}
            undoSignal={moduleUndoSignal}
            onUndoAvailabilityChange={setCanActiveModuleUndo}
            redoSignal={moduleRedoSignal}
            onRedoAvailabilityChange={setCanActiveModuleRedo}
            onSelectModule={(mod) => requestOpenModule(mod)}
            onApplyTemplateWork={handleApplyTemplateFromBottomSheet}
            initialDeviceFiles={
              pendingModuleDeviceFiles?.module === 'surat'
                ? pendingModuleDeviceFiles.files
                : null
            }
            onClearInitialDeviceFiles={() =>
              setPendingModuleDeviceFiles((prev) =>
                prev?.module === 'surat' ? null : prev
              )
            }
          />
        )}

        {activeModule === 'bentang' && (
          <BentangModule
            key={`bentang-${moduleSessionKey}`}
            activeWork={currentBentang}
            savedWorks={savedWorks}
            onSaveWork={(w) => handleSaveWorkToLaci(w)}
            onSelectLocalWork={(w) => {
              setCurrentBentang(w);
              setModuleSessionKey((k) => k + 1);
              setActiveModule('bentang');
            }}
            undoSignal={moduleUndoSignal}
            onUndoAvailabilityChange={setCanActiveModuleUndo}
            redoSignal={moduleRedoSignal}
            onRedoAvailabilityChange={setCanActiveModuleRedo}
            isLayerPanelOpen={isLayerPanelOpen}
            onCloseLayerPanel={() => setIsLayerPanelOpen(false)}
            onLayerAvailabilityChange={setCanActiveModuleLayers}
            onSelectModule={(mod) => requestOpenModule(mod)}
            onApplyTemplateWork={handleApplyTemplateFromBottomSheet}
            initialDeviceFiles={
              pendingModuleDeviceFiles?.module === 'bentang'
                ? pendingModuleDeviceFiles.files
                : null
            }
            onClearInitialDeviceFiles={() =>
              setPendingModuleDeviceFiles((prev) =>
                prev?.module === 'bentang' ? null : prev
              )
            }
          />
        )}

        {activeModule === 'lukis' && (
          <LukisModule
            key={`lukis-${moduleSessionKey}`}
            activeWork={currentLukis}
            savedWorks={savedWorks}
            onSaveWork={(w) => handleSaveWorkToLaci(w)}
            onSelectLocalWork={(w) => {
              setCurrentLukis(w);
              setModuleSessionKey((k) => k + 1);
              setActiveModule('lukis');
            }}
            onSendToSurat={handleSendImageToSurat}
            onSendToLembar={handleSendImageToLembar}
            onSendToBentang={handleSendImageToBentang}
            undoSignal={moduleUndoSignal}
            onUndoAvailabilityChange={setCanActiveModuleUndo}
            redoSignal={moduleRedoSignal}
            onRedoAvailabilityChange={setCanActiveModuleRedo}
            isLayerPanelOpen={isLayerPanelOpen}
            onCloseLayerPanel={() => setIsLayerPanelOpen(false)}
            onToggleLayerPanel={() => setIsLayerPanelOpen((prev) => !prev)}
            onLayerAvailabilityChange={setCanActiveModuleLayers}
            onSelectModule={(mod) => requestOpenModule(mod)}
            onApplyTemplateWork={handleApplyTemplateFromBottomSheet}
            initialDeviceFiles={
              pendingModuleDeviceFiles?.module === 'lukis'
                ? pendingModuleDeviceFiles.files
                : null
            }
            onClearInitialDeviceFiles={() =>
              setPendingModuleDeviceFiles((prev) =>
                prev?.module === 'lukis' ? null : prev
              )
            }
          />
        )}

        {activeModule === 'kolaj' && (
          <KolajModuleWorkspace
            images={kolajImages}
            onImagesChange={setKolajImages}
            onAddMorePhotos={() => {
              setKolajPickerMode('add');
              setIsKolajFlowOpen(true);
            }}
            onSaveToLaci={handleSaveKolajToLaci}
            directSaveSignal={kolajDirectSaveSignal}
            saveToLaciSignal={kolajSaveLaciSignal}
            whatsappShareSignal={kolajWhatsappShareSignal}
            onSaveStateChange={setKolajSaveState}
          />
        )}

        {activeModule === 'pdf' && (
          <PdfModule
            key={`pdf-${moduleSessionKey}`}
            activeWork={currentPdf}
            savedWorks={savedWorks}
            onSaveToLaci={handleSaveWorkToLaci}
            onOpenWork={handleOpenWorkFromLaci}
            undoSignal={moduleUndoSignal}
            redoSignal={moduleRedoSignal}
            onUndoAvailabilityChange={setCanActiveModuleUndo}
            onRedoAvailabilityChange={setCanActiveModuleRedo}
            initialDeviceFiles={
              pendingModuleDeviceFiles?.module === 'pdf'
                ? pendingModuleDeviceFiles.files
                : null
            }
            onClearInitialDeviceFiles={() =>
              setPendingModuleDeviceFiles((prev) =>
                prev?.module === 'pdf' ? null : prev
              )
            }
          />
        )}

        {activeModule === 'kad' && (
          <KadJemputanModule
            key={`kad-${moduleSessionKey}`}
            activeWork={currentKad}
            onSaveToLaci={handleSaveWorkToLaci}
            onDraftChange={setCurrentKad}
            onDirtyStateChange={setKadHasUnsavedChanges}
            onRegisterFlushSave={registerKadFlushSave}
            initialDeviceFiles={
              pendingModuleDeviceFiles?.module === 'kad'
                ? pendingModuleDeviceFiles.files
                : null
            }
            onClearInitialDeviceFiles={() =>
              setPendingModuleDeviceFiles((prev) =>
                prev?.module === 'kad' ? null : prev
              )
            }
          />
        )}

        {activeModule === 'layar' && (
          <LayarModule
            key={`layar-${moduleSessionKey}`}
            onSelectModule={(mod) => requestOpenModule(mod)}
            savedWorks={savedWorks}
            onSaveWork={handleSaveWorkToLaci}
            onDeleteWork={handleDeleteWorkFromLaci}
            activeLayarProjectId={activeLayarProjectId}
            projectsSignal={layarProjectsSignal}
            saveProjectSignal={layarSaveProjectSignal}
            shareSignal={layarShareSignal}
            resolutionSignal={layarResolutionSignal}
            exportSignal={layarExportSignal}
            exportFormat={layarExportFormat}
            settingsSignal={layarSettingsSignal}
            onExportStateChange={(isExporting, progress) =>
              setLayarExportState({ isExporting, progress })
            }
            initialLayarTemplateId={pendingLayarTemplateId}
            onClearInitialLayarTemplate={() => setPendingLayarTemplateId(null)}
            launchMode={layarLaunchMode}
            initialDeviceFile={layarDeviceFiles?.[0] ?? null}
            initialDeviceFiles={layarDeviceFiles}
            onClearInitialDeviceFile={() => setLayarDeviceFiles(null)}
            onClearInitialDeviceFiles={() => setLayarDeviceFiles(null)}
            onHasUploadedMediaChange={setLayarHasUploadedMedia}
            registerFlushSave={registerLayarFlushSave}
            onOpenLaciVideoDrafts={() => handleLaunchOpenLaci('layar')}
            alwaysOnDisplayEnabled={appPermissions.alwaysOnDisplay ?? true}
            onToggleAlwaysOnDisplay={() =>
              setAppPermissions((prev) => ({
                ...prev,
                alwaysOnDisplay: !(prev.alwaysOnDisplay ?? true),
              }))
            }
            onDeviceFolderGranted={() =>
              setAppPermissions((prev) =>
                prev.deviceFolder ? prev : { ...prev, deviceFolder: true }
              )
            }
          />
        )}

        {activeModule === 'templat' && (
          <TemplatModule
            onSelectModule={(mod) => requestOpenModule(mod)}
            onOpenNewTemplateWork={(w) => {
              skipLaunchModalOnceRef.current = true;
              setModuleSessionKey((k) => k + 1);
              if (w.type === 'surat') setCurrentSurat(w as SavedSuratWork);
              else if (w.type === 'lembar') setCurrentLembar(w as SavedLembarWork);
              else if (w.type === 'bentang') setCurrentBentang(w as SavedBentangWork);
              else if (w.type === 'kad') setCurrentKad(w as SavedKadJemputanWork);
              else if (w.type === 'layar') {
                setPendingLayarTemplateId(null);
                setLayarLaunchMode('recent');
                setActiveLayarProjectId(w.id);
                handleSaveWorkToLaci(w as SavedLayarWork);
              }
            }}
            onEditVideoTemplateInLayar={(tmplId) => {
              setPendingLayarTemplateId(tmplId);
              setModuleSessionKey((k) => k + 1);
              setActiveModule('layar');
            }}
            onUseUnsurImage={(dataUrl, imgTitle) => {
              const newLukis: SavedLukisWork = {
                id: `lukis-unsur-${Date.now()}`,
                type: 'lukis',
                title: imgTitle,
                updatedAt: 'Baru sahaja · Unsur Visual',
                imageDataUrl: dataUrl,
                width: 960,
                height: 640,
                fileFormat: 'png',
                collageCount: 4,
                collageSlots: [],
              };
              setCurrentLukis(newLukis);
              handleSaveWorkToLaci(newLukis);
              setModuleSessionKey((k) => k + 1);
              setActiveModule('lukis');
            }}
          />
        )}
      </main>

      {/* MANDATORY LAUNCH MODAL DIALOG FOR BENTANG, LUKIS, LAYAR, LEMBAR & SURAT */}
      <ModuleLaunchModal
        targetModule={pendingLaunchModule}
        savedWorks={savedWorks}
        onSelectOpenRecent={handleLaunchOpenRecent}
        onSelectCreateNew={handleLaunchCreateNew}
        onSelectOpenLaci={handleLaunchOpenLaci}
        onSelectOpenDeviceFile={handleLaunchOpenDeviceFile}
        onBackToMainMenu={handleLaunchReturnToMainMenu}
      />

      {/* DIALOG SAIZ KANVAS / SLAID BAHARU (4x4 / 12 SAIZ PX) UNTUK BUAT BAHARU LUKIS & BENTANG */}
      <CanvasSizePickerDialog
        isOpen={pendingNewSizeModule !== null}
        moduleType={pendingNewSizeModule || 'lukis'}
        onSelectSize={handleConfirmNewSizedLaunch}
        onOpenDeviceFile={
          pendingNewSizeModule === 'lukis'
            ? (file) => {
                void handleOpenLukisFromDeviceFile(file);
              }
            : undefined
        }
        onOpenLaci={
          pendingNewSizeModule === 'lukis'
            ? () => {
                setPendingNewSizeModule(null);
                setIsLukisNewLaciPickerOpen(true);
              }
            : undefined
        }
        onClose={() => setPendingNewSizeModule(null)}
      />

      <LocalFileModal
        isOpen={isLukisNewLaciPickerOpen}
        mode="lukis"
        savedWorks={savedWorks}
        titleOverride="Buka Imej dari Laci"
        uploadButtonLabel="Buka Fail Peranti"
        selectActionLabel="Buka Imej"
        onClose={() => setIsLukisNewLaciPickerOpen(false)}
        onSelectLocalWork={handleOpenLukisFromLaciPicker}
        onUploadDeviceFile={handleOpenLukisFromDeviceFile}
      />

      <KolajStudioController
        isOpen={isKolajFlowOpen}
        savedWorks={savedWorks}
        existingImageCount={kolajPickerMode === 'add' ? kolajImages.length : 0}
        onClose={() => setIsKolajFlowOpen(false)}
        onConfirmImages={handleConfirmKolajImages}
      />

      {/* DIALOG BOX MINIMALIST TEMA PASTEL (5 ATAS × 5 BAWAH) UNTUK MODUL BERPANEL BIRU */}
      {showQuickModuleBar && activeModule !== 'layar' && (() => {
        const allQuickModules: Array<{
          module: ActiveModule;
          label: string;
          textColor: string;
          iconBgClass: string;
          renderIcon: () => React.ReactNode;
        }> = [
          {
            module: 'surat',
            label: 'Surat',
            textColor: 'text-[#1E40AF]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(59,113,246,0.24)]',
            renderIcon: () => <SuratCircularIcon />,
          },
          {
            module: 'lembar',
            label: 'Lembar',
            textColor: 'text-[#15803D]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(23,148,72,0.24)]',
            renderIcon: () => <LembarCircularIcon />,
          },
          {
            module: 'bentang',
            label: 'Bentang',
            textColor: 'text-[#EA580C]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(250,85,0,0.24)]',
            renderIcon: () => <BentangCircularIcon />,
          },
          {
            module: 'lukis',
            label: 'Lukis',
            textColor: 'text-[#A21CAF]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(234,66,245,0.24)]',
            renderIcon: () => <LukisCircularIcon />,
          },
          {
            module: 'kolaj',
            label: 'Kolaj',
            textColor: 'text-[#BE185D]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(219,39,119,0.28)]',
            renderIcon: () => <KolajCircularIcon />,
          },
          {
            module: 'pdf',
            label: 'PDF',
            textColor: 'text-[#047857]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(52,211,153,0.34)]',
            renderIcon: () => <PdfCircularIcon />,
          },
          {
            module: 'layar',
            label: 'Layar',
            textColor: 'text-[#475569]',
            iconBgClass:
              'bg-gradient-to-br from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8] shadow-[0_6px_14px_rgba(148,163,184,0.36)] ring-1 ring-white/80',
            renderIcon: () => <LayarCircularIcon />,
          },
          {
            module: 'laci',
            label: 'Laci',
            textColor: 'text-[#1E293B]',
            iconBgClass:
              'bg-white shadow-[0_6px_14px_rgba(30,41,59,0.14)] flex items-center justify-center p-1.5',
            renderIcon: () => <LaciBoxIllustration />,
          },
          {
            module: 'templat',
            label: 'Templat',
            textColor: 'text-[#CA8A04]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(250,204,21,0.32)]',
            renderIcon: () => <TemplatCircularIcon />,
          },
          {
            module: 'kad',
            label: 'Kad',
            textColor: 'text-[#7E22CE]',
            iconBgClass: 'shadow-[0_6px_14px_rgba(141,61,248,0.24)]',
            renderIcon: () => <KadJemputanCircularIcon />,
          },
        ];

        const visibleOtherModules = allQuickModules.filter(
          (item) => item.module !== activeModule
        );

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pintasan Modul Pejabat"
            onClick={() => setShowQuickModuleBar(false)}
            className="fixed inset-0 z-[999] bg-[#1E1B4B]/28 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          >
            <div
              ref={quickBarDialogRef}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] sm:max-w-[540px] rounded-[28px] bg-gradient-to-br from-[#F9F6FF] via-[#FFFDF4] to-[#F0F7FF] border-2 border-white/90 shadow-[0_24px_60px_rgba(30,27,75,0.24)] px-3.5 py-5 sm:px-6 sm:py-6"
            >
              <div className="grid grid-cols-5 gap-x-1.5 sm:gap-x-4 gap-y-4 sm:gap-y-5 items-start justify-items-center">
                {/* 1. Menu Utama (Home) — Sentiasa kekal di atas sebelah kiri */}
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickModuleBar(false);
                    if (activeModule === 'kad' && kadHasUnsavedChangesRef.current) {
                      guardKadExit(() => setIsWelcomeScreenOpen(true));
                    } else if (isEditorWorkspace) {
                      setIsHomeConfirmOpen(true);
                    } else {
                      setIsWelcomeScreenOpen(true);
                    }
                  }}
                  title="Menu Utama"
                  aria-label="Menu Utama"
                  className="group flex flex-col items-center gap-1.5 p-1 focus:outline-none cursor-pointer"
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#2563EB] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(37,99,235,0.28)] ring-2 ring-white/90 transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
                    <Home className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
                  </div>
                  <span
                    className="font-['DynaPuff'] pejabat-cursive-text text-[11px] sm:text-xs leading-tight text-center text-[#1E40AF] whitespace-nowrap"
                    style={{ textShadow: '0 1px 2px rgba(255,255,255,0.95)' }}
                  >
                    Menu Utama
                  </span>
                </button>

                {/* 2..10. Baki 9 Modul Lain (Tanpa Modul Semasa -> 5 Atas, 5 Bawah) */}
                {visibleOtherModules.map((item) => (
                  <button
                    key={item.module}
                    type="button"
                    onClick={() => handleQuickSelectModule(item.module)}
                    title={item.label}
                    aria-label={item.label}
                    className="group flex flex-col items-center gap-1.5 p-1 focus:outline-none cursor-pointer"
                  >
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden transition-transform duration-150 group-hover:scale-105 group-active:scale-95 ${item.iconBgClass}`}
                    >
                      {item.renderIcon()}
                    </div>
                    <span
                      className={`font-['DynaPuff'] pejabat-cursive-text text-[11px] sm:text-xs leading-tight text-center whitespace-nowrap ${item.textColor}`}
                      style={{ textShadow: '0 1px 2px rgba(255,255,255,0.95)' }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}



      {/* CLEAN QUIET FOOTER */}
      {!isEditorWorkspace &&
        activeModule !== 'laci' &&
        activeModule !== 'kad' &&
        activeModule !== 'layar' &&
        activeModule !== 'kolaj' && (
        <footer className="border-t border-white/70 bg-white/60 backdrop-blur-sm px-4 sm:px-8 py-4 text-xs text-[#334155] print:hidden">
          <div className="max-w-7xl mx-auto flex items-center justify-center sm:justify-start">
            <div className="font-medium">
              Pejabat 2.0 - https://pejabat.org
            </div>
          </div>
        </footer>
      )}

      {/* KELUAR CONFIRMATION DIALOG */}
      <KeluarModal
        isOpen={isKeluarModalOpen}
        savedWorksCount={savedWorks.length}
        memoTasksCount={memoTasks.length}
        onCancel={() => setIsKeluarModalOpen(false)}
        onConfirmTerminate={() => {
          setIsKeluarModalOpen(false);
          setIsTerminated(true);
        }}
      />

      {/* HOME NAVIGATION CONFIRMATION DIALOG (SURAT, LUKIS, LEMBAR & BENTANG) */}
      {isHomeConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-confirm-dialog-title"
          className="fixed inset-0 z-50 bg-[#040D54]/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-[24px] border border-indigo-200 shadow-[0_22px_50px_rgba(30,41,59,0.24)] overflow-hidden">
            <div className="bg-[#040D54] text-white px-5 py-3.5 flex items-center gap-2">
              <Home className="w-4 h-4 shrink-0" />
              <span
                id="home-confirm-dialog-title"
                className="text-sm font-bold tracking-tight"
              >
                {MODULE_LABELS[activeModule]}
              </span>
            </div>

            <div className="p-6 space-y-5 text-center">
              <h3 className="text-lg font-extrabold text-[#040D54]">
                Nak keluar?
              </h3>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsHomeConfirmOpen(false);
                    setIsWelcomeScreenOpen(true);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold bg-[#3B71F6] hover:bg-[#2952C2] text-white shadow-md transition-colors cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setIsHomeConfirmOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold bg-white text-[#040D54] border border-slate-300 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Tidak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* LAYAR MANDATORY EXIT GUARD DIALOG ("Simpan dahulu kerja anda dalam peranti") */}
      {isLayarExitGuardOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="layar-exit-guard-title"
          className="fixed inset-0 z-[10000] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#F8FAFC] text-[#1E293B] rounded-2xl border-2 border-[#94A3B8] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1] text-[#1E293B] border-b border-[#CBD5E1] px-5 py-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 shrink-0 text-[#475569]" />
                <span
                  id="layar-exit-guard-title"
                  className="text-sm font-extrabold tracking-tight"
                >
                  Peringatan Modul Layar
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white text-[#334155] border border-[#94A3B8]">
                Layar
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="rounded-xl border-2 border-[#CBD5E1] bg-white px-4 py-4 text-center space-y-1.5">
                <p className="text-base sm:text-lg font-extrabold text-[#1E293B] leading-snug">
                  Simpan dahulu kerja anda dalam peranti
                </p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Anda mempunyai suntingan video, slaid atau imej yang dimuat naik. Sila simpan video ke peranti atau simpan sepenuhnya ke Laci sebelum keluar.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  id="peringatan-layar-simpan-mp4"
                  type="button"
                  disabled={isLayarExitSaving}
                  onClick={() => {
                    setIsLayarExitGuardOpen(false);
                    pendingLayarExitActionRef.current = null;
                    setLayarExportFormat('mp4');
                    setLayarExportSignal((n) => n + 1);
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-extrabold bg-[#475569] hover:bg-[#334155] text-white shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4 shrink-0" />
                  <span>Simpan ke Peranti (MP4)</span>
                </button>

                <button
                  type="button"
                  disabled={isLayarExitSaving}
                  onClick={() => {
                    void (async () => {
                      setIsLayarExitSaving(true);
                      try {
                        if (layarFlushSaveRef.current) {
                          await layarFlushSaveRef.current();
                        }
                      } finally {
                        setIsLayarExitSaving(false);
                        setIsLayarExitGuardOpen(false);
                        setLayarHasUploadedMedia(false);
                        const nextAction = pendingLayarExitActionRef.current;
                        pendingLayarExitActionRef.current = null;
                        if (nextAction) {
                          nextAction();
                        }
                      }
                    })();
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold bg-[#CBD5E1] hover:bg-[#B8C4D4] text-[#1E293B] border border-[#94A3B8] shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span>
                    {isLayarExitSaving
                      ? 'Menyimpan ke Laci...'
                      : 'Simpan ke Laci & Keluar'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLayarExitSaving}
                  onClick={() => {
                    setIsLayarExitGuardOpen(false);
                    pendingLayarExitActionRef.current = null;
                  }}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold bg-white text-[#334155] border-2 border-[#CBD5E1] hover:bg-[#F1F5F9] transition-colors cursor-pointer disabled:opacity-60"
                >
                  Batal (Teruskan Suntingan)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* KAD UNSAVED EXIT GUARD DIALOG (Only shown if edits have not yet auto-saved to Laci) */}
      {isKadExitGuardOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kad-exit-guard-title"
          className="fixed inset-0 z-[10000] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-[24px] border-2 border-purple-200 shadow-[0_24px_56px_rgba(124,58,237,0.22)] overflow-hidden">
            <div className="bg-[#F8F6FF] text-[#1E1B4B] px-5 py-3.5 flex items-center justify-between gap-2 border-b border-purple-200">
              <div className="flex items-center gap-2 min-w-0">
                <FolderOpen className="w-4 h-4 shrink-0 text-[#7C3AED]" />
                <span
                  id="kad-exit-guard-title"
                  className="text-sm font-extrabold tracking-tight"
                >
                  Simpan Draf Kad
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-[#7C3AED] border border-purple-200">
                Kad
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="rounded-xl border border-purple-200 bg-[#FAF8FF] px-4 py-4 text-center space-y-1.5">
                <p className="text-base sm:text-lg font-extrabold text-[#1E1B4B] leading-snug">
                  Perubahan belum disimpan ke Laci
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Draf kad ini belum sempat auto-simpan. Simpan perubahan anda ke Laci sebelum keluar supaya kerja anda tidak hilang.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      kadFlushSaveRef.current?.();
                    } finally {
                      setIsKadExitGuardOpen(false);
                      setKadHasUnsavedChanges(false);
                      const nextAction = pendingKadExitActionRef.current;
                      pendingKadExitActionRef.current = null;
                      nextAction?.();
                    }
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-extrabold bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4 shrink-0" />
                  <span>Simpan ke Laci &amp; Keluar</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsKadExitGuardOpen(false);
                    setKadHasUnsavedChanges(false);
                    const nextAction = pendingKadExitActionRef.current;
                    pendingKadExitActionRef.current = null;
                    nextAction?.();
                  }}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                >
                  Keluar Tanpa Simpan
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsKadExitGuardOpen(false);
                    pendingKadExitActionRef.current = null;
                  }}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold bg-white text-[#6D28D9] border-2 border-purple-200 hover:bg-purple-50 transition-colors cursor-pointer"
                >
                  Batal (Teruskan Suntingan)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <UnsupportedFileInfoModal />
    </div>
  );
}
