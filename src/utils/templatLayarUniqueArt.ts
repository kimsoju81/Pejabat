import heroLayar1Url from '../assets/images/malaysia_vlogger_nature_scene1_1794939971518.jpg';
import heroLayar2Url from '../assets/images/layar_port_healing_cafe_1798070187070.jpg';
import heroLayar3Url from '../assets/images/malaysia_influencer_wildlife_scene2_1794939972507.jpg';
import heroLayar4Url from '../assets/images/layar_kembara_pulau_boat_1798070189568.jpg';
import heroLayar5Url from '../assets/images/malaysia_highlands_vlogger_scene4_1794939973933.jpg';
import heroLayar6Url from '../assets/images/layar_camping_river_fire_1798070186985.jpg';
import heroLayar7Url from '../assets/images/layar_taman_haiwan_family_1798070188044.jpg';
import heroLayar8Url from '../assets/images/layar_komedi_si_oyen_cat_1798070186753.jpg';
import heroLayar9Url from '../assets/images/malaysia_eco_safari_scene3_1794939973777.jpg';
import heroLayar10Url from '../assets/images/layar_piknik_nasi_lemak_1798070187337.jpg';

/**
 * 100% DISJOINT, ZERO-REUSE visual library for ALL 10 Layar video templates.
 * Each template exclusively owns:
 * - 1 unique photorealistic hero image (4 existing + 6 newly generated)
 * - 3 unique multi-layered SVG illustrated companion scenes
 * Total: 40 completely distinct visuals (4 per template), zero cross-template sharing.
 */
export const LAYAR_HERO_PHOTOS: Record<string, string> = {
  'layar-1': heroLayar1Url, // Vlog Santai Hujung Minggu (air terjun & alam semula jadi)
  'layar-2': heroLayar2Url, // Review Port Healing (kafe balkoni hutan berkabus & matcha)
  'layar-3': heroLayar3Url, // Ekspedisi Khazanah Hutan (hutan hujan & hidupan liar)
  'layar-4': heroLayar4Url, // Vlog Kembara Pulau (pantai turquoise & bot kayu)
  'layar-5': heroLayar5Url, // Diari Pagi Cameron Highland (tanah tinggi berkabus)
  'layar-6': heroLayar6Url, // Cabaran 24 Jam Camping Tepi Sungai (khemah & unggun api)
  'layar-7': heroLayar7Url, // Vlog Keluarga Ceria Taman Haiwan (keluarga, arnab & rusa)
  'layar-8': heroLayar8Url, // Komedi Santai Si Oyen (kucing oren berkaca mata hitam)
  'layar-9': heroLayar9Url, // Kempen Cintai Alam dan Sungai (eko safari & pemuliharaan)
  'layar-10': heroLayar10Url, // Vlog Makanan dan Piknik (nasi lemak daun pisang & teh tarik)
};

function toSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makeSceneSvg(
  isLandscape: boolean,
  bgTop: string,
  bgMid: string,
  bgBot: string,
  bodyContent: string,
  idSalt: string
): string {
  const w = isLandscape ? 1280 : 720;
  const h = isLandscape ? 720 : 1280;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="bg_${idSalt}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="52%" stop-color="${bgMid}"/>
        <stop offset="100%" stop-color="${bgBot}"/>
      </linearGradient>
      <radialGradient id="glow_${idSalt}" cx="50%" cy="32%" r="55%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg_${idSalt})"/>
    <rect width="${w}" height="${h}" fill="url(#glow_${idSalt})"/>
    ${bodyContent}
  </svg>`;
}

const UNIQUE_COMPANION_SCENES: Record<string, [string, string, string]> = {
  // 1. Vlog Santai Hujung Minggu (Vertical 9:16)
  'layar-1': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0EA5E9',
        '#38BDF8',
        '#065F46',
        `<circle cx="540" cy="210" r="88" fill="#FEF08A"/>
         <circle cx="540" cy="210" r="126" fill="#FEF08A" opacity="0.22"/>
         <ellipse cx="180" cy="220" rx="110" ry="38" fill="#FFFFFF" opacity="0.82"/>
         <ellipse cx="420" cy="310" rx="95" ry="30" fill="#FFFFFF" opacity="0.7"/>
         <path d="M0 780 Q180 560 400 720 T720 660 L720 1280 L0 1280 Z" fill="#047857"/>
         <path d="M0 870 Q240 720 490 830 T720 790 L720 1280 L0 1280 Z" fill="#065F46"/>
         <rect x="260" y="640" width="145" height="390" rx="22" fill="#E0F2FE" opacity="0.88"/>
         <path d="M292 640 L292 1030 M340 640 L340 1030 M378 640 L378 1030" stroke="#7DD3FC" stroke-width="10" opacity="0.75"/>
         <ellipse cx="332" cy="1030" rx="210" ry="52" fill="#FFFFFF" opacity="0.5"/>
         <path d="M0 1040 Q360 990 720 1060 L720 1280 L0 1280 Z" fill="#0EA5E9"/>
         <path d="M120 1120 Q230 1095 340 1120" stroke="#FFFFFF" stroke-width="6" fill="none" opacity="0.65"/>
         <path d="M390 1165 Q510 1140 640 1165" stroke="#FFFFFF" stroke-width="5" fill="none" opacity="0.55"/>
         <g transform="translate(110,830)"><rect x="0" y="0" width="22" height="110" rx="8" fill="#78350F"/><circle cx="11" cy="-24" r="56" fill="#10B981"/><circle cx="-26" cy="4" r="38" fill="#059669"/><circle cx="42" cy="0" r="36" fill="#34D399"/></g>
         <g transform="translate(595,850)"><rect x="0" y="0" width="22" height="100" rx="8" fill="#78350F"/><circle cx="11" cy="-20" r="50" fill="#10B981"/><circle cx="42" cy="6" r="34" fill="#047857"/></g>`,
        'l1s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#F97316',
        '#FBBF24',
        '#064E3B',
        `<circle cx="360" cy="460" r="145" fill="#FEF08A" opacity="0.9"/>
         <path d="M0 700 L180 510 L350 690 L520 490 L720 710 L720 1280 L0 1280 Z" fill="#0F766E"/>
         <path d="M0 840 Q220 760 440 850 T720 820 L720 1280 L0 1280 Z" fill="#065F46"/>
         <path d="M210 1280 Q320 980 390 820 L420 820 Q410 1000 520 1280 Z" fill="#FDE68A" opacity="0.8"/>
         <g transform="translate(275,695)">
           <rect x="0" y="130" width="165" height="18" rx="9" fill="#92400E"/>
           <rect x="20" y="148" width="16" height="90" fill="#78350F"/>
           <rect x="130" y="148" width="16" height="90" fill="#78350F"/>
           <rect x="42" y="75" width="76" height="58" rx="10" fill="#FEF3C7"/>
           <ellipse cx="80" cy="78" rx="34" ry="8" fill="#78350F"/>
           <path d="M118 88 Q144 88 144 106 Q144 122 118 122" stroke="#FEF3C7" stroke-width="10" fill="none"/>
           <path d="M62 56 Q52 34 68 18" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.75"/>
           <path d="M92 50 Q82 26 98 10" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.75"/>
         </g>
         <circle cx="140" cy="340" r="14" fill="#FFFFFF" opacity="0.65"/>
         <circle cx="585" cy="300" r="18" fill="#FFFFFF" opacity="0.55"/>`,
        'l1s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#312E81',
        '#EC4899',
        '#F59E0B',
        `<circle cx="360" cy="640" r="130" fill="#FEF08A"/>
         <path d="M0 780 Q190 670 360 760 T720 710 L720 1280 L0 1280 Z" fill="#4C1D95" opacity="0.75"/>
         <path d="M0 910 Q250 820 480 900 T720 860 L720 1280 L0 1280 Z" fill="#1E1B4B"/>
         <rect x="60" y="960" width="600" height="22" rx="11" fill="#FDE047" opacity="0.24"/>
         <g transform="translate(220,520)" opacity="0.92">
           <rect x="0" y="0" width="280" height="190" rx="28" fill="#1E293B" stroke="#FACC15" stroke-width="6"/>
           <circle cx="140" cy="96" r="56" fill="#0F172A" stroke="#38BDF8" stroke-width="8"/>
           <circle cx="140" cy="96" r="30" fill="#38BDF8" opacity="0.6"/>
           <circle cx="128" cy="84" r="9" fill="#FFFFFF" opacity="0.8"/>
           <rect x="195" y="24" width="44" height="20" rx="6" fill="#EF4444"/>
         </g>
         <text x="360" y="880" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#FEF08A">HUJUNG MINGGU</text>
         <text x="360" y="932" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#FFFFFF" opacity="0.9">RECHARGE &amp; HEALING</text>`,
        'l1s3'
      )
    ),
  ],

  // 2. Review Port Healing (Vertical 9:16) — Cozy café, latte, hammock, misty hills
  'layar-2': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#D9F99D',
        '#86EFAC',
        '#14532D',
        `<circle cx="180" cy="240" r="85" fill="#FEF9C3" opacity="0.9"/>
         <path d="M0 540 Q200 410 380 510 T720 460 L720 1280 L0 1280 Z" fill="#059669" opacity="0.45"/>
         <path d="M0 640 Q240 520 500 630 T720 580 L720 1280 L0 1280 Z" fill="#047857" opacity="0.72"/>
         <ellipse cx="360" cy="610" rx="440" ry="70" fill="#FFFFFF" opacity="0.38"/>
         <rect x="0" y="860" width="720" height="420" fill="#78350F"/>
         <path d="M0 895 L720 895 M0 960 L720 960 M0 1030 L720 1030" stroke="#92400E" stroke-width="6"/>
         <g transform="translate(230,720)">
           <rect x="0" y="60" width="210" height="230" rx="22" fill="#ECFDF5" opacity="0.94" stroke="#A7F3D0" stroke-width="6"/>
           <rect x="14" y="96" width="182" height="178" rx="14" fill="#65A30D"/>
           <rect x="14" y="96" width="182" height="58" rx="10" fill="#FFFFFF" opacity="0.88"/>
           <rect x="44" y="160" width="38" height="38" rx="8" fill="#ECFDF5" opacity="0.7"/>
           <rect x="108" y="190" width="44" height="44" rx="10" fill="#ECFDF5" opacity="0.65"/>
           <rect x="135" y="-50" width="18" height="185" rx="9" fill="#065F46" transform="rotate(11 135 50)"/>
         </g>`,
        'l2s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#FEF3C7',
        '#FDE68A',
        '#1E3A8A',
        `<rect x="0" y="0" width="720" height="1280" fill="#1E293B" opacity="0.08"/>
         <path d="M40 310 Q360 520 680 310" stroke="#451A03" stroke-width="14" fill="none"/>
         <path d="M120 355 Q360 660 600 355 Q520 510 360 520 Q200 510 120 355 Z" fill="#FDE68A" stroke="#D97706" stroke-width="8"/>
         <line x1="120" y1="355" x2="120" y2="960" stroke="#78350F" stroke-width="24"/>
         <line x1="600" y1="355" x2="600" y2="960" stroke="#78350F" stroke-width="24"/>
         <ellipse cx="120" cy="310" rx="115" ry="92" fill="#16A34A"/>
         <ellipse cx="600" cy="300" rx="125" ry="98" fill="#15803D"/>
         <rect x="0" y="920" width="720" height="360" fill="#065F46"/>
         <rect x="200" y="720" width="320" height="130" rx="22" fill="#0F172A" opacity="0.82"/>
         <text x="360" y="778" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="900" fill="#FEF08A">4.9 / 5.0 PORT</text>
         <text x="360" y="822" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#86EFAC">WAJIB SINGGAH</text>`,
        'l2s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0F172A',
        '#1E40AF',
        '#0D9488',
        `<circle cx="520" cy="240" r="64" fill="#E0F2FE" opacity="0.9"/>
         <path d="M0 640 Q180 510 380 610 T720 560 L720 1280 L0 1280 Z" fill="#0F766E" opacity="0.7"/>
         <g fill="#FEF08A">
           <circle cx="140" cy="400" r="7"/><circle cx="280" cy="360" r="9"/><circle cx="420" cy="420" r="6"/><circle cx="570" cy="390" r="8"/>
           <circle cx="210" cy="460" r="5"/><circle cx="490" cy="470" r="7"/>
         </g>
         <path d="M0 380 Q180 420 360 390 T720 410" stroke="#FDE68A" stroke-width="4" fill="none" opacity="0.8"/>
         <rect x="130" y="700" width="460" height="290" rx="28" fill="#FFFBEB" opacity="0.94"/>
         <rect x="170" y="744" width="230" height="26" rx="13" fill="#0F766E"/>
         <rect x="170" y="794" width="360" height="20" rx="10" fill="#94A3B8"/>
         <rect x="170" y="834" width="310" height="20" rx="10" fill="#CBD5E1"/>
         <rect x="170" y="894" width="170" height="54" rx="16" fill="#F59E0B"/>
         <text x="255" y="929" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="900" fill="#0F172A">45 MIN KL</text>`,
        'l2s3'
      )
    ),
  ],

  // 3. Ekspedisi Khazanah Hutan (Vertical 9:16) — Rainforest canopy, hornbill, trail map
  'layar-3': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#064E3B',
        '#047857',
        '#022C22',
        `<path d="M180 0 L340 1280 L250 1280 L90 0 Z" fill="#FEF08A" opacity="0.14"/>
         <path d="M440 0 L590 1280 L500 1280 L350 0 Z" fill="#FEF08A" opacity="0.12"/>
         <rect x="60" y="0" width="76" height="1280" fill="#064E3B"/>
         <rect x="590" y="0" width="84" height="1280" fill="#064E3B"/>
         <g transform="translate(215,380)">
           <ellipse cx="145" cy="120" rx="95" ry="62" fill="#0F172A"/>
           <circle cx="90" cy="84" r="46" fill="#0F172A"/>
           <path d="M42 74 Q-40 50 -62 94 Q-20 112 52 108 Z" fill="#FACC15"/>
           <path d="M36 62 Q-6 26 24 18 Q54 32 56 64 Z" fill="#EF4444"/>
           <circle cx="76" cy="76" r="9" fill="#FFFFFF"/><circle cx="74" cy="76" r="4" fill="#0F172A"/>
           <path d="M140 165 L220 290 L175 290 L125 182 Z" fill="#FFFFFF"/>
           <rect x="148" y="218" width="54" height="22" fill="#0F172A" transform="rotate(52 175 229)"/>
         </g>
         <path d="M0 980 Q180 860 360 950 T720 910 L720 1280 L0 1280 Z" fill="#052E16"/>`,
        'l3s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#14532D',
        '#166534',
        '#052E16',
        `<rect x="110" y="260" width="500" height="620" rx="34" fill="#FEF3C7" stroke="#92400E" stroke-width="14"/>
         <path d="M170 760 Q280 620 380 560 T530 360" stroke="#EF4444" stroke-width="10" stroke-dasharray="20 14" fill="none" stroke-linecap="round"/>
         <circle cx="170" cy="760" r="22" fill="#16A34A" stroke="#FFFFFF" stroke-width="6"/>
         <circle cx="380" cy="560" r="22" fill="#F59E0B" stroke="#FFFFFF" stroke-width="6"/>
         <circle cx="530" cy="360" r="24" fill="#EF4444" stroke="#FFFFFF" stroke-width="6"/>
         <polygon points="360,320 375,380 345,380" fill="#0F172A"/>
         <circle cx="360" cy="400" r="54" fill="none" stroke="#0F172A" stroke-width="8"/>
         <text x="360" y="838" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="900" fill="#78350F">DENAI TAMAN NEGARA</text>`,
        'l3s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#042F2E',
        '#0F766E',
        '#064E3B',
        `<ellipse cx="360" cy="600" rx="220" ry="220" fill="#34D399" opacity="0.16"/>
         <path d="M140 820 Q230 580 360 560 Q490 580 580 820 Z" fill="#10B981" opacity="0.5"/>
         <g transform="translate(200,450)">
           <path d="M160 150 Q60 40 20 120 Q80 220 160 180 Z" fill="#2DD4BF"/>
           <path d="M160 150 Q260 40 300 120 Q240 220 160 180 Z" fill="#2DD4BF"/>
           <path d="M160 180 Q75 240 100 280 Q150 260 160 200 Z" fill="#0F172A"/>
           <path d="M160 180 Q245 240 220 280 Q170 260 160 200 Z" fill="#0F172A"/>
           <ellipse cx="160" cy="175" rx="14" ry="58" fill="#0F172A"/>
         </g>
         <text x="360" y="920" text-anchor="middle" font-family="Arial,sans-serif" font-size="36" font-weight="900" fill="#A7F3D0">RAJAH BROOKE</text>
         <text x="360" y="968" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#FFFFFF" opacity="0.88">KHASANAH BIODIVERSITI</text>`,
        'l3s3'
      )
    ),
  ],

  // 4. Vlog Kembara Pulau (Vertical 9:16) — Coral reef, tropical fish, island sunset
  'layar-4': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0284C7',
        '#06B6D4',
        '#0C4A6E',
        `<circle cx="360" cy="140" r="240" fill="#E0F2FE" opacity="0.18"/>
         <path d="M110 1280 Q130 980 220 960 Q280 960 290 1280 Z" fill="#F43F5E"/>
         <path d="M470 1280 Q460 940 560 920 Q650 930 660 1280 Z" fill="#FB923C"/>
         <path d="M270 1280 Q320 1050 380 1040 Q440 1060 450 1280 Z" fill="#A855F7"/>
         <g transform="translate(150,470)">
           <ellipse cx="90" cy="48" rx="64" ry="38" fill="#FACC15"/>
           <polygon points="145,48 195,18 195,78" fill="#F59E0B"/>
           <rect x="64" y="14" width="22" height="68" fill="#0F172A"/>
           <rect x="102" y="16" width="16" height="64" fill="#0F172A"/>
           <circle cx="48" cy="40" r="7" fill="#0F172A"/>
         </g>
         <g transform="translate(420,660) scale(0.82)">
           <ellipse cx="90" cy="48" rx="64" ry="38" fill="#FB7185"/>
           <polygon points="35,48 -15,18 -15,78" fill="#F43F5E"/>
           <circle cx="132" cy="40" r="7" fill="#0F172A"/>
         </g>
         <g fill="#E0F2FE" opacity="0.65">
           <circle cx="290" cy="390" r="16"/><circle cx="320" cy="320" r="10"/><circle cx="265" cy="270" r="12"/><circle cx="490" cy="540" r="14"/>
         </g>`,
        'l4s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0369A1',
        '#38BDF8',
        '#FDE68A',
        `<circle cx="560" cy="240" r="80" fill="#FEF08A"/>
         <path d="M0 780 Q180 730 360 770 T720 740 L720 1280 L0 1280 Z" fill="#0284C7"/>
         <path d="M0 910 Q240 850 480 910 T720 880 L720 1280 L0 1280 Z" fill="#0EA5E9"/>
         <path d="M0 1050 Q240 1000 480 1060 T720 1030 L720 1280 L0 1280 Z" fill="#FDE68A"/>
         <g transform="translate(150,625)">
           <path d="M0 90 L380 90 L320 165 L50 165 Z" fill="#EA580C" stroke="#FFFFFF" stroke-width="5"/>
           <rect x="65" y="55" width="230" height="35" rx="8" fill="#FEF3C7"/>
           <line x1="180" y1="55" x2="180" y2="-45" stroke="#78350F" stroke-width="10"/>
           <polygon points="185,-40 310,45 185,45" fill="#FFFFFF"/>
         </g>
         <text x="360" y="1165" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="900" fill="#0C4A6E">ISLAND HOPPING</text>`,
        'l4s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#1E1B4B',
        '#DB2777',
        '#FB923C',
        `<circle cx="360" cy="640" r="145" fill="#FEF08A"/>
         <path d="M0 780 Q180 710 360 760 T720 720 L720 1280 L0 1280 Z" fill="#0C4A6E"/>
         <g fill="#FEF08A" opacity="0.7">
           <rect x="250" y="810" width="220" height="14" rx="7"/>
           <rect x="280" y="852" width="160" height="12" rx="6"/>
           <rect x="305" y="892" width="110" height="10" rx="5"/>
         </g>
         <path d="M90 1280 Q110 880 185 520" stroke="#0F172A" stroke-width="28" fill="none"/>
         <path d="M185 520 Q90 460 15 510" stroke="#0F172A" stroke-width="20" fill="none"/>
         <path d="M185 520 Q280 430 375 495" stroke="#0F172A" stroke-width="20" fill="none"/>
         <path d="M185 520 Q140 390 65 405" stroke="#0F172A" stroke-width="18" fill="none"/>
         <path d="M185 520 Q235 370 305 385" stroke="#0F172A" stroke-width="18" fill="none"/>`,
        'l4s3'
      )
    ),
  ],

  // 5. Diari Pagi Cameron Highland (Vertical 9:16) — Tea terraces, strawberries, misty morning
  'layar-5': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#FCE7F3',
        '#A7F3D0',
        '#065F46',
        `<circle cx="520" cy="240" r="82" fill="#FEF9C3" opacity="0.92"/>
         <path d="M0 540 Q180 410 380 500 T720 460 L720 1280 L0 1280 Z" fill="#10B981"/>
         <path d="M0 640 Q210 520 440 620 T720 580 L720 1280 L0 1280 Z" fill="#059669"/>
         <path d="M0 760 Q240 650 510 760 T720 710 L720 1280 L0 1280 Z" fill="#047857"/>
         <path d="M0 890 Q240 780 510 890 T720 840 L720 1280 L0 1280 Z" fill="#065F46"/>
         <path d="M0 1020 Q240 920 510 1020 T720 970 L720 1280 L0 1280 Z" fill="#064E3B"/>
         <ellipse cx="360" cy="480" rx="460" ry="60" fill="#FFFFFF" opacity="0.45"/>
         <text x="360" y="340" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#065F46">16°C BERKABUS</text>`,
        'l5s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#FDF2F8',
        '#FBCFE8',
        '#9D174D',
        `<g transform="translate(185,360)">
           <path d="M175 110 C55 110 25 250 175 430 C325 250 295 110 175 110 Z" fill="#E11D48" stroke="#FFFFFF" stroke-width="10"/>
           <polygon points="175,45 135,120 215,120" fill="#16A34A"/>
           <polygon points="175,65 85,100 140,140" fill="#15803D"/>
           <polygon points="175,65 265,100 210,140" fill="#15803D"/>
           <g fill="#FDE047">
             <circle cx="130" cy="200" r="9"/><circle cx="175" cy="190" r="9"/><circle cx="220" cy="205" r="9"/>
             <circle cx="110" cy="260" r="9"/><circle cx="155" cy="255" r="9"/><circle cx="205" cy="260" r="9"/><circle cx="242" cy="255" r="9"/>
             <circle cx="145" cy="318" r="8"/><circle cx="195" cy="322" r="8"/><circle cx="175" cy="370" r="8"/>
           </g>
         </g>
         <text x="360" y="920" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#FFFFFF">STRAWBERI SEGAR</text>
         <text x="360" y="970" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#FCE7F3">CAMERON HIGHLANDS</text>`,
        'l5s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#38BDF8',
        '#FDE68A',
        '#BE185D',
        `<rect x="130" y="450" width="460" height="390" rx="40" fill="#FFFBEB" stroke="#F472B6" stroke-width="10"/>
         <ellipse cx="360" cy="600" rx="140" ry="62" fill="#ECFDF5" stroke="#065F46" stroke-width="8"/>
         <ellipse cx="360" cy="600" rx="108" ry="38" fill="#10B981"/>
         <path d="M285 520 Q270 465 292 420" stroke="#FFFFFF" stroke-width="12" fill="none" stroke-linecap="round"/>
         <path d="M360 510 Q345 450 370 400" stroke="#FFFFFF" stroke-width="12" fill="none" stroke-linecap="round"/>
         <path d="M430 520 Q415 470 438 425" stroke="#FFFFFF" stroke-width="12" fill="none" stroke-linecap="round"/>
         <text x="360" y="758" text-anchor="middle" font-family="Arial,sans-serif" font-size="32" font-weight="900" fill="#831843">TEH BOH PANAS</text>`,
        'l5s3'
      )
    ),
  ],

  // 6. Cabaran 24 Jam Camping Tepi Sungai (Vertical 9:16) — Night stars, tent glow, campfire
  'layar-6': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#020617',
        '#1E293B',
        '#0F172A',
        `<g fill="#FEF08A">
           <circle cx="95" cy="140" r="4"/><circle cx="210" cy="95" r="5"/><circle cx="340" cy="180" r="3"/><circle cx="480" cy="120" r="6"/><circle cx="620" cy="210" r="4"/>
           <circle cx="150" cy="280" r="3"/><circle cx="290" cy="310" r="4"/><circle cx="560" cy="320" r="5"/><circle cx="650" cy="90" r="3"/>
         </g>
         <path d="M520 190 A64 64 0 1 0 580 285 A48 48 0 1 1 520 190 Z" fill="#FEF08A"/>
         <polygon points="0,780 180,480 390,780" fill="#1E293B"/>
         <polygon points="260,780 480,440 720,780" fill="#0F172A"/>
         <g transform="translate(150,695)">
           <polygon points="210,0 40,260 380,260" fill="#F97316" stroke="#FEF08A" stroke-width="6"/>
           <polygon points="210,45 145,260 275,260" fill="#FEF08A"/>
         </g>
         <rect x="0" y="955" width="720" height="325" fill="#0C4A6E"/>
         <rect x="190" y="1020" width="340" height="14" rx="7" fill="#F97316" opacity="0.45"/>`,
        'l6s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#431407',
        '#7C2D12',
        '#0F172A',
        `<circle cx="360" cy="700" r="240" fill="#F97316" opacity="0.24"/>
         <g transform="translate(220,450)">
           <path d="M140 0 C220 130 270 210 140 310 C10 210 60 130 140 0 Z" fill="#F97316"/>
           <path d="M140 75 C195 160 220 220 140 290 C60 220 85 160 140 75 Z" fill="#FACC15"/>
           <path d="M140 155 C170 205 180 245 140 280 C100 245 110 205 140 155 Z" fill="#FEF9C3"/>
           <rect x="20" y="295" width="240" height="32" rx="14" fill="#451A03" transform="rotate(-8 140 310)"/>
           <rect x="20" y="295" width="240" height="32" rx="14" fill="#78350F" transform="rotate(9 140 310)"/>
         </g>
         <text x="360" y="920" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#FDBA74">CABARAN 24 JAM</text>
         <text x="360" y="970" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#FFFFFF">SURVIVAL TEPI SUNGAI</text>`,
        'l6s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0F172A',
        '#0E7490',
        '#14532D',
        `<path d="M0 440 Q240 350 480 440 T720 400 L720 1280 L0 1280 Z" fill="#0E7490"/>
         <path d="M0 640 Q200 590 420 660 T720 620 L720 1280 L0 1280 Z" fill="#0284C7"/>
         <ellipse cx="140" cy="840" rx="110" ry="48" fill="#475569"/>
         <ellipse cx="590" cy="790" rx="120" ry="52" fill="#334155"/>
         <ellipse cx="360" cy="960" rx="95" ry="42" fill="#64748B"/>
         <rect x="140" y="270" width="440" height="120" rx="28" fill="#0F172A" opacity="0.82" stroke="#F97316" stroke-width="6"/>
         <text x="360" y="344" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="900" fill="#FACC15">AIR SUNGAI SEJUK</text>`,
        'l6s3'
      )
    ),
  ],

  // 7. Vlog Keluarga Ceria Taman Haiwan (LANDSCAPE 16:9!)
  'layar-7': [
    toSvgDataUrl(
      makeSceneSvg(
        true,
        '#EDE9FE',
        '#A78BFA',
        '#4C1D95',
        `<circle cx="1080" cy="140" r="76" fill="#FEF08A"/>
         <rect x="0" y="500" width="1280" height="220" fill="#16A34A"/>
         <g transform="translate(200,220)">
           <rect x="130" y="130" width="38" height="220" rx="14" fill="#FBBF24"/>
           <circle cx="149" cy="112" r="42" fill="#FBBF24"/>
           <circle cx="132" cy="76" r="14" fill="#92400E"/>
           <circle cx="166" cy="76" r="14" fill="#92400E"/>
           <circle cx="136" cy="108" r="6" fill="#0F172A"/><circle cx="162" cy="108" r="6" fill="#0F172A"/>
           <circle cx="152" cy="210" r="14" fill="#92400E"/><circle cx="144" cy="270" r="11" fill="#92400E"/>
         </g>
         <g transform="translate(560,280)">
           <ellipse cx="140" cy="145" rx="95" ry="68" fill="#FFFFFF"/>
           <ellipse cx="95" cy="60" rx="22" ry="62" fill="#FFFFFF"/>
           <ellipse cx="185" cy="60" rx="22" ry="62" fill="#FFFFFF"/>
           <ellipse cx="95" cy="60" rx="10" ry="42" fill="#F9A8D4"/>
           <ellipse cx="185" cy="60" rx="10" ry="42" fill="#F9A8D4"/>
           <circle cx="114" cy="135" r="8" fill="#0F172A"/><circle cx="166" cy="135" r="8" fill="#0F172A"/>
           <circle cx="140" cy="158" r="9" fill="#EC4899"/>
         </g>
         <text x="1000" y="390" text-anchor="middle" font-family="Arial,sans-serif" font-size="44" font-weight="900" fill="#FEF08A">TAMAN HAIWAN</text>
         <text x="1000" y="444" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#FFFFFF">EDISI KELUARGA 16:9</text>`,
        'l7s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        true,
        '#38BDF8',
        '#7DD3FC',
        '#15803D',
        `<rect x="0" y="540" width="1280" height="180" fill="#22C55E"/>
         <g transform="translate(260,150)">
           <path d="M120 350 L740 350" stroke="#78350F" stroke-width="18" stroke-linecap="round"/>
           <ellipse cx="260" cy="240" rx="52" ry="90" fill="#EF4444"/>
           <circle cx="260" cy="145" r="40" fill="#FACC15"/>
           <ellipse cx="440" cy="240" rx="52" ry="90" fill="#3B82F6"/>
           <circle cx="440" cy="145" r="40" fill="#38BDF8"/>
           <ellipse cx="620" cy="240" rx="52" ry="90" fill="#10B981"/>
           <circle cx="620" cy="145" r="40" fill="#FDE047"/>
         </g>
         <rect x="330" y="560" width="620" height="92" rx="46" fill="#4C1D95" opacity="0.9"/>
         <text x="640" y="618" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="900" fill="#FEF08A">PERTUNJUKAN BURUNG CERIA</text>`,
        'l7s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        true,
        '#4C1D95',
        '#8B5CF6',
        '#F59E0B',
        `<g fill="#FEF08A" opacity="0.8">
           <circle cx="160" cy="140" r="18"/><circle cx="1120" cy="160" r="22"/><circle cx="260" cy="540" r="14"/><circle cx="1010" cy="520" r="16"/>
         </g>
         <rect x="260" y="130" width="760" height="460" rx="44" fill="#FFFFFF" opacity="0.96"/>
         <text x="640" y="290" text-anchor="middle" font-family="Arial,sans-serif" font-size="56" font-weight="900" fill="#4C1D95">MEMORI KELUARGA</text>
         <text x="640" y="366" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#6D28D9">TERIMA KASIH MENONTON!</text>
         <rect x="440" y="425" width="400" height="82" rx="41" fill="#F59E0B"/>
         <text x="640" y="478" text-anchor="middle" font-family="Arial,sans-serif" font-size="32" font-weight="900" fill="#0F172A">LIKE &amp; SUBSCRIBE</text>`,
        'l7s3'
      )
    ),
  ],

  // 8. Komedi Santai Si Oyen (Vertical 9:16) — Bright comic pop art, paw prints, meme frames
  'layar-8': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#FEF08A',
        '#FDBA74',
        '#F97316',
        `<polygon points="360,640 0,0 160,0" fill="#FFFFFF" opacity="0.28"/>
         <polygon points="360,640 310,0 450,0" fill="#FFFFFF" opacity="0.24"/>
         <polygon points="360,640 600,0 720,120" fill="#FFFFFF" opacity="0.26"/>
         <polygon points="360,640 720,560 720,760" fill="#FFFFFF" opacity="0.24"/>
         <polygon points="360,640 0,580 0,760" fill="#FFFFFF" opacity="0.24"/>
         <g transform="translate(170,400)">
           <ellipse cx="190" cy="220" rx="145" ry="130" fill="#EA580C" stroke="#0F172A" stroke-width="10"/>
           <polygon points="70,130 95,10 170,105" fill="#EA580C" stroke="#0F172A" stroke-width="10"/>
           <polygon points="310,130 285,10 210,105" fill="#EA580C" stroke="#0F172A" stroke-width="10"/>
           <rect x="82" y="165" width="90" height="58" rx="14" fill="#0F172A"/>
           <rect x="208" y="165" width="90" height="58" rx="14" fill="#0F172A"/>
           <line x1="172" y1="190" x2="208" y2="190" stroke="#0F172A" stroke-width="12"/>
           <polygon points="175,248 205,248 190,268" fill="#FDA4AF"/>
           <path d="M150 282 Q190 314 230 282" stroke="#0F172A" stroke-width="10" fill="none" stroke-linecap="round"/>
         </g>
         <rect x="90" y="880" width="540" height="120" rx="28" fill="#FFFFFF" stroke="#0F172A" stroke-width="10"/>
         <text x="360" y="955" text-anchor="middle" font-family="Arial,sans-serif" font-size="44" font-weight="900" fill="#EA580C">SI OYEN BOS!</text>`,
        'l8s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#DC2626',
        '#F59E0B',
        '#78350F',
        `<rect x="70" y="340" width="580" height="440" rx="20" fill="#FEF3C7" stroke="#0F172A" stroke-width="12"/>
         <text x="360" y="510" text-anchor="middle" font-family="Arial,sans-serif" font-size="88" font-weight="900" fill="#DC2626">POOF!</text>
         <text x="360" y="610" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#0F172A">KOTAK PECAH</text>
         <text x="360" y="668" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="800" fill="#78350F">BUKAN SALAH OYEN!</text>
         <g fill="#0F172A" opacity="0.72">
           <circle cx="150" cy="180" r="24"/><circle cx="112" cy="140" r="12"/><circle cx="148" cy="126" r="12"/><circle cx="188" cy="140" r="12"/>
           <circle cx="560" cy="960" r="26"/><circle cx="520" cy="918" r="13"/><circle cx="560" cy="902" r="13"/><circle cx="600" cy="918" r="13"/>
         </g>`,
        'l8s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0F172A',
        '#78350F',
        '#FACC15',
        `<circle cx="360" cy="560" r="230" fill="#FACC15" opacity="0.9"/>
         <polygon points="120,250 180,350 60,350" fill="#EF4444"/>
         <polygon points="600,250 660,350 540,350" fill="#3B82F6"/>
         <text x="360" y="540" text-anchor="middle" font-family="Arial,sans-serif" font-size="68" font-weight="900" fill="#0F172A">MEOW!</text>
         <text x="360" y="625" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="800" fill="#7C2D12">PART 2? KOMEN!</text>
         <rect x="150" y="880" width="420" height="84" rx="42" fill="#EF4444" stroke="#FFFFFF" stroke-width="6"/>
         <text x="360" y="934" text-anchor="middle" font-family="Arial,sans-serif" font-size="32" font-weight="900" fill="#FFFFFF">FOLLOW @OYENVIRAL</text>`,
        'l8s3'
      )
    ),
  ],

  // 9. Kempen Cintai Alam dan Sungai (Vertical 9:16) — Eco river cleanup, saplings, pledge
  'layar-9': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#042F2E',
        '#0D9488',
        '#14B8A6',
        `<circle cx="360" cy="490" r="210" fill="#99F6E4" opacity="0.22"/>
         <path d="M250 510 L470 510 L440 370 L360 320 Z" fill="#FFFFFF" opacity="0.92"/>
         <g transform="translate(215,360)">
           <circle cx="145" cy="145" r="130" fill="none" stroke="#5EEAD4" stroke-width="24" stroke-dasharray="190 80"/>
           <path d="M145 75 C105 125 90 170 145 210 C200 170 185 125 145 75 Z" fill="#34D399"/>
         </g>
         <text x="360" y="760" text-anchor="middle" font-family="Arial,sans-serif" font-size="40" font-weight="900" fill="#FFFFFF">SUNGAI BERSIH</text>
         <text x="360" y="814" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#99F6E4">TANGGUNGJAWAB KITA</text>`,
        'l9s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#064E3B',
        '#10B981',
        '#022C22',
        `<path d="M0 940 Q240 860 480 940 T720 900 L720 1280 L0 1280 Z" fill="#78350F"/>
         <rect x="344" y="540" width="32" height="390" rx="16" fill="#065F46"/>
         <ellipse cx="275" cy="590" rx="108" ry="62" fill="#34D399" transform="rotate(-24 275 590)"/>
         <ellipse cx="445" cy="560" rx="108" ry="62" fill="#10B981" transform="rotate(24 445 560)"/>
         <ellipse cx="360" cy="455" rx="74" ry="118" fill="#6EE7B7"/>
         <text x="360" y="1090" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#FEF08A">TANAM 1 POKOK</text>
         <text x="360" y="1142" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#A7F3D0">SELAMATKAN MASA DEPAN</text>`,
        'l9s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#0F766E',
        '#14B8A6',
        '#0C4A6E',
        `<rect x="90" y="310" width="540" height="580" rx="34" fill="#FFFFFF" opacity="0.96"/>
         <circle cx="360" cy="470" r="88" fill="#0D9488"/>
         <path d="M320 470 L350 500 L405 440" stroke="#FFFFFF" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
         <text x="360" y="635" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#0F172A">IKRAR HIJAU</text>
         <text x="360" y="692" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#0F766E">0% PLASTIK SEKALI GUNA</text>
         <rect x="175" y="750" width="370" height="72" rx="36" fill="#0F766E"/>
         <text x="360" y="796" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="900" fill="#FFFFFF">#SUNGAIKITABERSAMA</text>`,
        'l9s3'
      )
    ),
  ],

  // 10. Vlog Makanan dan Piknik (Vertical 9:16) — Checkered picnic mat, teh tarik, watermelon
  'layar-10': [
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#FEF2F2',
        '#FECACA',
        '#991B1B',
        `<g transform="translate(0,0)" opacity="0.22">
           <rect x="0" y="0" width="180" height="180" fill="#DC2626"/><rect x="360" y="0" width="180" height="180" fill="#DC2626"/>
           <rect x="180" y="180" width="180" height="180" fill="#DC2626"/><rect x="540" y="180" width="180" height="180" fill="#DC2626"/>
           <rect x="0" y="720" width="180" height="180" fill="#DC2626"/><rect x="360" y="720" width="180" height="180" fill="#DC2626"/>
         </g>
         <g transform="translate(150,360)">
           <rect x="65" y="110" width="120" height="240" rx="18" fill="#FEF3C7" stroke="#92400E" stroke-width="8"/>
           <rect x="75" y="185" width="100" height="155" rx="10" fill="#B45309"/>
           <path d="M185 110 C220 20 315 20 310 155" stroke="#F59E0B" stroke-width="34" fill="none" stroke-linecap="round"/>
           <rect x="255" y="160" width="120" height="220" rx="18" fill="#FEF3C7" stroke="#92400E" stroke-width="8"/>
           <rect x="265" y="210" width="100" height="160" rx="10" fill="#D97706"/>
         </g>
         <text x="360" y="880" text-anchor="middle" font-family="Arial,sans-serif" font-size="44" font-weight="900" fill="#FFFFFF">TEH TARIK KAW</text>
         <text x="360" y="934" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#FEE2E2">BUIH TEBAL &amp; PADU!</text>`,
        'l10s1'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#DCFCE7',
        '#86EFAC',
        '#14532D',
        `<circle cx="360" cy="600" r="245" fill="#166534"/>
         <polygon points="360,360 140,760 580,760" fill="#059669" opacity="0.5"/>
         <circle cx="360" cy="600" r="170" fill="#FFFBEB"/>
         <circle cx="360" cy="600" r="78" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="6"/>
         <ellipse cx="445" cy="545" rx="54" ry="40" fill="#991B1B"/>
         <ellipse cx="290" cy="645" rx="46" ry="34" fill="#FDE047"/>
         <circle cx="290" cy="645" r="20" fill="#F59E0B"/>
         <circle cx="430" cy="660" rx="22" r="22" fill="#86EFAC"/>
         <text x="360" y="945" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="900" fill="#FFFFFF">NASI LEMAK DAUN</text>`,
        'l10s2'
      )
    ),
    toSvgDataUrl(
      makeSceneSvg(
        false,
        '#FEF3C7',
        '#FCA5A5',
        '#7F1D1D',
        `<g transform="translate(150,430)">
           <path d="M40 240 A170 170 0 0 0 380 240 Z" fill="#15803D"/>
           <path d="M68 240 A142 142 0 0 0 352 240 Z" fill="#FEF2F2"/>
           <path d="M84 240 A126 126 0 0 0 336 240 Z" fill="#EF4444"/>
           <g fill="#0F172A">
             <circle cx="155" cy="275" r="9"/><circle cx="210" cy="295" r="9"/><circle cx="268" cy="275" r="9"/>
             <circle cx="182" cy="328" r="8"/><circle cx="238" cy="328" r="8"/>
           </g>
         </g>
         <rect x="130" y="880" width="460" height="92" rx="46" fill="#7F1D1D"/>
         <text x="360" y="938" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="900" fill="#FEF08A">PIKNIK HUJUNG MINGGU</text>`,
        'l10s3'
      )
    ),
  ],
};

/**
 * Returns the strictly disjoint 4 media URLs for a given template ID.
 * Slot 0 = Exclusive photorealistic hero photo.
 * Slots 1..3 = 3 exclusive theme-matched SVG illustrated scenes.
 */
export function getTemplateSceneMediaUrls(templateId: string): [string, string, string, string] {
  const hero = LAYAR_HERO_PHOTOS[templateId] || heroLayar1Url;
  const companions = UNIQUE_COMPANION_SCENES[templateId] || UNIQUE_COMPANION_SCENES['layar-1'];
  return [hero, companions[0], companions[1], companions[2]];
}

export function getTemplateSceneMediaUrl(templateId: string, sceneIndex: number): string {
  const urls = getTemplateSceneMediaUrls(templateId);
  return urls[Math.max(0, Math.min(3, sceneIndex)) % 4];
}

/**
 * Renders a completely distinct SVG gallery thumbnail for each of the 10 Layar templates
 * in Modul Templat, reflecting each template's true theme, colors, aspect ratio, and strict 10–20s duration.
 */
export function buildUniqueLayarThumbnailSvg(
  tmplId: string,
  badge: string,
  durationSec: number
): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const durLabel = `0:${durationSec < 10 ? '0' : ''}${durationSec}`;
  const isWide = tmplId === 'layar-7';

  const scenes: Record<string, { bg: [string, string]; tag: string; art: string }> = {
    'layar-1': {
      bg: ['#0EA5E9', '#065F46'],
      tag: 'AIR TERJUN & VLOG',
      art: `<circle cx="226" cy="36" r="18" fill="#FEF08A"/><path d="M0 112 Q60 66 130 100 T280 86 L280 150 L0 150 Z" fill="#047857"/><rect x="116" y="70" width="38" height="48" rx="6" fill="#E0F2FE" opacity="0.9"/><rect x="118" y="88" width="34" height="30" rx="6" fill="#38BDF8" opacity="0.7"/><circle cx="72" cy="84" r="14" fill="#10B981"/><rect x="69" y="96" width="6" height="18" fill="#78350F"/>`,
    },
    'layar-2': {
      bg: ['#1E3A8A', '#059669'],
      tag: 'KAFE PORT HEALING',
      art: `<path d="M0 95 Q110 62 280 90 L280 150 L0 150 Z" fill="#065F46" opacity="0.7"/><rect x="165" y="48" width="44" height="58" rx="6" fill="#ECFDF5"/><rect x="170" y="64" width="34" height="38" rx="4" fill="#65A30D"/><rect x="195" y="34" width="5" height="42" fill="#065F46" transform="rotate(14 195 34)"/><path d="M22 64 Q85 96 146 64" stroke="#FDE68A" stroke-width="5" fill="none"/>`,
    },
    'layar-3': {
      bg: ['#064E3B', '#047857'],
      tag: 'ENGGANG & RIMBA',
      art: `<path d="M60 0 L120 150 L92 150 L36 0 Z" fill="#FEF08A" opacity="0.14"/><ellipse cx="185" cy="70" rx="28" ry="18" fill="#0F172A"/><circle cx="164" cy="58" r="13" fill="#0F172A"/><path d="M150 56 Q126 50 120 62 Q132 68 152 66 Z" fill="#FACC15"/><path d="M148 52 Q138 40 150 38 Z" fill="#EF4444"/><rect x="16" y="0" width="22" height="150" fill="#052E16"/><rect x="242" y="0" width="24" height="150" fill="#052E16"/>`,
    },
    'layar-4': {
      bg: ['#0284C7', '#06B6D4'],
      tag: 'BOT & PULAU TURQUOISE',
      art: `<circle cx="232" cy="34" r="17" fill="#FEF08A"/><path d="M0 98 Q90 88 180 98 T280 92 L280 150 L0 150 Z" fill="#0369A1"/><path d="M0 116 Q110 108 280 118 L280 150 L0 150 Z" fill="#FDE68A"/><path d="M90 84 L196 84 L178 104 L106 104 Z" fill="#EA580C"/><line x1="142" y1="84" x2="142" y2="42" stroke="#78350F" stroke-width="4"/><polygon points="144,44 186,78 144,78" fill="#FFFFFF"/>`,
    },
    'layar-5': {
      bg: ['#BE185D', '#10B981'],
      tag: 'LADANG TEH & STRAWBERI',
      art: `<path d="M0 78 Q120 52 280 76 L280 150 L0 150 Z" fill="#059669"/><path d="M0 96 Q140 72 280 96 L280 150 L0 150 Z" fill="#047857"/><path d="M196 52 C170 52 164 82 196 112 C228 82 222 52 196 52 Z" fill="#E11D48" stroke="#FFFFFF" stroke-width="2"/><polygon points="196,42 184,54 208,54" fill="#16A34A"/><circle cx="62" cy="48" r="16" fill="#FFFFFF" opacity="0.5"/>`,
    },
    'layar-6': {
      bg: ['#0F172A', '#9A3412'],
      tag: 'KHEMAH & UNGGUN API',
      art: `<circle cx="222" cy="36" r="14" fill="#FEF08A"/><polygon points="94,48 44,116 144,116" fill="#F97316" stroke="#FEF08A" stroke-width="2"/><polygon points="94,64 78,116 110,116" fill="#FEF08A"/><path d="M196 68 C216 90 220 106 196 118 C172 106 176 90 196 68 Z" fill="#F97316"/><path d="M196 86 C206 98 208 108 196 114 C184 108 186 98 196 86 Z" fill="#FACC15"/>`,
    },
    'layar-7': {
      bg: ['#4C1D95', '#8B5CF6'],
      tag: 'KELUARGA & ZOO 16:9',
      art: `<rect x="0" y="102" width="280" height="48" fill="#16A34A"/><circle cx="88" cy="76" r="16" fill="#FDE68A"/><ellipse cx="88" cy="100" rx="18" ry="12" fill="#EC4899"/><ellipse cx="186" cy="82" rx="22" ry="16" fill="#FFFFFF"/><ellipse cx="176" cy="58" rx="6" ry="16" fill="#FFFFFF"/><ellipse cx="196" cy="58" rx="6" ry="16" fill="#FFFFFF"/><circle cx="180" cy="80" r="2.2" fill="#0F172A"/><circle cx="192" cy="80" r="2.2" fill="#0F172A"/>`,
    },
    'layar-8': {
      bg: ['#EA580C', '#FACC15'],
      tag: 'KOMEDI SI OYEN',
      art: `<ellipse cx="140" cy="78" rx="34" ry="28" fill="#F97316" stroke="#0F172A" stroke-width="3"/><polygon points="112,58 118,34 134,54" fill="#F97316" stroke="#0F172A" stroke-width="3"/><polygon points="168,58 162,34 146,54" fill="#F97316" stroke="#0F172A" stroke-width="3"/><rect x="114" y="64" width="22" height="14" rx="4" fill="#0F172A"/><rect x="144" y="64" width="22" height="14" rx="4" fill="#0F172A"/><line x1="136" y1="70" x2="144" y2="70" stroke="#0F172A" stroke-width="3"/>`,
    },
    'layar-9': {
      bg: ['#042F2E', '#0D9488'],
      tag: 'KEMPEN ALAM & SUNGAI',
      art: `<circle cx="140" cy="70" r="32" fill="none" stroke="#5EEAD4" stroke-width="6" stroke-dasharray="48 16"/><path d="M140 50 C126 66 124 80 140 94 C156 80 154 66 140 50 Z" fill="#34D399"/><path d="M0 108 Q140 92 280 112 L280 150 L0 150 Z" fill="#065F46"/>`,
    },
    'layar-10': {
      bg: ['#991B1B', '#EF4444'],
      tag: 'PIKNIK & NASI LEMAK',
      art: `<rect x="0" y="96" width="280" height="54" fill="#FEF2F2" opacity="0.28"/><circle cx="104" cy="84" r="28" fill="#166534"/><circle cx="104" cy="84" r="20" fill="#FFFBEB"/><circle cx="104" cy="84" r="9" fill="#FFFFFF"/><ellipse cx="116" cy="76" rx="7" ry="5" fill="#991B1B"/><rect x="168" y="54" width="24" height="44" rx="4" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/><rect x="171" y="68" width="18" height="28" rx="2" fill="#D97706"/>`,
    },
  };

  const s = scenes[tmplId] || scenes['layar-1'];
  return `<svg viewBox="0 0 280 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lbg_${esc(tmplId)}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${s.bg[0]}"/>
        <stop offset="100%" stop-color="${s.bg[1]}"/>
      </linearGradient>
    </defs>
    <rect width="280" height="150" rx="12" fill="url(#lbg_${esc(tmplId)})"/>
    ${s.art}
    <rect x="12" y="8" width="60" height="3.5" rx="1.7" fill="#FACC15"/>
    <rect x="76" y="8" width="60" height="3.5" rx="1.7" fill="#FFFFFF" fill-opacity="0.45"/>
    <rect x="140" y="8" width="60" height="3.5" rx="1.7" fill="#FFFFFF" fill-opacity="0.45"/>
    <rect x="204" y="8" width="64" height="3.5" rx="1.7" fill="#FFFFFF" fill-opacity="0.45"/>
    <rect x="12" y="16" width="84" height="15" rx="7.5" fill="#000000" fill-opacity="0.72"/>
    <circle cx="21" cy="23.5" r="3" fill="#EF4444"/>
    <text x="28" y="26.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FFFFFF">REC 0:00/${durLabel}</text>
    <rect x="214" y="16" width="54" height="15" rx="7.5" fill="#0F172A" fill-opacity="0.75"/>
    <text x="241" y="26.5" font-family="Arial,sans-serif" font-size="6.8" font-weight="bold" fill="#FACC15" text-anchor="middle">${isWide ? '16:9 HD' : '9:16'}</text>
    <rect x="12" y="110" width="256" height="32" rx="8" fill="#000000" fill-opacity="0.82" stroke="#FACC15" stroke-width="1.4"/>
    <text x="140" y="123" font-family="Arial,sans-serif" font-size="7.6" font-weight="bold" fill="#FACC15" text-anchor="middle">${esc(s.tag)} · ${esc(badge)}</text>
    <text x="140" y="135" font-family="Arial,sans-serif" font-size="7.2" font-weight="bold" fill="#FFFFFF" text-anchor="middle">4 Babak Unik • ${durationSec}s • Audio &amp; Efek Tersedia</text>
  </svg>`;
}
