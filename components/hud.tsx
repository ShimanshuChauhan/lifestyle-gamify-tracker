'use client';
// The status bar on the home screen, in the dark panel style (components/panel.tsx): the Character's portrait with its
// Level (it opens the Character sheet), the mood word, Coins, and thin HP and XP gauges with their numbers. On the
// home screen it also has the MENU button.
import { useState } from 'react';
import type { Snapshot } from '@/lib/engine';
import { hpMood, moodOf } from '@/lib/format';
import { CharacterSheet } from './character-sheet';
import { PixelCoin, PixelPortrait } from './hud-sprites';
import { UI } from './panel';

const ALERT = '#ff8a96';

/** A gauge fills with a light top half and a darker bottom half, like the room's shaded pixel art. */
type Shade = [light: string, dark: string];
const HP_SHADE: Record<'ok' | 'low' | 'exhausted', Shade> = {
  ok: ['#8ef08a', '#3fae4a'],
  low: ['#ffc36b', '#d9822b'],
  exhausted: ['#ff8a96', '#b23a48'],
};
const XP_SHADE: Shade = ['#ffb066', UI.orange];

const fmt = (n: number) => n.toLocaleString('en-US');

function Gauge({ label, now, max, shade, meterLabel }: { label: string; now: number; max: number; shade: Shade; meterLabel: string }) {
  const fill = max > 0 ? Math.min(1, now / max) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 shrink-0 text-[11px] leading-none" style={{ color: UI.orange }}>
        {label}
      </span>
      <div className="h-[7px] min-w-0 flex-1" style={{ background: UI.track }} role="meter" aria-label={meterLabel} aria-valuemin={0} aria-valuemax={max} aria-valuenow={now}>
        <div className="bar-fill h-full" style={{ width: `${fill * 100}%`, background: `linear-gradient(180deg, ${shade[0]} 0 50%, ${shade[1]} 50% 100%)` }} />
      </div>
      <span className="w-[5.5rem] shrink-0 text-right text-[11px] tabular-nums leading-none" style={{ color: UI.cream }}>
        {fmt(now)}
        <span style={{ color: UI.muted }}>/{fmt(max)}</span>
      </span>
    </div>
  );
}

export function Hud({ snapshot, onCharacter, onMenu, menuOpen }: { snapshot: Snapshot; onCharacter: () => void; onMenu?: () => void; menuOpen?: boolean }) {
  const c = snapshot.character;
  const mood = hpMood(c.hp, c.exhausted);
  const moodKey = moodOf(c.hp, c.exhausted);
  const hpShade = moodKey === 'exhausted' ? HP_SHADE.exhausted : moodKey === 'low' ? HP_SHADE.low : HP_SHADE.ok;
  return (
    <header className="font-pixel sticky top-0 z-20 px-2.5 pb-2.5 pt-[calc(0.625rem+env(safe-area-inset-top))]" style={{ background: UI.navyDeep }}>
      <div className="ui-panel flex items-stretch gap-2.5 p-2" style={{ color: UI.cream }}>
        <button onClick={onCharacter} aria-label={`Level ${c.level}`} className="relative shrink-0 self-center active:translate-y-px">
          <span className="block p-0.5" style={{ background: '#22305e', boxShadow: `0 0 0 1px ${UI.cream}` }}>
            <PixelPortrait mood={moodKey} px={3} />
          </span>
          <span className="absolute -bottom-1.5 -right-2 px-1 text-[10px] leading-[14px]" style={{ background: UI.orange, color: UI.navyDeep, boxShadow: `0 0 0 2px ${UI.navyDeep}` }}>
            Lv{c.level}
          </span>
        </button>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          <div className="flex items-baseline justify-between gap-2 leading-none">
            <span className="truncate text-[12px]" style={{ color: c.exhausted ? ALERT : UI.orange }}>
              {mood}
            </span>
            <span className="flex shrink-0 items-center gap-1 text-[12px] tabular-nums" style={{ color: UI.cream }} aria-label={`${c.coins} Coins`}>
              <PixelCoin px={1.5} />
              {fmt(c.coins)}
            </span>
          </div>
          <Gauge label="HP" now={c.hp} max={c.hpMax} shade={hpShade} meterLabel={`HP, ${mood}`} />
          <Gauge label="XP" now={c.progress.xpIntoLevel} max={c.progress.xpForNextLevel} shade={XP_SHADE} meterLabel="XP to next Level" />
          {c.exhausted && (
            <span className="text-[10px] leading-none" style={{ color: ALERT }}>
              Coins halved · {c.hpToRecover} HP to recover
            </span>
          )}
        </div>

        {onMenu && (
          <button
            onClick={onMenu}
            aria-haspopup="dialog"
            aria-expanded={!!menuOpen}
            aria-label="Menu"
            className="shrink-0 self-center px-2 py-1.5 text-[12px] leading-none tracking-widest active:translate-y-px"
            style={{ color: UI.cream, boxShadow: `inset 0 0 0 1px ${UI.cream}` }}
          >
            MENU
          </button>
        )}
      </div>
    </header>
  );
}

/** The status bar on its own page: the portrait opens the Character sheet, as on the home screen. */
export function StatusBar({ snapshot }: { snapshot: Snapshot }) {
  const [sheet, setSheet] = useState(false);
  return (
    <>
      <Hud snapshot={snapshot} onCharacter={() => setSheet(true)} />
      {sheet && <CharacterSheet snapshot={snapshot} onClose={() => setSheet(false)} />}
    </>
  );
}
