'use client';
// PROTOTYPE - throwaway
// Plan: variant B, a full-width pixel RPG panel: chunky stepped border, segmented XP blocks, pixel hearts, room palette.
import { exhaustedNote, fmt, heartFills, hpMeter, moodWord, PixelCoin, PixelHeart, pixelFrame, ROOMPAL as R, xpFraction, xpMeter, type HudProps } from './shared';

const P = 3; // one art pixel, in CSS px
const BLOCKS = 16;

export function HudPixelFrame({ snapshot, onCharacter }: HudProps) {
  const c = snapshot.character;
  const lit = Math.floor(xpFraction(c) * BLOCKS);
  return (
    <header className="font-pixel sticky top-0 z-20 px-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]" style={{ background: R.bg }}>
      <div className="flex flex-col gap-1.5 px-2.5 py-2" style={{ background: R.plum, margin: P, ...pixelFrame(P, R.outline, R.plumLight, R.plumDark) }}>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onCharacter}
            aria-label={`Level ${c.level}`}
            className="flex shrink-0 flex-col items-center px-1.5 py-1 leading-none text-[#3d2616] active:translate-y-px"
            style={{ background: R.gold, margin: P, ...pixelFrame(P, R.outline, '#fff4b8', R.goldDark) }}
          >
            <span className="text-[9px] tracking-widest">LV</span>
            <span className="text-xl font-bold">{c.level}</span>
          </button>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-baseline justify-between text-[10px] leading-none tracking-wider text-[#e9d9c7]">
              <span>XP</span>
              <span className="tabular-nums text-[#bfa9b9]">
                {fmt(c.progress.xpIntoLevel)}/{fmt(c.progress.xpForNextLevel)}
              </span>
            </div>
            <div className="flex gap-px p-px" style={{ background: R.outline }} {...xpMeter(c)}>
              {Array.from({ length: BLOCKS }).map((_, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="h-2.5 flex-1"
                  style={{
                    background: i < lit ? R.green : '#4a3446',
                    boxShadow: i < lit ? `inset 0 2px 0 0 #b6eaa0, inset 0 -2px 0 0 ${R.greenDark}` : 'inset 0 2px 0 0 #3a2938',
                  }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex items-center gap-1" {...hpMeter(c)}>
              {heartFills(c).map((f, i) => (
                <PixelHeart key={i} fill={f} px={2} />
              ))}
              <span className={`ml-1 truncate text-[11px] leading-none ${c.exhausted ? 'text-[#ff8a96]' : 'text-[#e9d9c7]'}`}>{moodWord(c)}</span>
            </div>
          </div>

          <span
            className="flex shrink-0 items-center gap-1.5 self-start px-2 py-1.5 text-sm leading-none text-[#ffe9a8]"
            style={{ background: R.plumDark, margin: P, ...pixelFrame(P, R.outline, '#1a1219', R.plumLight) }}
            aria-label={`${c.coins} Coins`}
          >
            <PixelCoin px={2} />
            <span className="tabular-nums">{fmt(c.coins)}</span>
          </span>
        </div>
        {c.exhausted && (
          <div className="px-2 py-1 text-center text-[10px] uppercase leading-tight tracking-wider text-white" style={{ background: R.redDark, boxShadow: `0 0 0 ${P - 1}px ${R.outline}` }}>
            {exhaustedNote(c)}
          </div>
        )}
      </div>
    </header>
  );
}
