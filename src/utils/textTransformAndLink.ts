export type ChangeCaseMode = 'sentence' | 'lower' | 'upper' | 'capitalize' | 'toggle';

export const CHANGE_CASE_OPTIONS: Array<{
  mode: ChangeCaseMode;
  badge: string;
  label: string;
}> = [
  { mode: 'sentence', badge: 'Aaa', label: 'Sentence case' },
  { mode: 'lower', badge: 'aaa', label: 'lowercase' },
  { mode: 'upper', badge: 'AAA', label: 'UPPERCASE' },
  { mode: 'capitalize', badge: 'Aa', label: 'Capitalize Each Word' },
  { mode: 'toggle', badge: 'aAA', label: 'tOGGLE cASE' },
];

export function applyChangeCaseToText(input: string, mode: ChangeCaseMode): string {
  if (!input) return input;
  switch (mode) {
    case 'lower':
      return input.toLowerCase();
    case 'upper':
      return input.toUpperCase();
    case 'capitalize':
      return input
        .toLowerCase()
        .replace(/(^|[\s\n\r\t\-/(["'“‘])([a-zA-Z\u00C0-\u024F])/g, (_m, sep: string, ch: string) => {
          return sep + ch.toUpperCase();
        });
    case 'toggle': {
      let out = '';
      for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        const lower = ch.toLowerCase();
        const upper = ch.toUpperCase();
        if (ch === lower && ch !== upper) {
          out += upper;
        } else if (ch === upper && ch !== lower) {
          out += lower;
        } else {
          out += ch;
        }
      }
      return out;
    }
    case 'sentence':
    default: {
      const lowered = input.toLowerCase();
      return lowered.replace(
        /(^\s*|[.!?]\s+|\n\s*)([a-zA-Z\u00C0-\u024F])/g,
        (_m, prefix: string, ch: string) => prefix + ch.toUpperCase()
      );
    }
  }
}

/**
 * Applies Change Case strictly to the selected/highlighted characters inside a contentEditable DOM Range,
 * leaving unselected text untouched while preserving inline formatting tags.
 */
export function applyChangeCaseToDomRange(
  savedRange: Range | null,
  mode: ChangeCaseMode
): { applied: boolean; rootEl: HTMLElement | null } {
  if (typeof window === 'undefined') return { applied: false, rootEl: null };
  const sel = window.getSelection();
  let range: Range | null = null;

  if (sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed) {
    range = sel.getRangeAt(0).cloneRange();
  } else if (savedRange && !savedRange.collapsed) {
    range = savedRange.cloneRange();
  }

  if (!range || range.collapsed) {
    return { applied: false, rootEl: null };
  }

  const common = range.commonAncestorContainer;
  const hostEl =
    common.nodeType === Node.ELEMENT_NODE
      ? (common as HTMLElement)
      : common.parentElement;
  const editableRoot = hostEl?.closest('[contenteditable="true"]') as HTMLElement | null;

  if (!editableRoot) {
    return { applied: false, rootEl: null };
  }

  const startContainer = range.startContainer;
  const startOffset = range.startOffset;
  const endContainer = range.endContainer;
  const endOffset = range.endOffset;

  // Fast path: selection inside a single text node
  if (startContainer === endContainer && startContainer.nodeType === Node.TEXT_NODE) {
    const textNode = startContainer as Text;
    const raw = textNode.data;
    const before = raw.slice(0, startOffset);
    const selected = raw.slice(startOffset, endOffset);
    const after = raw.slice(endOffset);
    const transformed = applyChangeCaseToText(selected, mode);
    textNode.data = before + transformed + after;

    const nextRange = document.createRange();
    nextRange.setStart(textNode, startOffset);
    nextRange.setEnd(textNode, startOffset + transformed.length);
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(nextRange);
    }
    return { applied: true, rootEl: editableRoot };
  }

  // Multi-node selection: collect all text nodes intersecting range
  const walker = document.createTreeWalker(
    common.nodeType === Node.TEXT_NODE ? editableRoot : common,
    NodeFilter.SHOW_TEXT
  );
  const textNodes: Text[] = [];
  let node = walker.nextNode();
  while (node) {
    if (range.intersectsNode(node)) {
      textNodes.push(node as Text);
    }
    node = walker.nextNode();
  }

  if (textNodes.length === 0) {
    return { applied: false, rootEl: editableRoot };
  }

  // Transform joined selected text cleanly for Sentence case across inline tags
  const segments = textNodes.map((tn) => {
    const s = tn === startContainer ? startOffset : 0;
    const e = tn === endContainer ? endOffset : tn.data.length;
    return { tn, s, e, slice: tn.data.slice(s, e) };
  });

  if (mode === 'sentence') {
    const joined = segments.map((seg) => seg.slice).join('');
    const transformedAll = applyChangeCaseToText(joined, 'sentence');
    let cursor = 0;
    for (const seg of segments) {
      const len = seg.slice.length;
      const piece = transformedAll.slice(cursor, cursor + len);
      cursor += len;
      seg.tn.data = seg.tn.data.slice(0, seg.s) + piece + seg.tn.data.slice(seg.e);
    }
  } else {
    for (const seg of segments) {
      const piece = applyChangeCaseToText(seg.slice, mode);
      seg.tn.data = seg.tn.data.slice(0, seg.s) + piece + seg.tn.data.slice(seg.e);
    }
  }

  // Restore selection over transformed range
  try {
    const first = segments[0];
    const last = segments[segments.length - 1];
    const nextRange = document.createRange();
    nextRange.setStart(first.tn, first.s);
    nextRange.setEnd(last.tn, last.e);
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(nextRange);
    }
  } catch {
    // ignore range restoration errors
  }

  return { applied: true, rootEl: editableRoot };
}

export function normalizeManualHttpUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function getExistingLinkFromRange(range: Range | null): string {
  if (!range) return '';
  const node = range.commonAncestorContainer;
  const el =
    node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
  const anchor = el?.closest('a') as HTMLAnchorElement | null;
  return anchor?.getAttribute('href') || '';
}

/**
 * Wraps the highlighted DOM range in a clickable styled <a> tag (or unlinks when url is empty).
 */
export function applyHyperlinkToDomRange(
  savedRange: Range | null,
  rawUrl: string
): { applied: boolean; rootEl: HTMLElement | null; finalUrl: string } {
  if (typeof window === 'undefined') {
    return { applied: false, rootEl: null, finalUrl: '' };
  }

  const sel = window.getSelection();
  let range: Range | null = null;
  if (savedRange && !savedRange.collapsed) {
    range = savedRange.cloneRange();
  } else if (sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed) {
    range = sel.getRangeAt(0).cloneRange();
  }

  if (!range || range.collapsed) {
    return { applied: false, rootEl: null, finalUrl: '' };
  }

  const common = range.commonAncestorContainer;
  const hostEl =
    common.nodeType === Node.ELEMENT_NODE
      ? (common as HTMLElement)
      : common.parentElement;
  const editableRoot = hostEl?.closest('[contenteditable="true"]') as HTMLElement | null;
  if (!editableRoot) {
    return { applied: false, rootEl: null, finalUrl: '' };
  }

  const normalized = normalizeManualHttpUrl(rawUrl);

  // Restore selection so execCommand or DOM wrap acts on exact range
  if (sel) {
    sel.removeAllRanges();
    sel.addRange(range);
  }

  if (!normalized) {
    // Unlink existing anchor
    const existingAnchor = hostEl?.closest('a');
    if (existingAnchor && existingAnchor.parentNode) {
      const parent = existingAnchor.parentNode;
      while (existingAnchor.firstChild) {
        parent.insertBefore(existingAnchor.firstChild, existingAnchor);
      }
      parent.removeChild(existingAnchor);
      return { applied: true, rootEl: editableRoot, finalUrl: '' };
    }
    try {
      document.execCommand('unlink', false);
      return { applied: true, rootEl: editableRoot, finalUrl: '' };
    } catch {
      return { applied: false, rootEl: editableRoot, finalUrl: '' };
    }
  }

  // If already inside an anchor, update its href directly
  const existingAnchor = hostEl?.closest('a') as HTMLAnchorElement | null;
  if (existingAnchor && editableRoot.contains(existingAnchor)) {
    existingAnchor.href = normalized;
    existingAnchor.target = '_blank';
    existingAnchor.rel = 'noopener noreferrer';
    existingAnchor.style.color = '#1D4ED8';
    existingAnchor.style.textDecoration = 'underline';
    existingAnchor.style.cursor = 'pointer';
    return { applied: true, rootEl: editableRoot, finalUrl: normalized };
  }

  try {
    const frag = range.extractContents();
    const anchor = document.createElement('a');
    anchor.href = normalized;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.color = '#1D4ED8';
    anchor.style.textDecoration = 'underline';
    anchor.style.cursor = 'pointer';
    anchor.appendChild(frag);
    range.insertNode(anchor);

    const afterRange = document.createRange();
    afterRange.selectNodeContents(anchor);
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(afterRange);
    }
    return { applied: true, rootEl: editableRoot, finalUrl: normalized };
  } catch {
    try {
      document.execCommand('createLink', false, normalized);
      return { applied: true, rootEl: editableRoot, finalUrl: normalized };
    } catch {
      return { applied: false, rootEl: editableRoot, finalUrl: '' };
    }
  }
}
