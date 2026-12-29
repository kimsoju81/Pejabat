import type { LukisCastShadowConfig, LukisLightConfig } from '../types/pejabat';

export const DEFAULT_CAST_SHADOW_CONFIG: LukisCastShadowConfig = {
  enabled: false,
  targetLayerKey: 'background',
  followLight: true,
  opacityPct: 55,
  blurPx: 12,
  lengthScale: 1.0,
  skewDeg: 0,
};

export interface EffectiveCastShadowParams {
  opacityPct: number;
  blurPx: number;
  lengthScale: number;
  skewDeg: number;
  autoLength: number;
  autoSkewDeg: number;
  directionLabel: string;
}

const clamp = (val: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, val));

/**
 * Computes effective cast shadow geometry from Lampu 1 coordinates when
 * `followLight` ("Ikut Arah Lampu") is active, or uses direct manual sliders otherwise.
 */
export function computeEffectiveCastShadowParams(
  lightCfg: LukisLightConfig,
  shadowCfg: LukisCastShadowConfig
): EffectiveCastShadowParams {
  const lr = clamp(Number.isFinite(lightCfg.leftRight) ? lightCfg.leftRight : 50, 0, 100);
  const lh = clamp(Number.isFinite(lightCfg.lowHigh) ? lightCfg.lowHigh : 50, 0, 100);

  // Opposite horizontal direction: light on left (17%) -> shadow leans right (+34°).
  const dxLight = (lr - 50) / 50; // -1 (left) .. +1 (right)
  const autoSkewDeg = Math.round(clamp(-dxLight * 52, -60, 60));

  // Height inverse: high light (93%) -> short tight shadow (0.39), low light (10%) -> long shadow (2.10).
  const autoLength = Number(clamp(0.25 + (1 - lh / 100) * 2.05, 0.2, 2.5).toFixed(2));

  const rawLength = clamp(
    Number.isFinite(shadowCfg.lengthScale) ? shadowCfg.lengthScale : 1.0,
    0.2,
    2.5
  );
  const rawSkew = clamp(
    Number.isFinite(shadowCfg.skewDeg) ? shadowCfg.skewDeg : 0,
    -60,
    60
  );
  const blurPx = clamp(
    Number.isFinite(shadowCfg.blurPx) ? shadowCfg.blurPx : 12,
    0,
    50
  );
  const opacityPct = clamp(
    Number.isFinite(shadowCfg.opacityPct) ? shadowCfg.opacityPct : 55,
    0,
    100
  );

  const lengthScale = shadowCfg.followLight
    ? Number(clamp(autoLength * rawLength, 0.2, 2.8).toFixed(2))
    : rawLength;
  const skewDeg = shadowCfg.followLight
    ? Math.round(clamp(autoSkewDeg + rawSkew, -72, 72))
    : Math.round(rawSkew);

  const horizText =
    skewDeg > 5 ? 'kanan' : skewDeg < -5 ? 'kiri' : 'tengah';
  const lenText =
    lengthScale < 0.65 ? 'pendek' : lengthScale > 1.5 ? 'panjang' : 'sederhana';

  return {
    opacityPct,
    blurPx,
    lengthScale,
    skewDeg,
    autoLength,
    autoSkewDeg,
    directionLabel: `Jatuh ke ${horizText} · ${lenText}`,
  };
}

export interface CastShadowRenderResult {
  canvas: HTMLCanvasElement | null;
  empty: boolean;
  isFullFrameOpaque: boolean;
}

/**
 * Generates an offscreen cast-shadow silhouette canvas from any transparent object layer
 * or Lorek selection mask using:
 * 1. `source-in` solid black silhouette conversion
 * 2. Bottom-center anchored affine transform (`setTransform` skewX + scaleY)
 * 3. `blur()` softness filter
 * 4. `destination-in` linear gradient fade mask toward the distant tip
 */
export function renderCastShadowOffscreen(
  sourceCanvas: HTMLCanvasElement,
  outW: number,
  outH: number,
  lightCfg: LukisLightConfig,
  shadowCfg: LukisCastShadowConfig
): CastShadowRenderResult {
  const w = Math.max(1, Math.round(outW));
  const h = Math.max(1, Math.round(outH));

  const srcCtx = sourceCanvas.getContext('2d');
  if (!srcCtx || sourceCanvas.width <= 0 || sourceCanvas.height <= 0) {
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }

  // Scan alpha channel on a fast capped sampling canvas to detect tight bounds & full-frame flat backgrounds
  const maxScan = 256;
  const scanScale = Math.min(1, maxScan / Math.max(sourceCanvas.width, sourceCanvas.height));
  const scanW = Math.max(1, Math.round(sourceCanvas.width * scanScale));
  const scanH = Math.max(1, Math.round(sourceCanvas.height * scanScale));
  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = scanW;
  scanCanvas.height = scanH;
  const scanCtx = scanCanvas.getContext('2d');
  if (!scanCtx) {
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }
  scanCtx.clearRect(0, 0, scanW, scanH);
  scanCtx.drawImage(sourceCanvas, 0, 0, scanW, scanH);

  let minX = scanW;
  let minY = scanH;
  let maxX = -1;
  let maxY = -1;
  let opaqueCount = 0;

  try {
    const data = scanCtx.getImageData(0, 0, scanW, scanH).data;
    for (let y = 0; y < scanH; y++) {
      const rowOffset = y * scanW * 4;
      for (let x = 0; x < scanW; x++) {
        if (data[rowOffset + x * 4 + 3] > 14) {
          opaqueCount += 1;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  } catch {
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  } finally {
    scanCanvas.width = 0;
    scanCanvas.height = 0;
  }

  if (opaqueCount === 0 || maxX < minX || maxY < minY) {
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }

  const coverageRatio = opaqueCount / (scanW * scanH);
  if (coverageRatio > 0.96) {
    // Full-frame flat opaque layer (likely Background without Lorek cutout)
    return { canvas: null, empty: false, isFullFrameOpaque: true };
  }

  const invScaleX = w / scanW;
  const invScaleY = h / scanH;
  const boxMinX = minX * invScaleX;
  const boxMaxX = (maxX + 1) * invScaleX;
  const boxMinY = minY * invScaleY;
  const boxMaxY = (maxY + 1) * invScaleY;
  const anchorX = (boxMinX + boxMaxX) * 0.5;
  const anchorY = boxMaxY;
  const objH = Math.max(1, boxMaxY - boxMinY);

  const eff = computeEffectiveCastShadowParams(lightCfg, shadowCfg);
  if (eff.opacityPct <= 0.2) {
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }

  // 1. Copy object offscreen and convert all non-transparent pixels to solid black via source-in
  const silCanvas = document.createElement('canvas');
  silCanvas.width = w;
  silCanvas.height = h;
  const silCtx = silCanvas.getContext('2d');
  if (!silCtx) {
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }
  silCtx.clearRect(0, 0, w, h);
  silCtx.drawImage(sourceCanvas, 0, 0, w, h);
  silCtx.globalCompositeOperation = 'source-in';
  silCtx.fillStyle = '#000000';
  silCtx.fillRect(0, 0, w, h);
  silCtx.globalCompositeOperation = 'source-over';

  // 2. Transform silhouette anchored at bottom-center (anchorX, anchorY) onto floor plane
  const transCanvas = document.createElement('canvas');
  transCanvas.width = w;
  transCanvas.height = h;
  const transCtx = transCanvas.getContext('2d');
  if (!transCtx) {
    silCanvas.width = 0;
    silCanvas.height = 0;
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }

  // Negative scaleY flips the silhouette downward onto the floor beneath the object's feet
  const d = -clamp(eff.lengthScale, 0.2, 2.8) * 0.55;
  const skewRad = (eff.skewDeg * Math.PI) / 180;
  // c maps negative (y - anchorY) to positive right offset when skewDeg > 0
  const c = -Math.tan(skewRad) * Math.abs(d);
  const e = -c * anchorY;
  const f = anchorY * (1 - d);

  transCtx.save();
  transCtx.setTransform(1, 0, c, d, e, f);
  transCtx.drawImage(silCanvas, 0, 0, w, h);
  transCtx.restore();

  silCanvas.width = 0;
  silCanvas.height = 0;

  // 3. Apply blur filter onto final output canvas
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    transCanvas.width = 0;
    transCanvas.height = 0;
    return { canvas: null, empty: true, isFullFrameOpaque: false };
  }

  const safeBlur = clamp(eff.blurPx, 0, 50);
  outCtx.save();
  if (safeBlur > 0.2) {
    outCtx.filter = `blur(${safeBlur.toFixed(1)}px)`;
  }
  outCtx.drawImage(transCanvas, 0, 0);
  outCtx.filter = 'none';
  outCtx.restore();

  transCanvas.width = 0;
  transCanvas.height = 0;

  // 4. Natural linear gradient fade mask toward the distant tip of the cast shadow
  const tipY = Math.max(anchorY + 24, anchorY + Math.abs(d) * objH + safeBlur * 0.75);
  outCtx.save();
  outCtx.globalCompositeOperation = 'destination-in';
  const fadeGrad = outCtx.createLinearGradient(anchorX, anchorY - 4, anchorX, tipY);
  fadeGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
  fadeGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0.88)');
  fadeGrad.addColorStop(0.68, 'rgba(0, 0, 0, 0.42)');
  fadeGrad.addColorStop(1, 'rgba(0, 0, 0, 0.06)');
  outCtx.fillStyle = fadeGrad;
  outCtx.fillRect(0, 0, w, h);
  outCtx.restore();
  outCtx.globalCompositeOperation = 'source-over';

  return {
    canvas: outCanvas,
    empty: false,
    isFullFrameOpaque: false,
  };
}
