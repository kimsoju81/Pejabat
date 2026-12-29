import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { UserProfile } from '../types/pejabat';
import { stripLegacyAuthFields } from '../utils/pejabatBackup';

export const MALAYSIAN_STATES = [
  'Wilayah Persekutuan Kuala Lumpur',
  'Wilayah Persekutuan Putrajaya',
  'Wilayah Persekutuan Labuan',
  'Selangor Darul Ehsan',
  "Johor Darul Ta'zim",
  'Pulau Pinang',
  'Perak Darul Ridzuan',
  'Kedah Darul Aman',
  'Kelantan Darul Naim',
  'Terengganu Darul Iman',
  'Pahang Darul Makmur',
  'Negeri Sembilan Darul Khusus',
  'Melaka',
  'Perlis Indera Kayangan',
  'Sabah',
  'Sarawak',
];

interface PejabatProfileCardProps {
  userProfile: UserProfile;
  onSaveProfile: (updatedProfile: UserProfile) => void;
  onClearLaciData?: () => void;
  /** Runs Auto Backup before finalizing Sign Out when user selects "Ya" */
  onRunAutoBackup?: () => Promise<{ fileName: string; statusMessage: string }>;
  mode?: 'settings' | 'backup-gate';
  onCompletedForBackup?: (updatedProfile: UserProfile) => void;
  onGoToImportDirectly?: () => void;
}

async function compressAvatarFileToDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Gagal membaca fail gambar.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const size = 240;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(src);
            return;
          }
          const minSide = Math.min(img.width, img.height);
          const sx = Math.max(0, (img.width - minSide) / 2);
          const sy = Math.max(0, (img.height - minSide) / 2);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        } catch {
          resolve(src);
        }
      };
      img.onerror = () => reject(new Error('Format gambar tidak disokong.'));
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Gagal membaca fail gambar.'));
    reader.readAsDataURL(file);
  });
}

export const PejabatProfileCard: React.FC<PejabatProfileCardProps> = ({
  userProfile,
  onSaveProfile,
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [showExtraDetails, setShowExtraDetails] = useState<boolean>(false);
  const [formState, setFormState] = useState<UserProfile>(() =>
    stripLegacyAuthFields(userProfile)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const formStateRef = useRef<UserProfile>(formState);
  formStateRef.current = formState;

  useEffect(() => {
    setFormState(stripLegacyAuthFields(userProfile));
  }, [userProfile]);

  const hubunganDisplay = [
    formState.roleTitle?.trim(),
    formState.phone?.trim(),
  ]
    .filter(Boolean)
    .join(' · ');

  const handleStartEditing = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditing(true);
    setFormError(null);
    setSavedBanner(null);
    window.setTimeout(() => {
      fullNameInputRef.current?.focus();
    }, 40);
  };

  const handleAvatarSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (avatarInputRef.current) avatarInputRef.current.value = '';
    if (!file.type.startsWith('image/')) {
      setFormError('Sila pilih fail gambar yang sah (PNG, JPG atau WEBP).');
      return;
    }
    try {
      const dataUrl = await compressAvatarFileToDataUrl(file);
      const next = stripLegacyAuthFields({
        ...formStateRef.current,
        avatarDataUrl: dataUrl,
      });
      setFormState(next);
      setFormError(null);
      if (!isEditing) {
        onSaveProfile(next);
        setSavedBanner('Gambar profil dikemas kini.');
        window.setTimeout(() => setSavedBanner(null), 2400);
      }
    } catch {
      setFormError('Gagal memuatkan gambar profil.');
    }
  };

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedBanner(null);

    const nextProfile = stripLegacyAuthFields(formState);
    setFormState(nextProfile);
    onSaveProfile(nextProfile);
    setIsEditing(false);
    setSavedBanner('Maklumat profil berjaya disimpan.');
    window.setTimeout(() => setSavedBanner(null), 3200);
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Pastel Lavender Outer Stage */}
      <div className="rounded-[28px] bg-gradient-to-b from-[#DFD9FA] via-[#E5E0FB] to-[#ECE9FC] px-3.5 sm:px-5 pt-14 pb-5 shadow-inner border border-[#CFC6F5]/70">
        {/* Minimalist Warm Cream Identity Card */}
        <form
          noValidate
          onSubmit={handleSubmitProfile}
          className="relative rounded-[24px] bg-[#FFFDF0] border border-[#E8E0C5] shadow-[0_14px_34px_rgba(30,27,75,0.10)] px-5 sm:px-6 pt-14 pb-6 space-y-4"
        >
          {/* Floating Circular Avatar Overlapping Top Center */}
          <div className="absolute -top-11 left-1/2 -translate-x-1/2">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleAvatarSelected(e)}
            />
            <div className="relative group">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                title="Tukar gambar profil"
                aria-label="Muat naik atau tukar gambar profil"
                className="w-22 h-22 sm:w-24 sm:h-24 rounded-full border-4 border-[#FFFDF0] bg-gradient-to-b from-[#DDD6FE] via-[#D8E7F2] to-[#C6E5DC] shadow-[0_8px_20px_rgba(30,41,59,0.14)] overflow-hidden flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              >
                {formState.avatarDataUrl ? (
                  <img
                    src={formState.avatarDataUrl}
                    alt="Gambar Profil Pengguna"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <svg
                    viewBox="0 0 80 80"
                    className="w-full h-full"
                    aria-hidden="true"
                  >
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      fill="#D5D2F7"
                      opacity="0.55"
                    />
                    <circle
                      cx="40"
                      cy="31"
                      r="11.5"
                      fill="#F9D7C3"
                      stroke="#475569"
                      strokeWidth="2.4"
                    />
                    <path
                      d="M19 63 C22 49, 30 45, 40 45 C50 45, 58 49, 61 63"
                      fill="#F9D7C3"
                      stroke="#475569"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Pilih gambar profil"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#FED7AA] hover:bg-[#FDBA74] border-2 border-[#FFFDF0] text-[#431407] flex items-center justify-center shadow-sm cursor-pointer transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card Header Row */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E7DEC4]">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#334155]">
                KAD IDENTITI PEJABAT
              </p>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] tracking-tight truncate mt-0.5">
                {formState.fullName?.trim() || 'Profil Pejabat'}
              </h3>
              {isEditing && (
                <p className="text-[11px] font-semibold text-[#B45309] mt-0.5">
                  Mod suntingan aktif — semua medan adalah pilihan
                </p>
              )}
            </div>

            <button
              key="btn-sunting-profil"
              type="button"
              onClick={handleStartEditing}
              disabled={isEditing}
              aria-pressed={isEditing}
              className={`min-h-[40px] px-4 py-1.5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0 ${
                isEditing
                  ? 'bg-[#FDE6C4] text-[#7C2D12] opacity-80 cursor-default border border-[#F5B982]'
                  : 'bg-[#FED7AA] hover:bg-[#FDBA74] text-[#431407] cursor-pointer'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Sedang Sunting' : 'Sunting'}</span>
            </button>
          </div>

          {/* Feedback Banners */}
          {savedBanner && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{savedBanner}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-900 flex items-start gap-2"
            >
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Stacked Minimalist Fields (All Optional — No Password, No ID Profil Sandaran) */}
          <div className="space-y-3.5">
            {/* 1. Nama */}
            <div className="space-y-1">
              <label
                htmlFor="pejabat-card-fullname"
                className="block text-xs font-bold text-[#334155]"
              >
                Nama:{' '}
                <span className="font-normal text-[#64748B]">(Pilihan)</span>
              </label>
              {isEditing ? (
                <input
                  ref={fullNameInputRef}
                  id="pejabat-card-fullname"
                  type="text"
                  value={formState.fullName}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  placeholder="Masukkan nama penuh (pilihan)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E8EBF3] border border-transparent focus:border-[#94A3B8] focus:bg-white text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus:outline-none transition-colors"
                />
              ) : (
                <div className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#E8EBF3] text-sm font-semibold text-[#1E293B]">
                  {formState.fullName?.trim() || '—'}
                </div>
              )}
            </div>

            {/* 2. E-mel */}
            <div className="space-y-1">
              <label
                htmlFor="pejabat-card-email"
                className="block text-xs font-bold text-[#334155]"
              >
                E-mel:{' '}
                <span className="font-normal text-[#64748B]">(Pilihan)</span>
              </label>
              {isEditing ? (
                <input
                  id="pejabat-card-email"
                  type="email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="Contoh: nama@organisasi.my (pilihan)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E8EBF3] border border-transparent focus:border-[#94A3B8] focus:bg-white text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus:outline-none transition-colors"
                />
              ) : (
                <div className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#E8EBF3] text-sm font-semibold text-[#1E293B] break-all">
                  {formState.email?.trim() || '—'}
                </div>
              )}
            </div>

            {/* 3. Organisasi */}
            <div className="space-y-1">
              <label
                htmlFor="pejabat-card-org"
                className="block text-xs font-bold text-[#334155]"
              >
                Organisasi:{' '}
                <span className="font-normal text-[#64748B]">(Pilihan)</span>
              </label>
              {isEditing ? (
                <input
                  id="pejabat-card-org"
                  type="text"
                  value={formState.organization}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      organization: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Jabatan / Syarikat / Sekolah"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E8EBF3] border border-transparent focus:border-[#94A3B8] focus:bg-white text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus:outline-none transition-colors"
                />
              ) : (
                <div className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#E8EBF3] text-sm font-semibold text-[#1E293B]">
                  {formState.organization?.trim() || '—'}
                </div>
              )}
            </div>

            {/* 4. No. MyKad (Optional) */}
            <div className="space-y-1">
              <label
                htmlFor="pejabat-card-mykad"
                className="block text-xs font-bold text-[#334155]"
              >
                No. MyKad:{' '}
                <span className="font-normal text-[#64748B]">(Pilihan)</span>
              </label>
              {isEditing ? (
                <input
                  id="pejabat-card-mykad"
                  type="text"
                  autoComplete="off"
                  value={formState.icNumber}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      icNumber: e.target.value,
                    }))
                  }
                  placeholder="Pilihan (tidak diperlukan untuk sandaran)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#E8EBF3] border border-transparent focus:border-[#94A3B8] focus:bg-white text-sm font-mono font-bold text-[#1E293B] placeholder:text-slate-400 focus:outline-none transition-colors"
                />
              ) : (
                <div className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#E8EBF3] text-sm font-mono font-semibold text-[#1E293B]">
                  {formState.icNumber?.trim() || '—'}
                </div>
              )}
            </div>

            {/* 5. Negeri */}
            <div className="space-y-1 pt-0.5">
              <label
                htmlFor="pejabat-card-state"
                className="block text-xs font-bold text-[#334155]"
              >
                Negeri:
              </label>
              {isEditing ? (
                <select
                  id="pejabat-card-state"
                  value={formState.stateName}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      stateName: e.target.value,
                    }))
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#D8D2BA] text-sm font-semibold text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
                >
                  <option value="">
                    -- Pilih Negeri / Wilayah Persekutuan --
                  </option>
                  {MALAYSIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-sm font-semibold text-[#0F172A]">
                  {formState.stateName?.trim() || '—'}
                </p>
              )}
            </div>

            {/* 6. Hubungan */}
            <div className="space-y-1">
              <label
                htmlFor="pejabat-card-role"
                className="block text-xs font-bold text-[#334155]"
              >
                Hubungan:
              </label>
              {isEditing ? (
                <input
                  id="pejabat-card-role"
                  type="text"
                  value={formState.roleTitle}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      roleTitle: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Pegawai Tadbir / Jawatan / Unit"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#D8D2BA] text-sm font-semibold text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
                />
              ) : (
                <p className="text-sm font-semibold text-[#0F172A] break-words">
                  {hubunganDisplay || '—'}
                </p>
              )}
            </div>

            {/* Collapsible Extra Details in Edit Mode */}
            {isEditing && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowExtraDetails((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#334155] hover:text-[#040D54] cursor-pointer"
                >
                  {showExtraDetails ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  <span>
                    {showExtraDetails
                      ? 'Sembunyikan butiran tambahan'
                      : 'Butiran tambahan (No. Telefon, Cogan Kata, Alamat & Foto)'}
                  </span>
                </button>

                {showExtraDetails && (
                  <div className="mt-3 space-y-3 pt-3 border-t border-[#E7DEC4]">
                    <div className="space-y-1">
                      <label
                        htmlFor="pejabat-card-phone"
                        className="block text-xs font-bold text-[#334155]"
                      >
                        No. Telefon:
                      </label>
                      <input
                        id="pejabat-card-phone"
                        type="tel"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        placeholder="01X-XXXXXXX"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#D8D2BA] text-sm font-mono text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="pejabat-card-motto"
                        className="block text-xs font-bold text-[#334155]"
                      >
                        Cogan Kata Surat Rasmi:
                      </label>
                      <input
                        id="pejabat-card-motto"
                        type="text"
                        value={formState.defaultMotto}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            defaultMotto: e.target.value,
                          }))
                        }
                        placeholder="Contoh: BERKHIDMAT UNTUK NEGARA"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#D8D2BA] text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="pejabat-card-address"
                        className="block text-xs font-bold text-[#334155]"
                      >
                        Alamat Surat-Menyurat:
                      </label>
                      <textarea
                        id="pejabat-card-address"
                        rows={2}
                        value={formState.address}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#D8D2BA] text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
                      />
                    </div>

                    {formState.avatarDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            avatarDataUrl: undefined,
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Buang gambar profil</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Simpan / Batal Footer */}
          {isEditing && (
            <div className="pt-3 border-t border-[#E7DEC4] flex flex-wrap items-center justify-end gap-2.5">
              <button
                key="btn-batal-sunting"
                type="button"
                onClick={() => {
                  setFormState(stripLegacyAuthFields(userProfile));
                  setFormError(null);
                  setIsEditing(false);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#D8D2BA] text-xs font-bold text-[#334155] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                key="btn-simpan-profil"
                type="submit"
                className="flex-1 sm:flex-none min-h-[44px] px-5 py-2.5 rounded-xl bg-[#040D54] hover:bg-[#1B3B8B] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(4,13,84,0.20)] transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4 shrink-0" />
                <span>Simpan Profil</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
