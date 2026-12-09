// In-app review prompt (Google Play In-App Review API). Asked at a happy moment, rarely, and never twice in a session.
import { Capacitor } from '@capacitor/core';
import { InAppReview } from '@capacitor-community/in-app-review';
import { logEvent } from './analytics';

const KEY = 'colorsort_review_v1';
const MIN_LEVELS_WON = 8; // player has had time to enjoy the game
const MIN_DAYS_INSTALLED = 2;
const MIN_DAYS_BETWEEN = 60; // Play also throttles; don't burn its quota
const MAX_ATTEMPTS = 3;
const DAY = 86_400_000;

interface Saved { first: number; last: number; n: number }
let askedThisSession = false;

function load(): Saved {
  try {
    // Players who got the old one-time prompt count as one earlier attempt
    const legacy = Number(localStorage.getItem('colorsort_review_asked_v1'));
    if (legacy && !localStorage.getItem(KEY)) return { first: legacy, last: legacy, n: 1 };
    const s = JSON.parse(localStorage.getItem(KEY) || '');
    if (typeof s.first === 'number') return { first: s.first, last: s.last || 0, n: s.n || 0 };
  } catch { /* fresh */ }
  return { first: 0, last: 0, n: 0 };
}
function save(s: Saved) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

/** Call once at launch so "days installed" starts counting. */
export function reviewInit(): void {
  const s = load();
  if (!s.first) save({ ...s, first: Date.now() });
}

/** True at a good moment: a happy win, an engaged player, not asked recently. */
export function shouldAskReview(stars: number, levelsWon: number): boolean {
  if (!Capacitor.isNativePlatform() || askedThisSession) return false;
  if (stars < 2 || levelsWon < MIN_LEVELS_WON) return false;
  const s = load();
  const now = Date.now();
  if (!s.first || now - s.first < MIN_DAYS_INSTALLED * DAY) return false;
  if (s.n >= MAX_ATTEMPTS) return false;
  if (s.last && now - s.last < MIN_DAYS_BETWEEN * DAY) return false;
  return true;
}

export async function askReview(): Promise<void> {
  askedThisSession = true;
  const s = load();
  save({ ...s, last: Date.now(), n: s.n + 1 });
  logEvent('review_prompt');
  try { await InAppReview.requestReview(); } catch { /* best-effort */ }
}
