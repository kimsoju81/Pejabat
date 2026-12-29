import { SpreadsheetRow } from '../types/pejabat';

export type ColumnLetter = string; // 'A' .. 'AZ'

export const ALL_COLUMN_LETTERS: string[] = [
  ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)),
  ...Array.from({ length: 26 }, (_, i) => `A${String.fromCharCode(65 + i)}`),
];

export interface WorkbookSheetRef {
  name: string;
  rows: SpreadsheetRow[];
}

export interface FormulaEvalContext {
  rowId?: number;
  colKey?: string;
  activeRowId?: number;
  activeColKey?: string;
  workbookSheets?: WorkbookSheetRef[];
  currentSheetName?: string;
}

export interface EvaluatedCellResult {
  display: string;
  numericValue: number | null;
  isFormula: boolean;
  isError: boolean;
  matrix?: string[][];
  numericMatrix?: Array<Array<number | null>>;
}

export interface SpillCellEntry {
  display: string;
  numericValue: number | null;
  originKey: string;
  isFormula: true;
  isError: false;
}

export interface SheetSpillInfo {
  spillMap: Map<string, SpillCellEntry>;
  blockedOrigins: Set<string>;
  originRanges: Map<
    string,
    { startRow: number; endRow: number; startColIdx: number; endColIdx: number }
  >;
  maxRequiredRow: number;
  maxRequiredColIdx: number;
}

/**
 * Split top-level function arguments by comma or semicolon (respecting nested parentheses and quotes)
 */
function splitFormulaArgs(argsStr: string): string[] {
  const result: string[] = [];
  let current = '';
  let depth = 0;
  let inQuotes = false;

  for (let i = 0; i < argsStr.length; i++) {
    const ch = argsStr[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if (!inQuotes && ch === '(') {
      depth++;
      current += ch;
    } else if (!inQuotes && ch === ')') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (!inQuotes && depth === 0 && (ch === ',' || ch === ';')) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim() !== '') {
    result.push(current.trim());
  }
  return result;
}

/**
 * Parse an optional sheet prefix (e.g. 'Sheet 1'!$A$1 or Calc_Data!B2) and normalize cell ref
 */
function parseSheetQualifiedRef(ref: string): { sheetName: string | null; cellRef: string } {
  const trimmed = String(ref ?? '').trim();
  const quoted = trimmed.match(/^'([^']+)'!(.+)$/);
  if (quoted) {
    return {
      sheetName: quoted[1].trim(),
      cellRef: quoted[2].replace(/\$/g, '').trim().toUpperCase(),
    };
  }
  const plain = trimmed.match(/^([A-Za-z0-9_.\s]+)!(.+)$/);
  if (plain) {
    return {
      sheetName: plain[1].trim(),
      cellRef: plain[2].replace(/\$/g, '').trim().toUpperCase(),
    };
  }
  return {
    sheetName: null,
    cellRef: trimmed.replace(/\$/g, '').trim().toUpperCase(),
  };
}

/**
 * Strip sheet prefix (e.g. 'Sheet 1'!$A$1 -> A1) and $ absolute markers
 */
function normalizeCellRef(ref: string): string {
  return parseSheetQualifiedRef(ref).cellRef;
}

/**
 * Parse numeric string cleanly (handles RM, $, commas, parentheses for negative accounting numbers, and %)
 */
export function parseSpreadsheetNumber(raw: string): number | null {
  let clean = String(raw ?? '').trim();
  if (!clean || clean === '-' || clean === '—') return null;

  let isNegative = false;
  if (/^\(.*\)$/.test(clean)) {
    isNegative = true;
    clean = clean.slice(1, -1).trim();
  }

  let isPercent = false;
  if (clean.endsWith('%')) {
    isPercent = true;
    clean = clean.slice(0, -1).trim();
  }

  clean = clean
    .replace(/^(?:RM|MYR|USD|\$|€|£)\s*/i, '')
    .replace(/,/g, '')
    .trim();

  if (/^[+-]?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(clean)) {
    let val = parseFloat(clean);
    if (isNegative) val = -Math.abs(val);
    if (isPercent) val = val / 100;
    return Number.isFinite(val) ? val : null;
  }
  return null;
}

function formatMalaysianDate(d: Date, includeTime: boolean): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  if (!includeTime) return `${dd}/${mm}/${yyyy}`;
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function parseFlexibleSpreadsheetDate(str: string): Date | null {
  const clean = String(str ?? '').trim();
  if (!clean) return null;

  // Match DD/MM/YYYY or DD-MM-YYYY
  const dmy = clean.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmy) {
    const d = new Date(
      parseInt(dmy[3], 10),
      parseInt(dmy[2], 10) - 1,
      parseInt(dmy[1], 10)
    );
    return Number.isNaN(d.getTime()) ? null : d;
  }
  // Match YYYY-MM-DD or YYYY/MM/DD
  const ymd = clean.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  if (ymd) {
    const d = new Date(
      parseInt(ymd[1], 10),
      parseInt(ymd[2], 10) - 1,
      parseInt(ymd[3], 10)
    );
    return Number.isNaN(d.getTime()) ? null : d;
  }
  // Excel serial date number (e.g. 45321)
  if (/^\d{4,6}(\.\d+)?$/.test(clean)) {
    const serial = parseFloat(clean);
    if (serial > 1 && serial < 2958465) {
      const epoch = new Date(Date.UTC(1899, 11, 30));
      const ms = epoch.getTime() + serial * 86400000;
      const d = new Date(ms);
      return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    }
  }
  const parsed = new Date(clean);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const MONTH_NAMES_FULL = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];
const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ogs',
  'Sep',
  'Okt',
  'Nov',
  'Dis',
];
const DAY_NAMES_FULL = [
  'Ahad',
  'Isnin',
  'Selasa',
  'Rabu',
  'Khamis',
  'Jumaat',
  'Sabtu',
];
const DAY_NAMES_SHORT = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];

function formatWithExcelPattern(rawDisplay: string, numericVal: number | null, fmtRaw: string): string {
  const fmt = fmtRaw.replace(/^"|"$/g, '').trim();
  const fmtLower = fmt.toLowerCase();

  // Check date formats first
  if (
    /[yd]/i.test(fmtLower) ||
    /^m{1,4}$/i.test(fmtLower) ||
    (/m/.test(fmtLower) && /[/\-\s]/.test(fmtLower))
  ) {
    const d = parseFlexibleSpreadsheetDate(rawDisplay);
    if (d) {
      const dd = String(d.getDate()).padStart(2, '0');
      const dNoPad = String(d.getDate());
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const mNoPad = String(d.getMonth() + 1);
      const yyyy = String(d.getFullYear());
      const yy = yyyy.slice(-2);
      const hh = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return fmt
        .replace(/dddd/gi, DAY_NAMES_FULL[d.getDay()])
        .replace(/ddd/gi, DAY_NAMES_SHORT[d.getDay()])
        .replace(/dd/gi, dd)
        .replace(/\bd\b/gi, dNoPad)
        .replace(/mmmm/gi, MONTH_NAMES_FULL[d.getMonth()])
        .replace(/mmm/gi, MONTH_NAMES_SHORT[d.getMonth()])
        .replace(/mm/gi, mm)
        .replace(/\bm\b/gi, mNoPad)
        .replace(/yyyy/gi, yyyy)
        .replace(/yy/gi, yy)
        .replace(/hh/gi, hh)
        .replace(/ss/gi, '00')
        .replace(/:mm/gi, `:${min}`);
    }
  }

  // Numeric formatting
  const num = numericVal !== null ? numericVal : parseSpreadsheetNumber(rawDisplay);
  if (num !== null) {
    if (fmt.includes('%')) {
      const decMatch = fmt.match(/\.([0#]+)/);
      const dec = decMatch ? decMatch[1].length : 0;
      return `${(num * 100).toFixed(dec)}%`;
    }
    const prefixMatch = fmt.match(/^([^0#,.]+)/);
    const suffixMatch = fmt.match(/([^0#,.]+)$/);
    const prefix = prefixMatch ? prefixMatch[1] : '';
    const suffix = suffixMatch && suffixMatch[1] !== prefix ? suffixMatch[1] : '';
    const useComma = fmt.includes(',');
    const decMatch = fmt.match(/\.([0#]+)/);
    const dec = decMatch ? decMatch[1].length : 0;
    const minZerosMatch = fmt.match(/^(?:[^0]*)?(0+)/);
    const minIntLen = !useComma && !decMatch && minZerosMatch ? minZerosMatch[1].length : 1;

    let body = '';
    if (useComma) {
      body = num.toLocaleString('en-MY', {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      });
    } else {
      body = num.toFixed(dec);
      if (minIntLen > 1 && num >= 0 && Number.isInteger(num) && dec === 0) {
        body = String(Math.round(num)).padStart(minIntLen, '0');
      }
    }
    return `${prefix}${body}${suffix}`;
  }

  return rawDisplay;
}

function formatNumericResult(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '0.00';
  return val.toLocaleString('en-MY', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatCleanScalarNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (Number.isInteger(val)) return String(val);
  const rounded = Math.round(val * 1000000) / 1000000;
  return String(rounded);
}

/**
 * Helper to check if a top-level expression is a single function call `FNNAME(...)`
 */
function parseTopLevelFunctionCall(expr: string): { name: string; argsStr: string } | null {
  const m = expr.trim().match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*\(/);
  if (!m) return null;
  const openIdx = expr.indexOf('(');
  let depth = 0;
  let inQuotes = false;
  for (let i = openIdx; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && ch === '(') {
      depth++;
    } else if (!inQuotes && ch === ')') {
      depth--;
      if (depth === 0) {
        if (i === expr.length - 1) {
          return { name: m[1].toUpperCase(), argsStr: expr.slice(openIdx + 1, i) };
        }
        return null;
      }
    }
  }
  return null;
}

function parseBooleanDisplay(raw: string): boolean | null {
  const u = raw.trim().toUpperCase();
  if (u === 'TRUE' || u === 'BENAR') return true;
  if (u === 'FALSE' || u === 'SALAH') return false;
  return null;
}

function compareValues(
  leftStr: string,
  leftNum: number | null,
  op: string,
  rightStr: string,
  rightNum: number | null
): boolean {
  if (leftNum !== null && rightNum !== null) {
    if (op === '>') return leftNum > rightNum;
    if (op === '<') return leftNum < rightNum;
    if (op === '>=') return leftNum >= rightNum;
    if (op === '<=') return leftNum <= rightNum;
    if (op === '=' || op === '==') return leftNum === rightNum;
    if (op === '<>' || op === '!=') return leftNum !== rightNum;
  }
  // Compare dates if both look like dates
  const ld = parseFlexibleSpreadsheetDate(leftStr);
  const rd = parseFlexibleSpreadsheetDate(rightStr);
  if (ld && rd) {
    const lt = ld.getTime();
    const rt = rd.getTime();
    if (op === '>') return lt > rt;
    if (op === '<') return lt < rt;
    if (op === '>=') return lt >= rt;
    if (op === '<=') return lt <= rt;
    if (op === '=' || op === '==') return lt === rt;
    if (op === '<>' || op === '!=') return lt !== rt;
  }
  const lClean = leftStr.trim().toLowerCase();
  const rClean = rightStr.trim().toLowerCase();
  if (op === '=' || op === '==') return lClean === rClean;
  if (op === '<>' || op === '!=') return lClean !== rClean;
  if (op === '>') return lClean.localeCompare(rClean, 'ms') > 0;
  if (op === '<') return lClean.localeCompare(rClean, 'ms') < 0;
  if (op === '>=') return lClean.localeCompare(rClean, 'ms') >= 0;
  if (op === '<=') return lClean.localeCompare(rClean, 'ms') <= 0;
  return false;
}

function splitTopLevelComparison(expr: string): { left: string; op: string; right: string } | null {
  let depth = 0;
  let inQuotes = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) continue;
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0) {
      const two = expr.slice(i, i + 2);
      if (two === '>=' || two === '<=' || two === '<>' || two === '!=') {
        return {
          left: expr.slice(0, i).trim(),
          op: two,
          right: expr.slice(i + 2).trim(),
        };
      }
      if (ch === '>' || ch === '<' || ch === '=') {
        return {
          left: expr.slice(0, i).trim(),
          op: ch,
          right: expr.slice(i + 1).trim(),
        };
      }
    }
  }
  return null;
}

/**
 * Evaluates a cell's raw string value (including dynamic arrays SEQUENCE, FILTER, UNIQUE, SORT,
 * math/stats, logic AND/OR/NOT/IF/IFERROR, lookup VLOOKUP/XLOOKUP/INDEX-MATCH, text, date & finance)
 * across any column A-AZ, with optional spill map awareness and cached spreadsheet fallback.
 */
export function evaluateCell(
  raw: string,
  rows: SpreadsheetRow[],
  visited: Set<string> = new Set(),
  cachedDisplayFallback?: string,
  spillMap?: Map<string, SpillCellEntry>,
  evalContext?: FormulaEvalContext
): EvaluatedCellResult {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) {
    return {
      display: '',
      numericValue: null,
      isFormula: false,
      isError: false,
    };
  }

  if (!trimmed.startsWith('=')) {
    const numVal = parseSpreadsheetNumber(trimmed);
    if (numVal !== null) {
      return {
        display: trimmed,
        numericValue: numVal,
        isFormula: false,
        isError: false,
      };
    }
    return {
      display: trimmed,
      numericValue: null,
      isFormula: false,
      isError: false,
    };
  }

  const returnFallbackOrError = (errLabel = '#FORMULA!'): EvaluatedCellResult => {
    if (cachedDisplayFallback !== undefined && cachedDisplayFallback !== '') {
      const numVal = parseSpreadsheetNumber(cachedDisplayFallback);
      return {
        display: cachedDisplayFallback,
        numericValue: numVal,
        isFormula: true,
        isError: false,
      };
    }
    return {
      display: errLabel,
      numericValue: null,
      isFormula: true,
      isError: true,
    };
  };

  // Clean expression: strip leading '=', '_xlfn.', and '$' prefix markers cleanly
  const rawExpr = trimmed
    .slice(1)
    .trim()
    .replace(/_xlfn\./gi, '');

  const resolveTargetSheet = (
    sheetName?: string | null
  ): { targetRows: SpreadsheetRow[]; targetName: string; isExternal: boolean } => {
    const curName = evalContext?.currentSheetName || '';
    if (sheetName && evalContext?.workbookSheets && evalContext.workbookSheets.length > 0) {
      const targetLower = sheetName.trim().toLowerCase();
      const found = evalContext.workbookSheets.find(
        (s) => s.name.trim().toLowerCase() === targetLower
      );
      if (found) {
        const isExt =
          !curName || found.name.trim().toLowerCase() !== curName.trim().toLowerCase();
        return { targetRows: found.rows, targetName: found.name, isExternal: isExt };
      }
    }
    return { targetRows: rows, targetName: curName, isExternal: false };
  };

  const getCellEvaluated = (
    col: string,
    rowNum: number,
    sheetName?: string | null
  ): EvaluatedCellResult => {
    const { targetRows, targetName, isExternal } = resolveTargetSheet(sheetName);
    const localKey = `${col}${rowNum}`;
    const visitKey = targetName ? `${targetName}!${localKey}` : localKey;
    if (visited.has(visitKey)) {
      return { display: '0', numericValue: 0, isFormula: false, isError: false };
    }
    const targetSpillMap = isExternal ? undefined : spillMap;
    const targetRow = targetRows.find((r) => r.id === rowNum);
    if (!targetRow) {
      const spilledOnly = targetSpillMap?.get(localKey);
      if (spilledOnly) {
        return {
          display: spilledOnly.display,
          numericValue: spilledOnly.numericValue,
          isFormula: true,
          isError: false,
        };
      }
      return { display: '', numericValue: null, isFormula: false, isError: false };
    }
    const rawCell = String(targetRow[col] ?? '');
    if (rawCell === '' && targetSpillMap?.has(localKey)) {
      const sp = targetSpillMap.get(localKey)!;
      return {
        display: sp.display,
        numericValue: sp.numericValue,
        isFormula: true,
        isError: false,
      };
    }
    const nextVisited = new Set(visited);
    nextVisited.add(visitKey);
    const cachedKey = `__cached_${col}`;
    const cellCached =
      targetRow[cachedKey] !== undefined
        ? String(targetRow[cachedKey])
        : undefined;
    return evaluateCell(rawCell, targetRows, nextVisited, cellCached, targetSpillMap, {
      rowId: rowNum,
      colKey: col,
      activeRowId: evalContext?.activeRowId,
      activeColKey: evalContext?.activeColKey,
      workbookSheets: evalContext?.workbookSheets,
      currentSheetName: targetName,
    });
  };

  const getCellNumeric = (
    col: string,
    rowNum: number,
    sheetName?: string | null
  ): number => {
    const res = getCellEvaluated(col, rowNum, sheetName);
    return res.numericValue ?? 0;
  };

  const expandRangeMatrix = (
    startRef: string,
    endRef: string
  ): Array<Array<{ raw: string; numericValue: number | null; display: string }>> => {
    const sParsed = parseSheetQualifiedRef(startRef);
    const eParsed = parseSheetQualifiedRef(endRef);
    const targetSheet = sParsed.sheetName || eParsed.sheetName;
    const { targetRows, targetName } = resolveTargetSheet(targetSheet);
    const match1 = sParsed.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
    const match2 = eParsed.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
    if (!match1 || !match2) return [];

    const col1 = ALL_COLUMN_LETTERS.indexOf(match1[1]);
    const row1 = parseInt(match1[2], 10);
    const col2 = ALL_COLUMN_LETTERS.indexOf(match2[1]);
    const row2 = parseInt(match2[2], 10);
    if (col1 < 0 || col2 < 0) return [];

    const minCol = Math.min(col1, col2);
    const maxCol = Math.max(col1, col2);
    const minRow = Math.min(row1, row2);
    const maxRow = Math.max(row1, row2);

    const matrix: Array<Array<{ raw: string; numericValue: number | null; display: string }>> = [];
    for (let r = minRow; r <= maxRow; r++) {
      const targetRow = targetRows.find((row) => row.id === r);
      const rowCells: Array<{ raw: string; numericValue: number | null; display: string }> = [];
      for (let c = minCol; c <= maxCol; c++) {
        const colLetter = ALL_COLUMN_LETTERS[c];
        const visitKey = targetName ? `${targetName}!${colLetter}${r}` : `${colLetter}${r}`;
        if (visited.has(visitKey)) {
          rowCells.push({ raw: '', numericValue: null, display: '' });
          continue;
        }
        const rawCell = targetRow ? String(targetRow[colLetter] ?? '') : '';
        const ev = getCellEvaluated(colLetter, r, targetSheet);
        rowCells.push({
          raw: rawCell || ev.display,
          numericValue: ev.numericValue,
          display: ev.display,
        });
      }
      matrix.push(rowCells);
    }
    return matrix;
  };

  const expandRangeCells = (
    startRef: string,
    endRef: string
  ): Array<{ raw: string; numericValue: number | null; display: string }> => {
    const sParsed = parseSheetQualifiedRef(startRef);
    const eParsed = parseSheetQualifiedRef(endRef);
    const targetSheet = sParsed.sheetName || eParsed.sheetName;
    const { targetRows, targetName, isExternal } = resolveTargetSheet(targetSheet);
    const targetSpillMap = isExternal ? undefined : spillMap;
    const match1 = sParsed.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
    const match2 = eParsed.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
    if (!match1 || !match2) return [];

    const col1 = ALL_COLUMN_LETTERS.indexOf(match1[1]);
    const row1 = parseInt(match1[2], 10);
    const col2 = ALL_COLUMN_LETTERS.indexOf(match2[1]);
    const row2 = parseInt(match2[2], 10);
    if (col1 < 0 || col2 < 0) return [];

    const minCol = Math.min(col1, col2);
    const maxCol = Math.max(col1, col2);
    const minRow = Math.min(row1, row2);
    const maxRow = Math.max(row1, row2);

    const results: Array<{
      raw: string;
      numericValue: number | null;
      display: string;
    }> = [];
    for (let c = minCol; c <= maxCol; c++) {
      for (let r = minRow; r <= maxRow; r++) {
        const colLetter = ALL_COLUMN_LETTERS[c];
        const localKey = `${colLetter}${r}`;
        const visitKey = targetName ? `${targetName}!${localKey}` : localKey;
        if (visited.has(visitKey)) continue;
        const targetRow = targetRows.find((row) => row.id === r);
        const spilled = targetSpillMap?.get(localKey);
        if (!targetRow && !spilled) {
          results.push({ raw: '', numericValue: null, display: '' });
          continue;
        }
        const rawCell = targetRow ? String(targetRow[colLetter] ?? '') : '';
        const ev = getCellEvaluated(colLetter, r, targetSheet);
        results.push({
          raw: rawCell || (spilled ? spilled.display : ''),
          numericValue: ev.numericValue,
          display: ev.display,
        });
      }
    }
    return results;
  };

  const resolveNumArg = (argRaw: string, fallback = 0): number => {
    const clean = String(argRaw ?? '').trim();
    if (!clean) return fallback;
    const direct = parseSpreadsheetNumber(clean);
    if (direct !== null) return direct;
    const ev = evaluateCell(`=${clean}`, rows, visited, undefined, spillMap, evalContext);
    return ev.numericValue ?? fallback;
  };

  const resolveTextArg = (argRaw: string): string => {
    const clean = String(argRaw ?? '').trim();
    if (!clean) return '';
    if (clean.startsWith('"') && clean.endsWith('"')) {
      return clean.slice(1, -1);
    }
    if (clean.includes(':') && !parseTopLevelFunctionCall(clean)) {
      const [s, e] = clean.split(':').map((x) => x.trim());
      return expandRangeCells(s, e)
        .map((c) => c.display || c.raw)
        .join('');
    }
    const parsedRef = parseSheetQualifiedRef(clean);
    const cellM = parsedRef.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
    if (cellM) {
      const { targetRows } = resolveTargetSheet(parsedRef.sheetName);
      const tRow = targetRows.find((row) => row.id === parseInt(cellM[2], 10));
      const rawCell = tRow ? String(tRow[cellM[1]] ?? '') : '';
      if (rawCell && !rawCell.trim().startsWith('=')) {
        return rawCell;
      }
      return getCellEvaluated(cellM[1], parseInt(cellM[2], 10), parsedRef.sheetName).display;
    }
    const ev = evaluateCell(`=${clean}`, rows, visited, undefined, spillMap, evalContext);
    return ev.isError ? clean : ev.display;
  };

  const resolveBooleanCondition = (condRaw: string): boolean => {
    const condStr = String(condRaw ?? '').trim();
    if (!condStr) return false;
    const upper = condStr.toUpperCase();
    if (upper === 'TRUE' || upper === 'BENAR') return true;
    if (upper === 'FALSE' || upper === 'SALAH') return false;

    const topCall = parseTopLevelFunctionCall(condStr);
    if (topCall && (topCall.name === 'AND' || topCall.name === 'OR' || topCall.name === 'NOT')) {
      const ev = evaluateCell(`=${condStr}`, rows, visited, undefined, spillMap, evalContext);
      return ev.numericValue === 1 || ev.display.toUpperCase() === 'TRUE';
    }

    const cmp = splitTopLevelComparison(condStr);
    if (cmp) {
      const leftEv = evaluateCell(`=${cmp.left}`, rows, visited, undefined, spillMap, evalContext);
      const rightEv = cmp.right.startsWith('"') && cmp.right.endsWith('"')
        ? {
            display: cmp.right.slice(1, -1),
            numericValue: parseSpreadsheetNumber(cmp.right.slice(1, -1)),
          }
        : evaluateCell(`=${cmp.right}`, rows, visited, undefined, spillMap, evalContext);
      return compareValues(
        leftEv.display,
        leftEv.numericValue,
        cmp.op,
        rightEv.display,
        rightEv.numericValue
      );
    }

    const singleEv = evaluateCell(`=${condStr}`, rows, visited, undefined, spillMap, evalContext);
    const boolVal = parseBooleanDisplay(singleEv.display);
    if (boolVal !== null) return boolVal;
    return Boolean(singleEv.numericValue && singleEv.numericValue !== 0);
  };

  const resolveArrayMatrix = (
    exprPart: string
  ): { matrix: string[][]; numericMatrix: Array<Array<number | null>> } | null => {
    const clean = exprPart.trim();
    if (!clean) return null;

    // Nested dynamic array call (e.g., UNIQUE(FILTER(...)) or SORT(UNIQUE(...)))
    const nestedCall = parseTopLevelFunctionCall(clean);
    if (
      nestedCall &&
      ['SEQUENCE', 'FILTER', 'UNIQUE', 'SORT'].includes(nestedCall.name)
    ) {
      const ev = evaluateCell(`=${clean}`, rows, visited, undefined, spillMap);
      if (ev.matrix && ev.matrix.length > 0) {
        return {
          matrix: ev.matrix,
          numericMatrix:
            ev.numericMatrix ||
            ev.matrix.map((row) => row.map((v) => parseSpreadsheetNumber(v))),
        };
      }
      return null;
    }

    // Range reference like A1:C10
    if (clean.includes(':')) {
      const [s, e] = clean.split(':').map((x) => x.trim());
      const cellMat = expandRangeMatrix(s, e);
      if (cellMat.length === 0) return null;
      return {
        matrix: cellMat.map((r) => r.map((c) => c.display)),
        numericMatrix: cellMat.map((r) => r.map((c) => c.numericValue)),
      };
    }

    // Single cell reference
    const cellM = normalizeCellRef(clean).match(/^([A-Z]{1,2})(\d+)$/);
    if (cellM) {
      const ev = getCellEvaluated(cellM[1], parseInt(cellM[2], 10));
      if (ev.matrix) {
        return {
          matrix: ev.matrix,
          numericMatrix:
            ev.numericMatrix ||
            ev.matrix.map((r) => r.map((v) => parseSpreadsheetNumber(v))),
        };
      }
      return {
        matrix: [[ev.display]],
        numericMatrix: [[ev.numericValue]],
      };
    }

    return null;
  };

  try {
    const upperLiteral = rawExpr.toUpperCase();
    if (upperLiteral === 'TRUE' || upperLiteral === 'FALSE') {
      return {
        display: upperLiteral,
        numericValue: upperLiteral === 'TRUE' ? 1 : 0,
        isFormula: true,
        isError: false,
      };
    }

    const topCall = parseTopLevelFunctionCall(rawExpr);

    // 0. Dynamic Array Functions: SEQUENCE, UNIQUE, SORT, FILTER
    if (topCall && ['SEQUENCE', 'UNIQUE', 'SORT', 'FILTER'].includes(topCall.name)) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      if (fnName === 'SEQUENCE') {
        if (args.length < 1) return returnFallbackOrError('#PARAMETER!');
        const numRows = Math.floor(resolveNumArg(args[0], 0));
        const numCols = args.length >= 2 && args[1] !== '' ? Math.floor(resolveNumArg(args[1], 1)) : 1;
        const startVal = args.length >= 3 && args[2] !== '' ? resolveNumArg(args[2], 1) : 1;
        const stepVal = args.length >= 4 && args[3] !== '' ? resolveNumArg(args[3], 1) : 1;

        if (numRows <= 0 || numCols <= 0 || numRows > 500 || numCols > 52) {
          return returnFallbackOrError('#CALC!');
        }

        const matrix: string[][] = [];
        const numericMatrix: Array<Array<number | null>> = [];
        let cur = startVal;
        for (let r = 0; r < numRows; r++) {
          const dispRow: string[] = [];
          const numRow: Array<number | null> = [];
          for (let c = 0; c < numCols; c++) {
            const cleanNum = Math.round(cur * 1e10) / 1e10;
            dispRow.push(formatCleanScalarNumber(cleanNum));
            numRow.push(cleanNum);
            cur += stepVal;
          }
          matrix.push(dispRow);
          numericMatrix.push(numRow);
        }

        return {
          display: matrix[0][0],
          numericValue: numericMatrix[0][0],
          isFormula: true,
          isError: false,
          matrix,
          numericMatrix,
        };
      }

      if (fnName === 'UNIQUE') {
        if (args.length < 1) return returnFallbackOrError('#PARAMETER!');
        const arr = resolveArrayMatrix(args[0]);
        if (!arr) return returnFallbackOrError('#VALUE!');
        const byCol = args.length >= 2 ? resolveBooleanCondition(args[1]) : false;

        if (byCol) {
          const colCount = arr.matrix[0]?.length || 0;
          const seen = new Set<string>();
          const keepCols: number[] = [];
          for (let c = 0; c < colCount; c++) {
            const sig = arr.matrix.map((r) => (r[c] ?? '').trim().toLowerCase()).join('\x1f');
            if (!seen.has(sig)) {
              seen.add(sig);
              keepCols.push(c);
            }
          }
          const matrix = arr.matrix.map((r) => keepCols.map((c) => r[c] ?? ''));
          const numericMatrix = arr.numericMatrix.map((r) => keepCols.map((c) => r[c] ?? null));
          return {
            display: matrix[0]?.[0] ?? '',
            numericValue: numericMatrix[0]?.[0] ?? null,
            isFormula: true,
            isError: false,
            matrix,
            numericMatrix,
          };
        }

        const seen = new Set<string>();
        const matrix: string[][] = [];
        const numericMatrix: Array<Array<number | null>> = [];
        for (let r = 0; r < arr.matrix.length; r++) {
          const rowVals = arr.matrix[r];
          if (rowVals.every((v) => v.trim() === '')) continue;
          const sig = rowVals.map((v) => v.trim().toLowerCase()).join('\x1f');
          if (!seen.has(sig)) {
            seen.add(sig);
            matrix.push(rowVals);
            numericMatrix.push(arr.numericMatrix[r]);
          }
        }
        if (matrix.length === 0) return returnFallbackOrError('#CALC!');
        return {
          display: matrix[0][0],
          numericValue: numericMatrix[0][0],
          isFormula: true,
          isError: false,
          matrix,
          numericMatrix,
        };
      }

      if (fnName === 'SORT') {
        if (args.length < 1) return returnFallbackOrError('#PARAMETER!');
        const arr = resolveArrayMatrix(args[0]);
        if (!arr) return returnFallbackOrError('#VALUE!');
        const sortIndex = args.length >= 2 && args[1] !== '' ? Math.max(1, Math.floor(resolveNumArg(args[1], 1))) : 1;
        const sortOrder = args.length >= 3 && args[2] !== '' ? resolveNumArg(args[2], 1) : 1; // 1 asc, -1 desc
        const colIdx = Math.min(sortIndex - 1, (arr.matrix[0]?.length || 1) - 1);
        const dir = sortOrder < 0 ? -1 : 1;

        const paired = arr.matrix.map((row, idx) => ({
          disp: row,
          num: arr.numericMatrix[idx],
        }));

        paired.sort((a, b) => {
          const avStr = (a.disp[colIdx] ?? '').trim();
          const bvStr = (b.disp[colIdx] ?? '').trim();
          if (avStr === '' && bvStr === '') return 0;
          if (avStr === '') return 1;
          if (bvStr === '') return -1;
          const an = a.num[colIdx];
          const bn = b.num[colIdx];
          if (an !== null && bn !== null) {
            return (an - bn) * dir;
          }
          return avStr.localeCompare(bvStr, 'ms') * dir;
        });

        const matrix = paired.map((p) => p.disp);
        const numericMatrix = paired.map((p) => p.num);
        return {
          display: matrix[0]?.[0] ?? '',
          numericValue: numericMatrix[0]?.[0] ?? null,
          isFormula: true,
          isError: false,
          matrix,
          numericMatrix,
        };
      }

      if (fnName === 'FILTER') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const arr = resolveArrayMatrix(args[0]);
        if (!arr) return returnFallbackOrError('#VALUE!');
        const includeExpr = args[1].trim();
        const ifEmpty = args.length >= 3 ? resolveTextArg(args[2]) : '#CALC!';

        const cmp = splitTopLevelComparison(includeExpr);
        const matchedDisp: string[][] = [];
        const matchedNum: Array<Array<number | null>> = [];

        if (cmp) {
          const leftArr = resolveArrayMatrix(cmp.left);
          const rightArr = resolveArrayMatrix(cmp.right);
          const rightScalarStr = cmp.right.startsWith('"') && cmp.right.endsWith('"')
            ? cmp.right.slice(1, -1)
            : evaluateCell(`=${cmp.right}`, rows, visited, undefined, spillMap).display;
          const rightScalarNum = cmp.right.startsWith('"') && cmp.right.endsWith('"')
            ? parseSpreadsheetNumber(rightScalarStr)
            : evaluateCell(`=${cmp.right}`, rows, visited, undefined, spillMap).numericValue;

          const count = leftArr ? leftArr.matrix.length : arr.matrix.length;
          for (let i = 0; i < Math.min(count, arr.matrix.length); i++) {
            const lStr = leftArr ? leftArr.matrix[i]?.[0] ?? '' : arr.matrix[i]?.[0] ?? '';
            const lNum = leftArr ? leftArr.numericMatrix[i]?.[0] ?? null : arr.numericMatrix[i]?.[0] ?? null;
            const rStr = rightArr ? rightArr.matrix[i]?.[0] ?? '' : rightScalarStr;
            const rNum = rightArr ? rightArr.numericMatrix[i]?.[0] ?? null : rightScalarNum;

            if (compareValues(lStr, lNum, cmp.op, rStr, rNum)) {
              matchedDisp.push(arr.matrix[i]);
              matchedNum.push(arr.numericMatrix[i]);
            }
          }
        } else {
          // Treat includeExpr as a boolean/numeric column range
          const maskArr = resolveArrayMatrix(includeExpr);
          if (maskArr) {
            for (let i = 0; i < Math.min(maskArr.matrix.length, arr.matrix.length); i++) {
              const mv = (maskArr.matrix[i]?.[0] ?? '').trim();
              const mn = maskArr.numericMatrix[i]?.[0] ?? null;
              const isTrue =
                parseBooleanDisplay(mv) === true || (mn !== null && mn !== 0);
              if (isTrue) {
                matchedDisp.push(arr.matrix[i]);
                matchedNum.push(arr.numericMatrix[i]);
              }
            }
          }
        }

        if (matchedDisp.length === 0) {
          return {
            display: ifEmpty,
            numericValue: parseSpreadsheetNumber(ifEmpty),
            isFormula: true,
            isError: ifEmpty.startsWith('#'),
          };
        }

        return {
          display: matchedDisp[0][0],
          numericValue: matchedNum[0][0],
          isFormula: true,
          isError: false,
          matrix: matchedDisp,
          numericMatrix: matchedNum,
        };
      }
    }

    // 1. Handle aggregate functions: SUM, AVERAGE, AVG, MAX, MIN, COUNT, COUNTA, COUNTBLANK, PRODUCT, MEDIAN, SUBTOTAL
    if (
      topCall &&
      [
        'SUM',
        'AVERAGE',
        'AVG',
        'MAX',
        'MIN',
        'COUNT',
        'COUNTA',
        'COUNTBLANK',
        'PRODUCT',
        'MEDIAN',
        'SUBTOTAL',
      ].includes(topCall.name)
    ) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);
      const startArgIdx = fnName === 'SUBTOTAL' && args.length > 1 ? 1 : 0;

      const numericValues: number[] = [];
      let nonEmptyCount = 0;
      let blankCount = 0;

      for (let i = startArgIdx; i < args.length; i++) {
        const part = args[i].trim();
        if (part.includes(':') && !parseTopLevelFunctionCall(part)) {
          const [start, end] = part.split(':').map((s) => s.trim());
          const cells = expandRangeCells(start, end);
          for (const cell of cells) {
            if (cell.raw.trim() !== '' || cell.display.trim() !== '') {
              nonEmptyCount++;
            } else {
              blankCount++;
            }
            if (cell.numericValue !== null) {
              numericValues.push(cell.numericValue);
            }
          }
        } else {
          const parsedPart = parseSheetQualifiedRef(part);
          const cellMatch = parsedPart.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
          if (cellMatch) {
            const ev = getCellEvaluated(
              cellMatch[1],
              parseInt(cellMatch[2], 10),
              parsedPart.sheetName
            );
            if (ev.display.trim() !== '') {
              nonEmptyCount++;
            } else {
              blankCount++;
            }
            if (ev.numericValue !== null) numericValues.push(ev.numericValue);
          } else if (part === '' || part === '""') {
            blankCount++;
          } else {
            const subEval = evaluateCell(`=${part}`, rows, visited, undefined, spillMap, evalContext);
            if (subEval.matrix && subEval.numericMatrix) {
              for (let r = 0; r < subEval.matrix.length; r++) {
                for (let c = 0; c < subEval.matrix[r].length; c++) {
                  const ds = subEval.matrix[r][c];
                  const nv = subEval.numericMatrix[r][c];
                  if (ds.trim() !== '') nonEmptyCount++;
                  else blankCount++;
                  if (nv !== null) numericValues.push(nv);
                }
              }
            } else if (subEval.numericValue !== null) {
              numericValues.push(subEval.numericValue);
              nonEmptyCount++;
            } else if (subEval.display.trim() === '') {
              blankCount++;
            } else {
              nonEmptyCount++;
            }
          }
        }
      }

      if (fnName === 'COUNT') {
        return {
          display: String(numericValues.length),
          numericValue: numericValues.length,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'COUNTA') {
        return {
          display: String(nonEmptyCount),
          numericValue: nonEmptyCount,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'COUNTBLANK') {
        return {
          display: String(blankCount),
          numericValue: blankCount,
          isFormula: true,
          isError: false,
        };
      }

      let result = 0;
      if (fnName === 'SUM' || fnName === 'SUBTOTAL') {
        result = numericValues.reduce((acc, v) => acc + v, 0);
      } else if (fnName === 'AVERAGE' || fnName === 'AVG') {
        result =
          numericValues.length > 0
            ? numericValues.reduce((acc, v) => acc + v, 0) / numericValues.length
            : 0;
      } else if (fnName === 'MAX') {
        result = numericValues.length > 0 ? Math.max(...numericValues) : 0;
      } else if (fnName === 'MIN') {
        result = numericValues.length > 0 ? Math.min(...numericValues) : 0;
      } else if (fnName === 'PRODUCT') {
        result =
          numericValues.length > 0
            ? numericValues.reduce((acc, v) => acc * v, 1)
            : 0;
      } else if (fnName === 'MEDIAN') {
        if (numericValues.length > 0) {
          const sorted = [...numericValues].sort((a, b) => a - b);
          const mid = Math.floor(sorted.length / 2);
          result =
            sorted.length % 2 !== 0
              ? sorted[mid]
              : (sorted[mid - 1] + sorted[mid]) / 2;
        }
      }

      return {
        display: formatNumericResult(result),
        numericValue: result,
        isFormula: true,
        isError: false,
      };
    }

    // 1b. Handle conditional aggregate functions: SUMIF, COUNTIF, AVERAGEIF, SUMIFS, COUNTIFS, AVERAGEIFS
    if (
      topCall &&
      ['SUMIF', 'COUNTIF', 'AVERAGEIF', 'SUMIFS', 'COUNTIFS', 'AVERAGEIFS'].includes(
        topCall.name
      )
    ) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      const parseCriteriaSpec = (rawCritArg: string) => {
        let critStr = rawCritArg.trim();
        if (critStr.startsWith('"') && critStr.endsWith('"')) {
          critStr = critStr.slice(1, -1).trim();
        } else {
          const parsedCrit = parseSheetQualifiedRef(critStr);
          const critCellMatch = parsedCrit.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
          if (critCellMatch) {
            critStr = getCellEvaluated(
              critCellMatch[1],
              parseInt(critCellMatch[2], 10),
              parsedCrit.sheetName
            ).display.trim();
          } else if (critStr) {
            const evC = evaluateCell(`=${critStr}`, rows, visited, undefined, spillMap, evalContext);
            if (!evC.isError) critStr = evC.display.trim();
          }
        }
        const opMatch = critStr.match(/^(>=|<=|<>|!=|=|>|<)\s*(.*)$/);
        const op = opMatch ? opMatch[1] : '=';
        const rhsRaw = opMatch ? opMatch[2].trim().replace(/^"|"$/g, '') : critStr;
        const rhsNum = parseSpreadsheetNumber(rhsRaw);
        return { op, rhsRaw, rhsNum };
      };

      const resolveRangeCells = (exprPart: string) => {
        if (exprPart.includes(':')) {
          const [s, e] = exprPart.split(':').map((x) => x.trim());
          return expandRangeCells(s, e);
        }
        const parsed = parseSheetQualifiedRef(exprPart);
        const m = parsed.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
        if (m) {
          const rNum = parseInt(m[2], 10);
          const { targetRows } = resolveTargetSheet(parsed.sheetName);
          const tRow = targetRows.find((row) => row.id === rNum);
          const rawCell = tRow ? String(tRow[m[1]] ?? '') : '';
          const ev = getCellEvaluated(m[1], rNum, parsed.sheetName);
          return [{ raw: rawCell, numericValue: ev.numericValue, display: ev.display }];
        }
        return [];
      };

      if (['SUMIFS', 'COUNTIFS', 'AVERAGEIFS'].includes(fnName)) {
        const hasValRange = fnName !== 'COUNTIFS';
        const valueCells = hasValRange && args[0] ? resolveRangeCells(args[0].trim()) : [];
        const pairStart = hasValRange ? 1 : 0;
        const pairs: Array<{
          cells: Array<{ raw: string; numericValue: number | null; display: string }>;
          spec: { op: string; rhsRaw: string; rhsNum: number | null };
        }> = [];
        for (let i = pairStart; i + 1 < args.length; i += 2) {
          pairs.push({
            cells: resolveRangeCells(args[i].trim()),
            spec: parseCriteriaSpec(args[i + 1]),
          });
        }
        const totalLen = hasValRange
          ? valueCells.length
          : pairs[0]?.cells.length ?? 0;

        let matchedCount = 0;
        let matchedSum = 0;
        let matchedNumericCount = 0;

        for (let i = 0; i < totalLen; i++) {
          const allMatch =
            pairs.length > 0 &&
            pairs.every((p) => {
              const c = p.cells[i];
              if (!c) return false;
              return compareValues(
                c.display || c.raw,
                c.numericValue,
                p.spec.op,
                p.spec.rhsRaw,
                p.spec.rhsNum
              );
            });
          if (allMatch) {
            matchedCount++;
            if (hasValRange) {
              const valCell = valueCells[i];
              if (valCell && valCell.numericValue !== null) {
                matchedSum += valCell.numericValue;
                matchedNumericCount++;
              }
            }
          }
        }

        if (fnName === 'COUNTIFS') {
          return {
            display: String(matchedCount),
            numericValue: matchedCount,
            isFormula: true,
            isError: false,
          };
        }
        const finalVal =
          fnName === 'AVERAGEIFS'
            ? matchedNumericCount > 0
              ? matchedSum / matchedNumericCount
              : 0
            : matchedSum;
        return {
          display: formatNumericResult(finalVal),
          numericValue: finalVal,
          isFormula: true,
          isError: false,
        };
      }

      if (args.length >= 2) {
        const rangePart = args[0].trim();
        const { op, rhsRaw, rhsNum } = parseCriteriaSpec(args[1]);
        const sumRangePart = args[2]?.trim();

        const criteriaCells = resolveRangeCells(rangePart);
        const valueCells = sumRangePart ? resolveRangeCells(sumRangePart) : criteriaCells;

        let matchedCount = 0;
        let matchedSum = 0;
        let matchedNumericCount = 0;

        for (let i = 0; i < criteriaCells.length; i++) {
          const cell = criteriaCells[i];
          if (compareValues(cell.display || cell.raw, cell.numericValue, op, rhsRaw, rhsNum)) {
            matchedCount++;
            const valCell = valueCells[i] ?? criteriaCells[i];
            if (valCell && valCell.numericValue !== null) {
              matchedSum += valCell.numericValue;
              matchedNumericCount++;
            }
          }
        }

        if (fnName === 'COUNTIF') {
          return {
            display: String(matchedCount),
            numericValue: matchedCount,
            isFormula: true,
            isError: false,
          };
        }

        const finalVal =
          fnName === 'AVERAGEIF'
            ? matchedNumericCount > 0
              ? matchedSum / matchedNumericCount
              : 0
            : matchedSum;

        return {
          display: formatNumericResult(finalVal),
          numericValue: finalVal,
          isFormula: true,
          isError: false,
        };
      }
    }

    // 2. Math Functions: ROUND, ROUNDUP, ROUNDDOWN, INT, ABS, POWER, SQRT, CEILING, FLOOR
    if (
      topCall &&
      [
        'ROUND',
        'ROUNDUP',
        'ROUNDDOWN',
        'INT',
        'ABS',
        'POWER',
        'SQRT',
        'CEILING',
        'FLOOR',
      ].includes(topCall.name)
    ) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);
      const val = resolveNumArg(args[0] || '0', 0);

      if (fnName === 'SQRT') {
        if (val < 0) {
          return returnFallbackOrError('#NUM!');
        }
        const res = Math.sqrt(val);
        return {
          display: Number.isInteger(res) ? String(res) : formatNumericResult(res, 2),
          numericValue: res,
          isFormula: true,
          isError: false,
        };
      }

      if (fnName === 'POWER') {
        const expVal = args.length > 1 ? resolveNumArg(args[1], 1) : 1;
        const res = Math.pow(val, expVal);
        return {
          display: formatNumericResult(res, Number.isInteger(res) ? 0 : 2),
          numericValue: res,
          isFormula: true,
          isError: !Number.isFinite(res),
        };
      }

      if (fnName === 'CEILING' || fnName === 'FLOOR') {
        const sigRaw = args.length > 1 ? resolveNumArg(args[1], 1) : 1;
        if (sigRaw === 0) {
          return { display: '0', numericValue: 0, isFormula: true, isError: false };
        }
        const sig = Math.abs(sigRaw);
        const res =
          fnName === 'CEILING'
            ? Math.ceil(val / sig) * sig
            : Math.floor(val / sig) * sig;
        const isIntResult = Number.isInteger(res) && Number.isInteger(sig);
        return {
          display: formatNumericResult(res, isIntResult ? 0 : 2),
          numericValue: res,
          isFormula: true,
          isError: false,
        };
      }

      const digits =
        args.length > 1
          ? Math.max(0, Math.min(6, Math.round(resolveNumArg(args[1], 0))))
          : 2;
      const factor = Math.pow(10, digits);
      let res = val;
      if (fnName === 'ROUND') res = Math.round(val * factor) / factor;
      else if (fnName === 'ROUNDUP')
        res = (val >= 0 ? Math.ceil(val * factor) : Math.floor(val * factor)) / factor;
      else if (fnName === 'ROUNDDOWN')
        res = (val >= 0 ? Math.floor(val * factor) : Math.ceil(val * factor)) / factor;
      else if (fnName === 'INT') res = Math.floor(val);
      else if (fnName === 'ABS') res = Math.abs(val);

      return {
        display: formatNumericResult(res, fnName === 'INT' ? 0 : digits),
        numericValue: res,
        isFormula: true,
        isError: false,
      };
    }

    // 2a. Reference / Position / Info Functions: ROW, COLUMN, CELL, MOD, VALUE, ISNUMBER, ISTEXT, ISBLANK
    if (
      topCall &&
      ['ROW', 'COLUMN', 'CELL', 'MOD', 'VALUE', 'ISNUMBER', 'ISTEXT', 'ISBLANK'].includes(
        topCall.name
      )
    ) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      if (fnName === 'ROW') {
        if (args.length >= 1 && args[0].trim() !== '') {
          const refM = normalizeCellRef(args[0]).match(/^([A-Z]{1,2})(\d+)$/);
          if (refM) {
            const rn = parseInt(refM[2], 10);
            return { display: String(rn), numericValue: rn, isFormula: true, isError: false };
          }
        }
        const rn = evalContext?.rowId ?? 1;
        return { display: String(rn), numericValue: rn, isFormula: true, isError: false };
      }

      if (fnName === 'COLUMN') {
        if (args.length >= 1 && args[0].trim() !== '') {
          const refM = normalizeCellRef(args[0]).match(/^([A-Z]{1,2})(\d+)$/);
          if (refM) {
            const ci = ALL_COLUMN_LETTERS.indexOf(refM[1]) + 1;
            const cNum = ci > 0 ? ci : 1;
            return { display: String(cNum), numericValue: cNum, isFormula: true, isError: false };
          }
        }
        const ci = evalContext?.colKey ? ALL_COLUMN_LETTERS.indexOf(evalContext.colKey) + 1 : 1;
        const cNum = ci > 0 ? ci : 1;
        return { display: String(cNum), numericValue: cNum, isFormula: true, isError: false };
      }

      if (fnName === 'CELL') {
        if (args.length < 1) return returnFallbackOrError('#PARAMETER!');
        const infoType = resolveTextArg(args[0]).replace(/^"|"$/g, '').trim().toUpperCase();
        let targetRow = evalContext?.activeRowId ?? evalContext?.rowId ?? 1;
        let targetCol = evalContext?.activeColKey ?? evalContext?.colKey ?? 'A';
        if (args.length >= 2 && args[1].trim() !== '') {
          const refM = normalizeCellRef(args[1]).match(/^([A-Z]{1,2})(\d+)$/);
          if (refM) {
            targetCol = refM[1];
            targetRow = parseInt(refM[2], 10);
          }
        }
        if (infoType === 'ROW') {
          return {
            display: String(targetRow),
            numericValue: targetRow,
            isFormula: true,
            isError: false,
          };
        }
        if (infoType === 'COL') {
          const ci = ALL_COLUMN_LETTERS.indexOf(targetCol) + 1;
          const cNum = ci > 0 ? ci : 1;
          return {
            display: String(cNum),
            numericValue: cNum,
            isFormula: true,
            isError: false,
          };
        }
        if (infoType === 'ADDRESS') {
          return {
            display: `$${targetCol}$${targetRow}`,
            numericValue: null,
            isFormula: true,
            isError: false,
          };
        }
        if (infoType === 'CONTENTS') {
          const ev = getCellEvaluated(targetCol, targetRow);
          return {
            display: ev.display,
            numericValue: ev.numericValue,
            isFormula: true,
            isError: ev.isError,
          };
        }
        return returnFallbackOrError('#VALUE!');
      }

      if (fnName === 'MOD') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const num = resolveNumArg(args[0], 0);
        const div = resolveNumArg(args[1], 0);
        if (div === 0) return returnFallbackOrError('#DIV/0!');
        const res = num - div * Math.floor(num / div);
        return {
          display: formatCleanScalarNumber(res),
          numericValue: res,
          isFormula: true,
          isError: false,
        };
      }

      if (fnName === 'VALUE') {
        if (args.length < 1) return returnFallbackOrError('#PARAMETER!');
        const rawText = resolveTextArg(args[0]);
        const parsed = parseSpreadsheetNumber(rawText);
        if (parsed === null) return returnFallbackOrError('#VALUE!');
        return {
          display: formatCleanScalarNumber(parsed),
          numericValue: parsed,
          isFormula: true,
          isError: false,
        };
      }

      if (fnName === 'ISNUMBER' || fnName === 'ISTEXT' || fnName === 'ISBLANK') {
        const argRaw = (args[0] ?? '').trim();
        let targetDisp = '';
        let targetNum: number | null = null;
        let isRawEmpty = argRaw === '' || argRaw === '""';
        let isQuotedLiteral = false;

        if (!isRawEmpty) {
          if (argRaw.startsWith('"') && argRaw.endsWith('"')) {
            isQuotedLiteral = true;
            targetDisp = argRaw.slice(1, -1);
            targetNum = null; // quoted string literal is text, not a number
          } else {
            const refM = normalizeCellRef(argRaw).match(/^([A-Z]{1,2})(\d+)$/);
            if (refM) {
              const rNum = parseInt(refM[2], 10);
              const tRow = rows.find((r) => r.id === rNum);
              const cellRaw = tRow ? String(tRow[refM[1]] ?? '').trim() : '';
              const sp = !cellRaw ? spillMap?.get(`${refM[1]}${rNum}`) : undefined;
              isRawEmpty = cellRaw === '' && !sp;
              const ev = getCellEvaluated(refM[1], rNum);
              targetDisp = ev.display;
              targetNum = ev.numericValue;
            } else {
              const directNum = parseSpreadsheetNumber(argRaw);
              if (directNum !== null) {
                targetDisp = argRaw;
                targetNum = directNum;
              } else {
                const ev = evaluateCell(`=${argRaw}`, rows, visited, undefined, spillMap, evalContext);
                targetDisp = ev.display;
                targetNum = ev.numericValue;
                isRawEmpty = targetDisp === '' && targetNum === null && !ev.isError;
              }
            }
          }
        }

        let boolRes = false;
        if (fnName === 'ISBLANK') {
          boolRes = isRawEmpty;
        } else if (fnName === 'ISNUMBER') {
          boolRes = !isRawEmpty && !isQuotedLiteral && targetNum !== null && Number.isFinite(targetNum);
        } else if (fnName === 'ISTEXT') {
          boolRes =
            !isRawEmpty &&
            (isQuotedLiteral || (targetNum === null && targetDisp !== '' && parseBooleanDisplay(targetDisp) === null));
        }

        return {
          display: boolRes ? 'TRUE' : 'FALSE',
          numericValue: boolRes ? 1 : 0,
          isFormula: true,
          isError: false,
        };
      }
    }

    // 2b. Date & Time Functions: NOW, TODAY, DATE, DATEDIF, YEAR, MONTH, DAY, WEEKDAY, EOMONTH, EDATE, WORKDAY, NETWORKDAYS
    if (
      topCall &&
      [
        'NOW',
        'TODAY',
        'DATE',
        'DATEDIF',
        'YEAR',
        'MONTH',
        'DAY',
        'WEEKDAY',
        'EOMONTH',
        'EDATE',
        'WORKDAY',
        'NETWORKDAYS',
      ].includes(topCall.name)
    ) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      const collectHolidayTimestamps = (holidayArg?: string): Set<string> => {
        const set = new Set<string>();
        if (!holidayArg || !holidayArg.trim()) return set;
        const clean = holidayArg.trim();
        const pushDate = (rawStr: string) => {
          const hd = parseFlexibleSpreadsheetDate(rawStr);
          if (hd) {
            set.add(`${hd.getFullYear()}-${hd.getMonth()}-${hd.getDate()}`);
          }
        };
        if (clean.includes(':')) {
          const [s, e] = clean.split(':').map((x) => x.trim());
          expandRangeCells(s, e).forEach((c) => pushDate(c.display || c.raw));
        } else {
          pushDate(resolveTextArg(clean));
        }
        return set;
      };

      const toDayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

      if (fnName === 'NOW') {
        return {
          display: formatMalaysianDate(new Date(), true),
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'TODAY') {
        return {
          display: formatMalaysianDate(new Date(), false),
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'DATE') {
        if (args.length < 3) return returnFallbackOrError('#PARAMETER!');
        const yr = Math.round(resolveNumArg(args[0], 2025));
        const mo = Math.round(resolveNumArg(args[1], 1));
        const dy = Math.round(resolveNumArg(args[2], 1));
        const dt = new Date(yr, mo - 1, dy);
        if (Number.isNaN(dt.getTime())) return returnFallbackOrError('#TARIKH!');
        return {
          display: formatMalaysianDate(dt, false),
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'EOMONTH') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const base = parseFlexibleSpreadsheetDate(resolveTextArg(args[0]));
        if (!base) return returnFallbackOrError('#TARIKH!');
        const months = Math.trunc(resolveNumArg(args[1], 0));
        const dt = new Date(base.getFullYear(), base.getMonth() + months + 1, 0);
        return {
          display: formatMalaysianDate(dt, false),
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'EDATE') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const base = parseFlexibleSpreadsheetDate(resolveTextArg(args[0]));
        if (!base) return returnFallbackOrError('#TARIKH!');
        const months = Math.trunc(resolveNumArg(args[1], 0));
        const targetYear = base.getFullYear();
        const targetMonth = base.getMonth() + months;
        const maxDayInTarget = new Date(targetYear, targetMonth + 1, 0).getDate();
        const dt = new Date(
          targetYear,
          targetMonth,
          Math.min(base.getDate(), maxDayInTarget)
        );
        return {
          display: formatMalaysianDate(dt, false),
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'WORKDAY') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const start = parseFlexibleSpreadsheetDate(resolveTextArg(args[0]));
        if (!start) return returnFallbackOrError('#TARIKH!');
        const days = Math.trunc(resolveNumArg(args[1], 0));
        const holidays = collectHolidayTimestamps(args[2]);
        const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        const step = days >= 0 ? 1 : -1;
        let remaining = Math.abs(days);
        let guard = 0;
        while (remaining > 0 && guard < 20000) {
          guard++;
          cur.setDate(cur.getDate() + step);
          const wd = cur.getDay();
          if (wd !== 0 && wd !== 6 && !holidays.has(toDayKey(cur))) {
            remaining--;
          }
        }
        return {
          display: formatMalaysianDate(cur, false),
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'NETWORKDAYS') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const start = parseFlexibleSpreadsheetDate(resolveTextArg(args[0]));
        const end = parseFlexibleSpreadsheetDate(resolveTextArg(args[1]));
        if (!start || !end) return returnFallbackOrError('#TARIKH!');
        const holidays = collectHolidayTimestamps(args[2]);
        const sign = end.getTime() >= start.getTime() ? 1 : -1;
        const from = sign === 1 ? start : end;
        const to = sign === 1 ? end : start;
        const cur = new Date(from.getFullYear(), from.getMonth(), from.getDate());
        const endDay = new Date(to.getFullYear(), to.getMonth(), to.getDate());
        let count = 0;
        let guard = 0;
        while (cur.getTime() <= endDay.getTime() && guard < 20000) {
          guard++;
          const wd = cur.getDay();
          if (wd !== 0 && wd !== 6 && !holidays.has(toDayKey(cur))) {
            count++;
          }
          cur.setDate(cur.getDate() + 1);
        }
        const netVal = count * sign;
        return {
          display: String(netVal),
          numericValue: netVal,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'YEAR' || fnName === 'MONTH' || fnName === 'DAY' || fnName === 'WEEKDAY') {
        if (args.length < 1) return returnFallbackOrError('#PARAMETER!');
        const dt = parseFlexibleSpreadsheetDate(resolveTextArg(args[0]));
        if (!dt) return returnFallbackOrError('#TARIKH!');
        let resultNum = 0;
        if (fnName === 'YEAR') resultNum = dt.getFullYear();
        else if (fnName === 'MONTH') resultNum = dt.getMonth() + 1;
        else if (fnName === 'DAY') resultNum = dt.getDate();
        else {
          const retType = args.length >= 2 ? Math.round(resolveNumArg(args[1], 1)) : 1;
          const jsDay = dt.getDay(); // Sun=0..Sat=6
          if (retType === 2) resultNum = jsDay === 0 ? 7 : jsDay; // Mon=1..Sun=7
          else if (retType === 3) resultNum = jsDay === 0 ? 6 : jsDay - 1; // Mon=0..Sun=6
          else resultNum = jsDay + 1; // Sun=1..Sat=7
        }
        return {
          display: String(resultNum),
          numericValue: resultNum,
          isFormula: true,
          isError: false,
        };
      }
      if (fnName === 'DATEDIF') {
        if (args.length < 3) return returnFallbackOrError('#PARAMETER!');
        const startDate = parseFlexibleSpreadsheetDate(resolveTextArg(args[0]));
        const endDate = parseFlexibleSpreadsheetDate(resolveTextArg(args[1]));
        const unit = resolveTextArg(args[2]).replace(/^"|"$/g, '').trim().toUpperCase();

        if (!startDate || !endDate || endDate.getTime() < startDate.getTime()) {
          return returnFallbackOrError('#TARIKH!');
        }
        const msPerDay = 1000 * 60 * 60 * 24;
        const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / msPerDay);
        let years = endDate.getFullYear() - startDate.getFullYear();
        let months = endDate.getMonth() - startDate.getMonth();
        let days = endDate.getDate() - startDate.getDate();
        if (days < 0) {
          months -= 1;
          days += new Date(endDate.getFullYear(), endDate.getMonth(), 0).getDate();
        }
        if (months < 0) {
          years -= 1;
          months += 12;
        }
        let diffVal = totalDays;
        if (unit === 'Y') diffVal = years;
        else if (unit === 'M') diffVal = years * 12 + months;
        else if (unit === 'D') diffVal = totalDays;
        else if (unit === 'YM') diffVal = months;
        else if (unit === 'MD') diffVal = days;
        else if (unit === 'YD') {
          const sameYearStart = new Date(
            endDate.getFullYear(),
            startDate.getMonth(),
            startDate.getDate()
          );
          const refDate =
            sameYearStart.getTime() <= endDate.getTime()
              ? sameYearStart
              : new Date(endDate.getFullYear() - 1, startDate.getMonth(), startDate.getDate());
          diffVal = Math.floor((endDate.getTime() - refDate.getTime()) / msPerDay);
        }
        return {
          display: String(diffVal),
          numericValue: diffVal,
          isFormula: true,
          isError: false,
        };
      }
    }

    // 2c. Financial Functions: PMT, PV, NPV
    if (topCall && ['PMT', 'PV', 'NPV'].includes(topCall.name)) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      if (fnName === 'PMT') {
        if (args.length < 3) return returnFallbackOrError('#PARAMETER!');
        const rate = resolveNumArg(args[0], 0);
        const nper = resolveNumArg(args[1], 0);
        const pv = resolveNumArg(args[2], 0);
        const fv = args.length >= 4 && args[3] !== '' ? resolveNumArg(args[3], 0) : 0;
        const type = args.length >= 5 && args[4] !== '' ? resolveNumArg(args[4], 0) : 0;
        if (nper === 0) return returnFallbackOrError('#DIV/0!');
        let pmt = 0;
        if (rate === 0) {
          pmt = -(pv + fv) / nper;
        } else {
          const pvif = Math.pow(1 + rate, nper);
          pmt = (rate / (pvif - 1)) * -(pv * pvif + fv);
          if (type === 1) pmt /= 1 + rate;
        }
        return {
          display: formatNumericResult(pmt, 2),
          numericValue: pmt,
          isFormula: true,
          isError: !Number.isFinite(pmt),
        };
      }

      if (fnName === 'PV') {
        if (args.length < 3) return returnFallbackOrError('#PARAMETER!');
        const rate = resolveNumArg(args[0], 0);
        const nper = resolveNumArg(args[1], 0);
        const pmt = resolveNumArg(args[2], 0);
        const fv = args.length >= 4 && args[3] !== '' ? resolveNumArg(args[3], 0) : 0;
        const type = args.length >= 5 && args[4] !== '' ? resolveNumArg(args[4], 0) : 0;
        let pv = 0;
        if (rate === 0) {
          pv = -(fv + pmt * nper);
        } else {
          const pvif = Math.pow(1 + rate, nper);
          pv = -(fv + pmt * (1 + rate * type) * ((pvif - 1) / rate)) / pvif;
        }
        return {
          display: formatNumericResult(pv, 2),
          numericValue: pv,
          isFormula: true,
          isError: !Number.isFinite(pv),
        };
      }

      if (fnName === 'NPV') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const rate = resolveNumArg(args[0], 0);
        const cashFlows: number[] = [];
        for (let i = 1; i < args.length; i++) {
          const part = args[i].trim();
          if (part.includes(':')) {
            const [s, e] = part.split(':').map((x) => x.trim());
            expandRangeCells(s, e).forEach((c) => {
              if (c.numericValue !== null) cashFlows.push(c.numericValue);
            });
          } else {
            const ev = evaluateCell(`=${part}`, rows, visited, undefined, spillMap);
            if (ev.numericValue !== null) cashFlows.push(ev.numericValue);
          }
        }
        let npv = 0;
        for (let i = 0; i < cashFlows.length; i++) {
          npv += cashFlows[i] / Math.pow(1 + rate, i + 1);
        }
        return {
          display: formatNumericResult(npv, 2),
          numericValue: npv,
          isFormula: true,
          isError: !Number.isFinite(npv),
        };
      }
    }

    // 2d. Text Functions: CONCAT, CONCATENATE, TEXT, LEN, FIND, TRIM, REPLACE, SUBSTITUTE, LEFT, RIGHT, MID, UPPER, LOWER, PROPER
    if (
      topCall &&
      [
        'CONCAT',
        'CONCATENATE',
        'TEXT',
        'LEN',
        'FIND',
        'TRIM',
        'REPLACE',
        'SUBSTITUTE',
        'LEFT',
        'RIGHT',
        'MID',
        'UPPER',
        'LOWER',
        'PROPER',
      ].includes(topCall.name)
    ) {
      const fnName = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      if (fnName === 'LEN') {
        const lenVal = resolveTextArg(args[0] || '').length;
        return {
          display: String(lenVal),
          numericValue: lenVal,
          isFormula: true,
          isError: false,
        };
      }

      if (fnName === 'FIND') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const findText = resolveTextArg(args[0]);
        const withinText = resolveTextArg(args[1]);
        const startNum = args.length >= 3 ? Math.max(1, Math.floor(resolveNumArg(args[2], 1))) : 1;
        const foundIdx = withinText.indexOf(findText, startNum - 1);
        if (foundIdx === -1) return returnFallbackOrError('#VALUE!');
        const pos1 = foundIdx + 1;
        return {
          display: String(pos1),
          numericValue: pos1,
          isFormula: true,
          isError: false,
        };
      }

      if (fnName === 'TEXT') {
        if (args.length < 2) return returnFallbackOrError('#PARAMETER!');
        const valArg = args[0].trim();
        const ev = evaluateCell(
          valArg.startsWith('=') ? valArg : `=${valArg}`,
          rows,
          visited,
          undefined,
          spillMap,
          evalContext
        );
        const fmt = resolveTextArg(args[1]);
        const formatted = formatWithExcelPattern(
          ev.isError ? resolveTextArg(valArg) : ev.display,
          ev.numericValue,
          fmt
        );
        return {
          display: formatted,
          numericValue: parseSpreadsheetNumber(formatted),
          isFormula: true,
          isError: false,
        };
      }

      let textResult = '';
      if (fnName === 'CONCAT' || fnName === 'CONCATENATE') {
        textResult = args.map((a) => resolveTextArg(a)).join('');
      } else if (fnName === 'TRIM') {
        textResult = resolveTextArg(args[0] || '').trim().replace(/\s+/g, ' ');
      } else if (fnName === 'UPPER') {
        textResult = resolveTextArg(args[0] || '').toUpperCase();
      } else if (fnName === 'LOWER') {
        textResult = resolveTextArg(args[0] || '').toLowerCase();
      } else if (fnName === 'PROPER') {
        textResult = resolveTextArg(args[0] || '')
          .toLowerCase()
          .replace(/(?:^|\s|[-'/([{])\S/g, (ch) => ch.toUpperCase());
      } else if (fnName === 'LEFT') {
        const src = resolveTextArg(args[0] || '');
        const count = Math.max(0, Math.floor(resolveNumArg(args[1] || '1', 1)));
        textResult = src.slice(0, count);
      } else if (fnName === 'RIGHT') {
        const src = resolveTextArg(args[0] || '');
        const count = Math.max(0, Math.floor(resolveNumArg(args[1] || '1', 1)));
        textResult = count === 0 ? '' : src.slice(-count);
      } else if (fnName === 'MID') {
        const src = resolveTextArg(args[0] || '');
        const startPos = Math.max(1, Math.floor(resolveNumArg(args[1] || '1', 1)));
        const count = Math.max(0, Math.floor(resolveNumArg(args[2] || '0', 0)));
        textResult = src.slice(startPos - 1, startPos - 1 + count);
      } else if (fnName === 'REPLACE') {
        const oldText = resolveTextArg(args[0] || '');
        const startPos = Math.max(1, Math.floor(resolveNumArg(args[1] || '1', 1)));
        const numChars = Math.max(0, Math.floor(resolveNumArg(args[2] || '0', 0)));
        const newText = resolveTextArg(args[3] || '');
        const startIdx = startPos - 1;
        textResult = oldText.slice(0, startIdx) + newText + oldText.slice(startIdx + numChars);
      } else if (fnName === 'SUBSTITUTE') {
        const src = resolveTextArg(args[0] || '');
        const oldPiece = resolveTextArg(args[1] || '');
        const newPiece = resolveTextArg(args[2] || '');
        if (!oldPiece) {
          textResult = src;
        } else if (args.length >= 4 && args[3].trim() !== '') {
          const instanceNum = Math.max(1, Math.floor(resolveNumArg(args[3], 1)));
          let occurrence = 0;
          let idx = 0;
          let built = '';
          while (idx < src.length) {
            const foundIdx = src.indexOf(oldPiece, idx);
            if (foundIdx === -1) {
              built += src.slice(idx);
              break;
            }
            occurrence++;
            if (occurrence === instanceNum) {
              built += src.slice(idx, foundIdx) + newPiece + src.slice(foundIdx + oldPiece.length);
              break;
            } else {
              built += src.slice(idx, foundIdx + oldPiece.length);
              idx = foundIdx + oldPiece.length;
            }
          }
          textResult = built;
        } else {
          textResult = src.split(oldPiece).join(newPiece);
        }
      }

      return {
        display: textResult,
        numericValue: parseSpreadsheetNumber(textResult),
        isFormula: true,
        isError: false,
      };
    }

    // 3. Logical Functions: AND, OR, NOT, IF, IFERROR
    if (topCall && ['AND', 'OR', 'NOT', 'IF', 'IFERROR'].includes(topCall.name)) {
      const fnType = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      if (fnType === 'AND') {
        if (args.length === 0) return returnFallbackOrError('#PARAMETER!');
        const res = args.every((a) => resolveBooleanCondition(a));
        return {
          display: res ? 'TRUE' : 'FALSE',
          numericValue: res ? 1 : 0,
          isFormula: true,
          isError: false,
        };
      }
      if (fnType === 'OR') {
        if (args.length === 0) return returnFallbackOrError('#PARAMETER!');
        const res = args.some((a) => resolveBooleanCondition(a));
        return {
          display: res ? 'TRUE' : 'FALSE',
          numericValue: res ? 1 : 0,
          isFormula: true,
          isError: false,
        };
      }
      if (fnType === 'NOT') {
        if (args.length === 0) return returnFallbackOrError('#PARAMETER!');
        const res = !resolveBooleanCondition(args[0]);
        return {
          display: res ? 'TRUE' : 'FALSE',
          numericValue: res ? 1 : 0,
          isFormula: true,
          isError: false,
        };
      }

      if (fnType === 'IFERROR' && args.length >= 2) {
        const primary = evaluateCell(`=${args[0]}`, rows, visited, undefined, spillMap, evalContext);
        if (!primary.isError && !primary.display.startsWith('#')) {
          return primary;
        }
        const rawFallback = args[1].trim();
        if (rawFallback.startsWith('"') && rawFallback.endsWith('"')) {
          const unquoted = rawFallback.slice(1, -1);
          return {
            display: unquoted,
            numericValue: parseSpreadsheetNumber(unquoted),
            isFormula: true,
            isError: false,
          };
        }
        return evaluateCell(
          rawFallback.startsWith('=') ? rawFallback : `=${rawFallback}`,
          rows,
          visited,
          undefined,
          spillMap,
          evalContext
        );
      }

      if (fnType === 'IF' && args.length >= 2) {
        const condResult = resolveBooleanCondition(args[0]);
        const trueBranch = args[1]?.trim() ?? '""';
        const falseBranch = args[2]?.trim() ?? '""';
        const chosen = condResult ? trueBranch : falseBranch;
        if (chosen.startsWith('"') && chosen.endsWith('"')) {
          const unquoted = chosen.slice(1, -1);
          return {
            display: unquoted,
            numericValue: parseSpreadsheetNumber(unquoted),
            isFormula: true,
            isError: false,
          };
        }
        return evaluateCell(`=${chosen}`, rows, visited, cachedDisplayFallback, spillMap, evalContext);
      }
    }

    // 3b. Lookup Functions: VLOOKUP, XLOOKUP, INDEX/MATCH, CHOOSE
    if (topCall && ['VLOOKUP', 'XLOOKUP', 'INDEX', 'CHOOSE'].includes(topCall.name)) {
      const fnType = topCall.name;
      const args = splitFormulaArgs(topCall.argsStr);

      if (fnType === 'CHOOSE' && args.length >= 2) {
        const idx = Math.floor(resolveNumArg(args[0], 0));
        if (idx >= 1 && idx < args.length) {
          const chosen = args[idx].trim();
          if (chosen.startsWith('"') && chosen.endsWith('"')) {
            const unquoted = chosen.slice(1, -1);
            return {
              display: unquoted,
              numericValue: parseSpreadsheetNumber(unquoted),
              isFormula: true,
              isError: false,
            };
          }
          return evaluateCell(`=${chosen}`, rows, visited, undefined, spillMap, evalContext);
        }
        return returnFallbackOrError('#VALUE!');
      }

      const resolveScalarArg = (argRaw: string): string => {
        const clean = argRaw.trim();
        if (clean.startsWith('"') && clean.endsWith('"')) {
          return clean.slice(1, -1).trim();
        }
        const ev = evaluateCell(`=${clean}`, rows, visited, undefined, spillMap, evalContext);
        return ev.display.trim();
      };

      if (fnType === 'VLOOKUP' && args.length >= 3) {
        const searchKey = resolveScalarArg(args[0]).toLowerCase();
        const rangeParts = args[1].split(':').map((s) => normalizeCellRef(s));
        const colOffset = Math.max(1, parseInt(resolveScalarArg(args[2]), 10) || 1);

        if (rangeParts.length === 2) {
          const m1 = rangeParts[0].match(/^([A-Z]{1,2})(\d+)$/);
          const m2 = rangeParts[1].match(/^([A-Z]{1,2})(\d+)$/);
          if (m1 && m2) {
            const c1 = ALL_COLUMN_LETTERS.indexOf(m1[1]);
            const r1 = parseInt(m1[2], 10);
            const c2 = ALL_COLUMN_LETTERS.indexOf(m2[1]);
            const r2 = parseInt(m2[2], 10);
            const startColIdx = Math.min(c1, c2);
            const targetColIdx = startColIdx + colOffset - 1;
            const searchCol = ALL_COLUMN_LETTERS[startColIdx];
            const returnCol = ALL_COLUMN_LETTERS[targetColIdx];

            if (searchCol && returnCol) {
              for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
                const candidate = getCellEvaluated(searchCol, r).display.trim().toLowerCase();
                if (candidate === searchKey || (searchKey && candidate.includes(searchKey))) {
                  const found = getCellEvaluated(returnCol, r);
                  return {
                    display: found.display,
                    numericValue: found.numericValue,
                    isFormula: true,
                    isError: false,
                  };
                }
              }
            }
          }
        }
        return {
          display: '#TIADA_PADANAN',
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }

      if (fnType === 'XLOOKUP' && args.length >= 3) {
        const searchKey = resolveScalarArg(args[0]).toLowerCase();
        const lookupRange = args[1].split(':').map((s) => normalizeCellRef(s));
        const returnRange = args[2].split(':').map((s) => normalizeCellRef(s));
        const notFoundFallback =
          args.length >= 4 ? resolveScalarArg(args[3]) : '#TIADA_PADANAN';

        if (lookupRange.length === 2 && returnRange.length === 2) {
          const lm1 = lookupRange[0].match(/^([A-Z]{1,2})(\d+)$/);
          const lm2 = lookupRange[1].match(/^([A-Z]{1,2})(\d+)$/);
          const rm1 = returnRange[0].match(/^([A-Z]{1,2})(\d+)$/);
          if (lm1 && lm2 && rm1) {
            const searchCol = lm1[1];
            const returnCol = rm1[1];
            const rStart = Math.min(parseInt(lm1[2], 10), parseInt(lm2[2], 10));
            const rEnd = Math.max(parseInt(lm1[2], 10), parseInt(lm2[2], 10));
            for (let r = rStart; r <= rEnd; r++) {
              const candidate = getCellEvaluated(searchCol, r).display.trim().toLowerCase();
              if (candidate === searchKey || (searchKey && candidate.includes(searchKey))) {
                const found = getCellEvaluated(returnCol, r);
                return {
                  display: found.display,
                  numericValue: found.numericValue,
                  isFormula: true,
                  isError: false,
                };
              }
            }
          }
        }
        return {
          display: notFoundFallback,
          numericValue: parseSpreadsheetNumber(notFoundFallback),
          isFormula: true,
          isError: false,
        };
      }

      if (fnType === 'INDEX' && args.length >= 2) {
        const retRange = args[0].split(':').map((s) => normalizeCellRef(s));
        const matchArg = args[1].trim();
        const innerMatch = parseTopLevelFunctionCall(matchArg);
        if (retRange.length === 2 && innerMatch && innerMatch.name === 'MATCH') {
          const mArgs = splitFormulaArgs(innerMatch.argsStr);
          if (mArgs.length >= 2) {
            const searchKey = resolveScalarArg(mArgs[0]).toLowerCase();
            const lRange = mArgs[1].split(':').map((s) => normalizeCellRef(s));
            const rm1 = retRange[0].match(/^([A-Z]{1,2})(\d+)$/);
            const lm1 = lRange[0]?.match(/^([A-Z]{1,2})(\d+)$/);
            const lm2 = lRange[1]?.match(/^([A-Z]{1,2})(\d+)$/);
            if (rm1 && lm1 && lm2) {
              const searchCol = lm1[1];
              const returnCol = rm1[1];
              const rStart = Math.min(parseInt(lm1[2], 10), parseInt(lm2[2], 10));
              const rEnd = Math.max(parseInt(lm1[2], 10), parseInt(lm2[2], 10));
              for (let r = rStart; r <= rEnd; r++) {
                const candidate = getCellEvaluated(searchCol, r).display.trim().toLowerCase();
                if (candidate === searchKey || (searchKey && candidate.includes(searchKey))) {
                  const found = getCellEvaluated(returnCol, r);
                  return {
                    display: found.display,
                    numericValue: found.numericValue,
                    isFormula: true,
                    isError: false,
                  };
                }
              }
            }
          }
        }
        return {
          display: '#TIADA_PADANAN',
          numericValue: null,
          isFormula: true,
          isError: false,
        };
      }
    }

    // 3c. Top-level comparison expressions (e.g. =ROW()=CELL("ROW"), =B2>100, =MOD(ROW(),2)=0)
    const topCmp = splitTopLevelComparison(rawExpr);
    if (topCmp) {
      const leftEv = evaluateCell(`=${topCmp.left}`, rows, visited, undefined, spillMap, evalContext);
      const rightIsQuoted = topCmp.right.startsWith('"') && topCmp.right.endsWith('"');
      const rightEv = rightIsQuoted
        ? {
            display: topCmp.right.slice(1, -1),
            numericValue: parseSpreadsheetNumber(topCmp.right.slice(1, -1)),
          }
        : evaluateCell(`=${topCmp.right}`, rows, visited, undefined, spillMap, evalContext);
      const cmpBool = compareValues(
        leftEv.display,
        leftEv.numericValue,
        topCmp.op,
        rightEv.display,
        rightEv.numericValue
      );
      return {
        display: cmpBool ? 'TRUE' : 'FALSE',
        numericValue: cmpBool ? 1 : 0,
        isFormula: true,
        isError: false,
      };
    }

    // 4. Replace nested inline function calls inside arithmetic expressions (e.g. =SUM(A1:A5)*0.1, =COUNTIF(NCR_Log!L2:L14,"Closed")/COUNTA(NCR_Log!A2:A14)*100)
    const upperExpr = rawExpr.replace(/\$/g, '').trim();
    let exprWithInlineFns = upperExpr;
    const inlineFnRegex =
      /\b(SUM|AVERAGE|AVG|MAX|MIN|COUNT|COUNTA|COUNTBLANK|PRODUCT|MEDIAN|ABS|INT|ROUND|ROUNDUP|ROUNDDOWN|SQRT|POWER|CEILING|FLOOR|LEN|FIND|MONTH|DAY|YEAR|WEEKDAY|NETWORKDAYS|DATEDIF|PMT|PV|NPV|SUMIF|COUNTIF|AVERAGEIF|SUMIFS|COUNTIFS|AVERAGEIFS|ROW|COLUMN|CELL|MOD|VALUE)\(([^()]*)\)/gi;
    for (let pass = 0; pass < 3; pass++) {
      const nextExpr = exprWithInlineFns.replace(inlineFnRegex, (fullMatch) => {
        const sub = evaluateCell(`=${fullMatch}`, rows, visited, undefined, spillMap, evalContext);
        return sub.numericValue !== null ? String(sub.numericValue) : '0';
      });
      if (nextExpr === exprWithInlineFns) break;
      exprWithInlineFns = nextExpr;
    }

    // 5. Handle single cell reference like =A1 or =Calc_Data!$B$2
    const parsedDirect = parseSheetQualifiedRef(exprWithInlineFns);
    const directCellMatch = parsedDirect.cellRef.match(/^([A-Z]{1,2})(\d+)$/);
    if (directCellMatch) {
      const targetEv = getCellEvaluated(
        directCellMatch[1],
        parseInt(directCellMatch[2], 10),
        parsedDirect.sheetName
      );
      return {
        display: targetEv.display,
        numericValue: targetEv.numericValue,
        isFormula: true,
        isError: targetEv.isError,
      };
    }

    // 6. Handle arithmetic formulas with cell references (including cross-sheet refs like =Calc_Data!B2/Calc_Data!B3*100)
    const replaced = exprWithInlineFns
      .replace(
        /(?:'([^']+)'|([A-Za-z0-9_.]+))!([A-Za-z]{1,2})(\d+)/g,
        (_, quotedSh, plainSh, col, rStr) => {
          const val = getCellNumeric(
            col.toUpperCase(),
            parseInt(rStr, 10),
            quotedSh || plainSh
          );
          return String(val);
        }
      )
      .replace(/\b([A-Za-z]{1,2})(\d+)\b/g, (_, col, rStr) => {
        const val = getCellNumeric(col.toUpperCase(), parseInt(rStr, 10));
        return String(val);
      })
      .replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

    if (/^[0-9+\-*/^().\s]+$/.test(replaced)) {
      const tokens = replaced.match(/(\d+(?:\.\d+)?|[+\-*/^()])/g);
      if (!tokens) {
        return returnFallbackOrError('#RALAT!');
      }
      const val = safeArithmeticEval(replaced);
      if (Number.isFinite(val)) {
        return {
          display: formatNumericResult(val),
          numericValue: val,
          isFormula: true,
          isError: false,
        };
      }
    }

    return returnFallbackOrError('#FORMULA!');
  } catch {
    return returnFallbackOrError('#RALAT!');
  }
}

/**
 * Computes all dynamic array spill ranges across the sheet (SEQUENCE, FILTER, UNIQUE, SORT).
 * Returns spillMap for cells that receive spilled values, blockedOrigins when #SPILL! occurs,
 * and maxRequiredRow / maxRequiredColIdx so the grid can auto-expand if needed.
 */
export function computeSheetSpillMap(
  rows: SpreadsheetRow[],
  maxColsToScan = ALL_COLUMN_LETTERS.length
): SheetSpillInfo {
  const spillMap = new Map<string, SpillCellEntry>();
  const blockedOrigins = new Set<string>();
  const originRanges = new Map<
    string,
    { startRow: number; endRow: number; startColIdx: number; endColIdx: number }
  >();
  let maxRequiredRow = rows.length;
  let maxRequiredColIdx = 0;

  const limitCols = Math.min(maxColsToScan, ALL_COLUMN_LETTERS.length);

  for (const row of rows) {
    for (let cIdx = 0; cIdx < limitCols; cIdx++) {
      const col = ALL_COLUMN_LETTERS[cIdx];
      const raw = String(row[col] ?? '').trim();
      if (!raw.startsWith('=')) continue;
      if (!/\b(SEQUENCE|FILTER|UNIQUE|SORT)\s*\(/i.test(raw)) continue;

      const originKey = `${col}${row.id}`;
      const ev = evaluateCell(raw, rows, new Set([originKey]), undefined, spillMap);
      if (!ev.matrix || ev.matrix.length === 0) continue;

      const matRows = ev.matrix.length;
      const matCols = Math.max(...ev.matrix.map((r) => r.length));
      if (matRows <= 1 && matCols <= 1) continue;

      // Check for collisions on every target cell except the origin itself
      let blocked = false;
      for (let rOff = 0; rOff < matRows && !blocked; rOff++) {
        for (let cOff = 0; cOff < matCols && !blocked; cOff++) {
          if (rOff === 0 && cOff === 0) continue;
          const targetRowId = row.id + rOff;
          const targetColIdx = cIdx + cOff;
          if (targetColIdx >= ALL_COLUMN_LETTERS.length) {
            blocked = true;
            break;
          }
          const targetCol = ALL_COLUMN_LETTERS[targetColIdx];
          const targetKey = `${targetCol}${targetRowId}`;
          const targetRow = rows.find((tr) => tr.id === targetRowId);
          const existingRaw = targetRow ? String(targetRow[targetCol] ?? '').trim() : '';
          if (existingRaw !== '' || spillMap.has(targetKey)) {
            blocked = true;
          }
        }
      }

      if (blocked) {
        blockedOrigins.add(originKey);
        continue;
      }

      const endRow = row.id + matRows - 1;
      const endColIdx = cIdx + matCols - 1;
      if (endRow > maxRequiredRow) maxRequiredRow = endRow;
      if (endColIdx > maxRequiredColIdx) maxRequiredColIdx = endColIdx;

      originRanges.set(originKey, {
        startRow: row.id,
        endRow,
        startColIdx: cIdx,
        endColIdx,
      });

      for (let rOff = 0; rOff < matRows; rOff++) {
        for (let cOff = 0; cOff < matCols; cOff++) {
          if (rOff === 0 && cOff === 0) continue;
          const targetRowId = row.id + rOff;
          const targetCol = ALL_COLUMN_LETTERS[cIdx + cOff];
          if (!targetCol) continue;
          const targetKey = `${targetCol}${targetRowId}`;
          spillMap.set(targetKey, {
            display: ev.matrix[rOff]?.[cOff] ?? '',
            numericValue: ev.numericMatrix?.[rOff]?.[cOff] ?? null,
            originKey,
            isFormula: true,
            isError: false,
          });
        }
      }
    }
  }

  return {
    spillMap,
    blockedOrigins,
    originRanges,
    maxRequiredRow,
    maxRequiredColIdx,
  };
}

function safeArithmeticEval(input: string): number {
  let pos = 0;
  const str = input.replace(/\s+/g, '');

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < str.length && (str[pos] === '+' || str[pos] === '-')) {
      const op = str[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (pos < str.length && (str[pos] === '*' || str[pos] === '/')) {
      const op = str[pos++];
      const right = parsePower();
      val = op === '*' ? val * right : right !== 0 ? val / right : 0;
    }
    return val;
  }

  function parsePower(): number {
    let val = parseFactor();
    while (pos < str.length && str[pos] === '^') {
      pos++;
      const right = parseFactor();
      val = Math.pow(val, right);
    }
    return val;
  }

  function parseFactor(): number {
    if (str[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (str[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (str[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (str[pos] === ')') pos++;
      return val;
    }
    const start = pos;
    while (pos < str.length && /[0-9.]/.test(str[pos])) {
      pos++;
    }
    return parseFloat(str.slice(start, pos) || '0');
  }

  return parseExpression();
}
