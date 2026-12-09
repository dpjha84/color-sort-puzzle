import React from 'react';
import { Gift, Check } from 'lucide-react';
import { CHECKIN_REWARDS } from '../utils/checkin';

interface Props {
  /** Index (0-6) of today's unclaimed gift, or null once today's is claimed. */
  pending: number | null;
  /** Days already claimed in the current 7-day run. */
  claimed: number;
  onClaim: () => void;
}

// Home-screen card for the 7-day check-in calendar: the player claims when they want to, instead of a popup at launch.
export const CheckInCard: React.FC<Props> = ({ pending, claimed, onClaim }) => {
  const ready = pending !== null;
  const doneCount = ready ? pending : claimed;
  const nextDay = ready ? pending : claimed % 7; // tomorrow's gift (a finished run restarts at day 1)
  const r = CHECKIN_REWARDS[nextDay];

  return (
    <div className={`w-full rounded-2xl border px-3.5 py-3 flex flex-col gap-2.5 ${ready ? 'border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10' : 'border-white/10 bg-white/5'}`}>
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-400/15 flex items-center justify-center">
          {ready ? <Gift className="w-5 h-5 text-emerald-300" /> : <Check className="w-5 h-5 text-emerald-400" strokeWidth={3} />}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-base font-extrabold text-white leading-tight">Daily gift</span>
          <span className="text-xs text-white/65 truncate">
            {ready ? (
              <>Day {nextDay + 1}: 🪙 {r.coins}{r.gems > 0 && ` · 💎 ${r.gems}`}{r.freezes > 0 && ` · 🧊 ${r.freezes}`}</>
            ) : (
              'Claimed · next gift tomorrow'
            )}
          </span>
        </div>
        {ready && (
          <button
            onClick={onClaim}
            className="ml-auto shrink-0 rounded-xl bg-emerald-400 text-slate-950 font-extrabold text-sm px-5 py-2 active:scale-95 transition-transform animate-pulse"
          >
            Claim
          </button>
        )}
      </div>

      {/* 7-day strip: claimed days get a tick, today's (or tomorrow's) gift is highlighted */}
      <div className="grid grid-cols-7 gap-1" aria-label={`${doneCount} of 7 check-in days claimed`}>
        {CHECKIN_REWARDS.map((c, i) => {
          const done = i < doneCount;
          return (
            <div
              key={i}
              className={`rounded-lg py-1 flex flex-col items-center gap-0.5 text-[10px] font-bold leading-none border ${
                done
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                  : ready && i === nextDay
                    ? 'bg-emerald-400/20 border-emerald-300 text-emerald-100'
                    : 'bg-white/5 border-white/10 text-white/50'
              }`}
            >
              <span className="opacity-70">D{i + 1}</span>
              {done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : <span>{c.gems > 0 ? `💎${c.gems}` : `${c.coins}`}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
