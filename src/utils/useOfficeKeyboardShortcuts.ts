import { useEffect, useRef } from 'react';

export interface OfficeShortcutHandlers {
  onSave?: () => void;
  onSaveAs?: () => void; // Ctrl+Shift+S / F12
  onCloseFile?: () => void; // Ctrl+W
  onPrint?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onFind?: () => void; // Ctrl+F
  onFindReplace?: () => void; // Ctrl+H
  onBold?: () => void;
  onItalic?: () => void;
  onUnderline?: () => void;
  onSuperscript?: () => void; // Ctrl+Shift+=
  onSubscript?: () => void; // Ctrl+=
  onHyperlink?: () => void;
  onAlignLeft?: () => void;
  onAlignCenter?: () => void;
  onAlignRight?: () => void;
  onAlignJustify?: () => void;
  onIncreaseFontSize?: () => void;
  onDecreaseFontSize?: () => void;
  onCopyFormat?: () => boolean | void; // Ctrl+Shift+C
  onPasteFormat?: () => boolean | void; // Ctrl+Shift+V
  onCycleChangeCase?: () => void;
  onCopy?: () => boolean | void; // return true if handled (e.g., canvas object/cell); false/void lets native clipboard work
  onCut?: () => boolean | void;
  onPaste?: () => boolean | void;
  onDuplicate?: () => void; // Ctrl+D
  onDuplicateSlide?: () => void; // Ctrl+Shift+D
  onNewSlideSameLayout?: () => void; // Ctrl+Shift+M
  onDeleteSelected?: () => boolean | void;
  onNewItem?: () => void; // e.g., Ctrl+M new slide in Bentang or Ctrl+Enter new page in Surat
  onNewDeck?: () => void; // Ctrl+N
  onOpenDeck?: () => void; // Ctrl+O
  onSelectAll?: () => boolean | void; // Ctrl+A
  onGroup?: () => boolean | void; // Ctrl+G
  onUngroup?: () => boolean | void; // Ctrl+Shift+G
  onBringForward?: () => boolean | void; // Ctrl+]
  onSendBackward?: () => boolean | void; // Ctrl+[
  onBringToFront?: () => boolean | void; // Ctrl+Shift+]
  onSendToBack?: () => boolean | void; // Ctrl+Shift+[
  onSelectionPane?: () => void; // Alt+F10
  onFormatObject?: () => boolean | void; // Ctrl+1
  onToggleGuides?: () => void; // Alt+F9
  onNudge?: (dx: number, dy: number) => boolean | void; // Ctrl+Arrows
  onMoveSlideUp?: () => void; // Ctrl+ArrowUp (when no object selected)
  onMoveSlideDown?: () => void; // Ctrl+ArrowDown (when no object selected)
  onFirstSlide?: () => void; // Ctrl+Home
  onLastSlide?: () => void; // Ctrl+End
  onPrevSlide?: () => void; // PageUp
  onNextSlide?: () => void; // PageDown
  onStartSlideShow?: () => void; // F5
  onStartCurrentSlideShow?: () => void; // Shift+F5
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onZoomReset?: () => void;
  // Extended Word-processor (Modul Surat) shortcuts
  onDoubleUnderline?: () => void; // Ctrl+Shift+D
  onWordUnderline?: () => void; // Ctrl+Shift+W
  onFontDialog?: () => void; // Ctrl+D / Ctrl+Shift+F
  onAllCaps?: () => void; // Ctrl+Shift+A
  onSmallCaps?: () => void; // Ctrl+Shift+K
  onHiddenText?: () => void; // Ctrl+Shift+H
  onClearCharFormat?: () => void; // Ctrl+Space
  onGoToPage?: () => void; // Ctrl+G
  onWordCount?: () => void; // Ctrl+Shift+G
  onIndentIncrease?: () => void; // Ctrl+M
  onIndentDecrease?: () => void; // Ctrl+Shift+M
  onHangingIndentIncrease?: () => void; // Ctrl+T
  onHangingIndentDecrease?: () => void; // Ctrl+Shift+T
  onLineSpacing1?: () => void; // Ctrl+1
  onLineSpacing15?: () => void; // Ctrl+5
  onLineSpacing2?: () => void; // Ctrl+2
  onToggleParaSpaceBefore?: () => void; // Ctrl+0
  onClearParaFormat?: () => void; // Ctrl+Q
  onBulletList?: () => void; // Ctrl+Shift+L
  onNumberList?: () => void; // Ctrl+Shift+7
  onTogglePilcrow?: () => void; // Ctrl+Shift+8
  onPageBreak?: () => void; // Ctrl+Enter
  onPrevPage?: () => void; // Ctrl+PageUp
  onNextPage?: () => void; // Ctrl+PageDown
  onInsertComment?: () => void; // Alt+Ctrl+M
  onInsertFootnote?: () => void; // Alt+Ctrl+F
  onInsertEndnote?: () => void; // Alt+Ctrl+D
  onInsertAutoDate?: () => void; // Alt+Shift+D
  onInsertAutoTime?: () => void; // Alt+Shift+T
  onInsertSymbolShortcut?: (symbol: string) => void; // Alt+Ctrl+C / R / T
  onSpellCheck?: () => void; // F7
  onThesaurus?: () => void; // Shift+F7
  onUpdateFields?: () => void; // F9
}

function isRealHardwareKeyboardEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const finePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;
  const hasTouchOnly =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (finePointer && !hasTouchOnly) return true;
  return false;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

function isPlainTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/**
 * Silent desktop office keyboard shortcut engine for PC & Laptop users.
 * - Never displays shortcut hints in the UI.
 * - Auto-activates ONLY when a real hardware keyboard is detected (desktop fine-pointer
 *   or genuine physical keydown chord with hardware key code).
 */
export function useOfficeKeyboardShortcuts(
  handlers: OfficeShortcutHandlers,
  enabled = true
): void {
  const handlersRef = useRef<OfficeShortcutHandlers>(handlers);
  handlersRef.current = handlers;

  const hardwareDetectedRef = useRef<boolean>(isRealHardwareKeyboardEnvironment());

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Auto-detect real physical keyboard on genuine modifier chord or function key
      if (!hardwareDetectedRef.current) {
        const looksLikePhysicalKeyboard =
          Boolean(e.code) &&
          e.code !== 'Unidentified' &&
          (e.ctrlKey || e.metaKey || e.altKey || /^F([1-9]|1[0-2])$/.test(e.key));
        if (looksLikePhysicalKeyboard) {
          hardwareDetectedRef.current = true;
        } else {
          return;
        }
      }

      const h = handlersRef.current;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const inPlainInput = isPlainTextInput(e.target);
      const inEditable = isEditableTarget(e.target);

      // Shift+F3: Standard Cycle Change Case
      if (e.shiftKey && !mod && e.key === 'F3' && h.onCycleChangeCase) {
        e.preventDefault();
        h.onCycleChangeCase();
        return;
      }

      // F12: Save As
      if (!mod && !e.shiftKey && !e.altKey && e.key === 'F12' && h.onSaveAs) {
        e.preventDefault();
        h.onSaveAs();
        return;
      }

      // Alt+F10: Selection Pane | Alt+F9: Toggle Guides
      if (!mod && e.altKey && !e.shiftKey) {
        if (e.key === 'F10' && h.onSelectionPane) {
          e.preventDefault();
          h.onSelectionPane();
          return;
        }
        if (e.key === 'F9' && h.onToggleGuides) {
          e.preventDefault();
          h.onToggleGuides();
          return;
        }
      }

      // F5 / Shift+F5: Slide Show shortcuts
      if (!mod && !e.altKey && e.key === 'F5') {
        if (e.shiftKey && h.onStartCurrentSlideShow) {
          e.preventDefault();
          h.onStartCurrentSlideShow();
          return;
        }
        if (!e.shiftKey && h.onStartSlideShow) {
          e.preventDefault();
          h.onStartSlideShow();
          return;
        }
      }

      // F7: Spell Check & Grammar | Shift+F7: Thesaurus
      if (!mod && !e.altKey && e.key === 'F7') {
        if (e.shiftKey && h.onThesaurus) {
          e.preventDefault();
          h.onThesaurus();
          return;
        }
        if (!e.shiftKey && h.onSpellCheck) {
          e.preventDefault();
          h.onSpellCheck();
          return;
        }
      }

      // F9: Update Fields / TOC
      if (!mod && !e.altKey && !e.shiftKey && e.key === 'F9' && h.onUpdateFields) {
        e.preventDefault();
        h.onUpdateFields();
        return;
      }

      // Alt+Shift+D (Auto Date) & Alt+Shift+T (Auto Time)
      if (!mod && e.altKey && e.shiftKey && !inPlainInput) {
        if (key === 'd' && h.onInsertAutoDate) {
          e.preventDefault();
          h.onInsertAutoDate();
          return;
        }
        if (key === 't' && h.onInsertAutoTime) {
          e.preventDefault();
          h.onInsertAutoTime();
          return;
        }
      }

      // PageUp / PageDown: Previous / Next Slide when not editing text
      if (!mod && !e.altKey && !e.shiftKey && !inEditable) {
        if (e.key === 'PageUp' && h.onPrevSlide) {
          e.preventDefault();
          h.onPrevSlide();
          return;
        }
        if (e.key === 'PageDown' && h.onNextSlide) {
          e.preventDefault();
          h.onNextSlide();
          return;
        }
      }

      // Delete / Backspace on non-text selected canvas objects
      if (!mod && !inEditable && (e.key === 'Delete' || e.key === 'Backspace')) {
        if (h.onDeleteSelected && h.onDeleteSelected() === true) {
          e.preventDefault();
        }
        return;
      }

      if (!mod) return;

      // Alt+Ctrl shortcuts (Modul Surat: Comment, Footnote, Endnote, Copyright/Registered/TM symbols)
      if (e.altKey && !e.shiftKey && !inPlainInput) {
        if (key === 'm' && h.onInsertComment) {
          e.preventDefault();
          h.onInsertComment();
          return;
        }
        if (key === 'f' && h.onInsertFootnote) {
          e.preventDefault();
          h.onInsertFootnote();
          return;
        }
        if (key === 'd' && h.onInsertEndnote) {
          e.preventDefault();
          h.onInsertEndnote();
          return;
        }
        if (key === 'c' && h.onInsertSymbolShortcut) {
          e.preventDefault();
          h.onInsertSymbolShortcut('©');
          return;
        }
        if (key === 'r' && h.onInsertSymbolShortcut) {
          e.preventDefault();
          h.onInsertSymbolShortcut('®');
          return;
        }
        if (key === 't' && h.onInsertSymbolShortcut) {
          e.preventDefault();
          h.onInsertSymbolShortcut('™');
          return;
        }
      }

      // New presentation / file (Ctrl+N)
      if (key === 'n' && !e.shiftKey && !e.altKey && h.onNewDeck) {
        e.preventDefault();
        h.onNewDeck();
        return;
      }

      // Open file (Ctrl+O) & Zoom Out (Ctrl+Shift+O)
      if (key === 'o' && !e.altKey) {
        if (e.shiftKey && h.onZoomOut) {
          e.preventDefault();
          h.onZoomOut();
          return;
        }
        if (!e.shiftKey && h.onOpenDeck) {
          e.preventDefault();
          h.onOpenDeck();
          return;
        }
      }

      // Save (Ctrl+S) & Save As (Ctrl+Shift+S)
      if (key === 's' && !e.altKey) {
        if (e.shiftKey && h.onSaveAs) {
          e.preventDefault();
          h.onSaveAs();
          return;
        }
        if (!e.shiftKey && h.onSave) {
          e.preventDefault();
          h.onSave();
          return;
        }
      }

      // Close file (Ctrl+W)
      if (key === 'w' && !e.shiftKey && !e.altKey && !inPlainInput && h.onCloseFile) {
        e.preventDefault();
        h.onCloseFile();
        return;
      }

      // Find (Ctrl+F), Font Dialog (Ctrl+Shift+F) & Find and Replace (Ctrl+H) / Hidden Text (Ctrl+Shift+H)
      if (key === 'f' && !e.altKey) {
        if (e.shiftKey && !inPlainInput && h.onFontDialog) {
          e.preventDefault();
          h.onFontDialog();
          return;
        }
        if (!e.shiftKey && h.onFind) {
          e.preventDefault();
          h.onFind();
          return;
        }
      }
      if (key === 'h' && !e.altKey) {
        if (e.shiftKey && !inPlainInput && h.onHiddenText) {
          e.preventDefault();
          h.onHiddenText();
          return;
        }
        if (!e.shiftKey && h.onFindReplace) {
          e.preventDefault();
          h.onFindReplace();
          return;
        }
      }

      // Print (Ctrl+P)
      if (key === 'p' && !e.shiftKey && !e.altKey && h.onPrint) {
        e.preventDefault();
        h.onPrint();
        return;
      }

      // Undo (Ctrl+Z) & Redo (Ctrl+Y / Ctrl+Shift+Z)
      if (key === 'z' && !e.shiftKey && !e.altKey && h.onUndo) {
        if (!inPlainInput) {
          e.preventDefault();
          h.onUndo();
        }
        return;
      }
      if (
        ((key === 'y' && !e.shiftKey) || (key === 'z' && e.shiftKey)) &&
        !e.altKey &&
        h.onRedo
      ) {
        if (!inPlainInput) {
          e.preventDefault();
          h.onRedo();
        }
        return;
      }

      // Hyperlink (Ctrl+K) & Small Caps (Ctrl+Shift+K)
      if (key === 'k' && !e.altKey) {
        if (e.shiftKey && !inPlainInput && h.onSmallCaps) {
          e.preventDefault();
          h.onSmallCaps();
          return;
        }
        if (!e.shiftKey && h.onHyperlink) {
          e.preventDefault();
          h.onHyperlink();
          return;
        }
      }

      // Copy / Cut / Paste (only intercept when module explicitly handles non-text selection;
      // inside text fields / contentEditable let native OS clipboard work seamlessly)
      if (key === 'c' && !e.shiftKey && !e.altKey && !inEditable && h.onCopy) {
        if (h.onCopy() === true) e.preventDefault();
        return;
      }
      if (key === 'x' && !e.shiftKey && !e.altKey && !inEditable && h.onCut) {
        if (h.onCut() === true) e.preventDefault();
        return;
      }
      if (key === 'v' && !e.shiftKey && !e.altKey && !inEditable && h.onPaste) {
        if (h.onPaste() === true) e.preventDefault();
        return;
      }

      // Do not hijack plain input fields (like search or URL dialog) for formatting chords
      if (inPlainInput) return;

      // Copy Format (Ctrl+Shift+C) & Paste Format (Ctrl+Shift+V)
      if (key === 'c' && e.shiftKey && !e.altKey && h.onCopyFormat) {
        if (h.onCopyFormat() === true) e.preventDefault();
        return;
      }
      if (key === 'v' && e.shiftKey && !e.altKey && h.onPasteFormat) {
        if (h.onPasteFormat() === true) e.preventDefault();
        return;
      }

      // Bold / Italic (Ctrl+I) / Zoom In (Ctrl+Shift+I) / Underline
      if (key === 'b' && !e.shiftKey && !e.altKey && h.onBold) {
        e.preventDefault();
        h.onBold();
        return;
      }
      if (key === 'i' && !e.altKey) {
        if (e.shiftKey && h.onZoomIn) {
          e.preventDefault();
          h.onZoomIn();
          return;
        }
        if (!e.shiftKey && h.onItalic) {
          e.preventDefault();
          h.onItalic();
          return;
        }
      }
      if (key === 'u' && !e.shiftKey && !e.altKey && h.onUnderline) {
        e.preventDefault();
        h.onUnderline();
        return;
      }

      // Format Object / Shape (Ctrl+1) OR Line Spacing 1.0 (Ctrl+1), 1.5 (Ctrl+5), 2.0 (Ctrl+2)
      if (e.key === '1' && !e.shiftKey && !e.altKey) {
        if (h.onFormatObject && h.onFormatObject() === true) {
          e.preventDefault();
          return;
        }
        if (h.onLineSpacing1) {
          e.preventDefault();
          h.onLineSpacing1();
          return;
        }
      }
      if (e.key === '2' && !e.shiftKey && !e.altKey && h.onLineSpacing2) {
        e.preventDefault();
        h.onLineSpacing2();
        return;
      }
      if (e.key === '5' && !e.shiftKey && !e.altKey && h.onLineSpacing15) {
        e.preventDefault();
        h.onLineSpacing15();
        return;
      }

      // Numbered List (Ctrl+Shift+7) & Show/Hide Pilcrow ¶ (Ctrl+Shift+8)
      if (e.shiftKey && !e.altKey) {
        if ((e.key === '&' || e.code === 'Digit7') && h.onNumberList) {
          e.preventDefault();
          h.onNumberList();
          return;
        }
        if ((e.key === '*' || e.code === 'Digit8') && h.onTogglePilcrow) {
          e.preventDefault();
          h.onTogglePilcrow();
          return;
        }
      }

      // Word Underline (Ctrl+Shift+W)
      if (key === 'w' && e.shiftKey && !e.altKey && h.onWordUnderline) {
        e.preventDefault();
        h.onWordUnderline();
        return;
      }

      // Clear Character Formatting (Ctrl+Space)
      if ((e.key === ' ' || e.code === 'Space') && !e.shiftKey && !e.altKey && h.onClearCharFormat) {
        e.preventDefault();
        h.onClearCharFormat();
        return;
      }

      // Clear Paragraph Formatting (Ctrl+Q)
      if (key === 'q' && !e.shiftKey && !e.altKey && h.onClearParaFormat) {
        e.preventDefault();
        h.onClearParaFormat();
        return;
      }

      // Hanging Indent (Ctrl+T / Ctrl+Shift+T)
      if (key === 't' && !e.altKey) {
        if (e.shiftKey && h.onHangingIndentDecrease) {
          e.preventDefault();
          h.onHangingIndentDecrease();
          return;
        }
        if (!e.shiftKey && h.onHangingIndentIncrease) {
          e.preventDefault();
          h.onHangingIndentIncrease();
          return;
        }
      }

      // Alignment: Ctrl+L (Left) / Bullet List (Ctrl+Shift+L), Ctrl+E (Center), Ctrl+R (Right), Ctrl+J (Justify)
      if (key === 'l' && !e.altKey) {
        if (e.shiftKey && h.onBulletList) {
          e.preventDefault();
          h.onBulletList();
          return;
        }
        if (!e.shiftKey && h.onAlignLeft) {
          e.preventDefault();
          h.onAlignLeft();
          return;
        }
      }
      if (key === 'e' && !e.shiftKey && !e.altKey && h.onAlignCenter) {
        e.preventDefault();
        h.onAlignCenter();
        return;
      }
      if (key === 'r' && !e.shiftKey && !e.altKey && h.onAlignRight) {
        e.preventDefault();
        h.onAlignRight();
        return;
      }
      if (key === 'j' && !e.shiftKey && !e.altKey && h.onAlignJustify) {
        e.preventDefault();
        h.onAlignJustify();
        return;
      }

      // Layer Ordering: Ctrl+Shift+] (Bring Front), Ctrl+Shift+[ (Send Back),
      // Ctrl+] (Bring Forward or Increase Font Size), Ctrl+[ (Send Backward or Decrease Font Size)
      if ((e.key === ']' || e.key === '}') && !e.altKey) {
        if (e.shiftKey && !inEditable && h.onBringToFront) {
          if (h.onBringToFront() === true) {
            e.preventDefault();
            return;
          }
        }
        if (!e.shiftKey && !inEditable && h.onBringForward) {
          if (h.onBringForward() === true) {
            e.preventDefault();
            return;
          }
        }
        if (!e.shiftKey && h.onIncreaseFontSize) {
          e.preventDefault();
          h.onIncreaseFontSize();
          return;
        }
      }
      if ((e.key === '[' || e.key === '{') && !e.altKey) {
        if (e.shiftKey && !inEditable && h.onSendToBack) {
          if (h.onSendToBack() === true) {
            e.preventDefault();
            return;
          }
        }
        if (!e.shiftKey && !inEditable && h.onSendBackward) {
          if (h.onSendBackward() === true) {
            e.preventDefault();
            return;
          }
        }
        if (!e.shiftKey && h.onDecreaseFontSize) {
          e.preventDefault();
          h.onDecreaseFontSize();
          return;
        }
      }

      // Font size: Ctrl+Shift+> (Increase), Ctrl+Shift+< (Decrease)
      if (
        e.shiftKey &&
        (e.key === '>' || e.code === 'Period') &&
        h.onIncreaseFontSize
      ) {
        e.preventDefault();
        h.onIncreaseFontSize();
        return;
      }
      if (
        e.shiftKey &&
        (e.key === '<' || e.code === 'Comma') &&
        h.onDecreaseFontSize
      ) {
        e.preventDefault();
        h.onDecreaseFontSize();
        return;
      }

      // All Caps (Ctrl+Shift+A) & Select All non-text canvas objects (Ctrl+A)
      if (key === 'a' && !e.altKey) {
        if (e.shiftKey && h.onAllCaps) {
          e.preventDefault();
          h.onAllCaps();
          return;
        }
        if (!e.shiftKey && !inEditable && h.onSelectAll) {
          if (h.onSelectAll() === true) e.preventDefault();
          return;
        }
      }

      // Group / Go To Page (Ctrl+G) and Ungroup / Word Count (Ctrl+Shift+G)
      if (key === 'g' && !e.altKey) {
        if (e.shiftKey) {
          if (h.onUngroup && h.onUngroup() === true) {
            e.preventDefault();
            return;
          }
          if (h.onWordCount) {
            e.preventDefault();
            h.onWordCount();
            return;
          }
        }
        if (!e.shiftKey) {
          if (h.onGroup && h.onGroup() === true) {
            e.preventDefault();
            return;
          }
          if (h.onGoToPage) {
            e.preventDefault();
            h.onGoToPage();
            return;
          }
        }
      }

      // Duplicate Slide / Object or Font Dialog (Ctrl+D) & Duplicate Slide or Double Underline (Ctrl+Shift+D)
      if (key === 'd' && !e.altKey) {
        if (e.shiftKey) {
          if (h.onDuplicateSlide) {
            e.preventDefault();
            h.onDuplicateSlide();
            return;
          }
          if (h.onDoubleUnderline) {
            e.preventDefault();
            h.onDoubleUnderline();
            return;
          }
        }
        if (!e.shiftKey) {
          if (h.onDuplicate) {
            e.preventDefault();
            h.onDuplicate();
            return;
          }
          if (h.onFontDialog) {
            e.preventDefault();
            h.onFontDialog();
            return;
          }
        }
      }

      // New Slide / Indent Increase (Ctrl+M), New Slide Same Layout / Indent Decrease (Ctrl+Shift+M), or Page Break (Ctrl+Enter)
      if (key === 'm' && !e.altKey) {
        if (e.shiftKey) {
          if (h.onNewSlideSameLayout) {
            e.preventDefault();
            h.onNewSlideSameLayout();
            return;
          }
          if (h.onIndentDecrease) {
            e.preventDefault();
            h.onIndentDecrease();
            return;
          }
        }
        if (!e.shiftKey) {
          if (h.onNewItem) {
            e.preventDefault();
            h.onNewItem();
            return;
          }
          if (h.onIndentIncrease) {
            e.preventDefault();
            h.onIndentIncrease();
            return;
          }
        }
      }
      if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
        if (h.onPageBreak) {
          e.preventDefault();
          h.onPageBreak();
          return;
        }
        if (h.onNewItem) {
          e.preventDefault();
          h.onNewItem();
          return;
        }
      }

      // Ctrl+PageUp / Ctrl+PageDown: Previous / Next Page in Modul Surat
      if (!e.shiftKey && !e.altKey) {
        if (e.key === 'PageUp' && h.onPrevPage) {
          e.preventDefault();
          h.onPrevPage();
          return;
        }
        if (e.key === 'PageDown' && h.onNextPage) {
          e.preventDefault();
          h.onNextPage();
          return;
        }
      }

      // Ctrl+Home / Ctrl+End: First / Last slide when not editing text
      if (!inEditable && !e.shiftKey && !e.altKey) {
        if (e.key === 'Home' && h.onFirstSlide) {
          e.preventDefault();
          h.onFirstSlide();
          return;
        }
        if (e.key === 'End' && h.onLastSlide) {
          e.preventDefault();
          h.onLastSlide();
          return;
        }
      }

      // Ctrl+Arrow Keys: Nudge selected object OR Move slide up/down when no object selected
      if (
        !inEditable &&
        !e.shiftKey &&
        !e.altKey &&
        (e.key === 'ArrowUp' ||
          e.key === 'ArrowDown' ||
          e.key === 'ArrowLeft' ||
          e.key === 'ArrowRight')
      ) {
        const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        if (h.onNudge && h.onNudge(dx, dy) === true) {
          e.preventDefault();
          return;
        }
        if (e.key === 'ArrowUp' && h.onMoveSlideUp) {
          e.preventDefault();
          h.onMoveSlideUp();
          return;
        }
        if (e.key === 'ArrowDown' && h.onMoveSlideDown) {
          e.preventDefault();
          h.onMoveSlideDown();
          return;
        }
      }

      // Superscript (Ctrl+Shift+= / Ctrl++) vs Subscript (Ctrl+=) vs Zoom
      if ((e.key === '=' || e.key === '+') && !e.altKey) {
        if (e.shiftKey && h.onSuperscript) {
          e.preventDefault();
          h.onSuperscript();
          return;
        }
        if (!e.shiftKey && inEditable && h.onSubscript) {
          e.preventDefault();
          h.onSubscript();
          return;
        }
        if (h.onZoomIn) {
          e.preventDefault();
          h.onZoomIn();
          return;
        }
      }
      if (e.key === '-' && h.onZoomOut) {
        e.preventDefault();
        h.onZoomOut();
        return;
      }
      if (e.key === '0' && !e.shiftKey && !e.altKey) {
        if (h.onToggleParaSpaceBefore) {
          e.preventDefault();
          h.onToggleParaSpaceBefore();
          return;
        }
        if (h.onZoomReset) {
          e.preventDefault();
          h.onZoomReset();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled]);
}
