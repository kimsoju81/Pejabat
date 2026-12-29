import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  LayoutGrid,
  RefreshCw,
  X,
} from 'lucide-react';
import { SavedWork } from '../types/pejabat';
import {
  clampCanvasDimensions,
  loadImageFileToDataUrl,
  releaseCanvas,
  safeCanvasToDataUrl,
} from '../utils/imageOperations';
import { KolajLaciPickerModal } from './LukisKolajModal';
import {
  ACCEPT_KOLAJ_FILES,
  UNSUPPORTED_FILE_INFO_MESSAGE,
  notifyUnsupportedPejabatFile,
  validatePejabatFileForContext,
} from '../utils/pejabatFileSecurity';

interface KolajStudioControllerProps {
  isOpen: boolean;
  savedWorks: SavedWork[];
  existingImageCount: number;
  onClose: () => void;
  onConfirmImages: (pickedImages: { url: string; title: string }[]) => void;
}

type KolajPickerStep = 'choice' | 'laci' | 'camera';

function KolajHeaderBannerIllustration() {
  return (
    <div className="w-full bg-white rounded-[20px] px-3 py-3 sm:px-5 sm:py-4 shadow-[0_6px_18px_rgba(30,27,75,0.08)] border border-white overflow-hidden">
      <svg
        viewBox="0 0 600 170"
        className="w-full h-auto block select-none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="kolaj-diamond-1">
            <rect x="46" y="34" width="96" height="96" rx="14" transform="rotate(45 94 82)" />
          </clipPath>
          <clipPath id="kolaj-diamond-2">
            <rect x="176" y="34" width="96" height="96" rx="14" transform="rotate(45 224 82)" />
          </clipPath>
          <clipPath id="kolaj-diamond-3">
            <rect x="306" y="34" width="96" height="96" rx="14" transform="rotate(45 354 82)" />
          </clipPath>
          <clipPath id="kolaj-diamond-4">
            <rect x="436" y="34" width="96" height="96" rx="14" transform="rotate(45 484 82)" />
          </clipPath>
        </defs>

        <rect x="148" y="14" width="32" height="32" rx="7" fill="#ED75AC" transform="rotate(45 164 30)" />
        <rect x="275" y="16" width="30" height="30" rx="7" fill="#D5A6E6" transform="rotate(45 290 31)" />
        <rect x="408" y="14" width="32" height="32" rx="7" fill="#F6B8D6" transform="rotate(45 424 30)" />
        <rect x="526" y="20" width="28" height="28" rx="6" fill="#C4B5F4" transform="rotate(45 540 34)" />

        <rect x="136" y="122" width="34" height="34" rx="7" fill="#C3BAF5" transform="rotate(45 153 139)" />
        <rect x="394" y="122" width="34" height="34" rx="7" fill="#BCECE0" transform="rotate(45 411 139)" />

        <circle cx="96" cy="148" r="7" fill="none" stroke="#C084FC" strokeWidth="2.5" />
        <circle cx="576" cy="70" r="14" fill="none" stroke="#E879B9" strokeWidth="2.5" />
        <polygon points="444,148 452,135 460,148" fill="#F9A8D4" />

        <path
          d="M14 110 Q22 103 30 110 T46 110"
          fill="none"
          stroke="#EC7DB2"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M14 120 Q22 113 30 120 T46 120"
          fill="none"
          stroke="#A78BFA"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M276 136 Q286 128 296 136 T316 136 T336 136"
          fill="none"
          stroke="#E879B9"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M276 147 Q286 139 296 147 T316 147 T336 147"
          fill="none"
          stroke="#8B9CF4"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        <g clipPath="url(#kolaj-diamond-1)">
          <rect x="20" y="10" width="150" height="150" fill="#FCE7F3" />
          <circle cx="94" cy="24" r="18" fill="#EB73AB" />
          <path d="M94 148 Q92 90 122 36" fill="none" stroke="#433878" strokeWidth="2.5" />
          <path d="M92 126 Q62 112 58 84 Q86 88 92 126 Z" fill="#D8B4FE" stroke="#433878" strokeWidth="2" />
          <path d="M98 106 Q72 80 76 50 Q104 66 98 106 Z" fill="#F472B6" stroke="#433878" strokeWidth="2" />
          <path d="M104 120 Q132 106 136 74 Q108 82 104 120 Z" fill="#F9A8D4" stroke="#433878" strokeWidth="2" />
          <path d="M112 84 Q134 64 134 40 Q108 50 112 84 Z" fill="#C084FC" stroke="#433878" strokeWidth="2" />
        </g>

        <g clipPath="url(#kolaj-diamond-2)">
          <rect x="150" y="10" width="150" height="150" fill="#DDD6FE" />
          <circle cx="235" cy="36" r="24" fill="none" stroke="#4C1D95" strokeWidth="2" />
          <path
            d="M174 52 H204 L214 62 H268 V116 H174 Z"
            fill="#818CF8"
            stroke="#433878"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M180 64 H210 L220 74 H274 V122 H180 Z"
            fill="#A7F3D0"
            stroke="#433878"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M186 76 H218 L228 86 H280 V128 H186 Z"
            fill="#F5A3D8"
            stroke="#433878"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>

        <g clipPath="url(#kolaj-diamond-3)">
          <rect x="280" y="10" width="150" height="150" fill="#DDD6FE" />
          <rect x="285" y="14" width="140" height="62" fill="#FBCFE8" />
          <rect x="312" y="48" width="90" height="62" rx="12" fill="#F9A8D4" stroke="#312E81" strokeWidth="2.5" />
          <path d="M336 48 L344 35 H372 L380 48 Z" fill="#F472B6" stroke="#312E81" strokeWidth="2.2" />
          <rect x="312" y="54" width="18" height="44" rx="4" fill="#312E81" />
          <circle cx="358" cy="79" r="22" fill="#312E81" />
          <circle cx="358" cy="79" r="15" fill="#6366F1" />
          <circle cx="358" cy="79" r="9" fill="#1E1B4B" />
          <circle cx="363" cy="74" r="3" fill="#FFFFFF" />
          <circle cx="390" cy="60" r="4" fill="#FFFFFF" />
        </g>

        <g clipPath="url(#kolaj-diamond-4)">
          <rect x="410" y="10" width="150" height="150" fill="#FCE7F3" />
          <circle cx="456" cy="52" r="24" fill="#FBBF24" />
          <circle cx="456" cy="52" r="13" fill="#EC4899" />
          <path d="M430 98 L472 78 L476 140 L424 140 Z" fill="#38BDF8" />
          <circle cx="510" cy="96" r="30" fill="#A7F3D0" />
          <circle cx="516" cy="98" r="10" fill="#818CF8" />
          <path d="M490 36 L526 26 L532 62 Z" fill="#F472B6" />
          <circle cx="486" cy="116" r="7" fill="#F59E0B" />
        </g>
      </svg>
    </div>
  );
}

export const KolajStudioController: React.FC<KolajStudioControllerProps> = ({
  isOpen,
  savedWorks,
  existingImageCount,
  onClose,
  onConfirmImages,
}) => {
  const [step, setStep] = useState<KolajPickerStep>('choice');
  const [cameraShots, setCameraShots] = useState<{ url: string; title: string }[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isOpeningCamera, setIsOpeningCamera] = useState<boolean>(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState<boolean>(false);
  const [noticeText, setNoticeText] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isActiveRef = useRef<boolean>(isOpen);

  const maxAllowedNew = Math.max(0, 16 - existingImageCount);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    isActiveRef.current = isOpen;
    if (!isOpen) {
      stopCameraStream();
      setStep('choice');
      setCameraShots([]);
      setCameraError(null);
      setIsOpeningCamera(false);
      setIsLoadingFiles(false);
      setNoticeText(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      stopCameraStream();
    };
  }, []);

  useEffect(() => {
    if (step === 'camera' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {
        // Autoplay fallback handled by muted + playsInline
      });
    }
  }, [step]);

  if (!isOpen) return null;

  const handleOpenDevicePicker = () => {
    if (isLoadingFiles) return;
    setCameraError(null);
    setNoticeText(null);
    if (maxAllowedNew === 0) {
      setNoticeText('Had maksimum 16 keping gambar kolaj telah dicapai.');
      return;
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleDeviceFilesChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || isLoadingFiles) return;

    if (maxAllowedNew === 0) {
      setNoticeText('Had maksimum 16 keping gambar kolaj telah dicapai.');
      e.target.value = '';
      return;
    }

    const rawFiles: File[] = Array.from(fileList).slice(0, maxAllowedNew);
    e.target.value = '';

    for (const file of rawFiles) {
      const check = validatePejabatFileForContext(file, 'kolaj');
      if (!check.valid) {
        setNoticeText(UNSUPPORTED_FILE_INFO_MESSAGE);
        notifyUnsupportedPejabatFile(file.name);
        return;
      }
    }

    const projectedTotal = existingImageCount + rawFiles.length;
    const maxDimForCollage =
      projectedTotal >= 13 ? 860 : projectedTotal >= 7 ? 1024 : 1200;

    setIsLoadingFiles(true);
    const valid: { url: string; title: string }[] = [];
    try {
      // Decode & downscale strictly sequentially (1 photo at a time) so peak RAM
      // stays low even when picking 10-16 high-resolution phone camera photos.
      for (let i = 0; i < rawFiles.length; i++) {
        if (!isActiveRef.current) return;
        const file = rawFiles[i];
        if (rawFiles.length > 1) {
          setNoticeText(`Memuatkan gambar ${i + 1}/${rawFiles.length}...`);
        }
        try {
          const loaded = await loadImageFileToDataUrl(file, {
            maxDimension: maxDimForCollage,
            quality: 0.86,
            preferJpeg: true,
          });
          if (loaded?.dataUrl) {
            valid.push({ url: loaded.dataUrl, title: loaded.title });
          }
        } catch {
          // Skip unreadable individual photo without crashing the batch
        }
        if (i + 1 < rawFiles.length) {
          await new Promise<void>((r) => window.setTimeout(r, 12));
        }
      }
    } finally {
      if (isActiveRef.current) {
        setIsLoadingFiles(false);
      }
    }

    if (!isActiveRef.current) return;

    if (valid.length === 0) {
      setNoticeText('Gagal membaca fail gambar yang dipilih.');
      return;
    }

    setNoticeText(null);
    onConfirmImages(valid);
  };

  const handleConfirmLaciImages = (chosen: { url: string; title: string }[]) => {
    if (chosen.length === 0) {
      setStep('choice');
      return;
    }
    onConfirmImages(chosen.slice(0, maxAllowedNew));
  };

  const startCameraSession = async (requestedFacing: 'environment' | 'user') => {
    setCameraError(null);
    setNoticeText(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraError('Tiada kamera dikesan');
      return;
    }

    setIsOpeningCamera(true);
    try {
      if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoInputs = devices.filter((d) => d.kind === 'videoinput');
          if (videoInputs.length === 0) {
            setIsOpeningCamera(false);
            setCameraError('Tiada kamera dikesan');
            return;
          }
          setHasMultipleCameras(videoInputs.length > 1);
        } catch {
          // Proceed to getUserMedia if enumerateDevices is restricted before grant
        }
      }

      stopCameraStream();
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      if (!isActiveRef.current) {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        return;
      }

      if (!stream || stream.getVideoTracks().length === 0) {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        setCameraError('Tiada kamera dikesan');
        setIsOpeningCamera(false);
        return;
      }

      streamRef.current = stream;
      if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
        try {
          const refreshed = await navigator.mediaDevices.enumerateDevices();
          if (!isActiveRef.current) {
            stopCameraStream();
            return;
          }
          const videoInputs = refreshed.filter((d) => d.kind === 'videoinput');
          setHasMultipleCameras(videoInputs.length > 1);
        } catch {
          // ignore
        }
      }

      if (!isActiveRef.current) {
        stopCameraStream();
        return;
      }

      setFacingMode(requestedFacing);
      setStep('camera');
    } catch {
      stopCameraStream();
      if (isActiveRef.current) {
        setCameraError('Tiada kamera dikesan');
      }
    } finally {
      if (isActiveRef.current) {
        setIsOpeningCamera(false);
      }
    }
  };

  const handleCaptureCameraPhoto = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
      return;
    }

    if (cameraShots.length >= maxAllowedNew) {
      setNoticeText('Had maksimum 16 keping gambar kolaj telah dicapai.');
      return;
    }

    const clamped = clampCanvasDimensions(video.videoWidth, video.videoHeight, 1200);
    const canvas = document.createElement('canvas');
    canvas.width = clamped.width;
    canvas.height = clamped.height;
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = safeCanvasToDataUrl(canvas, 'image/jpeg', 0.88);
      if (!dataUrl) {
        setNoticeText('Gagal merakam gambar kamera. Sila cuba lagi.');
        return;
      }
      const shotNumber = existingImageCount + cameraShots.length + 1;
      setCameraShots((prev) =>
        [...prev, { url: dataUrl, title: `Kamera ${shotNumber}` }].slice(0, maxAllowedNew)
      );
      setNoticeText(`Gambar #${shotNumber} disimpan ke dalam susun kolaj.`);
    } finally {
      releaseCanvas(canvas);
    }
  };

  const handleCloseAll = () => {
    stopCameraStream();
    onClose();
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPT_KOLAJ_FILES}
        onChange={handleDeviceFilesChange}
        className="hidden"
      />

      {step === 'choice' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu Pilihan Kolaj"
          onClick={handleCloseAll}
          className="fixed inset-0 z-[92] bg-[#141536]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background:
                'linear-gradient(155deg, #FBD4E2 0%, #EFE5FD 55%, #DCE5FA 100%)',
            }}
            className="w-full max-w-[440px] rounded-[28px] border-2 border-[#1A183B] shadow-[0_24px_56px_rgba(20,21,54,0.34)] p-4 sm:p-5 space-y-4 relative my-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#DB2777] text-white flex items-center justify-center shadow-xs">
                  <LayoutGrid className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#141536] leading-tight">
                    {existingImageCount > 0 ? 'Tambah Foto Kolaj' : 'Kolaj Foto'}
                  </h2>
                  <p className="text-[11px] font-semibold text-[#433878]">
                    {existingImageCount > 0
                      ? `Baki slot: ${maxAllowedNew} daripada 16 foto`
                      : 'Pilih sumber gambar untuk susun kolaj (maksimum 16 foto)'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseAll}
                aria-label="Tutup Menu Kolaj"
                className="w-9 h-9 rounded-full bg-white/85 hover:bg-white border border-[#1A183B]/25 text-[#141536] flex items-center justify-center shadow-xs transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <KolajHeaderBannerIllustration />

            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 items-stretch">
              <button
                type="button"
                onClick={handleOpenDevicePicker}
                style={{
                  background:
                    'linear-gradient(175deg, #DA7CA1 0%, #EC9BC4 56%, #F3B6DC 100%)',
                }}
                className="row-span-2 min-h-[212px] sm:min-h-[238px] rounded-[22px] border-[2.5px] border-[#1A183B] shadow-[4px_5px_0px_rgba(181,132,188,0.45)] hover:brightness-[1.03] active:scale-[0.98] transition-all p-4 flex flex-col items-center justify-center gap-3 text-center cursor-pointer"
              >
                <svg
                  viewBox="0 0 64 84"
                  className="w-14 h-16 sm:w-16 sm:h-20 drop-shadow-[0_3px_6px_rgba(20,21,54,0.18)]"
                  aria-hidden="true"
                >
                  <rect x="8" y="4" width="48" height="76" rx="8" fill="#FFFFFF" />
                  <rect
                    x="13"
                    y="12"
                    width="38"
                    height="52"
                    rx="3"
                    fill="#DF83AB"
                  />
                  <polygon points="16,58 29,40 40,52 46,45 50,58" fill="#FFFFFF" />
                  <circle cx="41" cy="26" r="4" fill="#FFFFFF" />
                  <circle cx="32" cy="72" r="3.5" fill="#DF83AB" />
                </svg>
                <span className="text-lg sm:text-[21px] font-extrabold text-[#141536] leading-tight">
                  Gambar
                  <br />
                  Peranti
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCameraError(null);
                  setNoticeText(null);
                  setStep('laci');
                }}
                style={{
                  background:
                    'linear-gradient(135deg, #D1B5F7 0%, #8E9CE9 100%)',
                }}
                className="min-h-[100px] sm:min-h-[112px] rounded-[22px] border-[2.5px] border-[#1A183B] shadow-[4px_5px_0px_rgba(142,156,233,0.45)] hover:brightness-[1.03] active:scale-[0.98] transition-all px-3 py-3.5 flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
              >
                <svg
                  viewBox="0 0 72 56"
                  className="w-12 h-10 sm:w-14 sm:h-11 drop-shadow-[0_3px_6px_rgba(20,21,54,0.18)]"
                  aria-hidden="true"
                >
                  <path
                    d="M16 8 H56 L64 26 V46 A4 4 0 0 1 60 50 H12 A4 4 0 0 1 8 46 V26 Z"
                    fill="#FFFFFF"
                  />
                  <polygon points="20,12 52,12 57,24 15,24" fill="#B8B3F2" />
                  <rect x="22" y="15" width="28" height="3" rx="1.5" fill="#FFFFFF" />
                  <rect x="20" y="20" width="32" height="3" rx="1.5" fill="#FFFFFF" />
                  <path
                    d="M28 34 V38 H44 V34"
                    fill="none"
                    stroke="#A39EEB"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-base sm:text-lg font-extrabold text-[#141536] leading-tight whitespace-nowrap">
                  Gambar Laci
                </span>
              </button>

              <button
                type="button"
                disabled={isOpeningCamera}
                onClick={() => void startCameraSession(facingMode)}
                style={{
                  background:
                    'linear-gradient(135deg, #9EE7D5 0%, #CEB7F4 100%)',
                }}
                className="min-h-[100px] sm:min-h-[112px] rounded-[22px] border-[2.5px] border-[#1A183B] shadow-[4px_5px_0px_rgba(147,168,215,0.45)] hover:brightness-[1.03] active:scale-[0.98] transition-all px-3 py-3 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer disabled:opacity-75"
              >
                <svg
                  viewBox="0 0 76 58"
                  className="w-12 h-9 sm:w-14 sm:h-11 drop-shadow-[0_3px_6px_rgba(20,21,54,0.18)]"
                  aria-hidden="true"
                >
                  <path
                    d="M25 8 H51 L56 16 H66 A6 6 0 0 1 72 22 V48 A6 6 0 0 1 66 54 H10 A6 6 0 0 1 4 48 V22 A6 6 0 0 1 10 16 H20 Z"
                    fill="#FFFFFF"
                  />
                  <circle cx="38" cy="34" r="12" fill="#BCE3E6" />
                  <circle cx="38" cy="34" r="7" fill="#FFFFFF" />
                  <circle cx="60" cy="24" r="2.8" fill="#BCE3E6" />
                </svg>
                <span className="text-base sm:text-lg font-extrabold text-[#141536] leading-tight whitespace-nowrap">
                  {isOpeningCamera ? 'Membuka...' : 'Buka Kamera'}
                </span>
                {cameraError && (
                  <span className="text-[11px] font-bold text-[#991B1B] bg-white/85 px-2 py-0.5 rounded-md leading-tight">
                    {cameraError}
                  </span>
                )}
              </button>
            </div>

            {noticeText && (
              <p className="text-xs font-bold text-center text-[#141536] bg-white/80 rounded-xl px-3 py-1.5 border border-[#1A183B]/15">
                {noticeText}
              </p>
            )}
          </div>
        </div>
      )}

      <KolajLaciPickerModal
        isOpen={step === 'laci'}
        savedWorks={savedWorks}
        maxSelectable={maxAllowedNew}
        onClose={() => setStep('choice')}
        onConfirmSelect={handleConfirmLaciImages}
      />

      {step === 'camera' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kamera Kolaj"
          className="fixed inset-0 z-[94] bg-[#0F172A]/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 select-none"
        >
          <div className="w-full max-w-2xl bg-white border-2 border-[#1A183B] rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-4 py-3 bg-[#141536] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#F472B6] shrink-0" />
                <div>
                  <h3 className="text-sm sm:text-base font-bold leading-tight">
                    Kamera Kolaj
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Disimpan ke susun kolaj: {existingImageCount + cameraShots.length} / 16 foto
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {hasMultipleCameras && (
                  <button
                    type="button"
                    onClick={() =>
                      void startCameraSession(
                        facingMode === 'environment' ? 'user' : 'environment'
                      )
                    }
                    title="Tukar kamera depan / belakang"
                    className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tukar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    setStep('choice');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Tutup</span>
                </button>
              </div>
            </div>

            <div className="relative bg-black flex items-center justify-center h-[260px] sm:h-[340px] overflow-hidden shrink-0">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-contain bg-black"
              />
            </div>

            <div className="p-3.5 sm:p-4 bg-[#FDF2F8] border-t border-pink-200 space-y-3">
              {noticeText && (
                <p className="text-xs font-bold text-[#9D174D] text-center">
                  {noticeText}
                </p>
              )}

              {cameraShots.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {cameraShots.map((img, idx) => (
                    <div
                      key={`cam-shot-${idx}`}
                      className="relative w-14 h-14 rounded-xl overflow-hidden border-2 border-[#DB2777] bg-white shrink-0 shadow-xs"
                    >
                      <img
                        src={img.url}
                        alt={img.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-0.5 left-0.5 bg-[#141536]/80 text-white text-[10px] font-bold px-1 rounded">
                        {existingImageCount + idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCameraShots((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label={`Buang foto ${idx + 1}`}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={cameraShots.length >= maxAllowedNew}
                  onClick={handleCaptureCameraPhoto}
                  className="flex-1 min-w-[160px] min-h-[44px] px-4 py-2.5 rounded-xl bg-[#DB2777] hover:bg-[#BE185D] disabled:opacity-50 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  <span>Ambil Gambar</span>
                </button>

                <button
                  type="button"
                  disabled={cameraShots.length === 0}
                  onClick={() => {
                    stopCameraStream();
                    onConfirmImages(cameraShots);
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141536] hover:bg-[#1E3A8A] disabled:bg-slate-300 disabled:text-slate-500 text-white text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Check className="w-4 h-4" />
                  <span>Susun Kolaj ({cameraShots.length})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
