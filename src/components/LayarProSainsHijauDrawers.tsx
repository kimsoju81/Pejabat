import React from 'react';
import {
  Check,
  Sparkles,
  Atom,
  Clapperboard,
  LayoutTemplate,
  Image as ImageIcon,
  Film,
  X,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  LAYAR_PRO_EFFECTS,
  LAYAR_SAINS_EFFECTS,
  HIJAU_BACKDROP_PRESETS,
  CHROMA_KEY_SWATCHES,
  DEFAULT_CHROMA_KEY_CONFIG,
  SPEED_RAMP_PRESETS,
  LayarExtendedEffectId,
  LayarHijauConfig,
  LayarChromaKeyConfig,
  LayarSpeedRampPreset,
  HijauBgSourceMode,
  getExtendedEffectCssFilter,
} from '../utils/layarProSainsHijau';
import {
  CompactInlineSlider,
  LayarCompactStripShell,
  scaleCssFilterIntensity,
} from './LayarCompactStrip';

interface LayarEffectGroupDrawerProps {
  mode?: 'pro' | 'sains';
  targetLabel: string;
  activeEffectId: string | undefined;
  onSelectEffect: (effectId: LayarExtendedEffectId | 'none') => void;
  onClose: () => void;
  previewSrc?: string | null;
  intensityPct?: number;
  onChangeIntensityPct?: (pct: number) => void;
  chromaKey?: LayarChromaKeyConfig;
  onUpdateChromaKey?: (patch: Partial<LayarChromaKeyConfig>, recordUndo?: boolean) => void;
  onResetChromaKey?: () => void;
  speedRampPreset?: LayarSpeedRampPreset;
  onUpdateSpeedRampPreset?: (preset: LayarSpeedRampPreset) => void;
}

export const LayarProSainsDrawer: React.FC<LayarEffectGroupDrawerProps> = ({
  targetLabel,
  activeEffectId,
  onSelectEffect,
  onClose,
  previewSrc,
  intensityPct = 100,
  onChangeIntensityPct,
  chromaKey,
  onUpdateChromaKey,
  onResetChromaKey,
  speedRampPreset,
  onUpdateSpeedRampPreset,
}) => {
  const items = [...LAYAR_SAINS_EFFECTS, ...LAYAR_PRO_EFFECTS];
  const activeChroma = chromaKey || DEFAULT_CHROMA_KEY_CONFIG;
  const activeRamp: LayarSpeedRampPreset = speedRampPreset || 'montage';
  const hasActiveEffect = Boolean(activeEffectId && activeEffectId !== 'none');

  const isChroma = (activeEffectId === 'pro-chroma-key' || chromaKey?.enabled) && Boolean(onUpdateChromaKey);
  const isSpeedRamp = activeEffectId === 'pro-speed-ramp' && Boolean(onUpdateSpeedRampPreset);

  const topBarContent = isChroma && onUpdateChromaKey ? (
    <div className="flex items-center gap-2 min-w-max w-full">
      <div className="flex items-center gap-1 shrink-0">
        {CHROMA_KEY_SWATCHES.map((sw) => {
          const isSel = activeChroma.color.toLowerCase() === sw.hex.toLowerCase();
          return (
            <button
              key={sw.hex}
              type="button"
              onClick={() => onUpdateChromaKey({ enabled: true, color: sw.hex }, true)}
              title={`Warna Kunci: ${sw.label}`}
              className={`w-5 h-5 rounded-full border cursor-pointer flex items-center justify-center shrink-0 ${
                isSel ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30' : 'border-slate-300'
              }`}
              style={{ backgroundColor: sw.hex }}
            >
              {isSel && (
                <Check
                  className={`w-2.5 h-2.5 stroke-[3] ${
                    sw.hex === '#ffffff' ? 'text-slate-900' : 'text-white'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5 min-w-[120px] flex-1">
        <span className="text-[11px] font-bold text-[#334155] shrink-0">Tol</span>
        <input
          type="range"
          min={0}
          max={100}
          value={activeChroma.similarity}
          onChange={(e) => onUpdateChromaKey({ enabled: true, similarity: Number(e.target.value) })}
          className="flex-1 h-1.5 accent-[#7C3AED] cursor-pointer"
        />
        <span className="text-[11px] font-extrabold tabular-nums text-[#6D28D9] w-7 text-right shrink-0">
          {activeChroma.similarity}%
        </span>
      </div>
      <div className="flex items-center gap-1.5 min-w-[120px] flex-1">
        <span className="text-[11px] font-bold text-[#334155] shrink-0">Tepi</span>
        <input
          type="range"
          min={0}
          max={100}
          value={activeChroma.smoothness}
          onChange={(e) => onUpdateChromaKey({ enabled: true, smoothness: Number(e.target.value) })}
          className="flex-1 h-1.5 accent-[#7C3AED] cursor-pointer"
        />
        <span className="text-[11px] font-extrabold tabular-nums text-[#6D28D9] w-7 text-right shrink-0">
          {activeChroma.smoothness}%
        </span>
      </div>
    </div>
  ) : isSpeedRamp && onUpdateSpeedRampPreset ? (
    <div className="flex items-center gap-1.5 w-full min-w-max">
      <span className="text-[11px] font-bold text-[#334155] shrink-0">Lengkung:</span>
      {SPEED_RAMP_PRESETS.map((preset) => {
        const isSel = activeRamp === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onUpdateSpeedRampPreset(preset.id)}
            className={`px-2 py-0.5 rounded-md border text-[11px] font-bold whitespace-nowrap cursor-pointer shrink-0 transition-colors ${
              isSel
                ? 'bg-[#7C3AED] text-white border-[#6D28D9]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-violet-50'
            }`}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  ) : (
    <CompactInlineSlider
      label={hasActiveEffect ? 'Keamatan' : `Sains (${targetLabel})`}
      value={intensityPct}
      min={10}
      max={100}
      disabled={!hasActiveEffect || !onChangeIntensityPct}
      accent="violet"
      onChange={(v) => onChangeIntensityPct?.(v)}
    />
  );

  return (
    <LayarCompactStripShell
      topBar={topBarContent}
      accent="violet"
      resetDisabled={!hasActiveEffect && !chromaKey?.enabled}
      resetTitle="Reset kesan Sains"
      onReset={() => {
        if (chromaKey?.enabled && onResetChromaKey) {
          onResetChromaKey();
        }
        onSelectEffect('none');
      }}
      onDone={onClose}
    >
      {items.map((eff) => {
        const isActive = activeEffectId === eff.id;
        const cssFilter = scaleCssFilterIntensity(
          getExtendedEffectCssFilter(eff.id, 0.45),
          isActive ? intensityPct : 85
        );
        return (
          <button
            key={eff.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectEffect(eff.id)}
            title={eff.desc}
            className={`w-[78px] shrink-0 rounded-lg border p-1 flex flex-col items-center gap-1 cursor-pointer transition-all ${
              isActive
                ? 'bg-[#7C3AED] text-white border-[#6D28D9] shadow-xs'
                : 'bg-white text-[#1E293B] border-[#CBD5E1] hover:border-violet-400'
            }`}
          >
            <div
              className={`w-full h-[38px] rounded-md overflow-hidden border relative flex items-center justify-center shrink-0 ${
                isActive ? 'border-white/50' : 'border-slate-200'
              }`}
              style={{
                background: `linear-gradient(135deg, ${eff.accent}44 0%, #0F172A 100%)`,
              }}
            >
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={eff.shortLabel || eff.label}
                  draggable={false}
                  className="w-full h-full object-cover"
                  style={{ filter: cssFilter || undefined }}
                />
              ) : (
                <Sparkles className="w-4 h-4 text-white/90" />
              )}
              <span
                className="absolute top-1 left-1 w-2 h-2 rounded-full border border-white/80"
                style={{ backgroundColor: eff.accent }}
              />
              {isActive && (
                <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-white text-[#7C3AED] flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold leading-tight text-center truncate w-full">
              {eff.shortLabel || eff.label}
            </span>
          </button>
        );
      })}
    </LayarCompactStripShell>
  );
};

interface LayarHijauDrawerProps {
  config: LayarHijauConfig;
  onUpdateConfig: (patch: Partial<LayarHijauConfig>, recordUndo?: boolean) => void;
  onResetChromaKey?: () => void;
  onPickImageFile: () => void;
  onPickMovieFile: () => void;
  onClose: () => void;
}

export const LayarHijauDrawer: React.FC<LayarHijauDrawerProps> = ({
  config,
  onUpdateConfig,
  onResetChromaKey,
  onPickImageFile,
  onPickMovieFile,
  onClose,
}) => {
  const handleSelectBgMode = (mode: HijauBgSourceMode) => {
    if (mode === 'image') {
      onUpdateConfig({ enabled: true, bgMode: 'image' }, true);
      onPickImageFile();
      return;
    }
    if (mode === 'movie') {
      onUpdateConfig({ enabled: true, bgMode: 'movie' }, true);
      onPickMovieFile();
      return;
    }
    if (mode === 'empty-green') {
      onUpdateConfig({ enabled: true, bgMode: 'empty-green' }, true);
      return;
    }
    const firstPreset = HIJAU_BACKDROP_PRESETS.find((p) => p.mode === mode);
    onUpdateConfig(
      {
        enabled: true,
        bgMode: mode,
        bgPresetId: firstPreset ? firstPreset.id : config.bgPresetId,
      },
      true
    );
  };

  const activeModePresets =
    config.bgMode === 'templat' || config.bgMode === 'sains' || config.bgMode === 'pro'
      ? HIJAU_BACKDROP_PRESETS.filter((p) => p.mode === config.bgMode)
      : [];

  return (
    <div className="space-y-2">
      {/* Row 1: Green Screen Master Toggle + Layer Source Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateConfig({ enabled: !config.enabled }, true)}
            className={`px-3 py-1.5 rounded-lg text-[13px] font-extrabold cursor-pointer border transition-all flex items-center gap-1.5 ${
              config.enabled
                ? 'bg-[#A7F3D0] text-[#064E3B] border-[#34D399] shadow-sm'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#EEF2F6]'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-xs ${
                config.enabled ? 'bg-[#065F46]' : 'bg-[#10B981]'
              }`}
            />
            <span>{config.enabled ? 'Skrin Hijau: AKTIF' : 'Aktifkan Skrin Hijau'}</span>
          </button>

          {(config.enabled || config.bgMediaUrl) && onResetChromaKey && (
            <button
              type="button"
              onClick={onResetChromaKey}
              className="px-2.5 py-1.5 rounded-lg text-[12px] font-bold cursor-pointer border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center gap-1 transition-colors"
              title="Padam & matikan Chroma Key"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Padam</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSelectBgMode('empty-green')}
            className={`px-2.5 py-1.5 rounded-lg text-[12px] font-bold cursor-pointer border transition-colors ${
              config.enabled && config.bgMode === 'empty-green'
                ? 'bg-[#D1FAE5] text-[#065F46] border-[#34D399]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#EEF2F6]'
            }`}
          >
            Latar Kosong Hijau
          </button>
        </div>

        {/* 5 Direct Layering Source Buttons: Templat, Sains, Pro, Image, Movie */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#64748B] mr-0.5 hidden sm:inline">
            Lapisan Latar:
          </span>
          {(
            [
              { id: 'templat', label: 'Templat', icon: LayoutTemplate },
              { id: 'sains', label: 'Sains', icon: Atom },
              { id: 'pro', label: 'Pro', icon: Sparkles },
              { id: 'image', label: 'Image', icon: ImageIcon },
              { id: 'movie', label: 'Movie', icon: Film },
            ] as const
          ).map((srcBtn) => {
            const Icon = srcBtn.icon;
            const isSelected = config.enabled && config.bgMode === srcBtn.id;
            return (
              <button
                key={srcBtn.id}
                type="button"
                onClick={() => handleSelectBgMode(srcBtn.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[12px] font-bold flex items-center gap-1 cursor-pointer border transition-colors ${
                  isSelected
                    ? 'bg-[#475569] text-white border-[#334155] ring-1 ring-[#94A3B8]'
                    : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#EEF2F6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{srcBtn.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white hover:bg-[#E2E8F0] text-[#475569] border border-[#CBD5E1] cursor-pointer ml-1"
            title="Tutup Panel Hijau"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Row 2: Preset Picker (when Templat/Sains/Pro selected) OR Active Media Info (Image/Movie) */}
      {activeModePresets.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {activeModePresets.map((preset) => {
            const isActive = config.bgPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdateConfig({ enabled: true, bgPresetId: preset.id }, true)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer border transition-all ${
                  isActive
                    ? 'bg-[#CBD5E1] text-[#0F172A] border-[#475569] ring-1 ring-[#475569]'
                    : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#EEF2F6]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: preset.accent }}
                />
                <span>{preset.label}</span>
                {isActive && <Check className="w-3 h-3 text-[#334155]" />}
              </button>
            );
          })}
        </div>
      )}

      {(config.bgMode === 'image' || config.bgMode === 'movie') && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[12px]">
          <span className="text-[#334155] truncate font-semibold">
            {config.bgMediaName
              ? `Latar ${config.bgMode === 'image' ? 'Image' : 'Movie'}: ${config.bgMediaName}`
              : `Tiada fail ${config.bgMode === 'image' ? 'imej' : 'video'} dipilih lagi.`}
          </span>
          <button
            type="button"
            onClick={config.bgMode === 'image' ? onPickImageFile : onPickMovieFile}
            className="px-2.5 py-1 rounded-md bg-[#475569] hover:bg-[#334155] text-white font-bold text-[11px] cursor-pointer shrink-0"
          >
            {config.bgMediaName ? 'Tukar Fail' : 'Pilih Fail'}
          </button>
        </div>
      )}

      {/* Row 3: Compact Glitch-Free Keying Precision Sliders */}
      <div className="grid grid-cols-3 gap-3 pt-0.5">
        <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-[#334155]">
          <div className="flex items-center justify-between">
            <span>Kepekaan Hijau</span>
            <span className="text-[#475569] font-mono">{config.sensitivity}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={95}
            value={config.sensitivity}
            onChange={(e) => onUpdateConfig({ enabled: true, sensitivity: Number(e.target.value) })}
            className="w-full h-1.5 accent-[#64748B] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-[#334155]">
          <div className="flex items-center justify-between">
            <span>Kehalusan Tepi</span>
            <span className="text-[#475569] font-mono">{config.smoothness}%</span>
          </div>
          <input
            type="range"
            min={4}
            max={55}
            value={config.smoothness}
            onChange={(e) => onUpdateConfig({ enabled: true, smoothness: Number(e.target.value) })}
            className="w-full h-1.5 accent-[#64748B] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-[#334155]">
          <div className="flex items-center justify-between">
            <span>Tapisan Pantulan</span>
            <span className="text-[#475569] font-mono">{config.spillSuppression}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={config.spillSuppression}
            onChange={(e) =>
              onUpdateConfig({ enabled: true, spillSuppression: Number(e.target.value) })
            }
            className="w-full h-1.5 accent-[#64748B] cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};
