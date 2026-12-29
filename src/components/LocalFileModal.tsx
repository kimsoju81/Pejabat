import React, { useState, useRef } from 'react';
import {
  FolderOpen,
  Upload,
  X,
  FileSpreadsheet,
  FileText,
  Presentation,
  Image as ImageIcon,
  ArrowUpRight,
} from 'lucide-react';
import {
  SavedWork,
  SavedLembarWork,
  SavedSuratWork,
  SavedBentangWork,
  SavedLukisWork,
} from '../types/pejabat';
import {
  ACCEPT_LUKIS_FILES,
  BENTANG_DOC_EXTENSIONS,
  LEMBAR_DOC_EXTENSIONS,
  SURAT_DOC_EXTENSIONS,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';

interface LocalFileModalProps {
  isOpen: boolean;
  mode: 'lembar' | 'surat' | 'bentang' | 'lukis';
  savedWorks: SavedWork[];
  onClose: () => void;
  onSelectLocalWork: (work: SavedWork) => void;
  onUploadDeviceFile: (file: File) => Promise<void>;
  titleOverride?: string;
  uploadButtonLabel?: string;
  selectActionLabel?: string;
}

export const LocalFileModal: React.FC<LocalFileModalProps> = ({
  isOpen,
  mode,
  savedWorks,
  onClose,
  onSelectLocalWork,
  onUploadDeviceFile,
  titleOverride,
  uploadButtonLabel,
  selectActionLabel,
}) => {
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const getModeConfig = () => {
    if (mode === 'lembar') {
      return {
        titleExt: '.xlsx / .xls / .ods / .pdf (OCR) / .numbers',
        acceptAttr: LEMBAR_DOC_EXTENSIONS.map((e) => `.${e}`).join(','),
        hasOcr: true,
        filters: [
          { id: 'all', label: 'Semua Fail Lembar' },
          { id: 'xlsx', label: '.xlsx' },
          { id: 'xls', label: '.xls' },
          { id: 'ods', label: '.ods' },
          { id: 'pdf', label: '.pdf (OCR)' },
          { id: 'numbers', label: '.numbers (Apple)' },
        ],
      };
    }
    if (mode === 'surat') {
      return {
        titleExt: '.docx / .doc / .odt / .pdf (OCR) / .pages',
        acceptAttr: SURAT_DOC_EXTENSIONS.map((e) => `.${e}`).join(','),
        hasOcr: true,
        filters: [
          { id: 'all', label: 'Semua Fail Surat' },
          { id: 'docx', label: '.docx' },
          { id: 'doc', label: '.doc' },
          { id: 'odt', label: '.odt' },
          { id: 'pdf', label: '.pdf (OCR)' },
          { id: 'pages', label: '.pages (Apple)' },
        ],
      };
    }
    if (mode === 'bentang') {
      return {
        titleExt: '.pptx / .ppt / .ppsx / .odp / .pdf (OCR) / .key',
        acceptAttr: BENTANG_DOC_EXTENSIONS.map((e) => `.${e}`).join(','),
        hasOcr: true,
        filters: [
          { id: 'all', label: 'Semua Fail Bentang' },
          { id: 'pptx', label: '.pptx' },
          { id: 'ppt', label: '.ppt' },
          { id: 'ppsx', label: '.ppsx' },
          { id: 'odp', label: '.odp' },
          { id: 'pdf', label: '.pdf (OCR)' },
          { id: 'key', label: '.key (Apple)' },
        ],
      };
    }
    return {
      titleExt:
        '.png / .jpeg / .jpg / .webp / .gif / .svg / .eps / .ai / .tif / .bmp / .raw / .HEIC / .HEIF',
      acceptAttr: ACCEPT_LUKIS_FILES,
      hasOcr: false,
      filters: [
        { id: 'all', label: 'Semua Imej' },
        { id: 'png', label: '.png' },
        { id: 'jpeg', label: '.jpeg' },
        { id: 'jpg', label: '.jpg' },
        { id: 'webp', label: '.webp' },
        { id: 'gif', label: '.gif' },
        { id: 'svg', label: '.svg' },
        { id: 'eps', label: '.eps' },
        { id: 'ai', label: '.ai' },
        { id: 'tif', label: '.tif' },
        { id: 'bmp', label: '.bmp' },
        { id: 'raw', label: '.raw' },
        { id: 'heic', label: '.HEIC' },
        { id: 'heif', label: '.HEIF' },
      ],
    };
  };

  const config = getModeConfig();

  const getWorkExtension = (work: SavedWork): string => {
    if (work.type === 'lembar') return (work as SavedLembarWork).fileFormat || 'xlsx';
    if (work.type === 'surat') return (work as SavedSuratWork).fileFormat || 'docx';
    if (work.type === 'bentang') return (work as SavedBentangWork).fileFormat || 'pptx';
    return (work as SavedLukisWork).fileFormat || 'png';
  };

  const matchingWorks = savedWorks.filter((w) => {
    if (w.type !== mode) return false;
    const fmt = getWorkExtension(w);
    if (formatFilter !== 'all') {
      return fmt === formatFilter;
    }
    return true;
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files: File[] = Array.from(fileList);
    for (const file of files) {
      const check = validatePejabatFileForContext(file, mode);
      if (!check.valid) {
        if (fileInputRef.current) fileInputRef.current.value = '';
        setErrorMsg(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
    }
    setErrorMsg(null);
    setUploading(true);
    try {
      for (const file of files) {
        await onUploadDeviceFile(file);
      }
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : `Gagal membaca fail ${files[0]?.name || ''}. Sila pastikan format adalah ${config.titleExt}.`;
      setErrorMsg(msg);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#040D54]/55 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl bg-white/98 rounded-[26px] border border-indigo-200 shadow-[0_22px_50px_rgba(30,41,59,0.22)] overflow-hidden">
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-[#040D54] to-[#3B71F6] text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            <span className="text-xs sm:text-sm font-bold tracking-tight">
              {titleOverride || 'Buka Fail'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tetingkap"
            className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">

          {/* Filter + Device Upload Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF2FF] rounded-xl border border-indigo-200/70">
              {config.filters.map((flt) => (
                <button
                  key={flt.id}
                  type="button"
                  onClick={() => setFormatFilter(flt.id)}
                  className={`min-h-[34px] px-2.5 py-1 text-xs font-mono font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    formatFilter === flt.id
                      ? 'bg-[#3B71F6] text-white shadow-sm'
                      : 'text-[#1E293B] hover:bg-white'
                  }`}
                >
                  {flt.label}
                </button>
              ))}
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                multiple={mode === 'lukis'}
                accept={config.acceptAttr}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#3B71F6] text-white text-xs font-bold shadow-sm hover:bg-[#2952C2] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploading
                    ? 'Memuatkan fail...'
                    : uploadButtonLabel || 'Buka Fail Peranti'}
                </span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Local Storage File List */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-[#1E293B]">
              Laci Kamu
            </p>
            <div className="max-h-72 overflow-y-auto rounded-2xl border border-indigo-100 divide-y divide-slate-100 bg-white">
              {matchingWorks.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Tiada fail format ini ditemui dalam Storan Tempatan. Anda juga boleh mengimport fail ({config.titleExt}) daripada peranti anda.
                </div>
              ) : (
                matchingWorks.map((work) => {
                  const ext = getWorkExtension(work);
                  return (
                    <div
                      key={work.id}
                      className="p-3.5 hover:bg-[#F8FAFF] flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0 flex-1 flex items-center gap-3">
                        {work.type === 'lukis' && (work as SavedLukisWork).imageDataUrl && (
                          <img
                            src={(work as SavedLukisWork).imageDataUrl}
                            alt={work.title}
                            className="w-11 h-11 rounded-xl object-cover border border-indigo-200 shrink-0 bg-slate-100"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {work.type === 'lembar' && (
                              <FileSpreadsheet className="w-4 h-4 text-[#179448] shrink-0" />
                            )}
                            {work.type === 'surat' && (
                              <FileText className="w-4 h-4 text-[#3B71F6] shrink-0" />
                            )}
                            {work.type === 'bentang' && (
                              <Presentation className="w-4 h-4 text-[#FA5500] shrink-0" />
                            )}
                            {work.type === 'lukis' && (
                              <ImageIcon className="w-4 h-4 text-[#C026D3] shrink-0" />
                            )}
                            <span className="text-sm font-bold text-[#1E293B] truncate">
                              {work.title}.{ext}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                            <span>Format: .{ext.toUpperCase()}</span>
                            <span aria-hidden="true">·</span>
                            <span>{work.updatedAt}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectLocalWork(work);
                          onClose();
                        }}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#3B71F6] text-white text-xs font-bold hover:bg-[#2952C2] flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{selectActionLabel || 'Buka Fail'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white text-[#1E293B] border border-slate-200 hover:bg-slate-50 text-xs font-bold cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
