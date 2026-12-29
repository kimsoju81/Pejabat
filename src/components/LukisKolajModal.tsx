import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  X,
  Image as ImageIcon,
  FolderOpen,
  GripHorizontal,
  LayoutGrid,
  Ratio,
  Frame,
  ImagePlus,
  Shapes,
  Move,
  RotateCcw,
  ZoomIn,
} from 'lucide-react';
import {
  SavedBentangWork,
  SavedLembarWork,
  SavedLukisWork,
  SavedSuratWork,
  SavedWork,
} from '../types/pejabat';
import {
  KOLAJ_20_LAYOUTS,
  KOLAJ_GAYA_BARU_LAYOUTS,
  KOLAJ_ALL_LAYOUTS,
  KOLAJ_ASPECT_RATIOS,
  KolajAspectRatioId,
  KolajImageTransform,
  DEFAULT_KOLAJ_IMAGE_TRANSFORM,
  computeClampedCoverDrawRect,
  computeKolajCellRects,
  flattenKolajGridToPngDataUrl,
  getCellShapeClipPath,
  getDefaultKolajLayoutId,
} from '../utils/kolajGridEngine';
import { dataUrlToBlob } from '../utils/imageOperations';
import { triggerReliableBlobDownload } from '../utils/fileOperations';

export interface LaciExtractedImage {
  id: string;
  url: string;
  title: string;
  sourceLabel: string;
}

export function extractImagesFromLaciWorks(savedWorks: SavedWork[]): LaciExtractedImage[] {
  const results: LaciExtractedImage[] = [];
  const seen = new Set<string>();

  const pushUnique = (id: string, url: string | undefined | null, title: string, sourceLabel: string) => {
    if (!url || typeof url !== 'string' || url.trim().length < 20) return;
    if (seen.has(url)) return;
    seen.add(url);
    results.push({ id, url, title, sourceLabel });
  };

  savedWorks.forEach((w) => {
    if (w.type === 'lukis') {
      const lw = w as SavedLukisWork;
      pushUnique(`l-main-${lw.id}`, lw.imageDataUrl || lw.canvasDataUrl, lw.title || 'Lukisan', 'Lukis');
      (lw.photoOverlays || []).forEach((po, idx) => {
        pushUnique(`l-po-${lw.id}-${idx}`, po.imageDataUrl, po.label || lw.title || 'Foto Lukis', 'Lukis');
      });
    } else if (w.type === 'bentang') {
      const bw = w as SavedBentangWork;
      (bw.slides || []).forEach((sl, sIdx) => {
        pushUnique(`b-sl-${bw.id}-${sIdx}`, sl.imageDataUrl, `${bw.title || 'Slaid'} #${sIdx + 1}`, 'Bentang');
        (sl.extraImages || []).forEach((exUrl, eIdx) => {
          pushUnique(`b-ex-${bw.id}-${sIdx}-${eIdx}`, exUrl, `${bw.title || 'Imej Slaid'} #${sIdx + 1}`, 'Bentang');
        });
        (sl.visualElements || []).forEach((ve, vIdx) => {
          if (ve.imageDataUrl) {
            pushUnique(`b-ve-${bw.id}-${sIdx}-${vIdx}`, ve.imageDataUrl, bw.title || 'Elemen Slaid', 'Bentang');
          }
        });
      });
    } else if (w.type === 'surat') {
      const sw = w as SavedSuratWork;
      (sw.attachedImages || []).forEach((img, idx) => {
        pushUnique(`s-att-${sw.id}-${idx}`, img.dataUrl, img.title || sw.title || 'Lampiran Surat', 'Surat');
      });
    } else if (w.type === 'lembar') {
      const lem = w as SavedLembarWork;
      (lem.attachedImages || []).forEach((img, idx) => {
        pushUnique(`lem-att-${lem.id}-${idx}`, img.dataUrl, img.title || lem.title || 'Lampiran Lembar', 'Lembar');
      });
    }
  });

  // Juga sertakan gambar muat naik peribadi dari storan Unsur jika ada
  try {
    const raw = localStorage.getItem('pejabat_custom_unsur_assets_v2');
    if (raw) {
      const parsed = JSON.parse(raw) as Array<{ id?: string; title?: string; imageUrl?: string }>;
      if (Array.isArray(parsed)) {
        parsed.forEach((item, idx) => {
          if (item?.imageUrl) {
            pushUnique(`u-cust-${item.id || idx}`, item.imageUrl, item.title || 'Foto Unsur', 'Unsur');
          }
        });
      }
    }
  } catch {
    // ignore storage errors
  }

  return results;
}

interface KolajLaciPickerModalProps {
  isOpen: boolean;
  savedWorks: SavedWork[];
  maxSelectable: number;
  onClose: () => void;
  onConfirmSelect: (selectedUrls: { url: string; title: string }[]) => void;
}

export const KolajLaciPickerModal: React.FC<KolajLaciPickerModalProps> = ({
  isOpen,
  savedWorks,
  maxSelectable,
  onClose,
  onConfirmSelect,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const laciImages = useMemo(
    () => (isOpen ? extractImagesFromLaciWorks(savedWorks) : []),
    [isOpen, savedWorks]
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedIds([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= maxSelectable) {
        return prev;
      }
      return [...prev, id];
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[96] bg-[#0f1c30]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 font-sans"
    >
      <div className="bg-white border-2 border-[#0f1c30] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-4 py-3 bg-[#0f1c30] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold leading-tight">
                Gambar Laci (Pilihan Pelbagai)
              </h3>
              <p className="text-[11px] text-slate-300">
                Dipilih: {selectedIds.length} / {maxSelectable} baki slot kolaj
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Gambar Laci"
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-[#efece1]/45">
          {laciImages.length === 0 ? (
            <div className="py-16 text-center space-y-2 bg-white rounded-xl border border-slate-200">
              <ImageIcon className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800">
                Tiada gambar ditemui dalam Laci anda.
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Simpan lukisan atau lampiran foto di modul Lukis, Bentang, Surat atau Lembar terlebih dahulu, atau guna butang &ldquo;Gambar Peranti&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {laciImages.map((item) => {
                const orderIdx = selectedIds.indexOf(item.id);
                const isSelected = orderIdx !== -1;
                const isLimitReached = !isSelected && selectedIds.length >= maxSelectable;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isLimitReached}
                    onClick={() => toggleSelect(item.id)}
                    className={`group relative rounded-xl overflow-hidden border-2 bg-white text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0f1c30] ring-2 ring-[#0f1c30]/40 shadow-md scale-[0.98]'
                        : isLimitReached
                        ? 'border-slate-200 opacity-45 cursor-not-allowed'
                        : 'border-slate-200 hover:border-[#0f1c30]/60 shadow-xs'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
                      <img
                        src={item.url}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div
                        className={`absolute top-2 right-2 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[11px] font-bold transition-colors ${
                          isSelected
                            ? 'bg-[#0f1c30] border-white text-white shadow'
                            : 'bg-white/90 border-slate-400 text-transparent group-hover:border-[#0f1c30]'
                        }`}
                      >
                        {isSelected ? orderIdx + 1 : '✓'}
                      </div>
                    </div>
                    <div className="px-2.5 py-2 bg-white">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.title}</p>
                      <p className="text-[10px] font-bold text-[#0f1c30]">{item.sourceLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-4 py-3 bg-[#fdf2f8] border-t border-[#f9a8d4] flex items-center justify-between gap-3 font-[Arial,sans-serif]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#fce7f3] text-black border border-[#db2777]/35 text-xs font-bold hover:bg-[#fbcfe8] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => {
              const chosen = selectedIds
                .map((id) => laciImages.find((img) => img.id === id))
                .filter((x): x is LaciExtractedImage => Boolean(x))
                .map((x) => ({ url: x.url, title: x.title }));
              onConfirmSelect(chosen);
            }}
            className="px-5 py-2 rounded-xl bg-[#0f1c30] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shadow-sm hover:bg-[#1a2f4f]"
          >
            <Check className="w-4 h-4" />
            <span>Tambah ke Kolaj ({selectedIds.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export interface KolajWorkspaceSaveState {
  isSavingLaci: boolean;
  isDirectSaving: boolean;
  isWhatsappSharing: boolean;
  directSaveSuccess: boolean;
}

interface KolajModuleWorkspaceProps {
  images: { url: string; title: string }[];
  onImagesChange: React.Dispatch<React.SetStateAction<{ url: string; title: string }[]>>;
  onAddMorePhotos: () => void;
  onSaveToLaci: (result: { dataUrl: string; width: number; height: number; photoCount: number }) => void;
  directSaveSignal?: number;
  saveToLaciSignal?: number;
  whatsappShareSignal?: number;
  onSaveStateChange?: (state: KolajWorkspaceSaveState) => void;
}

type EditorBottomTab = 'hampar' | 'gaya-baru' | 'nisbah' | 'bingkai';
type GayaBaruFilter =
  | 'semua'
  | 'circle'
  | 'mosaic'
  | 'bento-tri'
  | 'triangle'
  | 'hexagon'
  | 'star';

const COLLAGE_BG_SWATCHES = [
  '#FFFFFF',
  '#000000',
  '#efece1',
  '#0f1c30',
  '#F1F5F9',
  '#FEE2E2',
  '#DBEAFE',
  '#DCFCE7',
  '#FEF3C7',
  '#F3E8FF',
];

export const KolajModuleWorkspace: React.FC<KolajModuleWorkspaceProps> = ({
  images,
  onImagesChange,
  onAddMorePhotos,
  onSaveToLaci,
  directSaveSignal = 0,
  saveToLaciSignal = 0,
  whatsappShareSignal = 0,
  onSaveStateChange,
}) => {
  const [layoutId, setLayoutId] = useState<string>(() =>
    getDefaultKolajLayoutId(images.length)
  );
  const [aspectRatioId, setAspectRatioId] = useState<KolajAspectRatioId>('1:1');
  const [gapPx, setGapPx] = useState<number>(8);
  const [radiusPx, setRadiusPx] = useState<number>(8);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [activeBottomTab, setActiveBottomTab] = useState<EditorBottomTab>('hampar');
  const [gayaBaruFilter, setGayaBaruFilter] = useState<GayaBaruFilter>('semua');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isDirectSaving, setIsDirectSaving] = useState<boolean>(false);
  const [isWhatsappSharing, setIsWhatsappSharing] = useState<boolean>(false);
  const [directSaveSuccess, setDirectSaveSuccess] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const statusToastTimerRef = useRef<number | null>(null);
  const prevImageCountRef = useRef<number>(images.length);
  const lastDirectSaveSignalRef = useRef<number>(directSaveSignal);
  const lastSaveToLaciSignalRef = useRef<number>(saveToLaciSignal);
  const lastWhatsappShareSignalRef = useRef<number>(whatsappShareSignal);

  // Real-time Pointer Drag & Drop swap state
  const [dragSourceIdx, setDragSourceIdx] = useState<number | null>(null);
  const [dragPointer, setDragPointer] = useState<{ x: number; y: number } | null>(null);
  const dragSourceRef = useRef<number | null>(null);

  // Per-slot manual image pan & scale state (preserved across Hampar, Gaya Baru, Nisbah, Bingkai & swaps)
  const [slotTransforms, setSlotTransforms] = useState<KolajImageTransform[]>(() =>
    images.map(() => ({ ...DEFAULT_KOLAJ_IMAGE_TRANSFORM }))
  );
  const slotTransformsRef = useRef<KolajImageTransform[]>(slotTransforms);
  const [naturalSizes, setNaturalSizes] = useState<Record<string, { w: number; h: number }>>({});
  const naturalSizesRef = useRef<Record<string, { w: number; h: number }>>({});
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(() =>
    images.length > 0 ? 0 : null
  );
  const [interactionMode, setInteractionMode] = useState<'pan' | 'swap'>('pan');
  const [panningSlotIdx, setPanningSlotIdx] = useState<number | null>(null);
  const panSessionRef = useRef<{
    slotIndex: number;
    lastClientX: number;
    lastClientY: number;
    cellW: number;
    cellH: number;
    imgW: number;
    imgH: number;
  } | null>(null);

  // Measure available preview container size to keep aspect ratio crisp without scroll overflow
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const [stageBounds, setStageBounds] = useState<{ w: number; h: number }>({ w: 420, h: 420 });

  useEffect(() => {
    slotTransformsRef.current = slotTransforms;
  }, [slotTransforms]);

  useEffect(() => {
    naturalSizesRef.current = naturalSizes;
  }, [naturalSizes]);

  useEffect(() => {
    setSlotTransforms((prev) => {
      if (prev.length === images.length) return prev;
      const next = images.map((_, idx) => prev[idx] ?? { ...DEFAULT_KOLAJ_IMAGE_TRANSFORM });
      slotTransformsRef.current = next;
      return next;
    });
    setSelectedSlotIdx((prev) => {
      if (images.length === 0) return null;
      if (prev === null || prev >= images.length) return 0;
      return prev;
    });
    // Prune stale image URL keys so removed multi-KB/MB data URLs can be garbage-collected
    const activeUrlSet = new Set(images.map((item) => item.url));
    setNaturalSizes((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((k) => activeUrlSet.has(k))) return prev;
      const pruned: Record<string, { w: number; h: number }> = {};
      for (const k of keys) {
        if (activeUrlSet.has(k)) pruned[k] = prev[k];
      }
      naturalSizesRef.current = pruned;
      return pruned;
    });
  }, [images]);

  useEffect(() => {
    if (prevImageCountRef.current !== images.length && images.length > 0) {
      prevImageCountRef.current = images.length;
      setLayoutId(getDefaultKolajLayoutId(images.length));
    }
  }, [images.length]);

  const onSaveStateChangeRef = useRef(onSaveStateChange);
  onSaveStateChangeRef.current = onSaveStateChange;

  useEffect(() => {
    onSaveStateChangeRef.current?.({
      isSavingLaci: isExporting,
      isDirectSaving,
      isWhatsappSharing,
      directSaveSuccess,
    });
  }, [isExporting, isDirectSaving, isWhatsappSharing, directSaveSuccess]);

  useEffect(() => {
    return () => {
      if (statusToastTimerRef.current !== null) {
        window.clearTimeout(statusToastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!stageWrapperRef.current) return;
    const el = stageWrapperRef.current;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setStageBounds((prev) =>
          prev.w === rect.width && prev.h === rect.height
            ? prev
            : { w: rect.width, h: rect.height }
        );
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Global pointer move & up listeners for manual clamped image panning inside a cell
  useEffect(() => {
    if (panningSlotIdx === null) return;

    const handlePanMove = (e: PointerEvent) => {
      const session = panSessionRef.current;
      if (!session) return;

      const stepDx = e.clientX - session.lastClientX;
      const stepDy = e.clientY - session.lastClientY;
      session.lastClientX = e.clientX;
      session.lastClientY = e.clientY;

      if (Math.abs(stepDx) < 0.01 && Math.abs(stepDy) < 0.01) return;

      setSlotTransforms((prev) => {
        const idx = session.slotIndex;
        if (idx < 0 || idx >= prev.length) return prev;
        const cur = prev[idx] ?? DEFAULT_KOLAJ_IMAGE_TRANSFORM;

        const curRect = computeClampedCoverDrawRect(
          session.cellW,
          session.cellH,
          session.imgW,
          session.imgH,
          cur
        );

        let nextScale = curRect.clampedScale;
        let activeRect = curRect;
        let basePanX = curRect.clampedPanX;
        let basePanY = curRect.clampedPanY;

        // If the user drags along an axis that currently has 0 overflow (e.g., exact cover fit at 1.0x),
        // smoothly bump scale >= 1.25 so panning left/right/up/down works without ever exposing empty gaps.
        const needsBumpX = Math.abs(stepDx) > 0.5 && curRect.maxOffsetX < 1;
        const needsBumpY = Math.abs(stepDy) > 0.5 && curRect.maxOffsetY < 1;
        if (needsBumpX || needsBumpY) {
          const prevOffsetX = curRect.clampedPanX * curRect.maxOffsetX;
          const prevOffsetY = curRect.clampedPanY * curRect.maxOffsetY;
          nextScale = Math.max(curRect.clampedScale, 1.25);
          activeRect = computeClampedCoverDrawRect(
            session.cellW,
            session.cellH,
            session.imgW,
            session.imgH,
            { panX: 0, panY: 0, scale: nextScale }
          );
          basePanX =
            activeRect.maxOffsetX > 0.5
              ? Math.max(-1, Math.min(1, prevOffsetX / activeRect.maxOffsetX))
              : 0;
          basePanY =
            activeRect.maxOffsetY > 0.5
              ? Math.max(-1, Math.min(1, prevOffsetY / activeRect.maxOffsetY))
              : 0;
        }

        const nextPanX =
          activeRect.maxOffsetX > 0.5
            ? Math.max(-1, Math.min(1, basePanX + stepDx / activeRect.maxOffsetX))
            : 0;
        const nextPanY =
          activeRect.maxOffsetY > 0.5
            ? Math.max(-1, Math.min(1, basePanY + stepDy / activeRect.maxOffsetY))
            : 0;

        if (
          Math.abs(nextPanX - cur.panX) < 0.0001 &&
          Math.abs(nextPanY - cur.panY) < 0.0001 &&
          Math.abs(nextScale - cur.scale) < 0.0001
        ) {
          return prev;
        }

        const copy = [...prev];
        copy[idx] = { panX: nextPanX, panY: nextPanY, scale: nextScale };
        slotTransformsRef.current = copy;
        return copy;
      });
    };

    const handlePanEnd = () => {
      panSessionRef.current = null;
      setPanningSlotIdx(null);
    };

    window.addEventListener('pointermove', handlePanMove);
    window.addEventListener('pointerup', handlePanEnd);
    window.addEventListener('pointercancel', handlePanEnd);
    return () => {
      window.removeEventListener('pointermove', handlePanMove);
      window.removeEventListener('pointerup', handlePanEnd);
      window.removeEventListener('pointercancel', handlePanEnd);
    };
  }, [panningSlotIdx]);

  // Global pointer move & up listeners so slot-swap dragging works smoothly on mouse & touch
  useEffect(() => {
    if (dragSourceIdx === null) return;

    const handleMove = (e: PointerEvent) => {
      setDragPointer({ x: e.clientX, y: e.clientY });
      const targetEl = document.elementFromPoint(e.clientX, e.clientY);
      const slotEl = targetEl?.closest('[data-collage-slot-index]') as HTMLElement | null;
      if (slotEl) {
        const hoverIdx = Number(slotEl.getAttribute('data-collage-slot-index'));
        const curIdx = dragSourceRef.current;
        if (
          curIdx !== null &&
          !Number.isNaN(hoverIdx) &&
          hoverIdx !== curIdx &&
          hoverIdx >= 0 &&
          hoverIdx < images.length
        ) {
          onImagesChange((prev) => {
            const copy = [...prev];
            const temp = copy[curIdx];
            copy[curIdx] = copy[hoverIdx];
            copy[hoverIdx] = temp;
            return copy;
          });
          setSlotTransforms((prev) => {
            const copy = [...prev];
            const tCur = copy[curIdx] ?? { ...DEFAULT_KOLAJ_IMAGE_TRANSFORM };
            const tHov = copy[hoverIdx] ?? { ...DEFAULT_KOLAJ_IMAGE_TRANSFORM };
            copy[curIdx] = tHov;
            copy[hoverIdx] = tCur;
            slotTransformsRef.current = copy;
            return copy;
          });
          setSelectedSlotIdx(hoverIdx);
          dragSourceRef.current = hoverIdx;
          setDragSourceIdx(hoverIdx);
        }
      }
    };

    const handleEnd = () => {
      dragSourceRef.current = null;
      setDragSourceIdx(null);
      setDragPointer(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [dragSourceIdx, images.length, onImagesChange]);

  const ratioSpec = useMemo(
    () => KOLAJ_ASPECT_RATIOS.find((r) => r.id === aspectRatioId) || KOLAJ_ASPECT_RATIOS[0],
    [aspectRatioId]
  );

  const activePreset = useMemo(
    () => KOLAJ_ALL_LAYOUTS.find((l) => l.id === layoutId) || KOLAJ_ALL_LAYOUTS[0],
    [layoutId]
  );

  const resolvedGrid = useMemo(
    () => activePreset.resolve(Math.max(1, Math.min(16, images.length))),
    [activePreset, images.length]
  );

  // Fit preview box cleanly inside stageBounds with exact ratio
  const previewBoxSize = useMemo(() => {
    const availW = Math.max(180, stageBounds.w - 24);
    const availH = Math.max(180, stageBounds.h - 24);
    const targetRatio = ratioSpec.exportWidth / ratioSpec.exportHeight;
    let width = availW;
    let height = width / targetRatio;
    if (height > availH) {
      height = availH;
      width = height * targetRatio;
    }
    return {
      width: Math.round(width),
      height: Math.round(height),
    };
  }, [stageBounds, ratioSpec]);

  const stageCellRects = useMemo(
    () =>
      computeKolajCellRects(
        resolvedGrid,
        previewBoxSize.width,
        previewBoxSize.height,
        gapPx
      ),
    [resolvedGrid, previewBoxSize.width, previewBoxSize.height, gapPx]
  );

  const filteredGayaBaruLayouts = useMemo(() => {
    if (gayaBaruFilter === 'semua') return KOLAJ_GAYA_BARU_LAYOUTS;
    return KOLAJ_GAYA_BARU_LAYOUTS.filter((p) => p.category === gayaBaruFilter);
  }, [gayaBaruFilter]);

  const showStatusNotice = (msg: string) => {
    setStatusNotice(msg);
    if (statusToastTimerRef.current !== null) {
      window.clearTimeout(statusToastTimerRef.current);
    }
    statusToastTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
    }, 3400);
  };

  const handleSaveLaci = async () => {
    if (isExporting || isDirectSaving || isWhatsappSharing || images.length === 0) return;
    setIsExporting(true);
    try {
      const isTransparentBg =
        !bgColor || bgColor.toLowerCase() === 'transparent' || bgColor.toLowerCase().startsWith('rgba');
      const result = await flattenKolajGridToPngDataUrl({
        images: images.map((i) => i.url),
        imageTransforms: slotTransformsRef.current,
        layoutId,
        aspectRatioId,
        gapPx,
        radiusPx,
        bgColor,
        previewReferenceWidthPx: previewBoxSize.width,
        mimeType: isTransparentBg ? 'image/png' : 'image/jpeg',
        quality: 0.91,
      });
      if (result.dataUrl) {
        onSaveToLaci({
          ...result,
          photoCount: images.length,
        });
        showStatusNotice('Disimpan di Laci');
      } else {
        showStatusNotice('Gagal menjana gambar kolaj. Cuba lagi.');
      }
    } catch {
      showStatusNotice('Gagal menyimpan kolaj ke Laci.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDirectSaveJpeg = async () => {
    if (isDirectSaving || isExporting || isWhatsappSharing || images.length === 0) return;
    setIsDirectSaving(true);
    setDirectSaveSuccess(false);
    try {
      const result = await flattenKolajGridToPngDataUrl({
        images: images.map((i) => i.url),
        imageTransforms: slotTransformsRef.current,
        layoutId,
        aspectRatioId,
        gapPx,
        radiusPx,
        bgColor,
        previewReferenceWidthPx: previewBoxSize.width,
        mimeType: 'image/jpeg',
        quality: 0.92,
      });
      if (result.dataUrl) {
        const now = new Date();
        const pad2 = (n: number) => String(n).padStart(2, '0');
        const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(
          now.getHours()
        )}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
        const safeRatio = aspectRatioId.replace(':', 'x');
        const fileName = `kolaj-pejabat-${safeRatio}-${stamp}.jpg`;
        const blob = dataUrlToBlob(result.dataUrl);
        if (blob) {
          triggerReliableBlobDownload(blob, fileName, 12000);
        } else {
          const link = document.createElement('a');
          link.href = result.dataUrl;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        setDirectSaveSuccess(true);
        showStatusNotice('Disimpan di Peranti (.jpg)');
        window.setTimeout(() => setDirectSaveSuccess(false), 2600);
      } else {
        showStatusNotice('Gagal menjana fail JPG kolaj.');
      }
    } catch {
      showStatusNotice('Gagal memuat turun kolaj. Cuba lagi.');
    } finally {
      setIsDirectSaving(false);
    }
  };

  const handleShareWhatsapp = async () => {
    if (isWhatsappSharing || isExporting || isDirectSaving || images.length === 0) return;
    setIsWhatsappSharing(true);
    try {
      const result = await flattenKolajGridToPngDataUrl({
        images: images.map((i) => i.url),
        imageTransforms: slotTransformsRef.current,
        layoutId,
        aspectRatioId,
        gapPx,
        radiusPx,
        bgColor,
        previewReferenceWidthPx: previewBoxSize.width,
        mimeType: 'image/jpeg',
        quality: 0.91,
      });
      if (!result.dataUrl) {
        showStatusNotice('Gagal menjana kolaj untuk dikongsi.');
        return;
      }

      const now = new Date();
      const pad2 = (n: number) => String(n).padStart(2, '0');
      const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(
        now.getHours()
      )}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
      const safeRatio = aspectRatioId.replace(':', 'x');
      const fileName = `kolaj-pejabat-${safeRatio}-${stamp}.jpg`;
      const shareText = `Kolaj Foto (${images.length} gambar · ${aspectRatioId})`;
      const blob = dataUrlToBlob(result.dataUrl);

      let sharedViaNative = false;
      try {
        if (blob) {
          const file = new File([blob], fileName, { type: 'image/jpeg' });
          if (
            typeof navigator.share === 'function' &&
            typeof navigator.canShare === 'function' &&
            navigator.canShare({ files: [file] })
          ) {
            await navigator.share({
              title: 'Kolaj Foto Pejabat',
              text: shareText,
              files: [file],
            });
            sharedViaNative = true;
            showStatusNotice('Kolaj dihantar ke WhatsApp');
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }

      if (!sharedViaNative) {
        if (blob) {
          triggerReliableBlobDownload(blob, fileName, 12000);
        } else {
          const dlLink = document.createElement('a');
          dlLink.href = result.dataUrl;
          dlLink.download = fileName;
          document.body.appendChild(dlLink);
          dlLink.click();
          document.body.removeChild(dlLink);
        }

        const waLink = document.createElement('a');
        waLink.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        document.body.appendChild(waLink);
        waLink.click();
        document.body.removeChild(waLink);

        showStatusNotice('Gambar kolaj dimuat turun & WhatsApp dibuka');
      }
    } catch {
      showStatusNotice('Gagal berkongsi kolaj. Cuba lagi.');
    } finally {
      setIsWhatsappSharing(false);
    }
  };

  useEffect(() => {
    if (directSaveSignal !== lastDirectSaveSignalRef.current) {
      lastDirectSaveSignalRef.current = directSaveSignal;
      if (directSaveSignal > 0) {
        void handleDirectSaveJpeg();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [directSaveSignal]);

  useEffect(() => {
    if (saveToLaciSignal !== lastSaveToLaciSignalRef.current) {
      lastSaveToLaciSignalRef.current = saveToLaciSignal;
      if (saveToLaciSignal > 0) {
        void handleSaveLaci();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveToLaciSignal]);

  useEffect(() => {
    if (whatsappShareSignal !== lastWhatsappShareSignalRef.current) {
      lastWhatsappShareSignalRef.current = whatsappShareSignal;
      if (whatsappShareSignal > 0) {
        void handleShareWhatsapp();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whatsappShareSignal]);

  if (images.length === 0) {
    return (
      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center p-6 bg-slate-100/80 gap-4">
        <p className="text-sm font-bold text-[#0f1c30]">
          Belum ada gambar dipilih untuk kolaj.
        </p>
        <button
          type="button"
          onClick={onAddMorePhotos}
          className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Tambah Foto</span>
        </button>
      </div>
    );
  }

  const draggingItem = dragSourceIdx !== null ? images[dragSourceIdx] : null;
  const activeSlotIdx =
    selectedSlotIdx !== null && selectedSlotIdx >= 0 && selectedSlotIdx < images.length
      ? selectedSlotIdx
      : 0;
  const activeSlotTransform = slotTransforms[activeSlotIdx] ?? DEFAULT_KOLAJ_IMAGE_TRANSFORM;
  const isActiveSlotModified =
    Math.abs(activeSlotTransform.panX) > 0.001 ||
    Math.abs(activeSlotTransform.panY) > 0.001 ||
    Math.abs(activeSlotTransform.scale - 1) > 0.001;

  const updateSlotScale = (slotIdx: number, nextScale: number) => {
    const clamped = Math.max(1, Math.min(3, nextScale));
    setSlotTransforms((prev) => {
      const copy = [...prev];
      const cur = copy[slotIdx] ?? { ...DEFAULT_KOLAJ_IMAGE_TRANSFORM };
      copy[slotIdx] = { ...cur, scale: clamped };
      slotTransformsRef.current = copy;
      return copy;
    });
  };

  const resetSlotTransform = (slotIdx: number) => {
    setSlotTransforms((prev) => {
      const copy = [...prev];
      copy[slotIdx] = { ...DEFAULT_KOLAJ_IMAGE_TRANSFORM };
      slotTransformsRef.current = copy;
      return copy;
    });
  };

  const startSwapDrag = (slotIndex: number, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedSlotIdx(slotIndex);
    dragSourceRef.current = slotIndex;
    setDragSourceIdx(slotIndex);
    setDragPointer({ x: e.clientX, y: e.clientY });
  };

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden bg-[#faf0f5] font-[Arial,sans-serif] select-none">
      {/* COMPACT CELL FRAMING & MODE BAR (Geser Gambar vs Tukar Petak + Zum + Set Semula) */}
      <div className="shrink-0 bg-[#fdf2f8] border-b border-[#f9a8d4] px-2.5 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInteractionMode('pan')}
            className={`px-2.5 py-1 rounded-lg font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
              interactionMode === 'pan'
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-xs'
                : 'bg-[#fce7f3] text-black border-[#db2777]/35 hover:bg-[#fbcfe8]'
            }`}
          >
            <Move className="w-3.5 h-3.5 shrink-0" />
            <span>Geser Gambar</span>
          </button>
          <button
            type="button"
            onClick={() => setInteractionMode('swap')}
            className={`px-2.5 py-1 rounded-lg font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
              interactionMode === 'swap'
                ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-xs'
                : 'bg-[#fce7f3] text-black border-[#db2777]/35 hover:bg-[#fbcfe8]'
            }`}
          >
            <GripHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>Tukar Petak</span>
          </button>
        </div>

        <div className="flex items-center gap-2 bg-[#fce7f3] border border-[#db2777]/35 rounded-lg px-2.5 py-1">
          <span className="font-bold text-black whitespace-nowrap">
            Petak {activeSlotIdx + 1}
          </span>
          <ZoomIn className="w-3.5 h-3.5 text-[#0f1c30] shrink-0" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            aria-label="Skala zum gambar petak dipilih"
            value={activeSlotTransform.scale}
            onChange={(e) => updateSlotScale(activeSlotIdx, Number(e.target.value))}
            className="w-20 sm:w-28 accent-[#0f1c30] cursor-pointer"
          />
          <span className="font-mono font-bold text-[#0f1c30] text-[11px] min-w-[36px] text-right">
            {activeSlotTransform.scale.toFixed(2)}x
          </span>
          <button
            type="button"
            disabled={!isActiveSlotModified}
            onClick={() => resetSlotTransform(activeSlotIdx)}
            title="Set semula kedudukan & zum petak ini"
            className="px-2 py-0.5 rounded-md bg-white/85 hover:bg-white text-black border border-[#0f1c30]/30 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">Set Semula</span>
          </button>
        </div>
      </div>

      {/* CENTER COLLAGE STAGE */}
      <div
        ref={stageWrapperRef}
        className="flex-1 min-h-0 flex items-center justify-center p-3 overflow-hidden relative"
      >
        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2 whitespace-nowrap pointer-events-none"
          >
            <Check className="w-4 h-4 stroke-[2.5] shrink-0" />
            <span>{statusNotice}</span>
          </div>
        )}
          <div
            style={{
              width: `${previewBoxSize.width}px`,
              height: `${previewBoxSize.height}px`,
              backgroundColor: bgColor,
            }}
            className="relative shadow-[0_14px_40px_rgba(15,28,48,0.22)] transition-[background-color] duration-150 overflow-hidden shrink-0"
          >
            {stageCellRects.map((rect) => {
              const imgItem = images[rect.slotIndex];
              const isDraggingThis = dragSourceIdx === rect.slotIndex;
              const isPanningThis = panningSlotIdx === rect.slotIndex;
              const isSelectedThis = activeSlotIdx === rect.slotIndex;
              if (!imgItem) return null;
              const shapeClip = getCellShapeClipPath(rect.shape);
              const transform = slotTransforms[rect.slotIndex] ?? DEFAULT_KOLAJ_IMAGE_TRANSFORM;
              const natSize = naturalSizes[imgItem.url];
              const drawRect =
                natSize && natSize.w > 0 && natSize.h > 0
                  ? computeClampedCoverDrawRect(
                      rect.w,
                      rect.h,
                      natSize.w,
                      natSize.h,
                      transform
                    )
                  : null;

              const badgePosClass =
                rect.shape === 'circle' || rect.shape === 'triangle-up'
                  ? 'bottom-2 left-1/2 -translate-x-1/2'
                  : rect.shape === 'triangle-down'
                  ? 'top-2 left-1/2 -translate-x-1/2'
                  : rect.shape === 'triangle-tl'
                  ? 'top-2 left-2'
                  : rect.shape === 'hexagon' ||
                    rect.shape === 'hexagon-flat' ||
                    rect.shape === 'star' ||
                    rect.shape === 'star-4'
                  ? 'bottom-3 left-1/2 -translate-x-1/2'
                  : 'bottom-1.5 right-1.5';

              return (
                <div
                  key={`cell-${rect.slotIndex}`}
                  data-collage-slot-index={rect.slotIndex}
                  onPointerDown={(e) => {
                    if (interactionMode === 'swap') {
                      startSwapDrag(rect.slotIndex, e);
                      return;
                    }
                    e.preventDefault();
                    setSelectedSlotIdx(rect.slotIndex);
                    const knownSize = naturalSizesRef.current[imgItem.url];
                    const imgW = knownSize?.w || rect.w;
                    const imgH = knownSize?.h || rect.h;
                    panSessionRef.current = {
                      slotIndex: rect.slotIndex,
                      lastClientX: e.clientX,
                      lastClientY: e.clientY,
                      cellW: rect.w,
                      cellH: rect.h,
                      imgW,
                      imgH,
                    };
                    setPanningSlotIdx(rect.slotIndex);
                  }}
                  style={{
                    left: `${rect.x}px`,
                    top: `${rect.y}px`,
                    width: `${rect.w}px`,
                    height: `${rect.h}px`,
                    borderRadius:
                      rect.shape === 'circle'
                        ? '9999px'
                        : rect.shape === 'rect'
                        ? `${radiusPx}px`
                        : '0px',
                    clipPath: shapeClip,
                    WebkitClipPath: shapeClip,
                    touchAction: 'none',
                  }}
                  className={`absolute overflow-hidden group transition-transform duration-150 ${
                    interactionMode === 'swap'
                      ? 'cursor-grab active:cursor-grabbing'
                      : 'cursor-move'
                  } ${
                    isDraggingThis
                      ? 'ring-4 ring-[#0f1c30] scale-[0.96] opacity-75 z-10'
                      : isPanningThis
                      ? 'ring-4 ring-[#0f1c30] z-10'
                      : isSelectedThis
                      ? 'ring-2 ring-[#DB2777] z-[5]'
                      : 'hover:ring-2 hover:ring-[#0f1c30]/50'
                  }`}
                >
                  <img
                    src={imgItem.url}
                    alt={imgItem.title}
                    decoding="async"
                    draggable={false}
                    onLoad={(e) => {
                      const nw = e.currentTarget.naturalWidth;
                      const nh = e.currentTarget.naturalHeight;
                      if (nw > 0 && nh > 0) {
                        setNaturalSizes((prev) => {
                          const existing = prev[imgItem.url];
                          if (existing && existing.w === nw && existing.h === nh) return prev;
                          const next = { ...prev, [imgItem.url]: { w: nw, h: nh } };
                          naturalSizesRef.current = next;
                          return next;
                        });
                      }
                    }}
                    style={
                      drawRect
                        ? {
                            position: 'absolute',
                            left: `${drawRect.drawX}px`,
                            top: `${drawRect.drawY}px`,
                            width: `${drawRect.drawW}px`,
                            height: `${drawRect.drawH}px`,
                            maxWidth: 'none',
                            maxHeight: 'none',
                          }
                        : undefined
                    }
                    className={
                      drawRect
                        ? 'select-none pointer-events-none block'
                        : 'w-full h-full object-contain select-none pointer-events-none block'
                    }
                  />
                  {/* Dedicated drag-to-swap handle — always allows swapping slots even while in Geser Gambar mode */}
                  <button
                    type="button"
                    aria-label={`Tukar kedudukan petak ${rect.slotIndex + 1}`}
                    title="Seret untuk tukar kedudukan petak"
                    onPointerDown={(e) => startSwapDrag(rect.slotIndex, e)}
                    style={{ touchAction: 'none' }}
                    className={`absolute ${badgePosClass} bg-[#0f1c30]/85 hover:bg-[#0f1c30] text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow transition-opacity flex items-center gap-0.5 cursor-grab active:cursor-grabbing ${
                      isSelectedThis || interactionMode === 'swap'
                        ? 'opacity-95'
                        : 'opacity-75 sm:opacity-0 sm:group-hover:opacity-100'
                    }`}
                  >
                    <GripHorizontal className="w-3 h-3" />
                    <span>{rect.slotIndex + 1}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Floating drag preview following pointer */}
          {draggingItem && dragPointer && (
            <div
              style={{
                left: dragPointer.x + 12,
                top: dragPointer.y + 12,
              }}
              className="fixed z-[110] w-16 h-16 rounded-xl overflow-hidden border-2 border-[#0f1c30] shadow-2xl pointer-events-none opacity-90"
            >
              <img
                src={draggingItem.url}
                alt="Seret foto"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* BOTTOM STACKED CONTROL PANEL (Tema Pastel Merah Jambu Lembut + Navy Blue #0f1c30 + Teks Hitam #000000) */}
        <div className="bg-[#fdf2f8] border-t-2 border-[#f9a8d4] shrink-0 font-[Arial,sans-serif]">
          {/* Active Control Panel Content */}
          <div className="px-3 sm:px-5 py-2.5 border-b border-[#f9a8d4]/80 min-h-[96px] flex items-center">
            {/* TAB A: HAMPAR (20 Distinct Grid Layouts) */}
            {activeBottomTab === 'hampar' && (
              <div className="w-full flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
                {KOLAJ_20_LAYOUTS.map((preset) => {
                  const isActive = layoutId === preset.id;
                  const thumbGrid = preset.resolve(Math.max(1, Math.min(16, images.length)));
                  const thumbRects = computeKolajCellRects(thumbGrid, 40, 40, 2);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setLayoutId(preset.id)}
                      title={preset.name}
                      className={`shrink-0 flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0f1c30] border-[#0f1c30] text-white shadow-md'
                          : 'bg-[#fce7f3] border-[#db2777]/30 text-black hover:border-[#0f1c30]'
                      }`}
                    >
                      <div className="relative w-10 h-10 rounded bg-transparent overflow-hidden">
                        {thumbRects.map((tr) => (
                          <div
                            key={tr.slotIndex}
                            style={{
                              left: `${tr.x}px`,
                              top: `${tr.y}px`,
                              width: `${tr.w}px`,
                              height: `${tr.h}px`,
                              borderRadius: tr.shape === 'circle' ? '9999px' : '2px',
                            }}
                            className={`absolute ${
                              isActive
                                ? tr.isHero
                                  ? 'bg-white'
                                  : 'bg-white/75'
                                : tr.isHero
                                ? 'bg-[#0f1c30]'
                                : 'bg-[#db2777]/55'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold leading-none max-w-[56px] truncate">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB B: GAYA BARU (8 Bulatan + 8 Mozaik + 8 Bento 3 Bentuk + 4 Segitiga + 4 Hexagon + 4 Bintang) */}
            {activeBottomTab === 'gaya-baru' && (
              <div className="w-full flex flex-col gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {(
                    [
                      { id: 'semua', label: 'Semua (36)' },
                      { id: 'circle', label: 'Bulatan (8)' },
                      { id: 'mosaic', label: 'Mozaik (8)' },
                      { id: 'bento-tri', label: 'Bento Petak+Bulat+Segitiga (8)' },
                      { id: 'triangle', label: 'Segitiga (4)' },
                      { id: 'hexagon', label: 'Hexagon (4)' },
                      { id: 'star', label: 'Bintang (4)' },
                    ] as const
                  ).map((cat) => {
                    const activeCat = gayaBaruFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setGayaBaruFilter(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                          activeCat
                            ? 'bg-[#0f1c30] text-white border-[#0f1c30]'
                            : 'bg-[#fce7f3] text-black border-[#db2777]/30 hover:border-[#0f1c30]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
                <div className="w-full flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
                  {filteredGayaBaruLayouts.map((preset) => {
                    const isActive = layoutId === preset.id;
                    const thumbGrid = preset.resolve(Math.max(1, Math.min(16, images.length)));
                    const thumbRects = computeKolajCellRects(thumbGrid, 40, 40, 2);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setLayoutId(preset.id)}
                        title={preset.name}
                        className={`shrink-0 flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#0f1c30] border-[#0f1c30] text-white shadow-md'
                            : 'bg-[#fce7f3] border-[#db2777]/30 text-black hover:border-[#0f1c30]'
                        }`}
                      >
                        <div className="relative w-10 h-10 rounded bg-transparent overflow-hidden">
                          {thumbRects.map((tr) => {
                            const shapeClip = getCellShapeClipPath(tr.shape);
                            return (
                              <div
                                key={tr.slotIndex}
                                style={{
                                  left: `${tr.x}px`,
                                  top: `${tr.y}px`,
                                  width: `${tr.w}px`,
                                  height: `${tr.h}px`,
                                  borderRadius:
                                    tr.shape === 'circle'
                                      ? '9999px'
                                      : tr.shape === 'rect'
                                      ? '2px'
                                      : '0px',
                                  clipPath: shapeClip,
                                  WebkitClipPath: shapeClip,
                                }}
                                className={`absolute ${
                                  isActive
                                    ? tr.isHero
                                      ? 'bg-white'
                                      : 'bg-white/75'
                                    : tr.isHero
                                    ? 'bg-[#0f1c30]'
                                    : tr.shape === 'circle'
                                    ? 'bg-[#DB2777]/80'
                                    : tr.shape.startsWith('triangle-')
                                    ? 'bg-indigo-600/85'
                                    : tr.shape.startsWith('hexagon')
                                    ? 'bg-amber-600/85'
                                    : tr.shape.startsWith('star')
                                    ? 'bg-emerald-600/85'
                                    : 'bg-slate-400'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[10px] font-bold leading-none max-w-[64px] truncate">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB B: NISBAH (1:1, 4:3, 16:9, 9:16, 3:4) */}
            {activeBottomTab === 'nisbah' && (
              <div className="w-full flex items-center justify-start sm:justify-center gap-3 overflow-x-auto py-1">
                {KOLAJ_ASPECT_RATIOS.map((r) => {
                  const isActive = aspectRatioId === r.id;
                  const boxW =
                    r.id === '16:9'
                      ? 34
                      : r.id === '4:3'
                      ? 28
                      : r.id === '1:1'
                      ? 24
                      : r.id === '3:4'
                      ? 19
                      : 15;
                  const boxH =
                    r.id === '16:9'
                      ? 19
                      : r.id === '4:3'
                      ? 21
                      : r.id === '1:1'
                      ? 24
                      : r.id === '3:4'
                      ? 25
                      : 27;

                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectRatioId(r.id)}
                      className={`shrink-0 min-w-[74px] px-3 py-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-md'
                          : 'bg-[#fce7f3] text-black border-[#db2777]/35 hover:border-[#0f1c30]'
                      }`}
                    >
                      <div className="h-7 flex items-center justify-center">
                        <span
                          style={{ width: `${boxW}px`, height: `${boxH}px` }}
                          className={`border-2 rounded-[3px] block ${
                            isActive ? 'border-white bg-white/20' : 'border-[#0f1c30] bg-[#fdf2f8]'
                          }`}
                        />
                      </div>
                      <span className="text-xs font-bold leading-none">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB C: BINGKAI (Kad Panel Pelaras Warna Pastel Mengikut Tema + Fon Arial) */}
            {activeBottomTab === 'bingkai' && (
              <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 items-center font-[Arial,sans-serif]">
                {/* Slider 1: Jarak Antara Gambar */}
                <div className="bg-[#fce7f3] rounded-xl border-2 border-[#db2777]/35 px-3 py-2 space-y-1 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-[#000000]">
                    <span>Jarak Antara Gambar</span>
                    <span className="font-bold text-[#0f1c30]">{gapPx} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={gapPx}
                    onChange={(e) => setGapPx(Number(e.target.value))}
                    className="w-full accent-[#0f1c30] cursor-pointer"
                  />
                </div>

                {/* Slider 2: Lengkungan Bucu */}
                <div className="bg-[#fce7f3] rounded-xl border-2 border-[#db2777]/35 px-3 py-2 space-y-1 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-[#000000]">
                    <span>Lengkungan Bucu</span>
                    <span className="font-bold text-[#0f1c30]">{radiusPx} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={36}
                    value={radiusPx}
                    onChange={(e) => setRadiusPx(Number(e.target.value))}
                    className="w-full accent-[#0f1c30] cursor-pointer"
                  />
                </div>

                {/* Pilihan Warna Latar Belakang */}
                <div className="bg-[#fce7f3] rounded-xl border-2 border-[#db2777]/35 px-3 py-2 space-y-1.5 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-[#000000]">
                    <span>Warna Latar Belakang</span>
                    <span className="text-[11px] font-bold uppercase text-[#0f1c30]">{bgColor}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {COLLAGE_BG_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setBgColor(hex)}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className={`w-5 h-5 rounded-md border transition-transform cursor-pointer ${
                          bgColor.toLowerCase() === hex.toLowerCase()
                            ? 'border-[#0f1c30] ring-2 ring-[#0f1c30] scale-110'
                            : 'border-[#0f1c30]/30 hover:scale-105'
                        }`}
                      />
                    ))}
                    <label
                      title="Pilih warna bebas"
                      className="w-6 h-5 rounded-md border border-[#0f1c30]/45 overflow-hidden cursor-pointer flex items-center justify-center bg-white"
                    >
                      <input
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-8 h-8 -m-1 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottommost Toolbar Row: Tambah Foto | Hampar | Gaya Baru | Nisbah | Bingkai */}
          <div className="px-1.5 sm:px-4 py-2 grid grid-cols-5 items-stretch gap-1 sm:gap-2.5 max-w-4xl w-full mx-auto">
            <button
              type="button"
              disabled={images.length >= 16}
              onClick={onAddMorePhotos}
              title={images.length >= 16 ? 'Had maksimum 16 gambar dicapai' : 'Tambah foto daripada Peranti, Laci atau Kamera'}
              className="min-h-[44px] py-1.5 px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer border border-[#DB2777] bg-[#DB2777] hover:bg-[#BE185D] disabled:opacity-45 disabled:cursor-not-allowed text-white shadow-sm whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full">Tambah Foto</span>
            </button>

            {(
              [
                { id: 'hampar', label: 'Hampar', icon: LayoutGrid },
                { id: 'gaya-baru', label: 'Gaya Baru', icon: Shapes },
                { id: 'nisbah', label: 'Nisbah', icon: Ratio },
                { id: 'bingkai', label: 'Bingkai', icon: Frame },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeBottomTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveBottomTab(tab.id)}
                  className={`min-h-[44px] py-1.5 px-1 sm:px-2.5 rounded-xl text-[10px] sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer border whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0f1c30] text-white border-[#0f1c30] shadow-sm'
                      : 'bg-[#fce7f3] text-[#000000] border-[#db2777]/35 hover:border-[#0f1c30]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate max-w-full">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
  );
};
