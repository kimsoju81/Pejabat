import React, { useEffect, useRef } from 'react';
import {
  plainTextToRichHtml,
  sanitizeRichTextHtml,
} from '../utils/richTextSelection';

export interface RichEditableFieldProps {
  valueText: string;
  valueHtml?: string;
  /** Kunci penukaran konteks (cth. id slaid / kunci sel / versi undo) untuk menyegerakkan DOM apabila konteks bertukar */
  syncKey: string;
  singleLine?: boolean;
  fieldId?: string;
  dataCellInput?: string;
  autoFocus?: boolean;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  onCommit: (nextText: string, nextHtml: string) => void;
  onSelectionSave?: (el: HTMLElement, range: Range, hasHighlight: boolean) => void;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLDivElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLDivElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * Medan suntingan teks kaya (contentEditable) yang membolehkan pemformatan fon & warna
 * pada bahagian teks terpilih (partial highlight) di dalam Bentang & Lembar.
 */
export const RichEditableField: React.FC<RichEditableFieldProps> = ({
  valueText,
  valueHtml,
  syncKey,
  singleLine = false,
  fieldId,
  dataCellInput,
  autoFocus = false,
  placeholder,
  className = '',
  style,
  onCommit,
  onSelectionSave,
  onClick,
  onFocus,
  onBlur,
  onKeyDown,
}) => {
  const elRef = useRef<HTMLDivElement | null>(null);
  const isFocusedRef = useRef(false);
  const lastCommittedHtmlRef = useRef<string>('');
  const lastSyncKeyRef = useRef<string>('');

  const resolvedHtml =
    valueHtml && valueHtml.trim().length > 0
      ? sanitizeRichTextHtml(valueHtml)
      : plainTextToRichHtml(valueText || '', singleLine);

  // Segerakkan kandungan DOM hanya semasa mula, pertukaran syncKey, atau kemas kini luaran (undo/redo)
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const syncKeyChanged = lastSyncKeyRef.current !== syncKey;
    if (syncKeyChanged) {
      lastSyncKeyRef.current = syncKey;
      el.innerHTML = resolvedHtml;
      lastCommittedHtmlRef.current = el.innerHTML;
      return;
    }

    // Jika sedang ditaip dan perubahan datang dari komponen ini sendiri, jangan tulis semula (elak kursor melompat)
    if (isFocusedRef.current && resolvedHtml === lastCommittedHtmlRef.current) {
      return;
    }

    if (!isFocusedRef.current && el.innerHTML !== resolvedHtml) {
      el.innerHTML = resolvedHtml;
      lastCommittedHtmlRef.current = el.innerHTML;
    }
  }, [resolvedHtml, syncKey]);

  useEffect(() => {
    if (!autoFocus || !elRef.current) return;
    const el = elRef.current;
    el.focus();
    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
    } catch {
      // ignore
    }
  }, [autoFocus, syncKey]);

  const reportSelection = () => {
    const el = elRef.current;
    if (!el || !onSelectionSave) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (
      el.contains(range.startContainer) &&
      el.contains(range.endContainer)
    ) {
      const hasHighlight =
        !range.collapsed &&
        range.toString().replace(/\u200B/g, '').length > 0;
      onSelectionSave(el, range.cloneRange(), hasHighlight);
    }
  };

  return (
    <div
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline={!singleLine}
      data-field={fieldId}
      data-cell-input={dataCellInput}
      data-placeholder={placeholder || ''}
      style={style}
      className={`${className} ${
        singleLine ? 'whitespace-nowrap overflow-x-auto' : 'whitespace-pre-wrap break-words'
      }`}
      onClick={(e) => {
        onClick?.(e);
        reportSelection();
      }}
      onFocus={(e) => {
        isFocusedRef.current = true;
        onFocus?.(e);
      }}
      onBlur={(e) => {
        isFocusedRef.current = false;
        const el = e.currentTarget;
        const cleanText = (el.innerText || '')
          .replace(/\u200B/g, '')
          .replace(/\r\n/g, '\n');
        const nextText = singleLine ? cleanText.replace(/\n/g, ' ') : cleanText;
        lastCommittedHtmlRef.current = el.innerHTML;
        onCommit(nextText, el.innerHTML);
        onBlur?.(e);
      }}
      onInput={(e) => {
        const el = e.currentTarget;
        const cleanText = (el.innerText || '')
          .replace(/\u200B/g, '')
          .replace(/\r\n/g, '\n');
        const nextText = singleLine ? cleanText.replace(/\n/g, ' ') : cleanText;
        lastCommittedHtmlRef.current = el.innerHTML;
        onCommit(nextText, el.innerHTML);
        reportSelection();
      }}
      onMouseUp={reportSelection}
      onTouchEnd={reportSelection}
      onKeyUp={reportSelection}
      onKeyDown={(e) => {
        if (singleLine && e.key === 'Enter') {
          e.preventDefault();
        }
        onKeyDown?.(e);
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain');
        const sanitized = singleLine ? text.replace(/\r?\n/g, ' ') : text;
        document.execCommand('insertText', false, sanitized);
      }}
    />
  );
};
