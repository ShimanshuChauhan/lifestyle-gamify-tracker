// How the room is lit for the Time of Day it shows (docs/adr/0005-top-down-room.md). Pure numbers and colours, so
// the canvas only has to paint them. The looks are the ones the owner approved in prototype/top-down-room.
import type { TimeOfDay } from '@/lib/engine';

export type Rgb = [number, number, number];

export interface Lighting {
  /** Multiplied over the whole room: white leaves it as drawn, darker and bluer is dawn or Night. */
  tint: Rgb;
  /** The window's sky, from the top of the glass to the bottom. */
  skyTop: Rgb;
  skyBottom: Rgb;
  /** How much of the dawn glow, the sun (with clouds) and the moon show in the window, 0 to 1. */
  dawn: number;
  sun: number;
  moon: number;
  stars: number;
  /** How far the desk lamp is on: 1 at Night. */
  lamp: number;
  /** The pool of light the window throws on the floor, added before the tint. */
  pool: Rgb;
  poolAlpha: number;
}

const LOOKS: Record<TimeOfDay, Lighting> = {
  morning: { tint: [150, 160, 212], skyTop: [58, 72, 140], skyBottom: [240, 160, 128], dawn: 1, sun: 0, moon: 0, stars: 0.25, lamp: 0, pool: [255, 190, 170], poolAlpha: 0.1 },
  day: { tint: [255, 250, 238], skyTop: [92, 170, 240], skyBottom: [196, 232, 255], dawn: 0, sun: 1, moon: 0, stars: 0, lamp: 0, pool: [255, 240, 190], poolAlpha: 0.2 },
  night: { tint: [92, 104, 214], skyTop: [10, 16, 52], skyBottom: [34, 46, 104], dawn: 0, sun: 0, moon: 1, stars: 1, lamp: 1, pool: [150, 170, 255], poolAlpha: 0.07 },
};

/** Slow at both ends of the crossfade, so the change never looks like a step. */
const ease = (t: number) => t * t * (3 - 2 * t);

/** The lighting `blend` of the way from the Time of Day before (`from`) to `timeOfDay`, as the room plan gives them. */
export function lightingOf({ timeOfDay, from, blend }: { timeOfDay: TimeOfDay; from: TimeOfDay; blend: number }): Lighting {
  const [a, b] = [LOOKS[from], LOOKS[timeOfDay]];
  if (blend >= 1 || from === timeOfDay) return b;
  const t = ease(Math.max(0, blend));
  const mix = (x: number, y: number) => x + (y - x) * t;
  const rgb = (x: Rgb, y: Rgb): Rgb => [mix(x[0], y[0]), mix(x[1], y[1]), mix(x[2], y[2])];
  return {
    tint: rgb(a.tint, b.tint),
    skyTop: rgb(a.skyTop, b.skyTop),
    skyBottom: rgb(a.skyBottom, b.skyBottom),
    dawn: mix(a.dawn, b.dawn),
    sun: mix(a.sun, b.sun),
    moon: mix(a.moon, b.moon),
    stars: mix(a.stars, b.stars),
    lamp: mix(a.lamp, b.lamp),
    pool: rgb(a.pool, b.pool),
    poolAlpha: mix(a.poolAlpha, b.poolAlpha),
  };
}

/** A colour as CSS, with an optional alpha. */
export const rgbCss = ([r, g, b]: Rgb, a = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
