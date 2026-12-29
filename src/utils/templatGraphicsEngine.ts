import {
  buildResumeThumbnailSvgMarkup,
  isResumeTemplateId,
} from './templatResumeEngine';
import { buildUniqueLayarThumbnailSvg } from './templatLayarUniqueArt';

export type TemplateVisualGraphicType =
  | 'letterhead-crest'
  | 'signature-stroke'
  | 'official-stamp'
  | 'avatar-cv'
  | 'kpi-chart-banner'
  | 'cover-sijil'
  | 'cover-korporat'
  | 'cover-pitch'
  | 'cover-laporan'
  | 'cover-latihan'
  | 'cover-tesis'
  | 'cover-strategi'
  | 'cover-portfolio'
  | 'cover-majlis'
  | 'cover-keselamatan'
  | 'chart-bar'
  | 'chart-donut'
  | 'process-timeline'
  | 'gallery-trio'
  | 'team-scene'
  | 'closing-thankyou';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function svgToDataUri(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function generateVisualGraphic(
  type: TemplateVisualGraphicType,
  themeColor = '#001F3F',
  title = 'Pejabat',
  accentColor = '#FA5500'
): string {
  const safeTitle = escapeXml(title.slice(0, 42));

  switch (type) {
    case 'letterhead-crest': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <defs>
          <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${themeColor}"/>
            <stop offset="100%" stop-color="#1E3A8A"/>
          </linearGradient>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#D97706"/>
          </linearGradient>
        </defs>
        <path d="M60 8 L104 24 V58 C104 86 84 104 60 113 C36 104 16 86 16 58 V24 Z" fill="url(#cbg)" stroke="url(#gold)" stroke-width="4"/>
        <path d="M60 18 L92 30 V56 C92 78 77 92 60 100 C43 92 28 78 28 56 V30 Z" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
        <polygon points="60,28 66,44 83,44 69,54 74,70 60,60 46,70 51,54 37,44 54,44" fill="url(#gold)"/>
        <rect x="38" y="75" width="44" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.9"/>
        <text x="60" y="81.5" font-family="Arial,sans-serif" font-size="5.5" font-weight="bold" fill="${themeColor}" text-anchor="middle">RASMI</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'signature-stroke': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 72" width="220" height="72">
        <path d="M18 52 C26 18 42 12 40 44 C39 58 55 24 66 28 C76 31 62 52 78 46 C94 40 104 20 112 24 C120 28 106 49 124 43 C142 37 156 26 172 34 C182 39 194 31 206 29" fill="none" stroke="#0F172A" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M24 56 Q105 46 196 50" fill="none" stroke="#1E3A8A" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0.8"/>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'official-stamp': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" width="130" height="130">
        <g transform="rotate(-11 65 65)" opacity="0.88">
          <circle cx="65" cy="65" r="56" fill="#EFF6FF" fill-opacity="0.25" stroke="#1D4ED8" stroke-width="3.2"/>
          <circle cx="65" cy="65" r="49" fill="none" stroke="#1D4ED8" stroke-width="1.2" stroke-dasharray="3 2"/>
          <circle cx="65" cy="65" r="31" fill="none" stroke="#1D4ED8" stroke-width="1.6"/>
          <text x="65" y="25" font-family="Arial,sans-serif" font-size="8.2" font-weight="bold" fill="#1D4ED8" text-anchor="middle" letter-spacing="0.8">DISAHKAN RASMI</text>
          <text x="65" y="62" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#1E3A8A" text-anchor="middle">PEJABAT</text>
          <text x="65" y="73" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#1D4ED8" text-anchor="middle">2026</text>
          <text x="65" y="110" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#1D4ED8" text-anchor="middle" letter-spacing="0.6">MALAYSIA</text>
        </g>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'avatar-cv': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <defs>
          <linearGradient id="avbg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#DBEAFE"/>
            <stop offset="100%" stop-color="#93C5FD"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="16" fill="url(#avbg)" stroke="#1E3A8A" stroke-width="3"/>
        <circle cx="60" cy="44" r="21" fill="#FDE68A" stroke="#1E293B" stroke-width="2.2"/>
        <path d="M39 40 C42 20 78 20 81 40 C75 30 45 30 39 40 Z" fill="#1E293B"/>
        <path d="M24 114 C24 83 96 83 96 114 Z" fill="#001F3F" stroke="#1E293B" stroke-width="2"/>
        <polygon points="55,83 65,83 62,108 58,108" fill="#FA5500"/>
        <polygon points="48,79 60,91 72,79" fill="#FFFFFF"/>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'kpi-chart-banner': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 185" width="640" height="185">
        <defs>
          <linearGradient id="kbg" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#F0FDF4"/>
            <stop offset="100%" stop-color="#ECFDF5"/>
          </linearGradient>
          <linearGradient id="barA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981"/>
            <stop offset="100%" stop-color="#047857"/>
          </linearGradient>
          <linearGradient id="barB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3B82F6"/>
            <stop offset="100%" stop-color="#1E3A8A"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="636" height="181" rx="14" fill="url(#kbg)" stroke="#179448" stroke-width="2"/>
        <rect x="16" y="14" width="608" height="28" rx="8" fill="#065F46"/>
        <text x="30" y="32" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#FFFFFF">RINGKASAN VISUAL KPI: ${safeTitle}</text>
        <text x="610" y="32" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#A7F3D0" text-anchor="end">LEMBAR ANALITIK 2026</text>
        <!-- Bar Chart -->
        <line x1="42" y1="146" x2="368" y2="146" stroke="#94A3B8" stroke-width="1.5"/>
        <line x1="42" y1="74" x2="368" y2="74" stroke="#CBD5E1" stroke-dasharray="3 3" stroke-width="1"/>
        <line x1="42" y1="110" x2="368" y2="110" stroke="#CBD5E1" stroke-dasharray="3 3" stroke-width="1"/>
        <rect x="58" y="84" width="30" height="62" rx="4" fill="url(#barA)"/>
        <rect x="106" y="62" width="30" height="84" rx="4" fill="url(#barB)"/>
        <rect x="154" y="96" width="30" height="50" rx="4" fill="url(#barA)"/>
        <rect x="202" y="54" width="30" height="92" rx="4" fill="url(#barB)"/>
        <rect x="250" y="72" width="30" height="74" rx="4" fill="url(#barA)"/>
        <rect x="298" y="60" width="30" height="86" rx="4" fill="#F59E0B"/>
        <polyline points="73,84 121,62 169,96 217,54 265,72 313,60" fill="none" stroke="#001F3F" stroke-width="2.2"/>
        <circle cx="73" cy="84" r="3.5" fill="#FFFFFF" stroke="#001F3F" stroke-width="2"/>
        <circle cx="121" cy="62" r="3.5" fill="#FFFFFF" stroke="#001F3F" stroke-width="2"/>
        <circle cx="169" cy="96" r="3.5" fill="#FFFFFF" stroke="#001F3F" stroke-width="2"/>
        <circle cx="217" cy="54" r="3.5" fill="#FFFFFF" stroke="#001F3F" stroke-width="2"/>
        <circle cx="265" cy="72" r="3.5" fill="#FFFFFF" stroke="#001F3F" stroke-width="2"/>
        <circle cx="313" cy="60" r="3.5" fill="#FFFFFF" stroke="#001F3F" stroke-width="2"/>
        <text x="73" y="164" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle">I1</text>
        <text x="121" y="164" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle">I2</text>
        <text x="169" y="164" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle">I3</text>
        <text x="217" y="164" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle">I4</text>
        <text x="265" y="164" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle">I5</text>
        <text x="313" y="164" font-family="Arial,sans-serif" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle">SASARAN</text>
        <!-- KPI Donut & Metrics Card -->
        <rect x="390" y="54" width="234" height="114" rx="10" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="1.5"/>
        <circle cx="446" cy="111" r="34" fill="none" stroke="#E2E8F0" stroke-width="12"/>
        <circle cx="446" cy="111" r="34" fill="none" stroke="#179448" stroke-width="12" stroke-dasharray="162 214" transform="rotate(-90 446 111)"/>
        <text x="446" y="115" font-family="Arial,sans-serif" font-size="13" font-weight="bold" fill="#065F46" text-anchor="middle">76%</text>
        <text x="498" y="82" font-family="Arial,sans-serif" font-size="10.5" font-weight="bold" fill="#001F3F">Status Audit Formula</text>
        <text x="498" y="100" font-family="Arial,sans-serif" font-size="9.5" fill="#047857" font-weight="bold">• =SUM() &amp; =AVERAGE()</text>
        <text x="498" y="117" font-family="Arial,sans-serif" font-size="9.5" fill="#1E3A8A" font-weight="bold">• 11 Baris Data Aktif</text>
        <text x="498" y="134" font-family="Arial,sans-serif" font-size="9.5" fill="#B45309" font-weight="bold">• Sedia Untuk Cetakan</text>
        <rect x="498" y="143" width="108" height="16" rx="8" fill="#179448"/>
        <text x="552" y="154" font-family="Arial,sans-serif" font-size="8.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">DISAHKAN SISTEM</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-sijil': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <defs>
          <linearGradient id="gld" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="50%" stop-color="#F59E0B"/>
            <stop offset="100%" stop-color="#B45309"/>
          </linearGradient>
        </defs>
        <rect x="8" y="8" width="364" height="244" rx="18" fill="#0A1E44" stroke="url(#gld)" stroke-width="5"/>
        <rect x="18" y="18" width="344" height="224" rx="12" fill="none" stroke="#FDE047" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="6 4"/>
        <circle cx="190" cy="112" r="56" fill="url(#gld)" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="190" cy="112" r="44" fill="#001F3F" stroke="#FDE047" stroke-width="2"/>
        <polygon points="190,78 198,99 221,99 203,112 210,134 190,121 170,134 177,112 159,99 182,99" fill="url(#gld)"/>
        <polygon points="164,158 178,158 171,210 154,196" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>
        <polygon points="202,158 216,158 226,196 209,210" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>
        <rect x="60" y="212" width="260" height="22" rx="11" fill="url(#gld)"/>
        <text x="190" y="227" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#001F3F" text-anchor="middle">ANUGERAH KECEMERLANGAN 2026</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-korporat': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#0F2957"/>
        <path d="M0 205 L380 165 L380 260 L0 260 Z" fill="#1E3A8A" opacity="0.65"/>
        <rect x="46" y="72" width="66" height="148" rx="6" fill="#1E40AF" stroke="#93C5FD" stroke-width="2"/>
        <rect x="122" y="34" width="84" height="186" rx="6" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.5"/>
        <rect x="216" y="58" width="70" height="162" rx="6" fill="#0284C7" stroke="#BAE6FD" stroke-width="2"/>
        <rect x="296" y="96" width="46" height="124" rx="6" fill="#0EA5E9" stroke="#E0F2FE" stroke-width="2"/>
        <g fill="#FEF08A">
          <rect x="60" y="90" width="14" height="12" rx="2"/><rect x="84" y="90" width="14" height="12" rx="2"/>
          <rect x="60" y="114" width="14" height="12" rx="2"/><rect x="84" y="114" width="14" height="12" rx="2"/>
          <rect x="138" y="54" width="18" height="14" rx="2"/><rect x="170" y="54" width="18" height="14" rx="2"/>
          <rect x="138" y="80" width="18" height="14" rx="2"/><rect x="170" y="80" width="18" height="14" rx="2"/>
          <rect x="138" y="106" width="18" height="14" rx="2"/><rect x="170" y="106" width="18" height="14" rx="2"/>
          <rect x="232" y="78" width="14" height="12" rx="2"/><rect x="256" y="78" width="14" height="12" rx="2"/>
        </g>
        <rect x="30" y="218" width="320" height="24" rx="12" fill="${accentColor}"/>
        <text x="190" y="234" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">PROFIL KORPORAT BERSEPADU</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-pitch': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#1E1B4B"/>
        <circle cx="290" cy="64" r="76" fill="#EC4899" fill-opacity="0.22"/>
        <circle cx="90" cy="200" r="64" fill="#3B82F6" fill-opacity="0.25"/>
        <path d="M52 204 L128 148 L194 166 L298 62" fill="none" stroke="#FDE047" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <polygon points="306,46 276,60 302,84" fill="#FA5500" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="128" cy="148" r="7" fill="#FFFFFF" stroke="#EC4899" stroke-width="3"/>
        <circle cx="194" cy="166" r="7" fill="#FFFFFF" stroke="#3B82F6" stroke-width="3"/>
        <rect x="52" y="214" width="276" height="24" rx="12" fill="#EC4899"/>
        <text x="190" y="230" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">PITCH DECK · PERTUMBUHAN 3X</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-laporan': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#31105E"/>
        <rect x="34" y="34" width="312" height="192" rx="14" fill="#FFFFFF" fill-opacity="0.1" stroke="#A78BFA" stroke-width="2"/>
        <rect x="58" y="138" width="34" height="58" rx="6" fill="#38BDF8"/>
        <rect x="108" y="112" width="34" height="84" rx="6" fill="#34D399"/>
        <rect x="158" y="82" width="34" height="114" rx="6" fill="#FBBF24"/>
        <rect x="208" y="64" width="34" height="132" rx="6" fill="#FA5500"/>
        <circle cx="292" cy="126" r="40" fill="none" stroke="#E9D5FF" stroke-width="14"/>
        <circle cx="292" cy="126" r="40" fill="none" stroke="#34D399" stroke-width="14" stroke-dasharray="178 252" transform="rotate(-90 292 126)"/>
        <text x="292" y="131" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">92%</text>
        <text x="190" y="216" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#FDE68A" text-anchor="middle">DASHBOARD LAPORAN EKSEKUTIF</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-latihan': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#1D4ED8"/>
        <rect x="48" y="42" width="284" height="154" rx="12" fill="#FFFFFF" stroke="#93C5FD" stroke-width="3"/>
        <rect x="68" y="62" width="110" height="14" rx="5" fill="#1E3A8A"/>
        <rect x="68" y="88" width="144" height="8" rx="4" fill="#94A3B8"/>
        <rect x="68" y="106" width="128" height="8" rx="4" fill="#CBD5E1"/>
        <rect x="68" y="124" width="136" height="8" rx="4" fill="#CBD5E1"/>
        <circle cx="268" cy="114" r="36" fill="#FEF3C7" stroke="#F59E0B" stroke-width="3"/>
        <polygon points="268,90 296,104 268,118 240,104" fill="#001F3F"/>
        <rect x="256" y="114" width="24" height="12" rx="3" fill="#1E3A8A"/>
        <rect x="68" y="210" width="244" height="24" rx="12" fill="#F59E0B"/>
        <text x="190" y="226" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#001F3F" text-anchor="middle">MODUL LATIHAN INTERAKTIF</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-tesis': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#064E3B"/>
        <circle cx="190" cy="108" r="56" fill="#ECFDF5" stroke="#34D399" stroke-width="3"/>
        <path d="M168 148 L180 100 L180 76 H200 V100 L212 148 Z" fill="#10B981" stroke="#065F46" stroke-width="2.5"/>
        <ellipse cx="190" cy="108" rx="52" ry="18" fill="none" stroke="#F59E0B" stroke-width="2.5" transform="rotate(-24 190 108)"/>
        <ellipse cx="190" cy="108" rx="52" ry="18" fill="none" stroke="#3B82F6" stroke-width="2.5" transform="rotate(24 190 108)"/>
        <rect x="54" y="192" width="272" height="36" rx="10" fill="#FFFFFF" fill-opacity="0.14" stroke="#6EE7B7" stroke-width="1.5"/>
        <text x="190" y="214" font-family="Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">KAJIAN ILMIAH &amp; METODOLOGI</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-strategi': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#001F3F"/>
        <circle cx="190" cy="118" r="68" fill="#1E3A8A" stroke="#60A5FA" stroke-width="3"/>
        <circle cx="190" cy="118" r="46" fill="#0F172A" stroke="#93C5FD" stroke-width="2"/>
        <circle cx="190" cy="118" r="22" fill="${accentColor}" stroke="#FFFFFF" stroke-width="2.5"/>
        <polygon points="190,46 198,94 182,94" fill="#FDE047"/>
        <polygon points="190,190 198,142 182,142" fill="#E2E8F0"/>
        <rect x="64" y="208" width="252" height="24" rx="12" fill="${accentColor}"/>
        <text x="190" y="224" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">PELAN STRATEGIK &amp; SWOT</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-portfolio': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#3B0764"/>
        <circle cx="96" cy="84" r="44" fill="#F472B6" fill-opacity="0.85"/>
        <rect x="136" y="48" width="120" height="120" rx="20" fill="#38BDF8" stroke="#FFFFFF" stroke-width="3" transform="rotate(8 196 108)"/>
        <polygon points="280,180 330,86 350,180" fill="#FACC15" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="52" y="198" width="276" height="32" rx="14" fill="#FFFFFF"/>
        <text x="190" y="218" font-family="Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#3B0764" text-anchor="middle">PORTFOLIO KREATIF &amp; KARYA</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-majlis': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#881337"/>
        <circle cx="190" cy="110" r="64" fill="#FFF1F2" stroke="#FBCFE8" stroke-width="4"/>
        <path d="M190 144 C150 116 144 86 164 76 C177 70 186 80 190 88 C194 80 203 70 216 76 C236 86 230 116 190 144 Z" fill="#E11D48" stroke="#9F1239" stroke-width="2"/>
        <circle cx="110" cy="60" r="8" fill="#FDE047"/>
        <circle cx="272" cy="64" r="6" fill="#FDE047"/>
        <circle cx="290" cy="152" r="9" fill="#FBCFE8"/>
        <rect x="64" y="200" width="252" height="28" rx="14" fill="#FDA4AF"/>
        <text x="190" y="218" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#881337" text-anchor="middle">MAJLIS KERAIAN &amp; MEMORI</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'cover-keselamatan': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 260" width="380" height="260">
        <rect width="380" height="260" rx="18" fill="#1E293B"/>
        <path d="M190 30 L262 56 V118 C262 162 228 192 190 208 C152 192 118 162 118 118 V56 Z" fill="#F59E0B" stroke="#FFFFFF" stroke-width="4"/>
        <path d="M190 52 L240 70 V116 C240 148 216 171 190 184 C164 171 140 148 140 116 V70 Z" fill="#0F172A"/>
        <path d="M168 116 L184 132 L216 96" fill="none" stroke="#34D399" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="60" y="218" width="260" height="22" rx="11" fill="#10B981"/>
        <text x="190" y="233" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#FFFFFF" text-anchor="middle">TAKLIMAT KESELAMATAN &amp; SOP</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'chart-bar': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 260" width="420" height="260">
        <rect width="420" height="260" rx="16" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
        <text x="24" y="34" font-family="Arial,sans-serif" font-size="13.5" font-weight="bold" fill="${themeColor}">CARTA PRESTASI: ${safeTitle}</text>
        <line x1="42" y1="210" x2="390" y2="210" stroke="#64748B" stroke-width="2"/>
        <line x1="42" y1="64" x2="390" y2="64" stroke="#E2E8F0" stroke-dasharray="4 4"/>
        <line x1="42" y1="112" x2="390" y2="112" stroke="#E2E8F0" stroke-dasharray="4 4"/>
        <line x1="42" y1="160" x2="390" y2="160" stroke="#E2E8F0" stroke-dasharray="4 4"/>
        <rect x="68" y="132" width="44" height="78" rx="6" fill="#3B82F6"/>
        <rect x="148" y="106" width="44" height="104" rx="6" fill="#10B981"/>
        <rect x="228" y="84" width="44" height="126" rx="6" fill="${accentColor}"/>
        <rect x="308" y="64" width="44" height="146" rx="6" fill="${themeColor}"/>
        <text x="90" y="124" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#1E3A8A" text-anchor="middle">62%</text>
        <text x="170" y="98" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#047857" text-anchor="middle">78%</text>
        <text x="250" y="76" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#C2410C" text-anchor="middle">89%</text>
        <text x="330" y="56" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="${themeColor}" text-anchor="middle">96%</text>
        <text x="90" y="232" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#475569" text-anchor="middle">SUKU 1</text>
        <text x="170" y="232" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#475569" text-anchor="middle">SUKU 2</text>
        <text x="250" y="232" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#475569" text-anchor="middle">SUKU 3</text>
        <text x="330" y="232" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#475569" text-anchor="middle">SUKU 4</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'chart-donut': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 250" width="360" height="250">
        <rect width="360" height="250" rx="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
        <text x="20" y="30" font-family="Arial,sans-serif" font-size="12.5" font-weight="bold" fill="${themeColor}">TABURAN KOMPONEN UTAMA</text>
        <circle cx="110" cy="136" r="62" fill="none" stroke="#E2E8F0" stroke-width="26"/>
        <circle cx="110" cy="136" r="62" fill="none" stroke="${themeColor}" stroke-width="26" stroke-dasharray="175 390" transform="rotate(-90 110 136)"/>
        <circle cx="110" cy="136" r="62" fill="none" stroke="${accentColor}" stroke-width="26" stroke-dasharray="110 390" stroke-dashoffset="-175" transform="rotate(-90 110 136)"/>
        <circle cx="110" cy="136" r="62" fill="none" stroke="#10B981" stroke-width="26" stroke-dasharray="105 390" stroke-dashoffset="-285" transform="rotate(-90 110 136)"/>
        <text x="110" y="134" font-family="Arial,sans-serif" font-size="18" font-weight="bold" fill="${themeColor}" text-anchor="middle">100%</text>
        <text x="110" y="150" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#64748B" text-anchor="middle">OPTIMUM</text>
        <rect x="205" y="84" width="14" height="14" rx="3" fill="${themeColor}"/><text x="226" y="95" font-family="Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#1E293B">Teras Operasi (45%)</text>
        <rect x="205" y="120" width="14" height="14" rx="3" fill="${accentColor}"/><text x="226" y="131" font-family="Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#1E293B">Inovasi &amp; Mutu (28%)</text>
        <rect x="205" y="156" width="14" height="14" rx="3" fill="#10B981"/><text x="226" y="167" font-family="Arial,sans-serif" font-size="11.5" font-weight="bold" fill="#1E293B">Kawalan &amp; Latihan (27%)</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'process-timeline': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 180" width="720" height="180">
        <rect width="720" height="180" rx="16" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="2"/>
        <line x1="90" y1="74" x2="630" y2="74" stroke="#94A3B8" stroke-width="4" stroke-dasharray="8 6"/>
        <circle cx="95" cy="74" r="30" fill="${themeColor}" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="270" cy="74" r="30" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="445" cy="74" r="30" fill="#10B981" stroke="#FFFFFF" stroke-width="4"/>
        <circle cx="620" cy="74" r="30" fill="${accentColor}" stroke="#FFFFFF" stroke-width="4"/>
        <text x="95" y="80" font-family="Arial,sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">01</text>
        <text x="270" y="80" font-family="Arial,sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">02</text>
        <text x="445" y="80" font-family="Arial,sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">03</text>
        <text x="620" y="80" font-family="Arial,sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">04</text>
        <polygon points="182,66 196,74 182,82" fill="#475569"/>
        <polygon points="357,66 371,74 357,82" fill="#475569"/>
        <polygon points="532,66 546,74 532,82" fill="#475569"/>
        <text x="95" y="130" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#0F172A" text-anchor="middle">FASA 1: PERANCANGAN</text>
        <text x="95" y="147" font-family="Arial,sans-serif" font-size="10" fill="#64748B" text-anchor="middle">Semakan Keperluan</text>
        <text x="270" y="130" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#0F172A" text-anchor="middle">FASA 2: PELAKSANAAN</text>
        <text x="270" y="147" font-family="Arial,sans-serif" font-size="10" fill="#64748B" text-anchor="middle">Operasi &amp; Tindakan</text>
        <text x="445" y="130" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#0F172A" text-anchor="middle">FASA 3: PEMANTAUAN</text>
        <text x="445" y="147" font-family="Arial,sans-serif" font-size="10" fill="#64748B" text-anchor="middle">Audit &amp; Kawalan Mutu</text>
        <text x="620" y="130" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#0F172A" text-anchor="middle">FASA 4: PENYERAHAN</text>
        <text x="620" y="147" font-family="Arial,sans-serif" font-size="10" fill="#64748B" text-anchor="middle">Laporan &amp; Impak Penuh</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'gallery-trio': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 180" width="600" height="180">
        <rect x="8" y="8" width="182" height="164" rx="14" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
        <circle cx="99" cy="68" r="28" fill="#1E3A8A"/>
        <path d="M84 68 L94 78 L114 58" fill="none" stroke="#FDE047" stroke-width="4" stroke-linecap="round"/>
        <text x="99" y="122" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#1E3A8A" text-anchor="middle">KUALITI PIAWAI</text>
        <text x="99" y="142" font-family="Arial,sans-serif" font-size="10" fill="#475569" text-anchor="middle">Disahkan Pematuhan</text>

        <rect x="209" y="8" width="182" height="164" rx="14" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
        <circle cx="300" cy="68" r="28" fill="#047857"/>
        <polygon points="300,48 306,62 321,62 309,70 314,84 300,75 286,84 291,70 279,62 294,62" fill="#FFFFFF"/>
        <text x="300" y="122" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#065F46" text-anchor="middle">PRESTASI TINGGI</text>
        <text x="300" y="142" font-family="Arial,sans-serif" font-size="10" fill="#475569" text-anchor="middle">Sasaran Berimpak</text>

        <rect x="410" y="8" width="182" height="164" rx="14" fill="#FFF7ED" stroke="${accentColor}" stroke-width="2"/>
        <circle cx="501" cy="68" r="28" fill="${accentColor}"/>
        <rect x="488" y="55" width="26" height="26" rx="6" fill="#FFFFFF"/>
        <rect x="494" y="61" width="14" height="14" rx="3" fill="${accentColor}"/>
        <text x="501" y="122" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#9A3412" text-anchor="middle">REKA BENTUK MODEN</text>
        <text x="501" y="142" font-family="Arial,sans-serif" font-size="10" fill="#475569" text-anchor="middle">Integrasi Pejabat</text>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'team-scene': {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" width="360" height="220">
        <rect width="360" height="220" rx="16" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2"/>
        <rect x="36" y="28" width="288" height="100" rx="10" fill="#FFFFFF" stroke="${themeColor}" stroke-width="2.5"/>
        <rect x="56" y="46" width="84" height="12" rx="4" fill="${themeColor}"/>
        <rect x="56" y="68" width="130" height="8" rx="4" fill="#94A3B8"/>
        <rect x="56" y="84" width="110" height="8" rx="4" fill="#CBD5E1"/>
        <polyline points="220,104 246,82 268,90 302,52" fill="none" stroke="${accentColor}" stroke-width="4" stroke-linecap="round"/>
        <!-- 3 Team Avatars -->
        <circle cx="105" cy="158" r="18" fill="#FDE68A" stroke="#0F172A" stroke-width="2"/>
        <path d="M78 212 C78 184 132 184 132 212 Z" fill="#1E3A8A"/>
        <circle cx="180" cy="152" r="20" fill="#FED7AA" stroke="#0F172A" stroke-width="2"/>
        <path d="M150 212 C150 180 210 180 210 212 Z" fill="${accentColor}"/>
        <circle cx="255" cy="158" r="18" fill="#FDE68A" stroke="#0F172A" stroke-width="2"/>
        <path d="M228 212 C228 184 282 184 282 212 Z" fill="#047857"/>
      </svg>`;
      return svgToDataUri(svg);
    }

    case 'closing-thankyou':
    default: {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" width="360" height="220">
        <rect width="360" height="220" rx="18" fill="#FFFFFF" fill-opacity="0.1" stroke="#FDE047" stroke-width="2"/>
        <circle cx="180" cy="84" r="48" fill="${accentColor}" stroke="#FFFFFF" stroke-width="3"/>
        <path d="M158 84 L173 99 L204 68" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="180" y="160" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${safeTitle}</text>
        <text x="180" y="182" font-family="Arial,sans-serif" font-size="10.5" fill="#CBD5E1" text-anchor="middle">Dokumen &amp; Pembentangan Rasmi Pejabat</text>
      </svg>`;
      return svgToDataUri(svg);
    }
  }
}

export function buildTemplateThumbnailSvgMarkup(
  tmplId: string,
  category: 'surat' | 'lembar' | 'bentang' | 'layar',
  title: string,
  badge: string,
  uid: string
): string {
  const safeId = uid.replace(/[^a-zA-Z0-9_-]/g, '');
  const g1 = `tg1_${safeId}`;
  const g2 = `tg2_${safeId}`;
  const shortTitle = escapeXml(title.slice(0, 26));
  const safeBadge = escapeXml(badge.slice(0, 14));

  if (isResumeTemplateId(tmplId)) {
    return buildResumeThumbnailSvgMarkup(tmplId, title);
  }

  if (category === 'layar') {
    const durMap: Record<string, number> = {
      'layar-1': 14,
      'layar-2': 16,
      'layar-3': 18,
      'layar-4': 15,
      'layar-5': 16,
      'layar-6': 20,
      'layar-7': 18,
      'layar-8': 12,
      'layar-9': 18,
      'layar-10': 15,
    };
    return buildUniqueLayarThumbnailSvg(tmplId, badge || 'VIDEO', durMap[tmplId] || 15);
  }

  if (category === 'surat') {
    const isCv = tmplId === 'surat-2';
    const isContract = tmplId === 'surat-4';
    const isTable = ['surat-3', 'surat-5', 'surat-6', 'surat-7', 'surat-8', 'surat-9', 'surat-10'].includes(tmplId);
    const accent = isContract ? '#047857' : isCv ? '#2563EB' : '#001F3F';

    return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#EFF6FF"/>
          <stop offset="100%" stop-color="#DBEAFE"/>
        </linearGradient>
      </defs>
      <rect width="280" height="150" rx="12" fill="url(#${g1})"/>
      <!-- Mini A4 Paper -->
      <rect x="64" y="10" width="152" height="132" rx="6" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.2"/>
      <!-- Header Rasmi -->
      <rect x="72" y="18" width="22" height="22" rx="5" fill="${accent}"/>
      <polygon points="83,22 85,27 90,27 86,30 88,35 83,32 78,35 80,30 76,27 81,27" fill="#FDE047"/>
      <rect x="100" y="20" width="84" height="5" rx="2" fill="${accent}"/>
      <rect x="100" y="28" width="60" height="3.5" rx="1.5" fill="#64748B"/>
      <rect x="100" y="34" width="48" height="3" rx="1.5" fill="#94A3B8"/>
      <line x1="72" y1="45" x2="208" y2="45" stroke="${accent}" stroke-width="1.8"/>
      <line x1="72" y1="48" x2="208" y2="48" stroke="#94A3B8" stroke-width="0.7"/>
      <!-- Title & Body -->
      <rect x="72" y="54" width="108" height="5" rx="2" fill="#0F172A"/>
      ${
        isCv
          ? `<circle cx="192" cy="64" r="12" fill="#BFDBFE" stroke="#1E3A8A" stroke-width="1.2"/>
             <circle cx="192" cy="61" r="4.5" fill="#1E3A8A"/>
             <rect x="72" y="65" width="96" height="3.5" rx="1.5" fill="#64748B"/>
             <rect x="72" y="72" width="90" height="3.5" rx="1.5" fill="#94A3B8"/>`
          : `<rect x="72" y="64" width="134" height="3.2" rx="1.5" fill="#64748B"/>
             <rect x="72" y="70" width="124" height="3.2" rx="1.5" fill="#94A3B8"/>
             <rect x="72" y="76" width="130" height="3.2" rx="1.5" fill="#94A3B8"/>`
      }
      ${
        isTable || isCv || isContract
          ? `<rect x="72" y="84" width="136" height="30" rx="3" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="0.8"/>
             <rect x="72" y="84" width="136" height="8" rx="2" fill="${accent}"/>
             <line x1="118" y1="84" x2="118" y2="114" stroke="#CBD5E1" stroke-width="0.8"/>
             <line x1="164" y1="84" x2="164" y2="114" stroke="#CBD5E1" stroke-width="0.8"/>
             <line x1="72" y1="100" x2="208" y2="100" stroke="#E2E8F0" stroke-width="0.8"/>`
          : `<rect x="72" y="86" width="132" height="3.2" rx="1.5" fill="#64748B"/>
             <rect x="72" y="92" width="120" height="3.2" rx="1.5" fill="#94A3B8"/>
             <rect x="72" y="98" width="128" height="3.2" rx="1.5" fill="#94A3B8"/>
             <rect x="72" y="104" width="90" height="3.2" rx="1.5" fill="#94A3B8"/>`
      }
      <!-- Stamp & Signature -->
      <path d="M74 128 Q84 118 92 126 Q102 132 110 122" fill="none" stroke="#0F172A" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="74" y="132" width="44" height="3" rx="1.5" fill="#475569"/>
      <circle cx="190" cy="126" r="10" fill="none" stroke="#1D4ED8" stroke-width="1.4" stroke-dasharray="2 1.5"/>
      <text x="190" y="128.5" font-family="Arial,sans-serif" font-size="4.5" font-weight="bold" fill="#1D4ED8" text-anchor="middle">SAH</text>
      <!-- Top-left Pill -->
      <rect x="10" y="10" width="46" height="16" rx="8" fill="${accent}"/>
      <text x="33" y="21" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${safeBadge}</text>
    </svg>`;
  }

  if (category === 'lembar') {
    if (tmplId.startsWith('lembar-qms-')) {
      return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ECFDF5"/>
            <stop offset="100%" stop-color="#D1FAE5"/>
          </linearGradient>
        </defs>
        <rect width="280" height="150" rx="12" fill="url(#${g1})"/>
        <rect x="12" y="10" width="256" height="130" rx="8" fill="#FFFFFF" stroke="#179448" stroke-width="1.3"/>
        <rect x="12" y="10" width="256" height="22" rx="6" fill="#065F46"/>
        <text x="22" y="24.5" font-family="Arial,sans-serif" font-size="8.2" font-weight="bold" fill="#FFFFFF">${shortTitle}</text>
        <!-- 4 KPI Cards -->
        <rect x="20" y="38" width="56" height="24" rx="4" fill="#F0FDF4" stroke="#86EFAC" stroke-width="0.9"/>
        <rect x="81" y="38" width="56" height="24" rx="4" fill="#EFF6FF" stroke="#93C5FD" stroke-width="0.9"/>
        <rect x="142" y="38" width="56" height="24" rx="4" fill="#FEFCE8" stroke="#FDE047" stroke-width="0.9"/>
        <rect x="203" y="38" width="56" height="24" rx="4" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="0.9"/>
        <text x="48" y="54" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="800" fill="#065F46">95.4%</text>
        <text x="109" y="54" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="800" fill="#1D4ED8">ISO 9001</text>
        <text x="170" y="54" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="800" fill="#A16207">CAPA</text>
        <text x="231" y="54" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="800" fill="#B91C1C">NCR</text>
        <!-- Left Chart Box -->
        <rect x="20" y="68" width="128" height="46" rx="4" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="0.9"/>
        <rect x="30" y="92" width="14" height="16" rx="2" fill="#179448"/>
        <rect x="50" y="84" width="14" height="24" rx="2" fill="#0D9488"/>
        <rect x="70" y="78" width="14" height="30" rx="2" fill="#2563EB"/>
        <rect x="90" y="88" width="14" height="20" rx="2" fill="#D97706"/>
        <rect x="110" y="81" width="14" height="27" rx="2" fill="#179448"/>
        <!-- Right Donut Chart Box -->
        <rect x="154" y="68" width="105" height="46" rx="4" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="0.9"/>
        <circle cx="182" cy="91" r="14" fill="none" stroke="#179448" stroke-width="5.5"/>
        <circle cx="182" cy="91" r="14" fill="none" stroke="#F59E0B" stroke-width="5.5" stroke-dasharray="24 64"/>
        <rect x="206" y="80" width="42" height="5" rx="2" fill="#179448"/>
        <rect x="206" y="89" width="34" height="5" rx="2" fill="#0284C7"/>
        <rect x="206" y="98" width="28" height="5" rx="2" fill="#DC2626"/>
        <!-- Sheet Tabs Strip -->
        <rect x="20" y="119" width="46" height="14" rx="3" fill="#065F46"/>
        <text x="43" y="128.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#FFFFFF">Dashboard</text>
        <rect x="70" y="119" width="42" height="14" rx="3" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="0.7"/>
        <text x="91" y="128.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#065F46">Log QMS</text>
        <rect x="116" y="119" width="44" height="14" rx="3" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="0.7"/>
        <text x="138" y="128.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="6.5" font-weight="bold" fill="#065F46">Calc_Data</text>
        <text x="256" y="129" text-anchor="end" font-family="Arial,sans-serif" font-size="7.2" font-weight="bold" fill="#065F46">${safeBadge}</text>
      </svg>`;
    }
    const isBlue = tmplId === 'lembar-4' || tmplId === 'lembar-10';
    const hdrColor = isBlue ? '#0F766E' : '#179448';
    return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ECFDF5"/>
          <stop offset="100%" stop-color="#D1FAE5"/>
        </linearGradient>
      </defs>
      <rect width="280" height="150" rx="12" fill="url(#${g1})"/>
      <rect x="14" y="12" width="252" height="126" rx="8" fill="#FFFFFF" stroke="#10B981" stroke-width="1.2"/>
      <!-- Sheet Title Banner -->
      <rect x="14" y="12" width="252" height="22" rx="6" fill="#065F46"/>
      <text x="24" y="26.5" font-family="Arial,sans-serif" font-size="8.5" font-weight="bold" fill="#FFFFFF">${shortTitle}</text>
      <!-- Header Row -->
      <rect x="20" y="40" width="240" height="14" rx="2" fill="${hdrColor}"/>
      <line x1="100" y1="40" x2="100" y2="112" stroke="#CBD5E1" stroke-width="0.9"/>
      <line x1="146" y1="40" x2="146" y2="112" stroke="#CBD5E1" stroke-width="0.9"/>
      <line x1="186" y1="40" x2="186" y2="112" stroke="#CBD5E1" stroke-width="0.9"/>
      <line x1="226" y1="40" x2="226" y2="112" stroke="#CBD5E1" stroke-width="0.9"/>
      <!-- Data Rows -->
      <rect x="20" y="54" width="240" height="11" fill="#F8FAFC"/>
      <rect x="20" y="65" width="240" height="11" fill="#FFFFFF"/>
      <rect x="20" y="76" width="240" height="11" fill="#F8FAFC"/>
      <rect x="20" y="87" width="240" height="11" fill="#FFFFFF"/>
      <rect x="20" y="98" width="240" height="14" fill="#FEF3C7" stroke="#F59E0B" stroke-width="0.6"/>
      <rect x="26" y="102" width="54" height="5" rx="2" fill="#92400E"/>
      <rect x="230" y="102" width="24" height="5" rx="2" fill="#065F46"/>
      <!-- Mini Bar Chart Bottom Strip -->
      <rect x="20" y="116" width="240" height="18" rx="4" fill="#ECFDF5"/>
      <rect x="30" y="122" width="16" height="9" rx="2" fill="#10B981"/>
      <rect x="52" y="119" width="16" height="12" rx="2" fill="#047857"/>
      <rect x="74" y="124" width="16" height="7" rx="2" fill="#3B82F6"/>
      <rect x="96" y="120" width="16" height="11" rx="2" fill="#F59E0B"/>
      <text x="252" y="128" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#065F46" text-anchor="end">=SUM() · ${safeBadge}</text>
    </svg>`;
  }

  // Bentang thumbnail — modern creative + 5 Gen-Z vibrant palettes (bentang-3, 5, 8, 9, 10)
  const colorMap: Record<string, [string, string]> = {
    'bentang-1': ['#0A1931', '#F59E0B'],
    'bentang-2': ['#0F2957', '#FF5A1F'],
    'bentang-3': ['#111029', '#FF2D87'], // Gen Z #1 Electric Acid & Cyber Berry
    'bentang-4': ['#241046', '#FB923C'],
    'bentang-5': ['#1E40AF', '#FF6B2B'], // Gen Z #2 Pop Tangerine & Sky Cobalt
    'bentang-6': ['#064E3B', '#10B981'],
    'bentang-7': ['#061A3A', '#FA5500'],
    'bentang-8': ['#2D0A4E', '#C6FF3D'], // Gen Z #3 Y2K Bubblegum, Lilac & Lime
    'bentang-9': ['#6B1237', '#FF9F68'], // Gen Z #4 Peach Sunset & Rose Velvet
    'bentang-10': ['#111827', '#84CC16'], // Gen Z #5 Cyber Safety Volt & Charcoal
  };
  const [c1, c2] = colorMap[tmplId] || ['#001F3F', '#FA5500'];

  return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${g2}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    </defs>
    <rect width="280" height="150" rx="12" fill="url(#${g2})"/>
    <!-- Left Hero Title Block -->
    <rect x="16" y="16" width="54" height="15" rx="7.5" fill="${c2}"/>
    <text x="43" y="26" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${safeBadge}</text>
    <rect x="16" y="42" width="132" height="10" rx="3" fill="#FFFFFF"/>
    <rect x="16" y="57" width="104" height="8" rx="3" fill="#CBD5E1" fill-opacity="0.8"/>
    <rect x="16" y="74" width="118" height="4.5" rx="2" fill="#94A3B8" fill-opacity="0.7"/>
    <rect x="16" y="83" width="96" height="4.5" rx="2" fill="#94A3B8" fill-opacity="0.7"/>
    <rect x="16" y="114" width="76" height="18" rx="9" fill="${c2}"/>
    <text x="54" y="126" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#FFFFFF" text-anchor="middle">6 SLAID PENUH</text>
    <!-- Right Graphic Frame -->
    <rect x="164" y="20" width="100" height="110" rx="12" fill="#FFFFFF" fill-opacity="0.12" stroke="${c2}" stroke-width="2"/>
    <rect x="178" y="84" width="14" height="32" rx="3" fill="#38BDF8"/>
    <rect x="198" y="68" width="14" height="48" rx="3" fill="#34D399"/>
    <rect x="218" y="50" width="14" height="66" rx="3" fill="${c2}"/>
    <circle cx="244" cy="48" r="10" fill="#FDE047"/>
  </svg>`;
}
