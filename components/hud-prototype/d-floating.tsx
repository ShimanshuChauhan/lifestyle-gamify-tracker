'use client';
// PROTOTYPE - throwaway
// Plan: variant D, no bar at all: a hairline XP strip on the top edge, a Level orb top-left with hearts and the mood
// word tucked under it, and a coin chip top-right, all floating over the room so the room gets the full height.
import { exhaustedNote, fmt, heartFills, hpMeter, moodWord, PixelCoin, PixelHeart, ROOMPAL as R, xpFraction, xpMeter, type HudProps } from './shared';

// A small octagon: the stepped-corner orb, cut with clip-path so it stays crisp at any size.
const OCT = 'polygon(25% 0, 75% 0, 100% 25%, 100% 75%, 75% 100%, 25% 100%, 0 75%, 0 25%)';

export function HudFloating({ snapshot, onCharacter }: HudProps) {
  const c = snapshot.character;
  const frac = xpFraction(c);
  return (
    // Zero height: it takes no room from the stage; everything is positioned over the top of the room.
    <header className="font-pixel relative z-20 h-0">
      <div className="absolute inset-x-0 top-[env(safe-area-inset-top)] h-[5px] bg-black/45" {...xpMeter(c)}>
        <div className="bar-fill h-full" style={{ width: `${frac * 100}%`, background: `linear-gradient(180deg, #b6eaa0 0 40%, ${R.green} 40% 100%)` }} />
      </div>

      <div className="absolute left-2.5 top-[calc(0.75rem+env(safe-area-inset-top))] flex flex-col items-start gap-1">
        <div className="flex items-center gap-1.5">
          <button onClick={onCharacter} aria-label={`Level ${c.level}`} className="grid h-11 w-11 place-items-center active:scale-95" style={{ clipPath: OCT, background: R.outline }}>
            <span
              className="grid h-[38px] w-[38px] place-items-center leading-none text-[#3d2616]"
              style={{ clipPath: OCT, background: `linear-gradient(180deg, #fff4b8 0 18%, ${R.gold} 18% 70%, ${R.goldDark} 70% 100%)` }}
            >
              <span className="flex flex-col items-center">
                <span className="text-[8px] tracking-widest">LV</span>
                <span className="text-base font-bold">{c.level}</span>
              </span>
            </span>
          </button>
          <span className="rounded-sm bg-black/45 px-1.5 py-0.5 text-[10px] tabular-nums leading-none text-white/85">
            {fmt(c.progress.xpIntoLevel)}/{fmt(c.progress.xpForNextLevel)} XP
          </span>
        </div>
        <div className="flex max-w-[15rem] flex-col gap-0.5 rounded-sm bg-black/45 px-1.5 py-1" {...hpMeter(c)}>
          <div className="flex items-center gap-[3px]">
            {heartFills(c).map((f, i) => (
              <PixelHeart key={i} fill={f} px={1.5} empty="#5a4356" />
            ))}
            <span className={`ml-1 text-[11px] leading-none ${c.exhausted ? 'text-[#ff8a96]' : 'text-white/90'}`}>{moodWord(c)}</span>
          </div>
          {c.exhausted && <span className="text-[10px] leading-tight text-[#ff8a96]">{exhaustedNote(c)}</span>}
        </div>
      </div>

      <span
        className="absolute right-2.5 top-[calc(0.75rem+env(safe-area-inset-top))] flex items-center gap-1.5 rounded-sm bg-black/45 px-2 py-1 text-sm tabular-nums leading-none text-[#ffe9a8]"
        aria-label={`${c.coins} Coins`}
      >
        <PixelCoin px={2} />
        {fmt(c.coins)}
      </span>
    </header>
  );
}
