// PROTOTYPE - throwaway. What every art style provides, so the same screen can be drawn three ways.
import type { Action, Scene } from './art';

export type Pt = { x: number; y: number; warp?: boolean };
export type Rect = [number, number, number, number];
export type Style = {
  w: number;
  h: number;
  bg: string;
  charBox: [number, number];
  home: Pt;
  spot: Record<Action, Pt>;
  target: Record<Action, { hit: Rect; label: [number, number] }>;
  poster: { box: Rect; skew?: string };
  calendar: { hit: Rect; label: [number, number] };
  // Waypoints from one place to another, for rooms the Character cannot cross in a straight line.
  route?: (from: Pt, to: Pt) => Pt[];
  draw: (c: CanvasRenderingContext2D, s: Scene) => void;
};
