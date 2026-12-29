import {
  ActiveModule,
  SavedBentangWork,
  SavedLembarWork,
  SavedSuratWork,
} from '../types/pejabat';
import {
  ALL_30_TEMPLATES,
  STORAGE_KEYS_TEMPLAT,
  TemplateItem,
  buildFullTemplateContent,
  readTemplatIdb,
  writeTemplatIdb,
} from './templatCatalog';
import {
  buildTemplateThumbnailSvgMarkup,
  svgToDataUri,
} from './templatGraphicsEngine';
import {
  UnsurStockItem,
} from './unsurSvgAssets';
import {
  UNSUR_DSLR_250_ASSETS,
  UNSUR_DSLR_25_CATEGORIES,
} from './unsurDslr250Assets';

export type DesignUnsurCategory =
  | 'Semua'
  | 'Grafik'
  | 'Bentuk'
  | 'Foto'
  | 'Bingkai'
  | 'Pelekat';

export interface OpenTemplatBottomSheetOptions {
  currentModule?: ActiveModule;
  onSelectTemplate: (
    work: SavedSuratWork | SavedLembarWork | SavedBentangWork,
    templateMeta: TemplateItem
  ) => void;
  onClose?: () => void;
}

export interface SelectedUnsurPayload {
  dataUrl: string;
  title: string;
  category: Exclude<DesignUnsurCategory, 'Semua'>;
  width: number;
  height: number;
}

export interface OpenUnsurBottomSheetOptions {
  currentModule?: ActiveModule;
  onSelectUnsur: (payload: SelectedUnsurPayload) => void;
  onClose?: () => void;
}

interface UnsurCatalogEntry {
  id: string;
  title: string;
  description?: string;
  category: Exclude<DesignUnsurCategory, 'Semua'>;
  dslrCategoryId: string;
  dslrCategoryLabel: string;
  keywords: string;
  transparentBg: boolean;
  svgMarkup?: string;
  imageUrl?: string;
  fullImageUrl?: string;
  fallbackUrl?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
}

const SHEET_STYLE_ID = 'design-bottom-sheet-styles';
let activeSheetCleanup: (() => void) | null = null;

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectBottomSheetStyles(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(SHEET_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = SHEET_STYLE_ID;
  style.textContent = `
    .cbs-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9990;
      background: rgba(15, 23, 42, 0.54);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      opacity: 0;
      transition: opacity 0.3s ease-out;
      overscroll-behavior: contain;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .cbs-backdrop.cbs-open {
      opacity: 1;
    }
    .cbs-sheet {
      width: 100%;
      max-width: 720px;
      height: 85vh;
      max-height: 85vh;
      background: #ffffff;
      border-top-left-radius: 20px;
      border-top-right-radius: 20px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 -14px 44px rgba(15, 23, 42, 0.26);
      transform: translateY(100%);
      transition: transform 0.3s ease-out;
      will-change: transform;
    }
    .cbs-backdrop.cbs-open .cbs-sheet {
      transform: translateY(0);
    }
    .cbs-handle-bar {
      flex-shrink: 0;
      padding: 12px 16px 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      cursor: grab;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    .cbs-handle-bar:active {
      cursor: grabbing;
    }
    .cbs-handle-pill {
      width: 44px;
      height: 5px;
      border-radius: 9999px;
      background: #cbd5e1;
      transition: background-color 0.2s ease;
    }
    .cbs-handle-bar:active .cbs-handle-pill {
      background: #94a3b8;
    }
    .cbs-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
      padding: 0 16px 28px;
      background: #ffffff;
    }
    .cbs-sticky-header {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #ffffff;
      padding: 2px 0 12px;
    }
    .cbs-title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .cbs-title {
      font-size: 16px;
      font-weight: 800;
      color: #0f1c30;
      margin: 0;
      letter-spacing: -0.01em;
    }
    .cbs-close-btn {
      width: 30px;
      height: 30px;
      border-radius: 9999px;
      border: none;
      background: #f2f4f8;
      color: #334155;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 0.15s ease;
    }
    .cbs-close-btn:hover {
      background: #e2e8f0;
    }
    .cbs-search-pill {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #f2f4f8;
      border: 1.5px solid #e2e8f0;
      border-radius: 9999px;
      padding: 8px 12px;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .cbs-search-pill:focus-within {
      border-color: #0f1c30;
      background: #ffffff;
    }
    .cbs-search-icon {
      width: 18px;
      height: 18px;
      color: #64748b;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .cbs-search-input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      font-size: 14px;
      font-weight: 500;
      color: #0f172a;
    }
    .cbs-search-input::placeholder {
      color: #64748b;
    }
    .cbs-filter-btn {
      width: 30px;
      height: 30px;
      border-radius: 9999px;
      border: none;
      background: transparent;
      color: #475569;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .cbs-filter-btn:hover {
      background: #e2e8f0;
    }
    .cbs-filter-btn.cbs-active {
      background: #0f1c30;
      color: #ffffff;
    }
    .cbs-chip-strip {
      display: flex;
      align-items: center;
      gap: 8px;
      overflow-x: auto;
      white-space: nowrap;
      -webkit-overflow-scrolling: touch;
      padding: 10px 0 2px;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }
    .cbs-chip-strip::-webkit-scrollbar {
      display: none;
    }
    .cbs-chip-strip.cbs-hidden {
      display: none;
    }
    .cbs-chip {
      flex-shrink: 0;
      border-radius: 9999px;
      border: 1px solid #e2e8f0;
      background: #f2f4f8;
      color: #1e293b;
      font-size: 13px;
      font-weight: 600;
      padding: 7px 15px;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .cbs-chip:hover {
      background: #e2e8f0;
    }
    .cbs-chip.cbs-chip-active {
      background: #0f1c30;
      color: #ffffff;
      border-color: #0f1c30;
    }

    /* Template Grid */
    .cbs-template-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding-top: 4px;
    }
    .cbs-template-item {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .cbs-template-card {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #e2e8f0;
      background: #e2e8f0;
      padding: 0;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .cbs-template-card:active {
      transform: scale(0.97);
    }
    .cbs-template-card:hover {
      box-shadow: 0 6px 16px rgba(15, 23, 42, 0.14);
    }
    .cbs-template-thumb {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .cbs-card-page-badge {
      position: absolute;
      left: 7px;
      bottom: 7px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.66);
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      line-height: 1;
      backdrop-filter: blur(4px);
    }
    .cbs-card-thumb-badge {
      position: absolute;
      right: 7px;
      bottom: 7px;
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.66);
      color: #facc15;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(4px);
    }
    .cbs-template-caption {
      font-size: 11.5px;
      font-weight: 600;
      color: #334155;
      line-height: 1.25;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
      padding: 0 2px;
    }

    /* Unsur 3-Column Grid */
    .cbs-unsur-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding-top: 4px;
    }
    .cbs-unsur-box {
      position: relative;
      width: 100%;
      aspect-ratio: 1 / 1;
      background: #f2f4f8;
      border-radius: 8px;
      border: 1px solid transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 6px;
      cursor: pointer;
      transition: transform 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
    }
    .cbs-unsur-box:hover {
      border-color: #cbd5e1;
      background: #e9eef6;
    }
    .cbs-unsur-box:active {
      transform: scale(0.95);
    }
    .cbs-unsur-media {
      max-width: 70%;
      max-height: 70%;
      width: 70%;
      height: 70%;
      object-fit: contain;
      display: block;
      pointer-events: none;
    }

    .cbs-empty {
      grid-column: 1 / -1;
      text-align: center;
      padding: 36px 16px;
      color: #64748b;
      font-size: 13px;
      font-weight: 600;
    }
  `;
  document.head.appendChild(style);
}

function createBottomSheetScaffold(onClosed?: () => void) {
  injectBottomSheetStyles();

  if (activeSheetCleanup) {
    activeSheetCleanup();
    activeSheetCleanup = null;
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'cbs-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  const sheet = document.createElement('div');
  sheet.className = 'cbs-sheet';

  const handleBar = document.createElement('div');
  handleBar.className = 'cbs-handle-bar';
  handleBar.setAttribute('aria-label', 'Leret ke bawah untuk tutup');

  const handlePill = document.createElement('div');
  handlePill.className = 'cbs-handle-pill';
  handleBar.appendChild(handlePill);

  const scrollArea = document.createElement('div');
  scrollArea.className = 'cbs-scroll';

  sheet.appendChild(handleBar);
  sheet.appendChild(scrollArea);
  backdrop.appendChild(sheet);
  document.body.appendChild(backdrop);

  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  let closed = false;

  const cleanupDom = () => {
    if (backdrop.parentNode) {
      backdrop.parentNode.removeChild(backdrop);
    }
    document.body.style.overflow = previousOverflow;
    window.removeEventListener('keydown', onKeyDown);
    if (activeSheetCleanup === immediateCleanup) {
      activeSheetCleanup = null;
    }
  };

  const closeSheet = () => {
    if (closed) return;
    closed = true;
    sheet.style.transition = 'transform 0.3s ease-out';
    sheet.style.transform = 'translateY(100%)';
    backdrop.classList.remove('cbs-open');
    window.setTimeout(() => {
      cleanupDom();
      if (onClosed) onClosed();
    }, 300);
  };

  const immediateCleanup = () => {
    if (closed) return;
    closed = true;
    cleanupDom();
  };

  activeSheetCleanup = immediateCleanup;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeSheet();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      closeSheet();
    }
  });

  // Touch swipe-down gesture on the drag handle (touchstart, touchmove, touchend)
  let dragStartY = 0;
  let dragCurrentDelta = 0;
  let dragStartTime = 0;
  let isDragging = false;

  const startDrag = (clientY: number) => {
    isDragging = true;
    dragStartY = clientY;
    dragCurrentDelta = 0;
    dragStartTime = Date.now();
    sheet.style.transition = 'none';
  };

  const moveDrag = (clientY: number) => {
    if (!isDragging) return;
    const dy = Math.max(0, clientY - dragStartY);
    dragCurrentDelta = dy;
    sheet.style.transform = `translateY(${dy}px)`;
  };

  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    const elapsed = Math.max(1, Date.now() - dragStartTime);
    const velocity = dragCurrentDelta / elapsed; // px/ms
    if (dragCurrentDelta > 90 || (dragCurrentDelta > 36 && velocity > 0.45)) {
      closeSheet();
    } else {
      sheet.style.transition = 'transform 0.3s ease-out';
      sheet.style.transform = 'translateY(0)';
    }
  };

  handleBar.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      if (e.touches.length === 1) {
        startDrag(e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  handleBar.addEventListener(
    'touchmove',
    (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      moveDrag(e.touches[0].clientY);
      if (dragCurrentDelta > 4 && e.cancelable) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  handleBar.addEventListener('touchend', () => {
    endDrag();
  });

  handleBar.addEventListener('touchcancel', () => {
    endDrag();
  });

  // Mouse drag support on handle bar
  handleBar.addEventListener('mousedown', (e: MouseEvent) => {
    startDrag(e.clientY);
    const onMouseMove = (ev: MouseEvent) => moveDrag(ev.clientY);
    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      endDrag();
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });

  // Trigger slide-up transition on next frame
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      backdrop.classList.add('cbs-open');
    });
  });

  return {
    backdrop,
    sheet,
    handleBar,
    scrollArea,
    closeSheet,
  };
}

function getTemplatePageCount(tmpl: TemplateItem): number {
  if (tmpl.customData) {
    if (tmpl.customData.type === 'bentang') {
      return Math.max(1, tmpl.customData.slides?.length || 1);
    }
    if (tmpl.customData.type === 'lembar') {
      return Math.max(1, tmpl.customData.sheets?.length || 1);
    }
    if (tmpl.customData.type === 'surat') {
      return Math.max(1, tmpl.customData.pages?.length || 1);
    }
  }
  return tmpl.slideCount || (tmpl.category === 'bentang' ? 6 : 3);
}

function loadCustomTemplatesSync(): TemplateItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS_TEMPLAT.TEMPLATES);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore storage read error
  }
  return [];
}

function loadCustomUnsurSync(): UnsurStockItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS_TEMPLAT.UNSUR);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // ignore storage read error
  }
  return [];
}

export function openTemplatBottomSheet(
  options: OpenTemplatBottomSheetOptions
): void {
  const { currentModule, onSelectTemplate, onClose } = options;
  const { scrollArea, closeSheet } = createBottomSheetScaffold(onClose);

  type TemplatFilterCat = 'semua' | 'muatnaik' | 'layar' | 'surat' | 'bentang' | 'lembar' | 'pilihan';
  let customTemplates = loadCustomTemplatesSync();
  const selectedCustomTemplateIds = new Set<string>();
  let searchQuery = '';
  let filterCat: TemplatFilterCat = currentModule === 'layar' ? 'layar' : 'semua';
  let showFilters = currentModule === 'layar';

  const stickyHeader = document.createElement('div');
  stickyHeader.className = 'cbs-sticky-header';
  stickyHeader.innerHTML = `
    <div class="cbs-title-row">
      <h2 class="cbs-title">Pilih Templat</h2>
      <div style="display:flex;align-items:center;gap:8px;">
        <button type="button" class="cbs-delete-btn" style="padding:6px 12px;border-radius:10px;border:1px solid #fecdd3;background:#fff1f2;color:#be123c;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;" title="Padam templat yang dimuat naik oleh pengguna">
          <span>Padam</span>
        </button>
        <button type="button" class="cbs-close-btn" aria-label="Tutup">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>
    <div class="cbs-search-pill">
      <span class="cbs-search-icon" aria-hidden="true">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      </span>
      <input type="search" class="cbs-search-input" placeholder="Cari templat..." aria-label="Cari templat" />
      <button type="button" class="cbs-filter-btn" title="Tapis templat" aria-label="Tapis templat">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
      </button>
    </div>
    <div class="cbs-chip-strip ${showFilters ? '' : 'cbs-hidden'}" role="tablist" aria-label="Penapis templat"></div>
  `;

  const grid = document.createElement('div');
  grid.className = 'cbs-template-grid';

  scrollArea.appendChild(stickyHeader);
  scrollArea.appendChild(grid);

  const closeBtn = stickyHeader.querySelector(
    '.cbs-close-btn'
  ) as HTMLButtonElement;
  const deleteBtn = stickyHeader.querySelector(
    '.cbs-delete-btn'
  ) as HTMLButtonElement;
  const searchInput = stickyHeader.querySelector(
    '.cbs-search-input'
  ) as HTMLInputElement;
  const filterBtn = stickyHeader.querySelector(
    '.cbs-filter-btn'
  ) as HTMLButtonElement;
  const filterStrip = stickyHeader.querySelector(
    '.cbs-chip-strip'
  ) as HTMLDivElement;

  const updateDeleteBtnUI = () => {
    const count = selectedCustomTemplateIds.size;
    deleteBtn.innerHTML = `<span>Padam${count > 0 ? ` (${count})` : ''}</span>`;
    if (count > 0) {
      deleteBtn.style.background = '#e11d48';
      deleteBtn.style.color = '#ffffff';
      deleteBtn.style.borderColor = '#e11d48';
    } else {
      deleteBtn.style.background = '#fff1f2';
      deleteBtn.style.color = '#be123c';
      deleteBtn.style.borderColor = '#fecdd3';
    }
  };

  const persistCustomTemplates = (next: TemplateItem[]) => {
    customTemplates = next;
    void writeTemplatIdb(STORAGE_KEYS_TEMPLAT.TEMPLATES, next);
    try {
      localStorage.setItem(STORAGE_KEYS_TEMPLAT.TEMPLATES, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const renderFilterChips = () => {
    const filterChips: Array<{
      id: TemplatFilterCat;
      label: string;
    }> = [
      { id: 'semua', label: 'Semua' },
      ...(customTemplates.length > 0
        ? [{ id: 'muatnaik' as TemplatFilterCat, label: `Muat Naik (${customTemplates.length})` }]
        : []),
      { id: 'layar', label: 'Video Layar' },
      { id: 'surat', label: 'Surat' },
      { id: 'bentang', label: 'Bentang' },
      { id: 'lembar', label: 'Lembar' },
      { id: 'pilihan', label: 'Pilihan Terbaik' },
    ];

    filterStrip.innerHTML = '';
    for (const chip of filterChips) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cbs-chip${filterCat === chip.id ? ' cbs-chip-active' : ''}`;
      btn.textContent = chip.label;
      btn.addEventListener('click', () => {
        filterCat = chip.id;
        renderFilterChips();
        renderTemplates();
      });
      filterStrip.appendChild(btn);
    }
  };

  const applyTemplateChoice = (tmpl: TemplateItem) => {
    if (tmpl.customData) {
      const stamp = Date.now();
      const cloned = JSON.parse(JSON.stringify(tmpl.customData)) as
        | SavedLembarWork
        | SavedSuratWork
        | SavedBentangWork;
      cloned.id = `${cloned.type}-use-${stamp}`;
      cloned.updatedAt = 'Baru sahaja · Dari Templat';
      if (cloned.type === 'surat') {
        cloned.isBlankSheet = true;
        if (Array.isArray(cloned.pages)) {
          cloned.pages = cloned.pages.map((p, i) => ({
            ...p,
            id: `surat-page-${stamp}-${i + 1}`,
          }));
        }
      } else if (cloned.type === 'lembar') {
        cloned.isBlankSheet = true;
        if (Array.isArray(cloned.sheets)) {
          cloned.sheets = cloned.sheets.map((s, i) => ({
            ...s,
            id: `lembar-sheet-${stamp}-${i + 1}`,
          }));
        }
      } else if (cloned.type === 'bentang') {
        cloned.isBlankDeck = true;
        if (Array.isArray(cloned.slides)) {
          cloned.slides = cloned.slides.map((s, i) => ({
            ...s,
            id: `bentang-slide-${stamp}-${i + 1}`,
          }));
        }
      }
      closeSheet();
      onSelectTemplate(cloned, tmpl);
      return;
    }

    if (tmpl.category === 'kad') {
      closeSheet();
      return;
    }

    const generated = buildFullTemplateContent(
      tmpl.id,
      tmpl.category,
      tmpl.title,
      tmpl.description
    );
    if (generated.type === 'kad') {
      closeSheet();
      return;
    }
    closeSheet();
    onSelectTemplate(generated, tmpl);
  };

  const renderTemplates = () => {
    const customIdSet = new Set(customTemplates.map((t) => t.id));
    const combined = [...customTemplates, ...ALL_30_TEMPLATES].filter(
      (t) => t.category !== 'kad'
    );
    // Prioritize templates matching the module where user clicked "Templat"
    const prioritized = [...combined].sort((a, b) => {
      if (
        currentModule === 'surat' ||
        currentModule === 'lembar' ||
        currentModule === 'bentang'
      ) {
        const aMatch = a.category === currentModule ? 0 : 1;
        const bMatch = b.category === currentModule ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
      }
      return 0;
    });

    const q = searchQuery.trim().toLowerCase();
    const filtered = prioritized.filter((tmpl) => {
      if (filterCat === 'muatnaik' && !customIdSet.has(tmpl.id)) return false;
      if (filterCat === 'pilihan' && !tmpl.isFeatured) return false;
      if (
        filterCat !== 'semua' &&
        filterCat !== 'pilihan' &&
        filterCat !== 'muatnaik' &&
        tmpl.category !== filterCat
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tmpl.title.toLowerCase().includes(q) ||
        tmpl.description.toLowerCase().includes(q) ||
        tmpl.badge.toLowerCase().includes(q) ||
        tmpl.category.toLowerCase().includes(q)
      );
    });

    grid.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cbs-empty';
      empty.textContent = 'Tiada templat sepadan dijumpai.';
      grid.appendChild(empty);
      return;
    }

    for (const tmpl of filtered) {
      const isUserUploaded = customIdSet.has(tmpl.id);
      const isChecked = isUserUploaded && selectedCustomTemplateIds.has(tmpl.id);

      const itemWrap = document.createElement('div');
      itemWrap.className = 'cbs-template-item';

      const card = document.createElement('div');
      card.className = 'cbs-template-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', tmpl.title);
      card.title = tmpl.title;
      if (isChecked) {
        card.style.borderColor = '#e11d48';
        card.style.boxShadow = '0 0 0 2px rgba(225, 29, 72, 0.3)';
      }

      const svgMarkup = buildTemplateThumbnailSvgMarkup(
        tmpl.id,
        tmpl.category === 'kad' ? 'surat' : tmpl.category,
        tmpl.title,
        tmpl.badge,
        `cbs_${tmpl.id}`
      );
      const thumbUrl = svgToDataUri(svgMarkup);
      const count = getTemplatePageCount(tmpl);

      card.innerHTML = `
        <img class="cbs-template-thumb" src="${thumbUrl}" alt="${escapeHtml(
        tmpl.title
      )}" loading="lazy" />
        <span class="cbs-card-page-badge" title="${count} helaian">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          <span>${count}</span>
        </span>
        ${
          tmpl.isFeatured
            ? `<span class="cbs-card-thumb-badge" title="Templat Pilihan Terbaik">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 20h2c.55 0 1-.45 1-1v-9c0-.55-.45-1-1-1H2v11zm19.83-7.12c.11-.25.17-.52.17-.8V11c0-1.1-.9-2-2-2h-5.5l.92-4.65c.05-.22.02-.46-.08-.66a4.8 4.8 0 0 0-.88-1.22L14 2 7.59 8.41C7.21 8.79 7 9.3 7 9.83v7.84A2.34 2.34 0 0 0 9.34 20h8.11c.7 0 1.36-.37 1.72-.97l2.66-6.15z"/></svg>
              </span>`
            : ''
        }
      `;

      // Checkbox ONLY for user-uploaded templates
      if (isUserUploaded) {
        const chkLabel = document.createElement('label');
        chkLabel.style.position = 'absolute';
        chkLabel.style.top = '6px';
        chkLabel.style.left = '6px';
        chkLabel.style.zIndex = '5';
        chkLabel.style.display = 'inline-flex';
        chkLabel.style.alignItems = 'center';
        chkLabel.style.gap = '4px';
        chkLabel.style.padding = '3px 7px';
        chkLabel.style.borderRadius = '6px';
        chkLabel.style.background = 'rgba(255,255,255,0.95)';
        chkLabel.style.border = '1px solid #cbd5e1';
        chkLabel.style.fontSize = '10px';
        chkLabel.style.fontWeight = '700';
        chkLabel.style.color = '#be123c';
        chkLabel.style.cursor = 'pointer';

        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = isChecked;
        chk.style.cursor = 'pointer';
        chk.style.accentColor = '#e11d48';
        chk.addEventListener('change', () => {
          if (chk.checked) {
            selectedCustomTemplateIds.add(tmpl.id);
          } else {
            selectedCustomTemplateIds.delete(tmpl.id);
          }
          updateDeleteBtnUI();
          renderTemplates();
        });

        const chkText = document.createElement('span');
        chkText.textContent = 'Pilih';
        chkLabel.appendChild(chk);
        chkLabel.appendChild(chkText);
        chkLabel.addEventListener('click', (ev) => ev.stopPropagation());
        card.appendChild(chkLabel);
      }

      card.addEventListener('click', () => applyTemplateChoice(tmpl));

      const caption = document.createElement('div');
      caption.className = 'cbs-template-caption';
      caption.textContent = tmpl.title;

      itemWrap.appendChild(card);
      itemWrap.appendChild(caption);
      grid.appendChild(itemWrap);
    }
  };

  deleteBtn.addEventListener('click', () => {
    const customIdSet = new Set(customTemplates.map((t) => t.id));
    const toDelete = Array.from(selectedCustomTemplateIds).filter((id) =>
      customIdSet.has(id)
    );
    if (toDelete.length === 0) {
      if (customTemplates.length > 0) {
        showFilters = true;
        filterBtn.classList.add('cbs-active');
        filterStrip.classList.remove('cbs-hidden');
        filterCat = 'muatnaik';
        renderFilterChips();
        renderTemplates();
      }
      return;
    }
    const delSet = new Set(toDelete);
    const next = customTemplates.filter((t) => !delSet.has(t.id));
    selectedCustomTemplateIds.clear();
    persistCustomTemplates(next);
    if (next.length === 0 && filterCat === 'muatnaik') {
      filterCat = 'semua';
    }
    updateDeleteBtnUI();
    renderFilterChips();
    renderTemplates();
  });

  closeBtn.addEventListener('click', closeSheet);
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderTemplates();
  });
  filterBtn.addEventListener('click', () => {
    showFilters = !showFilters;
    filterBtn.classList.toggle('cbs-active', showFilters);
    filterStrip.classList.toggle('cbs-hidden', !showFilters);
  });

  updateDeleteBtnUI();
  renderFilterChips();
  renderTemplates();

  // Hydrate any custom templates persisted in IndexedDB
  void readTemplatIdb<TemplateItem[]>(STORAGE_KEYS_TEMPLAT.TEMPLATES).then(
    (idbTmpls) => {
      if (Array.isArray(idbTmpls) && idbTmpls.length > 0) {
        customTemplates = idbTmpls;
        renderFilterChips();
        renderTemplates();
      }
    }
  );
}

// =========================================================================
// UNSUR DSLR 250 REALISTIC PHOTO CATALOG
// =========================================================================

function buildUnsurCatalog(customAssets: UnsurStockItem[]): UnsurCatalogEntry[] {
  const entries: UnsurCatalogEntry[] = [];

  // 1. Custom uploaded photos (if any)
  for (const item of customAssets) {
    if (item.imageUrl) {
      entries.push({
        id: item.id,
        title: item.title,
        description: item.description,
        category: 'Foto',
        dslrCategoryId: 'muatnaik',
        dslrCategoryLabel: 'Muat Naik',
        keywords: `${item.title} ${item.description} ${item.categoryLabel} foto muatnaik`.toLowerCase(),
        transparentBg: false,
        imageUrl: item.imageUrl,
        fullImageUrl: item.imageUrl,
        viewBoxWidth: 1200,
        viewBoxHeight: 800,
      });
    }
  }

  // 2. Exact 250 DSLR Photorealistic Stock Photos (25 Categories x 10 Photos, Zero Cartoons/Vectors)
  for (const photo of UNSUR_DSLR_250_ASSETS) {
    entries.push({
      id: photo.id,
      title: photo.title,
      description: photo.description,
      category: 'Foto',
      dslrCategoryId: photo.category,
      dslrCategoryLabel: photo.categoryLabel,
      keywords: photo.keywords,
      transparentBg: false,
      imageUrl: photo.imageUrl,
      fullImageUrl: photo.fullImageUrl,
      fallbackUrl: photo.fallbackUrl,
      viewBoxWidth: 1200,
      viewBoxHeight: 800,
    });
  }

  return entries;
}

async function svgMarkupToPngDataUrl(
  svgMarkup: string,
  outWidth: number,
  outHeight: number,
  transparentBg: boolean
): Promise<{ dataUrl: string; width: number; height: number }> {
  const svgDataUri = svgToDataUri(svgMarkup);
  if (typeof document === 'undefined') {
    return { dataUrl: svgDataUri, width: outWidth, height: outHeight };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = outWidth;
        canvas.height = outHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: svgDataUri, width: outWidth, height: outHeight });
          return;
        }
        if (!transparentBg) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, outWidth, outHeight);
        } else {
          ctx.clearRect(0, 0, outWidth, outHeight);
        }
        ctx.drawImage(img, 0, 0, outWidth, outHeight);
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: outWidth,
          height: outHeight,
        });
      } catch {
        resolve({ dataUrl: svgDataUri, width: outWidth, height: outHeight });
      }
    };
    img.onerror = () =>
      resolve({ dataUrl: svgDataUri, width: outWidth, height: outHeight });
    img.src = svgDataUri;
  });
}

function probeImageDimensionsWithFallback(
  primaryUrl: string,
  fallbackUrl?: string
): Promise<{ url: string; width: number; height: number }> {
  return new Promise((resolve) => {
    const tryLoad = (url: string, isSecondTry: boolean) => {
      const img = new Image();
      if (/^https?:\/\//i.test(url)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        resolve({
          url,
          width: img.naturalWidth || 1200,
          height: img.naturalHeight || 800,
        });
      };
      img.onerror = () => {
        if (!isSecondTry && fallbackUrl && fallbackUrl !== url) {
          tryLoad(fallbackUrl, true);
        } else {
          resolve({ url: fallbackUrl || url, width: 1200, height: 800 });
        }
      };
      img.src = url;
    };
    tryLoad(primaryUrl, false);
  });
}

export function openUnsurBottomSheet(
  options: OpenUnsurBottomSheetOptions
): void {
  const { onSelectUnsur, onClose } = options;
  const { scrollArea, closeSheet } = createBottomSheetScaffold(onClose);

  scrollArea.style.fontFamily = 'Arial, Helvetica, sans-serif';
  scrollArea.style.backgroundColor = '#FFFFFF';
  scrollArea.style.color = '#000000';

  let customAssets = loadCustomUnsurSync();
  const selectedCustomUnsurIds = new Set<string>();
  let catalog = buildUnsurCatalog(customAssets);
  let activeCategory = 'all';
  let searchQuery = '';

  const stickyHeader = document.createElement('div');
  stickyHeader.className = 'cbs-sticky-header';
  stickyHeader.style.backgroundColor = '#FFFFFF';
  stickyHeader.style.fontFamily = 'Arial, Helvetica, sans-serif';
  stickyHeader.innerHTML = `
    <div class="cbs-title-row">
      <div>
        <h2 class="cbs-title" style="color:#000000;font-family:Arial,Helvetica,sans-serif;">Unsur · Pustaka 250 Foto DSLR</h2>
        <p style="margin:2px 0 0;font-size:11px;color:#1e3a8a;font-weight:700;">25 Kategori · 10 Foto Realistik DSLR / Kategori · Klik untuk sisip terus</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button type="button" class="cbs-delete-btn" style="padding:6px 12px;border-radius:10px;border:1px solid #fecdd3;background:#fff1f2;color:#be123c;font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;" title="Padam unsur yang dimuat naik oleh pengguna">
          <span>Padam</span>
        </button>
        <button type="button" class="cbs-close-btn" aria-label="Tutup" style="color:#000000;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>
    <div class="cbs-search-pill" style="background:#FFFFFF;border:1px solid #cbd5e1;">
      <span class="cbs-search-icon" aria-hidden="true" style="color:#1e3a8a;">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      </span>
      <input type="search" class="cbs-search-input" placeholder="Cari 250 foto DSLR (nature, marble, studio, coffee, astronomy...)" aria-label="Cari foto unsur DSLR" style="color:#000000;font-family:Arial,Helvetica,sans-serif;" />
    </div>
    <div class="cbs-chip-strip" role="tablist" aria-label="Kategori unsur DSLR"></div>
  `;

  const grid = document.createElement('div');
  grid.className = 'cbs-unsur-grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(128px, 1fr))';
  grid.style.gap = '10px';

  scrollArea.appendChild(stickyHeader);
  scrollArea.appendChild(grid);

  const closeBtn = stickyHeader.querySelector(
    '.cbs-close-btn'
  ) as HTMLButtonElement;
  const deleteBtn = stickyHeader.querySelector(
    '.cbs-delete-btn'
  ) as HTMLButtonElement;
  const searchInput = stickyHeader.querySelector(
    '.cbs-search-input'
  ) as HTMLInputElement;
  const chipStrip = stickyHeader.querySelector(
    '.cbs-chip-strip'
  ) as HTMLDivElement;

  const updateDeleteBtnUI = () => {
    const count = selectedCustomUnsurIds.size;
    deleteBtn.innerHTML = `<span>Padam${count > 0 ? ` (${count})` : ''}</span>`;
    if (count > 0) {
      deleteBtn.style.background = '#e11d48';
      deleteBtn.style.color = '#ffffff';
      deleteBtn.style.borderColor = '#e11d48';
    } else {
      deleteBtn.style.background = '#fff1f2';
      deleteBtn.style.color = '#be123c';
      deleteBtn.style.borderColor = '#fecdd3';
    }
  };

  const persistCustomUnsur = (next: UnsurStockItem[]) => {
    customAssets = next;
    catalog = buildUnsurCatalog(customAssets);
    void writeTemplatIdb(STORAGE_KEYS_TEMPLAT.UNSUR, next);
    try {
      localStorage.setItem(STORAGE_KEYS_TEMPLAT.UNSUR, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const getCategoryChips = () => {
    const chips: Array<{ id: string; label: string }> = [
      { id: 'all', label: `Semua (${catalog.length})` },
    ];
    if (customAssets.length > 0) {
      chips.push({ id: 'muatnaik', label: `Muat Naik (${customAssets.length})` });
    }
    for (const c of UNSUR_DSLR_25_CATEGORIES) {
      chips.push({ id: c.id, label: c.label });
    }
    return chips;
  };

  const renderCategoryChips = () => {
    chipStrip.innerHTML = '';
    for (const cat of getCategoryChips()) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.setAttribute('role', 'tab');
      const isSelected = activeCategory === cat.id;
      chip.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      chip.className = 'cbs-chip';
      chip.style.fontFamily = 'Arial, Helvetica, sans-serif';
      chip.style.borderRadius = '8px';
      chip.style.backgroundColor = isSelected ? '#1e3a8a' : '#FFFFFF';
      chip.style.color = isSelected ? '#FFFFFF' : '#000000';
      chip.style.border = isSelected ? '1px solid #1e3a8a' : '1px solid #cbd5e1';
      chip.textContent = cat.label;
      chip.addEventListener('click', () => {
        activeCategory = cat.id;
        renderCategoryChips();
        renderUnsurGrid();
      });
      chipStrip.appendChild(chip);
    }
  };

  const handleSelectItem = async (entry: UnsurCatalogEntry) => {
    const targetUrl = entry.fullImageUrl || entry.imageUrl;
    if (targetUrl) {
      const probed = await probeImageDimensionsWithFallback(targetUrl, entry.fallbackUrl);
      closeSheet();
      onSelectUnsur({
        dataUrl: probed.url,
        title: entry.title,
        category: 'Foto',
        width: probed.width,
        height: probed.height,
      });
      return;
    }

    const svgMarkup = entry.svgMarkup || '';
    const outW = (entry.viewBoxWidth || 120) * 4;
    const outH = (entry.viewBoxHeight || 120) * 4;
    const converted = await svgMarkupToPngDataUrl(
      svgMarkup,
      outW,
      outH,
      entry.transparentBg
    );
    closeSheet();
    onSelectUnsur({
      dataUrl: converted.dataUrl,
      title: entry.title,
      category: entry.category,
      width: converted.width,
      height: converted.height,
    });
  };

  const renderUnsurGrid = () => {
    const customIdSet = new Set(customAssets.map((a) => a.id));
    const q = searchQuery.trim().toLowerCase();
    const filtered = catalog.filter((item) => {
      if (activeCategory !== 'all' && item.dslrCategoryId !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return item.keywords.includes(q);
    });

    grid.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cbs-empty';
      empty.style.color = '#000000';
      empty.textContent = 'Tiada foto DSLR sepadan dijumpai.';
      grid.appendChild(empty);
      return;
    }

    for (const entry of filtered) {
      const isUserUploaded =
        customIdSet.has(entry.id) || entry.dslrCategoryId === 'muatnaik';
      const isChecked = isUserUploaded && selectedCustomUnsurIds.has(entry.id);

      const box = document.createElement('div');
      box.className = 'cbs-unsur-box';
      box.setAttribute('role', 'button');
      box.setAttribute('tabindex', '0');
      box.style.backgroundColor = '#FFFFFF';
      box.style.border = isChecked ? '2px solid #e11d48' : '1px solid #e2e8f0';
      box.style.borderRadius = '10px';
      box.style.padding = '4px';
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      box.style.alignItems = 'stretch';
      box.style.aspectRatio = 'auto';
      box.style.gap = '4px';
      box.title = `${entry.title} — ${entry.description || ''}`;
      box.setAttribute('aria-label', entry.title);

      const frame = document.createElement('div');
      frame.style.position = 'relative';
      frame.style.width = '100%';
      frame.style.aspectRatio = '3 / 2';
      frame.style.overflow = 'hidden';
      frame.style.borderRadius = '7px';
      frame.style.backgroundColor = '#f1f5f9';

      const img = document.createElement('img');
      img.className = 'cbs-unsur-media';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      img.style.display = 'block';
      img.loading = 'lazy';
      img.crossOrigin = 'anonymous';
      img.alt = entry.title;
      img.src = entry.imageUrl || '';
      img.onerror = () => {
        if (entry.fallbackUrl && !img.dataset.dslrFb) {
          img.dataset.dslrFb = '1';
          img.src = entry.fallbackUrl;
        }
      };

      frame.appendChild(img);

      // Checkbox strictly ONLY for user-uploaded Unsur photos
      if (isUserUploaded) {
        const chkLabel = document.createElement('label');
        chkLabel.style.position = 'absolute';
        chkLabel.style.top = '5px';
        chkLabel.style.left = '5px';
        chkLabel.style.zIndex = '5';
        chkLabel.style.display = 'inline-flex';
        chkLabel.style.alignItems = 'center';
        chkLabel.style.gap = '3px';
        chkLabel.style.padding = '2px 6px';
        chkLabel.style.borderRadius = '5px';
        chkLabel.style.background = 'rgba(255,255,255,0.95)';
        chkLabel.style.border = '1px solid #cbd5e1';
        chkLabel.style.fontSize = '10px';
        chkLabel.style.fontWeight = '700';
        chkLabel.style.color = '#be123c';
        chkLabel.style.cursor = 'pointer';

        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = isChecked;
        chk.style.cursor = 'pointer';
        chk.style.accentColor = '#e11d48';
        chk.addEventListener('change', () => {
          if (chk.checked) {
            selectedCustomUnsurIds.add(entry.id);
          } else {
            selectedCustomUnsurIds.delete(entry.id);
          }
          updateDeleteBtnUI();
          renderUnsurGrid();
        });

        const chkText = document.createElement('span');
        chkText.textContent = 'Pilih';
        chkLabel.appendChild(chk);
        chkLabel.appendChild(chkText);
        chkLabel.addEventListener('click', (ev) => ev.stopPropagation());
        frame.appendChild(chkLabel);
      }

      const label = document.createElement('span');
      label.textContent = entry.title;
      label.style.fontSize = '11px';
      label.style.fontWeight = '700';
      label.style.color = '#000000';
      label.style.fontFamily = 'Arial, Helvetica, sans-serif';
      label.style.textAlign = 'left';
      label.style.whiteSpace = 'nowrap';
      label.style.overflow = 'hidden';
      label.style.textOverflow = 'ellipsis';
      label.style.padding = '0 2px 2px';

      box.appendChild(frame);
      box.appendChild(label);
      box.addEventListener('click', () => {
        void handleSelectItem(entry);
      });
      grid.appendChild(box);
    }
  };

  deleteBtn.addEventListener('click', () => {
    const customIdSet = new Set(customAssets.map((a) => a.id));
    const toDelete = Array.from(selectedCustomUnsurIds).filter((id) =>
      customIdSet.has(id)
    );
    if (toDelete.length === 0) {
      if (customAssets.length > 0) {
        activeCategory = 'muatnaik';
        renderCategoryChips();
        renderUnsurGrid();
      }
      return;
    }
    const delSet = new Set(toDelete);
    const next = customAssets.filter((a) => !delSet.has(a.id));
    selectedCustomUnsurIds.clear();
    persistCustomUnsur(next);
    if (next.length === 0 && activeCategory === 'muatnaik') {
      activeCategory = 'all';
    }
    updateDeleteBtnUI();
    renderCategoryChips();
    renderUnsurGrid();
  });

  closeBtn.addEventListener('click', closeSheet);
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    renderUnsurGrid();
  });

  updateDeleteBtnUI();
  renderCategoryChips();
  renderUnsurGrid();

  // Hydrate any custom uploaded photos persisted in IndexedDB
  void readTemplatIdb<UnsurStockItem[]>(STORAGE_KEYS_TEMPLAT.UNSUR).then(
    (idbUnsur) => {
      if (Array.isArray(idbUnsur) && idbUnsur.length > 0) {
        customAssets = idbUnsur;
        catalog = buildUnsurCatalog(customAssets);
        renderCategoryChips();
        renderUnsurGrid();
      }
    }
  );
}
