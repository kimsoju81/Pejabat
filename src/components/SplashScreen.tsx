import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

export const SPLASH_LOGO_SRC = '/assets/aistudio/Kanvas_Lukis_Baharu_1c92800e.png';

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  durationMs = 1750,
}) => {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => {
      setIsLeaving(true);
    }, durationMs);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, durationMs + 420);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, onFinish]);

  const handleDismissEarly = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      onFinish();
    }, 320);
  };

  return (
    <div
      role="status"
      aria-label="Memuatkan Pejabat"
      onClick={handleDismissEarly}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center select-none overflow-hidden print:hidden transition-all duration-400 ease-out pejabat-splash-backdrop ${
        isLeaving
          ? 'opacity-0 scale-[1.03] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle ambient glow harmonizing with logo colors */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-white/45 blur-3xl pejabat-splash-glow"
      />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        {/* Squircle Logo Frame */}
        <div className="pejabat-splash-logo-in relative w-36 h-36 sm:w-44 sm:h-44 rounded-[34px] sm:rounded-[40px] overflow-hidden shadow-[0_24px_60px_rgba(30,41,90,0.26)] ring-2 ring-white/75 bg-[#6B77EF]">
          <img
            src={SPLASH_LOGO_SRC}
            alt="Logo Pejabat"
            draggable={false}
            className="w-full h-full object-cover scale-[1.03]"
          />
        </div>

        {/* Brand Wordmark */}
        <div className="pejabat-splash-text-in space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#040D54]">
            Pejabat
          </h1>
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#040D54]/70">
            Ruang Kerja Digital
          </p>
        </div>

        {/* Minimal Loading Bar */}
        <div className="pejabat-splash-text-in w-36 sm:w-44 h-1.5 rounded-full bg-[#040D54]/12 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-[#3B71F6] via-[#6C7AF2] to-[#FA7B5C] pejabat-splash-progress" />
        </div>
      </div>
    </div>
  );
};
