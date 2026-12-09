import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { useAdsRemoved, refreshEntitlement } from '../utils/purchases';
import { useAdsPaused } from '../utils/admob';
import { Share } from '@capacitor/share';
import {
  Play,
  LayoutGrid,
  Gift,
  Trophy,
  Palette,
  Volume2,
  Bell,
  VolumeX,
  Smartphone,
  Instagram,
  Star,
  Share2,
  CalendarDays,
  Flame,
  Check,
  Settings,
  X,
  RefreshCw,
  Shield,
} from 'lucide-react';
import { DailyState, liveDailyStreak } from '../utils/progress';
import { dailyDifficultyFor, todayUTC } from '../utils/levels';
import { CheckInCard } from './CheckInCard';

export const INSTAGRAM_URL = 'https://www.instagram.com/pixelpocket.apps/';
export const PRIVACY_URL = 'https://dpjha84.github.io/pixelpocket/colorsort/privacy.html';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.colorsort.odyssey';
const APP_VERSION = '1.0.9';

const compact = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')}K` : String(n));

interface HomeScreenProps {
  level: number;
  hasPlayed: boolean;
  coins: number;
  gems: number;
  totalStars: number;
  rank: number;
  xpPercent: number;
  isMuted: boolean;
  onPlay: () => void;
  onOpenLevels: () => void;
  onOpenRewards: () => void;
  onOpenStats: () => void;
  onOpenSkins: () => void;
  onOpenAndroidInstall: () => void;
  onToggleSound: () => void;
  onOpenShop?: () => void;
  reminderOn?: boolean;
  onToggleReminder?: () => void;
  daily: DailyState;
  hasDailyLeaderboard: boolean;
  onStartDaily: () => void;
  onOpenDailyLeaderboard: () => void;
  checkIn: { pending: number | null; claimed: number };
  onClaimCheckIn: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  level,
  hasPlayed,
  coins,
  gems,
  totalStars,
  rank,
  xpPercent,
  isMuted,
  onPlay,
  onOpenLevels,
  onOpenRewards,
  onOpenStats,
  onOpenSkins,
  onOpenAndroidInstall,
  onToggleSound,
  onOpenShop,
  reminderOn,
  onToggleReminder,
  daily,
  hasDailyLeaderboard,
  onStartDaily,
  onOpenDailyLeaderboard,
  checkIn,
  onClaimCheckIn,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const isNative = Capacitor.isNativePlatform();
  const adFree = useAdsRemoved();
  const adsOff = useAdsPaused();

  // Daily challenge: ticks once a second so the countdown and the new-day rollover stay live
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const today = new Date(now).toISOString().slice(0, 10) || todayUTC();
  const dailyDone = daily.lastDate === today;
  const streak = liveDailyStreak(daily, today);
  const msLeft = Math.max(0, Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1) - now);
  const pad = (n: number) => String(n).padStart(2, '0');
  const countdown = `${pad(Math.floor(msLeft / 3600000))}:${pad(Math.floor((msLeft % 3600000) / 60000))}:${pad(Math.floor((msLeft % 60000) / 1000))}`;

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2200);
  };

  const share = async () => {
    const text = `I'm playing ColorSort, a free ball-sort puzzle. Try it: ${PLAY_STORE_URL}`;
    try {
      if (isNative) {
        // Android WebView has no Web Share API: use the native share sheet (WhatsApp, Messages, ...)
        await Share.share({ title: 'ColorSort', text, dialogTitle: 'Share ColorSort' });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: 'ColorSort', text });
        return;
      }
    } catch (e) {
      if ((e as Error)?.name === 'AbortError' || /cancel/i.test((e as Error)?.message ?? '')) return; // player closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(text);
      flash('Link copied');
    } catch {
      flash(PLAY_STORE_URL);
    }
  };

  const restorePurchase = async () => {
    const owned = await refreshEntitlement();
    setShowSettings(false);
    flash(owned ? 'Purchase restored. Ads are off.' : 'No earlier purchase found on this Google account.');
  };
  const row = 'w-full flex items-center gap-3 rounded-2xl bg-white/5 hover:bg-white/10 active:scale-[0.98] border border-white/10 px-3.5 py-3 text-sm font-semibold text-white transition-all';
  const pill = (on: boolean) => `text-[11px] font-bold px-2.5 py-0.5 rounded-full ${on ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/50'}`;
  const tile =
    'flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-white/10 hover:bg-white/15 active:scale-95 border border-white/10 py-3.5 px-1 text-white transition-all min-w-0';
  const tileLabel = 'text-[11px] font-semibold text-white/80 max-w-full truncate';

  return (
    <div className="relative flex-1 min-h-0 w-full overflow-y-auto overscroll-contain">
      <div className="min-h-full w-full max-w-sm mx-auto px-5 pt-8 pb-4 flex flex-col items-center justify-between gap-6 [@media(max-height:620px)]:gap-4 [@media(max-height:620px)]:pt-4 select-none">
        {/* Top: brand + wallet */}
        <div className="w-full flex flex-col items-center gap-5">
        {/* Brand */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-end gap-1" aria-hidden>
            {['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'].map((c, i) => (
              <span
                key={c}
                className="block rounded-full shadow-lg animate-bob"
                style={{
                  width: 26,
                  height: 26,
                  background: `radial-gradient(circle at 35% 30%, #fff8, ${c} 55%)`,
                  marginBottom: i % 2 ? 0 : 8,
                  animationDelay: `${i * 160}ms`,
                }}
              />
            ))}
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Color<span className="text-amber-300">Sort</span>
          </h1>
          <p className="text-xs text-white/60">Sort the colours. Clear the tubes.</p>
        </div>

        {/* Wallet */}
        <button
          onClick={onOpenRewards}
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold text-white/90"
          aria-label="Open rewards"
        >
          <span className="text-amber-300">🪙 {compact(coins)}</span>
          <span className="text-cyan-300">💎 {compact(gems)}</span>
          <span className="text-yellow-300">⭐ {compact(totalStars)}</span>
          <span className="flex items-center gap-1.5 text-purple-300">
            XP Lv {rank}
            <span className="inline-block w-12 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <span className="block h-full bg-purple-400" style={{ width: `${xpPercent}%` }} />
            </span>
          </span>
        </button>

        </div>

        {/* Middle: play + daily */}
        <div className="w-full flex flex-col items-center gap-5">
        {/* Primary action */}
        <button
          onClick={onPlay}
          className="w-full flex items-center justify-center gap-3 rounded-3xl bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 font-extrabold text-xl py-5 shadow-xl shadow-amber-900/40 active:scale-[0.97] transition-transform animate-cta-glow"
        >
          <Play className="w-6 h-6 fill-slate-950" />
          <span>{hasPlayed ? 'Continue' : 'Play'}</span>
          <span className="text-base font-bold opacity-70">· Level {level}</span>
        </button>

        {isNative && !adFree && !adsOff && onOpenShop && (
          <button onClick={onOpenShop} className="-mt-2 flex items-center gap-1.5 text-xs font-bold text-cyan-200 bg-white/10 border border-cyan-300/25 rounded-full px-3.5 py-1.5 active:scale-95 transition-transform">
            🚫 Remove ads
          </button>
        )}

        {/* Daily challenge: title row + action row, so nothing gets squeezed on narrow screens */}
        <div className="w-full rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-500/10 to-fuchsia-500/10 px-3.5 py-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-amber-400/15 flex items-center justify-center">
              {dailyDone ? <Check className="w-5 h-5 text-emerald-400" strokeWidth={3} /> : <CalendarDays className="w-5 h-5 text-amber-300" />}
            </div>
            <span className="text-base font-extrabold text-white">Daily</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-amber-200 whitespace-nowrap">{dailyDifficultyFor(today)}</span>
            {streak > 0 && (
              <span className="flex items-center gap-0.5 text-xs font-bold text-orange-300 whitespace-nowrap"><Flame className="w-4 h-4" />{streak}<span className="max-[340px]:hidden">&nbsp;day{streak === 1 ? '' : 's'}</span>{(daily.freezes ?? 0) > 0 && <span className="ml-1 text-cyan-300" title="Streak freezes">🧊{daily.freezes}</span>}</span>
            )}
            <button
              onClick={onOpenDailyLeaderboard}
              aria-label="Daily leaderboard"
              className="ml-auto shrink-0 w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center active:scale-95 transition-transform"
            >
              <Trophy className="w-4 h-4 text-amber-300" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-white/65 tabular-nums">
              {dailyDone ? `Done · next in ${countdown}` : `Win today: +${100 + Math.min(Math.max(streak, 0), 6) * 20} 🪙`}
            </div>
            <button
              onClick={onStartDaily}
              className="shrink-0 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm px-5 py-2 active:scale-95 transition-transform"
            >
              {dailyDone ? 'Replay' : 'Play'}
            </button>
          </div>
        </div>

        <CheckInCard pending={checkIn.pending} claimed={checkIn.claimed} onClaim={onClaimCheckIn} />

        </div>

        {/* Bottom: the three things players use every session. Everything else lives in Settings. */}
        <div className="w-full flex flex-col items-center gap-3">
          <div className="w-full grid grid-cols-3 gap-2.5">
            <button onClick={onOpenLevels} className={tile}>
              <LayoutGrid className="w-6 h-6 text-amber-400" />
              <span className={tileLabel}>Levels</span>
            </button>
            <button onClick={onOpenRewards} className={tile}>
              <Gift className="w-6 h-6 text-purple-300" />
              <span className={tileLabel}>Rewards</span>
            </button>
            <button onClick={onOpenStats} className={tile}>
              <Trophy className="w-6 h-6 text-amber-300" />
              <span className={tileLabel}>My Stats</span>
            </button>
          </div>
          <p className="text-[10px] text-white/40">Pixel Pocket · v{APP_VERSION}</p>
        </div>
      </div>

      <button
        onClick={() => setShowSettings(true)}
        aria-label="Settings"
        className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/10 border border-white/10 flex items-center justify-center active:scale-90 transition-transform"
      >
        <Settings className="w-5 h-5 text-white/80" />
      </button>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-5" onClick={() => setShowSettings(false)}>
          <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-slate-900 border border-white/10 p-4 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-1 pb-2">
              <h2 className="text-lg font-black text-white">Settings</h2>
              <button onClick={() => setShowSettings(false)} aria-label="Close" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center active:scale-90"><X className="w-4 h-4 text-white" /></button>
            </div>
            <button onClick={onToggleSound} aria-pressed={isMuted} className={row}>
              {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
              <span className="flex-1 text-left">Sound</span>
              <span className={pill(!isMuted)}>{isMuted ? 'Off' : 'On'}</span>
            </button>
            {isNative && onToggleReminder && (
              <button onClick={onToggleReminder} aria-pressed={!!reminderOn} className={row}>
                <Bell className="w-5 h-5 text-cyan-300" />
                <span className="flex-1 text-left">Daily reminder</span>
                <span className={pill(!!reminderOn)}>{reminderOn ? 'On' : 'Off'}</span>
              </button>
            )}
            <button onClick={() => { setShowSettings(false); onOpenSkins(); }} className={row}>
              <Palette className="w-5 h-5 text-fuchsia-400" />
              <span className="flex-1 text-left">Themes</span>
            </button>
            {isNative && !adFree && (
              <button onClick={restorePurchase} className={row}>
                <RefreshCw className="w-5 h-5 text-sky-300" />
                <span className="flex-1 text-left">Restore purchase</span>
              </button>
            )}
            <button onClick={share} className={row}>
              <Share2 className="w-5 h-5 text-sky-400" />
              <span className="flex-1 text-left">Share with friends</span>
            </button>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={row}>
              <Star className="w-5 h-5 text-amber-300" />
              <span className="flex-1 text-left">Rate us</span>
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={row}>
              <Instagram className="w-5 h-5 text-fuchsia-300" />
              <span className="flex-1 text-left">Follow us</span>
            </a>
            <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className={row}>
              <Shield className="w-5 h-5 text-slate-300" />
              <span className="flex-1 text-left">Privacy policy</span>
            </a>
            {!isNative && (
              <button onClick={() => { setShowSettings(false); onOpenAndroidInstall(); }} className={row}>
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <span className="flex-1 text-left">Get the Android app</span>
              </button>
            )}
            <p className="text-center text-[10px] text-white/40 pt-2">Pixel Pocket · v{APP_VERSION}</p>
          </div>
        </div>
      )}

      {notice && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-xl bg-slate-800 text-white text-xs border border-white/20 shadow-lg">
          {notice}
        </div>
      )}
    </div>
  );
};
