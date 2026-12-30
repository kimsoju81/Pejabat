import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FolderOpen,
  File as FileIcon,
  Film,
  FileText,
  Image as ImageIcon,
  Music,
  RefreshCw,
  Search,
  Check,
  X,
  Unlink,
  ShieldCheck,
} from 'lucide-react';
import {
  ConnectedDeviceFolderInfo,
  DeviceFolderEntry,
  connectDeviceFolderWithPicker,
  disconnectDeviceFolder,
  getConnectedFolderInfo,
  listConnectedDeviceFolderFiles,
  readDeviceFolderEntryFile,
  registerWebkitDirectoryFiles,
} from '../utils/deviceFolderAccess';
import { PejabatFileValidationContext } from '../utils/pejabatFileSecurity';
import { formatStorageBytes } from '../utils/offlineStorage';

interface DeviceFolderBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: PejabatFileValidationContext;
  title?: string;
  subtitle?: string;
  multiSelect?: boolean;
  onSelectFiles: (files: File[]) => void;
  onFolderAccessGranted?: (info: ConnectedDeviceFolderInfo) => void;
}

export const DeviceFolderBrowserModal: React.FC<
  DeviceFolderBrowserModalProps
> = ({
  isOpen,
  onClose,
  context = 'laci',
  title = 'Buka Folder Peranti',
  subtitle = 'Pilih mana-mana folder dari peranti untuk melihat dan membuka fail terus ke Pejabat.',
  multiSelect = false,
  onSelectFiles,
  onFolderAccessGranted,
}) => {
  const webkitInputRef = useRef<HTMLInputElement | null>(null);
  const [folderInfo, setFolderInfo] =
    useState<ConnectedDeviceFolderInfo | null>(() => getConnectedFolderInfo());
  const [entries, setEntries] = useState<DeviceFolderEntry[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const loadEntries = async (allowPrompt = false) => {
    setIsLoading(true);
    setStatusNote(null);
    try {
      const res = await listConnectedDeviceFolderFiles(context, {
        allowPermissionPrompt: allowPrompt,
      });
      setFolderInfo(res.info);
      setEntries(res.entries);
      setNeedsPermission(Boolean(res.needsPermission));
      if (res.ok && res.info && res.entries.length === 0) {
        setStatusNote(
          'Folder disambungkan, tetapi tiada fail Pejabat yang serasi ditemui dalam folder ini.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds(new Set());
    setSearchQuery('');
    void loadEntries(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, context]);

  const handleChooseFolder = async () => {
    setStatusNote(null);
    const res = await connectDeviceFolderWithPicker();
    if (res.cancelled) {
      return;
    }
    if (res.fallbackRequired) {
      // Trigger universal webkitdirectory picker (works on Android WebView / Safari / Firefox)
      if (webkitInputRef.current) {
        webkitInputRef.current.value = '';
        webkitInputRef.current.click();
      } else {
        setStatusNote(
          res.error ||
            'Pemilihan folder tidak disokong dalam mod pelayar ini. Sila guna butang Muat Naik Fail.'
        );
      }
      return;
    }
    if (res.ok && res.info) {
      setFolderInfo(res.info);
      onFolderAccessGranted?.(res.info);
      await loadEntries(true);
    }
  };

  const handleWebkitFolderChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const info = registerWebkitDirectoryFiles(fileList, context);
    if (webkitInputRef.current) webkitInputRef.current.value = '';
    if (info) {
      setFolderInfo(info);
      onFolderAccessGranted?.(info);
      void loadEntries(false);
    }
  };

  const handleDisconnect = async () => {
    await disconnectDeviceFolder();
    setFolderInfo(null);
    setEntries([]);
    setSelectedIds(new Set());
    setNeedsPermission(false);
    setStatusNote('Sambungan folder peranti telah diputuskan.');
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.relativePath.toLowerCase().includes(q)
    );
  }, [entries, searchQuery]);

  const handleOpenSingleEntry = async (entry: DeviceFolderEntry) => {
    setIsLoading(true);
    try {
      const file = await readDeviceFolderEntryFile(entry);
      if (!file) {
        setStatusNote(`Gagal membaca fail "${entry.name}".`);
        return;
      }
      onSelectFiles([file]);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleEntrySelection = (entryId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(entryId)) next.delete(entryId);
      else next.add(entryId);
      return next;
    });
  };

  const handleConfirmMultiSelect = async () => {
    const chosen = entries.filter((e) => selectedIds.has(e.id));
    if (chosen.length === 0) return;
    setIsLoading(true);
    try {
      const files: File[] = [];
      for (const entry of chosen) {
        const f = await readDeviceFolderEntryFile(entry);
        if (f) files.push(f);
      }
      if (files.length === 0) {
        setStatusNote('Tiada fail berjaya dibaca daripada pilihan.');
        return;
      }
      onSelectFiles(files);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const renderEntryIcon = (ext: string) => {
    if (
      ['mp4', 'webm', 'mov', 'm4v', 'ogv', 'mkv', '3gp', 'avi'].includes(ext)
    ) {
      return <Film className="w-4 h-4 text-[#0F766E] shrink-0" />;
    }
    if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'opus'].includes(ext)) {
      return <Music className="w-4 h-4 text-[#7C3AED] shrink-0" />;
    }
    if (
      ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'bmp', 'heic'].includes(ext)
    ) {
      return <ImageIcon className="w-4 h-4 text-[#C026D3] shrink-0" />;
    }
    return <FileText className="w-4 h-4 text-[#3B71F6] shrink-0" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-[#040D54]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] bg-[#FFFDF8] text-[#0F172A] rounded-[26px] border border-indigo-200 shadow-[0_24px_56px_rgba(4,13,84,0.28)] flex flex-col overflow-hidden"
      >
        {/* Hidden fallback webkitdirectory input */}
        <input
          ref={webkitInputRef}
          type="file"
          multiple
          // @ts-expect-error webkitdirectory is supported in Chromium / WebKit / Android WebViews
          webkitdirectory=""
          directory=""
          onChange={handleWebkitFolderChange}
          className="hidden"
        />

        {/* Header */}
        <div className="bg-gradient-to-r from-[#040D54] to-[#3B71F6] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                {title}
              </h2>
              <p className="text-[11px] text-indigo-100 truncate">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3.5 flex-1 min-h-0 flex flex-col">
          {/* Connected folder bar */}
          <div className="rounded-2xl border border-indigo-200 bg-[#F4F7FF] p-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#3B71F6]">
                {folderInfo
                  ? 'Folder Peranti Disambungkan'
                  : 'Tiada Folder Disambungkan'}
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#040D54] truncate">
                {folderInfo
                  ? `${folderInfo.folderName} (${entries.length} fail serasi)`
                  : 'Pilih folder peranti untuk membaca fail & menyimpan eksport'}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void handleChooseFolder()}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{folderInfo ? 'Tukar Folder' : 'Pilih Folder'}</span>
              </button>
              {folderInfo && (
                <>
                  <button
                    type="button"
                    onClick={() => void loadEntries(true)}
                    title="Muat semula senarai fail dalam folder"
                    className="min-h-[36px] min-w-[36px] px-2 rounded-xl bg-white hover:bg-indigo-50 border border-indigo-200 text-[#040D54] flex items-center justify-center cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        isLoading ? 'animate-spin' : ''
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDisconnect()}
                    title="Putuskan sambungan folder"
                    className="min-h-[36px] min-w-[36px] px-2 rounded-xl bg-white hover:bg-rose-50 border border-indigo-200 text-slate-600 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Needs re-grant banner if handle stored across reload */}
          {needsPermission && folderInfo && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex items-center justify-between gap-2 shrink-0">
              <p className="text-xs font-semibold text-amber-950">
                Pelayar memerlukan pengesahan semula untuk membaca folder{' '}
                <strong>{folderInfo.folderName}</strong>.
              </p>
              <button
                type="button"
                onClick={() => void loadEntries(true)}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                Benarkan Semula
              </button>
            </div>
          )}

          {statusNote && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-[#040D54] shrink-0">
              {statusNote}
            </div>
          )}

          {/* Search box */}
          {entries.length > 0 && (
            <div className="relative shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari fail dalam folder peranti..."
                className="w-full min-h-[40px] pl-10 pr-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#3B71F6]"
              />
            </div>
          )}

          {/* File list */}
          <div className="flex-1 min-h-[160px] overflow-y-auto space-y-1.5 pr-1">
            {isLoading && entries.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                Sedang membaca kandungan folder peranti...
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-indigo-200 bg-white/80 p-6 text-center space-y-2.5">
                <FolderOpen className="w-8 h-8 text-[#3B71F6] mx-auto opacity-80" />
                <p className="text-xs sm:text-sm font-bold text-[#040D54]">
                  {folderInfo
                    ? 'Tiada fail ditemui bagi carian atau tapisan ini.'
                    : 'Tekan "Pilih Folder" untuk mengakses folder dokumen, gambar, atau video pada peranti anda.'}
                </p>
                {!folderInfo && (
                  <button
                    type="button"
                    onClick={() => void handleChooseFolder()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] text-white text-xs font-extrabold cursor-pointer shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Benarkan &amp; Pilih Folder Peranti</span>
                  </button>
                )}
              </div>
            ) : (
              filteredEntries.map((entry) => {
                const isSelected = selectedIds.has(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      if (multiSelect) {
                        handleToggleEntrySelection(entry.id);
                      } else {
                        void handleOpenSingleEntry(entry);
                      }
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EEF2FF] border-[#3B71F6] ring-1 ring-[#3B71F6]'
                        : 'bg-white border-indigo-100 hover:bg-[#F8FAFF] hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {multiSelect && (
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#3B71F6] border-[#3B71F6] text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </span>
                      )}
                      {entry.ext ? (
                        renderEntryIcon(entry.ext)
                      ) : (
                        <FileIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#0F172A] truncate">
                          {entry.name}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate font-mono">
                          {entry.relativePath} · {formatStorageBytes(entry.size)}
                        </div>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#040D54] font-mono text-[10px] font-bold uppercase shrink-0">
                      .{entry.ext || 'fail'}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer actions */}
          {multiSelect && entries.length > 0 && (
            <div className="pt-2 border-t border-indigo-100 flex items-center justify-between gap-2 shrink-0">
              <span className="text-xs font-semibold text-slate-600">
                {selectedIds.size} fail dipilih
              </span>
              <button
                type="button"
                disabled={selectedIds.size === 0 || isLoading}
                onClick={() => void handleConfirmMultiSelect()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#3B71F6] hover:bg-[#2952C2] disabled:opacity-45 text-white text-xs font-extrabold cursor-pointer"
              >
                Import Pilihan ({selectedIds.size})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
