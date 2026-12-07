'use client';
// PROTOTYPE - throwaway
// Plan: variant C, a classic JRPG party-status window: the Character's pixel portrait (the Level badge sits on it and
// it opens the Character sheet), thin labelled HP and XP gauges with numbers, and a coin-purse chip.
import { exhaustedNote, fmt, hpMeter, moodWord, PixelCoin, PixelPortrait, xpFraction, xpMeter, type HudProps } from './shared';

const WINDOW: React.CSSProperties = {
  background: 'linear-gradient(180deg, #2b3a8c 0%, #1a2462 55%, #121a4a 100%)',
  boxShadow: '0 0 0 2px #0b0f2e, inset 0 0 0 2px #e8ecff, inset 0 0 0 3px #0b0f2e',
  borderRadius: 4,
};

function Gauge({ label, now, max, fill, colors, meter }: { label: string; now: number; max: number; fill: number; colors: [string, string]; meter: object }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-5 shrink-0 text-[11px] leading-none text-[#ffe066]">{label}</span>
      <div className="h-[7px] min-w-0 flex-1 bg-[#0b0f2e] p-px" {...meter}>
        <div className="bar-fill h-full" style={{ width: `${fill * 100}%`, background: `linear-gradient(180deg, ${colors[0]} 0 50%, ${colors[1]} 50% 100%)` }} />
      </div>
      <span className="w-[5.5rem] shrink-0 text-right text-[11px] tabular-nums leading-none text-white">
        {fmt(now)}
        <span className="text-white/55">/{fmt(max)}</span>
      </span>
    </div>
  );
}

export function HudPortraitCard({ snapshot, onCharacter }: HudProps) {
  const c = snapshot.character;
  const hpColors: [string, string] = c.exhausted ? ['#ff8a96', '#b23a48'] : c.hp < 40 ? ['#ffc36b', '#d9822b'] : ['#8ef08a', '#3fae4a'];
  return (
    <header className="font-pixel sticky top-0 z-20 px-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
      <div className="flex items-stretch gap-2.5 p-2 text-white" style={WINDOW}>
        <button onClick={onCharacter} aria-label={`Level ${c.level}`} className="relative shrink-0 self-center active:translate-y-px">
          <span className="block bg-[#6d7bd1] p-0.5 shadow-[0_0_0_2px_#0b0f2e,inset_0_0_0_1px_#e8ecff]">
            <span className="block bg-[#30242f]">
              <PixelPortrait c={c} px={3} />
            </span>
          </span>
          <span className="absolute -bottom-1.5 -right-2 bg-[#ffe066] px-1 text-[10px] leading-[14px] text-[#2a1f2d] shadow-[0_0_0_2px_#0b0f2e]">Lv{c.level}</span>
        </button>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          <div className="flex items-baseline justify-between gap-2 leading-none">
            <span className={`truncate text-[12px] ${c.exhausted ? 'text-[#ff8a96]' : 'text-white'}`}>{moodWord(c)}</span>
            <span className="flex shrink-0 items-center gap-1 rounded-sm bg-[#0b0f2e]/70 px-1.5 py-0.5 text-[12px] tabular-nums text-[#ffe9a8]" aria-label={`${c.coins} Coins`}>
              <PixelCoin px={1.5} />
              {fmt(c.coins)}
            </span>
          </div>
          <Gauge label="HP" now={c.hp} max={c.hpMax} fill={c.hp / c.hpMax} colors={hpColors} meter={hpMeter(c)} />
          <Gauge label="XP" now={c.progress.xpIntoLevel} max={c.progress.xpForNextLevel} fill={xpFraction(c)} colors={['#9fd8ff', '#3d82d6']} meter={xpMeter(c)} />
          {c.exhausted && <span className="text-[10px] leading-none text-[#ff8a96]">{exhaustedNote(c)}</span>}
        </div>
      </div>
    </header>
  );
}
