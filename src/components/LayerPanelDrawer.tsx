import React, { useEffect, useRef, useState } from 'react';
import {
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Plus,
  Trash2,
  GripVertical,
  Image as ImageIcon,
  Shapes,
  Brush,
  Type,
  ArrowRight,
  Combine,
  CornerDownRight,
  Link2,
  Unlink2,
  Folder,
  FolderOpen,
  FolderPlus,
  Ungroup,
  ChevronRight,
  ChevronDown,
  Copy,
  X,
} from 'lucide-react';
import { LukisBlendMode } from '../types/pejabat';

export interface WorkspaceLayerEntry {
  id: string;
  name: string;
  kind:
    | 'background'
    | 'paint'
    | 'gradient'
    | 'colorfill'
    | 'photo'
    | 'shape'
    | 'arrow'
    | 'textart'
    | 'taipteks'
    | 'adjustment'
    | 'group';
  visible: boolean;
  locked: boolean;
  zIndex: number;
  isProtected?: boolean;
  canDelete?: boolean;
  opacityPct?: number; // transparency 0 (100% opaque) .. 100 (0% opaque)
  blendMode?: LukisBlendMode;
  clippingMask?: boolean;
  isClipped?: boolean;
  clippingActive?: boolean;
  clippingBaseName?: string;
  maskThumbnailUrl?: string;
  maskLinked?: boolean;
  isMaskEditing?: boolean;
  previewCss?: string;
  previewImageUrl?: string;
  fillColor?: string;
  isGroupCollapsed?: boolean;
  groupMemberCount?: number;
  parentGroupId?: string;
}

interface LayerPanelDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  layers: WorkspaceLayerEntry[];
  activeLayerId: string;
  onSelectLayer: (layerId: string) => void;
  onSelectLayerMask?: (layerId: string) => void;
  onToggleVisibility: (layerId: string) => void;
  onToggleLock: (layerId: string) => void;
  onToggleClippingMask?: (layerId: string) => void;
  onChangeBlendMode?: (layerId: string, mode: LukisBlendMode) => void;
  onChangeOpacityPct?: (layerId: string, opacityPct: number) => void;
  onAddLayer: () => void;
  onAddColorFillLayer?: () => void;
  onDuplicateLayers?: (layerIds: string[]) => void;
  onEditColorFill?: (layerId: string) => void;
  onAddOrToggleMask?: (layerId: string) => void;
  onAddAdjustmentLayer?: () => void;
  onToggleMaskLink?: (layerId: string) => void;
  onDeleteLayer: (layerId: string) => void;
  onMoveLayer: (layerId: string, direction: 'up' | 'down') => void;
  onReorderLayers?: (fromIndex: number, toIndex: number) => void;
  onMergeLayers?: (layerIds: string[]) => void;
  onGroupLayers?: (layerIds: string[]) => void;
  onUngroupLayer?: (groupLayerId: string) => void;
  onToggleGroupCollapse?: (groupLayerId: string) => void;
  checkedLayerIds?: string[];
  onCheckedLayerIdsChange?: (ids: string[]) => void;
  contextSubtitle?: string;
  bottomClearancePx?: number;
}

const MaskSquareCircleIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="3" width="14" height="12" rx="2.5" />
    <circle cx="9" cy="9" r="3.4" fill="currentColor" stroke="none" />
  </svg>
);

export const LayerPanelDrawer: React.FC<LayerPanelDrawerProps> = ({
  isOpen,
  onClose,
  layers,
  activeLayerId,
  onSelectLayer,
  onSelectLayerMask,
  onToggleVisibility,
  onToggleLock,
  onToggleClippingMask,
  onChangeBlendMode,
  onChangeOpacityPct,
  onAddLayer,
  onAddColorFillLayer,
  onDuplicateLayers,
  onEditColorFill,
  onAddOrToggleMask,
  onAddAdjustmentLayer,
  onToggleMaskLink,
  onDeleteLayer,
  onMoveLayer,
  onReorderLayers,
  onMergeLayers,
  onGroupLayers,
  onUngroupLayer,
  onToggleGroupCollapse,
  checkedLayerIds: controlledCheckedLayerIds,
  onCheckedLayerIdsChange,
  contextSubtitle,
  bottomClearancePx,
}) => {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [internalCheckedLayerIds, setInternalCheckedLayerIds] = useState<
    string[]
  >([]);
  const isCheckedControlled = controlledCheckedLayerIds !== undefined;
  const checkedLayerIds = isCheckedControlled
    ? controlledCheckedLayerIds
    : internalCheckedLayerIds;
  const setCheckedLayerIds = (
    updater: string[] | ((prev: string[]) => string[])
  ) => {
    const next =
      typeof updater === 'function' ? updater(checkedLayerIds) : updater;
    if (isCheckedControlled) {
      onCheckedLayerIdsChange?.(next);
    } else {
      setInternalCheckedLayerIds(next);
    }
  };
  const [confirmDeleteLayerId, setConfirmDeleteLayerId] = useState<string | null>(
    null
  );
  const [mergeHint, setMergeHint] = useState<string | null>(null);
  const [showAddLayerMenu, setShowAddLayerMenu] = useState(false);
  const addLayerMenuRef = useRef<HTMLDivElement | null>(null);

  // Draggable card offset state (Pointer Events + touch-action: none)
  const cardRef = useRef<HTMLElement | null>(null);
  const [panelOffset, setPanelOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Pointer-based touch/mouse reorder for the ⋮⋮ handle
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const touchReorderRef = useRef<{
    active: boolean;
    fromIndex: number;
    currentOverIndex: number;
  }>({ active: false, fromIndex: -1, currentOverIndex: -1 });

  useEffect(() => {
    const validIds = new Set(layers.map((l) => l.id));
    if (checkedLayerIds.some((id) => !validIds.has(id))) {
      setCheckedLayerIds(checkedLayerIds.filter((id) => validIds.has(id)));
    }
    if (confirmDeleteLayerId && !validIds.has(confirmDeleteLayerId)) {
      setConfirmDeleteLayerId(null);
    }
  }, [layers, confirmDeleteLayerId]);

  useEffect(() => {
    if (!isOpen) return;
    const clampPanel = () => {
      const el = cardRef.current;
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();
      setPanelOffset((prev) => {
        let nx = prev.x;
        let ny = prev.y;
        if (rect.left < 6) nx += 6 - rect.left;
        if (rect.right > vw - 6) nx -= rect.right - (vw - 6);
        if (rect.top < 6) ny += 6 - rect.top;
        if (rect.bottom > vh - 6) ny -= rect.bottom - (vh - 6);
        return nx === prev.x && ny === prev.y ? prev : { x: nx, y: ny };
      });
    };
    window.addEventListener('resize', clampPanel);
    return () => window.removeEventListener('resize', clampPanel);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setShowAddLayerMenu(false);
      return;
    }
    if (!showAddLayerMenu) return;
    const handleOutsideClick = (ev: MouseEvent | TouchEvent) => {
      const target = ev.target as Node | null;
      if (
        addLayerMenuRef.current &&
        target &&
        !addLayerMenuRef.current.contains(target)
      ) {
        setShowAddLayerMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isOpen, showAddLayerMenu]);

  if (!isOpen) return null;

  const activeLayer = layers.find((l) => l.id === activeLayerId);
  const layerToDelete = confirmDeleteLayerId
    ? layers.find((l) => l.id === confirmDeleteLayerId)
    : null;

  const activeTransparencyPct = Math.max(
    0,
    Math.min(100, activeLayer?.opacityPct ?? 0)
  );
  const activeOpacityPct = Math.round(100 - activeTransparencyPct);
  const activeBlendMode: LukisBlendMode = activeLayer?.blendMode || 'normal';

  const toggleCheckedLayer = (layerId: string) => {
    setMergeHint(null);
    setCheckedLayerIds((prev) =>
      prev.includes(layerId)
        ? prev.filter((id) => id !== layerId)
        : [...prev, layerId]
    );
  };

  const handleClickMerge = () => {
    if (checkedLayerIds.length < 2) {
      setMergeHint('Pilih sekurang-kurangnya 2 layer untuk digabung.');
      return;
    }
    setMergeHint(null);
    onMergeLayers?.(checkedLayerIds);
    setCheckedLayerIds([]);
  };

  const handleClickGroup = () => {
    if (checkedLayerIds.length < 2) {
      setMergeHint('Pilih sekurang-kurangnya 2 layer untuk dikumpul.');
      return;
    }
    setMergeHint(null);
    onGroupLayers?.(checkedLayerIds);
    setCheckedLayerIds([]);
  };

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select')) return;
    e.preventDefault();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: panelOffset.x,
      origY: panelOffset.y,
    };

    const onMove = (ev: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = ev.clientX - dragStateRef.current.startX;
      const dy = ev.clientY - dragStateRef.current.startY;
      const el = cardRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = el?.offsetWidth || 320;
      const h = el?.offsetHeight || 420;
      let nextX = dragStateRef.current.origX + dx;
      let nextY = dragStateRef.current.origY + dy;
      const maxLeftShift = -(vw - w - 12);
      nextX = Math.max(maxLeftShift, Math.min(12, nextX));
      if (typeof bottomClearancePx === 'number') {
        const safeBottom = Math.max(60, bottomClearancePx);
        const minUpShift = -Math.max(44, vh - safeBottom - h - 12);
        const maxDownShift = Math.max(0, safeBottom - 12);
        nextY = Math.max(minUpShift, Math.min(maxDownShift, nextY));
      } else {
        nextY = Math.max(-44, Math.min(vh - Math.min(h, 160), nextY));
      }
      setPanelOffset({ x: Math.round(nextX), y: Math.round(nextY) });
    };

    const onUp = () => {
      dragStateRef.current.active = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleHandlePointerDown = (
    index: number,
    e: React.PointerEvent<HTMLSpanElement>
  ) => {
    // Let desktop HTML5 drag work for mouse, and use Pointer Events for touch/stylus
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    touchReorderRef.current = {
      active: true,
      fromIndex: index,
      currentOverIndex: index,
    };
    setDragIndex(index);
    setDragOverIndex(index);

    const onMove = (ev: PointerEvent) => {
      if (!touchReorderRef.current.active) return;
      const y = ev.clientY;
      let hovered = touchReorderRef.current.currentOverIndex;
      for (let i = 0; i < rowRefs.current.length; i++) {
        const r = rowRefs.current[i]?.getBoundingClientRect();
        if (r && y >= r.top && y <= r.bottom) {
          hovered = i;
          break;
        }
      }
      if (hovered !== touchReorderRef.current.currentOverIndex) {
        touchReorderRef.current.currentOverIndex = hovered;
        setDragOverIndex(hovered);
      }
    };

    const onUp = () => {
      const { fromIndex, currentOverIndex } = touchReorderRef.current;
      touchReorderRef.current.active = false;
      setDragIndex(null);
      setDragOverIndex(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (fromIndex !== currentOverIndex && fromIndex >= 0 && currentOverIndex >= 0) {
        if (onReorderLayers) {
          onReorderLayers(fromIndex, currentOverIndex);
        } else {
          const dir = currentOverIndex < fromIndex ? 'up' : 'down';
          onMoveLayer(layers[fromIndex].id, dir);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const getLayerTypeLabel = (
    layer: WorkspaceLayerEntry,
    isActive: boolean
  ): string => {
    const base =
      layer.kind === 'background'
        ? 'Dasar'
        : layer.kind === 'group'
        ? `Kumpulan · ${layer.groupMemberCount ?? 0} item`
        : layer.kind === 'gradient'
        ? 'Cerun'
        : layer.kind === 'colorfill'
        ? 'Isian Warna'
        : layer.kind === 'adjustment'
        ? 'Larasan'
        : layer.kind === 'shape'
        ? 'Bentuk'
        : layer.kind === 'photo'
        ? 'Foto'
        : layer.kind === 'arrow'
        ? 'Anak Panah'
        : layer.kind === 'textart' || layer.kind === 'taipteks'
        ? 'Teks'
        : 'Lapisan';
    if (isActive && layer.kind !== 'background') {
      return `${base} · Aktif`;
    }
    return base;
  };

  const renderKindIcon = (
    kind: WorkspaceLayerEntry['kind'],
    isGroupCollapsed?: boolean
  ) => {
    switch (kind) {
      case 'group':
        return isGroupCollapsed ? (
          <Folder className="w-4 h-4 text-[#7C3AED] shrink-0" />
        ) : (
          <FolderOpen className="w-4 h-4 text-[#7C3AED] shrink-0" />
        );
      case 'photo':
        return <ImageIcon className="w-4 h-4 text-[#7C3AED] shrink-0" />;
      case 'shape':
        return <Shapes className="w-4 h-4 text-[#7C3AED] shrink-0" />;
      case 'arrow':
        return <ArrowRight className="w-4 h-4 text-[#7C3AED] shrink-0" />;
      case 'textart':
      case 'taipteks':
        return <Type className="w-4 h-4 text-[#7C3AED] shrink-0" />;
      case 'paint':
        return <Brush className="w-4 h-4 text-[#6D28D9] shrink-0" />;
      case 'gradient':
        return (
          <span
            className="w-4 h-4 rounded-sm bg-gradient-to-br from-[#7C3AED] via-[#EC4899] to-[#F59E0B] border border-purple-200 shrink-0"
            aria-hidden="true"
          />
        );
      case 'colorfill':
        return (
          <span
            className="w-4 h-4 rounded-sm bg-[#9333EA] border border-purple-200 shrink-0"
            aria-hidden="true"
          />
        );
      case 'adjustment':
        return (
          <svg
            viewBox="0 0 16 16"
            className="w-4 h-4 text-[#6D28D9] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 13.5H14" />
            <path d="M2.5 2V13.5" />
            <path d="M3 12C6 12 6.5 4 13.5 3" />
          </svg>
        );
      default:
        return <Layers className="w-4 h-4 text-slate-600 shrink-0" />;
    }
  };

  const hasDynamicBottom = typeof bottomClearancePx === 'number';
  const safeBottomPx = hasDynamicBottom ? Math.max(60, bottomClearancePx) : 0;

  return (
    <aside
      ref={cardRef}
      role="dialog"
      aria-label="Panel Layer"
      onClick={(e) => e.stopPropagation()}
      style={
        hasDynamicBottom
          ? {
              bottom: `calc(var(--app-vv-bottom, 0px) + ${safeBottomPx}px)`,
              maxHeight: `max(204px, calc(var(--app-vv-height, 100dvh) - ${safeBottomPx + 66}px))`,
              transform: `translate3d(${panelOffset.x}px, ${panelOffset.y}px, 0)`,
            }
          : {
              maxHeight: 'calc(var(--app-vv-height, 100dvh) - 120px)',
              transform: `translate3d(${panelOffset.x}px, ${panelOffset.y}px, 0)`,
            }
      }
      className={`fixed ${
        hasDynamicBottom ? '' : 'top-[58px]'
      } right-2.5 sm:right-6 z-[75] w-[312px] sm:w-[356px] max-w-[94vw] flex flex-col bg-[#FCFAFF] border border-purple-200 rounded-2xl shadow-[0_20px_50px_rgba(88,28,135,0.2)] overflow-hidden select-none`}
    >
      {/* 1. Header Bar (Draggable with Pointer Events + touch-action: none) */}
      <div
        onPointerDown={handleHeaderPointerDown}
        title="Seret untuk alih Panel Layer"
        className="bg-white px-3.5 py-2.5 border-b border-purple-100 flex items-center justify-between gap-2 shrink-0 cursor-move touch-none"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-purple-100/90 text-[#7C3AED] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-extrabold text-slate-900 truncate leading-tight">
              Panel Layer • {layers.length}
            </div>
            {contextSubtitle && (
              <div className="text-[11px] font-medium text-slate-500 font-mono tabular-nums truncate">
                {contextSubtitle}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onClose}
          title="Tutup Panel Layer"
          aria-label="Tutup Panel Layer"
          className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-purple-100 text-slate-600 hover:text-[#6D28D9] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Top Layer Control Bar (Blend Mode & Opacity) */}
      <div className="px-3 py-2 bg-[#F8F5FF] border-b border-purple-100 flex items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          <label
            htmlFor="lukis-layer-blend-select"
            className="text-[11px] font-bold text-slate-600 whitespace-nowrap"
          >
            Mod
          </label>
          <select
            id="lukis-layer-blend-select"
            value={activeBlendMode}
            disabled={!activeLayer || activeLayer.locked}
            onChange={(e) => {
              if (!activeLayer) return;
              onChangeBlendMode?.(
                activeLayer.id,
                e.target.value as LukisBlendMode
              );
            }}
            className="h-8 px-2 rounded-lg bg-white border border-purple-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50 cursor-pointer"
          >
            <option value="normal">Normal</option>
            <option value="multiply">Multiply</option>
            <option value="screen">Screen</option>
            <option value="overlay">Overlay</option>
            <option value="soft-light">Soft Light</option>
            <option value="hard-light">Hard Light</option>
            <option value="vivid-light">Vivid Light</option>
          </select>
        </div>

        <div className="flex-1 min-w-0 flex items-center gap-2">
          <label
            htmlFor="lukis-layer-opacity-range"
            className="text-[11px] font-bold text-slate-600 whitespace-nowrap shrink-0"
          >
            Kelegapan
          </label>
          <input
            id="lukis-layer-opacity-range"
            type="range"
            min={0}
            max={100}
            value={activeOpacityPct}
            disabled={!activeLayer || activeLayer.locked}
            onChange={(e) => {
              if (!activeLayer) return;
              const opacityVal = Math.max(
                0,
                Math.min(100, Number(e.target.value))
              );
              onChangeOpacityPct?.(activeLayer.id, 100 - opacityVal);
            }}
            className="w-full h-4 accent-[#7C3AED] cursor-pointer disabled:opacity-40"
          />
          <span className="text-[11px] font-mono tabular-nums font-bold text-[#6D28D9] w-9 text-right shrink-0">
            {activeOpacityPct}%
          </span>
        </div>
      </div>

      {/* Contextual Group / Merge Bar: Appears once checkboxes are selected */}
      {checkedLayerIds.length > 0 && (
        <div className="px-3 py-2 bg-purple-50 border-b border-purple-200 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#581C87] truncate">
              {checkedLayerIds.length} layer dipilih
            </div>
            {mergeHint && (
              <div className="text-[10px] font-semibold text-rose-600">
                {mergeHint}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCheckedLayerIds([]);
                setMergeHint(null);
              }}
              className="min-h-[30px] px-2 py-0.5 rounded-lg bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 text-[11px] font-bold cursor-pointer"
            >
              Batal
            </button>
            {onGroupLayers && (
              <button
                type="button"
                id="lukis-layer-btn-group"
                onClick={handleClickGroup}
                title="Kumpul layer dipilih (Ctrl+G)"
                className="min-h-[30px] px-2 py-0.5 rounded-lg bg-white hover:bg-purple-100 text-[#6D28D9] border border-purple-300 text-[11px] font-bold flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>Kumpul</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClickMerge}
              className="min-h-[30px] px-2 py-0.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <Combine className="w-3.5 h-3.5" />
              <span>Gabung</span>
            </button>
          </div>
        </div>
      )}

      {/* Contextual Ungroup Bar: Appears when a group folder is active */}
      {checkedLayerIds.length === 0 &&
        activeLayer?.kind === 'group' &&
        onUngroupLayer && (
          <div className="px-3 py-1.5 bg-[#F5F3FF] border-b border-purple-200 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0 flex items-center gap-1.5">
              <FolderOpen className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
              <span className="text-[11px] font-bold text-[#581C87] truncate">
                {activeLayer.name} ({activeLayer.groupMemberCount ?? 0} item)
              </span>
            </div>
            <button
              type="button"
              id="lukis-layer-btn-ungroup"
              onClick={() => onUngroupLayer(activeLayer.id)}
              title="Leraikan kumpulan (Ctrl+Shift+G)"
              className="min-h-[28px] px-2.5 py-0.5 rounded-lg bg-white hover:bg-purple-100 text-[#6D28D9] border border-purple-300 text-[11px] font-bold flex items-center gap-1 shadow-xs cursor-pointer shrink-0"
            >
              <Ungroup className="w-3.5 h-3.5" />
              <span>Leraikan</span>
            </button>
          </div>
        )}

      {/* Confirmation Dialog Box: "Padam Layer?" (Ya / Tidak) */}
      {layerToDelete && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={
            layerToDelete.kind === 'group'
              ? 'Bubarkan Kumpulan?'
              : 'Padam Layer?'
          }
          className="px-3.5 py-2.5 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-2 shrink-0"
        >
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-rose-900">
              {layerToDelete.kind === 'group'
                ? 'Bubarkan Kumpulan?'
                : 'Padam Layer?'}
            </div>
            <div className="text-[11px] text-rose-700 truncate">
              {layerToDelete.kind === 'group'
                ? `${layerToDelete.name} (layer anak dikekalkan)`
                : layerToDelete.name}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const targetId = layerToDelete.id;
                setConfirmDeleteLayerId(null);
                setCheckedLayerIds((prev) =>
                  prev.filter((id) => id !== targetId)
                );
                onDeleteLayer(targetId);
              }}
              className="min-h-[30px] px-3 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
            >
              Ya
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteLayerId(null)}
              className="min-h-[30px] px-3 py-0.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold cursor-pointer"
            >
              Tidak
            </button>
          </div>
        </div>
      )}

      {/* 3. Scrollable Layer Stack Rows */}
      <div className="flex-1 min-h-[108px] overflow-y-auto overscroll-contain divide-y divide-purple-100/80 bg-white p-1.5 space-y-1">
        {layers.map((layer, index) => {
          const isActive = layer.id === activeLayerId;
          const isChecked = checkedLayerIds.includes(layer.id);
          const isDragging = dragIndex === index;
          const isDragOver = dragOverIndex === index && dragIndex !== index;
          const canDelete =
            layer.canDelete !== undefined
              ? layer.canDelete
              : !layer.isProtected;
          const isClipped = Boolean(layer.isClipped || layer.clippingMask);
          const hasMask = Boolean(layer.maskThumbnailUrl);

          return (
            <div
              key={layer.id}
              ref={(el) => {
                rowRefs.current[index] = el;
              }}
              draggable
              onDragStart={(e) => {
                setDragIndex(index);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(index));
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverIndex !== index) setDragOverIndex(index);
              }}
              onDragLeave={() => {
                if (dragOverIndex === index) setDragOverIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const from = dragIndex;
                setDragIndex(null);
                setDragOverIndex(null);
                if (from !== null && from !== index) {
                  if (onReorderLayers) {
                    onReorderLayers(from, index);
                  } else {
                    const dir = index < from ? 'up' : 'down';
                    onMoveLayer(layers[from].id, dir);
                  }
                }
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              onClick={() => onSelectLayer(layer.id)}
              className={`px-1.5 py-2 rounded-xl flex items-center gap-1 transition-all cursor-pointer ${
                layer.parentGroupId
                  ? 'ml-3.5 border-l-2 border-l-purple-300'
                  : ''
              } ${
                isActive
                  ? 'bg-[#F5F3FF] text-slate-900 border-[1.5px] border-[#9333EA] shadow-[0_2px_10px_rgba(147,51,234,0.1)]'
                  : isChecked
                  ? 'bg-indigo-50/70 text-slate-900 border border-indigo-300'
                  : layer.kind === 'group'
                  ? 'bg-purple-50/45 text-slate-900 border border-purple-200/80 hover:bg-purple-50/80'
                  : layer.parentGroupId
                  ? 'bg-purple-50/15 text-slate-800 border border-transparent hover:bg-purple-50/50'
                  : 'bg-white text-slate-800 border border-transparent hover:bg-purple-50/50'
              } ${isDragging ? 'opacity-50' : ''} ${
                isDragOver ? 'border-t-2 border-t-[#7C3AED]' : ''
              }`}
            >
              {/* Left Controls: Drag Handle, Visibility Eye, Lock, (Group Chevron / Active Clip or Group Arrow), Link */}
              <div className="flex items-center gap-0 shrink-0">
                <span
                  onPointerDown={(e) => handleHandlePointerDown(index, e)}
                  title="Seret untuk susun semula"
                  className="w-4 h-6 flex items-center justify-center text-slate-400 hover:text-[#7C3AED] cursor-grab active:cursor-grabbing touch-none shrink-0"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility(layer.id);
                  }}
                  title={layer.visible ? 'Sembunyikan layer' : 'Tunjukkan layer'}
                  aria-label={
                    layer.visible
                      ? `Sembunyikan ${layer.name}`
                      : `Tunjukkan ${layer.name}`
                  }
                  className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    layer.visible
                      ? 'text-slate-700 hover:bg-purple-100/70'
                      : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {layer.visible ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleLock(layer.id);
                  }}
                  title={layer.locked ? 'Buka kunci layer' : 'Kunci layer'}
                  aria-label={
                    layer.locked
                      ? `Buka kunci ${layer.name}`
                      : `Kunci ${layer.name}`
                  }
                  className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    layer.locked
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-400 hover:text-slate-700 hover:bg-purple-100/70'
                  }`}
                >
                  {layer.locked ? (
                    <Lock className="w-3 h-3" />
                  ) : (
                    <Unlock className="w-3 h-3" />
                  )}
                </button>

                {layer.kind === 'group' ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleGroupCollapse?.(layer.id);
                    }}
                    title={
                      layer.isGroupCollapsed
                        ? 'Kembangkan kumpulan'
                        : 'Kecilkan kumpulan'
                    }
                    aria-label={
                      layer.isGroupCollapsed
                        ? `Kembangkan ${layer.name}`
                        : `Kecilkan ${layer.name}`
                    }
                    className="w-5 h-6 rounded-md flex items-center justify-center text-[#6D28D9] hover:bg-purple-100 transition-colors shrink-0 cursor-pointer"
                  >
                    {layer.isGroupCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                ) : (
                  layer.kind !== 'background' &&
                  (isClipped || Boolean(layer.parentGroupId)) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isClipped && onToggleClippingMask) {
                          onToggleClippingMask(layer.id);
                        } else {
                          onSelectLayer(layer.id);
                        }
                      }}
                      title={
                        isClipped
                          ? layer.clippingBaseName
                            ? `Topeng Keratan ke ${layer.clippingBaseName} (Klik untuk lepas)`
                            : 'Lepas Topeng Keratan'
                          : 'Layer dalam kumpulan'
                      }
                      aria-label={
                        isClipped
                          ? `Lepas klip ${layer.name}`
                          : `${layer.name} dalam kumpulan`
                      }
                      className={`w-4 h-6 rounded-md flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                        isClipped
                          ? 'bg-fuchsia-100 text-[#9333EA]'
                          : 'text-[#7C3AED]/70'
                      }`}
                    >
                      <CornerDownRight className="w-3 h-3" />
                    </button>
                  )
                )}

              </div>

              {/* Middle: Mini Thumbnail Preview ([Original] 🔗 [Mask] when masked) + Name & Type */}
              <div className="flex-1 min-w-0 flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 shrink-0">
                  {/* Original Layer Thumbnail (ALWAYS preserved when mask is active) */}
                  {layer.kind === 'colorfill' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (layer.isMaskEditing) {
                          onSelectLayer(layer.id);
                        } else if (onEditColorFill) {
                          onEditColorFill(layer.id);
                        } else {
                          onSelectLayer(layer.id);
                        }
                      }}
                      title={
                        hasMask
                          ? 'Sunting lapisan warna asal'
                          : 'Tukar warna Isian Warna'
                      }
                      aria-label={`Sunting warna asal ${layer.name}`}
                      style={{ backgroundColor: layer.fillColor || '#9333EA' }}
                      className={`w-8 h-8 rounded-lg overflow-hidden shrink-0 cursor-pointer shadow-inner transition-all ${
                        isActive && !layer.isMaskEditing
                          ? 'border-2 border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                          : 'border border-slate-300'
                      }`}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectLayer(layer.id);
                      }}
                      title={
                        hasMask
                          ? `Sunting gambar asal ${layer.name}`
                          : layer.name
                      }
                      aria-label={`Sunting lapisan asal ${layer.name}`}
                      style={
                        layer.previewCss
                          ? { backgroundImage: layer.previewCss }
                          : layer.previewImageUrl
                          ? {
                              backgroundColor: '#ffffff',
                              backgroundImage:
                                'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                              backgroundSize: '8px 8px',
                              backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px',
                            }
                          : undefined
                      }
                      className={`w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden shrink-0 cursor-pointer transition-all ${
                        isActive && !layer.isMaskEditing
                          ? 'border-2 border-[#7C3AED] ring-2 ring-[#7C3AED]/30 bg-purple-50'
                          : isActive
                          ? 'border border-purple-300 bg-purple-50'
                          : 'border border-slate-200 bg-slate-50'
                      }`}
                    >
                      {layer.previewImageUrl ? (
                        <img
                          src={layer.previewImageUrl}
                          alt={layer.name}
                          className="w-full h-full object-contain"
                        />
                      ) : layer.previewCss ? null : layer.kind === 'textart' ||
                        layer.kind === 'taipteks' ? (
                        <span className="text-[15px] font-serif font-extrabold text-[#6D28D9] leading-none">
                          T
                        </span>
                      ) : (
                        renderKindIcon(layer.kind, layer.isGroupCollapsed)
                      )}
                    </button>
                  )}

                  {/* Center Chain Link Icon + Right Mask Thumbnail when Layer Mask exists */}
                  {hasMask && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleMaskLink?.(layer.id);
                        }}
                        title={
                          layer.maskLinked !== false
                            ? 'Topeng berpaut (Klik untuk nyahpaut)'
                            : 'Pautan topeng dibuka (Klik untuk paut)'
                        }
                        aria-label={
                          layer.maskLinked !== false
                            ? 'Pautan topeng aktif'
                            : 'Pautan topeng tidak aktif'
                        }
                        aria-pressed={layer.maskLinked !== false}
                        className={`w-4 h-6 rounded flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                          layer.maskLinked !== false
                            ? 'text-[#7C3AED] hover:bg-purple-100/70'
                            : 'text-slate-400 hover:text-[#7C3AED] hover:bg-slate-100'
                        }`}
                      >
                        {layer.maskLinked !== false ? (
                          <Link2 className="w-3 h-3" />
                        ) : (
                          <Unlink2 className="w-3 h-3" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLayerMask
                            ? onSelectLayerMask(layer.id)
                            : onSelectLayer(layer.id);
                        }}
                        title="Topeng Layer (Klik untuk sunting topeng)"
                        aria-label={`Sunting topeng ${layer.name}`}
                        className={`w-8 h-8 rounded-lg bg-black overflow-hidden shrink-0 cursor-pointer transition-all ${
                          layer.isMaskEditing
                            ? 'border-2 border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                            : 'border border-slate-300'
                        }`}
                      >
                        <img
                          src={layer.maskThumbnailUrl}
                          alt={`Topeng ${layer.name}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    </>
                  )}
                </div>

                <div className="min-w-0 flex-1 pl-0.5">
                  <div
                    className={`text-xs truncate leading-snug ${
                      isActive
                        ? 'font-extrabold text-[#4C1D95]'
                        : 'font-bold text-slate-800'
                    } ${!layer.visible ? 'line-through text-slate-400' : ''}`}
                  >
                    {layer.name}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-1 truncate mt-0.5">
                    <span>{getLayerTypeLabel(layer, isActive)}</span>
                    {layer.blendMode && layer.blendMode !== 'normal' && (
                      <span>· {layer.blendMode}</span>
                    )}
                    {layer.locked && <span>· Dikunci</span>}
                  </div>
                </div>
              </div>

              {/* Right Controls: Multi-Select Checkbox & Trash */}
              <div
                className="flex items-center gap-0 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <label
                  title={`Pilih ${layer.name} untuk digabung`}
                  className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-purple-100/60 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCheckedLayer(layer.id)}
                    aria-label={`Pilih ${layer.name} untuk gabung`}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-[#7C3AED] accent-[#7C3AED] cursor-pointer"
                  />
                </label>
                <button
                  type="button"
                  disabled={!canDelete || layer.locked}
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteLayerId(layer.id);
                  }}
                  title={
                    canDelete && !layer.locked
                      ? 'Padam layer'
                      : 'Layer tidak boleh dipadam'
                  }
                  aria-label={`Padam ${layer.name}`}
                  className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Bottom Action Bar (2 Rounded Buttons) & Status Bar */}
      <div className="bg-white border-t border-purple-100 px-3 pt-2.5 pb-2 space-y-2 shrink-0">
        <div className="grid grid-cols-2 gap-1.5">
          <div ref={addLayerMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                if (onAddColorFillLayer || onDuplicateLayers) {
                  setShowAddLayerMenu((prev) => !prev);
                } else {
                  onAddLayer();
                }
              }}
              title="Tambah Layer Baharu"
              aria-expanded={
                onAddColorFillLayer || onDuplicateLayers
                  ? showAddLayerMenu
                  : undefined
              }
              className="w-full min-h-[38px] px-2 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Tambah Layer</span>
            </button>

            {(onAddColorFillLayer || onDuplicateLayers) && showAddLayerMenu && (
              <div
                role="menu"
                aria-label="Pilih jenis layer baharu"
                className="absolute bottom-full left-0 mb-2 w-56 bg-white border border-purple-200 rounded-xl shadow-xl p-1.5 z-50 space-y-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setShowAddLayerMenu(false);
                    onAddLayer();
                  }}
                  className="w-full px-2.5 py-2 rounded-lg text-left hover:bg-purple-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-md bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0">
                    <Brush className="w-3.5 h-3.5 text-[#6D28D9]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold text-slate-800 leading-tight">
                      Layer Lukisan Kosong
                    </span>
                    <span className="block text-[10px] text-slate-500 leading-tight mt-0.5">
                      Lapisan lakaran lutsinar
                    </span>
                  </span>
                </button>
                {onAddColorFillLayer && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowAddLayerMenu(false);
                      onAddColorFillLayer();
                    }}
                    className="w-full px-2.5 py-2 rounded-lg text-left hover:bg-purple-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span className="w-6 h-6 rounded-md bg-gradient-to-br from-[#9333EA] to-[#EC4899] border border-purple-200 shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold text-slate-800 leading-tight">
                        Color Fill Layer
                      </span>
                      <span className="block text-[10px] text-slate-500 leading-tight mt-0.5">
                        Isian warna padu
                      </span>
                    </span>
                  </button>
                )}
                {onDuplicateLayers && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowAddLayerMenu(false);
                      const targetIds =
                        checkedLayerIds.length > 0
                          ? [...checkedLayerIds]
                          : [activeLayerId];
                      onDuplicateLayers(targetIds);
                    }}
                    className="w-full px-2.5 py-2 rounded-lg text-left hover:bg-purple-50 flex items-center gap-2.5 transition-colors cursor-pointer border-t border-purple-100/80 mt-0.5 pt-2"
                  >
                    <span className="w-6 h-6 rounded-md bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0">
                      <Copy className="w-3.5 h-3.5 text-[#6D28D9]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold text-slate-800 leading-tight">
                        Pendua
                      </span>
                      <span className="block text-[10px] text-slate-500 leading-tight mt-0.5">
                        {checkedLayerIds.length > 0
                          ? `Salin ${checkedLayerIds.length} layer ditanda`
                          : 'Salin layer aktif'}
                      </span>
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (onAddOrToggleMask) {
                onAddOrToggleMask(activeLayerId);
              } else {
                onAddAdjustmentLayer?.();
              }
            }}
            title="Tambah atau sunting Layer Mask (Topeng) pada layer aktif"
            className="min-h-[38px] px-2 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6D28D9] border border-purple-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
          >
            <MaskSquareCircleIcon className="w-3.5 h-3.5 shrink-0" />
            <span>Topeng</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
          <span className="truncate font-medium">
            Aktif:{' '}
            <strong className="text-slate-700 font-bold">
              {activeLayer?.name || 'Background'}
            </strong>
          </span>
          <span className="font-mono tabular-nums text-slate-500 shrink-0">
            {layers.filter((l) => l.visible).length}/{layers.length} papar
          </span>
        </div>
      </div>
    </aside>
  );
};
