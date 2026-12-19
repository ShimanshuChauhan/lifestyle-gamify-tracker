'use client';
// The status bar on the home screen, styled as a JRPG party-status window: the Character's portrait with its Level
// (it opens the Character sheet), the mood word, Coins, and thin HP and XP gauges with their numbers. On the home
// screen it also has the MENU button.
import { useState } from 'react';
import type { Snapshot } from '@/lib/engine';
import { hpMood, moodOf } from '@/lib/format';
import { CharacterSheet } from './character-sheet';
import { PixelCoin, PixelPortrait } from './hud-sprites';

const COLOR = {
  ink: '#0b0f2e',
  frame: '#e8ecff',
  label: '#ffe066',
  portraitBg: '#30242f',
  portraitFrame: '#6d7bd1',
  badgeText: '#2a1f2d',
  coinText: '#ffe9a8',
  alert: '#ff8a96',
};

const WINDOW_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #2b3a8c 0%, #1a2462 55%, #121a4a 100%)',
  boxShadow: `0 0 0 2px ${COLOR.ink}, inset 0 0 0 2px ${COLOR.frame}, inset 0 0 0 3px ${COLOR.ink}`,
  borderRadius: 4,
};

/** A gauge fills with a light top half and a darker bottom half, like the room's shaded pixel art. */
type Shade = [light: string, dark: string];
const HP_SHADE: Record<'ok' | 'low' | 'exhausted', Shade> = {
  ok: ['#8ef08a', '#3fae4a'],
  low: ['#ffc36b', '#d9822b'],
  exhausted: ['#ff8a96', '#b23a48'],
};
const XP_SHADE: Shade = ['#9fd8ff', '#3d82d6'];

const fmt = (n: number) => n.toLocaleString('en-US');

function Gauge({ label, now, max, shade, meterLabel }: { label: string; now: number; max: number; shade: Shade; meterLabel: string }) {
  const fill = max > 0 ? Math.min(1, now / max) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 shrink-0 text-[11px] leading-none" style={{ color: COLOR.label }}>
        {label}
      </span>
      <div className="h-[7px] min-w-0 flex-1 p-px" style={{ background: COLOR.ink }} role="meter" aria-label={meterLabel} aria-valuemin={0} aria-valuemax={max} aria-valuenow={now}>
        <div className="bar-fill h-full" style={{ width: `${fill * 100}%`, background: `linear-gradient(180deg, ${shade[0]} 0 50%, ${shade[1]} 50% 100%)` }} />
      </div>
      <span className="w-[5.5rem] shrink-0 text-right text-[11px] tabular-nums leading-none text-white">
        {fmt(now)}
        <span className="text-white/55">/{fmt(max)}</span>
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
    <header className="font-pixel sticky top-0 z-20 px-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
      <div className="flex items-stretch gap-2.5 p-2 text-white" style={WINDOW_STYLE}>
        <button onClick={onCharacter} aria-label={`Level ${c.level}`} className="relative shrink-0 self-center active:translate-y-px">
          <span className="block p-0.5" style={{ background: COLOR.portraitFrame, boxShadow: `0 0 0 2px ${COLOR.ink}, inset 0 0 0 1px ${COLOR.frame}` }}>
            <span className="block" style={{ background: COLOR.portraitBg }}>
              <PixelPortrait mood={moodKey} px={3} />
            </span>
          </span>
          <span className="absolute -bottom-1.5 -right-2 px-1 text-[10px] leading-[14px]" style={{ background: COLOR.label, color: COLOR.badgeText, boxShadow: `0 0 0 2px ${COLOR.ink}` }}>
            Lv{c.level}
          </span>
        </button>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          <div className="flex items-baseline justify-between gap-2 leading-none">
            <span className="truncate text-[12px]" style={c.exhausted ? { color: COLOR.alert } : undefined}>
              {mood}
            </span>
            <span className="flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-[12px] tabular-nums" style={{ background: `${COLOR.ink}b3`, color: COLOR.coinText }} aria-label={`${c.coins} Coins`}>
              <PixelCoin px={1.5} />
              {fmt(c.coins)}
            </span>
          </div>
          <Gauge label="HP" now={c.hp} max={c.hpMax} shade={hpShade} meterLabel={`HP, ${mood}`} />
          <Gauge label="XP" now={c.progress.xpIntoLevel} max={c.progress.xpForNextLevel} shade={XP_SHADE} meterLabel="XP to next Level" />
          {c.exhausted && (
            <span className="text-[10px] leading-none" style={{ color: COLOR.alert }}>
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
            className="shrink-0 self-center px-1.5 py-1 text-[11px] leading-none tracking-widest active:translate-y-px"
            style={{ color: COLOR.label, background: `${COLOR.ink}b3`, boxShadow: `inset 0 0 0 1px ${COLOR.frame}` }}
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
