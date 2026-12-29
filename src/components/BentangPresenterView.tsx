import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { BentangSlide } from '../types/pejabat';

interface BentangPresenterViewProps {
  mode: 'presenter' | 'rehearse';
  slides: BentangSlide[];
  activeSlideIndex: number;
  onChangeSlide: (nextIdx: number) => void;
  onUpdateSlideNotes: (slideIdx: number, notes: string) => void;
  onSaveRehearsedTimings: (timingsBySlideId: Record<string, number>) => void;
  onExit: () => void;
  renderSlidePreview: (slide: BentangSlide, compact?: boolean) => React.ReactNode;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BentangPresenterView: React.FC<BentangPresenterViewProps> = ({
  mode,
  slides,
  activeSlideIndex,
  onChangeSlide,
  onUpdateSlideNotes,
  onSaveRehearsedTimings,
  onExit,
  renderSlidePreview,
}) => {
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [totalSec, setTotalSec] = useState<number>(0);
  const [slideSec, setSlideSec] = useState<number>(0);
  const [recordedTimings, setRecordedTimings] = useState<Record<string, number>>({});

  const currentSlide = slides[activeSlideIndex] || slides[0];
  const nextSlide = slides[activeSlideIndex + 1] || null;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setTotalSec((t) => t + 1);
      setSlideSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const commitCurrentSlideTime = () => {
    if (!currentSlide) return recordedTimings;
    const nextMap = {
      ...recordedTimings,
      [currentSlide.id]: Math.max(1, slideSec),
    };
    setRecordedTimings(nextMap);
    return nextMap;
  };

  const handleGoNext = () => {
    const nextMap = commitCurrentSlideTime();
    if (activeSlideIndex < slides.length - 1) {
      setSlideSec(0);
      onChangeSlide(activeSlideIndex + 1);
    } else if (mode === 'rehearse') {
      onSaveRehearsedTimings(nextMap);
    }
  };

  const handleGoPrev = () => {
    if (activeSlideIndex > 0) {
      setSlideSec(0);
      onChangeSlide(activeSlideIndex - 1);
    }
  };

  const handleResetTimer = () => {
    setSlideSec(0);
    setTotalSec(0);
    setRecordedTimings({});
  };

  return (
    <div className="fixed inset-0 z-[290] bg-[#0B1120] text-white flex flex-col overflow-hidden select-none">
      {/* Top Bar */}
      <div className="px-3 sm:px-5 py-2.5 bg-[#040D54] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#FA5500]" />
          <span className="text-xs sm:text-sm font-extrabold">
            {mode === 'rehearse' ? 'Latih Masa Persembahan' : 'Paparan Pembentang'}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[11px] font-mono font-bold">
            Slaid {activeSlideIndex + 1} / {slides.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-xl bg-black/40 border border-white/15 text-xs font-mono flex items-center gap-2">
            <span className="text-orange-300">Slaid: {formatClock(slideSec)}</span>
            <span className="text-white/40">|</span>
            <span>Jumlah: {formatClock(totalSec)}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="min-h-[34px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Sambung' : 'Jeda'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetTimer}
            title="Set semula masa"
            className="min-h-[34px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {mode === 'rehearse' && (
            <button
              type="button"
              onClick={() => {
                const finalMap = commitCurrentSlideTime();
                onSaveRehearsedTimings(finalMap);
              }}
              className="min-h-[34px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Masa</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExit}
            className="min-h-[34px] px-3 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Tamat</span>
          </button>
        </div>
      </div>

      {/* Body Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 overflow-y-auto">
        {/* Left: Current Slide */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-300">
            Slaid Semasa
          </div>
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border-2 border-[#FA5500] bg-white shadow-2xl">
            {currentSlide && renderSlidePreview(currentSlide, false)}
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              disabled={activeSlideIndex <= 0}
              onClick={handleGoPrev}
              className="min-h-[42px] px-5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Slaid Sebelumnya</span>
            </button>
            <button
              type="button"
              onClick={handleGoNext}
              className="min-h-[42px] px-5 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <span>
                {activeSlideIndex >= slides.length - 1
                  ? mode === 'rehearse'
                    ? 'Selesai & Simpan Masa'
                    : 'Slaid Terakhir'
                  : 'Slaid Seterusnya'}
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Next Slide + Speaker Notes */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="space-y-1.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
              Slaid Seterusnya
            </div>
            <div className="relative aspect-[16/9] w-full max-w-[340px] rounded-xl overflow-hidden border border-white/20 bg-slate-900 flex items-center justify-center">
              {nextSlide ? (
                renderSlidePreview(nextSlide, true)
              ) : (
                <span className="text-xs font-bold text-slate-400">
                  Tamat Persembahan
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col rounded-2xl bg-white/5 border border-white/15 p-3 min-h-[160px]">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-orange-300 mb-1.5">
              Nota Pembentang (Boleh Sunting)
            </div>
            <textarea
              value={currentSlide?.speakerNotes ?? ''}
              onChange={(e) => onUpdateSlideNotes(activeSlideIndex, e.target.value)}
              placeholder="Tiada nota pembentang untuk slaid ini. Taip nota panduan anda di sini..."
              className="flex-1 w-full bg-transparent text-sm sm:text-base leading-relaxed text-slate-100 placeholder:text-slate-500 resize-none focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
