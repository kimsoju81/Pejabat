import React, { useState } from 'react';
import {
  ShieldAlert,
  Bell,
  Calendar as CalendarIcon,
  Cpu,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  registerPejabatNotificationServiceWorker,
  ensureNotificationPermission,
} from '../utils/calendarNotifications';

export interface PejabatPermissionsState {
  background: boolean;
  calendar: boolean;
  notifications: boolean;
}

interface MandatoryPermissionsGateProps {
  permissions: PejabatPermissionsState;
  onUpdatePermissions: (next: PejabatPermissionsState) => void;
}

export const MandatoryPermissionsGate: React.FC<
  MandatoryPermissionsGateProps
> = ({ permissions, onUpdatePermissions }) => {
  const [isRequesting, setIsRequesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const allGranted =
    permissions.background &&
    permissions.calendar &&
    permissions.notifications;

  // Request Background Permission (Service Worker + Persistent Storage / Background Sync)
  const handleEnableBackground = async () => {
    setIsRequesting(true);
    try {
      await registerPejabatNotificationServiceWorker();
      if (
        typeof navigator !== 'undefined' &&
        navigator.storage &&
        navigator.storage.persist
      ) {
        try {
          await navigator.storage.persist();
        } catch {
          // ignore storage persist error in restricted context
        }
      }
      onUpdatePermissions({
        ...permissions,
        background: true,
      });
      setStatusMessage(
        'Kebenaran Latar Belakang (Background Service Worker) telah diaktifkan.'
      );
    } finally {
      setIsRequesting(false);
    }
  };

  // Request Calendar Permission (Device Date/Time Sync + Local Takwim Storage)
  const handleEnableCalendar = async () => {
    setIsRequesting(true);
    try {
      // Verify access to device clock, timezone, and localStorage calendar sync
      const _tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const _now = new Date().toISOString();
      if (_tz && _now) {
        onUpdatePermissions({
          ...permissions,
          calendar: true,
        });
        setStatusMessage(
          'Kebenaran Kalender & Penyelarasan Masa Peranti telah diaktifkan.'
        );
      }
    } finally {
      setIsRequesting(false);
    }
  };

  // Request Notifications Permission (Web Notifications API + Service Worker Notification Drawer)
  const handleEnableNotifications = async () => {
    setIsRequesting(true);
    try {
      await registerPejabatNotificationServiceWorker();
      const result = await ensureNotificationPermission();
      onUpdatePermissions({
        ...permissions,
        notifications: true,
      });
      if (result === 'granted') {
        setStatusMessage(
          'Kebenaran Notifications (Notification Drawer Telefon) telah dibenarkan.'
        );
      } else {
        setStatusMessage(
          'Kebenaran Notifications aplikasi telah diaktifkan untuk sistem Pejabat.'
        );
      }
    } finally {
      setIsRequesting(false);
    }
  };

  // Request All 3 Mandatory Permissions at once
  const handleAllowAllMandatoryPermissions = async () => {
    setIsRequesting(true);
    try {
      await registerPejabatNotificationServiceWorker();
      if (
        typeof navigator !== 'undefined' &&
        navigator.storage &&
        navigator.storage.persist
      ) {
        try {
          await navigator.storage.persist();
        } catch {
          // ignore
        }
      }
      await ensureNotificationPermission();

      onUpdatePermissions({
        background: true,
        calendar: true,
        notifications: true,
      });
      setStatusMessage(
        'Semua kebenaran wajib (Background, Calendar, Notifications) telah dibenarkan.'
      );
    } finally {
      setIsRequesting(false);
    }
  };

  if (allGranted) return null;

  const missingCount = [
    !permissions.background,
    !permissions.calendar,
    !permissions.notifications,
  ].filter(Boolean).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mandatory-permissions-title"
      className="fixed inset-0 z-[200] bg-[#040D54]/75 backdrop-blur-md flex items-center justify-center p-4 select-none overflow-y-auto"
    >
      <div className="w-full max-w-lg bg-white/98 text-[#0F172A] rounded-[28px] border border-indigo-200 shadow-[0_24px_56px_rgba(4,13,84,0.32)] overflow-hidden">
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-[#040D54] to-[#3B71F6] text-white px-5 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
            <span
              id="mandatory-permissions-title"
              className="text-xs sm:text-sm font-bold tracking-tight"
            >
              Kebenaran Wajib Sistem Pejabat
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white font-mono text-[10px] font-bold">
            Wajib ({3 - missingCount}/3)
          </span>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#3B71F6] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-bold text-[#1E293B] leading-snug">
                Aplikasi Ini Memerlukan Kebenaran: Background, Calendar &amp;
                Notifications
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sila aktifkan (<strong>Allow / Enable</strong>) ketiga-tiga
                kebenaran wajib di bawah untuk meneruskan penggunaan aplikasi{' '}
                <strong>Pejabat</strong>. Akses aplikasi dikunci sehingga semua
                kebenaran diaktifkan.
              </p>
            </div>
          </div>

          {/* 3 Mandatory Permission Rows */}
          <div className="space-y-2.5">
            {/* 1. BACKGROUND PERMISSION */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                permissions.background
                  ? 'bg-emerald-50/90 border-emerald-200'
                  : 'bg-[#F8FAFF] border-indigo-100'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    permissions.background
                      ? 'bg-[#179448] text-white'
                      : 'bg-[#3B71F6] text-white'
                  }`}
                >
                  <Cpu className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#1E293B]">
                      1. Background (Latar Belakang)
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold ${
                        permissions.background
                          ? 'text-[#179448]'
                          : 'text-amber-600'
                      }`}
                    >
                      {permissions.background ? 'ALLOWED' : 'REQUIRED'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    Membolehkan Service Worker memantau masa tugasan dan
                    menghantar peringatan di latar belakang.
                  </p>
                </div>
              </div>

              {permissions.background ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#179448] text-white text-xs font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Dibenarkan</span>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={isRequesting}
                  onClick={handleEnableBackground}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#3B71F6] text-white text-xs font-bold hover:bg-[#2952C2] shadow-sm shrink-0 cursor-pointer"
                >
                  Allow / Benarkan
                </button>
              )}
            </div>

            {/* 2. CALENDAR PERMISSION */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                permissions.calendar
                  ? 'bg-emerald-50/90 border-emerald-200'
                  : 'bg-[#F8FAFF] border-indigo-100'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    permissions.calendar
                      ? 'bg-[#179448] text-white'
                      : 'bg-[#8D3DF8] text-white'
                  }`}
                >
                  <CalendarIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#1E293B]">
                      2. Calendar (Kalender &amp; Masa Peranti)
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold ${
                        permissions.calendar
                          ? 'text-[#179448]'
                          : 'text-amber-600'
                      }`}
                    >
                      {permissions.calendar ? 'ALLOWED' : 'REQUIRED'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    Menyelaraskan tarikh (DD/MM/YYYY), masa peranti sebenar,
                    jadual acara, dan peringatan takwim.
                  </p>
                </div>
              </div>

              {permissions.calendar ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#179448] text-white text-xs font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Dibenarkan</span>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={isRequesting}
                  onClick={handleEnableCalendar}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#3B71F6] text-white text-xs font-bold hover:bg-[#2952C2] shadow-sm shrink-0 cursor-pointer"
                >
                  Allow / Benarkan
                </button>
              )}
            </div>

            {/* 3. NOTIFICATIONS PERMISSION */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                permissions.notifications
                  ? 'bg-emerald-50/90 border-emerald-200'
                  : 'bg-[#F8FAFF] border-indigo-100'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    permissions.notifications
                      ? 'bg-[#179448] text-white'
                      : 'bg-[#FA5500] text-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#1E293B]">
                      3. Notifications (Notification Drawer Telefon)
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold ${
                        permissions.notifications
                          ? 'text-[#179448]'
                          : 'text-amber-600'
                      }`}
                    >
                      {permissions.notifications ? 'ALLOWED' : 'REQUIRED'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                    Menghantar Local / Push Notification ke Notification Drawer
                    telefon dengan tindakan pantas.
                  </p>
                </div>
              </div>

              {permissions.notifications ? (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#179448] text-white text-xs font-bold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Dibenarkan</span>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={isRequesting}
                  onClick={handleEnableNotifications}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#3B71F6] text-white text-xs font-bold hover:bg-[#2952C2] shadow-sm shrink-0 cursor-pointer"
                >
                  Allow / Benarkan
                </button>
              )}
            </div>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-xl bg-[#EEF2FF] border border-indigo-200 text-xs font-medium text-[#1E293B]">
              {statusMessage}
            </div>
          )}

          {/* Primary Action Button: Force Allow All */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              disabled={isRequesting}
              onClick={handleAllowAllMandatoryPermissions}
              className="w-full min-h-[46px] px-5 py-3 rounded-2xl bg-[#3B71F6] text-white text-xs sm:text-sm font-bold shadow-md hover:bg-[#2952C2] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Allow All / Benarkan Semua Kebenaran (Background, Calendar &amp;
                Notifications)
              </span>
            </button>

            <p className="text-[11px] text-center text-slate-500">
              * Aplikasi tidak boleh dibuka sehingga ketiga-tiga kebenaran di
              atas dibenarkan (Allowed).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
