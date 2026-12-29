import {
  CellFormatting,
  DEFAULT_LEMBAR_MARGINS,
  LembarAttachedImage,
  LembarDynamicChartBinding,
  LembarMergedCell,
  LembarSheetData,
  SavedLembarWork,
  SpreadsheetRow,
} from '../types/pejabat';
import { LembarConditionalRule } from './lembarSmartTools';
import { ALL_COLUMN_LETTERS, WorkbookSheetRef } from './spreadsheet';
import { renderDynamicChartSvgDataUrl } from './lembarDynamicCharts';

// Lembar native theme colors (Emerald / Forest Green palette)
const THEME_HEADER_DARK = '#065F46';
const THEME_HEADER_MAIN = '#179448';
const THEME_SUB_BG = '#ECFDF5';
const THEME_SUB_TEXT = '#065F46';
const THEME_KPI_BG = '#F0FDF4';
const THEME_KPI_BORDER = '#86EFAC';
const THEME_ALT_ROW = '#F8FAFC';

function makeGridRows(data: string[][], colCount: number, minRows = 16): SpreadsheetRow[] {
  const totalRows = Math.max(minRows, data.length);
  const rows: SpreadsheetRow[] = [];
  for (let r = 0; r < totalRows; r++) {
    const rowObj: SpreadsheetRow = { id: r + 1, A: '', B: '', C: '', D: '', E: '' };
    const src = data[r] || [];
    for (let c = 0; c < colCount; c++) {
      const key = ALL_COLUMN_LETTERS[c];
      rowObj[key] = src[c] ?? '';
    }
    rows.push(rowObj);
  }
  return rows;
}

function makeEqRule(
  id: string,
  colKey: string,
  startRowId: number,
  endRowId: number,
  value: string,
  bgColor: string,
  textColor: string,
  label: string
): LembarConditionalRule {
  const colIdx = ALL_COLUMN_LETTERS.indexOf(colKey);
  return {
    id,
    colKey,
    targetRange: {
      startRowId,
      endRowId,
      startColIdx: colIdx,
      endColIdx: colIdx,
      label: `${colKey}${startRowId}:${colKey}${endRowId}`,
    },
    type: 'eq',
    value,
    bgColor,
    textColor,
    label,
  };
}

function makeDataBarRule(
  id: string,
  colKey: string,
  startRowId: number,
  endRowId: number,
  bgColor = '#179448',
  label = 'Bar Data Kemajuan'
): LembarConditionalRule {
  const colIdx = ALL_COLUMN_LETTERS.indexOf(colKey);
  return {
    id,
    colKey,
    targetRange: {
      startRowId,
      endRowId,
      startColIdx: colIdx,
      endColIdx: colIdx,
      label: `${colKey}${startRowId}:${colKey}${endRowId}`,
    },
    type: 'databars',
    value: '',
    bgColor,
    textColor: '#064E3B',
    label,
  };
}

interface TableSheetSpec {
  id: string;
  name: string;
  headers: string[];
  dataRows: string[][];
  colWidths: Record<string, number>;
  numericCols?: number[];
  centerCols?: number[];
  tabColor?: string;
  conditionalRules?: LembarConditionalRule[];
}

function buildStyledDataSheet(spec: TableSheetSpec): LembarSheetData {
  const colCount = spec.headers.length;
  const allData = [spec.headers, ...spec.dataRows];
  const rows = makeGridRows(allData, colCount, Math.max(15, allData.length + 3));
  const cellStyles: Record<string, CellFormatting> = {};
  const numericSet = new Set(spec.numericCols || []);
  const centerSet = new Set(spec.centerCols || []);

  // Row 1: Styled Header
  for (let c = 0; c < colCount; c++) {
    const colKey = ALL_COLUMN_LETTERS[c];
    cellStyles[`${colKey}1`] = {
      bold: true,
      fontSizePt: 9.5,
      align: numericSet.has(c) ? 'right' : centerSet.has(c) ? 'center' : 'left',
      valign: 'middle',
      bgColor: THEME_HEADER_DARK,
      textColor: '#FFFFFF',
      borderTop: '1px solid #064E3B',
      borderBottom: '2px solid #064E3B',
      borderLeft: '1px solid #047857',
      borderRight: '1px solid #047857',
    };
  }

  // Data Rows
  spec.dataRows.forEach((_, idx) => {
    const rId = idx + 2;
    const isAlt = idx % 2 === 1;
    for (let c = 0; c < colCount; c++) {
      const colKey = ALL_COLUMN_LETTERS[c];
      cellStyles[`${colKey}${rId}`] = {
        bold: c === 0,
        fontSizePt: 9.5,
        align: numericSet.has(c) ? 'right' : centerSet.has(c) ? 'center' : 'left',
        valign: 'middle',
        bgColor: isAlt ? THEME_ALT_ROW : '#FFFFFF',
        textColor: '#0F172A',
        borderTop: '1px solid #E2E8F0',
        borderBottom: '1px solid #E2E8F0',
        borderLeft: '1px solid #E2E8F0',
        borderRight: '1px solid #E2E8F0',
      };
    }
  });

  return {
    id: spec.id,
    name: spec.name,
    rows,
    columnCount: colCount,
    cellStyles,
    merges: [],
    colWidths: spec.colWidths,
    rowHeights: { 1: 32 },
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: colCount > 7 ? 'landscape' : 'portrait',
    pageColor: '#FFFFFF',
    attachedImages: [],
    textArtItems: [],
    shapeItems: [],
    tabColor: spec.tabColor || THEME_HEADER_MAIN,
    conditionalRules: spec.conditionalRules || [],
  };
}

interface KpiCardDef {
  label: string;
  formula: string;
  accentBg: string;
  accentText: string;
}

interface ChartSlotDef {
  id: string;
  row: number;
  startCol: string;
  colSpan: number;
  widthPx: number;
  heightPx: number;
  binding: LembarDynamicChartBinding;
}

function buildDashboardSheet(opts: {
  id: string;
  bannerTitle: string;
  subtitleBar: string;
  metaStrip?: Array<{ label: string; value: string }>;
  kpis: KpiCardDef[]; // 6 cards arranged in 2 cols each across 12 cols (A..L)
  charts: ChartSlotDef[];
  workbookSheetsForRender: WorkbookSheetRef[];
}): LembarSheetData {
  const colCount = 12; // A..L
  const maxChartRow = opts.charts.reduce((acc, c) => Math.max(acc, c.row), 10);
  const totalRows = Math.max(maxChartRow + 2, 16);
  const grid: string[][] = Array.from({ length: totalRows }, () => Array(colCount).fill(''));
  const cellStyles: Record<string, CellFormatting> = {};
  const merges: LembarMergedCell[] = [];
  const rowHeights: Record<number, number> = {};

  // Row 1: Main Title Banner
  grid[0][0] = opts.bannerTitle;
  merges.push({ startRow: 1, startCol: 'A', rowSpan: 1, colSpan: colCount });
  cellStyles['A1'] = {
    bold: true,
    fontSizePt: 13,
    align: 'center',
    valign: 'middle',
    bgColor: THEME_HEADER_DARK,
    textColor: '#FFFFFF',
  };
  rowHeights[1] = 40;

  // Row 2: Subtitle / Project Metadata Strip
  if (opts.metaStrip && opts.metaStrip.length > 0) {
    const span = Math.floor(colCount / opts.metaStrip.length);
    opts.metaStrip.forEach((m, idx) => {
      const cIdx = idx * span;
      const cKey = ALL_COLUMN_LETTERS[cIdx];
      const thisSpan = idx === opts.metaStrip!.length - 1 ? colCount - cIdx : span;
      grid[1][cIdx] = `${m.label}: ${m.value}`;
      if (thisSpan > 1) {
        merges.push({ startRow: 2, startCol: cKey, rowSpan: 1, colSpan: thisSpan });
      }
      cellStyles[`${cKey}2`] = {
        bold: true,
        fontSizePt: 9.5,
        align: 'center',
        valign: 'middle',
        bgColor: THEME_SUB_BG,
        textColor: THEME_SUB_TEXT,
        borderTop: '1px solid #A7F3D0',
        borderBottom: '1px solid #A7F3D0',
        borderLeft: '1px solid #A7F3D0',
        borderRight: '1px solid #A7F3D0',
      };
    });
  } else {
    grid[1][0] = opts.subtitleBar;
    merges.push({ startRow: 2, startCol: 'A', rowSpan: 1, colSpan: colCount });
    cellStyles['A2'] = {
      bold: true,
      fontSizePt: 9.5,
      align: 'center',
      valign: 'middle',
      bgColor: THEME_SUB_BG,
      textColor: THEME_SUB_TEXT,
      borderBottom: '1px solid #A7F3D0',
    };
  }
  rowHeights[2] = 28;

  // Row 3: Spacer
  rowHeights[3] = 10;

  // Rows 4 & 5: 6 KPI Cards (2 columns each across A..L)
  rowHeights[4] = 26;
  rowHeights[5] = 36;
  opts.kpis.slice(0, 6).forEach((kpi, idx) => {
    const cIdx = idx * 2;
    const cKey = ALL_COLUMN_LETTERS[cIdx];
    grid[3][cIdx] = kpi.label;
    grid[4][cIdx] = kpi.formula;
    merges.push({ startRow: 4, startCol: cKey, rowSpan: 1, colSpan: 2 });
    merges.push({ startRow: 5, startCol: cKey, rowSpan: 1, colSpan: 2 });
    cellStyles[`${cKey}4`] = {
      bold: true,
      fontSizePt: 8.5,
      align: 'center',
      valign: 'middle',
      bgColor: kpi.accentBg || THEME_KPI_BG,
      textColor: kpi.accentText || THEME_HEADER_DARK,
      borderTop: `2px solid ${THEME_HEADER_MAIN}`,
      borderLeft: `1px solid ${THEME_KPI_BORDER}`,
      borderRight: `1px solid ${THEME_KPI_BORDER}`,
    };
    cellStyles[`${cKey}5`] = {
      bold: true,
      fontSizePt: 13,
      align: 'center',
      valign: 'middle',
      bgColor: '#FFFFFF',
      textColor: kpi.accentText || '#0F172A',
      borderBottom: `1px solid ${THEME_KPI_BORDER}`,
      borderLeft: `1px solid ${THEME_KPI_BORDER}`,
      borderRight: `1px solid ${THEME_KPI_BORDER}`,
    };
  });

  // Row 6: Spacer
  rowHeights[6] = 12;

  // Chart Slots (merged cell containers with live Calc_Data SVG chart images)
  const attachedImages: LembarAttachedImage[] = [];
  for (const ch of opts.charts) {
    const startColIdx = ALL_COLUMN_LETTERS.indexOf(ch.startCol);
    const endColKey = ALL_COLUMN_LETTERS[Math.min(colCount - 1, startColIdx + ch.colSpan - 1)];
    merges.push({
      startRow: ch.row,
      startCol: ch.startCol,
      rowSpan: 1,
      colSpan: ch.colSpan,
    });
    const key = `${ch.startCol}${ch.row}`;
    cellStyles[key] = {
      align: 'center',
      valign: 'middle',
      bgColor: '#FFFFFF',
    };
    rowHeights[ch.row] = Math.max(rowHeights[ch.row] || 0, ch.heightPx + 18);

    const dataUrl = renderDynamicChartSvgDataUrl(ch.binding, opts.workbookSheetsForRender);
    attachedImages.push({
      id: ch.id,
      title: ch.binding.title,
      dataUrl,
      cellKey: key,
      startRow: ch.row,
      startCol: ch.startCol,
      endRow: ch.row,
      endCol: endColKey,
      widthPx: ch.widthPx,
      heightPx: ch.heightPx,
      offsetX: 0,
      offsetY: 0,
      chartBinding: ch.binding,
    });
  }

  const colWidths: Record<string, number> = {};
  for (let c = 0; c < colCount; c++) {
    colWidths[ALL_COLUMN_LETTERS[c]] = 82;
  }

  return {
    id: opts.id,
    name: 'Dashboard',
    rows: makeGridRows(grid, colCount, totalRows),
    columnCount: colCount,
    cellStyles,
    merges,
    colWidths,
    rowHeights,
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'landscape',
    pageColor: '#FFFFFF',
    attachedImages,
    textArtItems: [],
    shapeItems: [],
    tabColor: '#065F46',
    conditionalRules: [],
  };
}

function finalizeWorkbook(
  id: string,
  title: string,
  sheets: LembarSheetData[],
  _footerText: string
): SavedLembarWork {
  const first = sheets[0];
  return {
    id,
    type: 'lembar',
    title,
    fileFormat: 'xlsx',
    updatedAt: 'Templat QMS Penuh · Berformula Dinamik',
    rows: first.rows,
    columnCount: first.columnCount,
    cellStyles: first.cellStyles || {},
    merges: first.merges || [],
    colWidths: first.colWidths || {},
    rowHeights: first.rowHeights || {},
    margins: first.margins || { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'landscape',
    pageColor: '#FFFFFF',
    headerText: '',
    footerText: '',
    showGridlines: true,
    isBlankSheet: true,
    attachedImages: first.attachedImages || [],
    textArtItems: [],
    shapeItems: [],
    conditionalRules: first.conditionalRules || [],
    sheets,
    activeSheetIndex: 0,
  };
}

// ============================================================================
// TEMPLAT 1: Dashboard QMS ISO 9001 (Bahasa Melayu) — 10 Helaian
// ============================================================================
function buildTemplate1Iso9001Ms(title: string): SavedLembarWork {
  const stamp = Date.now();

  // Sheet 2: Objektif_Kualiti
  const objektifSheet = buildStyledDataSheet({
    id: `qms1-obj-${stamp}`,
    name: 'Objektif_Kualiti',
    headers: [
      'Kod Objektif',
      'Objektif Kualiti',
      'Proses / Bahagian',
      'Sasaran (%)',
      'Pencapaian (%)',
      'Status (Auto)',
      'Pemilik',
      'Catatan',
    ],
    dataRows: [
      ['OBJ-01', 'Kadar penghantaran tepat masa kepada pelanggan', 'Operasi & Logistik', '95', '97', '=IF(E2>=D2,"Tercapai",IF(E2>=D2-5,"Perlu Pemantauan","Tidak Tercapai"))', 'En. Azman', 'Prestasi stabil S1-S4'],
      ['OBJ-02', 'Indeks kepuasan pelanggan tahunan (CSI)', 'Khidmat Pelanggan', '90', '93', '=IF(E3>=D3,"Tercapai",IF(E3>=D3-5,"Perlu Pemantauan","Tidak Tercapai"))', 'Pn. Salmah', 'Kaji selidik 120 responden'],
      ['OBJ-03', 'Pematuhan pemeriksaan kualiti produk akhir', 'Kawalan Kualiti (QC)', '98', '96', '=IF(E4>=D4,"Tercapai",IF(E4>=D4-5,"Perlu Pemantauan","Tidak Tercapai"))', 'Ir. Hafiz', 'Penambahbaikan kalibrasi mesin'],
      ['OBJ-04', 'Kadar penutupan NCR dalam tempoh 30 hari', 'Pengurusan Kualiti', '90', '91', '=IF(E5>=D5,"Tercapai",IF(E5>=D5-5,"Perlu Pemantauan","Tidak Tercapai"))', 'Pn. Nurul Ain', 'Pemantauan mingguan aktif'],
      ['OBJ-05', 'Pelaksanaan pelan latihan kompetensi staf', 'Sumber Manusia', '85', '88', '=IF(E6>=D6,"Tercapai",IF(E6>=D6-5,"Perlu Pemantauan","Tidak Tercapai"))', 'En. Faizal', 'Semua modul ISO selesai'],
      ['OBJ-06', 'Penilaian prestasi pembekal utama Gred A', 'Perolehan', '85', '82', '=IF(E7>=D7,"Tercapai",IF(E7>=D7-5,"Perlu Pemantauan","Tidak Tercapai"))', 'Pn. Farah', '2 pembekal dalam semakan'],
      ['OBJ-07', 'Kadar ketersediaan peralatan & mesin kritikal', 'Penyelenggaraan', '95', '96', '=IF(E8>=D8,"Tercapai",IF(E8>=D8-5,"Perlu Pemantauan","Tidak Tercapai"))', 'En. Devandran', 'Jadual PM dipatuhi'],
      ['OBJ-08', 'Pengurangan kadar produk rosak (Scrap Rate)', 'Pengeluaran', '96', '89', '=IF(E9>=D9,"Tercapai",IF(E9>=D9-5,"Perlu Pemantauan","Tidak Tercapai"))', 'En. Khairul', 'Tindakan CAPA sedang berjalan'],
      ['OBJ-09', 'Semakan dokumen & SOP QMS tepat jadual', 'Kawalan Dokumen', '100', '100', '=IF(E10>=D10,"Tercapai",IF(E10>=D10-5,"Perlu Pemantauan","Tidak Tercapai"))', 'Cik Amirah', 'Semua SOP versi terkini'],
    ],
    colWidths: { A: 105, B: 260, C: 145, D: 95, E: 112, F: 132, G: 115, H: 195 },
    numericCols: [3, 4],
    centerCols: [0, 5],
    tabColor: '#179448',
    conditionalRules: [
      makeEqRule('qms1-obj-ok', 'F', 2, 10, 'Tercapai', '#DCFCE7', '#166534', 'Status Tercapai'),
      makeEqRule('qms1-obj-warn', 'F', 2, 10, 'Perlu Pemantauan', '#FEF9C3', '#854D0E', 'Perlu Pemantauan'),
      makeEqRule('qms1-obj-fail', 'F', 2, 10, 'Tidak Tercapai', '#FEE2E2', '#991B1B', 'Tidak Tercapai'),
      makeDataBarRule('qms1-obj-bar', 'E', 2, 10, '#179448', 'Bar Pencapaian (%)'),
    ],
  });

  // Sheet 3: Dokumen_Rekod
  const dokumenSheet = buildStyledDataSheet({
    id: `qms1-dok-${stamp}`,
    name: 'Dokumen_Rekod',
    headers: ['No. Dokumen', 'Tajuk Dokumen', 'Jenis', 'Versi', 'Tarikh Kuat Kuasa', 'Bahagian', 'Status'],
    dataRows: [
      ['QMS-MAN-01', 'Manual Kualiti ISO 9001:2015', 'Manual', 'v3.0', '2026-01-05', 'Pengurusan Kualiti', 'Aktif'],
      ['QMS-SOP-02', 'Prosedur Kawalan Dokumen & Rekod', 'SOP', 'v2.4', '2026-01-15', 'Kawalan Dokumen', 'Aktif'],
      ['QMS-SOP-03', 'Prosedur Audit Dalaman QMS', 'SOP', 'v2.1', '2026-02-01', 'Pengurusan Kualiti', 'Aktif'],
      ['QMS-SOP-04', 'Prosedur Pengurusan Ketakakuran (NCR) & CAPA', 'SOP', 'v3.2', '2026-02-10', 'Kawalan Kualiti', 'Aktif'],
      ['QMS-SOP-05', 'Prosedur Perolehan & Penilaian Pembekal', 'SOP', 'v1.9', '2026-03-01', 'Perolehan', 'Semakan'],
      ['QMS-WI-06', 'Arahan Kerja Pemeriksaan Bahan Masuk (IQC)', 'Arahan Kerja', 'v2.0', '2026-04-12', 'Kawalan Kualiti', 'Aktif'],
      ['QMS-WI-07', 'Arahan Kerja Kalibrasi Peralatan Ukur', 'Arahan Kerja', 'v1.5', '2026-05-05', 'Penyelenggaraan', 'Semakan'],
      ['QMS-FRM-08', 'Borang Aduan & Maklum Balas Pelanggan', 'Borang', 'v2.0', '2026-06-01', 'Khidmat Pelanggan', 'Aktif'],
      ['QMS-SOP-01', 'Prosedur Kawalan Produk Lama (2023)', 'SOP', 'v1.0', '2023-03-10', 'Pengeluaran', 'Usang'],
    ],
    colWidths: { A: 115, B: 265, C: 108, D: 72, E: 122, F: 145, G: 98 },
    centerCols: [0, 2, 3, 4, 6],
    tabColor: '#0D9488',
    conditionalRules: [
      makeEqRule('qms1-dok-ok', 'G', 2, 10, 'Aktif', '#DCFCE7', '#166534', 'Aktif'),
      makeEqRule('qms1-dok-rev', 'G', 2, 10, 'Semakan', '#FEF9C3', '#854D0E', 'Semakan'),
      makeEqRule('qms1-dok-obs', 'G', 2, 10, 'Usang', '#FEE2E2', '#991B1B', 'Usang'),
    ],
  });

  // Sheet 4: Audit_Dalaman
  const auditSheet = buildStyledDataSheet({
    id: `qms1-aud-${stamp}`,
    name: 'Audit_Dalaman',
    headers: ['ID Audit', 'Tahun', 'Bulan', 'Proses Diaudit', 'Juruaudit', 'Tarikh Audit', 'Status', 'Penemuan NCR'],
    dataRows: [
      ['AUD-26-01', '2026', 'Jan', 'Kawalan Dokumen', 'Pn. Nurul Ain', '2026-01-22', 'Selesai', '0'],
      ['AUD-26-02', '2026', 'Feb', 'Pengeluaran', 'Ir. Hafiz', '2026-02-18', 'Selesai', '2'],
      ['AUD-26-03', '2026', 'Mac', 'Perolehan', 'En. Azman', '2026-03-19', 'Selesai', '1'],
      ['AUD-26-04', '2026', 'Apr', 'Operasi & Logistik', 'Pn. Salmah', '2026-04-21', 'Selesai', '1'],
      ['AUD-26-05', '2026', 'Mei', 'Kawalan Kualiti', 'En. Faizal', '2026-05-19', 'Selesai', '2'],
      ['AUD-26-06', '2026', 'Jun', 'Sumber Manusia', 'Pn. Nurul Ain', '2026-06-24', 'Selesai', '0'],
      ['AUD-26-07', '2026', 'Jul', 'Penyelenggaraan', 'Ir. Hafiz', '2026-07-22', 'Selesai', '1'],
      ['AUD-26-08', '2026', 'Ogs', 'Khidmat Pelanggan', 'En. Azman', '2026-08-20', 'Selesai', '1'],
      ['AUD-26-09', '2026', 'Sep', 'Pengeluaran', 'Pn. Nurul Ain', '2026-09-23', 'Selesai', '1'],
      ['AUD-26-10', '2026', 'Okt', 'Perolehan', 'Ir. Hafiz', '2026-10-21', 'Dalam Proses', '1'],
      ['AUD-26-11', '2026', 'Nov', 'Operasi & Logistik', 'Pn. Salmah', '2026-11-19', 'Dalam Proses', '0'],
      ['AUD-26-12', '2026', 'Dis', 'Semakan Pengurusan', 'En. Faizal', '2026-12-17', 'Dijadualkan', '0'],
    ],
    colWidths: { A: 105, B: 68, C: 72, D: 155, E: 125, F: 112, G: 112, H: 110 },
    numericCols: [1, 7],
    centerCols: [0, 2, 5, 6],
    tabColor: '#0284C7',
    conditionalRules: [
      makeEqRule('qms1-aud-ok', 'G', 2, 13, 'Selesai', '#DCFCE7', '#166534', 'Selesai'),
      makeEqRule('qms1-aud-wip', 'G', 2, 13, 'Dalam Proses', '#FEF9C3', '#854D0E', 'Dalam Proses'),
      makeEqRule('qms1-aud-plan', 'G', 2, 13, 'Dijadualkan', '#DBEAFE', '#1E40AF', 'Dijadualkan'),
    ],
  });

  // Sheet 5: NCR_Log
  const ncrSheet = buildStyledDataSheet({
    id: `qms1-ncr-${stamp}`,
    name: 'NCR_Log',
    headers: ['No. NCR', 'Tahun', 'Tarikh Dikesan', 'Proses Terlibat', 'Penerangan Ketakakuran', 'Tahap', 'Status', 'Tarikh Tutup'],
    dataRows: [
      ['NCR-26-001', '2026', '2026-02-18', 'Pengeluaran', 'Toleransi ketebalan batch #B102 melebihi had ±0.5mm', 'Major', 'Ditutup', '2026-03-04'],
      ['NCR-26-002', '2026', '2026-02-20', 'Pengeluaran', 'Label kawalan kualiti tidak dilekat pada palet 4', 'Minor', 'Ditutup', '2026-02-27'],
      ['NCR-26-003', '2026', '2026-03-19', 'Perolehan', 'Sijil COA pembekal bahan mentah tidak dilampirkan', 'Minor', 'Ditutup', '2026-04-02'],
      ['NCR-26-004', '2026', '2026-04-21', 'Operasi & Logistik', 'Kelewatan penghantaran pesanan #DO-4410 (2 hari)', 'Minor', 'Ditutup', '2026-05-03'],
      ['NCR-26-005', '2026', '2026-05-19', 'Kawalan Kualiti', 'Rekod kalibrasi mikrometer M-04 lewat 5 hari', 'Major', 'Ditutup', '2026-06-05'],
      ['NCR-26-006', '2026', '2026-05-24', 'Kawalan Kualiti', 'Sampel rujukan tidak disimpan dalam zon terkawal', 'Minor', 'Ditutup', '2026-06-09'],
      ['NCR-26-007', '2026', '2026-07-22', 'Penyelenggaraan', 'Senarai semak servis berkala mesin CNC tidak bertandatangan', 'Minor', 'Ditutup', '2026-08-04'],
      ['NCR-26-008', '2026', '2026-08-20', 'Operasi & Logistik', 'Pembungkusan penghantaran rosak semasa transit', 'Major', 'Dalam Tindakan', ''],
      ['NCR-26-009', '2026', '2026-09-23', 'Pengeluaran', 'Kadar kecacatan permukaan melebihi ambang 2%', 'Major', 'Terbuka', ''],
      ['NCR-26-010', '2026', '2026-10-21', 'Perolehan', 'Penilaian pembekal separa tahunan belum dikemas kini', 'Minor', 'Terbuka', ''],
    ],
    colWidths: { A: 108, B: 65, C: 112, D: 140, E: 280, F: 82, G: 118, H: 110 },
    numericCols: [1],
    centerCols: [0, 2, 5, 6, 7],
    tabColor: '#DC2626',
    conditionalRules: [
      makeEqRule('qms1-ncr-maj', 'F', 2, 11, 'Major', '#FEE2E2', '#991B1B', 'NCR Major'),
      makeEqRule('qms1-ncr-min', 'F', 2, 11, 'Minor', '#FEF9C3', '#854D0E', 'NCR Minor'),
      makeEqRule('qms1-ncr-cls', 'G', 2, 11, 'Ditutup', '#DCFCE7', '#166534', 'NCR Ditutup'),
      makeEqRule('qms1-ncr-opn', 'G', 2, 11, 'Terbuka', '#FEE2E2', '#991B1B', 'NCR Terbuka'),
      makeEqRule('qms1-ncr-wip', 'G', 2, 11, 'Dalam Tindakan', '#FEF9C3', '#854D0E', 'Dalam Tindakan'),
    ],
  });

  // Sheet 6: CAPA_Log
  const capaSheet = buildStyledDataSheet({
    id: `qms1-capa-${stamp}`,
    name: 'CAPA_Log',
    headers: [
      'No. CAPA',
      'Rujukan NCR',
      'Punca Masalah (Root Cause)',
      'Tindakan Pembetulan / Pencegahan',
      'Tarikh Sasaran',
      'Status',
      'Pegawai Bertanggungjawab',
    ],
    dataRows: [
      ['CAPA-26-01', 'NCR-26-001', 'Tetapan tekanan acuan tidak dikunci selepas tukar syif', 'Tambah senarai semak pengesahan parameter setiap syif', '2026-03-05', 'Selesai', 'En. Khairul'],
      ['CAPA-26-02', 'NCR-26-002', 'Operator baharu belum dilatih prosedur pelabelan', 'Jalankan latihan ulang kaji SOP pelabelan & audit spot', '2026-02-28', 'Selesai', 'En. Khairul'],
      ['CAPA-26-03', 'NCR-26-003', 'Tiada syarat mandatori COA dalam borang PO', 'Kemas kini templat PO dengan klausa COA wajib', '2026-04-05', 'Selesai', 'Pn. Farah'],
      ['CAPA-26-04', 'NCR-26-004', 'Ketiadaan pemandu gantian semasa cuti kecemasan', 'Sediakan jadual pemandu sokongan & pembekal 3PL', '2026-05-05', 'Selesai', 'En. Azman'],
      ['CAPA-26-05', 'NCR-26-005', 'Tiada peringatan automatik 14 hari sebelum tamat kalibrasi', 'Aktifkan notifikasi kalendar kalibrasi bulanan QC', '2026-06-05', 'Selesai', 'Ir. Hafiz'],
      ['CAPA-26-06', 'NCR-26-007', 'Borang servis fizikal mudah tercicir di bengkel', 'Beralih ke log penyelenggaraan digital berpusat', '2026-08-05', 'Selesai', 'En. Devandran'],
      ['CAPA-26-07', 'NCR-26-008', 'Spesifikasi kotak pelindung kurang tahan hentakan', 'Naik taraf karton 5-lapis & ujian jatuh (drop test)', '2026-11-15', 'Dalam Proses', 'En. Azman'],
      ['CAPA-26-08', 'NCR-26-009', 'Kehausan mata pemotong melebihi kitaran 5,000 unit', 'Tetapkan had tukar automatik pada 4,200 unit', '2026-11-30', 'Dalam Proses', 'En. Khairul'],
      ['CAPA-26-09', 'NCR-26-010', 'Data prestasi pembekal Q3 belum disatukan', 'Lengkapkan kad skor pembekal & bentang mesyuarat Q4', '2026-11-10', 'Lewat', 'Pn. Farah'],
    ],
    colWidths: { A: 105, B: 105, C: 235, D: 255, E: 112, F: 110, G: 150 },
    centerCols: [0, 1, 4, 5],
    tabColor: '#D97706',
    conditionalRules: [
      makeEqRule('qms1-capa-ok', 'F', 2, 10, 'Selesai', '#DCFCE7', '#166534', 'CAPA Selesai'),
      makeEqRule('qms1-capa-wip', 'F', 2, 10, 'Dalam Proses', '#FEF9C3', '#854D0E', 'Dalam Proses'),
      makeEqRule('qms1-capa-late', 'F', 2, 10, 'Lewat', '#FEE2E2', '#991B1B', 'CAPA Lewat'),
    ],
  });

  // Sheet 7: Aduan_Pelanggan
  const aduanSheet = buildStyledDataSheet({
    id: `qms1-aduan-${stamp}`,
    name: 'Aduan_Pelanggan',
    headers: ['No. Aduan', 'Tarikh Terima', 'Bulan', 'Nama Pelanggan', 'Kategori', 'Ringkasan Aduan', 'Status'],
    dataRows: [
      ['ADN-26-01', '2026-01-14', 'Jan', 'Syarikat Bina Maju Sdn Bhd', 'Penghantaran', 'Masa ketibaan lori lewat 3 jam daripada jadual', 'Selesai'],
      ['ADN-26-02', '2026-03-08', 'Mac', 'Mega Elektrik Berhad', 'Dokumentasi', 'Nombor pesanan pada invois tidak sepadan dengan DO', 'Selesai'],
      ['ADN-26-03', '2026-05-11', 'Mei', 'Kejuruteraan Utara Sdn Bhd', 'Kualiti Produk', 'Terdapat calar halus pada 4 unit daripada 200 unit', 'Selesai'],
      ['ADN-26-04', '2026-07-06', 'Jul', 'Perdagangan Sentral', 'Pembungkusan', 'Kotak luar lembap akibat hujan semasa pemunggahan', 'Selesai'],
      ['ADN-26-05', '2026-08-19', 'Ogs', 'Teras Harmoni Corp', 'Kualiti Produk', 'Pembungkusan dalaman longgar semasa transit', 'Selesai'],
      ['ADN-26-06', '2026-10-04', 'Okt', 'Logistik Dinamik Sdn Bhd', 'Penghantaran', 'Kuantiti kurang 2 karton (dihantar semula hari sama)', 'Selesai'],
      ['ADN-26-07', '2026-11-12', 'Nov', 'Industri Tekno Jaya', 'Kualiti Produk', 'Spesifikasi warna sedikit berbeza daripada sampel', 'Siasatan'],
      ['ADN-26-08', '2026-12-03', 'Dis', 'Sinar Perdana Trading', 'Khidmat Sokongan', 'Permintaan pengesahan sijil jaminan segera', 'Baru'],
    ],
    colWidths: { A: 102, B: 112, C: 68, D: 195, E: 125, F: 260, G: 98 },
    centerCols: [0, 1, 2, 6],
    tabColor: '#7C3AED',
    conditionalRules: [
      makeEqRule('qms1-adn-ok', 'G', 2, 9, 'Selesai', '#DCFCE7', '#166534', 'Selesai'),
      makeEqRule('qms1-adn-inv', 'G', 2, 9, 'Siasatan', '#FEF9C3', '#854D0E', 'Siasatan'),
      makeEqRule('qms1-adn-new', 'G', 2, 9, 'Baru', '#FEE2E2', '#991B1B', 'Baru'),
    ],
  });

  // Sheet 8: Risiko_Peluang
  const risikoSheet = buildStyledDataSheet({
    id: `qms1-risk-${stamp}`,
    name: 'Risiko_Peluang',
    headers: ['ID Risiko', 'Proses', 'Penerangan Risiko / Peluang', 'Tahap', 'Pelan Tindakan', 'Status'],
    dataRows: [
      ['RSK-01', 'Perolehan', 'Gangguan bekalan bahan mentah import akibat kelewatan pelabuhan', 'Tinggi', 'Lantik pembekal alternatif tempatan & simpan stok penimbal 21 hari', 'Dipantau'],
      ['RSK-02', 'Pengeluaran', 'Kerosakan mengejut mesin utama CNC semasa puncak pesanan', 'Tinggi', 'Jadual penyelenggaraan pencegahan (PM) & alat ganti kritikal', 'Terkawal'],
      ['RSK-03', 'Kawalan Kualiti', 'Kesilapan manusia semasa pemeriksaan manual spesifikasi mikro', 'Sederhana', 'Peluang automasi pengimbas optik & latihan berterusan', 'Dalam Proses'],
      ['RSK-04', 'Sumber Manusia', 'Kekurangan juruaudit dalaman bertauliah apabila staf bertukar', 'Sederhana', 'Latih 4 staf tambahan sebagai Juruaudit Dalaman ISO 9001', 'Selesai'],
      ['RSK-05', 'Operasi & Logistik', 'Kenaikan kos bahan api menjejaskan margin penghantaran', 'Sederhana', 'Optimumkan laluan penghantaran & gabungan muatan zon', 'Dipantau'],
      ['RSK-06', 'Kawalan Dokumen', 'Penggunaan borang versi lama di lantai operasi', 'Rendah', 'Hapuskan salinan fizikal & guna kod QR dokumen aktif', 'Selesai'],
      ['RSK-07', 'Khidmat Pelanggan', 'Peluang pensijilan tambahan untuk memasuki tender GLC baharu', 'Rendah', 'Sediakan laporan prestasi QMS suku tahunan untuk pemasaran', 'Aktif'],
      ['RSK-08', 'Penyelenggaraan', 'Rekod kalibrasi pihak ketiga lewat dikembalikan', 'Sederhana', 'Tetapkan SLA 5 hari bekerja dengan makmal kalibrasi bertauliah', 'Terkawal'],
    ],
    colWidths: { A: 92, B: 140, C: 265, D: 98, E: 265, F: 108 },
    centerCols: [0, 3, 5],
    tabColor: '#EA580C',
    conditionalRules: [
      makeEqRule('qms1-rsk-hi', 'D', 2, 9, 'Tinggi', '#FEE2E2', '#991B1B', 'Risiko Tinggi'),
      makeEqRule('qms1-rsk-md', 'D', 2, 9, 'Sederhana', '#FEF9C3', '#854D0E', 'Risiko Sederhana'),
      makeEqRule('qms1-rsk-lo', 'D', 2, 9, 'Rendah', '#DCFCE7', '#166534', 'Risiko Rendah'),
    ],
  });

  // Sheet 9: Latihan_Kompetensi
  const latihanSheet = buildStyledDataSheet({
    id: `qms1-lat-${stamp}`,
    name: 'Latihan_Kompetensi',
    headers: ['ID Latihan', 'Tajuk Latihan', 'Bahagian', 'Tarikh', 'Bil. Peserta', 'Status'],
    dataRows: [
      ['LAT-26-01', 'Kesedaran & Keperluan ISO 9001:2015', 'Semua Bahagian', '2026-01-28', '32', 'Selesai'],
      ['LAT-26-02', 'Kursus Juruaudit Kualiti Dalaman (IQA)', 'Pengurusan Kualiti', '2026-02-25', '12', 'Selesai'],
      ['LAT-26-03', 'Analisis Punca Masalah (5-Why & Fishbone CAPA)', 'Pengeluaran & QC', '2026-04-15', '18', 'Selesai'],
      ['LAT-26-04', 'Kawalan Dokumen & Pengurusan Rekod Digital', 'Pentadbiran', '2026-05-20', '15', 'Selesai'],
      ['LAT-26-05', 'Penilaian Risiko & Pengurusan Pembekal', 'Perolehan', '2026-07-16', '10', 'Selesai'],
      ['LAT-26-06', 'Kalibrasi & Kawalan Peralatan Pengukuran', 'Penyelenggaraan', '2026-09-10', '14', 'Selesai'],
      ['LAT-26-07', 'Khidmat Pelanggan Cemerlang & Pengendalian Aduan', 'Khidmat Pelanggan', '2026-10-22', '16', 'Selesai'],
      ['LAT-26-08', 'Bengkel Persediaan Audit Pensijilan Semula 2027', 'Semua Bahagian', '2026-12-10', '28', 'Dijadualkan'],
    ],
    colWidths: { A: 102, B: 270, C: 145, D: 112, E: 98, F: 108 },
    numericCols: [4],
    centerCols: [0, 3, 5],
    tabColor: '#059669',
    conditionalRules: [
      makeEqRule('qms1-lat-ok', 'F', 2, 9, 'Selesai', '#DCFCE7', '#166534', 'Selesai'),
      makeEqRule('qms1-lat-pl', 'F', 2, 9, 'Dijadualkan', '#DBEAFE', '#1E40AF', 'Dijadualkan'),
    ],
  });

  // Sheet 10: Calc_Data (Dynamic formulas driving Dashboard KPIs & all 5 charts!)
  const calcRows: string[][] = [
    ['JADUAL RINGKASAN FORMULA DINAMIK (MEMACU DASHBOARD & GRAF)', '', '', '', '', '', '', ''],
    ['Bulan', 'Pematuhan (%)', '', 'Status Objektif', 'Bilangan', '', 'Proses', 'Bil. NCR'],
    ['Jan', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A3)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A3,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Tercapai', '=COUNTIF(Objektif_Kualiti!F2:F10,D3)', '', 'Pengeluaran', '=COUNTIF(NCR_Log!D2:D11,G3)'],
    ['Feb', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A4)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A4,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Perlu Pemantauan', '=COUNTIF(Objektif_Kualiti!F2:F10,D4)', '', 'Perolehan', '=COUNTIF(NCR_Log!D2:D11,G4)'],
    ['Mac', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A5)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A5,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Tidak Tercapai', '=COUNTIF(Objektif_Kualiti!F2:F10,D5)', '', 'Kawalan Kualiti', '=COUNTIF(NCR_Log!D2:D11,G5)'],
    ['Apr', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A6)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A6,Audit_Dalaman!H2:H13)*4.5,1),95)', '', '', '', '', 'Operasi & Logistik', '=COUNTIF(NCR_Log!D2:D11,G6)'],
    ['Mei', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A7)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A7,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Status Audit', 'Bilangan', '', 'Penyelenggaraan', '=COUNTIF(NCR_Log!D2:D11,G7)'],
    ['Jun', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A8)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A8,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Selesai', '=COUNTIF(Audit_Dalaman!G2:G13,D8)', '', '', ''],
    ['Jul', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A9)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A9,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Dalam Proses', '=COUNTIF(Audit_Dalaman!G2:G13,D9)', '', 'Status CAPA', 'Bilangan'],
    ['Ogs', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A10)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A10,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Dijadualkan', '=COUNTIF(Audit_Dalaman!G2:G13,D10)', '', 'Selesai', '=COUNTIF(CAPA_Log!F2:F10,G10)'],
    ['Sep', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A11)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A11,Audit_Dalaman!H2:H13)*4.5,1),95)', '', '', '', '', 'Dalam Proses', '=COUNTIF(CAPA_Log!F2:F10,G11)'],
    ['Okt', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A12)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A12,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Purata Pematuhan', '=ROUND(AVERAGE(B3:B14),1)', '', 'Lewat', '=COUNTIF(CAPA_Log!F2:F10,G12)'],
    ['Nov', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A13)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A13,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Jumlah NCR', '=COUNTA(NCR_Log!A2:A11)', '', 'Jumlah CAPA', '=SUM(H10:H12)'],
    ['Dis', '=IF(COUNTIF(Audit_Dalaman!C2:C13,A14)>0,ROUND(100-SUMIF(Audit_Dalaman!C2:C13,A14,Audit_Dalaman!H2:H13)*4.5,1),95)', '', 'Jumlah Latihan', '=COUNTA(Latihan_Kompetensi!A2:A9)', '', 'Jumlah Aduan', '=COUNTA(Aduan_Pelanggan!A2:A9)'],
  ];

  const calcStyles: Record<string, CellFormatting> = {
    A1: { bold: true, fontSizePt: 11, align: 'center', valign: 'middle', bgColor: THEME_HEADER_DARK, textColor: '#FFFFFF' },
  };
  const calcHeaderCells = ['A2', 'B2', 'D2', 'E2', 'G2', 'H2', 'D7', 'E7', 'G9', 'H9'];
  calcHeaderCells.forEach((k) => {
    calcStyles[k] = {
      bold: true,
      fontSizePt: 9.5,
      align: 'center',
      valign: 'middle',
      bgColor: THEME_HEADER_MAIN,
      textColor: '#FFFFFF',
      borderBottom: '2px solid #064E3B',
    };
  });
  for (let r = 3; r <= 14; r++) {
    ['A', 'B', 'D', 'E', 'G', 'H'].forEach((c) => {
      const k = `${c}${r}`;
      if (!calcStyles[k] && calcRows[r - 1]?.[ALL_COLUMN_LETTERS.indexOf(c)]) {
        calcStyles[k] = {
          bold: ['B', 'E', 'H'].includes(c),
          fontSizePt: 9.5,
          align: ['B', 'E', 'H'].includes(c) ? 'right' : 'left',
          bgColor: r % 2 === 0 ? THEME_ALT_ROW : '#FFFFFF',
          textColor: '#0F172A',
          borderTop: '1px solid #E2E8F0',
          borderBottom: '1px solid #E2E8F0',
          borderLeft: '1px solid #E2E8F0',
          borderRight: '1px solid #E2E8F0',
        };
      }
    });
  }

  const calcSheet: LembarSheetData = {
    id: `qms1-calc-${stamp}`,
    name: 'Calc_Data',
    rows: makeGridRows(calcRows, 8, 16),
    columnCount: 8,
    cellStyles: calcStyles,
    merges: [{ startRow: 1, startCol: 'A', rowSpan: 1, colSpan: 8 }],
    colWidths: { A: 86, B: 118, C: 28, D: 145, E: 95, F: 28, G: 145, H: 95 },
    rowHeights: { 1: 32, 2: 28 },
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'landscape',
    pageColor: '#FFFFFF',
    attachedImages: [],
    textArtItems: [],
    shapeItems: [],
    tabColor: '#334155',
    conditionalRules: [],
  };

  const dataSheets = [
    objektifSheet,
    dokumenSheet,
    auditSheet,
    ncrSheet,
    capaSheet,
    aduanSheet,
    risikoSheet,
    latihanSheet,
    calcSheet,
  ];
  const workbookRefs: WorkbookSheetRef[] = dataSheets.map((s) => ({
    name: s.name,
    rows: s.rows,
  }));

  // Sheet 1: Dashboard
  const dashboardSheet = buildDashboardSheet({
    id: `qms1-dash-${stamp}`,
    bannerTitle: 'Dashboard Sistem Pengurusan Kualiti (QMS) — ISO 9001:2015 (2026, Jan - Dis)',
    subtitleBar: 'RINGKASAN PRESTASI AUTOMATIK · DIPACU FORMULA DINAMIK DARIPADA HELAIAN CALC_DATA & LOG QMS',
    kpis: [
      { label: 'PEMATUHAN PURATA (%)', formula: '=Calc_Data!E12', accentBg: '#ECFDF5', accentText: '#065F46' },
      { label: 'OBJEKTIF TERCAPAI', formula: '=Calc_Data!E3', accentBg: '#F0FDF4', accentText: '#15803D' },
      { label: 'AUDIT SELESAI', formula: '=Calc_Data!E8', accentBg: '#EFF6FF', accentText: '#1D4ED8' },
      { label: 'NCR TERBUKA', formula: '=COUNTIF(NCR_Log!G2:G11,"Terbuka")', accentBg: '#FEF2F2', accentText: '#B91C1C' },
      { label: 'CAPA SELESAI', formula: '=Calc_Data!H10', accentBg: '#FEFCE8', accentText: '#A16207' },
      { label: 'ADUAN PELANGGAN', formula: '=Calc_Data!H14', accentBg: '#F5F3FF', accentText: '#6D28D9' },
    ],
    charts: [
      {
        id: `qms1-ch-pematuhan-${stamp}`,
        row: 7,
        startCol: 'A',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'line',
          title: 'Pematuhan (%) — Jan hingga Dis 2026',
          subtitle: 'Sumber: Calc_Data',
          sheetName: 'Calc_Data',
          labelRange: 'A3:A14',
          valueRange: 'B3:B14',
          accentColor: '#179448',
          unitSuffix: '%',
        },
      },
      {
        id: `qms1-ch-obj-${stamp}`,
        row: 7,
        startCol: 'G',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'donut',
          title: 'Status Objektif Kualiti',
          subtitle: 'Auto-Kira',
          sheetName: 'Calc_Data',
          labelRange: 'D3:D5',
          valueRange: 'E3:E5',
          accentColor: '#179448',
        },
      },
      {
        id: `qms1-ch-audit-${stamp}`,
        row: 9,
        startCol: 'A',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'bar',
          title: 'Status Audit Dalaman',
          subtitle: 'Jadual 2026',
          sheetName: 'Calc_Data',
          labelRange: 'D8:D10',
          valueRange: 'E8:E10',
          accentColor: '#0284C7',
        },
      },
      {
        id: `qms1-ch-ncr-${stamp}`,
        row: 9,
        startCol: 'G',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'horizontal-bar',
          title: 'Ketakakuran (NCR) Mengikut Proses',
          subtitle: 'Log NCR',
          sheetName: 'Calc_Data',
          labelRange: 'G3:G7',
          valueRange: 'H3:H7',
          accentColor: '#DC2626',
        },
      },
      {
        id: `qms1-ch-capa-${stamp}`,
        row: 11,
        startCol: 'A',
        colSpan: 12,
        widthPx: 500,
        heightPx: 220,
        binding: {
          chartType: 'donut',
          title: 'Status CAPA (Tindakan Pembetulan & Pencegahan)',
          subtitle: 'Log CAPA',
          sheetName: 'Calc_Data',
          labelRange: 'G10:G12',
          valueRange: 'H10:H12',
          accentColor: '#D97706',
        },
      },
    ],
    workbookSheetsForRender: workbookRefs,
  });

  return finalizeWorkbook(
    `lembar-qms1-${stamp}`,
    title,
    [dashboardSheet, ...dataSheets],
    ''
  );
}

// ============================================================================
// TEMPLAT 2: ISO 9001 QMS Dashboard (Risks, Suppliers & Enquiries) — 6 Helaian
// ============================================================================
function buildTemplate2RiskSupplier(title: string): SavedLembarWork {
  const stamp = Date.now();

  // Sheet 2: Risks_Register
  const riskFormula = (r: number) =>
    `=IF(AND(E${r}="High",F${r}="High"),"Critical",IF(OR(AND(E${r}="High",F${r}="Medium"),AND(E${r}="Medium",F${r}="High")),"High",IF(OR(AND(E${r}="Low",F${r}="Low"),AND(E${r}="Low",F${r}="Medium"),AND(E${r}="Medium",F${r}="Low")),"Low","Medium")))`;

  const risksSheet = buildStyledDataSheet({
    id: `qms2-risk-${stamp}`,
    name: 'Risks_Register',
    headers: [
      'Risk ID',
      'Date Identified',
      'Process / Area',
      'Risk Description',
      'Probability',
      'Impact',
      'Risk Rating (Auto)',
      'Mitigation Action',
      'Owner',
      'Status',
    ],
    dataRows: [
      ['RSK-001', '2026-01-10', 'Supply Chain', 'Single-source dependency for precision electronic components', 'High', 'High', riskFormula(2), 'Qualify secondary ISO-certified supplier by Q2', 'Procurement Lead', 'Open'],
      ['RSK-002', '2026-01-18', 'Production', 'Unplanned CNC machine downtime during peak order cycle', 'High', 'Medium', riskFormula(3), 'Implement weekly preventive maintenance & critical spares', 'Plant Manager', 'In Progress'],
      ['RSK-003', '2026-02-05', 'Quality Control', 'Calibration drift on coordinate measuring machine (CMM)', 'Medium', 'High', riskFormula(4), 'Monthly interim verification checks between annual calibrations', 'QA Manager', 'Mitigated'],
      ['RSK-004', '2026-02-22', 'IT & Records', 'Data loss on local QMS server without offsite backup', 'Low', 'High', riskFormula(5), 'Enable automated encrypted daily cloud backups', 'IT Lead', 'Closed'],
      ['RSK-005', '2026-03-14', 'Sales / Enquiries', 'Incomplete technical specifications during quotation stage', 'Medium', 'Medium', riskFormula(6), 'Enforce mandatory contract review checklist before quoting', 'Sales Manager', 'In Progress'],
      ['RSK-006', '2026-04-02', 'Human Resources', 'High turnover of certified welding technicians', 'High', 'High', riskFormula(7), 'Cross-train 3 backup operators & review retention incentives', 'HR Manager', 'Open'],
      ['RSK-007', '2026-05-11', 'Logistics', 'Packaging damage during third-party courier transit', 'Medium', 'Medium', riskFormula(8), 'Upgrade corrugated box spec and conduct drop testing', 'Logistics Lead', 'Mitigated'],
      ['RSK-008', '2026-06-09', 'Document Control', 'Outdated work instructions left at assembly stations', 'Low', 'Medium', riskFormula(9), 'Switch to controlled digital tablets with version lock', 'Doc Controller', 'Closed'],
      ['RSK-009', '2026-07-15', 'Compliance', 'Delay in renewal of environmental & safety permits', 'Medium', 'High', riskFormula(10), 'Set 60-day advance compliance calendar alerts', 'HSE Officer', 'In Progress'],
      ['RSK-010', '2026-08-20', 'Customer Support', 'Slow response time for urgent field warranty claims', 'High', 'Medium', riskFormula(11), 'Establish 24-hour SLA escalation workflow', 'CS Manager', 'Open'],
      ['RSK-011', '2026-09-12', 'Warehouse', 'Mislabeling of quarantined non-conforming stock', 'Low', 'Low', riskFormula(12), 'Install locked red-zone cage with clear signage', 'Store Supervisor', 'Closed'],
      ['RSK-012', '2026-10-08', 'Engineering', 'Design revision mismatch between CAD and shop floor', 'Low', 'Medium', riskFormula(13), 'Require formal ECN sign-off prior to production release', 'Design Lead', 'Mitigated'],
    ],
    colWidths: { A: 86, B: 112, C: 128, D: 255, E: 92, F: 88, G: 125, H: 245, I: 125, J: 96 },
    centerCols: [0, 1, 4, 5, 6, 9],
    tabColor: '#DC2626',
    conditionalRules: [
      makeEqRule('qms2-r-crit', 'G', 2, 13, 'Critical', '#FECACA', '#7F1D1D', 'Critical Risk'),
      makeEqRule('qms2-r-hi', 'G', 2, 13, 'High', '#FED7AA', '#9A3412', 'High Risk'),
      makeEqRule('qms2-r-med', 'G', 2, 13, 'Medium', '#FEF9C3', '#854D0E', 'Medium Risk'),
      makeEqRule('qms2-r-low', 'G', 2, 13, 'Low', '#DCFCE7', '#166534', 'Low Risk'),
      makeEqRule('qms2-r-opn', 'J', 2, 13, 'Open', '#FEE2E2', '#991B1B', 'Open'),
      makeEqRule('qms2-r-cls', 'J', 2, 13, 'Closed', '#DCFCE7', '#166534', 'Closed'),
    ],
  });

  // Sheet 3: Suppliers_Register
  const suppliersSheet = buildStyledDataSheet({
    id: `qms2-sup-${stamp}`,
    name: 'Suppliers_Register',
    headers: [
      'Supplier ID',
      'Supplier Name',
      'Category',
      'Quality Score (%)',
      'Delivery Score (%)',
      'Overall Score (%)',
      'Supplier Rating (Auto)',
      'Status',
    ],
    dataRows: [
      ['SUP-001', 'Apex Precision Alloys Sdn Bhd', 'Raw Material', '94', '92', '=ROUND(D2*0.6+E2*0.4,1)', '=IF(F2>=85,"A",IF(F2>=70,"B","C"))', 'Approved'],
      ['SUP-002', 'Nusantara Electronics Corp', 'Components', '91', '88', '=ROUND(D3*0.6+E3*0.4,1)', '=IF(F3>=85,"A",IF(F3>=70,"B","C"))', 'Approved'],
      ['SUP-003', 'Metro Packaging Solutions', 'Packaging', '82', '79', '=ROUND(D4*0.6+E4*0.4,1)', '=IF(F4>=85,"A",IF(F4>=70,"B","C"))', 'Approved'],
      ['SUP-004', 'Klang Valley Metrology Lab', 'Calibration', '97', '95', '=ROUND(D5*0.6+E5*0.4,1)', '=IF(F5>=85,"A",IF(F5>=70,"B","C"))', 'Preferred'],
      ['SUP-005', 'Pacific Fasteners Trading', 'Hardware', '76', '72', '=ROUND(D6*0.6+E6*0.4,1)', '=IF(F6>=85,"A",IF(F6>=70,"B","C"))', 'Conditional'],
      ['SUP-006', 'Selangor Surface Coating', 'Subcontractor', '64', '68', '=ROUND(D7*0.6+E7*0.4,1)', '=IF(F7>=85,"A",IF(F7>=70,"B","C"))', 'Under Review'],
      ['SUP-007', 'Prima Logistics & Freight', 'Logistics', '88', '90', '=ROUND(D8*0.6+E8*0.4,1)', '=IF(F8>=85,"A",IF(F8>=70,"B","C"))', 'Preferred'],
      ['SUP-008', 'Bintang Industrial Gases', 'Consumables', '89', '84', '=ROUND(D9*0.6+E9*0.4,1)', '=IF(F9>=85,"A",IF(F9>=70,"B","C"))', 'Approved'],
      ['SUP-009', 'Utara Mould & Die Works', 'Tooling', '74', '78', '=ROUND(D10*0.6+E10*0.4,1)', '=IF(F10>=85,"A",IF(F10>=70,"B","C"))', 'Approved'],
      ['SUP-010', 'Eastern Polymer Supply', 'Raw Material', '62', '65', '=ROUND(D11*0.6+E11*0.4,1)', '=IF(F11>=85,"A",IF(F11>=70,"B","C"))', 'Under Review'],
    ],
    colWidths: { A: 98, B: 225, C: 120, D: 118, E: 120, F: 118, G: 138, H: 110 },
    numericCols: [3, 4, 5],
    centerCols: [0, 6, 7],
    tabColor: '#179448',
    conditionalRules: [
      makeEqRule('qms2-sup-a', 'G', 2, 11, 'A', '#DCFCE7', '#166534', 'Grade A'),
      makeEqRule('qms2-sup-b', 'G', 2, 11, 'B', '#FEF9C3', '#854D0E', 'Grade B'),
      makeEqRule('qms2-sup-c', 'G', 2, 11, 'C', '#FEE2E2', '#991B1B', 'Grade C'),
      makeDataBarRule('qms2-sup-bar', 'F', 2, 11, '#179448', 'Overall Score Bar'),
    ],
  });

  // Sheet 4: Enquiries_Log
  const enquiriesSheet = buildStyledDataSheet({
    id: `qms2-enq-${stamp}`,
    name: 'Enquiries_Log',
    headers: [
      'Enquiry ID',
      'Date',
      'Year-Month',
      'Client Name',
      'Description',
      'Estimated Value (RM)',
      'Status',
      'Remarks',
    ],
    dataRows: [
      ['ENQ-2601', '2026-07-04', '=TEXT(B2,"yyyy-mm")', 'Petra Energy Bhd', 'Custom stainless steel manifold assembly', '85000', 'Won', 'PO received'],
      ['ENQ-2602', '2026-07-15', '=TEXT(B3,"yyyy-mm")', 'Sime Industrial', 'Hydraulic control valve batch (50 units)', '42000', 'Won', 'Delivered Q3'],
      ['ENQ-2603', '2026-07-24', '=TEXT(B4,"yyyy-mm")', 'Vortex Automation', 'Precision CNC enclosure housing', '28500', 'Lost', 'Price gap 8%'],
      ['ENQ-2604', '2026-08-06', '=TEXT(B5,"yyyy-mm")', 'Malaysian Rail Systems', 'Signalling bracket fabrication', '115000', 'Won', 'Contract signed'],
      ['ENQ-2605', '2026-08-19', '=TEXT(B6,"yyyy-mm")', 'AeroTech Components', 'High-tolerance titanium fasteners', '64000', 'Lost', 'Lead time constraint'],
      ['ENQ-2606', '2026-09-03', '=TEXT(B7,"yyyy-mm")', 'Genting Utilities', 'Pressure vessel inspection & retrofit', '92000', 'Won', 'In execution'],
      ['ENQ-2607', '2026-09-14', '=TEXT(B8,"yyyy-mm")', 'Sunway Engineering', 'Modular steel skid assembly', '78000', 'Won', 'PO confirmed'],
      ['ENQ-2608', '2026-09-25', '=TEXT(B9,"yyyy-mm")', 'Penang SemiTech', 'Cleanroom stainless conveyor frame', '54000', 'Pending', 'Technical clarification'],
      ['ENQ-2609', '2026-10-08', '=TEXT(B10,"yyyy-mm")', 'Johor Port Services', 'Heavy-duty crane sensor mount', '67000', 'Won', 'Production started'],
      ['ENQ-2610', '2026-10-21', '=TEXT(B11,"yyyy-mm")', 'Sarawak Energy Corp', 'Substation control panel enclosure', '130000', 'Pending', 'Tender evaluation'],
      ['ENQ-2611', '2026-11-05', '=TEXT(B12,"yyyy-mm")', 'KPJ Healthcare Tech', 'Medical device precision chassis', '89000', 'Won', 'ISO 9001 audit passed'],
      ['ENQ-2612', '2026-11-18', '=TEXT(B13,"yyyy-mm")', 'UMW Manufacturing', 'Automated jig & fixture package', '74500', 'Won', 'Kick-off scheduled'],
      ['ENQ-2613', '2026-12-02', '=TEXT(B14,"yyyy-mm")', 'Top Glove Engineering', 'Dipping line thermal sensor kit', '58000', 'Won', 'Deposit cleared'],
      ['ENQ-2614', '2026-12-11', '=TEXT(B15,"yyyy-mm")', 'Westports Logistics', 'Automated gate barrier actuator', '96000', 'Pending', 'Final negotiation'],
    ],
    colWidths: { A: 96, B: 105, C: 98, D: 185, E: 245, F: 138, G: 92, H: 165 },
    numericCols: [5],
    centerCols: [0, 1, 2, 6],
    tabColor: '#2563EB',
    conditionalRules: [
      makeEqRule('qms2-enq-won', 'G', 2, 15, 'Won', '#DCFCE7', '#166534', 'Enquiry Won'),
      makeEqRule('qms2-enq-pnd', 'G', 2, 15, 'Pending', '#FEF9C3', '#854D0E', 'Enquiry Pending'),
      makeEqRule('qms2-enq-lst', 'G', 2, 15, 'Lost', '#FEE2E2', '#991B1B', 'Enquiry Lost'),
    ],
  });

  // Sheet 5: Trainings_Log
  const trainingsSheet = buildStyledDataSheet({
    id: `qms2-trn-${stamp}`,
    name: 'Trainings_Log',
    headers: [
      'Training ID',
      'Date',
      'Year-Month',
      'Training Title',
      'Department',
      'Trainer',
      'Planned / Actual Status',
      'Attendees',
    ],
    dataRows: [
      ['TRN-2601', '2026-07-08', '=TEXT(B2,"yyyy-mm")', 'ISO 9001:2015 Risk-Based Thinking', 'QA & Ops', 'Dr. Lim K.W.', 'Actual', '22'],
      ['TRN-2602', '2026-07-22', '=TEXT(B3,"yyyy-mm")', 'Supplier Audit & Evaluation Methods', 'Procurement', 'En. Roslan', 'Actual', '10'],
      ['TRN-2603', '2026-08-12', '=TEXT(B4,"yyyy-mm")', 'Statistical Process Control (SPC)', 'Production', 'Ir. Hafiz', 'Actual', '16'],
      ['TRN-2604', '2026-08-26', '=TEXT(B5,"yyyy-mm")', 'Contract Review & Client Requirements', 'Sales', 'Pn. Salmah', 'Planned', '12'],
      ['TRN-2605', '2026-09-09', '=TEXT(B6,"yyyy-mm")', 'Root Cause Analysis (8D & 5-Why)', 'Engineering', 'Dr. Lim K.W.', 'Actual', '18'],
      ['TRN-2606', '2026-09-21', '=TEXT(B7,"yyyy-mm")', 'Measurement System Analysis (MSA)', 'QA Lab', 'En. Devandran', 'Actual', '9'],
      ['TRN-2607', '2026-10-07', '=TEXT(B8,"yyyy-mm")', 'Internal Quality Auditor Refresher', 'All Depts', 'Pn. Nurul Ain', 'Actual', '14'],
      ['TRN-2608', '2026-10-24', '=TEXT(B9,"yyyy-mm")', 'Lean 5S Workplace Organization', 'Warehouse', 'En. Azman', 'Planned', '20'],
      ['TRN-2609', '2026-11-06', '=TEXT(B10,"yyyy-mm")', 'Document Control & Digital Records', 'Admin', 'Cik Amirah', 'Actual', '15'],
      ['TRN-2610', '2026-11-19', '=TEXT(B11,"yyyy-mm")', 'Customer Complaint Handling Workshop', 'Support', 'Pn. Salmah', 'Actual', '11'],
      ['TRN-2611', '2026-11-28', '=TEXT(B12,"yyyy-mm")', 'Preventive Maintenance Best Practices', 'Maintenance', 'En. Devandran', 'Planned', '13'],
      ['TRN-2612', '2026-12-04', '=TEXT(B13,"yyyy-mm")', 'Management Review Preparation', 'Management', 'QA Manager', 'Actual', '12'],
      ['TRN-2613', '2026-12-16', '=TEXT(B14,"yyyy-mm")', 'Annual QMS Compliance Briefing', 'All Depts', 'QA Manager', 'Planned', '35'],
      ['TRN-2614', '2026-12-20', '=TEXT(B15,"yyyy-mm")', 'Cybersecurity for QMS Cloud Records', 'IT & QA', 'IT Lead', 'Planned', '14'],
    ],
    colWidths: { A: 96, B: 105, C: 98, D: 245, E: 118, F: 122, G: 145, H: 92 },
    numericCols: [7],
    centerCols: [0, 1, 2, 6],
    tabColor: '#0D9488',
    conditionalRules: [
      makeEqRule('qms2-trn-act', 'G', 2, 15, 'Actual', '#DCFCE7', '#166534', 'Actual Completed'),
      makeEqRule('qms2-trn-pln', 'G', 2, 15, 'Planned', '#DBEAFE', '#1E40AF', 'Planned'),
    ],
  });

  // Sheet 6: Calc_Data (Risk Rating, Risk Matrix 3x3, Supplier Rating, Enquiries Monthly, Trainings Monthly)
  const calcRows: string[][] = [
    ['DYNAMIC SUMMARY FORMULAS (CALC_DATA — DRIVES ALL DASHBOARD KPI & CHARTS)', '', '', '', '', '', '', '', '', '', '', '', '', ''],
    ['Risk Rating', 'Count', '', 'Month', 'Received', 'Won', '', 'Month', 'Actual', 'Planned', 'Prob \\ Impact', 'Low', 'Medium', 'High'],
    ['Critical', '=COUNTIF(Risks_Register!G2:G13,A3)', '', '2026-07', '=COUNTIF(Enquiries_Log!C2:C15,D3)', '=COUNTIFS(Enquiries_Log!C2:C15,D3,Enquiries_Log!G2:G15,"Won")', '', '2026-07', '=COUNTIFS(Trainings_Log!C2:C15,H3,Trainings_Log!G2:G15,"Actual")', '=COUNTIFS(Trainings_Log!C2:C15,H3,Trainings_Log!G2:G15,"Planned")', 'High', '=COUNTIFS(Risks_Register!E2:E13,K3,Risks_Register!F2:F13,"Low")', '=COUNTIFS(Risks_Register!E2:E13,K3,Risks_Register!F2:F13,"Medium")', '=COUNTIFS(Risks_Register!E2:E13,K3,Risks_Register!F2:F13,"High")'],
    ['High', '=COUNTIF(Risks_Register!G2:G13,A4)', '', '2026-08', '=COUNTIF(Enquiries_Log!C2:C15,D4)', '=COUNTIFS(Enquiries_Log!C2:C15,D4,Enquiries_Log!G2:G15,"Won")', '', '2026-08', '=COUNTIFS(Trainings_Log!C2:C15,H4,Trainings_Log!G2:G15,"Actual")', '=COUNTIFS(Trainings_Log!C2:C15,H4,Trainings_Log!G2:G15,"Planned")', 'Medium', '=COUNTIFS(Risks_Register!E2:E13,K4,Risks_Register!F2:F13,"Low")', '=COUNTIFS(Risks_Register!E2:E13,K4,Risks_Register!F2:F13,"Medium")', '=COUNTIFS(Risks_Register!E2:E13,K4,Risks_Register!F2:F13,"High")'],
    ['Medium', '=COUNTIF(Risks_Register!G2:G13,A5)', '', '2026-09', '=COUNTIF(Enquiries_Log!C2:C15,D5)', '=COUNTIFS(Enquiries_Log!C2:C15,D5,Enquiries_Log!G2:G15,"Won")', '', '2026-09', '=COUNTIFS(Trainings_Log!C2:C15,H5,Trainings_Log!G2:G15,"Actual")', '=COUNTIFS(Trainings_Log!C2:C15,H5,Trainings_Log!G2:G15,"Planned")', 'Low', '=COUNTIFS(Risks_Register!E2:E13,K5,Risks_Register!F2:F13,"Low")', '=COUNTIFS(Risks_Register!E2:E13,K5,Risks_Register!F2:F13,"Medium")', '=COUNTIFS(Risks_Register!E2:E13,K5,Risks_Register!F2:F13,"High")'],
    ['Low', '=COUNTIF(Risks_Register!G2:G13,A6)', '', '2026-10', '=COUNTIF(Enquiries_Log!C2:C15,D6)', '=COUNTIFS(Enquiries_Log!C2:C15,D6,Enquiries_Log!G2:G15,"Won")', '', '2026-10', '=COUNTIFS(Trainings_Log!C2:C15,H6,Trainings_Log!G2:G15,"Actual")', '=COUNTIFS(Trainings_Log!C2:C15,H6,Trainings_Log!G2:G15,"Planned")', '', '', '', ''],
    ['', '', '', '2026-11', '=COUNTIF(Enquiries_Log!C2:C15,D7)', '=COUNTIFS(Enquiries_Log!C2:C15,D7,Enquiries_Log!G2:G15,"Won")', '', '2026-11', '=COUNTIFS(Trainings_Log!C2:C15,H7,Trainings_Log!G2:G15,"Actual")', '=COUNTIFS(Trainings_Log!C2:C15,H7,Trainings_Log!G2:G15,"Planned")', '', '', '', ''],
    ['', '', '', '2026-12', '=COUNTIF(Enquiries_Log!C2:C15,D8)', '=COUNTIFS(Enquiries_Log!C2:C15,D8,Enquiries_Log!G2:G15,"Won")', '', '2026-12', '=COUNTIFS(Trainings_Log!C2:C15,H8,Trainings_Log!G2:G15,"Actual")', '=COUNTIFS(Trainings_Log!C2:C15,H8,Trainings_Log!G2:G15,"Planned")', '', '', '', ''],
    ['Supplier Rating', 'Count', '', 'Total Enquiries', '=SUM(E3:E8)', '=SUM(F3:F8)', '', 'Total Trainings', '=SUM(I3:I8)', '=SUM(J3:J8)', '', '', '', ''],
    ['A', '=COUNTIF(Suppliers_Register!G2:G11,A10)', '', 'Win Rate (%)', '=IF(E9>0,ROUND(F9/E9*100,1),0)', '', '', 'Pipeline (RM)', '=SUM(Enquiries_Log!F2:F15)', '', '', '', '', ''],
    ['B', '=COUNTIF(Suppliers_Register!G2:G11,A11)', '', 'Avg Supplier (%)', '=ROUND(AVERAGE(Suppliers_Register!F2:F11),1)', '', '', 'Total Attendees', '=SUM(Trainings_Log!H2:H15)', '', '', '', '', ''],
    ['C', '=COUNTIF(Suppliers_Register!G2:G11,A12)', '', '', '', '', '', '', '', '', '', '', '', ''],
  ];

  const calcStyles: Record<string, CellFormatting> = {
    A1: { bold: true, fontSizePt: 11, align: 'center', valign: 'middle', bgColor: THEME_HEADER_DARK, textColor: '#FFFFFF' },
  };
  ['A2', 'B2', 'D2', 'E2', 'F2', 'H2', 'I2', 'J2', 'K2', 'L2', 'M2', 'N2', 'A9', 'B9'].forEach((k) => {
    calcStyles[k] = {
      bold: true,
      fontSizePt: 9.5,
      align: 'center',
      valign: 'middle',
      bgColor: THEME_HEADER_MAIN,
      textColor: '#FFFFFF',
      borderBottom: '2px solid #064E3B',
    };
  });
  for (let r = 3; r <= 12; r++) {
    for (let c = 0; c < 14; c++) {
      const col = ALL_COLUMN_LETTERS[c];
      const k = `${col}${r}`;
      if (!calcStyles[k] && calcRows[r - 1]?.[c]) {
        const isVal = [1, 4, 5, 8, 9, 11, 12, 13].includes(c);
        calcStyles[k] = {
          bold: isVal || r === 9,
          fontSizePt: 9.5,
          align: isVal ? 'right' : 'left',
          bgColor: r === 9 ? '#ECFDF5' : r % 2 === 0 ? THEME_ALT_ROW : '#FFFFFF',
          textColor: '#0F172A',
          borderTop: '1px solid #E2E8F0',
          borderBottom: '1px solid #E2E8F0',
          borderLeft: '1px solid #E2E8F0',
          borderRight: '1px solid #E2E8F0',
        };
      }
    }
  }

  const calcSheet: LembarSheetData = {
    id: `qms2-calc-${stamp}`,
    name: 'Calc_Data',
    rows: makeGridRows(calcRows, 14, 15),
    columnCount: 14,
    cellStyles: calcStyles,
    merges: [{ startRow: 1, startCol: 'A', rowSpan: 1, colSpan: 14 }],
    colWidths: { A: 112, B: 74, C: 24, D: 98, E: 84, F: 76, G: 24, H: 102, I: 86, J: 78, K: 102, L: 66, M: 74, N: 66 },
    rowHeights: { 1: 32, 2: 28 },
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'landscape',
    pageColor: '#FFFFFF',
    attachedImages: [],
    textArtItems: [],
    shapeItems: [],
    tabColor: '#334155',
    conditionalRules: [],
  };

  const dataSheets = [risksSheet, suppliersSheet, enquiriesSheet, trainingsSheet, calcSheet];
  const workbookRefs: WorkbookSheetRef[] = dataSheets.map((s) => ({
    name: s.name,
    rows: s.rows,
  }));

  // Sheet 1: Dashboard
  const dashboardSheet = buildDashboardSheet({
    id: `qms2-dash-${stamp}`,
    bannerTitle: 'ISO 9001 and QMS Dashboards',
    subtitleBar: 'RISKS REGISTER · SUPPLIER PERFORMANCE · ENQUIRIES CONVERSION · TRAINING EXECUTION (AUTO-SYNCED FROM CALC_DATA)',
    kpis: [
      { label: 'TOTAL RISKS', formula: '=COUNTA(Risks_Register!A2:A13)', accentBg: '#FEF2F2', accentText: '#991B1B' },
      { label: 'CRITICAL + HIGH RISKS', formula: '=Calc_Data!B3+Calc_Data!B4', accentBg: '#FFF7ED', accentText: '#9A3412' },
      { label: 'GRADE A SUPPLIERS', formula: '=Calc_Data!B10', accentBg: '#ECFDF5', accentText: '#065F46' },
      { label: 'ENQUIRY WIN RATE (%)', formula: '=Calc_Data!E10', accentBg: '#EFF6FF', accentText: '#1D4ED8' },
      { label: 'PIPELINE VALUE (RM)', formula: '=Calc_Data!I10', accentBg: '#F0FDF4', accentText: '#15803D' },
      { label: 'ACTUAL TRAININGS', formula: '=Calc_Data!I9', accentBg: '#F5F3FF', accentText: '#6D28D9' },
    ],
    charts: [
      {
        id: `qms2-ch-risk-rating-${stamp}`,
        row: 7,
        startCol: 'A',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'bar',
          title: 'Risk Rating Distribution',
          subtitle: 'Risks_Register',
          sheetName: 'Calc_Data',
          labelRange: 'A3:A6',
          valueRange: 'B3:B6',
          accentColor: '#DC2626',
        },
      },
      {
        id: `qms2-ch-risk-matrix-${stamp}`,
        row: 7,
        startCol: 'G',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'risk-matrix',
          title: 'Risk Matrix (Probability × Impact)',
          subtitle: '3×3 ISO Heatmap',
          sheetName: 'Calc_Data',
          labelRange: 'K3:K5',
          valueRange: 'L3:N5',
          matrixRange: 'L3:N5',
          accentColor: '#DC2626',
        },
      },
      {
        id: `qms2-ch-suppliers-${stamp}`,
        row: 9,
        startCol: 'A',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'donut',
          title: 'Suppliers Rating (Grade A / B / C)',
          subtitle: 'Suppliers_Register',
          sheetName: 'Calc_Data',
          labelRange: 'A10:A12',
          valueRange: 'B10:B12',
          accentColor: '#179448',
        },
      },
      {
        id: `qms2-ch-enquiries-${stamp}`,
        row: 9,
        startCol: 'G',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'grouped-bar',
          title: 'Enquiries: Received Vs Won',
          subtitle: 'Monthly Trend',
          sheetName: 'Calc_Data',
          labelRange: 'D3:D8',
          valueRange: 'E3:E8',
          valueRange2: 'F3:F8',
          series1Label: 'Received',
          series2Label: 'Won',
          accentColor: '#2563EB',
          accentColor2: '#179448',
        },
      },
      {
        id: `qms2-ch-trainings-${stamp}`,
        row: 11,
        startCol: 'A',
        colSpan: 12,
        widthPx: 500,
        heightPx: 220,
        binding: {
          chartType: 'grouped-bar',
          title: 'Trainings: Actual vs Planned',
          subtitle: 'Trainings_Log',
          sheetName: 'Calc_Data',
          labelRange: 'H3:H8',
          valueRange: 'I3:I8',
          valueRange2: 'J3:J8',
          series1Label: 'Actual',
          series2Label: 'Planned',
          accentColor: '#179448',
          accentColor2: '#0284C7',
        },
      },
    ],
    workbookSheetsForRender: workbookRefs,
  });

  return finalizeWorkbook(
    `lembar-qms2-${stamp}`,
    title,
    [dashboardSheet, ...dataSheets],
    ''
  );
}

// ============================================================================
// TEMPLAT 3: QMS Suite Dashboard (Project, NCR, SOP & COPQ) — 9 Helaian
// ============================================================================
function buildTemplate3QmsSuite(title: string): SavedLembarWork {
  const stamp = Date.now();
  const enMonthFormula = (colRef: string) =>
    `=CHOOSE(MONTH(${colRef}),"January","February","March","April","May","June","July","August","September","October","November","December")`;

  // Sheet 2: NCR_Log
  const ncrDaysFormula = (r: number) =>
    `=IF(L${r}="Closed",DATEDIF(B${r},K${r},"D"),IFERROR(DATEDIF(B${r},TODAY(),"D"),DATEDIF(B${r},"2026-12-23","D")))`;
  const ncrAgeFormula = (r: number) =>
    `=IF(L${r}="Closed","Closed",IF(M${r}<=7,"0-7 Days",IF(M${r}<=30,"8-30 Days","30+ Days")))`;

  const ncrSheet = buildStyledDataSheet({
    id: `qms3-ncr-${stamp}`,
    name: 'NCR_Log',
    headers: [
      'NCR No.',
      'Date Raised',
      'Year',
      'Month',
      'Activity / Trade',
      'Location',
      'Description of Non-Conformance',
      'Severity',
      'Responsible Person',
      'Target Close Date',
      'Actual Close Date',
      'Status',
      'Days Open',
      'Ageing Bucket',
    ],
    dataRows: [
      ['NCR-001', '2026-02-10', '=YEAR(B2)', enMonthFormula('B2'), 'Concrete Works', 'Block A - L3', 'Honeycombing detected on column C12 after formwork stripping', 'Major', 'Ir. Syafiq', '2026-02-20', '2026-02-18', 'Closed', ncrDaysFormula(2), ncrAgeFormula(2)],
      ['NCR-002', '2026-03-05', '=YEAR(B3)', enMonthFormula('B3'), 'Structural Steel', 'Podium Roof', 'Weld bead undercut exceeding AWS D1.1 limit on truss T4', 'Critical', 'En. Razak', '2026-03-15', '2026-03-14', 'Closed', ncrDaysFormula(3), ncrAgeFormula(3)],
      ['NCR-003', '2026-04-12', '=YEAR(B4)', enMonthFormula('B4'), 'MEP Installation', 'Basement B1', 'Chilled water pipe insulation vapour barrier torn at joint', 'Minor', 'En. Tan W.K.', '2026-04-22', '2026-04-20', 'Closed', ncrDaysFormula(4), ncrAgeFormula(4)],
      ['NCR-004', '2026-05-19', '=YEAR(B5)', enMonthFormula('B5'), 'Waterproofing', 'Block B - Roof', 'Membrane overlap less than specified 100mm near parapet', 'Major', 'En. Zulkifli', '2026-05-29', '2026-05-28', 'Closed', ncrDaysFormula(5), ncrAgeFormula(5)],
      ['NCR-005', '2026-06-22', '=YEAR(B6)', enMonthFormula('B6'), 'Architectural', 'Block A - L8', 'Wall plaster verticality out of tolerance by 6mm over 2m', 'Minor', 'Pn. Aisyah', '2026-07-02', '2026-07-01', 'Closed', ncrDaysFormula(6), ncrAgeFormula(6)],
      ['NCR-006', '2026-07-14', '=YEAR(B7)', enMonthFormula('B7'), 'Concrete Works', 'Block B - L5', 'Concrete cube 7-day compressive strength below 75% target', 'Critical', 'Ir. Syafiq', '2026-07-30', '2026-07-29', 'Closed', ncrDaysFormula(7), ncrAgeFormula(7)],
      ['NCR-007', '2026-08-25', '=YEAR(B8)', enMonthFormula('B8'), 'MEP Installation', 'Main Substation', 'Earthing pit resistance reading 2.4 ohm (>1.0 ohm spec)', 'Major', 'En. Tan W.K.', '2026-09-08', '2026-09-05', 'Closed', ncrDaysFormula(8), ncrAgeFormula(8)],
      ['NCR-008', '2026-09-18', '=YEAR(B9)', enMonthFormula('B9'), 'Facade & Glazing', 'Tower East', 'Silicone weather seal air-bubble voids on curtain wall panel', 'Minor', 'En. Wong', '2026-09-30', '2026-09-29', 'Closed', ncrDaysFormula(9), ncrAgeFormula(9)],
      ['NCR-009', '2026-10-28', '=YEAR(B10)', enMonthFormula('B10'), 'Structural Steel', 'Link Bridge', 'Intumescent fire coating DFT measured below 900 microns', 'Major', 'En. Razak', '2026-11-18', '', 'Open', ncrDaysFormula(10), ncrAgeFormula(10)],
      ['NCR-010', '2026-11-26', '=YEAR(B11)', enMonthFormula('B11'), 'Waterproofing', 'Podium Deck', 'Ponding test revealed minor seepage at expansion joint', 'Major', 'En. Zulkifli', '2026-12-15', '', 'Open', ncrDaysFormula(11), ncrAgeFormula(11)],
      ['NCR-011', '2026-12-08', '=YEAR(B12)', enMonthFormula('B12'), 'Architectural', 'Block B - Lobby', 'Marble floor tile lippage >1.5mm at reception entrance', 'Minor', 'Pn. Aisyah', '2026-12-28', '', 'In Progress', ncrDaysFormula(12), ncrAgeFormula(12)],
      ['NCR-012', '2026-12-18', '=YEAR(B13)', enMonthFormula('B13'), 'MEP Installation', 'Block A - L12', 'Fire damper actuator wiring not terminated to BMS panel', 'Major', 'En. Tan W.K.', '2026-12-30', '', 'Open', ncrDaysFormula(13), ncrAgeFormula(13)],
    ],
    colWidths: {
      A: 88, B: 102, C: 60, D: 92, E: 130, F: 122, G: 265,
      H: 82, I: 120, J: 112, K: 112, L: 96, M: 82, N: 96,
    },
    numericCols: [2, 12],
    centerCols: [0, 1, 3, 7, 9, 10, 11, 13],
    tabColor: '#DC2626',
    conditionalRules: [
      makeEqRule('qms3-ncr-crit', 'H', 2, 13, 'Critical', '#FECACA', '#7F1D1D', 'Critical'),
      makeEqRule('qms3-ncr-maj', 'H', 2, 13, 'Major', '#FED7AA', '#9A3412', 'Major'),
      makeEqRule('qms3-ncr-min', 'H', 2, 13, 'Minor', '#FEF9C3', '#854D0E', 'Minor'),
      makeEqRule('qms3-ncr-cls', 'L', 2, 13, 'Closed', '#DCFCE7', '#166534', 'Closed'),
      makeEqRule('qms3-ncr-opn', 'L', 2, 13, 'Open', '#FEE2E2', '#991B1B', 'Open'),
      makeEqRule('qms3-ncr-wip', 'L', 2, 13, 'In Progress', '#FEF9C3', '#854D0E', 'In Progress'),
      makeEqRule('qms3-ncr-age30', 'N', 2, 13, '30+ Days', '#FEE2E2', '#991B1B', 'Overdue 30+ Days'),
    ],
  });

  // Sheet 3: SOP_Register
  const sopSheet = buildStyledDataSheet({
    id: `qms3-sop-${stamp}`,
    name: 'SOP_Register',
    headers: ['SOP No.', 'SOP Title', 'Department / Process', 'Version', 'Effective Date', 'Owner', 'Status', 'Next Review Date'],
    dataRows: [
      ['SOP-QMS-01', 'Project Quality Plan & ITP Control', 'QA/QC', 'v3.0', '2026-01-10', 'QA Manager', 'Active', '2027-01-10'],
      ['SOP-QMS-02', 'Non-Conformance Report (NCR) & CAPA Workflow', 'QA/QC', 'v2.5', '2026-01-15', 'QA Manager', 'Active', '2027-01-15'],
      ['SOP-CON-03', 'Concrete Pouring, Curing & Cube Testing', 'Civil & Structural', 'v2.2', '2026-02-01', 'Ir. Syafiq', 'Active', '2027-02-01'],
      ['SOP-STL-04', 'Structural Steel Fabrication & NDT Welding Inspection', 'Structural Steel', 'v1.8', '2026-02-20', 'En. Razak', 'Active', '2027-02-20'],
      ['SOP-MEP-05', 'MEP Testing & Commissioning (T&C) Procedure', 'MEP', 'v2.0', '2026-03-15', 'En. Tan W.K.', 'Active', '2027-03-15'],
      ['SOP-ARC-06', 'Waterproofing & Wet Area Ponding Test', 'Architectural', 'v1.9', '2026-04-01', 'En. Zulkifli', 'Under Review', '2026-12-31'],
      ['SOP-MAT-07', 'Incoming Material Inspection & Approval (MIR)', 'Procurement / QC', 'v2.1', '2026-05-05', 'Pn. Farah', 'Active', '2027-05-05'],
      ['SOP-FAC-08', 'Curtain Wall & Glazing Water Tightness Test', 'Facade', 'v1.4', '2026-06-12', 'En. Wong', 'Under Review', '2026-12-30'],
      ['SOP-OLD-00', 'Legacy Manual Paper Inspection Log (2023)', 'QA/QC', 'v1.0', '2023-04-01', 'QA Manager', 'Obsolete', '2024-04-01'],
    ],
    colWidths: { A: 105, B: 265, C: 138, D: 72, E: 112, F: 118, G: 106, H: 120 },
    centerCols: [0, 3, 4, 6, 7],
    tabColor: '#0D9488',
    conditionalRules: [
      makeEqRule('qms3-sop-act', 'G', 2, 10, 'Active', '#DCFCE7', '#166534', 'Active'),
      makeEqRule('qms3-sop-rev', 'G', 2, 10, 'Under Review', '#FEF9C3', '#854D0E', 'Under Review'),
      makeEqRule('qms3-sop-obs', 'G', 2, 10, 'Obsolete', '#FEE2E2', '#991B1B', 'Obsolete'),
    ],
  });

  // Sheet 4: Site_Inspections
  const inspectionsSheet = buildStyledDataSheet({
    id: `qms3-insp-${stamp}`,
    name: 'Site_Inspections',
    headers: ['Inspection ID', 'Date', 'Year', 'Month', 'Location', 'Trade / Activity', 'Inspector', 'Result', 'Score (%)', 'Remarks'],
    dataRows: [
      ['INSP-2601', '2026-03-11', '=YEAR(B2)', enMonthFormula('B2'), 'Block A', 'Concrete Works', 'QA Inspector 1', 'Pass', '92', 'Slump & rebar cover compliant'],
      ['INSP-2602', '2026-04-09', '=YEAR(B3)', enMonthFormula('B3'), 'Podium Roof', 'Structural Steel', 'QA Inspector 2', 'Pass', '88', 'NDT ultrasonic weld test passed'],
      ['INSP-2603', '2026-05-15', '=YEAR(B4)', enMonthFormula('B4'), 'Basement B1', 'MEP Installation', 'QA Inspector 1', 'Pass', '91', 'Pressure test held 24 hrs'],
      ['INSP-2604', '2026-06-20', '=YEAR(B5)', enMonthFormula('B5'), 'Block B', 'Waterproofing', 'QA Inspector 3', 'Conditional', '76', 'Minor touch-up at corner fillet'],
      ['INSP-2605', '2026-07-18', '=YEAR(B6)', enMonthFormula('B6'), 'Block A', 'Architectural', 'QA Inspector 2', 'Pass', '89', 'Skim coat & tile alignment good'],
      ['INSP-2606', '2026-08-22', '=YEAR(B7)', enMonthFormula('B7'), 'Main Substation', 'MEP Installation', 'QA Inspector 1', 'Pass', '94', 'Switchgear torque verified'],
      ['INSP-2607', '2026-09-14', '=YEAR(B8)', enMonthFormula('B8'), 'Tower East', 'Facade & Glazing', 'QA Inspector 3', 'Pass', '87', 'Hose test no leakage'],
      ['INSP-2608', '2026-10-27', '=YEAR(B9)', enMonthFormula('B9'), 'Link Bridge', 'Structural Steel', 'QA Inspector 2', 'Fail', '64', 'Linked to NCR-009 DFT coating'],
      ['INSP-2609', '2026-11-25', '=YEAR(B10)', enMonthFormula('B10'), 'Podium Deck', 'Waterproofing', 'QA Inspector 3', 'Fail', '68', 'Linked to NCR-010 ponding'],
      ['INSP-2610', '2026-12-12', '=YEAR(B11)', enMonthFormula('B11'), 'Block B', 'Architectural', 'QA Inspector 1', 'Pass', '90', 'Ceiling grid & lighting aligned'],
    ],
    colWidths: { A: 102, B: 102, C: 60, D: 92, E: 122, F: 132, G: 118, H: 92, I: 86, J: 225 },
    numericCols: [2, 8],
    centerCols: [0, 1, 3, 7],
    tabColor: '#0284C7',
    conditionalRules: [
      makeEqRule('qms3-insp-p', 'H', 2, 11, 'Pass', '#DCFCE7', '#166534', 'Pass'),
      makeEqRule('qms3-insp-c', 'H', 2, 11, 'Conditional', '#FEF9C3', '#854D0E', 'Conditional'),
      makeEqRule('qms3-insp-f', 'H', 2, 11, 'Fail', '#FEE2E2', '#991B1B', 'Fail'),
      makeDataBarRule('qms3-insp-bar', 'I', 2, 11, '#0284C7', 'Inspection Score Bar'),
    ],
  });

  // Sheet 5: Quality_Rating
  const ratingSheet = buildStyledDataSheet({
    id: `qms3-rat-${stamp}`,
    name: 'Quality_Rating',
    headers: ['Location', 'Workmanship (40%)', 'Material Quality (30%)', 'Compliance (30%)', 'Overall Rating (%)', 'Remarks'],
    dataRows: [
      ['Block A', '91', '94', '92', '=ROUND(B2*0.4+C2*0.3+D2*0.3,1)', 'Consistent QLASSIC-ready finishing'],
      ['Block B', '84', '89', '86', '=ROUND(B3*0.4+C3*0.3+D3*0.3,1)', 'Lobby tile rectification ongoing'],
      ['Podium Deck', '78', '85', '80', '=ROUND(B4*0.4+C4*0.3+D4*0.3,1)', 'Awaiting expansion joint re-test'],
      ['Basement B1', '88', '92', '93', '=ROUND(B5*0.4+C5*0.3+D5*0.3,1)', 'MEP & drainage fully approved'],
      ['Tower East', '89', '91', '90', '=ROUND(B6*0.4+C6*0.3+D6*0.3,1)', 'Facade QA tests passed'],
      ['Link Bridge', '76', '86', '78', '=ROUND(B7*0.4+C7*0.3+D7*0.3,1)', 'Fire coating rework in progress'],
      ['Main Substation', '93', '95', '96', '=ROUND(B8*0.4+C8*0.3+D8*0.3,1)', 'Zero outstanding defects'],
    ],
    colWidths: { A: 140, B: 138, C: 145, D: 132, E: 138, F: 245 },
    numericCols: [1, 2, 3, 4],
    centerCols: [],
    tabColor: '#179448',
    conditionalRules: [
      makeDataBarRule('qms3-rat-bar', 'E', 2, 8, '#179448', 'Weighted Quality Rating'),
    ],
  });

  // Sheet 6: Quality_Training
  const trainingSheet = buildStyledDataSheet({
    id: `qms3-trn-${stamp}`,
    name: 'Quality_Training',
    headers: ['Training ID', 'Date', 'Year', 'Month', 'Topic', 'Trainer', 'Attendees', 'Duration (Hrs)', 'Status'],
    dataRows: [
      ['QTR-01', '2026-02-14', '=YEAR(B2)', enMonthFormula('B2'), 'Concrete Quality & Cube Sampling Control', 'Ir. Syafiq', '24', '4', 'Completed'],
      ['QTR-02', '2026-04-10', '=YEAR(B3)', enMonthFormula('B3'), 'Structural Welding NDT & Coating DFT Standards', 'En. Razak', '18', '6', 'Completed'],
      ['QTR-03', '2026-06-05', '=YEAR(B4)', enMonthFormula('B4'), 'QLASSIC & CONQUAS Architectural Workmanship', 'QA Manager', '30', '8', 'Completed'],
      ['QTR-04', '2026-08-18', '=YEAR(B5)', enMonthFormula('B5'), 'Waterproofing Detailing & Ponding Test Best Practices', 'En. Zulkifli', '20', '4', 'Completed'],
      ['QTR-05', '2026-10-09', '=YEAR(B6)', enMonthFormula('B6'), 'MEP Testing, Commissioning & BMS Integration', 'En. Tan W.K.', '22', '6', 'Completed'],
      ['QTR-06', '2026-11-14', '=YEAR(B7)', enMonthFormula('B7'), 'Effective NCR Root Cause & COPQ Reduction', 'QA Manager', '26', '4', 'Completed'],
      ['QTR-07', '2026-12-09', '=YEAR(B8)', enMonthFormula('B8'), 'Pre-Handover Snagging & Defect Zero Workshop', 'QA Manager', '35', '4', 'Completed'],
      ['QTR-08', '2026-12-28', '=YEAR(B9)', enMonthFormula('B9'), 'Final Project QA Dossier & O&M Documentation', 'Doc Control', '15', '3', 'Scheduled'],
    ],
    colWidths: { A: 92, B: 102, C: 60, D: 92, E: 275, F: 118, G: 86, H: 105, I: 98 },
    numericCols: [2, 6, 7],
    centerCols: [0, 1, 3, 8],
    tabColor: '#7C3AED',
    conditionalRules: [
      makeEqRule('qms3-trn-cmp', 'I', 2, 9, 'Completed', '#DCFCE7', '#166534', 'Completed'),
      makeEqRule('qms3-trn-sch', 'I', 2, 9, 'Scheduled', '#DBEAFE', '#1E40AF', 'Scheduled'),
    ],
  });

  // Sheet 7: COPQ_Log
  const copqSheet = buildStyledDataSheet({
    id: `qms3-copq-${stamp}`,
    name: 'COPQ_Log',
    headers: ['Ref No.', 'Date', 'Year', 'Month', 'Category', 'Description', 'Labour (RM)', 'Material (RM)', 'Total Cost (RM)', 'NCR Ref'],
    dataRows: [
      ['COPQ-01', '2026-02-18', '=YEAR(B2)', enMonthFormula('B2'), 'Rework', 'Non-shrink grout patching & pull-off test on column C12', '2400', '1650', '=G2+H2', 'NCR-001'],
      ['COPQ-02', '2026-03-14', '=YEAR(B3)', enMonthFormula('B3'), 'Rework', 'Gouging, re-welding & 100% MPI re-inspection of truss T4', '4200', '1900', '=G3+H3', 'NCR-002'],
      ['COPQ-03', '2026-04-20', '=YEAR(B4)', enMonthFormula('B4'), 'Material Scrap', 'Replacement of damaged chilled water pipe insulation', '950', '1450', '=G4+H4', 'NCR-003'],
      ['COPQ-04', '2026-05-28', '=YEAR(B5)', enMonthFormula('B5'), 'Rework', 'Re-torching waterproofing membrane at Block B parapet', '3100', '2850', '=G5+H5', 'NCR-004'],
      ['COPQ-05', '2026-07-01', '=YEAR(B6)', enMonthFormula('B6'), 'Rework', 'Hacking & re-plastering out-of-plumb wall at L8', '1850', '920', '=G6+H6', 'NCR-005'],
      ['COPQ-06', '2026-07-29', '=YEAR(B7)', enMonthFormula('B7'), 'Testing & Delay', 'Core cutting test & structural consultant assessment fee', '3500', '4800', '=G7+H7', 'NCR-006'],
      ['COPQ-07', '2026-09-05', '=YEAR(B8)', enMonthFormula('B8'), 'Rework', 'Additional copper earthing rod installation & re-test', '1600', '2200', '=G8+H8', 'NCR-007'],
      ['COPQ-08', '2026-11-10', '=YEAR(B9)', enMonthFormula('B9'), 'Rework', 'Additional coat of intumescent fire paint on link bridge', '5400', '6900', '=G9+H9', 'NCR-009'],
      ['COPQ-09', '2026-12-04', '=YEAR(B10)', enMonthFormula('B10'), 'Warranty / Snag', 'Expansion joint sealant injection & re-ponding test', '2800', '3150', '=G10+H10', 'NCR-010'],
    ],
    colWidths: { A: 88, B: 102, C: 60, D: 92, E: 122, F: 265, G: 102, H: 108, I: 118, J: 92 },
    numericCols: [2, 6, 7, 8],
    centerCols: [0, 1, 3, 9],
    tabColor: '#B45309',
    conditionalRules: [
      makeDataBarRule('qms3-copq-bar', 'I', 2, 10, '#D97706', 'COPQ Cost Impact'),
    ],
  });

  // Sheet 8: Best_Practices
  const bestPracticesSheet = buildStyledDataSheet({
    id: `qms3-bp-${stamp}`,
    name: 'Best_Practices',
    headers: ['No.', 'Date', 'Category', 'Best Practice / Learning Point', 'Impact / Benefit', 'Major NCR Details / Photo Ref'],
    dataRows: [
      ['BP-01', '2026-03-01', 'Concrete Works', 'Pre-pour checklist with mandatory vibrator standby & slump sign-off', 'Reduced honeycombing NCRs by 80% across upper floors', 'Ref: NCR-001 / PHOTO-C12-OK'],
      ['BP-02', '2026-04-15', 'Structural Steel', 'Shop mock-up weld qualification before site truss erection', 'Zero structural weld rejections after April 2026', 'Ref: NCR-002 / NDT-RPT-04'],
      ['BP-03', '2026-06-12', 'Waterproofing', 'QR-coded wet area hold point inspection prior to screed', 'Cut ponding re-test rework cost by RM14,000', 'Ref: NCR-004 / WP-LOG-B'],
      ['BP-04', '2026-08-28', 'MEP', 'Color-coded tagging for tested & commissioned chilled water loops', 'Faster handover sign-off with consultant engineers', 'Ref: INSP-2603 / MEP-TAG-01'],
      ['BP-05', '2026-10-18', 'Quality Culture', 'Weekly 15-min Quality Toolbox Talk showcasing zero-defect zones', 'Improved average site quality rating to >86%', 'Ref: QTR-06 / TOOLBOX-W42'],
      ['BP-06', '2026-12-01', 'Digital QA', 'Digital photo snagging linked directly to NCR register & COPQ', 'Real-time visibility for management review meetings', 'Ref: DASH-2026 / DIGI-QA'],
    ],
    colWidths: { A: 72, B: 102, C: 132, D: 270, E: 235, F: 195 },
    centerCols: [0, 1],
    tabColor: '#059669',
    conditionalRules: [],
  });

  // Sheet 9: Calc_Data (Reference Lists + Summary Formulas for Activity Closed/Open, NCR Status, COPQ Category)
  const calcRows: string[][] = [
    ['QMS SUITE REFERENCE LISTS & DYNAMIC CALCULATION TABLES (CALC_DATA)', '', '', '', '', '', '', '', '', '', '', '', '', ''],
    ['Activity List', 'Location List', 'Month Name', 'Month Num', 'Year List', 'NCR Status', 'SOP Status', '', 'Activity', 'Closed', 'Open', '', 'Status', 'Count'],
    ['Concrete Works', 'Block A', 'January', '1', '2024', 'Closed', 'Active', '', 'Concrete Works', '=COUNTIFS(NCR_Log!E2:E13,I3,NCR_Log!L2:L13,"Closed")', '=COUNTIFS(NCR_Log!E2:E13,I3,NCR_Log!L2:L13,"Open")', '', 'Closed', '=COUNTIF(NCR_Log!L2:L13,M3)'],
    ['Structural Steel', 'Block B', 'February', '2', '2025', 'Open', 'Under Review', '', 'Structural Steel', '=COUNTIFS(NCR_Log!E2:E13,I4,NCR_Log!L2:L13,"Closed")', '=COUNTIFS(NCR_Log!E2:E13,I4,NCR_Log!L2:L13,"Open")', '', 'Open', '=COUNTIF(NCR_Log!L2:L13,M4)'],
    ['MEP Installation', 'Podium Deck', 'March', '3', '2026', 'In Progress', 'Obsolete', '', 'MEP Installation', '=COUNTIFS(NCR_Log!E2:E13,I5,NCR_Log!L2:L13,"Closed")', '=COUNTIFS(NCR_Log!E2:E13,I5,NCR_Log!L2:L13,"Open")', '', 'In Progress', '=COUNTIF(NCR_Log!L2:L13,M5)'],
    ['Waterproofing', 'Basement B1', 'April', '4', '2027', '', '', '', 'Waterproofing', '=COUNTIFS(NCR_Log!E2:E13,I6,NCR_Log!L2:L13,"Closed")', '=COUNTIFS(NCR_Log!E2:E13,I6,NCR_Log!L2:L13,"Open")', '', '', ''],
    ['Architectural', 'Tower East', 'May', '5', '', '', '', '', 'Architectural', '=COUNTIFS(NCR_Log!E2:E13,I7,NCR_Log!L2:L13,"Closed")', '=COUNTIFS(NCR_Log!E2:E13,I7,NCR_Log!L2:L13,"Open")', '', 'COPQ Category', 'Total Cost (RM)'],
    ['Facade & Glazing', 'Link Bridge', 'June', '6', '', '', '', '', 'Facade & Glazing', '=COUNTIFS(NCR_Log!E2:E13,I8,NCR_Log!L2:L13,"Closed")', '=COUNTIFS(NCR_Log!E2:E13,I8,NCR_Log!L2:L13,"Open")', '', 'Rework', '=SUMIF(COPQ_Log!E2:E10,M8,COPQ_Log!I2:I10)'],
    ['', 'Main Substation', 'July', '7', '', '', '', '', 'Total NCR', '=SUM(J3:J8)', '=SUM(K3:K8)', '', 'Material Scrap', '=SUMIF(COPQ_Log!E2:E10,M9,COPQ_Log!I2:I10)'],
    ['', '', 'August', '8', '', '', '', '', 'Closure Rate (%)', '=IF(COUNTA(NCR_Log!A2:A13)>0,ROUND(M3_REF,1),0)', '', '', 'Testing & Delay', '=SUMIF(COPQ_Log!E2:E10,M10,COPQ_Log!I2:I10)'],
    ['', '', 'September', '9', '', '', '', '', 'Pass Rate (%)', '=IF(COUNTA(Site_Inspections!A2:A11)>0,ROUND(COUNTIF(Site_Inspections!H2:H11,"Pass")/COUNTA(Site_Inspections!A2:A11)*100,1),0)', '', '', 'Warranty / Snag', '=SUMIF(COPQ_Log!E2:E10,M11,COPQ_Log!I2:I10)'],
    ['', '', 'October', '10', '', '', '', '', 'Total COPQ (RM)', '=SUM(COPQ_Log!I2:I10)', '', '', 'Grand COPQ', '=SUM(N8:N11)'],
    ['', '', 'November', '11', '', '', '', '', 'Avg Rating (%)', '=ROUND(AVERAGE(Quality_Rating!E2:E8),1)', '', '', '', ''],
    ['', '', 'December', '12', '', '', '', '', 'Active SOPs', '=COUNTIF(SOP_Register!G2:G10,"Active")', '', '', '', ''],
  ];
  // Fix J10 Closure Rate formula cleanly using N3 (Closed Count) / COUNTA(NCR_Log!A2:A13)
  calcRows[9][9] = '=IF(COUNTA(NCR_Log!A2:A13)>0,ROUND(N3/COUNTA(NCR_Log!A2:A13)*100,1),0)';

  const calcStyles: Record<string, CellFormatting> = {
    A1: { bold: true, fontSizePt: 11, align: 'center', valign: 'middle', bgColor: THEME_HEADER_DARK, textColor: '#FFFFFF' },
  };
  ['A2', 'B2', 'C2', 'D2', 'E2', 'F2', 'G2', 'I2', 'J2', 'K2', 'M2', 'N2', 'M7', 'N7'].forEach((k) => {
    calcStyles[k] = {
      bold: true,
      fontSizePt: 9.5,
      align: 'center',
      valign: 'middle',
      bgColor: THEME_HEADER_MAIN,
      textColor: '#FFFFFF',
      borderBottom: '2px solid #064E3B',
    };
  });
  for (let r = 3; r <= 14; r++) {
    for (let c = 0; c < 14; c++) {
      const col = ALL_COLUMN_LETTERS[c];
      const k = `${col}${r}`;
      if (!calcStyles[k] && calcRows[r - 1]?.[c]) {
        const isVal = [3, 4, 9, 10, 13].includes(c);
        calcStyles[k] = {
          bold: [9, 10, 13].includes(c) || r === 9,
          fontSizePt: 9.5,
          align: isVal ? 'right' : 'left',
          bgColor: r % 2 === 0 ? THEME_ALT_ROW : '#FFFFFF',
          textColor: '#0F172A',
          borderTop: '1px solid #E2E8F0',
          borderBottom: '1px solid #E2E8F0',
          borderLeft: '1px solid #E2E8F0',
          borderRight: '1px solid #E2E8F0',
        };
      }
    }
  }

  const calcSheet: LembarSheetData = {
    id: `qms3-calc-${stamp}`,
    name: 'Calc_Data',
    rows: makeGridRows(calcRows, 14, 16),
    columnCount: 14,
    cellStyles: calcStyles,
    merges: [{ startRow: 1, startCol: 'A', rowSpan: 1, colSpan: 14 }],
    colWidths: {
      A: 122, B: 118, C: 92, D: 82, E: 74, F: 94, G: 102,
      H: 22, I: 122, J: 82, K: 74, L: 22, M: 118, N: 102,
    },
    rowHeights: { 1: 32, 2: 28 },
    margins: { ...DEFAULT_LEMBAR_MARGINS },
    orientation: 'landscape',
    pageColor: '#FFFFFF',
    attachedImages: [],
    textArtItems: [],
    shapeItems: [],
    tabColor: '#334155',
    conditionalRules: [],
  };

  const dataSheets = [
    ncrSheet,
    sopSheet,
    inspectionsSheet,
    ratingSheet,
    trainingSheet,
    copqSheet,
    bestPracticesSheet,
    calcSheet,
  ];
  const workbookRefs: WorkbookSheetRef[] = dataSheets.map((s) => ({
    name: s.name,
    rows: s.rows,
  }));

  // Sheet 1: Dashboard
  const dashboardSheet = buildDashboardSheet({
    id: `qms3-dash-${stamp}`,
    bannerTitle: 'QMS SUITE — Quality Management Dashboard',
    subtitleBar: '',
    metaStrip: [
      { label: 'Syarikat', value: 'Nama Syarikat Anda' },
      { label: 'Projek', value: 'Nama Projek Anda' },
      { label: 'Year', value: '2026' },
      { label: 'Month', value: 'December' },
    ],
    kpis: [
      { label: 'TOTAL NCRs', formula: '=COUNTA(NCR_Log!A2:A13)', accentBg: '#FEF2F2', accentText: '#991B1B' },
      { label: 'NCR CLOSURE (%)', formula: '=Calc_Data!J10', accentBg: '#ECFDF5', accentText: '#065F46' },
      { label: 'INSPECTION PASS (%)', formula: '=Calc_Data!J11', accentBg: '#EFF6FF', accentText: '#1D4ED8' },
      { label: 'AVG QUALITY RATING (%)', formula: '=Calc_Data!J13', accentBg: '#F0FDF4', accentText: '#15803D' },
      { label: 'TOTAL COPQ (RM)', formula: '=Calc_Data!J12', accentBg: '#FEFCE8', accentText: '#A16207' },
      { label: 'ACTIVE SOPs', formula: '=Calc_Data!J14', accentBg: '#F5F3FF', accentText: '#6D28D9' },
    ],
    charts: [
      {
        id: `qms3-ch-ncr-act-${stamp}`,
        row: 7,
        startCol: 'A',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'grouped-bar',
          title: 'NCR by Activity (Closed vs Open)',
          subtitle: 'NCR_Log via Calc_Data',
          sheetName: 'Calc_Data',
          labelRange: 'I3:I8',
          valueRange: 'J3:J8',
          valueRange2: 'K3:K8',
          series1Label: 'Closed',
          series2Label: 'Open',
          accentColor: '#179448',
          accentColor2: '#DC2626',
        },
      },
      {
        id: `qms3-ch-ncr-stat-${stamp}`,
        row: 7,
        startCol: 'G',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'donut',
          title: 'NCR Status Summary',
          subtitle: 'Calc_Data',
          sheetName: 'Calc_Data',
          labelRange: 'M3:M5',
          valueRange: 'N3:N5',
          accentColor: '#179448',
        },
      },
      {
        id: `qms3-ch-qrating-${stamp}`,
        row: 9,
        startCol: 'A',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'horizontal-bar',
          title: 'Overall Quality Rating by Location (%)',
          subtitle: 'Quality_Rating',
          sheetName: 'Quality_Rating',
          labelRange: 'A2:A8',
          valueRange: 'E2:E8',
          accentColor: '#179448',
          unitSuffix: '%',
        },
      },
      {
        id: `qms3-ch-copq-${stamp}`,
        row: 9,
        startCol: 'G',
        colSpan: 6,
        widthPx: 460,
        heightPx: 220,
        binding: {
          chartType: 'bar',
          title: 'Cost of Poor Quality (COPQ - RM)',
          subtitle: 'COPQ_Log via Calc_Data',
          sheetName: 'Calc_Data',
          labelRange: 'M8:M11',
          valueRange: 'N8:N11',
          accentColor: '#D97706',
          unitSuffix: 'RM',
        },
      },
    ],
    workbookSheetsForRender: workbookRefs,
  });

  return finalizeWorkbook(
    `lembar-qms3-${stamp}`,
    title,
    [dashboardSheet, ...dataSheets],
    ''
  );
}

export function isQmsLembarTemplate(tmplId: string): boolean {
  return (
    tmplId === 'lembar-qms-iso9001-ms' ||
    tmplId === 'lembar-qms-risk-supplier' ||
    tmplId === 'lembar-qms-suite'
  );
}

export function buildQmsLembarTemplate(tmplId: string, title: string): SavedLembarWork {
  if (tmplId === 'lembar-qms-iso9001-ms') {
    return buildTemplate1Iso9001Ms(title);
  }
  if (tmplId === 'lembar-qms-risk-supplier') {
    return buildTemplate2RiskSupplier(title);
  }
  return buildTemplate3QmsSuite(title);
}
