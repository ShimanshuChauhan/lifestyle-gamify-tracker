// PROTOTYPE - throwaway. Art style B: 16-bit isometric, two diorama rooms stacked (upstairs and downstairs).
// Shapes are rasterised by hand, one pixel row at a time, so every edge stays crisp.
import { GUITAR, LAYOUT_ONE, O, PLANT, type Scene, effects, put, r } from './art';
import { isoCharacter, isoReader, isoSleeper } from './iso-char';
import type { Pt, Style } from './styles';

const W = 128;
const H = 226;
const OX = 64;
const OY = [46, 156]; // screen y of each room's back corner
const N = 6; // tiles per side

type Ctx = CanvasRenderingContext2D;
type P = [number, number];
const pr = (room: number, gx: number, gy: number, gz = 0): P => [Math.round(OX + (gx - gy) * 10), Math.round(OY[room] + (gx + gy) * 5 - gz * 10)];

function poly(c: Ctx, pts: P[], col: string) {
  const ys = pts.map((p) => p[1]);
  c.fillStyle = col;
  for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
    const sy = y + 0.5;
    let a = Infinity;
    let b = -Infinity;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      if ((p[1] <= sy && q[1] > sy) || (q[1] <= sy && p[1] > sy)) {
        const x = p[0] + ((sy - p[1]) * (q[0] - p[0])) / (q[1] - p[1]);
        a = Math.min(a, x);
        b = Math.max(b, x);
      }
    });
    if (b > a) c.fillRect(Math.round(a), y, Math.round(b) - Math.round(a), 1);
  }
}
function line(c: Ctx, a: P, b: P, col: string) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
  c.fillStyle = col;
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(a[0] + (dx * i) / n), Math.round(a[1] + (dy * i) / n), 1, 1);
}
function face(c: Ctx, pts: P[], fill: string, edge: string | null = O) {
  poly(c, pts, fill);
  if (edge) pts.forEach((p, i) => line(c, p, pts[(i + 1) % pts.length], edge));
}
type Tones = [string, string, string]; // top, left face, right face
function cuboid(c: Ctx, room: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, [top, left, right]: Tones) {
  face(c, [pr(room, x0, y1, z1), pr(room, x1, y1, z1), pr(room, x1, y1, z0), pr(room, x0, y1, z0)], left);
  face(c, [pr(room, x1, y0, z1), pr(room, x1, y1, z1), pr(room, x1, y1, z0), pr(room, x1, y0, z0)], right);
  face(c, [pr(room, x0, y0, z1), pr(room, x1, y0, z1), pr(room, x1, y1, z1), pr(room, x0, y1, z1)], top);
}
const flat = (c: Ctx, room: number, x0: number, x1: number, y0: number, y1: number, fill: string, edge: string | null = O, z = 0) =>
  face(c, [pr(room, x0, y0, z), pr(room, x1, y0, z), pr(room, x1, y1, z), pr(room, x0, y1, z)], fill, edge);
// panels on the two back walls
const onLeft = (c: Ctx, room: number, y0: number, y1: number, z0: number, z1: number, fill: string, edge: string | null = O) =>
  face(c, [pr(room, 0, y0, z1), pr(room, 0, y1, z1), pr(room, 0, y1, z0), pr(room, 0, y0, z0)], fill, edge);
const onRight = (c: Ctx, room: number, x0: number, x1: number, z0: number, z1: number, fill: string, edge: string | null = O) =>
  face(c, [pr(room, x0, 0, z1), pr(room, x1, 0, z1), pr(room, x1, 0, z0), pr(room, x0, 0, z0)], fill, edge);

const WOOD: Tones = ['#cf9460', '#a86f43', '#8a5a33'];
const STEEL: Tones = ['#8d8fa3', '#6c6e84', '#55566a'];

// Footprints on the floor, in tiles: [x0, x1, y0, y1]. They place the furniture, sort it against the Character,
// and keep the Character's routes off it.
type Box = [number, number, number, number];
const BED: Box = [0.2, 2.2, 0.3, 4.1];
const DESK: Box = [3.3, 5.5, 0.5, 1.7];
const STOOL: Box = [4.1, 4.7, 2.2, 2.8];
const STAND: Box = [4.95, 5.65, 4.3, 4.9];
const HATCH: Box = [0.3, 1.3, 4.7, 5.8];
const PLANT_AT: Box = [0.25, 0.85, 0.6, 1.25];
const STAIRS: Box = [5, 5.9, 0.2, 1.4];
// The treadmill stands on the right, its console at the back and the open end of the belt facing the room.
const TREAD: Box = [4.3, 5.7, 2.55, 5.2];
const BELT_Z = 0.35;
// The mat lies on the left, clear of the calendar and the wall board.
const MAT: Box = [0.7, 2.7, 3.4, 5.4];
const MAT_Z = 0.08;
const mid = (b: Box): [number, number] => [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2];

function shell(c: Ctx, room: number) {
  cuboid(c, room, 0, N, 0, N, -0.5, 0, ['#000', '#5c3d28', '#4a3020']);
  onLeft(c, room, 0, N, 0, 4.2, '#f3e4c4');
  onRight(c, room, 0, N, 0, 4.2, '#e2cfa5');
  for (let i = 1; i < N; i++) {
    line(c, pr(room, 0, i, 0.5), pr(room, 0, i, 4.1), '#ead7b0');
    line(c, pr(room, i, 0, 0.5), pr(room, i, 0, 4.1), '#d6c193');
  }
  onLeft(c, room, 0, N, 0, 0.45, '#a86f43');
  onRight(c, room, 0, N, 0, 0.45, '#8a5a33');
  for (let gx = 0; gx < N; gx++) for (let gy = 0; gy < N; gy++) flat(c, room, gx, gx + 1, gy, gy + 1, (gx + gy) % 2 ? '#cc965f' : '#c48c56', null);
  for (let i = 1; i < N; i++) line(c, pr(room, 0, i), pr(room, N, i), '#a57246');
  flat(c, room, 0, N, 0, N, 'rgba(0,0,0,0)');
  line(c, pr(room, 0, 0), pr(room, 0, 0, 4.2), O);
}

function draw(c: Ctx, s: Scene) {
  const { x, y, acting, actT } = s.char;
  const f = (ms: number, n = 2) => Math.floor(s.t / ms) % n;
  r(c, 0, 0, W, H, '#30242f');
  type Item = { key: number; room: number; box?: Box; paint: () => void };
  const items: Item[] = [];
  const keyOf = (room: number, gx: number, gy: number) => OY[room] + (gx + gy) * 5;
  // Something lying flat on the floor is drawn under the Character wherever it stands.
  const add = (room: number, box: Box, paint: () => void, flatOnFloor = false) => {
    const [gx, gy] = mid(box);
    items.push(flatOnFloor ? { key: OY[room], room, paint } : { key: keyOf(room, gx, gy), room, box, paint });
  };

  // ----- upstairs: bedroom and study -----
  shell(c, 0);
  onLeft(c, 0, 1.2, 4.4, 2.0, 3.7, '#fbf0d3');
  onRight(c, 0, 3.5, 5.3, 1.7, 3.6, '#a86f43');
  onRight(c, 0, 3.7, 5.1, 1.9, 3.4, s.evening ? '#28306b' : '#8fd3f4', null);
  if (!s.evening) onRight(c, 0, 3.7, 5.1, 1.9, 2.4, '#7cc46a', null);
  line(c, pr(0, 4.4, 0, 1.9), pr(0, 4.4, 0, 3.4), '#8a5a33');
  line(c, pr(0, 3.7, 0, 2.65), pr(0, 5.1, 0, 2.65), '#8a5a33');
  const sun = pr(0, 4.8, 0, 3.1);
  r(c, sun[0] - 1, sun[1] - 1, 3, 3, s.evening ? '#fff4d6' : '#ffe066');
  // rug and the stair hatch lie flat
  // the rug lies under the stool, so the guitar is played against bare boards
  flat(c, 0, 3.6, 5.0, 1.9, 3.2, '#b4533c');
  flat(c, 0, 3.85, 4.75, 2.15, 2.95, '#e8b06a', null);
  flat(c, 0, 4.05, 4.55, 2.35, 2.75, '#c8603f', null);
  flat(c, 0, 0.3, 1.3, 4.7, 5.8, '#30242f');
  for (const k of [5.0, 5.3, 5.6]) line(c, pr(0, 0.3, k), pr(0, 1.3, k), '#8a5a33');

  const sleeping = acting === 'sleep';
  add(0, BED, () => {
    cuboid(c, 0, 0.2, 2.2, 0.3, 0.5, 0, 1.9, WOOD);
    cuboid(c, 0, 0.2, 2.2, 0.5, 4.1, 0, 0.6, WOOD);
    cuboid(c, 0, 0.2, 2.2, 0.5, 4.1, 0.6, 0.9, ['#f4efe6', '#d9d4cc', '#c9c4bc']);
    const made = sleeping || s.done.sleep;
    cuboid(c, 0, made ? 0.5 : 0.8, made ? 1.9 : 2.1, 0.6, 1.4, 0.9, 1.1, ['#ffffff', '#d9d4e0', '#c9c4d0']);
    const blue: Tones = ['#4f7cac', '#3d6690', '#345a80'];
    if (sleeping) {
      // the blanket first, then the head on the pillow with the blanket's edge tucked under the chin
      const breath = f(650);
      cuboid(c, 0, 0.2, 2.2, 1.45, 4.1, 0.9, 1.2 + breath * 0.08, blue);
      const p = pr(0, 1.2, 1.0, 1.1);
      isoSleeper(c, p[0], p[1] + 5, breath);
    } else if (s.done.sleep) {
      cuboid(c, 0, 0.2, 2.2, 1.6, 4.1, 0.9, 1.05, blue);
      cuboid(c, 0, 0.2, 2.2, 1.6, 1.95, 0.9, 1.08, ['#a9c7e8', '#8fb3d9', '#7fa5cc']);
    } else {
      cuboid(c, 0, 0.3, 2.2, 3.0, 4.1, 0.9, 1.35, blue);
      cuboid(c, 0, 0.9, 1.9, 2.5, 3.1, 0.9, 1.2, blue);
    }
  });

  const reading = acting === 'read';
  add(0, DESK, () => {
    for (const [lx, ly] of [[3.3, 0.5], [5.35, 0.5], [3.3, 1.55], [5.35, 1.55]]) cuboid(c, 0, lx, lx + 0.15, ly, ly + 0.15, 0, 1.1, WOOD);
    cuboid(c, 0, 3.3, 5.5, 0.5, 1.7, 1.1, 1.25, ['#f2c692', '#c08552', '#a86f43']);
    cuboid(c, 0, 4.95, 5.15, 0.75, 0.95, 1.25, 1.9, STEEL);
    const lit = s.evening || reading;
    cuboid(c, 0, 4.75, 5.35, 0.55, 1.15, 1.9, 2.3, lit ? ['#fff7c2', '#ffe066', '#ffd23f'] : ['#f0c078', '#e0a458', '#c98a3a']);
    if (!reading) {
      cuboid(c, 0, 3.6, 4.3, 0.8, 1.3, 1.25, 1.36, ['#d1596a', '#b23a48', '#8a2a38']);
      if (s.done.read) line(c, pr(0, 4.05, 1.3, 1.36), pr(0, 4.05, 1.3, 1.0), '#ffe066');
    }
  });
  add(0, STOOL, () => cuboid(c, 0, 4.1, 4.7, 2.2, 2.8, 0, 0.6, ['#9d83c4', '#7b5ea7', '#5d4585']));
  if (reading) {
    const p = pr(0, 4.4, 2.5, 0.6);
    items.push({ key: keyOf(0, 4.4, 2.5) + 0.05, room: 0, paint: () => isoReader(c, p[0], p[1], s.t) });
  }
  add(0, STAND, () => {
    const p = pr(0, 5.3, 4.6);
    r(c, p[0] - 6, p[1], 12, 2, 'rgba(40,20,30,.25)');
    r(c, p[0] - 5, p[1] - 2, 11, 3, O);
    r(c, p[0] - 4, p[1] - 1, 9, 1, '#8d8fa3');
    r(c, p[0] - 1, p[1] - 14, 3, 13, '#55566a');
    if (acting !== 'guitar') put(c, GUITAR, p[0] - 6, p[1] - 24);
  });

  // ----- downstairs: gym and front door -----
  shell(c, 1);
  const open = acting === 'walk' && actT < 2200;
  onRight(c, 1, 0.6, 2.0, 0, 3.3, '#8a5a33');
  if (open) {
    onRight(c, 1, 0.75, 1.85, 0, 3.15, s.evening ? '#1d1f4d' : '#cfeeff');
    onRight(c, 1, 0.75, 1.85, 0, 0.9, s.evening ? '#2f5d3a' : '#7cc46a', null);
  } else {
    onRight(c, 1, 0.75, 1.85, 0, 3.15, '#b9763f');
    onRight(c, 1, 0.95, 1.65, 1.8, 2.9, '#a36838', '#8a5a33');
    onRight(c, 1, 0.95, 1.65, 0.3, 1.5, '#a36838', '#8a5a33');
    const k = pr(1, 1.72, 0, 1.6);
    r(c, k[0] - 1, k[1] - 1, 2, 2, '#ffe066');
  }
  if (s.showCalendar) {
    onLeft(c, 1, 0.9, 1.9, 2.0, 3.3, '#fffdf5');
    onLeft(c, 1, 0.9, 1.9, 3.0, 3.3, '#d1495b');
  }
  if (s.showBoard) {
    onLeft(c, 1, 2.6, 4.0, 1.8, 3.2, '#d9ac6a', '#8a5a33');
    onLeft(c, 1, 2.9, 3.7, 2.1, 2.9, s.done.generic ? '#b9e4a8' : '#ffe066');
  }
  flat(c, 1, 0.6, 2.0, 0.1, 1.0, '#6b8f71');
  if (acting !== 'walk') for (const sx of [0.8, 1.4]) cuboid(c, 1, sx, sx + 0.35, 0.35, 0.8, 0, 0.15, ['#ff7a85', '#e63946', '#b82a36']);

  add(1, PLANT_AT, () => {
    const p = pr(1, 0.55, 0.95);
    r(c, p[0] - 5, p[1], 10, 2, 'rgba(40,20,30,.25)');
    put(c, PLANT, p[0] - 7, p[1] - 13);
  });
  const running = acting === 'treadmill';
  add(1, TREAD, () => {
    const [x0, x1, y0, y1] = TREAD;
    const z = BELT_Z;
    cuboid(c, 1, x0, x1, y0, y1, 0, z, ['#55566a', '#3a3a46', '#2f2f3a']);
    flat(c, 1, x0 + 0.2, x1 - 0.2, y0 + 0.4, y1 - 0.2, '#30303c', O, z);
    const off = running ? (s.t / 180) % 0.6 : 0;
    for (let k = y0 + 0.5 + off; k < y1 - 0.2; k += 0.6) line(c, pr(1, x0 + 0.25, k, z), pr(1, x1 - 0.25, k, z), '#55566a');
    cuboid(c, 1, x0, x0 + 0.15, y0, y0 + 0.15, z, 2.0, STEEL);
    cuboid(c, 1, x1 - 0.15, x1, y0, y0 + 0.15, z, 2.0, STEEL);
    cuboid(c, 1, x0, x1, y0 - 0.05, y0 + 0.25, 2.0, 2.5, ['#55566a', '#3a3a46', '#2f2f3a']);
    face(c, [pr(1, x0 + 0.2, y0 + 0.25, 2.4), pr(1, x1 - 0.2, y0 + 0.25, 2.4), pr(1, x1 - 0.2, y0 + 0.25, 2.1), pr(1, x0 + 0.2, y0 + 0.25, 2.1)], running ? '#7cfc8a' : '#3d5a4a');
    if (s.done.treadmill && !running) cuboid(c, 1, x1 - 0.2, x1 + 0.1, y0 + 0.1, y0 + 0.5, 1.3, 2.05, ['#ffffff', '#f4efe6', '#d9d4cc']);
  });
  const meditating = acting === 'meditate';
  add(1, MAT, () => {
    const [x0, x1, y0, y1] = MAT;
    const purple: Tones = ['#7b5ea7', '#5d4585', '#4d3972'];
    const cushion: Tones = ['#f0a25a', '#c97a3a', '#b56f2c'];
    if (s.done.meditate && !meditating) {
      // rolled up at the back of where the mat lies, the cushion beside it
      cuboid(c, 1, x0 + 0.2, x1 - 0.2, y0 + 0.2, y0 + 0.7, 0, 0.5, purple);
      cuboid(c, 1, x0 + 0.8, x0 + 1.1, y0 + 0.18, y0 + 0.72, 0, 0.52, cushion);
    } else {
      cuboid(c, 1, x0, x1, y0, y1, 0, MAT_Z, purple);
      flat(c, 1, x0 + 0.2, x1 - 0.2, y0 + 0.2, y1 - 0.2, '#9d83c4', null, MAT_Z);
      flat(c, 1, x0 + 0.3, x1 - 0.3, y0 + 0.3, y1 - 0.3, '#7b5ea7', null, MAT_Z);
      if (!meditating) cuboid(c, 1, x0 + 0.6, x1 - 0.6, y0 + 0.6, y1 - 0.6, MAT_Z, 0.32, cushion);
    }
  }, meditating || !s.done.meditate);
  add(1, STAIRS, () => {
    cuboid(c, 1, 5, 5.9, 0.2, 0.6, 0, 0.9, WOOD);
    cuboid(c, 1, 5, 5.9, 0.6, 1.0, 0, 0.6, WOOD);
    cuboid(c, 1, 5, 5.9, 1.0, 1.4, 0, 0.3, WOOD);
  });

  if (!s.hideChar && acting !== 'read') items.push({ key: charKey(items, { x, y }), room: roomOfPt({ x, y }), paint: () => isoCharacter(c, s) });
  items.sort((a, b) => a.key - b.key).forEach((i) => i.paint());

  // Reuse the shared particles; they only need to know where the pillow and the doorway are.
  const pillow = pr(0, 1.2, 1.0, 1.1);
  const doorway = pr(1, 1.3, 0, 1.0);
  // Flat out on the floor, the tired dots rise from the head rather than from above where it would stand.
  const lying = !acting && !s.char.moving && s.mood === 'exhausted';
  const fx = lying ? { ...s, char: { ...s.char, x: x - 23, y: y + 8 } } : s;
  effects(c, fx, { ...LAYOUT_ONE, off: { ...LAYOUT_ONE.off, bed: [pillow[0] - 26, pillow[1] - 62], door: [doorway[0] - 111, doorway[1] - 46] } });
  if (s.evening) r(c, 0, 0, W, H, 'rgba(30,22,80,0.42)');
}

const at = (room: number, gx: number, gy: number, gz = 0): Pt => {
  const p = pr(room, gx, gy, gz);
  return { x: p[0], y: p[1] };
};
const roomOfPt = (p: Pt) => (p.y < 112 ? 0 : 1);

// ---------- walking round the furniture ----------
// A point on the floor plan: room, tiles across, tiles down, height (on the belt or the mat).
type G = { room: number; x: number; y: number; z: number };
const g = (room: number, x: number, y: number, z = 0): G => ({ room, x, y, z });
const toPt = (p: G): Pt => at(p.room, p.x, p.y, p.z);
const inside = (b: Box, x: number, y: number, m = 0) => x > b[0] - m && x < b[1] + m && y > b[2] - m && y < b[3] + m;
// Things the Character uses from inside: it gets on and off by these waypoints (outside first), never through the side.
type Dock = { room: number; box: Box; way: G[] };
const DOCKS: Dock[] = [
  { room: 1, box: TREAD, way: [g(1, 5.0, 5.65), g(1, 5.0, 4.95, BELT_Z), g(1, 5.0, 3.7, BELT_Z)] },
  { room: 1, box: MAT, way: [g(1, 3.1, 4.4), g(1, 1.7, 4.4, MAT_Z)] },
  { room: 0, box: HATCH, way: [g(0, 1.75, 5.25), g(0, 0.8, 5.25)] },
];
const SOLID: Box[][] = [
  [BED, DESK, STOOL, STAND, HATCH],
  [PLANT_AT, TREAD, MAT, STAIRS],
];
const toG = (p: Pt): G => {
  const room = roomOfPt(p);
  const d = (p.x - OX) / 10;
  const at0 = (z: number) => {
    const s = (p.y - OY[room]) / 5 + 2 * z;
    return g(room, (s + d) / 2, (s - d) / 2, z);
  };
  const flat0 = at0(0);
  const dock = DOCKS.find((k) => k.room === room && inside(k.box, flat0.x, flat0.y));
  return dock ? at0(dock.way[dock.way.length - 1].z) : flat0;
};

const R = 0.32; // how far the Character's feet keep from furniture
// Does the segment a-b pass through the inside of box b? (Liang-Barsky; touching an edge is fine.)
function crosses(a: G, b: G, [x0, x1, y0, y1]: Box) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
    if (p === 0) {
      if (q <= 0) return false;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
    if (t0 >= t1) return false;
  }
  return t1 - t0 > 1e-6;
}
function clear(room: number, a: G, b: G) {
  return SOLID[room].every((box) => {
    // an end that stands close to a piece of furniture only has to miss the furniture itself
    const near = inside(box, a.x, a.y, R) || inside(box, b.x, b.y, R);
    const m = near ? 0 : R;
    return !crosses(a, b, [box[0] - m, box[1] + m, box[2] - m, box[3] + m]);
  });
}
// Shortest way across one room's floor: straight lines between the corners of the furniture.
function plan(a: G, b: G): G[] {
  const room = a.room;
  const m = R + 0.03;
  const nodes: G[] = [a, b];
  for (const box of SOLID[room])
    for (const x of [box[0] - m, box[1] + m])
      for (const y of [box[2] - m, box[3] + m])
        if (x > 0.3 && x < N - 0.3 && y > 0.3 && y < N - 0.3 && !SOLID[room].some((o) => inside(o, x, y, R))) nodes.push(g(room, x, y));
  const dist = nodes.map(() => Infinity);
  const prev = nodes.map(() => -1);
  const done = nodes.map(() => false);
  dist[0] = 0;
  for (;;) {
    let i = -1;
    nodes.forEach((_, k) => !done[k] && dist[k] < Infinity && (i < 0 || dist[k] < dist[i]) && (i = k));
    if (i < 0 || i === 1) break;
    done[i] = true;
    nodes.forEach((n, k) => {
      if (done[k] || !clear(room, nodes[i], n)) return;
      const d = dist[i] + Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y);
      if (d < dist[k]) (dist[k] = d), (prev[k] = i);
    });
  }
  if (prev[1] < 0) return [b];
  const path: G[] = [];
  for (let k = 1; k > 0; k = prev[k]) path.unshift(nodes[k]);
  return path;
}
// Within one room: off whatever it is using, across the floor, onto the next thing by its open side.
function leg(a: G, b: G): G[] {
  const out: G[] = [];
  let from = a;
  const off = DOCKS.find((k) => k.room === a.room && inside(k.box, a.x, a.y));
  if (off) {
    out.push(...off.way.slice(0, -1).reverse());
    from = off.way[0];
  }
  const on = DOCKS.find((k) => k.room === b.room && inside(k.box, b.x, b.y));
  const to = on ? on.way[0] : b;
  out.push(...plan(from, to));
  if (on) out.push(...on.way.slice(1, -1), b);
  return out;
}
// The two rooms are joined by the stairs: walk into the hatch upstairs, come out at the foot of the stairs below.
const STAIR_ENDS = [g(0, 0.8, 5.25), g(1, 5.45, 1.85)];
function route(from: Pt, to: Pt): Pt[] {
  const a = toG(from);
  const b = toG(to);
  if (a.room === b.room) return leg(a, b).map(toPt);
  const up = STAIR_ENDS[a.room];
  const down = STAIR_ENDS[b.room];
  return [...leg(a, up).map(toPt), { ...toPt(down), warp: true }, ...leg(down, b).map(toPt)];
}

// Draw order for the Character: after everything it stands in front of, before everything it stands behind.
function charKey(items: { key: number; room: number; box?: Box }[], p: Pt) {
  const c = toG(p);
  const m = 0.2;
  let lo = -Infinity;
  let hi = Infinity;
  for (const it of items) {
    if (!it.box || it.room !== c.room) continue;
    const [x0, x1, y0, y1] = it.box;
    if (inside(it.box, c.x, c.y) || c.x - m >= x1 || c.y - m >= y1) lo = Math.max(lo, it.key);
    else if (c.x + m <= x0 || c.y + m <= y0) hi = Math.min(hi, it.key);
  }
  if (lo >= hi) return lo + 0.01;
  return Math.min(Math.max(p.y, lo + 0.01), hi - 0.01);
}

// Screen box of a piece of furniture, for its tap area.
const hitOf = (room: number, [x0, x1, y0, y1]: Box, z1: number, pad = 1): [number, number, number, number] => {
  const l = pr(room, x0, y1)[0] - pad;
  const rr = pr(room, x1, y0)[0] + pad;
  const t = pr(room, x0, y0, z1)[1] - pad;
  const b = pr(room, x1, y1)[1] + pad;
  return [l, t, rr - l, b - t];
};

export const ISO: Style = {
  w: W,
  h: H,
  bg: '#30242f',
  charBox: [16, 26],
  home: at(1, 2.7, 2.6),
  spot: {
    sleep: at(0, 2.8, 2.6),
    read: at(0, 4.4, 3.15),
    guitar: at(0, 4.1, 5.1),
    walk: at(1, 1.3, 0.8),
    treadmill: toPt(DOCKS[0].way[2]),
    meditate: toPt(DOCKS[1].way[1]),
    generic: at(1, 2.7, 2.6),
  },
  target: {
    sleep: { hit: [24, 30, 58, 48], label: [36, 84] },
    read: { hit: [78, 44, 42, 42], label: [104, 93] },
    guitar: { hit: [63, 72, 16, 26], label: [74, 101] },
    walk: { hit: [68, 126, 20, 46], label: [84, 120] },
    treadmill: { hit: hitOf(1, TREAD, 2.5), label: [78, 212] },
    meditate: { hit: hitOf(1, MAT, 0.4), label: [36, 199] },
    generic: { hit: [23, 138, 16, 23], label: [28, 134] },
  },
  poster: { box: [21, 33, 30, 16], skew: 'skewY(-26.57deg)' },
  calendar: { hit: [44, 128, 12, 20], label: [52, 125] },
  route,
  draw,
};
