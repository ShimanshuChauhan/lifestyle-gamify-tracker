import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { OBJECT_ACTIONS } from './room';
import { artFile, clockText, fitScale, LAYERS, OBJECT_LAYER, FURNITURE, H, IDLE, INSIDE, STAND, TARGETS, W, type Box, type Pt } from './room-layout';

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (a: Box) => a.x >= 0 && a.y >= 0 && a.x + a.w <= W && a.y + a.h <= H;

describe('The top-down bedroom’s tap targets', () => {
  it('give every object with a Habit, the board, the poster and the calendar a place inside the room', () => {
    for (const name of [...OBJECT_ACTIONS, 'board', 'poster', 'calendar'] as const) expect(inside(TARGETS[name]), name).toBe(true);
  });

  it('never overlap, so a tap always lands on one thing', () => {
    const entries = Object.entries(TARGETS);
    for (const [i, [a, boxA]] of entries.entries())
      for (const [b, boxB] of entries.slice(i + 1)) expect(overlaps(boxA, boxB), `${a} and ${b}`).toBe(false);
  });

  it('put each object where the spec says: the bed and bookshelf by the wall, the treadmill along the bottom wall and the shoes by the door', () => {
    const middle = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
    expect(middle(TARGETS.sleep).x).toBeLessThan(W / 3);
    expect(TARGETS.read.y).toBeLessThan(10);
    expect(middle(TARGETS.treadmill).y).toBeGreaterThan(H * 0.8);
    expect(middle(TARGETS.walk).y).toBeGreaterThan(H * 0.85);
    expect(TARGETS.board.y + TARGETS.board.h).toBeLessThan(50);
  });
});

describe('Where the Character goes', () => {
  const places = [...Object.entries(STAND), ...Object.entries(IDLE)] as [string, Pt][];
  const blocked = (p: Pt, except: string[]) =>
    Object.entries(FURNITURE).find(([name, f]) => !except.includes(name) && p.x >= f.x && p.x < f.x + f.w && p.y >= f.y && p.y < f.y + f.h)?.[0];

  it('has a place on the floor for every Action and each Time of Day’s idle pose', () => {
    for (const [name, p] of places) expect(p.y >= 52 && p.y < 304 && p.x >= 0 && p.x < W, name).toBe(true);
  });

  it('can walk in a straight line between any two of them without going through furniture, except the object it goes to', () => {
    for (const [a, from] of places)
      for (const [b, to] of places) {
        const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y));
        for (let i = 0; i <= steps; i++) {
          const k = steps ? i / steps : 0;
          const hit = blocked({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k }, [a, b, ...(INSIDE[a] ?? []), ...(INSIDE[b] ?? [])]);
          expect(hit, `${a} → ${b} crosses ${hit}`).toBeUndefined();
        }
      }
  });
});

describe('Fitting the room to the screen', () => {
  it('uses the largest whole number of device pixels per art pixel that fits, so the art stays sharp', () => {
    // A 390×700 phone area at 3 device pixels per CSS pixel: 6 device pixels per art pixel, 2 CSS pixels.
    expect(fitScale(390, 700, 3)).toBe(2);
    // A desktop area: 1920×1000 at 1 → 3 (320×3 = 960 fits, 4 would not).
    expect(fitScale(1920, 1000, 1)).toBe(3);
    // A 2× screen with room for 7 device pixels: 3.5 CSS pixels.
    expect(fitScale(700, 1150, 2)).toBe(3.5);
  });

  it('shrinks smoothly when not even one device pixel per art pixel fits', () => {
    expect(fitScale(90, 400, 1)).toBe(0.5);
  });
});

describe('The clock bubble over the nightstand', () => {
  it('shows the owner’s local time in their timezone', () => {
    const now = new Date('2026-12-19T01:35:00Z');
    expect(clockText(now, 'Asia/Kolkata')).toBe('7:05 AM');
    expect(clockText(now, 'America/New_York')).toBe('8:35 PM');
    expect(clockText(new Date('2026-12-19T00:05:00Z'), 'UTC')).toBe('12:05 AM');
  });
});

describe('The room’s art layers', () => {
  const size = (file: string) => {
    const png = readFileSync(path.join(process.cwd(), 'public', file));
    expect(png.subarray(1, 4).toString('latin1'), file).toBe('PNG');
    return { w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
  };

  it('are PNGs the size of the room, one per piece, so final art is a file drop', () => {
    for (const layer of LAYERS) expect(size(artFile(layer)), layer).toEqual({ w: W, h: H });
  });

  it('give every Habit object a layer of its own, so it can be dimmed and outlined alone', () => {
    for (const action of OBJECT_ACTIONS) expect(LAYERS).toContain(OBJECT_LAYER[action]);
  });

  it('draw the rug under the cushion and the room under everything', () => {
    expect(LAYERS[0]).toBe('room');
    expect(LAYERS.indexOf('rug')).toBeLessThan(LAYERS.indexOf(OBJECT_LAYER.meditate));
  });
});
