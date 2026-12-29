import React, { useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import { ClassicPaletteGrid } from './ClassicColorPalettePicker';

export type GarisSelBorderPreset =
  | 'all'
  | 'outer'
  | 'outside'
  | 'thickBox'
  | 'thickOutside'
  | 'none'
  | 'top'
  | 'insideHorizontal'
  | 'bottom'
  | 'left'
  | 'insideVertical'
  | 'right'
  | 'topBottom'
  | 'leftRight';

export type GarisSelLineWidth = 1 | 2 | 4;
export type GarisSelLineStyle = 'solid' | 'dashed' | 'double';

export interface GarisSelDialogProps {
  isOpen: boolean;
  onClose: () => void;
  rangeLabel: string;
  scopeMode?: 'selection' | 'all';
  onScopeModeChange?: (mode: 'selection' | 'all') => void;
  hasActiveSelection?: boolean;
  borderColor: string;
  onBorderColorChange: (hex: string) => void;
  lineWidth: GarisSelLineWidth;
  onLineWidthChange: (w: GarisSelLineWidth) => void;
  lineStyle: GarisSelLineStyle;
  onLineStyleChange: (s: GarisSelLineStyle) => void;
  fillColor?: string;
  onApplyBorder: (
    preset: GarisSelBorderPreset,
    opts?: { color: string; width: GarisSelLineWidth; style: GarisSelLineStyle }
  ) => void;
  onApplyFillColor: (hex: string) => void;
}

const PRESET_LABELS: Record<GarisSelBorderPreset, string> = {
  all: 'All Borders (Alt+H+B+A)',
  outer: 'Outline (Ctrl+Shift+&)',
  outside: 'Outside Borders (Alt+H+B+M)',
  thickBox: 'Thick Box (Alt+H+B+T)',
  thickOutside: 'Thick Outside Borders (Alt+H+B+N)',
  none: 'No Border / Buang Outline (Ctrl+Shift+_ / Alt+H+B+C)',
  top: 'Top Border (Alt+H+B+P)',
  insideHorizontal: 'Melintang Dalam (Inside Horizontal)',
  bottom: 'Bottom Border (Alt+H+B+B)',
  left: 'Left Border (Alt+H+B+L)',
  insideVertical: 'Menegak Dalam (Inside Vertical)',
  right: 'Right Border (Alt+H+B+R)',
  topBottom: 'Top + Bottom (Alt+H+B+H)',
  leftRight: 'Left + Right (Alt+H+B+V)',
};

const PRESET_SHORT_HINTS: Partial<Record<GarisSelBorderPreset, string>> = {
  all: 'A',
  thickBox: 'T',
  outside: 'M',
  thickOutside: 'N',
  none: 'C',
  top: 'P',
  bottom: 'B',
  left: 'L',
  right: 'R',
  topBottom: 'H',
  leftRight: 'V',
  outer: '&',
};

const BorderGridSvg: React.FC<{ preset: GarisSelBorderPreset }> = ({ preset }) => {
  const muted = '#CBD5E1';
  const active = '#0B1D3A';

  const isAll = preset === 'all';
  const isOuter = preset === 'outer' || preset === 'outside';
  const isThickPerimeter = preset === 'thickBox' || preset === 'thickOutside';
  const isTop = preset === 'top' || preset === 'topBottom';
  const isBottom = preset === 'bottom' || preset === 'topBottom';
  const isLeft = preset === 'left' || preset === 'leftRight';
  const isRight = preset === 'right' || preset === 'leftRight';
  const isInsideH = preset === 'insideHorizontal';
  const isInsideV = preset === 'insideVertical';

  const topStroke = isAll || isOuter || isThickPerimeter || isTop ? active : muted;
  const bottomStroke = isAll || isOuter || isThickPerimeter || isBottom ? active : muted;
  const leftStroke = isAll || isOuter || isThickPerimeter || isLeft ? active : muted;
  const rightStroke = isAll || isOuter || isThickPerimeter || isRight ? active : muted;
  const insideHStroke = isAll || isInsideH ? active : muted;
  const insideVStroke = isAll || isInsideV ? active : muted;

  const topWidth = isThickPerimeter ? 5 : isTop || isOuter || isAll ? 3.2 : 1.7;
  const bottomWidth = isThickPerimeter ? 5 : isBottom || isOuter || isAll ? 3.2 : 1.7;
  const leftWidth = isThickPerimeter ? 5 : isLeft || isOuter || isAll ? 3.2 : 1.7;
  const rightWidth = isThickPerimeter ? 5 : isRight || isOuter || isAll ? 3.2 : 1.7;
  const insideHWidth = isInsideH || isAll ? 2.5 : 1.6;
  const insideVWidth = isInsideV || isAll ? 2.5 : 1.6;

  return (
    <svg
      viewBox="0 0 40 40"
      className="w-8 h-8"
      fill="none"
      aria-hidden="true"
    >
      <line
        x1="7"
        y1="16"
        x2="33"
        y2="16"
        stroke={insideHStroke}
        strokeWidth={insideHWidth}
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="24"
        x2="33"
        y2="24"
        stroke={insideHStroke}
        strokeWidth={insideHWidth}
        strokeLinecap="round"
      />
      <line
        x1="16"
        y1="7"
        x2="16"
        y2="33"
        stroke={insideVStroke}
        strokeWidth={insideVWidth}
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="7"
        x2="24"
        y2="33"
        stroke={insideVStroke}
        strokeWidth={insideVWidth}
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="7"
        x2="33"
        y2="7"
        stroke={topStroke}
        strokeWidth={topWidth}
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="33"
        x2="33"
        y2="33"
        stroke={bottomStroke}
        strokeWidth={bottomWidth}
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="7"
        x2="7"
        y2="33"
        stroke={leftStroke}
        strokeWidth={leftWidth}
        strokeLinecap="round"
      />
      <line
        x1="33"
        y1="7"
        x2="33"
        y2="33"
        stroke={rightStroke}
        strokeWidth={rightWidth}
        strokeLinecap="round"
      />
    </svg>
  );
};

export const GarisSelDialog: React.FC<GarisSelDialogProps> = ({
  isOpen,
  onClose,
  rangeLabel,
  scopeMode,
  onScopeModeChange,
  hasActiveSelection,
  borderColor,
  onBorderColorChange,
  lineWidth,
  onLineWidthChange,
  lineStyle,
  onLineStyleChange,
  fillColor,
  onApplyBorder,
  onApplyFillColor,
}) => {
  const [selectedPreset, setSelectedPreset] =
    useState<GarisSelBorderPreset | null>(null);
  const [activeSubPanel, setActiveSubPanel] = useState<
    'none' | 'borderColor' | 'lineWeight' | 'fillColor'
  >('none');
  const [statusFeedback, setStatusFeedback] = useState<string>(
    'Pilih corak garisan, ketebalan atau warna isian sel'
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedPreset(null);
      setActiveSubPanel('none');
      setStatusFeedback('Pilih corak garisan, ketebalan atau warna isian sel');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const triggerPreset = (preset: GarisSelBorderPreset) => {
    setSelectedPreset(preset);
    onApplyBorder(preset, {
      color: borderColor,
      width: lineWidth,
      style: lineStyle,
    });
    setStatusFeedback(PRESET_LABELS[preset]);
  };

  const reApplyIfActive = (
    nextColor: string,
    nextWidth: GarisSelLineWidth,
    nextStyle: GarisSelLineStyle
  ) => {
    if (selectedPreset && selectedPreset !== 'none') {
      onApplyBorder(selectedPreset, {
        color: nextColor,
        width: nextWidth,
        style: nextStyle,
      });
    }
  };

  const renderGridTile = (preset: GarisSelBorderPreset, shortLabel?: string) => {
    const isActive = selectedPreset === preset;
    const hint = PRESET_SHORT_HINTS[preset];
    const edgeAccentClass =
      preset === 'top'
        ? 'border-t-[3px] border-t-[#0B1D3A]'
        : preset === 'bottom'
        ? 'border-b-[3px] border-b-[#0B1D3A]'
        : preset === 'left'
        ? 'border-l-[3px] border-l-[#0B1D3A]'
        : preset === 'right'
        ? 'border-r-[3px] border-r-[#0B1D3A]'
        : preset === 'topBottom'
        ? 'border-t-[3px] border-b-[3px] border-t-[#0B1D3A] border-b-[#0B1D3A]'
        : preset === 'leftRight'
        ? 'border-l-[3px] border-r-[3px] border-l-[#0B1D3A] border-r-[#0B1D3A]'
        : '';

    return (
      <button
        key={preset}
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => triggerPreset(preset)}
        title={PRESET_LABELS[preset]}
        aria-label={PRESET_LABELS[preset]}
        className={`relative h-[62px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer active:scale-[0.97] ${
          isActive
            ? 'bg-[#DBEAFE] border-[#0B1D3A] shadow-[0_2px_10px_rgba(11,29,58,0.14)]'
            : preset === 'outer' || preset === 'thickBox' || preset === 'thickOutside'
            ? 'bg-white border-[#0B1D3A]/85 hover:bg-[#EFF6FF]'
            : 'bg-white border-[#CBD5E1] hover:border-[#0B1D3A] hover:bg-[#EFF6FF]'
        } ${edgeAccentClass}`}
      >
        {hint && (
          <span className="absolute top-1 right-1.5 text-[8px] font-mono font-bold text-[#0B1D3A]/60">
            {hint}
          </span>
        )}
        <BorderGridSvg preset={preset} />
        {shortLabel && (
          <span className="text-[9px] font-bold leading-none text-[#0B1D3A] truncate max-w-[92%]">
            {shortLabel}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dialog Garis Sel & Isian Warna"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-[356px] rounded-3xl bg-white border-2 border-[#0B1D3A] shadow-[0_24px_60px_rgba(11,29,58,0.26)] p-4 space-y-3 text-[#0A0A0A]"
      >
        {/* Minimalist Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#DBEAFE]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-extrabold tracking-tight text-[#0A0A0A]">
              Garis Sel
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-[#DBEAFE] text-[#0B1D3A] border border-[#93C5FD] text-[11px] font-mono font-bold truncate">
              {rangeLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onScopeModeChange && scopeMode && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  onScopeModeChange(scopeMode === 'all' ? 'selection' : 'all')
                }
                title="Tukar sasaran antara Sel/Julat dipilih atau Keseluruhan Jadual"
                className={`min-h-[28px] px-2 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                  scopeMode === 'all'
                    ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                    : 'bg-[#EFF6FF] text-[#0B1D3A] border-[#93C5FD] hover:bg-[#DBEAFE]'
                }`}
              >
                {scopeMode === 'all'
                  ? 'Semua Meja'
                  : hasActiveSelection
                  ? 'Julat Aktif'
                  : 'Sel Aktif'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog Garis Sel"
              className="w-8 h-8 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0A0A0A] border border-[#BFDBFE] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Compact Border Presets Grid (All 13 Requested + Inside H/V) */}
        <div className="grid grid-cols-3 gap-2">
          {renderGridTile('all', 'All')}
          {renderGridTile('outer', 'Outline')}
          {renderGridTile('none', 'No Border')}

          {renderGridTile('thickBox', 'Thick Box')}
          {renderGridTile('outside', 'Outside')}
          {renderGridTile('thickOutside', 'Thick Out')}

          {renderGridTile('top', 'Top')}
          {renderGridTile('topBottom', 'Top+Bot')}
          {renderGridTile('bottom', 'Bottom')}

          {renderGridTile('left', 'Left')}
          {renderGridTile('leftRight', 'Left+Right')}
          {renderGridTile('right', 'Right')}

          {renderGridTile('insideHorizontal', 'Dalam H')}
          {renderGridTile('insideVertical', 'Dalam V')}
        </div>

        {/* Color, Weight & Fill Controls Row */}
        <div className="grid grid-cols-3 gap-2">

          {/* Baris 4, Lajur 1: Warna Garis Sel (Circle Swatch) */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setActiveSubPanel((prev) =>
                prev === 'borderColor' ? 'none' : 'borderColor'
              );
              setStatusFeedback(`Warna Garis Sel (${borderColor})`);
            }}
            title="Warna Garis Sel"
            aria-label="Warna Garis Sel"
            className={`h-[74px] sm:h-[80px] rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer active:scale-[0.97] ${
              activeSubPanel === 'borderColor'
                ? 'bg-[#DBEAFE] border-[#0B1D3A] shadow-[0_2px_10px_rgba(11,29,58,0.14)]'
                : 'bg-[#EFF6FF]/65 border-[#0B1D3A]/75 hover:bg-[#DBEAFE]'
            }`}
          >
            <span
              className="w-9 h-9 rounded-full border-2 border-[#475569] shadow-inner transition-colors"
              style={{ backgroundColor: borderColor || '#0A0A0A' }}
            />
          </button>

          {/* Baris 4, Lajur 2: Pilihan Ketebalan / Stail Garisan (3 Stacked Bars) */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setActiveSubPanel((prev) =>
                prev === 'lineWeight' ? 'none' : 'lineWeight'
              );
              setStatusFeedback(`Ketebalan Garisan: ${lineWidth}px (${lineStyle})`);
            }}
            title="Ketebalan & Stail Garisan (Nipis, Sederhana, Tebal)"
            aria-label="Pilihan Ketebalan dan Stail Garisan"
            className={`h-[74px] sm:h-[80px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
              activeSubPanel === 'lineWeight'
                ? 'bg-[#DBEAFE] border-[#0B1D3A] shadow-[0_2px_10px_rgba(11,29,58,0.14)]'
                : 'bg-white border-[#0B1D3A] hover:bg-[#EFF6FF]'
            }`}
          >
            <span className="w-9 h-[2.5px] rounded-full bg-[#0A0A0A]" />
            <span className="w-9 h-[4.5px] rounded-full bg-[#0A0A0A]" />
            <span className="w-9 h-[7px] rounded-sm bg-[#0A0A0A]" />
          </button>

          {/* Baris 4, Lajur 3: Isian Warna Dalaman Kotak/Sel (Solid Box Swatch) */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setActiveSubPanel((prev) =>
                prev === 'fillColor' ? 'none' : 'fillColor'
              );
              setStatusFeedback(
                fillColor
                  ? `Isian Warna Sel (${fillColor})`
                  : 'Isian Warna Dalaman Sel'
              );
            }}
            title="Isian Warna Dalaman Kotak / Sel"
            aria-label="Isian Warna Dalaman Kotak atau Sel"
            className={`h-[74px] sm:h-[80px] rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer active:scale-[0.97] ${
              activeSubPanel === 'fillColor'
                ? 'bg-[#DBEAFE] border-[#0B1D3A] shadow-[0_2px_10px_rgba(11,29,58,0.14)]'
                : 'bg-white border-[#CBD5E1] hover:border-[#0B1D3A] hover:bg-[#EFF6FF]'
            }`}
          >
            <span
              className="w-11 h-8 rounded-[3px] border border-[#0A0A0A]"
              style={{
                backgroundColor: fillColor || '#0A0A0A',
              }}
            />
          </button>
        </div>

        {/* Status / Spec Strip */}
        <div className="px-3 py-2 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-[#0B1D3A] truncate">
            {statusFeedback}
          </span>
          <div className="flex items-center gap-1.5 shrink-0 font-mono font-bold text-[#0A0A0A]">
            <span
              className="w-3.5 h-3.5 rounded-full border border-[#0A0A0A]"
              style={{ backgroundColor: borderColor }}
              title={`Warna Garis: ${borderColor}`}
            />
            <span className="px-1.5 py-0.5 rounded bg-white border border-[#93C5FD]">
              {lineWidth}px
            </span>
          </div>
        </div>

        {/* Sub-Panel 1: Integrated 48-Color Picker for Border Color */}
        {activeSubPanel === 'borderColor' && (
          <div className="p-3 rounded-2xl bg-[#EFF6FF]/70 border border-[#93C5FD] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0B1D3A]">
                Warna Garis Sel ({borderColor}):
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white border border-[#93C5FD] text-[#0B1D3A] hover:bg-[#DBEAFE] cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <div className="flex justify-center">
              <ClassicPaletteGrid
                selectedColor={borderColor}
                onSelectColor={(hex) => {
                  onBorderColorChange(hex);
                  reApplyIfActive(hex, lineWidth, lineStyle);
                  setStatusFeedback(`Warna Garis ditetapkan ke ${hex}`);
                }}
                onClearColor={() => {
                  onBorderColorChange('#0A0A0A');
                  reApplyIfActive('#0A0A0A', lineWidth, lineStyle);
                  setStatusFeedback('Warna Garis ditetapkan ke Hitam (#0A0A0A)');
                }}
                clearLabel="Hitam Asal (#0A0A0A)"
              />
            </div>
          </div>
        )}

        {/* Sub-Panel 2: Line Weight (Thin, Medium, Thick) & Style */}
        {activeSubPanel === 'lineWeight' && (
          <div className="p-3 rounded-2xl bg-[#EFF6FF]/70 border border-[#93C5FD] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0B1D3A]">
                Ketebalan &amp; Stail Garisan:
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white border border-[#93C5FD] text-[#0B1D3A] hover:bg-[#DBEAFE] cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { w: 1 as GarisSelLineWidth, label: 'Nipis', px: '1px', hClass: 'h-[1px]' },
                  { w: 2 as GarisSelLineWidth, label: 'Sederhana', px: '2px', hClass: 'h-[2.5px]' },
                  { w: 4 as GarisSelLineWidth, label: 'Tebal', px: '4px', hClass: 'h-[4.5px]' },
                ] as const
              ).map((opt) => {
                const active = lineWidth === opt.w;
                return (
                  <button
                    key={opt.w}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onLineWidthChange(opt.w);
                      reApplyIfActive(borderColor, opt.w, lineStyle);
                      setStatusFeedback(`Ketebalan: ${opt.label} (${opt.px})`);
                    }}
                    className={`min-h-[48px] px-2 py-1.5 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#DBEAFE] border-[#0B1D3A] text-[#0B1D3A]'
                        : 'bg-white border-[#CBD5E1] text-[#0A0A0A] hover:border-[#0B1D3A]'
                    }`}
                  >
                    <span className={`w-full rounded-full bg-[#0A0A0A] ${opt.hClass}`} />
                    <span className="text-[11px] font-bold leading-none">
                      {opt.label} ({opt.px})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { s: 'solid' as GarisSelLineStyle, label: 'Solid' },
                  { s: 'dashed' as GarisSelLineStyle, label: 'Putus-putus' },
                  { s: 'double' as GarisSelLineStyle, label: 'Berganda' },
                ] as const
              ).map((st) => {
                const active = lineStyle === st.s;
                return (
                  <button
                    key={st.s}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onLineStyleChange(st.s);
                      reApplyIfActive(borderColor, lineWidth, st.s);
                      setStatusFeedback(`Stail Garisan: ${st.label}`);
                    }}
                    className={`min-h-[34px] px-2 py-1 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      active
                        ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]'
                        : 'bg-white text-[#0A0A0A] border-[#CBD5E1] hover:border-[#0B1D3A]'
                    }`}
                  >
                    <span
                      className="w-10 block"
                      style={{
                        borderTopWidth: st.s === 'double' ? '3px' : '2px',
                        borderTopStyle: st.s,
                        borderTopColor: active ? '#FFFFFF' : '#0A0A0A',
                      }}
                    />
                    <span className="leading-none">{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-Panel 3: Integrated 48-Color Picker for Cell Background Fill */}
        {activeSubPanel === 'fillColor' && (
          <div className="p-3 rounded-2xl bg-[#EFF6FF]/70 border border-[#93C5FD] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0B1D3A]">
                Isian Warna Dalaman Sel ({fillColor || 'Tiada'}):
              </span>
              <button
                type="button"
                onClick={() => setActiveSubPanel('none')}
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white border border-[#93C5FD] text-[#0B1D3A] hover:bg-[#DBEAFE] cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <div className="flex justify-center">
              <ClassicPaletteGrid
                selectedColor={fillColor || ''}
                onSelectColor={(hex) => {
                  onApplyFillColor(hex);
                  setStatusFeedback(`Warna Isian Sel (${hex}) diterapkan`);
                }}
                onClearColor={() => {
                  onApplyFillColor('');
                  setStatusFeedback('Warna Isian Sel dikosongkan');
                }}
                clearLabel="Tiada Warna Isian (Kosongkan)"
              />
            </div>
          </div>
        )}

        {/* Done Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[38px] px-4 py-1.5 rounded-2xl bg-[#0B1D3A] hover:bg-[#1E3A8A] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Check className="w-4 h-4 text-[#93C5FD]" />
          <span>Selesai</span>
        </button>
      </div>
    </div>
  );
};
