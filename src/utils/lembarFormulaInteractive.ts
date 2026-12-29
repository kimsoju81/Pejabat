import { ALL_COLUMN_LETTERS, ColumnLetter } from './spreadsheet';

export interface FormulaRefColorPaletteItem {
  border: string;
  bg: string;
  text: string;
  chipBg: string;
}

export const FORMULA_REF_COLORS: FormulaRefColorPaletteItem[] = [
  {
    // 1. Hijau (Green)
    border: '#16A34A',
    bg: 'rgba(22, 163, 74, 0.14)',
    text: '#15803D',
    chipBg: 'rgba(22, 163, 74, 0.14)',
  },
  {
    // 2. Biru (Blue)
    border: '#2563EB',
    bg: 'rgba(37, 99, 235, 0.14)',
    text: '#1D4ED8',
    chipBg: 'rgba(37, 99, 235, 0.14)',
  },
  {
    // 3. Ungu (Purple)
    border: '#9333EA',
    bg: 'rgba(147, 51, 234, 0.14)',
    text: '#7E22CE',
    chipBg: 'rgba(147, 51, 234, 0.14)',
  },
  {
    // 4. Jingga (Orange)
    border: '#EA580C',
    bg: 'rgba(234, 88, 12, 0.14)',
    text: '#C2410C',
    chipBg: 'rgba(234, 88, 12, 0.14)',
  },
  {
    // 5. Teal
    border: '#0D9488',
    bg: 'rgba(13, 148, 136, 0.14)',
    text: '#0F766E',
    chipBg: 'rgba(13, 148, 136, 0.14)',
  },
  {
    // 6. Merah Jambu (Rose)
    border: '#E11D48',
    bg: 'rgba(225, 29, 72, 0.14)',
    text: '#BE123C',
    chipBg: 'rgba(225, 29, 72, 0.14)',
  },
];

export interface FormulaReferenceToken {
  id: string;
  rawText: string;
  normalizedText: string;
  startIndex: number;
  endIndex: number;
  startCol: ColumnLetter;
  startRow: number;
  endCol: ColumnLetter;
  endRow: number;
  minColIdx: number;
  maxColIdx: number;
  minRow: number;
  maxRow: number;
  color: FormulaRefColorPaletteItem;
}

export interface FormulaDisplaySegment {
  text: string;
  isRef: boolean;
  color?: FormulaRefColorPaletteItem;
}

export type FormulaFunctionCategory =
  | 'Dinamik'
  | 'Asas & Matematik'
  | 'Logik & Carian'
  | 'Semakan & Rujukan'
  | 'Teks'
  | 'Tarikh'
  | 'Kewangan';

export interface SpreadsheetFunctionSpec {
  name: string;
  signature: string;
  params: string[];
  description: string;
  category?: FormulaFunctionCategory;
}

export const LEMBAR_FORMULA_FUNCTIONS: SpreadsheetFunctionSpec[] = [
  {
    name: 'SUM',
    signature: 'SUM(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Menjumlahkan semua nombor dalam julat sel.',
    category: 'Asas & Matematik',
  },
  {
    name: 'SUMIF',
    signature: 'SUMIF(julat, kriteria, [julat_jumlah])',
    params: ['julat', 'kriteria', '[julat_jumlah]'],
    description: 'Menjumlahkan sel yang memenuhi syarat tertentu.',
    category: 'Asas & Matematik',
  },
  {
    name: 'AVERAGE',
    signature: 'AVERAGE(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mengira purata nombor.',
    category: 'Asas & Matematik',
  },
  {
    name: 'COUNT',
    signature: 'COUNT(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mengira bilangan sel yang mengandungi nombor.',
    category: 'Asas & Matematik',
  },
  {
    name: 'MAX',
    signature: 'MAX(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mendapatkan nilai tertinggi.',
    category: 'Asas & Matematik',
  },
  {
    name: 'MIN',
    signature: 'MIN(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mendapatkan nilai terendah.',
    category: 'Asas & Matematik',
  },
  {
    name: 'IF',
    signature: 'IF(ujian_logik, nilai_jika_benar, nilai_jika_salah)',
    params: ['ujian_logik', 'nilai_jika_benar', 'nilai_jika_salah'],
    description: 'Mengembalikan nilai berdasarkan syarat logik.',
    category: 'Logik & Carian',
  },
  {
    name: 'COUNTA',
    signature: 'COUNTA(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mengira bilangan sel yang tidak kosong.',
    category: 'Asas & Matematik',
  },
  {
    name: 'COUNTIF',
    signature: 'COUNTIF(julat, kriteria)',
    params: ['julat', 'kriteria'],
    description: 'Mengira bilangan sel yang memenuhi syarat tertentu.',
    category: 'Asas & Matematik',
  },
  {
    name: 'AVERAGEIF',
    signature: 'AVERAGEIF(julat, kriteria, [julat_purata])',
    params: ['julat', 'kriteria', '[julat_purata]'],
    description: 'Mengira purata sel yang memenuhi syarat tertentu.',
    category: 'Asas & Matematik',
  },
  {
    name: 'ROUND',
    signature: 'ROUND(nilai, [bil_titik_perpuluhan])',
    params: ['nilai', '[bil_titik_perpuluhan]'],
    description: 'Membundarkan nombor kepada bilangan tempat perpuluhan tertentu.',
    category: 'Asas & Matematik',
  },
  {
    name: 'PRODUCT',
    signature: 'PRODUCT(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mendarabkan semua nombor yang diberikan.',
    category: 'Asas & Matematik',
  },
  {
    name: 'MEDIAN',
    signature: 'MEDIAN(nilai1, [nilai2, ...])',
    params: ['nilai1', '[nilai2, ...]'],
    description: 'Mendapatkan nilai tengah dalam set nombor.',
    category: 'Asas & Matematik',
  },
  {
    name: 'ABS',
    signature: 'ABS(nilai)',
    params: ['nilai'],
    description: 'Mengembalikan nilai mutlak (positif) bagi suatu nombor.',
    category: 'Asas & Matematik',
  },
  {
    name: 'VLOOKUP',
    signature: 'VLOOKUP(kunci_carian, julat, indeks_lajur)',
    params: ['kunci_carian', 'julat', 'indeks_lajur'],
    description: 'Mencari nilai secara menegak dalam lajur pertama julat.',
    category: 'Logik & Carian',
  },
  {
    name: 'XLOOKUP',
    signature: 'XLOOKUP(kunci_carian, julat_carian, julat_pulangan, [jika_tiada])',
    params: ['kunci_carian', 'julat_carian', 'julat_pulangan', '[jika_tiada]'],
    description: 'Mencari nilai dalam satu julat dan memulangkan padanan daripada julat lain.',
    category: 'Logik & Carian',
  },
  {
    name: 'COUNTBLANK',
    signature: 'COUNTBLANK(julat)',
    params: ['julat'],
    description: 'Mengira bilangan sel kosong dalam julat sel.',
    category: 'Asas & Matematik',
  },
  {
    name: 'ROUNDUP',
    signature: 'ROUNDUP(nilai, [bil_titik_perpuluhan])',
    params: ['nilai', '[bil_titik_perpuluhan]'],
    description: 'Membundarkan nombor ke atas menjauhi sifar.',
    category: 'Asas & Matematik',
  },
  {
    name: 'ROUNDDOWN',
    signature: 'ROUNDDOWN(nilai, [bil_titik_perpuluhan])',
    params: ['nilai', '[bil_titik_perpuluhan]'],
    description: 'Membundarkan nombor ke bawah menghampiri sifar.',
    category: 'Asas & Matematik',
  },
  {
    name: 'POWER',
    signature: 'POWER(asas, kuasa)',
    params: ['asas', 'kuasa'],
    description: 'Mengira nilai nombor yang dikuasakan.',
    category: 'Asas & Matematik',
  },
  {
    name: 'SQRT',
    signature: 'SQRT(nilai)',
    params: ['nilai'],
    description: 'Mengira punca kuasa dua bagi suatu nombor positif.',
    category: 'Asas & Matematik',
  },
  {
    name: 'CEILING',
    signature: 'CEILING(nilai, [gandaan])',
    params: ['nilai', '[gandaan]'],
    description: 'Membundarkan nombor ke atas kepada gandaan terdekat.',
    category: 'Asas & Matematik',
  },
  {
    name: 'FLOOR',
    signature: 'FLOOR(nilai, [gandaan])',
    params: ['nilai', '[gandaan]'],
    description: 'Membundarkan nombor ke bawah kepada gandaan terdekat.',
    category: 'Asas & Matematik',
  },
  {
    name: 'AND',
    signature: 'AND(syarat1, [syarat2, ...])',
    params: ['syarat1', '[syarat2, ...]'],
    description: 'Mengembalikan TRUE jika semua syarat adalah benar.',
    category: 'Logik & Carian',
  },
  {
    name: 'OR',
    signature: 'OR(syarat1, [syarat2, ...])',
    params: ['syarat1', '[syarat2, ...]'],
    description: 'Mengembalikan TRUE jika sekurang-kurangnya satu syarat adalah benar.',
    category: 'Logik & Carian',
  },
  {
    name: 'NOT',
    signature: 'NOT(syarat)',
    params: ['syarat'],
    description: 'Membalikkan nilai logik (TRUE jadi FALSE dan sebaliknya).',
    category: 'Logik & Carian',
  },
  {
    name: 'CONCAT',
    signature: 'CONCAT(teks1, [teks2, ...])',
    params: ['teks1', '[teks2, ...]'],
    description: 'Menggabungkan beberapa teks atau sel menjadi satu teks.',
    category: 'Teks',
  },
  {
    name: 'CONCATENATE',
    signature: 'CONCATENATE(teks1, [teks2, ...])',
    params: ['teks1', '[teks2, ...]'],
    description: 'Menggabungkan beberapa teks atau sel menjadi satu rentetan teks.',
    category: 'Teks',
  },
  {
    name: 'TEXT',
    signature: 'TEXT(nilai, format)',
    params: ['nilai', 'format'],
    description: 'Memformat nombor atau tarikh kepada teks mengikut corak seperti "RM #,##0.00" atau "dd/mm/yyyy".',
    category: 'Teks',
  },
  {
    name: 'LEN',
    signature: 'LEN(teks)',
    params: ['teks'],
    description: 'Mengira bilangan aksara dalam sesuatu teks.',
    category: 'Teks',
  },
  {
    name: 'TRIM',
    signature: 'TRIM(teks)',
    params: ['teks'],
    description: 'Membuang ruang kosong berlebihan pada teks.',
    category: 'Teks',
  },
  {
    name: 'REPLACE',
    signature: 'REPLACE(teks_lama, posisi_mula, bil_aksara, teks_baharu)',
    params: ['teks_lama', 'posisi_mula', 'bil_aksara', 'teks_baharu'],
    description: 'Menggantikan sebahagian teks berdasarkan posisi dan panjang aksara.',
    category: 'Teks',
  },
  {
    name: 'SUBSTITUTE',
    signature: 'SUBSTITUTE(teks, teks_cari, teks_ganti, [giliran_ke])',
    params: ['teks', 'teks_cari', 'teks_ganti', '[giliran_ke]'],
    description: 'Menggantikan teks tertentu dengan teks baharu dalam rentetan.',
    category: 'Teks',
  },
  {
    name: 'LEFT',
    signature: 'LEFT(teks, [bil_aksara])',
    params: ['teks', '[bil_aksara]'],
    description: 'Mengambil aksara dari sebelah kiri teks.',
    category: 'Teks',
  },
  {
    name: 'RIGHT',
    signature: 'RIGHT(teks, [bil_aksara])',
    params: ['teks', '[bil_aksara]'],
    description: 'Mengambil aksara dari sebelah kanan teks.',
    category: 'Teks',
  },
  {
    name: 'MID',
    signature: 'MID(teks, posisi_mula, bil_aksara)',
    params: ['teks', 'posisi_mula', 'bil_aksara'],
    description: 'Mengambil sebahagian aksara dari tengah teks.',
    category: 'Teks',
  },
  {
    name: 'UPPER',
    signature: 'UPPER(teks)',
    params: ['teks'],
    description: 'Menukarkan semua huruf teks kepada huruf besar.',
    category: 'Teks',
  },
  {
    name: 'LOWER',
    signature: 'LOWER(teks)',
    params: ['teks'],
    description: 'Menukarkan semua huruf teks kepada huruf kecil.',
    category: 'Teks',
  },
  {
    name: 'PROPER',
    signature: 'PROPER(teks)',
    params: ['teks'],
    description: 'Menukarkan huruf pertama setiap perkataan kepada huruf besar.',
    category: 'Teks',
  },
  {
    name: 'NOW',
    signature: 'NOW()',
    params: [],
    description: 'Mengembalikan tarikh dan masa semasa.',
    category: 'Tarikh',
  },
  {
    name: 'TODAY',
    signature: 'TODAY()',
    params: [],
    description: 'Mengembalikan tarikh hari ini.',
    category: 'Tarikh',
  },
  {
    name: 'DATE',
    signature: 'DATE(tahun, bulan, hari)',
    params: ['tahun', 'bulan', 'hari'],
    description: 'Membina tarikh daripada nilai tahun, bulan, dan hari.',
    category: 'Tarikh',
  },
  {
    name: 'YEAR',
    signature: 'YEAR(tarikh)',
    params: ['tarikh'],
    description: 'Mengambil nilai tahun daripada sesuatu tarikh.',
    category: 'Tarikh',
  },
  {
    name: 'MONTH',
    signature: 'MONTH(tarikh)',
    params: ['tarikh'],
    description: 'Mengambil nombor bulan (1–12) daripada sesuatu tarikh.',
    category: 'Tarikh',
  },
  {
    name: 'DAY',
    signature: 'DAY(tarikh)',
    params: ['tarikh'],
    description: 'Mengambil nombor hari (1–31) daripada sesuatu tarikh.',
    category: 'Tarikh',
  },
  {
    name: 'WEEKDAY',
    signature: 'WEEKDAY(tarikh, [jenis_pulangan])',
    params: ['tarikh', '[jenis_pulangan]'],
    description: 'Mengembalikan nombor hari dalam minggu (1=Ahad hingga 7=Sabtu).',
    category: 'Tarikh',
  },
  {
    name: 'DATEDIF',
    signature: 'DATEDIF(tarikh_mula, tarikh_tamat, unit)',
    params: ['tarikh_mula', 'tarikh_tamat', 'unit'],
    description: 'Mengira perbezaan hari ("D"), bulan ("M") atau tahun ("Y") antara dua tarikh.',
    category: 'Tarikh',
  },
  {
    name: 'IFERROR',
    signature: 'IFERROR(nilai, nilai_jika_ralat)',
    params: ['nilai', 'nilai_jika_ralat'],
    description: 'Mengembalikan nilai ganti jika formula menghasilkan ralat.',
    category: 'Logik & Carian',
  },
  {
    name: 'SEQUENCE',
    signature: 'SEQUENCE(baris, [lajur], [mula], [langkau])',
    params: ['baris', '[lajur]', '[mula]', '[langkau]'],
    description: 'Menjana tatasusunan siri nombor secara dinamik (spill ke sel bawah/kanan).',
    category: 'Dinamik',
  },
  {
    name: 'FILTER',
    signature: 'FILTER(julat, syarat, [jika_kosong])',
    params: ['julat', 'syarat', '[jika_kosong]'],
    description: 'Menapis baris dalam julat berdasarkan syarat secara dinamik (spill).',
    category: 'Dinamik',
  },
  {
    name: 'UNIQUE',
    signature: 'UNIQUE(julat, [ikut_lajur])',
    params: ['julat', '[ikut_lajur]'],
    description: 'Memulangkan senarai nilai unik tanpa duplikat secara dinamik (spill).',
    category: 'Dinamik',
  },
  {
    name: 'SORT',
    signature: 'SORT(julat, [indeks_lajur], [tertib])',
    params: ['julat', '[indeks_lajur]', '[tertib]'],
    description: 'Menyisih julat secara dinamik (tertib 1=menaik, -1=menurun).',
    category: 'Dinamik',
  },
  {
    name: 'PMT',
    signature: 'PMT(kadar, tempoh, pv, [fv], [jenis])',
    params: ['kadar', 'tempoh', 'pv', '[fv]', '[jenis]'],
    description: 'Mengira bayaran ansuran pinjaman berkala pada kadar faedah tetap.',
    category: 'Kewangan',
  },
  {
    name: 'PV',
    signature: 'PV(kadar, tempoh, pmt, [fv], [jenis])',
    params: ['kadar', 'tempoh', 'pmt', '[fv]', '[jenis]'],
    description: 'Mengira nilai semasa (Present Value) bagi siri bayaran tetap.',
    category: 'Kewangan',
  },
  {
    name: 'NPV',
    signature: 'NPV(kadar, aliran1, [aliran2, ...])',
    params: ['kadar', 'aliran1', '[aliran2, ...]'],
    description: 'Mengira nilai kini bersih (Net Present Value) berdasarkan kadar diskaun.',
    category: 'Kewangan',
  },
  {
    name: 'EOMONTH',
    signature: 'EOMONTH(tarikh_mula, bil_bulan)',
    params: ['tarikh_mula', 'bil_bulan'],
    description: 'Mengembalikan tarikh hari terakhir bulan selepas/sebelum bilangan bulan tertentu.',
    category: 'Tarikh',
  },
  {
    name: 'EDATE',
    signature: 'EDATE(tarikh_mula, bil_bulan)',
    params: ['tarikh_mula', 'bil_bulan'],
    description: 'Mengembalikan tarikh yang sama pada bulan tertentu selepas/sebelum tarikh mula.',
    category: 'Tarikh',
  },
  {
    name: 'WORKDAY',
    signature: 'WORKDAY(tarikh_mula, bil_hari, [cuti])',
    params: ['tarikh_mula', 'bil_hari', '[cuti]'],
    description: 'Mengira tarikh bekerja (tidak termasuk Sabtu, Ahad & cuti umum) selepas bilangan hari.',
    category: 'Tarikh',
  },
  {
    name: 'NETWORKDAYS',
    signature: 'NETWORKDAYS(tarikh_mula, tarikh_tamat, [cuti])',
    params: ['tarikh_mula', 'tarikh_tamat', '[cuti]'],
    description: 'Mengira bilangan hari bekerja (Isnin–Jumaat) antara dua tarikh.',
    category: 'Tarikh',
  },
  {
    name: 'VALUE',
    signature: 'VALUE(teks)',
    params: ['teks'],
    description: 'Menukarkan rentetan teks yang mewakili nombor kepada nilai angka.',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'ISNUMBER',
    signature: 'ISNUMBER(nilai)',
    params: ['nilai'],
    description: 'Mengembalikan TRUE jika nilai atau sel ialah nombor.',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'ISTEXT',
    signature: 'ISTEXT(nilai)',
    params: ['nilai'],
    description: 'Mengembalikan TRUE jika nilai atau sel ialah teks.',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'ISBLANK',
    signature: 'ISBLANK(rujukan_sel)',
    params: ['rujukan_sel'],
    description: 'Mengembalikan TRUE jika sel kosong.',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'FIND',
    signature: 'FIND(teks_cari, dalam_teks, [mula])',
    params: ['teks_cari', 'dalam_teks', '[mula]'],
    description: 'Mencari posisi mula teks (peka huruf besar/kecil) bermula dari indeks 1.',
    category: 'Teks',
  },
  {
    name: 'ROW',
    signature: 'ROW([rujukan])',
    params: ['[rujukan]'],
    description: 'Mengembalikan nombor baris bagi sel semasa atau rujukan sel.',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'COLUMN',
    signature: 'COLUMN([rujukan])',
    params: ['[rujukan]'],
    description: 'Mengembalikan indeks nombor lajur bagi sel semasa atau rujukan sel.',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'CELL',
    signature: 'CELL(jenis_info, [rujukan])',
    params: ['jenis_info', '[rujukan]'],
    description: 'Mengembalikan info sel aktif seperti "ROW", "COL", "ADDRESS", atau "CONTENTS".',
    category: 'Semakan & Rujukan',
  },
  {
    name: 'MOD',
    signature: 'MOD(nombor, pembahagi)',
    params: ['nombor', 'pembahagi'],
    description: 'Mengembalikan baki selepas nombor dibahagikan dengan pembahagi.',
    category: 'Asas & Matematik',
  },
];

export const MOBILE_FORMULA_SHORTCUT_SYMBOLS: Array<{
  symbol: string;
  label: string;
  title: string;
}> = [
  { symbol: '=', label: '=', title: 'Sama Dengan (=)' },
  { symbol: '(', label: '(', title: 'Kurungan Buka (()' },
  { symbol: ')', label: ')', title: 'Kurungan Tutup ())' },
  { symbol: ':', label: ':', title: 'Julat Sel (:)' },
  { symbol: '-', label: '-', title: 'Tolak (-)' },
  { symbol: '/', label: '/', title: 'Bahagi (/)' },
  { symbol: '*', label: '*', title: 'Darab (*)' },
  { symbol: ',', label: ',', title: 'Pemisah Parameter (,)' },
  { symbol: '+', label: '+', title: 'Tambah (+)' },
  { symbol: '$', label: '$', title: 'Rujukan Mutlak ($)' },
  { symbol: '.', label: '.', title: 'Titik Perpuluhan (.)' },
];

/**
 * Checks if a character index inside a formula string is inside double quotes ("...")
 */
function isIndexInsideQuotes(formula: string, index: number): boolean {
  let inQuotes = false;
  for (let i = 0; i < index && i < formula.length; i++) {
    if (formula[i] === '"') {
      inQuotes = !inQuotes;
    }
  }
  return inQuotes;
}

/**
 * Extracts all cell coordinates & ranges (e.g. B2, $B$2, B1:B5) from a formula starting with '='
 * using the required regex pattern /[A-Z]+[0-9]+(?::[A-Z]+[0-9]+)?/gi (with optional $ support).
 */
export function extractFormulaReferences(formula: string): FormulaReferenceToken[] {
  if (!formula || !formula.trim().startsWith('=')) return [];

  const regex = /\$?[A-Z]{1,2}\$?[0-9]+(?::\$?[A-Z]{1,2}\$?[0-9]+)?/gi;
  const tokens: FormulaReferenceToken[] = [];
  const colorByNormalizedRef = new Map<string, FormulaRefColorPaletteItem>();
  let colorCounter = 0;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(formula)) !== null) {
    const rawText = match[0];
    const startIndex = match.index;
    const endIndex = startIndex + rawText.length;

    if (isIndexInsideQuotes(formula, startIndex)) continue;

    // Ensure it's not part of a longer identifier (e.g. preceded by a letter/number or followed by a letter/number/paren)
    const prevChar = startIndex > 0 ? formula[startIndex - 1] : '';
    const nextChar = endIndex < formula.length ? formula[endIndex] : '';
    if (/[A-Za-z0-9_]/.test(prevChar) || /[A-Za-z0-9_(]/.test(nextChar)) {
      continue;
    }

    const cleanUpper = rawText.replace(/\$/g, '').toUpperCase();
    const parts = cleanUpper.split(':');
    const p1 = parts[0].match(/^([A-Z]{1,2})(\d+)$/);
    const p2 = (parts[1] || parts[0]).match(/^([A-Z]{1,2})(\d+)$/);
    if (!p1 || !p2) continue;

    const colIdx1 = ALL_COLUMN_LETTERS.indexOf(p1[1]);
    const row1 = parseInt(p1[2], 10);
    const colIdx2 = ALL_COLUMN_LETTERS.indexOf(p2[1]);
    const row2 = parseInt(p2[2], 10);

    if (colIdx1 < 0 || colIdx2 < 0 || row1 < 1 || row2 < 1) continue;

    const minColIdx = Math.min(colIdx1, colIdx2);
    const maxColIdx = Math.max(colIdx1, colIdx2);
    const minRow = Math.min(row1, row2);
    const maxRow = Math.max(row1, row2);

    const startCol = ALL_COLUMN_LETTERS[minColIdx];
    const endCol = ALL_COLUMN_LETTERS[maxColIdx];
    const normalizedText =
      minColIdx === maxColIdx && minRow === maxRow
        ? `${startCol}${minRow}`
        : `${startCol}${minRow}:${endCol}${maxRow}`;

    let assignedColor = colorByNormalizedRef.get(normalizedText);
    if (!assignedColor) {
      assignedColor =
        FORMULA_REF_COLORS[colorCounter % FORMULA_REF_COLORS.length];
      colorByNormalizedRef.set(normalizedText, assignedColor);
      colorCounter++;
    }

    tokens.push({
      id: `ref-${startIndex}-${endIndex}-${normalizedText}`,
      rawText,
      normalizedText,
      startIndex,
      endIndex,
      startCol,
      startRow: minRow,
      endCol,
      endRow: maxRow,
      minColIdx,
      maxColIdx,
      minRow,
      maxRow,
      color: assignedColor,
    });
  }

  return tokens;
}

/**
 * Splits a formula string into plain text and colored reference segments for syntax-highlighted rendering.
 */
export function tokenizeFormulaForDisplay(
  formula: string,
  refs: FormulaReferenceToken[]
): FormulaDisplaySegment[] {
  if (!formula) return [];
  if (refs.length === 0) {
    return [{ text: formula, isRef: false }];
  }

  const segments: FormulaDisplaySegment[] = [];
  let cursor = 0;

  for (const ref of refs) {
    if (ref.startIndex > cursor) {
      segments.push({
        text: formula.slice(cursor, ref.startIndex),
        isRef: false,
      });
    }
    segments.push({
      text: formula.slice(ref.startIndex, ref.endIndex),
      isRef: true,
      color: ref.color,
    });
    cursor = ref.endIndex;
  }

  if (cursor < formula.length) {
    segments.push({
      text: formula.slice(cursor),
      isRef: false,
    });
  }

  return segments;
}

export type FormulaAssistState =
  | {
      mode: 'none';
    }
  | {
      mode: 'autocomplete';
      prefix: string;
      tokenStart: number;
      tokenEnd: number;
      suggestions: SpreadsheetFunctionSpec[];
    }
  | {
      mode: 'syntax';
      fnSpec: SpreadsheetFunctionSpec;
      activeParamIndex: number;
    };

/**
 * Analyzes the formula string at the current caret position to determine whether to display:
 * - Autocomplete floating dropdown (when typing '=' followed by >=1 letters, e.g. =S or =SUM)
 * - Syntax Tooltip capsule (once '(' is typed or chosen, bolding the active parameter based on comma position)
 */
export function analyzeFormulaAtCaret(
  formula: string,
  caretPos: number
): FormulaAssistState {
  if (!formula || !formula.trim().startsWith('=')) {
    return { mode: 'none' };
  }

  const safeCaret = Math.max(0, Math.min(formula.length, caretPos));
  const beforeCaret = formula.slice(0, safeCaret);

  // If inside quotes, do not show function autocomplete
  if (!isIndexInsideQuotes(formula, safeCaret)) {
    const wordMatch = beforeCaret.match(/(?:^=|[+\-*/(,:\s])([A-Za-z]+)$/);
    if (wordMatch) {
      const prefix = wordMatch[1].toUpperCase();
      const tokenStart = safeCaret - wordMatch[1].length;
      // Find end of word if cursor is in the middle of letters
      let tokenEnd = safeCaret;
      while (tokenEnd < formula.length && /[A-Za-z]/.test(formula[tokenEnd])) {
        tokenEnd++;
      }
      // Only show autocomplete if the word isn't already immediately followed by '('
      if (formula[tokenEnd] !== '(') {
        const suggestions = LEMBAR_FORMULA_FUNCTIONS.filter((fn) =>
          fn.name.startsWith(prefix)
        );
        if (suggestions.length > 0) {
          return {
            mode: 'autocomplete',
            prefix,
            tokenStart,
            tokenEnd,
            suggestions,
          };
        }
      }
    }
  }

  // Otherwise check if cursor is inside a function call's parentheses: e.g. =SUMIF(julat, |)
  const stack: Array<{ fnName: string | null; argIndex: number }> = [];
  let inQuotes = false;

  for (let i = 0; i < safeCaret; i++) {
    const ch = formula[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) continue;

    if (ch === '(') {
      const leading = formula.slice(0, i);
      const fnMatch = leading.match(/([A-Za-z]+)\s*$/);
      const fnName = fnMatch ? fnMatch[1].toUpperCase() : null;
      stack.push({ fnName, argIndex: 0 });
    } else if (ch === ')') {
      if (stack.length > 0) {
        stack.pop();
      }
    } else if (ch === ',' || ch === ';') {
      if (stack.length > 0) {
        stack[stack.length - 1].argIndex++;
      }
    }
  }

  for (let s = stack.length - 1; s >= 0; s--) {
    const item = stack[s];
    if (!item.fnName) continue;
    const fnSpec = LEMBAR_FORMULA_FUNCTIONS.find(
      (f) => f.name === item.fnName
    );
    if (fnSpec) {
      const clampedIdx = Math.min(
        item.argIndex,
        Math.max(0, fnSpec.params.length - 1)
      );
      return {
        mode: 'syntax',
        fnSpec,
        activeParamIndex: clampedIdx,
      };
    }
  }

  return { mode: 'none' };
}

/**
 * Formats two cell coordinates into a normalized single-cell or range reference (e.g. C21 or C21:C22)
 */
export function formatCellOrRangeRef(
  anchor: { rowId: number; col: ColumnLetter },
  target: { rowId: number; col: ColumnLetter }
): string {
  const c1 = ALL_COLUMN_LETTERS.indexOf(anchor.col);
  const c2 = ALL_COLUMN_LETTERS.indexOf(target.col);
  const minC = ALL_COLUMN_LETTERS[Math.min(c1, c2)] || anchor.col;
  const maxC = ALL_COLUMN_LETTERS[Math.max(c1, c2)] || target.col;
  const minR = Math.min(anchor.rowId, target.rowId);
  const maxR = Math.max(anchor.rowId, target.rowId);

  if (minC === maxC && minR === maxR) {
    return `${minC}${minR}`;
  }
  return `${minC}${minR}:${maxC}${maxR}`;
}

/**
 * Tap-to-Reference (Formula Pointing Mode) coordinate insertion and replacement logic:
 * - Hadkan Satu Rujukan Sahaja Selepas Setiap Operator (Elak Koordinat Bercantum):
 *   1. Jika formula (atau teks sebelum kursor) berakhir dengan operator (=, +, -, *, /, (, ,, :),
 *      tambah koordinat sel baharu tersebut selepas operator (contoh: =C7* menjadi =C7*D5).
 *   2. Jika formula sudah berakhir dengan koordinat sel (contoh: =C7*D5) dan pengguna mengetik sel lain (E6)
 *      tanpa menaip operator terlebih dahulu, gantikan koordinat terakhir (D5) dengan koordinat baharu (E6)
 *      supaya hasilnya menjadi =C7*E6.
 *   3. Jangan sekali-kali menyambung koordinat dengan ruang kosong (D5 D7 D4) atau menyisipkan simbol = kedua.
 */
export function applyPointedReferenceToFormula(
  formula: string,
  caretPos: number,
  newRef: string,
  _activePointedRange?: { start: number; end: number } | null
): {
  nextFormula: string;
  nextCaretPos: number;
  nextPointedRange: { start: number; end: number };
} {
  const safeFormula = (formula || '=').replace(/\s+$/g, '');
  let safeCaret = Math.max(1, Math.min(safeFormula.length, caretPos));

  // If caret jumped to right after a closing ')' at the end of the formula (e.g. =SUM() or =SUM(D5) on mobile touch),
  // step caret inside the closing ')' so insertion/replacement happens on the active argument inside parentheses.
  if (
    safeCaret === safeFormula.length &&
    safeFormula.endsWith(')') &&
    safeFormula.includes('(')
  ) {
    const insideBeforeParen = safeFormula.slice(0, -1);
    if (
      /([=+\-*/(,:]|\$?[A-Z]{1,2}\$?[0-9]+)\s*$/i.test(insideBeforeParen)
    ) {
      safeCaret = safeFormula.length - 1;
    }
  }

  const beforeCaret = safeFormula.slice(0, safeCaret);
  const afterCaret = safeFormula.slice(safeCaret);

  // If cursor is in the middle of an existing cell coordinate token, advance to the end of that single coordinate
  const afterCoordTail = afterCaret.match(/^(\$?[0-9]+)/i);
  const effectiveBefore = afterCoordTail
    ? beforeCaret + afterCoordTail[0]
    : beforeCaret;
  const effectiveAfter = afterCoordTail
    ? afterCaret.slice(afterCoordTail[0].length)
    : afterCaret;

  // KES B (Tukar Pilihan Sel): Jika berakhir dengan koordinat sel (contoh: =C7*D5 atau =D5 atau =C7:D5),
  // gantikan koordinat terakhir tersebut (D5) dengan koordinat baharu (E6) supaya menjadi =C7*E6.
  const trailingSingleRefMatch = effectiveBefore.match(
    /(\$?[A-Z]{1,2}\$?[0-9]+)\s*$/i
  );
  if (trailingSingleRefMatch) {
    const fullMatch = trailingSingleRefMatch[0];
    const tokenStart = effectiveBefore.length - fullMatch.length;
    const prevChar = tokenStart > 0 ? effectiveBefore[tokenStart - 1] : '';
    if (!/[A-Za-z0-9_]/.test(prevChar)) {
      const nextFormula =
        effectiveBefore.slice(0, tokenStart) + newRef + effectiveAfter;
      const nextEnd = tokenStart + newRef.length;
      return {
        nextFormula,
        nextCaretPos: nextEnd,
        nextPointedRange: { start: tokenStart, end: nextEnd },
      };
    }
  }

  // KES A (Selepas Operator: =, +, -, *, /, (, ,, :):
  // Tambah koordinat sel baharu tersebut tepat selepas operator (contoh: =C7* menjadi =C7*D5).
  const trailingOperatorMatch = effectiveBefore.match(/([=+\-*/(,:])\s*$/);
  if (trailingOperatorMatch) {
    const opIndex =
      effectiveBefore.length - trailingOperatorMatch[0].length + 1;
    const cleanBeforeOp = effectiveBefore.slice(0, opIndex);
    const nextFormula = cleanBeforeOp + newRef + effectiveAfter;
    const nextEnd = cleanBeforeOp.length + newRef.length;
    return {
      nextFormula,
      nextCaretPos: nextEnd,
      nextPointedRange: { start: cleanBeforeOp.length, end: nextEnd },
    };
  }

  // Fallback jika keseluruhan formula selepas '=' hanya terdiri daripada koordinat/ruang kosong
  // (contohnya jika terdapat koordinat lama yang terpisah dengan ruang kosong), gantikan dengan newRef:
  if (/^=\s*\$?[A-Z]{1,2}\$?[0-9]+(?:\s+\$?[A-Z]{1,2}\$?[0-9]+)*\s*$/i.test(safeFormula)) {
    const nextFormula = `=${newRef}`;
    return {
      nextFormula,
      nextCaretPos: nextFormula.length,
      nextPointedRange: { start: 1, end: nextFormula.length },
    };
  }

  // Jika formula tidak berakhir dengan operator atau koordinat sel (contohnya berakhir dengan nombor =100),
  // jangan cantumkan koordinat tanpa operator.
  return {
    nextFormula: safeFormula,
    nextCaretPos: safeCaret,
    nextPointedRange: { start: safeCaret, end: safeCaret },
  };
}

