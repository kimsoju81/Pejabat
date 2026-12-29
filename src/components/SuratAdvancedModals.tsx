import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Type,
  Check,
  Sparkles,
  MessageSquarePlus,
  Trash2,
  CheckCircle2,
  BookOpen,
  SpellCheck,
  FileSearch,
  Hash,
  Search,
  RotateCcw,
} from 'lucide-react';
import { SuratFontFamilyId, SuratFontSizeId } from '../types/pejabat';

export interface SuratCommentItem {
  id: string;
  quote: string;
  text: string;
  author: string;
  createdAt: string;
  resolved?: boolean;
}

export interface SuratFontDialogApplyPayload {
  fontFamily: SuratFontFamilyId;
  fontSize: SuratFontSizeId;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  doubleUnderline: boolean;
  wordUnderline: boolean;
  strike: boolean;
  superscript: boolean;
  subscript: boolean;
  allCaps: boolean;
  smallCaps: boolean;
  hiddenText: boolean;
}

export interface SuratFontOptionItem {
  val: SuratFontFamilyId;
  label: string;
  css: string;
}

/* ============================================================================
 * 1. DIALOG FON LENGKAP (Ctrl+D / Ctrl+Shift+F)
 * ==========================================================================*/
interface SuratFontDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fontOptions: SuratFontOptionItem[];
  fontSizes: SuratFontSizeId[];
  initialFont: SuratFontFamilyId;
  initialSize: SuratFontSizeId;
  initialColor: string;
  initialBold: boolean;
  initialItalic: boolean;
  initialUnderline: boolean;
  initialStrike: boolean;
  onApply: (payload: SuratFontDialogApplyPayload) => void;
  onClearCharFormat: () => void;
}

export const SuratFontDialog: React.FC<SuratFontDialogProps> = ({
  isOpen,
  onClose,
  fontOptions,
  fontSizes,
  initialFont,
  initialSize,
  initialColor,
  initialBold,
  initialItalic,
  initialUnderline,
  initialStrike,
  onApply,
  onClearCharFormat,
}) => {
  const [fontFamily, setFontFamily] = useState<SuratFontFamilyId>(initialFont);
  const [fontSize, setFontSize] = useState<SuratFontSizeId>(initialSize);
  const [color, setColor] = useState<string>(initialColor || '#0A0A0A');
  const [bold, setBold] = useState(initialBold);
  const [italic, setItalic] = useState(initialItalic);
  const [underline, setUnderline] = useState(initialUnderline);
  const [doubleUnderline, setDoubleUnderline] = useState(false);
  const [wordUnderline, setWordUnderline] = useState(false);
  const [strike, setStrike] = useState(initialStrike);
  const [superscript, setSuperscript] = useState(false);
  const [subscript, setSubscript] = useState(false);
  const [allCaps, setAllCaps] = useState(false);
  const [smallCaps, setSmallCaps] = useState(false);
  const [hiddenText, setHiddenText] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFontFamily(initialFont);
    setFontSize(initialSize);
    setColor(initialColor || '#0A0A0A');
    setBold(initialBold);
    setItalic(initialItalic);
    setUnderline(initialUnderline);
    setDoubleUnderline(false);
    setWordUnderline(false);
    setStrike(initialStrike);
    setSuperscript(false);
    setSubscript(false);
    setAllCaps(false);
    setSmallCaps(false);
    setHiddenText(false);
  }, [
    isOpen,
    initialFont,
    initialSize,
    initialColor,
    initialBold,
    initialItalic,
    initialUnderline,
    initialStrike,
  ]);

  if (!isOpen) return null;

  const selectedFontCss =
    fontOptions.find((f) => f.val === fontFamily)?.css ||
    "'Source Serif 4', Georgia, serif";

  const previewTextDecoration = [
    underline || doubleUnderline || wordUnderline ? 'underline' : '',
    strike ? 'line-through' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[180] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Dialog Fon"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold">Dialog Fon &amp; Kesan Huruf</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Dialog Fon"
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-[#040D54]">
                Jenis Fon
              </label>
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value as SuratFontFamilyId)}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 text-xs font-bold text-[#040D54]"
              >
                {fontOptions.map((f) => (
                  <option key={f.val} value={f.val}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#040D54]">
                  Saiz Fon
                </label>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value as SuratFontSizeId)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 text-xs font-mono font-bold text-[#040D54]"
                >
                  {fontSizes.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-[#040D54]">
                  Warna Teks
                </label>
                <div className="flex items-center gap-1.5 min-h-[38px] px-2 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-7 h-7 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <span className="font-mono text-[11px] font-bold text-[#040D54] uppercase">
                    {color}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-extrabold text-[#040D54]">
              Gaya &amp; Kesan Huruf
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { label: 'Tebal (B)', active: bold, onToggle: () => setBold((v) => !v) },
                { label: 'Condong (I)', active: italic, onToggle: () => setItalic((v) => !v) },
                {
                  label: 'Garis Bawah',
                  active: underline,
                  onToggle: () => {
                    setUnderline((v) => !v);
                    setDoubleUnderline(false);
                    setWordUnderline(false);
                  },
                },
                {
                  label: 'Garis Ganda',
                  active: doubleUnderline,
                  onToggle: () => {
                    setDoubleUnderline((v) => !v);
                    setUnderline(false);
                    setWordUnderline(false);
                  },
                },
                {
                  label: 'Garis Perkataan',
                  active: wordUnderline,
                  onToggle: () => {
                    setWordUnderline((v) => !v);
                    setUnderline(false);
                    setDoubleUnderline(false);
                  },
                },
                { label: 'Coret (Strike)', active: strike, onToggle: () => setStrike((v) => !v) },
                {
                  label: 'Superskrip (x²)',
                  active: superscript,
                  onToggle: () => {
                    setSuperscript((v) => !v);
                    setSubscript(false);
                  },
                },
                {
                  label: 'Subskrip (x₂)',
                  active: subscript,
                  onToggle: () => {
                    setSubscript((v) => !v);
                    setSuperscript(false);
                  },
                },
                {
                  label: 'HURUF BESAR',
                  active: allCaps,
                  onToggle: () => {
                    setAllCaps((v) => !v);
                    setSmallCaps(false);
                  },
                },
                {
                  label: 'Small Caps',
                  active: smallCaps,
                  onToggle: () => {
                    setSmallCaps((v) => !v);
                    setAllCaps(false);
                  },
                },
                {
                  label: 'Teks Tersembunyi',
                  active: hiddenText,
                  onToggle: () => setHiddenText((v) => !v),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onToggle}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                    item.active
                      ? 'bg-[#3B71F6] text-white border-[#040D54] shadow-xs'
                      : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-[#EEF2FF]/45 p-3.5 text-center">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-1.5">
              Pratonton Teks
            </span>
            <p
              style={{
                fontFamily: selectedFontCss,
                fontSize,
                color,
                fontWeight: bold ? 700 : 400,
                fontStyle: italic ? 'italic' : 'normal',
                textDecoration: previewTextDecoration || 'none',
                textDecorationStyle: doubleUnderline ? 'double' : 'solid',
                textTransform: allCaps ? 'uppercase' : 'none',
                fontVariant: smallCaps ? 'small-caps' : 'normal',
                verticalAlign: superscript ? 'super' : subscript ? 'sub' : 'baseline',
                opacity: hiddenText ? 0.35 : 1,
                borderBottom: hiddenText ? '1px dotted #475569' : undefined,
              }}
              className="inline-block px-2 py-1"
            >
              Contoh Format Surat Rasmi 123
            </p>
          </div>
        </div>

        <div className="px-4 py-3 bg-[#EEF2FF]/50 border-t border-indigo-100 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClearCharFormat();
              onClose();
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-[#040D54] hover:bg-indigo-50 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#3B71F6]" />
            <span>Padam Format</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-[#040D54] hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onApply({
                  fontFamily,
                  fontSize,
                  color,
                  bold,
                  italic,
                  underline,
                  doubleUnderline,
                  wordUnderline,
                  strike,
                  superscript,
                  subscript,
                  allCaps,
                  smallCaps,
                  hiddenText,
                });
                onClose();
              }}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold shadow-sm cursor-pointer"
            >
              Terapkan Fon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. PANEL GAYA (STYLES PANE: Normal, Heading 1, Heading 2, Heading 3)
 * ==========================================================================*/
interface SuratStylesPaneProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyStyle: (styleKey: 'normal' | 'h1' | 'h2' | 'h3') => void;
}

export const SuratStylesPane: React.FC<SuratStylesPaneProps> = ({
  isOpen,
  onClose,
  onApplyStyle,
}) => {
  if (!isOpen) return null;

  const styles: Array<{
    key: 'normal' | 'h1' | 'h2' | 'h3';
    name: string;
    desc: string;
    sampleClass: string;
  }> = [
    {
      key: 'normal',
      name: 'Normal',
      desc: 'Teks perenggan piawai dokumen (12pt, biasa)',
      sampleClass: 'text-sm font-normal text-[#0A0A0A]',
    },
    {
      key: 'h1',
      name: 'Tajuk 1 (Heading 1)',
      desc: 'Tajuk utama bahagian — dikesan automatik untuk Isi Kandungan (TOC)',
      sampleClass: 'text-xl font-extrabold text-[#040D54]',
    },
    {
      key: 'h2',
      name: 'Tajuk 2 (Heading 2)',
      desc: 'Subtajuk peringkat kedua — dimasukkan ke Isi Kandungan (TOC)',
      sampleClass: 'text-base font-bold text-[#1E3A8A]',
    },
    {
      key: 'h3',
      name: 'Tajuk 3 (Heading 3)',
      desc: 'Subtajuk peringkat ketiga — dimasukkan ke Isi Kandungan (TOC)',
      sampleClass: 'text-sm font-bold text-[#3B71F6]',
    },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[180] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Panel Gaya Dokumen"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold">Panel Gaya &amp; Tajuk</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Gaya"
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          <p className="text-xs text-slate-600">
            Letakkan kursor pada baris atau pilih teks, kemudian ketik gaya di bawah. Tajuk 1–3 turut menjana Isi Kandungan Automatik (TOC).
          </p>
          {styles.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                onApplyStyle(s.key);
                onClose();
              }}
              className="w-full text-left p-3 rounded-2xl border-2 border-indigo-200 bg-white hover:bg-[#EEF2FF] hover:border-[#3B71F6] transition-all cursor-pointer space-y-0.5"
            >
              <div className={s.sampleClass}>{s.name}</div>
              <div className="text-[11px] text-slate-500">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. PEMILIH SIMBOL VISUAL (PENGGANTI ALT CODE UNTUK TELEFON PINTAR)
 * ==========================================================================*/
interface SuratSymbolItem {
  char: string;
  name: string;
}

const SYMBOL_CATEGORIES: Array<{
  id: 'currency' | 'math' | 'arrows';
  label: string;
  items: SuratSymbolItem[];
}> = [
  {
    id: 'currency',
    label: 'Mata Wang & Hak Cipta',
    items: [
      { char: '$', name: 'Dolar' },
      { char: '¢', name: 'Sen' },
      { char: '€', name: 'Euro' },
      { char: '£', name: 'Paun' },
      { char: '¥', name: 'Yen / Yuan' },
      { char: '©', name: 'Hak Cipta' },
      { char: '®', name: 'Berdaftar' },
      { char: '™', name: 'Tanda Dagangan' },
    ],
  },
  {
    id: 'math',
    label: 'Matematik',
    items: [
      { char: '×', name: 'Darab' },
      { char: '÷', name: 'Bahagi' },
      { char: '±', name: 'Tambah Tolak' },
      { char: '≠', name: 'Tidak Sama' },
      { char: '=', name: 'Sama Dengan' },
      { char: '<', name: 'Kurang Daripada' },
      { char: '>', name: 'Lebih Daripada' },
      { char: '≤', name: 'Kurang atau Sama' },
      { char: '≥', name: 'Lebih atau Sama' },
      { char: '∞', name: 'Infiniti' },
      { char: '√', name: 'Punca Kuasa' },
      { char: '∑', name: 'Jumlah Sigma' },
    ],
  },
  {
    id: 'arrows',
    label: 'Anak Panah & Tanda',
    items: [
      { char: '→', name: 'Anak Panah Kanan' },
      { char: '←', name: 'Anak Panah Kiri' },
      { char: '↑', name: 'Anak Panah Atas' },
      { char: '↓', name: 'Anak Panah Bawah' },
      { char: '↔', name: 'Dua Arah' },
      { char: '↵', name: 'Baris Baharu' },
      { char: '★', name: 'Bintang Penuh' },
      { char: '☆', name: 'Bintang Kosong' },
      { char: '✓', name: 'Semak' },
      { char: '✔', name: 'Semak Tebal' },
      { char: '✕', name: 'Pangkah' },
      { char: '☑', name: 'Kotak Bertanda' },
      { char: '☐', name: 'Kotak Kosong' },
      { char: '•', name: 'Bullet Bulat' },
      { char: '▪', name: 'Bullet Petak' },
      { char: '○', name: 'Bulatan Kosong' },
      { char: '♥', name: 'Hati' },
      { char: '♦', name: 'Berlian' },
      { char: '♣', name: 'Kelawar' },
      { char: '♠', name: 'Daun Terup' },
      { char: '♪', name: 'Nota Muzik' },
      { char: '☀', name: 'Matahari' },
      { char: '✉', name: 'Sampul Surat' },
      { char: '✂', name: 'Gunting' },
      { char: '☎', name: 'Telefon' },
      { char: '⚡', name: 'Kilat' },
    ],
  },
];

interface SuratSymbolPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertSymbol: (symbol: string) => void;
}

export const SuratSymbolPickerModal: React.FC<SuratSymbolPickerModalProps> = ({
  isOpen,
  onClose,
  onInsertSymbol,
}) => {
  const [activeCat, setActiveCat] = useState<'all' | 'currency' | 'math' | 'arrows'>('all');
  const [recent, setRecent] = useState<string[]>(['©', '®', '™', '✓', '→', '±']);
  const [autoClose, setAutoClose] = useState(false);

  if (!isOpen) return null;

  const visibleCategories =
    activeCat === 'all'
      ? SYMBOL_CATEGORIES
      : SYMBOL_CATEGORIES.filter((c) => c.id === activeCat);

  const handlePick = (char: string) => {
    onInsertSymbol(char);
    setRecent((prev) => [char, ...prev.filter((c) => c !== char)].slice(0, 8));
    if (autoClose) onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[185] bg-[#040D54]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pemilih Simbol Visual"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[85vh] flex flex-col rounded-t-[26px] sm:rounded-[24px] bg-white border-t-2 sm:border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold">Pemilih Simbol Visual</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pemilih Simbol"
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Bar */}
        <div className="px-4 pt-3 pb-2 border-b border-indigo-100 bg-[#EEF2FF]/60 flex flex-nowrap items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'currency', label: 'Mata Wang & Hak Cipta' },
              { id: 'math', label: 'Matematik' },
              { id: 'arrows', label: 'Anak Panah & Tanda' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCat(tab.id)}
              className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                activeCat === tab.id
                  ? 'bg-[#3B71F6] text-white border-[#040D54] shadow-xs'
                  : 'bg-white text-[#040D54] border-indigo-200 hover:bg-indigo-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Kerap Digunakan */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold text-[#040D54]">
              Kerap Digunakan
            </span>
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1">
              {recent.map((ch) => (
                <button
                  key={`recent-${ch}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handlePick(ch)}
                  className="w-10 h-10 rounded-xl border border-indigo-200 bg-[#EEF2FF]/70 hover:bg-[#3B71F6] hover:text-white text-[#040D54] text-lg font-bold flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          {visibleCategories.map((cat) => (
            <div key={cat.id} className="space-y-2">
              <h4 className="text-xs font-extrabold text-[#040D54] border-b border-indigo-100 pb-1">
                {cat.label}
              </h4>
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                {cat.items.map((sym) => (
                  <button
                    key={`${cat.id}-${sym.char}`}
                    type="button"
                    title={sym.name}
                    aria-label={`Sisip simbol ${sym.name} (${sym.char})`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handlePick(sym.char)}
                    className="min-h-[52px] rounded-xl border-2 border-indigo-100 bg-white hover:bg-[#3B71F6] hover:text-white hover:border-[#040D54] active:scale-95 text-[#040D54] flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer p-1"
                  >
                    <span className="text-xl leading-none font-semibold">{sym.char}</span>
                    <span className="text-[8.5px] leading-tight truncate max-w-full opacity-75">
                      {sym.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-2.5 bg-[#EEF2FF]/60 border-t border-indigo-100 flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#040D54] cursor-pointer">
            <input
              type="checkbox"
              checked={autoClose}
              onChange={(e) => setAutoClose(e.target.checked)}
              className="accent-[#3B71F6] w-4 h-4 rounded"
            />
            <span>Tutup automatik selepas sisip</span>
          </label>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[34px] px-4 py-1 rounded-xl bg-[#3B71F6] text-white text-xs font-extrabold hover:bg-[#2952C2] cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. DIALOG KIRA PERKATAAN (WORD COUNT — Ctrl+Shift+G)
 * ==========================================================================*/
interface SuratWordCountModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageCount: number;
  allPlainText: string;
  paragraphCount: number;
}

export const SuratWordCountModal: React.FC<SuratWordCountModalProps> = ({
  isOpen,
  onClose,
  pageCount,
  allPlainText,
  paragraphCount,
}) => {
  const stats = useMemo(() => {
    const clean = allPlainText.replace(/\u200B/g, '').trim();
    const words = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
    const charsWithSpaces = clean.length;
    const charsNoSpaces = clean.replace(/\s+/g, '').length;
    const lines = clean ? Math.max(paragraphCount, Math.ceil(charsWithSpaces / 78)) : 0;
    const readingMins = Math.max(1, Math.ceil(words / 200));
    return { words, charsWithSpaces, charsNoSpaces, lines, readingMins };
  }, [allPlainText, paragraphCount]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[185] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Kira Perkataan"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSearch className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold">Statistik &amp; Kira Perkataan</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kira Perkataan"
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2">
          {[
            { label: 'Halaman', val: pageCount },
            { label: 'Perkataan', val: stats.words },
            { label: 'Aksara (tanpa ruang)', val: stats.charsNoSpaces },
            { label: 'Aksara (dengan ruang)', val: stats.charsWithSpaces },
            { label: 'Perenggan', val: paragraphCount },
            { label: 'Anggaran Baris', val: stats.lines },
            { label: 'Anggaran Masa Bacaan', val: `~${stats.readingMins} minit` },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EEF2FF]/60 border border-indigo-100"
            >
              <span className="text-xs font-bold text-[#040D54]">{row.label}</span>
              <span className="font-mono text-sm font-extrabold text-[#3B71F6]">
                {row.val}
              </span>
            </div>
          ))}
        </div>

        <div className="px-4 py-3 bg-white border-t border-indigo-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-5 py-1.5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. DIALOG PERGI KE HALAMAN (GO TO PAGE — Ctrl+G)
 * ==========================================================================*/
interface SuratGoToPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalPages: number;
  activePageIndex: number;
  onGoToPage: (pageIndex: number) => void;
}

export const SuratGoToPageModal: React.FC<SuratGoToPageModalProps> = ({
  isOpen,
  onClose,
  totalPages,
  activePageIndex,
  onGoToPage,
}) => {
  const [pageInput, setPageInput] = useState(String(activePageIndex + 1));

  useEffect(() => {
    if (isOpen) {
      setPageInput(String(activePageIndex + 1));
    }
  }, [isOpen, activePageIndex]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.max(1, Math.min(totalPages, Number(pageInput) || 1));
    onGoToPage(num - 1);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[185] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pergi ke Halaman"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[24px] bg-white border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-extrabold">Pergi ke Halaman</span>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#040D54]">
              Nombor Halaman (1 hingga {totalPages}):
            </label>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              autoFocus
              className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 font-mono text-sm font-bold text-[#040D54]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: totalPages }, (_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onGoToPage(idx);
                  onClose();
                }}
                className={`min-h-[34px] min-w-[40px] px-2.5 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                  idx === activePageIndex
                    ? 'bg-[#3B71F6] text-white border-[#040D54]'
                    : 'bg-white text-[#040D54] border-indigo-200 hover:bg-[#EEF2FF]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] px-4 rounded-xl bg-white border border-indigo-200 text-xs font-bold text-[#040D54] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[36px] px-5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold cursor-pointer"
            >
              Pergi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. PANEL KOMEN DOKUMEN (Alt+Ctrl+M)
 * ==========================================================================*/
interface SuratCommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  comments: SuratCommentItem[];
  selectedQuote: string;
  authorName: string;
  onAddComment: (text: string, quote: string) => void;
  onToggleResolve: (id: string) => void;
  onDeleteComment: (id: string) => void;
}

export const SuratCommentsModal: React.FC<SuratCommentsModalProps> = ({
  isOpen,
  onClose,
  comments,
  selectedQuote,
  authorName,
  onAddComment,
  onToggleResolve,
  onDeleteComment,
}) => {
  const [draft, setDraft] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddComment(trimmed, selectedQuote);
    setDraft('');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[185] bg-[#040D54]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Komen Dokumen"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-[26px] sm:rounded-[24px] bg-white border-t-2 sm:border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold">
              Komen &amp; Semakan ({comments.length})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-b border-indigo-100 bg-[#EEF2FF]/50 space-y-2">
          {selectedQuote && (
            <div className="text-[11px] px-2.5 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-900 italic truncate">
              Petikan: &ldquo;{selectedQuote}&rdquo;
            </div>
          )}
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Tambah komen baharu sebagai ${authorName || 'Pengguna'}...`}
            className="w-full px-3 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-medium text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold cursor-pointer"
            >
              + Tambah Komen
            </button>
          </div>
        </form>

        <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
          {comments.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-6">
              Tiada komen lagi. Tambah nota semakan di atas.
            </p>
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className={`p-3 rounded-2xl border-2 space-y-1.5 ${
                  c.resolved
                    ? 'border-emerald-200 bg-emerald-50/40 opacity-80'
                    : 'border-indigo-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#040D54]">
                    {c.author}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {c.createdAt}
                  </span>
                </div>
                {c.quote && (
                  <div className="text-[11px] text-indigo-700 bg-[#EEF2FF]/70 px-2 py-1 rounded-lg italic">
                    &ldquo;{c.quote}&rdquo;
                  </div>
                )}
                <p className="text-xs text-slate-800 whitespace-pre-wrap">{c.text}</p>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleResolve(c.id)}
                    className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer ${
                      c.resolved
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{c.resolved ? 'Selesai' : 'Tanda Selesai'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteComment(c.id)}
                    className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Padam</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. SEMAK EJAAN & TATABAHASA (F7) + TESAURUS (Shift+F7)
 * ==========================================================================*/
const COMMON_TYPO_MAP: Record<string, { suggestion: string; reason: string }> = {
  terimakasih: { suggestion: 'terima kasih', reason: 'Ejaan dua patah perkataan' },
  diatas: { suggestion: 'di atas', reason: 'Kata sendi nama "di" dipisahkan' },
  didalam: { suggestion: 'di dalam', reason: 'Kata sendi nama "di" dipisahkan' },
  dibawah: { suggestion: 'di bawah', reason: 'Kata sendi nama "di" dipisahkan' },
  disini: { suggestion: 'di sini', reason: 'Kata sendi nama "di" dipisahkan' },
  disana: { suggestion: 'di sana', reason: 'Kata sendi nama "di" dipisahkan' },
  kerjasam: { suggestion: 'kerjasama', reason: 'Salah ejaan' },
  mesyurat: { suggestion: 'mesyuarat', reason: 'Salah ejaan' },
  maklmat: { suggestion: 'maklumat', reason: 'Salah ejaan' },
  perhatan: { suggestion: 'perhatian', reason: 'Salah ejaan' },
  keranna: { suggestion: 'kerana', reason: 'Salah ejaan' },
  krana: { suggestion: 'kerana', reason: 'Singkatan tidak rasmi' },
  dgn: { suggestion: 'dengan', reason: 'Singkatan tidak rasmi' },
  yg: { suggestion: 'yang', reason: 'Singkatan tidak rasmi' },
  utk: { suggestion: 'untuk', reason: 'Singkatan tidak rasmi' },
  tdk: { suggestion: 'tidak', reason: 'Singkatan tidak rasmi' },
  kpd: { suggestion: 'kepada', reason: 'Singkatan tidak rasmi' },
  drpd: { suggestion: 'daripada', reason: 'Singkatan tidak rasmi' },
  trdapat: { suggestion: 'terdapat', reason: 'Salah ejaan' },
  pelabagai: { suggestion: 'pelbagai', reason: 'Salah ejaan' },
  selasaikan: { suggestion: 'selesaikan', reason: 'Salah ejaan' },
  recieve: { suggestion: 'receive', reason: 'Salah ejaan Inggeris' },
  seperate: { suggestion: 'separate', reason: 'Salah ejaan Inggeris' },
  occured: { suggestion: 'occurred', reason: 'Salah ejaan Inggeris' },
  untill: { suggestion: 'until', reason: 'Salah ejaan Inggeris' },
  definately: { suggestion: 'definitely', reason: 'Salah ejaan Inggeris' },
  goverment: { suggestion: 'government', reason: 'Salah ejaan Inggeris' },
  managment: { suggestion: 'management', reason: 'Salah ejaan Inggeris' },
  teh: { suggestion: 'the', reason: 'Salah ejaan Inggeris' },
};

const THESAURUS_DICT: Record<string, string[]> = {
  penting: ['utama', 'mustahak', 'signifikan', 'kritikal', 'primer'],
  besar: ['luas', 'agung', 'utama', 'hebat', 'meluas'],
  baik: ['elok', 'cemerlang', 'bermutu', 'unggul', 'positif'],
  cepat: ['pantas', 'segera', 'lekas', 'tangkas', 'lancar'],
  segera: ['pantas', 'serta-merta', 'secepat mungkin', 'tanpa berlengah'],
  bantuan: ['sokongan', 'pertolongan', 'sumbangan', 'tajaan', 'khidmat'],
  cadangan: ['usul', 'syor', 'saranan', 'pandangan', 'idea'],
  keputusan: ['ketetapan', 'resolusi', 'hasil', 'rumusan', 'muktamad'],
  tindakan: ['langkah', 'usaha', 'pelaksanaan', 'inisiatif', 'operasi'],
  maklum: ['sedia maklum', 'ketahui', 'faham', 'jelas', 'perhatian'],
  mohon: ['memohon', 'merayu', 'meminta', 'mengharapkan', 'mencadangkan'],
  kerjasama: ['kolaborasi', 'muafakat', 'gandingan', 'sinergi', 'sokongan'],
  perhatian: ['tumpuan', 'pertimbangan', 'keprihatinan', 'fokus'],
  jemputan: ['undangan', 'pelawaan', 'panggilan', 'ajakan'],
  mesyuarat: ['perbincangan', 'sidang', 'taklimat', 'rundingan', 'persidangan'],
  laporan: ['penyata', 'dokumen', 'rekod', 'rumusan', 'kertas kerja'],
  rasmi: ['formal', 'sah', 'berdaftar', 'diperakui'],
  sukacita: ['gembira', 'berbesar hati', 'berbahagia', 'senang hati'],
  dukacita: ['kesal', 'sedih', 'kecewa', 'terkilan'],
  hormat: ['takzim', 'mulia', 'berbudi', 'sopan'],
  tujuan: ['matlamat', 'objektif', 'hasrat', 'sasaran', 'maksud'],
  masalah: ['isu', 'kekangan', 'cabaran', 'halangan', 'kesulitan'],
  penyelesaian: ['jalan keluar', 'penawar', 'langkah mitigasi', 'peleraian'],
  sedia: ['bersedia', 'sanggup', 'berlapang dada', 'siap siaga'],
  terima: ['sambut', 'peroleh', 'luluskan', 'setujui'],
  important: ['essential', 'crucial', 'vital', 'significant', 'key'],
  good: ['excellent', 'effective', 'favorable', 'positive', 'reliable'],
  fast: ['rapid', 'swift', 'prompt', 'expedited', 'immediate'],
  help: ['assist', 'support', 'facilitate', 'aid', 'contribute'],
  request: ['apply', 'propose', 'solicit', 'inquire', 'seek'],
  meeting: ['conference', 'briefing', 'session', 'discussion', 'assembly'],
  report: ['statement', 'summary', 'brief', 'record', 'document'],
  official: ['formal', 'authorized', 'certified', 'approved'],
  urgent: ['immediate', 'priority', 'pressing', 'time-sensitive'],
};

interface SpellIssue {
  id: string;
  found: string;
  suggestion: string;
  reason: string;
}

interface SuratSpellThesaurusModalProps {
  isOpen: boolean;
  initialTab: 'spell' | 'thesaurus';
  onClose: () => void;
  documentText: string;
  initialLookupWord: string;
  onReplaceText: (findText: string, replaceText: string) => void;
  onInsertSynonym: (word: string) => void;
}

export const SuratSpellThesaurusModal: React.FC<SuratSpellThesaurusModalProps> = ({
  isOpen,
  initialTab,
  onClose,
  documentText,
  initialLookupWord,
  onReplaceText,
  onInsertSynonym,
}) => {
  const [tab, setTab] = useState<'spell' | 'thesaurus'>(initialTab);
  const [lookupQuery, setLookupQuery] = useState(initialLookupWord);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      if (initialLookupWord) setLookupQuery(initialLookupWord);
    }
  }, [isOpen, initialTab, initialLookupWord]);

  const issues = useMemo<SpellIssue[]>(() => {
    const foundList: SpellIssue[] = [];
    const seen = new Set<string>();
    const clean = documentText.replace(/\u200B/g, '');

    // 1. Repeated consecutive words
    const dupRegex = /\b([A-Za-zÀ-ÿ]+)\s+\1\b/gi;
    let match: RegExpExecArray | null;
    while ((match = dupRegex.exec(clean)) !== null) {
      const key = `dup:${match[0].toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        foundList.push({
          id: key,
          found: match[0],
          suggestion: match[1],
          reason: 'Perkataan berulang berturut-turut',
        });
      }
    }

    // 2. Common BM & EN misspellings / informal abbreviations
    const wordRegex = /\b[A-Za-zÀ-ÿ]+\b/g;
    while ((match = wordRegex.exec(clean)) !== null) {
      const rawWord = match[0];
      const lower = rawWord.toLowerCase();
      const entry = COMMON_TYPO_MAP[lower];
      if (entry) {
        const key = `typo:${rawWord}`;
        if (!seen.has(key)) {
          seen.add(key);
          const preserveCase =
            rawWord[0] === rawWord[0].toUpperCase()
              ? entry.suggestion.charAt(0).toUpperCase() + entry.suggestion.slice(1)
              : entry.suggestion;
          foundList.push({
            id: key,
            found: rawWord,
            suggestion: preserveCase,
            reason: entry.reason,
          });
        }
      }
    }

    // 3. Double spaces
    if (/ {2,}/.test(clean)) {
      foundList.push({
        id: 'double-space',
        found: '  ',
        suggestion: ' ',
        reason: 'Ruang kosong berganda dikesan',
      });
    }

    return foundList;
  }, [documentText]);

  const thesaurusMatches = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) {
      return Object.entries(THESAURUS_DICT).slice(0, 8);
    }
    const exact = THESAURUS_DICT[q];
    if (exact) return [[q, exact] as [string, string[]]];
    return Object.entries(THESAURUS_DICT)
      .filter(
        ([k, syns]) =>
          k.includes(q) || syns.some((s) => s.toLowerCase().includes(q))
      )
      .slice(0, 10);
  }, [lookupQuery]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[185] bg-[#040D54]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Semak Ejaan dan Tesaurus"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-[26px] sm:rounded-[24px] bg-white border-t-2 sm:border-2 border-[#3B71F6] shadow-[0_24px_60px_rgba(4,13,84,0.34)] overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#040D54] via-[#1B3B8B] to-[#3B71F6] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {tab === 'spell' ? (
              <SpellCheck className="w-4 h-4 shrink-0" />
            ) : (
              <BookOpen className="w-4 h-4 shrink-0" />
            )}
            <span className="text-sm font-extrabold">
              {tab === 'spell'
                ? 'Semak Ejaan & Tatabahasa'
                : 'Tesaurus & Sinonim'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-3 pb-2 border-b border-indigo-100 bg-[#EEF2FF]/60 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('spell')}
            className={`flex-1 min-h-[36px] rounded-xl text-xs font-extrabold border cursor-pointer ${
              tab === 'spell'
                ? 'bg-[#3B71F6] text-white border-[#040D54]'
                : 'bg-white text-[#040D54] border-indigo-200 hover:bg-indigo-50'
            }`}
          >
            Ejaan &amp; Tatabahasa ({issues.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('thesaurus')}
            className={`flex-1 min-h-[36px] rounded-xl text-xs font-extrabold border cursor-pointer ${
              tab === 'thesaurus'
                ? 'bg-[#3B71F6] text-white border-[#040D54]'
                : 'bg-white text-[#040D54] border-indigo-200 hover:bg-indigo-50'
            }`}
          >
            Tesaurus (Sinonim)
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {tab === 'spell' ? (
            issues.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="text-sm font-extrabold text-[#040D54]">
                  Tiada ralat ejaan atau tatabahasa ditemui!
                </p>
                <p className="text-xs text-slate-500">
                  Dokumen anda kelihatan kemas dan bebas daripada kesalahan lazim.
                </p>
              </div>
            ) : (
              issues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-3 rounded-2xl border-2 border-indigo-100 bg-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 font-mono text-xs font-bold line-through">
                        {issue.found === '  ' ? '[Ruang Berganda]' : issue.found}
                      </span>
                      <span className="text-slate-400 text-xs">→</span>
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 font-mono text-xs font-bold">
                        {issue.suggestion === ' ' ? '[Satu Ruang]' : issue.suggestion}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{issue.reason}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onReplaceText(issue.found, issue.suggestion)}
                    className="min-h-[34px] px-3 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Betulkan
                  </button>
                </div>
              ))
            )
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-indigo-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Cari perkataan (cth: penting, cadangan, kerjasama, urgent)..."
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 text-xs font-semibold text-[#040D54]"
                />
              </div>
              {thesaurusMatches.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-6">
                  Tiada padanan sinonim ditemui untuk &ldquo;{lookupQuery}&rdquo;. Cuba kata dasar Bahasa Melayu atau Inggeris.
                </p>
              ) : (
                thesaurusMatches.map(([word, syns]) => (
                  <div
                    key={word}
                    className="p-3 rounded-2xl border border-indigo-200 bg-[#EEF2FF]/35 space-y-2"
                  >
                    <div className="text-xs font-extrabold text-[#040D54] capitalize">
                      {word}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {syns.map((syn) => (
                        <button
                          key={syn}
                          type="button"
                          onClick={() => {
                            onInsertSynonym(syn);
                            onClose();
                          }}
                          className="min-h-[30px] px-2.5 py-1 rounded-xl bg-white hover:bg-[#3B71F6] hover:text-white text-[#040D54] border border-indigo-200 text-xs font-bold transition-colors cursor-pointer"
                        >
                          {syn}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
