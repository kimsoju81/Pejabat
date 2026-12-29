import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ChevronRight,
  Lock,
  Move,
  Palette,
  RotateCw,
  Shapes,
  Type,
  Unlock,
  X,
} from 'lucide-react';
import { BentangVisualElement } from '../types/pejabat';

interface BentangFormatBentukPanelProps {
  element: BentangVisualElement | null;
  slideWidthPx: number;
  slideHeightPx: number;
  onUpdate: (patch: Partial<BentangVisualElement>) => void;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#FA5500',
  '#040D54',
  '#234BFA',
  '#0F6B33',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0EA5E9',
  '#FFFFFF',
  '#F8FAFC',
  '#334155',
  '#000000',
  'transparent',
];

export const BentangFormatBentukPanel: React.FC<BentangFormatBentukPanelProps> = ({
  element,
  slideWidthPx,
  slideHeightPx,
  onUpdate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'shape' | 'text'>('shape');
  const [openKedudukan, setOpenKedudukan] = useState<boolean>(false);
  const [openKotakTeks, setOpenKotakTeks] = useState<boolean>(false);

  if (!element || typeof document === 'undefined') return null;

  const isLockedAspect = Boolean(element.lockAspectRatio);
  const widthPx = Math.max(10, Math.round((element.wPct / 100) * slideWidthPx));
  const heightPx = Math.max(10, Math.round((element.hPct / 100) * slideHeightPx));
  const baseScalePct = Math.max(10, 100 + (element.scaleDeltaPct ?? 0));
  const transparencyPct = Math.round((1 - (element.opacity ?? 1)) * 100);

  const handleWidthPxChange = (nextWpx: number) => {
    const safeW = Math.max(12, Math.min(slideWidthPx * 1.5, nextWpx));
    const nextWPct = Number(((safeW / slideWidthPx) * 100).toFixed(2));
    if (isLockedAspect && widthPx > 0) {
      const ratio = safeW / widthPx;
      const nextHpx = Math.max(12, heightPx * ratio);
      const nextHPct = Number(((nextHpx / slideHeightPx) * 100).toFixed(2));
      onUpdate({ wPct: nextWPct, hPct: nextHPct });
    } else {
      onUpdate({ wPct: nextWPct });
    }
  };

  const handleHeightPxChange = (nextHpx: number) => {
    const safeH = Math.max(12, Math.min(slideHeightPx * 1.5, nextHpx));
    const nextHPct = Number(((safeH / slideHeightPx) * 100).toFixed(2));
    if (isLockedAspect && heightPx > 0) {
      const ratio = safeH / heightPx;
      const nextWpx = Math.max(12, widthPx * ratio);
      const nextWPct = Number(((nextWpx / slideWidthPx) * 100).toFixed(2));
      onUpdate({ hPct: nextHPct, wPct: nextWPct });
    } else {
      onUpdate({ hPct: nextHPct });
    }
  };

  const handleScaleChange = (targetScalePct: number, axis: 'w' | 'h' | 'both') => {
    const clamped = Math.max(20, Math.min(300, targetScalePct));
    const factor = clamped / baseScalePct;
    const nextWPct = Number(Math.max(4, Math.min(120, element.wPct * factor)).toFixed(2));
    const nextHPct = Number(Math.max(4, Math.min(120, element.hPct * factor)).toFixed(2));
    if (axis === 'both' || isLockedAspect) {
      onUpdate({
        wPct: nextWPct,
        hPct: nextHPct,
        scaleDeltaPct: Math.round(clamped - 100),
      });
    } else if (axis === 'w') {
      onUpdate({ wPct: nextWPct });
    } else {
      onUpdate({ hPct: nextHPct });
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[270] bg-[#040D54]/35 backdrop-blur-[2px] flex items-end sm:items-center justify-end p-0 sm:p-4 select-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Format Bentuk"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="w-full sm:w-[390px] max-h-[88vh] bg-white border-2 border-[#FA5500] rounded-t-[24px] sm:rounded-[24px] shadow-[0_24px_60px_rgba(4,13,84,0.28)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#040D54] via-[#1E3A8A] to-[#FA5500] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Shapes className="w-4 h-4 shrink-0 text-orange-200" />
            <div className="min-w-0">
              <div className="text-sm font-extrabold truncate">Format Bentuk</div>
              <div className="text-[10px] text-orange-100 truncate">
                {element.name || 'Elemen Bentuk'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Format Bentuk"
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Utama: Pilihan Bentuk | Pilihan Teks */}
        <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#FFF7ED] border-b border-orange-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('shape')}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'shape'
                ? 'bg-[#FA5500] text-white shadow-sm'
                : 'bg-white text-[#040D54] border border-orange-200 hover:bg-orange-50'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Pilihan Bentuk</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'text'
                ? 'bg-[#FA5500] text-white shadow-sm'
                : 'bg-white text-[#040D54] border border-orange-200 hover:bg-orange-50'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Pilihan Teks</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs text-[#040D54]">
          {activeTab === 'shape' ? (
            <>
              {/* Bahagian: Saiz & Putaran */}
              <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#C93F00]">
                    Saiz & Putaran
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdate({ lockAspectRatio: !isLockedAspect })}
                    className={`min-h-[28px] px-2.5 py-1 rounded-lg border text-[11px] font-extrabold flex items-center gap-1 cursor-pointer ${
                      isLockedAspect
                        ? 'bg-[#040D54] text-white border-[#040D54]'
                        : 'bg-white text-[#040D54] border-orange-200'
                    }`}
                  >
                    {isLockedAspect ? (
                      <Lock className="w-3 h-3" />
                    ) : (
                      <Unlock className="w-3 h-3" />
                    )}
                    <span>Kunci Nisbah Aspek</span>
                  </button>
                </div>

                {/* Tinggi & Lebar (px) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Tinggi (px)
                    </span>
                    <input
                      type="number"
                      min={12}
                      max={1500}
                      value={heightPx}
                      onChange={(e) => handleHeightPxChange(Number(e.target.value) || heightPx)}
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold text-[#040D54]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Lebar (px)
                    </span>
                    <input
                      type="number"
                      min={12}
                      max={2000}
                      value={widthPx}
                      onChange={(e) => handleWidthPxChange(Number(e.target.value) || widthPx)}
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold text-[#040D54]"
                    />
                  </label>
                </div>

                {/* Putaran (°) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                      <RotateCw className="w-3 h-3 text-[#FA5500]" />
                      Putaran (Darjah)
                    </span>
                    <span className="font-mono font-extrabold text-[#C93F00]">
                      {Math.round(element.rotation ?? 0)}°
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={Math.round(element.rotation ?? 0)}
                      onChange={(e) => onUpdate({ rotation: Number(e.target.value) })}
                      className="flex-1 accent-[#FA5500]"
                    />
                    <input
                      type="number"
                      min={-360}
                      max={360}
                      value={Math.round(element.rotation ?? 0)}
                      onChange={(e) => onUpdate({ rotation: Number(e.target.value) || 0 })}
                      className="w-16 min-h-[32px] px-2 rounded-lg bg-white border border-orange-200 font-bold text-center"
                    />
                  </div>
                </div>

                {/* Skala Tinggi (%) & Skala Lebar (%) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Skala Tinggi (%)
                    </span>
                    <input
                      type="number"
                      min={20}
                      max={300}
                      step={5}
                      value={baseScalePct}
                      onChange={(e) =>
                        handleScaleChange(Number(e.target.value) || 100, 'h')
                      }
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold text-[#040D54]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Skala Lebar (%)
                    </span>
                    <input
                      type="number"
                      min={20}
                      max={300}
                      step={5}
                      value={baseScalePct}
                      onChange={(e) =>
                        handleScaleChange(Number(e.target.value) || 100, 'w')
                      }
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold text-[#040D54]"
                    />
                  </label>
                </div>
              </div>

              {/* Warna Isian & Garis Luar */}
              <div className="rounded-2xl border border-orange-200 bg-white p-3 space-y-3">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-[#C93F00]">
                  Isian & Garis Luar
                </span>

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold text-slate-600">
                    Warna Isian
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PRESET_COLORS.map((c) => {
                      const active = (element.fillColor || '#FA5500') === c;
                      return (
                        <button
                          key={`fill-${c}`}
                          type="button"
                          onClick={() => onUpdate({ fillColor: c })}
                          title={c === 'transparent' ? 'Tiada Isian' : c}
                          className={`w-6 h-6 rounded-lg border cursor-pointer ${
                            active
                              ? 'ring-2 ring-[#FA5500] border-[#040D54]'
                              : 'border-slate-300'
                          }`}
                          style={{
                            background:
                              c === 'transparent'
                                ? 'repeating-linear-gradient(45deg,#e2e8f0,#e2e8f0 3px,#fff 3px,#fff 6px)'
                                : c,
                          }}
                        />
                      );
                    })}
                    <input
                      type="color"
                      value={
                        element.fillColor && element.fillColor.startsWith('#')
                          ? element.fillColor
                          : '#FA5500'
                      }
                      onChange={(e) => onUpdate({ fillColor: e.target.value })}
                      className="w-7 h-6 rounded border border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">
                      Garis Luar & Ketebalan
                    </span>
                    <span className="font-mono font-bold text-[#040D54]">
                      {element.borderWidth ?? 2}px
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={
                        element.borderColor && element.borderColor.startsWith('#')
                          ? element.borderColor
                          : '#040D54'
                      }
                      onChange={(e) => onUpdate({ borderColor: e.target.value })}
                      className="w-8 h-7 rounded border border-slate-300 cursor-pointer"
                    />
                    <input
                      type="range"
                      min={0}
                      max={16}
                      value={element.borderWidth ?? 2}
                      onChange={(e) => onUpdate({ borderWidth: Number(e.target.value) })}
                      className="flex-1 accent-[#FA5500]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600">
                      Ketelusan (Transparency)
                    </span>
                    <span className="font-mono font-bold text-[#040D54]">
                      {transparencyPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={90}
                    step={5}
                    value={transparencyPct}
                    onChange={(e) =>
                      onUpdate({ opacity: Number((1 - Number(e.target.value) / 100).toFixed(2)) })
                    }
                    className="w-full accent-[#FA5500]"
                  />
                </div>
              </div>

              {/* Bahagian Boleh Dilipat: Kedudukan */}
              <div className="rounded-2xl border border-orange-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenKedudukan((v) => !v)}
                  className="w-full px-3 py-2.5 bg-orange-50/70 flex items-center justify-between text-xs font-extrabold text-[#040D54] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-[#FA5500]" />
                    Kedudukan
                  </span>
                  {openKedudukan ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                {openKedudukan && (
                  <div className="p-3 grid grid-cols-2 gap-2.5 border-t border-orange-100">
                    <label className="space-y-1">
                      <span className="block text-[11px] font-bold text-slate-600">
                        Mendatar X (%)
                      </span>
                      <input
                        type="number"
                        min={-20}
                        max={100}
                        step={1}
                        value={Math.round(element.xPct)}
                        onChange={(e) => onUpdate({ xPct: Number(e.target.value) || 0 })}
                        className="w-full min-h-[34px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] font-bold text-slate-600">
                        Menegak Y (%)
                      </span>
                      <input
                        type="number"
                        min={-20}
                        max={100}
                        step={1}
                        value={Math.round(element.yPct)}
                        onChange={(e) => onUpdate({ yPct: Number(e.target.value) || 0 })}
                        className="w-full min-h-[34px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold"
                      />
                    </label>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Pilihan Teks */}
              <div className="rounded-2xl border border-orange-200 bg-orange-50/40 p-3 space-y-3">
                <label className="space-y-1 block">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-[#C93F00]">
                    Teks Dalam Bentuk
                  </span>
                  <textarea
                    rows={3}
                    value={element.text ?? ''}
                    placeholder="Taip teks untuk dipaparkan di dalam bentuk..."
                    onChange={(e) => onUpdate({ text: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-white border border-orange-200 text-xs font-semibold text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#FA5500]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Saiz Teks (pt)
                    </span>
                    <input
                      type="number"
                      min={8}
                      max={96}
                      value={element.fontSizePt ?? 16}
                      onChange={(e) =>
                        onUpdate({ fontSizePt: Math.max(8, Number(e.target.value) || 16) })
                      }
                      className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-orange-200 font-bold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Warna Teks
                    </span>
                    <div className="flex items-center gap-2 min-h-[36px]">
                      <input
                        type="color"
                        value={element.textColor || '#FFFFFF'}
                        onChange={(e) => onUpdate({ textColor: e.target.value })}
                        className="w-10 h-8 rounded-lg border border-orange-200 cursor-pointer"
                      />
                      <span className="font-mono text-[11px] font-bold">
                        {element.textColor || '#FFFFFF'}
                      </span>
                    </div>
                  </label>
                </div>

                {/* Penjajaran Mendatar & Menegak */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Jajar Mendatar
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'left', icon: AlignLeft, label: 'Kiri' },
                          { id: 'center', icon: AlignCenter, label: 'Tengah' },
                          { id: 'right', icon: AlignRight, label: 'Kanan' },
                        ] as const
                      ).map((a) => {
                        const Icon = a.icon;
                        const active = (element.textAlign || 'center') === a.id;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => onUpdate({ textAlign: a.id })}
                            title={a.label}
                            className={`flex-1 min-h-[32px] rounded-lg border flex items-center justify-center cursor-pointer ${
                              active
                                ? 'bg-[#FA5500] text-white border-[#C93F00]'
                                : 'bg-white text-[#040D54] border-orange-200'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-slate-600">
                      Jajar Menegak
                    </span>
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: 'top', label: 'Atas' },
                          { id: 'middle', label: 'Tengah' },
                          { id: 'bottom', label: 'Bawah' },
                        ] as const
                      ).map((v) => {
                        const active = (element.verticalAlign || 'middle') === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => onUpdate({ verticalAlign: v.id })}
                            className={`flex-1 min-h-[32px] px-1 rounded-lg border text-[10px] font-extrabold cursor-pointer ${
                              active
                                ? 'bg-[#FA5500] text-white border-[#C93F00]'
                                : 'bg-white text-[#040D54] border-orange-200'
                            }`}
                          >
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bahagian Boleh Dilipat: Kotak Teks */}
              <div className="rounded-2xl border border-orange-200 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenKotakTeks((v) => !v)}
                  className="w-full px-3 py-2.5 bg-orange-50/70 flex items-center justify-between text-xs font-extrabold text-[#040D54] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-[#FA5500]" />
                    Kotak Teks (Jidar Dalaman)
                  </span>
                  {openKotakTeks ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                {openKotakTeks && (
                  <div className="p-3 grid grid-cols-2 gap-2.5 border-t border-orange-100">
                    <label className="space-y-1">
                      <span className="block text-[11px] font-bold text-slate-600">
                        Jidar Atas (px)
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={element.paddingTopPx ?? 8}
                        onChange={(e) =>
                          onUpdate({ paddingTopPx: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full min-h-[34px] px-2 rounded-xl bg-white border border-orange-200 font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] font-bold text-slate-600">
                        Jidar Bawah (px)
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={element.paddingBottomPx ?? 8}
                        onChange={(e) =>
                          onUpdate({ paddingBottomPx: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full min-h-[34px] px-2 rounded-xl bg-white border border-orange-200 font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] font-bold text-slate-600">
                        Jidar Kiri (px)
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={element.paddingLeftPx ?? 10}
                        onChange={(e) =>
                          onUpdate({ paddingLeftPx: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full min-h-[34px] px-2 rounded-xl bg-white border border-orange-200 font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block text-[11px] font-bold text-slate-600">
                        Jidar Kanan (px)
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={element.paddingRightPx ?? 10}
                        onChange={(e) =>
                          onUpdate({ paddingRightPx: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full min-h-[34px] px-2 rounded-xl bg-white border border-orange-200 font-bold"
                      />
                    </label>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-[#FFF7ED] border-t border-orange-200 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-5 py-1.5 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-xs font-extrabold cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
