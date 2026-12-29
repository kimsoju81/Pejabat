/**
 * Utiliti pemformatan teks terpilih (selection-scoped rich text) untuk Surat, Bentang & Lembar.
 * Memastikan penukaran fon dan warna teks HANYA diterapkan pada teks yang dipilih (highlight)
 * tanpa mengubah teks lain yang tidak dipilih.
 */

export interface InlineTextStylePatch {
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  backgroundColor?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  textDecorationStyle?: string;
  textTransform?: string;
  fontVariant?: string;
  hiddenText?: boolean;
  verticalAlign?: string;
}

export function isRangeAllStyledWith(
  container: HTMLElement | null,
  range: Range | null,
  prop: 'bold' | 'italic' | 'underline' | 'strike' | 'superscript' | 'subscript'
): boolean {
  if (!container || !range || range.collapsed || !isRangeInsideElement(container, range)) {
    return false;
  }

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
  let currentNode = walker.nextNode();
  let foundAnyText = false;

  while (currentNode) {
    const textNode = currentNode as Text;
    const raw = (textNode.nodeValue || '').replace(/\u200B/g, '');
    if (raw.length > 0) {
      let intersects = false;
      try {
        intersects = range.intersectsNode(textNode);
      } catch {
        intersects = false;
      }
      if (intersects) {
        const localStart = textNode === range.startContainer ? range.startOffset : 0;
        const localEnd = textNode === range.endContainer ? range.endOffset : (textNode.nodeValue?.length || 0);
        if (localEnd > localStart) {
          foundAnyText = true;
          const el = textNode.parentElement || container;
          const computed = window.getComputedStyle(el);
          if (prop === 'bold') {
            const fw = computed.fontWeight;
            const isBold = fw === 'bold' || fw === 'bolder' || (Number(fw) >= 600);
            if (!isBold) return false;
          } else if (prop === 'italic') {
            const fs = computed.fontStyle;
            if (fs !== 'italic' && fs !== 'oblique') return false;
          } else if (prop === 'underline') {
            const td = `${computed.textDecorationLine || ''} ${computed.textDecoration || ''} ${el.style.textDecoration || ''}`;
            if (!td.includes('underline')) return false;
          } else if (prop === 'strike') {
            const td = `${computed.textDecorationLine || ''} ${computed.textDecoration || ''} ${el.style.textDecoration || ''}`;
            if (!td.includes('line-through')) return false;
          } else if (prop === 'superscript') {
            const va = el.style.verticalAlign || computed.verticalAlign || '';
            if (va !== 'super' && el.tagName !== 'SUP') return false;
          } else if (prop === 'subscript') {
            const va = el.style.verticalAlign || computed.verticalAlign || '';
            if (va !== 'sub' && el.tagName !== 'SUB') return false;
          }
        }
      }
    }
    currentNode = walker.nextNode();
  }

  return foundAnyText;
}

export function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function plainTextToRichHtml(text: string, singleLine = false): string {
  if (!text) return '';
  const escaped = escapeHtmlText(text);
  if (singleLine) {
    return escaped.replace(/\r?\n/g, ' ');
  }
  return escaped.replace(/\r?\n/g, '<br>');
}

export function sanitizeRichTextHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript:/gi, '');
}

export function extractPlainTextFromHtml(html: string): string {
  if (!html) return '';
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]+>/g, '');
  }
  const tmp = document.createElement('div');
  tmp.innerHTML = sanitizeRichTextHtml(html);
  return (tmp.textContent || '').replace(/\u200B/g, '');
}

export function isRangeInsideElement(
  container: HTMLElement | null,
  range: Range | null
): boolean {
  if (!container || !range) return false;
  try {
    return (
      container.contains(range.startContainer) &&
      container.contains(range.endContainer)
    );
  } catch {
    return false;
  }
}

/**
 * Mendapatkan julat (Range) teks yang di-highlight daripada pilihan pelayar aktif
 * atau daripada savedRange terakhir jika fokus teralih ke butang bar alat.
 */
export function getValidNonCollapsedRange(
  container: HTMLElement | null,
  savedRange: Range | null
): Range | null {
  if (!container) return null;

  if (typeof window !== 'undefined') {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const liveRange = sel.getRangeAt(0);
      if (
        !liveRange.collapsed &&
        isRangeInsideElement(container, liveRange) &&
        liveRange.toString().replace(/\u200B/g, '').length > 0
      ) {
        return liveRange.cloneRange();
      }
    }
  }

  if (
    savedRange &&
    !savedRange.collapsed &&
    isRangeInsideElement(container, savedRange) &&
    savedRange.toString().replace(/\u200B/g, '').length > 0
  ) {
    return savedRange.cloneRange();
  }

  return null;
}

/**
 * Mendapatkan julat kursor (termasuk kursor collapsed) di dalam elemen container.
 */
export function getValidCaretOrRange(
  container: HTMLElement | null,
  savedRange: Range | null
): Range | null {
  if (!container) return null;

  if (typeof window !== 'undefined') {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const liveRange = sel.getRangeAt(0);
      if (isRangeInsideElement(container, liveRange)) {
        return liveRange.cloneRange();
      }
    }
  }

  if (savedRange && isRangeInsideElement(container, savedRange)) {
    return savedRange.cloneRange();
  }

  return null;
}

function applyStylesToSpan(
  span: HTMLElement,
  styles: InlineTextStylePatch
): void {
  if (styles.fontFamily !== undefined) {
    if (styles.fontFamily) {
      span.style.fontFamily = styles.fontFamily;
    } else {
      span.style.removeProperty('font-family');
    }
  }
  if (styles.fontSize !== undefined) {
    if (styles.fontSize) {
      span.style.fontSize = styles.fontSize;
    } else {
      span.style.removeProperty('font-size');
    }
  }
  if (styles.color !== undefined) {
    if (styles.color) {
      span.style.color = styles.color;
    } else {
      span.style.removeProperty('color');
    }
  }
  if (styles.backgroundColor !== undefined) {
    if (styles.backgroundColor) {
      span.style.backgroundColor = styles.backgroundColor;
    } else {
      span.style.removeProperty('background-color');
    }
  }
  if (styles.fontWeight !== undefined) {
    if (styles.fontWeight) {
      span.style.fontWeight = styles.fontWeight;
    } else {
      span.style.removeProperty('font-weight');
    }
  }
  if (styles.fontStyle !== undefined) {
    if (styles.fontStyle) {
      span.style.fontStyle = styles.fontStyle;
    } else {
      span.style.removeProperty('font-style');
    }
  }
  if (styles.textDecoration !== undefined) {
    if (styles.textDecoration) {
      const current = (span.style.textDecoration || '').trim();
      const hasUnderline = current.includes('underline');
      const hasStrike = current.includes('line-through');
      if (styles.textDecoration === 'underline') {
        span.style.textDecoration = hasStrike ? 'underline line-through' : 'underline';
      } else if (styles.textDecoration === 'no-underline') {
        span.style.textDecoration = hasStrike ? 'line-through' : 'none';
      } else if (styles.textDecoration === 'line-through') {
        span.style.textDecoration = hasUnderline ? 'underline line-through' : 'line-through';
      } else if (styles.textDecoration === 'no-line-through') {
        span.style.textDecoration = hasUnderline ? 'underline' : 'none';
      } else {
        span.style.textDecoration = styles.textDecoration;
      }
    } else {
      span.style.removeProperty('text-decoration');
    }
  }
  if (styles.textDecorationStyle !== undefined) {
    if (styles.textDecorationStyle) {
      span.style.textDecorationStyle = styles.textDecorationStyle;
    } else {
      span.style.removeProperty('text-decoration-style');
    }
  }
  if (styles.textTransform !== undefined) {
    if (styles.textTransform) {
      span.style.textTransform = styles.textTransform;
    } else {
      span.style.removeProperty('text-transform');
    }
  }
  if (styles.fontVariant !== undefined) {
    if (styles.fontVariant) {
      span.style.fontVariant = styles.fontVariant;
    } else {
      span.style.removeProperty('font-variant');
    }
  }
  if (styles.hiddenText !== undefined) {
    if (styles.hiddenText) {
      span.setAttribute('data-surat-hidden', 'true');
    } else {
      span.removeAttribute('data-surat-hidden');
    }
  }
  if (styles.verticalAlign !== undefined) {
    if (styles.verticalAlign === 'super' || styles.verticalAlign === 'sub') {
      span.style.verticalAlign = styles.verticalAlign;
      if (!styles.fontSize) {
        span.style.fontSize = '0.72em';
      }
    } else {
      span.style.removeProperty('vertical-align');
      if (!styles.fontSize && span.style.fontSize === '0.72em') {
        span.style.removeProperty('font-size');
      }
    }
  }
}

/**
 * Menerapkan gaya inline (fon / warna / latar teks) SECARA EKSKLUSIF kepada aksara di dalam `range`.
 * Membelah nod teks mula dan akhir dengan tepat supaya aksara luar pilihan TIDAK disentuh sama sekali.
 * Memulihkan sorotan (selection) selepas gaya diterapkan supaya pengguna boleh terus menukar fon & warna.
 */
export function applyInlineStyleToRange(
  container: HTMLElement,
  range: Range,
  styles: InlineTextStylePatch
): Range | null {
  if (!isRangeInsideElement(container, range) || range.collapsed) {
    return null;
  }

  const startContainer = range.startContainer;
  const startOffset = range.startOffset;
  const endContainer = range.endContainer;
  const endOffset = range.endOffset;

  // Kumpul semua nod teks yang bersilang dengan julat SEBELUM sebarang mutasi DOM
  const textSlices: Array<{ node: Text; start: number; end: number }> = [];
  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    null
  );

  let currentNode = walker.nextNode();
  while (currentNode) {
    const textNode = currentNode as Text;
    const len = textNode.nodeValue ? textNode.nodeValue.length : 0;
    if (len > 0) {
      let intersects = false;
      try {
        intersects = range.intersectsNode(textNode);
      } catch {
        intersects = false;
      }

      if (intersects) {
        const localStart = textNode === startContainer ? startOffset : 0;
        const localEnd = textNode === endContainer ? endOffset : len;
        if (localEnd > localStart) {
          textSlices.push({
            node: textNode,
            start: localStart,
            end: localEnd,
          });
        }
      }
    }
    currentNode = walker.nextNode();
  }

  if (textSlices.length === 0) {
    return null;
  }

  let firstTarget: Node | null = null;
  let lastTarget: Node | null = null;

  for (const slice of textSlices) {
    let targetNode = slice.node;
    const sliceLen = slice.end - slice.start;

    if (slice.start > 0) {
      targetNode = targetNode.splitText(slice.start);
    }
    if (sliceLen < targetNode.length) {
      targetNode.splitText(sliceLen);
    }

    const parent = targetNode.parentElement;
    if (
      parent &&
      parent !== container &&
      parent.tagName === 'SPAN' &&
      parent.childNodes.length === 1
    ) {
      applyStylesToSpan(parent, styles);
      if (!firstTarget) firstTarget = targetNode;
      lastTarget = targetNode;
    } else if (targetNode.parentNode) {
      const span = document.createElement('span');
      applyStylesToSpan(span, styles);
      targetNode.parentNode.insertBefore(span, targetNode);
      span.appendChild(targetNode);
      if (!firstTarget) firstTarget = targetNode;
      lastTarget = targetNode;
    }
  }

  if (!firstTarget || !lastTarget) {
    return null;
  }

  const nextRange = document.createRange();
  nextRange.setStart(firstTarget, 0);
  nextRange.setEnd(
    lastTarget,
    lastTarget.nodeType === Node.TEXT_NODE
      ? (lastTarget as Text).length
      : lastTarget.childNodes.length
  );

  try {
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(nextRange);
    }
  } catch {
    // Abaikan jika pelayar mengehadkan pemulihan pilihan
  }

  return nextRange.cloneRange();
}

/**
 * Menyisipkan span gaya pada kedudukan kursor (collapsed caret) supaya HANYA teks baharu
 * yang ditaip selepas ini menerima fon/warna baharu tanpa mengubah teks sedia ada.
 */
export function insertStyledCaretSpan(
  container: HTMLElement,
  caretRange: Range,
  styles: InlineTextStylePatch
): Range | null {
  if (!isRangeInsideElement(container, caretRange)) {
    return null;
  }

  const span = document.createElement('span');
  applyStylesToSpan(span, styles);
  const zwsp = document.createTextNode('\u200B');
  span.appendChild(zwsp);

  const range = caretRange.cloneRange();
  range.collapse(true);
  range.insertNode(span);

  const nextCaret = document.createRange();
  nextCaret.setStart(zwsp, 1);
  nextCaret.collapse(true);

  try {
    container.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(nextCaret);
    }
  } catch {
    // ignore
  }

  return nextCaret.cloneRange();
}

/**
 * Membuang satu sifat gaya inline tertentu daripada HTML sel (digunakan apabila keseluruhan sel
 * diubah fon/warnanya tanpa sorotan teks separa).
 */
export function stripStylePropertyFromRichHtml(
  html: string | undefined,
  prop: 'font-family' | 'color'
): string | undefined {
  if (!html || typeof document === 'undefined') return html;
  const tmp = document.createElement('div');
  tmp.innerHTML = sanitizeRichTextHtml(html);
  const styledEls = tmp.querySelectorAll<HTMLElement>('[style]');
  styledEls.forEach((el) => {
    el.style.removeProperty(prop);
    if (!el.getAttribute('style')?.trim()) {
      el.removeAttribute('style');
    }
  });
  return tmp.innerHTML;
}

export const DEFAULT_INDENT_STEP_PX = 24;
const DEFAULT_MAX_INDENT_PX = 288;
const INDENT_MARKER_ATTR = 'data-pejabat-indent-marker';

const SCOPING_CONTAINER_TAGS = new Set(['TD', 'TH', 'CAPTION']);
const WRAPPER_ONLY_TAGS = new Set([
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
  'COLGROUP',
  'COL',
  'UL',
  'OL',
  'DL',
  'FIGURE',
]);
const LEAF_BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'LI',
  'BLOCKQUOTE',
  'PRE',
  'FIGCAPTION',
  'DT',
  'DD',
]);
const ANY_BLOCK_TAGS = new Set([
  ...LEAF_BLOCK_TAGS,
  ...WRAPPER_ONLY_TAGS,
  ...SCOPING_CONTAINER_TAGS,
  'SECTION',
  'ARTICLE',
  'HEADER',
  'FOOTER',
  'MAIN',
  'ASIDE',
  'NAV',
  'ADDRESS',
  'HR',
]);

export function parseCssLengthToPx(raw: string | null | undefined): number {
  if (!raw) return 0;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'auto' || trimmed === 'none' || trimmed === '0') {
    return 0;
  }
  const match = /^(-?\d+(?:\.\d+)?)\s*(px|pt|in|cm|mm|rem|em)?$/.exec(trimmed);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  if (!Number.isFinite(val) || val <= 0) return 0;
  const unit = match[2] || 'px';
  switch (unit) {
    case 'pt':
      return Math.round(val * (96 / 72));
    case 'in':
      return Math.round(val * 96);
    case 'cm':
      return Math.round(val * (96 / 2.54));
    case 'mm':
      return Math.round(val * (96 / 25.4));
    case 'rem':
    case 'em':
      return Math.round(val * 16);
    default:
      return Math.round(val);
  }
}

function isElementRtl(el: HTMLElement): boolean {
  const dirAttr = el.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
  if (dirAttr === 'rtl') return true;
  if (dirAttr === 'ltr') return false;
  if (typeof window !== 'undefined' && el.isConnected) {
    try {
      return window.getComputedStyle(el).direction === 'rtl';
    } catch {
      return false;
    }
  }
  return false;
}

function getDecorativeBasePadPx(el: HTMLElement, rtl: boolean): number {
  const hasBg = Boolean(
    el.style.backgroundColor &&
      el.style.backgroundColor !== 'transparent' &&
      el.style.backgroundColor !== 'inherit'
  );
  const sideBorder = rtl ? el.style.borderRight : el.style.borderLeft;
  const hasBorder = Boolean(
    sideBorder && sideBorder !== 'none' && !sideBorder.startsWith('0')
  );
  return hasBg || hasBorder ? 8 : 0;
}

export function getElementIndentPx(el: HTMLElement | null): number {
  if (!el) return 0;
  const rtl = isElementRtl(el);
  const marginPx = parseCssLengthToPx(rtl ? el.style.marginRight : el.style.marginLeft);
  const rawPadPx = parseCssLengthToPx(rtl ? el.style.paddingRight : el.style.paddingLeft);
  const basePad = getDecorativeBasePadPx(el, rtl);
  const effectivePad = el.tagName === 'LI' ? 0 : Math.max(0, rawPadPx - basePad);
  return Math.max(0, marginPx + effectivePad);
}

function isIndentMarker(node: Node | null): boolean {
  return (
    node !== null &&
    node.nodeType === Node.ELEMENT_NODE &&
    (node as HTMLElement).hasAttribute(INDENT_MARKER_ATTR)
  );
}

function createIndentMarker(kind: 'start' | 'end' | 'caret'): HTMLSpanElement {
  const span = document.createElement('span');
  span.setAttribute(INDENT_MARKER_ATTR, kind);
  span.setAttribute('aria-hidden', 'true');
  span.style.display = 'inline';
  span.style.width = '0';
  span.style.height = '0';
  span.style.overflow = 'hidden';
  return span;
}

function insertMarkerAt(node: Node, offset: number, marker: HTMLElement): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const textNode = node as Text;
    const clamped = Math.max(0, Math.min(textNode.length, offset));
    const after = textNode.splitText(clamped);
    after.parentNode?.insertBefore(marker, after);
    return;
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as HTMLElement;
    const clamped = Math.max(0, Math.min(el.childNodes.length, offset));
    const refChild = el.childNodes[clamped] || null;
    el.insertBefore(marker, refChild);
  }
}

function nodeHasVisibleContent(node: Node): boolean {
  if (isIndentMarker(node)) return false;
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.nodeValue || '').replace(/\u200B/g, '');
    return text.length > 0;
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (
      tag === 'IMG' ||
      tag === 'SVG' ||
      tag === 'HR' ||
      tag === 'INPUT' ||
      tag === 'VIDEO' ||
      tag === 'AUDIO' ||
      tag === 'CANVAS' ||
      tag === 'IFRAME'
    ) {
      return true;
    }
    if (tag === 'BR') return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      if (nodeHasVisibleContent(el.childNodes[i])) return true;
    }
  }
  return false;
}

function hasAnyBlockDescendant(el: HTMLElement): boolean {
  const children = el.children;
  for (let i = 0; i < children.length; i++) {
    const child = children[i] as HTMLElement;
    if (isIndentMarker(child)) continue;
    if (ANY_BLOCK_TAGS.has(child.tagName)) return true;
    if (hasAnyBlockDescendant(child)) return true;
  }
  return false;
}

function isWhitespacePreActive(el: HTMLElement): boolean {
  if (typeof window === 'undefined' || !el.isConnected) return false;
  try {
    const ws = window.getComputedStyle(el).whiteSpace || '';
    return ws === 'pre' || ws === 'pre-wrap' || ws === 'break-spaces';
  } catch {
    return false;
  }
}

function convertNewlinesToBrInNode(root: Node): void {
  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let cur = walker.nextNode();
  while (cur) {
    const tn = cur as Text;
    if (tn.nodeValue && tn.nodeValue.includes('\n')) {
      textNodes.push(tn);
    }
    cur = walker.nextNode();
  }
  for (const tn of textNodes) {
    const parent = tn.parentNode;
    if (!parent) continue;
    const parts = (tn.nodeValue || '').replace(/\r\n/g, '\n').split('\n');
    const frag = document.createDocumentFragment();
    parts.forEach((part, idx) => {
      if (part.length > 0) {
        frag.appendChild(document.createTextNode(part));
      }
      if (idx < parts.length - 1) {
        frag.appendChild(document.createElement('br'));
      }
    });
    parent.replaceChild(frag, tn);
  }
}

/**
 * Splits a list of inline nodes into separate line arrays at every `<br>` boundary,
 * including `<br>` nested inside inline formatting elements (`<span>`, `<strong>`, etc.).
 */
function splitInlineNodesAtBr(nodes: Node[]): Node[][] {
  const lines: Node[][] = [[]];

  const appendSplit = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (el.tagName === 'BR') {
        lines.push([]);
        return;
      }
      if (!isIndentMarker(el) && el.querySelector('br')) {
        const innerLines = splitInlineNodesAtBr(Array.from(el.childNodes));
        innerLines.forEach((segment, idx) => {
          if (idx > 0) {
            lines.push([]);
          }
          if (segment.length > 0) {
            const clone = el.cloneNode(false) as HTMLElement;
            clone.removeAttribute('id');
            segment.forEach((ch) => clone.appendChild(ch));
            lines[lines.length - 1].push(clone);
          }
        });
        return;
      }
    }
    lines[lines.length - 1].push(node);
  };

  for (const n of nodes) {
    appendSplit(n);
  }

  // Drop trailing empty line caused solely by a browser sentinel `<br>` when no marker sits inside it
  while (lines.length > 1) {
    const last = lines[lines.length - 1];
    const hasMarker = last.some(
      (n) =>
        isIndentMarker(n) ||
        (n.nodeType === Node.ELEMENT_NODE &&
          Boolean((n as HTMLElement).querySelector(`[${INDENT_MARKER_ATTR}]`)))
    );
    const hasContent = last.some((n) => nodeHasVisibleContent(n));
    if (!hasMarker && !hasContent) {
      lines.pop();
    } else {
      break;
    }
  }

  return lines;
}

function hasRealInternalLineBreak(el: HTMLElement): boolean {
  const brs = el.querySelectorAll('br');
  if (brs.length === 0) return false;
  if (brs.length > 1) return true;
  const br = brs[0];
  // Check whether anything meaningful (visible content or a selection marker) sits after this single <br>
  const walker = document.createTreeWalker(
    el,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    null
  );
  let cur = walker.nextNode();
  let seenBr = false;
  let contentBefore = false;
  let contentOrMarkerAfter = false;
  while (cur) {
    if (cur === br) {
      seenBr = true;
      cur = walker.nextNode();
      continue;
    }
    if (!seenBr) {
      if (
        (cur.nodeType === Node.TEXT_NODE &&
          ((cur.nodeValue || '').replace(/\u200B/g, '').length > 0)) ||
        (cur.nodeType === Node.ELEMENT_NODE &&
          ['IMG', 'SVG', 'INPUT', 'CANVAS', 'VIDEO'].includes(
            (cur as HTMLElement).tagName
          ))
      ) {
        contentBefore = true;
      }
    } else {
      if (isIndentMarker(cur)) {
        if (contentBefore) contentOrMarkerAfter = true;
      } else if (
        cur.nodeType === Node.TEXT_NODE &&
        (cur.nodeValue || '').replace(/\u200B/g, '').length > 0
      ) {
        contentOrMarkerAfter = true;
      } else if (
        cur.nodeType === Node.ELEMENT_NODE &&
        ['IMG', 'SVG', 'INPUT', 'CANVAS', 'VIDEO'].includes(
          (cur as HTMLElement).tagName
        )
      ) {
        contentOrMarkerAfter = true;
      }
    }
    cur = walker.nextNode();
  }
  return contentOrMarkerAfter;
}

function getNearestBlockOrScope(
  node: Node,
  root: HTMLElement
): HTMLElement {
  let cur: Node | null =
    node.nodeType === Node.ELEMENT_NODE ? node : node.parentNode;
  while (cur && cur !== root) {
    if (cur.nodeType === Node.ELEMENT_NODE) {
      const el = cur as HTMLElement;
      if (
        LEAF_BLOCK_TAGS.has(el.tagName) ||
        SCOPING_CONTAINER_TAGS.has(el.tagName) ||
        ANY_BLOCK_TAGS.has(el.tagName)
      ) {
        return el;
      }
    }
    cur = cur.parentNode;
  }
  return root;
}

function getScopingWidthContainer(el: HTMLElement, root: HTMLElement): HTMLElement {
  let cur: HTMLElement | null = el.parentElement;
  while (cur && cur !== root) {
    if (SCOPING_CONTAINER_TAGS.has(cur.tagName)) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return root;
}

function wrapContiguousInlineRunContainingMarker(
  parent: HTMLElement,
  marker: HTMLElement,
  wrapTag: 'p' | 'div'
): void {
  // Find direct child of `parent` that contains `marker`
  let directChild: Node | null = marker;
  while (directChild && directChild.parentNode !== parent) {
    directChild = directChild.parentNode;
  }
  if (!directChild) return;
  if (
    directChild.nodeType === Node.ELEMENT_NODE &&
    ANY_BLOCK_TAGS.has((directChild as HTMLElement).tagName)
  ) {
    return;
  }

  const isInlineSibling = (n: Node) =>
    !(
      n.nodeType === Node.ELEMENT_NODE &&
      ANY_BLOCK_TAGS.has((n as HTMLElement).tagName)
    );

  // Expand to the full contiguous run of inline siblings around `directChild`
  let firstInline: Node = directChild;
  while (firstInline.previousSibling && isInlineSibling(firstInline.previousSibling)) {
    firstInline = firstInline.previousSibling;
  }
  const runNodes: Node[] = [];
  let cursor: Node | null = firstInline;
  while (cursor && isInlineSibling(cursor)) {
    runNodes.push(cursor);
    cursor = cursor.nextSibling;
  }
  const insertAnchor = cursor; // first block sibling after run, or null

  if (isWhitespacePreActive(parent)) {
    runNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE && (n.nodeValue || '').includes('\n')) {
        const parts = (n.nodeValue || '').replace(/\r\n/g, '\n').split('\n');
        const frag = document.createDocumentFragment();
        parts.forEach((p, idx) => {
          if (p.length > 0) frag.appendChild(document.createTextNode(p));
          if (idx < parts.length - 1) frag.appendChild(document.createElement('br'));
        });
        parent.replaceChild(frag, n);
      } else if (n.nodeType === Node.ELEMENT_NODE && !isIndentMarker(n)) {
        convertNewlinesToBrInNode(n);
      }
    });
    // Re-collect updated contiguous inline run before `insertAnchor`
    runNodes.length = 0;
    let c: Node | null = insertAnchor
      ? insertAnchor.previousSibling
      : parent.lastChild;
    while (c && isInlineSibling(c)) {
      runNodes.unshift(c);
      c = c.previousSibling;
    }
  }

  const lineGroups = splitInlineNodesAtBr(runNodes);
  // Use `div` when splitting multiple `<br>` lines so tight line spacing is preserved
  const tagToUse: 'p' | 'div' =
    lineGroups.length > 1 || parent.tagName === 'LI' || SCOPING_CONTAINER_TAGS.has(parent.tagName)
      ? 'div'
      : wrapTag;

  const frag = document.createDocumentFragment();
  for (const grp of lineGroups) {
    const block = document.createElement(tagToUse);
    let hasVisible = false;
    for (const node of grp) {
      if (nodeHasVisibleContent(node)) hasVisible = true;
      block.appendChild(node);
    }
    if (!hasVisible) {
      block.appendChild(document.createElement('br'));
    }
    frag.appendChild(block);
  }
  parent.insertBefore(frag, insertAnchor);
}

function splitLeafBlockWithBr(block: HTMLElement): void {
  if (isWhitespacePreActive(block)) {
    convertNewlinesToBrInNode(block);
  }
  if (!hasRealInternalLineBreak(block)) return;

  const parent = block.parentNode;
  if (!parent) return;

  const lineGroups = splitInlineNodesAtBr(Array.from(block.childNodes));
  if (lineGroups.length <= 1) return;

  // For `<li>`, split into child `<div>` lines INSIDE the `<li>` so we don't spawn extra bullet markers
  if (block.tagName === 'LI') {
    const frag = document.createDocumentFragment();
    for (const grp of lineGroups) {
      const lineDiv = document.createElement('div');
      let hasVisible = false;
      for (const node of grp) {
        if (nodeHasVisibleContent(node)) hasVisible = true;
        lineDiv.appendChild(node);
      }
      if (!hasVisible) lineDiv.appendChild(document.createElement('br'));
      frag.appendChild(lineDiv);
    }
    block.innerHTML = '';
    block.appendChild(frag);
    return;
  }

  const originalMarginBottom = block.style.marginBottom;
  const frag = document.createDocumentFragment();
  lineGroups.forEach((grp, idx) => {
    const clone = block.cloneNode(false) as HTMLElement;
    clone.removeAttribute('id');
    if (idx < lineGroups.length - 1 && block.tagName === 'P') {
      clone.style.marginBottom = '0px';
    } else if (originalMarginBottom) {
      clone.style.marginBottom = originalMarginBottom;
    }
    let hasVisible = false;
    for (const node of grp) {
      if (nodeHasVisibleContent(node)) hasVisible = true;
      clone.appendChild(node);
    }
    if (!hasVisible) {
      clone.appendChild(document.createElement('br'));
    }
    frag.appendChild(clone);
  });
  parent.replaceChild(frag, block);
}

function hasVisibleContentBeforeMarker(
  block: HTMLElement,
  marker: HTMLElement
): boolean {
  const walker = document.createTreeWalker(
    block,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
    null
  );
  let cur = walker.nextNode();
  while (cur) {
    if (cur === marker) return false;
    if (cur.nodeType === Node.TEXT_NODE) {
      const val = (cur.nodeValue || '').replace(/\u200B/g, '');
      if (val.length > 0) return true;
    } else if (cur.nodeType === Node.ELEMENT_NODE) {
      const tag = (cur as HTMLElement).tagName;
      if (
        tag === 'IMG' ||
        tag === 'SVG' ||
        tag === 'INPUT' ||
        tag === 'VIDEO' ||
        tag === 'CANVAS' ||
        tag === 'HR'
      ) {
        return true;
      }
    }
    cur = walker.nextNode();
  }
  return false;
}

function isNodeBetweenMarkers(
  node: Node,
  startMarker: HTMLElement,
  endMarker: HTMLElement
): boolean {
  const afterStart = Boolean(
    startMarker.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING
  );
  const beforeEnd = Boolean(
    node.compareDocumentPosition(endMarker) & Node.DOCUMENT_POSITION_FOLLOWING
  );
  return afterStart && beforeEnd;
}

function restoreRangeFromMarkers(
  startMarker: HTMLElement,
  endMarker: HTMLElement | null,
  container: HTMLElement
): Range | null {
  let endPoint: { node: Node; offset: number } | null = null;
  let startPoint: { node: Node; offset: number } | null = null;

  const resolvePointAndRemove = (
    marker: HTMLElement,
    adjustOther?: { node: Node; offset: number } | null
  ): { node: Node; offset: number; adjustedOther?: { node: Node; offset: number } | null } | null => {
    const parent = marker.parentNode;
    if (!parent) return null;
    const prev = marker.previousSibling;
    const next = marker.nextSibling;
    const markerIdx = Array.prototype.indexOf.call(parent.childNodes, marker);
    let updatedOther = adjustOther ?? null;

    if (prev && prev.nodeType === Node.TEXT_NODE && next && next.nodeType === Node.TEXT_NODE) {
      const prevText = prev as Text;
      const nextText = next as Text;
      const offset = prevText.length;
      prevText.appendData(nextText.nodeValue || '');
      parent.removeChild(nextText);
      parent.removeChild(marker);
      if (updatedOther) {
        if (updatedOther.node === nextText) {
          updatedOther = { node: prevText, offset: offset + updatedOther.offset };
        } else if (updatedOther.node === parent && updatedOther.offset > markerIdx) {
          const removedCount = updatedOther.offset > markerIdx + 1 ? 2 : 1;
          updatedOther = {
            node: parent,
            offset: Math.max(0, updatedOther.offset - removedCount),
          };
        }
      }
      return { node: prevText, offset, adjustedOther: updatedOther };
    }
    if (prev && prev.nodeType === Node.TEXT_NODE) {
      const prevText = prev as Text;
      const offset = prevText.length;
      parent.removeChild(marker);
      if (updatedOther && updatedOther.node === parent && updatedOther.offset > markerIdx) {
        updatedOther = { node: parent, offset: updatedOther.offset - 1 };
      }
      return { node: prevText, offset, adjustedOther: updatedOther };
    }
    if (next && next.nodeType === Node.TEXT_NODE) {
      const nextText = next as Text;
      parent.removeChild(marker);
      if (updatedOther && updatedOther.node === parent && updatedOther.offset > markerIdx) {
        updatedOther = { node: parent, offset: updatedOther.offset - 1 };
      }
      return { node: nextText, offset: 0, adjustedOther: updatedOther };
    }
    parent.removeChild(marker);
    if (updatedOther && updatedOther.node === parent && updatedOther.offset > markerIdx) {
      updatedOther = { node: parent, offset: updatedOther.offset - 1 };
    }
    return {
      node: parent,
      offset: Math.max(0, Math.min(markerIdx, parent.childNodes.length)),
      adjustedOther: updatedOther,
    };
  };

  if (endMarker && endMarker.isConnected) {
    // Handle case where startMarker and endMarker are adjacent inside a split text node
    const shareAdjacentText =
      startMarker.nextSibling === endMarker &&
      startMarker.previousSibling?.nodeType === Node.TEXT_NODE &&
      endMarker.nextSibling?.nodeType === Node.TEXT_NODE;
    if (shareAdjacentText) {
      const prevText = startMarker.previousSibling as Text;
      const nextText = endMarker.nextSibling as Text;
      const off = prevText.length;
      prevText.appendData(nextText.nodeValue || '');
      startMarker.parentNode?.removeChild(nextText);
      startMarker.parentNode?.removeChild(endMarker);
      startMarker.parentNode?.removeChild(startMarker);
      startPoint = { node: prevText, offset: off };
      endPoint = { node: prevText, offset: off };
    } else {
      const endRes = resolvePointAndRemove(endMarker);
      endPoint = endRes ? { node: endRes.node, offset: endRes.offset } : null;
      if (startMarker.isConnected) {
        const startRes = resolvePointAndRemove(startMarker, endPoint);
        startPoint = startRes
          ? { node: startRes.node, offset: startRes.offset }
          : endPoint;
        if (startRes && startRes.adjustedOther !== undefined) {
          endPoint = startRes.adjustedOther;
        }
      } else {
        startPoint = endPoint;
      }
    }
  } else if (startMarker.isConnected) {
    const startRes = resolvePointAndRemove(startMarker);
    startPoint = startRes ? { node: startRes.node, offset: startRes.offset } : null;
  }

  // Fallback cleanup of any stray markers
  container
    .querySelectorAll(`[${INDENT_MARKER_ATTR}]`)
    .forEach((m) => m.parentNode?.removeChild(m));

  if (!startPoint) return null;

  try {
    const nextRange = document.createRange();
    nextRange.setStart(startPoint.node, startPoint.offset);
    if (endPoint) {
      nextRange.setEnd(endPoint.node, endPoint.offset);
    } else {
      nextRange.collapse(true);
    }
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(nextRange);
    }
    return nextRange.cloneRange();
  } catch {
    return null;
  }
}

function computeDynamicMaxIndentPx(
  block: HTMLElement,
  root: HTMLElement,
  stepPx: number,
  maxIndentPx: number
): number {
  const scopeEl = getScopingWidthContainer(block, root);
  const scopeW = scopeEl.clientWidth || 0;
  if (scopeW <= 0) return maxIndentPx;
  const minReserve = Math.min(120, Math.max(48, scopeW * 0.35));
  const avail = Math.max(stepPx, scopeW - minReserve);
  const snapped = Math.floor(avail / stepPx) * stepPx;
  return Math.max(stepPx, Math.min(maxIndentPx, snapped || stepPx));
}

function mutateBlockIndent(
  block: HTMLElement,
  deltaPx: number,
  maxIndentPx: number,
  absolutePx?: number
): { changed: boolean; nextPx: number } {
  const rtl = isElementRtl(block);
  const marginProp = rtl ? 'marginRight' : 'marginLeft';
  const marginCss = rtl ? 'margin-right' : 'margin-left';
  const padProp = rtl ? 'paddingRight' : 'paddingLeft';
  const padCss = rtl ? 'padding-right' : 'padding-left';

  const curMargin = parseCssLengthToPx(block.style[marginProp]);
  const curPad = parseCssLengthToPx(block.style[padProp]);
  const basePad = getDecorativeBasePadPx(block, rtl);
  const isLi = block.tagName === 'LI';
  const isExplicitFullWidth = block.style.width.trim() === '100%';
  const usePaddingMode =
    isExplicitFullWidth || (!isLi && curMargin === 0 && curPad > basePad);

  if (absolutePx !== undefined) {
    const target = Math.max(0, Math.min(maxIndentPx, Math.round(absolutePx)));
    const before = getElementIndentPx(block);
    if (usePaddingMode) {
      const nextPad = target + basePad;
      if (isExplicitFullWidth) block.style.boxSizing = 'border-box';
      if (nextPad > 0) block.style[padProp] = `${nextPad}px`;
      else block.style.removeProperty(padCss);
      block.style.removeProperty(marginCss);
    } else {
      if (target > 0) block.style[marginProp] = `${target}px`;
      else block.style.removeProperty(marginCss);
    }
    if (!block.getAttribute('style')?.trim()) block.removeAttribute('style');
    return { changed: target !== before, nextPx: target };
  }

  const prevTotal = getElementIndentPx(block);

  if (usePaddingMode) {
    const effectivePad = Math.max(0, curPad - basePad);
    const nextEffective = Math.max(
      0,
      Math.min(maxIndentPx, effectivePad + deltaPx)
    );
    const nextPad = nextEffective + basePad;
    if (isExplicitFullWidth) block.style.boxSizing = 'border-box';
    if (nextPad > 0) {
      block.style[padProp] = `${nextPad}px`;
    } else {
      block.style.removeProperty(padCss);
    }
    if (!block.getAttribute('style')?.trim()) block.removeAttribute('style');
    return {
      changed: nextEffective !== effectivePad,
      nextPx: nextEffective,
    };
  }

  if (deltaPx >= 0) {
    const allowedAdd = Math.max(0, maxIndentPx - prevTotal);
    const add = Math.min(deltaPx, allowedAdd);
    const nextMargin = curMargin + add;
    if (nextMargin > 0) {
      block.style[marginProp] = `${nextMargin}px`;
    } else {
      block.style.removeProperty(marginCss);
    }
    if (!block.getAttribute('style')?.trim()) block.removeAttribute('style');
    const nextTotal = getElementIndentPx(block);
    return { changed: nextTotal !== prevTotal, nextPx: nextTotal };
  }

  // Decreasing indent: reduce margin first, then any inherited inline padding-left (e.g. DOCX import)
  let remaining = Math.abs(deltaPx);
  let nextMargin = curMargin;
  if (nextMargin > 0) {
    const take = Math.min(nextMargin, remaining);
    nextMargin -= take;
    remaining -= take;
  }
  if (nextMargin > 0) {
    block.style[marginProp] = `${nextMargin}px`;
  } else {
    block.style.removeProperty(marginCss);
  }

  if (remaining > 0 && !isLi && curPad > basePad) {
    const reducible = curPad - basePad;
    const take = Math.min(reducible, remaining);
    const nextPad = curPad - take;
    if (nextPad > 0) {
      block.style[padProp] = `${nextPad}px`;
    } else {
      block.style.removeProperty(padCss);
    }
  }

  if (!block.getAttribute('style')?.trim()) block.removeAttribute('style');
  const nextTotal = getElementIndentPx(block);
  return { changed: nextTotal !== prevTotal, nextPx: nextTotal };
}

export interface ApplyBlockIndentOptions {
  stepPx?: number;
  maxIndentPx?: number;
  defaultBlockTag?: 'p' | 'div';
  absoluteIndentPx?: number;
}

export interface ApplyBlockIndentResult {
  applied: boolean;
  range: Range | null;
  activeIndentPx: number;
}

/**
 * Membaca nilai inden (px) bagi blok/perenggan aktif pada kedudukan kursor/pilihan semasa.
 */
export function getActiveBlockIndentPx(
  container: HTMLElement | null,
  range: Range | null
): number {
  if (!container || !range || !isRangeInsideElement(container, range)) {
    return 0;
  }
  let cur: Node | null =
    range.startContainer.nodeType === Node.ELEMENT_NODE
      ? range.startContainer
      : range.startContainer.parentNode;
  while (cur && cur !== container) {
    if (cur.nodeType === Node.ELEMENT_NODE) {
      const el = cur as HTMLElement;
      if (LEAF_BLOCK_TAGS.has(el.tagName)) {
        return getElementIndentPx(el);
      }
      if (SCOPING_CONTAINER_TAGS.has(el.tagName)) {
        return 0;
      }
    }
    cur = cur.parentNode;
  }
  return 0;
}

/**
 * Menerapkan Increase / Decrease Indent secara eksklusif pada perenggan, baris, atau blok
 * yang sedang dipilih (`range`) atau pada kedudukan kursor (`caret`) semasa — seperti pemproses kata standard.
 *
 * - TIDAK pernah mengubah `margin-left` / `padding-left` pada `container` luar / helaian A4.
 * - Menyokong pilihan berbilang baris & berbilang blok serentak secara sekata.
 * - Mengasingkan baris yang dipisahkan oleh `<br>` atau `\n` supaya baris lain tidak ikut bergerak.
 * - Mengekalkan pilihan/kursor (`Selection`) tepat selepas perubahan.
 */
export function applyBlockIndentToSelection(
  container: HTMLElement | null,
  range: Range | null,
  deltaPx: number,
  options: ApplyBlockIndentOptions = {}
): ApplyBlockIndentResult {
  if (!container || !range || !isRangeInsideElement(container, range)) {
    return { applied: false, range: null, activeIndentPx: 0 };
  }

  const stepPx = Math.max(4, options.stepPx ?? DEFAULT_INDENT_STEP_PX);
  const maxIndentPx = Math.max(stepPx, options.maxIndentPx ?? DEFAULT_MAX_INDENT_PX);
  const defaultBlockTag = options.defaultBlockTag ?? 'p';
  const absolutePx = options.absoluteIndentPx;

  if (absolutePx === undefined && deltaPx === 0) {
    return {
      applied: false,
      range: range.cloneRange(),
      activeIndentPx: getActiveBlockIndentPx(container, range),
    };
  }

  // Handle completely empty editor container cleanly
  const isContainerEmpty =
    !nodeHasVisibleContent(container) &&
    container.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, li, blockquote, table').length === 0;
  if (isContainerEmpty) {
    const initialPx =
      absolutePx !== undefined
        ? Math.max(0, Math.min(maxIndentPx, Math.round(absolutePx)))
        : Math.max(0, Math.min(maxIndentPx, deltaPx));
    if (initialPx <= 0) {
      return { applied: false, range: range.cloneRange(), activeIndentPx: 0 };
    }
    const block = document.createElement(defaultBlockTag);
    const rtl = isElementRtl(container);
    block.style[rtl ? 'marginRight' : 'marginLeft'] = `${initialPx}px`;
    block.appendChild(document.createElement('br'));
    container.innerHTML = '';
    container.appendChild(block);
    const caretRange = document.createRange();
    caretRange.setStart(block, 0);
    caretRange.collapse(true);
    try {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(caretRange);
      }
    } catch {
      // ignore
    }
    return {
      applied: true,
      range: caretRange.cloneRange(),
      activeIndentPx: initialPx,
    };
  }

  const isCollapsed = range.collapsed;
  const startMarker = createIndentMarker(isCollapsed ? 'caret' : 'start');
  const endMarker = isCollapsed ? null : createIndentMarker('end');

  let applied = false;
  let activeIndentPx = 0;
  let restoredRange: Range | null = null;

  try {
    // Insert end marker first so start offsets stay valid when sharing a container
    if (endMarker) {
      insertMarkerAt(range.endContainer, range.endOffset, endMarker);
    }
    insertMarkerAt(range.startContainer, range.startOffset, startMarker);

    // Normalize bare inline runs & `<br>`/`\n`-separated lines around the selection endpoints
    const markers = endMarker ? [startMarker, endMarker] : [startMarker];
    for (const m of markers) {
      const host = getNearestBlockOrScope(m, container);
      if (
        host === container ||
        SCOPING_CONTAINER_TAGS.has(host.tagName) ||
        WRAPPER_ONLY_TAGS.has(host.tagName) ||
        !LEAF_BLOCK_TAGS.has(host.tagName) ||
        hasAnyBlockDescendant(host)
      ) {
        wrapContiguousInlineRunContainingMarker(host, m, defaultBlockTag);
      } else {
        splitLeafBlockWithBr(host);
      }
    }

    // For multi-block selection, also split any intermediate blocks that contain `<br>`/`\n`
    if (endMarker) {
      const betweenCandidates = Array.from(
        container.querySelectorAll<HTMLElement>(
          'p, div, h1, h2, h3, h4, h5, h6, li, blockquote, pre, figcaption, dt, dd'
        )
      );
      for (const el of betweenCandidates) {
        if (!el.isConnected || el === container) continue;
        if (hasAnyBlockDescendant(el)) continue;
        if (isNodeBetweenMarkers(el, startMarker, endMarker)) {
          splitLeafBlockWithBr(el);
        }
      }
    }

    // Collect target leaf blocks intersecting selection (NEVER container, NEVER table/tr/td/ul/ol)
    const targetBlocks: HTMLElement[] = [];

    if (!endMarker) {
      const blk = getNearestBlockOrScope(startMarker, container);
      if (blk !== container && LEAF_BLOCK_TAGS.has(blk.tagName)) {
        targetBlocks.push(blk);
      }
    } else {
      const startBlk = getNearestBlockOrScope(startMarker, container);
      const endBlk = getNearestBlockOrScope(endMarker, container);
      const excludeEndBlk =
        endBlk !== startBlk &&
        endBlk !== container &&
        LEAF_BLOCK_TAGS.has(endBlk.tagName) &&
        !hasVisibleContentBeforeMarker(endBlk, endMarker);

      const allBlocks = Array.from(
        container.querySelectorAll<HTMLElement>(
          'p, div, h1, h2, h3, h4, h5, h6, li, blockquote, pre, figcaption, dt, dd'
        )
      );

      for (const el of allBlocks) {
        if (el === container) continue;
        if (hasAnyBlockDescendant(el)) continue;
        const containsStart = el.contains(startMarker);
        const containsEnd = el.contains(endMarker);
        if (containsEnd && !containsStart && excludeEndBlk) {
          continue;
        }
        if (
          containsStart ||
          containsEnd ||
          isNodeBetweenMarkers(el, startMarker, endMarker)
        ) {
          targetBlocks.push(el);
        }
      }

      // Deduplicate strict leaf blocks (avoid ever indenting both parent & descendant)
      if (targetBlocks.length > 1) {
        for (let i = targetBlocks.length - 1; i >= 0; i--) {
          const candidate = targetBlocks[i];
          if (targetBlocks.some((other) => other !== candidate && candidate.contains(other))) {
            targetBlocks.splice(i, 1);
          }
        }
      }

      // Fallback if selection ended cleanly inside startBlk when excludeEndBlk skipped endBlk
      if (
        targetBlocks.length === 0 &&
        startBlk !== container &&
        LEAF_BLOCK_TAGS.has(startBlk.tagName)
      ) {
        targetBlocks.push(startBlk);
      }
    }

    for (let i = 0; i < targetBlocks.length; i++) {
      const blk = targetBlocks[i];
      if (blk === container || !container.contains(blk)) continue;
      const dynMax = computeDynamicMaxIndentPx(blk, container, stepPx, maxIndentPx);
      const res = mutateBlockIndent(blk, deltaPx, dynMax, absolutePx);
      if (res.changed) applied = true;
      if (i === 0) activeIndentPx = res.nextPx;
    }

    if (targetBlocks.length > 0 && !applied) {
      activeIndentPx = getElementIndentPx(targetBlocks[0]);
    }
  } finally {
    restoredRange = restoreRangeFromMarkers(startMarker, endMarker, container);
  }

  return { applied, range: restoredRange, activeIndentPx };
}

/**
 * Mengekstrak senarai nilai inden (px) per baris daripada HTML teks kaya
 * (digunakan oleh eksport kanvas/SVG Lukis supaya setiap baris kekal tepat).
 */
export function extractLineIndentsFromRichHtml(html?: string): number[] {
  if (!html || typeof document === 'undefined') return [];
  const tmp = document.createElement('div');
  tmp.innerHTML = sanitizeRichTextHtml(html);
  const indents: number[] = [];

  const pushLinesForLeaf = (el: HTMLElement, inheritedIndent: number) => {
    const ownIndent = inheritedIndent + getElementIndentPx(el);
    const clone = el.cloneNode(true) as HTMLElement;
    const brCount = clone.querySelectorAll('br').length;
    const text = (clone.textContent || '').replace(/\u200B/g, '');
    const newlineCount = (text.match(/\n/g) || []).length;
    const isEmptyWithBr = text.length === 0 && brCount > 0;
    const count = isEmptyWithBr ? 1 : Math.max(1, newlineCount + 1 + (brCount > 0 && text.length > 0 ? brCount : 0));
    for (let i = 0; i < count; i++) {
      indents.push(ownIndent);
    }
  };

  const walk = (parent: HTMLElement, inheritedIndent: number) => {
    const children = Array.from(parent.childNodes);
    if (children.length === 0) return;
    let inlineBuf = '';
    const flushInline = () => {
      if (!inlineBuf) return;
      const lines = inlineBuf.replace(/\r\n/g, '\n').split('\n');
      for (let i = 0; i < lines.length; i++) {
        indents.push(inheritedIndent);
      }
      inlineBuf = '';
    };
    for (const ch of children) {
      if (ch.nodeType === Node.TEXT_NODE) {
        inlineBuf += (ch.nodeValue || '').replace(/\u200B/g, '');
      } else if (ch.nodeType === Node.ELEMENT_NODE) {
        const el = ch as HTMLElement;
        if (el.tagName === 'BR') {
          inlineBuf += '\n';
        } else if (LEAF_BLOCK_TAGS.has(el.tagName) && !hasAnyBlockDescendant(el)) {
          flushInline();
          pushLinesForLeaf(el, inheritedIndent);
        } else if (ANY_BLOCK_TAGS.has(el.tagName)) {
          flushInline();
          walk(el, inheritedIndent + getElementIndentPx(el));
        } else {
          inlineBuf += (el.textContent || '').replace(/\u200B/g, '');
        }
      }
    }
    flushInline();
  };

  walk(tmp, 0);
  return indents;
}

