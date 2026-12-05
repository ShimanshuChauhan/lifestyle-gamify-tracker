// PROTOTYPE - throwaway. Round 2 shared bits: emoji, and a calm Character sheet each scene opens.
'use client';
import { X } from 'lucide-react';
import { CONFIG, STATS, type Game } from './game';
import { hpMood } from './fx';
import { Portrait, STAT_STYLE, StatIcon, pct } from './ui';

export const EMOJI: Record<string, string> = { gym: '🏋️', steps: '👟', read: '📖', sleep: '🌙', meditate: '🧘', junk: '🥦' };

type Theme = { panel: string; text: string; sub: string; track: string; chip: string };
export const THEMES: Record<'night' | 'garden' | 'room', Theme> = {
  night: { panel: 'bg-[#221a3d]', text: 'text-amber-50', sub: 'text-amber-100/60', track: 'bg-white/10', chip: 'bg-white/5' },
  garden: { panel: 'bg-[#f4f8ec]', text: 'text-emerald-950', sub: 'text-emerald-900/60', track: 'bg-emerald-900/10', chip: 'bg-white' },
  room: { panel: 'bg-[#fbf3e4]', text: 'text-stone-800', sub: 'text-stone-500', track: 'bg-stone-800/10', chip: 'bg-white/70' },
};

export function CozySheet({ game, theme, onClose }: { game: Game; theme: keyof typeof THEMES; onClose: () => void }) {
  const { d } = game;
  const t = THEMES[theme];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        className={`anim-sheet relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] px-6 pb-40 pt-3 ${t.panel} ${t.text}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-current opacity-20" />
        <button onClick={onClose} className={`absolute right-5 top-5 rounded-full p-1.5 ${t.chip}`} aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <div className="mt-5 flex items-center gap-4">
          <Portrait size={84} exhausted={d.exhausted} />
          <div>
            <div className="font-cozy text-3xl font-semibold">Level {d.level.level}</div>
            <div className={`text-sm ${t.sub}`}>{hpMood(d.hp, d.exhausted)}</div>
            <div className={`mt-1 text-sm ${t.sub}`}>🪙 {d.coins} Coins</div>
          </div>
        </div>
        <div className={`mt-4 h-2 w-full overflow-hidden rounded-full ${t.track}`}>
          <div className="bar-fill h-full rounded-full bg-amber-400" style={{ width: `${d.level.pct * 100}%` }} />
        </div>
        <div className={`mt-1 text-xs ${t.sub}`}>{d.level.need - d.level.into} XP to Level {d.level.level + 1}</div>

        {d.exhausted && (
          <p className="mt-4 rounded-2xl bg-rose-500/15 px-4 py-3 text-sm">
            You're Exhausted. Coins are halved until you're back to {CONFIG.hp.exhaustedRecoverAt} HP. Every Habit you do heals {CONFIG.hp.completionHeal}. Your Level is safe.
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          {STATS.map((stat) => {
            const lv = d.statLevels[stat];
            return (
              <div key={stat} className={`rounded-2xl p-4 ${t.chip}`}>
                <div className="flex items-center gap-2">
                  <span style={{ color: STAT_STYLE[stat].hex }}>
                    <StatIcon stat={stat} className="h-5 w-5" />
                  </span>
                  <span className="font-semibold">{stat}</span>
                </div>
                <div className="font-cozy mt-2 text-2xl">Lv {lv.level}</div>
                <div className={`mt-2 h-1.5 overflow-hidden rounded-full ${t.track}`}>
                  <div className="bar-fill h-full rounded-full" style={{ width: `${lv.pct * 100}%`, background: STAT_STYLE[stat].hex }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className={`mt-4 text-center text-xs ${t.sub}`}>
          {d.hp}/100 HP · {d.totalXp.toLocaleString()} XP all time · Consistency {pct(d.consistency)}
        </div>
      </div>
    </div>
  );
}
