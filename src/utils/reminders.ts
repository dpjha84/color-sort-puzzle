import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { logEvent } from './analytics';
import { todayUTC } from './levels';
import { liveDailyStreak, type DailyState } from './progress';

const KEY = 'colorsort_reminder_v1';
const HOUR = 19; // local evening
const DAYS = 7;
const BASE_ID = 7100;

const native = () => Capacitor.isNativePlatform();

export function reminderOn(): boolean {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}
function store(on: boolean) {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* ignore */ }
}

function body(streak: number, freezes: number, first: boolean): string {
  if (first && streak >= 2) {
    return freezes > 0
      ? `Your ${streak}-day streak is waiting. A new Daily Challenge is ready 🔥`
      : `Don't lose your ${streak}-day streak. Today's Daily Challenge is ready 🔥`;
  }
  return "Today's Daily Challenge is ready. One quick puzzle keeps the streak going 🎨";
}

/** (Re)schedule the next week of evening reminders. Safe to call often. */
export async function syncReminders(daily: DailyState): Promise<void> {
  if (!native()) return;
  try {
    const ids = Array.from({ length: DAYS }, (_, i) => ({ id: BASE_ID + i }));
    await LocalNotifications.cancel({ notifications: ids });
    if (!reminderOn()) return;
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return;

    const now = new Date();
    const doneToday = daily.lastDate === todayUTC();
    const streak = liveDailyStreak(daily, todayUTC());
    const notifications = [];
    for (let i = 0; i < DAYS; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, HOUR, 0, 0);
      if (at.getTime() <= now.getTime() + 60_000) continue;
      // today's reminder is pointless once today's daily is done (UTC day boundary ignored here)
      if (i === 0 && doneToday) continue;
      notifications.push({
        id: BASE_ID + i,
        title: 'ColorSort',
        body: body(streak, daily.freezes ?? 0, i === 0 || (i === 1 && doneToday)),
        schedule: { at, allowWhileIdle: false },
        smallIcon: 'ic_stat_notify',
        iconColor: '#22d3ee',
      });
    }
    if (notifications.length) await LocalNotifications.schedule({ notifications });
  } catch { /* reminders are best-effort */ }
}

/** Returns the resulting state: true if reminders are now on. */
export async function setReminder(on: boolean, daily: DailyState): Promise<boolean> {
  if (!native()) return false;
  if (!on) {
    store(false);
    logEvent('reminder_disabled');
    await syncReminders(daily);
    return false;
  }
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') {
      logEvent('reminder_denied');
      return false;
    }
  } catch { return false; }
  store(true);
  logEvent('reminder_enabled');
  await syncReminders(daily);
  return true;
}
