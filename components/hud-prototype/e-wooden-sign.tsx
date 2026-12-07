'use client';
// PROTOTYPE - throwaway
// Plan: variant E, part of the room's world: a ceiling beam with three things hanging from it on ropes, a round
// Level medallion, a wooden sign carved with the XP groove and painted hearts, and a coin pouch.
import { exhaustedNote, fmt, heartFills, hpMeter, moodWord, PixelCoin, PixelHeart, pixelFrame, ROOMPAL as R, xpFraction, xpMeter, type HudProps } from './shared';

const P = 3;
const ROPE = 'repeating-linear-gradient(180deg, #d9b37a 0 3px, #8a6a3c 3px 6px)';
const GRAIN = `repeating-linear-gradient(180deg, ${R.wood} 0 9px, #c48a57 9px 10px, ${R.wood} 10px 17px, #d9a06c 17px 18px)`;

function Ropes({ h = 10, spread = '30%' }: { h?: number; spread?: string }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-between" style={{ transform: `translateY(-${h}px)`, paddingInline: spread }}>
      {/* a little longer than the gap, tucked behind what it holds, so the rope meets it */}
      <span className="w-[3px]" style={{ height: h + 8, background: ROPE }} />
      <span className="w-[3px]" style={{ height: h + 8, background: ROPE }} />
    </span>
  );
}

const Nail = ({ className }: { className: string }) => <span aria-hidden className={`absolute h-[3px] w-[3px] bg-[#5c3d28] ${className}`} />;

export function HudWoodenSign({ snapshot, onCharacter }: HudProps) {
  const c = snapshot.character;
  return (
    <header className="font-pixel sticky top-0 z-20 pt-[env(safe-area-inset-top)]" style={{ background: R.bg }}>
      {/* the ceiling beam */}
      <div aria-hidden className="h-[9px]" style={{ background: `linear-gradient(180deg, ${R.woodDark} 0 3px, ${R.woodDeep} 3px 6px, ${R.outline} 6px 9px)` }} />
      <div className="flex items-start gap-2 px-2.5 pb-2 pt-3">
        <button onClick={onCharacter} aria-label={`Level ${c.level}`} className="relative mt-1 shrink-0 origin-top active:rotate-3">
          <Ropes h={16} spread="40%" />
          <span
            className="grid h-12 w-12 place-items-center rounded-full leading-none text-[#3d2616]"
            style={{ background: `radial-gradient(circle at 35% 30%, #fff4b8 0 12%, ${R.gold} 13% 55%, ${R.goldDark} 56% 100%)`, boxShadow: `0 0 0 3px ${R.outline}, inset 0 0 0 3px ${R.goldDark}` }}
          >
            <span className="flex flex-col items-center">
              <span className="text-[8px] tracking-widest">LV</span>
              <span className="text-base font-bold">{c.level}</span>
            </span>
          </span>
        </button>

        <div className="relative min-w-0 flex-1">
          <Ropes h={12} spread="18%" />
          <div className="relative px-3 pb-2 pt-2 text-[#3d2616]" style={{ background: GRAIN, margin: P, ...pixelFrame(P, R.outline, '#e8b483', R.woodDark) }}>
            <Nail className="left-1.5 top-1.5" />
            <Nail className="right-1.5 top-1.5" />
            <div className="mb-1 flex items-baseline justify-between text-[10px] leading-none">
              <span className="tracking-wider">LEVEL {c.level} → {c.level + 1}</span>
              <span className="tabular-nums">
                {fmt(c.progress.xpIntoLevel)}/{fmt(c.progress.xpForNextLevel)} XP
              </span>
            </div>
            {/* a groove carved into the sign, filled like a bottle */}
            <div className="h-2.5" style={{ background: R.woodDeep, boxShadow: `inset 0 2px 0 0 ${R.outline}, 0 1px 0 0 #e8b483` }} {...xpMeter(c)}>
              <div className="bar-fill h-full" style={{ width: `${xpFraction(c) * 100}%`, background: `linear-gradient(180deg, #b6eaa0 0 35%, ${R.green} 35% 75%, ${R.greenDark} 75% 100%)` }} />
            </div>
            <div className="mt-1.5 flex items-center gap-1" {...hpMeter(c)}>
              {heartFills(c).map((f, i) => (
                <PixelHeart key={i} fill={f} px={2} empty="#8a5a33" />
              ))}
              <span className={`ml-1 truncate text-[11px] leading-none ${c.exhausted ? 'text-[#9a1f2f]' : ''}`}>{moodWord(c)}</span>
            </div>
            {c.exhausted && <div className="mt-1 text-[10px] leading-tight text-[#9a1f2f]">{exhaustedNote(c)}</div>}
          </div>
        </div>

        <span className="relative mt-1 flex shrink-0 flex-col items-center" aria-label={`${c.coins} Coins`}>
          <Ropes h={16} spread="45%" />
          {/* the pouch: a drawstring neck and a round sack */}
          <span aria-hidden className="h-[5px] w-5" style={{ background: R.woodDark, boxShadow: `0 0 0 2px ${R.outline}` }} />
          <span
            className="-mt-px flex min-w-12 flex-col items-center gap-0.5 rounded-b-[14px] rounded-t-md px-1.5 pb-1.5 pt-1 text-xs tabular-nums leading-none text-[#fff4d6]"
            style={{ background: `linear-gradient(180deg, #9a6a8a 0 30%, #7a4f6c 30% 100%)`, boxShadow: `0 0 0 3px ${R.outline}` }}
          >
            <PixelCoin px={2} />
            {fmt(c.coins)}
          </span>
        </span>
      </div>
    </header>
  );
}
