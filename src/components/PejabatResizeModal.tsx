import React, { useEffect, useState } from 'react';
import { Star, Plus, Trash2, Minus, X } from 'lucide-react';
import {
  PEJABAT_TOOL_THEMES,
  PejabatToolThemeVariant,
} from '../utils/pejabatToolThemes';

export interface PejabatResizePreset {
  id: string;
  width: number;
  height: number;
}

export interface PejabatResizeModalProps {
  isOpen: boolean;
  currentWidth: number;
  currentHeight: number;
  targetDescription?: string;
  themeVariant?: PejabatToolThemeVariant;
  mode?: 'both' | 'size' | 'ratio';
  titleOverride?: string;
  onCancel: () => void;
  onApply: (nextWidth: number, nextHeight: number) => void;
}

const STORAGE_KEY = 'pejabat_resize_presets_v1';

const DEFAULT_PRESETS: PejabatResizePreset[] = [
  { id: 'preset-512', width: 512, height: 512 },
  { id: 'preset-1080', width: 1080, height: 1080 },
  { id: 'preset-1920', width: 1920, height: 1080 },
];

function loadSavedPresets(): PejabatResizePreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PRESETS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_PRESETS;
    return parsed.filter(
      (p): p is PejabatResizePreset =>
        p &&
        typeof p.id === 'string' &&
        typeof p.width === 'number' &&
        typeof p.height === 'number' &&
        p.width >= 16 &&
        p.height >= 16
    );
  } catch {
    return DEFAULT_PRESETS;
  }
}

function savePresets(presets: PejabatResizePreset[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // Abaikan jika storan tempatan penuh
  }
}

export const PejabatResizeModal: React.FC<PejabatResizeModalProps> = ({
  isOpen,
  currentWidth,
  currentHeight,
  targetDescription = 'Lapisan Kanvas Aktif',
  themeVariant = 'lukis',
  mode = 'both',
  titleOverride,
  onCancel,
  onApply,
}) => {
  const theme = PEJABAT_TOOL_THEMES[themeVariant];
  const safeBaseW = Math.max(16, Math.round(currentWidth || 512));
  const safeBaseH = Math.max(16, Math.round(currentHeight || 512));

  const [activeTab, setActiveTab] = useState<'size' | 'ratio'>(
    mode === 'ratio' ? 'ratio' : 'size'
  );
  const [widthInput, setWidthInput] = useState<number>(safeBaseW);
  const [heightInput, setHeightInput] = useState<number>(safeBaseH);
  const [keepAspectRatio, setKeepAspectRatio] = useState<boolean>(true);
  const [ratioPct, setRatioPct] = useState<number>(100);
  const [showDimensionsGuide, setShowDimensionsGuide] = useState<boolean>(true);
  const [presets, setPresets] = useState<PejabatResizePreset[]>(() =>
    loadSavedPresets()
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [presetFeedback, setPresetFeedback] = useState<string | null>(null);

  // Sync dimensions & active mode whenever modal opens with a new target
  useEffect(() => {
    if (!isOpen) return;
    const w = Math.max(16, Math.round(currentWidth || 512));
    const h = Math.max(16, Math.round(currentHeight || 512));
    setActiveTab(mode === 'ratio' ? 'ratio' : 'size');
    setWidthInput(w);
    setHeightInput(h);
    setRatioPct(100);
    setKeepAspectRatio(true);
    setSelectedPresetId(null);
    setPresetFeedback(null);
  }, [isOpen, currentWidth, currentHeight, mode]);

  if (!isOpen) return null;

  const aspect = safeBaseW / safeBaseH;

  const clampPx = (val: number) => Math.max(16, Math.min(8192, Math.round(val)));

  const handleWidthChange = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setWidthInput(0);
      return;
    }
    const clampedW = Math.max(1, Math.min(8192, parsed));
    setWidthInput(clampedW);
    if (keepAspectRatio && clampedW > 0) {
      setHeightInput(clampPx(clampedW / aspect));
    }
    setRatioPct(Math.max(10, Math.min(200, Math.round((clampedW / safeBaseW) * 100))));
  };

  const handleHeightChange = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setHeightInput(0);
      return;
    }
    const clampedH = Math.max(1, Math.min(8192, parsed));
    setHeightInput(clampedH);
    if (keepAspectRatio && clampedH > 0) {
      setWidthInput(clampPx(clampedH * aspect));
    }
    setRatioPct(Math.max(10, Math.min(200, Math.round((clampedH / safeBaseH) * 100))));
  };

  const handleRatioChange = (nextPct: number) => {
    const clampedPct = Math.max(10, Math.min(200, Math.round(nextPct)));
    setRatioPct(clampedPct);
    setWidthInput(clampPx((safeBaseW * clampedPct) / 100));
    setHeightInput(clampPx((safeBaseH * clampedPct) / 100));
  };

  const handleSavePreset = () => {
    const w = clampPx(widthInput || safeBaseW);
    const h = clampPx(heightInput || safeBaseH);
    const exists = presets.some((p) => p.width === w && p.height === h);
    if (exists) {
      setPresetFeedback(`Preset ${w} × ${h} sudah tersimpan.`);
      return;
    }
    const nextItem: PejabatResizePreset = {
      id: `preset-${Date.now()}`,
      width: w,
      height: h,
    };
    const nextList = [nextItem, ...presets].slice(0, 12);
    setPresets(nextList);
    savePresets(nextList);
    setSelectedPresetId(nextItem.id);
    setPresetFeedback(`Preset ${w} × ${h} disimpan.`);
  };

  const handleDeletePreset = (targetId?: string | null) => {
    const idToRemove = targetId || selectedPresetId;
    if (!idToRemove) {
      setPresetFeedback('Pilih satu preset dahulu untuk dipadamkan.');
      return;
    }
    const nextList = presets.filter((p) => p.id !== idToRemove);
    setPresets(nextList);
    savePresets(nextList);
    if (selectedPresetId === idToRemove) {
      setSelectedPresetId(null);
    }
    setPresetFeedback('Preset telah dipadamkan.');
  };

  const handleSelectPreset = (preset: PejabatResizePreset) => {
    setSelectedPresetId(preset.id);
    setWidthInput(preset.width);
    setHeightInput(preset.height);
    setRatioPct(
      Math.max(10, Math.min(200, Math.round((preset.width / safeBaseW) * 100)))
    );
    setPresetFeedback(null);
  };

  const effectiveTab: 'size' | 'ratio' = mode === 'both' ? activeTab : mode;
  const resolvedTitle =
    titleOverride ||
    (mode === 'size' ? 'Piksel' : mode === 'ratio' ? 'Resolusi' : 'Resize');

  const finalW =
    effectiveTab === 'ratio'
      ? clampPx((safeBaseW * ratioPct) / 100)
      : clampPx(widthInput || safeBaseW);
  const finalH =
    effectiveTab === 'ratio'
      ? clampPx((safeBaseH * ratioPct) / 100)
      : clampPx(heightInput || safeBaseH);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${resolvedTitle} — Ubah Saiz`}
      className={`fixed inset-0 z-[1200] ${theme.backdrop} flex items-center justify-center p-3 sm:p-4`}
      style={{ fontFamily: 'Arial, sans-serif' }}
    >
      <div className={`w-full max-w-md ${theme.shell} overflow-hidden flex flex-col`}>
        {/* Modal Header */}
        <div className={`${theme.header} px-4 py-2.5 flex items-center justify-between gap-2`}>
          <div className="min-w-0">
            <h2 className={`text-base font-bold ${theme.title}`}>{resolvedTitle}</h2>
            <p className={`text-[11px] ${theme.subtitle} truncate`}>
              Sasaran: {targetDescription} ({safeBaseW} × {safeBaseH} px)
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={`Tutup ${resolvedTitle}`}
            className={`w-8 h-8 ${theme.closeBtn} flex items-center justify-center cursor-pointer shrink-0 transition-colors`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two Top Tabs: SIZE & RATIO (only when mode === 'both') */}
        {mode === 'both' && (
          <div className={`grid grid-cols-2 ${theme.tabContainer}`}>
            <button
              type="button"
              onClick={() => setActiveTab('size')}
              className={`min-h-[44px] py-2.5 text-sm font-bold tracking-wide transition-colors cursor-pointer border-b-[3px] ${
                effectiveTab === 'size' ? theme.tabActive : theme.tabInactive
              }`}
            >
              SIZE
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ratio')}
              className={`min-h-[44px] py-2.5 text-sm font-bold tracking-wide transition-colors cursor-pointer border-b-[3px] ${
                effectiveTab === 'ratio' ? theme.tabActive : theme.tabInactive
              }`}
            >
              RATIO
            </button>
          </div>
        )}

        {/* Tab Body */}
        <div className="p-4 space-y-4">
          {effectiveTab === 'size' ? (
            <>
              {/* Width & Height Numeric Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className={`text-xs font-bold ${theme.labelText}`}>
                    Width (px)
                  </span>
                  <input
                    type="number"
                    min={16}
                    max={8192}
                    value={widthInput || ''}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className={`w-full min-h-[42px] px-3 py-2 ${theme.input} text-sm font-bold tabular-nums`}
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className={`text-xs font-bold ${theme.labelText}`}>
                    Height (px)
                  </span>
                  <input
                    type="number"
                    min={16}
                    max={8192}
                    value={heightInput || ''}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    className={`w-full min-h-[42px] px-3 py-2 ${theme.input} text-sm font-bold tabular-nums`}
                  />
                </label>
              </div>

              {/* Keep Aspect Ratio Checkbox */}
              <label
                className={`flex items-center gap-2.5 text-sm font-bold ${theme.labelText} cursor-pointer select-none`}
              >
                <input
                  type="checkbox"
                  checked={keepAspectRatio}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setKeepAspectRatio(checked);
                    if (checked && widthInput > 0) {
                      setHeightInput(clampPx(widthInput / aspect));
                    }
                  }}
                  className={`w-4 h-4 ${theme.checkbox} cursor-pointer`}
                />
                <span>Keep Aspect Ratio</span>
              </label>

              {/* Saved Favorite Presets Section */}
              <div className={`${theme.cardSurface} p-3 space-y-2.5`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${theme.labelText}`}>
                    Preset Dimensi Kegemaran
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSavePreset}
                      title="Simpan dimensi semasa sebagai preset kegemaran"
                      className={`min-h-[32px] px-2.5 py-1 ${theme.primaryBtn} text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePreset(selectedPresetId)}
                      title="Padam preset yang dipilih"
                      className={`min-h-[32px] px-2.5 py-1 ${theme.secondaryBtn} text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {presets.length === 0 ? (
                  <p className={`text-xs ${theme.mutedText}`}>
                    Tiada preset disimpan. Tekan ★+ untuk simpan dimensi semasa.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {presets.map((preset) => {
                      const isSelected =
                        selectedPresetId === preset.id ||
                        (widthInput === preset.width && heightInput === preset.height);
                      return (
                        <div
                          key={preset.id}
                          className={`inline-flex items-center overflow-hidden ${
                            isSelected ? theme.toolActiveBtn : theme.toolInactiveBtn
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectPreset(preset)}
                            className="px-2.5 py-1.5 text-xs font-bold tabular-nums cursor-pointer"
                          >
                            {preset.width} × {preset.height}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePreset(preset.id)}
                            aria-label={`Padam preset ${preset.width} × ${preset.height}`}
                            className={`px-1.5 py-1.5 border-l cursor-pointer ${
                              isSelected
                                ? 'border-current/25 hover:bg-black/15'
                                : 'border-current/20 hover:bg-black/10'
                            }`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {presetFeedback && (
                  <p className={`text-[11px] font-bold ${theme.accentText}`}>
                    {presetFeedback}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              {/* RATIO Tab: Live Centered Readout */}
              <div className={`${theme.cardSurface} py-4 px-3 text-center`}>
                <div className={`text-lg sm:text-xl font-bold ${theme.title} tabular-nums`}>
                  {ratioPct}%
                  {showDimensionsGuide ? ` - ${finalW} × ${finalH}` : ''}
                </div>
                {showDimensionsGuide && (
                  <div className={`text-[11px] ${theme.mutedText} mt-1 tabular-nums`}>
                    Asal: {safeBaseW} × {safeBaseH} px
                  </div>
                )}
              </div>

              {/* Minus (-), Range Slider (10% - 200%), Plus (+) */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleRatioChange(ratioPct - 5)}
                  aria-label="Kurangkan peratus skala"
                  className={`w-10 h-10 ${theme.secondaryBtn} flex items-center justify-center font-bold cursor-pointer shrink-0 transition-colors`}
                >
                  <Minus className="w-4 h-4" />
                </button>

                <input
                  type="range"
                  min={10}
                  max={200}
                  step={1}
                  value={ratioPct}
                  onChange={(e) => handleRatioChange(Number(e.target.value))}
                  className={`flex-1 ${theme.slider} cursor-pointer h-2`}
                />

                <button
                  type="button"
                  onClick={() => handleRatioChange(ratioPct + 5)}
                  aria-label="Tambahkan peratus skala"
                  className={`w-10 h-10 ${theme.secondaryBtn} flex items-center justify-center font-bold cursor-pointer shrink-0 transition-colors`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Percentage Buttons */}
              <div className="grid grid-cols-5 gap-1.5">
                {[25, 50, 100, 150, 200].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handleRatioChange(pct)}
                    className={`min-h-[34px] text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                      ratioPct === pct ? theme.toolActiveBtn : theme.toolInactiveBtn
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              {/* Width × Height Guide Checkbox */}
              <label
                className={`flex items-center gap-2.5 text-sm font-bold ${theme.labelText} cursor-pointer select-none`}
              >
                <input
                  type="checkbox"
                  checked={showDimensionsGuide}
                  onChange={(e) => setShowDimensionsGuide(e.target.checked)}
                  className={`w-4 h-4 ${theme.checkbox} cursor-pointer`}
                />
                <span>Width × Height</span>
              </label>
            </>
          )}
        </div>

        {/* Footer Buttons: CANCEL & APPLY */}
        <div className={`${theme.footerBar} px-4 py-3 flex items-center justify-end gap-2.5`}>
          <button
            type="button"
            onClick={onCancel}
            className={`min-h-[42px] px-5 py-2 ${theme.secondaryBtn} text-xs sm:text-sm font-bold tracking-wide cursor-pointer transition-colors`}
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={() => onApply(finalW, finalH)}
            className={`min-h-[42px] px-6 py-2 ${theme.primaryBtn} text-xs sm:text-sm font-bold tracking-wide cursor-pointer transition-colors`}
          >
            APPLY
          </button>
        </div>
      </div>
    </div>
  );
};
