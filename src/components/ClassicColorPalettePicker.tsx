import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, RotateCcw, Check } from 'lucide-react';

/**
 * Exact 48-Color (6 rows x 8 columns) Classic Retro Palette matching user's reference screenshot
 */
export const CLASSIC_48_COLORS: string[] = [
  // Row 1: Light / Pastel Tones
  '#FF8080',
  '#FFFF80',
  '#80FF80',
  '#00FF80',
  '#80FFFF',
  '#0080FF',
  '#FF80C0',
  '#FF80FF',
  // Row 2: Bright / Vivid Tones
  '#FF0000',
  '#FFFF00',
  '#80FF00',
  '#00FF40',
  '#00FFFF',
  '#0080C0',
  '#8080C0',
  '#FF00FF',
  // Row 3: Medium Tones
  '#804040',
  '#FF8040',
  '#00FF00',
  '#008080',
  '#004080',
  '#8080FF',
  '#800040',
  '#FF0080',
  // Row 4: Deep / Rich Tones
  '#800000',
  '#FF8000',
  '#008000',
  '#008040',
  '#0000FF',
  '#0000A0',
  '#800080',
  '#8000FF',
  // Row 5: Very Dark Tones
  '#400000',
  '#804000',
  '#004000',
  '#004040',
  '#000080',
  '#000040',
  '#400040',
  '#400080',
  // Row 6: Monochrome, Olive, Gray & White
  '#000000',
  '#808000',
  '#808040',
  '#808080',
  '#408080',
  '#C0C0C0',
  '#400040',
  '#FFFFFF',
];

interface ClassicPaletteGridProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
  onClearColor?: () => void;
  clearLabel?: string;
}

export const ClassicPaletteGrid: React.FC<ClassicPaletteGridProps> = ({
  selectedColor,
  onSelectColor,
  onClearColor,
  clearLabel = 'Tiada Warna (Asal)',
}) => {
  return (
    <div className="rounded-2xl bg-white/98 p-3 border border-indigo-200 shadow-[0_16px_40px_rgba(4,13,84,0.18)] select-none w-[256px]">
      <div className="grid grid-cols-8 gap-1.5">
        {CLASSIC_48_COLORS.map((hex, idx) => {
          const isSelected =
            selectedColor.toUpperCase() === hex.toUpperCase();
          return (
            <button
              key={`${hex}-${idx}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelectColor(hex);
              }}
              title={`Warna ${hex}`}
              aria-label={`Pilih warna ${hex}`}
              className={`w-6 h-6 rounded-md transition-transform cursor-pointer ${
                isSelected
                  ? 'ring-2 ring-[#3B71F6] ring-offset-1 z-10 scale-105'
                  : 'border border-slate-200 hover:scale-105'
              }`}
              style={{
                backgroundColor: hex,
              }}
            />
          );
        })}
      </div>

      {onClearColor && (
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onClearColor();
          }}
          className="mt-2.5 w-full min-h-[32px] px-2.5 py-1 rounded-xl bg-[#EEF2FF] text-[#040D54] border border-indigo-200 text-[11px] font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#3B71F6]" />
          <span>{clearLabel}</span>
        </button>
      )}
    </div>
  );
};

interface ClassicColorPopoverButtonProps {
  label: string;
  icon?: React.ReactNode;
  iconType?: 'font' | 'highlight' | 'fill' | 'page';
  currentColor: string;
  onSelectColor: (color: string) => void;
  onClearColor?: () => void;
  clearLabel?: string;
}

export const ClassicColorPopoverButton: React.FC<
  ClassicColorPopoverButtonProps
> = ({
  label,
  icon,
  currentColor,
  onSelectColor,
  onClearColor,
  clearLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          setIsOpen((v) => !v);
        }}
        style={{ flexDirection: 'column' }}
        className="min-h-[52px] min-w-[60px] px-2.5 py-1.5 bg-white text-[#040D54] border border-indigo-200 rounded-2xl hover:bg-[#EEF2FF] text-[10.5px] font-bold leading-none flex flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center justify-center gap-1">
          {icon}
          <span
            className="w-4 h-4 rounded border border-indigo-200 shrink-0"
            style={{ backgroundColor: currentColor || '#FFFFFF' }}
          />
          <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
        </span>
        <span className="leading-none">{label}</span>
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1 z-50">
          <ClassicPaletteGrid
            selectedColor={currentColor}
            onSelectColor={(hex) => {
              onSelectColor(hex);
              setIsOpen(false);
            }}
            onClearColor={
              onClearColor
                ? () => {
                    onClearColor();
                    setIsOpen(false);
                  }
                : undefined
            }
            clearLabel={clearLabel}
          />
        </div>
      )}
    </div>
  );
};

export interface SelectiveFillTargetRequest {
  color: string; // '' to clear fill
  mode: 'cell' | 'rows' | 'cols';
  selectedRows: number[]; // 1-based row numbers
  selectedCols: string[]; // Column letters ('A','B'...) or 1-based indices ('1','2'...)
  rowIndices: number[];
  colKeys: string[];
  allRows: boolean;
  allCols: boolean;
}

interface SelectiveFillColorPopoverProps {
  buttonLabel?: string;
  currentColor?: string;
  rowOptions?: { id: number; label: string }[];
  colOptions?: { key: string; label: string }[];
  availableRowIndices?: number[];
  availableColKeys?: string[];
  defaultRowId?: number;
  defaultColKey?: string;
  activeRowIndex?: number;
  activeColKey?: string;
  onApplySelectiveFill: (req: SelectiveFillTargetRequest) => void;
}

export const SelectiveFillColorPopover: React.FC<
  SelectiveFillColorPopoverProps
> = ({
  buttonLabel = 'Fill Color (Baris / Lajur)',
  currentColor,
  rowOptions: propRowOptions,
  colOptions: propColOptions,
  availableRowIndices,
  availableColKeys,
  defaultRowId,
  defaultColKey,
  activeRowIndex,
  activeColKey,
  onApplySelectiveFill,
}) => {
  const rowOptions: { id: number; label: string }[] =
    propRowOptions ||
    (availableRowIndices || [1, 2, 3, 4, 5, 6]).map((id) => ({
      id,
      label: `Baris ${id}`,
    }));

  const colOptions: { key: string; label: string }[] =
    propColOptions ||
    (availableColKeys || ['1', '2', '3', '4', '5', '6']).map((key) => ({
      key,
      label: `Lajur ${key}`,
    }));

  const resolvedDefaultRow = activeRowIndex ?? defaultRowId ?? 1;
  const resolvedDefaultCol =
    activeColKey ?? defaultColKey ?? colOptions[0]?.key ?? '1';

  const [isOpen, setIsOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>(
    currentColor || '#FFFF80'
  );
  const [targetMode, setTargetMode] = useState<'rows' | 'cols' | 'cell'>('rows');
  const [checkedRows, setCheckedRows] = useState<number[]>([resolvedDefaultRow]);
  const [checkedCols, setCheckedCols] = useState<string[]>([resolvedDefaultCol]);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCheckedRows([resolvedDefaultRow]);
  }, [resolvedDefaultRow]);

  useEffect(() => {
    setCheckedCols([resolvedDefaultCol]);
  }, [resolvedDefaultCol]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const toggleRow = (rId: number) => {
    setCheckedRows((prev) =>
      prev.includes(rId) ? prev.filter((id) => id !== rId) : [...prev, rId]
    );
  };

  const toggleCol = (cKey: string) => {
    setCheckedCols((prev) =>
      prev.includes(cKey) ? prev.filter((k) => k !== cKey) : [...prev, cKey]
    );
  };

  const buildPayload = (hex: string): SelectiveFillTargetRequest => {
    const finalRows =
      checkedRows.length > 0 ? checkedRows : [rowOptions[0]?.id || 1];
    const finalCols =
      checkedCols.length > 0 ? checkedCols : [colOptions[0]?.key || 'A'];
    return {
      color: hex,
      mode: targetMode,
      selectedRows: finalRows,
      selectedCols: finalCols,
      rowIndices: finalRows,
      colKeys: finalCols,
      allRows: rowOptions.length > 0 && finalRows.length >= rowOptions.length,
      allCols: colOptions.length > 0 && finalCols.length >= colOptions.length,
    };
  };

  const handleApplyColor = (hex: string) => {
    setSelectedColor(hex);
    onApplySelectiveFill(buildPayload(hex));
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          setIsOpen((v) => !v);
        }}
        className="min-h-[38px] px-2.5 py-1 bg-white text-[#040D54] border border-indigo-200 rounded-xl hover:bg-[#EEF2FF] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
      >
        <span
          className="w-4 h-4 rounded border border-indigo-200 shrink-0"
          style={{ backgroundColor: selectedColor || '#FFFF80' }}
        />
        <span>{buttonLabel}</span>
        <ChevronDown className="w-3 h-3 text-slate-500" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 z-50 rounded-2xl bg-white/98 border border-indigo-200 shadow-[0_18px_44px_rgba(4,13,84,0.22)] p-3.5 w-[310px] sm:w-[340px] space-y-2.5">
          <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
            <span className="text-xs font-extrabold text-[#040D54]">
              Fill Color · Warnakan Baris / Lajur Terpilih
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#EEF2FF] text-[#040D54] hover:bg-indigo-100 cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Target Mode Selector: Row(s) | Column(s) | Active Cell */}
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => setTargetMode('rows')}
              className={`min-h-[32px] px-2 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                targetMode === 'rows'
                  ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                  : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
              }`}
            >
              Ikut Baris (Row)
            </button>
            <button
              type="button"
              onClick={() => setTargetMode('cols')}
              className={`min-h-[32px] px-2 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                targetMode === 'cols'
                  ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                  : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
              }`}
            >
              Ikut Lajur (Col)
            </button>
            <button
              type="button"
              onClick={() => setTargetMode('cell')}
              className={`min-h-[32px] px-2 py-1 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                targetMode === 'cell'
                  ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                  : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-[#EEF2FF]'
              }`}
            >
              Sel Semasa
            </button>
          </div>

          {/* Selective Row Picker */}
          {targetMode === 'rows' && (
            <div className="bg-[#EEF2FF]/60 rounded-xl border border-indigo-200 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-[#040D54]">
                  Pilih 1 Baris, 2 Baris, atau Semua ({checkedRows.length} dipilih):
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedRows(rowOptions.map((r) => r.id))
                    }
                    className="px-2 py-0.5 rounded-lg bg-[#3B71F6] text-white text-[10px] font-bold cursor-pointer"
                  >
                    Semua Baris
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedRows(
                        rowOptions.slice(0, 2).map((r) => r.id)
                      )
                    }
                    className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-[#040D54] text-[10px] font-bold cursor-pointer"
                  >
                    2 Baris Awal
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                {rowOptions.map((r) => {
                  const active = checkedRows.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => toggleRow(r.id)}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${
                        active
                          ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#1E293B]'
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selective Column Picker */}
          {targetMode === 'cols' && (
            <div className="bg-[#EEF2FF]/60 rounded-xl border border-indigo-200 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-[#040D54]">
                  Pilih 1 Lajur, 2 Lajur, atau Semua ({checkedCols.length} dipilih):
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedCols(colOptions.map((c) => c.key))
                    }
                    className="px-2 py-0.5 rounded-lg bg-[#3B71F6] text-white text-[10px] font-bold cursor-pointer"
                  >
                    Semua Lajur
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedCols(
                        colOptions.slice(0, 2).map((c) => c.key)
                      )
                    }
                    className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-[#040D54] text-[10px] font-bold cursor-pointer"
                  >
                    2 Lajur Awal
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pt-1">
                {colOptions.map((c) => {
                  const active = checkedCols.includes(c.key);
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => toggleCol(c.key)}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${
                        active
                          ? 'border-[#3B71F6] bg-[#3B71F6] text-white'
                          : 'border-indigo-200 bg-white text-[#1E293B]'
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 48-Color Swatch Grid */}
          <div className="flex justify-center">
            <ClassicPaletteGrid
              selectedColor={selectedColor}
              onSelectColor={(hex) => handleApplyColor(hex)}
              onClearColor={() => {
                onApplySelectiveFill(buildPayload(''));
              }}
              clearLabel="Buang Warna Isian (Kosongkan)"
            />
          </div>

          <button
            type="button"
            onClick={() => handleApplyColor(selectedColor)}
            className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-[#3B71F6] text-white text-xs font-extrabold hover:bg-[#2952C2] transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              Terapkan Warna ({selectedColor}) Pada Pilihan
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
