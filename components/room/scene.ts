// The top-down bedroom's canvas (docs/adr/0005-top-down-room.md). The room and every piece of furniture are PNG
// layers from public/art/room/ (docs/art/room.md); this file stacks them and draws, in code, what changes with time
// and data: the window sky, the lighting, the notes on the board, the Due-now outlines, the ✓ on done Habits and
// the Character. Everything is in art pixels on a W×H canvas.
import { rgbCss, type Lighting, type Rgb } from '@/lib/lighting';
import type { Mood } from '@/lib/format';
import type { ObjectAction } from '@/lib/room';
import { frameAt, inUse, parseSprites, redShoes, type Act, type Pose, type Sprites } from '@/lib/character-sprites';
import { artFile, GLASS, H, IDLE, LAMP, LAYERS, NOTE_SLOTS, OBJECT_LAYER, TARGETS, W, type Box, type Layer } from '@/lib/room-layout';
import { DROP, effects, glyph, O, r, SPARK } from './pixels';

type Ctx = CanvasRenderingContext2D;

/** Each layer as drawn, and dulled toward navy for a Habit that isn't Due now. */
export type RoomArt = Record<Layer, { lit: CanvasImageSource; dim: CanvasImageSource }>;

const DIM: [Rgb, number] = [[34, 36, 62], 0.55];

/** Loads every layer, and makes its dimmed copy once. */
export async function loadRoomArt(): Promise<RoomArt> {
  const load = (layer: Layer) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Missing room art: /${artFile(layer)}`));
      img.src = `/${artFile(layer)}`;
    });
  const entries = await Promise.all(
    LAYERS.map(async (layer) => {
      const lit = await load(layer);
      const dim = document.createElement('canvas');
      dim.width = W;
      dim.height = H;
      const c = dim.getContext('2d')!;
      c.drawImage(lit, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = rgbCss(DIM[0], DIM[1]);
      c.fillRect(0, 0, W, H);
      return [layer, { lit, dim }] as const;
    }),
  );
  return Object.fromEntries(entries) as RoomArt;
}

/** The Character's sprite sheet: the image, and its frames from character.json. */
export type CharacterArt = { image: CanvasImageSource; sprites: Sprites; /** The sheet with red shoes on, for a walk. */ shoesOn: CanvasImageSource };

/** Loads the Character's sheet once, refusing a sheet that lacks an animation the room plays. */
export async function loadCharacterArt(): Promise<CharacterArt> {
  const [image, json] = await Promise.all([
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Missing Character art: /art/character.png'));
      img.src = '/art/character.png';
    }),
    fetch('/art/character.json').then((res) => {
      if (!res.ok) throw new Error('Missing Character art: /art/character.json');
      return res.json() as Promise<unknown>;
    }),
  ]);
  const sprites = parseSprites(json);
  const shoesOn = document.createElement('canvas');
  shoesOn.width = image.naturalWidth;
  shoesOn.height = image.naturalHeight;
  const sc = shoesOn.getContext('2d')!;
  sc.drawImage(image, 0, 0);
  const px = sc.getImageData(0, 0, shoesOn.width, shoesOn.height);
  redShoes(px.data, shoesOn.width, WALKS.flatMap((a) => sprites.anims[a].frames));
  sc.putImageData(px, 0, 0);
  return { image, sprites, shoesOn };
}

const WALKS = ['walk-down', 'walk-up', 'walk-left', 'walk-right'] as const;

/** A Habit in the room as the canvas needs it. */
export type Marked = { dueNow: boolean; done: boolean };

export type RoomFrame = {
  t: number;
  art: RoomArt | null;
  character: CharacterArt | null;
  light: Lighting;
  /** Objects with a Habit. The bed and the bookshelf are furniture and drawn either way; the rest only with a Habit. */
  objects: Partial<Record<ObjectAction, Marked>>;
  /** Notes on the board, in Habit order. */
  notes: Marked[];
  calendar: boolean;
  poster: boolean;
  /** Yesterday: nothing glows, as nothing is filtered by today's clock. */
  yesterday: boolean;
  mood: Mood;
  /** Where the Character is and what it is doing, and the pose that draws it (lib/character-sprites.ts). */
  char: { x: number; y: number; moving: boolean; acting: Act | null; actT: number; pose: Pose };
};

/** Furniture drawn whether or not a Habit uses it. */
const ALWAYS: Layer[] = ['room', 'rug', 'desk', 'nightstand', 'bed', 'bookshelf'];
const ACTION_OF = Object.fromEntries(Object.entries(OBJECT_LAYER).map(([a, l]) => [l, a])) as Partial<Record<Layer, ObjectAction>>;
const dimmed = (m: Marked | undefined) => !!m && !m.dueNow && !m.done;


export function drawRoom(c: Ctx, f: RoomFrame) {
  c.imageSmoothingEnabled = false;
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.clearRect(0, 0, W, H);
  const L = f.light;

  sky(c, L, f.t);
  if (f.art) {
    const taken = inUse(f.char.acting);
    for (const layer of LAYERS) {
      if (layer === taken) continue;
      // The gap a book leaves on the shelf shows only while the Character reads it.
      if (layer === 'book-gap') {
        if (taken === 'book') c.drawImage(f.art[layer].lit, 0, 0);
        continue;
      }
      // The guitar's stand goes with the guitar, and stays when the Character takes the guitar to play it.
      const action = layer === 'guitar-stand' ? 'guitar' : ACTION_OF[layer];
      const shown =
        ALWAYS.includes(layer) || (action ? !!f.objects[action] : layer === 'calendar' ? f.calendar : layer === 'poster' ? f.poster : layer === 'board' ? f.notes.length > 0 : true);
      if (!shown) continue;
      const art = f.art[layer];
      c.drawImage(action && dimmed(f.objects[action]) ? art.dim : art.lit, 0, 0);
      if (layer === 'board') notes(c, f.notes);
    }
  }
  character(c, f);

  // The pool of light from the window, added before the tint so the tint colours it.
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = rgbCss(L.pool, L.poolAlpha);
  for (let y = 67; y < 135; y++) {
    const k = (y - 67) / 68;
    c.fillRect(Math.round(GLASS.x + k * 22), y, Math.round(26 + k * 14), 1);
  }

  // The tint over everything but the sky in the glass.
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = rgbCss(L.tint);
  c.beginPath();
  c.rect(0, 0, W, H);
  c.rect(GLASS.x, GLASS.y, GLASS.w, GLASS.h);
  c.fill('evenodd');

  // The desk lamp at Night: a warm glow in whole-pixel rings, and its bulb.
  c.globalCompositeOperation = 'lighter';
  if (L.lamp > 0) {
    for (const [rad, a] of [[70, 0.05], [50, 0.06], [32, 0.08], [16, 0.12]] as const) {
      c.globalAlpha = a * L.lamp;
      disc(c, LAMP.x, LAMP.y + 14, rad, Math.round(rad * 0.75), '#ffb35c');
    }
    c.globalAlpha = L.lamp;
    r(c, LAMP.x - 3, LAMP.y + 5, 7, 2, '#ffe9a8');
    c.globalAlpha = 1;
  }
  // The phone's glow on the face in bed, after the tint so it stays bright in the dark.
  if (f.char.pose.anim === 'bed') {
    const { x, y } = f.char.pose.at;
    const flicker = 0.85 + 0.15 * Math.sin(f.t / 260);
    for (const [rad, a] of [[10, 0.08], [6, 0.12], [3, 0.2]] as const) {
      c.globalAlpha = a * flicker;
      disc(c, Math.round(x), Math.round(y) + 6, rad, Math.round(rad * 0.7), '#8ff3ff');
    }
    c.globalAlpha = 1;
  }
  c.globalCompositeOperation = 'source-over';

  // Due-now outlines and the ✓ on done Habits, last so they read at any time of day.
  const pulse = 0.45 + 0.35 * Math.sin(f.t / 350);
  for (const [action, m] of Object.entries(f.objects) as [ObjectAction, Marked][]) {
    const box = TARGETS[action];
    if (m.done) check(c, box.x + box.w - 6, box.y);
    else if (m.dueNow && !f.yesterday) outline(c, box, pulse);
  }
  f.notes.slice(0, NOTE_SLOTS.length).forEach((m, i) => {
    const s = NOTE_SLOTS[i];
    if (m.done) check(c, s.x, s.y + 1);
    else if (m.dueNow && !f.yesterday) outline(c, s, pulse);
  });
}

// ---------------- the window sky ----------------

const STARS = [[3, 3], [9, 7], [15, 2], [22, 5], [28, 9], [35, 4], [33, 12], [6, 14], [18, 12], [31, 15], [12, 19], [25, 18]];
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function sky(c: Ctx, L: Lighting, t: number) {
  const { x, y, w, h } = GLASS;
  const bands = 8;
  for (let i = 0; i < bands; i++) {
    const y0 = y + Math.floor((h * i) / bands);
    const y1 = y + Math.floor((h * (i + 1)) / bands);
    r(c, x, y0, w, y1 - y0, rgbCss(mixRgb(L.skyTop, L.skyBottom, i / (bands - 1))));
  }
  const fade = (a: number, paint: () => void) => {
    if (a <= 0) return;
    c.globalAlpha = a;
    paint();
    c.globalAlpha = 1;
  };
  fade(L.moon, () => {
    disc(c, x + 28, y + 8, 4, 4, '#f4ecc8');
    r(c, x + 26, y + 6, 2, 2, '#d8cfa4');
  });
  fade(L.sun, () => disc(c, x + 10, y + 8, 4, 4, '#fff3b0'));
  fade(L.dawn, () => disc(c, x + 22, y + h - 5, 6, 4, '#ffd08a'));
  for (const [sx, sy] of STARS) fade(L.stars * (0.55 + 0.45 * Math.sin(t / 700 + sx * 1.7)), () => r(c, x + sx, y + sy, 1, 1, '#ffffff'));
  // Clouds drifting by Day.
  fade(L.sun * 0.9, () => {
    const cx = x + ((t / 400) % (w + 20)) - 14;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    r(c, cx, y + 14, 12, 3, '#ffffff');
    r(c, cx + 3, y + 12, 6, 2, '#ffffff');
    c.restore();
  });
  // Rooftops along the bottom of the window, with lit windows at Night.
  const ground = rgbCss(mixRgb(L.skyTop, [8, 10, 24], 0.65));
  r(c, x, y + h - 4, w, 4, ground);
  r(c, x + 2, y + h - 8, 7, 4, ground);
  r(c, x + 14, y + h - 10, 9, 6, ground);
  r(c, x + 26, y + h - 7, 10, 3, ground);
  fade(L.lamp, () => {
    for (const [lx, ly] of [[16, 8], [20, 8], [33, 6]]) r(c, x + lx, y + h - ly, 1, 1, '#ffd27a');
  });
}

// ---------------- the notes on the board ----------------

const NOTE_COLOURS = ['#ffe066', '#8fd3f4', '#f7a1c4', '#a8e6a1', '#f6c28b', '#ffe066'];

function notes(c: Ctx, list: Marked[]) {
  list.slice(0, NOTE_SLOTS.length).forEach((m, i) => {
    const { x, y } = NOTE_SLOTS[i];
    c.globalAlpha = dimmed(m) ? 0.45 : 1;
    r(c, x, y, 7, 8, NOTE_COLOURS[i]);
    r(c, x, y + 7, 7, 1, 'rgba(0,0,0,0.2)');
    r(c, x + 1, y + 3, 5, 1, '#9a8f7a');
    r(c, x + 1, y + 5, 3, 1, '#9a8f7a');
    r(c, x + 3, y, 1, 1, '#d1495b');
    c.globalAlpha = 1;
  });
}

// ---------------- the Character ----------------

// The Character is a frame of the sprite sheet, its anchor on the pose's point, then the particles of its Action and
// a mark for its mood over its head.
function character(c: Ctx, f: RoomFrame) {
  const { pose } = f.char;
  if (pose.away) return;
  let top = pose.at.y - 30;
  if (f.character) {
    const fr = frameAt(f.character.sprites, pose.anim, pose.ms);
    const x = Math.round(pose.at.x) - fr.ax;
    const y = Math.round(pose.at.y) - fr.ay;
    const sheet = f.char.acting === 'walk' ? f.character.shoesOn : f.character.image;
    c.drawImage(sheet, fr.x, fr.y, fr.w, fr.h, x, y, fr.w, fr.h);
    top = y + (pose.anim === 'exhausted' ? 15 : pose.anim === 'desk' ? 12 : 6);
  }
  const scene = { t: f.t, light: f.light, present: {}, done: {}, calendar: false, poster: false, board: 0, mood: f.mood, char: f.char };
  effects(c, scene, [IDLE.night.x, IDLE.night.y]);
  if (!f.char.acting && !f.char.moving) mood(c, f.mood, Math.round(pose.at.x), Math.round(top), f.t);
}

/** The mood over the Character's head when it rests: tired dots when Exhausted, a sweat drop when low, a sparkle when great. */
function mood(c: Ctx, m: Mood, x: number, top: number, t: number) {
  if (m === 'exhausted') {
    const n = Math.floor(t / 500) % 4;
    for (let i = 0; i < n; i++) glyph(c, ['x'], x + 6 + i * 3, top - 3, '#fff');
  } else if (m === 'low') {
    glyph(c, DROP, x + 7, top + 2 + (Math.floor(t / 300) % 3), '#8fd3f4');
  } else if (m === 'great' && Math.floor(t / 900) % 3 === 0) {
    glyph(c, SPARK, x + 8, top - 2, '#ffe066');
  }
}

/** Where the Character's tap target goes for its pose: its head on the pillow in bed, its body on the floor, else its figure. */
export function characterBox({ anim, at }: Pose): Box {
  const x = Math.round(at.x);
  const y = Math.round(at.y);
  if (anim === 'bed') return { x: x - 10, y: y - 10, w: 20, h: 20 };
  if (anim === 'exhausted') return { x: x - 21, y: y - 24, w: 42, h: 24 };
  const height = anim === 'desk' || anim === 'meditate' ? 36 : 41;
  return { x: x - 12, y: y - height, w: 24, h: height };
}

// ---------------- marks ----------------

function disc(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    if (half > 0) r(c, cx - half, cy + y, half * 2, 1, col);
  }
}

function outline(c: Ctx, s: Box, a: number) {
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = `rgba(255,214,90,${a})`;
  c.fillRect(s.x - 1, s.y - 1, s.w + 2, 1);
  c.fillRect(s.x - 1, s.y + s.h, s.w + 2, 1);
  c.fillRect(s.x - 1, s.y, 1, s.h);
  c.fillRect(s.x + s.w, s.y, 1, s.h);
  c.globalCompositeOperation = 'source-over';
}

function check(c: Ctx, x: number, y: number) {
  const px = [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]];
  c.fillStyle = O;
  for (const [dx, dy] of px) c.fillRect(x + dx - 1, y + dy - 1, 3, 3);
  c.fillStyle = '#7dff8f';
  for (const [dx, dy] of px) c.fillRect(x + dx, y + dy, 1, 1);
}

// ---------------- the desktop backdrop ----------------

/** A pixel night sky with a moon, clouds and a lit town over water, drawn small and scaled up behind the room. */
export function drawBackdrop(c: Ctx, w: number, h: number, t: number) {
  c.imageSmoothingEnabled = false;
  const bands = 10;
  for (let i = 0; i < bands; i++) {
    c.fillStyle = rgbCss(mixRgb([10, 14, 44], [36, 44, 100], i / (bands - 1)));
    c.fillRect(0, Math.floor((h * 0.75 * i) / bands), w, Math.ceil((h * 0.75) / bands) + 1);
  }
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (w * h) / 90; i++) {
    const sx = Math.floor(rnd() * w);
    const sy = Math.floor(rnd() * h * 0.6);
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    c.fillStyle = '#ffffff';
    c.fillRect(sx, sy, 1, 1);
  }
  c.globalAlpha = 1;
  const mx = Math.floor(w * 0.86);
  const my = Math.floor(h * 0.08);
  disc(c, mx, my, 9, 9, '#e9dfb2');
  c.fillStyle = '#cfc497';
  c.fillRect(mx - 4, my - 3, 3, 2);
  c.fillRect(mx + 2, my + 3, 2, 2);
  c.fillStyle = '#2c3a7a';
  for (const [cx0, cy, cw] of [[0.1, 0.2, 40], [0.55, 0.3, 54], [0.3, 0.42, 34], [0.8, 0.5, 46]] as const) {
    const cx = Math.floor(((cx0 * w + t / 300) % (w + cw)) - cw / 2);
    c.fillRect(cx, Math.floor(cy * h), cw, 4);
    c.fillRect(cx + 6, Math.floor(cy * h) - 3, cw - 16, 3);
  }
  const ground = Math.floor(h * 0.78);
  seed = 3;
  for (let x = 0; x < w; ) {
    const bw = 8 + Math.floor(rnd() * 14);
    const bh = 6 + Math.floor(rnd() * 18);
    c.fillStyle = '#141a40';
    c.fillRect(x, ground - bh, bw, bh);
    c.fillRect(x + 2, ground - bh - 3, bw - 4, 3);
    for (let wy = ground - bh + 3; wy < ground - 2; wy += 4)
      for (let wx = x + 2; wx < x + bw - 2; wx += 4)
        if (rnd() < 0.35) {
          c.fillStyle = '#f2c46a';
          c.fillRect(wx, wy, 2, 2);
        }
    x += bw + 1;
  }
  c.fillStyle = '#0d1236';
  c.fillRect(0, ground, w, h - ground);
  seed = 11;
  c.globalAlpha = 0.5;
  for (let i = 0; i < w / 3; i++) {
    c.fillStyle = rnd() < 0.5 ? '#f2c46a' : '#2a3570';
    c.fillRect(Math.floor(rnd() * w), ground + 2 + Math.floor(rnd() * (h - ground - 3)), 2 + Math.floor(rnd() * 3), 1);
  }
  c.globalAlpha = 1;
}
