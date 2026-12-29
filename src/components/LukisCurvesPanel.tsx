import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import {
  LukisCurveChannel,
  LukisCurvePoint,
  LukisCurvesConfig,
} from '../types/pejabat';
import {
  buildChannelLut,
  CanvasHistogramData,
  cloneCurvePoints,
  computeAutoCurvePoints,
  CURVE_PRESETS,
  DEFAULT_CURVE_POINTS,
  detectCurvePresetId,
  isIdentityCurvePoints,
  LukisCurvePresetId,
  normalizeCurvesConfig,
} from '../utils/curvesEngine';

export interface LukisCurvesPanelProps {
  curves: LukisCurvesConfig | null | undefined;
  histogram: CanvasHistogramData;
  onChangeCurves: (
    nextCurves: LukisCurvesConfig | null,
    isDragging?: boolean
  ) => void;
}

const CHANNEL_OPTIONS: Array<{
  id: LukisCurveChannel;
  label: string;
  stroke: string;
  glow: string;
  dotColor: string;
  histFill: string;
}> = [
  {
    id: 'rgb',
    label: 'RGB',
    stroke: '#F5E8FF',
    glow: '#A855F7',
    dotColor: '#A855F7',
    histFill: 'rgba(226, 232, 240, 0.34)',
  },
  {
    id: 'red',
    label: 'Merah',
    stroke: '#F87171',
    glow: '#DC2626',
    dotColor: '#DC2626',
    histFill: 'rgba(248, 113, 113, 0.30)',
  },
  {
    id: 'green',
    label: 'Hijau',
    stroke: '#4ADE80',
    glow: '#16A34A',
    dotColor: '#16A34A',
    histFill: 'rgba(74, 222, 128, 0.28)',
  },
  {
    id: 'blue',
    label: 'Biru',
    stroke: '#60A5FA',
    glow: '#2563EB',
    dotColor: '#2563EB',
    histFill: 'rgba(96, 165, 250, 0.32)',
  },
];

export const LukisCurvesPanel: React.FC<LukisCurvesPanelProps> = ({
  curves,
  histogram,
  onChangeCurves,
}) => {
  const [activeChannel, setActiveChannel] = useState<LukisCurveChannel>('rgb');
  const [selectedPointIdx, setSelectedPointIdx] = useState<number>(0);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const normalizedCurves = useMemo(
    () => normalizeCurvesConfig(curves),
    [curves]
  );

  const activePoints = normalizedCurves[activeChannel];
  const safeSelectedIdx = Math.max(
    0,
    Math.min(activePoints.length - 1, selectedPointIdx)
  );
  const selectedPoint = activePoints[safeSelectedIdx] || { x: 0, y: 0 };
  const isSelectedEndpoint =
    safeSelectedIdx === 0 || safeSelectedIdx === activePoints.length - 1;

  const channelMeta =
    CHANNEL_OPTIONS.find((c) => c.id === activeChannel) || CHANNEL_OPTIONS[0];

  const activePresetId = useMemo<LukisCurvePresetId>(
    () => detectCurvePresetId(activePoints),
    [activePoints]
  );

  // Keep selected index valid when switching channels or presets
  useEffect(() => {
    setSelectedPointIdx((prev) =>
      Math.max(0, Math.min(activePoints.length - 1, prev))
    );
  }, [activeChannel, activePoints.length]);

  // Ref for drag listeners so rapid pointermove always reads latest bounds cleanly
  const dragStateRef = useRef<{
    dragging: boolean;
    pointIndex: number;
    points: LukisCurvePoint[];
  }>({
    dragging: false,
    pointIndex: -1,
    points: activePoints,
  });

  const emitChannelPoints = (
    nextChannelPts: LukisCurvePoint[],
    isDragging = false,
    targetChannel: LukisCurveChannel = activeChannel
  ) => {
    const clamped = cloneCurvePoints(nextChannelPts);
    const nextConfig: Required<LukisCurvesConfig> = {
      rgb: normalizedCurves.rgb,
      red: normalizedCurves.red,
      green: normalizedCurves.green,
      blue: normalizedCurves.blue,
      [targetChannel]: clamped,
    };
    const anyModified =
      !isIdentityCurvePoints(nextConfig.rgb) ||
      !isIdentityCurvePoints(nextConfig.red) ||
      !isIdentityCurvePoints(nextConfig.green) ||
      !isIdentityCurvePoints(nextConfig.blue);

    onChangeCurves(anyModified ? nextConfig : null, isDragging);
  };

  // Convert 256-entry LUT into smooth SVG path across 0..255
  const buildCurveSvgPath = (pts: LukisCurvePoint[]): string => {
    const lut = buildChannelLut(pts);
    let d = `M 0 ${(255 - lut[0]).toFixed(1)}`;
    for (let x = 1; x <= 255; x += 2) {
      d += ` L ${x} ${(255 - lut[x]).toFixed(1)}`;
    }
    d += ` L 255 ${(255 - lut[255]).toFixed(1)}`;
    return d;
  };

  const activeCurvePath = useMemo(
    () => buildCurveSvgPath(activePoints),
    [activePoints]
  );

  // Faint ghost paths for other channels that have edits
  const ghostCurvePaths = useMemo(() => {
    return CHANNEL_OPTIONS.filter((ch) => ch.id !== activeChannel)
      .map((ch) => {
        const pts = normalizedCurves[ch.id];
        if (isIdentityCurvePoints(pts)) return null;
        return {
          id: ch.id,
          stroke: ch.stroke,
          d: buildCurveSvgPath(pts),
        };
      })
      .filter(
        (item): item is { id: LukisCurveChannel; stroke: string; d: string } =>
          item !== null
      );
  }, [normalizedCurves, activeChannel]);

  // Real-time grayscale background histogram SVG path
  const histogramPath = useMemo(() => {
    const bins = histogram.luma;
    if (!bins || histogram.totalSamples <= 0) return '';
    // Use 97th percentile non-zero bin cap so background highlights don't squash tonal shape
    const nonZero = bins.filter((v) => v > 0).sort((a, b) => a - b);
    if (nonZero.length === 0) return '';
    const p97 = nonZero[Math.min(nonZero.length - 1, Math.floor(nonZero.length * 0.97))];
    const maxRef = Math.max(1, p97 * 1.15);

    let d = 'M 0 255';
    for (let x = 0; x < 256; x++) {
      const ratio = Math.min(1, bins[x] / maxRef);
      const h = Math.pow(ratio, 0.85) * 238;
      const svgY = 255 - h;
      d += ` L ${x} ${svgY.toFixed(1)}`;
    }
    d += ' L 255 255 Z';
    return d;
  }, [histogram]);

  const getGraphCoordsFromClient = (
    clientX: number,
    clientY: number
  ): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 128, y: 128 };
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / Math.max(1, rect.width)) * 255;
    const relY = ((clientY - rect.top) / Math.max(1, rect.height)) * 255;
    return {
      x: Math.max(0, Math.min(255, Math.round(relX))),
      y: Math.max(0, Math.min(255, Math.round(255 - relY))),
    };
  };

  const getZoneNameForX = (x: number): string => {
    if (x < 85) return 'Shadows (Bayang)';
    if (x > 170) return 'Highlights (Sorotan)';
    return 'Midtones (Tona Tengah)';
  };

  const beginDragPoint = (
    pointIndex: number,
    initialPoints: LukisCurvePoint[],
    pointerId?: number
  ) => {
    dragStateRef.current = {
      dragging: true,
      pointIndex,
      points: initialPoints.map((p) => ({ ...p })),
    };
    setSelectedPointIdx(pointIndex);

    const handleMove = (ev: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st.dragging || st.pointIndex < 0) return;
      const coords = getGraphCoordsFromClient(ev.clientX, ev.clientY);
      const idx = st.pointIndex;
      const working = st.points.map((p) => ({ ...p }));
      const isFirst = idx === 0;
      const isLast = idx === working.length - 1;

      if (isFirst) {
        working[idx] = { x: 0, y: coords.y };
      } else if (isLast) {
        working[idx] = { x: 255, y: coords.y };
      } else {
        const minX = working[idx - 1].x + 2;
        const maxX = working[idx + 1].x - 2;
        working[idx] = {
          x: Math.max(minX, Math.min(maxX, coords.x)),
          y: coords.y,
        };
      }

      st.points = working;
      setHoveredZone(getZoneNameForX(working[idx].x));
      emitChannelPoints(working, true);
    };

    const handleUp = () => {
      const st = dragStateRef.current;
      if (st.dragging) {
        st.dragging = false;
        emitChannelPoints(st.points, false);
      }
      setHoveredZone(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      if (pointerId !== undefined && svgRef.current?.hasPointerCapture(pointerId)) {
        try {
          svgRef.current.releasePointerCapture(pointerId);
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleGraphPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button === 2) return; // Right-click is handled for deleting points
    e.preventDefault();
    e.stopPropagation();

    const coords = getGraphCoordsFromClient(e.clientX, e.clientY);

    // Check if user clicked close to an existing control point (generous ~12px hit radius)
    let hitIdx = -1;
    let bestDist = 14;
    activePoints.forEach((pt, idx) => {
      const dist = Math.hypot(pt.x - coords.x, pt.y - coords.y);
      if (dist <= bestDist) {
        bestDist = dist;
        hitIdx = idx;
      }
    });

    if (hitIdx >= 0) {
      beginDragPoint(hitIdx, activePoints, e.pointerId);
      return;
    }

    // Add new interior control point along curve (cannot collide with 0 or 255 endpoints)
    const clampedX = Math.max(2, Math.min(253, coords.x));
    const nearExisting = activePoints.findIndex(
      (pt) => Math.abs(pt.x - clampedX) <= 3
    );
    if (nearExisting >= 0) {
      beginDragPoint(nearExisting, activePoints, e.pointerId);
      return;
    }

    // Snap new Y to pointer Y if user clicked directly on graph, or LUT if near curve
    const newPoint: LukisCurvePoint = { x: clampedX, y: coords.y };
    const nextPts = [...activePoints, newPoint].sort((a, b) => a.x - b.x);
    const insertedIdx = nextPts.findIndex(
      (p) => p.x === newPoint.x && p.y === newPoint.y
    );

    emitChannelPoints(nextPts, true);
    beginDragPoint(Math.max(0, insertedIdx), nextPts, e.pointerId);
  };

  const deleteControlPointAt = (idx: number) => {
    if (idx <= 0 || idx >= activePoints.length - 1) return;
    const nextPts = activePoints.filter((_, i) => i !== idx);
    setSelectedPointIdx(Math.max(0, idx - 1));
    emitChannelPoints(nextPts, false);
  };

  const handlePresetChange = (presetId: string) => {
    const preset = CURVE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextPts = cloneCurvePoints(preset.points);
    setSelectedPointIdx(Math.min(1, nextPts.length - 1));
    emitChannelPoints(nextPts, false);
  };

  const handleResetCurves = () => {
    if (isIdentityCurvePoints(activePoints)) {
      // If active channel is already linear, reset all channels cleanly
      setSelectedPointIdx(0);
      onChangeCurves(null, false);
    } else {
      // Restore active channel to diagonal linear line
      setSelectedPointIdx(0);
      emitChannelPoints(
        DEFAULT_CURVE_POINTS.map((p) => ({ ...p })),
        false
      );
    }
  };

  const handleAutoCurve = () => {
    const autoPts = computeAutoCurvePoints(histogram, activeChannel);
    setSelectedPointIdx(Math.min(1, autoPts.length - 1));
    emitChannelPoints(autoPts, false);
  };

  const handleSelectedCoordChange = (axis: 'x' | 'y', rawVal: string) => {
    const parsed = Number(rawVal);
    if (Number.isNaN(parsed)) return;
    const val = Math.max(0, Math.min(255, Math.round(parsed)));
    const nextPts = activePoints.map((p) => ({ ...p }));
    const idx = safeSelectedIdx;
    if (axis === 'x') {
      if (idx === 0 || idx === nextPts.length - 1) return; // Lock endpoints horizontally
      const minX = nextPts[idx - 1].x + 2;
      const maxX = nextPts[idx + 1].x - 2;
      nextPts[idx].x = Math.max(minX, Math.min(maxX, val));
    } else {
      nextPts[idx].y = val;
    }
    emitChannelPoints(nextPts, false);
  };

  const handleGraphKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    const idx = safeSelectedIdx;
    const step = e.shiftKey ? 10 : 1;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (!isSelectedEndpoint) {
        e.preventDefault();
        deleteControlPointAt(idx);
      }
      return;
    }
    if (
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight'
    ) {
      e.preventDefault();
      const nextPts = activePoints.map((p) => ({ ...p }));
      const pt = nextPts[idx];
      if (!pt) return;
      if (e.key === 'ArrowUp') pt.y = Math.min(255, pt.y + step);
      if (e.key === 'ArrowDown') pt.y = Math.max(0, pt.y - step);
      if (e.key === 'ArrowLeft' && !isSelectedEndpoint) {
        pt.x = Math.max(nextPts[idx - 1].x + 2, pt.x - step);
      }
      if (e.key === 'ArrowRight' && !isSelectedEndpoint) {
        pt.x = Math.min(nextPts[idx + 1].x - 2, pt.x + step);
      }
      emitChannelPoints(nextPts, false);
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Row 1: Preset Dropdown + Auto + Reset */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <label
            htmlFor="lukis-curves-preset"
            className="text-[11px] font-bold text-[#581C87] shrink-0"
          >
            Preset:
          </label>
          <select
            id="lukis-curves-preset"
            value={activePresetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="min-w-0 flex-1 h-[28px] px-2 bg-[#FDF4FF] border border-fuchsia-200 rounded-xl text-[11px] font-bold text-[#040D54] focus:outline-none focus:border-[#9333EA]"
          >
            {CURVE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            {activePresetId === 'custom' && (
              <option value="custom" disabled>
                Tersuai (Custom)
              </option>
            )}
          </select>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleAutoCurve}
            title="Laraskan lengkung secara automatik berdasarkan histogram layer aktif"
            className="min-h-[28px] px-2.5 py-0.5 bg-gradient-to-r from-[#581C87] to-[#9333EA] hover:opacity-95 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition-opacity cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Auto</span>
          </button>

          <button
            type="button"
            onClick={handleResetCurves}
            title="Reset lengkung kembali ke garis lurus pepenjuru (Linear)"
            className="min-h-[28px] px-2.5 py-0.5 bg-[#FDF4FF] hover:bg-fuchsia-100 text-[#040D54] border border-fuchsia-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Row 2: Channel Dropdown + Tone Zone Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="lukis-curves-channel"
            className="text-[11px] font-bold text-[#581C87] shrink-0"
          >
            Saluran:
          </label>
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
            style={{ backgroundColor: channelMeta.dotColor }}
            aria-hidden="true"
          />
          <select
            id="lukis-curves-channel"
            value={activeChannel}
            onChange={(e) =>
              setActiveChannel(e.target.value as LukisCurveChannel)
            }
            className="h-[28px] px-2 bg-[#FDF4FF] border border-fuchsia-200 rounded-xl text-[11px] font-bold text-[#040D54] focus:outline-none focus:border-[#9333EA]"
          >
            {CHANNEL_OPTIONS.map((ch) => {
              const edited = !isIdentityCurvePoints(normalizedCurves[ch.id]);
              return (
                <option key={ch.id} value={ch.id}>
                  {ch.label}
                  {edited ? ' •' : ''}
                </option>
              );
            })}
          </select>
        </div>

        <span className="text-[10px] font-semibold text-[#9333EA] truncate">
          {hoveredZone || getZoneNameForX(selectedPoint.x)}
        </span>
      </div>

      {/* Row 3: Square 255 x 255 Interactive Curve Graph */}
      <div className="bg-[#FDF4FF]/80 border border-fuchsia-200 rounded-2xl p-2.5 flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-1.5 w-full justify-center">
          {/* Vertical Y-Axis Label (Output 0-255) */}
          <div className="flex flex-col items-center justify-between h-[255px] py-0.5 text-[9px] font-mono font-bold text-[#581C87]/75 select-none">
            <span>255</span>
            <span className="[writing-mode:vertical-rl] rotate-180 tracking-wider uppercase text-[9px]">
              Output
            </span>
            <span>0</span>
          </div>

          {/* 255 x 255 Interactive SVG Canvas */}
          <div className="relative w-[255px] h-[255px] max-w-full aspect-square rounded-xl overflow-hidden border border-[#581C87]/40 bg-[#150E24] shadow-inner shrink-0">
            <svg
              ref={svgRef}
              viewBox="0 0 255 255"
              tabIndex={0}
              aria-label="Graf Lengkung Warna dan Tona 255 kali 255"
              onPointerDown={handleGraphPointerDown}
              onKeyDown={handleGraphKeyDown}
              onContextMenu={(e) => e.preventDefault()}
              className="w-full h-full block cursor-crosshair touch-none focus:outline-none"
            >
              {/* Subtle Tone Zone Background Bands */}
              <rect
                x="0"
                y="0"
                width="85"
                height="255"
                fill="rgba(15, 23, 42, 0.25)"
              />
              <rect
                x="170"
                y="0"
                width="85"
                height="255"
                fill="rgba(255, 255, 255, 0.03)"
              />

              {/* Real-time Grayscale Histogram */}
              {histogramPath && (
                <path
                  d={histogramPath}
                  fill={channelMeta.histFill}
                  stroke="rgba(226, 232, 240, 0.25)"
                  strokeWidth="0.7"
                />
              )}

              {/* 4x4 Grid Lines */}
              {[63.75, 127.5, 191.25].map((pos) => (
                <React.Fragment key={pos}>
                  <line
                    x1={pos}
                    y1={0}
                    x2={pos}
                    y2={255}
                    stroke="rgba(192, 132, 252, 0.24)"
                    strokeWidth="0.8"
                    strokeDasharray={pos === 127.5 ? undefined : '2 2'}
                  />
                  <line
                    x1={0}
                    y1={pos}
                    x2={255}
                    y2={pos}
                    stroke="rgba(192, 132, 252, 0.24)"
                    strokeWidth="0.8"
                    strokeDasharray={pos === 127.5 ? undefined : '2 2'}
                  />
                </React.Fragment>
              ))}

              {/* Diagonal Linear Baseline Reference */}
              <line
                x1="0"
                y1="255"
                x2="255"
                y2="0"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* Faint Ghost Curves for other edited channels */}
              {ghostCurvePaths.map((g) => (
                <path
                  key={g.id}
                  d={g.d}
                  fill="none"
                  stroke={g.stroke}
                  strokeWidth="1.2"
                  strokeOpacity="0.35"
                />
              ))}

              {/* Active Channel Curve Glow & Crisp Stroke */}
              <path
                d={activeCurvePath}
                fill="none"
                stroke={channelMeta.glow}
                strokeWidth="4.2"
                strokeOpacity="0.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={activeCurvePath}
                fill="none"
                stroke={channelMeta.stroke}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Subtle Tone Zone Labels inside graph */}
              <text
                x="6"
                y="246"
                fill="rgba(226, 232, 240, 0.62)"
                fontSize="8.5"
                fontWeight="600"
                className="pointer-events-none select-none"
              >
                <title>Shadows (Bayang: 0–85)</title>
                Shadows
              </text>
              <text
                x="127.5"
                y="123"
                textAnchor="middle"
                fill="rgba(226, 232, 240, 0.50)"
                fontSize="8.5"
                fontWeight="600"
                className="pointer-events-none select-none"
              >
                <title>Midtones (Tona Tengah: 86–170)</title>
                Midtones
              </text>
              <text
                x="249"
                y="13"
                textAnchor="end"
                fill="rgba(226, 232, 240, 0.68)"
                fontSize="8.5"
                fontWeight="600"
                className="pointer-events-none select-none"
              >
                <title>Highlights (Sorotan: 171–255)</title>
                Highlights
              </text>

              {/* Control Points */}
              {activePoints.map((pt, idx) => {
                const cx = pt.x;
                const cy = 255 - pt.y;
                const isSelected = idx === safeSelectedIdx;
                const isEndpoint = idx === 0 || idx === activePoints.length - 1;
                return (
                  <g
                    key={`${idx}-${pt.x}`}
                    className="cursor-grab active:cursor-grabbing"
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteControlPointAt(idx);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteControlPointAt(idx);
                    }}
                    onPointerEnter={() => setHoveredZone(getZoneNameForX(pt.x))}
                    onPointerLeave={() => setHoveredZone(null)}
                  >
                    {/* Invisible generous touch target */}
                    <circle cx={cx} cy={cy} r={11} fill="transparent" />
                    {/* Outer ring for selected handle */}
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={7.5}
                        fill="none"
                        stroke={channelMeta.stroke}
                        strokeWidth="1.4"
                        strokeOpacity="0.85"
                      />
                    )}
                    {/* Visible point circle / square endpoint */}
                    {isEndpoint ? (
                      <rect
                        x={cx - 4}
                        y={cy - 4}
                        width={8}
                        height={8}
                        rx={1.5}
                        fill={isSelected ? channelMeta.stroke : '#150E24'}
                        stroke={channelMeta.stroke}
                        strokeWidth="1.8"
                      />
                    ) : (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={4.2}
                        fill={isSelected ? channelMeta.stroke : '#150E24'}
                        stroke={channelMeta.stroke}
                        strokeWidth="1.8"
                      />
                    )}
                    <title>
                      {`Titik #${idx + 1} — Input: ${pt.x}, Output: ${pt.y}${
                        isEndpoint
                          ? ' (Titik hujung)'
                          : ' (Dwi-klik / klik kanan untuk padam)'
                      }`}
                    </title>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Horizontal X-Axis Label (Input 0-255) */}
        <div className="flex items-center justify-between w-[255px] ml-4 text-[9px] font-mono font-bold text-[#581C87]/75 select-none">
          <span>0</span>
          <span className="uppercase tracking-wider">Input (0–255)</span>
          <span>255</span>
        </div>
      </div>

      {/* Row 4: Numerical Input / Output Readout (0-255) + Point Delete Button */}
      <div className="flex items-center justify-between gap-2 bg-[#FDF4FF] border border-fuchsia-200 rounded-xl px-2.5 py-1.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <label
              htmlFor="lukis-curve-input-val"
              className="text-[11px] font-bold text-[#581C87]"
            >
              Input:
            </label>
            <input
              id="lukis-curve-input-val"
              type="number"
              min={0}
              max={255}
              disabled={isSelectedEndpoint}
              value={selectedPoint.x}
              onChange={(e) => handleSelectedCoordChange('x', e.target.value)}
              className="w-12 h-[24px] px-1.5 bg-white border border-fuchsia-200 rounded-lg text-[11px] font-mono font-bold text-[#040D54] text-center disabled:opacity-60"
            />
          </div>
          <div className="flex items-center gap-1">
            <label
              htmlFor="lukis-curve-output-val"
              className="text-[11px] font-bold text-[#581C87]"
            >
              Output:
            </label>
            <input
              id="lukis-curve-output-val"
              type="number"
              min={0}
              max={255}
              value={selectedPoint.y}
              onChange={(e) => handleSelectedCoordChange('y', e.target.value)}
              className="w-12 h-[24px] px-1.5 bg-white border border-fuchsia-200 rounded-lg text-[11px] font-mono font-bold text-[#040D54] text-center"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={isSelectedEndpoint}
          onClick={() => deleteControlPointAt(safeSelectedIdx)}
          title={
            isSelectedEndpoint
              ? 'Titik hujung (0 dan 255) tidak boleh dipadam'
              : 'Padam titik kawalan yang dipilih'
          }
          className="h-[24px] px-2 bg-white hover:bg-rose-50 text-rose-600 border border-fuchsia-200 rounded-lg text-[11px] font-bold flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Padam</span>
        </button>
      </div>

      <p className="text-[10px] text-[#581C87]/75 text-center leading-tight">
        Klik pada lengkung untuk tambah titik • Seret untuk melaras • Dwi-klik
        atau klik kanan titik untuk padam
      </p>
    </div>
  );
};
