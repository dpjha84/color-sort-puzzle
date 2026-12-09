// Daily check-in calendar: open the app on consecutive (local) days for a growing 7-day reward. Device-local.
import { MAX_FREEZES, type ProgressState } from './progress';

const KEY = 'colorsort_checkin_v1';

export interface CheckInReward { coins: number; gems: number; freezes: number }
export const CHECKIN_REWARDS: CheckInReward[] = [
  { coins: 50, gems: 0, freezes: 0 },
  { coins: 75, gems: 0, freezes: 0 },
  { coins: 100, gems: 1, freezes: 0 },
  { coins: 125, gems: 0, freezes: 0 },
  { coins: 150, gems: 2, freezes: 0 },
  { coins: 200, gems: 0, freezes: 0 },
  { coins: 300, gems: 3, freezes: 1 },
];

interface Saved { last: string; claimed: number } // claimed = days claimed in the current run (0-7)

const pad = (n: number) => String(n).padStart(2, '0');
export const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const yesterday = (today: string) => {
  const [y, m, d] = today.split('-').map(Number);
  return localDate(new Date(y, m - 1, d - 1));
};

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '');
    if (typeof s.last === 'string' && Number.isInteger(s.claimed)) return s;
  } catch { /* fresh */ }
  return { last: '', claimed: 0 };
}

/** Index (0-6) of the reward waiting today, or null if today's is already claimed. */
export function pendingDay(today = localDate()): number | null {
  const s = load();
  if (s.last === today) return null;
  const run = s.last === yesterday(today) && s.claimed < 7 ? s.claimed : 0;
  return run;
}

/** Days claimed in the live run (for drawing the calendar). */
export function claimedDays(today = localDate()): number {
  const s = load();
  if (s.last === today) return s.claimed;
  return s.last === yesterday(today) && s.claimed < 7 ? s.claimed : 0;
}

/** Pays today's reward into progress and records the claim. Returns null if nothing to claim. */
export function claimCheckIn(p: ProgressState, today = localDate()): { state: ProgressState; day: number; reward: CheckInReward } | null {
  const day = pendingDay(today);
  if (day === null) return null;
  const reward = CHECKIN_REWARDS[day];
  try { localStorage.setItem(KEY, JSON.stringify({ last: today, claimed: day + 1 })); } catch { /* ignore */ }
  return {
    day,
    reward,
    state: {
      ...p,
      coins: p.coins + reward.coins,
      gems: p.gems + reward.gems,
      daily: { ...p.daily, freezes: Math.min(MAX_FREEZES, (p.daily.freezes ?? 0) + reward.freezes) },
    },
  };
}
