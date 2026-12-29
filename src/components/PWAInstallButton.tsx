import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'header';
  tone?: 'dark' | 'light';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'hero',
  tone = 'dark',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Sembunyikan butang jika aplikasi sudah dijalankan dalam mod standalone (dipasang)
  if (isInstalled) {
    return null;
  }

  // Laluan pemasangan terus Chromium / Android / Desktop
  if (isInstallable) {
    if (variant === 'header') {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void install();
          }}
          title="Pasang aplikasi Pejabat ke skrin utama"
          aria-label="Pasang Aplikasi Pejabat"
          className={`min-h-[36px] px-2.5 py-1.5 rounded-2xl border-2 text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer whitespace-nowrap ${
            tone === 'light'
              ? 'border-[#94A3B8]/80 bg-white/80 hover:bg-white text-[#1E293B]'
              : 'border-white/25 bg-white/15 hover:bg-white/25 text-white'
          }`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Pasang</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void install()}
        title="Pasang aplikasi Pejabat sebagai PWA pada peranti anda"
        aria-label="Pasang Aplikasi Pejabat"
        className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#0f1c30] hover:bg-[#192d4d] text-[#efece1] text-xs sm:text-sm font-extrabold shadow-[0_6px_18px_rgba(15,28,48,0.22)] flex items-center gap-2 transition-all shrink-0 cursor-pointer whitespace-nowrap"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  // Laluan panduan iOS Safari (WebKit tidak menyokong beforeinstallprompt)
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowIOSGuide(true);
          }}
          title="Panduan pasang Pejabat pada iPhone atau iPad"
          aria-label="Pasang di iOS"
          className={
            variant === 'header'
              ? `min-h-[36px] px-2.5 py-1.5 rounded-2xl border-2 text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  tone === 'light'
                    ? 'border-[#94A3B8]/80 bg-white/80 hover:bg-white text-[#1E293B]'
                    : 'border-white/25 bg-white/15 hover:bg-white/25 text-white'
                }`
              : 'min-h-[40px] px-3.5 py-2 rounded-2xl border border-[#0f1c30]/20 bg-[#FFFDF5] hover:bg-[#efece1] text-[#0f1c30] text-xs sm:text-sm font-extrabold shadow-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer whitespace-nowrap'
          }
        >
          <Share className="w-3.5 h-3.5 shrink-0" />
          <span>{variant === 'header' ? 'Pasang' : 'Pasang di iOS'}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Panduan Pasang Pejabat di iOS"
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#0f1c30]/60 backdrop-blur-xs p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#FFFDF5] border border-slate-200 p-6 shadow-2xl text-[#0f1c30]"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold">
                  Pasang Pejabat di iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tutup panduan"
                  className="p-1.5 rounded-xl hover:bg-slate-200/70 text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-slate-700 list-decimal list-inside">
                <li>
                  Tekan butang <strong>Kongsi (Share)</strong> di bar bawah Safari.
                </li>
                <li>
                  Tatal ke bawah dan pilih{' '}
                  <strong>Tambah ke Skrin Utama (Add to Home Screen)</strong>.
                </li>
                <li>
                  Tekan <strong>Tambah</strong> untuk melancarkan Pejabat sebagai aplikasi penuh luar talian.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#0f1c30] hover:bg-[#1a2f50] py-2.5 text-sm font-bold text-[#efece1] transition-colors cursor-pointer"
              >
                Faham
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineToastBanner: React.FC<{ isOnline: boolean }> = ({
  isOnline,
}) => {
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[998] flex items-center gap-2 rounded-2xl bg-[#0f1c30] border border-amber-400/70 px-3.5 py-2 text-xs font-bold text-[#efece1] shadow-xl"
    >
      <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
      <span>Mod Luar Talian Aktif — Menggunakan cache &amp; storan tempatan</span>
    </div>
  );
};
