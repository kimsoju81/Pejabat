import React, { useState, useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import {
  UNSUPPORTED_FILE_EVENT_NAME,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  UnsupportedFileEventDetail,
} from '../utils/pejabatFileSecurity';

export const UnsupportedFileInfoModal: React.FC = () => {
  const [infoState, setInfoState] = useState<{
    open: boolean;
    message: string;
    fileName?: string;
  }>({
    open: false,
    message: UNSUPPORTED_FILE_INFO_MESSAGE,
  });

  useEffect(() => {
    const handleEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<UnsupportedFileEventDetail>;
      setInfoState({
        open: true,
        message: customEv.detail?.message || UNSUPPORTED_FILE_INFO_MESSAGE,
        fileName: customEv.detail?.fileName,
      });
    };

    window.addEventListener(UNSUPPORTED_FILE_EVENT_NAME, handleEvent);
    return () => {
      window.removeEventListener(UNSUPPORTED_FILE_EVENT_NAME, handleEvent);
    };
  }, []);

  useEffect(() => {
    if (!infoState.open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoState((prev) => ({ ...prev, open: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [infoState.open]);

  if (!infoState.open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="pejabat-unsupported-file-title"
      aria-describedby="pejabat-unsupported-file-desc"
      onClick={() => setInfoState((prev) => ({ ...prev, open: false }))}
      className="fixed inset-0 z-[10050] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-[24px] border-2 border-rose-200 shadow-[0_24px_60px_rgba(15,23,42,0.28)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#881337] to-[#E11D48] text-white px-5 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="w-5 h-5 shrink-0 text-rose-100" />
            <span className="text-xs sm:text-sm font-extrabold tracking-tight truncate">
              Makluman Keselamatan Fail
            </span>
          </div>
          <button
            type="button"
            onClick={() => setInfoState((prev) => ({ ...prev, open: false }))}
            aria-label="Tutup makluman"
            className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-rose-600" />
            </div>
            <h2
              id="pejabat-unsupported-file-title"
              className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug"
            >
              {infoState.message}
            </h2>
            <p
              id="pejabat-unsupported-file-desc"
              className="text-xs text-slate-600 leading-relaxed"
            >
              {infoState.fileName ? (
                <>
                  Fail{' '}
                  <span className="font-bold text-slate-800 break-all">
                    &ldquo;{infoState.fileName}&rdquo;
                  </span>{' '}
                  disekat demi keselamatan. Hanya format dokumen, helaian, pembentangan, PDF, imej dan video yang ditetapkan oleh modul Surat, Bentang, Lembar, PDF, Lukis dan Layar sahaja dibenarkan.
                </>
              ) : (
                <>
                  Fail ini disekat demi keselamatan. Hanya format dokumen, helaian, pembentangan, PDF, imej dan video yang ditetapkan oleh modul Surat, Bentang, Lembar, PDF, Lukis dan Layar sahaja dibenarkan.
                </>
              )}
            </p>
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setInfoState((prev) => ({ ...prev, open: false }))}
              className="min-h-[42px] px-7 py-2 rounded-xl bg-[#040D54] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
