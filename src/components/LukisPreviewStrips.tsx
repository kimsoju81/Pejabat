import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { LukisFrameType, LukisKesanEffectId } from '../types/pejabat';
import {
  DEFAULT_LAYER_LARAS,
  LUKIS_BINGKAI_LIST,
  LUKIS_KESAN_EFFECT_LIST,
  applyLarasToCanvas,
  drawBingkaiFrameOnCanvas,
} from '../utils/layerLarasStyle';
import { safeCanvasToDataUrl } from '../utils/imageOperations';

const PREVIEW_SIZE = 96;

const PEJABAT_FONT_STYLE: React.CSSProperties = {
  fontFamily: 'Arial, Helvetica, sans-serif',
};

const HORIZONTAL_STRIP_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'row',
  overflowX: 'auto',
  gap: '8px',
  WebkitOverflowScrolling: 'touch',
};

/**
 * Builds a clean 96x96 offscreen <canvas> copy of the current target source.
 * Uses standard HTMLCanvasElement 2D context for full ChromeOS 103 & mobile offline compatibility.
 */
const buildNormalizedThumbCanvas = (
  sourceCanvas: HTMLCanvasElement | null
): HTMLCanvasElement => {
  const thumb = document.createElement('canvas');
  thumb.width = PREVIEW_SIZE;
  thumb.height = PREVIEW_SIZE;
  const ctx = thumb.getContext('2d');
  if (!ctx) return thumb;

  // Light neutral Pejabat paper backing so transparent layers remain visible
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

  if (sourceCanvas && sourceCanvas.width > 0 && sourceCanvas.height > 0) {
    const sw = sourceCanvas.width;
    const sh = sourceCanvas.height;
    const scale = Math.max(PREVIEW_SIZE / sw, PREVIEW_SIZE / sh);
    const drawW = sw * scale;
    const drawH = sh * scale;
    const dx = (PREVIEW_SIZE - drawW) / 2;
    const dy = (PREVIEW_SIZE - drawH) / 2;
    try {
      ctx.drawImage(sourceCanvas, dx, dy, drawW, drawH);
    } catch {
      // Fallback gradient if source canvas is unavailable
      const g = ctx.createLinearGradient(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
      g.addColorStop(0, '#efece1');
      g.addColorStop(1, '#d6d3c4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#efece1');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, PREVIEW_SIZE - 20, PREVIEW_SIZE - 20);
  }

  return thumb;
};

interface LukisBingkaiPreviewStripProps {
  sourceCanvas: HTMLCanvasElement | null;
  sourceVersion: number;
  targetLabel: string;
  activeFrameType: LukisFrameType | null;
  frameThickness: number;
  onSelectFrame: (frameType: LukisFrameType) => void;
  onChangeThickness: (nextThickness: number) => void;
  onReset: () => void;
  onClose: () => void;
}

export const LukisBingkaiPreviewStrip: React.FC<LukisBingkaiPreviewStripProps> = ({
  sourceCanvas,
  sourceVersion,
  targetLabel,
  activeFrameType,
  frameThickness,
  onSelectFrame,
  onChangeThickness,
  onReset,
  onClose,
}) => {
  const [previews, setPreviews] = useState<Partial<Record<LukisFrameType, string>>>(
    {}
  );

  useEffect(() => {
    const baseThumb = buildNormalizedThumbCanvas(sourceCanvas);
    // Scale thickness proportionally to current `px` slider (12..64px -> 4..20px on 96x96 preview)
    const clampedPx = Math.max(12, Math.min(64, frameThickness || 28));
    const ratio = (clampedPx - 12) / (64 - 12);
    const previewThickness = Math.max(4, Math.min(20, Math.round(4 + ratio * 16)));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = PREVIEW_SIZE;
    outCanvas.height = PREVIEW_SIZE;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    const nextMap: Partial<Record<LukisFrameType, string>> = {};
    for (const item of LUKIS_BINGKAI_LIST) {
      outCtx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
      drawBingkaiFrameOnCanvas(
        outCtx,
        baseThumb,
        PREVIEW_SIZE,
        PREVIEW_SIZE,
        item.id,
        clampedPx,
        previewThickness
      );
      const url = safeCanvasToDataUrl(outCanvas, 'image/png');
      if (url) {
        nextMap[item.id] = url;
      }
    }
    setPreviews(nextMap);
  }, [sourceCanvas, sourceVersion, frameThickness]);

  return (
    <div
      style={PEJABAT_FONT_STYLE}
      className="px-2.5 pt-2 pb-2 border-b-2 border-[#000000] bg-[#FDF4FF] text-[#000000] rounded-t-[18px] space-y-2"
    >
      {/* Bar Pelaras Ketebalan Bingkai (px) */}
      <div className="flex items-center gap-2.5 px-2.5 py-1.5 bg-[#FAE8FF] border border-[#000000] rounded-lg">
        <span className="text-[12px] font-bold text-[#000000] whitespace-nowrap shrink-0">
          Bingkai ({targetLabel}):
        </span>
        <input
          type="range"
          min={12}
          max={64}
          value={frameThickness}
          aria-label="Ketebalan Bingkai"
          onChange={(e) => onChangeThickness(Number(e.target.value))}
          className="w-full accent-[#0f1c30] cursor-pointer"
        />
        <span className="text-[13px] font-bold text-[#0f1c30] min-w-[40px] text-right shrink-0">
          {frameThickness}px
        </span>
      </div>

      {/* Jalur Kad Pratonton Melintang (8 Bingkai) + 2 Butang Kawalan Pantas Menegak di Kanan */}
      <div className="flex items-stretch gap-2">
        <div
          style={HORIZONTAL_STRIP_STYLE}
          className="flex-1 min-w-0 py-0.5 pb-1"
        >
          {LUKIS_BINGKAI_LIST.map((item) => {
            const isActive = activeFrameType === item.id;
            const thumbUrl = previews[item.id];
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                data-active={isActive ? 'true' : undefined}
                onClick={() => onSelectFrame(item.id)}
                style={PEJABAT_FONT_STYLE}
                className={`w-[88px] shrink-0 rounded-lg border p-1.5 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0f1c30] text-[#ffffff] border-[#0f1c30]'
                    : 'bg-[#FAE8FF] text-[#000000] border-[#000000] hover:bg-[#F5D0FE]'
                }`}
              >
                <div
                  className={`w-[72px] h-[72px] rounded overflow-hidden border flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'border-[#ffffff]/60 bg-[#ffffff]'
                      : 'border-[#000000] bg-[#FDF4FF]'
                  }`}
                >
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={item.label}
                      width={72}
                      height={72}
                      draggable={false}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <span className="text-[11px] text-[#000000]">...</span>
                  )}
                </div>
                <span
                  className={`text-[12px] font-bold leading-tight text-center truncate w-full ${
                    isActive ? 'text-[#ffffff]' : 'text-[#000000]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dua Butang Kawalan Pantas Menegak di Sebelah Kanan */}
        <div className="flex flex-col justify-between gap-1.5 shrink-0 w-[64px]">
          <button
            type="button"
            onClick={onReset}
            title="Reset Bingkai"
            style={PEJABAT_FONT_STYLE}
            className="flex-1 min-h-[44px] px-1.5 py-1 bg-[#FAE8FF] hover:bg-[#0f1c30] hover:text-[#ffffff] text-[#000000] border border-[#000000] rounded-lg text-[12px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Tutup Menu Bingkai"
            style={PEJABAT_FONT_STYLE}
            className="flex-1 min-h-[44px] px-1.5 py-1 bg-[#0f1c30] hover:bg-[#000000] text-[#ffffff] border border-[#000000] rounded-lg text-[12px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5 shrink-0" />
            <span>Tutup</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface LukisKesanPreviewStripProps {
  sourceCanvas: HTMLCanvasElement | null;
  sourceVersion: number;
  targetLabel: string;
  activeKesanEffect: LukisKesanEffectId | null;
  kesanPct: number;
  onSelectEffect: (effectId: LukisKesanEffectId) => void;
  onChangePct: (nextPct: number) => void;
  onReset: () => void;
  onApply: () => void;
}

export const LukisKesanPreviewStrip: React.FC<LukisKesanPreviewStripProps> = ({
  sourceCanvas,
  sourceVersion,
  targetLabel,
  activeKesanEffect,
  kesanPct,
  onSelectEffect,
  onChangePct,
  onReset,
  onApply,
}) => {
  const [previews, setPreviews] = useState<
    Partial<Record<LukisKesanEffectId, string>>
  >({});

  useEffect(() => {
    const baseThumb = buildNormalizedThumbCanvas(sourceCanvas);
    // Scale preview strength proportionally to current `%` slider.
    // When no effect is selected yet and slider is 0%, render at 65% so users can visually compare all 11 effects immediately.
    const previewStrength =
      kesanPct === 0 && !activeKesanEffect ? 65 : kesanPct;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = PREVIEW_SIZE;
    outCanvas.height = PREVIEW_SIZE;

    const nextMap: Partial<Record<LukisKesanEffectId, string>> = {};
    for (const eff of LUKIS_KESAN_EFFECT_LIST) {
      applyLarasToCanvas(baseThumb, outCanvas, {
        ...DEFAULT_LAYER_LARAS,
        activeKesanEffect: eff.id,
        kesanValues: { [eff.id]: previewStrength },
      });
      const url = safeCanvasToDataUrl(outCanvas, 'image/png');
      if (url) {
        nextMap[eff.id] = url;
      }
    }
    setPreviews(nextMap);
  }, [sourceCanvas, sourceVersion, kesanPct, activeKesanEffect]);

  return (
    <div
      style={PEJABAT_FONT_STYLE}
      className="px-2.5 pt-2 pb-2 border-b-2 border-[#000000] bg-[#FDF4FF] text-[#000000] rounded-t-[18px] space-y-2"
    >
      {/* Bar Pelaras Kekuatan Tona (%) */}
      <div className="flex items-center gap-2.5 px-2.5 py-1.5 bg-[#FAE8FF] border border-[#000000] rounded-lg">
        <span className="text-[12px] font-bold text-[#000000] whitespace-nowrap shrink-0">
          Tona ({targetLabel}):
        </span>
        <input
          type="range"
          min={-100}
          max={100}
          value={kesanPct}
          aria-label="Pelaras Kekuatan Tona"
          onChange={(e) => onChangePct(Number(e.target.value))}
          className="w-full accent-[#0f1c30] cursor-pointer"
        />
        <span className="text-[13px] font-bold text-[#0f1c30] min-w-[44px] text-right shrink-0">
          {kesanPct}%
        </span>
      </div>

      {/* Jalur Kad Pratonton Melintang (11 Kesan) + 2 Butang Kawalan Pantas Menegak di Kanan */}
      <div className="flex items-stretch gap-2">
        <div
          style={HORIZONTAL_STRIP_STYLE}
          className="flex-1 min-w-0 py-0.5 pb-1"
        >
          {LUKIS_KESAN_EFFECT_LIST.map((eff) => {
            const isEffActive = activeKesanEffect === eff.id;
            const thumbUrl = previews[eff.id];
            return (
              <button
                key={eff.id}
                type="button"
                aria-pressed={isEffActive}
                data-active={isEffActive ? 'true' : undefined}
                onClick={() => onSelectEffect(eff.id)}
                style={PEJABAT_FONT_STYLE}
                className={`w-[88px] shrink-0 rounded-lg border p-1.5 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  isEffActive
                    ? 'bg-[#0f1c30] text-[#ffffff] border-[#0f1c30]'
                    : 'bg-[#FAE8FF] text-[#000000] border-[#000000] hover:bg-[#F5D0FE]'
                }`}
              >
                <div
                  className={`w-[72px] h-[72px] rounded overflow-hidden border flex items-center justify-center shrink-0 ${
                    isEffActive
                      ? 'border-[#ffffff]/60 bg-[#ffffff]'
                      : 'border-[#000000] bg-[#FDF4FF]'
                  }`}
                >
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={eff.label}
                      width={72}
                      height={72}
                      draggable={false}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <span className="text-[11px] text-[#000000]">...</span>
                  )}
                </div>
                <span
                  className={`text-[12px] font-bold leading-tight text-center truncate w-full ${
                    isEffActive ? 'text-[#ffffff]' : 'text-[#000000]'
                  }`}
                >
                  {eff.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dua Butang Kawalan Pantas Menegak di Sebelah Kanan */}
        <div className="flex flex-col justify-between gap-1.5 shrink-0 w-[64px]">
          <button
            type="button"
            onClick={onReset}
            title="Reset Tona"
            style={PEJABAT_FONT_STYLE}
            className="flex-1 min-h-[44px] px-1.5 py-1 bg-[#FAE8FF] hover:bg-[#0f1c30] hover:text-[#ffffff] text-[#000000] border border-[#000000] rounded-lg text-[12px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onApply}
            title="Isikan Tona ke Sasaran (Seterusnya boleh tambah tona baru di atasnya)"
            style={PEJABAT_FONT_STYLE}
            className="flex-1 min-h-[44px] px-1.5 py-1 bg-[#0f1c30] hover:bg-[#000000] text-[#ffffff] border border-[#000000] rounded-lg text-[12px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>Isikan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
