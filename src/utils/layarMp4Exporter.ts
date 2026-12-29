import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { LayarAudioTrack, TIMELINE_DURATION_SEC, generateSynthAudioBuffer } from './layarEngine';
import {
  computeNoiseReductionParams,
  renderTrackNoiseReducedOffline,
} from './layarNoiseReduction';

export interface WebCodecsMp4VideoConfig {
  codecString: string;
  muxerCodec: 'avc' | 'vp9' | 'av1';
  label: string;
  width: number;
  height: number;
  hardwareAcceleration: HardwareAcceleration;
}

export interface WebCodecsMp4AudioConfig {
  codecString: string;
  muxerCodec: 'aac' | 'opus';
  label: string;
  sampleRate: number;
  numberOfChannels: number;
}

export interface ExportMp4ProgressResult {
  blob: Blob;
  mimeType: 'video/mp4';
  codecLabel: string;
}

/**
 * Ensures canvas dimensions are strictly even integers >= 2 (required by H.264/AVC & YUV420 encoders).
 */
export function getEvenExportDimensions(width: number, height: number): { width: number; height: number } {
  const safeW = Math.max(2, Math.floor(Number.isFinite(width) && width > 0 ? width : 1280));
  const safeH = Math.max(2, Math.floor(Number.isFinite(height) && height > 0 ? height : 720));
  return {
    width: safeW % 2 === 0 ? safeW : safeW - 1,
    height: safeH % 2 === 0 ? safeH : safeH - 1,
  };
}

/**
 * Probes WebCodecs VideoEncoder for all MP4-compatible configurations supported by this browser.
 * Portrait (e.g. 720x1280) and >720p canvases prioritize H.264 Level 4.0+ and include software-encoder
 * fallbacks so mobile hardware encoders never reject vertical dimensions.
 */
export async function probeAllWebCodecsMp4VideoConfigs(
  rawWidth: number,
  rawHeight: number,
  fps: number,
  bitrate: number = 6_000_000
): Promise<WebCodecsMp4VideoConfig[]> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return [];
  }

  const { width, height } = getEvenExportDimensions(rawWidth, rawHeight);
  const pixelCount = width * height;
  const maxDim = Math.max(width, height);

  // 2K/4K (>1080p) needs Level 5.0–5.2; Portrait 720x1280 or >720p needs Level 4.0+ first
  const avcCandidates =
    pixelCount > 2_073_600 || maxDim > 1920
      ? [
          'avc1.640033', // High L5.1
          'avc1.4D4033', // Main L5.1
          'avc1.420033', // Baseline L5.1
          'avc1.640034', // High L5.2
          'avc1.640032', // High L5.0
          'avc1.4D4032', // Main L5.0
          'avc1.640028', // High L4.0
        ]
      : pixelCount >= 921_600 || maxDim > 720
      ? [
          'avc1.420028', // Baseline L4.0
          'avc1.4D4028', // Main L4.0
          'avc1.640028', // High L4.0
          'avc1.420029', // Baseline L4.1
          'avc1.42001f', // Baseline L3.1
          'avc1.42E01E', // Constrained Baseline L3.0
        ]
      : [
          'avc1.42001f', // Baseline L3.1
          'avc1.420028', // Baseline L4.0
          'avc1.42E01E', // Constrained Baseline L3.0
          'avc1.4D401F', // Main L3.1
          'avc1.640028', // High L4.0
        ];

  const baseCandidates: Array<{
    codecString: string;
    muxerCodec: 'avc' | 'vp9' | 'av1';
    label: string;
  }> = [
    ...avcCandidates.map((c) => ({
      codecString: c,
      muxerCodec: 'avc' as const,
      label: `H.264 (${c})`,
    })),
    { codecString: 'vp09.00.10.08', muxerCodec: 'vp9', label: 'VP9 MP4' },
    { codecString: 'av01.0.04M.08', muxerCodec: 'av1', label: 'AV1 MP4' },
  ];

  const accelModes: HardwareAcceleration[] = ['no-preference', 'prefer-software'];
  const supportedConfigs: WebCodecsMp4VideoConfig[] = [];

  for (const accel of accelModes) {
    for (const cand of baseCandidates) {
      try {
        const config: VideoEncoderConfig = {
          codec: cand.codecString,
          width,
          height,
          bitrate,
          framerate: fps,
          hardwareAcceleration: accel,
        };
        const support = await VideoEncoder.isConfigSupported(config);
        if (support.supported) {
          supportedConfigs.push({
            codecString: cand.codecString,
            muxerCodec: cand.muxerCodec,
            label: accel === 'prefer-software' ? `${cand.label} [SW]` : cand.label,
            width,
            height,
            hardwareAcceleration: accel,
          });
        }
      } catch {
        // Try next candidate
      }
    }
  }

  return supportedConfigs;
}

export async function probeWebCodecsMp4VideoConfig(
  rawWidth: number,
  rawHeight: number,
  fps: number,
  bitrate: number = 6_000_000
): Promise<WebCodecsMp4VideoConfig | null> {
  const all = await probeAllWebCodecsMp4VideoConfigs(rawWidth, rawHeight, fps, bitrate);
  return all[0] || null;
}

/**
 * Probes WebCodecs AudioEncoder for all MP4-compatible audio configurations (AAC & Opus, 48kHz & 44.1kHz, stereo & mono).
 */
export async function probeAllWebCodecsMp4AudioConfigs(
  preferredSampleRate: number = 48_000,
  preferredChannels: number = 2,
  bitrate: number = 128_000
): Promise<WebCodecsMp4AudioConfig[]> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return [];
  }

  const codecs: Array<{
    codecString: string;
    muxerCodec: 'aac' | 'opus';
    label: string;
  }> = [
    { codecString: 'mp4a.40.2', muxerCodec: 'aac', label: 'AAC' },
    { codecString: 'opus', muxerCodec: 'opus', label: 'Opus' },
  ];

  const sampleRates = Array.from(
    new Set([preferredSampleRate, 48_000, 44_100].filter((sr) => sr >= 8000))
  );
  const channelCounts = Array.from(
    new Set([preferredChannels, 2, 1].filter((ch) => ch === 1 || ch === 2))
  );

  const results: WebCodecsMp4AudioConfig[] = [];

  for (const cand of codecs) {
    for (const sr of sampleRates) {
      // Opus in WebCodecs standardly operates at 48kHz
      if (cand.muxerCodec === 'opus' && sr !== 48_000) continue;
      for (const ch of channelCounts) {
        try {
          const support = await AudioEncoder.isConfigSupported({
            codec: cand.codecString,
            sampleRate: sr,
            numberOfChannels: ch,
            bitrate,
          });
          if (support.supported) {
            results.push({
              codecString: cand.codecString,
              muxerCodec: cand.muxerCodec,
              label: cand.label,
              sampleRate: sr,
              numberOfChannels: ch,
            });
          }
        } catch {
          // Try next candidate
        }
      }
    }
  }

  return results;
}

export async function probeWebCodecsMp4AudioConfig(
  sampleRate: number = 48_000,
  numberOfChannels: number = 2,
  bitrate: number = 128_000
): Promise<WebCodecsMp4AudioConfig | null> {
  const all = await probeAllWebCodecsMp4AudioConfigs(
    sampleRate,
    numberOfChannels,
    bitrate
  );
  return all[0] || null;
}

/**
 * Resamples an AudioBuffer to a target sampleRate and channel count using OfflineAudioContext.
 */
async function resampleAudioBufferIfNeeded(
  srcBuffer: AudioBuffer,
  targetSampleRate: number,
  targetChannels: number,
  maxDurationSec?: number
): Promise<AudioBuffer> {
  const maxAllowedSamples =
    maxDurationSec && maxDurationSec > 0
      ? Math.max(1, Math.round(maxDurationSec * targetSampleRate))
      : Infinity;
  if (
    srcBuffer.sampleRate === targetSampleRate &&
    srcBuffer.numberOfChannels >= targetChannels &&
    srcBuffer.length <= maxAllowedSamples
  ) {
    return srcBuffer;
  }
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) return srcBuffer;

  const totalFrames = Math.max(
    1,
    Math.min(maxAllowedSamples, Math.ceil(srcBuffer.duration * targetSampleRate))
  );
  const offlineCtx = new OfflineCtx(
    targetChannels,
    totalFrames,
    targetSampleRate
  );
  const srcNode = offlineCtx.createBufferSource();
  srcNode.buffer = srcBuffer;
  srcNode.connect(offlineCtx.destination);
  srcNode.start(0);
  return await offlineCtx.startRendering();
}

/**
 * Mixes all Layar timeline audio tracks (including Aud01, Aud02, decoded video/layer audio tracks,
 * synth BGM, speed, trim, volume, mute, noise reduction) into a single stereo AudioBuffer offline.
 */
export async function renderLayarAudioTracksOffline(
  audioTracks: Array<LayarAudioTrack & { loop?: boolean }>,
  totalDurSec: number,
  playbackSpeed: number,
  sampleRate: number = 48_000
): Promise<AudioBuffer | null> {
  const activeTracks = audioTracks.filter(
    (tr) =>
      !tr.muted &&
      tr.volume > 0.001 &&
      tr.trimEnd > tr.trimStart &&
      (tr.buffer || tr.synthPresetId)
  );
  if (activeTracks.length === 0) return null;

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) return null;

  const safeSpeed = Math.max(0.5, Math.min(8, playbackSpeed));
  const wallDurSec = Math.max(0.2, totalDurSec / safeSpeed);
  const totalSamples = Math.max(1, Math.ceil(wallDurSec * sampleRate));
  const offlineCtx = new OfflineCtx(2, totalSamples, sampleRate);

  for (const track of activeTracks) {
    let buf = track.buffer;
    if (!buf && track.synthPresetId) {
      buf = generateSynthAudioBuffer(
        offlineCtx as unknown as AudioContext,
        track.synthPresetId,
        Math.max(TIMELINE_DURATION_SEC, totalDurSec)
      );
    }
    if (!buf || buf.duration <= 0) continue;

    const clipStart = Math.max(0, track.trimStart);
    const clipEnd = Math.min(totalDurSec, track.trimEnd);
    if (clipEnd <= clipStart) continue;

    const isLoopable =
      Boolean(track.synthPresetId) ||
      Boolean(track.loop) ||
      Boolean(track.sourceLabel?.includes('Loop')) ||
      Boolean(track.sourceLabel?.includes('Pratetap'));
    const trackSpeed = Math.max(0.5, Math.min(8, track.speed ?? safeSpeed));

    const safeBufDur = Math.max(0.001, buf.duration);
    const rawOffset = Math.max(0, track.bufferOffset ?? 0);
    const clipOffset = isLoopable
      ? rawOffset % safeBufDur
      : Math.min(rawOffset, Math.max(0, safeBufDur - 0.005));
    const startAtSec = clipStart / safeSpeed;
    const timelineSpan = clipEnd - clipStart;
    const wallSpanSec = timelineSpan / safeSpeed;

    if (wallSpanSec <= 0.005 || (!isLoopable && clipOffset >= safeBufDur - 0.005)) {
      continue;
    }

    const gain = offlineCtx.createGain();
    const boostMult = Math.max(0.1, Math.min(3, (track.volumeBoostPct ?? 100) / 100));
    const effectiveGain = Math.max(0, Math.min(3, track.volume * boostMult));
    gain.gain.value = effectiveGain;
    if (effectiveGain > 1.001) {
      const boostLimiter = offlineCtx.createDynamicsCompressor();
      boostLimiter.threshold.value = -2.5;
      boostLimiter.knee.value = 10;
      boostLimiter.ratio.value = 8;
      boostLimiter.attack.value = 0.004;
      boostLimiter.release.value = 0.12;
      gain.connect(boostLimiter);
      boostLimiter.connect(offlineCtx.destination);
    } else {
      gain.connect(offlineCtx.destination);
    }

    const nrPct = Math.max(0, Math.min(100, track.noiseReduction ?? 0));
    const nrParams = computeNoiseReductionParams(nrPct);

    if (nrParams.isActive) {
      let processedBuf: AudioBuffer | null = null;
      try {
        processedBuf = await renderTrackNoiseReducedOffline({
          sourceBuffer: buf,
          clipOffsetSec: clipOffset,
          wallSpanSec,
          playbackRate: trackSpeed,
          isLoopable,
          nrPct,
          sampleRate,
        });
      } catch {
        processedBuf = null;
      }

      if (processedBuf && processedBuf.length > 0) {
        const processedSource = offlineCtx.createBufferSource();
        processedSource.buffer = processedBuf;

        const limiter = offlineCtx.createDynamicsCompressor();
        limiter.threshold.value = nrParams.limiterThresholdDb;
        limiter.knee.value = nrParams.limiterKneeDb;
        limiter.ratio.value = nrParams.limiterRatio;
        limiter.attack.value = 0.008;
        limiter.release.value = 0.18;

        processedSource.connect(limiter);
        limiter.connect(gain);

        try {
          processedSource.start(startAtSec, 0);
          processedSource.stop(startAtSec + wallSpanSec);
        } catch {
          // Ignore invalid range
        }
        continue;
      }

      // Fallback if per-track OfflineAudioContext allocation failed: apply inline Biquad chain
      const source = offlineCtx.createBufferSource();
      source.buffer = buf;
      source.loop = isLoopable;
      if (isLoopable) {
        source.loopStart = 0;
        source.loopEnd = buf.duration;
      }
      source.playbackRate.value = trackSpeed;

      const hpFilter = offlineCtx.createBiquadFilter();
      hpFilter.type = 'highpass';
      hpFilter.frequency.value = nrParams.highpassFreq;
      hpFilter.Q.value = nrParams.highpassQ;

      const humFilter = offlineCtx.createBiquadFilter();
      humFilter.type = 'peaking';
      humFilter.frequency.value = nrParams.humNotchFreq;
      humFilter.Q.value = nrParams.humNotchQ;
      humFilter.gain.value = nrParams.humNotchGainDb;

      const lpFilter = offlineCtx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.value = nrParams.lowpassFreq;
      lpFilter.Q.value = nrParams.lowpassQ;

      const hissShelf = offlineCtx.createBiquadFilter();
      hissShelf.type = 'highshelf';
      hissShelf.frequency.value = nrParams.hissShelfFreq;
      hissShelf.gain.value = nrParams.hissShelfGainDb;

      source.connect(hpFilter);
      hpFilter.connect(humFilter);
      humFilter.connect(lpFilter);
      lpFilter.connect(hissShelf);
      hissShelf.connect(gain);

      try {
        source.start(startAtSec, clipOffset);
        source.stop(startAtSec + wallSpanSec);
      } catch {
        // Ignore invalid range
      }
    } else {
      // 0% ("Matikan (0%)"): pure unprocessed signal path
      const source = offlineCtx.createBufferSource();
      source.buffer = buf;
      source.loop = isLoopable;
      if (isLoopable) {
        source.loopStart = 0;
        source.loopEnd = buf.duration;
      }
      source.playbackRate.value = trackSpeed;
      source.connect(gain);

      try {
        source.start(startAtSec, clipOffset);
        source.stop(startAtSec + wallSpanSec);
      } catch {
        // Ignore invalid range
      }
    }
  }

  return await offlineCtx.startRendering();
}

interface PreEncodedMp4AudioResult {
  audioConfig: WebCodecsMp4AudioConfig;
  chunks: Array<{
    chunk: EncodedAudioChunk;
    meta?: EncodedAudioChunkMetadata;
  }>;
}

/**
 * Encodes an AudioBuffer with a single WebCodecsMp4AudioConfig and format ('f32-planar' or 'f32').
 */
async function tryEncodeAudioWithConfig(
  srcBuffer: AudioBuffer,
  audioConfig: WebCodecsMp4AudioConfig,
  sampleFormat: 'f32-planar' | 'f32',
  isAborted: () => boolean,
  maxDurationSec?: number
): Promise<Array<{
  chunk: EncodedAudioChunk;
  meta?: EncodedAudioChunkMetadata;
}> | null> {
  const audioBuffer = await resampleAudioBufferIfNeeded(
    srcBuffer,
    audioConfig.sampleRate,
    audioConfig.numberOfChannels,
    maxDurationSec
  );

  let encodeErr: Error | null = null;
  const collected: Array<{
    chunk: EncodedAudioChunk;
    meta?: EncodedAudioChunkMetadata;
  }> = [];

  const maxAudioTimestampUs =
    maxDurationSec && maxDurationSec > 0
      ? Math.round(maxDurationSec * 1_000_000)
      : Infinity;

  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      if (chunk.timestamp > maxAudioTimestampUs) return;
      collected.push({ chunk, meta });
    },
    error: (err) => {
      encodeErr = err instanceof Error ? err : new Error(String(err));
    },
  });

  try {
    encoder.configure({
      codec: audioConfig.codecString,
      sampleRate: audioConfig.sampleRate,
      numberOfChannels: audioConfig.numberOfChannels,
      bitrate: 128_000,
    });

    const targetCh = audioConfig.numberOfChannels;
    const left = audioBuffer.getChannelData(0);
    const right =
      targetCh > 1 && audioBuffer.numberOfChannels > 1
        ? audioBuffer.getChannelData(1)
        : left;
    const totalFrames =
      maxDurationSec && maxDurationSec > 0
        ? Math.min(
            audioBuffer.length,
            Math.round(maxDurationSec * audioConfig.sampleRate)
          )
        : audioBuffer.length;
    const chunkFrames = 1024;

    for (let offset = 0; offset < totalFrames; offset += chunkFrames) {
      if (isAborted() || encodeErr) break;
      const frames = Math.min(chunkFrames, totalFrames - offset);
      const dataBuf = new Float32Array(frames * targetCh);

      if (targetCh === 1) {
        dataBuf.set(left.subarray(offset, offset + frames), 0);
      } else if (sampleFormat === 'f32-planar') {
        dataBuf.set(left.subarray(offset, offset + frames), 0);
        dataBuf.set(right.subarray(offset, offset + frames), frames);
      } else {
        for (let i = 0; i < frames; i++) {
          dataBuf[i * 2] = left[offset + i];
          dataBuf[i * 2 + 1] = right[offset + i];
        }
      }

      const timestampUs = Math.round(
        (offset / audioConfig.sampleRate) * 1_000_000
      );
      const audioData = new AudioData({
        format: sampleFormat,
        sampleRate: audioConfig.sampleRate,
        numberOfChannels: targetCh,
        numberOfFrames: frames,
        timestamp: timestampUs,
        data: dataBuf,
      });
      try {
        encoder.encode(audioData);
      } finally {
        audioData.close();
      }

      if (encoder.encodeQueueSize > 24) {
        await new Promise((r) => setTimeout(r, 6));
      }
    }

    if (!isAborted() && !encodeErr) {
      await encoder.flush();
    }
  } catch (err) {
    encodeErr = err instanceof Error ? err : new Error(String(err));
  } finally {
    try {
      if (encoder.state !== 'closed') encoder.close();
    } catch {
      // ignore
    }
  }

  if (encodeErr || collected.length === 0) {
    return null;
  }
  return collected;
}

/**
 * Pre-encodes an AudioBuffer across all supported WebCodecs AudioEncoder configurations
 * (trying AAC first, then Opus, and both 'f32-planar' and interleaved 'f32' AudioData layouts)
 * so the MP4 muxer always receives verified non-empty audio chunks.
 */
async function preEncodeAudioBufferForMp4(
  audioBuffer: AudioBuffer,
  isAborted: () => boolean,
  maxDurationSec?: number
): Promise<PreEncodedMp4AudioResult | null> {
  const configs = await probeAllWebCodecsMp4AudioConfigs(
    audioBuffer.sampleRate,
    Math.min(2, Math.max(1, audioBuffer.numberOfChannels)),
    128_000
  );
  if (configs.length === 0) return null;

  for (const cfg of configs) {
    if (isAborted()) return null;
    for (const fmt of ['f32-planar', 'f32'] as const) {
      const chunks = await tryEncodeAudioWithConfig(
        audioBuffer,
        cfg,
        fmt,
        isAborted,
        maxDurationSec
      );
      if (chunks && chunks.length > 0) {
        return {
          audioConfig: cfg,
          chunks,
        };
      }
    }
  }

  return null;
}

export interface ExportCanvasToMp4WebCodecsOptions {
  canvas: HTMLCanvasElement;
  totalDurationSec: number;
  fps: number;
  hasLiveVideoClips: boolean;
  hasReversedVideoClips?: boolean;
  bitrate?: number;
  prepareFrameAt?: (timeSec: number, forceSeek: boolean) => Promise<void>;
  renderFrameAt: (timeSec: number, forceVideoSeek: boolean) => void;
  readLiveVideoTime?: (currentSec: number) => number | null;
  speedMultiplier?: number;
  audioBuffer?: AudioBuffer | null;
  onProgress: (percent: number) => void;
  onFrameProgress?: (currentFrame: number, totalFrames: number, percent: number) => void;
  onCodecSelected?: (label: string) => void;
  isAborted: () => boolean;
}

/**
 * Exports an HTMLCanvasElement + optional mixed AudioBuffer into a true ISO BMFF .mp4 file
 * using WebCodecs (VideoEncoder + AudioEncoder) and mp4-muxer.
 *
 * Uses strict fixed-FPS (24 or 30 fps) deterministic frame-by-frame encoding with exact
 * timestamps, awaited video seeks, and exact audio trimming so exports never stutter,
 * stretch, or append trailing black frames even on slower mobile CPUs.
 */
export async function exportCanvasToMp4WebCodecs(
  opts: ExportCanvasToMp4WebCodecsOptions
): Promise<ExportMp4ProgressResult | null> {
  const {
    canvas,
    totalDurationSec,
    fps,
    bitrate = 6_000_000,
    prepareFrameAt,
    renderFrameAt,
    speedMultiplier = 1,
    audioBuffer,
    onProgress,
    onFrameProgress,
    onCodecSelected,
    isAborted,
  } = opts;

  const clampedFps = Math.max(1, Math.min(60, Math.round(Number.isFinite(fps) ? fps : 30)));
  const videoConfigs = await probeAllWebCodecsMp4VideoConfigs(
    canvas.width,
    canvas.height,
    clampedFps,
    bitrate
  );
  if (videoConfigs.length === 0) {
    return null;
  }

  const safeTotalDur = Math.max(0.2, totalDurationSec);
  const safeSpeed = Math.max(0.5, Math.min(8, speedMultiplier));
  const wallTotalDur = Math.max(0.2, safeTotalDur / safeSpeed);
  const totalFrames = Math.max(1, Math.round(wallTotalDur * clampedFps));
  const exactOutputDurationSec = totalFrames / clampedFps;

  let preEncodedAudio: PreEncodedMp4AudioResult | null = null;
  if (audioBuffer && audioBuffer.length > 0) {
    preEncodedAudio = await preEncodeAudioBufferForMp4(
      audioBuffer,
      isAborted,
      exactOutputDurationSec
    );
  }
  const audioConfig = preEncodedAudio?.audioConfig || null;

  let lastAttemptError: Error | null = null;

  for (let cfgIdx = 0; cfgIdx < videoConfigs.length; cfgIdx++) {
    if (isAborted()) {
      throw new DOMException('Eksport dibatalkan', 'AbortError');
    }

    const videoConfig = videoConfigs[cfgIdx];
    const codecLabel = audioConfig
      ? `MP4 (${videoConfig.label} + ${audioConfig.label})`
      : `MP4 (${videoConfig.label})`;
    onCodecSelected?.(codecLabel);

    const muxer = new Muxer({
      target: new ArrayBufferTarget(),
      video: {
        codec: videoConfig.muxerCodec,
        width: videoConfig.width,
        height: videoConfig.height,
        frameRate: clampedFps,
      },
      ...(audioConfig
        ? {
            audio: {
              codec: audioConfig.muxerCodec,
              numberOfChannels: audioConfig.numberOfChannels,
              sampleRate: audioConfig.sampleRate,
            },
          }
        : {}),
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });

    // Always draw to an opaque RGB scratch canvas so mobile hardware encoders get clean even-dimension RGB frames
    const encodeSourceCanvas = document.createElement('canvas');
    encodeSourceCanvas.width = videoConfig.width;
    encodeSourceCanvas.height = videoConfig.height;
    const encodeScratchCtx = encodeSourceCanvas.getContext('2d', { alpha: false });

    let videoEncodeErr: Error | null = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => {
        try {
          muxer.addVideoChunk(chunk, meta);
        } catch (muxErr) {
          videoEncodeErr = muxErr instanceof Error ? muxErr : new Error(String(muxErr));
        }
      },
      error: (err) => {
        videoEncodeErr = err instanceof Error ? err : new Error(String(err));
      },
    });

    try {
      videoEncoder.configure({
        codec: videoConfig.codecString,
        width: videoConfig.width,
        height: videoConfig.height,
        bitrate,
        framerate: clampedFps,
        hardwareAcceleration: videoConfig.hardwareAcceleration,
      });
    } catch (err) {
      lastAttemptError = err instanceof Error ? err : new Error(String(err));
      try {
        if (videoEncoder.state !== 'closed') videoEncoder.close();
      } catch {
        // ignore
      }
      continue;
    }

    const keyFrameEvery = Math.max(1, clampedFps * 2);
    const frameDurationUs = Math.max(1, Math.round(1_000_000 / clampedFps));

    const captureAndEncodeFrame = (timestampUs: number, frameIdx: number) => {
      if (encodeScratchCtx) {
        encodeScratchCtx.fillStyle = '#000000';
        encodeScratchCtx.fillRect(0, 0, videoConfig.width, videoConfig.height);
        encodeScratchCtx.drawImage(canvas, 0, 0, videoConfig.width, videoConfig.height);
      }
      const frame = new VideoFrame(encodeSourceCanvas, {
        timestamp: timestampUs,
        duration: frameDurationUs,
      });
      try {
        videoEncoder.encode(frame, { keyFrame: frameIdx % keyFrameEvery === 0 });
      } finally {
        frame.close();
      }
    };

    try {
      // Strictly deterministic frame-by-frame encoding at fixed FPS (zero wall-clock drift, zero black tail)
      for (let i = 0; i < totalFrames; i++) {
        if (isAborted() || videoEncodeErr) break;
        const timeSec =
          totalFrames <= 1
            ? 0
            : Math.min(safeTotalDur, (i / totalFrames) * safeTotalDur);
        if (prepareFrameAt) {
          await prepareFrameAt(timeSec, i === 0);
          if (isAborted() || videoEncodeErr) break;
        }
        renderFrameAt(timeSec, i === 0 && !prepareFrameAt);
        const timestampUs = Math.round((i * 1_000_000) / clampedFps);
        captureAndEncodeFrame(timestampUs, i);

        const pct = Math.min(92, Math.max(1, Math.round(((i + 1) / totalFrames) * 90)));
        onProgress(pct);
        onFrameProgress?.(i + 1, totalFrames, pct);

        while (videoEncoder.encodeQueueSize >= 6 && !isAborted() && !videoEncodeErr) {
          await new Promise((r) => setTimeout(r, 8));
        }
        await new Promise((r) => setTimeout(r, 0));
      }

      if (videoEncodeErr) {
        throw videoEncodeErr;
      }
      if (isAborted()) {
        throw new DOMException('Eksport dibatalkan', 'AbortError');
      }

      onProgress(94);
      await videoEncoder.flush();

      if (videoEncodeErr) {
        throw videoEncodeErr;
      }

      if (preEncodedAudio && !isAborted()) {
        onProgress(97);
        for (const item of preEncodedAudio.chunks) {
          muxer.addAudioChunk(item.chunk, item.meta);
        }
      }

      if (isAborted()) {
        throw new DOMException('Eksport dibatalkan', 'AbortError');
      }

      muxer.finalize();
      const { buffer } = muxer.target;
      const mp4Bytes = new Uint8Array(buffer);
      if (mp4Bytes.byteLength === 0) {
        throw new Error('Fail MP4 0-bait terhasil.');
      }
      const blob = new Blob([mp4Bytes], { type: 'video/mp4' });
      if (blob.size === 0) {
        throw new Error('Fail MP4 0-bait terhasil.');
      }
      onProgress(100);
      return {
        blob,
        mimeType: 'video/mp4',
        codecLabel,
      };
    } catch (err) {
      if (isAborted() || (err instanceof DOMException && err.name === 'AbortError')) {
        throw err;
      }
      lastAttemptError = err instanceof Error ? err : new Error(String(err));
      // Try next supported WebCodecs configuration (e.g. software AVC or VP9 MP4)
    } finally {
      try {
        if (videoEncoder.state !== 'closed') videoEncoder.close();
      } catch {
        // ignore
      }
    }
  }

  if (lastAttemptError) {
    throw lastAttemptError;
  }
  return null;
}
