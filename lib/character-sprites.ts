// The Character's sprite sheet (public/art/character.png and .json, docs/art/room.md): reading it, and which frame
// of which animation to draw for what the Character is doing. Pure, so it is tested without a canvas; the drawing is
// components/room/scene.ts.
//
// Only relative and type-only imports here, like lib/room-layout.ts.
import type { HabitAction } from './engine';
import { IDLE, STAND, type Pt } from './room-layout';

type TimeOfDay = keyof typeof IDLE;

/** Every animation the room plays. The sheet must have all of them. */
export const ANIMS = [
  'idle-down',
  'stretch',
  'desk',
  'bed',
  'read',
  'guitar',
  'meditate',
  'generic',
  'walk-down',
  'walk-up',
  'walk-left',
  'walk-right',
  'run',
  'exhausted',
] as const;
export type Anim = (typeof ANIMS)[number];

/** A frame's rectangle in the sheet, and its anchor inside it: the feet, the seat on the cushion, or the pillow in bed. */
export type Frame = { x: number; y: number; w: number; h: number; ax: number; ay: number };
export type Sprites = { anims: Record<Anim, { fps: number; frames: Frame[] }> };

const FIELDS = ['x', 'y', 'w', 'h', 'ax', 'ay'] as const;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Reads character.json, refusing a sheet that lacks an animation, a frame's anchor or a frame rate. */
export function parseSprites(json: unknown): Sprites {
  if (!isObject(json) || !isObject(json.frames) || !isObject(json.fps)) throw new Error('Character sheet: expected { frames, fps }');
  const { frames, fps } = json;
  const anims = Object.fromEntries(
    ANIMS.map((name) => {
      const list = frames[name];
      if (!Array.isArray(list) || list.length === 0) throw new Error(`Character sheet: no frames for "${name}"`);
      const parsed = list.map((f, i) => {
        if (!isObject(f) || FIELDS.some((k) => typeof f[k] !== 'number')) throw new Error(`Character sheet: frame ${i} of "${name}" needs ${FIELDS.join(', ')}`);
        return Object.fromEntries(FIELDS.map((k) => [k, f[k]])) as Frame;
      });
      const rate = fps[name];
      if (typeof rate !== 'number' || !(rate > 0)) throw new Error(`Character sheet: no frame rate for "${name}"`);
      return [name, { fps: rate, frames: parsed }];
    }),
  );
  return { anims } as Sprites;
}

/** The frame of `anim` showing `ms` milliseconds into it, looping at its frame rate. */
export function frameAt(sprites: Sprites, anim: Anim, ms: number): Frame {
  const { fps, frames } = sprites.anims[anim];
  return frames[Math.floor((Math.max(0, ms) * fps) / 1000) % frames.length];
}

/** What the Character is doing: a Habit's Action, or slumping after a broken Commitment. */
export type Act = HabitAction | 'slump';

/** How long each Action plays, in ms. */
export const ACT_MS: Record<Act, number> = { walk: 2400, treadmill: 2200, sleep: 2200, meditate: 2200, read: 2200, guitar: 2200, generic: 1300, slump: 1600 };

/** The doormat, where a walk heads out from the shoes. */
export const DOOR: Pt = { x: 39, y: 302 };

/** Where the Character lies when Exhausted: on the floor by the bed. */
const SLUMPED: Pt = IDLE.morning;

/** Where the Character rests: the Time of Day's idle place, or the floor when Exhausted. */
export const homeOf = (timeOfDay: TimeOfDay, exhausted: boolean): Pt => (exhausted ? SLUMPED : IDLE[timeOfDay]);

/** Where the Character goes to perform an Action: in bed to sleep, else its object's spot. A slump happens where it is. */
export const placeOf = (act: Act): Pt | null => (act === 'slump' ? null : act === 'sleep' ? IDLE.night : STAND[act]);

/** The walk animation facing the way it goes; the longer axis wins. */
export function walkAnim({ dx, dy }: { dx: number; dy: number }): Anim {
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'walk-left' : 'walk-right';
  return dy < 0 ? 'walk-up' : 'walk-down';
}

const ACT_ANIM: Record<Exclude<Act, 'walk'>, Anim> = { read: 'read', guitar: 'guitar', meditate: 'meditate', treadmill: 'run', sleep: 'bed', generic: 'generic', slump: 'idle-down' };
const IDLE_ANIM: Record<TimeOfDay, Anim> = { morning: 'stretch', day: 'desk', night: 'bed' };

/** The Character's state in the room each frame. `heading` is its last step, `actT` the time into its Action. */
export type Doing = {
  x: number;
  y: number;
  moving: boolean;
  heading: { dx: number; dy: number };
  acting: Act | null;
  actT: number;
  t: number;
  timeOfDay: TimeOfDay;
  exhausted: boolean;
};

/** What to draw: an animation, the room point its anchor goes on, and how far into it. */
export type Pose = { anim: Anim; at: Pt; ms: number };

export function poseOf(d: Doing): Pose {
  const here = { x: d.x, y: d.y };
  if (d.acting === 'walk') {
    // Out to the door and back: k goes 0 → 1 → 0 over the Action.
    const half = ACT_MS.walk / 2;
    const out = d.actT < half;
    const k = out ? d.actT / half : Math.max(0, 2 - d.actT / half);
    const to = { dx: DOOR.x - here.x, dy: DOOR.y - here.y };
    return {
      anim: walkAnim(out ? to : { dx: -to.dx, dy: -to.dy }),
      at: { x: here.x + to.dx * k, y: here.y + to.dy * k },
      ms: d.actT,
    };
  }
  if (d.acting) return { anim: ACT_ANIM[d.acting], at: here, ms: d.actT };
  if (d.moving) return { anim: walkAnim(d.heading), at: here, ms: d.t };
  return { anim: d.exhausted ? 'exhausted' : IDLE_ANIM[d.timeOfDay], at: here, ms: d.t };
}
