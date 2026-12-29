/**
 * Dual-layer structured clipboard utility for Pejabat modules (Lembar, Surat, PDF, Bentang).
 * Layer 1: System clipboard via navigator.clipboard.write (ClipboardItem text/html + text/plain)
 *          & navigator.clipboard.read / readText.
 * Layer 2: Structured in-app clipboard state (type: 'text' | 'table' | 'cells', html, plainText,
 *          and structured table JSON) + document.execCommand fallback so Cut/Copy/Paste works
 *          reliably for both plain text and tables across browsers, iframes, and mobile devices.
 */

export const CLIPBOARD_BLOCKED_TOAST =
  'Tekan & tahan untuk Tampal, atau guna Ctrl+V';

export type PejabatClipboardDataType = 'text' | 'table' | 'cells';

export interface PejabatTableCellBorder {
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
}

export interface PejabatTableCellMeta {
  bgColor?: string;
  textColor?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: 'left' | 'center' | 'right' | 'justify';
  borders?: PejabatTableCellBorder;
}

export interface PejabatTableData {
  rows: string[][];
  cellColors?: Record<string, string>;
  cellTextColors?: Record<string, string>;
  cellBorders?: Record<string, PejabatTableCellBorder>;
  cellMeta?: Record<string, PejabatTableCellMeta>;
  colWidths?: Record<number, number>;
  rowHeights?: Record<number, number>;
  posX?: number;
  posY?: number;
  widthPct?: number;
  hasHeaderRow?: boolean;
  sourceModule?: 'surat' | 'lembar' | 'bentang' | 'pdf';
}

export interface InAppClipboardState {
  type: PejabatClipboardDataType;
  text: string;
  html?: string;
  tableData?: PejabatTableData;
  updatedAt: number;
}

let inAppClipboard: InAppClipboardState = {
  type: 'text',
  text: '',
  html: undefined,
  tableData: undefined,
  updatedAt: 0,
};

export function getInAppClipboardState(): InAppClipboardState {
  return inAppClipboard;
}

export function getInAppClipboardText(): string {
  return inAppClipboard.text;
}

export function setInAppClipboard(
  text: string,
  html?: string,
  options?: {
    type?: PejabatClipboardDataType;
    tableData?: PejabatTableData;
  }
): void {
  const inferredType: PejabatClipboardDataType =
    options?.type ||
    (options?.tableData
      ? 'table'
      : html && /<table[\s>]/i.test(html)
      ? 'table'
      : 'text');

  inAppClipboard = {
    type: inferredType,
    text,
    html,
    tableData: options?.tableData,
    updatedAt: Date.now(),
  };
}

function escapeHtmlBasic(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ALLOWED_TABLE_TAGS = new Set([
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'colgroup',
  'col',
  'caption',
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'span',
  'div',
  'ul',
  'ol',
  'li',
  'sub',
  'sup',
]);

const ALLOWED_STYLE_PROPS = new Set([
  'border',
  'border-top',
  'border-right',
  'border-bottom',
  'border-left',
  'border-collapse',
  'border-spacing',
  'border-color',
  'border-style',
  'border-width',
  'background',
  'background-color',
  'color',
  'font-weight',
  'font-style',
  'text-decoration',
  'text-align',
  'vertical-align',
  'width',
  'min-width',
  'max-width',
  'height',
  'min-height',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'margin',
  'margin-top',
  'margin-bottom',
  'font-size',
  'font-family',
  'line-height',
  'table-layout',
  'white-space',
  'word-break',
  'overflow-wrap',
]);

function sanitizeInlineStyle(rawStyle: string): string {
  if (!rawStyle) return '';
  const safeParts: string[] = [];
  const declarations = rawStyle.split(';');
  for (const decl of declarations) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx <= 0) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (!ALLOWED_STYLE_PROPS.has(prop)) continue;
    if (!val || /url\s*\(|expression\s*\(|javascript:|@import/i.test(val)) {
      continue;
    }
    safeParts.push(`${prop}: ${val}`);
  }
  return safeParts.join('; ');
}

function sanitizeElementTree(node: Node, targetDoc: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) {
    return targetDoc.createTextNode(node.textContent || '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (
    tag === 'script' ||
    tag === 'style' ||
    tag === 'iframe' ||
    tag === 'object' ||
    tag === 'embed' ||
    tag === 'form' ||
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'button' ||
    tag === 'svg'
  ) {
    // Preserve readable text of inputs/textareas inside tables if any
    if (tag === 'input' || tag === 'textarea') {
      const val =
        (el as HTMLInputElement | HTMLTextAreaElement).value ||
        el.getAttribute('value') ||
        '';
      return val ? targetDoc.createTextNode(val) : null;
    }
    return null;
  }

  if (!ALLOWED_TABLE_TAGS.has(tag)) {
    const frag = targetDoc.createDocumentFragment();
    Array.from(el.childNodes).forEach((child) => {
      const cleanChild = sanitizeElementTree(child, targetDoc);
      if (cleanChild) frag.appendChild(cleanChild);
    });
    return frag;
  }

  const cleanEl = targetDoc.createElement(tag);

  // Copy only safe attributes
  const styleAttr = el.getAttribute('style');
  if (styleAttr) {
    const cleanStyle = sanitizeInlineStyle(styleAttr);
    if (cleanStyle) cleanEl.setAttribute('style', cleanStyle);
  }

  if (tag === 'td' || tag === 'th') {
    const colspan = el.getAttribute('colspan');
    if (colspan && /^\d+$/.test(colspan)) {
      cleanEl.setAttribute('colspan', colspan);
    }
    const rowspan = el.getAttribute('rowspan');
    if (rowspan && /^\d+$/.test(rowspan)) {
      cleanEl.setAttribute('rowspan', rowspan);
    }
    const align = el.getAttribute('align');
    if (align && /^(left|center|right|justify)$/i.test(align)) {
      cleanEl.setAttribute('align', align.toLowerCase());
    }
    const valign = el.getAttribute('valign');
    if (valign && /^(top|middle|bottom)$/i.test(valign)) {
      cleanEl.setAttribute('valign', valign.toLowerCase());
    }
  } else if (tag === 'col') {
    const span = el.getAttribute('span');
    if (span && /^\d+$/.test(span)) {
      cleanEl.setAttribute('span', span);
    }
  }

  Array.from(el.childNodes).forEach((child) => {
    const cleanChild = sanitizeElementTree(child, targetDoc);
    if (cleanChild) cleanEl.appendChild(cleanChild);
  });

  return cleanEl;
}

/**
 * Sanitizes an HTML string containing a <table> into safe, self-contained table HTML.
 */
export function sanitizeTableHtml(rawHtml: string): string {
  if (typeof DOMParser === 'undefined' || !rawHtml) return '';
  try {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(rawHtml, 'text/html');
    const firstTable = parsed.querySelector('table');
    if (!firstTable) return '';

    const cleanDoc = document.implementation.createHTMLDocument('');
    const cleanNode = sanitizeElementTree(firstTable, cleanDoc);
    if (!cleanNode || cleanNode.nodeType !== Node.ELEMENT_NODE) return '';

    const tbl = cleanNode as HTMLTableElement;
    // Ensure clean default table presentation if style was missing
    if (!tbl.style.borderCollapse) {
      tbl.style.borderCollapse = 'collapse';
    }
    if (!tbl.style.width) {
      tbl.style.width = '100%';
    }
    if (!tbl.style.marginTop && !tbl.style.margin) {
      tbl.style.margin = '10px 0';
    }

    // Ensure every cell has at least a visible border & padding if none present
    const cells = tbl.querySelectorAll('td, th');
    cells.forEach((c) => {
      const cellEl = c as HTMLElement;
      const hasAnyBorder =
        Boolean(cellEl.style.border) ||
        Boolean(cellEl.style.borderTop) ||
        Boolean(cellEl.style.borderRight) ||
        Boolean(cellEl.style.borderBottom) ||
        Boolean(cellEl.style.borderLeft);
      if (!hasAnyBorder) {
        cellEl.style.border = '1px solid #0A0A0A';
      }
      if (!cellEl.style.padding) {
        cellEl.style.padding = '6px 8px';
      }
      if (!cellEl.style.verticalAlign) {
        cellEl.style.verticalAlign = 'top';
      }
    });

    return tbl.outerHTML;
  } catch {
    return '';
  }
}

/**
 * Builds clean, styled HTML <table> markup from structured PejabatTableData.
 */
export function buildTableHtmlFromData(data: PejabatTableData): string {
  const rows = data.rows && data.rows.length > 0 ? data.rows : [['']];
  const maxCols = Math.max(1, ...rows.map((r) => r.length));

  const trParts: string[] = [];
  rows.forEach((row, rIdx) => {
    const rowHeight = data.rowHeights?.[rIdx];
    const trStyle = rowHeight ? ` style="height: ${rowHeight}px;"` : '';
    const tdParts: string[] = [];

    for (let cIdx = 0; cIdx < maxCols; cIdx++) {
      const key = `${rIdx}-${cIdx}`;
      const rawVal = row[cIdx] ?? '';
      const meta = data.cellMeta?.[key];
      const bgColor = data.cellColors?.[key] || meta?.bgColor;
      const textColor = data.cellTextColors?.[key] || meta?.textColor;
      const borders = data.cellBorders?.[key] || meta?.borders;
      const colWidth = data.colWidths?.[cIdx];

      const styles: string[] = ['padding: 6px 8px', 'vertical-align: top'];
      if (borders) {
        styles.push(`border-top: ${borders.borderTop || '1px solid #0A0A0A'}`);
        styles.push(
          `border-right: ${borders.borderRight || '1px solid #0A0A0A'}`
        );
        styles.push(
          `border-bottom: ${borders.borderBottom || '1px solid #0A0A0A'}`
        );
        styles.push(
          `border-left: ${borders.borderLeft || '1px solid #0A0A0A'}`
        );
      } else {
        styles.push('border: 1px solid #0A0A0A');
      }

      if (bgColor && bgColor !== 'transparent' && bgColor !== 'rgba(0, 0, 0, 0)') {
        styles.push(`background-color: ${bgColor}`);
      }
      if (textColor) {
        styles.push(`color: ${textColor}`);
      }
      if (meta?.bold || (data.hasHeaderRow && rIdx === 0)) {
        styles.push('font-weight: 700');
      }
      if (meta?.italic) {
        styles.push('font-style: italic');
      }
      if (meta?.underline) {
        styles.push('text-decoration: underline');
      }
      if (meta?.align) {
        styles.push(`text-align: ${meta.align}`);
      }
      if (colWidth && colWidth > 0) {
        styles.push(`width: ${colWidth}px`);
      }

      const tag = data.hasHeaderRow && rIdx === 0 ? 'th' : 'td';
      const safeContent = rawVal
        ? escapeHtmlBasic(rawVal).replace(/\r?\n/g, '<br>')
        : '&nbsp;';
      tdParts.push(`<${tag} style="${styles.join('; ')}">${safeContent}</${tag}>`);
    }

    trParts.push(`<tr${trStyle}>${tdParts.join('')}</tr>`);
  });

  return `<table style="border-collapse: collapse; width: 100%; margin: 10px 0; table-layout: auto;"><tbody>${trParts.join(
    ''
  )}</tbody></table>`;
}

export function tableRowsToTsv(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((cell) =>
          String(cell ?? '')
            .replace(/\t/g, ' ')
            .replace(/\r?\n/g, ' ')
        )
        .join('\t')
    )
    .join('\n');
}

function readCellText(cell: HTMLElement): string {
  const input = cell.querySelector('input, textarea') as
    | HTMLInputElement
    | HTMLTextAreaElement
    | null;
  if (input && typeof input.value === 'string') {
    return input.value;
  }
  return (cell.innerText || cell.textContent || '')
    .replace(/\u00A0/g, ' ')
    .replace(/\u200B/g, '')
    .trim();
}

/**
 * Extracts structured PejabatTableData, TSV plainText, and sanitized HTML (preserving borders,
 * background colors, text colors, and formatting) from a live DOM <table> element.
 */
export function extractTableDataFromElement(
  tableEl: HTMLTableElement,
  sourceModule?: 'surat' | 'lembar' | 'bentang' | 'pdf'
): {
  html: string;
  plainText: string;
  tableData: PejabatTableData;
} {
  const rows: string[][] = [];
  const cellColors: Record<string, string> = {};
  const cellTextColors: Record<string, string> = {};
  const cellBorders: Record<string, PejabatTableCellBorder> = {};
  const cellMeta: Record<string, PejabatTableCellMeta> = {};
  const colWidths: Record<number, number> = {};
  const rowHeights: Record<number, number> = {};
  let hasHeaderRow = false;

  // Clone so we can inline computed border/background colors without mutating the live DOM
  const cloneTable = tableEl.cloneNode(true) as HTMLTableElement;
  const liveRows = Array.from(tableEl.rows);
  const cloneRows = Array.from(cloneTable.rows);

  liveRows.forEach((tr, rIdx) => {
    const cloneTr = cloneRows[rIdx];
    const rowVals: string[] = [];
    const trInlineH = parseInt(tr.style.height || '', 10);
    if (!Number.isNaN(trInlineH) && trInlineH > 0) {
      rowHeights[rIdx] = trInlineH;
    }

    const liveCells = Array.from(tr.cells);
    const cloneCells = cloneTr ? Array.from(cloneTr.cells) : [];

    if (rIdx === 0 && liveCells.length > 0 && liveCells.every((c) => c.tagName === 'TH')) {
      hasHeaderRow = true;
    }

    liveCells.forEach((cell, cIdx) => {
      const cloneCell = cloneCells[cIdx] as HTMLElement | undefined;
      const textVal = readCellText(cell);
      rowVals.push(textVal);

      const key = `${rIdx}-${cIdx}`;
      let bg = cell.style.backgroundColor || '';
      let fg = cell.style.color || '';
      let bTop = cell.style.borderTop || cell.style.border || '';
      let bRight = cell.style.borderRight || cell.style.border || '';
      let bBottom = cell.style.borderBottom || cell.style.border || '';
      let bLeft = cell.style.borderLeft || cell.style.border || '';
      let bold =
        cell.tagName === 'TH' ||
        cell.style.fontWeight === 'bold' ||
        parseInt(cell.style.fontWeight || '400', 10) >= 600;
      let italic = cell.style.fontStyle === 'italic';
      let underline = (cell.style.textDecoration || '').includes('underline');
      let align = cell.style.textAlign as
        | 'left'
        | 'center'
        | 'right'
        | 'justify'
        | '';

      if (typeof window !== 'undefined' && document.contains(cell)) {
        try {
          const cs = window.getComputedStyle(cell);
          if (
            !bg &&
            cs.backgroundColor &&
            cs.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
            cs.backgroundColor !== 'transparent'
          ) {
            bg = cs.backgroundColor;
          }
          if (!fg && cs.color) {
            fg = cs.color;
          }
          if (!bTop && cs.borderTopWidth && cs.borderTopStyle !== 'none') {
            bTop = `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`;
          }
          if (!bRight && cs.borderRightWidth && cs.borderRightStyle !== 'none') {
            bRight = `${cs.borderRightWidth} ${cs.borderRightStyle} ${cs.borderRightColor}`;
          }
          if (!bBottom && cs.borderBottomWidth && cs.borderBottomStyle !== 'none') {
            bBottom = `${cs.borderBottomWidth} ${cs.borderBottomStyle} ${cs.borderBottomColor}`;
          }
          if (!bLeft && cs.borderLeftWidth && cs.borderLeftStyle !== 'none') {
            bLeft = `${cs.borderLeftWidth} ${cs.borderLeftStyle} ${cs.borderLeftColor}`;
          }
          if (!align && /^(left|center|right|justify)$/.test(cs.textAlign)) {
            align = cs.textAlign as 'left' | 'center' | 'right' | 'justify';
          }
          if (parseInt(cs.fontWeight || '400', 10) >= 600) {
            bold = true;
          }
          if (cs.fontStyle === 'italic') {
            italic = true;
          }
          if ((cs.textDecorationLine || '').includes('underline')) {
            underline = true;
          }
        } catch {
          // ignore computed style errors
        }
      }

      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        cellColors[key] = bg;
        if (cloneCell && !cloneCell.style.backgroundColor) {
          cloneCell.style.backgroundColor = bg;
        }
      }
      if (fg && fg !== 'rgb(10, 10, 10)' && fg !== 'rgb(0, 0, 0)') {
        cellTextColors[key] = fg;
        if (cloneCell && !cloneCell.style.color) {
          cloneCell.style.color = fg;
        }
      }
      if (bTop || bRight || bBottom || bLeft) {
        cellBorders[key] = {
          ...(bTop ? { borderTop: bTop } : {}),
          ...(bRight ? { borderRight: bRight } : {}),
          ...(bBottom ? { borderBottom: bBottom } : {}),
          ...(bLeft ? { borderLeft: bLeft } : {}),
        };
        if (cloneCell) {
          if (bTop && !cloneCell.style.borderTop) cloneCell.style.borderTop = bTop;
          if (bRight && !cloneCell.style.borderRight) cloneCell.style.borderRight = bRight;
          if (bBottom && !cloneCell.style.borderBottom) cloneCell.style.borderBottom = bBottom;
          if (bLeft && !cloneCell.style.borderLeft) cloneCell.style.borderLeft = bLeft;
        }
      }

      const inlineW = parseInt(cell.style.width || '', 10);
      if (rIdx === 0 && !Number.isNaN(inlineW) && inlineW > 0) {
        colWidths[cIdx] = inlineW;
      }

      cellMeta[key] = {
        ...(bg ? { bgColor: bg } : {}),
        ...(fg ? { textColor: fg } : {}),
        ...(bold ? { bold: true } : {}),
        ...(italic ? { italic: true } : {}),
        ...(underline ? { underline: true } : {}),
        ...(align ? { align } : {}),
        ...(cellBorders[key] ? { borders: cellBorders[key] } : {}),
      };
    });

    rows.push(rowVals);
  });

  const normalizedRows = rows.length > 0 ? rows : [['']];
  const plainText = tableRowsToTsv(normalizedRows);
  const sanitizedHtml = sanitizeTableHtml(cloneTable.outerHTML);

  const tableData: PejabatTableData = {
    rows: normalizedRows,
    ...(Object.keys(cellColors).length > 0 ? { cellColors } : {}),
    ...(Object.keys(cellTextColors).length > 0 ? { cellTextColors } : {}),
    ...(Object.keys(cellBorders).length > 0 ? { cellBorders } : {}),
    ...(Object.keys(cellMeta).length > 0 ? { cellMeta } : {}),
    ...(Object.keys(colWidths).length > 0 ? { colWidths } : {}),
    ...(Object.keys(rowHeights).length > 0 ? { rowHeights } : {}),
    hasHeaderRow,
    sourceModule,
  };

  return {
    html: sanitizedHtml || buildTableHtmlFromData(tableData),
    plainText,
    tableData,
  };
}

/**
 * Parses an HTML string containing a <table> into structured PejabatTableData, TSV, and sanitized HTML.
 */
export function parseHtmlTableToTableData(
  rawHtml: string,
  sourceModule?: 'surat' | 'lembar' | 'bentang' | 'pdf'
): {
  html: string;
  plainText: string;
  tableData: PejabatTableData;
} | null {
  if (typeof DOMParser === 'undefined' || !rawHtml || !/<table[\s>]/i.test(rawHtml)) {
    return null;
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    const tbl = doc.querySelector('table') as HTMLTableElement | null;
    if (!tbl || tbl.rows.length === 0) return null;
    return extractTableDataFromElement(tbl, sourceModule);
  } catch {
    return null;
  }
}

/**
 * Writes text (and optionally rich HTML / structured table data) to both the in-app clipboard state
 * and the system clipboard (via ClipboardItem text/html + text/plain, with graceful fallbacks).
 */
export async function writePejabatClipboard(
  text: string,
  html?: string,
  options?: {
    type?: PejabatClipboardDataType;
    tableData?: PejabatTableData;
  }
): Promise<boolean> {
  setInAppClipboard(text, html, options);

  // 1. Primary for rich HTML / tables: Async Clipboard API with ClipboardItem (text/html + text/plain)
  if (
    html &&
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function' &&
    typeof ClipboardItem !== 'undefined'
  ) {
    try {
      const item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([text], { type: 'text/plain' }),
      });
      await navigator.clipboard.write([item]);
      return true;
    } catch {
      // Fall through to writeText fallback
    }
  }

  // 2. Standard Async Clipboard API writeText
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  // 3. Secondary: Hidden textarea + document.execCommand('copy')
  try {
    if (typeof document !== 'undefined') {
      const prevActive = document.activeElement as HTMLElement | null;
      const sel = window.getSelection();
      const savedRange =
        sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;

      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);

      if (prevActive && typeof prevActive.focus === 'function') {
        try {
          prevActive.focus({ preventScroll: true });
        } catch {
          prevActive.focus();
        }
      }
      if (savedRange && sel) {
        try {
          sel.removeAllRanges();
          sel.addRange(savedRange);
        } catch {
          // ignore
        }
      }
      if (ok) return true;
    }
  } catch {
    // ignore
  }

  // In-app fallback succeeded even if system clipboard was restricted
  return true;
}

/**
 * Convenience helper for writing a structured table or cell range to both in-app state
 * and system clipboard (text/html + text/plain TSV).
 */
export async function writePejabatTableClipboard(payload: {
  type: 'table' | 'cells';
  html: string;
  plainText: string;
  tableData: PejabatTableData;
}): Promise<boolean> {
  const safeHtml =
    sanitizeTableHtml(payload.html) || buildTableHtmlFromData(payload.tableData);
  return writePejabatClipboard(payload.plainText, safeHtml, {
    type: payload.type,
    tableData: payload.tableData,
  });
}

export interface PejabatClipboardReadResult {
  type: PejabatClipboardDataType;
  text: string;
  html?: string;
  tableData?: PejabatTableData;
  fromSystem: boolean;
  blocked: boolean;
}

/**
 * Reads structured content from system clipboard and in-app clipboard state.
 * - Preserves in-app structured table/cells payload when system clipboard matches or is blocked.
 * - Automatically detects external HTML containing <table> via navigator.clipboard.read().
 */
export async function readPejabatClipboard(): Promise<PejabatClipboardReadResult> {
  let systemBlocked = false;
  let sysText = '';
  let sysHtml = '';

  // 1. Try navigator.clipboard.read() to capture both text/html (e.g. external <table>) and text/plain
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.read === 'function'
  ) {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        if (!sysHtml && item.types.includes('text/html')) {
          const blob = await item.getType('text/html');
          sysHtml = await blob.text();
        }
        if (!sysText && item.types.includes('text/plain')) {
          const blob = await item.getType('text/plain');
          sysText = await blob.text();
        }
      }
    } catch {
      // Fallback to readText below
    }
  }

  // 2. Fallback to navigator.clipboard.readText() if read() wasn't available or returned nothing
  if (!sysText && !sysHtml) {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        sysText = await navigator.clipboard.readText();
      } else {
        systemBlocked = true;
      }
    } catch {
      systemBlocked = true;
    }
  }

  const hasInAppData =
    inAppClipboard.updatedAt > 0 &&
    (inAppClipboard.text.length > 0 ||
      Boolean(inAppClipboard.html) ||
      Boolean(inAppClipboard.tableData));

  // If system text matches our in-app clipboard (or system only has whitespace matching an empty copied table),
  // prefer the rich structured in-app payload so borders/colors/type:'table'|'cells' are preserved losslessly.
  if (
    hasInAppData &&
    (sysText === inAppClipboard.text ||
      (!sysText && !sysHtml))
  ) {
    return {
      type: inAppClipboard.type,
      text: inAppClipboard.text,
      html: inAppClipboard.html,
      tableData: inAppClipboard.tableData,
      fromSystem: Boolean(sysText || sysHtml),
      blocked: false,
    };
  }

  // If system clipboard has NEW HTML containing a <table> (e.g., copied from Excel/Word/Web),
  // sanitize & parse it into structured PejabatTableData
  if (sysHtml && /<table[\s>]/i.test(sysHtml)) {
    const parsed = parseHtmlTableToTableData(sysHtml);
    if (parsed) {
      const effectiveText = sysText || parsed.plainText;
      setInAppClipboard(effectiveText, parsed.html, {
        type: 'table',
        tableData: parsed.tableData,
      });
      return {
        type: 'table',
        text: effectiveText,
        html: parsed.html,
        tableData: parsed.tableData,
        fromSystem: true,
        blocked: false,
      };
    }
  }

  // If system clipboard has NEW plain text
  if (sysText.length > 0) {
    setInAppClipboard(sysText, undefined, { type: 'text', tableData: undefined });
    return {
      type: 'text',
      text: sysText,
      html: undefined,
      tableData: undefined,
      fromSystem: true,
      blocked: false,
    };
  }

  // Fallback to in-app clipboard if available
  if (hasInAppData) {
    return {
      type: inAppClipboard.type,
      text: inAppClipboard.text,
      html: inAppClipboard.html,
      tableData: inAppClipboard.tableData,
      fromSystem: false,
      blocked: false,
    };
  }

  return {
    type: 'text',
    text: '',
    html: undefined,
    tableData: undefined,
    fromSystem: false,
    blocked: systemBlocked,
  };
}

/**
 * Detects whether the current DOM selection / caret inside a contentEditable editor
 * targets a <table> element (either whole table selected, selection spanning a table,
 * or collapsed cursor inside a table with no highlighted substring).
 * Returns null if the user highlighted specific text inside a single cell.
 */
export function detectSelectedTableInEditor(
  editorEl: HTMLElement | null,
  options?: {
    savedRange?: Range | null;
  }
): HTMLTableElement | null {
  if (typeof window === 'undefined' || !editorEl) return null;

  const sel = window.getSelection();
  let range: Range | null =
    sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;

  if (
    (!range || !editorEl.contains(range.commonAncestorContainer)) &&
    options?.savedRange &&
    editorEl.contains(options.savedRange.commonAncestorContainer)
  ) {
    range = options.savedRange.cloneRange();
  }

  if (!range || !editorEl.contains(range.commonAncestorContainer)) {
    return null;
  }

  const nodeToEl = (n: Node): HTMLElement | null =>
    n.nodeType === Node.ELEMENT_NODE ? (n as HTMLElement) : n.parentElement;

  const startEl = nodeToEl(range.startContainer);
  const endEl = nodeToEl(range.endContainer);
  const startCell = startEl?.closest('td, th') as HTMLTableCellElement | null;
  const endCell = endEl?.closest('td, th') as HTMLTableCellElement | null;
  const startTable = startEl?.closest('table') as HTMLTableElement | null;
  const endTable = endEl?.closest('table') as HTMLTableElement | null;

  // Case A: Non-collapsed selection
  if (!range.collapsed) {
    // Check if the selection encloses an entire <table> element
    try {
      const frag = range.cloneContents();
      const enclosedTable = frag.querySelector('table');
      if (enclosedTable) {
        // Locate matching live <table> inside editorEl intersected by range
        const liveTables = Array.from(editorEl.querySelectorAll('table'));
        for (const tbl of liveTables) {
          if (range.intersectsNode(tbl)) {
            return tbl as HTMLTableElement;
          }
        }
      }
    } catch {
      // ignore
    }

    // If selection stays within the SAME single cell and has highlighted text,
    // treat as normal text selection (NOT whole-table copy)
    if (startCell && endCell && startCell === endCell) {
      return null;
    }

    // If selection spans multiple cells inside the same table -> target that table
    if (
      startTable &&
      endTable &&
      startTable === endTable &&
      editorEl.contains(startTable)
    ) {
      return startTable;
    }

    return null;
  }

  // Case B: Collapsed caret inside a table cell (user tapped inside table and clicked Cut/Copy)
  if (startTable && editorEl.contains(startTable)) {
    return startTable;
  }

  return null;
}

/**
 * Extracts selected text from an active <input>/<textarea> or contentEditable Range.
 * When mode === 'cut', deletes the selected content cleanly and dispatches input events.
 */
export async function performEditorTextClipboardAction(
  mode: 'cut' | 'copy',
  options?: {
    savedRange?: Range | null;
    fallbackEditableEl?: HTMLElement | null;
  }
): Promise<{ ok: boolean; text: string; html?: string }> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ok: false, text: '' };
  }

  const activeEl = document.activeElement as HTMLElement | null;

  // Case 1: Native <input> or <textarea>
  if (
    activeEl instanceof HTMLInputElement ||
    activeEl instanceof HTMLTextAreaElement
  ) {
    const start = activeEl.selectionStart ?? 0;
    const end = activeEl.selectionEnd ?? 0;
    const selected = activeEl.value.slice(start, end);
    if (!selected) return { ok: false, text: '' };

    await writePejabatClipboard(selected, undefined, { type: 'text' });

    if (mode === 'cut') {
      const nextVal = activeEl.value.slice(0, start) + activeEl.value.slice(end);
      const proto =
        activeEl instanceof HTMLTextAreaElement
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (nativeSetter) {
        nativeSetter.call(activeEl, nextVal);
      } else {
        activeEl.value = nextVal;
      }
      activeEl.setSelectionRange(start, start);
      activeEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
    return { ok: true, text: selected };
  }

  // Case 2: DOM Selection inside contentEditable
  const sel = window.getSelection();
  let range: Range | null =
    sel && sel.rangeCount > 0 && !sel.isCollapsed
      ? sel.getRangeAt(0).cloneRange()
      : null;

  if (!range && options?.savedRange && !options.savedRange.collapsed) {
    const sc = options.savedRange.startContainer;
    if (document.contains(sc)) {
      range = options.savedRange.cloneRange();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
  }

  if (range && !range.collapsed) {
    const text = range.toString();
    if (!text) return { ok: false, text: '' };

    // Capture HTML fragment too for rich editors
    let htmlFragment: string | undefined;
    try {
      const container = document.createElement('div');
      container.appendChild(range.cloneContents());
      htmlFragment = container.innerHTML;
    } catch {
      htmlFragment = undefined;
    }

    await writePejabatClipboard(text, htmlFragment, { type: 'text' });

    if (mode === 'cut') {
      const startNode = range.startContainer;
      const startEl =
        startNode.nodeType === Node.ELEMENT_NODE
          ? (startNode as HTMLElement)
          : startNode.parentElement;
      const editableHost =
        startEl?.closest('[contenteditable="true"]') ||
        (options?.fallbackEditableEl?.isContentEditable
          ? options.fallbackEditableEl
          : null);

      if (editableHost) {
        try {
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
          const didExec = document.execCommand('delete');
          if (!didExec) {
            range.deleteContents();
          }
        } catch {
          range.deleteContents();
        }
        editableHost.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    return { ok: true, text, html: htmlFragment };
  }

  return { ok: false, text: '' };
}

/**
 * Pastes plain text into an active <input>/<textarea> or contentEditable element/Range.
 */
export function insertTextIntoActiveEditor(
  text: string,
  options?: {
    savedRange?: Range | null;
    fallbackEditableEl?: HTMLElement | null;
  }
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const activeEl = document.activeElement as HTMLElement | null;

  // Case 1: Native <input> or <textarea>
  if (
    activeEl instanceof HTMLInputElement ||
    activeEl instanceof HTMLTextAreaElement
  ) {
    const start = activeEl.selectionStart ?? activeEl.value.length;
    const end = activeEl.selectionEnd ?? activeEl.value.length;
    const nextVal =
      activeEl.value.slice(0, start) + text + activeEl.value.slice(end);
    const proto =
      activeEl instanceof HTMLTextAreaElement
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (nativeSetter) {
      nativeSetter.call(activeEl, nextVal);
    } else {
      activeEl.value = nextVal;
    }
    const caret = start + text.length;
    activeEl.setSelectionRange(caret, caret);
    activeEl.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }

  // Case 2: contentEditable host
  const sel = window.getSelection();
  let targetRange: Range | null = null;
  let editableHost: HTMLElement | null = null;

  if (sel && sel.rangeCount > 0) {
    const r = sel.getRangeAt(0);
    const el =
      r.startContainer.nodeType === Node.ELEMENT_NODE
        ? (r.startContainer as HTMLElement)
        : r.startContainer.parentElement;
    const host = el?.closest('[contenteditable="true"]') as HTMLElement | null;
    if (host) {
      targetRange = r;
      editableHost = host;
    }
  }

  if (!editableHost && options?.savedRange) {
    const sc = options.savedRange.startContainer;
    if (document.contains(sc)) {
      const el =
        sc.nodeType === Node.ELEMENT_NODE
          ? (sc as HTMLElement)
          : sc.parentElement;
      const host = el?.closest('[contenteditable="true"]') as HTMLElement | null;
      if (host) {
        targetRange = options.savedRange.cloneRange();
        editableHost = host;
      }
    }
  }

  if (!editableHost && options?.fallbackEditableEl?.isContentEditable) {
    editableHost = options.fallbackEditableEl;
  }

  if (!editableHost) return false;

  try {
    editableHost.focus({ preventScroll: true });
  } catch {
    editableHost.focus();
  }

  if (sel) {
    sel.removeAllRanges();
    if (targetRange) {
      sel.addRange(targetRange);
    } else {
      const endRange = document.createRange();
      endRange.selectNodeContents(editableHost);
      endRange.collapse(false);
      sel.addRange(endRange);
      targetRange = endRange;
    }
  }

  let inserted = false;
  try {
    inserted = document.execCommand('insertText', false, text);
  } catch {
    inserted = false;
  }

  if (!inserted && targetRange) {
    targetRange.deleteContents();
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const frag = document.createDocumentFragment();
    let lastNode: Node | null = null;
    lines.forEach((line, idx) => {
      if (idx > 0) {
        const br = document.createElement('br');
        frag.appendChild(br);
        lastNode = br;
      }
      const tn = document.createTextNode(line);
      frag.appendChild(tn);
      lastNode = tn;
    });
    targetRange.insertNode(frag);
    if (lastNode && sel) {
      const afterRange = document.createRange();
      afterRange.setStartAfter(lastNode);
      afterRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(afterRange);
    }
    inserted = true;
  }

  if (inserted) {
    editableHost.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return inserted;
}

/**
 * Inserts a sanitized HTML <table> cleanly at the current caret or saved range inside
 * a contentEditable host (escaping out of an existing table cell so pasted tables don't
 * nest awkwardly inside a cell).
 */
export function insertTableHtmlIntoActiveEditor(
  rawTableHtml: string,
  options?: {
    savedRange?: Range | null;
    fallbackEditableEl?: HTMLElement | null;
  }
): { ok: boolean; afterRange?: Range } {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ok: false };
  }

  const safeHtml = sanitizeTableHtml(rawTableHtml);
  if (!safeHtml) return { ok: false };

  const sel = window.getSelection();
  let targetRange: Range | null = null;
  let editableHost: HTMLElement | null = null;

  if (sel && sel.rangeCount > 0) {
    const r = sel.getRangeAt(0);
    const el =
      r.startContainer.nodeType === Node.ELEMENT_NODE
        ? (r.startContainer as HTMLElement)
        : r.startContainer.parentElement;
    const host = el?.closest('[contenteditable="true"]') as HTMLElement | null;
    if (host) {
      targetRange = r.cloneRange();
      editableHost = host;
    }
  }

  if (!editableHost && options?.savedRange) {
    const sc = options.savedRange.startContainer;
    if (document.contains(sc)) {
      const el =
        sc.nodeType === Node.ELEMENT_NODE
          ? (sc as HTMLElement)
          : sc.parentElement;
      const host = el?.closest('[contenteditable="true"]') as HTMLElement | null;
      if (host) {
        targetRange = options.savedRange.cloneRange();
        editableHost = host;
      }
    }
  }

  if (!editableHost && options?.fallbackEditableEl?.isContentEditable) {
    editableHost = options.fallbackEditableEl;
  }

  if (!editableHost) return { ok: false };

  try {
    editableHost.focus({ preventScroll: true });
  } catch {
    editableHost.focus();
  }

  if (!targetRange) {
    targetRange = document.createRange();
    targetRange.selectNodeContents(editableHost);
    targetRange.collapse(false);
  }

  // If the caret is currently inside an existing <table>, place the pasted table right after that table
  const anchorNode = targetRange.startContainer;
  const anchorEl =
    anchorNode.nodeType === Node.ELEMENT_NODE
      ? (anchorNode as HTMLElement)
      : anchorNode.parentElement;
  const enclosingTable = anchorEl?.closest('table') as HTMLTableElement | null;
  if (enclosingTable && editableHost.contains(enclosingTable)) {
    const afterTblRange = document.createRange();
    afterTblRange.setStartAfter(enclosingTable);
    afterTblRange.collapse(true);
    targetRange = afterTblRange;
  }

  const temp = document.createElement('div');
  temp.innerHTML = safeHtml;
  const tableNode = temp.querySelector('table');
  if (!tableNode) return { ok: false };

  const spacerP = document.createElement('p');
  spacerP.innerHTML = '<br>';

  const frag = document.createDocumentFragment();
  frag.appendChild(tableNode);
  frag.appendChild(spacerP);

  targetRange.deleteContents();
  targetRange.insertNode(frag);

  const afterRange = document.createRange();
  afterRange.selectNodeContents(spacerP);
  afterRange.collapse(true);
  if (sel) {
    sel.removeAllRanges();
    sel.addRange(afterRange);
  }

  editableHost.dispatchEvent(new Event('input', { bubbles: true }));
  return { ok: true, afterRange };
}
