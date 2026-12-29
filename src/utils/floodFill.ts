export interface FloodFillResult {
  filledPixels: number;
  width: number;
  height: number;
}

const parseHexColorToRgba = (hex: string): [number, number, number, number] => {
  const cleaned = (hex || '#000000').trim().replace(/^#/, '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) || 0;
    const g = parseInt(cleaned[1] + cleaned[1], 16) || 0;
    const b = parseInt(cleaned[2] + cleaned[2], 16) || 0;
    return [r, g, b, 255];
  }
  if (cleaned.length >= 6) {
    const r = parseInt(cleaned.slice(0, 2), 16) || 0;
    const g = parseInt(cleaned.slice(2, 4), 16) || 0;
    const b = parseInt(cleaned.slice(4, 6), 16) || 0;
    return [r, g, b, 255];
  }
  return [0, 0, 0, 255];
};

/**
 * Iterative scanline stack-based flood fill (no recursion) on Canvas 2D pixel data.
 * Respects color tolerance so anti-aliased dark outlines stop fill leaks cleanly
 * and avoids overwriting drawn dark outlines when filling lighter regions.
 */
export const applyScanlineFloodFill = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  startX: number,
  startY: number,
  fillHex: string,
  tolerance = 48
): FloodFillResult => {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const sx = Math.max(0, Math.min(w - 1, Math.floor(startX)));
  const sy = Math.max(0, Math.min(h - 1, Math.floor(startY)));

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const startIdx = (sy * w + sx) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];
  const sa = data[startIdx + 3];

  const [fr, fg, fb, fa] = parseHexColorToRgba(fillHex);

  // Skip if tapped pixel already has the exact target fill color
  if (sr === fr && sg === fg && sb === fb && sa === fa) {
    return { filledPixels: 0, width: w, height: h };
  }

  const startLum = 0.299 * sr + 0.587 * sg + 0.114 * sb;
  const protectDarkOutline = sa > 10 && startLum > 65;
  const tol = Math.max(0, Math.round(tolerance));

  const matches = (pixelIndex: number): boolean => {
    const p = pixelIndex * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const a = data[p + 3];

    // Transparent start pixel: match transparent/near-transparent region without bleeding into opaque outlines
    if (sa <= 10) {
      return a <= tol;
    }
    if (a <= 10) {
      return false;
    }

    // Never overwrite drawn dark outlines when filling lighter areas
    if (protectDarkOutline && r < 55 && g < 55 && b < 55 && a > 180) {
      return false;
    }

    return (
      Math.abs(r - sr) <= tol &&
      Math.abs(g - sg) <= tol &&
      Math.abs(b - sb) <= tol &&
      Math.abs(a - sa) <= tol
    );
  };

  const visited = new Uint8Array(w * h);
  const stack: number[] = [sx, sy];
  let filledPixels = 0;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  while (stack.length > 0) {
    const py = stack.pop()!;
    const px = stack.pop()!;
    const rowOff = py * w;

    if (visited[rowOff + px] || !matches(rowOff + px)) {
      continue;
    }

    let xLeft = px;
    while (xLeft > 0 && !visited[rowOff + xLeft - 1] && matches(rowOff + xLeft - 1)) {
      xLeft--;
    }

    let xRight = px;
    while (xRight < w - 1 && !visited[rowOff + xRight + 1] && matches(rowOff + xRight + 1)) {
      xRight++;
    }

    if (xLeft < minX) minX = xLeft;
    if (xRight > maxX) maxX = xRight;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;

    let spanAbove = false;
    let spanBelow = false;

    for (let x = xLeft; x <= xRight; x++) {
      const idx = rowOff + x;
      visited[idx] = 1;
      const p = idx * 4;
      data[p] = fr;
      data[p + 1] = fg;
      data[p + 2] = fb;
      data[p + 3] = fa;
      filledPixels++;

      if (py > 0) {
        const upIdx = (py - 1) * w + x;
        const upMatch = !visited[upIdx] && matches(upIdx);
        if (!spanAbove && upMatch) {
          stack.push(x, py - 1);
          spanAbove = true;
        } else if (spanAbove && !upMatch) {
          spanAbove = false;
        }
      }

      if (py < h - 1) {
        const dnIdx = (py + 1) * w + x;
        const dnMatch = !visited[dnIdx] && matches(dnIdx);
        if (!spanBelow && dnMatch) {
          stack.push(x, py + 1);
          spanBelow = true;
        } else if (spanBelow && !dnMatch) {
          spanBelow = false;
        }
      }
    }
  }

  // 2-pass anti-aliased fringe bleed: tucks fill 1–2px underneath stroke edges without leaking
  if (filledPixels > 0 && maxX >= minX && maxY >= minY) {
    const bx0 = Math.max(0, minX - 2);
    const bx1 = Math.min(w - 1, maxX + 2);
    const by0 = Math.max(0, minY - 2);
    const by1 = Math.min(h - 1, maxY + 2);

    const bleedPixel = (idx: number, pass: number): boolean => {
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const a = data[p + 3];

      if (sa <= 10) {
        if (a >= 250) return false;
        // Composite fill behind anti-aliased transparent stroke pixel (destination-over)
        const sAlpha = a / 255;
        const invA = 1 - sAlpha;
        data[p] = Math.round(r * sAlpha + fr * invA);
        data[p + 1] = Math.round(g * sAlpha + fg * invA);
        data[p + 2] = Math.round(b * sAlpha + fb * invA);
        data[p + 3] = Math.min(255, Math.round(a + fa * invA));
        filledPixels++;
        return a < 140;
      }

      if (a <= 10) {
        data[p] = fr;
        data[p + 1] = fg;
        data[p + 2] = fb;
        data[p + 3] = fa;
        filledPixels++;
        return true;
      }

      // Never overwrite solid dark core of stroke so border remains crisp on top
      if (protectDarkOutline && r < 45 && g < 45 && b < 45 && a > 200) {
        return false;
      }

      const diff = Math.max(Math.abs(r - sr), Math.abs(g - sg), Math.abs(b - sb));
      if (pass === 2 && diff > Math.max(tol * 2.1, 95)) {
        return false;
      }

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const bgShare =
        startLum > 120
          ? Math.max(0.28, Math.min(1, lum / Math.max(1, startLum)))
          : Math.max(0.22, Math.min(1, 1 - diff / 255));

      const blend = pass === 1 ? bgShare : bgShare * 0.65;
      data[p] = Math.round(r * (1 - blend) + fr * blend);
      data[p + 1] = Math.round(g * (1 - blend) + fg * blend);
      data[p + 2] = Math.round(b * (1 - blend) + fb * blend);
      data[p + 3] = Math.max(a, fa);
      filledPixels++;
      return diff <= Math.max(tol * 2.2, 105);
    };

    let frontier: number[] = [];
    for (let y = by0; y <= by1; y++) {
      const row = y * w;
      for (let x = bx0; x <= bx1; x++) {
        const idx = row + x;
        if (visited[idx]) continue;
        let touchesFilled = false;
        for (let dy = -1; dy <= 1 && !touchesFilled; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          const nRow = ny * w;
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= w) continue;
            if (visited[nRow + nx] === 1) {
              touchesFilled = true;
              break;
            }
          }
        }
        if (touchesFilled) {
          frontier.push(idx);
        }
      }
    }

    const pass1Bleed: number[] = [];
    for (let k = 0; k < frontier.length; k++) {
      const idx = frontier[k];
      visited[idx] = 2;
      if (bleedPixel(idx, 1)) {
        pass1Bleed.push(idx);
      }
    }

    const pass2Candidates = new Set<number>();
    for (let k = 0; k < pass1Bleed.length; k++) {
      const idx = pass1Bleed[k];
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0 && !visited[idx - 1]) pass2Candidates.add(idx - 1);
      if (x < w - 1 && !visited[idx + 1]) pass2Candidates.add(idx + 1);
      if (y > 0 && !visited[idx - w]) pass2Candidates.add(idx - w);
      if (y < h - 1 && !visited[idx + w]) pass2Candidates.add(idx + w);
    }
    pass2Candidates.forEach((idx) => {
      visited[idx] = 3;
      bleedPixel(idx, 2);
    });
  }

  if (filledPixels > 0) {
    ctx.putImageData(imageData, 0, 0);
  }

  return { filledPixels, width: w, height: h };
};
