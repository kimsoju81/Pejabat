import { KadLayoutVariant } from '../types/pejabat';

export type KadMotifKey =
  | 'islamic-dome'
  | 'songket-rebung'
  | 'naskh-minimal'
  | 'hindu-mandala'
  | 'buddha-lotus'
  | 'christian-cross'
  | 'ketupat-pelita'
  | 'syawal-star'
  | 'aidiladha-mosque'
  | 'aidiladha-minimal'
  | 'deepavali-diya'
  | 'christmas-pine'
  | 'cny-lantern'
  | 'gawai-pua'
  | 'kaamatan-paddy'
  | 'blank-clean'
  | 'birthday-balloons'
  | 'birthday-pastel'
  | 'birthday-brutal'
  | 'anniversary-gold'
  | 'anniversary-floral'
  | 'anniversary-minimal'
  | 'akikah-cradle'
  | 'tahlil-geo'
  | 'korban-arch'
  | 'kesyukuran-star'
  | 'akad-monogram'
  | 'doa-selamat';

function escAttr(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates an emblem/header SVG inline motif unique to each of the 28 templates.
 * Used inside the generated HTML card (cover + hero + footer) without any external URLs.
 */
export function buildKadEmblemSvg(
  motifKey: KadMotifKey,
  accent: string,
  secondary: string,
  size = 64
): string {
  const a = escAttr(accent);
  const s = escAttr(secondary);
  const w = size;
  const h = size;

  switch (motifKey) {
    case 'islamic-dome':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 8 L42 15 M40 15 C32 23 20 30 20 44 V66 H60 V44 C60 30 48 23 40 15 Z" stroke="${a}" stroke-width="2" fill="${s}" fill-opacity="0.18"/>
        <path d="M40 24 C34 30 28 36 28 45 V66 H52 V45 C52 36 46 30 40 24 Z" stroke="${a}" stroke-width="1.3" stroke-dasharray="2 2"/>
        <circle cx="40" cy="44" r="5" fill="${a}" fill-opacity="0.85"/>
        <path d="M12 66 H68" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <path d="M36 9 A4 4 0 1 0 44 9 A3 3 0 1 1 36 9 Z" fill="${a}"/>
      </svg>`;

    case 'songket-rebung':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 10 L62 66 H18 Z" stroke="${a}" stroke-width="2" fill="${a}" fill-opacity="0.12"/>
        <path d="M40 22 L53 60 H27 Z" stroke="${a}" stroke-width="1.5"/>
        <path d="M40 34 L46 54 H34 Z" fill="${a}" fill-opacity="0.72"/>
        <path d="M14 66 Q26 52 40 66 Q54 52 66 66" stroke="${s}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="40" cy="10" r="3" fill="${a}"/>
        <circle cx="18" cy="66" r="2.5" fill="${a}"/>
        <circle cx="62" cy="66" r="2.5" fill="${a}"/>
      </svg>`;

    case 'naskh-minimal':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <rect x="26" y="26" width="28" height="28" transform="rotate(45 40 40)" stroke="${a}" stroke-width="1.5" fill="${s}" fill-opacity="0.15"/>
        <rect x="26" y="26" width="28" height="28" stroke="${a}" stroke-width="1.5"/>
        <circle cx="40" cy="40" r="4.5" fill="${a}"/>
      </svg>`;

    case 'hindu-mandala':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="1.5" stroke-dasharray="3 2"/>
        <path d="M40 12 C48 26 48 34 40 40 C32 34 32 26 40 12 Z" fill="${s}" fill-opacity="0.85" stroke="${a}" stroke-width="1.2"/>
        <path d="M40 68 C48 54 48 46 40 40 C32 46 32 54 40 68 Z" fill="${s}" fill-opacity="0.85" stroke="${a}" stroke-width="1.2"/>
        <path d="M12 40 C26 32 34 32 40 40 C34 48 26 48 12 40 Z" fill="${a}" fill-opacity="0.8" stroke="${s}" stroke-width="1"/>
        <path d="M68 40 C54 32 46 32 40 40 C46 48 54 48 68 40 Z" fill="${a}" fill-opacity="0.8" stroke="${s}" stroke-width="1"/>
        <path d="M20 20 C33 23 38 28 40 40 C28 38 23 33 20 20 Z" fill="${a}" fill-opacity="0.4"/>
        <path d="M60 20 C47 23 42 28 40 40 C52 38 57 33 60 20 Z" fill="${a}" fill-opacity="0.4"/>
        <path d="M20 60 C33 57 38 52 40 40 C28 42 23 47 20 60 Z" fill="${a}" fill-opacity="0.4"/>
        <path d="M60 60 C47 57 42 52 40 40 C52 42 57 47 60 60 Z" fill="${a}" fill-opacity="0.4"/>
        <circle cx="40" cy="40" r="6" fill="${s}" stroke="${a}" stroke-width="1.5"/>
      </svg>`;

    case 'buddha-lotus':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 16 C49 28 49 44 40 54 C31 44 31 28 40 16 Z" fill="${s}" fill-opacity="0.7" stroke="${a}" stroke-width="1.3"/>
        <path d="M24 28 C36 30 42 42 40 54 C28 52 20 40 24 28 Z" fill="${s}" fill-opacity="0.48" stroke="${a}" stroke-width="1.2"/>
        <path d="M56 28 C44 30 38 42 40 54 C52 52 60 40 56 28 Z" fill="${s}" fill-opacity="0.48" stroke="${a}" stroke-width="1.2"/>
        <path d="M13 44 C26 42 36 46 40 54 C26 56 16 54 13 44 Z" fill="${a}" fill-opacity="0.28" stroke="${a}" stroke-width="1.1"/>
        <path d="M67 44 C54 42 44 46 40 54 C54 56 64 54 67 44 Z" fill="${a}" fill-opacity="0.28" stroke="${a}" stroke-width="1.1"/>
        <path d="M16 62 Q40 56 64 62" stroke="${a}" stroke-width="1.2" stroke-linecap="round"/>
      </svg>`;

    case 'christian-cross':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 12 V66 M24 28 H56" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M28 58 Q16 50 18 36 Q28 40 28 58 Z" stroke="${s}" stroke-width="1.3" fill="${s}" fill-opacity="0.24"/>
        <path d="M52 58 Q64 50 62 36 Q52 40 52 58 Z" stroke="${s}" stroke-width="1.3" fill="${s}" fill-opacity="0.24"/>
        <circle cx="40" cy="28" r="3" fill="${s}"/>
      </svg>`;

    case 'ketupat-pelita':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 12 L40 22" stroke="${a}" stroke-width="1.8"/>
        <path d="M40 22 L60 42 L40 62 L20 42 Z" fill="${s}" fill-opacity="0.28" stroke="${a}" stroke-width="2"/>
        <path d="M30 32 L50 52 M30 52 L50 32" stroke="${a}" stroke-width="1.4"/>
        <path d="M34 62 L28 73 M46 62 L52 73" stroke="${a}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M16 18 A8 8 0 1 0 26 28 A6 6 0 1 1 16 18 Z" fill="${a}"/>
        <circle cx="64" cy="22" r="2.6" fill="${a}"/>
      </svg>`;

    case 'syawal-star':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <rect x="22" y="22" width="36" height="36" rx="2" stroke="${a}" stroke-width="1.6" fill="${s}" fill-opacity="0.22"/>
        <rect x="22" y="22" width="36" height="36" rx="2" transform="rotate(45 40 40)" stroke="${a}" stroke-width="1.6" fill="${a}" fill-opacity="0.14"/>
        <circle cx="40" cy="40" r="8" stroke="${a}" stroke-width="1.3" fill="${s}" fill-opacity="0.45"/>
      </svg>`;

    case 'aidiladha-mosque':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M14 64 V34 M14 26 L11 34 H17 Z" stroke="${a}" stroke-width="1.8" fill="${a}" fill-opacity="0.5"/>
        <path d="M66 64 V34 M66 26 L63 34 H69 Z" stroke="${a}" stroke-width="1.8" fill="${a}" fill-opacity="0.5"/>
        <path d="M22 64 V48 C22 36 32 28 40 20 C48 28 58 36 58 48 V64 Z" stroke="${a}" stroke-width="2" fill="${s}" fill-opacity="0.25"/>
        <path d="M35 64 V54 C35 49 45 49 45 54 V64" stroke="${a}" stroke-width="1.5"/>
        <path d="M36 12 A4 4 0 1 0 44 12 A3 3 0 1 1 36 12 Z" fill="${a}"/>
        <path d="M10 64 H70" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;

    case 'aidiladha-minimal':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M36 14 A22 22 0 1 0 60 52 A17 17 0 1 1 36 14 Z" fill="${a}" fill-opacity="0.88"/>
        <path d="M56 26 L58 31 L63 33 L58 35 L56 40 L54 35 L49 33 L54 31 Z" fill="${s}"/>
      </svg>`;

    case 'deepavali-diya':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="30" stroke="${s}" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.65"/>
        <path d="M40 16 C47 26 48 34 40 38 C32 34 33 26 40 16 Z" fill="#f59e0b"/>
        <path d="M40 23 C43 29 43 34 40 36 C37 34 37 29 40 23 Z" fill="#fef08a"/>
        <path d="M16 44 Q40 36 64 44 C60 60 50 64 40 64 C30 64 20 60 16 44 Z" fill="${a}" stroke="${s}" stroke-width="1.8"/>
        <path d="M24 49 Q40 44 56 49" stroke="${s}" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="40" cy="56" r="2.6" fill="#fef08a"/>
      </svg>`;

    case 'christmas-pine':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 10 L42 16 L48 16 L43 20 L45 26 L40 22 L35 26 L37 20 L32 16 L38 16 Z" fill="#fbbf24"/>
        <path d="M40 22 L54 38 H26 Z" fill="${a}" stroke="${s}" stroke-width="1"/>
        <path d="M40 34 L59 50 H21 Z" fill="${a}"/>
        <path d="M40 45 L64 62 H16 Z" fill="${a}"/>
        <rect x="35" y="62" width="10" height="8" rx="1" fill="#78350f"/>
        <circle cx="34" cy="44" r="2.8" fill="#dc2626"/>
        <circle cx="47" cy="46" r="2.8" fill="#fbbf24"/>
        <circle cx="30" cy="56" r="2.8" fill="#fbbf24"/>
        <circle cx="49" cy="57" r="2.8" fill="#dc2626"/>
      </svg>`;

    case 'cny-lantern':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 8 V18" stroke="${s}" stroke-width="2"/>
        <rect x="30" y="18" width="20" height="5" rx="1.5" fill="${s}"/>
        <ellipse cx="40" cy="40" rx="22" ry="18" fill="${a}" stroke="${s}" stroke-width="1.8"/>
        <path d="M40 22 V58 M28 24 C23 36 23 44 28 56 M52 24 C57 36 57 44 52 56" stroke="${s}" stroke-width="1.3" opacity="0.85"/>
        <rect x="31" y="57" width="18" height="5" rx="1.5" fill="${s}"/>
        <path d="M40 62 V74 M35 62 L32 72 M45 62 L48 72" stroke="${s}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    case 'gawai-pua':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 10 L62 24 L56 58 L40 70 L24 58 L18 24 Z" fill="${a}" fill-opacity="0.16" stroke="${a}" stroke-width="2.2"/>
        <path d="M40 18 L52 30 L40 42 L28 30 Z" fill="${s}" stroke="${a}" stroke-width="1.5"/>
        <path d="M40 38 L52 50 L40 62 L28 50 Z" fill="${a}" fill-opacity="0.8" stroke="${s}" stroke-width="1.2"/>
        <circle cx="40" cy="30" r="3.5" fill="${a}"/>
        <circle cx="40" cy="50" r="3.5" fill="${s}"/>
        <path d="M12 40 H20 M60 40 H68" stroke="${s}" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;

    case 'kaamatan-paddy':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 68 C40 48 34 30 22 14" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <path d="M40 68 C40 48 46 30 58 14" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <path d="M40 68 V18" stroke="${s}" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="40" cy="20" rx="3.5" ry="6" fill="${s}"/>
        <ellipse cx="33" cy="26" rx="3" ry="5.5" transform="rotate(-28 33 26)" fill="${s}"/>
        <ellipse cx="47" cy="26" rx="3" ry="5.5" transform="rotate(28 47 26)" fill="${s}"/>
        <ellipse cx="26" cy="28" rx="3" ry="5.5" transform="rotate(-38 26 28)" fill="${a}"/>
        <ellipse cx="54" cy="28" rx="3" ry="5.5" transform="rotate(38 54 28)" fill="${a}"/>
        <ellipse cx="31" cy="39" rx="3" ry="5.5" transform="rotate(-30 31 39)" fill="${s}"/>
        <ellipse cx="49" cy="39" rx="3" ry="5.5" transform="rotate(30 49 39)" fill="${s}"/>
        <path d="M22 68 H58" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;

    case 'blank-clean':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <rect x="20" y="20" width="40" height="40" rx="6" stroke="${a}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <path d="M32 40 H48 M40 32 V48" stroke="${a}" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`;

    case 'birthday-balloons':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <ellipse cx="28" cy="28" rx="13" ry="16" fill="#f472b6"/>
        <ellipse cx="52" cy="24" rx="12" ry="15" fill="#38bdf8"/>
        <ellipse cx="40" cy="38" rx="12" ry="14" fill="#fbbf24"/>
        <path d="M28 44 Q32 58 40 70 M52 39 Q48 56 40 70 M40 52 V70" stroke="#64748b" stroke-width="1.4"/>
        <circle cx="16" cy="54" r="3" fill="#34d399"/>
        <rect x="58" y="48" width="6" height="6" rx="1" transform="rotate(25 58 48)" fill="#a855f7"/>
      </svg>`;

    case 'birthday-pastel':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <rect x="18" y="44" width="44" height="22" rx="5" fill="${s}" fill-opacity="0.45" stroke="${a}" stroke-width="1.6"/>
        <path d="M18 52 Q26 57 34 52 Q42 57 50 52 Q58 57 62 52" stroke="${a}" stroke-width="1.5" fill="none"/>
        <rect x="28" y="34" width="24" height="10" rx="3" fill="${a}" fill-opacity="0.28" stroke="${a}" stroke-width="1.4"/>
        <path d="M40 24 V34" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <path d="M40 15 C44 20 43 24 40 25 C37 24 36 20 40 15 Z" fill="#fb923c"/>
      </svg>`;

    case 'birthday-brutal':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M44 8 L22 44 H39 L34 72 L58 34 H41 Z" fill="${a}" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="18" cy="20" r="5" fill="${s}" stroke="#111111" stroke-width="2.5"/>
        <rect x="56" y="54" width="12" height="12" transform="rotate(14 56 54)" fill="#facc15" stroke="#111111" stroke-width="2.5"/>
      </svg>`;

    case 'anniversary-gold':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="24" stroke="${a}" stroke-width="1.8" fill="${a}" fill-opacity="0.1"/>
        <circle cx="40" cy="40" r="19" stroke="${a}" stroke-width="1" stroke-dasharray="2 2"/>
        <circle cx="34" cy="40" r="9" stroke="${a}" stroke-width="2"/>
        <circle cx="46" cy="40" r="9" stroke="${s}" stroke-width="2"/>
      </svg>`;

    case 'anniversary-floral':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M40 66 C28 52 20 46 20 34 C20 26 26 20 33 20 C37 20 40 23 40 27 C40 23 43 20 47 20 C54 20 60 26 60 34 C60 46 52 52 40 66 Z" fill="${a}" fill-opacity="0.22" stroke="${a}" stroke-width="1.8"/>
        <path d="M16 60 Q26 48 34 62" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M64 60 Q54 48 46 62" stroke="${s}" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="40" cy="39" r="4" fill="${a}"/>
      </svg>`;

    case 'anniversary-minimal':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M16 40 H64" stroke="${a}" stroke-width="1.4"/>
        <circle cx="28" cy="40" r="5" fill="${s}"/>
        <circle cx="40" cy="40" r="7" fill="none" stroke="${a}" stroke-width="1.8"/>
        <circle cx="52" cy="40" r="5" fill="${a}"/>
      </svg>`;

    case 'akikah-cradle':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M28 18 A12 12 0 1 0 42 36 A9 9 0 1 1 28 18 Z" fill="${a}"/>
        <path d="M54 18 L56 23 L61 25 L56 27 L54 32 L52 27 L47 25 L52 23 Z" fill="${s}"/>
        <path d="M18 48 C18 62 62 62 62 48 Z" fill="${s}" fill-opacity="0.35" stroke="${a}" stroke-width="1.8"/>
        <path d="M24 62 Q40 70 56 62" stroke="${a}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    case 'tahlil-geo':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="1.2" opacity="0.7"/>
        <rect x="24" y="24" width="32" height="32" stroke="${a}" stroke-width="1.3"/>
        <rect x="24" y="24" width="32" height="32" transform="rotate(45 40 40)" stroke="${s}" stroke-width="1.3"/>
        <circle cx="40" cy="40" r="5" stroke="${a}" stroke-width="1.2"/>
      </svg>`;

    case 'korban-arch':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M20 62 V38 C20 26 40 16 40 16 C40 16 60 26 60 38 V62 Z" stroke="${a}" stroke-width="1.8" fill="${s}" fill-opacity="0.22"/>
        <path d="M36 28 A8 8 0 1 0 46 42 A6 6 0 1 1 36 28 Z" fill="${a}"/>
        <path d="M14 62 H66" stroke="${a}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    case 'kesyukuran-star':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <polygon points="40,12 48,30 68,30 52,42 58,62 40,50 22,62 28,42 12,30 32,30" stroke="${a}" stroke-width="1.6" fill="${s}" fill-opacity="0.2"/>
        <circle cx="40" cy="39" r="6" fill="${a}"/>
      </svg>`;

    case 'akad-monogram':
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <circle cx="40" cy="40" r="26" stroke="${a}" stroke-width="1.5"/>
        <circle cx="40" cy="40" r="21" stroke="${s}" stroke-width="1"/>
        <path d="M40 24 C46 31 50 36 50 42 C50 48 45 52 40 52 C35 52 30 48 30 42 C30 36 34 31 40 24 Z" fill="${s}" fill-opacity="0.28" stroke="${a}" stroke-width="1.4"/>
      </svg>`;

    case 'doa-selamat':
    default:
      return `<svg width="${w}" height="${h}" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <path d="M22 58 V36 C22 24 40 16 40 16 C40 16 58 24 58 36 V58" stroke="${a}" stroke-width="1.8" fill="${s}" fill-opacity="0.18"/>
        <path d="M28 58 V40 C28 32 40 26 40 26 C40 26 52 32 52 40 V58" stroke="${a}" stroke-width="1.2"/>
        <path d="M14 58 H66" stroke="${a}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="40" cy="42" r="4" fill="${a}"/>
      </svg>`;
  }
}

/**
 * Generates decorative SVG divider ribbon placed between sections inside the card HTML.
 */
export function buildKadDividerSvg(
  motifKey: KadMotifKey,
  accent: string,
  secondary: string
): string {
  const a = escAttr(accent);
  const s = escAttr(secondary);
  if (motifKey === 'blank-clean' || motifKey === 'anniversary-minimal') {
    return `<div class="motif-divider" aria-hidden="true"><svg viewBox="0 0 240 12" width="160" height="8" fill="none"><line x1="20" y1="6" x2="220" y2="6" stroke="${a}" stroke-width="1" opacity="0.45"/></svg></div>`;
  }
  if (motifKey === 'birthday-brutal') {
    return `<div class="motif-divider" aria-hidden="true"><svg viewBox="0 0 240 18" width="180" height="14" fill="none"><rect x="10" y="6" width="84" height="6" fill="#111"/><rect x="108" y="2" width="24" height="14" transform="rotate(8 120 9)" fill="${a}" stroke="#111" stroke-width="2"/><rect x="146" y="6" width="84" height="6" fill="#111"/></svg></div>`;
  }
  if (motifKey === 'gawai-pua' || motifKey === 'kaamatan-paddy') {
    return `<div class="motif-divider" aria-hidden="true"><svg viewBox="0 0 260 20" width="200" height="16" fill="none"><path d="M0 10 H92 M168 10 H260" stroke="${a}" stroke-width="1.6"/><polygon points="104,10 112,3 120,10 112,17" fill="${s}" stroke="${a}" stroke-width="1"/><polygon points="122,10 130,1 138,10 130,19" fill="${a}"/><polygon points="140,10 148,3 156,10 148,17" fill="${s}" stroke="${a}" stroke-width="1"/></svg></div>`;
  }
  return `<div class="motif-divider" aria-hidden="true"><svg viewBox="0 0 240 20" width="180" height="15" fill="none">
    <path d="M12 10 H96" stroke="${a}" stroke-width="1.2" opacity="0.65"/>
    <path d="M144 10 H228" stroke="${a}" stroke-width="1.2" opacity="0.65"/>
    <path d="M120 3 L127 10 L120 17 L113 10 Z" fill="${s}" fill-opacity="0.35" stroke="${a}" stroke-width="1.3"/>
    <circle cx="104" cy="10" r="2.2" fill="${a}"/>
    <circle cx="136" cy="10" r="2.2" fill="${a}"/>
  </svg></div>`;
}

/**
 * Generates background corner SVG artwork placed at top corners of the card.
 */
export function buildKadCornerDecorSvg(
  motifKey: KadMotifKey,
  accent: string,
  secondary: string
): string {
  const a = escAttr(accent);
  const s = escAttr(secondary);

  if (motifKey === 'blank-clean' || motifKey === 'aidiladha-minimal' || motifKey === 'anniversary-minimal') {
    return '';
  }

  if (motifKey === 'birthday-balloons') {
    return `<div class="motif-layer" aria-hidden="true">
      <svg class="motif-top-left" viewBox="0 0 120 140" fill="none">
        <ellipse cx="34" cy="36" rx="20" ry="24" fill="#f472b6" opacity="0.82"/>
        <path d="M34 60 Q28 92 40 122" stroke="#94a3b8" stroke-width="1.4"/>
        <ellipse cx="70" cy="28" rx="16" ry="20" fill="#38bdf8" opacity="0.82"/>
        <path d="M70 48 Q74 82 64 114" stroke="#94a3b8" stroke-width="1.4"/>
        <rect x="86" y="54" width="8" height="8" rx="2" transform="rotate(24 86 54)" fill="#fbbf24"/>
      </svg>
      <svg class="motif-top-right" viewBox="0 0 120 140" fill="none">
        <ellipse cx="80" cy="36" rx="20" ry="24" fill="#fbbf24" opacity="0.85"/>
        <path d="M80 60 Q86 92 74 122" stroke="#94a3b8" stroke-width="1.4"/>
        <ellipse cx="44" cy="28" rx="15" ry="18" fill="#a78bfa" opacity="0.82"/>
        <circle cx="24" cy="64" r="5" fill="#34d399"/>
      </svg>
    </div>`;
  }

  if (motifKey === 'christmas-pine') {
    return `<div class="motif-layer" aria-hidden="true">
      <svg class="motif-top-left" viewBox="0 0 110 110" fill="none">
        <path d="M40 16 V64 M16 40 H64 M23 23 L57 57 M57 23 L23 57" stroke="#ffffff" stroke-width="2" opacity="0.72"/>
        <circle cx="76" cy="28" r="3" fill="#ffffff" opacity="0.75"/>
        <circle cx="24" cy="82" r="3.5" fill="#fbbf24" opacity="0.85"/>
      </svg>
      <svg class="motif-top-right" viewBox="0 0 110 110" fill="none">
        <path d="M70 18 V58 M50 38 H90 M56 24 L84 52 M84 24 L56 52" stroke="#ffffff" stroke-width="1.8" opacity="0.65"/>
        <path d="M22 14 Q36 32 50 14 Q36 4 22 14 Z" fill="#dc2626" opacity="0.7"/>
      </svg>
    </div>`;
  }

  if (motifKey === 'cny-lantern') {
    return `<div class="motif-layer" aria-hidden="true">
      <svg class="motif-top-left" viewBox="0 0 110 110" fill="none">
        <path d="M0 24 Q24 14 36 32 Q52 20 68 38" stroke="${s}" stroke-width="1.8" opacity="0.55"/>
        <circle cx="28" cy="22" r="6" fill="#fda4af" opacity="0.8"/>
        <circle cx="48" cy="28" r="5" fill="#fecdd3" opacity="0.85"/>
        <ellipse cx="26" cy="64" rx="11" ry="10" fill="${a}" stroke="${s}" stroke-width="1.4" opacity="0.82"/>
      </svg>
      <svg class="motif-top-right" viewBox="0 0 110 110" fill="none">
        <path d="M110 24 Q86 14 74 32 Q58 20 42 38" stroke="${s}" stroke-width="1.8" opacity="0.55"/>
        <ellipse cx="84" cy="60" rx="11" ry="10" fill="${a}" stroke="${s}" stroke-width="1.4" opacity="0.82"/>
        <circle cx="78" cy="22" r="5" fill="#fda4af" opacity="0.8"/>
      </svg>
    </div>`;
  }

  if (motifKey === 'deepavali-diya' || motifKey === 'hindu-mandala') {
    return `<div class="motif-layer" aria-hidden="true">
      <svg class="motif-top-left" viewBox="0 0 110 110" fill="none">
        <circle cx="12" cy="12" r="44" stroke="${s}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.5"/>
        <circle cx="12" cy="12" r="28" stroke="${a}" stroke-width="1.3" opacity="0.55"/>
        <circle cx="12" cy="12" r="14" fill="${s}" opacity="0.35"/>
      </svg>
      <svg class="motif-top-right" viewBox="0 0 110 110" fill="none">
        <circle cx="98" cy="12" r="44" stroke="${s}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.5"/>
        <circle cx="98" cy="12" r="28" stroke="${a}" stroke-width="1.3" opacity="0.55"/>
        <circle cx="98" cy="12" r="14" fill="${s}" opacity="0.35"/>
      </svg>
    </div>`;
  }

  if (motifKey === 'gawai-pua' || motifKey === 'kaamatan-paddy') {
    return `<div class="motif-layer" aria-hidden="true">
      <svg class="motif-top-left" viewBox="0 0 110 110" fill="none">
        <path d="M0 0 L52 0 L0 52 Z" fill="${a}" opacity="0.16"/>
        <path d="M0 16 L36 16 L16 36 Z" stroke="${s}" stroke-width="1.5" opacity="0.7"/>
      </svg>
      <svg class="motif-top-right" viewBox="0 0 110 110" fill="none">
        <path d="M110 0 L58 0 L110 52 Z" fill="${a}" opacity="0.16"/>
        <path d="M110 16 L74 16 L94 36 Z" stroke="${s}" stroke-width="1.5" opacity="0.7"/>
      </svg>
    </div>`;
  }

  return `<div class="motif-layer" aria-hidden="true">
    <svg class="motif-top-left" viewBox="0 0 90 90" fill="none">
      <path d="M10 44 V10 H44" stroke="${a}" stroke-width="1.8" opacity="0.55"/>
      <path d="M18 32 V18 H32" stroke="${s}" stroke-width="1.1" opacity="0.5"/>
      <circle cx="18" cy="18" r="2.2" fill="${a}" opacity="0.7"/>
    </svg>
    <svg class="motif-top-right" viewBox="0 0 90 90" fill="none">
      <path d="M80 44 V10 H46" stroke="${a}" stroke-width="1.8" opacity="0.55"/>
      <path d="M72 32 V18 H58" stroke="${s}" stroke-width="1.1" opacity="0.5"/>
      <circle cx="72" cy="18" r="2.2" fill="${a}" opacity="0.7"/>
    </svg>
  </div>`;
}

export interface KadThumbInput {
  id: string;
  name: string;
  shortTag: string;
  layoutVariant: KadLayoutVariant;
  motifKey: KadMotifKey;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  cardBg: string;
  inkColor: string;
  isDark: boolean;
  openingText?: string;
}

/**
 * Generates a distinct, high-craft inline SVG card thumbnail reflecting
 * each template's real layoutVariant, motif, palette, and Arabic khat (if any).
 * Used in the main Templat module grid & preview modal.
 */
export function buildKadTemplateThumbnailSvg(
  tpl: KadThumbInput,
  instanceId = 'kad'
): string {
  const safeId = escAttr(instanceId.replace(/[^a-zA-Z0-9_-]/g, ''));
  const bg = escAttr(tpl.backgroundColor);
  const acc = escAttr(tpl.accentColor);
  const sec = escAttr(tpl.secondaryColor);
  const ink = escAttr(tpl.inkColor);
  const cardBg = tpl.isDark ? '#1e293b' : '#ffffff';
  const shortTitle = escAttr(
    tpl.name.length > 26 ? `${tpl.name.slice(0, 24)}…` : tpl.name
  );
  const shortTag = escAttr(tpl.shortTag);
  const hasArabic = Boolean(tpl.openingText && /[\u0600-\u06FF]/.test(tpl.openingText));
  const khatLine = hasArabic ? escAttr((tpl.openingText || '').slice(0, 22)) : '';

  const emblemRaw = buildKadEmblemSvg(tpl.motifKey, tpl.accentColor, tpl.secondaryColor, 34);
  const emblemPlaced = `<g transform="translate(143, 30)">${emblemRaw.replace(/width="\d+" height="\d+"/, 'width="34" height="34"')}</g>`;

  const layoutFrame = (() => {
    switch (tpl.layoutVariant) {
      case 'poster-bold':
        return `
          <rect x="66" y="14" width="194" height="148" rx="8" fill="#111111"/>
          <rect x="60" y="8" width="194" height="148" rx="8" fill="${cardBg}" stroke="#111111" stroke-width="3.5"/>
          <rect x="74" y="20" width="166" height="22" rx="4" fill="${acc}" stroke="#111111" stroke-width="2"/>
          <text x="157" y="35" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="9" fill="#111111">${shortTag.toUpperCase()}</text>
          ${emblemRaw.replace(/width="\d+" height="\d+"/, 'x="143" y="48" width="28" height="28"')}
          <text x="157" y="96" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-size="11.5" fill="#111111">${shortTitle}</text>
          <rect x="108" y="114" width="98" height="24" rx="6" fill="${sec}" stroke="#111111" stroke-width="2"/>
          <text x="157" y="130" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="900" font-size="9.5" fill="#111111">OPEN</text>
        `;

      case 'festive-banner':
        return `
          <rect x="58" y="10" width="204" height="156" rx="14" fill="${cardBg}" stroke="${acc}" stroke-width="1.5"/>
          <path d="M58 24 C58 16 64 10 72 10 H248 C256 10 262 16 262 24 V66 Q160 88 58 66 Z" fill="${acc}"/>
          ${emblemRaw.replace(/width="\d+" height="\d+"/, 'x="143" y="18" width="34" height="34"')}
          ${hasArabic ? `<text x="160" y="95" text-anchor="middle" font-family="Amiri, Georgia, serif" font-size="12" fill="${acc}">${khatLine}</text>` : ''}
          <text x="160" y="${hasArabic ? 113 : 102}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="11" fill="${ink}">${shortTitle}</text>
          <text x="160" y="${hasArabic ? 126 : 117}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="8" fill="${acc}">${shortTag}</text>
          <rect x="116" y="135" width="88" height="20" rx="10" fill="${sec}"/>
          <text x="160" y="148" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="8.5" fill="${tpl.isDark ? '#111827' : '#ffffff'}">BUKA KAD</text>
        `;

      case 'split-card':
        return `
          <rect x="0" y="0" width="320" height="176" fill="${acc}" fill-opacity="0.16"/>
          <rect x="18" y="12" width="110" height="152" rx="10" fill="${acc}" opacity="0.88"/>
          ${emblemRaw.replace(/width="\d+" height="\d+"/, 'x="48" y="64" width="50" height="50"')}
          <rect x="98" y="20" width="198" height="136" rx="12" fill="${cardBg}" stroke="${sec}" stroke-width="1.5"/>
          ${hasArabic ? `<text x="197" y="54" text-anchor="middle" font-family="Amiri, Georgia, serif" font-size="12" fill="${acc}">${khatLine}</text>` : ''}
          <text x="197" y="76" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="11" fill="${ink}">${shortTitle}</text>
          <text x="197" y="92" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="8" fill="${acc}" font-weight="600">${shortTag}</text>
          <line x1="138" y1="104" x2="256" y2="104" stroke="${sec}" stroke-width="1" stroke-dasharray="3 2"/>
          <rect x="148" y="118" width="98" height="22" rx="11" fill="${acc}"/>
          <text x="197" y="132" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="8.5" fill="${tpl.isDark ? '#0f172a' : '#ffffff'}">OPEN</text>
        `;

      case 'editorial-grid':
        return `
          <rect x="44" y="10" width="232" height="156" rx="6" fill="${cardBg}" stroke="${acc}" stroke-width="1.2"/>
          <text x="160" y="30" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="7.5" font-weight="700" letter-spacing="1.5" fill="${acc}">${shortTag.toUpperCase()}</text>
          <line x1="64" y1="38" x2="256" y2="38" stroke="${acc}" stroke-width="0.9" opacity="0.5"/>
          ${hasArabic ? `<text x="160" y="56" text-anchor="middle" font-family="Amiri, Georgia, serif" font-size="11.5" fill="${acc}">${khatLine}</text>` : ''}
          <text x="160" y="${hasArabic ? 72 : 64}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="11.5" fill="${ink}">${shortTitle}</text>
          <rect x="64" y="84" width="60" height="36" rx="4" fill="${acc}" fill-opacity="0.1" stroke="${acc}" stroke-width="0.8"/>
          <rect x="130" y="84" width="60" height="36" rx="4" fill="${acc}" fill-opacity="0.1" stroke="${acc}" stroke-width="0.8"/>
          <rect x="196" y="84" width="60" height="36" rx="4" fill="${acc}" fill-opacity="0.1" stroke="${acc}" stroke-width="0.8"/>
          <rect x="122" y="130" width="76" height="22" rx="4" fill="${acc}"/>
          <text x="160" y="144" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="8.5" fill="${tpl.isDark ? '#0f172a' : '#ffffff'}">BUKA</text>
        `;

      case 'minimal-zen':
        return `
          <rect x="52" y="10" width="216" height="156" rx="4" fill="${cardBg}" stroke="${acc}" stroke-opacity="0.28" stroke-width="1"/>
          ${emblemRaw.replace(/width="\d+" height="\d+"/, 'x="145" y="24" width="30" height="30"')}
          ${hasArabic ? `<text x="160" y="75" text-anchor="middle" font-family="Amiri, Georgia, serif" font-size="13" fill="${acc}">${khatLine}</text>` : ''}
          <text x="160" y="${hasArabic ? 95 : 86}" text-anchor="middle" font-family="Georgia, serif" font-weight="600" font-size="12" fill="${ink}">${shortTitle}</text>
          <line x1="126" y1="106" x2="194" y2="106" stroke="${acc}" stroke-width="1"/>
          <text x="160" y="122" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="8" letter-spacing="1" fill="${acc}">${shortTag.toUpperCase()}</text>
          <rect x="124" y="134" width="72" height="18" rx="9" fill="none" stroke="${acc}" stroke-width="1.2"/>
          <text x="160" y="146" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="7.5" font-weight="700" fill="${acc}">OPEN</text>
        `;

      case 'classic-stack':
      default:
        return `
          <path d="M90 160 V68 C90 28 122 10 160 10 C198 10 230 28 230 68 V160 Z" fill="${cardBg}" stroke="${acc}" stroke-width="2"/>
          <path d="M97 154 V70 C97 34 126 17 160 17 C194 17 223 34 223 70 V154 Z" fill="none" stroke="${sec}" stroke-width="0.9" stroke-dasharray="3 2"/>
          ${emblemPlaced}
          ${hasArabic ? `<text x="160" y="80" text-anchor="middle" font-family="Amiri, Georgia, serif" font-size="11.5" fill="${acc}">${khatLine}</text>` : ''}
          <text x="160" y="${hasArabic ? 98 : 88}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="10.5" fill="${ink}">${shortTitle}</text>
          <text x="160" y="${hasArabic ? 112 : 103}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="7.5" font-weight="600" fill="${acc}">${shortTag}</text>
          <circle cx="160" cy="134" r="15" fill="${acc}"/>
          <text x="160" y="137" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="7" fill="${tpl.isDark ? '#0f172a' : '#ffffff'}">OPEN</text>
        `;
    }
  })();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 176" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Pratonton ${shortTitle}">
    <defs>
      <linearGradient id="kadBg-${safeId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${acc}" stop-opacity="0.16"/>
      </linearGradient>
    </defs>
    <rect width="320" height="176" fill="${bg}"/>
    <rect width="320" height="176" fill="url(#kadBg-${safeId})"/>
    ${layoutFrame}
  </svg>`;
}
