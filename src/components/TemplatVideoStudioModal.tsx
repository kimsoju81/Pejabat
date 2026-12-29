import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Download,
  Film,
  Volume2,
  VolumeX,
  Sparkles,
  Sliders,
  Music,
  CheckCircle2,
  Video,
  Layers,
  Clock,
  Wand2,
  ArrowRight,
} from 'lucide-react';
import {
  LAYAR_VIDEO_TEMPLATES,
  LayarVideoTemplateSpec,
  INFLUENCER_55_SFX_LIST,
  VideoTransitionStyle,
  BgmStyle,
  preloadLayarTemplateImages,
  renderLayarTemplateFrame,
  playInfluencerSfx,
  startBgmSynthLoop,
  exportLayarTemplateVideo,
  formatTimeMMSS,
  clampTotalVideoDuration,
  getScenePhotoUrl,
  VideoExportResult,
} from '../utils/templatLayarVideoEngine';
import { triggerReliableBlobDownload } from '../utils/fileOperations';

interface TemplatVideoStudioModalProps {
  initialTemplateId?: string;
  onClose: () => void;
  onOpenInLayarModule?: (templateId: string) => void;
}

export const TemplatVideoStudioModal: React.FC<TemplatVideoStudioModalProps> = ({
  initialTemplateId = 'layar-1',
  onClose,
  onOpenInLayarModule,
}) => {
  // Deep clone selected template so user can customize segment durations, transitions, BGM, and Bahasa Melayu scripts
  const [selectedSpec, setSelectedSpec] = useState<LayarVideoTemplateSpec>(() => {
    const found =
      LAYAR_VIDEO_TEMPLATES.find((t) => t.templateId === initialTemplateId) ||
      LAYAR_VIDEO_TEMPLATES[0];
    return JSON.parse(JSON.stringify(found)) as LayarVideoTemplateSpec;
  });

  const [activeControlTab, setActiveControlTab] = useState<
    'durasi' | 'babak' | 'audio_sfx' | 'eksport'
  >('durasi');
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number>(0);
  const [sfxCategoryFilter, setSfxCategoryFilter] = useState<string>('Semua');

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Vlogger HUD overlay toggles
  const [showLikeFollowBadge, setShowLikeFollowBadge] = useState<boolean>(true);
  const [showViewfinderFrame, setShowViewfinderFrame] = useState<boolean>(true);
  const [showFloatingEmojis, setShowFloatingEmojis] = useState<boolean>(true);

  // Export WebM / MP4 state
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<boolean>(false);
  const [generatingFormat, setGeneratingFormat] = useState<'webm' | 'mp4'>('webm');
  const [exportProgressPct, setExportProgressPct] = useState<number>(0);
  const [exportFastMode, setExportFastMode] = useState<boolean>(true);
  const [generatedResults, setGeneratedResults] = useState<{
    webm?: VideoExportResult;
    mp4?: VideoExportResult;
  }>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgmControllerRef = useRef<{ stop: () => void } | null>(null);
  const lastPlayedSceneRef = useRef<number>(-1);

  const totalDurationSec = clampTotalVideoDuration(
    selectedSpec.scenes.reduce((acc, s) => acc + s.durationSec, 0)
  );

  // Preload photographic human + animal + nature images on mount
  useEffect(() => {
    void preloadLayarTemplateImages().then(() => {
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          renderLayarTemplateFrame(
            ctx,
            canvasRef.current.width,
            canvasRef.current.height,
            selectedSpec,
            currentTimeSec,
            {
              showLikeFollowBadge,
              showViewfinderFrame,
              showFloatingEmojis,
            }
          );
        }
      }
    });
  }, []);

  // Re-render canvas whenever template, timecode, or HUD toggles change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isGeneratingVideo) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { activeSceneIndex, activeScene } = renderLayarTemplateFrame(
      ctx,
      canvas.width,
      canvas.height,
      selectedSpec,
      currentTimeSec,
      {
        showLikeFollowBadge,
        showViewfinderFrame,
        showFloatingEmojis,
      }
    );

    if (isPlaying && !isMuted && activeSceneIndex !== lastPlayedSceneRef.current) {
      lastPlayedSceneRef.current = activeSceneIndex;
      playInfluencerSfx(activeScene.sfxTriggerId);
    }
  }, [
    selectedSpec,
    currentTimeSec,
    showLikeFollowBadge,
    showViewfinderFrame,
    showFloatingEmojis,
    isPlaying,
    isMuted,
    isGeneratingVideo,
  ]);

  // Live Preview animation loop
  useEffect(() => {
    if (!isPlaying || isGeneratingVideo) {
      if (bgmControllerRef.current) {
        bgmControllerRef.current.stop();
        bgmControllerRef.current = null;
      }
      return;
    }

    // Start Web Audio BGM if not muted
    if (!isMuted) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === 'suspended') {
          void audioCtxRef.current.resume();
        }
        bgmControllerRef.current = startBgmSynthLoop(
          audioCtxRef.current,
          selectedSpec.bgmStyle,
          undefined,
          0.14
        );
      } catch {
        // ignore audio context error
      }
    }

    let rafId = 0;
    let prevTs = performance.now();

    const tick = (now: number) => {
      const dt = (now - prevTs) / 1000;
      prevTs = now;
      setCurrentTimeSec((prev) => {
        const next = prev + dt;
        if (next >= totalDurationSec) {
          setIsPlaying(false);
          lastPlayedSceneRef.current = -1;
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (bgmControllerRef.current) {
        bgmControllerRef.current.stop();
        bgmControllerRef.current = null;
      }
    };
  }, [isPlaying, isMuted, selectedSpec.bgmStyle, totalDurationSec, isGeneratingVideo]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (bgmControllerRef.current) {
        bgmControllerRef.current.stop();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleSelectOtherTemplate = (tmplId: string) => {
    const found = LAYAR_VIDEO_TEMPLATES.find((t) => t.templateId === tmplId);
    if (!found) return;
    setIsPlaying(false);
    setCurrentTimeSec(0);
    lastPlayedSceneRef.current = -1;
    setSelectedSpec(JSON.parse(JSON.stringify(found)) as LayarVideoTemplateSpec);
  };

  // Scale all 4 segments proportionally when user drags total duration slider (10s to 20s)
  const handleTotalDurationChange = (newTotalSec: number) => {
    const clampedTotal = clampTotalVideoDuration(newTotalSec);
    const currentSum = Math.max(
      1,
      selectedSpec.scenes.reduce((acc, s) => acc + s.durationSec, 0)
    );
    const ratio = clampedTotal / currentSum;

    const updatedScenes = selectedSpec.scenes.map((sc) => ({
      ...sc,
      durationSec: Math.max(2, Math.round(sc.durationSec * ratio)),
    })) as LayarVideoTemplateSpec['scenes'];

    // Adjust last segment so exact sum equals clampedTotal (within 10..20s)
    const sumFirst3 =
      updatedScenes[0].durationSec +
      updatedScenes[1].durationSec +
      updatedScenes[2].durationSec;
    updatedScenes[3].durationSec = Math.max(2, clampedTotal - sumFirst3);

    setSelectedSpec((prev) => ({
      ...prev,
      scenes: updatedScenes,
    }));
    if (currentTimeSec > clampedTotal) {
      setCurrentTimeSec(0);
    }
  };

  // Adjust individual segment (Intro, Isi Utama, Transisi, Outro) while enforcing 10s..20s total limit
  const handleSegmentDurationChange = (sceneIdx: number, requestedSec: number) => {
    const otherSum = selectedSpec.scenes.reduce(
      (acc, s, idx) => (idx === sceneIdx ? acc : acc + s.durationSec),
      0
    );
    const minAllowed = Math.max(2, 10 - otherSum);
    const maxAllowed = Math.max(minAllowed, 20 - otherSum);
    const safeSec = Math.max(minAllowed, Math.min(maxAllowed, Math.round(requestedSec)));

    setSelectedSpec((prev) => {
      const nextScenes = [...prev.scenes] as LayarVideoTemplateSpec['scenes'];
      nextScenes[sceneIdx] = {
        ...nextScenes[sceneIdx],
        durationSec: safeSec,
      };
      return {
        ...prev,
        scenes: nextScenes,
      };
    });
  };

  const triggerStrictTemplateVideoDownload = (
    videoBlob: Blob,
    format: 'webm' | 'mp4'
  ) => {
    const strictMime = format === 'mp4' ? 'video/mp4' : 'video/webm';
    const strictExt = format === 'mp4' ? 'mp4' : 'webm';
    const strictBlob = new Blob([videoBlob], { type: strictMime });
    if (strictBlob.size === 0) {
      setStatusMessage(
        `Ralat: Fail video .${strictExt} kosong (0-bait). Tiada imej atau fail tidak sah disimpan.`
      );
      return;
    }
    const timestamp = Date.now();
    const safeName = selectedSpec.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const fileName = `layar-export-${safeName || 'video'}-${timestamp}.${strictExt}`;
    const dlRes = triggerReliableBlobDownload(strictBlob, fileName, 20000);
    if (!dlRes.ok) {
      setStatusMessage(
        dlRes.error || `Ralat memuat turun fail video ${fileName}.`
      );
      return;
    }
    console.info(
      `[Layar Template Video Export] Saved file: ${fileName} | MIME: ${strictBlob.type} | Size: ${strictBlob.size} bytes`
    );
    setStatusMessage(
      `Siap! Fail video ${fileName} (MIME: ${strictMime}, ${(
        strictBlob.size /
        (1024 * 1024)
      ).toFixed(2)} MB) telah dimuat turun.`
    );
  };

  const handleGenerateVideoFile = async (format: 'webm' | 'mp4') => {
    if (!canvasRef.current || isGeneratingVideo) return;
    setIsPlaying(false);
    setIsGeneratingVideo(true);
    setGeneratingFormat(format);
    setExportProgressPct(1);
    const targetMime = format === 'mp4' ? 'video/mp4' : 'video/webm';
    setStatusMessage(
      `Sedang menjana fail video .${format} (${targetMime}, ${formatTimeMMSS(
        totalDurationSec
      )})...`
    );

    try {
      const result = await exportLayarTemplateVideo(
        canvasRef.current,
        selectedSpec,
        format,
        (pct) => {
          setExportProgressPct(pct);
        },
        {
          showLikeFollowBadge,
          showViewfinderFrame,
          showFloatingEmojis,
          // Fast-render multiplier ensures long 3-minute videos encode smoothly without making user wait 3 full minutes unless 1x is chosen
          fastRenderMultiplier: exportFastMode ? Math.max(1, totalDurationSec / 8) : 1,
        }
      );

      if (!result || !result.blob || result.blob.size === 0) {
        throw new Error(`Fail video .${format} 0-bait terhasil.`);
      }

      const strictBlob = new Blob([result.blob], { type: targetMime });
      const strictResult: VideoExportResult = {
        blob: strictBlob,
        url: result.url,
        mimeType: targetMime,
        fileExtension: format,
      };

      setGeneratedResults((prev) => ({
        ...prev,
        [format]: strictResult,
      }));
      triggerStrictTemplateVideoDownload(strictBlob, format);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menjana video.';
      setStatusMessage(`Ralat eksport video .${format}: ${msg}`);
    } finally {
      setIsGeneratingVideo(false);
      setExportProgressPct(100);
    }
  };

  const handleDownloadGeneratedFile = (format: 'webm' | 'mp4') => {
    const res = generatedResults[format];
    if (!res || !res.blob || res.blob.size === 0) {
      setStatusMessage(`Ralat: Tiada fail video .${format} yang sah untuk dimuat turun.`);
      return;
    }
    triggerStrictTemplateVideoDownload(res.blob, format);
  };

  // Compute segment start/end times for timeline markers
  const segmentRanges = selectedSpec.scenes.reduce<
    Array<{ start: number; end: number; label: string }>
  >((acc, sc, idx) => {
    const start = idx === 0 ? 0 : acc[idx - 1].end;
    const end = start + sc.durationSec;
    acc.push({ start, end, label: sc.segmentType });
    return acc;
  }, []);

  const filteredSfx =
    sfxCategoryFilter === 'Semua'
      ? INFLUENCER_55_SFX_LIST
      : INFLUENCER_55_SFX_LIST.filter((s) => s.category === sfxCategoryFilter);

  const canvasWidth = selectedSpec.aspectRatio === '9:16' ? 540 : 854;
  const canvasHeight = selectedSpec.aspectRatio === '9:16' ? 960 : 480;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div className="bg-[#181B20] text-slate-100 rounded-3xl max-w-6xl w-full max-h-[95vh] flex flex-col border border-slate-700/80 shadow-2xl overflow-hidden relative">
        {/* Top Studio Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#212529] border-b border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 pr-24 sm:pr-6 relative">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-md shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  Studio Templat Video Layar · Gaya Influencer Malaysia
                </span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">
                  WebM (VP9/Opus) &amp; MP4
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-white mt-0.5 truncate">
                {selectedSpec.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <select
              value={selectedSpec.templateId}
              onChange={(e) => handleSelectOtherTemplate(e.target.value)}
              className="bg-[#2C3034] text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-600 focus:outline-none focus:border-amber-400 max-w-[220px] sm:max-w-xs truncate"
              aria-label="Pilih Templat Video Layar"
            >
              {LAYAR_VIDEO_TEMPLATES.map((t, i) => (
                <option key={t.templateId} value={t.templateId}>
                  {i + 1}. {t.title} ({t.aspectRatio})
                </option>
              ))}
            </select>

            {onOpenInLayarModule && (
              <button
                type="button"
                onClick={() => onOpenInLayarModule(selectedSpec.templateId)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              >
                <span>Sunting di Modul Layar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Prominent "Tutup" button pinned at the top-right corner (penjuru atas kanan) */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              title="Tutup Penjana Video / Pratonton"
              className="absolute top-3 right-3 sm:static px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md border border-rose-400/40 z-20"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
              <span>Tutup</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="bg-emerald-950/90 border-b border-emerald-500/40 px-4 py-2 text-xs font-bold text-emerald-200 flex items-center justify-between gap-2">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-emerald-400 hover:text-white text-[11px] underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Main 2-Column Body: Left Live Preview Player | Right Controls & Exporter */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          {/* LEFT: Live Preview Player & Timeline Bar (5 cols) */}
          <div className="lg:col-span-5 bg-[#121417] p-4 sm:p-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
            {/* Aspect Ratio & Visual Checklist Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ✓ Manusia + Haiwan + Alam + Kartun
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  4 Babak Penuh
                </span>
              </div>

              <div className="flex items-center gap-1">
                {(['9:16', '16:9'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() =>
                      setSelectedSpec((prev) => ({ ...prev, aspectRatio: ratio }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      selectedSpec.aspectRatio === ratio
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* HTML5 Canvas Live Video Preview */}
            <div className="flex-1 flex items-center justify-center bg-[#0B0D10] rounded-2xl border border-slate-800 p-2 overflow-hidden relative min-h-[290px] max-h-[430px]">
              <canvas
                ref={canvasRef}
                width={canvasWidth}
                height={canvasHeight}
                className="max-h-full max-w-full object-contain rounded-xl shadow-2xl border border-slate-700/60"
              />

              {isGeneratingVideo && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black animate-bounce">
                    <Video className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-extrabold text-white">
                    Menjana Video {generatingFormat.toUpperCase()}... ({exportProgressPct}%)
                  </p>
                  <div className="w-56 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
                    <div
                      className="h-full bg-amber-400 transition-all duration-150"
                      style={{ width: `${exportProgressPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Codec VP9/Opus · Kadar Bit Tinggi 8 Mbps · Sifar Skrin Kosong
                  </p>
                </div>
              )}
            </div>

            {/* Live Preview Transport & Timeline Scrubber (20s min - 3:00 max) */}
            <div className="mt-3 bg-[#1E2227] rounded-2xl p-3.5 border border-slate-700/80 space-y-2.5">
              {/* Segment Marker Pills */}
              <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
                {segmentRanges.map((seg, idx) => {
                  const isCurrent =
                    currentTimeSec >= seg.start && currentTimeSec < seg.end;
                  return (
                    <button
                      key={seg.label}
                      type="button"
                      onClick={() => {
                        setCurrentTimeSec(seg.start + 0.05);
                        setSelectedSceneIndex(idx);
                      }}
                      className={`py-1 px-1.5 rounded-lg truncate text-center transition-colors cursor-pointer border ${
                        isCurrent
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                          : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {idx + 1}. {seg.label} ({selectedSpec.scenes[idx].durationSec}s)
                    </button>
                  );
                })}
              </div>

              {/* Progress Bar Scrubber */}
              <div className="space-y-1">
                <input
                  type="range"
                  min={0}
                  max={totalDurationSec}
                  step={0.1}
                  value={Math.min(currentTimeSec, totalDurationSec)}
                  onChange={(e) => setCurrentTimeSec(parseFloat(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                  aria-label="Garis Masa Video"
                />
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-300">
                  <span className="text-amber-300">
                    {formatTimeMMSS(currentTimeSec)} / {formatTimeMMSS(totalDurationSec)}
                  </span>
                  <span className="text-slate-400">
                    Had: Min 0:10 · Maks 0:20 ({totalDurationSec} saat)
                  </span>
                </div>
              </div>

              {/* Play / Pause / Reset / Mute + Quick Generate WebM Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isGeneratingVideo}
                    onClick={() => setIsPlaying((p) => !p)}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Jeda</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Pratonton Langsung</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTimeSec(0);
                      lastPlayedSceneRef.current = -1;
                    }}
                    title="Ulang dari mula (0:00)"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    title={isMuted ? 'Buka Suara' : 'Senyapkan Audio'}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingVideo}
                  onClick={() => void handleGenerateVideoFile('webm')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Jana Video (Generate WebM)</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Specification Tabs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col min-h-0 bg-[#181B20]">
            {/* Sub-Navigation Tabs */}
            <div className="flex items-center gap-1.5 px-4 sm:px-6 pt-3.5 pb-2.5 bg-[#212529] border-b border-slate-800 overflow-x-auto shrink-0">
              {[
                {
                  id: 'durasi',
                  label: '1. Kawalan Durasi (10s–20s)',
                  icon: Clock,
                },
                {
                  id: 'babak',
                  label: '2. 4 Babak & Skrip Influencer',
                  icon: Layers,
                },
                {
                  id: 'audio_sfx',
                  label: '3. Audio & 56 Kesan Bunyi (SFX)',
                  icon: Music,
                },
                {
                  id: 'eksport',
                  label: '4. Jana & Muat Turun (WebM / MP4)',
                  icon: Download,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setActiveControlTab(
                        tab.id as 'durasi' | 'babak' | 'audio_sfx' | 'eksport'
                      )
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                      activeControlTab === tab.id
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'bg-[#2C3034] text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* TAB 1: DURATION CONTROLLER (10s min to 20s max) */}
              {activeControlTab === 'durasi' && (
                <div className="space-y-5">
                  <div className="bg-[#212529] rounded-2xl p-4 border border-slate-700/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">
                          Pemasa Garis Masa Utama (Minimum 10 Saat – Maksimum 20 Saat)
                        </h3>
                        <p className="text-xs text-slate-400">
                          Laraskan jumlah durasi video siap antara 0:10 (10 saat) hingga 0:20 (20 saat).
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-400/50 text-amber-300 font-mono font-extrabold text-sm">
                        {formatTimeMMSS(totalDurationSec)} / 0:20
                      </span>
                    </div>

                    <input
                      type="range"
                      min={10}
                      max={20}
                      step={1}
                      value={totalDurationSec}
                      onChange={(e) =>
                        handleTotalDurationChange(parseInt(e.target.value, 10))
                      }
                      className="w-full accent-amber-400 cursor-pointer h-2.5 bg-slate-700 rounded-lg"
                    />

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                      <span>Min: 10s (0:10)</span>
                      <div className="flex items-center gap-1.5">
                        {[10, 12, 14, 15, 16, 18, 20].map((presetSec) => (
                          <button
                            key={presetSec}
                            type="button"
                            onClick={() => handleTotalDurationChange(presetSec)}
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold cursor-pointer ${
                              totalDurationSec === presetSec
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {formatTimeMMSS(presetSec)}
                          </button>
                        ))}
                      </div>
                      <span>Maks: 20s (0:20)</span>
                    </div>
                  </div>

                  {/* Per-Segment Timing Controls (Intro, Isi Utama, Transisi, Outro) */}
                  <div className="bg-[#212529] rounded-2xl p-4 border border-slate-700/80 space-y-3.5">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-amber-400" />
                      <span>Tetapan Masa Klip Mengikut Segmen (4 Babak Utama)</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedSpec.scenes.map((scene, idx) => (
                        <div
                          key={scene.id}
                          className="bg-[#181B20] p-3.5 rounded-xl border border-slate-700/70 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-amber-300">
                              Segmen {idx + 1}: {scene.segmentType}
                            </span>
                            <span className="text-xs font-mono font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                              {scene.durationSec} saat ({formatTimeMMSS(scene.durationSec)})
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 truncate">
                            {scene.title}
                          </p>
                          <input
                            type="range"
                            min={2}
                            max={8}
                            value={scene.durationSec}
                            onChange={(e) =>
                              handleSegmentDurationChange(
                                idx,
                                parseInt(e.target.value, 10)
                              )
                            }
                            className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                          />
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>Transisi: {scene.transitionIn}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentTimeSec(segmentRanges[idx].start + 0.1);
                                setSelectedSceneIndex(idx);
                              }}
                              className="text-amber-300 hover:underline font-bold cursor-pointer"
                            >
                              Lompat ke Babak {idx + 1} →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Vlogger Interactive Graphic Overlays */}
                  <div className="bg-[#212529] rounded-2xl p-4 border border-slate-700/80 space-y-3">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Elemen Grafik Interaktif &amp; Efek Vlogger Di Skrin</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <label className="flex items-center gap-2.5 bg-[#181B20] p-3 rounded-xl border border-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showLikeFollowBadge}
                          onChange={(e) => setShowLikeFollowBadge(e.target.checked)}
                          className="accent-amber-400 w-4 h-4"
                        />
                        <span className="text-xs font-bold text-slate-200">
                          Lencana &ldquo;Like &amp; Follow&rdquo;
                        </span>
                      </label>
                      <label className="flex items-center gap-2.5 bg-[#181B20] p-3 rounded-xl border border-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showFloatingEmojis}
                          onChange={(e) => setShowFloatingEmojis(e.target.checked)}
                          className="accent-amber-400 w-4 h-4"
                        />
                        <span className="text-xs font-bold text-slate-200">
                          Emoji Terapung Animasi
                        </span>
                      </label>
                      <label className="flex items-center gap-2.5 bg-[#181B20] p-3 rounded-xl border border-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showViewfinderFrame}
                          onChange={(e) => setShowViewfinderFrame(e.target.checked)}
                          className="accent-amber-400 w-4 h-4"
                        />
                        <span className="text-xs font-bold text-slate-200">
                          Bingkai Sudut Live REC
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: 4 SCENES, VISUALS & MALAYSIAN INFLUENCER SCRIPTS */}
              {activeControlTab === 'babak' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {selectedSpec.scenes.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          setSelectedSceneIndex(idx);
                          setCurrentTimeSec(segmentRanges[idx].start + 0.1);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                          selectedSceneIndex === idx
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-[#212529] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        Babak {idx + 1}: {sc.segmentType}
                      </button>
                    ))}
                  </div>

                  {(() => {
                    const activeSc = selectedSpec.scenes[selectedSceneIndex];
                    return (
                      <div className="bg-[#212529] rounded-2xl p-4 border border-slate-700/80 space-y-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                          <img
                            src={getScenePhotoUrl(activeSc.photoAssetIndex, selectedSpec.templateId)}
                            alt={activeSc.title}
                            className="w-full sm:w-44 h-32 object-cover rounded-xl border-2 border-amber-400 shrink-0"
                          />
                          <div className="space-y-1.5 flex-1">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                              Gabungan Serentak: Manusia + Haiwan + Alam + Kartun
                            </span>
                            <h4 className="text-sm font-extrabold text-white">
                              {activeSc.title}
                            </h4>
                            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-300 pt-1">
                              <div>
                                <strong className="text-amber-300">👤 Watak Manusia:</strong>{' '}
                                {activeSc.humanCharacterName}
                              </div>
                              <div>
                                <strong className="text-amber-300">🐾 Haiwan Sebenar:</strong>{' '}
                                {activeSc.animalName}
                              </div>
                              <div>
                                <strong className="text-amber-300">🎨 Watak Kartun:</strong>{' '}
                                {activeSc.cartoonMascotName}
                              </div>
                              <div>
                                <strong className="text-amber-300">🌿 Alam Sekitar:</strong>{' '}
                                {activeSc.natureSetting}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Editable Bahasa Melayu Influencer Caption Script */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-amber-300 block">
                            Skrip Sari Kata Automatik (Kinetic Typography Gaya TikTok — Latar Hitam Separa Telus &amp; Teks Kuning/Putih Tebal):
                          </label>
                          <textarea
                            rows={2}
                            value={activeSc.captionScript}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSelectedSpec((prev) => {
                                const nextScenes = [
                                  ...prev.scenes,
                                ] as LayarVideoTemplateSpec['scenes'];
                                nextScenes[selectedSceneIndex] = {
                                  ...nextScenes[selectedSceneIndex],
                                  captionScript: val,
                                };
                                return { ...prev, scenes: nextScenes };
                              });
                            }}
                            className="w-full bg-[#121417] text-white text-xs font-bold p-3 rounded-xl border border-slate-600 focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        {/* Scene Transition & Scene Photo Selector */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">
                              Kesan Transisi Masuk Babak Ini:
                            </label>
                            <select
                              value={activeSc.transitionIn}
                              onChange={(e) => {
                                const val = e.target.value as VideoTransitionStyle;
                                setSelectedSpec((prev) => {
                                  const nextScenes = [
                                    ...prev.scenes,
                                  ] as LayarVideoTemplateSpec['scenes'];
                                  nextScenes[selectedSceneIndex] = {
                                    ...nextScenes[selectedSceneIndex],
                                    transitionIn: val,
                                  };
                                  return { ...prev, scenes: nextScenes };
                                });
                              }}
                              className="w-full bg-[#121417] text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-600"
                            >
                              <option value="slide-left">Slide Transition (Luncur Kiri)</option>
                              <option value="zoom-in">Zoom-In Dinamik</option>
                              <option value="fade-through-black">Fade-Through-Black</option>
                              <option value="flash-white">Flash Kamera Putih</option>
                              <option value="wipe-right">Wipe Kanan Pantas</option>
                              <option value="iris-circle">Iris Bulatan Sinematik</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">
                              Latar Visual Fotografik (Manusia, Haiwan &amp; Alam):
                            </label>
                            <select
                              value={activeSc.photoAssetIndex}
                              onChange={(e) => {
                                const idxVal = parseInt(e.target.value, 10) as 0 | 1 | 2 | 3;
                                setSelectedSpec((prev) => {
                                  const nextScenes = [
                                    ...prev.scenes,
                                  ] as LayarVideoTemplateSpec['scenes'];
                                  nextScenes[selectedSceneIndex] = {
                                    ...nextScenes[selectedSceneIndex],
                                    photoAssetIndex: idxVal,
                                  };
                                  return { ...prev, scenes: nextScenes };
                                });
                              }}
                              className="w-full bg-[#121417] text-white text-xs font-bold px-3 py-2 rounded-xl border border-slate-600"
                            >
                              <option value={0}>
                                Babak Air Terjun Tropika + Vlogger + Kucing Oyen
                              </option>
                              <option value={1}>
                                Babak Pantai Pulau Sabah + Kreator + Burung Enggang
                              </option>
                              <option value={2}>
                                Babak Sungai Taman Negara + Renjer + Sang Kancil
                              </option>
                              <option value={3}>
                                Babak Ladang Teh Cameron + Vlogger + Arnab Comel
                              </option>
                            </select>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* TAB 3: WEB AUDIO BGM & 56 INFLUENCER SOUND EFFECTS (SFX) */}
              {activeControlTab === 'audio_sfx' && (
                <div className="space-y-4">
                  {/* BGM Synthesizer Style */}
                  <div className="bg-[#212529] rounded-2xl p-4 border border-slate-700/80 space-y-2.5">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Wand2 className="w-4 h-4 text-amber-400" />
                      <span>Generator Trek Audio Latar Belakang (Web Audio API)</span>
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {(
                        [
                          { id: 'vlogger-pop', label: 'Vlogger Pop Ceria' },
                          { id: 'lofi-chill', label: 'Lo-Fi Healing' },
                          { id: 'tiktok-bass', label: 'TikTok Bass Padu' },
                          { id: 'tropical-island', label: 'Tropika Pulau' },
                          { id: 'acoustic-santai', label: 'Akustik Santai' },
                        ] as const
                      ).map((bgm) => (
                        <button
                          key={bgm.id}
                          type="button"
                          onClick={() =>
                            setSelectedSpec((prev) => ({
                              ...prev,
                              bgmStyle: bgm.id as BgmStyle,
                            }))
                          }
                          className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                            selectedSpec.bgmStyle === bgm.id
                              ? 'bg-amber-400 text-slate-950 border-amber-300 font-extrabold'
                              : 'bg-[#181B20] text-slate-300 border-slate-700 hover:text-white'
                          }`}
                        >
                          🎵 {bgm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 56 Sound Effects Library */}
                  <div className="bg-[#212529] rounded-2xl p-4 border border-slate-700/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">
                          Pustaka 56 Kesan Bunyi Influencer (Pop, Whoosh, Click &amp; Efek TikTok/Reels)
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          Klik mana-mana kesan bunyi untuk dengar terus &amp; tetapkan pada Babak{' '}
                          {selectedSceneIndex + 1} ({selectedSpec.scenes[selectedSceneIndex].segmentType}).
                        </p>
                      </div>
                      <div className="flex items-center gap-1 overflow-x-auto">
                        {[
                          'Semua',
                          'Peralihan',
                          'Reaksi',
                          'Komedi',
                          'Notifikasi',
                          'Alam & Bass',
                          'Sinematik',
                        ].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSfxCategoryFilter(cat)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                              sfxCategoryFilter === cat
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                      {filteredSfx.map((sfx) => {
                        const isAssigned =
                          selectedSpec.scenes[selectedSceneIndex].sfxTriggerId === sfx.id;
                        return (
                          <button
                            key={sfx.id}
                            type="button"
                            onClick={() => {
                              playInfluencerSfx(sfx.id);
                              setSelectedSpec((prev) => {
                                const nextScenes = [
                                  ...prev.scenes,
                                ] as LayarVideoTemplateSpec['scenes'];
                                nextScenes[selectedSceneIndex] = {
                                  ...nextScenes[selectedSceneIndex],
                                  sfxTriggerId: sfx.id,
                                };
                                return { ...prev, scenes: nextScenes };
                              });
                            }}
                            className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isAssigned
                                ? 'bg-amber-400/20 border-amber-400 text-white'
                                : 'bg-[#181B20] border-slate-700/80 text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">{sfx.name}</p>
                              <p className="text-[10px] text-slate-400">{sfx.category}</p>
                            </div>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">
                              🔊 Uji
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: EXPORT & DOWNLOAD WEBM / MP4 */}
              {activeControlTab === 'eksport' && (
                <div className="space-y-4">
                  <div className="bg-[#212529] rounded-2xl p-5 border border-slate-700/80 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-extrabold text-white">
                          Jana &amp; Muat Turun Fail Video Akhir (WebM &amp; MP4)
                        </h3>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Menggunakan <code className="text-amber-300">MediaRecorder API</code> dengan
                          kadar bit tinggi (8 Mbps) dan sokongan codec VP9/Opus supaya video lancar,
                          audio jelas, dan bebas ralat skrin hitam.
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-extrabold shrink-0">
                        Durasi: {formatTimeMMSS(totalDurationSec)}
                      </span>
                    </div>

                    <label className="flex items-center gap-2.5 bg-[#181B20] p-3 rounded-xl border border-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exportFastMode}
                        onChange={(e) => setExportFastMode(e.target.checked)}
                        className="accent-amber-400 w-4 h-4"
                      />
                      <span className="text-xs font-bold text-slate-200">
                        Mod Pemprosesan Pantas Pintar (Siap dalam ~8 saat tanpa menunggu masa nyata penuh)
                      </span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {/* Generate WebM Button */}
                      <button
                        type="button"
                        disabled={isGeneratingVideo}
                        onClick={() => void handleGenerateVideoFile('webm')}
                        className="py-3.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                      >
                        <Video className="w-4 h-4" />
                        <span>Jana Video (Generate WebM)</span>
                      </button>

                      {/* Generate MP4 Button */}
                      <button
                        type="button"
                        disabled={isGeneratingVideo}
                        onClick={() => void handleGenerateVideoFile('mp4')}
                        className="py-3.5 px-4 rounded-2xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                      >
                        <Film className="w-4 h-4" />
                        <span>Jana Video (Generate MP4)</span>
                      </button>
                    </div>

                    {/* Download Final Files Section */}
                    <div className="pt-3 border-t border-slate-700/80 space-y-2.5">
                      <p className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                        Muat Turun Fail Video Siap:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          disabled={!generatedResults.webm}
                          onClick={() => handleDownloadGeneratedFile('webm')}
                          className={`py-3 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 border transition-all ${
                            generatedResults.webm
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300 cursor-pointer shadow-md'
                              : 'bg-slate-800/70 text-slate-500 border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          <Download className="w-4 h-4" />
                          <span>
                            {generatedResults.webm
                              ? 'Muat Turun Fail Akhir (.WEBM)'
                              : 'Belum Dijana (.WEBM)'}
                          </span>
                          {generatedResults.webm && <CheckCircle2 className="w-4 h-4" />}
                        </button>

                        <button
                          type="button"
                          disabled={!generatedResults.mp4}
                          onClick={() => handleDownloadGeneratedFile('mp4')}
                          className={`py-3 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 border transition-all ${
                            generatedResults.mp4
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300 cursor-pointer shadow-md'
                              : 'bg-slate-800/70 text-slate-500 border-slate-700 cursor-not-allowed'
                          }`}
                        >
                          <Download className="w-4 h-4" />
                          <span>
                            {generatedResults.mp4
                              ? 'Muat Turun Fail Akhir (.MP4)'
                              : 'Belum Dijana (.MP4)'}
                          </span>
                          {generatedResults.mp4 && <CheckCircle2 className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
