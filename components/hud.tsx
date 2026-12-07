'use client';
// The status bar on the home screen: Level, XP to the next Level, HP as hearts with the mood word, and Coins.
import { Coins, Heart } from 'lucide-react';
import { useState } from 'react';
import type { Snapshot } from '@/lib/engine';
import { hpMood } from '@/lib/format';
import { CharacterSheet } from './character-sheet';

export function Hud({ snapshot, onCharacter }: { snapshot: Snapshot; onCharacter: () => void }) {
  const c = snapshot.character;
  const hearts = 5;
  const filled = (c.hp / c.hpMax) * hearts;
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-[#14532d]/90 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] text-white backdrop-blur">
      <button
        onClick={onCharacter}
        aria-label={`Level ${c.level}`}
        className="font-game grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 text-lg shadow-[0_3px_0_#9a3412] [text-shadow:0_2px_0_#9a3412]"
      >
        {c.level}
      </button>
      <div className="min-w-0 flex-1">
        <div
          className="h-3.5 overflow-hidden rounded-full bg-black/30 ring-2 ring-black/20"
          role="meter"
          aria-label="XP to next Level"
          aria-valuemin={0}
          aria-valuemax={c.progress.xpForNextLevel}
          aria-valuenow={c.progress.xpIntoLevel}
        >
          <div className="bar-fill h-full rounded-full bg-gradient-to-b from-lime-300 to-green-500" style={{ width: `${(c.progress.xpIntoLevel / c.progress.xpForNextLevel) * 100}%` }} />
        </div>
        <div className="mt-1 flex items-center gap-0.5" role="meter" aria-label={`HP, ${hpMood(c.hp, c.exhausted)}`} aria-valuemin={0} aria-valuemax={c.hpMax} aria-valuenow={c.hp}>
          {Array.from({ length: hearts }).map((_, i) => (
            <span key={i} className="relative h-4 w-4" aria-hidden>
              <Heart className="absolute h-4 w-4 fill-black/30 text-black/30" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, filled - i)) * 100}%` }}>
                <Heart className="h-4 w-4 fill-rose-500 text-rose-600" />
              </span>
            </span>
          ))}
          <span className="ml-1 truncate text-[11px] font-bold text-white/80">
            {hpMood(c.hp, c.exhausted)}
            {c.exhausted ? ` · Coins halved · ${c.hpToRecover} HP to recover` : ''}
          </span>
        </div>
      </div>
      <span className="font-game flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-sm" aria-label={`${c.coins} Coins`}>
        <Coins className="h-4 w-4 text-yellow-300" aria-hidden /> {c.coins}
      </span>
    </header>
  );
}

/** The status bar on its own page: the Level badge opens the Character sheet, as on the home screen. */
export function StatusBar({ snapshot }: { snapshot: Snapshot }) {
  const [sheet, setSheet] = useState(false);
  return (
    <>
      <Hud snapshot={snapshot} onCharacter={() => setSheet(true)} />
      {sheet && <CharacterSheet snapshot={snapshot} onClose={() => setSheet(false)} />}
    </>
  );
}
