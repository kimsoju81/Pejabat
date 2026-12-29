import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AppLanguage,
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  TRANSLATIONS,
  translateUiString,
} from './translations';

export type { AppLanguage };

interface I18nContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  t: (key: string, fallback?: string) => string;
  tr: (malayText: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'ms') return saved;
  } catch {
    // Ignore restricted storage environments
  }
  return DEFAULT_LANGUAGE;
}

const SKIPPED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'SVG',
  'TEXTAREA',
]);

const TRANSLATABLE_ATTRS = ['title', 'placeholder', 'aria-label'] as const;

interface StoredTextRecord {
  orig: string;
  translated: string;
}

/**
 * Protects user-typed document content, rich editors, spreadsheet cells/formulas,
 * and explicitly marked nodes from ever being touched by the dynamic UI translator.
 */
function isProtectedElement(el: Element | null): boolean {
  if (!el) return true;
  if (SKIPPED_TAGS.has(el.tagName)) return true;

  // Explicit opt-out, rich text editors, spreadsheet cells, formula inputs
  if (
    el.closest(
      '[data-no-translate="true"], [contenteditable="true"], [contenteditable=""], td[data-cell-row], [data-cell-input], [data-formula-bar="true"], code, pre, svg'
    )
  ) {
    return true;
  }

  // Slide visual elements / text boxes / TextArt user content are protected,
  // EXCEPT their floating UI action handles ([data-ve-handle], [data-ta-handle])
  const insideVisualTextObj = el.closest(
    '[data-bentang-taip-teks="true"], [data-bentang-ve="true"], [data-textart-box="true"]'
  );
  if (insideVisualTextObj && !el.closest('[data-ve-handle], [data-ta-handle]')) {
    return true;
  }

  return false;
}

function isUiControlContext(el: Element | null): boolean {
  if (!el) return false;
  return Boolean(
    el.closest(
      'button, nav, header, label, [role="menu"], [role="menuitem"], [role="dialog"], [role="tablist"], [role="tab"], [role="toolbar"], [data-ve-handle], [data-ta-handle], select, option'
    )
  );
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<AppLanguage>(() =>
    readStoredLanguage()
  );

  const setLanguage = useCallback((nextLang: AppLanguage) => {
    setLanguageState(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: AppLanguage = prev === 'ms' ? 'en' : 'ms';
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const dict = TRANSLATIONS[language];
      if (dict && key in dict) return dict[key];
      const msDict = TRANSLATIONS.ms;
      if (msDict && key in msDict) {
        return language === 'en'
          ? translateUiString(msDict[key], 'en', true)
          : msDict[key];
      }
      if (fallback !== undefined) {
        return language === 'en'
          ? translateUiString(fallback, 'en', true)
          : fallback;
      }
      return key;
    },
    [language]
  );

  const tr = useCallback(
    (malayText: string): string => {
      return translateUiString(malayText, language, true);
    },
    [language]
  );

  // Sync <html lang="..."> and dynamically translate/restore UI chrome across all modules
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = language;

    const root = document.body;
    if (!root) return;

    // Keep persistent WeakMaps on window so switching en -> ms restores exact original Malay strings
    const win = window as unknown as {
      __pejabatI18nTextMap?: WeakMap<Text, StoredTextRecord>;
      __pejabatI18nAttrMap?: WeakMap<Element, Record<string, StoredTextRecord>>;
      __pejabatI18nTouchedTexts?: Set<Text>;
      __pejabatI18nTouchedElems?: Set<Element>;
    };
    if (!win.__pejabatI18nTextMap) win.__pejabatI18nTextMap = new WeakMap();
    if (!win.__pejabatI18nAttrMap) win.__pejabatI18nAttrMap = new WeakMap();
    if (!win.__pejabatI18nTouchedTexts) win.__pejabatI18nTouchedTexts = new Set();
    if (!win.__pejabatI18nTouchedElems) win.__pejabatI18nTouchedElems = new Set();

    const textMap = win.__pejabatI18nTextMap;
    const attrMap = win.__pejabatI18nAttrMap;
    const touchedTexts = win.__pejabatI18nTouchedTexts;
    const touchedElems = win.__pejabatI18nTouchedElems;

    let isApplying = false;

    const restoreAllToOriginal = () => {
      isApplying = true;
      try {
        touchedTexts.forEach((node) => {
          const rec = textMap.get(node);
          if (rec && node.isConnected && node.nodeValue === rec.translated) {
            node.nodeValue = rec.orig;
          }
          textMap.delete(node);
        });
        touchedTexts.clear();

        touchedElems.forEach((el) => {
          const recMap = attrMap.get(el);
          if (recMap && el.isConnected) {
            for (const attr of TRANSLATABLE_ATTRS) {
              const rec = recMap[attr];
              if (rec && el.getAttribute(attr) === rec.translated) {
                el.setAttribute(attr, rec.orig);
              }
            }
          }
          attrMap.delete(el);
        });
        touchedElems.clear();
      } finally {
        isApplying = false;
      }
    };

    if (language === 'ms') {
      restoreAllToOriginal();
      return;
    }

    const processTextNode = (node: Text) => {
      const parentEl = node.parentElement;
      if (!parentEl || isProtectedElement(parentEl)) return;
      const cur = node.nodeValue;
      if (!cur || !cur.trim()) return;

      const existing = textMap.get(node);
      if (existing && cur === existing.translated) return;

      const sourceText = existing && cur === existing.orig ? existing.orig : cur;
      const allowFallback = isUiControlContext(parentEl);
      const next = translateUiString(sourceText, 'en', allowFallback);
      if (next !== sourceText) {
        textMap.set(node, { orig: sourceText, translated: next });
        touchedTexts.add(node);
        node.nodeValue = next;
      }
    };

    const processElementAttrs = (el: Element) => {
      if (SKIPPED_TAGS.has(el.tagName)) return;
      if (el.closest('[data-no-translate="true"]')) return;

      let recMap = attrMap.get(el);
      for (const attr of TRANSLATABLE_ATTRS) {
        const cur = el.getAttribute(attr);
        if (!cur || !cur.trim()) continue;
        const existing = recMap?.[attr];
        if (existing && cur === existing.translated) continue;

        const sourceVal = existing && cur === existing.orig ? existing.orig : cur;
        const next = translateUiString(sourceVal, 'en', true);
        if (next !== sourceVal) {
          if (!recMap) {
            recMap = {};
            attrMap.set(el, recMap);
          }
          recMap[attr] = { orig: sourceVal, translated: next };
          touchedElems.add(el);
          el.setAttribute(attr, next);
        }
      }
    };

    const walkSubtree = (target: Node) => {
      if (target.nodeType === Node.TEXT_NODE) {
        processTextNode(target as Text);
        return;
      }
      if (target.nodeType !== Node.ELEMENT_NODE) return;
      const el = target as Element;
      if (SKIPPED_TAGS.has(el.tagName)) return;

      processElementAttrs(el);

      const elWalker = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT);
      let curEl = elWalker.nextNode() as Element | null;
      while (curEl) {
        processElementAttrs(curEl);
        curEl = elWalker.nextNode() as Element | null;
      }

      const textWalker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let curText = textWalker.nextNode() as Text | null;
      while (curText) {
        processTextNode(curText);
        curText = textWalker.nextNode() as Text | null;
      }
    };

    let pendingNodes = new Set<Node>();
    let rafId: number | null = null;
    let observer: MutationObserver | null = null;

    const applyBatch = (nodes: Node[]) => {
      if (isApplying) return;
      isApplying = true;
      try {
        for (const n of nodes) {
          if (n.isConnected) {
            walkSubtree(n);
          }
        }
        observer?.takeRecords();
      } finally {
        isApplying = false;
      }
    };

    // Initial pass over current DOM
    applyBatch([root]);

    const flushPending = () => {
      rafId = null;
      if (pendingNodes.size === 0) return;
      const batch = Array.from(pendingNodes);
      pendingNodes = new Set<Node>();
      applyBatch(batch);
    };

    observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      for (const m of mutations) {
        if (m.type === 'characterData') {
          pendingNodes.add(m.target);
        } else if (m.type === 'attributes') {
          pendingNodes.add(m.target);
        } else if (m.type === 'childList') {
          m.addedNodes.forEach((n) => pendingNodes.add(n));
        }
      }
      if (pendingNodes.size > 0 && rafId === null) {
        rafId = window.requestAnimationFrame(flushPending);
      }
    });

    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label'],
    });

    return () => {
      observer.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [language]);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t,
      tr,
    }),
    [language, setLanguage, toggleLanguage, t, tr]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      language: DEFAULT_LANGUAGE,
      setLanguage: () => {},
      toggleLanguage: () => {},
      t: (key: string, fallback?: string) =>
        TRANSLATIONS.ms[key] ?? fallback ?? key,
      tr: (malayText: string) => malayText,
    };
  }
  return ctx;
}
