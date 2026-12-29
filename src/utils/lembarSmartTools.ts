import { SpreadsheetRow } from '../types/pejabat';
import {
  ALL_COLUMN_LETTERS,
  ColumnLetter,
  evaluateCell,
  parseSpreadsheetNumber,
  SpillCellEntry,
} from './spreadsheet';

export type ConditionalRuleType =
  | 'colorscale'
  | 'databars'
  | 'iconset'
  | 'cellvalue'
  | 'topbottom'
  | 'average'
  | 'uniquedup'
  | 'formula'
  // legacy compatibility types
  | 'gt'
  | 'lt'
  | 'eq'
  | 'contains'
  | 'duplicate';

export type ConditionalIconSetId =
  | 'traffic_lights'
  | 'shapes'
  | 'status'
  | 'stars';

export type ConditionalIconThresholdType = 'percent' | 'number';
export type ConditionalIconOp = 'gte' | 'gt';

export type ConditionalCellOperator =
  | 'gt'
  | 'lt'
  | 'gte'
  | 'lte'
  | 'eq'
  | 'neq'
  | 'between'
  | 'contains'
  | 'not_contains'
  | 'begins_with';

export type ConditionalTopBottomMode = 'top_n' | 'bottom_n' | 'top_pct' | 'bottom_pct';
export type ConditionalAverageMode = 'above' | 'below';
export type ConditionalUniqueDupMode = 'duplicate' | 'unique';

export interface ConditionalTargetRange {
  startRowId: number;
  endRowId: number;
  startColIdx: number;
  endColIdx: number;
  label: string;
}

export interface LembarConditionalRule {
  id: string;
  colKey: ColumnLetter | '*';
  targetRange?: ConditionalTargetRange;
  type: ConditionalRuleType;
  value: string;
  value2?: string;
  operator?: ConditionalCellOperator;
  topBottomMode?: ConditionalTopBottomMode;
  averageMode?: ConditionalAverageMode;
  uniqueDupMode?: ConditionalUniqueDupMode;
  iconSetId?: ConditionalIconSetId;
  reverseIcons?: boolean;
  showIconOnly?: boolean;
  iconHighOp?: ConditionalIconOp;
  iconHighValue?: string;
  iconHighType?: ConditionalIconThresholdType;
  iconMidOp?: ConditionalIconOp;
  iconMidValue?: string;
  iconMidType?: ConditionalIconThresholdType;
  bgColor: string;
  textColor: string;
  label?: string;
}

export interface ConditionalColumnStats {
  counts: Map<string, number>;
  duplicates: Set<string>;
  uniques: Set<string>;
  min: number;
  max: number;
  avg: number;
  sortedNumbersDesc: number[];
  sortedNumbersAsc: number[];
}

export interface ConditionalFormatResult {
  bgColor?: string;
  textColor?: string;
  dataBarRatio?: number;
  dataBarColor?: string;
  iconSetId?: ConditionalIconSetId;
  iconRank?: 0 | 1 | 2;
  showIconOnly?: boolean;
}

export type PivotAggFn = 'SUM' | 'COUNT' | 'AVERAGE' | 'MAX' | 'MIN';

/**
 * Toggle absolute reference markers ($) at cursor position inside a formula string (F4):
 * Cycles: A1 -> $A$1 -> A$1 -> $A1 -> A1
 */
export function toggleAbsoluteReferenceAtCaret(
  formula: string,
  caretPos: number
): { nextFormula: string; nextCaretPos: number; changed: boolean } {
  if (!formula || !formula.trim().startsWith('=')) {
    return { nextFormula: formula, nextCaretPos: caretPos, changed: false };
  }

  const refRegex = /(\$?)([A-Za-z]{1,2})(\$?)(\d+)/g;
  let match: RegExpExecArray | null;
  let targetMatch: RegExpExecArray | null = null;

  while ((match = refRegex.exec(formula)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    const prev = start > 0 ? formula[start - 1] : '';
    const next = end < formula.length ? formula[end] : '';
    if (/[A-Za-z0-9_]/.test(prev) || /[A-Za-z0-9_(]/.test(next)) continue;
    if (caretPos >= start && caretPos <= end) {
      targetMatch = match;
      break;
    }
  }

  if (!targetMatch) {
    // Fallback: toggle the last cell reference before caret
    refRegex.lastIndex = 0;
    while ((match = refRegex.exec(formula)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const prev = start > 0 ? formula[start - 1] : '';
      const next = end < formula.length ? formula[end] : '';
      if (/[A-Za-z0-9_]/.test(prev) || /[A-Za-z0-9_(]/.test(next)) continue;
      if (start < caretPos) {
        targetMatch = match;
      }
    }
  }

  if (!targetMatch) {
    return { nextFormula: formula, nextCaretPos: caretPos, changed: false };
  }

  const [full, colDollar, col, rowDollar, row] = targetMatch;
  const colUpper = col.toUpperCase();
  let replacement = '';
  if (!colDollar && !rowDollar) replacement = `$${colUpper}$${row}`;
  else if (colDollar && rowDollar) replacement = `${colUpper}$${row}`;
  else if (!colDollar && rowDollar) replacement = `$${colUpper}${row}`;
  else replacement = `${colUpper}${row}`;

  const start = targetMatch.index;
  const end = start + full.length;
  const nextFormula = formula.slice(0, start) + replacement + formula.slice(end);
  const delta = replacement.length - full.length;
  const nextCaretPos = Math.max(0, Math.min(nextFormula.length, caretPos + delta));

  return { nextFormula, nextCaretPos, changed: true };
}

/**
 * Smart Flash Fill (Isi Pantas / Ctrl+E):
 * Learns a simple pattern from an example cell in targetCol paired with the adjacent left source column,
 * then fills remaining rows down the column automatically.
 */
export function computeFlashFillUpdates(
  rows: SpreadsheetRow[],
  targetCol: ColumnLetter,
  sourceCol: ColumnLetter,
  selectedRowIds?: number[]
): { updates: Array<{ rowId: number; value: string }>; patternDesc: string } {
  const rowPool =
    selectedRowIds && selectedRowIds.length > 1
      ? rows.filter((r) => selectedRowIds.includes(r.id))
      : rows;

  // Find the first example pair (source non-empty AND target non-empty)
  let exampleRow: SpreadsheetRow | null = null;
  for (const r of rowPool) {
    const s = String(r[sourceCol] ?? '').trim();
    const t = String(r[targetCol] ?? '').trim();
    if (s && t) {
      exampleRow = r;
      break;
    }
  }

  if (!exampleRow) {
    return { updates: [], patternDesc: '' };
  }

  const exSrc = String(exampleRow[sourceCol] ?? '').trim();
  const exOut = String(exampleRow[targetCol] ?? '').trim();

  let transform: ((src: string) => string) | null = null;
  let patternDesc = '';

  const exSrcWords = exSrc.split(/\s+/).filter(Boolean);
  const exSrcLower = exSrc.toLowerCase();
  const exOutLower = exOut.toLowerCase();

  // 1. Exact case transforms
  if (exOut === exSrc.toUpperCase() && exSrc !== exSrc.toUpperCase()) {
    transform = (s) => s.toUpperCase();
    patternDesc = 'HURUF BESAR';
  } else if (exOut === exSrc.toLowerCase() && exSrc !== exSrc.toLowerCase()) {
    transform = (s) => s.toLowerCase();
    patternDesc = 'huruf kecil';
  } else if (
    exOutLower === exSrcLower &&
    exOut ===
      exSrc
        .toLowerCase()
        .replace(/(?:^|\s|[-'/([{])\S/g, (ch) => ch.toUpperCase())
  ) {
    transform = (s) =>
      s
        .toLowerCase()
        .replace(/(?:^|\s|[-'/([{])\S/g, (ch) => ch.toUpperCase());
    patternDesc = 'Huruf Pangkal Besar (Proper)';
  }
  // 2. First word extraction (e.g., "Ali bin Abu" -> "Ali")
  else if (exSrcWords.length >= 2 && exOut === exSrcWords[0]) {
    transform = (s) => s.trim().split(/\s+/)[0] || '';
    patternDesc = 'Perkataan Pertama';
  }
  // 3. Last word extraction
  else if (
    exSrcWords.length >= 2 &&
    exOut === exSrcWords[exSrcWords.length - 1]
  ) {
    transform = (s) => {
      const parts = s.trim().split(/\s+/).filter(Boolean);
      return parts.length > 0 ? parts[parts.length - 1] : '';
    };
    patternDesc = 'Perkataan Terakhir';
  }
  // 4. Delimiter extraction (before/after '-', '/', '@', ',')
  else {
    const delims = ['@', '-', '/', ',', ':', '_'];
    for (const d of delims) {
      if (exSrc.includes(d)) {
        const parts = exSrc.split(d).map((p) => p.trim());
        const idx = parts.findIndex(
          (p) => p.toLowerCase() === exOutLower && p.length > 0
        );
        if (idx >= 0) {
          transform = (s) => {
            const p = s.split(d).map((x) => x.trim());
            return p[idx] ?? '';
          };
          patternDesc = `Bahagian #${idx + 1} dipisah "${d}"`;
          break;
        }
      }
    }
  }

  // 5. Prefix / Suffix addition (e.g., "Ahmad" -> "Encik Ahmad")
  if (!transform && exOutLower.includes(exSrcLower)) {
    const pos = exOutLower.indexOf(exSrcLower);
    const prefix = exOut.slice(0, pos);
    const suffix = exOut.slice(pos + exSrc.length);
    transform = (s) => (s.trim() ? `${prefix}${s.trim()}${suffix}` : '');
    patternDesc = 'Awalan/Akhiran Teks';
  }

  // 6. Left / Right fixed character extraction
  if (!transform && exOut.length > 0 && exOut.length < exSrc.length) {
    if (exSrc.startsWith(exOut)) {
      const n = exOut.length;
      transform = (s) => s.trim().slice(0, n);
      patternDesc = `${n} Aksara Kiri`;
    } else if (exSrc.endsWith(exOut)) {
      const n = exOut.length;
      transform = (s) => (n > 0 ? s.trim().slice(-n) : '');
      patternDesc = `${n} Aksara Kanan`;
    }
  }

  // 7. Digits-only extraction (e.g., phone / code)
  if (!transform) {
    const srcDigits = exSrc.replace(/\D/g, '');
    if (srcDigits && srcDigits === exOut) {
      transform = (s) => s.replace(/\D/g, '');
      patternDesc = 'Nombor Sahaja';
    }
  }

  // 8. Initials extraction (e.g., "Ahmad Bin Ali" -> "ABA")
  if (!transform && exSrcWords.length >= 2) {
    const initials = exSrcWords.map((w) => w[0]?.toUpperCase() || '').join('');
    if (exOut.toUpperCase() === initials) {
      transform = (s) =>
        s
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('');
      patternDesc = 'Singkatan Huruf Awal';
    }
  }

  if (!transform) {
    return { updates: [], patternDesc: '' };
  }

  const updates: Array<{ rowId: number; value: string }> = [];
  for (const r of rowPool) {
    const s = String(r[sourceCol] ?? '').trim();
    const curTarget = String(r[targetCol] ?? '').trim();
    if (!s || curTarget !== '') continue;
    updates.push({ rowId: r.id, value: transform(s) });
  }

  return { updates, patternDesc };
}

/**
 * Evaluate conditional formatting rules for a single cell.
 * Supports all 6 rule categories including Data Bars, Color Scale, Top/Bottom,
 * Above/Below Average, Unique/Duplicate, and dynamic custom formulas (=ROW()=CELL("ROW")).
 */
export function evaluateConditionalFormatStyle(
  colKey: ColumnLetter,
  displayVal: string,
  numericVal: number | null,
  rules: LembarConditionalRule[],
  colStatsMap: Map<ColumnLetter, ConditionalColumnStats>,
  ctx?: {
    rowId: number;
    activeRowId?: number;
    activeColKey?: ColumnLetter;
    rows?: SpreadsheetRow[];
    spillMap?: Map<string, SpillCellEntry>;
  }
): ConditionalFormatResult {
  const cleanDisp = displayVal.trim();
  const cleanLower = cleanDisp.toLowerCase();
  if (rules.length === 0) return {};

  for (const rule of rules) {
    if (rule.targetRange) {
      if (!ctx) continue;
      const colIdx = ALL_COLUMN_LETTERS.indexOf(colKey);
      if (
        ctx.rowId < rule.targetRange.startRowId ||
        ctx.rowId > rule.targetRange.endRowId ||
        colIdx < rule.targetRange.startColIdx ||
        colIdx > rule.targetRange.endColIdx
      ) {
        continue;
      }
    } else if (rule.colKey !== '*' && rule.colKey !== colKey) {
      continue;
    }
    const stats = colStatsMap.get(colKey);

    // 1. Format semua sel berdasarkan nilai (Color Scale / Data Bars / Set Ikon)
    if (rule.type === 'colorscale') {
      if (numericVal !== null && stats && stats.max > stats.min) {
        const ratio = Math.max(
          0,
          Math.min(1, (numericVal - stats.min) / (stats.max - stats.min))
        );
        if (ratio >= 0.66) return { bgColor: '#DCFCE7', textColor: '#166534' };
        if (ratio >= 0.33) return { bgColor: '#FEF9C3', textColor: '#854D0E' };
        return { bgColor: '#FEE2E2', textColor: '#991B1B' };
      }
      continue;
    }

    if (rule.type === 'databars') {
      if (numericVal !== null && stats && stats.max > stats.min) {
        const baseMin = Math.min(0, stats.min);
        const span = stats.max - baseMin;
        const ratio = span > 0 ? Math.max(0.05, Math.min(1, (numericVal - baseMin) / span)) : 0;
        return {
          dataBarRatio: ratio,
          dataBarColor: rule.bgColor || '#86EFAC',
          textColor: rule.textColor || '#040D54',
        };
      }
      continue;
    }

    if (rule.type === 'iconset') {
      if (numericVal !== null) {
        const highOp = rule.iconHighOp || 'gte';
        const highType = rule.iconHighType || 'percent';
        const highVal = parseSpreadsheetNumber(rule.iconHighValue ?? '67') ?? 67;
        const midOp = rule.iconMidOp || 'gte';
        const midType = rule.iconMidType || 'percent';
        const midVal = parseSpreadsheetNumber(rule.iconMidValue ?? '33') ?? 33;

        const pctVal =
          stats && stats.max > stats.min
            ? ((numericVal - stats.min) / (stats.max - stats.min)) * 100
            : stats && stats.max === stats.min
            ? 100
            : numericVal;

        const cmp = (lhs: number, op: ConditionalIconOp, rhs: number) =>
          op === 'gt' ? lhs > rhs : lhs >= rhs;

        const highLhs = highType === 'percent' ? pctVal : numericVal;
        const midLhs = midType === 'percent' ? pctVal : numericVal;

        let rank: 0 | 1 | 2 = 0;
        if (cmp(highLhs, highOp, highVal)) rank = 2;
        else if (cmp(midLhs, midOp, midVal)) rank = 1;
        else rank = 0;

        if (rule.reverseIcons) {
          rank = (2 - rank) as 0 | 1 | 2;
        }

        return {
          iconSetId: rule.iconSetId || 'traffic_lights',
          iconRank: rank,
          showIconOnly: Boolean(rule.showIconOnly),
        };
      }
      continue;
    }

    // 2. Format sel yang mengandungi syarat tertentu sahaja
    if (rule.type === 'cellvalue') {
      const op = rule.operator || 'gt';
      const th1 = parseSpreadsheetNumber(rule.value);
      const th2 = parseSpreadsheetNumber(rule.value2 || '');
      const q = rule.value.trim().toLowerCase();

      let matched = false;
      if (op === 'gt') matched = th1 !== null && numericVal !== null && numericVal > th1;
      else if (op === 'lt') matched = th1 !== null && numericVal !== null && numericVal < th1;
      else if (op === 'gte') matched = th1 !== null && numericVal !== null && numericVal >= th1;
      else if (op === 'lte') matched = th1 !== null && numericVal !== null && numericVal <= th1;
      else if (op === 'eq') {
        matched =
          (th1 !== null && numericVal !== null && numericVal === th1) ||
          (q !== '' && cleanLower === q);
      } else if (op === 'neq') {
        matched =
          cleanDisp !== '' &&
          !(th1 !== null && numericVal !== null && numericVal === th1) &&
          !(q !== '' && cleanLower === q);
      } else if (op === 'between') {
        if (th1 !== null && th2 !== null && numericVal !== null) {
          const lo = Math.min(th1, th2);
          const hi = Math.max(th1, th2);
          matched = numericVal >= lo && numericVal <= hi;
        }
      } else if (op === 'contains') {
        matched = q !== '' && cleanLower.includes(q);
      } else if (op === 'not_contains') {
        matched = cleanDisp !== '' && q !== '' && !cleanLower.includes(q);
      } else if (op === 'begins_with') {
        matched = q !== '' && cleanLower.startsWith(q);
      }

      if (matched) return { bgColor: rule.bgColor, textColor: rule.textColor };
      continue;
    }

    // Legacy single-operator rules
    if (rule.type === 'gt') {
      const th = parseSpreadsheetNumber(rule.value);
      if (th !== null && numericVal !== null && numericVal > th) {
        return { bgColor: rule.bgColor, textColor: rule.textColor };
      }
      continue;
    }
    if (rule.type === 'lt') {
      const th = parseSpreadsheetNumber(rule.value);
      if (th !== null && numericVal !== null && numericVal < th) {
        return { bgColor: rule.bgColor, textColor: rule.textColor };
      }
      continue;
    }
    if (rule.type === 'eq') {
      const thNum = parseSpreadsheetNumber(rule.value);
      if (
        (thNum !== null && numericVal !== null && numericVal === thNum) ||
        cleanLower === rule.value.trim().toLowerCase()
      ) {
        return { bgColor: rule.bgColor, textColor: rule.textColor };
      }
      continue;
    }
    if (rule.type === 'contains') {
      const q = rule.value.trim().toLowerCase();
      if (q && cleanLower.includes(q)) {
        return { bgColor: rule.bgColor, textColor: rule.textColor };
      }
      continue;
    }

    // 3. Format nilai tertinggi atau terendah (Top / Bottom)
    if (rule.type === 'topbottom') {
      if (numericVal !== null && stats && stats.sortedNumbersDesc.length > 0) {
        const mode = rule.topBottomMode || 'top_n';
        const rawN = Math.max(1, parseSpreadsheetNumber(rule.value) ?? 3);
        const total = stats.sortedNumbersDesc.length;
        const k =
          mode === 'top_pct' || mode === 'bottom_pct'
            ? Math.max(1, Math.ceil((Math.min(100, rawN) / 100) * total))
            : Math.min(total, Math.floor(rawN));

        if (mode === 'top_n' || mode === 'top_pct') {
          const threshold = stats.sortedNumbersDesc[k - 1];
          if (numericVal >= threshold) {
            return { bgColor: rule.bgColor, textColor: rule.textColor };
          }
        } else {
          const threshold = stats.sortedNumbersAsc[k - 1];
          if (numericVal <= threshold) {
            return { bgColor: rule.bgColor, textColor: rule.textColor };
          }
        }
      }
      continue;
    }

    // 4. Format nilai di atas atau di bawah purata
    if (rule.type === 'average') {
      if (numericVal !== null && stats && stats.sortedNumbersDesc.length > 0) {
        const mode = rule.averageMode || 'above';
        if (mode === 'above' && numericVal > stats.avg) {
          return { bgColor: rule.bgColor, textColor: rule.textColor };
        }
        if (mode === 'below' && numericVal < stats.avg) {
          return { bgColor: rule.bgColor, textColor: rule.textColor };
        }
      }
      continue;
    }

    // 5. Format nilai unik atau duplikat
    if (rule.type === 'duplicate') {
      if (cleanLower && stats?.duplicates.has(cleanLower)) {
        return { bgColor: rule.bgColor, textColor: rule.textColor };
      }
      continue;
    }

    if (rule.type === 'uniquedup') {
      const mode = rule.uniqueDupMode || 'duplicate';
      if (cleanLower && stats) {
        if (mode === 'duplicate' && stats.duplicates.has(cleanLower)) {
          return { bgColor: rule.bgColor, textColor: rule.textColor };
        }
        if (mode === 'unique' && stats.uniques.has(cleanLower)) {
          return { bgColor: rule.bgColor, textColor: rule.textColor };
        }
      }
      continue;
    }

    // 6. Formula tersuai (custom formula), e.g. =ROW()=CELL("ROW"), =MOD(ROW(),2)=0
    if (rule.type === 'formula' && ctx?.rows) {
      const rawExpr = rule.value.trim();
      if (!rawExpr) continue;
      const formulaStr = rawExpr.startsWith('=') ? rawExpr : `=${rawExpr}`;
      const ev = evaluateCell(
        formulaStr,
        ctx.rows,
        new Set(),
        undefined,
        ctx.spillMap,
        {
          rowId: ctx.rowId,
          colKey,
          activeRowId: ctx.activeRowId,
          activeColKey: ctx.activeColKey,
        }
      );
      const dispUp = ev.display.trim().toUpperCase();
      const isTruthy =
        !ev.isError &&
        (dispUp === 'TRUE' ||
          dispUp === 'BENAR' ||
          (ev.numericValue !== null && ev.numericValue !== 0 && dispUp !== 'FALSE'));
      if (isTruthy) {
        return { bgColor: rule.bgColor, textColor: rule.textColor };
      }
    }
  }
  return {};
}

/**
 * Compute column duplicate/unique sets, min/max, average, and sorted numeric arrays
 * for advanced conditional formatting rules.
 */
export function computeConditionalStatsMap(
  rows: SpreadsheetRow[],
  activeColKeys: ColumnLetter[],
  rules: LembarConditionalRule[],
  spillMap?: Map<string, SpillCellEntry>
): Map<ColumnLetter, ConditionalColumnStats> {
  const map = new Map<ColumnLetter, ConditionalColumnStats>();
  if (rules.length === 0) return map;

  for (const col of activeColKeys) {
    const counts = new Map<string, number>();
    const nums: number[] = [];
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const r of rows) {
      const raw = String(r[col] ?? '');
      const sp = !raw ? spillMap?.get(`${col}${r.id}`) : undefined;
      const ev = sp
        ? { display: sp.display, numericValue: sp.numericValue }
        : evaluateCell(raw, rows, new Set(), undefined, spillMap, {
            rowId: r.id,
            colKey: col,
          });
      const dispLower = ev.display.trim().toLowerCase();
      if (dispLower) {
        counts.set(dispLower, (counts.get(dispLower) || 0) + 1);
      }
      if (ev.numericValue !== null && Number.isFinite(ev.numericValue)) {
        nums.push(ev.numericValue);
        sum += ev.numericValue;
        if (ev.numericValue < min) min = ev.numericValue;
        if (ev.numericValue > max) max = ev.numericValue;
      }
    }

    const duplicates = new Set<string>();
    const uniques = new Set<string>();
    counts.forEach((cnt, key) => {
      if (cnt > 1) duplicates.add(key);
      else if (cnt === 1) uniques.add(key);
    });

    const sortedNumbersAsc = [...nums].sort((a, b) => a - b);
    const sortedNumbersDesc = [...sortedNumbersAsc].reverse();

    map.set(col, {
      counts,
      duplicates,
      uniques,
      min: Number.isFinite(min) ? min : 0,
      max: Number.isFinite(max) ? max : 0,
      avg: nums.length > 0 ? sum / nums.length : 0,
      sortedNumbersAsc,
      sortedNumbersDesc,
    });
  }
  return map;
}

/**
 * Build grouped Pivot Table preview & rows from spreadsheet data.
 */
export function buildPivotTableSummary(
  rows: SpreadsheetRow[],
  groupColKey: ColumnLetter,
  valueColKey: ColumnLetter,
  aggFn: PivotAggFn,
  hasHeaderRow: boolean,
  spillMap?: Map<string, SpillCellEntry>
): Array<{ group: string; result: number; count: number }> {
  const dataRows = hasHeaderRow ? rows.slice(1) : rows;
  const groups = new Map<string, number[]>();
  const counts = new Map<string, number>();

  for (const r of dataRows) {
    const rawG = String(r[groupColKey] ?? '');
    const spG = !rawG ? spillMap?.get(`${groupColKey}${r.id}`) : undefined;
    const evG = spG
      ? { display: spG.display }
      : evaluateCell(rawG, rows, new Set(), undefined, spillMap);
    const key = evG.display.trim();
    if (!key) continue;

    counts.set(key, (counts.get(key) || 0) + 1);

    const rawV = String(r[valueColKey] ?? '');
    const spV = !rawV ? spillMap?.get(`${valueColKey}${r.id}`) : undefined;
    const evV = spV
      ? { numericValue: spV.numericValue }
      : evaluateCell(rawV, rows, new Set(), undefined, spillMap);

    const arr = groups.get(key) || [];
    if (evV.numericValue !== null && Number.isFinite(evV.numericValue)) {
      arr.push(evV.numericValue);
    }
    groups.set(key, arr);
  }

  const out: Array<{ group: string; result: number; count: number }> = [];
  counts.forEach((cnt, group) => {
    const nums = groups.get(group) || [];
    let result = 0;
    if (aggFn === 'COUNT') {
      result = cnt;
    } else if (nums.length > 0) {
      if (aggFn === 'SUM') result = nums.reduce((a, b) => a + b, 0);
      else if (aggFn === 'AVERAGE')
        result = nums.reduce((a, b) => a + b, 0) / nums.length;
      else if (aggFn === 'MAX') result = Math.max(...nums);
      else if (aggFn === 'MIN') result = Math.min(...nums);
    }
    out.push({ group, result, count: cnt });
  });

  return out;
}
