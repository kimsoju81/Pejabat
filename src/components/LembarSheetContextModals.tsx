import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Pencil,
  Copy,
  Code2,
  Lock,
  Unlock,
  Palette,
  EyeOff,
  Eye,
  CheckSquare,
  Play,
  Sparkles,
  RefreshCw,
  Save,
  Zap,
  Link2,
  SquarePlus,
} from 'lucide-react';
import {
  LembarCustomMacro,
  LembarSheetData,
  LukisShapeItem,
} from '../types/pejabat';

export const TAB_COLOR_SWATCHES = [
  { hex: '#179448', label: 'Hijau' },
  { hex: '#2563EB', label: 'Biru' },
  { hex: '#7C3AED', label: 'Ungu' },
  { hex: '#DC2626', label: 'Merah' },
  { hex: '#D97706', label: 'Jingga' },
  { hex: '#0D9488', label: 'Teal' },
  { hex: '#DB2777', label: 'Merah Jambu' },
  { hex: '#475569', label: 'Kelabu' },
];

export const ACTIVE_ROW_HIGHLIGHT_SWATCHES = [
  { hex: '#FEF9C3', text: '#854D0E', label: 'Kuning Lembut' },
  { hex: '#DCFCE7', text: '#166534', label: 'Hijau Lembut' },
  { hex: '#DBEAFE', text: '#1E40AF', label: 'Biru Lembut' },
  { hex: '#F3E8FF', text: '#6B21A8', label: 'Ungu Lembut' },
  { hex: '#FFE4E6', text: '#9F1239', label: 'Merah Jambu' },
  { hex: '#FFEDD5', text: '#9A3412', label: 'Jingga Lembut' },
];

export const DEFAULT_SELECTION_SCRIPT = `// Dijalankan setiap kali sel dipilih (onSelectionChange)
// Pemboleh ubah: event ({ row, col, address, value, sheetName, sheets })
// Merentas helaian: api.getSheets(), api.getActiveSheet(), api.setActiveSheet(nama)
// Baca/Tulis: api.getCell(addr, sheet?), api.getRawCell(addr, sheet?), api.setCell(addr, val, sheet?)
// Lain-lain: api.setFormula(addr, f, sheet?), api.setStyle(range, style, sheet?), api.recalculate()

api.setHighlightRow(event.row, '#FEF9C3');
api.setStatus('Helaian: ' + event.sheetName + ' · Sel: ' + event.address);
`;

export const DEFAULT_CUSTOM_MACRO = `// Makro JavaScript (Luar Talian) — Akses Penuh Merentas Helaian
// api.getSheets() | api.getActiveSheet() | api.setActiveSheet(nama)
// api.getCell(sel, helaian?) | api.getRawCell(sel, helaian?)
// api.setCell(sel, nilai, helaian?) | api.setFormula(sel, '=SUM(C2:C6)', helaian?)
// api.setStyle(julat, { bg, color, bold, border }, helaian?)
// api.mergeCells('A1:E1', helaian?) | api.addSheet(nama) | api.setColumnWidth(lajur, px, helaian?)
// api.recalculate() // Kira semula Calc_Data & kemas kini graf Dashboard automatik

const senarai = api.getSheets();
api.recalculate();
api.setStatus('Disambungkan ke ' + senarai.length + ' helaian: ' + senarai.join(', '));
`;

export const PROJECT_TRACKER_MACRO_TEMPLATE = `// Templat Makro: Penjejak Projek & Papan Pemuka (Offline JS)
api.addSheet('Penjejak Projek');

// 1. Laras lebar lajur utama
api.setColumnWidth('A', 72);
api.setColumnWidth('B', 230);
api.setColumnWidth('C', 135);
api.setColumnWidth('D', 120);
api.setColumnWidth('E', 130);
api.setColumnWidth('F', 115);

// 2. Sepanduk Tajuk Papan Pemuka
api.mergeCells('A1:F1');
api.setCell('A1', 'PAPAN PEMUKA & PENJEJAK PROJEK');
api.setStyle('A1:F1', {
  bg: '#064E3B',
  color: '#FFFFFF',
  bold: true,
  align: 'center',
  fontSize: 14,
  border: '1px solid #064E3B',
});

// 3. Kad KPI Ringkasan (Formula Dinamik)
api.setCell('A3', 'JUMLAH');
api.setCell('B3', 'SELESAI');
api.setCell('C3', 'DALAM PROSES');
api.setCell('D3', 'BELUM MULA');
api.mergeCells('E3:F3');
api.setCell('E3', 'PURATA KEMAJUAN (%)');
api.setStyle('A3:F3', {
  bg: '#ECFDF5',
  color: '#064E3B',
  bold: true,
  align: 'center',
  border: '1px solid #A7F3D0',
});

api.setFormula('A4', '=COUNTA(B7:B13)');
api.setFormula('B4', '=COUNTIF(E7:E13,"Selesai")');
api.setFormula('C4', '=COUNTIF(E7:E13,"Dalam Proses")');
api.setFormula('D4', '=COUNTIF(E7:E13,"Belum Mula")');
api.mergeCells('E4:F4');
api.setFormula('E4', '=ROUND(AVERAGE(F7:F13),0)');

api.setStyle('A4', { bg: '#FFFFFF', color: '#040D54', bold: true, align: 'center', fontSize: 13, border: '1px solid #CBD5E1' });
api.setStyle('B4', { bg: '#DCFCE7', color: '#166534', bold: true, align: 'center', fontSize: 13, border: '1px solid #86EFAC' });
api.setStyle('C4', { bg: '#FEF9C3', color: '#854D0E', bold: true, align: 'center', fontSize: 13, border: '1px solid #FDE047' });
api.setStyle('D4', { bg: '#FFE4E6', color: '#9F1239', bold: true, align: 'center', fontSize: 13, border: '1px solid #FDA4AF' });
api.setStyle('E4:F4', { bg: '#D1FAE5', color: '#065F46', bold: true, align: 'center', fontSize: 13, border: '1px solid #6EE7B7' });

// 4. Pengepala Jadual Tugasan
var tajuk = ['ID', 'Tugasan Projek', 'Pemilik', 'Tarikh Akhir', 'Status', 'Kemajuan (%)'];
var lajur = ['A', 'B', 'C', 'D', 'E', 'F'];
for (var c = 0; c < tajuk.length; c++) {
  api.setCell(lajur[c] + '6', tajuk[c]);
}
api.setStyle('A6:F6', {
  bg: '#179448',
  color: '#FFFFFF',
  bold: true,
  align: 'center',
  border: '1px solid #0F6B33',
});

// 5. Senarai Tugasan Sampel & Warna Status Automatik
var tugasan = [
  ['P-01', 'Kajian Keperluan & Skop', 'Aiman', '2026-05-05', 'Selesai', 100],
  ['P-02', 'Reka Bentuk Antaramuka UI', 'Nadia', '2026-05-12', 'Selesai', 100],
  ['P-03', 'Pembangunan Modul Utama', 'Farid', '2026-05-22', 'Dalam Proses', 70],
  ['P-04', 'Integrasi Laporan & Eksport', 'Siti', '2026-05-28', 'Dalam Proses', 45],
  ['P-05', 'Ujian Penerimaan Pengguna', 'Hafiz', '2026-06-04', 'Belum Mula', 0],
  ['P-06', 'Latihan Pasukan Operasi', 'Nadia', '2026-06-10', 'Belum Mula', 0],
  ['P-07', 'Pelancaran Rasmi Sistem', 'Aiman', '2026-06-15', 'Belum Mula', 0],
];

for (var i = 0; i < tugasan.length; i++) {
  var r = 7 + i;
  var rowBg = i % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
  for (var k = 0; k < 6; k++) {
    api.setCell(lajur[k] + r, tugasan[i][k]);
  }
  api.setStyle('A' + r + ':F' + r, {
    bg: rowBg,
    color: '#040D54',
    border: '1px solid #E2E8F0',
  });
  api.setStyle('A' + r, { align: 'center', bold: true });
  api.setStyle('D' + r, { align: 'center' });
  api.setStyle('F' + r, { align: 'center', bold: true });

  var st = tugasan[i][4];
  if (st === 'Selesai') {
    api.setStyle('E' + r, { bg: '#DCFCE7', color: '#166534', bold: true, align: 'center', border: '1px solid #86EFAC' });
  } else if (st === 'Dalam Proses') {
    api.setStyle('E' + r, { bg: '#FEF9C3', color: '#854D0E', bold: true, align: 'center', border: '1px solid #FDE047' });
  } else {
    api.setStyle('E' + r, { bg: '#FFE4E6', color: '#9F1239', bold: true, align: 'center', border: '1px solid #FDA4AF' });
  }
}

// 6. Baris Ringkasan Bawah
api.mergeCells('A14:D14');
api.setCell('A14', 'RINGKASAN KESELURUHAN TUGASAN');
api.setFormula('E14', '=COUNTA(B7:B13)');
api.setFormula('F14', '=ROUND(AVERAGE(F7:F13),0)');
api.setStyle('A14:F14', {
  bg: '#ECFDF5',
  color: '#064E3B',
  bold: true,
  align: 'center',
  border: '1px solid #179448',
});

api.recalculate();
api.setStatus('Templat Penjejak Projek & Papan Pemuka berjaya dijana!');
`;

export interface SheetContextMenuState {
  sheetIdx: number;
  x: number;
  y: number;
}

export const LembarSheetContextMenu: React.FC<{
  state: SheetContextMenuState | null;
  sheet: LembarSheetData | undefined;
  totalSheets: number;
  visibleSheetsCount: number;
  hiddenSheets: Array<{ idx: number; name: string }>;
  onClose: () => void;
  onInsert: (idx: number) => void;
  onDelete: (idx: number) => void;
  onRename: (idx: number) => void;
  onMoveOrCopy: (idx: number) => void;
  onViewCode: (idx: number) => void;
  onToggleProtect: (idx: number) => void;
  onSetTabColor: (idx: number, hex: string | undefined) => void;
  onHideSheet: (idx: number) => void;
  onUnhideSheet: (idx: number) => void;
  onSelectAllSheets: () => void;
}> = ({
  state,
  sheet,
  totalSheets,
  visibleSheetsCount,
  hiddenSheets,
  onClose,
  onInsert,
  onDelete,
  onRename,
  onMoveOrCopy,
  onViewCode,
  onToggleProtect,
  onSetTabColor,
  onHideSheet,
  onUnhideSheet,
  onSelectAllSheets,
}) => {
  const [showColors, setShowColors] = useState(false);
  const [showUnhide, setShowUnhide] = useState(false);

  useEffect(() => {
    setShowColors(false);
    setShowUnhide(false);
  }, [state?.sheetIdx, state?.x, state?.y]);

  if (!state || !sheet) return null;

  const isProtected = Boolean(sheet.protected);
  const canDelete = totalSheets > 1;
  const canHide = visibleSheetsCount > 1;

  return (
    <div
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="fixed inset-0 z-[140] bg-[#040D54]/25 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden text-[#040D54]"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {sheet.tabColor && (
              <span
                className="w-3 h-3 rounded-full border border-white/80 shrink-0"
                style={{ backgroundColor: sheet.tabColor }}
              />
            )}
            <span className="text-xs font-extrabold truncate">
              Menu Helaian: {sheet.name || `Helaian ${state.sheetIdx + 1}`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu helaian"
            className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="p-2 space-y-0.5 max-h-[68vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => {
              onInsert(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-xs font-bold flex items-center gap-2.5 text-left cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#179448] shrink-0" />
            <span>Sisip Helaian</span>
          </button>

          <button
            type="button"
            disabled={!canDelete}
            onClick={() => {
              onDelete(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 disabled:opacity-40 text-xs font-bold flex items-center gap-2.5 text-left text-rose-700 cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Padam Helaian</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onRename(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-xs font-bold flex items-center gap-2.5 text-left cursor-pointer"
          >
            <Pencil className="w-4 h-4 text-[#0F6B33] shrink-0" />
            <span>Tukar Nama</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onMoveOrCopy(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-xs font-bold flex items-center gap-2.5 text-left cursor-pointer"
          >
            <Copy className="w-4 h-4 text-[#0F6B33] shrink-0" />
            <span>Alih atau Salin</span>
          </button>

          <div className="my-1 border-t border-emerald-100" />

          <button
            type="button"
            onClick={() => {
              onViewCode(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl bg-emerald-50/70 hover:bg-emerald-100 text-xs font-extrabold flex items-center gap-2.5 text-left text-[#064E3B] cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-[#179448] shrink-0" />
            <span>Lihat Kod / Skrip</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleProtect(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-amber-50 text-xs font-bold flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              {isProtected ? (
                <Unlock className="w-4 h-4 text-amber-600 shrink-0" />
              ) : (
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span>
                {isProtected ? 'Buka Kunci Helaian' : 'Lindungi Helaian'}
              </span>
            </span>
            {isProtected && (
              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold">
                Kunci
              </span>
            )}
          </button>

          <div className="my-1 border-t border-emerald-100" />

          {/* Warna Tab */}
          <button
            type="button"
            onClick={() => setShowColors((v) => !v)}
            className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-xs font-bold flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Palette className="w-4 h-4 text-[#0F6B33] shrink-0" />
              <span>Warna Tab</span>
            </span>
            <span
              className="w-4 h-4 rounded-full border border-black/15"
              style={{ backgroundColor: sheet.tabColor || '#FFFFFF' }}
            />
          </button>

          {showColors && (
            <div className="px-2.5 py-2 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-2">
              <div className="grid grid-cols-4 gap-1.5">
                {TAB_COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    onClick={() => {
                      onSetTabColor(state.sheetIdx, sw.hex);
                      onClose();
                    }}
                    className={`h-7 rounded-lg border-2 cursor-pointer transition-transform active:scale-95 ${
                      sheet.tabColor === sw.hex
                        ? 'border-[#040D54] scale-105'
                        : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onSetTabColor(state.sheetIdx, undefined);
                  onClose();
                }}
                className="w-full py-1 text-[11px] font-bold bg-white border border-emerald-200 rounded-lg hover:bg-emerald-50 cursor-pointer"
              >
                Buang Warna Tab
              </button>
            </div>
          )}

          {/* Sorok / Tunjuk Helaian */}
          <button
            type="button"
            disabled={!canHide}
            onClick={() => {
              onHideSheet(state.sheetIdx);
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 disabled:opacity-40 text-xs font-bold flex items-center gap-2.5 text-left cursor-pointer disabled:cursor-not-allowed"
          >
            <EyeOff className="w-4 h-4 text-slate-600 shrink-0" />
            <span>Sorok Helaian</span>
          </button>

          {hiddenSheets.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowUnhide((v) => !v)}
                className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-xs font-bold flex items-center justify-between gap-2 text-left cursor-pointer text-[#0F6B33]"
              >
                <span className="flex items-center gap-2.5">
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>Tunjuk Helaian</span>
                </span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-[#064E3B] text-[10px] font-bold">
                  {hiddenSheets.length}
                </span>
              </button>
              {showUnhide && (
                <div className="px-2 py-1.5 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-1">
                  {hiddenSheets.map((hs) => (
                    <button
                      key={hs.idx}
                      type="button"
                      onClick={() => {
                        onUnhideSheet(hs.idx);
                        onClose();
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-100 text-xs font-bold text-left truncate cursor-pointer"
                    >
                      Tunjuk: {hs.name}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => {
              onSelectAllSheets();
              onClose();
            }}
            className="w-full px-3 py-2 rounded-xl hover:bg-emerald-50 text-xs font-bold flex items-center gap-2.5 text-left cursor-pointer"
          >
            <CheckSquare className="w-4 h-4 text-[#179448] shrink-0" />
            <span>Pilih Semua Helaian</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* MOVE OR COPY MODAL */
export const LembarMoveCopySheetModal: React.FC<{
  isOpen: boolean;
  sourceIdx: number;
  sheets: LembarSheetData[];
  onClose: () => void;
  onConfirm: (sourceIdx: number, targetIdx: number, isCopy: boolean) => void;
}> = ({ isOpen, sourceIdx, sheets, onClose, onConfirm }) => {
  const [targetIdx, setTargetIdx] = useState<number>(sheets.length);
  const [isCopy, setIsCopy] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      setTargetIdx(sheets.length);
      setIsCopy(true);
    }
  }, [isOpen, sheets.length]);

  if (!isOpen || !sheets[sourceIdx]) return null;
  const sourceName = sheets[sourceIdx].name || `Helaian ${sourceIdx + 1}`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[145] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden text-[#040D54]"
      >
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Copy className="w-4 h-4" />
            <span className="text-sm font-extrabold">Alih atau Salin</span>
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
          <div className="text-xs font-bold text-[#0F6B33]">
            Helaian sumber: <span className="text-[#040D54]">{sourceName}</span>
          </div>

          <label className="block text-xs font-bold space-y-1">
            <span>Letakkan sebelum helaian:</span>
            <select
              value={targetIdx}
              onChange={(e) => setTargetIdx(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white text-xs font-bold"
            >
              {sheets.map((sh, i) => (
                <option key={sh.id || i} value={i}>
                  Sebelum &ldquo;{sh.name || `Helaian ${i + 1}`}&rdquo;
                </option>
              ))}
              <option value={sheets.length}>(Ke kedudukan paling akhir)</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer p-2 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <input
              type="checkbox"
              checked={isCopy}
              onChange={(e) => setIsCopy(e.target.checked)}
              className="accent-[#179448] w-4 h-4"
            />
            <span>Cipta salinan (Salin helaian)</span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-bold bg-white border border-emerald-200 rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm(sourceIdx, targetIdx, isCopy);
                onClose();
              }}
              className="px-4 py-1.5 text-xs font-bold bg-[#179448] hover:bg-[#0F6B33] text-white rounded-xl cursor-pointer"
            >
              {isCopy ? 'Salin Helaian' : 'Alih Helaian'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* VIEW CODE / SCRIPT & OFFLINE MACRO MODAL */
export const LembarViewCodeModal: React.FC<{
  isOpen: boolean;
  initialTab?: 'quick' | 'editor' | 'macro';
  sheetName: string;
  autoRecalcOnSelect: boolean;
  autoHighlightActiveRow: boolean;
  activeRowHighlightColor: string;
  customScriptEnabled: boolean;
  customScriptCode: string;
  lastScriptStatus: string;
  macros: LembarCustomMacro[];
  shapes: LukisShapeItem[];
  allSheets?: string[];
  onClose: () => void;
  onChangeAutoRecalc: (enabled: boolean) => void;
  onChangeAutoHighlight: (enabled: boolean) => void;
  onChangeHighlightColor: (hex: string) => void;
  onChangeCustomScriptEnabled: (enabled: boolean) => void;
  onChangeCustomScriptCode: (code: string) => void;
  onTestRunScript: () => void;
  onSaveMacro: (macro: LembarCustomMacro) => LembarCustomMacro;
  onDeleteMacro: (macroId: string) => void;
  onRunMacroCode: (code: string, name?: string) => void;
  onInsertMacroButton: (macro: LembarCustomMacro) => void;
  onAssignMacroToShape: (shapeId: string, macroId: string | undefined) => void;
}> = ({
  isOpen,
  initialTab = 'quick',
  sheetName,
  autoRecalcOnSelect,
  autoHighlightActiveRow,
  activeRowHighlightColor,
  customScriptEnabled,
  customScriptCode,
  lastScriptStatus,
  macros,
  shapes,
  allSheets = [],
  onClose,
  onChangeAutoRecalc,
  onChangeAutoHighlight,
  onChangeHighlightColor,
  onChangeCustomScriptEnabled,
  onChangeCustomScriptCode,
  onTestRunScript,
  onSaveMacro,
  onDeleteMacro,
  onRunMacroCode,
  onInsertMacroButton,
  onAssignMacroToShape,
}) => {
  const [tab, setTab] = useState<'quick' | 'editor' | 'macro'>(initialTab);
  const [selectedMacroId, setSelectedMacroId] = useState<string | null>(null);
  const [macroNameDraft, setMacroNameDraft] = useState<string>('Makro 1');
  const [macroCodeDraft, setMacroCodeDraft] = useState<string>(DEFAULT_CUSTOM_MACRO);
  const [assignShapeId, setAssignShapeId] = useState<string>('');
  const [localNotice, setLocalNotice] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setLocalNotice('');
    if (macros.length > 0) {
      const existing =
        (selectedMacroId && macros.find((m) => m.id === selectedMacroId)) ||
        macros[0];
      setSelectedMacroId(existing.id);
      setMacroNameDraft(existing.name);
      setMacroCodeDraft(existing.code);
    } else {
      setSelectedMacroId(null);
      setMacroNameDraft('Penjejak Projek');
      setMacroCodeDraft(DEFAULT_CUSTOM_MACRO);
    }
    if (shapes.length > 0 && !shapes.some((s) => s.id === assignShapeId)) {
      setAssignShapeId(shapes[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const insertSnippet = (snippet: string) => {
    onChangeCustomScriptCode(
      customScriptCode.trim()
        ? `${customScriptCode.trim()}\n${snippet}`
        : snippet
    );
  };

  const insertMacroSnippet = (snippet: string) => {
    setMacroCodeDraft((prev) =>
      prev.trim() ? `${prev.trim()}\n${snippet}` : snippet
    );
  };

  const loadProjectTrackerTemplate = () => {
    setTab('macro');
    setSelectedMacroId(null);
    setMacroNameDraft('Penjejak Projek');
    setMacroCodeDraft(PROJECT_TRACKER_MACRO_TEMPLATE);
    setLocalNotice(
      'Kod templat Penjejak Projek dimuatkan — tekan "Jalankan Makro" untuk menjana helaian & papan pemuka.'
    );
  };

  const commitCurrentMacro = (): LembarCustomMacro => {
    const cleanName = macroNameDraft.trim() || `Makro ${macros.length + 1}`;
    const saved = onSaveMacro({
      id: selectedMacroId || `macro-${Date.now()}`,
      name: cleanName,
      code: macroCodeDraft,
      updatedAt: new Date().toLocaleTimeString('ms-MY', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
    });
    setSelectedMacroId(saved.id);
    setMacroNameDraft(saved.name);
    return saved;
  };

  const handleSelectSavedMacro = (macro: LembarCustomMacro) => {
    setSelectedMacroId(macro.id);
    setMacroNameDraft(macro.name);
    setMacroCodeDraft(macro.code);
    setLocalNotice('');
  };

  const handleNewMacroDraft = () => {
    setSelectedMacroId(null);
    setMacroNameDraft(`Makro ${macros.length + 1}`);
    setMacroCodeDraft(DEFAULT_CUSTOM_MACRO);
    setLocalNotice('Draf makro baharu sedia ditulis.');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[145] bg-[#040D54]/50 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white rounded-[22px] border-2 border-[#179448] shadow-2xl overflow-hidden text-[#040D54] max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#064E3B] via-[#0F6B33] to-[#179448] text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Code2 className="w-4 h-4 shrink-0" />
            <span className="text-sm font-extrabold truncate">
              Lihat Kod / Skrip &amp; Makro — {sheetName}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Lihat Kod"
            className="w-7 h-7 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Connected Workbook Sheets Indicator */}
        {allSheets.length > 0 && (
          <div className="px-3.5 py-1.5 bg-emerald-50/70 border-b border-emerald-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
            <span className="text-[10px] font-extrabold text-[#064E3B] whitespace-nowrap shrink-0">
              {allSheets.length} helaian bersambung:
            </span>
            {allSheets.map((sn) => (
              <span
                key={sn}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap shrink-0 border ${
                  sn === sheetName
                    ? 'bg-[#179448] text-white border-[#0F6B33]'
                    : 'bg-white text-[#065F46] border-emerald-200'
                }`}
              >
                {sn}
              </span>
            ))}
          </div>
        )}

        {/* Mode Switch Tabs: Suis Pantas | onSelectionChange | Makro Tersuai */}
        <div className="px-3.5 pt-3 pb-2 border-b border-emerald-100 grid grid-cols-3 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setTab('quick')}
            className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border-2 flex items-center justify-center gap-1 cursor-pointer transition-colors ${
              tab === 'quick'
                ? 'bg-[#179448] text-white border-[#0F6B33]'
                : 'bg-emerald-50/60 text-[#064E3B] border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Suis Pantas</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('editor')}
            className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border-2 flex items-center justify-center gap-1 cursor-pointer transition-colors ${
              tab === 'editor'
                ? 'bg-[#179448] text-white border-[#0F6B33]'
                : 'bg-emerald-50/60 text-[#064E3B] border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Acara Sel</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('macro')}
            className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border-2 flex items-center justify-center gap-1 cursor-pointer transition-colors ${
              tab === 'macro'
                ? 'bg-[#179448] text-white border-[#0F6B33]'
                : 'bg-emerald-50/60 text-[#064E3B] border-emerald-200 hover:bg-emerald-50'
            }`}
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              Makro{macros.length > 0 ? ` (${macros.length})` : ''}
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-4 space-y-3 overflow-y-auto flex-1">
          {tab === 'quick' && (
            <div className="space-y-3">
              {/* Toggle 1: Auto Recalculate on SelectionChange */}
              <div className="p-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-[#064E3B] flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-[#179448]" />
                    <span>Kira Semula Automatik bila Sel Dipilih</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Mengemas kini nilai formula rujukan aktif (<span className="font-mono">CELL(&quot;ROW&quot;)</span> &amp; <span className="font-mono">CELL(&quot;COL&quot;)</span>) serta Format Bersyarat setiap kali anda mengetik sel baharu.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoRecalcOnSelect}
                  onClick={() => onChangeAutoRecalc(!autoRecalcOnSelect)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                    autoRecalcOnSelect ? 'bg-[#179448]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      autoRecalcOnSelect ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2: Auto-Highlight Active Row (=ROW()=CELL("ROW")) */}
              <div className="p-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold text-[#064E3B] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#179448]" />
                      <span>Sorot Baris Aktif</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">
                      Padanan dinamik bagi peraturan <span className="font-mono font-bold text-[#0F6B33]">=ROW()=CELL(&quot;ROW&quot;)</span> — baris aktif bertukar warna serta-merta bila sel ditekan.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoHighlightActiveRow}
                    onClick={() => onChangeAutoHighlight(!autoHighlightActiveRow)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                      autoHighlightActiveRow ? 'bg-[#179448]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        autoHighlightActiveRow ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* Highlight Color Picker */}
                <div className="space-y-1.5 pt-1 border-t border-emerald-200/70">
                  <div className="text-[11px] font-bold text-[#064E3B]">
                    Warna Sorotan Baris Aktif:
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ACTIVE_ROW_HIGHLIGHT_SWATCHES.map((sw) => {
                      const active = activeRowHighlightColor === sw.hex;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          onClick={() => {
                            onChangeHighlightColor(sw.hex);
                            if (!autoHighlightActiveRow) onChangeAutoHighlight(true);
                          }}
                          style={{ backgroundColor: sw.hex, color: sw.text }}
                          className={`px-2 py-1.5 rounded-xl text-[10px] font-extrabold border-2 cursor-pointer transition-all ${
                            active
                              ? 'border-[#040D54] shadow-xs'
                              : 'border-black/10 hover:border-[#040D54]/50'
                          }`}
                        >
                          {sw.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Jump to 1-Tap Project Tracker Macro */}
              <div className="p-3 rounded-2xl border-2 border-emerald-200 bg-white flex items-center justify-between gap-2.5">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-extrabold text-[#064E3B] flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#179448] shrink-0" />
                    <span>Makro JavaScript (Luar Talian)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Jana templat seperti Penjejak Projek &amp; Papan Pemuka atau pautkan makro ke butang bentuk.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadProjectTrackerTemplate}
                  className="px-3 py-1.5 rounded-xl bg-[#179448] hover:bg-[#0F6B33] text-white text-[11px] font-extrabold shrink-0 cursor-pointer"
                >
                  + Templat Projek
                </button>
              </div>
            </div>
          )}

          {tab === 'editor' && (
            <div className="space-y-2.5">
              <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
                <span className="text-xs font-extrabold text-[#064E3B]">
                  Aktifkan Skrip Acara (onSelectionChange)
                </span>
                <input
                  type="checkbox"
                  checked={customScriptEnabled}
                  onChange={(e) => onChangeCustomScriptEnabled(e.target.checked)}
                  className="accent-[#179448] w-4 h-4"
                />
              </label>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet(`api.setHighlightRow(event.row, '#FEF9C3');`)
                  }
                  className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-bold text-[#0F6B33] cursor-pointer"
                >
                  + Sorot Baris
                </button>
                <button
                  type="button"
                  onClick={loadProjectTrackerTemplate}
                  title="Muatkan kod Makro Templat Penjejak Projek & Papan Pemuka"
                  className="px-2.5 py-1 rounded-lg bg-[#179448] hover:bg-[#0F6B33] text-white border border-[#0F6B33] text-[10px] font-extrabold cursor-pointer"
                >
                  + Templat Penjejak Projek
                </button>
                {[
                  {
                    lbl: '+ Kira Semula',
                    code: `api.recalculate();`,
                  },
                  {
                    lbl: '+ Status Sel',
                    code: `api.setStatus('Sel aktif: ' + event.address);`,
                  },
                  {
                    lbl: '+ Tulis Sel',
                    code: `api.setCell('A1', 'Nilai Baharu');`,
                  },
                  {
                    lbl: '+ Gaya Sel',
                    code: `api.setStyle(event.address, { bg: '#DCFCE7', color: '#064E3B', bold: true, border: '1px solid #179448' });`,
                  },
                ].map((sn) => (
                  <button
                    key={sn.lbl}
                    type="button"
                    onClick={() => insertSnippet(sn.code)}
                    className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-bold text-[#0F6B33] cursor-pointer"
                  >
                    {sn.lbl}
                  </button>
                ))}
              </div>

              <textarea
                value={customScriptCode}
                onChange={(e) => onChangeCustomScriptCode(e.target.value)}
                rows={7}
                spellCheck={false}
                placeholder={DEFAULT_SELECTION_SCRIPT}
                className="w-full p-3 rounded-2xl bg-[#07261A] text-emerald-100 font-mono text-[11px] leading-relaxed border-2 border-[#0F6B33] focus:outline-none focus:border-[#179448]"
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onChangeCustomScriptCode(DEFAULT_SELECTION_SCRIPT)}
                  className="text-[11px] font-bold text-[#0F6B33] hover:underline cursor-pointer"
                >
                  Tetap Semula Contoh
                </button>
                <button
                  type="button"
                  onClick={onTestRunScript}
                  className="px-3.5 py-1.5 rounded-xl bg-[#179448] hover:bg-[#0F6B33] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Uji Skrip</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'macro' && (
            <div className="space-y-2.5">
              {/* Saved Macros Picker Bar */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleNewMacroDraft}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border flex items-center gap-1 cursor-pointer transition-colors ${
                    selectedMacroId === null
                      ? 'bg-[#064E3B] text-white border-[#064E3B]'
                      : 'bg-white text-[#0F6B33] border-emerald-300 hover:bg-emerald-50'
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Makro Baharu</span>
                </button>
                {macros.map((m) => {
                  const active = selectedMacroId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectSavedMacro(m)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border flex items-center gap-1 cursor-pointer transition-colors max-w-[170px] ${
                        active
                          ? 'bg-[#179448] text-white border-[#0F6B33]'
                          : 'bg-emerald-50/70 text-[#064E3B] border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      <Zap className="w-3 h-3 shrink-0" />
                      <span className="truncate">{m.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Macro Name Input */}
              <div className="flex items-center gap-2">
                <label className="text-[11px] font-extrabold text-[#064E3B] shrink-0">
                  Nama Makro:
                </label>
                <input
                  type="text"
                  value={macroNameDraft}
                  onChange={(e) => setMacroNameDraft(e.target.value)}
                  placeholder="cth: Penjejak Projek"
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-xl border-2 border-emerald-200 focus:border-[#179448] focus:outline-none text-xs font-bold text-[#040D54] bg-white"
                />
                {selectedMacroId && (
                  <button
                    type="button"
                    onClick={() => {
                      const idToDelete = selectedMacroId;
                      onDeleteMacro(idToDelete);
                      const remaining = macros.filter((m) => m.id !== idToDelete);
                      if (remaining.length > 0) {
                        handleSelectSavedMacro(remaining[0]);
                      } else {
                        handleNewMacroDraft();
                      }
                      setLocalNotice('Makro telah dipadam.');
                    }}
                    title="Padam Makro Ini"
                    className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Snippets & 1-Tap Project Tracker Template */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    insertMacroSnippet(`api.setHighlightRow(1, '#FEF9C3');`)
                  }
                  className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-bold text-[#0F6B33] cursor-pointer"
                >
                  + Sorot Baris
                </button>
                <button
                  type="button"
                  onClick={loadProjectTrackerTemplate}
                  title="Isi kod templat penuh untuk menjana jadual tugasan, status & papan pemuka KPI"
                  className="px-2.5 py-1 rounded-lg bg-[#179448] hover:bg-[#0F6B33] text-white border border-[#0F6B33] text-[10px] font-extrabold cursor-pointer"
                >
                  + Templat Penjejak Projek
                </button>
                {[
                  { lbl: '+ getSheets', code: `const senarai = api.getSheets();\napi.setStatus('Helaian: ' + senarai.join(', '));` },
                  { lbl: '+ getCell', code: `const nilai = api.getCell('A2', '${allSheets.find((s) => s !== sheetName) || sheetName}');\napi.setStatus('Nilai dibaca: ' + nilai);` },
                  { lbl: '+ setCell', code: `api.setCell('A1', 'Tajuk');` },
                  { lbl: '+ setFormula', code: `api.setFormula('E2', '=SUM(C2:D2)');` },
                  {
                    lbl: '+ setStyle',
                    code: `api.setStyle('A1:E1', { bg: '#064E3B', color: '#FFFFFF', bold: true, border: '1px solid #0F6B33' });`,
                  },
                  { lbl: '+ mergeCells', code: `api.mergeCells('A1:E1');` },
                  { lbl: '+ addSheet', code: `api.addSheet('Helaian Baharu');` },
                  { lbl: '+ setColumnWidth', code: `api.setColumnWidth('B', 220);` },
                  { lbl: '+ recalculate', code: `api.recalculate();` },
                ].map((sn) => (
                  <button
                    key={sn.lbl}
                    type="button"
                    onClick={() => insertMacroSnippet(sn.code)}
                    className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-bold text-[#0F6B33] cursor-pointer"
                  >
                    {sn.lbl}
                  </button>
                ))}
              </div>

              {/* Code Editor */}
              <textarea
                value={macroCodeDraft}
                onChange={(e) => setMacroCodeDraft(e.target.value)}
                rows={9}
                spellCheck={false}
                placeholder={DEFAULT_CUSTOM_MACRO}
                className="w-full p-3 rounded-2xl bg-[#07261A] text-emerald-100 font-mono text-[11px] leading-relaxed border-2 border-[#0F6B33] focus:outline-none focus:border-[#179448]"
              />

              {/* Compact API Cheat-Sheet */}
              <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[10px] text-[#064E3B] leading-relaxed font-mono">
                <span className="font-sans font-extrabold text-[#0F6B33] mr-1">
                  API:
                </span>
                getSheets · getActiveSheet · setActiveSheet · getCell(addr, sheet?) · getRawCell · setCell(addr, val, sheet?) · setFormula · setStyle · mergeCells · addSheet · setColumnWidth · recalculate · setHighlightRow · setStatus
              </div>

              {/* Primary Macro Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const saved = commitCurrentMacro();
                      setLocalNotice(`Makro "${saved.name}" disimpan.`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#064E3B] border-2 border-emerald-300 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5 text-[#179448]" />
                    <span>Simpan Makro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const saved = commitCurrentMacro();
                      onInsertMacroButton(saved);
                      setLocalNotice(
                        `Butang bentuk untuk makro "${saved.name}" telah disisipkan ke helaian.`
                      );
                    }}
                    title="Sisip bentuk butang siap dipautkan kepada makro ini di atas helaian"
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-[#0F6B33] border-2 border-emerald-200 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <SquarePlus className="w-3.5 h-3.5 text-[#179448]" />
                    <span>Sisip Butang Makro</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const saved = commitCurrentMacro();
                    setLocalNotice('');
                    onRunMacroCode(saved.code, saved.name);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#179448] hover:bg-[#0F6B33] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Jalankan Makro</span>
                </button>
              </div>

              {/* Assign Macro to Existing Shape on Active Sheet */}
              {shapes.length > 0 && (
                <div className="p-2.5 rounded-2xl bg-emerald-50/50 border border-emerald-200 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-extrabold text-[#064E3B] flex items-center gap-1 shrink-0">
                    <Link2 className="w-3.5 h-3.5 text-[#179448]" />
                    <span>Tetapkan Makro ke Bentuk:</span>
                  </span>
                  <select
                    value={assignShapeId}
                    onChange={(e) => setAssignShapeId(e.target.value)}
                    className="flex-1 min-w-[130px] px-2.5 py-1 rounded-xl border border-emerald-300 bg-white text-[11px] font-bold text-[#040D54]"
                  >
                    {shapes.map((sh, i) => (
                      <option key={sh.id} value={sh.id}>
                        Bentuk #{i + 1}
                        {sh.labelText ? ` (${sh.labelText})` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = assignShapeId || shapes[0]?.id;
                      if (!targetId) return;
                      const saved = commitCurrentMacro();
                      onAssignMacroToShape(targetId, saved.id);
                      setLocalNotice(
                        `Makro "${saved.name}" dipautkan ke bentuk terpilih.`
                      );
                    }}
                    className="px-3 py-1 rounded-xl bg-[#0F6B33] hover:bg-[#064E3B] text-white text-[11px] font-extrabold cursor-pointer shrink-0"
                  >
                    Pautkan
                  </button>
                </div>
              )}
            </div>
          )}

          {(localNotice || lastScriptStatus) && (
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-emerald-200 text-[11px] font-mono font-semibold text-[#064E3B] break-words">
              {localNotice || lastScriptStatus}
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-emerald-100 bg-emerald-50/40 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-1.5 rounded-xl bg-[#179448] hover:bg-[#0F6B33] text-white text-xs font-extrabold cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
