import React from 'react';
import { createPortal } from 'react-dom';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  CheckSquare,
  Combine,
  Eye,
  EyeOff,
  FlipHorizontal,
  FlipVertical,
  Group,
  Layers,
  Lock,
  RotateCcw,
  RotateCw,
  Square,
  Ungroup,
  Unlock,
  X,
} from 'lucide-react';
import { BentangVisualElement } from '../types/pejabat';
import { MergeShapeOperation } from '../utils/shapeBooleanOps';

export type MengaturOrderAction = 'front' | 'back' | 'forward' | 'backward';
export type MengaturAlignAction =
  | 'left'
  | 'center'
  | 'right'
  | 'top'
  | 'middle'
  | 'bottom';
export type MengaturRotateAction = 'cw90' | 'ccw90' | 'flipH' | 'flipV';

interface BentangMengaturDialogProps {
  mode: 'arrange' | 'selection';
  elements: BentangVisualElement[];
  selectedIds: string[];
  canGroup: boolean;
  canUngroup: boolean;
  canRegroup: boolean;
  onOrderAction: (action: MengaturOrderAction) => void;
  onGroupAction: (action: 'group' | 'ungroup' | 'regroup') => void;
  onAlignAction: (action: MengaturAlignAction) => void;
  onRotateAction: (action: MengaturRotateAction) => void;
  onMergeShapes?: (op: MergeShapeOperation) => void;
  onSelectIds: (ids: string[]) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onMoveElementLayer: (id: string, dir: 'up' | 'down') => void;
  onSwitchMode: (mode: 'arrange' | 'selection') => void;
  onClose: () => void;
}

export const BentangMengaturDialog: React.FC<BentangMengaturDialogProps> = ({
  mode,
  elements,
  selectedIds,
  canGroup,
  canUngroup,
  canRegroup,
  onOrderAction,
  onGroupAction,
  onAlignAction,
  onRotateAction,
  onMergeShapes,
  onSelectIds,
  onToggleVisibility,
  onToggleLock,
  onMoveElementLayer,
  onSwitchMode,
  onClose,
}) => {
  if (typeof document === 'undefined') return null;

  const selectedShapeCount = elements.filter(
    (el) =>
      selectedIds.includes(el.id) &&
      (el.kind === 'shape' || Boolean(el.shapePresetId) || Boolean(el.customSvgPath))
  ).length;

  const sortedByLayer = [...elements].sort(
    (a, b) => (b.zIndex ?? 0) - (a.zIndex ?? 0)
  );

  const toggleSelectionId = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectIds(selectedIds.filter((x) => x !== id));
    } else {
      onSelectIds([...selectedIds, id]);
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[265] bg-[#040D54]/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'arrange' ? 'Mengatur Objek' : 'Panel Pilihan'}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[440px] max-h-[88vh] bg-white border-2 border-[#FA5500] rounded-t-[24px] sm:rounded-[24px] shadow-[0_24px_60px_rgba(4,13,84,0.3)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#040D54] via-[#1E3A8A] to-[#FA5500] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-orange-200" />
            <span className="text-sm font-extrabold">
              {mode === 'arrange' ? 'Mengatur & Susunan' : 'Panel Pilihan (Objek)'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#FFF7ED] border-b border-orange-200 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchMode('arrange')}
            className={`min-h-[34px] rounded-xl text-xs font-extrabold cursor-pointer ${
              mode === 'arrange'
                ? 'bg-[#FA5500] text-white shadow-xs'
                : 'bg-white text-[#040D54] border border-orange-200'
            }`}
          >
            Mengatur (Arrange)
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('selection')}
            className={`min-h-[34px] rounded-xl text-xs font-extrabold cursor-pointer ${
              mode === 'selection'
                ? 'bg-[#FA5500] text-white shadow-xs'
                : 'bg-white text-[#040D54] border border-orange-200'
            }`}
          >
            Panel Pilihan ({elements.length})
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {mode === 'arrange' ? (
            <>
              {/* 1. Susun Lapisan */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#C93F00]">
                  Susun Lapisan
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'front', label: 'Bawa ke Hadapan', icon: ArrowUpToLine },
                    { id: 'back', label: 'Hantar ke Belakang', icon: ArrowDownToLine },
                    { id: 'forward', label: 'Bawa Maju', icon: ArrowUp },
                    { id: 'backward', label: 'Hantar Mundur', icon: ArrowDown },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={selectedIds.length === 0}
                        onClick={() => {
                          onOrderAction(item.id as MengaturOrderAction);
                          onClose();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[54px] p-2 rounded-xl border border-orange-200 bg-orange-50/40 hover:bg-orange-100 disabled:opacity-45 text-[#040D54] flex flex-col items-center justify-center gap-1 cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#FA5500]" />
                        <span className="text-[11px] font-bold">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Kumpulan (Group / Ungroup / Regroup) */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#C93F00]">
                  Kumpulan Objek
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={!canGroup}
                    onClick={() => {
                      onGroupAction('group');
                      onClose();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[54px] p-2 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 text-[#040D54] flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Group className="w-4 h-4 text-[#FA5500]" />
                    <span className="text-[11px] font-bold">Kumpulkan</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canUngroup}
                    onClick={() => {
                      onGroupAction('ungroup');
                      onClose();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[54px] p-2 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 text-[#040D54] flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Ungroup className="w-4 h-4 text-[#FA5500]" />
                    <span className="text-[11px] font-bold">Leraikan</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canRegroup}
                    onClick={() => {
                      onGroupAction('regroup');
                      onClose();
                    }}
                    style={{ flexDirection: 'column' }}
                    className="min-h-[54px] p-2 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 text-[#040D54] flex flex-col items-center justify-center gap-1 cursor-pointer"
                  >
                    <Group className="w-4 h-4 text-[#040D54]" />
                    <span className="text-[10px] font-bold">Kumpul Semula</span>
                  </button>
                </div>
              </div>

              {/* 3. Jajar (Align) */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#C93F00]">
                  Jajar di Atas Slaid
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'left', label: 'Jajar Kiri', icon: AlignStartVertical },
                    { id: 'center', label: 'Tengah', icon: AlignCenterVertical },
                    { id: 'right', label: 'Jajar Kanan', icon: AlignEndVertical },
                    { id: 'top', label: 'Jajar Atas', icon: AlignStartHorizontal },
                    { id: 'middle', label: 'Tengah (M)', icon: AlignCenterHorizontal },
                    { id: 'bottom', label: 'Jajar Bawah', icon: AlignEndHorizontal },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={selectedIds.length === 0}
                        onClick={() => onAlignAction(item.id as MengaturAlignAction)}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[50px] p-1.5 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 text-[#040D54] flex flex-col items-center justify-center gap-1 cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#FA5500]" />
                        <span className="text-[10px] font-bold">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Putar & Balikkan (Rotate) */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#C93F00]">
                  Putar & Balikkan
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cw90', label: 'Putar Kanan 90°', icon: RotateCw },
                    { id: 'ccw90', label: 'Putar Kiri 90°', icon: RotateCcw },
                    { id: 'flipH', label: 'Balik Melintang', icon: FlipHorizontal },
                    { id: 'flipV', label: 'Balik Menegak', icon: FlipVertical },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={selectedIds.length === 0}
                        onClick={() => onRotateAction(item.id as MengaturRotateAction)}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[50px] p-1.5 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 disabled:opacity-40 text-[#040D54] flex flex-col items-center justify-center gap-1 cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#FA5500]" />
                        <span className="text-[10px] font-bold">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            /* Panel Pilihan (Selection Pane) */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                <span>Pilih 2+ objek untuk Gabung Bentuk atau Kumpulan</span>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectIds([])}
                    className="text-[#C93F00] font-extrabold underline cursor-pointer"
                  >
                    Nyahpilih ({selectedIds.length})
                  </button>
                )}
              </div>

              {onMergeShapes && selectedShapeCount >= 2 && (
                <div className="p-2.5 rounded-2xl bg-[#FFF7ED] border-2 border-[#FA5500] space-y-2 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#C93F00] flex items-center gap-1.5">
                      <Combine className="w-3.5 h-3.5 text-[#FA5500]" />
                      Gabung Bentuk ({selectedShapeCount} bentuk dipilih)
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        { op: 'union', label: 'Cantum' },
                        { op: 'combine', label: 'Gabung' },
                        { op: 'fragment', label: 'Pecah' },
                        { op: 'intersect', label: 'Silang' },
                        { op: 'subtract', label: 'Tolak' },
                      ] as Array<{ op: MergeShapeOperation; label: string }>
                    ).map((m) => (
                      <button
                        key={m.op}
                        type="button"
                        onClick={() => {
                          onMergeShapes(m.op);
                          onClose();
                        }}
                        style={{ flexDirection: 'column' }}
                        className="min-h-[46px] px-1 py-1.5 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white border border-[#C93F00] text-[10px] font-bold leading-none flex flex-col items-center justify-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Combine className="w-3.5 h-3.5 shrink-0" />
                        <span className="leading-none">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sortedByLayer.length === 0 ? (
                <div className="py-10 text-center text-xs font-semibold text-slate-500">
                  Tiada objek grafik atau bentuk pada slaid ini.
                </div>
              ) : (
                sortedByLayer.map((el) => {
                  const selOrderIdx = selectedIds.indexOf(el.id);
                  const isSel = selOrderIdx >= 0;
                  const isVis = el.visible !== false;
                  const isLocked = Boolean(el.locked);
                  return (
                    <div
                      key={el.id}
                      onClick={() => toggleSelectionId(el.id)}
                      className={`rounded-2xl border p-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-[#FFF7ED] border-[#FA5500] ring-2 ring-[#FA5500]/25'
                          : 'bg-white border-orange-200 hover:bg-orange-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isSel ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <CheckSquare className="w-4 h-4 text-[#FA5500] shrink-0" />
                            <span className="w-4 h-4 rounded-full bg-[#FA5500] text-white text-[9px] font-extrabold flex items-center justify-center">
                              {selOrderIdx + 1}
                            </span>
                          </div>
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#040D54] truncate">
                            {el.name || (el.kind === 'shape' ? 'Bentuk' : el.kind === 'textbox' ? 'Kotak Teks' : 'Imej')}
                          </div>
                          <div className="text-[10px] font-semibold text-slate-500">
                            {el.groupId ? `Kumpulan · ` : ''}
                            {Math.round(el.wPct)}% × {Math.round(el.hPct)}%
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onMoveElementLayer(el.id, 'up')}
                          title="Naik lapisan"
                          className="w-7 h-7 rounded-lg border border-orange-200 bg-white text-[#040D54] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveElementLayer(el.id, 'down')}
                          title="Turun lapisan"
                          className="w-7 h-7 rounded-lg border border-orange-200 bg-white text-[#040D54] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLock(el.id)}
                          title={isLocked ? 'Buka kunci' : 'Kunci objek'}
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${
                            isLocked
                              ? 'bg-[#040D54] text-white border-[#040D54]'
                              : 'bg-white text-slate-600 border-orange-200'
                          }`}
                        >
                          {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVisibility(el.id)}
                          title={isVis ? 'Sorok objek' : 'Tunjuk objek'}
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${
                            !isVis
                              ? 'bg-slate-200 text-slate-500 border-slate-300'
                              : 'bg-white text-[#FA5500] border-orange-200'
                          }`}
                        >
                          {isVis ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
