import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  X,
  ArrowLeftRight,
  Trash2,
  Plus,
  Check,
  RotateCcw,
  Layers,
  Shapes,
  Square,
} from 'lucide-react';
import {
  LukisGradientConfig,
  LukisGradientStop,
  LukisGradientStyle,
} from '../types/pejabat';
import {
  LUKIS_GRADIENT_PRESETS,
  buildGradientCssString,
  normalizeGradientStops,
  sampleColorFromConfigAt,
} from '../utils/gradientEngine';

export type CerunTargetMode = 'object' | 'active-layer' | 'full-canvas';
export type CerunModalTab = 'cerun' | 'mask';

interface CerunPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onCancel: () => void;
  onApply: () => void;
  config: LukisGradientConfig;
  onChangeConfig: (next: LukisGradientConfig) => void;
  targetMode: CerunTargetMode;
  onChangeTargetMode: (mode: CerunTargetMode) => void;
  hasSelectedObject: boolean;
  selectedObjectLabel?: string;
  activeLayerLabel: string;
  activeLayerHasMask: boolean;
  activeLayerMaskUrl?: string;
  isEditingMask: boolean;
  activeTab: CerunModalTab;
  onChangeTab: (tab: CerunModalTab) => void;
  maskDensity: number;
  maskFeather: number;
  onChangeMaskDensity: (density: number) => void;
  onChangeMaskFeather: (feather: number) => void;
  onResetMaskProps: () => void;
  onApplyGradientToMask: () => void;
  onEnsureMaskOnActiveLayer: () => void;
}

const STYLE_OPTIONS: Array<{
  id: LukisGradientStyle;
  label: string;
}> = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Bulatan' },
  { id: 'conic', label: 'Sudut' },
  { id: 'reflected', label: 'Pantulan' },
  { id: 'diamond', label: 'Berlian' },
];

const renderStyleIcon = (style: LukisGradientStyle, active: boolean) => {
  const stroke = active ? '#FFFFFF' : '#581C87';
  const fillLight = active ? 'rgba(255,255,255,0.35)' : 'rgba(147,51,234,0.22)';
  switch (style) {
    case 'linear':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
          <defs>
            <linearGradient id={`ic-lin-${active}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.95" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <rect
            x="2.5"
            y="2.5"
            width="15"
            height="15"
            rx="3"
            fill={`url(#ic-lin-${active})`}
            stroke={stroke}
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'radial':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
          <circle
            cx="10"
            cy="10"
            r="7.2"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <circle cx="10" cy="10" r="3" fill={stroke} />
        </svg>
      );
    case 'conic':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
          <circle
            cx="10"
            cy="10"
            r="7.2"
            fill="none"
            stroke={stroke}
            strokeWidth="1.4"
          />
          <path d="M10 10 L10 2.8 A7.2 7.2 0 0 1 17.2 10 Z" fill={stroke} />
          <path
            d="M10 10 L17.2 10 A7.2 7.2 0 0 1 10 17.2 Z"
            fill={fillLight}
          />
        </svg>
      );
    case 'reflected':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
          <rect
            x="2.5"
            y="2.5"
            width="15"
            height="15"
            rx="3"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <line
            x1="10"
            y1="3"
            x2="10"
            y2="17"
            stroke={stroke}
            strokeWidth="2.4"
          />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
          <rect
            x="2.5"
            y="2.5"
            width="15"
            height="15"
            rx="3"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <polygon points="10,4.2 15.8,10 10,15.8 4.2,10" fill={stroke} />
        </svg>
      );
  }
};

export const CerunPanel: React.FC<CerunPanelProps> = ({
  isOpen,
  onClose,
  onCancel,
  onApply,
  config,
  onChangeConfig,
  targetMode,
  onChangeTargetMode,
  hasSelectedObject,
  selectedObjectLabel,
  activeLayerLabel,
  activeLayerHasMask,
  activeLayerMaskUrl,
  isEditingMask,
  activeTab,
  onChangeTab,
  maskDensity,
  maskFeather,
  onChangeMaskDensity,
  onChangeMaskFeather,
  onResetMaskProps,
  onApplyGradientToMask,
  onEnsureMaskOnActiveLayer,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeStopId, setActiveStopId] = useState<string>(
    config.stops[0]?.id || ''
  );

  // Draggable card offset
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!config.stops.some((s) => s.id === activeStopId)) {
      setActiveStopId(config.stops[0]?.id || '');
    }
  }, [config.stops, activeStopId]);

  useEffect(() => {
    if (isOpen) {
      setCollapsed(false);
      setDragOffset({ x: 0, y: 0 });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activeStop: LukisGradientStop =
    config.stops.find((s) => s.id === activeStopId) ||
    config.stops[0] || {
      id: 'fallback',
      position: 0,
      color: '#7C3AED',
      opacity: 100,
    };

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button')) return;
    e.preventDefault();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: dragOffset.x,
      origY: dragOffset.y,
    };

    const onMove = (ev: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = ev.clientX - dragStateRef.current.startX;
      const dy = ev.clientY - dragStateRef.current.startY;
      const el = cardRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = el?.offsetWidth || 360;
      const h = el?.offsetHeight || 340;
      const maxHorizontal = Math.max(40, (vw - w) / 2 + 12);
      const nextX = Math.max(
        -maxHorizontal,
        Math.min(maxHorizontal, dragStateRef.current.origX + dx)
      );
      const nextY = Math.max(
        -(vh - Math.min(h, 180) - 24),
        Math.min(18, dragStateRef.current.origY + dy)
      );
      setDragOffset({ x: Math.round(nextX), y: Math.round(nextY) });
    };

    const onUp = () => {
      dragStateRef.current.active = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-stop-handle="true"]')) return;
    const barEl = barRef.current;
    if (!barEl) return;
    e.preventDefault();
    const rect = barEl.getBoundingClientRect();
    const pct = Math.max(
      0,
      Math.min(100, Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100))
    );
    const sampled = sampleColorFromConfigAt(config, pct);
    const newStop: LukisGradientStop = {
      id: `stop-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      position: pct,
      color: sampled.color,
      opacity: sampled.opacity,
    };
    const nextStops = normalizeGradientStops([...config.stops, newStop], false);
    onChangeConfig({ ...config, stops: nextStops });
    setActiveStopId(newStop.id);
  };

  const handleStopHandlePointerDown = (
    stop: LukisGradientStop,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveStopId(stop.id);
    const barEl = barRef.current;
    if (!barEl) return;

    const updateStopPos = (clientX: number) => {
      const rect = barEl.getBoundingClientRect();
      const pct = Math.max(
        0,
        Math.min(100, Math.round(((clientX - rect.left) / Math.max(1, rect.width)) * 100))
      );
      const nextStops = config.stops.map((s) =>
        s.id === stop.id ? { ...s, position: pct } : s
      );
      onChangeConfig({ ...config, stops: nextStops });
    };

    const onMove = (ev: PointerEvent) => {
      updateStopPos(ev.clientX);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const updateActiveStop = (patch: Partial<LukisGradientStop>) => {
    const nextStops = config.stops.map((s) =>
      s.id === activeStop.id ? { ...s, ...patch } : s
    );
    onChangeConfig({ ...config, stops: nextStops });
  };

  const removeActiveStop = () => {
    if (config.stops.length <= 2) return;
    const nextStops = config.stops.filter((s) => s.id !== activeStop.id);
    onChangeConfig({ ...config, stops: nextStops });
    setActiveStopId(nextStops[0]?.id || '');
  };

  const barPreviewCss = buildGradientCssString(
    { ...config, angle: 90 },
    true
  );

  const thumbBlurPx = Math.min(8, maskFeather * 0.08);
  const thumbFadeAlpha = Math.max(0, Math.min(1, 1 - maskDensity / 100));

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label="Panel Cerun"
      onClick={(e) => e.stopPropagation()}
      style={{
        left: '50%',
        bottom: '84px',
        transform: `translate3d(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px, 0)`,
      }}
      className="fixed z-[72] w-[356px] sm:w-[410px] max-w-[95vw] bg-white/95 backdrop-blur-md border border-purple-200 rounded-2xl shadow-[0_20px_52px_rgba(88,28,135,0.24)] overflow-hidden select-none"
    >
      {/* Draggable Header Bar */}
      <div
        onPointerDown={handleHeaderPointerDown}
        title="Seret untuk alih panel Cerun"
        className="bg-gradient-to-r from-[#581C87] via-[#7C3AED] to-[#A855F7] text-white px-3 py-2 flex items-center justify-between gap-2 cursor-move touch-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-5 h-5 rounded-md border border-white/40 shrink-0"
            style={{ backgroundImage: buildGradientCssString(config) }}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-xs font-extrabold tracking-tight truncate leading-tight">
              Cerun (Gradient)
            </div>
            <div className="text-[10px] text-purple-100 truncate">
              {isEditingMask
                ? `Sasaran: Topeng ${activeLayerLabel}`
                : targetMode === 'object'
                ? selectedObjectLabel
                  ? `Sasaran: ${selectedObjectLabel}`
                  : 'Sasaran: Objek / Bentuk'
                : targetMode === 'active-layer'
                ? `Sasaran: ${activeLayerLabel}`
                : 'Sasaran: Keseluruhan Kanvas'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Kembangkan Panel Cerun' : 'Kecilkan Panel Cerun'}
            aria-label={collapsed ? 'Kembangkan Panel' : 'Kecilkan Panel'}
            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onClose}
            title="Tutup Panel Cerun"
            aria-label="Tutup Panel Cerun"
            className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-2.5 max-h-[62vh] overflow-y-auto overscroll-contain space-y-2.5 text-slate-900">
          {/* 2 Top Tabs: Cerun | Mask / Topeng */}
          <div
            role="tablist"
            aria-label="Tab Cerun dan Topeng"
            className="grid grid-cols-2 gap-1 p-1 bg-purple-50/90 border border-purple-200 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cerun'}
              onClick={() => onChangeTab('cerun')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'cerun'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-[#581C87] hover:bg-purple-100/70'
              }`}
            >
              <span>Cerun</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mask'}
              onClick={() => onChangeTab('mask')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'mask'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-[#581C87] hover:bg-purple-100/70'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Mask / Topeng</span>
            </button>
          </div>

          {activeTab === 'cerun' ? (
            <>
              {/* Sasaran Cerun (Target Selector: 3 Clear Toggle Buttons) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>Sasaran Cerun</span>
                  <span className="text-[#6D28D9] truncate max-w-[190px]">
                    {targetMode === 'object'
                      ? selectedObjectLabel || 'Tiada objek dipilih'
                      : targetMode === 'active-layer'
                      ? activeLayerLabel
                      : 'Kanvas (Layer Baharu)'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangeTargetMode('object')}
                    className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                      targetMode === 'object'
                        ? 'bg-[#7C3AED] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white/80'
                    }`}
                  >
                    <Shapes className="w-3 h-3 shrink-0" />
                    <span className="truncate">Objek / Bentuk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTargetMode('active-layer')}
                    className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                      targetMode === 'active-layer'
                        ? 'bg-[#7C3AED] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white/80'
                    }`}
                  >
                    <Layers className="w-3 h-3 shrink-0" />
                    <span className="truncate">Layer Aktif</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTargetMode('full-canvas')}
                    className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                      targetMode === 'full-canvas'
                        ? 'bg-[#7C3AED] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white/80'
                    }`}
                  >
                    <Square className="w-3 h-3 shrink-0" />
                    <span className="truncate">Keseluruhan</span>
                  </button>
                </div>
                {targetMode === 'object' && !hasSelectedObject && (
                  <p className="text-[10px] font-medium text-amber-700 px-1">
                    Pilih satu bentuk/objek di kanvas atau Panel Layer untuk isi cerun ke dalamnya sahaja.
                  </p>
                )}
              </div>

              {/* 5 Gradient Shape Styles + Reverse Toggle */}
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 flex-1 min-w-0">
                  {STYLE_OPTIONS.map((opt) => {
                    const isSel = config.style === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig({ ...config, style: opt.id })
                        }
                        title={opt.label}
                        className={`flex-1 min-w-0 py-1.5 px-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                          isSel
                            ? 'bg-[#7C3AED] text-white border-[#6D28D9] shadow-xs'
                            : 'bg-white text-slate-700 border-purple-200 hover:bg-purple-50'
                        }`}
                      >
                        {renderStyleIcon(opt.id, isSel)}
                        <span className="text-[9px] font-bold leading-none truncate max-w-full">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig({ ...config, reverse: !config.reverse })
                  }
                  aria-pressed={Boolean(config.reverse)}
                  title="Songsangkan susunan warna cerun"
                  className={`min-h-[42px] px-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 shrink-0 transition-colors cursor-pointer ${
                    config.reverse
                      ? 'bg-[#7C3AED] text-white border-[#6D28D9]'
                      : 'bg-purple-50 text-[#581C87] border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold leading-none">
                    Songsang
                  </span>
                </button>
              </div>

              {/* Horizontally Scrollable Quick Presets */}
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-slate-600">
                  Preset Pantas
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 overscroll-x-contain">
                  {LUKIS_GRADIENT_PRESETS.map((preset) => {
                    const thumbCss = buildGradientCssString(preset.config);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onChangeConfig({
                            ...preset.config,
                            stops: preset.config.stops.map((s) => ({ ...s })),
                            reverse: config.reverse,
                          });
                        }}
                        title={preset.label}
                        className="w-16 shrink-0 rounded-xl border border-purple-200 bg-white hover:border-[#7C3AED] p-1 flex flex-col items-center gap-1 transition-all cursor-pointer"
                      >
                        <div
                          className="w-full h-7 rounded-lg border border-slate-200 relative overflow-hidden"
                          style={{
                            backgroundColor: '#ffffff',
                            backgroundImage:
                              'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                            backgroundSize: '8px 8px',
                            backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
                          }}
                        >
                          <div
                            className="absolute inset-0"
                            style={{ backgroundImage: thumbCss }}
                          />
                        </div>
                        <span className="text-[9px] font-bold text-slate-700 truncate w-full text-center leading-tight">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Gradient Preview Bar & Draggable Color Stops */}
              <div className="space-y-2 bg-purple-50/60 border border-purple-200 rounded-xl p-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                  <span>Ketuk bar untuk tambah warna · Seret titik ubah posisi</span>
                  <span className="font-mono tabular-nums text-[#6D28D9]">
                    {activeStop.position}%
                  </span>
                </div>

                <div className="relative pt-1 pb-3">
                  <div
                    ref={barRef}
                    onPointerDown={handleBarPointerDown}
                    className="relative h-8 w-full rounded-xl border border-purple-300 shadow-inner cursor-crosshair touch-none overflow-hidden"
                    style={{
                      backgroundColor: '#ffffff',
                      backgroundImage:
                        'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
                      backgroundSize: '10px 10px',
                      backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0',
                    }}
                  >
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundImage: barPreviewCss }}
                    />
                  </div>

                  {/* Draggable Stop Handles */}
                  <div className="relative h-4 mt-0.5">
                    {config.stops.map((stop) => {
                      const isSel = stop.id === activeStop.id;
                      return (
                        <button
                          key={stop.id}
                          type="button"
                          data-stop-handle="true"
                          onPointerDown={(e) =>
                            handleStopHandlePointerDown(stop, e)
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveStopId(stop.id);
                          }}
                          style={{
                            left: `calc(${stop.position}% - 10px)`,
                            backgroundColor: stop.color,
                          }}
                          aria-label={`Titik warna ${stop.position}%`}
                          className={`absolute top-0 w-5 h-5 rounded-full border-2 shadow-sm cursor-ew-resize touch-none transition-transform ${
                            isSel
                              ? 'border-[#7C3AED] ring-2 ring-purple-300 scale-115 z-10'
                              : 'border-white ring-1 ring-slate-400'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Active Stop Controls: Color, Opacity, Delete */}
                <div className="flex items-center gap-2 pt-1">
                  <label className="flex items-center gap-1.5 bg-white border border-purple-200 rounded-lg px-2 py-1 cursor-pointer shrink-0">
                    <input
                      type="color"
                      value={activeStop.color}
                      onChange={(e) =>
                        updateActiveStop({
                          color: e.target.value.toUpperCase(),
                        })
                      }
                      className="w-5 h-5 rounded border-0 bg-transparent p-0 cursor-pointer"
                    />
                    <span className="text-[10px] font-mono font-bold text-slate-700">
                      {activeStop.color}
                    </span>
                  </label>

                  <div className="flex-1 min-w-0 flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-600 shrink-0">
                      Opasiti
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeStop.opacity}
                      onChange={(e) =>
                        updateActiveStop({ opacity: Number(e.target.value) })
                      }
                      className="w-full h-4 accent-[#7C3AED] cursor-pointer"
                    />
                    <span className="text-[10px] font-mono tabular-nums font-bold text-[#6D28D9] w-8 text-right shrink-0">
                      {activeStop.opacity}%
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={config.stops.length <= 2}
                    onClick={removeActiveStop}
                    title="Padam titik warna aktif"
                    aria-label="Padam titik warna"
                    className="w-7 h-7 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Angle & Scale Sliders + Interactive Canvas Drag Hint */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                    <span>Sudut / Arah</span>
                    <span className="font-mono tabular-nums text-[#6D28D9]">
                      {Math.round(config.angle)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={Math.round(config.angle)}
                    onChange={(e) =>
                      onChangeConfig({
                        ...config,
                        angle: Number(e.target.value),
                        startX: undefined,
                        startY: undefined,
                        endX: undefined,
                        endY: undefined,
                      })
                    }
                    className="w-full h-4 accent-[#7C3AED] cursor-pointer"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                    <span>Skala / Saiz</span>
                    <span className="font-mono tabular-nums text-[#6D28D9]">
                      {Math.round(config.scale)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    value={Math.round(config.scale)}
                    onChange={(e) =>
                      onChangeConfig({
                        ...config,
                        scale: Number(e.target.value),
                      })
                    }
                    className="w-full h-4 accent-[#7C3AED] cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 px-0.5">
                <span>
                  Tip: Seret terus di atas kanvas untuk tetapkan arah & jarak cerun.
                </span>
                <label className="inline-flex items-center gap-1 font-bold text-[#6D28D9] cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={Boolean(config.repeating)}
                    onChange={(e) =>
                      onChangeConfig({ ...config, repeating: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-[#7C3AED] cursor-pointer"
                  />
                  <span>Jalur Berulang</span>
                </label>
              </div>
            </>
          ) : (
            /* TAB 2: MASK / TOPENG (Real-Time Density & Feather via Offscreen Canvas destination-in) */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {activeLayerHasMask && activeLayerMaskUrl ? (
                    <div className="relative w-10 h-10 bg-black border border-purple-300 rounded-lg overflow-hidden shrink-0 shadow-xs">
                      <img
                        src={activeLayerMaskUrl}
                        alt={`Topeng ${activeLayerLabel}`}
                        style={{
                          filter: `grayscale(1) contrast(1.15) blur(${thumbBlurPx.toFixed(
                            1
                          )}px)`,
                        }}
                        className="w-full h-full object-cover"
                      />
                      {thumbFadeAlpha > 0 && (
                        <div
                          style={{ opacity: thumbFadeAlpha }}
                          className="absolute inset-0 bg-white pointer-events-none"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="w-10 h-10 bg-purple-50 border border-dashed border-purple-300 rounded-lg flex items-center justify-center shrink-0 text-[#7C3AED]">
                      <Layers className="w-4 h-4" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      Topeng · {activeLayerLabel}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {activeLayerHasMask
                        ? 'Cerun Hitam–Putih / Lutsinar melukis terus ke topeng ini'
                        : 'Cipta topeng pada layer aktif untuk kawalan peralihan lembut'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onResetMaskProps}
                  title="Reset Density ke 100% dan Feather ke 0.0px"
                  className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {!activeLayerHasMask ? (
                <button
                  type="button"
                  onClick={onEnsureMaskOnActiveLayer}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Layer Mask pada {activeLayerLabel}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onApplyGradientToMask}
                  className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#581C87] border border-purple-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Jana Cerun Semasa ke Topeng Aktif</span>
                </button>
              )}

              <div className="space-y-2 bg-purple-50/70 border border-purple-200 rounded-xl p-2.5">
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                    <span>Density (Kepekatan Topeng)</span>
                    <span className="font-mono tabular-nums text-[#6D28D9]">
                      {maskDensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={maskDensity}
                    onChange={(e) =>
                      onChangeMaskDensity(Number(e.target.value))
                    }
                    className="w-full h-4 accent-[#7C3AED] cursor-pointer"
                  />
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                    <span>Feather (Kelembutan Tepi)</span>
                    <span className="font-mono tabular-nums text-[#6D28D9]">
                      {maskFeather.toFixed(1)} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={maskFeather}
                    onChange={(e) =>
                      onChangeMaskFeather(Number(e.target.value))
                    }
                    className="w-full h-4 accent-[#7C3AED] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bottom Action Row: Batal & Guna / Siap */}
          <div className="flex items-center justify-end gap-2 pt-1 border-t border-purple-100">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onApply}
              className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Guna / Siap</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
