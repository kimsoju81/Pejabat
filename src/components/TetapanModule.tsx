import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  User,
  FileCheck,
  Check,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckSquare,
  Square,
  Trash2,
  Clock,
  Bell,
  RefreshCw,
  Heart,
  Copy,
  Sparkles,
  FileText,
  Presentation,
  Home,
  Table,
  Layers,
  Sun,
  FolderOpen,
  Unlink,
} from 'lucide-react';
import {
  UserProfile,
  TextScaleOption,
  MemoTask,
  MemoNotificationTiming,
  MEMO_NOTIFICATION_OPTIONS,
  MALAYSIAN_IMPORTANT_DATES,
} from '../types/pejabat';
import {
  getDeviceISODate,
  getDeviceTimeHHMM,
  getDeviceTimeHHMMSS,
  formatDateDDMMYYYY,
  parseToISODate,
  getNotificationTimingLabel,
  getTaskScheduleTimestamps,
} from '../utils/calendarNotifications';
import { PejabatPermissionsState } from './MandatoryPermissionsGate';
import { ensurePersistentProfileId } from '../utils/pejabatBackup';
import { PejabatProfileCard } from './PejabatProfileCard';
import {
  requestScreenWakeLock,
  releaseScreenWakeLock,
} from '../utils/wakeLock';
import {
  ConnectedDeviceFolderInfo,
  connectDeviceFolderWithPicker,
  disconnectDeviceFolder,
  getConnectedFolderInfo,
  registerWebkitDirectoryFiles,
  subscribeDeviceFolderChange,
} from '../utils/deviceFolderAccess';

export type TetapanTabId = 'profil' | 'aturan' | 'tnc' | 'sumbangan';

interface TetapanModuleProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onClearLaciData?: () => void;
  onRunAutoBackup?: () => Promise<{ fileName: string; statusMessage: string }>;
  onResetAllData: () => void;
  memoTasks: MemoTask[];
  onAddMemoTask: (
    task: Omit<MemoTask, 'id' | 'createdAt' | 'completed'>
  ) => void;
  onToggleMemoTask: (id: string) => void;
  onDeleteMemoTask: (id: string) => void;
  permissions?: PejabatPermissionsState;
  onUpdatePermissions?: (next: PejabatPermissionsState) => void;
  textScale?: TextScaleOption;
  onChangeTextScale?: (next: TextScaleOption) => void;
  initialTab?: TetapanTabId;
  onTabChange?: (tab: TetapanTabId) => void;
  hideTopTabBar?: boolean;
}


const MALAY_MONTHS = [
  'Januari',
  'Februari',
  'Mac',
  'April',
  'Mei',
  'Jun',
  'Julai',
  'Ogos',
  'September',
  'Oktober',
  'November',
  'Disember',
];

const MALAY_DAYS_SHORT = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];

export interface KalenderModuleProps {
  memoTasks: MemoTask[];
  onAddMemoTask: (
    task: Omit<MemoTask, 'id' | 'createdAt' | 'completed'>
  ) => void;
  onToggleMemoTask: (id: string) => void;
  onDeleteMemoTask: (id: string) => void;
  onTriggerTestNotification?: (task: MemoTask) => void;
  focusedTaskId?: string | null;
  focusedDate?: string | null;
  permissions?: PejabatPermissionsState;
  onUpdatePermissions?: (next: PejabatPermissionsState) => void;
}

export const KalenderModule: React.FC<KalenderModuleProps> = ({
  memoTasks,
  onAddMemoTask,
  onToggleMemoTask,
  onDeleteMemoTask,
  onTriggerTestNotification,
  focusedTaskId,
  focusedDate,
  permissions,
  onUpdatePermissions,
}) => {
  // Live Device Clock & Date State (Synced with user's device)
  const [deviceNow, setDeviceNow] = useState<Date>(() => new Date());

  // Calendar State initialized directly from user's device Date
  const [currentMonth, setCurrentMonth] = useState<number>(() =>
    new Date().getMonth()
  );
  const [currentYear, setCurrentYear] = useState<number>(() =>
    new Date().getFullYear()
  );
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getDeviceISODate(new Date())
  );
  const [manualDateInput, setManualDateInput] = useState<string>(() =>
    formatDateDDMMYYYY(new Date())
  );

  // Task / Reminder / Memo Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState<
    'Tugasan' | 'Peringatan' | 'Memo'
  >('Tugasan');
  const [taskPriority, setTaskPriority] = useState<
    'Biasa' | 'Penting' | 'Segera'
  >('Biasa');
  const [taskTime, setTaskTime] = useState<string>(() =>
    getDeviceTimeHHMM(new Date())
  );
  const [taskNotificationTiming, setTaskNotificationTiming] =
    useState<MemoNotificationTiming>('10_min_before');
  const [taskNotes, setTaskNotes] = useState('');
  const [memoFilter, setMemoFilter] = useState<'semua' | 'tarikh' | 'belum'>(
    'semua'
  );
  const [isTaskFormDialogOpen, setIsTaskFormDialogOpen] = useState(false);
  const lastDateTapRef = useRef<{ dateStr: string; time: number } | null>(null);
  const [browserNotifPermission, setBrowserNotifPermission] = useState<string>(
    () =>
      typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : 'unsupported'
  );

  // Real-time 1-second sync with user device clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setDeviceNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Keep manual DD/MM/YYYY input synced when selectedDate changes
  useEffect(() => {
    setManualDateInput(formatDateDDMMYYYY(selectedDate));
  }, [selectedDate]);

  // If user clicked [ ↗ Buka Acara ] from notification card, jump to that event's date
  useEffect(() => {
    if (!focusedDate) return;
    const iso = parseToISODate(focusedDate) || focusedDate;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (match) {
      setCurrentYear(Number(match[1]));
      setCurrentMonth(Number(match[2]) - 1);
      setSelectedDate(iso);
      setMemoFilter('semua');
    }
  }, [focusedDate, focusedTaskId]);

  const deviceTodayISO = getDeviceISODate(deviceNow);
  const deviceTodayDDMMYYYY = formatDateDDMMYYYY(deviceNow);
  const deviceTimeHHMMSS = getDeviceTimeHHMMSS(deviceNow);
  const selectedDateDDMMYYYY = formatDateDDMMYYYY(selectedDate);

  // Request Browser Local Notification Permission
  const handleRequestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setBrowserNotifPermission(result);
    } catch {
      // ignore permission prompt error in restricted frames
    }
  };

  // Calendar Grid Builder
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(currentMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ day: d, dateStr: `${currentYear}-${mm}-${dd}` });
    }
    return cells;
  }, [currentMonth, currentYear]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleSyncWithDeviceNow = () => {
    const now = new Date();
    setDeviceNow(now);
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    const iso = getDeviceISODate(now);
    setSelectedDate(iso);
    setManualDateInput(formatDateDDMMYYYY(now));
    setTaskTime(getDeviceTimeHHMM(now));
  };

  const handleApplyManualDateInput = () => {
    const parsedIso = parseToISODate(manualDateInput);
    if (parsedIso) {
      const [y, m] = parsedIso.split('-').map(Number);
      setCurrentYear(y);
      setCurrentMonth(m - 1);
      setSelectedDate(parsedIso);
    } else {
      setManualDateInput(formatDateDDMMYYYY(selectedDate));
    }
  };

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const normalizedDate = parseToISODate(manualDateInput) || selectedDate;
    onAddMemoTask({
      title: taskTitle.trim(),
      category: taskCategory,
      date: normalizedDate,
      time: taskTime || getDeviceTimeHHMM(new Date()),
      notificationTiming: taskNotificationTiming,
      priority: taskPriority,
      notes: taskNotes.trim(),
    });
    setTaskTitle('');
    setTaskNotes('');
    setIsTaskFormDialogOpen(false);
  };

  const handleDateCellTap = (dateStr: string) => {
    setSelectedDate(dateStr);
    const now = Date.now();
    if (
      lastDateTapRef.current &&
      lastDateTapRef.current.dateStr === dateStr &&
      now - lastDateTapRef.current.time < 420
    ) {
      lastDateTapRef.current = null;
      setIsTaskFormDialogOpen(true);
    } else {
      lastDateTapRef.current = { dateStr, time: now };
    }
  };

  const displayedMemoTasks = useMemo(() => {
    return memoTasks.filter((item) => {
      const itemIso = parseToISODate(item.date) || item.date;
      if (memoFilter === 'tarikh') return itemIso === selectedDate;
      if (memoFilter === 'belum') return !item.completed;
      return true;
    });
  }, [memoTasks, memoFilter, selectedDate]);

  const pendingTaskCount = memoTasks.filter((t) => !t.completed).length;

  // Preview of when the notification will trigger for the current form values
  const formSchedulePreview = useMemo(() => {
    const previewTask: MemoTask = {
      id: 'preview',
      title: taskTitle || 'Acara',
      category: taskCategory,
      date: parseToISODate(manualDateInput) || selectedDate,
      time: taskTime || '09:00',
      notificationTiming: taskNotificationTiming,
      priority: taskPriority,
      notes: '',
      completed: false,
      createdAt: deviceTodayDDMMYYYY,
    };
    return getTaskScheduleTimestamps(previewTask);
  }, [
    taskTitle,
    taskCategory,
    manualDateInput,
    selectedDate,
    taskTime,
    taskNotificationTiming,
    taskPriority,
    deviceTodayDDMMYYYY,
  ]);

  return (
    <div className="space-y-6">
      {/* 1. KALENDER DI ATAS SEKALI */}
      <div className="rounded-[24px] overflow-hidden border border-indigo-200 bg-white/95 shadow-sm">
        <div className="bg-gradient-to-r from-[#6D28D9] to-[#8D3DF8] text-white px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4" />
            <span className="text-sm sm:text-base font-extrabold tracking-tight">
              {MALAY_MONTHS[currentMonth]} {currentYear}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan Sebelumnya"
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleSyncWithDeviceNow}
              className="min-h-[34px] px-3 rounded-xl text-xs font-extrabold bg-white text-[#6D28D9] hover:bg-violet-50 transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
            >
              Hari Ini ({deviceTodayDDMMYYYY})
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan Seterusnya"
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-indigo-100 bg-[#F5F3FF] text-center">
          {MALAY_DAYS_SHORT.map((dayName) => (
            <div
              key={dayName}
              className="py-2 text-[11px] font-extrabold text-[#6D28D9]"
            >
              {dayName}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 p-2.5 gap-1 font-mono tabular-nums">
          {calendarDays.map((cell, idx) => {
            if (!cell.day || !cell.dateStr) {
              return <div key={`empty-${idx}`} className="h-10 sm:h-11" />;
            }
            const isSelected = cell.dateStr === selectedDate;
            const isToday = cell.dateStr === deviceTodayISO;
            const hasMemo = memoTasks.some(
              (m) => (parseToISODate(m.date) || m.date) === cell.dateStr
            );
            const hasHoliday = Boolean(
              MALAYSIAN_IMPORTANT_DATES[cell.dateStr]
            );

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => handleDateCellTap(cell.dateStr!)}
                onDoubleClick={() => {
                  setSelectedDate(cell.dateStr!);
                  lastDateTapRef.current = null;
                  setIsTaskFormDialogOpen(true);
                }}
                title={`${formatDateDDMMYYYY(cell.dateStr)} — Ketik 2 kali untuk tambah tugasan`}
                className={`h-10 sm:h-11 rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all relative border cursor-pointer touch-manipulation select-none ${
                  isSelected
                    ? 'bg-[#8D3DF8] text-white border-[#6D28D9] shadow-sm'
                    : isToday
                    ? 'bg-violet-50 text-[#6D28D9] border-[#8D3DF8] font-extrabold'
                    : 'bg-white text-[#1E293B] border-transparent hover:border-indigo-200 hover:bg-[#EEF2FF]/60'
                }`}
              >
                <span>{cell.day}</span>
                {(hasMemo || hasHoliday) && (
                  <span
                    className={`text-[9px] leading-none mt-0.5 ${
                      isSelected ? 'text-white' : 'text-[#8D3DF8] font-bold'
                    }`}
                  >
                    {hasMemo ? '•' : '∗'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="px-4 py-3 border-t border-indigo-100 bg-[#F8FAFF] text-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
            <span className="font-semibold text-[#040D54]">
              Tarikh Dipilih: <strong>{selectedDateDDMMYYYY}</strong>
            </span>
            <span className="text-[#6D28D9] font-bold">
              {
                memoTasks.filter(
                  (m) => (parseToISODate(m.date) || m.date) === selectedDate
                ).length
              }{' '}
              rekod
            </span>
          </div>

          <p className="text-[11px] font-semibold text-[#6D28D9] bg-violet-50 border border-violet-200 rounded-xl px-3 py-1.5">
            Ketik dua kali (double-tap) pada mana-mana tarikh di kalender untuk membuka Borang Tugasan, Peringatan &amp; Memo Baharu.
          </p>

          {/* Direct DD/MM/YYYY Date Input */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="kalender-dmy-input"
              className="text-[11px] font-bold text-slate-700 whitespace-nowrap"
            >
              Format DD/MM/YYYY:
            </label>
            <input
              id="kalender-dmy-input"
              type="text"
              value={manualDateInput}
              onChange={(e) => setManualDateInput(e.target.value)}
              onBlur={handleApplyManualDateInput}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyManualDateInput();
                }
              }}
              placeholder="13/01/2027"
              className="flex-1 min-h-[34px] px-2.5 py-1 text-xs font-mono font-bold bg-white rounded-xl border border-indigo-200 text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
            />
            <button
              type="button"
              onClick={handleApplyManualDateInput}
              className="min-h-[34px] px-3 py-1 rounded-xl bg-[#8D3DF8] text-white text-[11px] font-bold hover:bg-[#6D28D9] transition-colors cursor-pointer"
            >
              Pilih
            </button>
          </div>

          {MALAYSIAN_IMPORTANT_DATES[selectedDate] && (
            <p className="text-xs font-semibold text-[#6D28D9]">
              Catatan Takwim: {MALAYSIAN_IMPORTANT_DATES[selectedDate]}
            </p>
          )}

          {/* Live Device Clock, Sync & Notification Controls inside Calendar footer */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-indigo-100">
            <div className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#8D3DF8] text-white font-mono text-[11px] flex items-center gap-1.5 shadow-xs">
              <Clock className="w-3 h-3 shrink-0" />
              <span>
                Peranti: <strong>{deviceTodayDDMMYYYY}</strong> ·{' '}
                <strong>{deviceTimeHHMMSS}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleSyncWithDeviceNow}
              className="min-h-[30px] px-2.5 py-1 rounded-xl bg-white text-[#040D54] text-[11px] font-bold border border-indigo-200 hover:bg-[#EEF2FF] transition-colors flex items-center gap-1 cursor-pointer"
              title="Selaraskan kalender dan masa borang dengan tarikh & masa semasa peranti"
            >
              <RefreshCw className="w-3 h-3 text-[#8D3DF8]" />
              <span>Sync Peranti</span>
            </button>

            {browserNotifPermission === 'granted' ? (
              <span className="min-h-[30px] px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-mono font-bold flex items-center gap-1 shadow-xs">
                <Bell className="w-3 h-3" />
                <span>Notifikasi Telefon: Aktif</span>
              </span>
            ) : (
              browserNotifPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleRequestNotificationPermission}
                  className="min-h-[30px] px-2.5 py-1 rounded-xl bg-[#040D54] text-white text-[11px] font-bold hover:bg-[#1B3B8B] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Bell className="w-3 h-3" />
                  <span>Benarkan Notifikasi</span>
                </button>
              )
            )}

            {permissions && onUpdatePermissions && (
              <button
                type="button"
                onClick={() =>
                  onUpdatePermissions({
                    ...permissions,
                    background: false,
                    calendar: false,
                    notifications: false,
                  })
                }
                className="min-h-[30px] px-2.5 py-1 rounded-xl bg-[#EEF2FF] text-[#040D54] text-[11px] font-mono font-bold border border-indigo-200 hover:bg-indigo-100 transition-colors cursor-pointer"
                title="Semak semula kebenaran wajib (Background, Calendar, Notifications)"
              >
                ✓ Kebenaran
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. SENARAI TUGASAN SAHAJA DI BAWAH SEKALI */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#040D54]">
              Senarai Tugasan
            </h2>
            <p className="text-xs text-slate-600">
              Tandakan kotak setelah selesai atau tapis mengikut tarikh kalendar (
              <span className="font-mono font-bold text-[#6D28D9]">
                {selectedDateDDMMYYYY}
              </span>
              ).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-white/85 backdrop-blur-sm border border-indigo-200 shadow-sm">
            <button
              type="button"
              onClick={() => setMemoFilter('semua')}
              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                memoFilter === 'semua'
                  ? 'bg-[#8D3DF8] text-white shadow-sm'
                  : 'text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              Semua ({memoTasks.length})
            </button>
            <button
              type="button"
              onClick={() => setMemoFilter('tarikh')}
              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                memoFilter === 'tarikh'
                  ? 'bg-[#8D3DF8] text-white shadow-sm'
                  : 'text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              Tarikh ({selectedDateDDMMYYYY})
            </button>
            <button
              type="button"
              onClick={() => setMemoFilter('belum')}
              className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                memoFilter === 'belum'
                  ? 'bg-[#8D3DF8] text-white shadow-sm'
                  : 'text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              Belum Selesai ({pendingTaskCount})
            </button>
          </div>
        </div>

        {displayedMemoTasks.length === 0 ? (
          <div className="rounded-[24px] border border-indigo-200 p-8 text-center text-xs text-slate-600 bg-white/90 shadow-sm">
            Tiada rekod tugasan bagi tarikh{' '}
            <strong className="font-mono text-[#040D54]">{selectedDateDDMMYYYY}</strong>.
            Ketik dua kali pada tarikh kalender di atas untuk menambah rekod baharu.
          </div>
        ) : (
          <div className="rounded-[24px] overflow-hidden border border-indigo-200 divide-y divide-indigo-100 bg-white/95 shadow-sm">
            {displayedMemoTasks.map((item) => {
              const itemDateDDMMYYYY = formatDateDDMMYYYY(item.date);
              const itemTime = item.time || '09:00';
              const notifLabel = getNotificationTimingLabel(
                item.notificationTiming
              );
              const scheduleInfo = getTaskScheduleTimestamps(item);
              const isFocused = focusedTaskId === item.id;

              return (
                <div
                  key={item.id}
                  id={`kalender-task-${item.id}`}
                  className={`p-4 flex items-start justify-between gap-3 transition-colors ${
                    isFocused
                      ? 'bg-violet-50 ring-2 ring-inset ring-[#8D3DF8]'
                      : item.completed
                      ? 'bg-slate-50/70'
                      : 'bg-white hover:bg-indigo-50/35'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleMemoTask(item.id)}
                    className="min-h-[44px] min-w-[44px] -ml-2 -mt-1 flex items-center justify-center text-[#8D3DF8] shrink-0 cursor-pointer"
                    aria-label={
                      item.completed ? 'Tanda belum selesai' : 'Tanda selesai'
                    }
                  >
                    {item.completed ? (
                      <CheckSquare className="w-5 h-5 text-[#8D3DF8]" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 hover:text-[#8D3DF8]" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-bold ${
                        item.completed
                          ? 'line-through text-slate-400'
                          : 'text-[#040D54]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1 font-mono tabular-nums">
                      <span className="font-bold text-[#6D28D9]">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Tarikh: <strong>{itemDateDDMMYYYY}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Masa: <strong>{itemTime}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.priority === 'Segera'
                            ? 'font-extrabold text-rose-600 underline'
                            : 'text-slate-600'
                        }
                      >
                        Keutamaan: {item.priority}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6D28D9]">
                      <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 bg-violet-50 border border-violet-200">
                        <Bell className="w-3 h-3" />
                        <span>Notifikasi: {notifLabel}</span>
                      </span>
                      {scheduleInfo && (
                        <span className="text-slate-500">
                          (Waktu Notifikasi:{' '}
                          {formatDateDDMMYYYY(scheduleInfo.triggerDateObj)}{' '}
                          {getDeviceTimeHHMM(scheduleInfo.triggerDateObj)})
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {onTriggerTestNotification && (
                      <button
                        type="button"
                        onClick={() => onTriggerTestNotification(item)}
                        title="Papar kad notifikasi sistem telefon moden untuk acara ini"
                        className="min-h-[38px] px-3 py-1 rounded-xl text-[11px] font-mono font-bold bg-[#8D3DF8] text-white hover:bg-[#6D28D9] transition-colors flex items-center gap-1 shadow-sm cursor-pointer"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Uji Push</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteMemoTask(item.id)}
                      aria-label={`Padam memo ${item.title}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. DIALOG BOX BORANG TUGASAN, PERINGATAN & MEMO BAHARU (MUNCUL BILA DOUBLE-TAP TARIKH SAHAJA) */}
      {isTaskFormDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Borang Tugasan, Peringatan & Memo Baharu"
          onClick={() => setIsTaskFormDialogOpen(false)}
          className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmitTask}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-[24px] border border-violet-200 bg-white shadow-[0_24px_56px_rgba(4,13,84,0.28)] p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2 border-b border-indigo-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#040D54]">
                  Borang Tugasan, Peringatan &amp; Memo Baharu
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Rekod akan dipautkan pada tarikh kalendar (
                  <strong className="font-mono text-[#6D28D9]">
                    {selectedDateDDMMYYYY}
                  </strong>
                  ).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTaskFormDialogOpen(false)}
                aria-label="Tutup dialog borang"
                className="w-8 h-8 rounded-xl bg-violet-50 hover:bg-violet-100 text-[#6D28D9] font-extrabold text-sm flex items-center justify-center shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="memo-title"
                className="block text-xs font-bold text-[#040D54]"
              >
                Perkara / Tajuk Ringkas
              </label>
              <input
                id="memo-title"
                type="text"
                required
                autoFocus
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Contoh: Hantar penyata KWSP sebelum 15hb"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white rounded-xl border border-indigo-200 text-[#040D54] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="memo-category"
                  className="block text-xs font-bold text-[#040D54]"
                >
                  Jenis Rekod
                </label>
                <select
                  id="memo-category"
                  value={taskCategory}
                  onChange={(e) =>
                    setTaskCategory(
                      e.target.value as 'Tugasan' | 'Peringatan' | 'Memo'
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-white rounded-xl border border-indigo-200 text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
                >
                  <option value="Tugasan">Tugasan</option>
                  <option value="Peringatan">Peringatan</option>
                  <option value="Memo">Memo Pejabat</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="memo-priority"
                  className="block text-xs font-bold text-[#040D54]"
                >
                  Tahap Keutamaan
                </label>
                <select
                  id="memo-priority"
                  value={taskPriority}
                  onChange={(e) =>
                    setTaskPriority(
                      e.target.value as 'Biasa' | 'Penting' | 'Segera'
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-white rounded-xl border border-indigo-200 text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
                >
                  <option value="Biasa">Biasa</option>
                  <option value="Penting">Penting</option>
                  <option value="Segera">Segera</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="memo-time"
                    className="block text-xs font-bold text-[#040D54]"
                  >
                    Masa Acara / Tugasan
                  </label>
                  <button
                    type="button"
                    onClick={() => setTaskTime(getDeviceTimeHHMM(new Date()))}
                    className="text-[11px] font-mono font-bold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    Masa Semasa
                  </button>
                </div>
                <input
                  id="memo-time"
                  type="time"
                  required
                  value={taskTime}
                  onChange={(e) => setTaskTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm font-mono font-bold bg-white rounded-xl border border-indigo-200 text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="memo-notification-timing"
                  className="block text-xs font-bold text-[#040D54]"
                >
                  Pilihan Notifikasi
                </label>
                <select
                  id="memo-notification-timing"
                  value={taskNotificationTiming}
                  onChange={(e) =>
                    setTaskNotificationTiming(
                      e.target.value as MemoNotificationTiming
                    )
                  }
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-white rounded-xl border border-indigo-200 text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
                >
                  {MEMO_NOTIFICATION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 rounded-2xl bg-[#F5F3FF] p-3.5 border border-violet-200">
              <div className="text-[11px] font-extrabold text-[#6D28D9] flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" />
                <span>Tetapan Waktu Notifikasi Latar Belakang:</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {MEMO_NOTIFICATION_OPTIONS.map((opt) => {
                  const active = taskNotificationTiming === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTaskNotificationTiming(opt.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#8D3DF8] bg-[#8D3DF8] text-white shadow-sm'
                          : 'border-indigo-200 bg-white text-[#1E293B] hover:bg-violet-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {formSchedulePreview && (
                <p className="text-[11px] font-mono text-slate-600 pt-1">
                  Notifikasi dijadualkan pada:{' '}
                  <strong className="text-[#6D28D9]">
                    {formatDateDDMMYYYY(formSchedulePreview.triggerDateObj)} jam{' '}
                    {getDeviceTimeHHMM(formSchedulePreview.triggerDateObj)}
                  </strong>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="memo-notes"
                className="block text-xs font-bold text-[#040D54]"
              >
                Catatan Tambahan (Pilihan)
              </label>
              <textarea
                id="memo-notes"
                rows={2}
                value={taskNotes}
                onChange={(e) => setTaskNotes(e.target.value)}
                placeholder="Rujukan fail atau nombor baucar..."
                className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-indigo-200 text-[#040D54] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8D3DF8]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#8D3DF8] text-white text-xs font-extrabold hover:bg-[#6D28D9] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(141,61,248,0.28)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  Simpan Rekod ({selectedDateDDMMYYYY} · {taskTime})
                </span>
              </button>

              {onTriggerTestNotification && (
                <button
                  type="button"
                  onClick={() =>
                    onTriggerTestNotification({
                      id: `preview-${Date.now()}`,
                      title:
                        taskTitle.trim() ||
                        'Contoh Peringatan Mesyuarat Pejabat',
                      category: taskCategory,
                      date: parseToISODate(manualDateInput) || selectedDate,
                      time: taskTime || getDeviceTimeHHMM(new Date()),
                      notificationTiming: taskNotificationTiming,
                      priority: taskPriority,
                      notes:
                        taskNotes.trim() ||
                        'Peringatan automatik daripada sistem Kalender Pejabat.',
                      completed: false,
                      createdAt: deviceTodayDDMMYYYY,
                    })
                  }
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#040D54] text-white text-xs font-bold hover:bg-[#1B3B8B] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Papar pratonton kad notifikasi sistem telefon moden sekarang"
                >
                  <Bell className="w-4 h-4" />
                  <span>Uji Notifikasi</span>
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const TetapanModule: React.FC<TetapanModuleProps> = ({
  userProfile,
  onUpdateProfile,
  onClearLaciData,
  onRunAutoBackup,
  onResetAllData,
  permissions,
  onUpdatePermissions,
  textScale = 'Asal',
  onChangeTextScale,
  initialTab = 'profil',
  onTabChange,
  hideTopTabBar = false,
}) => {
  const [activeTab, setActiveTab] = useState<TetapanTabId>(initialTab);
  const [formState, setFormState] = useState<UserProfile>(userProfile);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedAccNotice, setCopiedAccNotice] = useState(false);
  const [copiedTngNotice, setCopiedTngNotice] = useState(false);
  const [connectedFolder, setConnectedFolder] =
    useState<ConnectedDeviceFolderInfo | null>(() => getConnectedFolderInfo());
  const [folderStatusNote, setFolderStatusNote] = useState<string | null>(null);
  const folderFallbackInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setConnectedFolder(getConnectedFolderInfo());
    return subscribeDeviceFolderChange(() => {
      setConnectedFolder(getConnectedFolderInfo());
    });
  }, []);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setFormState(userProfile);
  }, [userProfile]);

  const handleToggleAlwaysOnDisplay = async () => {
    const nextEnabled = !(permissions?.alwaysOnDisplay ?? true);
    if (nextEnabled) {
      await requestScreenWakeLock();
    } else {
      await releaseScreenWakeLock();
    }
    if (onUpdatePermissions) {
      onUpdatePermissions({
        background: Boolean(permissions?.background),
        calendar: Boolean(permissions?.calendar),
        notifications: Boolean(permissions?.notifications),
        alwaysOnDisplay: nextEnabled,
        deviceFolder: permissions?.deviceFolder,
      });
    }
  };

  const handleSelectDeviceFolderSetting = async () => {
    setFolderStatusNote(null);
    const res = await connectDeviceFolderWithPicker();
    if (res.cancelled) return;
    if (res.fallbackRequired) {
      if (folderFallbackInputRef.current) {
        folderFallbackInputRef.current.value = '';
        folderFallbackInputRef.current.click();
      }
      return;
    }
    if (res.ok && res.info) {
      setConnectedFolder(res.info);
      setFolderStatusNote(`Folder "${res.info.folderName}" berjaya disambungkan.`);
      if (onUpdatePermissions) {
        onUpdatePermissions({
          background: Boolean(permissions?.background),
          calendar: Boolean(permissions?.calendar),
          notifications: Boolean(permissions?.notifications),
          alwaysOnDisplay: permissions?.alwaysOnDisplay ?? true,
          deviceFolder: true,
        });
      }
    }
  };

  const handleDisconnectDeviceFolderSetting = async () => {
    await disconnectDeviceFolder();
    setConnectedFolder(null);
    setFolderStatusNote('Sambungan folder peranti telah diputuskan.');
  };

  const handleSelectTab = (tab: TetapanTabId) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  const handleCopyAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText('12050055977725');
      setCopiedAccNotice(true);
      window.setTimeout(() => setCopiedAccNotice(false), 2500);
    } catch {
      setCopiedAccNotice(true);
      window.setTimeout(() => setCopiedAccNotice(false), 2500);
    }
  };

  const handleCopyTngAccountNumber = async () => {
    try {
      await navigator.clipboard.writeText('182128421248');
      setCopiedTngNotice(true);
      window.setTimeout(() => setCopiedTngNotice(false), 2500);
    } catch {
      setCopiedTngNotice(true);
      window.setTimeout(() => setCopiedTngNotice(false), 2500);
    }
  };

  const handleToggleAcceptTerms = () => {
    const nowStr = '2026-11-09 09:45';
    const pid = ensurePersistentProfileId(formState);
    const updated: UserProfile = {
      ...formState,
      profileId: pid,
      acceptedTerms: !formState.acceptedTerms,
      acceptedTermsAt: !formState.acceptedTerms
        ? nowStr
        : formState.acceptedTermsAt,
    };
    setFormState(updated);
    onUpdateProfile(updated);
  };

  return (
    <div className="space-y-6">
      {/* Top Section Header */}
      {!hideTopTabBar && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-indigo-200/80">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#3B71F6] mb-1">
              Tetapan Sistem & Akaun Pengguna
            </p>
          </div>

          {/* Tabbed Navigation Bar: Tab 1 ("Profil"), Tab 2 ("Aturan"), Tab 3 ("T&C"), Tab 4 ("Sumbangan") */}
          <div
            role="tablist"
            aria-label="Navigasi Tetapan"
            className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-white/85 backdrop-blur-sm border border-indigo-200 shadow-sm shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profil'}
              onClick={() => handleSelectTab('profil')}
              className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'profil'
                  ? 'bg-[#3B71F6] text-white shadow-sm'
                  : 'bg-transparent text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profil</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'aturan'}
              onClick={() => handleSelectTab('aturan')}
              className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'aturan'
                  ? 'bg-[#3B71F6] text-white shadow-sm'
                  : 'bg-transparent text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Aturan</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tnc'}
              onClick={() => handleSelectTab('tnc')}
              className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'tnc'
                  ? 'bg-[#3B71F6] text-white shadow-sm'
                  : 'bg-transparent text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>T&C</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sumbangan'}
              onClick={() => handleSelectTab('sumbangan')}
              className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sumbangan'
                  ? 'bg-[#3B71F6] text-white shadow-sm'
                  : 'bg-transparent text-[#1E293B] hover:bg-indigo-50'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Sumbangan</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: PROFIL */}
      {activeTab === 'profil' && (
        <PejabatProfileCard
          userProfile={formState}
          onSaveProfile={(updated) => {
            setFormState(updated);
            onUpdateProfile(updated);
          }}
          onClearLaciData={onClearLaciData}
          onRunAutoBackup={onRunAutoBackup}
          mode="settings"
        />
      )}

      {/* TAB 2: ATURAN (Pengurusan Storan Laci Tempatan, Status Kebenaran Wajib Sistem & Besarkan Teks) */}
      {activeTab === 'aturan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start max-w-4xl">
          {/* 1. Besarkan Teks */}
          <div className="rounded-[24px] border border-indigo-200 bg-white/95 shadow-sm p-5 sm:p-6 space-y-3 md:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-[#040D54]">
                  Besarkan Teks
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pilih saiz teks keseluruhan paparan aplikasi Pejabat. Pilih Asal untuk kembali kepada saiz lalai.
                </p>
              </div>
              <select
                aria-label="Besarkan Teks"
                value={textScale}
                onChange={(e) =>
                  onChangeTextScale?.(e.target.value as TextScaleOption)
                }
                className="min-h-[44px] min-w-[140px] px-3.5 py-2 text-sm font-bold bg-white rounded-xl border border-indigo-200 text-[#040D54] focus:outline-none focus:ring-2 focus:ring-[#3B71F6] cursor-pointer"
              >
                <option value="Asal">Asal</option>
                <option value="+1">+1</option>
                <option value="+2">+2</option>
                <option value="+3">+3</option>
                <option value="+4">+4</option>
              </select>
            </div>
          </div>

          {/* 2. Pengurusan Storan Laci Tempatan */}
          <div className="rounded-[24px] border border-indigo-200 bg-white/95 shadow-sm p-5 sm:p-6 space-y-3">
            <h4 className="text-base font-extrabold text-[#040D54]">
              Pengurusan Storan Laci Tempatan
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Semua fail Lembar, Surat, Bentang, Lukis dan Memo disimpan terus dalam pelayar peranti anda. Anda boleh menetapkan semula data contoh sekiranya perlu.
            </p>
            {confirmReset ? (
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sahkan Tetap Semula
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-indigo-200 text-xs font-semibold text-[#1E293B] hover:bg-indigo-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-indigo-200 bg-[#EEF2FF]/60 text-xs font-bold text-[#040D54] hover:bg-indigo-100 transition-colors cursor-pointer"
                >
                  Tetap Semula Semua Data Contoh
                </button>
              </div>
            )}
          </div>

          {/* 3. Always-On Display & Akses Folder Peranti */}
          <div className="rounded-[24px] border border-indigo-200 bg-white/95 shadow-sm p-5 sm:p-6 space-y-4">
            <input
              ref={folderFallbackInputRef}
              type="file"
              multiple
              // @ts-expect-error webkitdirectory supported on Chromium / WebKit / Android WebViews
              webkitdirectory=""
              directory=""
              onChange={(e) => {
                const fileList = e.target.files;
                if (!fileList || fileList.length === 0) return;
                const info = registerWebkitDirectoryFiles(fileList, 'laci');
                if (folderFallbackInputRef.current) {
                  folderFallbackInputRef.current.value = '';
                }
                if (info) {
                  setConnectedFolder(info);
                  setFolderStatusNote(
                    `Folder "${info.folderName}" disambungkan (${info.fileCount || 0} fail).`
                  );
                  onUpdatePermissions?.({
                    background: Boolean(permissions?.background),
                    calendar: Boolean(permissions?.calendar),
                    notifications: Boolean(permissions?.notifications),
                    alwaysOnDisplay: permissions?.alwaysOnDisplay ?? true,
                    deviceFolder: true,
                  });
                }
              }}
              className="hidden"
            />
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-indigo-100">
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-[#040D54] flex items-center gap-2">
                  <Sun className="w-4 h-4 text-[#0EA5E9]" />
                  <span>Always-On Display (Skrin Sentiasa Aktif)</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Kekalkan skrin menyala semasa menggunakan Pejabat, terutama ketika menyunting dan mengeksport video dalam modul Layar.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={permissions?.alwaysOnDisplay ?? true}
                onClick={() => void handleToggleAlwaysOnDisplay()}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors shrink-0 cursor-pointer ${
                  (permissions?.alwaysOnDisplay ?? true)
                    ? 'bg-[#179448] text-white shadow-xs'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {(permissions?.alwaysOnDisplay ?? true) ? 'Aktif' : 'Dimatikan'}
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-[#040D54] flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-[#7C3AED]" />
                  <span>Akses Folder Peranti</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {connectedFolder
                    ? `Folder aktif: ${connectedFolder.folderName}`
                    : 'Sambungkan folder peranti untuk membuka fail dengan pantas dan menyimpan hasil eksport terus ke folder pilihan.'}
                </p>
              </div>

              {folderStatusNote && (
                <p className="text-[11px] font-semibold text-[#1E40AF] bg-[#EEF2FF] px-3 py-1.5 rounded-xl border border-indigo-200">
                  {folderStatusNote}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSelectDeviceFolderSetting()}
                  className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>
                    {connectedFolder ? 'Tukar Folder Peranti' : 'Pilih Folder Peranti'}
                  </span>
                </button>
                {connectedFolder && (
                  <button
                    type="button"
                    onClick={() => void handleDisconnectDeviceFolderSetting()}
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-rose-50 text-xs font-bold text-slate-700 hover:text-rose-600 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    <span>Putuskan</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 4. Status Kebenaran Wajib Sistem (Required Permissions) */}
          <div className="rounded-[24px] border border-indigo-200 bg-white/95 shadow-sm p-5 sm:p-6 space-y-3 md:col-span-2">
            <h4 className="text-base font-extrabold text-[#040D54]">
              Status Kebenaran Wajib Sistem (Required Permissions)
            </h4>
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between py-1.5 border-b border-indigo-100">
                <span>1. Background (Service Worker):</span>
                <span className="font-bold text-emerald-700">
                  {permissions?.background ? 'ALLOWED' : 'REQUIRED'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-indigo-100">
                <span>2. Calendar (Sync Peranti):</span>
                <span className="font-bold text-emerald-700">
                  {permissions?.calendar ? 'ALLOWED' : 'REQUIRED'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-indigo-100">
                <span>3. Notifications (Drawer Telefon):</span>
                <span className="font-bold text-emerald-700">
                  {permissions?.notifications ? 'ALLOWED' : 'REQUIRED'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-indigo-100">
                <span>4. Always-On Display (Skrin Aktif):</span>
                <span
                  className={`font-bold ${
                    (permissions?.alwaysOnDisplay ?? true)
                      ? 'text-emerald-700'
                      : 'text-slate-500'
                  }`}
                >
                  {(permissions?.alwaysOnDisplay ?? true) ? 'ALLOWED' : 'OFF'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span>5. Akses Folder Peranti:</span>
                <span
                  className={`font-bold ${
                    permissions?.deviceFolder || connectedFolder
                      ? 'text-emerald-700'
                      : 'text-amber-600'
                  }`}
                >
                  {permissions?.deviceFolder || connectedFolder
                    ? 'ALLOWED'
                    : 'OPTIONAL'}
                </span>
              </div>
            </div>
            {permissions && onUpdatePermissions && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePermissions({
                      ...permissions,
                      background: false,
                      calendar: false,
                      notifications: false,
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#3B71F6] text-white text-xs font-extrabold hover:bg-[#2952C2] transition-colors shadow-sm cursor-pointer"
                >
                  Uji / Sahkan Semula Kebenaran Wajib
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: T&C (TERMA & SYARAT) */}
      {activeTab === 'tnc' && (
        <div className="rounded-[24px] border border-indigo-200 bg-white/95 shadow-sm p-5 sm:p-8 space-y-6 max-w-4xl">
          <div className="border-b border-indigo-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-[#040D54]">
                Terma & Syarat Penggunaan Aplikasi &quot;Pejabat&quot; (T&C)
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Kemas Kini Terakhir: 28 November 2026 · Edisi Rakyat Malaysia
              </p>
            </div>
            <span className="rounded-lg bg-[#EEF2FF] px-3 py-1 text-xs font-mono font-bold text-[#2952C2]">
              Pejabat 2.0
            </span>
          </div>

          <div className="space-y-5 text-sm text-[#1E293B] leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                1. Tujuan & Skop Ekosistem Modul Pejabat
              </h3>
              <p className="text-slate-700">
                Aplikasi <strong>Pejabat 2.0</strong> disediakan sebagai ruang kerja digital dan Progressive Web App (PWA) luar talian penuh untuk kegunaan harian rakyat Malaysia, merangkumi 10 modul utama yang saling berhubung:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                <li>
                  <strong>Lukis:</strong> Kanvas lakaran vektor &amp; piksel dengan toolbar <em>Tulis</em> (pemformatan teks terpilih bagi warna, fon, saiz, tebal &amp; garis), toolbar <em>Tanda</em> (tandatangan &amp; pautan interaktif), bentuk geometri, perspektif dan sistem lapisan.
                </li>
                <li>
                  <strong>Lembar:</strong> Hamparan jadual pintar dengan bar formula <code className="font-mono text-[#3B71F6]">fx</code> interaktif moden — menyokong penyerlahan sel rujukan secara langsung (bingkai garis putus-putus berwarna), cadangan fungsi automatik (<code className="font-mono text-[#3B71F6]">SUM</code>, <code className="font-mono text-[#3B71F6]">SUMIF</code>, <code className="font-mono text-[#3B71F6]">AVERAGE</code>, <code className="font-mono text-[#3B71F6]">COUNT</code>, <code className="font-mono text-[#3B71F6]">MAX</code>, <code className="font-mono text-[#3B71F6]">MIN</code>, <code className="font-mono text-[#3B71F6]">IF</code>) bersama panduan sintaks parameter, ciri <em>Ketik Sel untuk Rujuk</em> (Tap-to-Reference), serta pengurusan baris (<code className="font-mono text-[#3B71F6]">+Tambah Baris</code>) melalui toolbar <em>Bubuh</em>.
                </li>
                <li>
                  <strong>Surat:</strong> Penyunting dokumen rasmi A4 berbilang helaian lengkap dengan fungsi <em>Susunan Muka Surat</em> (seret &amp; lepas halaman serta padam halaman terpilih), klasifikasi kepala/kaki surat, tanda, pembahagian dan cari ganti.
                </li>
                <li>
                  <strong>Bentang:</strong> Pembina slaid pembentangan profesional dengan alat <em>Taip Teks</em> berformat separa/terpilih, bentuk, jadual, animasi slaid dan eksport <code className="font-mono text-[#3B71F6]">.PPTX</code> / <code className="font-mono text-[#3B71F6]">.PDF</code>.
                </li>
                <li>
                  <strong>PDF:</strong> Pembaca dan penyunting dokumen PDF penuh dengan alat <em>Taip Teks</em> terpilih, pautan pada toolbar <em>Tulis</em>, pengurusan <em>Susunan Muka Surat</em> (seret &amp; lepas urutan halaman dan padam halaman berbilang melalui kotak semak), <em>Cari Teks</em> (sorotan kata kunci kuning tebal), serta <em>Cam Teks</em> (OCR).
                </li>
                <li>
                  <strong>Kolaj:</strong> Studio kolaj foto dan reka letak berbilang bingkai beresolusi penuh.
                </li>
                <li>
                  <strong>Layar:</strong> Studio suntingan video garis masa berbilang trek (video &amp; audio <code className="font-mono text-[#3B71F6]">Aud01</code>/<code className="font-mono text-[#3B71F6]">Aud02</code>) dengan kawalan <em>Stabil</em>, <em>Kabur</em>, serta laci <em>Pro</em>, <em>Sains</em> dan <em>Hijau</em> (Chroma Key).
                </li>
                <li>
                  <strong>Templat &amp; Unsur:</strong> Galeri templat dokumen dan unsur grafik sedia guna serta muat naik aset tersuai pengguna.
                </li>
                <li>
                  <strong>Laci &amp; Tetapan:</strong> Arkib fail tempatan luar talian, pengurusan draf auto-simpan, profil pengguna, aturan sistem dan kawalan keselamatan sesi.
                </li>
              </ul>
            </section>

            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                2. Pematuhan Privasi & Perlindungan Data Peribadi (PDPA 2010)
              </h3>
              <p className="text-slate-700">
                Selaras dengan prinsip <em>Akta Perlindungan Data Peribadi 2010 (Akta 709)</em> Malaysia, segala maklumat profil, kira-kira kewangan, slaid pembentangan, dokumen PDF, rakaman media dan kandungan surat rasmi yang anda hasilkan diproses dan disimpan 100% secara tempatan di dalam peranti anda (<em>LocalStorage</em> &amp; <em>IndexedDB</em>). Tiada dokumen atau media peribadi anda dimuat naik ke pelayan luaran atau didedahkan kepada pihak ketiga.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                3. Jaminan Kualiti Asli Media & Dokumen
              </h3>
              <p className="text-slate-700">
                Setiap foto, imej, dokumen PDF dan rakaman video yang dimuat naik daripada peranti pengguna ke dalam modul <strong>Lukis</strong>, <strong>Kolaj</strong>, <strong>PDF</strong>, <strong>Bentang</strong>, <strong>Surat</strong> atau <strong>Layar</strong> dikekalkan pada dimensi, resolusi dan kualiti asalnya tanpa pemotongan paksa (<em>no forced cropping</em>) atau penurunan kualiti (<em>no downgrading</em>), melainkan pengguna sendiri melakukan penyuntingan atau pemangkasan secara manual.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                4. Polisi Perlindungan Modul Templat & Unsur
              </h3>
              <p className="text-slate-700">
                Bagi menjaga integriti ruang kerja:
              </p>
              <div className="space-y-1.5 pl-3 border-l-2 border-indigo-200 text-slate-700">
                <p>
                  <strong>a.</strong> Semua <strong>Templat</strong> dan <strong>Unsur</strong> prapasang (lalai sistem) dilindungi sepenuhnya dan tidak boleh dipadam oleh pengguna.
                </p>
                <p>
                  <strong>b.</strong> Pengguna hanya dibenarkan memadam templat atau unsur yang <strong>dimuat naik sendiri oleh pengguna</strong> (<em>user-uploaded</em>) menggunakan fungsi pemilihan kotak semak (<em>checkbox</em>) dan butang <strong>Padam</strong> di dalam modul Templat.
                </p>
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                5. Ketepatan Formula Hamparan, OCR & Dokumen Rasmi
              </h3>
              <p className="text-slate-700">
                Sistem pengiraan formula interaktif dalam modul <strong>Lembar</strong> (<code className="font-mono text-[#3B71F6]">=SUM()</code>, <code className="font-mono text-[#3B71F6]">=SUMIF()</code>, <code className="font-mono text-[#3B71F6]">=AVERAGE()</code>, <code className="font-mono text-[#3B71F6]">=COUNT()</code>, <code className="font-mono text-[#3B71F6]">=MAX()</code>, <code className="font-mono text-[#3B71F6]">=MIN()</code>, <code className="font-mono text-[#3B71F6]">=IF()</code>), pengecaman teks <em>Cam Teks (OCR)</em> dalam modul <strong>PDF</strong>, serta penyusunan muka surat dalam modul <strong>Surat</strong> dan <strong>PDF</strong> disediakan bagi memudahkan urusan pentadbiran kendiri. Pengguna bertanggungjawab menyemak ketepatan nilai akhir, susunan halaman, angka tuntutan, cukai, serta rujukan rasmi sebelum menyerahkan dokumen kepada agensi kerajaan atau institusi berkaitan.
              </p>
            </section>

            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                6. Penyimpanan Fail & Tanggungjawab Sandaran Data
              </h3>
              <p className="text-slate-700">
                Semua fail kerja disimpan secara terus di dalam pelayar atau storan peranti pengguna. Pengguna disarankan untuk menyimpan projek ke dalam <strong>Laci</strong> dan memuat turun salinan fail penting dalam format <code className="font-mono text-[#3B71F6]">.XLSX</code>, <code className="font-mono text-[#3B71F6]">.CSV</code>, <code className="font-mono text-[#3B71F6]">.DOCX</code>, <code className="font-mono text-[#3B71F6]">.PPTX</code>, <code className="font-mono text-[#3B71F6]">.PDF</code>, <code className="font-mono text-[#3B71F6]">.PNG</code>, atau <code className="font-mono text-[#3B71F6]">.MP4</code> sebagai langkah keselamatan sekiranya data pelayar atau cache peranti dibersihkan.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-[#040D54]">
                7. Hak Cipta, Keselamatan Sesi & Tatacara Penggunaan
              </h3>
              <p className="text-slate-700">
                Pengguna hendaklah menggunakan aplikasi ini secara berhemah dan mematuhi undang-undang siber semasa. Pastikan setiap pindaan kerja disahkan (termasuk menekan tanda semak <code className="font-mono text-emerald-700">✓</code> pada bar formula <strong>Lembar</strong>) dan disimpan ke dalam <strong>Laci</strong> sebelum memilih butang <strong>Keluar</strong>.
              </p>
              <div className="space-y-1.5 pl-3 border-l-2 border-indigo-200 text-slate-700">
                <p>
                  <strong>a.</strong> Pembangun aplikasi tidak bertanggungjawab sama sekali sekiranya pengguna memuat naik, menyunting, atau menerbitkan sebarang bahan, dokumen PDF, fon, foto, video, atau kandungan pihak ketiga yang tertakluk kepada hak cipta (<em>copyright</em>) tanpa keizinan pemilik sah.
                </p>
                <p>
                  <strong>b.</strong> Pembangun tidak akan menanggung sebarang liabiliti jika pengguna memuat naik atau menggunakan templat, unsur grafik, kod, atau elemen reka bentuk berbayar secara tidak sah di dalam aplikasi ini.
                </p>
                <p>
                  <strong>c.</strong> Segala risiko perundangan, tindakan saman, atau tuntutan ganti rugi akibat penyalahgunaan bahan berlesen atau pelanggaran harta intelek adalah di bawah tanggungan sepenuhnya oleh pengguna sendiri.
                </p>
                <p>
                  <strong>d.</strong> Pengguna tidak dibenarkan mengenakan sebarang caj, yuran langganan, atau komersialisasi semula ke atas akses aplikasi Pejabat ini bagi tujuan pembelajaran, latihan, atau apa jua bentuk urus niaga tanpa kebenaran bertulis.
                </p>
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="font-extrabold text-[#040D54]">
                8. Penafian (Disclaimer)
              </h3>
              <p className="text-slate-700">
                Aplikasi <strong>Pejabat 2.0</strong> disediakan &quot;sebagaimana adanya&quot; (<em>as-is</em>) tanpa sebarang jaminan tersurat atau tersirat. Pihak pembangun tidak bertanggungjawab ke atas sebarang kehilangan data, kerosakan peranti, atau kerugian langsung mahupun tidak langsung yang timbul akibat penggunaan aplikasi ini atau kesilapan teknikal pada fail yang diimport/dieksport.
              </p>
            </section>
          </div>

          {/* Interactive Acceptance Bar */}
          <div className="pt-4 rounded-2xl border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#EEF2FF]/60 p-4">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#040D54]">
                Status Perakuan Terma & Syarat:{' '}
                <span className="text-[#3B71F6]">
                  {formState.acceptedTerms ? 'TELAH DIPERAKUI' : 'BELUM DIPERAKUI'}
                </span>
              </p>
              <p className="text-xs text-slate-600 font-mono tabular-nums">
                Rekod Masa: {formState.acceptedTermsAt}
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleAcceptTerms}
              className={`min-h-[44px] px-5 py-2 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                formState.acceptedTerms
                  ? 'bg-[#3B71F6] text-white shadow-sm'
                  : 'bg-white text-[#040D54] border border-indigo-200 hover:bg-indigo-50'
              }`}
            >
              {formState.acceptedTerms
                ? 'Saya Bersetuju & Memahami T&C'
                : 'Tandakan Setuju T&C'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: SUMBANGAN (Dipindahkan dari T&C ke-7, gaya penulisan Gen-Z & santai) */}
      {activeTab === 'sumbangan' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="rounded-[28px] border border-indigo-200 bg-white/95 shadow-[0_18px_42px_rgba(4,13,84,0.12)] overflow-hidden">
            {/* Banner Header */}
            <div className="bg-gradient-to-r from-[#040D54] via-[#1E3A8A] to-[#3B71F6] text-white p-6 sm:p-8 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold tracking-wide text-amber-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tabung Kelestarian Web &amp; App Pejabat</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
                Jom Support Projek &ldquo;Pejabat&rdquo; Kekal Hidup &amp; Laju! 🚀✨
              </h2>
              <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed max-w-2xl">
                Dibangunkan dengan penuh jiwa oleh anak tempatan demi memudahkan kerja harian, assignment &amp; bisnes korang — 100% percuma dan mesra offline!
              </p>
            </div>

            {/* Main Gen-Z Santai Content */}
            <div className="p-6 sm:p-8 space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
              <div className="space-y-3">
                <p className="font-semibold text-[#040D54] text-base sm:text-lg">
                  Hai korang! Assalamualaikum &amp; salam sejahtera bestie! 👋✨
                </p>
                <p>
                  Kenal tak siapa di sebalik tabir laman sesawang dan app <strong>Pejabat</strong> ni? Projek ni dibangunkan secara indie oleh <strong>Syaitul Mustakim</strong> (anak jati Melaka!). Niat asalnya satu je: nak bagi kita semua rakyat Malaysia satu <em>all-in-one workspace</em> (Surat, Lembar, Bentang, Lukis &amp; Layar) yang ringan, tak serabut, dan paling best — <strong>tetap jalan smooth walaupun internet tiba-tiba putus!</strong> 🔥
                </p>
                <p>
                  Tapi jujur cakap kan, nak pastikan laman sesawang dan app <strong>Pejabat</strong> ni terus kekal lestari, server sentiasa hidup 24/7, domain tak expired, kos penyelenggaraan sistem terjaga, dan kekal tersimpan di Google Play Store tanpa iklan pelik-pelik memang perlukan kos operasi yang berterusan. 💻⚡
                </p>
                <p>
                  So, kalau app <strong>Pejabat</strong> ni dah banyak selamatkan <em>deadline</em> korang, mudahkan urusan surat rasmi, kira-kira bisnes, buat slaid, atau edit video — jom kongsi sedikit rezeki seikhlas hati (nilai air kopi pun dah cukup bermakna! ☕🫶) demi kelestarian laman sesawang dan app <strong>Pejabat</strong> untuk jangka masa panjang!
                </p>
              </div>

              {/* Official Bank Account Card */}
              <div className="rounded-2xl border-2 border-[#3B71F6]/30 bg-gradient-to-br from-[#EEF2FF] via-white to-[#FDFBF7] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 pb-3">
                  <div>
                    <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-[#3B71F6]">
                      Saluran Sumbangan Ikhlas &amp; Tajaan
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#040D54] mt-0.5">
                      Syaitul Mustakim
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold w-fit">
                    <Heart className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                    <span>Pembangun Pejabat (Melaka)</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
                  <div className="p-3.5 rounded-xl bg-white border border-indigo-100">
                    <span className="text-xs font-bold text-[#2952C2] block">
                      BANK:
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-[#040D54]">
                      Bank Muamalat
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-indigo-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#2952C2] block">
                        NOMBOR AKAUN:
                      </span>
                      <span className="text-base sm:text-lg font-extrabold tracking-wider text-[#040D54] select-all">
                        12050055977725
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAccountNumber}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#040D54] hover:bg-[#1B3B8B] text-white text-xs font-sans font-extrabold flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
                      title="Salin Nombor Akaun Bank Muamalat"
                    >
                      {copiedAccNotice ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-300" />
                          <span>Disalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Overseas / Touch 'n Go eWallet & QR Section */}
                <div className="rounded-2xl border border-pink-200/80 bg-gradient-to-br from-[#FFF5F8] via-white to-[#F0F7FF] p-4 sm:p-5 space-y-4">
                  <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                    <strong className="text-[#040D54]">Tinggal di luar Malaysia?</strong> Santai je, korang boleh juga salurkan sumbangan melalui{' '}
                    <strong className="text-[#040D54]">Touch &apos;n Go</strong> ke akaun nombor{' '}
                    <span className="font-mono font-extrabold text-[#1E40AF] select-all">
                      182128421248
                    </span>{' '}
                    atau imbas kod <strong>QR</strong> di bawah! 🌍✨
                  </p>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-44 sm:w-48 shrink-0 rounded-2xl bg-white p-2 border border-pink-100 shadow-sm">
                      <img
                        src="./assets/aistudio/Screenshot_2026-11-29-14-20-54-496_my.com.tngdigital.ewallet-edit_082dda67.jpg"
                        alt="Kod QR Sumbangan Touch 'n Go (Malaysia National QR)"
                        className="w-full h-auto rounded-xl object-contain"
                      />
                    </div>

                    <div className="w-full flex-1 space-y-3 font-mono">
                      <div className="p-3.5 rounded-xl bg-white border border-indigo-100">
                        <span className="text-xs font-bold text-[#2952C2] block">
                          E-DOMPET:
                        </span>
                        <span className="text-base sm:text-lg font-extrabold text-[#040D54]">
                          Touch &apos;n Go eWallet
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white border border-indigo-100 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold text-[#2952C2] block">
                            NOMBOR AKAUN:
                          </span>
                          <span className="text-base sm:text-lg font-extrabold tracking-wider text-[#040D54] select-all">
                            182128421248
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyTngAccountNumber}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#040D54] hover:bg-[#1B3B8B] text-white text-xs font-sans font-extrabold flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
                          title="Salin Nombor Akaun Touch 'n Go"
                        >
                          {copiedTngNotice ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                              <span>Disalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 italic">
                  Terima kasih banyak-banyak sebab jadi sebahagian daripada komuniti yang menyokong teknologi tempatan! Semoga setiap sumbangan korang digandakan rezeki dan dipermudahkan segala urusan. Menyala terus! 🔥🇲🇾
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
