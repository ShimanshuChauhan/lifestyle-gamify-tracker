// The pixel sprites the HUD draws: the Character's portrait and the Coin. Each is a grid of palette letters rendered
// as one crisp SVG, in the same colours as the room's sprites (components/room/iso-char.ts, pixels.ts).
import type { Mood } from '@/lib/format';

const OUTLINE = '#2a1f2d';

/** Draws rows of palette letters as one SVG with a rect per pixel; '.' (or a letter not in `pal`) is transparent. */
function PixelGrid({ rows, pal, px }: { rows: string[]; pal: Record<string, string>; px: number }) {
  return (
    <svg width={rows[0].length * px} height={rows.length * px} viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" className="shrink-0" aria-hidden>
      {rows.flatMap((row, y) => [...row].map((ch, x) => (pal[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={pal[ch]} /> : null)))}
    </svg>
  );
}

const COIN = ['..oooo..', '.oyyyyo.', 'oywyyyGo', 'oyyGyyGo', 'oyyGyyGo', 'oyyyyGGo', '.oGGGGo.', '..oooo..'];
const COIN_PAL = { o: OUTLINE, y: '#ffe066', G: '#e09a48', w: '#fffbe6' };

export function PixelCoin({ px }: { px: number }) {
  return <PixelGrid rows={COIN} pal={COIN_PAL} px={px} />;
}

/** The Character's head and shoulders, from the room sprite; the face is stamped on per mood. */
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
const PORTRAIT_PAL = {
  o: OUTLINE,
  H: '#9a5f3c', h: '#6b3e26', d: '#4a2818', // hair
  s: '#f6cfa6', S: '#dba47c', k: '#b98562', // skin
  u: '#74d6c4', t: '#3bb3a0', T: '#2a8577', // shirt
  E: '#4a3a5a', r: '#f0a090', m: '#c98a72', M: '#b5524a', // eyes, cheeks, mouth
};

/** Face pixels as [x, y, palette letter], per mood. */
const FACE: Record<Mood, [number, number, string][]> = {
  great: [[8, 8, 'E'], [8, 9, 'o'], [12, 8, 'E'], [12, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [10, 11, 'M'], [11, 11, 'M']],
  okay: [[8, 8, 'E'], [8, 9, 'o'], [12, 8, 'E'], [12, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
  low: [[7, 8, 'k'], [8, 9, 'o'], [12, 9, 'o'], [13, 8, 'k'], [10, 12, 'm'], [11, 12, 'm']],
  exhausted: [[7, 9, 'o'], [8, 9, 'o'], [12, 9, 'o'], [13, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
};

export function PixelPortrait({ mood, px }: { mood: Mood; px: number }) {
  const grid = PORTRAIT.map((row) => [...row]);
  for (const [x, y, ch] of FACE[mood]) grid[y][x] = ch;
  return <PixelGrid rows={grid.map((row) => row.join(''))} pal={PORTRAIT_PAL} px={px} />;
}
