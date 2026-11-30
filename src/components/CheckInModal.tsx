import React from 'react';
import { Gift, Check } from 'lucide-react';
import { CHECKIN_REWARDS } from '../utils/checkin';

interface Props {
  isOpen: boolean;
  day: number; // 0-6: today's reward
  onClaim: () => void;
}

export const CheckInModal: React.FC<Props> = ({ isOpen, day, onClaim }) => {
  if (!isOpen) return null;
  const r = CHECKIN_REWARDS[day];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-5" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-white/10 p-5 flex flex-col items-center gap-4 shadow-2xl">
        <Gift className="w-9 h-9 text-amber-300" />
        <div className="text-center">
          <h2 className="text-xl font-black text-white">Daily Check-in</h2>
          <p className="text-xs text-white/60 mt-0.5">Come back every day. Day 7 has the best gift.</p>
        </div>
        <div className="grid grid-cols-7 gap-1 w-full">
          {CHECKIN_REWARDS.map((c, i) => {
            const done = i < day;
            const today = i === day;
            return (
              <div key={i} className={`rounded-xl py-2 min-h-[84px] flex flex-col items-center justify-start gap-1 text-[11px] font-bold leading-none whitespace-nowrap border ${today ? 'bg-amber-400/20 border-amber-300 text-amber-200' : done ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300' : 'bg-white/5 border-white/10 text-white/60'}`}>
                <span className="text-[10px] opacity-70">Day {i + 1}</span>
                {done ? (
                  <Check className="w-5 h-5 mt-2" strokeWidth={3} />
                ) : (
                  <>
                    <span className="text-base">🪙</span>
                    <span>{c.coins}</span>
                    {c.gems > 0 && <span>💎{c.gems}</span>}
                    {c.freezes > 0 && <span>🧊{c.freezes}</span>}
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="text-center text-sm font-bold text-white">
          Day {day + 1}: 🪙 {r.coins}{r.gems > 0 && ` · 💎 ${r.gems}`}{r.freezes > 0 && ` · 🧊 ${r.freezes}`}
        </div>
        <button onClick={onClaim} className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-black text-base active:scale-95 transition-transform">
          Claim
        </button>
      </div>
    </div>
  );
};
