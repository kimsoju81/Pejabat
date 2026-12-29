import React from 'react';
import { LogOut, X } from 'lucide-react';

interface KeluarModalProps {
  isOpen: boolean;
  savedWorksCount: number;
  memoTasksCount: number;
  onCancel: () => void;
  onConfirmTerminate: () => void;
}

export const KeluarModal: React.FC<KeluarModalProps> = ({
  isOpen,
  savedWorksCount,
  memoTasksCount,
  onCancel,
  onConfirmTerminate,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="keluar-dialog-title"
      className="fixed inset-0 z-50 bg-[#040D54]/55 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white/98 rounded-[26px] border border-indigo-200 shadow-[0_22px_50px_rgba(30,41,59,0.22)] overflow-hidden">
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-[#040D54] to-[#3B71F6] text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            <span
              id="keluar-dialog-title"
              className="text-xs sm:text-sm font-bold tracking-tight"
            >
              Pengesahan Keluar — Sistem Pejabat
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog"
            className="min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialog Body */}
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-[#1E293B]">
              Adakah anda pasti mahu keluar dan menamatkan sesi aplikasi Pejabat?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Semua dokumen yang telah disimpan di dalam <strong>Laci</strong> ({savedWorksCount} fail) dan senarai <strong>Memo/Tugasan</strong> ({memoTasksCount} item) kekal selamat dalam storan peranti anda.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#EEF2FF] border border-indigo-200 text-xs font-mono tabular-nums text-[#1E293B] space-y-1">
            <div>Status Arkib Laci: {savedWorksCount} Fail Tersimpan</div>
            <div>Status Kalendar & Memo: {memoTasksCount} Rekod</div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold bg-white text-[#1E293B] border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Batal & Kembali
            </button>
            <button
              type="button"
              onClick={onConfirmTerminate}
              className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold bg-[#3B71F6] hover:bg-[#2952C2] text-white shadow-md transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Ya, Keluar Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
