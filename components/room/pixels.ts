// What the room's art shares: the scene it draws, pixel primitives, a few sprites and the particles over the
// Character. Everything is drawn in code on a small canvas that is scaled up with whole pixels; there are no images.
import type { HabitAction } from '@/lib/engine';
import type { Mood } from '@/lib/format';
import type { Lighting } from '@/lib/lighting';
import type { ObjectAction } from '@/lib/room';

/** What the Character is doing: a Habit's Action, or slumping after a broken Commitment. */
export type Act = HabitAction | 'slump';

export type Scene = {
  t: number;
  /** How the room is lit for the Time of Day it shows. */
  light: Lighting;
  /** Objects drawn in the room: only those with a Habit. Decorative furniture is always drawn. */
  present: Partial<Record<ObjectAction, boolean>>;
  /** Objects whose Habit is done on the Day shown. */
  done: Partial<Record<ObjectAction, boolean>>;
  calendar: boolean;
  poster: boolean;
  /** Notes on the wall board; with none the board is not drawn. */
  board: number;
  mood: Mood;
  char: { x: number; y: number; moving: boolean; acting: Act | null; actT: number };
};

/** How long each Action plays, in ms. */
export const DURATION: Record<Act, number> = { walk: 2400, treadmill: 2200, sleep: 2200, meditate: 2200, read: 2200, guitar: 2200, generic: 1300, slump: 1600 };

type Ctx = CanvasRenderingContext2D;
export const O = '#2a1f2d'; // outline

const PAL: Record<string, string> = {
  o: O,
  g: '#e09a48', G: '#b56f2c', n: '#5a3a22', N: '#3d2616',
  l: '#5fae5a', L: '#3d8a48', k: '#c9744a', K: '#9a5232',
};

export const r = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
/** An outlined box. */
export const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string) => {
  r(c, x, y, w, h, O);
  r(c, x + 1, y + 1, w - 2, h - 2, fill);
};
/** Draws a sprite written as rows of palette letters; '.' is transparent. */
export function put(c: Ctx, rows: string[], x: number, y: number, flip = false) {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  rows.forEach((row, j) => {
    const n = row.length;
    for (let i = 0; i < n; i++) {
      const ch = row[flip ? n - 1 - i : i];
      if (ch === '.') continue;
      c.fillStyle = PAL[ch];
      c.fillRect(x0 + i, y0 + j, 1, 1);
    }
  });
}

export const GUITAR = [
  '....oooo....',
  '...onnnno...',
  '...onNNno...',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '...oonnoo...',
  '..ogggnnggo.',
  '.ogggggggGGo',
  '.oggoNNoggGo',
  '.oggoNNoggGo',
  '..oggggggGo.',
  '.oggggggggGo',
  'ogggggggggGo',
  'oggnnnnnngGo',
  'ogggggggGGGo',
  '.oggggGGGGo.',
  '..oooooooo..',
];

export const PLANT = [
  '.....ll..l....',
  '..l.lLl.lLl...',
  '.lLllLllLLl.l.',
  '.lLLlLlLLl.lLl',
  '..lLLLLLLllLl.',
  '.l.lLLLLLLLl..',
  'lLllLLoLLLl...',
  '.lLLLoooLl....',
  '...oooooooo...',
  '...okkkkkko...',
  '...okkkkKKo...',
  '....okkkKo....',
  '....okkKKo....',
  '....oooooo....',
];

/** A small glyph with a dark drop shadow, so particles read on any background. */
function glyph(c: Ctx, rows: string[], x: number, y: number, col: string) {
  for (const [dx, dy, colour] of [[1, 1, O], [0, 0, col]] as const) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && r(c, x + i + dx, y + j + dy, 1, 1, colour)));
  }
}
const Z = ['xxxx', '..x.', '.x..', 'xxxx'];
const NOTE = ['..xx', '..x.', '..x.', 'xxx.', 'xxx.'];
const SPARK = ['.x.', 'xxx', '.x.'];
const DROP = ['x', 'x'];

/** Particles over the Character and its Action. `pillow` and `doorway` are screen points in the room. */
export function effects(c: Ctx, s: Scene, pillow: [number, number], doorway: [number, number]) {
  const { x, y, acting, actT } = s.char;
  const rise = (period: number, offset = 0) => ((actT + offset) % period) / period;
  if (acting === 'sleep') {
    for (const o of [0, 550]) {
      const k = rise(1100, o);
      glyph(c, Z, pillow[0] + 4 + k * 6, pillow[1] - 12 - k * 12, '#fff');
    }
  }
  if (acting === 'guitar') {
    for (const o of [0, 450]) {
      const k = rise(900, o);
      glyph(c, NOTE, x + 8 + (o ? 6 : 0) + Math.sin(k * 6) * 2, y - 26 - k * 14, o ? '#ffe066' : '#fff');
    }
  }
  if (acting === 'treadmill') {
    glyph(c, DROP, x - 10, y - 18 + rise(500) * 6, '#8fd3f4');
    glyph(c, DROP, x + 9, y - 16 + rise(500, 250) * 6, '#8fd3f4');
  }
  if (acting === 'meditate') {
    const a = actT / 400;
    for (let i = 0; i < 3; i++) {
      if (Math.floor(a * 2 + i) % 3) glyph(c, SPARK, x - 1 + Math.cos(a + i * 2.1) * 13, y - 14 + Math.sin(a + i * 2.1) * 9, '#ffe066');
    }
  }
  if (acting === 'generic') {
    const k = rise(650);
    for (const [dx, dy] of [[-12, -22], [10, -24], [-1, -31]]) glyph(c, SPARK, x + dx * (0.7 + k * 0.4), y + dy * (0.8 + k * 0.3), '#ffe066');
  }
  if (acting === 'slump') {
    box(c, x - 6, y - 30, 12, 5, '#8d8fa3');
    box(c, x - 3, y - 32, 7, 4, '#8d8fa3');
    r(c, x - 5, y - 29, 10, 3, '#8d8fa3');
    glyph(c, DROP, x - 4 + (Math.floor(actT / 220) % 3) * 3, y - 25, '#6fa8dc');
  }
  if (acting === 'walk' && actT > 350 && actT < 1900) {
    // footsteps fading out past the doorway
    const n = Math.floor((actT - 350) / 250) % 4;
    for (let i = 0; i <= n; i++) r(c, doorway[0] - 1 + (i % 2) * 3, doorway[1] + 2 - i * 3, 2, 1, s.light.lamp > 0.5 ? '#b8b8c8' : '#8a7a66');
  }
  if (!acting && !s.char.moving && s.mood === 'exhausted') {
    const n = Math.floor(s.t / 500) % 4;
    for (let i = 0; i < n; i++) glyph(c, ['x'], x + 8 + i * 3, y - 22, '#fff');
  }
}
