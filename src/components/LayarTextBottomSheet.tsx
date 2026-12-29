import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  LayoutTemplate,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  Wand2,
} from 'lucide-react';
import {
  TEXTART_CATEGORIES,
  TEXTART_PRESETS,
  TextArtCategoryId,
  TextArtSvg,
} from './TextArtStudio';
import {
  DEFAULT_TEXT_ANIMATION,
  DEFAULT_TEXT_STYLE,
  LayarTextAlign,
  LayarTextAnimationConfig,
  LayarTextAnimInType,
  LayarTextAnimLoopType,
  LayarTextAnimOutType,
  LayarTextStyleConfig,
  TEXT_ANIM_IN_PRESETS,
  TEXT_ANIM_LOOP_PRESETS,
  TEXT_ANIM_OUT_PRESETS,
  TEXT_FONTS,
  TEXT_TEMPLATES,
} from '../utils/layarTextEngine';

type TextSheetTab = 'templat' | 'fon' | 'gaya' | 'kesan' | 'animasi';
type AnimSubTab = 'in' | 'out' | 'loop';

const SWATCH_COLORS = [
  '#FFFFFF',
  '#0F172A',
  '#7C3AED',
  '#A855F7',
  '#FACC15',
  '#F97316',
  '#EF4444',
  '#EC4899',
  '#22C55E',
  '#06B6D4',
  '#2563EB',
  '#EDE9FE',
];

export interface LayarTextBottomSheetProps {
  selectedLayerId: string | null;
  textValue: string;
  presetId: string; // 'plain' or TextArt preset id e.g. 'r1c1'
  styleConfig: LayarTextStyleConfig;
  animationConfig: LayarTextAnimationConfig;
  onChangeText: (nextText: string) => void;
  onChangeStyle: (nextStyle: LayarTextStyleConfig) => void;
  onSelectPlainTemplate: (
    nextStyle: LayarTextStyleConfig,
    nextAnim?: Partial<LayarTextAnimationConfig>,
    suggestedText?: string
  ) => void;
  onSelectTextArtPreset: (presetId: string, svgDataUrl?: string) => void;
  onChangeAnimation: (nextAnim: LayarTextAnimationConfig, previewPhase?: AnimSubTab) => void;
  onAddNewText: () => void;
  onDeleteSelected: () => void;
  onDone: () => void;
}

export const LayarTextBottomSheet: React.FC<LayarTextBottomSheetProps> = ({
  selectedLayerId,
  textValue,
  presetId,
  styleConfig,
  animationConfig,
  onChangeText,
  onChangeStyle,
  onSelectPlainTemplate,
  onSelectTextArtPreset,
  onChangeAnimation,
  onAddNewText,
  onDeleteSelected,
  onDone,
}) => {
  const [activeTab, setActiveTab] = useState<TextSheetTab>('templat');
  const [animSubTab, setAnimSubTab] = useState<AnimSubTab>('in');
  const [effectCategory, setEffectCategory] = useState<TextArtCategoryId>('all');
  const [pendingPresetToSerialize, setPendingPresetToSerialize] = useState<{
    id: string;
    nonce: number;
  } | null>(null);
  const serializerRef = useRef<HTMLDivElement | null>(null);

  const safeStyle = useMemo<LayarTextStyleConfig>(
    () => ({ ...DEFAULT_TEXT_STYLE, ...styleConfig }),
    [styleConfig]
  );
  const safeAnim = useMemo<LayarTextAnimationConfig>(
    () => ({
      in: { ...DEFAULT_TEXT_ANIMATION.in, ...(animationConfig?.in || {}) },
      out: { ...DEFAULT_TEXT_ANIMATION.out, ...(animationConfig?.out || {}) },
      loop: { ...DEFAULT_TEXT_ANIMATION.loop, ...(animationConfig?.loop || {}) },
    }),
    [animationConfig]
  );

  const isTextArt = Boolean(presetId && presetId !== 'plain');

  const filteredPresets = useMemo(() => {
    if (effectCategory === 'all') return TEXTART_PRESETS;
    return TEXTART_PRESETS.filter((p) => p.categories.includes(effectCategory));
  }, [effectCategory]);

  // Serialize selected TextArt SVG from hidden container into crisp data URL
  const serializeCurrentSvg = (): string | undefined => {
    const svgEl = serializerRef.current?.querySelector('svg');
    if (!svgEl) return undefined;
    try {
      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      if (!clone.getAttribute('width')) clone.setAttribute('width', '640');
      if (!clone.getAttribute('height')) clone.setAttribute('height', '240');
      const xml = new XMLSerializer().serializeToString(clone);
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    } catch {
      return undefined;
    }
  };

  useEffect(() => {
    if (!pendingPresetToSerialize) return;
    const raf = window.requestAnimationFrame(() => {
      const url = serializeCurrentSvg();
      if (url) {
        onSelectTextArtPreset(pendingPresetToSerialize.id, url);
      }
      setPendingPresetToSerialize(null);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pendingPresetToSerialize, onSelectTextArtPreset]);

  // Re-serialize active TextArt SVG whenever textValue or style opacity/colors change while in TextArt mode
  const prevTextRef = useRef(textValue);
  useEffect(() => {
    if (!isTextArt || !selectedLayerId) {
      prevTextRef.current = textValue;
      return;
    }
    if (prevTextRef.current === textValue) return;
    prevTextRef.current = textValue;
    const raf = window.requestAnimationFrame(() => {
      const url = serializeCurrentSvg();
      if (url) onSelectTextArtPreset(presetId, url);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isTextArt, selectedLayerId, textValue, presetId, onSelectTextArtPreset]);

  const updateStyle = (patch: Partial<LayarTextStyleConfig>) => {
    onChangeStyle({ ...safeStyle, ...patch });
  };

  const tabs: Array<{ id: TextSheetTab; label: string; icon: React.ReactNode }> = [
    { id: 'templat', label: 'Templat', icon: <LayoutTemplate className="w-3.5 h-3.5" /> },
    { id: 'fon', label: 'Fon', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'gaya', label: 'Gaya', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'kesan', label: 'Kesan', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'animasi', label: 'Animasi', icon: <Wand2 className="w-3.5 h-3.5" /> },
  ];

  const handlePickTextArt = (nextId: string) => {
    setPendingPresetToSerialize({ id: nextId, nonce: Date.now() });
    // Trigger immediate switch; raf effect will attach exact serialized SVG URL
    onSelectTextArtPreset(nextId);
  };

  const handlePickAnimIn = (type: LayarTextAnimInType) => {
    onChangeAnimation(
      { ...safeAnim, in: { ...safeAnim.in, type } },
      'in'
    );
  };

  const handlePickAnimOut = (type: LayarTextAnimOutType) => {
    onChangeAnimation(
      { ...safeAnim, out: { ...safeAnim.out, type } },
      'out'
    );
  };

  const handlePickAnimLoop = (type: LayarTextAnimLoopType) => {
    onChangeAnimation(
      { ...safeAnim, loop: { ...safeAnim.loop, type } },
      'loop'
    );
  };

  const activeDurationValue =
    animSubTab === 'in'
      ? safeAnim.in.duration
      : animSubTab === 'out'
      ? safeAnim.out.duration
      : safeAnim.loop.speed;

  const serializerPresetId = pendingPresetToSerialize?.id || (isTextArt ? presetId : 'r1c1');

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-10px_32px_rgba(15,23,42,0.14)] flex flex-col select-none"
      style={{ height: '43vh', minHeight: '268px', maxHeight: '420px' }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Offscreen live TextArt SVG serializer */}
      <div
        ref={serializerRef}
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-[640px] h-[240px] pointer-events-none opacity-0 overflow-hidden"
      >
        <TextArtSvg
          presetId={serializerPresetId}
          text={textValue || 'Teks Anda'}
          opacityPct={Math.round((1 - (safeStyle.opacity ?? 1)) * 100)}
        />
      </div>

      {/* Header Row: Live Input + Tambah Teks + Delete + Selesai */}
      <div className="shrink-0 px-3 pt-2.5 pb-2 border-b border-slate-100 flex items-center gap-1.5">
        <input
          type="text"
          value={textValue}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Taip teks anda di sini..."
          className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/15"
        />
        <button
          type="button"
          onClick={onAddNewText}
          title="Tambah lapisan teks baharu"
          className="px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-[#7c3aed] border border-violet-200 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tambah</span>
        </button>
        {selectedLayerId && (
          <button
            type="button"
            onClick={onDeleteSelected}
            title="Padam lapisan teks ini"
            aria-label="Padam lapisan teks"
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 shrink-0 cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={onDone}
          title="Selesai & tutup panel teks"
          className="px-3 py-1.5 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer shadow-xs transition-colors"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Selesai</span>
        </button>
      </div>

      {/* Scrollable Horizontal Tab Bar */}
      <div className="shrink-0 px-2.5 py-1.5 border-b border-slate-100 flex items-center gap-1 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-[#7c3aed] text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-800 border border-slate-200/70'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5">
        {/* 1. TEMPLAT */}
        {activeTab === 'templat' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TEXT_TEMPLATES.map((tpl) => {
              const s = { ...DEFAULT_TEXT_STYLE, ...tpl.style };
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() =>
                    onSelectPlainTemplate(
                      s,
                      tpl.animation,
                      !textValue.trim() || textValue === 'Teks Anda' ? tpl.sampleText : undefined
                    )
                  }
                  className="rounded-xl border border-slate-200 hover:border-[#7c3aed] bg-slate-900/90 p-2 h-[66px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all overflow-hidden group relative"
                >
                  <span
                    className="truncate max-w-full px-1.5 py-0.5 leading-tight text-center"
                    style={{
                      fontFamily: s.fontFamily,
                      fontWeight: s.fontWeight,
                      fontStyle: s.fontStyle,
                      fontSize: '13px',
                      color: s.color,
                      backgroundColor: s.bgEnabled ? s.bgColor : 'transparent',
                      borderRadius: s.bgEnabled ? '6px' : undefined,
                      textShadow: s.shadowEnabled ? `0 1px 4px ${s.shadowColor}` : undefined,
                      WebkitTextStroke:
                        s.strokeEnabled && s.strokeWidth > 0
                          ? `0.6px ${s.strokeColor}`
                          : undefined,
                    }}
                  >
                    {tpl.sampleText}
                  </span>
                  <span className="text-[9px] font-bold text-slate-300 group-hover:text-violet-200 truncate">
                    {tpl.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 2. FON */}
        {activeTab === 'fon' && (
          <div className="space-y-2">
            {isTextArt && (
              <p className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                Memilih fon akan menukar lapisan ini kepada mod teks boleh ubah suai penuh.
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TEXT_FONTS.map((f) => {
                const isSelected = !isTextArt && safeStyle.fontFamily === f.fontFamily && safeStyle.fontStyle === (f.fontStyle || 'normal');
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      const nextStyle: LayarTextStyleConfig = {
                        ...safeStyle,
                        fontFamily: f.fontFamily,
                        fontWeight: f.fontWeight,
                        fontStyle: f.fontStyle || 'normal',
                      };
                      onSelectPlainTemplate(nextStyle);
                    }}
                    className={`rounded-xl px-2.5 py-2 border text-left flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#7c3aed] bg-violet-50 ring-1 ring-[#7c3aed]/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="text-lg text-slate-800 leading-none"
                      style={{
                        fontFamily: f.fontFamily,
                        fontWeight: f.fontWeight,
                        fontStyle: f.fontStyle || 'normal',
                      }}
                    >
                      {f.sample}
                    </span>
                    <span className="text-[10px] font-bold text-slate-600 truncate max-w-full">
                      {f.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. GAYA */}
        {activeTab === 'gaya' && (
          <div className="space-y-3 text-xs">
            {/* Color */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">Warna Teks</span>
                <input
                  type="color"
                  value={safeStyle.color}
                  onChange={(e) => {
                    updateStyle({ color: e.target.value });
                    if (isTextArt) onSelectPlainTemplate({ ...safeStyle, color: e.target.value });
                  }}
                  className="w-6 h-5 rounded border border-slate-300 cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                {SWATCH_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      const next = { ...safeStyle, color: hex };
                      if (isTextArt) onSelectPlainTemplate(next);
                      else updateStyle({ color: hex });
                    }}
                    style={{ backgroundColor: hex }}
                    className={`w-6 h-6 rounded-full border shrink-0 cursor-pointer transition-transform ${
                      safeStyle.color.toUpperCase() === hex.toUpperCase()
                        ? 'border-[#7c3aed] ring-2 ring-[#7c3aed]/40 scale-110'
                        : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Alignment + Font Size + Opacity */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-700">Jajaran</span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'left', icon: <AlignLeft className="w-3.5 h-3.5" /> },
                      { id: 'center', icon: <AlignCenter className="w-3.5 h-3.5" /> },
                      { id: 'right', icon: <AlignRight className="w-3.5 h-3.5" /> },
                    ] as Array<{ id: LayarTextAlign; icon: React.ReactNode }>
                  ).map((al) => (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => updateStyle({ align: al.id })}
                      className={`flex-1 py-1.5 rounded-lg border flex items-center justify-center cursor-pointer ${
                        safeStyle.align === al.id
                          ? 'bg-[#7c3aed] text-white border-[#7c3aed]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {al.icon}
                    </button>
                  ))}
                </div>
              </div>

              <label className="space-y-1 block">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                  <span>Saiz Fon</span>
                  <span className="text-[#7c3aed] tabular-nums">{Math.round(safeStyle.fontSize)}px</span>
                </div>
                <input
                  type="range"
                  min={24}
                  max={110}
                  step={1}
                  value={safeStyle.fontSize}
                  onChange={(e) => updateStyle({ fontSize: Number(e.target.value) })}
                  className="w-full accent-[#7c3aed]"
                />
              </label>

              <label className="space-y-1 block">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                  <span>Kelegapan</span>
                  <span className="text-[#7c3aed] tabular-nums">{Math.round(safeStyle.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={safeStyle.opacity}
                  onChange={(e) => updateStyle({ opacity: Number(e.target.value) })}
                  className="w-full accent-[#7c3aed]"
                />
              </label>
            </div>

            {/* Stroke (Garis Luar) */}
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safeStyle.strokeEnabled}
                    onChange={(e) => updateStyle({ strokeEnabled: e.target.checked })}
                    className="accent-[#7c3aed]"
                  />
                  <span>Garis Luar (Stroke)</span>
                </label>
                {safeStyle.strokeEnabled && (
                  <input
                    type="color"
                    value={safeStyle.strokeColor}
                    onChange={(e) => updateStyle({ strokeColor: e.target.value })}
                    className="w-6 h-5 rounded border border-slate-300 cursor-pointer"
                  />
                )}
              </div>
              {safeStyle.strokeEnabled && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-slate-500 w-10">Tebal</span>
                  <input
                    type="range"
                    min={1}
                    max={18}
                    step={0.5}
                    value={safeStyle.strokeWidth}
                    onChange={(e) => updateStyle({ strokeWidth: Number(e.target.value) })}
                    className="flex-1 accent-[#7c3aed]"
                  />
                  <span className="text-[10px] font-bold text-slate-700 w-8 text-right tabular-nums">
                    {safeStyle.strokeWidth}px
                  </span>
                </div>
              )}
            </div>

            {/* Shadow & Background */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={safeStyle.shadowEnabled}
                    onChange={(e) => updateStyle({ shadowEnabled: e.target.checked })}
                    className="accent-[#7c3aed]"
                  />
                  <span>Bayang (Shadow)</span>
                </label>
                {safeStyle.shadowEnabled && (
                  <input
                    type="color"
                    value={safeStyle.shadowColor.startsWith('#') ? safeStyle.shadowColor : '#0F172A'}
                    onChange={(e) => updateStyle({ shadowColor: e.target.value })}
                    className="w-6 h-5 rounded border border-slate-300 cursor-pointer"
                  />
                )}
              </div>

              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={safeStyle.bgEnabled}
                      onChange={(e) => updateStyle({ bgEnabled: e.target.checked })}
                      className="accent-[#7c3aed]"
                    />
                    <span>Kotak Latar</span>
                  </label>
                  {safeStyle.bgEnabled && (
                    <input
                      type="color"
                      value={safeStyle.bgColor}
                      onChange={(e) => updateStyle({ bgColor: e.target.value })}
                      className="w-6 h-5 rounded border border-slate-300 cursor-pointer"
                    />
                  )}
                </div>
                {safeStyle.bgEnabled && (
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-slate-500">Legap</span>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={safeStyle.bgOpacity}
                      onChange={(e) => updateStyle({ bgOpacity: Number(e.target.value) })}
                      className="flex-1 accent-[#7c3aed]"
                    />
                    <span className="text-[10px] font-bold text-slate-700 tabular-nums">
                      {Math.round(safeStyle.bgOpacity * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. KESAN (All 30 TextArt Presets in compact 3-col grid) */}
        {activeTab === 'kesan' && (
          <div className="space-y-2">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
              {TEXTART_CATEGORIES.map((cat) => {
                const active = effectCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setEffectCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-violet-100 text-[#7c3aed] border border-violet-300'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Compact 3-Column Scrollable Grid */}
            <div className="grid grid-cols-3 gap-2">
              {filteredPresets.map((preset) => {
                const selected = presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePickTextArt(preset.id)}
                    title={preset.label}
                    className={`rounded-xl border p-1.5 h-[62px] flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${
                      selected
                        ? 'border-[#7c3aed] bg-violet-50 ring-2 ring-[#7c3aed]/25'
                        : 'border-slate-200 bg-slate-50 hover:border-violet-300 hover:bg-white'
                    }`}
                  >
                    <div className="w-full h-[46px] flex items-center justify-center pointer-events-none">
                      <TextArtSvg
                        presetId={preset.id}
                        text={(textValue || 'Gaya').slice(0, 10)}
                        className="w-full h-full"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. ANIMASI (Dedicated Text-Only Animation Controls) */}
        {activeTab === 'animasi' && (
          <div className="space-y-2.5">
            {/* Sub-Tabs: Masuk / Keluar / Gelung */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg">
                {(
                  [
                    { id: 'in', label: 'Masuk (In)' },
                    { id: 'out', label: 'Keluar (Out)' },
                    { id: 'loop', label: 'Gelung (Loop)' },
                  ] as Array<{ id: AnimSubTab; label: string }>
                ).map((sub) => {
                  const active = animSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setAnimSubTab(sub.id)}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                        active
                          ? 'bg-white text-[#7c3aed] shadow-xs'
                          : 'text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
              <span className="text-[10px] font-bold text-[#7c3aed] tabular-nums shrink-0">
                {animSubTab === 'loop'
                  ? `Kelajuan ${activeDurationValue.toFixed(1)}x`
                  : `${activeDurationValue.toFixed(1)}s`}
              </span>
            </div>

            {/* Duration / Speed Slider */}
            <div className="flex items-center gap-2 px-1">
              <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                {animSubTab === 'loop' ? 'Kelajuan' : 'Durasi'}
              </span>
              <input
                type="range"
                min={animSubTab === 'loop' ? 0.3 : 0.2}
                max={animSubTab === 'loop' ? 2.5 : 3.0}
                step={0.1}
                value={activeDurationValue}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (animSubTab === 'in') {
                    onChangeAnimation({ ...safeAnim, in: { ...safeAnim.in, duration: val } }, 'in');
                  } else if (animSubTab === 'out') {
                    onChangeAnimation({ ...safeAnim, out: { ...safeAnim.out, duration: val } }, 'out');
                  } else {
                    onChangeAnimation({ ...safeAnim, loop: { ...safeAnim.loop, speed: val } }, 'loop');
                  }
                }}
                className="flex-1 accent-[#7c3aed]"
              />
            </div>

            {/* Animation Preset Chips */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              {animSubTab === 'in' &&
                TEXT_ANIM_IN_PRESETS.map((p) => {
                  const active = safeAnim.in.type === p.type;
                  return (
                    <button
                      key={p.type}
                      type="button"
                      onClick={() => handlePickAnimIn(p.type)}
                      className={`px-2 py-2 rounded-lg border text-[10px] font-bold leading-tight text-center cursor-pointer transition-all ${
                        active
                          ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-violet-300 hover:bg-violet-50/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}

              {animSubTab === 'out' &&
                TEXT_ANIM_OUT_PRESETS.map((p) => {
                  const active = safeAnim.out.type === p.type;
                  return (
                    <button
                      key={p.type}
                      type="button"
                      onClick={() => handlePickAnimOut(p.type)}
                      className={`px-2 py-2 rounded-lg border text-[10px] font-bold leading-tight text-center cursor-pointer transition-all ${
                        active
                          ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-violet-300 hover:bg-violet-50/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}

              {animSubTab === 'loop' &&
                TEXT_ANIM_LOOP_PRESETS.map((p) => {
                  const active = safeAnim.loop.type === p.type;
                  return (
                    <button
                      key={p.type}
                      type="button"
                      onClick={() => handlePickAnimLoop(p.type)}
                      className={`px-2 py-2 rounded-lg border text-[10px] font-bold leading-tight text-center cursor-pointer transition-all ${
                        active
                          ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-violet-300 hover:bg-violet-50/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
