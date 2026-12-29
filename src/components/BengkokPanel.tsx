import React from 'react';
import { Check, Loader2, RotateCcw, X } from 'lucide-react';
import type { LukisWarpSettings, LukisWarpStyle } from '../types/pejabat';
import { WARP_STYLES } from '../utils/warpEffect';

export interface BengkokTargetOption {
  key: string;
  name: string;
  kindLabel: string;
}

interface BengkokPanelProps {
  isOpen: boolean;
  targetOptions: BengkokTargetOption[];
  activeTargetKey: string;
  onChangeTargetKey: (key: string) => void;
  settings: LukisWarpSettings;
  onChangeSettings: (next: LukisWarpSettings) => void;
  hasExistingWarp: boolean;
  isBusy: boolean;
  onReset: () => void;
  onCancel: () => void;
  onApply: () => void;
}

export const BengkokPanel: React.FC<BengkokPanelProps> = ({
  isOpen,
  targetOptions,
  activeTargetKey,
  onChangeTargetKey,
  settings,
  onChangeSettings,
  hasExistingWarp,
  isBusy,
  onReset,
  onCancel,
  onApply,
}) => {
  if (!isOpen) return null;

  const activeStyleMeta = WARP_STYLES.find((s) => s.id === settings.style);

  const updateField = <K extends keyof LukisWarpSettings>(
    field: K,
    value: LukisWarpSettings[K]
  ) => {
    onChangeSettings({ ...settings, [field]: value });
  };

  return (
    <div
      role="dialog"
      aria-label="Panel Bengkok (Warp)"
      className="relative mx-2 mb-1.5 z-40 max-w-[820px] md:mx-auto bg-white/98 backdrop-blur-md border-2 border-purple-200 rounded-2xl shadow-[0_10px_30px_rgba(88,28,135,0.18)] text-[#040D54] overflow-hidden select-none"
    >
      {/* Header Strip: Title + Source Layer Picker + Close */}
      <div className="bg-[#FDF4FF] border-b border-purple-100 px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-[#7C3AED] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 16 Q 12 5 21 16" />
            <path d="M5 19 Q 12 12 19 19" />
          </svg>
          <span className="text-xs font-extrabold text-[#581C87] whitespace-nowrap">
            Bengkok (Warp)
          </span>
          {activeStyleMeta && (
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-purple-100 text-[#6D28D9] text-[10px] font-bold truncate">
              {activeStyleMeta.label}
            </span>
          )}
          {hasExistingWarp && (
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold shrink-0">
              Aktif
            </span>
          )}
        </div>

        {/* Source Layer Indicator / Switcher */}
        <div className="flex items-center gap-1.5 min-w-0 flex-1 sm:flex-none justify-end">
          {targetOptions.length > 0 && (
            <select
              value={activeTargetKey}
              onChange={(e) => onChangeTargetKey(e.target.value)}
              aria-label="Pilih objek atau layer untuk dibengkokkan"
              className="max-w-[175px] sm:max-w-[210px] px-2 py-1 rounded-lg bg-white border border-purple-200 text-[11px] font-semibold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-purple-300 truncate cursor-pointer"
            >
              {targetOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.name} ({opt.kindLabel})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup panel Bengkok"
            className="w-7 h-7 rounded-lg border border-purple-200 bg-white hover:bg-purple-50 text-purple-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body: 15 Styles Strip + Axis Toggle + 3 Sliders */}
      <div className="px-3 py-2 space-y-2.5 max-h-[38vh] overflow-y-auto">
        {/* 15 Warp Styles (Swipeable row on phone, clean grid on wider screens) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#040D54]">
              15 Gaya Lengkung
            </span>
            {/* Togol Arah: Mendatar / Menegak */}
            <div className="inline-flex items-center rounded-xl border border-purple-200 bg-purple-50/70 p-0.5 shrink-0">
              <button
                type="button"
                aria-pressed={settings.axis === 'horizontal'}
                onClick={() => updateField('axis', 'horizontal')}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  settings.axis === 'horizontal'
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'text-[#581C87] hover:bg-white/70'
                }`}
              >
                Mendatar
              </button>
              <button
                type="button"
                aria-pressed={settings.axis === 'vertical'}
                onClick={() => updateField('axis', 'vertical')}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  settings.axis === 'vertical'
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'text-[#581C87] hover:bg-white/70'
                }`}
              >
                Menegak
              </button>
            </div>
          </div>

          <div
            style={{ WebkitOverflowScrolling: 'touch' }}
            className="flex items-stretch gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-5 md:grid-cols-8 sm:overflow-visible sm:pb-0"
          >
            {WARP_STYLES.map((st) => {
              const active = settings.style === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => updateField('style', st.id as LukisWarpStyle)}
                  title={st.label}
                  aria-label={st.label}
                  aria-pressed={active}
                  className={`min-w-[64px] sm:min-w-0 px-1.5 py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#7C3AED] border-[#581C87] text-white shadow-sm'
                      : 'bg-[#FDF4FF]/70 border-purple-200/80 text-[#040D54] hover:bg-purple-50 hover:border-purple-400'
                  }`}
                >
                  <svg
                    viewBox="0 0 36 24"
                    className={`w-8 h-5 shrink-0 transition-transform ${
                      settings.axis === 'vertical' ? 'rotate-90 scale-90' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <path
                      d={st.previewPath}
                      fill={active ? 'rgba(255,255,255,0.28)' : '#EDE9FE'}
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="text-[9.5px] font-bold leading-tight whitespace-nowrap">
                    {st.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Main Sliders: Bend | Horizontal Distortion | Vertical Distortion */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {/* Lenturan (Bend) */}
          <div className="bg-[#FDF4FF] border border-purple-200/80 rounded-xl px-2.5 py-1.5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] leading-none">
              <span className="font-bold text-[#040D54]">Lenturan (Bend)</span>
              <span className="font-mono font-extrabold text-[#6D28D9] tabular-nums">
                {settings.bend > 0 ? `+${settings.bend}` : settings.bend}%
              </span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={settings.bend}
              aria-label="Lenturan -100% hingga +100%"
              onChange={(e) => updateField('bend', Number(e.target.value))}
              className="w-full h-5 accent-[#7C3AED] cursor-pointer touch-none"
            />
          </div>

          {/* Herotan Mendatar */}
          <div className="bg-[#FDF4FF] border border-purple-200/80 rounded-xl px-2.5 py-1.5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] leading-none">
              <span className="font-bold text-[#040D54]">Herotan Mendatar</span>
              <span className="font-mono font-extrabold text-[#6D28D9] tabular-nums">
                {settings.hDistort > 0 ? `+${settings.hDistort}` : settings.hDistort}%
              </span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={settings.hDistort}
              aria-label="Herotan Mendatar -100% hingga +100%"
              onChange={(e) => updateField('hDistort', Number(e.target.value))}
              className="w-full h-5 accent-[#7C3AED] cursor-pointer touch-none"
            />
          </div>

          {/* Herotan Menegak */}
          <div className="bg-[#FDF4FF] border border-purple-200/80 rounded-xl px-2.5 py-1.5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] leading-none">
              <span className="font-bold text-[#040D54]">Herotan Menegak</span>
              <span className="font-mono font-extrabold text-[#6D28D9] tabular-nums">
                {settings.vDistort > 0 ? `+${settings.vDistort}` : settings.vDistort}%
              </span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={settings.vDistort}
              aria-label="Herotan Menegak -100% hingga +100%"
              onChange={(e) => updateField('vDistort', Number(e.target.value))}
              className="w-full h-5 accent-[#7C3AED] cursor-pointer touch-none"
            />
          </div>
        </div>
      </div>

      {/* Bottom Action Bar: Reset | Batal | Guna / Siap */}
      <div className="bg-[#FDF4FF] border-t border-purple-100 px-3 py-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onReset}
          disabled={isBusy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[11px] font-bold text-[#581C87] cursor-pointer disabled:opacity-40"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>Reset</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-700 cursor-pointer disabled:opacity-40"
          >
            <X className="w-3.5 h-3.5 shrink-0" />
            <span>Batal</span>
          </button>
          <button
            type="button"
            id="lukis-btn-bengkok-apply"
            disabled={isBusy || !activeTargetKey}
            onClick={onApply}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold shadow-sm cursor-pointer disabled:opacity-40"
          >
            {isBusy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <Check className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{isBusy ? 'Memproses...' : 'Guna / Siap'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
