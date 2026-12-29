import {
  BentangAnimCategory,
  BentangAnimConfig,
  BentangAnimDirection,
  BentangAnimMode,
  BentangAnimRepeat,
  BentangAnimSpeed,
  BentangAnimStyleId,
  SlideElementAnimationType,
  SlideTransitionType,
} from '../types/pejabat';

export interface BentangAnimStyleMeta {
  id: BentangAnimStyleId;
  label: string;
  category: BentangAnimCategory | 'tiada';
}

export const BENTANG_ANIM_STYLE_LIST: BentangAnimStyleMeta[] = [
  { id: 'tiada', label: 'Tiada', category: 'tiada' },
  // === MASUK (14 kesan) ===
  { id: 'muncul', label: 'Muncul', category: 'masuk' },
  { id: 'pudar', label: 'Pudar', category: 'masuk' },
  { id: 'terbang_masuk', label: 'Terbang Masuk', category: 'masuk' },
  { id: 'terapung_masuk', label: 'Terapung Masuk', category: 'masuk' },
  { id: 'belah', label: 'Belah', category: 'masuk' },
  { id: 'sapu', label: 'Sapu', category: 'masuk' },
  { id: 'bentuk', label: 'Bentuk', category: 'masuk' },
  { id: 'roda', label: 'Roda', category: 'masuk' },
  { id: 'bar_rawak', label: 'Bar Rawak', category: 'masuk' },
  { id: 'membesar_pusing', label: 'Membesar & Pusing', category: 'masuk' },
  { id: 'zoom_masuk', label: 'Zoom', category: 'masuk' },
  { id: 'swivel', label: 'Swivel', category: 'masuk' },
  { id: 'pusing_pivot', label: 'Pusing Pivot', category: 'masuk' },
  { id: 'lantun_masuk', label: 'Lantun', category: 'masuk' },
  // === PENEKANAN (19 kesan) ===
  { id: 'denyut', label: 'Denyut', category: 'penekanan' },
  { id: 'denyut_warna', label: 'Denyut Warna', category: 'penekanan' },
  { id: 'jongkang_jongket', label: 'Jongkang-jongket', category: 'penekanan' },
  { id: 'putar', label: 'Putar', category: 'penekanan' },
  { id: 'membesar_kecut', label: 'Membesar/Kecut', category: 'penekanan' },
  { id: 'kurang_tepu', label: 'Kurang Tepu', category: 'penekanan' },
  { id: 'gelapkan', label: 'Gelapkan', category: 'penekanan' },
  { id: 'cerahkan', label: 'Cerahkan', category: 'penekanan' },
  { id: 'ketelusan', label: 'Ketelusan', category: 'penekanan' },
  { id: 'warna_objek', label: 'Warna Objek', category: 'penekanan' },
  { id: 'warna_pelengkap', label: 'Warna Pelengkap', category: 'penekanan' },
  { id: 'warna_garis', label: 'Warna Garis', category: 'penekanan' },
  { id: 'warna_isian', label: 'Warna Isian', category: 'penekanan' },
  { id: 'warna_berus', label: 'Warna Berus', category: 'penekanan' },
  { id: 'warna_fon', label: 'Warna Fon', category: 'penekanan' },
  { id: 'garis_bawah', label: 'Garis Bawah', category: 'penekanan' },
  { id: 'kilat_tebal', label: 'Kilat Tebal', category: 'penekanan' },
  { id: 'tunjuk_tebal', label: 'Tunjuk Tebal', category: 'penekanan' },
  { id: 'ombak', label: 'Ombak', category: 'penekanan' },
  // === KELUAR (13 kesan) ===
  { id: 'hilang', label: 'Hilang', category: 'keluar' },
  { id: 'pudar_keluar', label: 'Pudar Keluar', category: 'keluar' },
  { id: 'terbang_keluar', label: 'Terbang Keluar', category: 'keluar' },
  { id: 'terapung_keluar', label: 'Terapung Keluar', category: 'keluar' },
  { id: 'belah_keluar', label: 'Belah Keluar', category: 'keluar' },
  { id: 'sapu_keluar', label: 'Sapu Keluar', category: 'keluar' },
  { id: 'bentuk_keluar', label: 'Bentuk Keluar', category: 'keluar' },
  { id: 'roda_keluar', label: 'Roda Keluar', category: 'keluar' },
  { id: 'bar_rawak_keluar', label: 'Bar Rawak Keluar', category: 'keluar' },
  { id: 'kecut_pusing', label: 'Kecut & Pusing', category: 'keluar' },
  { id: 'zum_keluar', label: 'Zum Keluar', category: 'keluar' },
  { id: 'pusing_pivot_keluar', label: 'Pusing Pivot Keluar', category: 'keluar' },
  { id: 'lantun_keluar', label: 'Lantun Keluar', category: 'keluar' },
  // === LALUAN ANIMASI / MOTION PATH (5 kesan) ===
  { id: 'laluan_kanan', label: 'Garis Kanan', category: 'laluan' },
  { id: 'laluan_bawah', label: 'Garis Turun', category: 'laluan' },
  { id: 'laluan_naik', label: 'Garis Naik', category: 'laluan' },
  { id: 'laluan_lengkung', label: 'Lengkung S', category: 'laluan' },
  { id: 'laluan_gelung', label: 'Gelung Orbit', category: 'laluan' },
];

const LEGACY_STYLE_META: Record<
  string,
  { label: string; category: BentangAnimCategory }
> = {
  naik: { label: 'Naik', category: 'masuk' },
  kuali: { label: 'Kuali', category: 'masuk' },
  lenyap: { label: 'Lenyap', category: 'masuk' },
  pop: { label: 'Pop', category: 'masuk' },
  kabur: { label: 'Kabur', category: 'masuk' },
  sukses: { label: 'Sukses', category: 'masuk' },
  tarik: { label: 'Tarik', category: 'masuk' },
  baselines: { label: 'Baselines', category: 'masuk' },
  drift: { label: 'Drift', category: 'masuk' },
  tectonik: { label: 'Tectonik', category: 'masuk' },
  lantun: { label: 'Lantun', category: 'masuk' },
  pusing: { label: 'Pusing', category: 'masuk' },
  balik: { label: 'Balik 3D', category: 'masuk' },
  ayun: { label: 'Ayun', category: 'penekanan' },
  zum: { label: 'Zum', category: 'masuk' },
  gegar: { label: 'Gegar', category: 'penekanan' },
  tiris: { label: 'Tiris', category: 'masuk' },
  kilat: { label: 'Kilat', category: 'penekanan' },
};

const DIRECT_KELUAR_STYLE_IDS = new Set<BentangAnimStyleId>([
  'hilang',
  'pudar_keluar',
  'terbang_keluar',
  'terapung_keluar',
  'belah_keluar',
  'sapu_keluar',
  'bentuk_keluar',
  'roda_keluar',
  'bar_rawak_keluar',
  'kecut_pusing',
  'zum_keluar',
  'pusing_pivot_keluar',
  'lantun_keluar',
]);

export function getBentangAnimCategory(
  styleId: BentangAnimStyleId
): BentangAnimCategory | 'tiada' {
  if (styleId === 'tiada') return 'tiada';
  const found = BENTANG_ANIM_STYLE_LIST.find((item) => item.id === styleId);
  if (found) return found.category;
  return LEGACY_STYLE_META[styleId]?.category || 'masuk';
}

export function getBentangAnimLabel(styleId: BentangAnimStyleId): string {
  const found = BENTANG_ANIM_STYLE_LIST.find((item) => item.id === styleId);
  if (found) return found.label;
  return LEGACY_STYLE_META[styleId]?.label || styleId;
}

export const DEFAULT_BENTANG_ANIM_CONFIG: BentangAnimConfig = {
  style: 'tiada',
  mode: 'masuk',
  speed: 'biasa',
  direction: 'bawah',
  delayMs: 0,
  repeat: '1',
};

export function getSmartModesForAnim(
  styleId: BentangAnimStyleId
): Array<{ value: BentangAnimMode; label: string }> {
  const cat = getBentangAnimCategory(styleId);
  if (cat === 'penekanan') {
    return [
      { value: 'penekanan', label: 'Penekanan (Dalam Slaid)' },
      { value: 'masuk', label: 'Masuk + Penekanan' },
      { value: 'kedua', label: 'Berulang Di Tempat' },
    ];
  }
  if (cat === 'keluar') {
    return [
      { value: 'keluar', label: 'Keluar (Dari Dalam ke Luar)' },
      { value: 'masuk', label: 'Masuk (Songsang)' },
      { value: 'kedua', label: 'Kedua-duanya' },
    ];
  }
  if (cat === 'laluan') {
    return [
      { value: 'laluan', label: 'Laluan Pergerakan' },
      { value: 'kedua', label: 'Pergi & Balik' },
    ];
  }
  return [
    { value: 'masuk', label: 'Masuk (Dari Luar ke Dalam)' },
    { value: 'keluar', label: 'Keluar' },
    { value: 'kedua', label: 'Kedua-duanya' },
  ];
}

export function getSmartDirectionsForAnim(
  styleId: BentangAnimStyleId
): Array<{ value: BentangAnimDirection; label: string }> {
  const cat = getBentangAnimCategory(styleId);

  if (cat === 'penekanan') {
    if (styleId === 'putar') {
      return [
        { value: 'ikut_jam', label: 'Putar Ikut Jam (360°)' },
        { value: 'lawan_jam', label: 'Putar Lawan Jam (360°)' },
      ];
    }
    if (styleId === 'membesar_kecut') {
      return [
        { value: 'dalam', label: 'Membesar (Dalam Slaid)' },
        { value: 'luar', label: 'Mengecut (Dalam Slaid)' },
      ];
    }
    if (styleId === 'jongkang_jongket' || styleId === 'ombak') {
      return [
        { value: 'mendatar', label: 'Condong Kiri–Kanan' },
        { value: 'menegak', label: 'Alunan Atas–Bawah' },
        { value: 'ikut_jam', label: 'Ikut Arah Jam' },
        { value: 'lawan_jam', label: 'Lawan Arah Jam' },
      ];
    }
    return [
      { value: 'dalam', label: 'Tengah (Dalam Slaid)' },
      { value: 'atas', label: 'Halus (Dalam Slaid)' },
      { value: 'bawah', label: 'Kuat (Dalam Slaid)' },
    ];
  }

  if (cat === 'keluar') {
    if (styleId === 'belah_keluar') {
      return [
        { value: 'menegak', label: 'Tutup Menegak ke Tengah' },
        { value: 'mendatar', label: 'Tutup Mendatar ke Tengah' },
        { value: 'atas', label: 'Keluar ke Atas' },
        { value: 'bawah', label: 'Keluar ke Bawah' },
      ];
    }
    if (
      styleId === 'roda_keluar' ||
      styleId === 'kecut_pusing' ||
      styleId === 'pusing_pivot_keluar'
    ) {
      return [
        { value: 'ikut_jam', label: 'Ikut Arah Jam' },
        { value: 'lawan_jam', label: 'Lawan Arah Jam' },
        { value: 'bawah', label: 'Keluar ke Bawah' },
        { value: 'atas', label: 'Keluar ke Atas' },
      ];
    }
    if (styleId === 'zum_keluar' || styleId === 'bentuk_keluar') {
      return [
        { value: 'luar', label: 'Mengecil ke Tengah' },
        { value: 'bawah', label: 'Keluar ke Bawah' },
        { value: 'atas', label: 'Keluar ke Atas' },
        { value: 'kiri', label: 'Keluar ke Kiri' },
        { value: 'kanan', label: 'Keluar ke Kanan' },
      ];
    }
    return [
      { value: 'bawah', label: 'Keluar ke Bawah' },
      { value: 'atas', label: 'Keluar ke Atas' },
      { value: 'kiri', label: 'Keluar ke Kiri' },
      { value: 'kanan', label: 'Keluar ke Kanan' },
    ];
  }

  if (cat === 'laluan') {
    return [
      { value: 'kanan', label: 'Luncur ke Kanan' },
      { value: 'kiri', label: 'Luncur ke Kiri' },
      { value: 'bawah', label: 'Luncur ke Bawah' },
      { value: 'atas', label: 'Luncur ke Atas' },
    ];
  }

  // Masuk & legacy
  if (styleId === 'belah') {
    return [
      { value: 'menegak', label: 'Belah Menegak (Tengah ke Sisi)' },
      { value: 'mendatar', label: 'Belah Mendatar (Tengah ke Atas/Bawah)' },
      { value: 'atas', label: 'Dari Atas' },
      { value: 'bawah', label: 'Dari Bawah' },
    ];
  }
  if (
    styleId === 'roda' ||
    styleId === 'membesar_pusing' ||
    styleId === 'pusing_pivot'
  ) {
    return [
      { value: 'ikut_jam', label: 'Ikut Arah Jam' },
      { value: 'lawan_jam', label: 'Lawan Arah Jam' },
      { value: 'bawah', label: 'Dari Bawah' },
      { value: 'atas', label: 'Dari Atas' },
    ];
  }
  if (styleId === 'zoom_masuk' || styleId === 'bentuk' || styleId === 'swivel') {
    return [
      { value: 'dalam', label: 'Dari Tengah ke Dalam' },
      { value: 'bawah', label: 'Dari Bawah' },
      { value: 'atas', label: 'Dari Atas' },
      { value: 'kiri', label: 'Dari Kiri' },
      { value: 'kanan', label: 'Dari Kanan' },
    ];
  }
  return [
    { value: 'bawah', label: 'Dari Bawah ke Atas' },
    { value: 'atas', label: 'Dari Atas ke Bawah' },
    { value: 'kiri', label: 'Dari Kiri ke Kanan' },
    { value: 'kanan', label: 'Dari Kanan ke Kiri' },
  ];
}

export function getDefaultConfigForStyle(
  styleId: BentangAnimStyleId,
  prevConfig?: BentangAnimConfig
): BentangAnimConfig {
  const cat = getBentangAnimCategory(styleId);
  const baseSpeed = prevConfig?.speed || 'biasa';
  const baseDelay = prevConfig?.delayMs ?? 0;
  const baseRepeat: BentangAnimRepeat = prevConfig?.repeat || '1';

  if (styleId === 'tiada') {
    return {
      style: 'tiada',
      mode: 'masuk',
      speed: baseSpeed,
      direction: 'bawah',
      delayMs: 0,
      repeat: '1',
    };
  }

  const defaultMode: BentangAnimMode =
    cat === 'penekanan'
      ? 'penekanan'
      : cat === 'keluar'
      ? 'keluar'
      : cat === 'laluan'
      ? 'laluan'
      : 'masuk';

  const smartDirs = getSmartDirectionsForAnim(styleId);
  const preferredDir =
    prevConfig?.direction &&
    smartDirs.some((d) => d.value === prevConfig.direction)
      ? prevConfig.direction
      : smartDirs[0]?.value || 'bawah';

  return {
    style: styleId,
    mode: defaultMode,
    speed: baseSpeed,
    direction: preferredDir,
    delayMs: baseDelay,
    durationMs: prevConfig?.durationMs,
    startTrigger: prevConfig?.startTrigger || 'onClick',
    repeat: baseRepeat,
  };
}

export function getAnimSpeedDurationMs(
  speed: BentangAnimSpeed,
  mode: BentangAnimMode,
  customDurationMs?: number
): number {
  if (typeof customDurationMs === 'number' && customDurationMs >= 150) {
    return Math.round(customDurationMs);
  }
  const base =
    speed === 'perlahan' ? 1400 : speed === 'laju' ? 380 : 720;
  return mode === 'kedua' ? Math.round(base * 1.9) : base;
}

export function legacySlideTransitionToAnimConfig(
  transition?: SlideTransitionType,
  durationMs?: number
): BentangAnimConfig {
  const speed: BentangAnimSpeed =
    durationMs && durationMs >= 850
      ? 'perlahan'
      : durationMs && durationMs <= 420
      ? 'laju'
      : 'biasa';
  const map: Record<SlideTransitionType, BentangAnimStyleId> = {
    none: 'tiada',
    fade: 'lenyap',
    push: 'kuali',
    wipe: 'sapu',
    zoom: 'sukses',
    split: 'tarik',
    flip: 'tectonik',
    bounce: 'pop',
    cover: 'naik',
  };
  return {
    style: transition ? map[transition] || 'lenyap' : 'tiada',
    mode: 'masuk',
    speed,
    direction: 'atas',
    delayMs: 0,
    repeat: '1',
  };
}

export function legacyElementAnimToAnimConfig(
  anim?: SlideElementAnimationType,
  durationMs?: number,
  delayMs?: number
): BentangAnimConfig {
  const speed: BentangAnimSpeed =
    durationMs && durationMs >= 950
      ? 'perlahan'
      : durationMs && durationMs <= 450
      ? 'laju'
      : 'biasa';
  const map: Record<SlideElementAnimationType, BentangAnimStyleId> = {
    none: 'tiada',
    fadeIn: 'lenyap',
    flyInUp: 'naik',
    flyInLeft: 'kuali',
    flyInRight: 'drift',
    zoomIn: 'sukses',
    bounceIn: 'pop',
    wipeIn: 'sapu',
    floatIn: 'baselines',
    pulse: 'tarik',
    spin: 'tectonik',
  };
  return {
    style: anim ? map[anim] || 'tiada' : 'tiada',
    mode: 'masuk',
    speed,
    direction: 'atas',
    delayMs: delayMs ?? 0,
    repeat: '1',
  };
}

export function getBentangAnimClassAndVars(
  config: BentangAnimConfig | undefined,
  isSlideShow: boolean
): {
  className: string;
  styleVars: Record<string, string>;
} {
  if (!config || config.style === 'tiada') {
    return { className: '', styleVars: {} };
  }

  const cat = getBentangAnimCategory(config.style);
  const mode: BentangAnimMode =
    config.mode ||
    (cat === 'penekanan'
      ? 'penekanan'
      : cat === 'keluar'
      ? 'keluar'
      : cat === 'laluan'
      ? 'laluan'
      : 'masuk');
  const dir: BentangAnimDirection = config.direction || 'bawah';
  const speed: BentangAnimSpeed = config.speed || 'biasa';
  const durMs = getAnimSpeedDurationMs(speed, mode, config.durationMs);
  const delayMs = config.delayMs ?? 0;
  const repeat: BentangAnimRepeat = config.repeat || '1';

  let playbackMode: string = mode;

  if (cat === 'penekanan') {
    playbackMode = 'penekanan';
  } else if (cat === 'laluan') {
    playbackMode = mode === 'kedua' ? 'laluan-kedua' : 'laluan';
  } else if (DIRECT_KELUAR_STYLE_IDS.has(config.style)) {
    if (mode === 'keluar') {
      playbackMode = isSlideShow ? 'keluar-direct' : 'keluar-direct-preview';
    } else if (mode === 'masuk') {
      playbackMode = 'masuk-reverse';
    } else {
      playbackMode = isSlideShow ? 'keluar-direct' : 'keluar-direct-preview';
    }
  } else {
    if (!isSlideShow && (mode === 'keluar' || mode === 'kedua')) {
      playbackMode = `${mode}-preview`;
    }
  }

  return {
    className: `bentang-anim-${config.style} bentang-dir-${dir} bentang-mode-${playbackMode}`,
    styleVars: {
      '--bentang-anim-dur': `${durMs}ms`,
      '--bentang-anim-delay': `${delayMs}ms`,
      '--bentang-anim-iter': repeat,
    },
  };
}
