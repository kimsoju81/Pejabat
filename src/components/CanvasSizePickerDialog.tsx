import React, { useRef } from 'react';
import { FolderOpen, Maximize2, Upload, X } from 'lucide-react';

export interface CanvasSizePreset {
  width: number;
  height: number;
  label: string;
}

export const BENTANG_SIZE_PRESETS: CanvasSizePreset[] = [
  { width: 1024, height: 768, label: '1024 × 768' },
  { width: 1280, height: 960, label: '1280 × 960' },
  { width: 1280, height: 720, label: '1280 × 720' },
  { width: 1080, height: 1080, label: '1080 × 1080' },
  { width: 1600, height: 1200, label: '1600 × 1200' },
  { width: 1920, height: 1080, label: '1920 × 1080' },
  { width: 2560, height: 1440, label: '2560 × 1440' },
  { width: 3840, height: 2160, label: '3840 × 2160' },
];

export const LUKIS_SIZE_PRESETS: CanvasSizePreset[] = [
  { width: 640, height: 480, label: '640 × 480' },
  { width: 800, height: 600, label: '800 × 600' },
  { width: 960, height: 720, label: '960 × 720' },
  { width: 1024, height: 768, label: '1024 × 768' },
  { width: 1280, height: 960, label: '1280 × 960' },
  { width: 1600, height: 1200, label: '1600 × 1200' },
  { width: 1280, height: 720, label: '1280 × 720' },
  { width: 1920, height: 1080, label: '1920 × 1080' },
  { width: 2560, height: 1440, label: '2560 × 1440' },
  { width: 1080, height: 1080, label: '1080 × 1080' },
  { width: 1080, height: 1920, label: '1080 × 1920' },
  { width: 1440, height: 2560, label: '1440 × 2560' },
];

export interface CanvasSizePickerDialogProps {
  isOpen: boolean;
  moduleType: 'lukis' | 'bentang';
  onSelectSize: (width: number, height: number) => void;
  onClose: () => void;
  onOpenDeviceFile?: (file: File) => void;
  onOpenLaci?: () => void;
}

export const CanvasSizePickerDialog: React.FC<CanvasSizePickerDialogProps> = ({
  isOpen,
  moduleType,
  onSelectSize,
  onClose,
  onOpenDeviceFile,
  onOpenLaci,
}) => {
  const deviceFileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const isBentang = moduleType === 'bentang';
  const showLukisImportActions = !isBentang && Boolean(onOpenDeviceFile || onOpenLaci);
  const presets = isBentang ? BENTANG_SIZE_PRESETS : LUKIS_SIZE_PRESETS;
  const heading = isBentang
    ? 'Pilih Saiz Slaid Baharu (px)'
    : 'Pilih Saiz Kanvas Baharu (px)';

  const handleDeviceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (deviceFileInputRef.current) deviceFileInputRef.current.value = '';
    if (!file || !onOpenDeviceFile) return;
    onOpenDeviceFile(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      className="fixed inset-0 z-[10010] bg-[#1E2448]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        className={`w-full max-w-lg bg-[#FFFDF8] text-[#475176] border-2 rounded-[24px] shadow-[0_24px_60px_rgba(30,36,72,0.22)] overflow-hidden ${
          isBentang ? 'border-[#F7CBB4]' : 'border-[#E7C6F5]'
        }`}
      >
        {/* Header Pastel */}
        <div
          style={{
            background: isBentang
              ? 'linear-gradient(125deg, #FFE4D6 0%, #FDE2CE 52%, #FFF0DC 100%)'
              : 'linear-gradient(125deg, #FBD5EC 0%, #F3D4FA 52%, #E3DCFE 100%)',
          }}
          className={`px-4 py-3.5 flex items-center justify-between gap-2 border-b ${
            isBentang
              ? 'border-[#F7CBB4] text-[#7C3A1D]'
              : 'border-[#E7C6F5] text-[#5B377A]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Maximize2 className="w-4 h-4 shrink-0" />
            <h3 className="text-sm font-extrabold truncate">{heading}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog saiz"
            className={`w-7 h-7 rounded-xl bg-white/75 hover:bg-white border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isBentang
                ? 'text-[#7C3A1D] border-[#F5C0A5]'
                : 'text-[#5B377A] border-[#DFB9F2]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div
          className={`p-3.5 sm:p-4 space-y-3.5 ${
            isBentang ? 'bg-[#FFFBF6]' : 'bg-[#FDF9FF]'
          }`}
        >
          {/* Lukis Quick Open Actions: Buka Fail Peranti & Buka Laci */}
          {showLukisImportActions && (
            <>
              <input
                ref={deviceFileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                onChange={handleDeviceFileChange}
                className="hidden"
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => deviceFileInputRef.current?.click()}
                  disabled={!onOpenDeviceFile}
                  className="min-h-[48px] px-3 py-2.5 bg-[#F5F3FF] hover:bg-[#EDE9FE] active:bg-[#DDD6FE] text-[#5B21B6] border-2 border-[#7C3AED] rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="truncate">Buka Fail Peranti</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLaci?.()}
                  disabled={!onOpenLaci}
                  className="min-h-[48px] px-3 py-2.5 bg-white hover:bg-[#F5F3FF] active:bg-[#EDE9FE] text-[#5B21B6] border-2 border-[#7C3AED] rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50"
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span className="truncate">Buka Laci</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5 py-0.5">
                <span className="flex-1 h-px bg-[#DFC5F4]" />
                <span className="text-[11px] font-medium text-[#7C5BA6] whitespace-nowrap">
                  atau pilih saiz kanvas putih kosong
                </span>
                <span className="flex-1 h-px bg-[#DFC5F4]" />
              </div>
            </>
          )}

          {/* Grid Button Ringkas 4 Lajur (Pastel Cards) */}
          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSelectSize(preset.width, preset.height)}
                className={`min-h-[50px] px-1.5 py-2 border-2 rounded-xl text-[11px] sm:text-xs font-extrabold tabular-nums text-center whitespace-nowrap flex items-center justify-center shadow-xs transition-all cursor-pointer active:scale-[0.98] ${
                  isBentang
                    ? 'bg-[#FFF3E8] hover:bg-[#FFE3CC] active:bg-[#FFD4B2] text-[#6D3219] border-[#F8D3BA] hover:border-[#F5B084]'
                    : 'bg-[#F8EEFF] hover:bg-[#EFE0FF] active:bg-[#E4CCFF] text-[#4C2D73] border-[#E4CBF7] hover:border-[#CA9BF0]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[36px] px-4 py-1.5 bg-white border-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isBentang
                  ? 'border-[#F8D3BA] text-[#6D3219] hover:bg-[#FFF0E4]'
                  : 'border-[#E4CBF7] text-[#4C2D73] hover:bg-[#F5EBFF]'
              }`}
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
