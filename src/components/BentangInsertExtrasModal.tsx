import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { GitBranch, Sigma, Sparkles, X } from 'lucide-react';
import { BentangVisualElement } from '../types/pejabat';

export type InsertExtrasMode = 'equation' | 'symbol' | 'smartart';

interface BentangInsertExtrasModalProps {
  mode: InsertExtrasMode | null;
  onInsertTextBox: (text: string, fontSizePt?: number, label?: string) => void;
  onInsertSmartArt: (elements: Omit<BentangVisualElement, 'id'>[]) => void;
  onClose: () => void;
}

const SYMBOLS_LIST = [
  '©', '®', '™', '€', '£', '¥', 'RM', '°', '±', '×', '÷', '≠', '≈', '≤', '≥',
  '∞', '√', 'π', 'α', 'β', 'θ', 'Δ', 'Σ', 'Ω', '→', '←', '↑', '↓', '↔', '✓', '✕', '★', '●', '◆', '•', '§',
];

const EQUATIONS_LIST = [
  { label: 'Teorem Pythagoras', expr: 'a² + b² = c²' },
  { label: 'Formula Kuadratik', expr: 'x = (-b ± √(b² - 4ac)) / 2a' },
  { label: 'Luas Bulatan', expr: 'A = πr²' },
  { label: 'Purata Aritmetik', expr: 'x̄ = (1 / n) Σ xᵢ' },
  { label: 'Kadar Faedah Kompaun', expr: 'A = P(1 + r/n)ⁿᵗ' },
  { label: 'Hukum Newton II', expr: 'F = m × a' },
  { label: 'Tenaga Relativiti', expr: 'E = mc²' },
  { label: 'Peratus Perubahan', expr: '%Δ = ((Baru - Lama) / Lama) × 100%' },
];

type SmartArtTemplateId = 'process' | 'cycle' | 'hierarchy' | 'list';

export const BentangInsertExtrasModal: React.FC<BentangInsertExtrasModalProps> = ({
  mode,
  onInsertTextBox,
  onInsertSmartArt,
  onClose,
}) => {
  const [customEquation, setCustomEquation] = useState<string>('x = (-b ± √(b² - 4ac)) / 2a');
  const [smartTemplate, setSmartTemplate] = useState<SmartArtTemplateId>('process');
  const [smartStepsText, setSmartStepsText] = useState<string>('Perancangan, Pelaksanaan, Penilaian');

  if (!mode || typeof document === 'undefined') return null;

  const handleConfirmSmartArt = () => {
    const items = smartStepsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);
    const steps = items.length >= 2 ? items : ['Langkah 1', 'Langkah 2', 'Langkah 3'];
    const palette = ['#FA5500', '#040D54', '#234BFA', '#0F6B33', '#7C3AED'];
    const out: Omit<BentangVisualElement, 'id'>[] = [];

    if (smartTemplate === 'process') {
      const n = steps.length;
      const boxW = Math.min(22, Math.floor(72 / n));
      const gap = 4;
      const totalW = n * boxW + (n - 1) * gap;
      const startX = (100 - totalW) / 2;
      steps.forEach((step, idx) => {
        const x = startX + idx * (boxW + gap);
        out.push({
          name: `SmartArt Proses ${idx + 1}`,
          kind: 'shape',
          shapePresetId: 'rounded-rect',
          xPct: Number(x.toFixed(1)),
          yPct: 36,
          wPct: boxW,
          hPct: 24,
          fillColor: palette[idx % palette.length],
          borderColor: '#FFFFFF',
          borderWidth: 2,
          text: step,
          textColor: '#FFFFFF',
          fontSizePt: 14,
          bold: true,
          textAlign: 'center',
          verticalAlign: 'middle',
        });
        if (idx < n - 1) {
          out.push({
            name: `Panah Proses ${idx + 1}`,
            kind: 'shape',
            shapePresetId: 'arrow-right',
            xPct: Number((x + boxW + 0.5).toFixed(1)),
            yPct: 44,
            wPct: 3,
            hPct: 8,
            fillColor: '#64748B',
            borderColor: '#64748B',
            borderWidth: 0,
          });
        }
      });
    } else if (smartTemplate === 'cycle') {
      const n = steps.length;
      const cx = 42;
      const cy = 38;
      const rx = 25;
      const ry = 22;
      steps.forEach((step, idx) => {
        const angle = (idx / n) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * rx;
        const y = cy + Math.sin(angle) * ry;
        out.push({
          name: `SmartArt Kitaran ${idx + 1}`,
          kind: 'shape',
          shapePresetId: 'circle',
          xPct: Number(Math.max(4, Math.min(76, x)).toFixed(1)),
          yPct: Number(Math.max(8, Math.min(72, y)).toFixed(1)),
          wPct: 18,
          hPct: 22,
          fillColor: palette[idx % palette.length],
          borderColor: '#FFFFFF',
          borderWidth: 2,
          text: step,
          textColor: '#FFFFFF',
          fontSizePt: 12,
          bold: true,
          textAlign: 'center',
          verticalAlign: 'middle',
        });
      });
    } else if (smartTemplate === 'hierarchy') {
      out.push({
        name: 'Carta Organisasi Utama',
        kind: 'shape',
        shapePresetId: 'rounded-rect',
        xPct: 37,
        yPct: 16,
        wPct: 26,
        hPct: 18,
        fillColor: '#040D54',
        borderColor: '#FFFFFF',
        borderWidth: 2,
        text: steps[0],
        textColor: '#FFFFFF',
        fontSizePt: 14,
        bold: true,
        textAlign: 'center',
        verticalAlign: 'middle',
      });
      const subs = steps.slice(1);
      const n = subs.length;
      const w = Math.min(24, Math.floor(76 / Math.max(1, n)));
      const gap = 5;
      const startX = (100 - (n * w + (n - 1) * gap)) / 2;
      subs.forEach((step, idx) => {
        out.push({
          name: `Sub Unit ${idx + 1}`,
          kind: 'shape',
          shapePresetId: 'rounded-rect',
          xPct: Number((startX + idx * (w + gap)).toFixed(1)),
          yPct: 54,
          wPct: w,
          hPct: 20,
          fillColor: palette[(idx + 1) % palette.length],
          borderColor: '#FFFFFF',
          borderWidth: 2,
          text: step,
          textColor: '#FFFFFF',
          fontSizePt: 13,
          bold: true,
          textAlign: 'center',
          verticalAlign: 'middle',
        });
      });
    } else {
      steps.forEach((step, idx) => {
        out.push({
          name: `Senarai ${idx + 1}`,
          kind: 'shape',
          shapePresetId: 'rounded-rect',
          xPct: 14,
          yPct: Number((18 + idx * 15).toFixed(1)),
          wPct: 72,
          hPct: 12,
          fillColor: palette[idx % palette.length],
          borderColor: '#FFFFFF',
          borderWidth: 1.5,
          text: `${idx + 1}. ${step}`,
          textColor: '#FFFFFF',
          fontSizePt: 13,
          bold: true,
          textAlign: 'left',
          verticalAlign: 'middle',
        });
      });
    }

    onInsertSmartArt(out);
    onClose();
  };

  return createPortal(
    <div
      onClick={onClose}
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[270] bg-[#040D54]/45 backdrop-blur-xs flex items-center justify-center p-3 select-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[86vh] bg-white border-2 border-[#FA5500] rounded-[24px] shadow-[0_24px_60px_rgba(4,13,84,0.32)] overflow-hidden flex flex-col"
      >
        <div className="bg-gradient-to-r from-[#040D54] to-[#FA5500] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {mode === 'equation' ? (
              <Sigma className="w-4 h-4 text-orange-200" />
            ) : mode === 'smartart' ? (
              <GitBranch className="w-4 h-4 text-orange-200" />
            ) : (
              <Sparkles className="w-4 h-4 text-orange-200" />
            )}
            <span className="text-sm font-extrabold">
              {mode === 'equation'
                ? 'Sisip Persamaan Matematik'
                : mode === 'symbol'
                ? 'Sisip Simbol Khas'
                : 'Sisip Rajah SmartArt'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white hover:text-[#040D54] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {mode === 'symbol' && (
            <div className="grid grid-cols-6 gap-2">
              {SYMBOLS_LIST.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    onInsertTextBox(sym, 28, `Simbol ${sym}`);
                    onClose();
                  }}
                  className="aspect-square rounded-xl border border-orange-200 bg-orange-50/40 hover:bg-[#FA5500] hover:text-white text-lg font-bold text-[#040D54] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {sym}
                </button>
              ))}
            </div>
          )}

          {mode === 'equation' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-[#040D54]">
                  Tulis Persamaan Tersuai
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customEquation}
                    onChange={(e) => setCustomEquation(e.target.value)}
                    className="flex-1 min-h-[38px] px-3 rounded-xl border border-orange-300 text-xs font-bold text-[#040D54]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customEquation.trim()) {
                        onInsertTextBox(customEquation.trim(), 20, 'Persamaan');
                        onClose();
                      }
                    }}
                    className="min-h-[38px] px-4 rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Sisip
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#C93F00]">
                  Templat Persamaan Pantas
                </span>
                <div className="space-y-1.5">
                  {EQUATIONS_LIST.map((eq) => (
                    <button
                      key={eq.label}
                      type="button"
                      onClick={() => {
                        onInsertTextBox(eq.expr, 20, eq.label);
                        onClose();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl border border-orange-200 bg-orange-50/40 hover:bg-orange-100 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-[11px] font-bold text-slate-600">{eq.label}</span>
                      <span className="text-xs font-extrabold text-[#040D54] font-mono">
                        {eq.expr}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'smartart' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'process', label: 'Aliran Proses →' },
                    { id: 'cycle', label: 'Kitaran ↻' },
                    { id: 'hierarchy', label: 'Carta Organisasi' },
                    { id: 'list', label: 'Senarai Blok' },
                  ] as const
                ).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSmartTemplate(tpl.id)}
                    className={`min-h-[40px] px-3 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      smartTemplate === tpl.id
                        ? 'bg-[#FA5500] text-white border-[#C93F00]'
                        : 'bg-white text-[#040D54] border-orange-200 hover:bg-orange-50'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>

              <label className="block space-y-1">
                <span className="block text-xs font-extrabold text-[#040D54]">
                  Teks Nod (pisahkan dengan koma)
                </span>
                <textarea
                  rows={3}
                  value={smartStepsText}
                  onChange={(e) => setSmartStepsText(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-orange-300 text-xs font-bold text-[#040D54]"
                />
              </label>

              <button
                type="button"
                onClick={handleConfirmSmartArt}
                className="w-full min-h-[40px] rounded-xl bg-[#FA5500] hover:bg-[#C93F00] text-white text-xs font-extrabold cursor-pointer"
              >
                Sisip SmartArt ke Slaid
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
