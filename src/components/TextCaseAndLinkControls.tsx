import React, { useEffect, useState } from 'react';
import { Link2, ExternalLink, Trash2, X } from 'lucide-react';
import {
  CHANGE_CASE_OPTIONS,
  ChangeCaseMode,
  normalizeManualHttpUrl,
} from '../utils/textTransformAndLink';

interface TukarCasePopoverProps {
  isOpen: boolean;
  onSelectMode: (mode: ChangeCaseMode) => void;
  accentBgClass?: string;
  accentBorderClass?: string;
}

/**
 * Clean 5-option Change Case panel ("Tukar"):
 * Aaa (Sentence case), aaa (lowercase), AAA (UPPERCASE), Aa (Capitalize Each Word), aAA (tOGGLE cASE)
 */
export const TukarCasePanel: React.FC<TukarCasePopoverProps> = ({
  isOpen,
  onSelectMode,
  accentBgClass = 'hover:bg-[#EEF2FF]',
  accentBorderClass = 'border-indigo-200',
}) => {
  if (!isOpen) return null;
  return (
    <div
      className={`p-2 rounded-2xl bg-white border ${accentBorderClass} shadow-md flex flex-wrap items-center gap-1.5`}
      role="group"
      aria-label="Tukar Huruf (Change Case)"
    >
      <span className="text-[11px] font-bold text-slate-600 px-1.5 shrink-0">
        Tukar Huruf:
      </span>
      {CHANGE_CASE_OPTIONS.map((opt) => (
        <button
          key={opt.mode}
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onSelectMode(opt.mode);
          }}
          title={opt.label}
          className={`min-h-[34px] px-2.5 py-1 rounded-xl border ${accentBorderClass} bg-white ${accentBgClass} text-[#040D54] flex items-center gap-1.5 cursor-pointer transition-colors shrink-0`}
        >
          <span className="text-xs font-extrabold tracking-tight">
            {opt.badge}
          </span>
          <span className="text-[11px] font-semibold text-slate-600 hidden sm:inline">
            {opt.label}
          </span>
        </button>
      ))}
    </div>
  );
};

interface PautanDialogModalProps {
  isOpen: boolean;
  selectedText: string;
  initialUrl: string;
  accentButtonClass?: string;
  onConfirm: (url: string) => void;
  onRemove?: () => void;
  onClose: () => void;
}

/**
 * Manual HTTP Hyperlink Dialog Box ("Pautan") for Surat, Bentang, and Lembar.
 */
export const PautanDialogModal: React.FC<PautanDialogModalProps> = ({
  isOpen,
  selectedText,
  initialUrl,
  accentButtonClass = 'bg-[#1E3A8A] hover:bg-[#172554]',
  onConfirm,
  onRemove,
  onClose,
}) => {
  const [urlInput, setUrlInput] = useState<string>(initialUrl || 'https://');
  const [errorText, setErrorText] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setUrlInput(initialUrl || 'https://');
      setErrorText('');
    }
  }, [isOpen, initialUrl]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned || cleaned === 'https://' || cleaned === 'http://') {
      setErrorText('Sila masukkan alamat pautan HTTP/HTTPS yang sah.');
      return;
    }
    const normalized = normalizeManualHttpUrl(cleaned);
    onConfirm(normalized);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Masukkan Pautan HTTP"
      className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-[#1E3A8A] flex items-center justify-center">
              <Link2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Pautan (Hyperlink HTTP)
              </h3>
              <p className="text-[11px] text-slate-500">
                Masukkan pautan web secara manual bagi teks yang dipilih.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog pautan"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
            Teks Dipilih
          </div>
          <div className="text-xs font-bold text-slate-900 line-clamp-2 mt-0.5">
            {selectedText || '(Teks terpilih)'}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="pejabat-pautan-url-input"
            className="block text-xs font-bold text-slate-700"
          >
            Alamat Pautan (HTTP / HTTPS)
          </label>
          <input
            id="pejabat-pautan-url-input"
            type="text"
            autoFocus
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (errorText) setErrorText('');
            }}
            placeholder="https://contoh.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
          />
          {errorText && (
            <p className="text-[11px] font-semibold text-rose-600">{errorText}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {initialUrl && onRemove ? (
            <button
              type="button"
              onClick={onRemove}
              className="px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Buang Pautan</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${accentButtonClass} shadow-sm flex items-center gap-1.5 cursor-pointer`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Pautkan</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
