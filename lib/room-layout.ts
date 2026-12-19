// Where everything sits in the one top-down bedroom (docs/adr/0005-top-down-room.md), in art pixels on a 180×320
// canvas. Pure data and a few pure functions, so the placement is tested without drawing. The art itself is PNG layers
// (docs/art/room.md); this file is the contract those layers are drawn to.
//
// Only relative and type-only imports here: scripts/export-room-art.ts runs this file in plain Node.
import type { ObjectAction } from './room';

export const W = 180;
export const H = 320;

export type Box = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };

/** What can be tapped in the room: each Habit object, the board of notes, the Commitments poster and the calendar. */
export type Target = ObjectAction | 'board' | 'poster' | 'calendar';

/** The tap target of each thing in the room, a little larger than its art. Also where its Due-now outline goes. */
export const TARGETS: Record<Target, Box> = {
  calendar: { x: 5, y: 10, w: 20, h: 25 },
  poster: { x: 83, y: 7, w: 22, h: 30 },
  board: { x: 107, y: 7, w: 32, h: 26 },
  read: { x: 141, y: 0, w: 36, h: 63 },
  sleep: { x: 3, y: 51, w: 48, h: 92 },
  meditate: { x: 74, y: 181, w: 24, h: 18 },
  guitar: { x: 150, y: 112, w: 25, h: 56 },
  treadmill: { x: 93, y: 265, w: 82, h: 38 },
  walk: { x: 57, y: 284, w: 23, h: 16 },
};

/** What the Character does at a place: a Habit's Action. */
type Act = ObjectAction | 'generic';

/** Where the Character stands (its feet) to perform each Action: beside the bed, in front of the bookshelf, on the cushion… */
export const STAND: Record<Act, Pt> = {
  sleep: { x: 56, y: 120 },
  read: { x: 156, y: 80 },
  guitar: { x: 140, y: 150 },
  meditate: { x: 86, y: 192 },
  treadmill: { x: 130, y: 288 },
  walk: { x: 68, y: 282 },
  generic: { x: 122, y: 98 },
};

/**
 * The Character's idle place for each Time of Day, where its sprite's anchor goes (lib/character-sprites.ts): its feet
 * by the bed in the Morning, on the desk chair by Day, and at Night the pillow, in the middle of the bed (4, 52, 46×90).
 */
export const IDLE: Record<'morning' | 'day' | 'night', Pt> = {
  morning: { x: 62, y: 136 },
  day: { x: 122, y: 80 },
  night: { x: 27, y: 75 },
};

/** The floor the furniture takes, which the Character walks around rather than through. */
export const FURNITURE: Record<string, Box> = {
  sleep: { x: 4, y: 52, w: 46, h: 90 },
  nightstand: { x: 52, y: 54, w: 18, h: 20 },
  read: { x: 142, y: 0, w: 34, h: 62 },
  desk: { x: 104, y: 46, w: 36, h: 24 },
  guitar: { x: 153, y: 114, w: 21, h: 54 },
  treadmill: { x: 94, y: 266, w: 80, h: 36 },
};

/** Places that are on a piece of furniture: the treadmill's belt, and the bed at Night. */
export const INSIDE: Partial<Record<string, string[]>> = { treadmill: ['treadmill'], night: ['sleep'] };

/**
 * CSS pixels per art pixel for a room fitted into a `width`×`height` CSS-pixel area: the largest whole number of
 * device pixels that fits, so every art pixel is the same size and stays sharp. Below one device pixel it shrinks
 * smoothly instead, as nothing sharp fits there anyway.
 */
export function fitScale(width: number, height: number, devicePixelRatio: number): number {
  const raw = Math.min((width * devicePixelRatio) / W, (height * devicePixelRatio) / H);
  return (raw >= 1 ? Math.floor(raw) : raw) / devicePixelRatio;
}

/** The time in the clock bubble over the nightstand: the owner's real local time, such as "7:05 AM". */
export const clockText = (now: Date, timezone: string) =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: timezone }).format(now);

/**
 * The room's art, as PNG layers the size of the room (W×H, transparent outside their piece), drawn at 0,0 in this
 * order. Each Habit object is a layer of its own, so it can be dimmed alone. The window's glass is left transparent
 * in `room`: the sky is drawn in code behind it, and the lighting, the notes on the board and the Character in code
 * on top. Replace a file in public/art/room/ to change a piece; docs/art/room.md has the list and the prompts.
 */
export const LAYERS = ['room', 'rug', 'desk', 'nightstand', 'calendar', 'poster', 'board', 'bookshelf', 'bed', 'cushion', 'guitar', 'treadmill', 'shoes'] as const;
export type Layer = (typeof LAYERS)[number];

/** The layer that is each Habit object. */
export const OBJECT_LAYER: Record<ObjectAction, Layer> = { sleep: 'bed', read: 'bookshelf', meditate: 'cushion', guitar: 'guitar', treadmill: 'treadmill', walk: 'shoes' };

/** A layer's file, under public/. */
export const artFile = (layer: Layer) => `art/room/${layer}.png`;

/** The window, its glass (where the sky is drawn) and the desk lamp's bulb. */
export const WINDOW: Box = { x: 30, y: 6, w: 48, h: 38 };
export const GLASS: Box = { x: 33, y: 9, w: 42, h: 32 };
export const LAMP: Pt = { x: 135, y: 38 };

/** The nightstand; the clock bubble points down at it. */
export const NIGHTSTAND: Box = { x: 52, y: 54, w: 18, h: 20 };

/** Where the notes go on the corkboard, in Habit order; more notes than places are on the board's list only. */
export const NOTE_SLOTS: Box[] = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 111 + (i % 3) * 9, y: 11 + Math.floor(i / 3) * 10, w: 7, h: 8 }));
