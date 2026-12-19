// How the room is lit for the Time of Day it shows. Pure numbers and colours, so the canvas only has to paint them.
import type { TimeOfDay } from '@/lib/engine';

type Rgb = { r: number; g: number; b: number };
/** A colour laid over the whole scene; `a` is how dark it makes the room. */
export type Shade = Rgb & { a: number };

export interface Lighting {
  shade: Shade;
  /** The window's sky, the hills under it and the sun or moon in it. */
  sky: string;
  hills: string;
  sun: string;
  /** How far the desk lamp is on: 1 at Night. */
  lamp: number;
}

const LOOKS: Record<TimeOfDay, Lighting> = {
  morning: { shade: { r: 70, g: 90, b: 150, a: 0.22 }, sky: '#f4b8a0', hills: '#5e9a6a', sun: '#ffd0a0', lamp: 0 },
  day: { shade: { r: 255, g: 255, b: 255, a: 0 }, sky: '#8fd3f4', hills: '#7cc46a', sun: '#ffe066', lamp: 0 },
  night: { shade: { r: 30, g: 22, b: 80, a: 0.42 }, sky: '#28306b', hills: '#2f5d3a', sun: '#fff4d6', lamp: 1 },
};

/** The lighting `blend` of the way from the Time of Day before (`from`) to `timeOfDay`, as the room plan gives them. */
export function lightingOf({ timeOfDay, from, blend }: { timeOfDay: TimeOfDay; from: TimeOfDay; blend: number }): Lighting {
  const [a, b] = [LOOKS[from], LOOKS[timeOfDay]];
  if (blend >= 1 || from === timeOfDay) return b;
  const mix = (x: number, y: number) => x + (y - x) * blend;
  const hex = (x: string, y: string) => '#' + [1, 3, 5].map((i) => Math.round(mix(parseInt(x.slice(i, i + 2), 16), parseInt(y.slice(i, i + 2), 16))).toString(16).padStart(2, '0')).join('');
  return {
    shade: { r: mix(a.shade.r, b.shade.r), g: mix(a.shade.g, b.shade.g), b: mix(a.shade.b, b.shade.b), a: mix(a.shade.a, b.shade.a) },
    sky: hex(a.sky, b.sky),
    hills: hex(a.hills, b.hills),
    sun: hex(a.sun, b.sun),
    lamp: mix(a.lamp, b.lamp),
  };
}

/** The shade as a CSS colour to fill over the scene. */
export const shadeCss = ({ r, g, b, a }: Shade) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
