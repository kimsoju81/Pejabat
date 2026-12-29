import React, { useState, useEffect } from 'react';
import { X, Film, Image as ImageIcon, Check, RotateCcw, Download } from 'lucide-react';
import {
  LayarExportSettings,
  LayarExportTab,
  LayarVideoResolution,
  LayarVideoFps,
  LayarVideoBitrateMbps,
  LayarGifResolution,
  LayarGifFps,
  DEFAULT_LAYAR_EXPORT_SETTINGS,
  VIDEO_RESOLUTION_OPTIONS,
  VIDEO_FPS_OPTIONS,
  VIDEO_BITRATE_OPTIONS,
  GIF_RESOLUTION_OPTIONS,
  GIF_FPS_OPTIONS,
  getVideoShortSidePx,
  getGifShortSidePx,
  getBitrateNote,
  computeExportDimensionsForAspect,
  estimateVideoFileSizeMB,
  estimateGifFileSizeMB,
  formatEstimatedSize,
} from '../utils/layarGifExporter';

interface LayarResolusiModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: LayarExportSettings;
  onSaveSettings: (next: LayarExportSettings) => void;
  onExportGif: (next: LayarExportSettings) => void;
  baseWidth: number;
  baseHeight: number;
  projectDurationSec: number;
}

export const LayarResolusiModal: React.FC<LayarResolusiModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onExportGif,
  baseWidth,
  baseHeight,
  projectDurationSec,
}) => {
  const [draft, setDraft] = useState<LayarExportSettings>(settings);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const activeTab: LayarExportTab = draft.activeTab;

  // Video stepped indices
  const videoResIdx = Math.max(
    0,
    VIDEO_RESOLUTION_OPTIONS.findIndex((o) => o.value === draft.videoResolution)
  );
  const videoResMeta = VIDEO_RESOLUTION_OPTIONS[videoResIdx] || VIDEO_RESOLUTION_OPTIONS[0];
  const videoFpsIdx = Math.max(
    0,
    VIDEO_FPS_OPTIONS.findIndex((o) => o.value === draft.videoFps)
  );
  const videoFpsMeta = VIDEO_FPS_OPTIONS[videoFpsIdx] || VIDEO_FPS_OPTIONS[2];
  const videoBitrateIdx = Math.max(
    0,
    VIDEO_BITRATE_OPTIONS.indexOf(draft.videoBitrateMbps)
  );
  const videoDims = computeExportDimensionsForAspect(
    baseWidth,
    baseHeight,
    getVideoShortSidePx(draft.videoResolution)
  );
  const videoEstMb = estimateVideoFileSizeMB(
    projectDurationSec,
    draft.videoBitrateMbps,
    draft.videoResolution,
    draft.videoFps
  );

  // GIF stepped indices
  const gifResIdx = Math.max(
    0,
    GIF_RESOLUTION_OPTIONS.findIndex((o) => o.value === draft.gifResolution)
  );
  const gifResMeta = GIF_RESOLUTION_OPTIONS[gifResIdx] || GIF_RESOLUTION_OPTIONS[1];
  const gifFpsIdx = Math.max(
    0,
    GIF_FPS_OPTIONS.findIndex((o) => o.value === draft.gifFps)
  );
  const gifFpsMeta = GIF_FPS_OPTIONS[gifFpsIdx] || GIF_FPS_OPTIONS[1];
  const gifDims = computeExportDimensionsForAspect(
    baseWidth,
    baseHeight,
    getGifShortSidePx(draft.gifResolution)
  );
  const gifEstMb = estimateGifFileSizeMB(
    projectDurationSec,
    gifDims.width,
    gifDims.height,
    draft.gifFps
  );

  const handleReset = () => {
    if (activeTab === 'video') {
      setDraft((prev) => ({
        ...prev,
        videoResolution: DEFAULT_LAYAR_EXPORT_SETTINGS.videoResolution,
        videoFps: DEFAULT_LAYAR_EXPORT_SETTINGS.videoFps,
        videoBitrateMbps: DEFAULT_LAYAR_EXPORT_SETTINGS.videoBitrateMbps,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        gifResolution: DEFAULT_LAYAR_EXPORT_SETTINGS.gifResolution,
        gifFps: DEFAULT_LAYAR_EXPORT_SETTINGS.gifFps,
      }));
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 select-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tetapan Resolusi Eksport"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-[#F8FAFC] text-[#1E293B] border-2 border-[#CBD5E1] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#E8EDF4] border-b border-[#CBD5E1] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#1E293B] leading-tight">
              Tetapan Resolusi
            </h3>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Pilih kualiti eksport projek ({Math.max(0.5, projectDurationSec).toFixed(1)}s)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Tetapan Resolusi"
            className="p-1.5 rounded-lg bg-white hover:bg-[#CBD5E1]/60 border border-[#CBD5E1] text-[#475569] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs: Video | GIF */}
        <div className="px-4 pt-3 pb-1">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E5EBF2] border border-[#CBD5E1]">
            <button
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, activeTab: 'video' }))}
              className={`py-1.5 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                activeTab === 'video'
                  ? 'bg-white text-[#0F172A] shadow-xs border border-[#94A3B8]'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>
            <button
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, activeTab: 'gif' }))}
              className={`py-1.5 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                activeTab === 'gif'
                  ? 'bg-white text-[#0F172A] shadow-xs border border-[#94A3B8]'
                  : 'text-[#475569] hover:text-[#1E293B]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>GIF</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-4 py-3 space-y-4">
          {activeTab === 'video' ? (
            <>
              {/* 1. Resolusi */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1E293B] shrink-0">
                    Resolusi
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] text-right truncate">
                    {videoResMeta.note}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Resolusi Video"
                  min={0}
                  max={VIDEO_RESOLUTION_OPTIONS.length - 1}
                  step={1}
                  value={videoResIdx}
                  onChange={(e) => {
                    const nextRes =
                      VIDEO_RESOLUTION_OPTIONS[Number(e.target.value)]?.value || '480p';
                    setDraft((prev) => ({
                      ...prev,
                      videoResolution: nextRes as LayarVideoResolution,
                    }));
                  }}
                  className="w-full accent-[#475569] cursor-pointer h-1.5"
                />
                <div className="grid grid-cols-5 gap-1">
                  {VIDEO_RESOLUTION_OPTIONS.map((opt) => {
                    const selected = draft.videoResolution === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, videoResolution: opt.value }))
                        }
                        className={`py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#475569] text-white shadow-xs'
                            : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#E8EDF4]'
                        }`}
                      >
                        {opt.value}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Kadar Bingkai (FPS) */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1E293B] shrink-0">
                    Kadar Bingkai (FPS)
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] text-right truncate">
                    {videoFpsMeta.note}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Kadar Bingkai Video"
                  min={0}
                  max={VIDEO_FPS_OPTIONS.length - 1}
                  step={1}
                  value={videoFpsIdx}
                  onChange={(e) => {
                    const nextFps =
                      VIDEO_FPS_OPTIONS[Number(e.target.value)]?.value || 30;
                    setDraft((prev) => ({
                      ...prev,
                      videoFps: nextFps as LayarVideoFps,
                    }));
                  }}
                  className="w-full accent-[#475569] cursor-pointer h-1.5"
                />
                <div className="grid grid-cols-5 gap-1">
                  {VIDEO_FPS_OPTIONS.map((opt) => {
                    const selected = draft.videoFps === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, videoFps: opt.value }))
                        }
                        className={`py-1 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#475569] text-white shadow-xs'
                            : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#E8EDF4]'
                        }`}
                      >
                        {opt.value}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Kadar Bit (Mbps) */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1E293B] shrink-0">
                    Kadar Bit (Mbps)
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] text-right truncate">
                    {getBitrateNote(
                      draft.videoBitrateMbps,
                      draft.videoResolution,
                      draft.videoFps
                    )}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Kadar Bit Video"
                  min={0}
                  max={VIDEO_BITRATE_OPTIONS.length - 1}
                  step={1}
                  value={videoBitrateIdx}
                  onChange={(e) => {
                    const nextBr =
                      VIDEO_BITRATE_OPTIONS[Number(e.target.value)] || 5;
                    setDraft((prev) => ({
                      ...prev,
                      videoBitrateMbps: nextBr as LayarVideoBitrateMbps,
                    }));
                  }}
                  className="w-full accent-[#475569] cursor-pointer h-1.5"
                />
                <div className="grid grid-cols-5 gap-1">
                  {VIDEO_BITRATE_OPTIONS.map((br) => {
                    const selected = draft.videoBitrateMbps === br;
                    return (
                      <button
                        key={br}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, videoBitrateMbps: br }))
                        }
                        className={`py-1 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#475569] text-white shadow-xs'
                            : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#E8EDF4]'
                        }`}
                      >
                        {br}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Estimated File Size Summary */}
              <div className="rounded-xl bg-[#E8EDF4] border border-[#CBD5E1] px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#334155]">
                    Anggaran Saiz Fail
                  </span>
                  <span className="text-[10px] font-mono text-[#64748B]">
                    {videoDims.width} × {videoDims.height} · {draft.videoFps} FPS · {draft.videoBitrateMbps} Mbps
                  </span>
                </div>
                <span className="text-sm font-extrabold tabular-nums text-[#0F172A]">
                  ~{formatEstimatedSize(videoEstMb)}
                </span>
              </div>
            </>
          ) : (
            <>
              {/* 1. Resolusi GIF */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1E293B] shrink-0">
                    Resolusi
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] text-right truncate">
                    {gifResMeta.note}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Resolusi GIF"
                  min={0}
                  max={GIF_RESOLUTION_OPTIONS.length - 1}
                  step={1}
                  value={gifResIdx}
                  onChange={(e) => {
                    const nextRes =
                      GIF_RESOLUTION_OPTIONS[Number(e.target.value)]?.value || '320p';
                    setDraft((prev) => ({
                      ...prev,
                      gifResolution: nextRes as LayarGifResolution,
                    }));
                  }}
                  className="w-full accent-[#475569] cursor-pointer h-1.5"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  {GIF_RESOLUTION_OPTIONS.map((opt) => {
                    const selected = draft.gifResolution === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, gifResolution: opt.value }))
                        }
                        className={`py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#475569] text-white shadow-xs'
                            : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#E8EDF4]'
                        }`}
                      >
                        {opt.value}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Kadar Bingkai GIF (FPS) */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1E293B] shrink-0">
                    Kadar Bingkai (FPS)
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B] text-right truncate">
                    {gifFpsMeta.note}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Kadar Bingkai GIF"
                  min={0}
                  max={GIF_FPS_OPTIONS.length - 1}
                  step={1}
                  value={gifFpsIdx}
                  onChange={(e) => {
                    const nextFps =
                      GIF_FPS_OPTIONS[Number(e.target.value)]?.value || 10;
                    setDraft((prev) => ({
                      ...prev,
                      gifFps: nextFps as LayarGifFps,
                    }));
                  }}
                  className="w-full accent-[#475569] cursor-pointer h-1.5"
                />
                <div className="grid grid-cols-3 gap-1.5">
                  {GIF_FPS_OPTIONS.map((opt) => {
                    const selected = draft.gifFps === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, gifFps: opt.value }))
                        }
                        className={`py-1.5 rounded-md text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                          selected
                            ? 'bg-[#475569] text-white shadow-xs'
                            : 'bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#E8EDF4]'
                        }`}
                      >
                        {opt.value} FPS
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GIF Bottom Note & Estimated Size */}
              <div className="rounded-xl bg-[#E8EDF4] border border-[#CBD5E1] px-3 py-2 flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#334155]">
                    Gambar berulang tanpa bunyi
                  </span>
                  <span className="text-[10px] font-mono text-[#64748B]">
                    {gifDims.width} × {gifDims.height} · {draft.gifFps} FPS · .GIF
                  </span>
                </div>
                <span className="text-sm font-extrabold tabular-nums text-[#0F172A]">
                  ~{formatEstimatedSize(gifEstMb)}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 bg-[#E8EDF4] border-t border-[#CBD5E1] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <div className="flex items-center gap-2">
            {activeTab === 'gif' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onSaveSettings(draft);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#94A3B8] text-[#1E293B] text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guna</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveSettings(draft);
                    onClose();
                    onExportGif(draft);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#475569] hover:bg-[#334155] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Eksport .GIF</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSaveSettings(draft);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-[#475569] hover:bg-[#334155] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Guna / Selesai</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
