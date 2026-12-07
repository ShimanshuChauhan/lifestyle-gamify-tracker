// PROTOTYPE - throwaway
// Plan: four structurally different status bars (HUDs) over the pixel-art room, picked with ?hud= and judged against
// sample Character states picked with ?hudState=. This file holds what the variants share: props, sample states and
// tiny pixel sprites drawn as crisp SVG grids in the room's palette.
import type { Character, Snapshot } from '@/lib/engine';
import { hpMood } from '@/lib/format';

export type HudProps = { snapshot: Snapshot; onCharacter: () => void };

/** Colours lifted from the room (components/room/iso.ts, pixels.ts, iso-char.ts). */
export const ROOMPAL = {
  bg: '#30242f',
  outline: '#2a1f2d',
  plum: '#3d2d3b',
  plumLight: '#5a4356',
  plumDark: '#241a23',
  wood: '#cf9460',
  woodMid: '#a86f43',
  woodDark: '#8a5a33',
  woodDeep: '#5c3d28',
  paper: '#fbf0d3',
  gold: '#ffe066',
  goldDark: '#e09a48',
  green: '#7cc46a',
  greenDark: '#3d8a48',
  red: '#e04a5f',
  redDark: '#b23a48',
  sky: '#8fd3f4',
};

// ---------- sample states ----------
export type SampleState = { id: string; label: string; apply: (c: Character) => Character };

export const SAMPLE_STATES: SampleState[] = [
  { id: 'live', label: 'Live data', apply: (c) => c },
  { id: 'full', label: 'Full HP', apply: (c) => ({ ...c, hp: c.hpMax, exhausted: false, hpToRecover: 0 }) },
  { id: 'low', label: 'Low HP', apply: (c) => ({ ...c, hp: Math.round(c.hpMax * 0.25), exhausted: false, hpToRecover: 0 }) },
  { id: 'exhausted', label: 'Exhausted', apply: (c) => ({ ...c, hp: 8, exhausted: true, hpToRecover: 42, coins: Math.max(c.coins, 37) }) },
  {
    id: 'levelup',
    label: 'Near level-up',
    apply: (c) => ({ ...c, hp: Math.round(c.hpMax * 0.8), exhausted: false, hpToRecover: 0, progress: { ...c.progress, xpIntoLevel: Math.max(0, c.progress.xpForNextLevel - 6) } }),
  },
  {
    id: 'big',
    label: 'Big numbers',
    apply: (c) => ({
      ...c,
      level: 47,
      hp: Math.round(c.hpMax * 0.62),
      exhausted: false,
      hpToRecover: 0,
      coins: 128450,
      progress: { ...c.progress, level: 47, xpIntoLevel: 2310, xpForNextLevel: 4700 },
    }),
  },
];

// ---------- numbers ----------
export const xpFraction = (c: Character) => (c.progress.xpForNextLevel > 0 ? Math.min(1, c.progress.xpIntoLevel / c.progress.xpForNextLevel) : 0);
export const HEARTS = 5;
/** How full each of the five hearts is, 0..1. */
export const heartFills = (c: Character) => {
  const filled = (c.hp / c.hpMax) * HEARTS;
  return Array.from({ length: HEARTS }, (_, i) => Math.max(0, Math.min(1, filled - i)));
};
export const moodWord = (c: Character) => hpMood(c.hp, c.exhausted);
export const exhaustedNote = (c: Character) => (c.exhausted ? `Coins halved · ${c.hpToRecover} HP to recover` : '');
export const fmt = (n: number) => n.toLocaleString('en-US');

/** The aria the current HUD puts on its two meters, so every variant reads the same to a screen reader. */
export const xpMeter = (c: Character) => ({
  role: 'meter' as const,
  'aria-label': 'XP to next Level',
  'aria-valuemin': 0,
  'aria-valuemax': c.progress.xpForNextLevel,
  'aria-valuenow': c.progress.xpIntoLevel,
});
export const hpMeter = (c: Character) => ({
  role: 'meter' as const,
  'aria-label': `HP, ${moodWord(c)}`,
  'aria-valuemin': 0,
  'aria-valuemax': c.hpMax,
  'aria-valuenow': c.hp,
});

// ---------- pixel sprites ----------
/** Draws a grid of characters as one crisp SVG, one rect per pixel; '.' is transparent. */
export function PixelGrid({ rows, pal, px, className, style }: { rows: string[]; pal: Record<string, string>; px: number; className?: string; style?: React.CSSProperties }) {
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={className} style={style} aria-hidden>
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => (ch === '.' || !pal[ch] ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={pal[ch]} />)),
      )}
    </svg>
  );
}

const HEART = [
  '.oo...oo.',
  'owho.ohho',
  'ohhhohhho',
  'ohhhhhhho',
  '.ohhhhho.',
  '..ohhho..',
  '...oho...',
  '....o....',
];

/** A pixel heart, filled from the left by `fill` (0..1), so half a heart reads as half. */
export function PixelHeart({ fill, px = 2, empty = '#4a3446', outline = ROOMPAL.outline }: { fill: number; px?: number; empty?: string; outline?: string }) {
  const w = HEART[0].length * px;
  return (
    <span className="relative inline-block shrink-0" style={{ width: w, height: HEART.length * px }} aria-hidden>
      <PixelGrid rows={HEART} pal={{ o: outline, h: empty, w: empty }} px={px} className="absolute left-0 top-0" />
      <span className="absolute left-0 top-0 h-full overflow-hidden" style={{ width: Math.round(fill * HEART[0].length) * px }}>
        <PixelGrid rows={HEART} pal={{ o: outline, h: ROOMPAL.red, w: '#ffd1d8' }} px={px} />
      </span>
    </span>
  );
}

const COIN = ['..oooo..', '.oyyyyo.', 'oywyyyGo', 'oyyGyyGo', 'oyyGyyGo', 'oyyyyGGo', '.oGGGGo.', '..oooo..'];
export function PixelCoin({ px = 2 }: { px?: number }) {
  return <PixelGrid rows={COIN} pal={{ o: ROOMPAL.outline, y: ROOMPAL.gold, G: ROOMPAL.goldDark, w: '#fffbe6' }} px={px} className="shrink-0" />;
}


/** The Character's head and shoulders, from the room's sprite (iso-char.ts), with a face for the mood. */
const PORTRAIT = [
  '.....oooooo.....',
  '...ooHHHHhhoo...',
  '..oHHHHhhhhhho..',
  '.oHHhhhhhhhhhho.',
  '.ohhhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhshhhsshho',
  'ohhhhkSsssssssho',
  'ohhhhkSsssssssso',
  '.ohhhdSsssssssSo',
  '.ohhdSssssssssSo',
  '..odSssssssssSo.',
  '...ooSSssssSoo..',
  '....oottTToo....',
  '...outttttTTo...',
  '..ouutttttTTTo..',
];
const PORTRAIT_PAL: Record<string, string> = {
  o: ROOMPAL.outline,
  H: '#9a5f3c', h: '#6b3e26', d: '#4a2818',
  s: '#f6cfa6', S: '#dba47c', k: '#b98562',
  u: '#74d6c4', t: '#3bb3a0', T: '#2a8577',
  E: '#4a3a5a', r: '#f0a090', m: '#c98a72', M: '#b5524a',
};
const FACE: Record<string, [number, number, string][]> = {
  happy: [[8, 8, 'E'], [8, 9, 'o'], [12, 8, 'E'], [12, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [10, 11, 'M'], [11, 11, 'M']],
  open: [[8, 8, 'E'], [8, 9, 'o'], [12, 8, 'E'], [12, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
  sad: [[7, 8, 'k'], [8, 9, 'o'], [12, 9, 'o'], [13, 8, 'k'], [10, 12, 'm'], [11, 12, 'm']],
  closed: [[7, 9, 'o'], [8, 9, 'o'], [12, 9, 'o'], [13, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
};
export function PixelPortrait({ c, px = 3 }: { c: Character; px?: number }) {
  const face = c.exhausted ? 'closed' : c.hp >= 70 ? 'happy' : c.hp >= 40 ? 'open' : 'sad';
  const rows = PORTRAIT.map((r) => [...r]);
  for (const [x, y, ch] of FACE[face]) rows[y][x] = ch;
  return <PixelGrid rows={rows.map((r) => r.join(''))} pal={PORTRAIT_PAL} px={px} />;
}

/**
 * A chunky pixel border with stepped (notched) corners, made of box-shadows so no image is needed.
 * `p` is one art pixel in CSS px.
 */
export const pixelFrame = (p: number, outline: string, light: string, dark: string): React.CSSProperties => ({
  boxShadow: [
    `0 ${-p}px 0 0 ${outline}`,
    `0 ${p}px 0 0 ${outline}`,
    `${-p}px 0 0 0 ${outline}`,
    `${p}px 0 0 0 ${outline}`,
    `inset 0 ${p}px 0 0 ${light}`,
    `inset ${p}px 0 0 0 ${light}`,
    `inset 0 ${-p}px 0 0 ${dark}`,
    `inset ${-p}px 0 0 0 ${dark}`,
  ].join(', '),
});
