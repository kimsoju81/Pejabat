import React from 'react';
import {
  Sparkles,
  Brush,
  Wind,
  CircleDot,
  RotateCcw,
  Check,
  X,
  Layers,
  Scan,
} from 'lucide-react';
import { KaburMode, KaburSettings } from '../utils/blurEffect';

interface KaburPanelProps {
  isOpen: boolean;
  targetLabel: string;
  hasMask: boolean;
  hasLorek: boolean;
  settings: KaburSettings;
  isBusy: boolean;
  onChangeSettings: (next: KaburSettings) => void;
  onChangeMode: (mode: KaburMode) => void;
  onReset: () => void;
  onCancel: () => void;
  onApply: () => void;
}

const KABUR_TABS: Array<{
  id: KaburMode;
  label: string;
  shortDesc: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'gaussian',
    label: 'Gaussian',
    shortDesc: 'Kabur sekata',
    Icon: Sparkles,
  },
  {
    id: 'brush',
    label: 'Berus',
    shortDesc: 'Gosok manual',
    Icon: Brush,
  },
  {
    id: 'motion',
    label: 'Motion',
    shortDesc: 'Arah & laju',
    Icon: Wind,
  },
  {
    id: 'iris',
    label: 'Iris / Radial',
    shortDesc: 'Fokus tengah',
    Icon: CircleDot,
  },
];

export const KaburPanel: React.FC<KaburPanelProps> = ({
  isOpen,
  targetLabel,
  hasMask,
  hasLorek,
  settings,
  isBusy,
  onChangeSettings,
  onChangeMode,
  onReset,
  onCancel,
  onApply,
}) => {
  if (!isOpen) return null;

  const isBrush = settings.mode === 'brush';

  const update = <K extends keyof KaburSettings>(
    key: K,
    value: KaburSettings[K]
  ) => {
    onChangeSettings({
      ...settings,
      [key]: value,
    });
  };

  return (
    <div
      role="dialog"
      aria-label="Panel Kawalan Kabur"
      className="mx-2 mb-1.5 z-40 bg-white/95 backdrop-blur-md border border-purple-200 rounded-2xl shadow-xl text-[#040D54] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-purple-100 bg-gradient-to-r from-purple-50/90 via-white to-fuchsia-50/60">
        <div className="min-w-0 flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#040D54] leading-none">
                Kabur
              </span>
              {hasMask && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#6D28D9] bg-purple-100 px-1.5 py-0.5 rounded-md">
                  <Layers className="w-2.5 h-2.5" />
                  Topeng
                </span>
              )}
              {hasLorek && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-fuchsia-700 bg-fuchsia-100 px-1.5 py-0.5 rounded-md">
                  <Scan className="w-2.5 h-2.5" />
                  Lorek
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 truncate mt-0.5 leading-tight">
              Layer: <strong className="text-slate-700">{targetLabel}</strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup panel Kabur"
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-purple-100 hover:text-[#6D28D9] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 4 Mode Tabs */}
      <div className="grid grid-cols-4 gap-1 px-2.5 pt-2">
        {KABUR_TABS.map((tab) => {
          const active = settings.mode === tab.id;
          const Icon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeMode(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                active
                  ? 'bg-[#7C3AED] border-[#6D28D9] text-white shadow-xs'
                  : 'bg-purple-50/50 border-purple-100 text-slate-700 hover:bg-purple-100/70 hover:text-[#6D28D9]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[10.5px] font-bold leading-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Sliders per Active Mode */}
      <div className="px-3 py-2.5 space-y-2.5">
        {settings.mode === 'gaussian' && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700">
                Kekuatan (Radius)
              </span>
              <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                {settings.gaussianRadius} px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={1}
              value={settings.gaussianRadius}
              onChange={(e) =>
                update('gaussianRadius', Number(e.target.value))
              }
              className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
            />
          </div>
        )}

        {settings.mode === 'brush' && (
          <div className="space-y-2">
            <p className="text-[10.5px] text-[#6D28D9] bg-purple-50 border border-purple-100 rounded-lg px-2 py-1 leading-tight">
              Sapukan terus pada kawasan imej atau layer dengan jari untuk mengaburkannya secara manual.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Saiz Berus</span>
                  <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                    {settings.brushSize} px
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={100}
                  step={1}
                  value={settings.brushSize}
                  onChange={(e) => update('brushSize', Number(e.target.value))}
                  className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Kekuatan</span>
                  <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                    {settings.brushStrength}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={1}
                  value={settings.brushStrength}
                  onChange={(e) =>
                    update('brushStrength', Number(e.target.value))
                  }
                  className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">Kekerasan</span>
                  <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                    {settings.brushHardness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={settings.brushHardness}
                  onChange={(e) =>
                    update('brushHardness', Number(e.target.value))
                  }
                  className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
                />
              </div>
            </div>
          </div>
        )}

        {settings.mode === 'motion' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700">
                  Sudut (Angle)
                </span>
                <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                  {settings.motionAngle}°
                </span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={settings.motionAngle}
                onChange={(e) => update('motionAngle', Number(e.target.value))}
                className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700">
                  Jarak (Distance)
                </span>
                <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                  {settings.motionDistance} px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={1}
                value={settings.motionDistance}
                onChange={(e) =>
                  update('motionDistance', Number(e.target.value))
                }
                className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
              />
            </div>
          </div>
        )}

        {settings.mode === 'iris' && (
          <div className="space-y-2">
            <p className="text-[10.5px] text-[#6D28D9] bg-purple-50 border border-purple-100 rounded-lg px-2 py-1 leading-tight">
              Seret bulatan fokus pada kanvas untuk ubah posisi tengah, atau seret titik tepi untuk laras jejari.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">
                    Kekuatan Kabur
                  </span>
                  <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                    {settings.irisStrength}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={settings.irisStrength}
                  onChange={(e) =>
                    update('irisStrength', Number(e.target.value))
                  }
                  className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">
                    Saiz Fokus (Radius)
                  </span>
                  <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                    {settings.irisRadius}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  step={1}
                  value={settings.irisRadius}
                  onChange={(e) => update('irisRadius', Number(e.target.value))}
                  className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-700">
                    Kelembutan Tepi
                  </span>
                  <span className="font-mono font-bold text-[#6D28D9] tabular-nums">
                    {settings.irisFeather}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={settings.irisFeather}
                  onChange={(e) =>
                    update('irisFeather', Number(e.target.value))
                  }
                  className="w-full h-1.5 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-[#7C3AED]"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar (hidden for Berus mode because it paints directly) */}
      {!isBrush && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-purple-100 bg-purple-50/40">
          <button
            type="button"
            onClick={onReset}
            disabled={isBusy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-slate-700 text-[11px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#6D28D9]" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isBusy}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onApply}
              disabled={isBusy}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isBusy ? 'Memproses...' : 'Guna / Siap'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
