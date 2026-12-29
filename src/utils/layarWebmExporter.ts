import { getEvenExportDimensions } from './layarMp4Exporter';

export interface WebCodecsWebmVideoConfig {
  codecString: string;
  matroskaCodecId: 'V_VP9' | 'V_VP8';
  label: string;
  width: number;
  height: number;
  hardwareAcceleration: HardwareAcceleration;
}

export interface ExportWebmProgressResult {
  blob: Blob;
  mimeType: 'video/webm';
  codecLabel: string;
  durationSec: number;
  totalFrames: number;
}

interface EncodedPacketItem {
  trackNumber: 1 | 2;
  timestampMs: number;
  isKeyFrame: boolean;
  data: Uint8Array;
}

// ---------- Minimal Zero-Dependency EBML / Matroska (WebM) Writer ----------

function encodeVintLength(value: number): Uint8Array {
  if (value < 0) value = 0;
  // Find minimum byte width where value < 2^(7*len) - 1 (all-1s is reserved for unknown size)
  if (value < 0x7f) {
    return new Uint8Array([0x80 | value]);
  }
  if (value < 0x3fff) {
    return new Uint8Array([0x40 | (value >> 8), value & 0xff]);
  }
  if (value < 0x1fffff) {
    return new Uint8Array([
      0x20 | (value >> 16),
      (value >> 8) & 0xff,
      value & 0xff,
    ]);
  }
  if (value < 0x0fffffff) {
    return new Uint8Array([
      0x10 | (value >> 24),
      (value >> 16) & 0xff,
      (value >> 8) & 0xff,
      value & 0xff,
    ]);
  }
  // 8-byte VINT for very large segments (>256 MB)
  const out = new Uint8Array(8);
  out[0] = 0x01;
  let rem = Math.floor(value);
  for (let i = 7; i >= 1; i--) {
    out[i] = rem & 0xff;
    rem = Math.floor(rem / 256);
  }
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    total += parts[i].byteLength;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < parts.length; i++) {
    out.set(parts[i], offset);
    offset += parts[i].byteLength;
  }
  return out;
}

function ebmlEl(idBytes: number[], payload: Uint8Array): Uint8Array {
  const id = new Uint8Array(idBytes);
  const len = encodeVintLength(payload.byteLength);
  return concatBytes([id, len, payload]);
}

function ebmlMaster(idBytes: number[], children: Uint8Array[]): Uint8Array {
  return ebmlEl(idBytes, concatBytes(children));
}

function ebmlUintBytes(val: number): Uint8Array {
  const safe = Math.max(0, Math.floor(val));
  if (safe === 0) return new Uint8Array([0]);
  const bytes: number[] = [];
  let rem = safe;
  while (rem > 0) {
    bytes.push(rem & 0xff);
    rem = Math.floor(rem / 256);
  }
  bytes.reverse();
  return new Uint8Array(bytes);
}

function ebmlUint(idBytes: number[], val: number): Uint8Array {
  return ebmlEl(idBytes, ebmlUintBytes(val));
}

function ebmlFloat64(idBytes: number[], val: number): Uint8Array {
  const buf = new ArrayBuffer(8);
  new DataView(buf).setFloat64(0, val, false);
  return ebmlEl(idBytes, new Uint8Array(buf));
}

function ebmlStr(idBytes: number[], text: string): Uint8Array {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    out[i] = text.charCodeAt(i) & 0x7f;
  }
  return ebmlEl(idBytes, out);
}

function buildOpusHead(channels: number, sampleRate: number): Uint8Array {
  const head = new Uint8Array(19);
  // Magic "OpusHead"
  const magic = [0x4f, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64];
  head.set(magic, 0);
  head[8] = 1; // Version
  head[9] = Math.max(1, Math.min(2, channels));
  // Pre-skip (uint16 LE) = 312 samples (~6.5ms @ 48kHz)
  const view = new DataView(head.buffer);
  view.setUint16(10, 312, true);
  view.setUint32(12, Math.max(8000, Math.round(sampleRate)), true);
  view.setInt16(16, 0, true); // Output gain
  head[18] = 0; // Channel mapping family 0
  return head;
}

function buildSimpleBlock(
  trackNumber: 1 | 2,
  relativeTimeMs: number,
  isKeyFrame: boolean,
  data: Uint8Array
): Uint8Array {
  const rel = Math.max(-32768, Math.min(32767, Math.round(relativeTimeMs)));
  const header = new Uint8Array(4);
  header[0] = 0x80 | trackNumber; // 1-byte VINT track number
  header[1] = (rel >> 8) & 0xff;
  header[2] = rel & 0xff;
  header[3] = isKeyFrame ? 0x80 : 0x00;
  return ebmlEl([0xa3], concatBytes([header, data]));
}

function buildWebmFileBytes(params: {
  width: number;
  height: number;
  fps: number;
  durationMs: number;
  videoCodecId: 'V_VP9' | 'V_VP8';
  audioConfig?: {
    sampleRate: number;
    channels: number;
    codecPrivate: Uint8Array;
  } | null;
  packets: EncodedPacketItem[];
}): Uint8Array {
  const { width, height, fps, durationMs, videoCodecId, audioConfig, packets } = params;

  // EBML Header
  const ebmlHeader = ebmlMaster([0x1a, 0x45, 0xdf, 0xa3], [
    ebmlUint([0x42, 0x86], 1), // EBMLVersion
    ebmlUint([0x42, 0xf7], 1), // EBMLReadVersion
    ebmlUint([0x42, 0xf2], 4), // EBMLMaxIDLength
    ebmlUint([0x42, 0xf3], 8), // EBMLMaxSizeLength
    ebmlStr([0x42, 0x82], 'webm'), // DocType
    ebmlUint([0x42, 0x87], 4), // DocTypeVersion
    ebmlUint([0x42, 0x85], 2), // DocTypeReadVersion
  ]);

  // Segment Info
  const infoEl = ebmlMaster([0x15, 0x49, 0xa9, 0x66], [
    ebmlUint([0x2a, 0xd7, 0xb1], 1_000_000), // TimecodeScale = 1ms
    ebmlStr([0x4d, 0x80], 'LayarExport'), // MuxingApp
    ebmlStr([0x57, 0x41], 'LayarExport'), // WritingApp
    ebmlFloat64([0x44, 0x89], Math.max(1, durationMs)), // Exact Duration (ms)
  ]);

  // Video Track Entry (#1)
  const defaultFrameDurationNs = Math.max(1, Math.round(1_000_000_000 / Math.max(1, fps)));
  const videoTrackEntry = ebmlMaster([0xae], [
    ebmlUint([0xd7], 1), // TrackNumber
    ebmlUint([0x73, 0xc5], 1), // TrackUID
    ebmlUint([0x83], 1), // TrackType: 1 = video
    ebmlUint([0x9c], 0), // FlagLacing = 0
    ebmlStr([0x86], videoCodecId), // CodecID
    ebmlUint([0x23, 0xe3, 0x83], defaultFrameDurationNs), // DefaultDuration
    ebmlMaster([0xe0], [
      ebmlUint([0xb0], width), // PixelWidth
      ebmlUint([0xba], height), // PixelHeight
    ]),
  ]);

  const trackEntries: Uint8Array[] = [videoTrackEntry];

  // Optional Opus Audio Track Entry (#2)
  if (audioConfig) {
    const audioTrackEntry = ebmlMaster([0xae], [
      ebmlUint([0xd7], 2), // TrackNumber
      ebmlUint([0x73, 0xc5], 2), // TrackUID
      ebmlUint([0x83], 2), // TrackType: 2 = audio
      ebmlUint([0x9c], 0), // FlagLacing = 0
      ebmlStr([0x86], 'A_OPUS'), // CodecID
      ebmlEl([0x63, 0xa2], audioConfig.codecPrivate), // CodecPrivate (OpusHead)
      ebmlUint([0x56, 0xaa], 6_500_000), // CodecDelay (6.5ms in ns)
      ebmlUint([0x56, 0xbb], 80_000_000), // SeekPreRoll (80ms in ns)
      ebmlMaster([0xe1], [
        ebmlFloat64([0xb5], audioConfig.sampleRate), // SamplingFrequency
        ebmlUint([0x9f], audioConfig.channels), // Channels
      ]),
    ]);
    trackEntries.push(audioTrackEntry);
  }

  const tracksEl = ebmlMaster([0x16, 0x54, 0xae, 0x6b], trackEntries);

  // Sort packets chronologically (video before audio on identical timestamps)
  const sortedPackets = [...packets].sort((a, b) => {
    if (a.timestampMs !== b.timestampMs) return a.timestampMs - b.timestampMs;
    return a.trackNumber - b.trackNumber;
  });

  // Group packets into Clusters (split on video keyframes or every 20s to avoid int16 overflow)
  const clusterElements: Uint8Array[] = [];
  const cuePoints: Array<{ timeMs: number; clusterOffset: number }> = [];

  let currentOffset = infoEl.byteLength + tracksEl.byteLength;
  let clusterTimeMs = 0;
  let clusterBlocks: Uint8Array[] = [];

  const flushCluster = () => {
    if (clusterBlocks.length === 0) return;
    const clusterEl = ebmlMaster([0x1f, 0x43, 0xb6, 0x75], [
      ebmlUint([0xe7], clusterTimeMs), // Cluster Timecode
      ...clusterBlocks,
    ]);
    cuePoints.push({
      timeMs: clusterTimeMs,
      clusterOffset: currentOffset,
    });
    currentOffset += clusterEl.byteLength;
    clusterElements.push(clusterEl);
    clusterBlocks = [];
  };

  for (let i = 0; i < sortedPackets.length; i++) {
    const pkt = sortedPackets[i];
    const pktTimeMs = Math.max(0, Math.round(pkt.timestampMs));
    const shouldSplit =
      clusterBlocks.length > 0 &&
      ((pkt.trackNumber === 1 && pkt.isKeyFrame && pktTimeMs > clusterTimeMs) ||
        pktTimeMs - clusterTimeMs >= 20_000);

    if (shouldSplit) {
      flushCluster();
    }
    if (clusterBlocks.length === 0) {
      clusterTimeMs = pktTimeMs;
    }

    clusterBlocks.push(
      buildSimpleBlock(
        pkt.trackNumber,
        pktTimeMs - clusterTimeMs,
        pkt.isKeyFrame,
        pkt.data
      )
    );
  }
  flushCluster();

  // Build Cues index for fast seeking & accurate duration detection
  const cuePointEls = cuePoints.map((cp) =>
    ebmlMaster([0xbb], [
      ebmlUint([0xb3], cp.timeMs), // CueTime
      ebmlMaster([0xb7], [
        ebmlUint([0xf7], 1), // CueTrack (video #1)
        ebmlUint([0xf1], cp.clusterOffset), // CueClusterPosition
      ]),
    ])
  );
  const cuesEl = ebmlMaster([0x1c, 0x53, 0xbb, 0x6b], cuePointEls);

  const segmentEl = ebmlMaster([0x18, 0x53, 0x80, 0x67], [
    infoEl,
    tracksEl,
    ...clusterElements,
    cuesEl,
  ]);

  return concatBytes([ebmlHeader, segmentEl]);
}

// ---------- WebCodecs Probing & Audio Encoding for WebM ----------

export async function probeAllWebCodecsWebmVideoConfigs(
  rawWidth: number,
  rawHeight: number,
  fps: number,
  bitrate: number = 6_000_000
): Promise<WebCodecsWebmVideoConfig[]> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return [];
  }

  const { width, height } = getEvenExportDimensions(rawWidth, rawHeight);
  const candidates: Array<{
    codecString: string;
    matroskaCodecId: 'V_VP9' | 'V_VP8';
    label: string;
  }> = [
    { codecString: 'vp09.00.10.08', matroskaCodecId: 'V_VP9', label: 'VP9' },
    { codecString: 'vp8', matroskaCodecId: 'V_VP8', label: 'VP8' },
  ];

  const accelModes: HardwareAcceleration[] = ['no-preference', 'prefer-software'];
  const supported: WebCodecsWebmVideoConfig[] = [];

  for (const accel of accelModes) {
    for (const cand of candidates) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec: cand.codecString,
          width,
          height,
          bitrate,
          framerate: fps,
          hardwareAcceleration: accel,
        });
        if (res.supported) {
          supported.push({
            codecString: cand.codecString,
            matroskaCodecId: cand.matroskaCodecId,
            label: accel === 'prefer-software' ? `${cand.label} [SW]` : cand.label,
            width,
            height,
            hardwareAcceleration: accel,
          });
        }
      } catch {
        // Ignore unsupported config
      }
    }
  }

  return supported;
}

async function resampleToOpusRate(
  srcBuffer: AudioBuffer,
  targetSampleRate: number,
  targetChannels: number,
  maxDurationSec: number
): Promise<AudioBuffer> {
  const safeMaxSamples = Math.max(
    1,
    Math.min(
      Math.round(maxDurationSec * targetSampleRate),
      Math.ceil(srcBuffer.duration * targetSampleRate)
    )
  );
  if (
    srcBuffer.sampleRate === targetSampleRate &&
    srcBuffer.numberOfChannels >= targetChannels &&
    srcBuffer.length <= safeMaxSamples
  ) {
    return srcBuffer;
  }

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) return srcBuffer;

  const offlineCtx = new OfflineCtx(targetChannels, safeMaxSamples, targetSampleRate);
  const srcNode = offlineCtx.createBufferSource();
  srcNode.buffer = srcBuffer;
  srcNode.connect(offlineCtx.destination);
  srcNode.start(0);
  return await offlineCtx.startRendering();
}

async function preEncodeOpusForWebm(
  srcBuffer: AudioBuffer,
  maxDurationSec: number,
  isAborted: () => boolean
): Promise<{
  sampleRate: number;
  channels: number;
  codecPrivate: Uint8Array;
  packets: EncodedPacketItem[];
} | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }

  const targetSr = 48_000;
  const preferredCh = Math.min(2, Math.max(1, srcBuffer.numberOfChannels));
  const channelCandidates = Array.from(new Set([preferredCh, 2, 1]));

  for (const channels of channelCandidates) {
    if (isAborted()) return null;
    try {
      const sup = await AudioEncoder.isConfigSupported({
        codec: 'opus',
        sampleRate: targetSr,
        numberOfChannels: channels,
        bitrate: 128_000,
      });
      if (!sup.supported) continue;
    } catch {
      continue;
    }

    const audioBuffer = await resampleToOpusRate(
      srcBuffer,
      targetSr,
      channels,
      maxDurationSec
    );
    const maxAudioMs = Math.round(maxDurationSec * 1000);

    for (const sampleFormat of ['f32-planar', 'f32'] as const) {
      if (isAborted()) return null;
      const packets: EncodedPacketItem[] = [];
      let codecPrivate: Uint8Array | null = null;
      let encodeErr: Error | null = null;

      const encoder = new AudioEncoder({
        output: (chunk, meta) => {
          const tsMs = Math.round(chunk.timestamp / 1000);
          if (tsMs > maxAudioMs) return;
          if (!codecPrivate && meta?.decoderConfig?.description) {
            const desc = meta.decoderConfig.description;
            if (desc instanceof ArrayBuffer) {
              codecPrivate = new Uint8Array(desc.slice(0));
            } else if (ArrayBuffer.isView(desc)) {
              codecPrivate = new Uint8Array(
                desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength)
              );
            }
          }
          const copy = new Uint8Array(chunk.byteLength);
          chunk.copyTo(copy);
          packets.push({
            trackNumber: 2,
            timestampMs: tsMs,
            isKeyFrame: true,
            data: copy,
          });
        },
        error: (err) => {
          encodeErr = err instanceof Error ? err : new Error(String(err));
        },
      });

      try {
        encoder.configure({
          codec: 'opus',
          sampleRate: targetSr,
          numberOfChannels: channels,
          bitrate: 128_000,
        });

        const left = audioBuffer.getChannelData(0);
        const right =
          channels > 1 && audioBuffer.numberOfChannels > 1
            ? audioBuffer.getChannelData(1)
            : left;
        const totalSamples = Math.min(
          audioBuffer.length,
          Math.round(maxDurationSec * targetSr)
        );
        const chunkFrames = 960; // 20ms Opus frame at 48kHz

        for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
          if (isAborted() || encodeErr) break;
          const frames = Math.min(chunkFrames, totalSamples - offset);
          const dataBuf = new Float32Array(frames * channels);

          if (channels === 1) {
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

          const timestampUs = Math.round((offset / targetSr) * 1_000_000);
          const audioData = new AudioData({
            format: sampleFormat,
            sampleRate: targetSr,
            numberOfChannels: channels,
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

      if (!encodeErr && packets.length > 0) {
        return {
          sampleRate: targetSr,
          channels,
          codecPrivate: codecPrivate || buildOpusHead(channels, targetSr),
          packets,
        };
      }
    }
  }

  return null;
}

// ---------- Public Fixed-FPS Frame-by-Frame WebM Exporter ----------

export interface ExportCanvasToWebmWebCodecsOptions {
  canvas: HTMLCanvasElement;
  totalDurationSec: number;
  fps: 24 | 30 | number;
  bitrate?: number;
  prepareFrameAt?: (timeSec: number, forceSeek: boolean) => Promise<void>;
  renderFrameAt: (timeSec: number, forceVideoSeek: boolean) => void;
  speedMultiplier?: number;
  audioBuffer?: AudioBuffer | null;
  onProgress: (percent: number) => void;
  onFrameProgress?: (currentFrame: number, totalFrames: number, percent: number) => void;
  onCodecSelected?: (label: string) => void;
  isAborted: () => boolean;
}

/**
 * Exports an HTMLCanvasElement + optional offline AudioBuffer into a true, exact-duration
 * `.webm` (VP9/VP8 + Opus) file using WebCodecs frame-by-frame encoding with fixed FPS
 * and zero wall-clock drift or trailing black frames.
 */
export async function exportCanvasToWebmWebCodecs(
  opts: ExportCanvasToWebmWebCodecsOptions
): Promise<ExportWebmProgressResult | null> {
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
  const videoConfigs = await probeAllWebCodecsWebmVideoConfigs(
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
  const exactOutputDurationMs = Math.max(1, Math.round((totalFrames * 1000) / clampedFps));
  const exactOutputDurationSec = exactOutputDurationMs / 1000;

  let encodedAudio: Awaited<ReturnType<typeof preEncodeOpusForWebm>> = null;
  if (audioBuffer && audioBuffer.length > 0) {
    encodedAudio = await preEncodeOpusForWebm(
      audioBuffer,
      exactOutputDurationSec,
      isAborted
    );
  }

  let lastAttemptError: Error | null = null;

  for (let cfgIdx = 0; cfgIdx < videoConfigs.length; cfgIdx++) {
    if (isAborted()) {
      throw new DOMException('Eksport dibatalkan', 'AbortError');
    }

    const videoConfig = videoConfigs[cfgIdx];
    const codecLabel = encodedAudio
      ? `WebM (${videoConfig.label} + Opus)`
      : `WebM (${videoConfig.label})`;
    onCodecSelected?.(codecLabel);

    const encodeSourceCanvas = document.createElement('canvas');
    encodeSourceCanvas.width = videoConfig.width;
    encodeSourceCanvas.height = videoConfig.height;
    const encodeScratchCtx = encodeSourceCanvas.getContext('2d', { alpha: false });

    const videoPackets: EncodedPacketItem[] = [];
    let videoEncodeErr: Error | null = null;

    const videoEncoder = new VideoEncoder({
      output: (chunk) => {
        const copy = new Uint8Array(chunk.byteLength);
        chunk.copyTo(copy);
        const tsMs = Math.min(
          exactOutputDurationMs,
          Math.max(0, Math.round(chunk.timestamp / 1000))
        );
        videoPackets.push({
          trackNumber: 1,
          timestampMs: tsMs,
          isKeyFrame: chunk.type === 'key',
          data: copy,
        });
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

    try {
      for (let i = 0; i < totalFrames; i++) {
        if (isAborted() || videoEncodeErr) break;

        // Exact timeline timestamp for frame i (strictly within [0, safeTotalDur])
        const timeSec =
          totalFrames <= 1
            ? 0
            : Math.min(safeTotalDur, (i / totalFrames) * safeTotalDur);

        if (prepareFrameAt) {
          await prepareFrameAt(timeSec, i === 0);
          if (isAborted() || videoEncodeErr) break;
        }

        renderFrameAt(timeSec, i === 0 && !prepareFrameAt);

        if (encodeScratchCtx) {
          encodeScratchCtx.fillStyle = '#000000';
          encodeScratchCtx.fillRect(0, 0, videoConfig.width, videoConfig.height);
          encodeScratchCtx.drawImage(canvas, 0, 0, videoConfig.width, videoConfig.height);
        }

        const timestampUs = Math.round((i * 1_000_000) / clampedFps);
        const frame = new VideoFrame(encodeSourceCanvas, {
          timestamp: timestampUs,
          duration: frameDurationUs,
        });
        try {
          videoEncoder.encode(frame, { keyFrame: i % keyFrameEvery === 0 });
        } finally {
          frame.close();
        }

        const pct = Math.min(92, Math.max(1, Math.round(((i + 1) / totalFrames) * 90)));
        onProgress(pct);
        onFrameProgress?.(i + 1, totalFrames, pct);

        // Apply backpressure so mobile memory never overflows
        while (videoEncoder.encodeQueueSize >= 6 && !isAborted() && !videoEncodeErr) {
          await new Promise((r) => setTimeout(r, 8));
        }
        // Yield briefly to keep progress bar & cancel button responsive
        await new Promise((r) => setTimeout(r, 0));
      }

      if (videoEncodeErr) {
        throw videoEncodeErr;
      }
      if (isAborted()) {
        throw new DOMException('Eksport dibatalkan', 'AbortError');
      }

      onProgress(95);
      await videoEncoder.flush();

      if (videoEncodeErr) {
        throw videoEncodeErr;
      }
      if (videoPackets.length === 0) {
        throw new Error('Tiada bingkai WebM terhasil.');
      }

      const allPackets: EncodedPacketItem[] = encodedAudio
        ? [...videoPackets, ...encodedAudio.packets]
        : videoPackets;

      onProgress(98);
      const webmBytes = buildWebmFileBytes({
        width: videoConfig.width,
        height: videoConfig.height,
        fps: clampedFps,
        durationMs: exactOutputDurationMs,
        videoCodecId: videoConfig.matroskaCodecId,
        audioConfig: encodedAudio
          ? {
              sampleRate: encodedAudio.sampleRate,
              channels: encodedAudio.channels,
              codecPrivate: encodedAudio.codecPrivate,
            }
          : null,
        packets: allPackets,
      });

      const blobBytes = new Uint8Array(webmBytes.byteLength);
      blobBytes.set(webmBytes);
      const blob = new Blob([blobBytes.buffer], { type: 'video/webm' });
      if (blob.size === 0) {
        throw new Error('Fail WebM 0-bait terhasil.');
      }

      onProgress(100);
      return {
        blob,
        mimeType: 'video/webm',
        codecLabel,
        durationSec: exactOutputDurationSec,
        totalFrames,
      };
    } catch (err) {
      if (isAborted() || (err instanceof DOMException && err.name === 'AbortError')) {
        throw err;
      }
      lastAttemptError = err instanceof Error ? err : new Error(String(err));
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
