import {
  DEFAULT_LAYAR_KABUR_CONFIG,
  LayarDeblurAlgorithm,
  LayarDeblurIterations,
  LayarKaburConfig,
  LayarKaburMode,
  LayarMotionBlurConfig,
  LayarMotionBlurTimes,
} from './layarEngine';

export const KABUR_DEBLUR_ITERATIONS: readonly LayarDeblurIterations[] = [2, 4, 8, 12] as const;

export const KABUR_ALGORITHMS: readonly {
  id: LayarDeblurAlgorithm;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'unsharp', label: 'Unsharp Mask', shortLabel: 'Unsharp Mask' },
  { id: 'wiener', label: 'Wiener Deconvolution', shortLabel: 'Wiener' },
  { id: 'richardson-lucy', label: 'Richardson-Lucy', shortLabel: 'Richardson-Lucy' },
] as const;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function normalizeDeblurIterations(val: unknown): LayarDeblurIterations {
  const n = Number(val);
  if (n >= 10) return 12;
  if (n >= 6) return 8;
  if (n >= 3) return 4;
  return 2;
}

export function mapTimesToIterations(times?: LayarMotionBlurTimes): LayarDeblurIterations {
  if (!times || times <= 2) return 2;
  if (times <= 4) return 4;
  if (times <= 6) return 8;
  return 12;
}

export function mapIterationsToTimes(iter: LayarDeblurIterations): LayarMotionBlurTimes {
  if (iter <= 2) return 2;
  if (iter <= 4) return 4;
  if (iter <= 8) return 6;
  return 8;
}

export function cloneKaburConfig(cfg: LayarKaburConfig): LayarKaburConfig {
  return { ...cfg };
}

export function resolveClipKaburConfig(clip?: {
  kaburConfig?: Partial<LayarKaburConfig>;
  deblurAmount?: number;
  blendAmount?: number;
  timesCount?: LayarMotionBlurTimes;
  motionBlur?: LayarMotionBlurConfig;
} | null): LayarKaburConfig {
  if (!clip) return { ...DEFAULT_LAYAR_KABUR_CONFIG };
  const raw = clip.kaburConfig;
  if (raw) {
    const activeMode: LayarKaburMode =
      raw.activeMode === 'motion' || raw.activeMode === 'blur' ? raw.activeMode : 'deblur';
    const deblurAlgorithm: LayarDeblurAlgorithm =
      raw.deblurAlgorithm === 'wiener' || raw.deblurAlgorithm === 'richardson-lucy'
        ? raw.deblurAlgorithm
        : 'unsharp';
    return {
      activeMode,
      deblurAlgorithm,
      deblurAmount: clamp(Math.round(Number(raw.deblurAmount ?? 0) || 0), 0, 100),
      deblurBlend: clamp(Math.round(Number(raw.deblurBlend ?? 100)), 0, 100),
      deblurIterations: normalizeDeblurIterations(raw.deblurIterations),
      motionEnabled: Boolean(raw.motionEnabled),
      motionAutoAngle: raw.motionAutoAngle !== false,
      motionAngleDeg: clamp(Math.round(Number(raw.motionAngleDeg ?? 0) || 0), 0, 180),
      motionLengthPx: clamp(Math.round(Number(raw.motionLengthPx ?? 6) || 1), 1, 24),
      motionStrength: clamp(Math.round(Number(raw.motionStrength ?? 0) || 0), 0, 100),
      motionBlend: clamp(Math.round(Number(raw.motionBlend ?? 100)), 0, 100),
      blurAmount: clamp(Math.round(Number(raw.blurAmount ?? 0) || 0), 0, 100),
    };
  }

  // Backward compatibility with legacy clips that only stored deblurAmount/motionBlur
  const legacyDeblur =
    typeof clip.deblurAmount === 'number' && Number.isFinite(clip.deblurAmount)
      ? clip.deblurAmount
      : typeof clip.motionBlur?.blur === 'number' && Number.isFinite(clip.motionBlur.blur)
      ? clip.motionBlur.blur
      : 0;
  const legacyBlend =
    typeof clip.blendAmount === 'number' && Number.isFinite(clip.blendAmount)
      ? clip.blendAmount
      : typeof clip.motionBlur?.blend === 'number' && Number.isFinite(clip.motionBlur.blend)
      ? clip.motionBlur.blend
      : 100;
  const legacyTimes = clip.timesCount ?? clip.motionBlur?.times ?? 1;

  return {
    ...DEFAULT_LAYAR_KABUR_CONFIG,
    deblurAmount: clamp(Math.round(legacyDeblur), 0, 100),
    deblurBlend: clamp(Math.round(legacyBlend), 0, 100),
    deblurIterations: mapTimesToIterations(legacyTimes),
  };
}

export function isDeblurActive(cfg: LayarKaburConfig): boolean {
  return cfg.deblurAmount > 0 && cfg.deblurBlend > 0;
}

export function isMotionReductionActive(cfg: LayarKaburConfig): boolean {
  return cfg.motionEnabled && cfg.motionStrength > 0 && cfg.motionLengthPx >= 1 && cfg.motionBlend > 0;
}

export function isGaussianBlurActive(cfg: LayarKaburConfig): boolean {
  return cfg.blurAmount > 0;
}

export function hasActiveKaburEffect(
  clip?: {
    kaburConfig?: Partial<LayarKaburConfig>;
    deblurAmount?: number;
    blendAmount?: number;
    timesCount?: LayarMotionBlurTimes;
    motionBlur?: LayarMotionBlurConfig;
  } | null
): boolean {
  const cfg = resolveClipKaburConfig(clip);
  return isDeblurActive(cfg) || isMotionReductionActive(cfg) || isGaussianBlurActive(cfg);
}

// ============================================================================
// WebGL Real-Time Fragment Shader Engine (Unsharp Mask + Separable Gaussian)
// ============================================================================

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Real-time luma-gated Unsharp Mask with conservative halo clamp & Blend
const FRAG_UNSHARP = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec2 u_texel;
uniform float u_amount;
uniform float u_blend;
uniform float u_radius;
varying vec2 v_uv;

void main() {
  vec4 orig = texture2D(u_tex, v_uv);
  vec2 stepUv = u_texel * u_radius;

  vec3 cUL = texture2D(u_tex, v_uv + vec2(-stepUv.x, -stepUv.y)).rgb;
  vec3 cU  = texture2D(u_tex, v_uv + vec2(0.0, -stepUv.y)).rgb;
  vec3 cUR = texture2D(u_tex, v_uv + vec2(stepUv.x, -stepUv.y)).rgb;
  vec3 cL  = texture2D(u_tex, v_uv + vec2(-stepUv.x, 0.0)).rgb;
  vec3 cR  = texture2D(u_tex, v_uv + vec2(stepUv.x, 0.0)).rgb;
  vec3 cDL = texture2D(u_tex, v_uv + vec2(-stepUv.x, stepUv.y)).rgb;
  vec3 cD  = texture2D(u_tex, v_uv + vec2(0.0, stepUv.y)).rgb;
  vec3 cDR = texture2D(u_tex, v_uv + vec2(stepUv.x, stepUv.y)).rgb;

  // 3x3 Gaussian low-pass [1 2 1; 2 4 2; 1 2 1] / 16
  vec3 low = (cUL + cUR + cDL + cDR + 2.0 * (cU + cL + cR + cD) + 4.0 * orig.rgb) * 0.0625;
  vec3 diff = orig.rgb - low;

  // Luma-based conservative noise gate to avoid amplifying film grain / skin noise
  float edgeLuma = abs(dot(diff, vec3(0.299, 0.587, 0.114)));
  float thresh = mix(0.026, 0.011, u_amount);
  float gate = smoothstep(thresh, thresh * 2.6, edgeLuma);

  // Conservative gain + tight anti-ringing halo clamp
  float gain = mix(0.0, 1.85, u_amount) * gate;
  vec3 localMin = min(orig.rgb, min(min(cU, cD), min(cL, cR)));
  vec3 localMax = max(orig.rgb, max(max(cU, cD), max(cL, cR)));
  float maxHalo = mix(0.06, 0.17, u_amount);
  vec3 boost = clamp(diff * gain, -maxHalo, maxHalo);

  // Keep sharp result safely bounded near neighborhood to protect faces & edges
  vec3 sharp = clamp(orig.rgb + boost, localMin - maxHalo * 0.45, localMax + maxHalo * 0.45);
  sharp = clamp(sharp, 0.0, 1.0);

  vec3 outRgb = mix(orig.rgb, sharp, u_blend);
  gl_FragColor = vec4(outRgb, orig.a);
}
`;

// Real 1D Gaussian blur shader (run horizontally then vertically for separable Gaussian kernel)
const FRAG_GAUSSIAN = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec2 u_dir;
uniform float u_weights[9];
varying vec2 v_uv;

void main() {
  vec4 acc = texture2D(u_tex, v_uv) * u_weights[0];
  for (int i = 1; i <= 8; i++) {
    vec2 off = u_dir * float(i);
    acc += texture2D(u_tex, clamp(v_uv + off, vec2(0.0), vec2(1.0))) * u_weights[i];
    acc += texture2D(u_tex, clamp(v_uv - off, vec2(0.0), vec2(1.0))) * u_weights[i];
  }
  gl_FragColor = acc;
}
`;

// Fast directional unsharp mask along linear motion PSF angle (used for interactive drag preview)
const FRAG_DIRECTIONAL_UNSHARP = `
precision mediump float;
uniform sampler2D u_tex;
uniform vec2 u_dir;
uniform float u_strength;
uniform float u_blend;
varying vec2 v_uv;

void main() {
  vec4 orig = texture2D(u_tex, v_uv);
  vec3 m3 = texture2D(u_tex, clamp(v_uv - u_dir * 3.0, 0.0, 1.0)).rgb;
  vec3 m2 = texture2D(u_tex, clamp(v_uv - u_dir * 2.0, 0.0, 1.0)).rgb;
  vec3 m1 = texture2D(u_tex, clamp(v_uv - u_dir * 1.0, 0.0, 1.0)).rgb;
  vec3 p1 = texture2D(u_tex, clamp(v_uv + u_dir * 1.0, 0.0, 1.0)).rgb;
  vec3 p2 = texture2D(u_tex, clamp(v_uv + u_dir * 2.0, 0.0, 1.0)).rgb;
  vec3 p3 = texture2D(u_tex, clamp(v_uv + u_dir * 3.0, 0.0, 1.0)).rgb;

  vec3 smear = (m3 + 1.5 * m2 + 2.0 * m1 + 2.0 * orig.rgb + 2.0 * p1 + 1.5 * p2 + p3) / 11.0;
  vec3 diff = orig.rgb - smear;
  float edgeLuma = abs(dot(diff, vec3(0.299, 0.587, 0.114)));
  float gate = smoothstep(0.012, 0.042, edgeLuma);

  float maxDelta = mix(0.05, 0.18, u_strength);
  vec3 boost = clamp(diff * (u_strength * 1.95 * gate), -maxDelta, maxDelta);
  vec3 restored = clamp(orig.rgb + boost, 0.0, 1.0);
  gl_FragColor = vec4(mix(orig.rgb, restored, u_blend), orig.a);
}
`;

interface GlPipeline {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  quadBuf: WebGLBuffer;
  unsharpProg: WebGLProgram;
  gaussProg: WebGLProgram;
  dirProg: WebGLProgram;
  srcTex: WebGLTexture;
  fbTexA: WebGLTexture;
  fbTexB: WebGLTexture;
  fbA: WebGLFramebuffer;
  fbB: WebGLFramebuffer;
  width: number;
  height: number;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function linkProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createConfiguredTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

function createGlPipeline(): GlPipeline | null {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      antialias: false,
      depth: false,
      stencil: false,
    }) as WebGLRenderingContext | null;
    if (!gl) return null;

    const unsharpProg = linkProgram(gl, VERT_SRC, FRAG_UNSHARP);
    const gaussProg = linkProgram(gl, VERT_SRC, FRAG_GAUSSIAN);
    const dirProg = linkProgram(gl, VERT_SRC, FRAG_DIRECTIONAL_UNSHARP);
    if (!unsharpProg || !gaussProg || !dirProg) return null;

    const quadBuf = gl.createBuffer();
    const srcTex = createConfiguredTexture(gl);
    const fbTexA = createConfiguredTexture(gl);
    const fbTexB = createConfiguredTexture(gl);
    const fbA = gl.createFramebuffer();
    const fbB = gl.createFramebuffer();
    if (!quadBuf || !srcTex || !fbTexA || !fbTexB || !fbA || !fbB) return null;

    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    return {
      canvas,
      gl,
      quadBuf,
      unsharpProg,
      gaussProg,
      dirProg,
      srcTex,
      fbTexA,
      fbTexB,
      fbA,
      fbB,
      width: 0,
      height: 0,
    };
  } catch {
    return null;
  }
}

function ensureGlSize(pipe: GlPipeline, w: number, h: number): void {
  const { gl } = pipe;
  if (pipe.width === w && pipe.height === h) return;
  pipe.width = w;
  pipe.height = h;
  pipe.canvas.width = w;
  pipe.canvas.height = h;

  gl.bindTexture(gl.TEXTURE_2D, pipe.fbTexA);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, pipe.fbA);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pipe.fbTexA, 0);

  gl.bindTexture(gl.TEXTURE_2D, pipe.fbTexB);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, pipe.fbB);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pipe.fbTexB, 0);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

function bindQuadAttr(pipe: GlPipeline, prog: WebGLProgram): void {
  const { gl } = pipe;
  gl.useProgram(prog);
  const loc = gl.getAttribLocation(prog, 'a_pos');
  gl.bindBuffer(gl.ARRAY_BUFFER, pipe.quadBuf);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
}

function buildGaussianWeights9(sigma: number): Float32Array {
  const w = new Float32Array(9);
  const s = Math.max(0.45, sigma);
  const inv2s2 = 1 / (2 * s * s);
  let sum = 0;
  for (let i = 0; i <= 8; i++) {
    const val = Math.exp(-i * i * inv2s2);
    w[i] = val;
    sum += i === 0 ? val : val * 2;
  }
  const invSum = 1 / sum;
  for (let i = 0; i <= 8; i++) w[i] *= invSum;
  return w;
}

// ============================================================================
// Pure Client-Side Typed-Array DSP: FFT Wiener, Richardson-Lucy, Sobel Angle
// ============================================================================

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

// Iterative in-place radix-2 Cooley-Tukey 1D FFT
function fft1d(re: Float32Array, im: Float32Array, n: number, inverse: boolean): void {
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const ang = ((inverse ? 2 : -2) * Math.PI) / len;
    const wStepR = Math.cos(ang);
    const wStepI = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wr = 1;
      let wi = 0;
      for (let k = 0; k < half; k++) {
        const i1 = i + k;
        const i2 = i1 + half;
        const tr = wr * re[i2] - wi * im[i2];
        const ti = wr * im[i2] + wi * re[i2];
        re[i2] = re[i1] - tr;
        im[i2] = im[i1] - ti;
        re[i1] += tr;
        im[i1] += ti;
        const nwr = wr * wStepR - wi * wStepI;
        wi = wr * wStepI + wi * wStepR;
        wr = nwr;
      }
    }
  }

  if (inverse) {
    const inv = 1 / n;
    for (let i = 0; i < n; i++) {
      re[i] *= inv;
      im[i] *= inv;
    }
  }
}

function fft2d(re: Float32Array, im: Float32Array, w: number, h: number, inverse: boolean): void {
  const rowR = new Float32Array(w);
  const rowI = new Float32Array(w);
  for (let y = 0; y < h; y++) {
    const off = y * w;
    for (let x = 0; x < w; x++) {
      rowR[x] = re[off + x];
      rowI[x] = im[off + x];
    }
    fft1d(rowR, rowI, w, inverse);
    for (let x = 0; x < w; x++) {
      re[off + x] = rowR[x];
      im[off + x] = rowI[x];
    }
  }

  const colR = new Float32Array(h);
  const colI = new Float32Array(h);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const idx = y * w + x;
      colR[y] = re[idx];
      colI[y] = im[idx];
    }
    fft1d(colR, colI, h, inverse);
    for (let y = 0; y < h; y++) {
      const idx = y * w + x;
      re[idx] = colR[y];
      im[idx] = colI[y];
    }
  }
}

/**
 * Estimates dominant motion-blur smear direction (0°–180°) via Sobel image
 * gradient structure tensor. Gradients are weakest along the blur smear axis,
 * so the minor eigenvector gives the true motion blur angle.
 */
export function detectMotionBlurAngleDeg(
  source: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  probeCanvas: HTMLCanvasElement,
  probeCtx: CanvasRenderingContext2D | null
): { angleDeg: number; confidence: number } {
  const gw = 96;
  const gh = 54;
  if (!probeCtx || sw <= 0 || sh <= 0) {
    return { angleDeg: 0, confidence: 0 };
  }
  if (probeCanvas.width !== gw || probeCanvas.height !== gh) {
    probeCanvas.width = gw;
    probeCanvas.height = gh;
  }
  try {
    probeCtx.drawImage(source, sx, sy, sw, sh, 0, 0, gw, gh);
    const px = probeCtx.getImageData(0, 0, gw, gh).data;
    const luma = new Float32Array(gw * gh);
    for (let i = 0, p = 0; i < luma.length; i++, p += 4) {
      luma[i] = 0.299 * px[p] + 0.587 * px[p + 1] + 0.114 * px[p + 2];
    }

    let jxx = 0;
    let jyy = 0;
    let jxy = 0;
    for (let y = 1; y < gh - 1; y++) {
      const rU = (y - 1) * gw;
      const rC = y * gw;
      const rD = (y + 1) * gw;
      for (let x = 1; x < gw - 1; x++) {
        const gx =
          -luma[rU + x - 1] +
          luma[rU + x + 1] -
          2 * luma[rC + x - 1] +
          2 * luma[rC + x + 1] -
          luma[rD + x - 1] +
          luma[rD + x + 1];
        const gy =
          -luma[rU + x - 1] -
          2 * luma[rU + x] -
          luma[rU + x + 1] +
          luma[rD + x - 1] +
          2 * luma[rD + x] +
          luma[rD + x + 1];
        jxx += gx * gx;
        jyy += gy * gy;
        jxy += gx * gy;
      }
    }

    const trace = jxx + jyy;
    if (trace < 1e-3) return { angleDeg: 0, confidence: 0 };
    const diff = jxx - jyy;
    const disc = Math.sqrt(diff * diff + 4 * jxy * jxy);
    const confidence = clamp(disc / trace, 0, 1);

    // Dominant gradient angle -> blur smear axis is perpendicular (+90 deg)
    const gradAngleRad = 0.5 * Math.atan2(2 * jxy, diff);
    let smearDeg = (gradAngleRad * 180) / Math.PI + 90;
    smearDeg = ((smearDeg % 180) + 180) % 180;
    return {
      angleDeg: Math.round(smearDeg),
      confidence,
    };
  } catch {
    return { angleDeg: 0, confidence: 0 };
  }
}

// Convert RGBA buffer to luma + preserved chroma delta helper
function rgbaToLumaFloat(data: Uint8ClampedArray, out: Float32Array): void {
  for (let i = 0, p = 0; i < out.length; i++, p += 4) {
    out[i] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
  }
}

function applyRestoredLumaToRgba(
  origData: Uint8ClampedArray,
  origLuma: Float32Array,
  restoredLuma: Float32Array,
  w: number,
  h: number,
  outData: Uint8ClampedArray,
  blendNorm: number,
  maxDeltaNorm: number,
  noiseThreshNorm: number
): void {
  const len = w * h;
  for (let i = 0; i < len; i++) {
    const y0 = origLuma[i];
    const y1 = restoredLuma[i];
    let dy = y1 - y0;
    const absDy = Math.abs(dy);
    if (absDy <= noiseThreshNorm) {
      dy = 0;
    } else {
      const ramp = smoothstep(noiseThreshNorm, noiseThreshNorm * 2.4, absDy);
      dy = clamp(dy * ramp, -maxDeltaNorm, maxDeltaNorm);
    }
    const finalDy = dy * blendNorm * 255;
    const p = i << 2;
    outData[p] = clamp(origData[p] + finalDy, 0, 255);
    outData[p + 1] = clamp(origData[p + 1] + finalDy, 0, 255);
    outData[p + 2] = clamp(origData[p + 2] + finalDy, 0, 255);
    outData[p + 3] = origData[p + 3];
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Genuine 2D Frequency-Domain Wiener Deconvolution with conservative noise
 * suppression (K regularization) and edge-preserving anti-ringing clamping.
 */
function runWienerDeconvolution(
  imgData: ImageData,
  amountNorm: number,
  blendNorm: number
): void {
  const { width: w, height: h, data } = imgData;
  const origCopy = new Uint8ClampedArray(data);
  const origLuma = new Float32Array(w * h);
  rgbaToLumaFloat(data, origLuma);

  const fw = Math.min(512, nextPow2(w));
  const fh = Math.min(512, nextPow2(h));
  const size = fw * fh;

  // Resample luma onto power-of-2 grid if frame exceeds 512 on a side
  const imgR = new Float32Array(size);
  const imgI = new Float32Array(size);
  for (let y = 0; y < fh; y++) {
    const sy = Math.min(h - 1, Math.floor((y * h) / fh));
    const rowOff = y * fw;
    const sOff = sy * w;
    for (let x = 0; x < fw; x++) {
      const sx = Math.min(w - 1, Math.floor((x * w) / fw));
      imgR[rowOff + x] = origLuma[sOff + sx];
    }
  }

  // Build circularly centered Gaussian PSF kernel (sigma scales conservatively with amount)
  const psfR = new Float32Array(size);
  const psfI = new Float32Array(size);
  const sigma = 0.75 + amountNorm * 1.15;
  const inv2s2 = 1 / (2 * sigma * sigma);
  let psfSum = 0;
  const rad = 4;
  for (let dy = -rad; dy <= rad; dy++) {
    const wy = (dy + fh) % fh;
    for (let dx = -rad; dx <= rad; dx++) {
      const wx = (dx + fw) % fw;
      const val = Math.exp(-(dx * dx + dy * dy) * inv2s2);
      psfR[wy * fw + wx] = val;
      psfSum += val;
    }
  }
  const invSum = 1 / Math.max(1e-6, psfSum);
  for (let i = 0; i < size; i++) psfR[i] *= invSum;

  fft2d(imgR, imgI, fw, fh, false);
  fft2d(psfR, psfI, fw, fh, false);

  // Conservative Wiener noise-to-signal regularization K
  const kReg = 0.08 - amountNorm * 0.058; // range: 0.08 (gentle) .. 0.022 (strong but safe)
  for (let i = 0; i < size; i++) {
    const hr = psfR[i];
    const hi = psfI[i];
    const denom = hr * hr + hi * hi + kReg;
    // Multiply G * conj(H) / (|H|^2 + K)
    const gr = imgR[i];
    const gi = imgI[i];
    imgR[i] = (gr * hr + gi * hi) / denom;
    imgI[i] = (gi * hr - gr * hi) / denom;
  }

  fft2d(imgR, imgI, fw, fh, true);

  // Resample back to frame resolution and blend preserving chroma & protecting edges
  const restoredLuma = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(fh - 1, (y * fh) / h);
    const y0 = Math.floor(fy);
    const y1 = Math.min(fh - 1, y0 + 1);
    const ty = fy - y0;
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(fw - 1, (x * fw) / w);
      const x0 = Math.floor(fx);
      const x1 = Math.min(fw - 1, x0 + 1);
      const tx = fx - x0;
      const v00 = imgR[y0 * fw + x0];
      const v10 = imgR[y0 * fw + x1];
      const v01 = imgR[y1 * fw + x0];
      const v11 = imgR[y1 * fw + x1];
      const top = v00 + (v10 - v00) * tx;
      const bot = v01 + (v11 - v01) * tx;
      restoredLuma[rowOff + x] = clamp(top + (bot - top) * ty, 0, 1);
    }
  }

  applyRestoredLumaToRgba(
    origCopy,
    origLuma,
    restoredLuma,
    w,
    h,
    data,
    blendNorm,
    0.06 + amountNorm * 0.14,
    0.012 + (1 - amountNorm) * 0.012
  );
}

/**
 * Separable 5-tap Gaussian convolution on float luma buffer (symmetric PSF).
 */
function convolveGaussian5(
  src: Float32Array,
  tmp: Float32Array,
  dst: Float32Array,
  w: number,
  h: number
): void {
  // Kernel [1, 4, 6, 4, 1] / 16
  for (let y = 0; y < h; y++) {
    const off = y * w;
    for (let x = 0; x < w; x++) {
      const xm2 = x > 1 ? x - 2 : 0;
      const xm1 = x > 0 ? x - 1 : 0;
      const xp1 = x + 1 < w ? x + 1 : w - 1;
      const xp2 = x + 2 < w ? x + 2 : w - 1;
      tmp[off + x] =
        (src[off + xm2] +
          4 * src[off + xm1] +
          6 * src[off + x] +
          4 * src[off + xp1] +
          src[off + xp2]) *
        0.0625;
    }
  }
  for (let y = 0; y < h; y++) {
    const ym2 = (y > 1 ? y - 2 : 0) * w;
    const ym1 = (y > 0 ? y - 1 : 0) * w;
    const yc = y * w;
    const yp1 = (y + 1 < h ? y + 1 : h - 1) * w;
    const yp2 = (y + 2 < h ? y + 2 : h - 1) * w;
    for (let x = 0; x < w; x++) {
      dst[yc + x] =
        (tmp[ym2 + x] + 4 * tmp[ym1 + x] + 6 * tmp[yc + x] + 4 * tmp[yp1 + x] + tmp[yp2 + x]) *
        0.0625;
    }
  }
}

/**
 * Genuine iterative Richardson-Lucy Deconvolution in luminance space.
 * Controlled by `iterations` (2, 4, 8, 12) and safely damped by `amountNorm`.
 */
function runRichardsonLucyDeconvolution(
  imgData: ImageData,
  amountNorm: number,
  blendNorm: number,
  iterations: LayarDeblurIterations
): void {
  const { width: w, height: h, data } = imgData;
  const len = w * h;
  const origCopy = new Uint8ClampedArray(data);
  const obs = new Float32Array(len);
  rgbaToLumaFloat(data, obs);

  const est = new Float32Array(obs);
  const conv = new Float32Array(len);
  const ratio = new Float32Array(len);
  const corr = new Float32Array(len);
  const tmp = new Float32Array(len);

  const eps = 1e-4;
  // Conservative damping keeps textures natural even at 12x iterations
  const stepDamp = 0.52 + amountNorm * 0.36;

  for (let iter = 0; iter < iterations; iter++) {
    convolveGaussian5(est, tmp, conv, w, h);
    for (let i = 0; i < len; i++) {
      ratio[i] = obs[i] / (conv[i] + eps);
    }
    convolveGaussian5(ratio, tmp, corr, w, h);
    for (let i = 0; i < len; i++) {
      const mul = clamp(corr[i], 0.72, 1.32);
      const damped = 1 + (mul - 1) * stepDamp;
      est[i] = clamp(est[i] * damped, 0, 1);
    }
  }

  // Mix est with obs according to amountNorm so 0% = untouched, 100% = full conservative RL
  for (let i = 0; i < len; i++) {
    est[i] = obs[i] + (est[i] - obs[i]) * amountNorm;
  }

  applyRestoredLumaToRgba(
    origCopy,
    obs,
    est,
    w,
    h,
    data,
    blendNorm,
    0.055 + amountNorm * 0.145,
    0.011 + (1 - amountNorm) * 0.01
  );
}

/**
 * Directional linear PSF deconvolution (damped Richardson-Lucy along angleDeg)
 * to reduce camera/subject motion blur without distorting moving objects.
 */
function runDirectionalLinearPsfDeconv(
  imgData: ImageData,
  angleDeg: number,
  lengthPx: number,
  strengthNorm: number,
  blendNorm: number,
  isExporting: boolean
): void {
  const { width: w, height: h, data } = imgData;
  const len = w * h;
  const origCopy = new Uint8ClampedArray(data);
  const obs = new Float32Array(len);
  rgbaToLumaFloat(data, obs);

  const rad = (angleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  // Build normalized symmetric 1D linear PSF offsets with bilinear sub-pixel weighting
  const halfLen = clamp(lengthPx * 0.5, 0.75, 10);
  const sampleCount = Math.max(3, Math.min(13, Math.round(halfLen * 2) | 1));
  const dxArr = new Float32Array(sampleCount);
  const dyArr = new Float32Array(sampleCount);
  const wtArr = new Float32Array(sampleCount);
  let wtSum = 0;
  for (let k = 0; k < sampleCount; k++) {
    const t = sampleCount === 1 ? 0 : (k / (sampleCount - 1)) * 2 - 1;
    const dist = t * halfLen;
    dxArr[k] = cosA * dist;
    dyArr[k] = sinA * dist;
    // Slight tapered boxcar PSF suppresses Gibbs ringing along linear motion blur
    const wgt = 1 - 0.35 * Math.abs(t);
    wtArr[k] = wgt;
    wtSum += wgt;
  }
  for (let k = 0; k < sampleCount; k++) wtArr[k] /= wtSum;

  const convolveLinearPsf = (src: Float32Array, dst: Float32Array) => {
    for (let y = 0; y < h; y++) {
      const rowOff = y * w;
      for (let x = 0; x < w; x++) {
        let acc = 0;
        for (let k = 0; k < sampleCount; k++) {
          const sx = clamp(x + dxArr[k], 0, w - 1);
          const sy = clamp(y + dyArr[k], 0, h - 1);
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const x1 = x0 + 1 < w ? x0 + 1 : x0;
          const y1 = y0 + 1 < h ? y0 + 1 : y0;
          const fx = sx - x0;
          const fy = sy - y0;
          const v00 = src[y0 * w + x0];
          const v10 = src[y0 * w + x1];
          const v01 = src[y1 * w + x0];
          const v11 = src[y1 * w + x1];
          const val = (v00 + (v10 - v00) * fx) * (1 - fy) + (v01 + (v11 - v01) * fx) * fy;
          acc += val * wtArr[k];
        }
        dst[rowOff + x] = acc;
      }
    }
  };

  const est = new Float32Array(obs);
  const conv = new Float32Array(len);
  const ratio = new Float32Array(len);
  const corr = new Float32Array(len);

  const iterations = isExporting ? 6 : 4;
  const eps = 1e-4;
  const damp = 0.45 + strengthNorm * 0.4;

  for (let iter = 0; iter < iterations; iter++) {
    convolveLinearPsf(est, conv);
    for (let i = 0; i < len; i++) {
      ratio[i] = obs[i] / (conv[i] + eps);
    }
    convolveLinearPsf(ratio, corr);
    for (let i = 0; i < len; i++) {
      const mul = clamp(corr[i], 0.74, 1.28);
      est[i] = clamp(est[i] * (1 + (mul - 1) * damp), 0, 1);
    }
  }

  for (let i = 0; i < len; i++) {
    est[i] = obs[i] + (est[i] - obs[i]) * strengthNorm;
  }

  // Strict safety clamp keeps human faces and moving edges free from tearing/distortion
  applyRestoredLumaToRgba(
    origCopy,
    obs,
    est,
    w,
    h,
    data,
    blendNorm,
    0.06 + strengthNorm * 0.13,
    0.012 + (1 - strengthNorm) * 0.012
  );
}

/**
 * Fallback 2D Canvas separable Gaussian Blur when WebGL is unavailable.
 */
function runCpuGaussianBlur(imgData: ImageData, blurAmount: number): void {
  const { width: w, height: h, data } = imgData;
  const radius = Math.max(1, Math.min(20, Math.round((blurAmount / 100) * 18)));
  const sigma = Math.max(0.6, radius * 0.55);
  const kernel = new Float32Array(radius * 2 + 1);
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const val = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel[i + radius] = val;
    sum += val;
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;

  const tmp = new Float32Array(data.length);
  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let k = -radius; k <= radius; k++) {
        const sx = clamp(x + k, 0, w - 1);
        const p = (rowOff + sx) << 2;
        const wk = kernel[k + radius];
        r += data[p] * wk;
        g += data[p + 1] * wk;
        b += data[p + 2] * wk;
        a += data[p + 3] * wk;
      }
      const dst = (rowOff + x) << 2;
      tmp[dst] = r;
      tmp[dst + 1] = g;
      tmp[dst + 2] = b;
      tmp[dst + 3] = a;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let k = -radius; k <= radius; k++) {
        const sy = clamp(y + k, 0, h - 1);
        const p = (sy * w + x) << 2;
        const wk = kernel[k + radius];
        r += tmp[p] * wk;
        g += tmp[p + 1] * wk;
        b += tmp[p + 2] * wk;
        a += tmp[p + 3] * wk;
      }
      const dst = (y * w + x) << 2;
      data[dst] = r;
      data[dst + 1] = g;
      data[dst + 2] = b;
      data[dst + 3] = a;
    }
  }
}

/**
 * Fallback 2D Canvas Unsharp Mask when WebGL is unavailable.
 */
function runCpuUnsharpMask(imgData: ImageData, amountNorm: number, blendNorm: number): void {
  const { width: w, height: h, data } = imgData;
  const orig = new Uint8ClampedArray(data);
  const obs = new Float32Array(w * h);
  const low = new Float32Array(w * h);
  const tmp = new Float32Array(w * h);
  rgbaToLumaFloat(data, obs);
  convolveGaussian5(obs, tmp, low, w, h);
  const est = new Float32Array(w * h);
  const gain = 1.65 * amountNorm;
  for (let i = 0; i < obs.length; i++) {
    est[i] = clamp(obs[i] + (obs[i] - low[i]) * gain, 0, 1);
  }
  applyRestoredLumaToRgba(
    orig,
    obs,
    est,
    w,
    h,
    data,
    blendNorm,
    0.06 + amountNorm * 0.14,
    0.012 + (1 - amountNorm) * 0.012
  );
}

// ============================================================================
// Stateful Engine with Per-Clip Cache & Zero-GC Scratch Buffers
// ============================================================================

interface ClipKaburCacheEntry {
  cacheKey: string;
  outCanvas: HTMLCanvasElement;
  outCtx: CanvasRenderingContext2D | null;
  detectedAngleDeg: number;
  detectedConfidence: number;
}

export interface LayarKaburEngine {
  glPipe: GlPipeline | null;
  glInitAttempted: boolean;
  probeCanvas: HTMLCanvasElement;
  probeCtx: CanvasRenderingContext2D | null;
  workCanvas: HTMLCanvasElement;
  workCtx: CanvasRenderingContext2D | null;
  cache: Map<string, ClipKaburCacheEntry>;
}

export function createLayarKaburEngine(): LayarKaburEngine {
  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = 96;
  probeCanvas.height = 54;
  const workCanvas = document.createElement('canvas');
  return {
    glPipe: null,
    glInitAttempted: false,
    probeCanvas,
    probeCtx: probeCanvas.getContext('2d', { willReadFrequently: true }),
    workCanvas,
    workCtx: workCanvas.getContext('2d', { willReadFrequently: true }),
    cache: new Map(),
  };
}

export function resetLayarKaburEngineCache(engine: LayarKaburEngine | null): void {
  if (!engine) return;
  for (const entry of engine.cache.values()) {
    entry.cacheKey = '';
  }
}

export function getClipDetectedMotionAngle(
  engine: LayarKaburEngine | null,
  clipKey: string
): { angleDeg: number; confidence: number } | null {
  if (!engine) return null;
  const entry = engine.cache.get(clipKey);
  if (!entry) return null;
  return {
    angleDeg: entry.detectedAngleDeg,
    confidence: entry.detectedConfidence,
  };
}

function getGlPipe(engine: LayarKaburEngine): GlPipeline | null {
  if (!engine.glInitAttempted) {
    engine.glInitAttempted = true;
    engine.glPipe = createGlPipeline();
  }
  const pipe = engine.glPipe;
  if (pipe && pipe.gl.isContextLost()) {
    engine.glPipe = null;
    return null;
  }
  return pipe;
}

function applyWebGlPass(
  pipe: GlPipeline,
  srcDrawable: TexImageSource,
  w: number,
  h: number,
  mode: 'unsharp' | 'gaussian' | 'directional',
  params: {
    amount?: number;
    blend?: number;
    radius?: number;
    angleDeg?: number;
    lengthPx?: number;
    sigma?: number;
  }
): HTMLCanvasElement | null {
  try {
    const { gl } = pipe;
    ensureGlSize(pipe, w, h);

    gl.bindTexture(gl.TEXTURE_2D, pipe.srcTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcDrawable);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.viewport(0, 0, w, h);

    if (mode === 'unsharp') {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      bindQuadAttr(pipe, pipe.unsharpProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pipe.srcTex);
      gl.uniform1i(gl.getUniformLocation(pipe.unsharpProg, 'u_tex'), 0);
      gl.uniform2f(gl.getUniformLocation(pipe.unsharpProg, 'u_texel'), 1 / w, 1 / h);
      gl.uniform1f(gl.getUniformLocation(pipe.unsharpProg, 'u_amount'), params.amount ?? 0.5);
      gl.uniform1f(gl.getUniformLocation(pipe.unsharpProg, 'u_blend'), params.blend ?? 1);
      gl.uniform1f(gl.getUniformLocation(pipe.unsharpProg, 'u_radius'), params.radius ?? 1.25);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return pipe.canvas;
    }

    if (mode === 'directional') {
      const rad = ((params.angleDeg ?? 0) * Math.PI) / 180;
      const stepScale = Math.max(0.5, (params.lengthPx ?? 6) / 6);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      bindQuadAttr(pipe, pipe.dirProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pipe.srcTex);
      gl.uniform1i(gl.getUniformLocation(pipe.dirProg, 'u_tex'), 0);
      gl.uniform2f(
        gl.getUniformLocation(pipe.dirProg, 'u_dir'),
        (Math.cos(rad) * stepScale) / w,
        (Math.sin(rad) * stepScale) / h
      );
      gl.uniform1f(gl.getUniformLocation(pipe.dirProg, 'u_strength'), params.amount ?? 0.5);
      gl.uniform1f(gl.getUniformLocation(pipe.dirProg, 'u_blend'), params.blend ?? 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return pipe.canvas;
    }

    // Separable Gaussian Blur: multi-pass ping-pong for smooth silky blur up to 18px+
    const totalSigma = Math.max(0.5, params.sigma ?? 4);
    const passes = totalSigma > 10 ? 3 : totalSigma > 4.5 ? 2 : 1;
    const perPassSigma = totalSigma / Math.sqrt(passes);
    const weights = buildGaussianWeights9(Math.min(4.2, perPassSigma * 0.65));
    const stepMult = Math.max(1, perPassSigma / 3.4);

    bindQuadAttr(pipe, pipe.gaussProg);
    const locTex = gl.getUniformLocation(pipe.gaussProg, 'u_tex');
    const locDir = gl.getUniformLocation(pipe.gaussProg, 'u_dir');
    const locWeights = gl.getUniformLocation(pipe.gaussProg, 'u_weights[0]');
    gl.uniform1i(locTex, 0);
    gl.uniform1fv(locWeights, weights);

    let inputTex = pipe.srcTex;
    for (let p = 0; p < passes; p++) {
      // Horizontal pass -> fbA
      gl.bindFramebuffer(gl.FRAMEBUFFER, pipe.fbA);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, inputTex);
      gl.uniform2f(locDir, stepMult / w, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Vertical pass -> final screen on last pass, else fbB
      const isLast = p === passes - 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, isLast ? null : pipe.fbB);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pipe.fbTexA);
      gl.uniform2f(locDir, 0, stepMult / h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      inputTex = pipe.fbTexB;
    }
    return pipe.canvas;
  } catch {
    return null;
  }
}

export interface ProcessKaburFrameResult {
  canvas: HTMLCanvasElement;
  detectedAngleDeg: number;
  detectedConfidence: number;
}

/**
 * Processes a single clip frame locally (Deblur / Motion Blur Reduction / Gaussian Blur).
 * Uses WebGL shaders for real-time Unsharp Mask & Gaussian Blur, typed-array FFT Wiener /
 * Richardson-Lucy / Linear PSF deconvolution for restoration, and caches results per
 * clip+timestamp+config to eliminate redundant recomputation.
 */
export function processClipKaburFrame(
  engine: LayarKaburEngine,
  clipKey: string,
  source: CanvasImageSource,
  srcX: number,
  srcY: number,
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  cfg: LayarKaburConfig,
  timeSec: number,
  isExporting: boolean,
  isVideoPlaying: boolean
): ProcessKaburFrameResult | null {
  const doDeblur = isDeblurActive(cfg);
  const doMotion = isMotionReductionActive(cfg);
  const doBlur = isGaussianBlurActive(cfg);

  if ((!doDeblur && !doMotion && !doBlur) || srcW <= 0 || srcH <= 0) {
    return null;
  }

  // Resolution budget balanced for smooth smartphone preview and crisp HD export
  const heavyCpuAlgo =
    (doDeblur && cfg.deblurAlgorithm !== 'unsharp') || (doMotion && !isVideoPlaying);
  const maxDim = isExporting
    ? heavyCpuAlgo
      ? 960
      : 1280
    : heavyCpuAlgo
    ? 480
    : 854;

  const desiredW = Math.max(16, Math.round(targetW));
  const desiredH = Math.max(16, Math.round(targetH));
  const scale = Math.min(1, maxDim / Math.max(desiredW, desiredH));
  const w = Math.max(16, Math.round(desiredW * scale));
  const h = Math.max(16, Math.round(desiredH * scale));

  // Frame bucket cache key (~60fps precision)
  const frameBucket = Math.round(timeSec * 60);
  const cacheKey = [
    w,
    h,
    frameBucket,
    isExporting ? 1 : 0,
    isVideoPlaying ? 1 : 0,
    cfg.deblurAlgorithm,
    cfg.deblurAmount,
    cfg.deblurBlend,
    cfg.deblurIterations,
    cfg.motionEnabled ? 1 : 0,
    cfg.motionAutoAngle ? 1 : 0,
    cfg.motionAngleDeg,
    cfg.motionLengthPx,
    cfg.motionStrength,
    cfg.motionBlend,
    cfg.blurAmount,
    Math.round(srcX),
    Math.round(srcY),
    Math.round(srcW),
    Math.round(srcH),
  ].join('|');

  let entry = engine.cache.get(clipKey);
  if (!entry) {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    entry = {
      cacheKey: '',
      outCanvas,
      outCtx: outCanvas.getContext('2d'),
      detectedAngleDeg: cfg.motionAngleDeg,
      detectedConfidence: 0,
    };
    engine.cache.set(clipKey, entry);
  }

  // Cache hit -> return instantly with zero pixel reprocessing
  if (entry.cacheKey === cacheKey && entry.outCanvas.width === w && entry.outCanvas.height === h) {
    return {
      canvas: entry.outCanvas,
      detectedAngleDeg: entry.detectedAngleDeg,
      detectedConfidence: entry.detectedConfidence,
    };
  }

  if (entry.outCanvas.width !== w || entry.outCanvas.height !== h) {
    entry.outCanvas.width = w;
    entry.outCanvas.height = h;
  }
  if (engine.workCanvas.width !== w || engine.workCanvas.height !== h) {
    engine.workCanvas.width = w;
    engine.workCanvas.height = h;
  }

  const wCtx = engine.workCtx;
  const oCtx = entry.outCtx;
  if (!wCtx || !oCtx) return null;

  // Draw cropped source clip region into workCanvas
  wCtx.clearRect(0, 0, w, h);
  wCtx.drawImage(source, srcX, srcY, srcW, srcH, 0, 0, w, h);

  const glPipe = getGlPipe(engine);
  let currentCanvas: HTMLCanvasElement = engine.workCanvas;

  // 1) Tab Deblur (Sharpness & Restoration)
  if (doDeblur) {
    const amountNorm = clamp(cfg.deblurAmount / 100, 0, 1);
    const blendNorm = clamp(cfg.deblurBlend / 100, 0, 1);

    if (cfg.deblurAlgorithm === 'unsharp') {
      const glOut = glPipe
        ? applyWebGlPass(glPipe, currentCanvas, w, h, 'unsharp', {
            amount: amountNorm,
            blend: blendNorm,
            radius: 1.15 + amountNorm * 0.65,
          })
        : null;
      if (glOut) {
        wCtx.clearRect(0, 0, w, h);
        wCtx.drawImage(glOut, 0, 0, w, h);
      } else {
        try {
          const imgData = wCtx.getImageData(0, 0, w, h);
          runCpuUnsharpMask(imgData, amountNorm, blendNorm);
          wCtx.putImageData(imgData, 0, 0);
        } catch {
          // cross-origin guard
        }
      }
    } else if (cfg.deblurAlgorithm === 'wiener') {
      try {
        const imgData = wCtx.getImageData(0, 0, w, h);
        runWienerDeconvolution(imgData, amountNorm, blendNorm);
        wCtx.putImageData(imgData, 0, 0);
      } catch {
        // cross-origin guard
      }
    } else if (cfg.deblurAlgorithm === 'richardson-lucy') {
      try {
        const imgData = wCtx.getImageData(0, 0, w, h);
        runRichardsonLucyDeconvolution(imgData, amountNorm, blendNorm, cfg.deblurIterations);
        wCtx.putImageData(imgData, 0, 0);
      } catch {
        // cross-origin guard
      }
    }
    currentCanvas = engine.workCanvas;
  }

  // 2) Tab Motion Blur Reduction (Directional Linear PSF)
  if (doMotion) {
    let targetAngle = cfg.motionAngleDeg;
    if (cfg.motionAutoAngle) {
      const est = detectMotionBlurAngleDeg(
        currentCanvas,
        0,
        0,
        w,
        h,
        engine.probeCanvas,
        engine.probeCtx
      );
      targetAngle = est.angleDeg;
      entry.detectedAngleDeg = est.angleDeg;
      entry.detectedConfidence = est.confidence;
    } else {
      entry.detectedAngleDeg = cfg.motionAngleDeg;
      entry.detectedConfidence = 1;
    }

    const strengthNorm = clamp(cfg.motionStrength / 100, 0, 1);
    const blendNorm = clamp(cfg.motionBlend / 100, 0, 1);

    // During live video playback use WebGL directional unsharp for silky 60fps;
    // when paused or exporting run true directional linear PSF deconvolution!
    if (isVideoPlaying && !isExporting && glPipe) {
      const glOut = applyWebGlPass(glPipe, currentCanvas, w, h, 'directional', {
        amount: strengthNorm,
        blend: blendNorm,
        angleDeg: targetAngle,
        lengthPx: cfg.motionLengthPx,
      });
      if (glOut) {
        wCtx.clearRect(0, 0, w, h);
        wCtx.drawImage(glOut, 0, 0, w, h);
      }
    } else {
      try {
        const imgData = wCtx.getImageData(0, 0, w, h);
        runDirectionalLinearPsfDeconv(
          imgData,
          targetAngle,
          cfg.motionLengthPx,
          strengthNorm,
          blendNorm,
          isExporting
        );
        wCtx.putImageData(imgData, 0, 0);
      } catch {
        // cross-origin guard
      }
    }
    currentCanvas = engine.workCanvas;
  }

  // 3) Tab Kabur (True Separable Gaussian Blur — completely independent from Deblur)
  if (doBlur) {
    const sigma = (cfg.blurAmount / 100) * 18;
    const glOut = glPipe
      ? applyWebGlPass(glPipe, currentCanvas, w, h, 'gaussian', { sigma })
      : null;
    if (glOut) {
      wCtx.clearRect(0, 0, w, h);
      wCtx.drawImage(glOut, 0, 0, w, h);
    } else {
      try {
        const imgData = wCtx.getImageData(0, 0, w, h);
        runCpuGaussianBlur(imgData, cfg.blurAmount);
        wCtx.putImageData(imgData, 0, 0);
      } catch {
        // cross-origin guard
      }
    }
    currentCanvas = engine.workCanvas;
  }

  oCtx.clearRect(0, 0, w, h);
  oCtx.drawImage(currentCanvas, 0, 0, w, h);
  entry.cacheKey = cacheKey;

  return {
    canvas: entry.outCanvas,
    detectedAngleDeg: entry.detectedAngleDeg,
    detectedConfidence: entry.detectedConfidence,
  };
}
