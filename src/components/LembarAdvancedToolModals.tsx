import React, { useMemo, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Search,
  Sparkles,
  CopyCheck,
  Columns,
  Table2,
  Calculator,
} from 'lucide-react';
import { ColumnLetter, SpillCellEntry } from '../utils/spreadsheet';
import { SpreadsheetRow } from '../types/pejabat';
import {
  ConditionalAverageMode,
  ConditionalCellOperator,
  ConditionalIconOp,
  ConditionalIconSetId,
  ConditionalIconThresholdType,
  ConditionalRuleType,
  ConditionalTargetRange,
  ConditionalTopBottomMode,
  ConditionalUniqueDupMode,
  LembarConditionalRule,
  PivotAggFn,
  buildPivotTableSummary,
} from '../utils/lembarSmartTools';
import {
  FormulaFunctionCategory,
  LEMBAR_FORMULA_FUNCTIONS,
  SpreadsheetFunctionSpec,
} from '../utils/lembarFormulaInteractive';

/* 1. REMOVE DUPLICATES MODAL */
export const RemoveDuplicatesModal: React.FC<{
  isOpen: boolean;
  columns: Array<{ key: ColumnLetter; label: string }>;
  defaultSelectedCols: ColumnLetter[];
  onClose: () => void;
  onConfirm: (selectedCols: ColumnLetter[], hasHeader: boolean) => void;
}> = ({ isOpen, columns, defaultSelectedCols, onClose, onConfirm }) => {
  const [selected, setSelected] = useState<ColumnLetter[]>(defaultSelectedCols);
  const [hasHeader, setHasHeader] = useState(true);

  React.useEffect(() => {
    if (isOpen) {
      setSelected(defaultSelectedCols);
    }
  }, [isOpen, defaultSelectedCols.join(',')]);

  if (!isOpen) return null;

  const visibleCols = columns.slice(0, 26);
  const allVisibleSelected =
    visibleCols.length > 0 && visibleCols.every((c) => selected.includes(c.key));

  const toggleCol = (k: ColumnLetter) => {
    setSelected((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[130] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CopyCheck className="w-4 h-4" />
            <span className="text-sm font-extrabold">Buang Duplikat</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          <label className="flex items-center gap-2 text-xs font-bold text-[#040D54] cursor-pointer">
            <input
              type="checkbox"
              checked={hasHeader}
              onChange={(e) => setHasHeader(e.target.checked)}
              className="accent-[#179448] w-4 h-4"
            />
            Baris pertama ialah pengepala (header)
          </label>
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#0F6B33]">
              Pilih lajur untuk semakan nilai berganda:
            </div>
            <div className="max-h-48 overflow-y-auto grid grid-cols-2 gap-1.5 p-2 bg-emerald-50/50 border border-emerald-200 rounded-xl">
              {visibleCols.map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 text-xs font-semibold text-[#040D54] cursor-pointer px-1.5 py-1 rounded hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(c.key)}
                    onChange={() => toggleCol(c.key)}
                    className="accent-[#179448]"
                  />
                  Lajur {c.key}
                </label>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                setSelected(
                  allVisibleSelected ? [] : visibleCols.map((c) => c.key)
                )
              }
              className="text-xs font-bold text-[#0F6B33] hover:underline cursor-pointer"
            >
              {allVisibleSelected ? 'Nyahpilih Semua' : 'Pilih Semua'}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 text-xs font-bold bg-white border border-emerald-200 rounded-xl text-[#040D54] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={() => {
                  onConfirm(selected, hasHeader);
                  onClose();
                }}
                className="px-4 py-1.5 text-xs font-bold bg-[#179448] hover:bg-[#0F6B33] disabled:opacity-45 text-white rounded-xl cursor-pointer"
              >
                Buang Duplikat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. TEXT TO COLUMNS MODAL */
export const TextToColumnsModal: React.FC<{
  isOpen: boolean;
  activeCol: ColumnLetter;
  sampleValues: string[];
  onClose: () => void;
  onConfirm: (delimiter: string) => void;
}> = ({ isOpen, activeCol, sampleValues, onClose, onConfirm }) => {
  const [mode, setMode] = useState<'comma' | 'semi' | 'tab' | 'space' | 'custom'>('comma');
  const [customDelim, setCustomDelim] = useState('|');

  if (!isOpen) return null;

  const delimiter =
    mode === 'comma'
      ? ','
      : mode === 'semi'
      ? ';'
      : mode === 'tab'
      ? '\t'
      : mode === 'space'
      ? ' '
      : customDelim || ',';

  const previewRows = sampleValues.slice(0, 4).map((s) =>
    delimiter === ' ' ? s.trim().split(/\s+/) : s.split(delimiter).map((p) => p.trim())
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[130] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Columns className="w-4 h-4" />
            <span className="text-sm font-extrabold">
              Teks ke Lajur (Lajur {activeCol})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          <div className="text-xs font-bold text-[#0F6B33]">Pilih pemisah (delimiter):</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['comma', 'Koma ( , )'],
                ['semi', 'Koma Bertitik ( ; )'],
                ['tab', 'Tab ( \\t )'],
                ['space', 'Ruang Kosong'],
                ['custom', 'Tersuai'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border text-left cursor-pointer ${
                  mode === k
                    ? 'bg-[#179448] text-white border-[#0F6B33]'
                    : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                {lbl}
              </button>
            ))}
            {mode === 'custom' && (
              <input
                type="text"
                maxLength={5}
                value={customDelim}
                onChange={(e) => setCustomDelim(e.target.value)}
                placeholder="cth: |"
                className="px-3 py-1.5 text-xs font-mono border border-emerald-300 rounded-xl"
              />
            )}
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase">
              Pratonton Pecahan:
            </div>
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-2 space-y-1 max-h-32 overflow-auto">
              {previewRows.length === 0 ? (
                <div className="text-xs text-slate-500">Tiada data pada lajur ini.</div>
              ) : (
                previewRows.map((cols, idx) => (
                  <div key={idx} className="flex items-center gap-1 flex-nowrap overflow-x-auto">
                    {cols.map((p, ci) => (
                      <span
                        key={ci}
                        className="px-2 py-0.5 rounded bg-white border border-emerald-200 text-[11px] font-mono text-[#040D54] whitespace-nowrap"
                      >
                        {p || '—'}
                      </span>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-bold bg-white border border-emerald-200 rounded-xl text-[#040D54] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm(delimiter);
                onClose();
              }}
              className="px-4 py-1.5 text-xs font-bold bg-[#179448] hover:bg-[#0F6B33] text-white rounded-xl cursor-pointer"
            >
              Pisahkan ke Lajur
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. CONDITIONAL FORMATTING MODAL (6 JENIS PERATURAN LANJUTAN + SET IKON) */
export const ConditionalIconGlyph: React.FC<{
  setId: ConditionalIconSetId;
  rank: 0 | 1 | 2;
  className?: string;
}> = ({ setId, rank, className = 'w-4 h-4 shrink-0' }) => {
  if (setId === 'traffic_lights') {
    const fill = rank === 2 ? '#16A34A' : rank === 1 ? '#EAB308' : '#DC2626';
    const stroke = rank === 2 ? '#14532D' : rank === 1 ? '#854D0E' : '#7F1D1D';
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <circle cx="10" cy="10" r="7.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
        <circle cx="7.5" cy="7.5" r="2" fill="white" fillOpacity="0.35" />
      </svg>
    );
  }
  if (setId === 'shapes') {
    if (rank === 2) {
      return (
        <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
          <circle cx="10" cy="10" r="7.5" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      );
    }
    if (rank === 1) {
      return (
        <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
          <polygon
            points="10,2.5 18,17 2,17"
            fill="#EAB308"
            stroke="#854D0E"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <polygon
          points="10,2 18,10 10,18 2,10"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (setId === 'status') {
    if (rank === 2) {
      return (
        <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
          <circle cx="10" cy="10" r="8" fill="#16A34A" />
          <path
            d="M6 10.3l2.6 2.6L14 7.5"
            fill="none"
            stroke="white"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    if (rank === 1) {
      return (
        <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
          <circle cx="10" cy="10" r="8" fill="#EAB308" />
          <path
            d="M10 5.5v5.5M10 13.8v.4"
            fill="none"
            stroke="#1F2937"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="#DC2626" />
        <path
          d="M7 7l6 6M13 7l-6 6"
          fill="none"
          stroke="white"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  // stars
  const starPath =
    'M10 2.2l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.18l-4.7 2.47.9-5.23-3.8-3.7 5.25-.76L10 2.2z';
  if (rank === 2) {
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <path d={starPath} fill="#F59E0B" stroke="#B45309" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (rank === 1) {
    const clipId = 'cf-half-star-clip';
    return (
      <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="10" height="20" />
          </clipPath>
        </defs>
        <path d={starPath} fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" strokeLinejoin="round" />
        <path d={starPath} fill="#F59E0B" clipPath={`url(#${clipId})`} />
        <path d={starPath} fill="none" stroke="#B45309" strokeWidth="1.1" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d={starPath} fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
};

type CfCategory =
  | 'values'
  | 'cellvalue'
  | 'topbottom'
  | 'average'
  | 'uniquedup'
  | 'formula';

const CF_CATEGORIES: Array<{ id: CfCategory; label: string; desc: string }> = [
  {
    id: 'values',
    label: '1. Format semua sel berdasarkan nilai',
    desc: 'Skala Warna / Bar Data / Set Ikon',
  },
  {
    id: 'cellvalue',
    label: '2. Format sel yang mengandungi nilai/teks tertentu',
    desc: 'Lebih besar, antara, sama, mengandungi teks',
  },
  {
    id: 'topbottom',
    label: '3. Format nilai tertinggi atau terendah',
    desc: 'Top / Bottom N & Peratus (%)',
  },
  {
    id: 'average',
    label: '4. Format nilai di atas atau di bawah purata',
    desc: 'Bandingkan automatik dengan purata lajur',
  },
  {
    id: 'uniquedup',
    label: '5. Format nilai unik atau duplikat',
    desc: 'Kesan data berulang atau data unik',
  },
  {
    id: 'formula',
    label: '6. Gunakan formula tersuai',
    desc: 'cth: =ROW()=CELL("ROW")',
  },
];

const CF_ICON_SETS: Array<{ id: ConditionalIconSetId; label: string }> = [
  { id: 'traffic_lights', label: '3 Lampu Isyarat' },
  { id: 'shapes', label: '3 Bentuk' },
  { id: 'status', label: '3 Status (✓ ! ✕)' },
  { id: 'stars', label: '3 Bintang' },
];

const CF_CELL_OPERATORS: Array<{ id: ConditionalCellOperator; label: string }> = [
  { id: 'gt', label: 'Lebih besar daripada (>)' },
  { id: 'lt', label: 'Kurang daripada (<)' },
  { id: 'gte', label: 'Lebih besar atau sama (>=)' },
  { id: 'lte', label: 'Kurang atau sama (<=)' },
  { id: 'eq', label: 'Sama dengan (=)' },
  { id: 'neq', label: 'Tidak sama dengan (<>)' },
  { id: 'between', label: 'Antara dua nilai' },
  { id: 'contains', label: 'Mengandungi teks' },
  { id: 'not_contains', label: 'Tidak mengandungi teks' },
  { id: 'begins_with', label: 'Bermula dengan teks' },
];

export const ConditionalFormatModal: React.FC<{
  isOpen: boolean;
  columns: Array<{ key: ColumnLetter }>;
  defaultCol: ColumnLetter;
  activeRange?: ConditionalTargetRange | null;
  rules: LembarConditionalRule[];
  onClose: () => void;
  onAddRule: (rule: LembarConditionalRule) => void;
  onDeleteRule: (ruleId: string) => void;
  onClearAll: () => void;
}> = ({
  isOpen,
  columns,
  defaultCol,
  activeRange,
  rules,
  onClose,
  onAddRule,
  onDeleteRule,
  onClearAll,
}) => {
  const [targetMode, setTargetMode] = useState<'range' | 'all' | ColumnLetter>(
    activeRange ? 'range' : defaultCol
  );
  const [category, setCategory] = useState<CfCategory>('values');
  const [valuesMode, setValuesMode] = useState<'colorscale' | 'databars' | 'iconset'>(
    'colorscale'
  );
  const [iconSetId, setIconSetId] = useState<ConditionalIconSetId>('traffic_lights');
  const [reverseIcons, setReverseIcons] = useState(false);
  const [showIconOnly, setShowIconOnly] = useState(false);
  const [iconHighOp, setIconHighOp] = useState<ConditionalIconOp>('gte');
  const [iconHighValue, setIconHighValue] = useState('67');
  const [iconHighType, setIconHighType] = useState<ConditionalIconThresholdType>('percent');
  const [iconMidOp, setIconMidOp] = useState<ConditionalIconOp>('gte');
  const [iconMidValue, setIconMidValue] = useState('33');
  const [iconMidType, setIconMidType] = useState<ConditionalIconThresholdType>('percent');

  const [cellOp, setCellOp] = useState<ConditionalCellOperator>('gt');
  const [value, setValue] = useState('100');
  const [value2, setValue2] = useState('500');
  const [tbMode, setTbMode] = useState<ConditionalTopBottomMode>('top_n');
  const [tbCount, setTbCount] = useState('3');
  const [avgMode, setAvgMode] = useState<ConditionalAverageMode>('above');
  const [uniqMode, setUniqMode] = useState<ConditionalUniqueDupMode>('duplicate');
  const [customFormula, setCustomFormula] = useState('=ROW()=CELL("ROW")');
  const [bgColor, setBgColor] = useState('#DCFCE7');
  const [barColor, setBarColor] = useState('#86EFAC');
  const [textColor, setTextColor] = useState('#166534');

  React.useEffect(() => {
    if (isOpen) {
      setTargetMode(activeRange ? 'range' : defaultCol);
    }
  }, [isOpen, defaultCol, activeRange?.label]);

  if (!isOpen) return null;

  const PRESETS = [
    { id: 'green', bg: '#DCFCE7', bar: '#86EFAC', text: '#166534', label: 'Hijau' },
    { id: 'red', bg: '#FEE2E2', bar: '#FCA5A5', text: '#991B1B', label: 'Merah' },
    { id: 'amber', bg: '#FEF9C3', bar: '#FCD34D', text: '#854D0E', label: 'Kuning' },
    { id: 'blue', bg: '#DBEAFE', bar: '#93C5FD', text: '#1E40AF', label: 'Biru' },
  ] as const;

  const resolvedColKey: ColumnLetter | '*' =
    targetMode === 'all' || targetMode === 'range' ? '*' : targetMode;
  const resolvedRange: ConditionalTargetRange | undefined =
    targetMode === 'range' && activeRange ? activeRange : undefined;
  const targetPrefix = resolvedRange
    ? `Julat ${resolvedRange.label}`
    : resolvedColKey === '*'
    ? 'Semua Lajur'
    : `Lajur ${resolvedColKey}`;

  const handleAdd = () => {
    let rule: LembarConditionalRule;

    if (category === 'values') {
      const ruleType: ConditionalRuleType = valuesMode;
      if (ruleType === 'iconset') {
        const iconName =
          CF_ICON_SETS.find((s) => s.id === iconSetId)?.label || 'Set Ikon';
        const suffix = [
          reverseIcons ? 'Songsang' : '',
          showIconOnly ? 'Ikon Sahaja' : '',
        ]
          .filter(Boolean)
          .join(', ');
        rule = {
          id: `cf-${Date.now()}`,
          colKey: resolvedColKey,
          targetRange: resolvedRange,
          type: 'iconset',
          value: '',
          iconSetId,
          reverseIcons,
          showIconOnly,
          iconHighOp,
          iconHighValue: iconHighValue || '67',
          iconHighType,
          iconMidOp,
          iconMidValue: iconMidValue || '33',
          iconMidType,
          bgColor: '#FFFFFF',
          textColor: '#040D54',
          label: `${targetPrefix}: ${iconName}${suffix ? ` (${suffix})` : ''}`,
        };
      } else {
        rule = {
          id: `cf-${Date.now()}`,
          colKey: resolvedColKey,
          targetRange: resolvedRange,
          type: ruleType,
          value: '',
          bgColor: ruleType === 'databars' ? barColor : bgColor,
          textColor,
          label: `${targetPrefix}: ${
            ruleType === 'databars' ? 'Bar Data' : 'Skala Warna (Merah-Kuning-Hijau)'
          }`,
        };
      }
    } else if (category === 'cellvalue') {
      const opLbl = CF_CELL_OPERATORS.find((o) => o.id === cellOp)?.label || cellOp;
      rule = {
        id: `cf-${Date.now()}`,
        colKey: resolvedColKey,
        targetRange: resolvedRange,
        type: 'cellvalue',
        operator: cellOp,
        value,
        value2: cellOp === 'between' ? value2 : undefined,
        bgColor,
        textColor,
        label: `${targetPrefix}: ${opLbl} "${value}"${
          cellOp === 'between' ? ` – "${value2}"` : ''
        }`,
      };
    } else if (category === 'topbottom') {
      const tbLabels: Record<ConditionalTopBottomMode, string> = {
        top_n: `Top ${tbCount}`,
        bottom_n: `Bottom ${tbCount}`,
        top_pct: `Top ${tbCount}%`,
        bottom_pct: `Bottom ${tbCount}%`,
      };
      rule = {
        id: `cf-${Date.now()}`,
        colKey: resolvedColKey,
        targetRange: resolvedRange,
        type: 'topbottom',
        topBottomMode: tbMode,
        value: tbCount,
        bgColor,
        textColor,
        label: `${targetPrefix}: ${tbLabels[tbMode]}`,
      };
    } else if (category === 'average') {
      rule = {
        id: `cf-${Date.now()}`,
        colKey: resolvedColKey,
        targetRange: resolvedRange,
        type: 'average',
        averageMode: avgMode,
        value: '',
        bgColor,
        textColor,
        label: `${targetPrefix}: ${
          avgMode === 'above' ? 'Di Atas Purata' : 'Di Bawah Purata'
        }`,
      };
    } else if (category === 'uniquedup') {
      rule = {
        id: `cf-${Date.now()}`,
        colKey: resolvedColKey,
        targetRange: resolvedRange,
        type: 'uniquedup',
        uniqueDupMode: uniqMode,
        value: '',
        bgColor,
        textColor,
        label: `${targetPrefix}: ${
          uniqMode === 'duplicate' ? 'Nilai Duplikat' : 'Nilai Unik'
        }`,
      };
    } else {
      const expr = customFormula.trim() || '=ROW()=CELL("ROW")';
      const isRowFormula = expr.toUpperCase().includes('CELL("ROW")');
      const finalCol = isRowFormula ? '*' : resolvedColKey;
      const finalRange = isRowFormula ? undefined : resolvedRange;
      rule = {
        id: `cf-${Date.now()}`,
        colKey: finalCol,
        targetRange: finalRange,
        type: 'formula',
        value: expr,
        bgColor,
        textColor,
        label: `${
          isRowFormula ? 'Semua Baris' : targetPrefix
        }: Formula ${expr}`,
      };
    }

    onAddRule(rule);
  };

  const renderColorPickers = (isDataBar = false) => (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[11px] font-bold text-[#040D54]">
          {isDataBar ? 'Warna Bar:' : 'Warna Cepat:'}
        </span>
        {PRESETS.map((p) => {
          const active = isDataBar
            ? barColor.toUpperCase() === p.bar.toUpperCase()
            : bgColor.toUpperCase() === p.bg.toUpperCase() &&
              textColor.toUpperCase() === p.text.toUpperCase();
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                if (isDataBar) {
                  setBarColor(p.bar);
                } else {
                  setBgColor(p.bg);
                  setTextColor(p.text);
                }
              }}
              style={{
                backgroundColor: isDataBar ? p.bar : p.bg,
                color: p.text,
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border-2 cursor-pointer ${
                active ? 'border-[#040D54]' : 'border-transparent'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#040D54] cursor-pointer">
          <span>{isDataBar ? 'Tersuai Bar:' : 'Latar:'}</span>
          <input
            type="color"
            value={isDataBar ? barColor : bgColor}
            onChange={(e) =>
              isDataBar ? setBarColor(e.target.value) : setBgColor(e.target.value)
            }
            className="w-7 h-6 rounded border border-emerald-300 cursor-pointer p-0 bg-white"
          />
          <span className="font-mono text-[10px] text-slate-500">
            {(isDataBar ? barColor : bgColor).toUpperCase()}
          </span>
        </label>
        {!isDataBar && (
          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#040D54] cursor-pointer">
            <span>Teks:</span>
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="w-7 h-6 rounded border border-emerald-300 cursor-pointer p-0 bg-white"
            />
            <span className="font-mono text-[10px] text-slate-500">
              {textColor.toUpperCase()}
            </span>
          </label>
        )}
      </div>
    </div>
  );

  const previewRankOrder: Array<{ rank: 0 | 1 | 2; sample: string; label: string }> = [
    {
      rank: (reverseIcons ? 0 : 2) as 0 | 1 | 2,
      sample: '88',
      label: `Tinggi (${iconHighOp === 'gt' ? '>' : '>='} ${iconHighValue || 67}${
        iconHighType === 'percent' ? '%' : ''
      })`,
    },
    {
      rank: 1,
      sample: '52',
      label: `Sederhana (${iconMidOp === 'gt' ? '>' : '>='} ${iconMidValue || 33}${
        iconMidType === 'percent' ? '%' : ''
      })`,
    },
    {
      rank: (reverseIcons ? 2 : 0) as 0 | 1 | 2,
      sample: '19',
      label: `Rendah (< ${iconMidValue || 33}${iconMidType === 'percent' ? '%' : ''})`,
    },
  ];

  const previewSampleText =
    category === 'cellvalue'
      ? cellOp === 'contains' || cellOp === 'begins_with'
        ? value || 'LULUS'
        : cellOp === 'between'
        ? `${value || '100'}–${value2 || '500'}`
        : value || '125.00'
      : category === 'topbottom'
      ? `${
          tbMode === 'top_n' || tbMode === 'top_pct' ? 'Top' : 'Bottom'
        } ${tbCount || 3}${tbMode.endsWith('pct') ? '%' : ''}`
      : category === 'average'
      ? avgMode === 'above'
        ? '↑ Atas Purata'
        : '↓ Bawah Purata'
      : category === 'uniquedup'
      ? uniqMode === 'duplicate'
        ? 'Duplikat'
        : 'Unik'
      : customFormula.toUpperCase().includes('CELL("ROW")')
      ? 'Baris Aktif Dipilih'
      : 'Padan Formula';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[130] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Format Bersyarat Lanjutan"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Sticky Header */}
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold truncate">
              Format Bersyarat Lanjutan
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog Format Bersyarat"
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-3.5 sm:p-4 space-y-3 overflow-y-auto flex-1 min-h-0">
          {/* Sasaran Sel / Julat */}
          <label className="block text-xs font-bold text-[#040D54] space-y-1">
            <span>Sasaran Pemakaian:</span>
            <select
              value={targetMode}
              onChange={(e) => setTargetMode(e.target.value as 'range' | 'all' | ColumnLetter)}
              className="w-full px-2.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs font-bold text-[#040D54]"
            >
              {activeRange && (
                <option value="range">
                  Julat Sel Dipilih ({activeRange.label})
                </option>
              )}
              <option value="all">Semua Lajur</option>
              {columns.slice(0, 26).map((c) => (
                <option key={c.key} value={c.key}>
                  Lajur {c.key}
                </option>
              ))}
            </select>
          </label>

          {/* 1. Senarai Klik 6 Pilihan Jenis Peraturan (Select a Rule Type) */}
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-[#0F6B33]">
              Pilih Jenis Peraturan (Select a Rule Type):
            </div>
            <div className="space-y-1">
              {CF_CATEGORIES.map((c) => {
                const isSelected = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCategory(c.id);
                      if (c.id === 'formula') setTargetMode('all');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#DCFCE7] border-[#179448] text-[#064E3B] shadow-xs'
                        : 'bg-white border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50/40 text-[#040D54]'
                    }`}
                  >
                    <div className="text-xs font-extrabold leading-snug">
                      {c.label}
                    </div>
                    <div
                      className={`text-[10px] leading-snug mt-0.5 ${
                        isSelected ? 'text-[#0F6B33] font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {c.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Panel Tetapan Dinamik (Edit the Rule Description) */}
          <div className="p-3 rounded-2xl bg-emerald-50/45 border border-emerald-200 space-y-2.5">
            <div className="text-xs font-extrabold text-[#0F6B33]">
              Tetapan Peraturan (Edit the Rule Description):
            </div>

            {/* Pilihan 1: Berdasarkan Nilai (Skala Warna / Bar Data / Set Ikon) */}
            {category === 'values' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'colorscale', label: 'Skala Warna' },
                      { id: 'databars', label: 'Bar Data' },
                      { id: 'iconset', label: 'Set Ikon' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setValuesMode(tab.id)}
                      className={`px-2 py-2 rounded-xl border-2 text-[11px] font-extrabold cursor-pointer transition-all ${
                        valuesMode === tab.id
                          ? 'bg-[#179448] border-[#064E3B] text-white'
                          : 'bg-white border-emerald-200 text-[#040D54] hover:bg-emerald-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {valuesMode === 'colorscale' && (
                  <div className="text-[11px] font-semibold text-slate-600 bg-white border border-emerald-100 rounded-xl px-2.5 py-2">
                    Mewarnakan sel secara automatik dari <strong>Merah</strong> (nilai
                    terendah), <strong>Kuning</strong> (sederhana), hingga{' '}
                    <strong>Hijau</strong> (tertinggi).
                  </div>
                )}

                {valuesMode === 'databars' && renderColorPickers(true)}

                {valuesMode === 'iconset' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      {CF_ICON_SETS.map((set) => {
                        const active = iconSetId === set.id;
                        const ranks: Array<0 | 1 | 2> = reverseIcons
                          ? [0, 1, 2]
                          : [2, 1, 0];
                        return (
                          <button
                            key={set.id}
                            type="button"
                            onClick={() => setIconSetId(set.id)}
                            className={`px-2.5 py-2 rounded-xl border-2 text-left cursor-pointer space-y-1 transition-all ${
                              active
                                ? 'bg-white border-[#179448] shadow-xs'
                                : 'bg-white/70 border-emerald-100 hover:border-emerald-300'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              {ranks.map((rk, i) => (
                                <ConditionalIconGlyph
                                  key={i}
                                  setId={set.id}
                                  rank={rk}
                                  className="w-4 h-4"
                                />
                              ))}
                            </div>
                            <div className="text-[11px] font-bold text-[#040D54] truncate">
                              {set.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-3 bg-white border border-emerald-100 rounded-xl px-2.5 py-2">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#040D54] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={reverseIcons}
                          onChange={(e) => setReverseIcons(e.target.checked)}
                          className="accent-[#179448] w-4 h-4"
                        />
                        <span>Songsangkan Susunan Ikon</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#040D54] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showIconOnly}
                          onChange={(e) => setShowIconOnly(e.target.checked)}
                          className="accent-[#179448] w-4 h-4"
                        />
                        <span>Tunjuk Ikon Sahaja</span>
                      </label>
                    </div>

                    {/* Input Nilai Ambang (>=, >) Peratus atau Nombor */}
                    <div className="space-y-1.5 bg-white border border-emerald-100 rounded-xl p-2.5">
                      <div className="text-[10px] font-extrabold uppercase text-[#0F6B33]">
                        Nilai Ambang Ikon:
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        <ConditionalIconGlyph
                          setId={iconSetId}
                          rank={(reverseIcons ? 0 : 2) as 0 | 1 | 2}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="font-bold text-[#040D54] w-14 shrink-0">
                          apabila
                        </span>
                        <select
                          aria-label="Operator ambang tinggi"
                          value={iconHighOp}
                          onChange={(e) =>
                            setIconHighOp(e.target.value as ConditionalIconOp)
                          }
                          className="px-1.5 py-1 rounded-lg border border-emerald-200 bg-white font-mono font-bold text-[11px]"
                        >
                          <option value="gte">&gt;=</option>
                          <option value="gt">&gt;</option>
                        </select>
                        <input
                          type="number"
                          aria-label="Nilai ambang tinggi"
                          value={iconHighValue}
                          onChange={(e) => setIconHighValue(e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg border border-emerald-200 bg-emerald-50/40 font-mono font-bold text-[11px]"
                        />
                        <select
                          aria-label="Jenis ambang tinggi"
                          value={iconHighType}
                          onChange={(e) =>
                            setIconHighType(e.target.value as ConditionalIconThresholdType)
                          }
                          className="px-1.5 py-1 rounded-lg border border-emerald-200 bg-white font-bold text-[11px]"
                        >
                          <option value="percent">Peratus (%)</option>
                          <option value="number">Nombor</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                        <ConditionalIconGlyph
                          setId={iconSetId}
                          rank={1}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="font-bold text-[#040D54] w-14 shrink-0">
                          apabila
                        </span>
                        <select
                          aria-label="Operator ambang sederhana"
                          value={iconMidOp}
                          onChange={(e) =>
                            setIconMidOp(e.target.value as ConditionalIconOp)
                          }
                          className="px-1.5 py-1 rounded-lg border border-emerald-200 bg-white font-mono font-bold text-[11px]"
                        >
                          <option value="gte">&gt;=</option>
                          <option value="gt">&gt;</option>
                        </select>
                        <input
                          type="number"
                          aria-label="Nilai ambang sederhana"
                          value={iconMidValue}
                          onChange={(e) => setIconMidValue(e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg border border-emerald-200 bg-emerald-50/40 font-mono font-bold text-[11px]"
                        />
                        <select
                          aria-label="Jenis ambang sederhana"
                          value={iconMidType}
                          onChange={(e) =>
                            setIconMidType(e.target.value as ConditionalIconThresholdType)
                          }
                          className="px-1.5 py-1 rounded-lg border border-emerald-200 bg-white font-bold text-[11px]"
                        >
                          <option value="percent">Peratus (%)</option>
                          <option value="number">Nombor</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 pt-0.5">
                        <ConditionalIconGlyph
                          setId={iconSetId}
                          rank={(reverseIcons ? 2 : 0) as 0 | 1 | 2}
                          className="w-4 h-4 shrink-0"
                        />
                        <span>
                          apabila &lt; {iconMidValue || 33}
                          {iconMidType === 'percent' ? '%' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Pilihan 2: Syarat Nilai / Teks Tertentu */}
            {category === 'cellvalue' && (
              <div className="space-y-2">
                <select
                  value={cellOp}
                  onChange={(e) => setCellOp(e.target.value as ConditionalCellOperator)}
                  className="w-full px-2.5 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-bold"
                >
                  {CF_CELL_OPERATORS.map((op) => (
                    <option key={op.id} value={op.id}>
                      {op.label}
                    </option>
                  ))}
                </select>
                <div className={cellOp === 'between' ? 'grid grid-cols-2 gap-2' : ''}>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="cth: 100 atau LULUS"
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold"
                  />
                  {cellOp === 'between' && (
                    <input
                      type="text"
                      value={value2}
                      onChange={(e) => setValue2(e.target.value)}
                      placeholder="Nilai kedua (cth: 500)"
                      className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold"
                    />
                  )}
                </div>
                {renderColorPickers(false)}
              </div>
            )}

            {/* Pilihan 3: Tertinggi / Terendah */}
            {category === 'topbottom' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={tbMode}
                    onChange={(e) => setTbMode(e.target.value as ConditionalTopBottomMode)}
                    className="px-2.5 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-bold"
                  >
                    <option value="top_n">N Nilai Tertinggi (Top N)</option>
                    <option value="bottom_n">N Nilai Terendah (Bottom N)</option>
                    <option value="top_pct">Peratus Tertinggi (Top %)</option>
                    <option value="bottom_pct">Peratus Terendah (Bottom %)</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={tbCount}
                    onChange={(e) => setTbCount(e.target.value)}
                    placeholder="cth: 3"
                    className="px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-semibold"
                  />
                </div>
                {renderColorPickers(false)}
              </div>
            )}

            {/* Pilihan 4: Atas / Bawah Purata */}
            {category === 'average' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAvgMode('above')}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      avgMode === 'above'
                        ? 'bg-[#179448] border-[#064E3B] text-white'
                        : 'bg-white border-emerald-200 text-[#040D54]'
                    }`}
                  >
                    Di Atas Purata
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvgMode('below')}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      avgMode === 'below'
                        ? 'bg-[#179448] border-[#064E3B] text-white'
                        : 'bg-white border-emerald-200 text-[#040D54]'
                    }`}
                  >
                    Di Bawah Purata
                  </button>
                </div>
                {renderColorPickers(false)}
              </div>
            )}

            {/* Pilihan 5: Unik / Duplikat */}
            {category === 'uniquedup' && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUniqMode('duplicate')}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      uniqMode === 'duplicate'
                        ? 'bg-[#179448] border-[#064E3B] text-white'
                        : 'bg-white border-emerald-200 text-[#040D54]'
                    }`}
                  >
                    Nilai Duplikat
                  </button>
                  <button
                    type="button"
                    onClick={() => setUniqMode('unique')}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      uniqMode === 'unique'
                        ? 'bg-[#179448] border-[#064E3B] text-white'
                        : 'bg-white border-emerald-200 text-[#040D54]'
                    }`}
                  >
                    Nilai Unik
                  </button>
                </div>
                {renderColorPickers(false)}
              </div>
            )}

            {/* Pilihan 6: Formula Tersuai (supports ROW() & CELL("ROW")) */}
            {category === 'formula' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#040D54] space-y-1">
                  <span>Formula Tersuai (mesti pulang TRUE/FALSE):</span>
                  <input
                    type="text"
                    value={customFormula}
                    onChange={(e) => setCustomFormula(e.target.value)}
                    placeholder='=ROW()=CELL("ROW")'
                    className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white font-mono text-xs font-bold text-[#064E3B]"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Baris Aktif', expr: '=ROW()=CELL("ROW")' },
                    { label: 'Lajur Aktif', expr: '=COLUMN()=CELL("COL")' },
                    { label: 'Baris Genap', expr: '=MOD(ROW(),2)=0' },
                    { label: 'Baris Ganjil', expr: '=MOD(ROW(),2)=1' },
                  ].map((tpl) => (
                    <button
                      key={tpl.expr}
                      type="button"
                      onClick={() => {
                        setCustomFormula(tpl.expr);
                        if (tpl.expr.includes('CELL("ROW")')) setTargetMode('all');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-300 text-[10px] font-bold text-[#0F6B33] cursor-pointer"
                    >
                      {tpl.label}: <span className="font-mono">{tpl.expr}</span>
                    </button>
                  ))}
                </div>
                {renderColorPickers(false)}
              </div>
            )}
          </div>

          {/* 3. Kotak Pratonton Langsung (Live Preview) */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-[#040D54]">
              <span>Pratonton (Preview):</span>
              <span className="text-[10px] font-mono text-[#0F6B33] truncate max-w-[60%]">
                {targetPrefix}
              </span>
            </div>

            {category === 'values' && valuesMode === 'colorscale' && (
              <div className="grid grid-cols-3 rounded-lg overflow-hidden border border-slate-300 text-xs font-bold text-center">
                <div className="py-1.5 bg-[#FEE2E2] text-[#991B1B]">12 (Rendah)</div>
                <div className="py-1.5 bg-[#FEF9C3] text-[#854D0E]">50 (Tengah)</div>
                <div className="py-1.5 bg-[#DCFCE7] text-[#166534]">95 (Tinggi)</div>
              </div>
            )}

            {category === 'values' && valuesMode === 'databars' && (
              <div className="grid grid-cols-3 gap-1.5">
                {[30, 65, 100].map((pct) => (
                  <div
                    key={pct}
                    style={{
                      backgroundImage: `linear-gradient(to right, ${barColor} ${pct}%, #FFFFFF ${pct}%)`,
                    }}
                    className="border border-slate-300 rounded-lg px-2 py-1.5 text-right font-mono text-xs font-bold text-[#040D54]"
                  >
                    {pct}
                  </div>
                ))}
              </div>
            )}

            {category === 'values' && valuesMode === 'iconset' && (
              <div className="grid grid-cols-3 gap-1.5">
                {previewRankOrder.map((item, idx) => (
                  <div
                    key={idx}
                    title={item.label}
                    className="bg-white border border-slate-300 rounded-lg px-2 py-1.5 flex items-center justify-center gap-1.5 text-xs font-mono font-bold text-[#040D54]"
                  >
                    <ConditionalIconGlyph
                      setId={iconSetId}
                      rank={item.rank}
                      className="w-4 h-4 shrink-0"
                    />
                    {!showIconOnly && <span>{item.sample}</span>}
                  </div>
                ))}
              </div>
            )}

            {category !== 'values' && (
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-center text-slate-400 font-semibold">
                  Sel Biasa
                </div>
                <div
                  style={{ backgroundColor: bgColor, color: textColor }}
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-center font-extrabold truncate"
                >
                  {previewSampleText}
                </div>
              </div>
            )}
          </div>

          {/* Active Rules List */}
          {rules.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-emerald-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F6B33]">
                  Peraturan Aktif ({rules.length}):
                </span>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Padam Semua
                </button>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1">
                {rules.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      {r.type === 'iconset' ? (
                        <ConditionalIconGlyph
                          setId={r.iconSetId || 'traffic_lights'}
                          rank={(r.reverseIcons ? 0 : 2) as 0 | 1 | 2}
                          className="w-4 h-4 shrink-0"
                        />
                      ) : (
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                          style={{ backgroundColor: r.bgColor }}
                        />
                      )}
                      <span className="font-semibold text-[#040D54] truncate">
                        {r.label || `${r.colKey}: ${r.type}`}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteRule(r.id)}
                      aria-label="Padam peraturan"
                      className="text-rose-600 hover:bg-rose-50 p-1 rounded cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer (Never clipped on smartphones) */}
        <div className="shrink-0 border-t border-emerald-200 bg-white px-3.5 sm:px-4 py-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-[#040D54] text-xs font-extrabold rounded-xl cursor-pointer shrink-0"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 py-2.5 bg-[#179448] hover:bg-[#0F6B33] text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Peraturan</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. PIVOT TABLE MODAL */
export const PivotTableModal: React.FC<{
  isOpen: boolean;
  rows: SpreadsheetRow[];
  columns: Array<{ key: ColumnLetter }>;
  spillMap?: Map<string, SpillCellEntry>;
  onClose: () => void;
  onCreatePivotSheet: (
    title: string,
    summaryRows: Array<{ group: string; result: number; count: number }>,
    groupCol: ColumnLetter,
    valueCol: ColumnLetter,
    aggFn: PivotAggFn
  ) => void;
}> = ({ isOpen, rows, columns, spillMap, onClose, onCreatePivotSheet }) => {
  const [groupCol, setGroupCol] = useState<ColumnLetter>(columns[0]?.key || 'A');
  const [valueCol, setValueCol] = useState<ColumnLetter>(
    columns[Math.min(1, columns.length - 1)]?.key || 'B'
  );
  const [aggFn, setAggFn] = useState<PivotAggFn>('SUM');
  const [hasHeader, setHasHeader] = useState(true);

  const preview = useMemo(() => {
    if (!isOpen) return [];
    return buildPivotTableSummary(
      rows,
      groupCol,
      valueCol,
      aggFn,
      hasHeader,
      spillMap
    );
  }, [isOpen, rows, groupCol, valueCol, aggFn, hasHeader, spillMap]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[130] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4" />
            <span className="text-sm font-extrabold">Jadual Pivot</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs font-bold text-[#040D54] space-y-1">
              <span>Kumpulan (Baris):</span>
              <select
                value={groupCol}
                onChange={(e) => setGroupCol(e.target.value as ColumnLetter)}
                className="w-full px-2 py-1.5 rounded-xl border border-emerald-200 bg-white text-xs font-bold"
              >
                {columns.slice(0, 26).map((c) => (
                  <option key={c.key} value={c.key}>
                    Lajur {c.key}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-[#040D54] space-y-1">
              <span>Nilai (Data):</span>
              <select
                value={valueCol}
                onChange={(e) => setValueCol(e.target.value as ColumnLetter)}
                className="w-full px-2 py-1.5 rounded-xl border border-emerald-200 bg-white text-xs font-bold"
              >
                {columns.slice(0, 26).map((c) => (
                  <option key={c.key} value={c.key}>
                    Lajur {c.key}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-[#040D54] space-y-1">
              <span>Ringkasan:</span>
              <select
                value={aggFn}
                onChange={(e) => setAggFn(e.target.value as PivotAggFn)}
                className="w-full px-2 py-1.5 rounded-xl border border-emerald-200 bg-white text-xs font-bold"
              >
                <option value="SUM">SUM</option>
                <option value="COUNT">COUNT</option>
                <option value="AVERAGE">AVERAGE</option>
                <option value="MAX">MAX</option>
                <option value="MIN">MIN</option>
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-[#040D54] cursor-pointer">
            <input
              type="checkbox"
              checked={hasHeader}
              onChange={(e) => setHasHeader(e.target.checked)}
              className="accent-[#179448] w-4 h-4"
            />
            Baris pertama ialah pengepala (header)
          </label>

          <div className="border border-emerald-200 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-emerald-50 text-[#0F6B33]">
                <tr>
                  <th className="px-3 py-1.5 text-left font-extrabold">
                    Kumpulan ({groupCol})
                  </th>
                  <th className="px-3 py-1.5 text-right font-extrabold">
                    {aggFn} ({valueCol})
                  </th>
                  <th className="px-3 py-1.5 text-right font-extrabold">Bil.</th>
                </tr>
              </thead>
              <tbody>
                {preview.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-3 py-4 text-center text-slate-500"
                    >
                      Tiada data berkumpulan ditemui.
                    </td>
                  </tr>
                ) : (
                  preview.map((item) => (
                    <tr key={item.group} className="border-t border-emerald-100">
                      <td className="px-3 py-1.5 font-semibold text-[#040D54]">
                        {item.group}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono tabular-nums text-[#040D54]">
                        {aggFn === 'COUNT'
                          ? item.result
                          : item.result.toLocaleString('en-MY', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono text-slate-500">
                        {item.count}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-bold bg-white border border-emerald-200 rounded-xl text-[#040D54] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={preview.length === 0}
              onClick={() => {
                onCreatePivotSheet(
                  `Pivot ${groupCol}-${aggFn}`,
                  preview,
                  groupCol,
                  valueCol,
                  aggFn
                );
                onClose();
              }}
              className="px-4 py-1.5 text-xs font-bold bg-[#179448] hover:bg-[#0F6B33] disabled:opacity-45 text-white rounded-xl cursor-pointer"
            >
              + Cipta Lembaran Pivot Baharu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 5. CATEGORIZED INSERT FUNCTION (fx) MODAL */
const INSERT_FN_CATEGORIES: Array<'Semua' | FormulaFunctionCategory> = [
  'Semua',
  'Dinamik',
  'Asas & Matematik',
  'Logik & Carian',
  'Semakan & Rujukan',
  'Teks',
  'Tarikh',
  'Kewangan',
];

export const InsertFunctionCatalogModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelectFunction: (spec: SpreadsheetFunctionSpec) => void;
}> = ({ isOpen, onClose, onSelectFunction }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Semua' | FormulaFunctionCategory>('Semua');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LEMBAR_FORMULA_FUNCTIONS.filter((fn) => {
      if (category !== 'Semua' && fn.category !== category) return false;
      if (!q) return true;
      return (
        fn.name.toLowerCase().includes(q) ||
        fn.description.toLowerCase().includes(q) ||
        fn.signature.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[130] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
      >
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            <span className="text-sm font-extrabold">
              Sisip Fungsi (fx) — {filtered.length} Formula
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-2.5 border-b border-emerald-100 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#0F6B33] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari formula (cth: SEQUENCE, PMT, XLOOKUP, LEN)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs font-semibold text-[#040D54]"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {INSERT_FN_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border cursor-pointer ${
                  category === cat
                    ? 'bg-[#179448] text-white border-[#0F6B33]'
                    : 'bg-white text-[#040D54] border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
          {filtered.map((fn) => (
            <button
              key={fn.name}
              type="button"
              onClick={() => {
                onSelectFunction(fn);
                onClose();
              }}
              className="w-full text-left px-3 py-2 rounded-xl border border-emerald-100 hover:border-[#179448] hover:bg-emerald-50/70 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-black text-[#0F6B33]">
                  ={fn.signature}
                </span>
                {fn.category && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] text-[9px] font-bold shrink-0">
                    {fn.category}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {fn.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
