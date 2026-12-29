import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Layout,
  Lock,
  Plus,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { BentangSlide, SlideLayoutType } from '../types/pejabat';

export interface BentangSlidePanelProps {
  slides: BentangSlide[];
  activeSlideIndex: number;
  selectedSlideIds: string[];
  isOpenMobileSheet: boolean;
  onToggleMobileSheet: () => void;
  onCloseMobileSheet: () => void;
  onSelectSlide: (idx: number) => void;
  onToggleSelectSlideId: (slideId: string) => void;
  onSelectAllSlides?: () => void;
  onClearSelectedSlides?: () => void;
  onBatchToggleHideSlides?: () => void;
  onBatchDuplicateSlides?: () => void;
  onBatchDeleteSlides?: () => void;
  onAddSlide: (layout?: SlideLayoutType) => void;
  onDuplicateSlide: (idx: number) => void;
  onDeleteSlide: (idx: number) => void;
  onMoveSlideTo: (fromIdx: number, toIdx: number) => void;
  onToggleHideSlide: (idx: number) => void;
  onToggleLockSlide: (idx: number) => void;
  onChangeSlideLayout: (idx: number, layout: SlideLayoutType) => void;
  collectSlideImages: (s: BentangSlide) => string[];
  getThemeClasses: (theme: BentangSlide['theme']) => string;
  dockBottomOffsetPx?: number;
}

const SLIDE_LAYOUT_CHOICES: Array<{ id: SlideLayoutType; label: string }> = [
  { id: 'title', label: 'Slaid Utama' },
  { id: 'title-body', label: 'Tajuk & Isi' },
  { id: 'two-column', label: '2 Lajur' },
  { id: 'comparison', label: 'Perbandingan' },
  { id: 'media-split', label: 'Teks & Media' },
  { id: 'image-caption', label: 'Imej & Keterangan' },
  { id: 'title-only', label: 'Tajuk Sahaja' },
  { id: 'blank', label: 'Kanvas Kosong' },
];

const renderMiniSlidePreview = (
  slide: BentangSlide,
  idx: number,
  collectSlideImages: (s: BentangSlide) => string[],
  getThemeClasses: (theme: BentangSlide['theme']) => string,
  compact: boolean
) => {
  const imgs = collectSlideImages(slide);
  const bgStyle: React.CSSProperties = {
    backgroundColor: slide.pageColor || undefined,
    backgroundImage: slide.backgroundImageUrl
      ? `url(${slide.backgroundImageUrl})`
      : slide.backgroundGradient || undefined,
    backgroundSize: slide.backgroundImageUrl ? 'cover' : 'cover',
    backgroundPosition: 'center',
  };

  return (
    <div
      style={bgStyle}
      className={`relative w-full h-full overflow-hidden flex flex-col justify-between p-1.5 ${getThemeClasses(
        slide.theme
      )} ${slide.hidden ? 'opacity-50 grayscale-[35%]' : ''}`}
    >
      <div className="min-w-0">
        <div
          className={`${
            compact ? 'text-[7px]' : 'text-[9px]'
          } font-bold leading-tight truncate`}
        >
          {slide.title || `Slaid ${idx + 1}`}
        </div>
        {!compact && slide.bodyText && (
          <div className="text-[7px] opacity-75 line-clamp-2 leading-tight mt-0.5">
            {slide.bodyText}
          </div>
        )}
      </div>
      {imgs[0] && (
        <img
          src={imgs[0]}
          alt={`Pratonton Slaid ${idx + 1}`}
          className="w-full h-5 object-contain opacity-90 pointer-events-none"
        />
      )}
      {slide.hidden && (
        <div className="absolute inset-0 bg-slate-900/35 flex items-center justify-center pointer-events-none">
          <EyeOff className="w-3.5 h-3.5 text-white drop-shadow" />
        </div>
      )}
    </div>
  );
};

export const BentangSlideContextMenu: React.FC<{
  state: { slideIdx: number; x: number; y: number } | null;
  slides: BentangSlide[];
  onClose: () => void;
  onAddSlide: (layout?: SlideLayoutType) => void;
  onDuplicateSlide: (idx: number) => void;
  onDeleteSlide: (idx: number) => void;
  onMoveSlideTo: (fromIdx: number, toIdx: number) => void;
  onToggleHideSlide: (idx: number) => void;
  onToggleLockSlide: (idx: number) => void;
  onChangeSlideLayout: (idx: number, layout: SlideLayoutType) => void;
}> = ({
  state,
  slides,
  onClose,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlideTo,
  onToggleHideSlide,
  onToggleLockSlide,
  onChangeSlideLayout,
}) => {
  const [showLayouts, setShowLayouts] = useState(false);
  const openedAtRef = useRef<number>(0);

  useEffect(() => {
    setShowLayouts(false);
    if (state) {
      openedAtRef.current = Date.now();
    }
  }, [state]);

  if (!state) return null;
  const slide = slides[state.slideIdx];
  if (!slide) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 400;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 700;
  const menuW = 240;
  const menuH = showLayouts ? 430 : 340;
  const left = Math.max(8, Math.min(vw - menuW - 8, state.x));
  const top = Math.max(8, Math.min(vh - menuH - 8, state.y));

  return createPortal(
    <div
      className="fixed inset-0 z-[260]"
      onClick={() => {
        if (Date.now() - openedAtRef.current < 380) return;
        onClose();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        role="menu"
        aria-label={`Menu Konteks Slaid ${state.slideIdx + 1}`}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        style={{ left, top, width: menuW }}
        className="fixed rounded-2xl bg-white border-2 border-[#FA5500] shadow-[0_18px_42px_rgba(4,13,84,0.28)] overflow-hidden text-[#040D54] select-none"
      >
        <div className="flex items-center justify-between px-3 py-2 bg-[#FFF7ED] border-b border-orange-200">
          <span className="text-[11px] font-black uppercase tracking-wide text-[#C93F00]">
            Slaid {state.slideIdx + 1} · Pilihan
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-lg hover:bg-orange-100 flex items-center justify-center text-[#040D54] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-1.5 space-y-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              onAddSlide('title-body');
              onClose();
            }}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl hover:bg-orange-50 flex items-center gap-2 text-left cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#FA5500] shrink-0" />
            <span>Slaid Baharu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onDuplicateSlide(state.slideIdx);
              onClose();
            }}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl hover:bg-orange-50 flex items-center gap-2 text-left cursor-pointer"
          >
            <Copy className="w-4 h-4 text-[#FA5500] shrink-0" />
            <span>Duplikat Slaid</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleHideSlide(state.slideIdx);
              onClose();
            }}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl hover:bg-orange-50 flex items-center gap-2 text-left cursor-pointer"
          >
            {slide.hidden ? (
              <>
                <Eye className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span>Tunjuk Slaid (Slaid Show)</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span>Sembunyi Slaid (Slaid Show)</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-1 pt-0.5">
            <button
              type="button"
              disabled={state.slideIdx <= 0}
              onClick={() => {
                onMoveSlideTo(state.slideIdx, state.slideIdx - 1);
                onClose();
              }}
              className="min-h-[34px] px-2 py-1 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center gap-1 text-[11px] cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#FA5500]" />
              <span>Ke Atas</span>
            </button>
            <button
              type="button"
              disabled={state.slideIdx >= slides.length - 1}
              onClick={() => {
                onMoveSlideTo(state.slideIdx, state.slideIdx + 1);
                onClose();
              }}
              className="min-h-[34px] px-2 py-1 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 flex items-center justify-center gap-1 text-[11px] cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#FA5500]" />
              <span>Ke Bawah</span>
            </button>
          </div>

          <button
            type="button"
            disabled={Boolean(slide.locked)}
            title={
              slide.locked
                ? 'Buka kunci slaid dahulu untuk menukar reka letak'
                : 'Tukar Reka Letak'
            }
            onClick={() => setShowLayouts((v) => !v)}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl hover:bg-orange-50 disabled:opacity-45 flex items-center justify-between text-left cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Layout className="w-4 h-4 text-[#FA5500] shrink-0" />
              <span>Tukar Reka Letak</span>
            </span>
            <span className="text-[10px] text-[#C93F00]">
              {showLayouts ? '▲' : '▼'}
            </span>
          </button>

          {showLayouts && !slide.locked && (
            <div className="grid grid-cols-2 gap-1 p-1.5 bg-[#FFF7ED] rounded-xl border border-orange-200">
              {SLIDE_LAYOUT_CHOICES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChangeSlideLayout(state.slideIdx, opt.id);
                    onClose();
                  }}
                  className={`px-2 py-1.5 rounded-lg text-[10.5px] font-bold text-left truncate cursor-pointer ${
                    slide.layout === opt.id
                      ? 'bg-[#FA5500] text-white'
                      : 'bg-white text-[#040D54] hover:bg-orange-100 border border-orange-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onToggleLockSlide(state.slideIdx);
              onClose();
            }}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl hover:bg-orange-50 flex items-center gap-2 text-left cursor-pointer"
          >
            {slide.locked ? (
              <>
                <Unlock className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span>Buka Kunci Slaid</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-[#FA5500] shrink-0" />
                <span>Kunci Slaid</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={slides.length <= 1 || Boolean(slide.locked)}
            title={
              slide.locked
                ? 'Slaid dikunci — buka kunci dahulu untuk memadam'
                : 'Padam Slaid'
            }
            onClick={() => {
              onDeleteSlide(state.slideIdx);
              onClose();
            }}
            className="w-full min-h-[36px] px-2.5 py-1.5 rounded-xl text-rose-700 hover:bg-rose-50 disabled:opacity-40 flex items-center gap-2 text-left cursor-pointer border-t border-orange-100 mt-1 pt-1.5"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>{slide.locked ? 'Padam Slaid (Dikunci)' : 'Padam Slaid'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const BentangSlideDesktopSidebar: React.FC<BentangSlidePanelProps> = ({
  slides,
  activeSlideIndex,
  selectedSlideIds,
  onSelectSlide,
  onToggleSelectSlideId,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlideTo,
  onToggleHideSlide,
  onToggleLockSlide,
  onChangeSlideLayout,
  collectSlideImages,
  getThemeClasses,
}) => {
  const [contextMenu, setContextMenu] = useState<{
    slideIdx: number;
    x: number;
    y: number;
  } | null>(null);
  const [dragFromIdx, setDragFromIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);

  const selectedSet = new Set(selectedSlideIds);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const startCardHold = (idx: number, cx: number, cy: number) => {
    if (holdTimerRef.current !== null) return;
    longPressTriggeredRef.current = false;
    holdStartRef.current = { x: cx, y: cy };
    holdTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setContextMenu({ slideIdx: idx, x: cx, y: cy });
      clearHold();
    }, 1000);
  };

  const checkCardHoldMove = (cx: number, cy: number) => {
    if (
      holdStartRef.current &&
      Math.hypot(cx - holdStartRef.current.x, cy - holdStartRef.current.y) > 14
    ) {
      clearHold();
    }
  };

  const stopActionBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      <aside
        aria-label="Panel Sisi Senarai Slaid"
        className="hidden md:flex flex-col w-56 lg:w-64 shrink-0 border-r border-orange-200 bg-[#FFF7ED]/80 select-none"
      >
        <div className="px-2.5 py-2 border-b border-orange-200 bg-white/85 flex items-center justify-between gap-1.5">
          <span className="text-xs font-black uppercase tracking-wide text-[#040D54] truncate">
            Senarai Slaid ({slides.length})
          </span>
          <button
            type="button"
            onClick={() => onAddSlide('title-body')}
            className="min-h-[28px] px-2 py-0.5 rounded-lg bg-[#FA5500] hover:bg-[#C93F00] text-white text-[10.5px] font-bold flex items-center gap-1 shadow-xs cursor-pointer transition-colors shrink-0"
            title="Tambah Slaid Baharu"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[640px]">
          {slides.map((s, idx) => {
            const isActive = idx === activeSlideIndex;
            const isChecked = selectedSet.has(s.id);
            const isDropTarget = dragOverIdx === idx && dragFromIdx !== idx;
            return (
              <div
                key={s.id}
                draggable
                onDragStart={() => {
                  clearHold();
                  setDragFromIdx(idx);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIdx(idx);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFromIdx !== null && dragFromIdx !== idx) {
                    onMoveSlideTo(dragFromIdx, idx);
                  }
                  setDragFromIdx(null);
                  setDragOverIdx(null);
                }}
                onDragEnd={() => {
                  setDragFromIdx(null);
                  setDragOverIdx(null);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  clearHold();
                  setContextMenu({ slideIdx: idx, x: e.clientX, y: e.clientY });
                }}
                onTouchStart={(e) => {
                  const target = e.target as HTMLElement | null;
                  if (target?.closest('button, [role="checkbox"]')) return;
                  if (e.touches.length !== 1) {
                    clearHold();
                    return;
                  }
                  const t = e.touches[0];
                  startCardHold(idx, t.clientX, t.clientY);
                }}
                onTouchMove={(e) => {
                  if (e.touches.length !== 1) {
                    clearHold();
                    return;
                  }
                  const t = e.touches[0];
                  checkCardHoldMove(t.clientX, t.clientY);
                }}
                onTouchEnd={clearHold}
                onTouchCancel={clearHold}
                onPointerDown={(e) => {
                  const target = e.target as HTMLElement | null;
                  if (target?.closest('button, [role="checkbox"]')) return;
                  if (e.pointerType === 'touch' || e.pointerType === 'pen') {
                    startCardHold(idx, e.clientX, e.clientY);
                  }
                }}
                onPointerMove={(e) => {
                  if (e.pointerType === 'touch' || e.pointerType === 'pen') {
                    checkCardHoldMove(e.clientX, e.clientY);
                  }
                }}
                onPointerUp={clearHold}
                onPointerCancel={clearHold}
                onClick={() => {
                  if (longPressTriggeredRef.current) {
                    longPressTriggeredRef.current = false;
                    return;
                  }
                  onSelectSlide(idx);
                }}
                style={{
                  WebkitTouchCallout: 'none',
                  WebkitUserSelect: 'none',
                }}
                className={`group rounded-2xl border-2 p-2 transition-all cursor-pointer select-none ${
                  isActive
                    ? 'bg-[#FA5500] text-white border-[#C93F00] shadow-md'
                    : isChecked
                    ? 'bg-orange-50/90 text-[#040D54] border-[#FA5500] shadow-xs'
                    : 'bg-white text-[#040D54] border-orange-200 hover:border-[#FA5500]/70 hover:bg-orange-50/40'
                } ${isDropTarget ? 'ring-2 ring-[#040D54]' : ''}`}
              >
                <div className="flex items-start gap-2">
                  <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                    <span
                      title={
                        s.locked
                          ? `Slaid S${idx + 1} (Dikunci — klik kanan untuk buka kunci)`
                          : `Slaid S${idx + 1}`
                      }
                      className={`min-w-[24px] h-5 px-1 rounded-lg text-[10px] font-mono font-bold inline-flex items-center justify-center gap-0.5 ${
                        isActive
                          ? 'bg-white text-[#C93F00]'
                          : 'bg-[#FFF7ED] text-[#C93F00] border border-orange-200'
                      }`}
                    >
                      <span>S{idx + 1}</span>
                      {s.locked && (
                        <Lock
                          className="w-2.5 h-2.5 shrink-0 text-[#C93F00]"
                          aria-label="Dikunci"
                        />
                      )}
                    </span>
                    <GripVertical
                      className={`w-3.5 h-3.5 cursor-grab ${
                        isActive ? 'text-white/80' : 'text-slate-400'
                      }`}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="aspect-video w-full rounded-lg border border-black/15 overflow-hidden bg-white">
                      {renderMiniSlidePreview(
                        s,
                        idx,
                        collectSlideImages,
                        getThemeClasses,
                        false
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold truncate">
                        {s.title || `Slaid ${idx + 1}`}
                      </span>
                      {s.hidden && (
                        <span
                          className={`text-[9px] font-bold shrink-0 ${
                            isActive ? 'text-white/90' : 'text-rose-600'
                          }`}
                        >
                          Sembunyi
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Baris Ikon Tindakan: Mata (Sembunyi), Kotak Semak (Checkbox), Duplikat, Padam */}
                <div
                  onClick={stopActionBubble}
                  onPointerDown={stopActionBubble}
                  onTouchStart={stopActionBubble}
                  className="mt-1.5 pt-1.5 border-t border-current/15 flex items-center justify-end gap-1"
                >
                  <button
                    type="button"
                    onPointerDown={stopActionBubble}
                    onTouchStart={stopActionBubble}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleHideSlide(idx);
                    }}
                    title={s.hidden ? 'Tunjuk dalam Slaid Show' : 'Sembunyi dalam Slaid Show'}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                      isActive
                        ? 'hover:bg-white/20 text-white'
                        : 'hover:bg-orange-100 text-[#040D54]'
                    }`}
                  >
                    {s.hidden ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    aria-label={
                      isChecked
                        ? `Nyahpilih Slaid S${idx + 1}`
                        : `Pilih Slaid S${idx + 1}`
                    }
                    onPointerDown={stopActionBubble}
                    onTouchStart={stopActionBubble}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSelectSlideId(s.id);
                    }}
                    title={
                      isChecked
                        ? 'Nyahpilih slaid ini'
                        : 'Tanda slaid untuk tindakan serentak'
                    }
                    className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                      isActive ? 'hover:bg-white/20' : 'hover:bg-orange-100'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-[5px] border-2 flex items-center justify-center transition-colors ${
                        isChecked
                          ? isActive
                            ? 'bg-white border-white text-[#C93F00]'
                            : 'bg-[#FA5500] border-[#C93F00] text-white'
                          : isActive
                          ? 'bg-transparent border-white/85 text-transparent'
                          : 'bg-white border-orange-300 text-transparent'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={stopActionBubble}
                    onTouchStart={stopActionBubble}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateSlide(idx);
                    }}
                    title="Duplikat Slaid"
                    className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                      isActive
                        ? 'hover:bg-white/20 text-white'
                        : 'hover:bg-orange-100 text-[#040D54]'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={slides.length <= 1 || Boolean(s.locked)}
                    onPointerDown={stopActionBubble}
                    onTouchStart={stopActionBubble}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSlide(idx);
                    }}
                    title={
                      s.locked
                        ? 'Slaid dikunci — klik kanan untuk buka kunci dahulu'
                        : 'Padam Slaid'
                    }
                    className={`w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-35 cursor-pointer transition-colors ${
                      isActive
                        ? 'hover:bg-white/20 text-white'
                        : 'hover:bg-rose-100 text-rose-600'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      <BentangSlideContextMenu
        state={contextMenu}
        slides={slides}
        onClose={() => setContextMenu(null)}
        onAddSlide={onAddSlide}
        onDuplicateSlide={onDuplicateSlide}
        onDeleteSlide={onDeleteSlide}
        onMoveSlideTo={onMoveSlideTo}
        onToggleHideSlide={onToggleHideSlide}
        onToggleLockSlide={onToggleLockSlide}
        onChangeSlideLayout={onChangeSlideLayout}
      />
    </>
  );
};

export const BentangMobileSlideDockAndSheet: React.FC<BentangSlidePanelProps> = ({
  slides,
  activeSlideIndex,
  selectedSlideIds,
  isOpenMobileSheet,
  onToggleMobileSheet,
  onCloseMobileSheet,
  onSelectSlide,
  onToggleSelectSlideId,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlideTo,
  onToggleHideSlide,
  onToggleLockSlide,
  onChangeSlideLayout,
  collectSlideImages,
  getThemeClasses,
  dockBottomOffsetPx = 74,
}) => {
  const [contextMenu, setContextMenu] = useState<{
    slideIdx: number;
    x: number;
    y: number;
  } | null>(null);
  const [isDockSwipeExpanded, setIsDockSwipeExpanded] = useState(false);
  const floatingDockRef = useRef<HTMLDivElement | null>(null);
  const activeDockItemRef = useRef<HTMLButtonElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);
  const dockSwipeGestureRef = useRef<{
    active: boolean;
    startY: number;
    triggered: boolean;
  }>({
    active: false,
    startY: 0,
    triggered: false,
  });

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  // Auto-tutup senarai swipe apabila pengguna ketik di luar Floating Slide Dock
  useEffect(() => {
    if (!isDockSwipeExpanded) return;
    const handleOutsideDockTap = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (floatingDockRef.current && target && floatingDockRef.current.contains(target)) {
        return;
      }
      setIsDockSwipeExpanded(false);
    };
    window.addEventListener('pointerdown', handleOutsideDockTap, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutsideDockTap, true);
    };
  }, [isDockSwipeExpanded]);

  // Tutup senarai swipe apabila Panel Slaid penuh dibuka
  useEffect(() => {
    if (isOpenMobileSheet && isDockSwipeExpanded) {
      setIsDockSwipeExpanded(false);
    }
  }, [isOpenMobileSheet, isDockSwipeExpanded]);

  // Pastikan slaid aktif kelihatan apabila senarai swipe mengembang
  useEffect(() => {
    if (!isDockSwipeExpanded) return;
    const rafId = window.requestAnimationFrame(() => {
      activeDockItemRef.current?.scrollIntoView({ block: 'nearest' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isDockSwipeExpanded, activeSlideIndex]);

  const startLongPress = (idx: number, cx: number, cy: number) => {
    if (holdTimerRef.current !== null) return;
    longPressTriggeredRef.current = false;
    holdStartRef.current = { x: cx, y: cy };
    holdTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setContextMenu({ slideIdx: idx, x: cx, y: cy });
      clearHold();
    }, 1000);
  };

  const checkLongPressMove = (cx: number, cy: number) => {
    if (
      holdStartRef.current &&
      Math.hypot(cx - holdStartRef.current.x, cy - holdStartRef.current.y) > 14
    ) {
      clearHold();
    }
  };

  const stopActionBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const attachLongPressProps = (idx: number) => ({
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      clearHold();
      setContextMenu({ slideIdx: idx, x: e.clientX, y: e.clientY });
    },
    onTouchStart: (e: React.TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-slide-card-action="true"]')) return;
      if (e.touches.length !== 1) {
        clearHold();
        return;
      }
      const t = e.touches[0];
      startLongPress(idx, t.clientX, t.clientY);
    },
    onTouchMove: (e: React.TouchEvent) => {
      if (e.touches.length !== 1) {
        clearHold();
        return;
      }
      const t = e.touches[0];
      checkLongPressMove(t.clientX, t.clientY);
    },
    onTouchEnd: clearHold,
    onTouchCancel: clearHold,
    onPointerDown: (e: React.PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-slide-card-action="true"]')) return;
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        startLongPress(idx, e.clientX, e.clientY);
      }
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        checkLongPressMove(e.clientX, e.clientY);
      }
    },
    onPointerUp: clearHold,
    onPointerCancel: clearHold,
  });

  const selectedSet = new Set(selectedSlideIds);

  const safeActiveIdx = Math.max(
    0,
    Math.min(slides.length - 1, activeSlideIndex)
  );
  const activeSlide = slides[safeActiveIdx];
  const viewportHeightNow =
    typeof window !== 'undefined'
      ? window.visualViewport?.height || window.innerHeight || 760
      : 760;
  const maxSwipeStackHeightPx = Math.max(
    116,
    Math.min(280, Math.round(viewportHeightNow - dockBottomOffsetPx - 142))
  );
  const panelBottomPx = Math.max(
    64,
    Math.min(dockBottomOffsetPx, Math.max(68, Math.round(viewportHeightNow - 240)))
  );

  return (
    <>
      {/* 1. MOBILE FLOATING SLIDE DOCK (KANAN BAWAH — GAYA FLOATING LAYER DOCK LUKIS, HANYA < 768px) */}
      <div
        ref={floatingDockRef}
        aria-label="Dok Slaid Pantas"
        onClick={(e) => e.stopPropagation()}
        style={{
          bottom: `calc(var(--app-vv-bottom, 0px) + ${dockBottomOffsetPx}px)`,
        }}
        className="md:hidden fixed right-2 z-[55] flex flex-col items-center gap-1 p-1 rounded-2xl bg-white/94 backdrop-blur-md border border-orange-200 shadow-[0_10px_28px_rgba(4,13,84,0.2)] transition-[bottom] duration-200 ease-out select-none"
      >
        {/* Atas: Ikon ▴ untuk buka/tutup Panel Slaid penuh */}
        <button
          type="button"
          onClick={() => {
            setIsDockSwipeExpanded(false);
            onToggleMobileSheet();
          }}
          aria-expanded={isOpenMobileSheet}
          aria-label={isOpenMobileSheet ? 'Tutup Panel Slaid' : 'Buka Panel Slaid'}
          title={isOpenMobileSheet ? 'Tutup Panel Slaid' : 'Buka Panel Slaid'}
          style={{
            backgroundColor: isOpenMobileSheet ? '#FA5500' : '#FFF7ED',
            color: isOpenMobileSheet ? '#FFFFFF' : '#C93F00',
          }}
          className="w-11 h-7 rounded-xl border border-orange-200 flex items-center justify-center transition-colors cursor-pointer shrink-0 hover:brightness-95"
        >
          {isOpenMobileSheet ? (
            <ChevronDown className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronUp className="w-4 h-4 shrink-0" />
          )}
        </button>

        {/* Tengah: Default 1 Thumbnail Preview (Leret Atas/Bawah untuk Kembang Senarai Slaid Sementara) */}
        {!isDockSwipeExpanded ? (
          activeSlide && (
            <div
              role="button"
              tabIndex={0}
              aria-haspopup="listbox"
              aria-expanded={false}
              aria-label={`Slaid aktif S${safeActiveIdx + 1} daripada ${slides.length}. Leret atas atau bawah untuk pilih slaid lain`}
              title={`S${safeActiveIdx + 1}/${slides.length}: ${
                activeSlide.title || 'Tanpa Tajuk'
              } — Leret atas/bawah untuk lihat semua slaid`}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu({ slideIdx: safeActiveIdx, x: e.clientX, y: e.clientY });
              }}
              onPointerDown={(e) => {
                dockSwipeGestureRef.current = {
                  active: true,
                  startY: e.clientY,
                  triggered: false,
                };
                if (e.pointerType === 'touch') {
                  clearHold();
                  holdStartRef.current = { x: e.clientX, y: e.clientY };
                  const cx = e.clientX;
                  const cy = e.clientY;
                  holdTimerRef.current = window.setTimeout(() => {
                    if (!dockSwipeGestureRef.current.triggered) {
                      setContextMenu({ slideIdx: safeActiveIdx, x: cx, y: cy });
                    }
                    clearHold();
                  }, 1000);
                }
              }}
              onPointerMove={(e) => {
                if (
                  holdStartRef.current &&
                  Math.hypot(
                    e.clientX - holdStartRef.current.x,
                    e.clientY - holdStartRef.current.y
                  ) > 8
                ) {
                  clearHold();
                }
                if (!dockSwipeGestureRef.current.active) return;
                const deltaY = Math.abs(e.clientY - dockSwipeGestureRef.current.startY);
                if (deltaY >= 8 && !dockSwipeGestureRef.current.triggered) {
                  dockSwipeGestureRef.current.triggered = true;
                  clearHold();
                  setIsDockSwipeExpanded(true);
                }
              }}
              onPointerUp={() => {
                dockSwipeGestureRef.current.active = false;
                clearHold();
              }}
              onPointerCancel={() => {
                dockSwipeGestureRef.current.active = false;
                clearHold();
              }}
              onWheel={(e) => {
                if (Math.abs(e.deltaY) >= 2) {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDockSwipeExpanded(true);
                }
              }}
              onKeyDown={(e) => {
                if (
                  e.key === 'ArrowUp' ||
                  e.key === 'ArrowDown' ||
                  e.key === 'Enter' ||
                  e.key === ' '
                ) {
                  e.preventDefault();
                  setIsDockSwipeExpanded(true);
                }
              }}
              style={{ touchAction: 'none' }}
              className="w-[52px] p-1 rounded-xl bg-[#FA5500] text-white border-2 border-[#C93F00] shadow-[0_2px_10px_rgba(250,85,0,0.3)] flex flex-col items-center gap-0.5 shrink-0 cursor-ns-resize transition-all"
            >
              <div className="relative w-full h-7 rounded-md border border-black/15 overflow-hidden bg-white pointer-events-none">
                {renderMiniSlidePreview(
                  activeSlide,
                  safeActiveIdx,
                  collectSlideImages,
                  getThemeClasses,
                  true
                )}
                {activeSlide.hidden && (
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-black/65 text-white flex items-center justify-center">
                    <EyeOff className="w-2.5 h-2.5" />
                  </span>
                )}
              </div>
              <span className="inline-flex items-center justify-center gap-0.5 text-[10px] font-mono font-bold leading-none pointer-events-none">
                <span>S{safeActiveIdx + 1}</span>
                {activeSlide.locked && <Lock className="w-2.5 h-2.5 shrink-0" />}
              </span>
            </div>
          )
        ) : (
          <div
            role="listbox"
            aria-label="Senarai Slaid Pantas"
            style={{ maxHeight: `${maxSwipeStackHeightPx}px` }}
            className="w-[60px] overflow-y-auto overscroll-contain flex flex-col items-center gap-1.5 py-0.5 px-0.5 rounded-xl bg-[#FFF7ED]/95 border border-orange-200/80"
          >
            {slides.map((s, idx) => {
              const isActive = idx === safeActiveIdx;
              const longPressProps = attachLongPressProps(idx);
              return (
                <button
                  key={s.id}
                  ref={isActive ? activeDockItemRef : undefined}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  title={`Slaid ${idx + 1}: ${s.title || 'Tanpa Tajuk'}`}
                  onClick={() => {
                    if (longPressTriggeredRef.current) {
                      longPressTriggeredRef.current = false;
                      return;
                    }
                    onSelectSlide(idx);
                    setIsDockSwipeExpanded(false);
                  }}
                  {...longPressProps}
                  style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
                  className={`w-[52px] p-1 rounded-xl flex flex-col items-center gap-0.5 shrink-0 cursor-pointer transition-all select-none ${
                    isActive
                      ? 'bg-[#FA5500] text-white border-2 border-[#C93F00] shadow-[0_2px_10px_rgba(250,85,0,0.3)]'
                      : 'bg-white text-[#040D54] border border-orange-200 hover:bg-[#FFF7ED]'
                  } ${s.hidden ? 'opacity-60' : ''}`}
                >
                  <div className="relative w-full h-7 rounded-md border border-black/15 overflow-hidden bg-white pointer-events-none">
                    {renderMiniSlidePreview(
                      s,
                      idx,
                      collectSlideImages,
                      getThemeClasses,
                      isActive
                    )}
                    {s.hidden && (
                      <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-black/65 text-white flex items-center justify-center">
                        <EyeOff className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center justify-center gap-0.5 text-[10px] font-mono font-bold leading-none pointer-events-none">
                    <span>S{idx + 1}</span>
                    {s.locked && <Lock className="w-2.5 h-2.5 shrink-0" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Bawah: Butang + untuk tambah slaid baharu */}
        <button
          type="button"
          onClick={() => {
            setIsDockSwipeExpanded(false);
            onAddSlide('title-body');
          }}
          aria-label="Tambah Slaid Baharu"
          title="Tambah Slaid Baharu"
          className="w-10 h-10 rounded-full bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] shadow-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-5 h-5 shrink-0" strokeWidth={2.5} />
        </button>
      </div>

      {/* 2. MOBILE FULL SLIDE PANEL BOTTOM SHEET (DINAMIK DI ATAS MANA-MANA TOOLBAR AKTIF) */}
      {isOpenMobileSheet &&
        createPortal(
          <div
            style={{
              bottom: `calc(var(--app-vv-bottom, 0px) + ${panelBottomPx}px)`,
            }}
            className="md:hidden fixed inset-x-0 top-0 z-[130] flex flex-col justify-end transition-[bottom] duration-200 ease-out"
          >
            <div
              className="absolute inset-0 bg-[#040D54]/30 backdrop-blur-[1px]"
              onClick={onCloseMobileSheet}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Panel Slaid Penuh"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxHeight: 'min(64vh, calc(100% - 56px))',
              }}
              className="relative mx-2 mb-1 rounded-3xl bg-white border-2 border-[#FA5500] shadow-[0_-12px_36px_rgba(4,13,84,0.28)] overflow-hidden flex flex-col"
            >
              {/* Handle & Header */}
              <div className="px-3.5 py-2.5 bg-[#FFF7ED] border-b border-orange-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#040D54] truncate">
                    Panel Slaid ({slides.length})
                  </h3>
                  <p className="text-[10.5px] text-slate-600 truncate">
                    Tekan 1 saat pada kad untuk kunci/menu slaid.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAddSlide('title-body')}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-[11.5px] font-bold flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Slaid</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCloseMobileSheet}
                    aria-label="Tutup Panel Slaid"
                    className="w-8 h-8 rounded-xl bg-white border border-orange-200 text-[#040D54] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Layer-Style Slide List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-white">
                {slides.map((s, idx) => {
                  const isActive = idx === activeSlideIndex;
                  const isChecked = selectedSet.has(s.id);
                  return (
                    <div
                      key={s.id}
                      onClick={() => {
                        if (longPressTriggeredRef.current) {
                          longPressTriggeredRef.current = false;
                          return;
                        }
                        onSelectSlide(idx);
                      }}
                      {...attachLongPressProps(idx)}
                      style={{
                        WebkitTouchCallout: 'none',
                        WebkitUserSelect: 'none',
                      }}
                      className={`p-2 rounded-2xl border-2 flex items-center gap-2 transition-all cursor-pointer select-none ${
                        isActive
                          ? 'bg-[#FA5500] text-white border-[#C93F00] shadow-sm'
                          : isChecked
                          ? 'bg-orange-50 text-[#040D54] border-[#FA5500]'
                          : 'bg-[#FFF7ED]/50 text-[#040D54] border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      {/* Reorder Controls */}
                      <div
                        data-slide-card-action="true"
                        onClick={stopActionBubble}
                        onPointerDown={stopActionBubble}
                        onTouchStart={stopActionBubble}
                        className="flex flex-col items-center gap-0.5 shrink-0"
                      >
                        <button
                          type="button"
                          disabled={idx === 0}
                          onPointerDown={stopActionBubble}
                          onTouchStart={stopActionBubble}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveSlideTo(idx, idx - 1);
                          }}
                          title="Gerak Atas"
                          className="w-6 h-5 rounded flex items-center justify-center disabled:opacity-30 hover:bg-black/10 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <GripVertical className="w-4 h-4 opacity-70" />
                        <button
                          type="button"
                          disabled={idx === slides.length - 1}
                          onPointerDown={stopActionBubble}
                          onTouchStart={stopActionBubble}
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveSlideTo(idx, idx + 1);
                          }}
                          title="Gerak Bawah"
                          className="w-6 h-5 rounded flex items-center justify-center disabled:opacity-30 hover:bg-black/10 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Miniature Thumbnail */}
                      <div className="w-20 aspect-video rounded-lg border border-black/15 overflow-hidden bg-white shrink-0 pointer-events-none">
                        {renderMiniSlidePreview(
                          s,
                          idx,
                          collectSlideImages,
                          getThemeClasses,
                          false
                        )}
                      </div>

                      {/* Slide Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            title={
                              s.locked
                                ? `Slaid S${idx + 1} (Dikunci — tekan 1 saat untuk buka kunci)`
                                : `Slaid S${idx + 1}`
                            }
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 shrink-0 ${
                              isActive
                                ? 'bg-white text-[#C93F00]'
                                : 'bg-white border border-orange-200 text-[#C93F00]'
                            }`}
                          >
                            <span>S{idx + 1}</span>
                            {s.locked && (
                              <Lock
                                className="w-2.5 h-2.5 shrink-0 text-[#C93F00]"
                                aria-label="Dikunci"
                              />
                            )}
                          </span>
                          <span className="text-xs font-bold truncate">
                            {s.title || `Slaid ${idx + 1}`}
                          </span>
                        </div>
                        <p
                          className={`text-[10.5px] truncate mt-0.5 ${
                            isActive ? 'text-white/85' : 'text-slate-500'
                          }`}
                        >
                          {s.locked
                            ? 'Slaid dikunci (tekan 1 saat untuk buka kunci)'
                            : s.hidden
                            ? 'Disembunyikan semasa Slaid Show'
                            : s.bodyText || s.subtitle || 'Slaid sedia disunting'}
                        </p>
                      </div>

                      {/* Action Buttons: Eye, Checkbox, Duplicate, Delete */}
                      <div
                        data-slide-card-action="true"
                        onClick={stopActionBubble}
                        onPointerDown={stopActionBubble}
                        onTouchStart={stopActionBubble}
                        className="flex items-center gap-0.5 shrink-0"
                      >
                        <button
                          type="button"
                          onPointerDown={stopActionBubble}
                          onTouchStart={stopActionBubble}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleHideSlide(idx);
                          }}
                          title={s.hidden ? 'Tunjuk Slaid' : 'Sembunyi Slaid'}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer ${
                            isActive ? 'hover:bg-white/20' : 'hover:bg-orange-100'
                          }`}
                        >
                          {s.hidden ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          aria-label={
                            isChecked
                              ? `Nyahpilih Slaid S${idx + 1}`
                              : `Pilih Slaid S${idx + 1}`
                          }
                          onPointerDown={stopActionBubble}
                          onTouchStart={stopActionBubble}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSelectSlideId(s.id);
                          }}
                          title={
                            isChecked
                              ? 'Nyahpilih slaid ini'
                              : 'Tanda slaid untuk tindakan serentak'
                          }
                          className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer ${
                            isActive ? 'hover:bg-white/20' : 'hover:bg-orange-100'
                          }`}
                        >
                          <span
                            className={`w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center transition-colors ${
                              isChecked
                                ? isActive
                                  ? 'bg-white border-white text-[#C93F00]'
                                  : 'bg-[#FA5500] border-[#C93F00] text-white'
                                : isActive
                                ? 'bg-transparent border-white/85 text-transparent'
                                : 'bg-white border-orange-300 text-transparent'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </button>
                        <button
                          type="button"
                          onPointerDown={stopActionBubble}
                          onTouchStart={stopActionBubble}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateSlide(idx);
                          }}
                          title="Duplikat Slaid"
                          className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer ${
                            isActive ? 'hover:bg-white/20' : 'hover:bg-orange-100'
                          }`}
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={slides.length <= 1 || Boolean(s.locked)}
                          onPointerDown={stopActionBubble}
                          onTouchStart={stopActionBubble}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSlide(idx);
                          }}
                          title={
                            s.locked
                              ? 'Slaid dikunci — buka kunci dahulu untuk memadam'
                              : 'Padam Slaid'
                          }
                          className={`w-8 h-8 rounded-xl flex items-center justify-center disabled:opacity-35 cursor-pointer ${
                            isActive
                              ? 'hover:bg-white/20 text-white'
                              : 'hover:bg-rose-100 text-rose-600'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}

      <BentangSlideContextMenu
        state={contextMenu}
        slides={slides}
        onClose={() => setContextMenu(null)}
        onAddSlide={onAddSlide}
        onDuplicateSlide={onDuplicateSlide}
        onDeleteSlide={onDeleteSlide}
        onMoveSlideTo={onMoveSlideTo}
        onToggleHideSlide={onToggleHideSlide}
        onToggleLockSlide={onToggleLockSlide}
        onChangeSlideLayout={onChangeSlideLayout}
      />
    </>
  );
};
