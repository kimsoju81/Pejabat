import React from 'react';
import { Bell, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { MemoTask } from '../types/pejabat';
import {
  formatDateDDMMYYYY,
  getNotificationTimingLabel,
} from '../utils/calendarNotifications';

export interface ActivePhoneNotification {
  notifId: string;
  task: MemoTask;
  triggeredAtTimeStr: string;
  isManualTest?: boolean;
}

interface PhoneSystemNotificationOverlayProps {
  notifications: ActivePhoneNotification[];
  onConfirmTask: (notifId: string, taskId: string) => void;
  onDismissNotification: (notifId: string) => void;
  onOpenEvent: (notifId: string, task: MemoTask) => void;
}

export const PhoneSystemNotificationOverlay: React.FC<
  PhoneSystemNotificationOverlayProps
> = ({
  notifications,
  onConfirmTask,
  onDismissNotification,
  onOpenEvent,
}) => {
  if (notifications.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Notifikasi Latar Belakang Sistem Pejabat"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[120] w-[calc(100vw-1.5rem)] max-w-[440px] flex flex-col gap-2.5 pointer-events-none"
    >
      {notifications.map((item) => {
        const { notifId, task, triggeredAtTimeStr, isManualTest } = item;
        const formattedDate = formatDateDDMMYYYY(task.date);
        const eventTime = task.time || '09:00';
        const timingLabel = getNotificationTimingLabel(task.notificationTiming);

        return (
          <div
            key={notifId}
            role="alert"
            className="pointer-events-auto bg-[#040D54]/95 backdrop-blur-md text-white rounded-2xl border border-indigo-300/30 shadow-[0_18px_40px_rgba(4,13,84,0.45)] overflow-hidden transition-all duration-200"
          >
            {/* Top Phone System Notification Header Bar */}
            <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-md bg-[#8D3DF8] border border-white/30 flex items-center justify-center shrink-0">
                  <Bell className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-[11px] font-bold tracking-wider uppercase text-white/90 truncate">
                  PEJABAT · KALENDER ({task.category.toUpperCase()})
                </span>
                {isManualTest && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-white/15 text-white rounded">
                    UJIAN PUSH
                  </span>
                )}
              </div>

              <span className="text-[11px] font-mono text-neutral-300 shrink-0">
                Sekarang · {triggeredAtTimeStr}
              </span>
            </div>

            {/* Notification Main Body */}
            <div className="px-4 py-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                  {task.title}
                </h4>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${
                    task.priority === 'Segera'
                      ? 'bg-red-600 text-white'
                      : task.priority === 'Penting'
                      ? 'bg-amber-500 text-[#0A0A0A]'
                      : 'bg-white/15 text-white'
                  }`}
                >
                  {task.priority}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-neutral-200">
                <span className="inline-flex items-center gap-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-sky-300" />
                  <span>Tarikh: {formattedDate}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-sky-300" />
                  <span>Masa: {eventTime}</span>
                </span>
                <span className="text-sky-300 font-semibold">
                  ({timingLabel})
                </span>
              </div>

              {task.notes && (
                <p className="text-xs text-neutral-300 leading-relaxed line-clamp-2 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10">
                  {task.notes}
                </p>
              )}
            </div>

            {/* Bottom Quick Action Bar (Tindakan Pantas Tanpa Perlu Membuka Aplikasi Sepenuhnya) */}
            <div className="grid grid-cols-3 border-t border-white/15 bg-white/[0.04] divide-x divide-white/15">
              <button
                type="button"
                onClick={() => onConfirmTask(notifId, task.id)}
                className="min-h-[42px] px-2 py-2 text-xs font-mono font-bold text-emerald-300 hover:bg-emerald-500/20 active:bg-emerald-500/30 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                title="Tandakan acara selesai dan tutup notifikasi"
              >
                <span>[ ✓ Sahkan ]</span>
              </button>

              <button
                type="button"
                onClick={() => onDismissNotification(notifId)}
                className="min-h-[42px] px-2 py-2 text-xs font-mono font-bold text-neutral-200 hover:bg-white/15 active:bg-white/25 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                title="Tutup kad notifikasi ini"
              >
                <span>[ ✕ Tutup ]</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenEvent(notifId, task)}
                className="min-h-[42px] px-2 py-2 text-xs font-mono font-bold text-sky-300 hover:bg-sky-500/20 active:bg-sky-500/30 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                title="Buka butiran peringatan ini"
              >
                <span>[ ↗ Buka Acara ]</span>
              </button>
            </div>

            {/* Bottom Phone Notification Handle Pill */}
            <div className="py-1.5 flex justify-center bg-black/40">
              <div className="w-10 h-1 rounded-full bg-white/30" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
