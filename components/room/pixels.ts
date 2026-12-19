// What the Character's art shares: the scene it is drawn in, pixel primitives, a few glyphs and the particles over
// the Character. In the room the Character is the sprite sheet (lib/character-sprites.ts, components/room/scene.ts);
// the code-drawn figure in iso-char.ts is only the small portrait (components/pixel-character.tsx).
import type { Act } from '@/lib/character-sprites';
import type { Mood } from '@/lib/format';
import type { Lighting } from '@/lib/lighting';
import type { ObjectAction } from '@/lib/room';

export type { Act };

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

type Ctx = CanvasRenderingContext2D;
export const O = '#2a1f2d'; // outline

export const r = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
/** An outlined box. */
export const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string) => {
  r(c, x, y, w, h, O);
  r(c, x + 1, y + 1, w - 2, h - 2, fill);
};
/** A small glyph with a dark drop shadow, so particles read on any background. */
export function glyph(c: Ctx, rows: string[], x: number, y: number, col: string) {
  for (const [dx, dy, colour] of [[1, 1, O], [0, 0, col]] as const) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && r(c, x + i + dx, y + j + dy, 1, 1, colour)));
  }
}
const Z = ['xxxx', '..x.', '.x..', 'xxxx'];
const NOTE = ['..xx', '..x.', '..x.', 'xxx.', 'xxx.'];
export const SPARK = ['.x.', 'xxx', '.x.'];
export const DROP = ['x', 'x'];

/** Particles over the Character and its Action. `pillow` is the point in the room where its head lies in bed. */
export function effects(c: Ctx, s: Scene, pillow: [number, number]) {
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
    box(c, x - 6, y - 37, 12, 5, '#8d8fa3');
    box(c, x - 3, y - 39, 7, 4, '#8d8fa3');
    r(c, x - 5, y - 36, 10, 3, '#8d8fa3');
    glyph(c, DROP, x - 4 + (Math.floor(actT / 220) % 3) * 3, y - 32, '#6fa8dc');
  }
}
