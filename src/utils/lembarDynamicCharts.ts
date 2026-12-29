import { LembarDynamicChartBinding } from '../types/pejabat';
import {
  ALL_COLUMN_LETTERS,
  evaluateCell,
  WorkbookSheetRef,
} from './spreadsheet';

function escSvg(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseSimpleRange(rangeStr: string): {
  col1: number;
  row1: number;
  col2: number;
  row2: number;
} | null {
  const parts = String(rangeStr || '')
    .replace(/\$/g, '')
    .trim()
    .split(':');
  if (parts.length === 0) return null;
  const p1 = parts[0].trim().toUpperCase();
  const p2 = (parts[1] || parts[0]).trim().toUpperCase();
  const m1 = p1.match(/^([A-Z]{1,2})(\d+)$/);
  const m2 = p2.match(/^([A-Z]{1,2})(\d+)$/);
  if (!m1 || !m2) return null;
  const c1 = ALL_COLUMN_LETTERS.indexOf(m1[1]);
  const c2 = ALL_COLUMN_LETTERS.indexOf(m2[1]);
  if (c1 < 0 || c2 < 0) return null;
  return {
    col1: Math.min(c1, c2),
    row1: Math.min(parseInt(m1[2], 10), parseInt(m2[2], 10)),
    col2: Math.max(c1, c2),
    row2: Math.max(parseInt(m1[2], 10), parseInt(m2[2], 10)),
  };
}

function readEvaluatedRange(
  sheetName: string,
  rangeStr: string,
  workbookSheets: WorkbookSheetRef[]
): Array<{ display: string; num: number }> {
  const parsed = parseSimpleRange(rangeStr);
  if (!parsed) return [];
  const target = workbookSheets.find(
    (s) => s.name.trim().toLowerCase() === sheetName.trim().toLowerCase()
  );
  if (!target) return [];

  const out: Array<{ display: string; num: number }> = [];
  for (let r = parsed.row1; r <= parsed.row2; r++) {
    const rowObj = target.rows.find((row) => row.id === r);
    for (let c = parsed.col1; c <= parsed.col2; c++) {
      const colKey = ALL_COLUMN_LETTERS[c];
      const raw = rowObj ? String(rowObj[colKey] ?? '') : '';
      const ev = evaluateCell(raw, target.rows, new Set(), undefined, undefined, {
        rowId: r,
        colKey,
        workbookSheets,
        currentSheetName: target.name,
      });
      out.push({
        display: ev.display.trim(),
        num: ev.numericValue !== null && Number.isFinite(ev.numericValue) ? ev.numericValue : 0,
      });
    }
  }
  return out;
}

function readEvaluatedMatrix3x3(
  sheetName: string,
  rangeStr: string,
  workbookSheets: WorkbookSheetRef[]
): number[][] {
  const parsed = parseSimpleRange(rangeStr);
  if (!parsed) {
    return [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
  }
  const target = workbookSheets.find(
    (s) => s.name.trim().toLowerCase() === sheetName.trim().toLowerCase()
  );
  if (!target) {
    return [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
  }

  const matrix: number[][] = [];
  for (let r = parsed.row1; r <= parsed.row1 + 2; r++) {
    const rowObj = target.rows.find((row) => row.id === r);
    const rowVals: number[] = [];
    for (let c = parsed.col1; c <= parsed.col1 + 2; c++) {
      const colKey = ALL_COLUMN_LETTERS[c];
      const raw = rowObj ? String(rowObj[colKey] ?? '') : '';
      const ev = evaluateCell(raw, target.rows, new Set(), undefined, undefined, {
        rowId: r,
        colKey,
        workbookSheets,
        currentSheetName: target.name,
      });
      rowVals.push(ev.numericValue !== null && Number.isFinite(ev.numericValue) ? Math.round(ev.numericValue) : 0);
    }
    matrix.push(rowVals);
  }
  return matrix;
}

function formatCompactVal(val: number, unitSuffix = ''): string {
  const rounded = Math.abs(val) >= 1000
    ? `${(val / 1000).toFixed(1)}k`
    : Number.isInteger(val)
    ? String(val)
    : val.toFixed(1);
  if (unitSuffix === 'RM') return `RM${rounded}`;
  return `${rounded}${unitSuffix}`;
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const CHART_PALETTE = [
  '#179448', // Lembar Emerald
  '#0D9488', // Teal
  '#2563EB', // Royal Blue
  '#D97706', // Amber
  '#DC2626', // Rose Red
  '#7C3AED', // Indigo Violet
  '#0284C7', // Sky Blue
];

/**
 * Generates a live SVG chart dataURL driven directly by evaluated ranges from Calc_Data / workbook sheets.
 */
export function renderDynamicChartSvgDataUrl(
  binding: LembarDynamicChartBinding,
  workbookSheets: WorkbookSheetRef[]
): string {
  const W = 440;
  const H = 220;
  const accent1 = binding.accentColor || '#179448';
  const accent2 = binding.accentColor2 || '#0284C7';
  const unit = binding.unitSuffix || '';

  const headerSvg = `
    <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
    <rect x="1" y="1" width="${W - 2}" height="34" rx="9" fill="#F0FDF4"/>
    <line x1="1" y1="35" x2="${W - 1}" y2="35" stroke="#BBF7D0" stroke-width="1"/>
    <circle cx="16" cy="18" r="4.5" fill="${accent1}"/>
    <text x="27" y="21.5" font-family="system-ui,-apple-system,Segoe UI,Arial,sans-serif" font-size="11.5" font-weight="700" fill="#064E3B">${escSvg(binding.title)}</text>
    ${
      binding.subtitle
        ? `<text x="${W - 12}" y="21" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,Arial,sans-serif" font-size="9" font-weight="600" fill="#047857">${escSvg(binding.subtitle)}</text>`
        : ''
    }
  `;

  // 1. RISK MATRIX (3x3 Probability x Impact)
  if (binding.chartType === 'risk-matrix') {
    const mat = readEvaluatedMatrix3x3(
      binding.sheetName,
      binding.matrixRange || binding.valueRange,
      workbookSheets
    );
    const rowLabels = ['High', 'Medium', 'Low'];
    const colLabels = ['Low', 'Medium', 'High'];
    // Standard ISO 9001 3x3 Risk Heatmap colors [row=Prob High->Low][col=Impact Low->High]
    const cellColors = [
      ['#FEF08A', '#FDBA74', '#FCA5A5'], // High Prob: Med, High, Critical
      ['#BBF7D0', '#FEF08A', '#FDBA74'], // Med Prob: Low, Med, High
      ['#86EFAC', '#BBF7D0', '#FEF08A'], // Low Prob: Low, Low, Med
    ];
    const cellTextColors = [
      ['#854D0E', '#9A3412', '#991B1B'],
      ['#166534', '#854D0E', '#9A3412'],
      ['#14532D', '#166534', '#854D0E'],
    ];
    const cellTags = [
      ['Medium', 'High', 'Critical'],
      ['Low', 'Medium', 'High'],
      ['Low', 'Low', 'Medium'],
    ];

    const startX = 96;
    const startY = 48;
    const cellW = 104;
    const cellH = 44;
    let cellsSvg = '';

    for (let r = 0; r < 3; r++) {
      cellsSvg += `<text x="${startX - 10}" y="${startY + r * cellH + 26}" text-anchor="end" font-family="system-ui,Arial,sans-serif" font-size="10" font-weight="700" fill="#334155">${rowLabels[r]}</text>`;
      for (let c = 0; c < 3; c++) {
        const x = startX + c * cellW;
        const y = startY + r * cellH;
        const count = mat[r]?.[c] ?? 0;
        cellsSvg += `
          <rect x="${x + 2}" y="${y + 2}" width="${cellW - 4}" height="${cellH - 4}" rx="6" fill="${cellColors[r][c]}" stroke="#FFFFFF" stroke-width="1.5"/>
          <text x="${x + cellW / 2}" y="${y + 23}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="15" font-weight="800" fill="${cellTextColors[r][c]}">${count}</text>
          <text x="${x + cellW / 2}" y="${y + 35}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8" font-weight="600" fill="${cellTextColors[r][c]}">${cellTags[r][c]}</text>
        `;
      }
    }
    for (let c = 0; c < 3; c++) {
      const cx = startX + c * cellW + cellW / 2;
      cellsSvg += `<text x="${cx}" y="${startY + 3 * cellH + 15}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="10" font-weight="700" fill="#334155">${colLabels[c]}</text>`;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${headerSvg}
      <text x="18" y="118" transform="rotate(-90 18 118)" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#065F46">PROBABILITY</text>
      <text x="${startX + (3 * cellW) / 2}" y="${H - 8}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#065F46">IMPACT</text>
      ${cellsSvg}
    </svg>`;
    return svgToDataUrl(svg);
  }

  const labels = readEvaluatedRange(binding.sheetName, binding.labelRange, workbookSheets);
  const vals1 = readEvaluatedRange(binding.sheetName, binding.valueRange, workbookSheets);
  const vals2 = binding.valueRange2
    ? readEvaluatedRange(binding.sheetName, binding.valueRange2, workbookSheets)
    : [];

  const items = labels
    .map((lb, idx) => ({
      label: lb.display || `#${idx + 1}`,
      v1: Math.max(0, vals1[idx]?.num ?? 0),
      v2: Math.max(0, vals2[idx]?.num ?? 0),
    }))
    .filter((it) => it.label !== '');

  // 2. DONUT CHART
  if (binding.chartType === 'donut') {
    const total = items.reduce((acc, it) => acc + it.v1, 0);
    const cx = 115;
    const cy = 128;
    const R = 62;
    const r = 36;
    let angle = -Math.PI / 2;
    let arcsSvg = '';

    if (total <= 0) {
      arcsSvg = `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="#E2E8F0" stroke-width="${R - r}"/>`;
    } else {
      items.forEach((it, i) => {
        if (it.v1 <= 0) return;
        const frac = it.v1 / total;
        const sweep = frac * Math.PI * 2;
        const color = CHART_PALETTE[i % CHART_PALETTE.length];
        if (frac >= 0.999) {
          arcsSvg += `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="${color}" stroke-width="${R - r}"/>`;
        } else {
          const x1o = cx + R * Math.cos(angle);
          const y1o = cy + R * Math.sin(angle);
          const x2o = cx + R * Math.cos(angle + sweep);
          const y2o = cy + R * Math.sin(angle + sweep);
          const x1i = cx + r * Math.cos(angle + sweep);
          const y1i = cy + r * Math.sin(angle + sweep);
          const x2i = cx + r * Math.cos(angle);
          const y2i = cy + r * Math.sin(angle);
          const largeArc = sweep > Math.PI ? 1 : 0;
          const d = [
            `M ${x1o.toFixed(2)} ${y1o.toFixed(2)}`,
            `A ${R} ${R} 0 ${largeArc} 1 ${x2o.toFixed(2)} ${y2o.toFixed(2)}`,
            `L ${x1i.toFixed(2)} ${y1i.toFixed(2)}`,
            `A ${r} ${r} 0 ${largeArc} 0 ${x2i.toFixed(2)} ${y2i.toFixed(2)}`,
            'Z',
          ].join(' ');
          arcsSvg += `<path d="${d}" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>`;
        }
        angle += sweep;
      });
    }

    const legendStartY = Math.max(54, 128 - (items.length * 22) / 2);
    const legendSvg = items
      .slice(0, 6)
      .map((it, i) => {
        const y = legendStartY + i * 24;
        const color = CHART_PALETTE[i % CHART_PALETTE.length];
        const pct = total > 0 ? Math.round((it.v1 / total) * 100) : 0;
        const shortLb = it.label.length > 20 ? `${it.label.slice(0, 19)}…` : it.label;
        return `
          <rect x="206" y="${y}" width="10" height="10" rx="2.5" fill="${color}"/>
          <text x="222" y="${y + 8.5}" font-family="system-ui,Arial,sans-serif" font-size="10" font-weight="600" fill="#1E293B">${escSvg(shortLb)}</text>
          <text x="${W - 14}" y="${y + 8.5}" text-anchor="end" font-family="system-ui,Arial,sans-serif" font-size="10" font-weight="700" fill="#0F172A">${formatCompactVal(it.v1, unit)} (${pct}%)</text>
        `;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${headerSvg}
      ${arcsSvg}
      <text x="${cx}" y="${cy + 3}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="18" font-weight="800" fill="#064E3B">${formatCompactVal(total, unit)}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="600" fill="#64748B">JUMLAH</text>
      ${legendSvg}
    </svg>`;
    return svgToDataUrl(svg);
  }

  // 3. HORIZONTAL BAR CHART
  if (binding.chartType === 'horizontal-bar') {
    const shown = items.slice(0, 7);
    const maxVal = Math.max(1, ...shown.map((i) => i.v1));
    const labelW = 128;
    const barMaxW = W - labelW - 58;
    const rowStep = shown.length > 0 ? Math.min(25, Math.floor(162 / shown.length)) : 24;
    const startY = 48;

    const barsSvg = shown
      .map((it, idx) => {
        const y = startY + idx * rowStep;
        const barW = Math.max(4, Math.round((it.v1 / maxVal) * barMaxW));
        const color = CHART_PALETTE[idx % CHART_PALETTE.length];
        const shortLb = it.label.length > 18 ? `${it.label.slice(0, 17)}…` : it.label;
        return `
          <text x="${labelW - 8}" y="${y + 13}" text-anchor="end" font-family="system-ui,Arial,sans-serif" font-size="9.5" font-weight="600" fill="#334155">${escSvg(shortLb)}</text>
          <rect x="${labelW}" y="${y + 3}" width="${barMaxW}" height="13" rx="3.5" fill="#F1F5F9"/>
          <rect x="${labelW}" y="${y + 3}" width="${barW}" height="13" rx="3.5" fill="${color}"/>
          <text x="${labelW + barW + 6}" y="${y + 13}" font-family="system-ui,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#0F172A">${formatCompactVal(it.v1, unit)}</text>
        `;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${headerSvg}
      ${barsSvg}
    </svg>`;
    return svgToDataUrl(svg);
  }

  // 4. LINE / AREA CHART
  if (binding.chartType === 'line') {
    const shown = items.slice(0, 12);
    const padL = 40;
    const padR = 16;
    const padT = 54;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(unit === '%' ? 100 : 10, ...shown.map((i) => i.v1));
    const minVal = unit === '%' ? Math.min(60, ...shown.map((i) => i.v1)) : 0;
    const span = Math.max(1, maxVal - minVal);

    const pts = shown.map((it, idx) => {
      const x =
        shown.length > 1 ? padL + (idx / (shown.length - 1)) * plotW : padL + plotW / 2;
      const y = padT + plotH - ((it.v1 - minVal) / span) * plotH;
      return { x, y, label: it.label, v1: it.v1 };
    });

    const gridSvg = [0, 0.5, 1]
      .map((frac) => {
        const y = padT + plotH - frac * plotH;
        const gVal = Math.round(minVal + frac * span);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3,3"/>
          <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-family="system-ui,Arial,sans-serif" font-size="8.5" fill="#64748B">${gVal}${unit}</text>
        `;
      })
      .join('');

    const polyLine = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath =
      pts.length > 1
        ? `M ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts
            .map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(' L ')} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    const dotsAndLabels = pts
      .map((p) => {
        const shortLb = p.label.length > 5 ? p.label.slice(0, 5) : p.label;
        return `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#FFFFFF" stroke="${accent1}" stroke-width="2"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 7).toFixed(1)}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8" font-weight="700" fill="#065F46">${Math.round(p.v1)}</text>
          <text x="${p.x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="600" fill="#475569">${escSvg(shortLb)}</text>
        `;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${headerSvg}
      ${gridSvg}
      ${areaPath ? `<path d="${areaPath}" fill="${accent1}" fill-opacity="0.12"/>` : ''}
      ${polyLine ? `<polyline points="${polyLine}" fill="none" stroke="${accent1}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
      ${dotsAndLabels}
    </svg>`;
    return svgToDataUrl(svg);
  }

  // 5. GROUPED BAR CHART (2 series)
  if (binding.chartType === 'grouped-bar') {
    const shown = items.slice(0, 8);
    const padL = 36;
    const padR = 14;
    const padT = 62;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(1, ...shown.flatMap((i) => [i.v1, i.v2]));
    const slotW = shown.length > 0 ? plotW / shown.length : plotW;
    const barW = Math.max(8, Math.min(20, (slotW - 10) / 2));

    const legendSvg = `
      <rect x="26" y="42" width="9" height="9" rx="2" fill="${accent1}"/>
      <text x="39" y="50" font-family="system-ui,Arial,sans-serif" font-size="9" font-weight="700" fill="#334155">${escSvg(binding.series1Label || 'Siri 1')}</text>
      <rect x="132" y="42" width="9" height="9" rx="2" fill="${accent2}"/>
      <text x="145" y="50" font-family="system-ui,Arial,sans-serif" font-size="9" font-weight="700" fill="#334155">${escSvg(binding.series2Label || 'Siri 2')}</text>
    `;

    const gridSvg = [0, 0.5, 1]
      .map((frac) => {
        const y = padT + plotH - frac * plotH;
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3,3"/>
          <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-family="system-ui,Arial,sans-serif" font-size="8" fill="#64748B">${Math.round(frac * maxVal)}</text>
        `;
      })
      .join('');

    const barsSvg = shown
      .map((it, idx) => {
        const cx = padL + idx * slotW + slotW / 2;
        const h1 = Math.round((it.v1 / maxVal) * plotH);
        const h2 = Math.round((it.v2 / maxVal) * plotH);
        const y1 = padT + plotH - h1;
        const y2 = padT + plotH - h2;
        const shortLb = it.label.length > 8 ? `${it.label.slice(0, 7)}…` : it.label;
        return `
          <rect x="${(cx - barW - 1.5).toFixed(1)}" y="${y1}" width="${barW.toFixed(1)}" height="${h1}" rx="2.5" fill="${accent1}"/>
          <text x="${(cx - barW / 2 - 1.5).toFixed(1)}" y="${Math.max(padT - 2, y1 - 3)}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8" font-weight="700" fill="#065F46">${it.v1}</text>
          <rect x="${(cx + 1.5).toFixed(1)}" y="${y2}" width="${barW.toFixed(1)}" height="${h2}" rx="2.5" fill="${accent2}"/>
          <text x="${(cx + barW / 2 + 1.5).toFixed(1)}" y="${Math.max(padT - 2, y2 - 3)}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8" font-weight="700" fill="#1E3A8A">${it.v2}</text>
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="600" fill="#475569">${escSvg(shortLb)}</text>
        `;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${headerSvg}
      ${legendSvg}
      ${gridSvg}
      ${barsSvg}
    </svg>`;
    return svgToDataUrl(svg);
  }

  // 6. DEFAULT VERTICAL BAR CHART
  const shown = items.slice(0, 8);
  const padL = 42;
  const padR = 14;
  const padT = 52;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(1, ...shown.map((i) => i.v1));
  const slotW = shown.length > 0 ? plotW / shown.length : plotW;
  const barW = Math.max(14, Math.min(38, slotW - 14));

  const gridSvg = [0, 0.5, 1]
    .map((frac) => {
      const y = padT + plotH - frac * plotH;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3,3"/>
        <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-family="system-ui,Arial,sans-serif" font-size="8" fill="#64748B">${formatCompactVal(Math.round(frac * maxVal), unit)}</text>
      `;
    })
    .join('');

  const barsSvg = shown
    .map((it, idx) => {
      const cx = padL + idx * slotW + slotW / 2;
      const h = Math.max(2, Math.round((it.v1 / maxVal) * plotH));
      const y = padT + plotH - h;
      const color = CHART_PALETTE[idx % CHART_PALETTE.length];
      const shortLb = it.label.length > 10 ? `${it.label.slice(0, 9)}…` : it.label;
      return `
        <rect x="${(cx - barW / 2).toFixed(1)}" y="${y}" width="${barW.toFixed(1)}" height="${h}" rx="4" fill="${color}"/>
        <text x="${cx.toFixed(1)}" y="${Math.max(padT - 3, y - 4)}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="700" fill="#0F172A">${formatCompactVal(it.v1, unit)}</text>
        <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="8.5" font-weight="600" fill="#475569">${escSvg(shortLb)}</text>
      `;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    ${headerSvg}
    ${gridSvg}
    ${barsSvg}
  </svg>`;
  return svgToDataUrl(svg);
}
