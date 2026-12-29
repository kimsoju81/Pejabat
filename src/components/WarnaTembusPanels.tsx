import React, { useState } from 'react';
import { X } from 'lucide-react';
import { ClassicPaletteGrid } from './ClassicColorPalettePicker';

interface WarnaPanelProps {
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  onSelectFillColor: (hex: string) => void;
  onSelectStrokeColor: (hex: string) => void;
  onSelectStrokeWidth: (px: number) => void;
  onClose?: () => void;
  targetLabel?: string;
  accentBgClass?: string;
  accentTextClass?: string;
  borderClass?: string;
}

const LINE_WIDTH_OPTIONS = [0, 1, 2, 4, 6, 8, 12];

export const WarnaPanel: React.FC<WarnaPanelProps> = ({
  fillColor = '',
  strokeColor = '#0A0A0A',
  strokeWidth = 2,
  onSelectFillColor,
  onSelectStrokeColor,
  onSelectStrokeWidth,
  onClose,
  targetLabel = 'Shapes / TextArt / Gambar',
  accentBgClass = 'bg-[#3B71F6] text-white border-[#2952C2]',
  accentTextClass = 'text-[#040D54]',
  borderClass = 'border-indigo-200',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'dalaman' | 'garisan' | 'saiz'>('dalaman');

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`p-3 rounded-2xl bg-white border ${borderClass} shadow-[0_14px_34px_rgba(4,13,84,0.18)] space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-xs font-extrabold uppercase tracking-wide mr-1 ${accentTextClass}`}>
            Warna ({targetLabel}):
          </span>
          {(
            [
              { id: 'dalaman', label: 'Warna Dalaman' },
              { id: 'garisan', label: 'Warna Garisan' },
              { id: 'saiz', label: 'Saiz Garis' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                activeSubTab === tab.id
                  ? accentBgClass
                  : `bg-slate-50 text-[#040D54] ${borderClass} hover:bg-slate-100`
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel warna"
            className="w-7 h-7 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#040D54] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {activeSubTab === 'dalaman' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#040D54]">
              Pilih Warna Dalaman (Fill Color):
            </span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelectFillColor('')}
              className="min-h-[28px] px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-[#040D54] border border-slate-300 cursor-pointer"
            >
              Tiada Isian
            </button>
          </div>
          <ClassicPaletteGrid
            selectedColor={fillColor || '#FFFFFF'}
            onSelectColor={(hex) => onSelectFillColor(hex)}
          />
        </div>
      )}

      {activeSubTab === 'garisan' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#040D54]">
              Pilih Warna Garisan (Stroke / Outline):
            </span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onSelectStrokeColor('none')}
              className="min-h-[28px] px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-[#040D54] border border-slate-300 cursor-pointer"
            >
              Tiada Garisan
            </button>
          </div>
          <ClassicPaletteGrid
            selectedColor={strokeColor === 'none' ? '#0A0A0A' : strokeColor}
            onSelectColor={(hex) => onSelectStrokeColor(hex)}
          />
        </div>
      )}

      {activeSubTab === 'saiz' && (
        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#040D54]">
            Pilih Saiz Garis ({strokeWidth}px):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {LINE_WIDTH_OPTIONS.map((px) => (
              <button
                key={px}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSelectStrokeWidth(px)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-mono font-bold border flex items-center gap-2 cursor-pointer transition-colors ${
                  strokeWidth === px
                    ? accentBgClass
                    : `bg-white text-[#040D54] ${borderClass} hover:bg-slate-50`
                }`}
              >
                {px === 0 ? (
                  <span>0px (Tiada)</span>
                ) : (
                  <>
                    <span
                      className="inline-block w-6 rounded-full"
                      style={{
                        height: `${Math.min(10, Math.max(1, px))}px`,
                        backgroundColor: strokeWidth === px ? '#FFFFFF' : '#0A0A0A',
                      }}
                    />
                    <span>{px}px</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface TembusPanelProps {
  valuePct: number;
  onChangePct: (pct: number) => void;
  onClose?: () => void;
  targetLabel?: string;
  accentHex?: string;
  accentBgClass?: string;
  borderClass?: string;
  footerContent?: React.ReactNode;
}

export const TembusPanel: React.FC<TembusPanelProps> = ({
  valuePct,
  onChangePct,
  onClose,
  targetLabel = 'Objek Terpilih',
  accentHex = '#3B71F6',
  accentBgClass = 'bg-[#3B71F6] text-white border-[#2952C2]',
  borderClass = 'border-indigo-200',
  footerContent,
}) => {
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`p-3 rounded-2xl bg-white border ${borderClass} shadow-[0_14px_34px_rgba(4,13,84,0.18)] space-y-2.5`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
        <span className="text-xs font-extrabold text-[#040D54]">
          Tembus / Ketelusan ({targetLabel}):
        </span>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-[#040D54]">
            {valuePct}%
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel tembus"
              className="w-7 h-7 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#040D54] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-mono font-bold text-slate-600">0%</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={valuePct}
          onChange={(e) => onChangePct(Number(e.target.value))}
          style={{ accentColor: accentHex }}
          className="flex-1 min-w-[140px] cursor-pointer"
        />
        <span className="text-xs font-mono font-bold text-slate-600">100%</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[0, 25, 50, 75, 100].map((pct) => (
          <button
            key={pct}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onChangePct(pct)}
            className={`min-h-[30px] px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
              valuePct === pct
                ? accentBgClass
                : `bg-white text-[#040D54] ${borderClass} hover:bg-slate-50`
            }`}
          >
            {pct}%
          </button>
        ))}
      </div>

      {footerContent}
    </div>
  );
};
