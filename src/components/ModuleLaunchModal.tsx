import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import {
  LaunchableWorkspaceModule,
  loadModuleIsolatedDraft,
  loadLayarProjectsIndex,
  loadOfflineData,
  preRegisterLayarDeviceFile,
} from '../utils/offlineStorage';
import {
  ACCEPT_LAYAR_MEDIA_FILES,
  ACCEPT_LUKIS_FILES,
} from '../utils/pejabatFileSecurity';
import { SavedWork } from '../types/pejabat';

export interface ModuleLaunchModalProps {
  targetModule: LaunchableWorkspaceModule | null;
  savedWorks: SavedWork[];
  onSelectOpenRecent: (mod: LaunchableWorkspaceModule) => Promise<boolean> | boolean;
  onSelectCreateNew: (mod: LaunchableWorkspaceModule) => void;
  onSelectOpenLaci: (mod: LaunchableWorkspaceModule) => void;
  onSelectOpenDeviceFile: (mod: LaunchableWorkspaceModule, file: File) => void;
  onBackToMainMenu: () => void;
}

const DEVICE_FILE_ACCEPT_BY_MODULE: Record<LaunchableWorkspaceModule, string> = {
  surat: '.doc,.docx,.odt,.rtf,.txt,.html',
  lembar: '.xls,.xlsx,.csv,.ods',
  bentang: '.ppt,.pptx,.odp',
  pdf: '.pdf',
  layar: ACCEPT_LAYAR_MEDIA_FILES,
  lukis: ACCEPT_LUKIS_FILES,
  kad: '.html,.json',
};

const MODULE_META: Record<LaunchableWorkspaceModule, { name: string }> = {
  bentang: { name: 'Bentang' },
  lukis: { name: 'Lukis' },
  layar: { name: 'Layar' },
  lembar: { name: 'Lembar' },
  surat: { name: 'Surat' },
  pdf: { name: 'PDF' },
  kad: { name: 'Kad' },
};

function BukaLaluIcon() {
  return (
    <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <circle cx="42" cy="40" r="24" fill="#D5EEF0" opacity="0.65" />
      <path
        d="M24 27 A24 24 0 1 1 21 53"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <polygon
        points="15,32 22,19 31,29"
        fill="#B8C2EE"
        stroke="#8F9BD9"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M42 26 V41 L52 47"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BuatBaharuIcon() {
  return (
    <svg viewBox="0 0 80 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path
        d="M21 15 H53 A4 4 0 0 1 57 19 V53 L45 65 H21 A4 4 0 0 1 17 61 V19 A4 4 0 0 1 21 15 Z"
        fill="#ECE6FD"
        stroke="#8F9BD9"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M45 65 V55 A2 2 0 0 1 47 53 H57 Z"
        fill="#D2C8F8"
        stroke="#8F9BD9"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M37 29 V49 M27 39 H47"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BukaLaciIcon() {
  return (
    <svg viewBox="0 0 84 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <path
        d="M20 20 H64 L72 40 V59 A4 4 0 0 1 68 63 H16 A4 4 0 0 1 12 59 V40 Z"
        fill="#EAF5FF"
        stroke="#8F9BD9"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <polygon
        points="23,24 61,24 66,38 18,38"
        fill="#CBE2FA"
        stroke="#8F9BD9"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="26" y="28" width="32" height="3.2" rx="1.6" fill="#FFFFFF" />
      <rect x="24" y="33.5" width="36" height="3.2" rx="1.6" fill="#FFFFFF" />
      <path
        d="M14 40 H70"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="2.8"
      />
      <path
        d="M34 49 V53 H50 V49"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BukaFailPerantiIcon() {
  return (
    <svg viewBox="0 0 84 80" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
      <rect
        x="16"
        y="16"
        width="34"
        height="46"
        rx="5"
        fill="#FFF5EA"
        stroke="#8F9BD9"
        strokeWidth="2.8"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <path
        d="M14 25 A4 4 0 0 1 18 21 H34 L40 28 H66 A4 4 0 0 1 70 32 V58 A5 5 0 0 1 65 63 H19 A5 5 0 0 1 14 58 Z"
        fill="#FCE3CC"
        stroke="#8F9BD9"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M14 35 H70"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M42 54 V41 M35.5 47 L42 40.5 L48.5 47"
        fill="none"
        stroke="#8F9BD9"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const ModuleLaunchModal: React.FC<ModuleLaunchModalProps> = ({
  targetModule,
  savedWorks,
  onSelectOpenRecent,
  onSelectCreateNew,
  onSelectOpenLaci,
  onSelectOpenDeviceFile,
  onBackToMainMenu,
}) => {
  const deviceFileInputRef = useRef<HTMLInputElement | null>(null);
  const [recentSummary, setRecentSummary] = useState<{
    available: boolean;
    checking: boolean;
  }>({
    available: false,
    checking: true,
  });
  const [friendlyNotice, setFriendlyNotice] = useState<string | null>(null);

  useEffect(() => {
    setFriendlyNotice(null);

    if (!targetModule) return;
    let active = true;
    setRecentSummary({
      available: false,
      checking: true,
    });

    void (async () => {
      try {
        if (targetModule === 'layar') {
          const indexList = await loadLayarProjectsIndex();
          if (!active) return;
          if (indexList.length > 0) {
            setRecentSummary({ available: true, checking: false });
            return;
          }
          const legacyAuto = await loadOfflineData<{
            projectTitle?: string;
          }>('pejabat_layar_project_autosave_v1');
          if (!active) return;
          if (legacyAuto && legacyAuto.projectTitle) {
            setRecentSummary({ available: true, checking: false });
            return;
          }
        } else {
          const isolatedDraft = await loadModuleIsolatedDraft<SavedWork>(targetModule);
          if (!active) return;
          if (isolatedDraft && isolatedDraft.type === targetModule) {
            setRecentSummary({ available: true, checking: false });
            return;
          }
        }

        const matchingWorks = savedWorks.filter((w) => w.type === targetModule);
        if (matchingWorks.length > 0) {
          setRecentSummary({ available: true, checking: false });
          return;
        }

        setRecentSummary({ available: false, checking: false });
      } catch {
        if (!active) return;
        setRecentSummary({ available: false, checking: false });
      }
    })();

    return () => {
      active = false;
    };
  }, [targetModule, savedWorks]);

  if (!targetModule) return null;

  const meta = MODULE_META[targetModule];

  const handleRecentClick = async () => {
    setFriendlyNotice(null);
    const ok = await onSelectOpenRecent(targetModule);
    if (!ok) {
      setFriendlyNotice(
        `Tiada simpanan lalu ditemui untuk modul ${meta.name}. Sila pilih "Buat Baharu" atau "Buka Laci".`
      );
    }
  };

  const handleOpenDevicePicker = () => {
    setFriendlyNotice(null);
    if (deviceFileInputRef.current) {
      deviceFileInputRef.current.value = '';
      deviceFileInputRef.current.click();
    }
  };

  const handleDeviceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (targetModule === 'layar') {
      try {
        preRegisterLayarDeviceFile(file);
      } catch {
        // LayarModule will display a friendly Malay error message if the blob cannot be read
      }
    }
    setFriendlyNotice(null);
    onSelectOpenDeviceFile(targetModule, file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={meta.name}
      onClick={onBackToMainMenu}
      className="fixed inset-0 z-[9999] bg-[#1E2448]/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] rounded-[28px] overflow-hidden bg-[#FFFDF4] shadow-[0_24px_60px_rgba(30,36,72,0.28)] border border-white/90 flex flex-col my-auto"
      >
        {/* Pastel Header Bar */}
        <div
          style={{
            background:
              'linear-gradient(125deg, #FBD5E1 0%, #F7D1EE 48%, #D4DCFC 100%)',
          }}
          className="relative px-5 sm:px-6 py-4 flex items-center justify-between gap-3 overflow-hidden"
        >
          {/* Decorative soft shapes behind header */}
          <svg
            viewBox="0 0 460 72"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M160 8 L195 20 L185 50 L150 38 Z" fill="#FFFFFF" />
            <circle cx="345" cy="40" r="36" fill="none" stroke="#8F9BD9" strokeWidth="10" />
            <polygon points="315,72 340,42 365,72" fill="#8F9BD9" />
          </svg>

          <button
            type="button"
            onClick={onBackToMainMenu}
            className="relative z-10 inline-flex items-center gap-2 px-2 py-1.5 rounded-xl text-[#8087C9] hover:text-[#4B518B] hover:bg-white/45 active:scale-95 text-sm sm:text-base font-extrabold tracking-wide uppercase transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5] shrink-0" />
            <span>KEMBALI</span>
          </button>

          <span className="relative z-10 px-4 py-1.5 rounded-xl bg-[#FFFDF6] shadow-[0_3px_10px_rgba(143,155,217,0.2)] text-[#E29BA5] text-sm sm:text-base font-extrabold tracking-wide uppercase shrink-0">
            {meta.name}
          </span>
        </div>

        {/* Body: 2x2 Pastel Cards Grid (Buka yang Lalu, Buat Baharu, Buka Laci, Buka Fail Peranti) */}
        <div className="p-4 sm:p-6 bg-[#FFFDF4] space-y-3.5">
          {friendlyNotice && (
            <div className="bg-[#FDF4F5] border border-[#F5BFC6] rounded-2xl px-3.5 py-2.5 flex items-start gap-2 text-[#7F1D1D] text-xs font-bold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
              <span>{friendlyNotice}</span>
            </div>
          )}

          <input
            ref={deviceFileInputRef}
            type="file"
            accept={DEVICE_FILE_ACCEPT_BY_MODULE[targetModule]}
            onChange={handleDeviceFileChange}
            className="hidden"
            aria-label={`Pilih fail peranti untuk ${meta.name}`}
          />

          <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
            {/* 1. Buka yang Lalu */}
            <button
              type="button"
              onClick={() => void handleRecentClick()}
              style={{
                background:
                  'linear-gradient(155deg, #D3FCF0 0%, #BDF0E3 100%)',
              }}
              className={`min-h-[132px] sm:min-h-[148px] rounded-[22px] border-2 border-[#B3E8DA] shadow-[0_4px_14px_rgba(167,226,210,0.28)] hover:brightness-[0.98] active:scale-[0.98] transition-all p-3 flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer ${
                !recentSummary.checking && !recentSummary.available ? 'opacity-85' : ''
              }`}
            >
              <BukaLaluIcon />
              <span className="text-[13px] sm:text-[15px] font-extrabold text-[#475176] leading-tight">
                Buka yang Lalu
              </span>
            </button>

            {/* 2. Buat Baharu */}
            <button
              type="button"
              onClick={() => onSelectCreateNew(targetModule)}
              style={{
                background:
                  'linear-gradient(155deg, #E5D7FD 0%, #D4C1F9 100%)',
              }}
              className="min-h-[132px] sm:min-h-[148px] rounded-[22px] border-2 border-[#C7B1F4] shadow-[0_4px_14px_rgba(199,177,244,0.3)] hover:brightness-[0.98] active:scale-[0.98] transition-all p-3 flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer"
            >
              <BuatBaharuIcon />
              <span className="text-[13px] sm:text-[15px] font-extrabold text-[#475176] leading-tight">
                Buat Baharu
              </span>
            </button>

            {/* 3. Buka Laci */}
            <button
              type="button"
              onClick={() => onSelectOpenLaci(targetModule)}
              style={{
                background:
                  'linear-gradient(155deg, #D3ECFD 0%, #BCDEFB 100%)',
              }}
              className="min-h-[132px] sm:min-h-[148px] rounded-[22px] border-2 border-[#A7D1F7] shadow-[0_4px_14px_rgba(167,209,247,0.3)] hover:brightness-[0.98] active:scale-[0.98] transition-all p-3 flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer"
            >
              <BukaLaciIcon />
              <span className="text-[13px] sm:text-[15px] font-extrabold text-[#475176] leading-tight">
                Buka Laci
              </span>
            </button>

            {/* 4. Buka Fail Peranti */}
            <button
              type="button"
              onClick={handleOpenDevicePicker}
              style={{
                background:
                  'linear-gradient(155deg, #FDE8D3 0%, #FBD6BC 100%)',
              }}
              className="min-h-[132px] sm:min-h-[148px] rounded-[22px] border-2 border-[#F4C4A3] shadow-[0_4px_14px_rgba(244,196,163,0.32)] hover:brightness-[0.98] active:scale-[0.98] transition-all p-3 flex flex-col items-center justify-center gap-2.5 text-center cursor-pointer"
            >
              <BukaFailPerantiIcon />
              <span className="text-[13px] sm:text-[15px] font-extrabold text-[#475176] leading-tight">
                Buka Fail Peranti
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
