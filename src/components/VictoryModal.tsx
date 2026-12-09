import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Capacitor } from '@capacitor/core';
import { Star, Trophy, ArrowRight, RotateCcw, Sparkles, Film } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { useAdsPaused } from '../utils/admob';
import { Achievement } from '../utils/progress';

interface VictoryModalProps {
  isOpen?: boolean;
  levelNumber: number;
  movesCount: number;
  timeSeconds: number;
  targetMoves: number;
  scoreEarned: number;
  starsEarned: number;
  coinsEarned: number;
  xpEarned: number;
  unlocked: Achievement[];
  leveledUpTo: number | null;
  onNextLevelWithAd: () => void;
  onReplay: () => void;
  onDoubleScoreWithAd: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen = true,
  levelNumber,
  movesCount,
  timeSeconds,
  targetMoves,
  scoreEarned,
  starsEarned,
  coinsEarned,
  xpEarned,
  unlocked,
  leveledUpTo,
  onNextLevelWithAd,
  onReplay,
  onDoubleScoreWithAd,
}) => {
  const adsOff = useAdsPaused();
  // Buttons stay disabled briefly so a late tap from the final move can't hit them by accident
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    setArmed(false);
    if (!isOpen) return;
    const t = setTimeout(() => setArmed(true), 800);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    // Sound + haptic already played when the level was solved (App.tsx).
    // Confetti only on the web build: a full-screen canvas is too heavy for many Android WebViews.
    if (Capacitor.isNativePlatform()) return;
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'],
      });
    } catch {
      // Confetti fallback
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-center overflow-y-auto p-4 bg-black/80 animate-in fade-in duration-200 select-none">
      {/* my-auto centres the card, and lets it scroll from the top when many rewards make it taller than the screen */}
      <div className="relative my-auto w-full max-w-sm rounded-3xl bg-slate-900 border border-emerald-500/40 p-6 shadow-2xl flex flex-col items-center text-center animate-card-pop">
        {/* Glow backdrop */}
        <div className="absolute -top-12 w-32 h-32 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.35) 0%, rgba(16,185,129,0) 70%)' }} />

        {/* Level Complete Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 text-xs font-black uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Level {levelNumber} Cleared!</span>
        </div>
        {levelNumber === 50 && (
          <p className="text-[11px] font-bold text-amber-300 mb-1">🏆 Campaign complete! Endless levels are next.</p>
        )}

        {/* 3-Star Rating Display */}
        <div className="flex items-center justify-center gap-2 my-2">
          {[1, 2, 3].map((starIndex) => {
            const isEarned = starIndex <= starsEarned;
            return (
              <div
                key={starIndex}
                className={`transform ${isEarned ? 'scale-110 text-amber-400' : 'text-slate-700 scale-95'}`}
                style={isEarned ? { animation: `star-pop 520ms ${300 + starIndex * 220}ms cubic-bezier(.3,1.4,.5,1) both` } : undefined}
              >
                <Star
                  className={`w-9 h-9 ${isEarned ? 'fill-amber-400' : 'fill-slate-800'}`}
                />
              </div>
            );
          })}
        </div>

        {/* Score Breakdown Cards */}
        <div className="w-full grid grid-cols-3 gap-2 my-4">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5 flex flex-col items-center">
            <span className="text-[10px] text-slate-400 font-medium">Moves</span>
            <span className="text-sm font-extrabold text-white font-mono mt-0.5">
              {movesCount}
            </span>
            <span className="text-[9px] text-emerald-400">Target ≤{targetMoves}</span>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5 flex flex-col items-center">
            <span className="text-[10px] text-slate-400 font-medium">Time</span>
            <span className="text-sm font-extrabold text-white font-mono mt-0.5">
              {timeSeconds}s
            </span>
            <span className="text-[9px] text-blue-400">Fast solve!</span>
          </div>

          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-2.5 flex flex-col items-center">
            <span className="text-[10px] text-amber-400 font-medium">Points</span>
            <span className="text-sm font-black text-amber-300 font-mono mt-0.5">
              +{scoreEarned}
            </span>
            <span className="text-[9px] text-amber-300/80">Added</span>
          </div>
        </div>


        {/* Rewards earned */}
        <div className="w-full mb-3 flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2 text-xs font-black">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">+{coinsEarned} 🪙</span>
            <span className="px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-300">+{xpEarned} XP</span>
          </div>
          {leveledUpTo !== null && (
            <div className="text-xs font-black text-amber-300">🎉 XP Level {leveledUpTo} reached!</div>
          )}
          {unlocked.map((a) => (
            <div key={a.id} className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-left">
              <span className="text-lg">{a.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-black text-emerald-300">Achievement: {a.title}</div>
                <div className="text-[10px] text-slate-400">
                  +{a.reward.coins} 🪙{a.reward.gems > 0 ? ` +${a.reward.gems} 💎` : ''} +{a.reward.xp} XP
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Engagement Action Buttons */}
        <div className="w-full flex flex-col gap-2.5">
          {/* Double Score with Ad (hidden while ads are paused) */}
          {!adsOff && (
          <button
            disabled={!armed}
            onClick={() => {
              soundManager.playClick();
              onDoubleScoreWithAd();
            }}
            className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center justify-between shadow-lg shadow-amber-900/30 active:scale-98 transition-all"
          >
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-slate-950" />
              <span>2X Score + Coins (+{scoreEarned * 2})</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] bg-slate-950/20 px-2 py-0.5 rounded-full font-bold">
              <Film className="w-3 h-3" />
              <span>Ad</span>
            </div>
          </button>
          )}

          {/* Primary: Continue to Next Level (Triggers Interstitial Ad as requested!) */}
          <button
            disabled={!armed}
            onClick={() => {
              soundManager.playClick();
              onNextLevelWithAd();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 active:scale-98 transition-all"
          >
            <span>{levelNumber >= 50 ? `Endless Level ${levelNumber + 1}` : 'Next Level'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Replay Level */}
          <button
            disabled={!armed}
            onClick={() => {
              soundManager.playClick();
              onReplay();
            }}
            className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-98 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
};
