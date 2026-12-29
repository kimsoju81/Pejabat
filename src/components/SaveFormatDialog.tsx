import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Download,
  FolderArchive,
  Loader2,
  Save,
  X,
} from 'lucide-react';

export interface SaveFormatOption {
  id: string;
  ext: string;
  label: string;
  description: string;
  recommended?: boolean;
  onSelect: () => void | Promise<void>;
}

interface SaveFormatDialogProps {
  isOpen: boolean;
  onClose: () => void;
  moduleType: 'bentang' | 'surat' | 'lembar' | 'lukis';
  fileName: string;
  onFileNameChange: (nextName: string) => void;
  options: SaveFormatOption[];
  onSaveToLaciOnly?: () => void | Promise<void>;
}

const MODULE_THEMES: Record<
  SaveFormatDialogProps['moduleType'],
  {
    heading: string;
    headerGradient: string;
    borderAccent: string;
    badgeBg: string;
    badgeText: string;
    ringColor: string;
    hoverBg: string;
    recommendedBorder: string;
    recommendedBg: string;
    recommendedTagBg: string;
    iconColor: string;
    fileNamePlaceholder: string;
  }
> = {
  bentang: {
    heading: 'Simpan Fail Bentang',
    headerGradient: 'from-[#EA580C] via-[#FA5500] to-[#F97316]',
    borderAccent: 'border-orange-200',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-[#C2410C]',
    ringColor: 'focus:ring-[#FA5500]',
    hoverBg: 'hover:bg-orange-50 hover:border-[#FA5500]',
    recommendedBorder: 'border-[#FA5500]',
    recommendedBg: 'bg-orange-50/70',
    recommendedTagBg: 'bg-[#FA5500]',
    iconColor: 'text-[#FA5500]',
    fileNamePlaceholder: 'Taip nama fail pembentangan...',
  },
  surat: {
    heading: 'Simpan Fail Surat',
    headerGradient: 'from-[#1D4ED8] via-[#3B71F6] to-[#2563EB]',
    borderAccent: 'border-indigo-200',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-[#1D4ED8]',
    ringColor: 'focus:ring-[#3B71F6]',
    hoverBg: 'hover:bg-[#EEF2FF] hover:border-[#3B71F6]',
    recommendedBorder: 'border-[#3B71F6]',
    recommendedBg: 'bg-[#EEF2FF]/70',
    recommendedTagBg: 'bg-[#3B71F6]',
    iconColor: 'text-[#3B71F6]',
    fileNamePlaceholder: 'Taip nama fail surat...',
  },
  lembar: {
    heading: 'Simpan Fail Lembar',
    headerGradient: 'from-[#047857] via-[#179448] to-[#10B981]',
    borderAccent: 'border-emerald-200',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-[#047857]',
    ringColor: 'focus:ring-[#179448]',
    hoverBg: 'hover:bg-emerald-50 hover:border-[#179448]',
    recommendedBorder: 'border-[#179448]',
    recommendedBg: 'bg-emerald-50/70',
    recommendedTagBg: 'bg-[#179448]',
    iconColor: 'text-[#179448]',
    fileNamePlaceholder: 'Taip nama fail lembar...',
  },
  lukis: {
    heading: 'Simpan Fail Lukis',
    headerGradient: 'from-[#7E22CE] via-[#C026D3] to-[#A21CAF]',
    borderAccent: 'border-fuchsia-200',
    badgeBg: 'bg-fuchsia-100',
    badgeText: 'text-[#86198F]',
    ringColor: 'focus:ring-[#C026D3]',
    hoverBg: 'hover:bg-fuchsia-50 hover:border-[#C026D3]',
    recommendedBorder: 'border-[#C026D3]',
    recommendedBg: 'bg-fuchsia-50/70',
    recommendedTagBg: 'bg-[#C026D3]',
    iconColor: 'text-[#C026D3]',
    fileNamePlaceholder: 'Taip nama fail imej...',
  },
};

export const SaveFormatDialog: React.FC<SaveFormatDialogProps> = ({
  isOpen,
  onClose,
  moduleType,
  fileName,
  onFileNameChange,
  options,
  onSaveToLaciOnly,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setBusyId(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busyId) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, busyId, onClose]);

  if (!isOpen) return null;

  const theme = MODULE_THEMES[moduleType];

  const handleTriggerOption = async (opt: SaveFormatOption) => {
    if (busyId) return;
    setBusyId(opt.id);
    try {
      await opt.onSelect();
      onClose();
    } catch (err) {
      console.error('SaveFormatDialog export failed:', err);
    } finally {
      setBusyId(null);
    }
  };

  const handleLaciOnly = async () => {
    if (busyId || !onSaveToLaciOnly) return;
    setBusyId('__laci__');
    try {
      await onSaveToLaciOnly();
      onClose();
    } catch (err) {
      console.error('Save to Laci failed:', err);
    } finally {
      setBusyId(null);
    }
  };

  const isCompactGrid = options.length > 7;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pejabat-save-format-dialog-title"
      className="fixed inset-0 z-[12000] flex items-center justify-center p-3 sm:p-5 bg-[#040D54]/55 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busyId) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-[0_24px_60px_rgba(4,13,84,0.32)] border-2 border-white/80 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div
          className={`px-5 py-4 bg-gradient-to-r ${theme.headerGradient} text-white flex items-center justify-between gap-3 shrink-0`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Save className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2
                id="pejabat-save-format-dialog-title"
                className="text-base sm:text-lg font-extrabold tracking-tight leading-tight truncate"
              >
                {theme.heading}
              </h2>
              <p className="text-[11px] sm:text-xs text-white/90 font-medium mt-0.5">
                Pilih jenis fail untuk dimuat turun ke peranti anda
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busyId !== null}
            onClick={onClose}
            aria-label="Tutup dialog simpan"
            className="w-9 h-9 rounded-2xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Editable Nama Fail */}
          <div className="space-y-1.5">
            <label
              htmlFor="pejabat-save-dialog-filename"
              className="block text-xs font-extrabold text-[#040D54]"
            >
              Nama Fail:
            </label>
            <input
              id="pejabat-save-dialog-filename"
              type="text"
              value={fileName}
              disabled={busyId !== null}
              onChange={(e) => onFileNameChange(e.target.value)}
              placeholder={theme.fileNamePlaceholder}
              className={`w-full min-h-[42px] px-3.5 py-2 bg-slate-50 border-2 ${theme.borderAccent} rounded-2xl text-sm font-bold text-[#040D54] focus:bg-white focus:outline-none focus:ring-2 ${theme.ringColor}`}
            />
          </div>

          {/* Format Picker Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#040D54]">
                Pilih Jenis Fail Muat Turun:
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Disimpan ke Laci &amp; peranti
              </span>
            </div>

            <div
              className={
                isCompactGrid
                  ? 'grid grid-cols-2 sm:grid-cols-3 gap-2'
                  : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
              }
            >
              {options.map((opt) => {
                const isThisBusy = busyId === opt.id;
                const isAnyBusy = busyId !== null;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnyBusy}
                    onClick={() => void handleTriggerOption(opt)}
                    className={`group relative text-left p-3 rounded-2xl border-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-start gap-2.5 ${
                      opt.recommended
                        ? `${theme.recommendedBorder} ${theme.recommendedBg}`
                        : `bg-white ${theme.borderAccent} ${theme.hoverBg}`
                    }`}
                  >
                    <div
                      className={`px-2 py-1.5 rounded-xl font-mono text-[11px] font-extrabold shrink-0 ${theme.badgeBg} ${theme.badgeText}`}
                    >
                      {opt.ext}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-extrabold text-[#040D54] leading-snug">
                          {opt.label}
                        </span>
                        {opt.recommended && (
                          <span
                            className={`text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md text-white ${theme.recommendedTagBg}`}
                          >
                            Disyorkan
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium leading-snug mt-0.5 line-clamp-2">
                        {opt.description}
                      </p>
                    </div>
                    <div className="shrink-0 mt-0.5">
                      {isThisBusy ? (
                        <Loader2
                          className={`w-4 h-4 animate-spin ${theme.iconColor}`}
                        />
                      ) : (
                        <Download
                          className={`w-4 h-4 ${theme.iconColor} opacity-75 group-hover:opacity-100 transition-opacity`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          {onSaveToLaciOnly ? (
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleLaciOnly()}
              className="min-h-[40px] px-3.5 py-2 rounded-2xl bg-white border-2 border-slate-300 hover:bg-slate-100 text-[#040D54] text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {busyId === '__laci__' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FolderArchive className="w-4 h-4 text-slate-600" />
              )}
              <span>Simpan ke Laci Sahaja</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Fail turut disimpan dalam Laci</span>
            </div>
          )}

          <button
            type="button"
            disabled={busyId !== null}
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-2xl bg-slate-200 hover:bg-slate-300 text-[#040D54] text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
