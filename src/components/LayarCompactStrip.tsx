import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { LayarAspectRatio, LayarTransitionType } from '../utils/layarEngine';
import type { LayarMaskShape } from '../utils/layarMaskEngine';

interface LayarCompactStripShellProps {
  /** Single slim top line: inline slider, mini category tabs, or quick status/action */
  topBar?: React.ReactNode;
  /** Single horizontal scrolling row of compact cards */
  children: React.ReactNode;
  /** Reset button handler (top button on the right vertical stack) */
  onReset?: () => void;
  resetLabel?: string;
  resetDisabled?: boolean;
  resetTitle?: string;
  /** Done/Apply button handler (bottom button on the right vertical stack) */
  onDone: () => void;
  doneLabel?: string;
  doneTitle?: string;
  /** Accent variant matching existing Layar controls */
  accent?: 'slate' | 'violet';
}

/**
 * Shared compact horizontal strip shell modelled after Modul Lukis > Laras > Tona,
 * styled with Modul Layar's slate/white/violet palette so the video preview stays spacious.
 */
export const LayarCompactStripShell: React.FC<LayarCompactStripShellProps> = ({
  topBar,
  children,
  onReset,
  resetLabel = 'Reset',
  resetDisabled = false,
  resetTitle = 'Tetap semula tetapan',
  onDone,
  doneLabel = 'Selesai',
  doneTitle = 'Guna & tutup panel',
  accent = 'slate',
}) => {
  const doneBtnClass =
    accent === 'violet'
      ? 'bg-[#7C3AED] hover:bg-[#6D28D9] border-[#6D28D9] text-white'
      : 'bg-[#475569] hover:bg-[#334155] border-[#334155] text-white';

  return (
    <div className="shrink-0 bg-[#F4F7FA] text-[#1E293B] border-t border-[#CBD5E1] px-2 pt-1.5 pb-1.5 space-y-1.5 z-30 shadow-[0_-6px_20px_rgba(15,23,42,0.08)]">
      {topBar && (
        <div className="min-h-[28px] flex items-center gap-2 px-1.5 py-0.5 rounded-lg bg-[#E8EDF4] border border-[#CBD5E1]/90 overflow-x-auto scrollbar-none">
          {topBar}
        </div>
      )}

      <div className="flex items-stretch gap-1.5">
        <div className="flex-1 min-w-0 flex flex-row items-stretch flex-nowrap overflow-x-auto touch-pan-x gap-1.5 pb-0.5 scrollbar-none">
          {children}
        </div>

        {/* Stacked vertical Reset (top) + Selesai (bottom), matching Modul Lukis > Laras > Tona */}
        <div className="flex flex-col justify-between gap-1 shrink-0 w-[62px]">
          <button
            type="button"
            disabled={resetDisabled || !onReset}
            onClick={onReset}
            title={resetTitle}
            aria-label={resetLabel}
            className="flex-1 min-h-[30px] px-1 py-0.5 rounded-lg bg-white hover:bg-[#E2E8F0] text-[#334155] border border-[#CBD5E1] text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 leading-none transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span className="whitespace-nowrap">{resetLabel}</span>
          </button>
          <button
            type="button"
            onClick={onDone}
            title={doneTitle}
            aria-label={doneLabel}
            className={`flex-1 min-h-[30px] px-1 py-0.5 rounded-lg border text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 leading-none transition-colors cursor-pointer shadow-xs ${doneBtnClass}`}
          >
            <Check className="w-3 h-3 shrink-0" />
            <span className="whitespace-nowrap">{doneLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface CompactInlineSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  accent?: 'slate' | 'violet';
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  trailing?: React.ReactNode;
}

export const CompactInlineSlider: React.FC<CompactInlineSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '%',
  disabled = false,
  accent = 'slate',
  onChange,
  formatValue,
  trailing,
}) => {
  const accentCls = accent === 'violet' ? 'accent-[#7C3AED]' : 'accent-[#475569]';
  const textCls = accent === 'violet' ? 'text-[#6D28D9]' : 'text-[#0F172A]';
  return (
    <div className="flex-1 min-w-0 flex items-center gap-2">
      <span className="text-[11.5px] font-bold text-[#334155] whitespace-nowrap shrink-0">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`flex-1 min-w-[60px] h-1.5 cursor-pointer disabled:opacity-40 ${accentCls}`}
      />
      <span className={`text-[11.5px] font-extrabold tabular-nums min-w-[38px] text-right shrink-0 ${textCls}`}>
        {formatValue ? formatValue(value) : `${value}${unit}`}
      </span>
      {trailing}
    </div>
  );
};

export const RatioFrameIcon: React.FC<{ ratio: LayarAspectRatio; active: boolean }> = ({
  ratio,
  active,
}) => {
  const dims: Record<LayarAspectRatio, { w: number; h: number }> = {
    '16:9': { w: 26, h: 15 },
    '9:16': { w: 14, h: 24 },
    '4:5': { w: 18, h: 22 },
    '1:1': { w: 20, h: 20 },
    '4:3': { w: 22, h: 17 },
    '21:9': { w: 28, h: 12 },
  };
  const d = dims[ratio] || { w: 22, h: 16 };
  return (
    <div className="w-8 h-7 flex items-center justify-center shrink-0">
      <div
        style={{ width: d.w, height: d.h }}
        className={`rounded-[3px] border-[1.8px] transition-colors ${
          active ? 'border-white bg-white/20' : 'border-[#475569] bg-[#E2E8F0]/70'
        }`}
      />
    </div>
  );
};

export const MaskShapeIcon: React.FC<{ shape: LayarMaskShape; active: boolean }> = ({
  shape,
  active,
}) => {
  const stroke = active ? '#FFFFFF' : '#334155';
  const fill = active ? 'rgba(255,255,255,0.28)' : 'rgba(71,85,105,0.18)';
  return (
    <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
      {shape === 'none' && (
        <>
          <circle cx="14" cy="14" r="9" fill="none" stroke={stroke} strokeWidth="2" />
          <line x1="7.5" y1="20.5" x2="20.5" y2="7.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {shape === 'split' && (
        <>
          <rect x="4" y="4" width="20" height="20" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="4" y="14" width="20" height="10" rx="2" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <line x1="3" y1="14" x2="25" y2="14" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {shape === 'mirror' && (
        <>
          <rect x="4" y="4" width="20" height="20" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="4" y="9" width="20" height="10" fill={fill} stroke={stroke} strokeWidth="1.8" />
        </>
      )}
      {shape === 'circle' && (
        <circle cx="14" cy="14" r="9.5" fill={fill} stroke={stroke} strokeWidth="2" />
      )}
      {shape === 'rectangle' && (
        <rect x="4.5" y="6.5" width="19" height="15" rx="3" fill={fill} stroke={stroke} strokeWidth="2" />
      )}
      {shape === 'heart' && (
        <path
          d="M14 23.2c-.3 0-9-5.4-9-11.4 0-3 2.2-5.3 5-5.3 1.7 0 3.2.9 4 2.2.8-1.3 2.3-2.2 4-2.2 2.8 0 5 2.3 5 5.3 0 6-8.7 11.4-9 11.4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const TransitionIcon: React.FC<{ type: LayarTransitionType; active: boolean }> = ({
  type,
  active,
}) => {
  const stroke = active ? '#FFFFFF' : '#334155';
  const fill = active ? 'rgba(255,255,255,0.28)' : 'rgba(71,85,105,0.16)';
  return (
    <svg viewBox="0 0 28 24" className="w-7 h-5 shrink-0" aria-hidden="true">
      {type === 'none' && (
        <>
          <rect x="2" y="4" width="11" height="16" rx="2" fill={fill} stroke={stroke} strokeWidth="1.7" />
          <rect x="15" y="4" width="11" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.7" />
          <line x1="14" y1="2" x2="14" y2="22" stroke={stroke} strokeWidth="1.8" />
        </>
      )}
      {(type === 'crossfade' || type === 'fade-to-black' || type === 'fade-to-white') && (
        <>
          <rect x="2" y="4" width="15" height="16" rx="2" fill={fill} stroke={stroke} strokeWidth="1.6" />
          <rect
            x="11"
            y="4"
            width="15"
            height="16"
            rx="2"
            fill={type === 'fade-to-black' ? '#0F172A' : type === 'fade-to-white' ? '#FFFFFF' : fill}
            fillOpacity={type === 'crossfade' ? 0.5 : 0.72}
            stroke={stroke}
            strokeWidth="1.6"
          />
        </>
      )}
      {type === 'slide-left' && (
        <>
          <rect x="2" y="4" width="24" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M18 12H8m0 0 3.5-3.5M8 12l3.5 3.5" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {type === 'slide-right' && (
        <>
          <rect x="2" y="4" width="24" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M10 12h10m0 0-3.5-3.5M20 12l-3.5 3.5" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {type === 'slide-up' && (
        <>
          <rect x="2" y="4" width="24" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M14 17V7m0 0-3.5 3.5M14 7l3.5 3.5" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {type === 'wipe' && (
        <>
          <rect x="2" y="4" width="24" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.6" />
          <polygon points="2,4 17,4 11,20 2,20" fill={fill} stroke={stroke} strokeWidth="1.5" />
        </>
      )}
      {type === 'zoom-in' && (
        <>
          <rect x="2" y="4" width="24" height="16" rx="2" fill="none" stroke={stroke} strokeWidth="1.6" />
          <rect x="8" y="8" width="12" height="8" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.7" />
        </>
      )}
    </svg>
  );
};

export interface LatarGradientPreset {
  id: string;
  label: string;
  from: string;
  to: string;
  angleDeg: number;
}

export const LATAR_GRADIENT_PRESETS: LatarGradientPreset[] = [
  { id: 'grad-senja', label: 'Senja', from: '#FF7E5F', to: '#FEB47B', angleDeg: 135 },
  { id: 'grad-laut', label: 'Lautan', from: '#0F172A', to: '#38BDF8', angleDeg: 145 },
  { id: 'grad-ungu', label: 'Aurora', from: '#4C1D95', to: '#EC4899', angleDeg: 135 },
  { id: 'grad-rimba', label: 'Rimba', from: '#064E3B', to: '#34D399', angleDeg: 150 },
  { id: 'grad-perak', label: 'Perak', from: '#E2E8F0', to: '#94A3B8', angleDeg: 135 },
  { id: 'grad-emas', label: 'Emas', from: '#78350F', to: '#FBBF24', angleDeg: 135 },
];

export interface LatarPatternPreset {
  id: string;
  label: string;
  bg: string;
  fg: string;
  kind: 'dots' | 'grid' | 'stripes' | 'checker';
}

export const LATAR_PATTERN_PRESETS: LatarPatternPreset[] = [
  { id: 'pat-dots', label: 'Titik', bg: '#F1F5F9', fg: '#64748B', kind: 'dots' },
  { id: 'pat-grid', label: 'Grid', bg: '#0F172A', fg: '#334155', kind: 'grid' },
  { id: 'pat-stripes', label: 'Jalur', bg: '#FEF3C7', fg: '#D97706', kind: 'stripes' },
  { id: 'pat-checker', label: 'Catur', bg: '#E2E8F0', fg: '#94A3B8', kind: 'checker' },
];

const cachedBgUrls = new Map<string, string>();

export function buildLatarGradientDataUrl(preset: LatarGradientPreset): string {
  const key = `g:${preset.id}`;
  const hit = cachedBgUrls.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const rad = (preset.angleDeg * Math.PI) / 180;
  const x0 = 320 - Math.cos(rad) * 360;
  const y0 = 180 - Math.sin(rad) * 240;
  const x1 = 320 + Math.cos(rad) * 360;
  const y1 = 180 + Math.sin(rad) * 240;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, preset.from);
  g.addColorStop(1, preset.to);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  const url = c.toDataURL('image/png');
  cachedBgUrls.set(key, url);
  return url;
}

export function buildLatarPatternDataUrl(preset: LatarPatternPreset): string {
  const key = `p:${preset.id}`;
  const hit = cachedBgUrls.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.fillStyle = preset.bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = preset.fg;
  ctx.strokeStyle = preset.fg;

  if (preset.kind === 'dots') {
    for (let y = 16; y < c.height; y += 32) {
      for (let x = 16; x < c.width; x += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (preset.kind === 'grid') {
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= c.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, c.height);
      ctx.stroke();
    }
    for (let y = 0; y <= c.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }
  } else if (preset.kind === 'stripes') {
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 12;
    for (let i = -c.height; i < c.width + c.height; i += 36) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + c.height, c.height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (preset.kind === 'checker') {
    const s = 32;
    ctx.globalAlpha = 0.45;
    for (let y = 0; y < c.height; y += s) {
      for (let x = 0; x < c.width; x += s) {
        if (((x / s) + (y / s)) % 2 === 0) {
          ctx.fillRect(x, y, s, s);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  const url = c.toDataURL('image/png');
  cachedBgUrls.set(key, url);
  return url;
}

/**
 * Scales numeric CSS filter arguments smoothly toward their identity value
 * so the inline Keamatan slider gives genuine real-time visual feedback.
 */
export function scaleCssFilterIntensity(cssFilter: string, intensityPct: number): string {
  if (!cssFilter || cssFilter === 'none') return '';
  const t = Math.max(0, Math.min(1.5, intensityPct / 100));
  if (Math.abs(t - 1) < 0.01) return cssFilter;
  if (t <= 0.001) return '';
  return cssFilter.replace(
    /(blur|brightness|contrast|saturate|sepia|grayscale|invert|hue-rotate|opacity)\(([^)]+)\)/g,
    (_, fn: string, rawVal: string) => {
      const m = rawVal.trim().match(/^(-?\d*\.?\d+)(px|deg|%)?$/);
      if (!m) return `${fn}(${rawVal})`;
      const num = parseFloat(m[1]);
      const unit = m[2] || '';
      const identity =
        fn === 'brightness' || fn === 'contrast' || fn === 'saturate' || fn === 'opacity'
          ? unit === '%'
            ? 100
            : 1
          : 0;
      const scaled = identity + (num - identity) * t;
      return `${fn}(${scaled.toFixed(2).replace(/\.00$/, '')}${unit})`;
    }
  );
}
