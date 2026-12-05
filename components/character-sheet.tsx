'use client';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { DEFAULT_RULES, STATS, type Snapshot } from '@/lib/engine';
import { hpMood, percent } from '@/lib/format';
import { Bar, Portrait, STAT_STYLE, StatIcon } from './ui';

/** The Character sheet: Level, mood, HP, Coins and the four Stats, as a slide-up sheet. */
export function CharacterSheet({ snapshot, onClose }: { snapshot: Snapshot; onClose: () => void }) {
  const c = snapshot.character;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Character"
        className="anim-sheet relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-[var(--paper)] px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-current opacity-20" />
        <button onClick={onClose} className="absolute right-5 top-5 rounded-full bg-white p-1.5" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <div className="mt-5 flex items-center gap-4">
          <Portrait size={84} exhausted={c.exhausted} />
          <div>
            <div className="font-cozy text-3xl font-semibold" data-testid="character-level">
              Level {c.level}
            </div>
            <div className="text-sm text-emerald-900/60">{hpMood(c.hp, c.exhausted)}</div>
            <div className="mt-1 text-sm text-emerald-900/60">🪙 {c.coins} Coins</div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-emerald-900/70">
              <span>XP</span>
              <span data-testid="character-xp">{c.totalXp.toLocaleString()} XP</span>
            </div>
            <Bar value={c.progress.xpIntoLevel / c.progress.xpForNextLevel} color="#f59e0b" />
            <div className="mt-1 text-xs text-emerald-900/60">
              {c.progress.xpForNextLevel - c.progress.xpIntoLevel} XP to Level {c.level + 1}
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-emerald-900/70">
              <span>HP</span>
              <span>
                {c.hp}/{c.hpMax}
              </span>
            </div>
            <Bar value={c.hp / c.hpMax} color={c.exhausted ? '#94a3b8' : '#f43f5e'} />
          </div>
        </div>

        {c.exhausted && (
          <p className="mt-4 rounded-2xl bg-rose-500/15 px-4 py-3 text-sm">
            You’re Exhausted. Coins are halved until you’re back to {DEFAULT_RULES.exhaustedRecoveryHp} HP —{' '}
            <strong>{c.hpToRecover} HP to go</strong>. Every Habit you do heals {DEFAULT_RULES.healPerCompletion}. Your Level is safe.
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          {STATS.map((stat) => {
            const s = c.stats[stat];
            return (
              <div key={stat} className="rounded-2xl bg-white p-4">
                <div className="flex items-center gap-2">
                  <StatIcon stat={stat} className="h-5 w-5" />
                  <span className="font-semibold">{stat}</span>
                </div>
                <div className="font-cozy mt-2 text-2xl">Lv {s.level}</div>
                <Bar value={s.xpIntoLevel / s.xpForNextLevel} color={STAT_STYLE[stat].hex} className="mt-2 h-1.5" />
                <div className="mt-1 text-[11px] text-emerald-900/50">{s.xp} XP</div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 text-center text-xs text-emerald-900/60">Consistency {percent(snapshot.consistency)} over {DEFAULT_RULES.consistencyWindowDays} Days</div>
      </div>
    </div>
  );
}
