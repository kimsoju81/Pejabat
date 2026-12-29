import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

type Rgba = { r: number; g: number; b: number; a: number };

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function oklabToRgba(L: number, a: number, b: number, alpha = 1): Rgba {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return {
    r: clampByte(linearToSrgb(rLin) * 255),
    g: clampByte(linearToSrgb(gLin) * 255),
    b: clampByte(linearToSrgb(bLin) * 255),
    a: Math.max(0, Math.min(1, alpha)),
  };
}

function parseAlpha(raw?: string): number {
  if (!raw) return 1;
  const t = raw.trim();
  if (t.endsWith('%')) return Math.max(0, Math.min(1, parseFloat(t) / 100));
  const v = parseFloat(t);
  return Number.isNaN(v) ? 1 : Math.max(0, Math.min(1, v));
}

function parseAngleDeg(raw: string): number {
  const t = raw.trim().toLowerCase();
  if (t.endsWith('deg')) return parseFloat(t);
  if (t.endsWith('rad')) return (parseFloat(t) * 180) / Math.PI;
  if (t.endsWith('turn')) return parseFloat(t) * 360;
  if (t.endsWith('grad')) return parseFloat(t) * 0.9;
  return parseFloat(t);
}

function formatRgba(c: Rgba): string {
  const a = Math.round(c.a * 1000) / 1000;
  if (a >= 0.999) {
    return `rgb(${c.r}, ${c.g}, ${c.b})`;
  }
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
}

function convertOklchExpr(argsStr: string): string | null {
  const [left, alphaPart] = argsStr.split('/');
  const tokens = left.trim().split(/\s+/);
  if (tokens.length < 3) return null;
  let L = parseFloat(tokens[0]);
  if (tokens[0].trim().endsWith('%')) L /= 100;
  let C = parseFloat(tokens[1]);
  if (tokens[1].trim().endsWith('%')) C = (C / 100) * 0.4;
  const Hdeg = parseAngleDeg(tokens[2]);
  if (Number.isNaN(L) || Number.isNaN(C) || Number.isNaN(Hdeg)) return null;
  const Hrad = (Hdeg * Math.PI) / 180;
  const alpha = parseAlpha(alphaPart);
  return formatRgba(oklabToRgba(L, C * Math.cos(Hrad), C * Math.sin(Hrad), alpha));
}

function convertOklabExpr(argsStr: string): string | null {
  const [left, alphaPart] = argsStr.split('/');
  const tokens = left.trim().split(/\s+/);
  if (tokens.length < 3) return null;
  let L = parseFloat(tokens[0]);
  if (tokens[0].trim().endsWith('%')) L /= 100;
  let a = parseFloat(tokens[1]);
  if (tokens[1].trim().endsWith('%')) a = (a / 100) * 0.4;
  let b = parseFloat(tokens[2]);
  if (tokens[2].trim().endsWith('%')) b = (b / 100) * 0.4;
  if (Number.isNaN(L) || Number.isNaN(a) || Number.isNaN(b)) return null;
  const alpha = parseAlpha(alphaPart);
  return formatRgba(oklabToRgba(L, a, b, alpha));
}

function parseCssColorToRgba(raw: string, varMap: Map<string, string>): Rgba | null {
  let s = raw.trim();
  // Resolve var(--foo)
  const varMatch = s.match(/^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)$/);
  if (varMatch) {
    const resolved = varMap.get(varMatch[1]) || varMatch[2];
    if (!resolved) return null;
    s = resolved.trim();
  }
  const lower = s.toLowerCase();
  if (lower === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (lower === 'white') return { r: 255, g: 255, b: 255, a: 1 };
  if (lower === 'black') return { r: 0, g: 0, b: 0, a: 1 };

  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      return { r, g, b, a };
    }
  }

  const rgbMatch = s.match(/^rgba?\(([^)]+)\)$/i);
  if (rgbMatch) {
    const inner = rgbMatch[1].trim();
    const [left, alphaPart] = inner.split('/');
    const parts = left.includes(',')
      ? left.split(',').map((x) => x.trim())
      : left.split(/\s+/).map((x) => x.trim());
    if (parts.length >= 3) {
      const r = clampByte(parseFloat(parts[0]));
      const g = clampByte(parseFloat(parts[1]));
      const b = clampByte(parseFloat(parts[2]));
      const a = alphaPart !== undefined
        ? parseAlpha(alphaPart)
        : parts.length >= 4
        ? parseAlpha(parts[3])
        : 1;
      return { r, g, b, a };
    }
  }

  const oklchMatch = s.match(/^oklch\(([^)]+)\)$/i);
  if (oklchMatch) {
    const conv = convertOklchExpr(oklchMatch[1]);
    if (conv) return parseCssColorToRgba(conv, varMap);
  }

  return null;
}

function splitTopLevelCommas(str: string): string[] {
  const res: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      res.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  res.push(str.slice(start).trim());
  return res;
}

function splitColorAndPct(part: string): { colorStr: string; pct: number | null } {
  const trimmed = part.trim();
  // Match trailing percentage outside parentheses
  let depth = 0;
  let lastSpace = -1;
  for (let i = trimmed.length - 1; i >= 0; i--) {
    const ch = trimmed[i];
    if (ch === ')') depth++;
    else if (ch === '(') depth = Math.max(0, depth - 1);
    else if (depth === 0 && /\s/.test(ch)) {
      lastSpace = i;
      break;
    }
  }
  if (lastSpace > 0) {
    const tail = trimmed.slice(lastSpace + 1).trim();
    if (tail.endsWith('%')) {
      const pct = parseFloat(tail);
      if (!Number.isNaN(pct)) {
        return { colorStr: trimmed.slice(0, lastSpace).trim(), pct };
      }
    }
  }
  return { colorStr: trimmed, pct: null };
}

function replaceFunctionCalls(
  css: string,
  fnName: string,
  replacer: (inner: string) => string | null
): string {
  const needle = `${fnName}(`;
  let out = '';
  let idx = 0;
  while (idx < css.length) {
    const found = css.indexOf(needle, idx);
    if (found === -1) {
      out += css.slice(idx);
      break;
    }
    out += css.slice(idx, found);
    let depth = 1;
    let pos = found + needle.length;
    while (pos < css.length && depth > 0) {
      if (css[pos] === '(') depth++;
      else if (css[pos] === ')') depth--;
      pos++;
    }
    if (depth !== 0) {
      out += css.slice(found);
      break;
    }
    const inner = css.slice(found + needle.length, pos - 1);
    const replaced = replacer(inner);
    out += replaced !== null ? replaced : css.slice(found, pos);
    idx = pos;
  }
  return out;
}

function transformCssForChrome103(css: string): string {
  if (!css.includes('oklch') && !css.includes('oklab') && !css.includes('color-mix')) {
    return css;
  }

  // 1. Convert all oklch(...) and oklab(...) declarations first
  let result = replaceFunctionCalls(css, 'oklch', (inner) => convertOklchExpr(inner));
  result = replaceFunctionCalls(result, 'oklab', (inner) => convertOklabExpr(inner));

  // 2. Collect custom property color tokens (--color-*, --tw-*, etc.)
  const varMap = new Map<string, string>();
  const varRegex = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+);/g;
  let m: RegExpExecArray | null;
  while ((m = varRegex.exec(result)) !== null) {
    varMap.set(m[1].trim(), m[2].trim());
  }

  // 3. Convert color-mix(...) calls (possibly nested, run twice)
  for (let pass = 0; pass < 2; pass++) {
    result = replaceFunctionCalls(result, 'color-mix', (inner) => {
      const parts = splitTopLevelCommas(inner);
      if (parts.length < 3) return null;
      const c1Spec = splitColorAndPct(parts[1]);
      const c2Spec = splitColorAndPct(parts[2]);

      if (/currentcolor/i.test(c1Spec.colorStr)) {
        return 'currentColor';
      }

      const c1 = parseCssColorToRgba(c1Spec.colorStr, varMap);
      const c2 = parseCssColorToRgba(c2Spec.colorStr, varMap);
      if (!c1 || !c2) {
        if (c1) return formatRgba(c1);
        if (c2) return formatRgba(c2);
        return null;
      }

      let p1 = c1Spec.pct !== null ? c1Spec.pct / 100 : null;
      let p2 = c2Spec.pct !== null ? c2Spec.pct / 100 : null;
      if (p1 === null && p2 === null) {
        p1 = 0.5;
        p2 = 0.5;
      } else if (p1 !== null && p2 === null) {
        p2 = 1 - p1;
      } else if (p1 === null && p2 !== null) {
        p1 = 1 - p2;
      }
      const sum = (p1 || 0) + (p2 || 0);
      const alphaMul = sum < 1 ? sum : 1;
      const w1 = sum > 0 ? (p1 || 0) / sum : 0.5;
      const w2 = sum > 0 ? (p2 || 0) / sum : 0.5;

      const outAlpha = (c1.a * w1 + c2.a * w2) * alphaMul;
      if (outAlpha <= 0.001) return 'rgba(0, 0, 0, 0)';

      // Premultiplied linear sRGB blend for accurate color fidelity
      const rLin =
        (srgbToLinear(c1.r) * c1.a * w1 + srgbToLinear(c2.r) * c2.a * w2) *
        alphaMul /
        outAlpha;
      const gLin =
        (srgbToLinear(c1.g) * c1.a * w1 + srgbToLinear(c2.g) * c2.a * w2) *
        alphaMul /
        outAlpha;
      const bLin =
        (srgbToLinear(c1.b) * c1.a * w1 + srgbToLinear(c2.b) * c2.a * w2) *
        alphaMul /
        outAlpha;

      return formatRgba({
        r: clampByte(linearToSrgb(rLin) * 255),
        g: clampByte(linearToSrgb(gLin) * 255),
        b: clampByte(linearToSrgb(bLin) * 255),
        a: outAlpha,
      });
    });
  }

  return result;
}

function chrome103ColorCompatPlugin(): Plugin {
  return {
    name: 'chrome103-color-compat',
    enforce: 'post',
    transform(code, id) {
      if (id.includes('.css')) {
        const next = transformCssForChrome103(code);
        if (next !== code) {
          return { code: next, map: null };
        }
      }
      return null;
    },
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type === 'asset' && item.fileName.endsWith('.css') && typeof item.source === 'string') {
          item.source = transformCssForChrome103(item.source);
        }
      }
    },
  };
}

function pwaBuildAssetsPlugin(): Plugin {
  const emittedAssets: string[] = [];
  let outDir = 'dist';

  return {
    name: 'pejabat-pwa-build-assets',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    generateBundle(_options, bundle) {
      emittedAssets.length = 0;
      for (const fileName of Object.keys(bundle)) {
        if (/\.(js|css|woff2?|png|svg|ico)$/i.test(fileName)) {
          emittedAssets.push(`./${fileName.replace(/^\.?\//, '')}`);
        }
      }
    },
    closeBundle() {
      const resolvedOutDir = path.resolve(import.meta.dirname, outDir);
      const swPath = path.join(resolvedOutDir, 'sw.js');
      if (fs.existsSync(swPath)) {
        const swContent = fs.readFileSync(swPath, 'utf-8');
        const injected = swContent.replace(
          '/*__PEJABAT_BUILD_ASSETS__*/[]',
          JSON.stringify(emittedAssets)
        );
        fs.writeFileSync(swPath, injected, 'utf-8');
      }

      // Salin index.html ke 404.html untuk sokongan SPA fallback di GitHub Pages
      const indexPath = path.join(resolvedOutDir, 'index.html');
      const notFoundPath = path.join(resolvedOutDir, '404.html');
      if (fs.existsSync(indexPath)) {
        fs.copyFileSync(indexPath, notFoundPath);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      chrome103ColorCompatPlugin(),
      pwaBuildAssetsPlugin(),
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'three',
      ],
    },
    build: {
      target: ['es2020', 'chrome100'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
