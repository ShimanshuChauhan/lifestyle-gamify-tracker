// PROTOTYPE - throwaway. Placeholder art for the one top-down bedroom, drawn in code at 180×320 art pixels.
// In the real build the room and furniture are PNG layers; only the lighting, the window sky and the Character
// stay in code. Here everything is code so the layout and the lighting can be judged before any art exists.
import type { Light, ObjectAction, RoomPlan, TimeOfDay } from './plan';

export const W = 180;
export const H = 320;

type Ctx = CanvasRenderingContext2D;
type Rect = { x: number; y: number; w: number; h: number };

/** Where every object sits, in art pixels. Also used for the HTML tap targets. */
export const SPOT: Record<ObjectAction | 'board' | 'poster' | 'calendar' | 'nightstand' | 'window' | 'desk' | 'door', Rect> = {
  calendar: { x: 6, y: 12, w: 18, h: 22 },
  window: { x: 30, y: 6, w: 48, h: 38 },
  poster: { x: 84, y: 8, w: 20, h: 28 },
  board: { x: 108, y: 8, w: 30, h: 24 },
  read: { x: 142, y: 0, w: 34, h: 62 },
  desk: { x: 104, y: 40, w: 36, h: 30 },
  sleep: { x: 4, y: 52, w: 46, h: 90 },
  nightstand: { x: 52, y: 54, w: 18, h: 22 },
  meditate: { x: 76, y: 182, w: 20, h: 16 },
  guitar: { x: 150, y: 114, w: 24, h: 54 },
  treadmill: { x: 94, y: 266, w: 80, h: 36 },
  door: { x: 22, y: 300, w: 34, h: 20 },
  walk: { x: 58, y: 286, w: 20, h: 12 },
};
/** The window glass, where the sky is drawn. */
const GLASS = { x: 33, y: 9, w: 42, h: 32 };
const LAMP = { x: 135, y: 38 };

// ---------------- colour helpers ----------------

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const css = ([r, g, b]: RGB, a = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** While drawing a not-Due-now object, colours are pulled toward a dull navy. */
let DIM = 0;
const DIM_TO: RGB = [34, 36, 62];

const O = '#2a1f2d'; // outline
const r = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = DIM && col[0] === '#' ? css(mix(hex(col), DIM_TO, DIM)) : col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string) => {
  r(c, x, y, w, h, O);
  r(c, x + 1, y + 1, w - 2, h - 2, fill);
};
/** A filled ellipse drawn as whole-pixel rows, so its edge stays crisp. */
function disc(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    if (half > 0) r(c, cx - half, cy + y, half * 2, 1, col);
  }
}

// ---------------- lighting ----------------

type Look = {
  /** Multiplied over the whole room. */
  tint: RGB;
  skyTop: RGB;
  skyBottom: RGB;
  stars: number;
  lamp: number;
  /** The light pool the window throws on the floor. */
  pool: RGB;
  poolAlpha: number;
};
export const LOOKS: Record<TimeOfDay, Look> = {
  morning: { tint: [150, 160, 212], skyTop: [58, 72, 140], skyBottom: [240, 160, 128], stars: 0.25, lamp: 0, pool: [255, 190, 170], poolAlpha: 0.1 },
  day: { tint: [255, 250, 238], skyTop: [92, 170, 240], skyBottom: [196, 232, 255], stars: 0, lamp: 0, pool: [255, 240, 190], poolAlpha: 0.2 },
  night: { tint: [92, 104, 214], skyTop: [10, 16, 52], skyBottom: [34, 46, 104], stars: 1, lamp: 1, pool: [150, 170, 255], poolAlpha: 0.07 },
};
const ease = (t: number) => t * t * (3 - 2 * t);
function lookAt(l: Light): Look {
  const a = LOOKS[l.from];
  const b = LOOKS[l.to];
  const t = ease(l.blend);
  return {
    tint: mix(a.tint, b.tint, t),
    skyTop: mix(a.skyTop, b.skyTop, t),
    skyBottom: mix(a.skyBottom, b.skyBottom, t),
    stars: lerp(a.stars, b.stars, t),
    lamp: lerp(a.lamp, b.lamp, t),
    pool: mix(a.pool, b.pool, t),
    poolAlpha: lerp(a.poolAlpha, b.poolAlpha, t),
  };
}

const STARS = [[3, 3], [9, 7], [15, 2], [22, 5], [28, 9], [35, 4], [39, 12], [6, 14], [18, 12], [31, 15], [12, 19], [25, 18]];

function sky(c: Ctx, look: Look, l: Light, t: number) {
  const { x, y, w, h } = GLASS;
  const bands = 8;
  for (let i = 0; i < bands; i++) {
    const y0 = y + Math.floor((h * i) / bands);
    const y1 = y + Math.floor((h * (i + 1)) / bands);
    r(c, x, y0, w, y1 - y0, css(mix(look.skyTop, look.skyBottom, i / (bands - 1))));
  }
  // Sun and moon fade with the looks that have them.
  const wt = (tod: TimeOfDay) => (l.from === tod ? 1 - ease(l.blend) : 0) + (l.to === tod ? ease(l.blend) : 0);
  const moon = wt('night');
  const sun = wt('day');
  const dawn = wt('morning');
  if (moon > 0) {
    c.globalAlpha = moon;
    disc(c, x + 32, y + 8, 4, 4, '#f4ecc8');
    r(c, x + 30, y + 6, 2, 2, '#d8cfa4');
    c.globalAlpha = 1;
  }
  if (sun > 0) {
    c.globalAlpha = sun;
    disc(c, x + 10, y + 8, 4, 4, '#fff3b0');
    c.globalAlpha = 1;
  }
  if (dawn > 0) {
    c.globalAlpha = dawn;
    disc(c, x + 22, y + h - 5, 6, 4, '#ffd08a');
    c.globalAlpha = 1;
  }
  if (look.stars > 0) {
    for (const [sx, sy] of STARS) {
      const tw = 0.55 + 0.45 * Math.sin(t / 700 + sx * 1.7);
      c.globalAlpha = look.stars * tw;
      r(c, x + sx, y + sy, 1, 1, '#ffffff');
    }
    c.globalAlpha = 1;
  }
  // Clouds by day.
  if (sun > 0) {
    c.globalAlpha = sun * 0.9;
    const cx = x + ((t / 400) % (w + 20)) - 14;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    r(c, cx, y + 14, 12, 3, '#ffffff');
    r(c, cx + 3, y + 12, 6, 2, '#ffffff');
    c.restore();
    c.globalAlpha = 1;
  }
  // Rooftops and trees along the bottom of the window.
  const ground = css(mix(look.skyTop, [8, 10, 24], 0.65));
  r(c, x, y + h - 4, w, 4, ground);
  r(c, x + 2, y + h - 8, 7, 4, ground);
  r(c, x + 14, y + h - 10, 9, 6, ground);
  r(c, x + 30, y + h - 7, 10, 3, ground);
  if (look.lamp > 0) {
    // Lit windows in the town at night.
    c.globalAlpha = look.lamp;
    r(c, x + 16, y + h - 8, 1, 1, '#ffd27a');
    r(c, x + 20, y + h - 8, 1, 1, '#ffd27a');
    r(c, x + 33, y + h - 6, 1, 1, '#ffd27a');
    c.globalAlpha = 1;
  }
}

// ---------------- the room ----------------

function wallAndFloor(c: Ctx) {
  r(c, 0, 0, W, 48, '#7f9ee0'); // wall
  r(c, 0, 0, W, 2, '#5a74b4');
  for (let x = 6; x < W; x += 12) r(c, x, 4, 1, 42, '#7593d6'); // faint wallpaper stripes
  r(c, 0, 46, W, 2, '#5a74b4'); // skirting
  r(c, 0, 48, W, 4, '#6a5040');
  // Floor planks.
  r(c, 0, 52, W, 252, '#b38962');
  for (let y = 52, row = 0; y < 304; y += 10, row++) {
    r(c, 0, y, W, 1, '#94694a');
    for (let x = (row % 3) * 22 + 8; x < W; x += 60) r(c, x, y, 1, 10, '#94694a');
    if (row % 2) r(c, 0, y + 1, W, 1, '#bd9470');
  }
  // Bottom wall with the door.
  r(c, 0, 304, W, 16, '#6a83c4');
  r(c, 0, 302, W, 2, '#4f6299');
}

function windowFrame(c: Ctx, frame = '#6b4a32', hi = '#8a6343') {
  const { x, y, w, h } = SPOT.window;
  r(c, x, y, w, 3, frame);
  r(c, x, y + h - 3, w, 3, frame);
  r(c, x, y, 3, h, frame);
  r(c, x + w - 3, y, 3, h, frame);
  r(c, x + w / 2 - 1, y, 2, h, frame); // muntins
  r(c, x, y + h / 2 - 1, w, 2, frame);
  r(c, x - 1, y + h - 1, w + 2, 2, hi); // sill
}

function calendar(c: Ctx) {
  const { x, y } = SPOT.calendar;
  box(c, x, y, 18, 22, '#f5efe0');
  r(c, x + 1, y + 1, 16, 5, '#d1495b');
  r(c, x + 5, y - 1, 1, 3, O);
  r(c, x + 12, y - 1, 1, 3, O);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) r(c, x + 2 + i * 4, y + 8 + j * 4, 2, 2, i + j * 4 === 9 ? '#d1495b' : '#b9b0a0');
}

function poster(c: Ctx, count: number) {
  const { x, y } = SPOT.poster;
  box(c, x, y, 20, 28, '#2e3a6e');
  r(c, x + 2, y + 2, 16, 3, '#f08a2c');
  // a mountain and flag: "keep your promises"
  for (let i = 0; i < 7; i++) r(c, x + 10 - i, y + 10 + i, i * 2 + 1, 1, '#8fd3f4');
  r(c, x + 10, y + 6, 1, 5, '#f3ead2');
  r(c, x + 11, y + 6, 3, 2, '#f08a2c');
  for (let i = 0; i < count; i++) r(c, x + 3 + i * 4, y + 21, 2, 2, '#ffe066');
  r(c, x + 9, y + 1, 2, 1, '#c9c2b0');
}

function board(c: Ctx, notes: RoomPlan['notes']) {
  const { x, y, w, h } = SPOT.board;
  box(c, x, y, w, h, '#c08a52');
  r(c, x + 1, y + 1, w - 2, 1, '#a0703e');
  const colours = ['#ffe066', '#8fd3f4', '#f7a1c4', '#a8e6a1', '#f6c28b'];
  notes.slice(0, 6).forEach((n, i) => {
    DIM = n.dueNow ? 0 : 0.6;
    const nx = x + 3 + (i % 3) * 9;
    const ny = y + 3 + Math.floor(i / 3) * 10;
    r(c, nx, ny, 7, 8, colours[i % colours.length]);
    r(c, nx, ny + 7, 7, 1, 'rgba(0,0,0,0.2)');
    r(c, nx + 1, ny + 3, 5, 1, '#9a8f7a');
    r(c, nx + 1, ny + 5, 3, 1, '#9a8f7a');
    r(c, nx + 3, ny, 1, 1, '#d1495b'); // pin
    DIM = 0;
  });
}

function bookshelf(c: Ctx) {
  const { x, y, w, h } = SPOT.read;
  box(c, x, y, w, h, '#7a5234');
  r(c, x + 1, y + h - 6, w - 2, 5, '#5e3d25'); // base, nearer to us
  const spines = ['#d1495b', '#4f7cac', '#e0a82e', '#2f7d3b', '#8a5a9e', '#f3ead2', '#c96b3b'];
  for (let s = 0; s < 4; s++) {
    const sy = y + 3 + s * 13;
    r(c, x + 2, sy, w - 4, 11, '#4a2f1d');
    let bx = x + 3;
    let k = s * 3;
    while (bx < x + w - 4) {
      const bw = 2 + ((k * 7) % 3);
      const bh = 7 + ((k * 5) % 4);
      r(c, bx, sy + 11 - bh, bw, bh, spines[k % spines.length]);
      bx += bw + 1;
      k++;
    }
    r(c, x + 2, sy + 11, w - 4, 2, '#7a5234');
  }
}

function desk(c: Ctx) {
  const { x, y } = SPOT.desk;
  // A top surface seen from above, then its front edge and legs.
  r(c, x, y + 6, 36, 16, O);
  r(c, x + 1, y + 7, 34, 13, '#9c6b45');
  r(c, x + 1, y + 20, 34, 4, '#7a5234');
  r(c, x + 2, y + 24, 3, 6, '#5e3d25');
  r(c, x + 31, y + 24, 3, 6, '#5e3d25');
  // Laptop and a mug.
  box(c, x + 8, y + 9, 14, 9, '#3b3f55');
  r(c, x + 9, y + 10, 12, 5, '#5e7fb8');
  r(c, x + 25, y + 12, 4, 4, '#f3ead2');
  // Desk lamp (lit at Night in the lighting pass).
  r(c, LAMP.x - 1, LAMP.y + 6, 3, 8, '#3b3f55');
  box(c, LAMP.x - 4, LAMP.y, 9, 7, '#e0a82e');
}

function chair(c: Ctx) {
  const x = 114;
  const y = 72;
  box(c, x, y, 16, 12, '#4f6db0');
  r(c, x + 1, y + 10, 14, 2, '#3a5290');
  r(c, x + 2, y + 12, 2, 4, '#3b3f55');
  r(c, x + 12, y + 12, 2, 4, '#3b3f55');
}

function bed(c: Ctx, occupied: boolean) {
  const { x, y, w, h } = SPOT.sleep;
  box(c, x, y, w, h, '#6b4a32'); // frame
  r(c, x + 1, y + 1, w - 2, 6, '#8a6343'); // headboard
  box(c, x + 3, y + 8, w - 6, h - 12, '#e8eef8'); // mattress
  // Pillow
  box(c, x + 7, y + 10, w - 14, 12, '#ffffff');
  r(c, x + 8, y + 19, w - 16, 2, '#cfd8ea');
  // Blanket: orange checks like the reference.
  const by = occupied ? y + 26 : y + 30;
  for (let j = 0; by + j * 5 < y + h - 4; j++)
    for (let i = 0; i < 8; i++) r(c, x + 3 + i * 5, by + j * 5, i === 7 ? w - 41 : 5, Math.min(5, y + h - 4 - (by + j * 5)), (i + j) % 2 ? '#d9783a' : '#c4612b');
  r(c, x + 3, by, w - 6, 2, '#f0a060'); // fold
  if (occupied) {
    // The shape of a body under the blanket.
    r(c, x + 14, by + 6, 18, 1, '#a94f22');
    r(c, x + 12, by + 36, 22, 1, '#a94f22');
  }
}

function nightstand(c: Ctx) {
  const { x, y } = SPOT.nightstand;
  box(c, x, y, 18, 20, '#7a5234');
  r(c, x + 1, y + 1, 16, 8, '#9c6b45');
  r(c, x + 2, y + 13, 14, 1, '#5e3d25');
  r(c, x + 8, y + 15, 2, 1, '#e0a82e');
  // Alarm clock.
  box(c, x + 4, y + 2, 10, 6, '#3b3f55');
  r(c, x + 6, y + 4, 2, 2, '#ff5a5a');
  r(c, x + 10, y + 4, 2, 2, '#ff5a5a');
}

function rug(c: Ctx) {
  disc(c, 86, 192, 41, 29, '#1e5a62');
  disc(c, 86, 192, 39, 27, '#2f8a8c');
  disc(c, 86, 192, 33, 22, '#267a7d');
  disc(c, 86, 192, 31, 20, '#2f8a8c');
}

function cushion(c: Ctx) {
  const cx = 86;
  const cy = 190;
  disc(c, cx, cy + 1, 9, 6, '#4a2f60');
  disc(c, cx, cy, 8, 5, '#8a5a9e');
  disc(c, cx, cy - 1, 4, 2, '#a679b8');
}

function guitar(c: Ctx) {
  const x = 162;
  const y = 116;
  // Stand.
  r(c, x - 7, y + 48, 14, 2, '#3b3f55');
  r(c, x - 1, y + 30, 2, 18, '#3b3f55');
  // Neck and headstock.
  r(c, x - 1, y, 3, 22, '#5e3d25');
  box(c, x - 2, y - 2, 5, 6, '#3d2616');
  // Body.
  disc(c, x, y + 30, 8, 7, O);
  disc(c, x, y + 30, 7, 6, '#d98f3a');
  disc(c, x, y + 22, 6, 5, O);
  disc(c, x, y + 22, 5, 4, '#d98f3a');
  disc(c, x, y + 25, 2, 2, '#3d2616');
  r(c, x - 3, y + 32, 7, 1, '#3d2616');
  r(c, x, y + 3, 1, 28, '#e8e0c8');
}

function treadmill(c: Ctx, t: number, running: boolean) {
  const { x, y } = SPOT.treadmill;
  box(c, x, y + 8, 70, 24, '#4a4e66'); // deck
  r(c, x + 3, y + 11, 64, 18, '#1f2130'); // belt
  const off = running ? Math.floor(t / 80) % 6 : 0;
  for (let i = 0; i < 64; i += 6) r(c, x + 3 + ((i + off) % 64), y + 11, 1, 18, '#2c2f42');
  // Console at the end.
  box(c, x + 70, y, 10, 34, '#5b607d');
  r(c, x + 72, y + 4, 6, 4, '#8fe3a1');
  r(c, x + 72, y + 12, 6, 2, '#3b3f55');
  r(c, x + 66, y + 6, 4, 2, '#3b3f55'); // handrail
  r(c, x + 66, y + 30, 4, 2, '#3b3f55');
}

function door(c: Ctx) {
  const { x, y, w, h } = SPOT.door;
  r(c, x - 2, y, w + 4, h, '#4a3322');
  r(c, x, y + 2, w, h - 2, '#7a5234');
  r(c, x + 3, y + 5, w - 6, 5, '#6b4a32');
  r(c, x + 3, y + 12, w - 6, 6, '#6b4a32');
  r(c, x + w - 6, y + 10, 2, 2, '#e0a82e');
  r(c, x - 4, y - 6, w + 8, 4, '#a07a58'); // doormat
}

function shoes(c: Ctx) {
  const { x, y } = SPOT.walk;
  for (const [dx, dy] of [[1, 1], [10, 3]]) {
    r(c, x + dx, y + dy, 8, 5, O);
    r(c, x + dx + 1, y + dy + 1, 6, 3, '#d1495b');
    r(c, x + dx + 1, y + dy + 3, 6, 1, '#f3ead2');
    r(c, x + dx + 2, y + dy + 1, 2, 1, '#f3ead2');
  }
}

// ---------------- the Character (placeholder) ----------------

const SKIN = '#f2c29b';
const HAIR = '#2b2f4a';
const SHIRT = '#3f5bb5';
const PANTS = '#3a3550';

function charMorning(c: Ctx, t: number) {
  // Standing beside the bed, stretching: arms up, then out.
  const x = 62;
  const y = 136;
  const up = Math.floor(t / 650) % 2 === 0;
  disc(c, x, y, 6, 2, 'rgba(0,0,0,0.25)');
  r(c, x - 3, y - 7, 2, 7, PANTS);
  r(c, x + 1, y - 7, 2, 7, PANTS);
  box(c, x - 4, y - 15, 8, 9, SHIRT);
  if (up) {
    r(c, x - 6, y - 25, 2, 11, SKIN);
    r(c, x + 4, y - 25, 2, 11, SKIN);
  } else {
    r(c, x - 9, y - 14, 5, 2, SKIN);
    r(c, x + 4, y - 14, 5, 2, SKIN);
  }
  const hy = y - 23 - (up ? 1 : 0);
  box(c, x - 4, hy, 8, 8, SKIN);
  r(c, x - 4, hy - 1, 8, 4, HAIR);
  r(c, x - 4, hy + 2, 1, 3, HAIR);
  r(c, x + 3, hy + 2, 1, 3, HAIR);
  if (up) {
    // A yawn.
    r(c, x - 1, hy + 5, 2, 2, '#8a3a3a');
  } else {
    r(c, x - 2, hy + 4, 1, 1, O);
    r(c, x + 1, hy + 4, 1, 1, O);
  }
}

function charDay(c: Ctx, t: number) {
  // Seated at the desk, seen from behind, typing.
  const x = 122;
  const bob = Math.floor(t / 420) % 2;
  r(c, x - 9, 60, 3, 6, SKIN);
  r(c, x + 6, 60, 3, 6, SKIN);
  box(c, x - 7, 64, 14, 10, SHIRT);
  r(c, x - 6, 72, 12, 1, '#2c4290');
  box(c, x - 5, 55 + bob, 10, 9, HAIR);
  r(c, x - 3, 56 + bob, 4, 1, '#454a70');
}

function charNight(c: Ctx) {
  // In bed, head on the pillow, holding a phone.
  const { x, y } = SPOT.sleep;
  const hx = x + 17;
  const hy = y + 12;
  box(c, hx, hy, 12, 11, SKIN);
  r(c, hx, hy - 1, 12, 5, HAIR);
  r(c, hx + 3, hy + 7, 1, 1, O);
  r(c, hx + 8, hy + 7, 1, 1, O);
  // Arms over the blanket, phone held up.
  r(c, hx - 1, hy + 15, 4, 3, SKIN);
  r(c, hx + 9, hy + 15, 4, 3, SKIN);
  box(c, hx + 3, hy + 13, 6, 6, '#1f2130');
  r(c, hx + 4, hy + 14, 4, 4, '#9fe3ff');
}

// ---------------- the frame ----------------

export type Frame = { plan: RoomPlan; t: number; yesterday: boolean; commitments: number };

export function draw(c: Ctx, { plan, t, yesterday, commitments }: Frame) {
  c.imageSmoothingEnabled = false;
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  const look = lookAt(plan.light);
  const pose: TimeOfDay = plan.timeOfDay;
  const o = plan.objects;
  const dimFor = (a: ObjectAction) => (o[a] && !o[a]!.dueNow ? 0.55 : 0);

  wallAndFloor(c);
  calendar(c);
  poster(c, commitments);
  board(c, plan.notes);
  DIM = dimFor('read');
  bookshelf(c);
  DIM = 0;
  desk(c);
  chair(c);
  if (pose === 'day') charDay(c, t);
  DIM = dimFor('sleep');
  bed(c, pose === 'night');
  DIM = 0;
  if (pose === 'night') charNight(c);
  nightstand(c);
  rug(c);
  DIM = dimFor('meditate');
  cushion(c);
  DIM = dimFor('guitar');
  guitar(c);
  DIM = dimFor('treadmill');
  treadmill(c, t, false);
  DIM = 0;
  door(c);
  DIM = dimFor('walk');
  shoes(c);
  DIM = 0;
  if (pose === 'morning') charMorning(c, t);

  // Window pool (added light), before the tint so the tint colours it.
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = css(look.pool, look.poolAlpha);
  for (let y = 52; y < 120; y++) {
    const k = (y - 52) / 68;
    c.fillRect(Math.round(52 + k * 22), y, Math.round(26 + k * 14), 1);
  }

  // Lighting tint over the whole room.
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = css(look.tint);
  c.fillRect(0, 0, W, H);

  // The lamp at Night: warm glow in whole-pixel rings, and its bulb.
  c.globalCompositeOperation = 'lighter';
  if (look.lamp > 0) {
    const rings: [number, number][] = [[70, 0.05], [50, 0.06], [32, 0.08], [16, 0.12]];
    for (const [rad, a] of rings) {
      c.globalAlpha = a * look.lamp;
      disc(c, LAMP.x, LAMP.y + 14, rad, Math.round(rad * 0.75), '#ffb35c');
    }
    c.globalAlpha = look.lamp;
    r(c, LAMP.x - 3, LAMP.y + 5, 7, 2, '#ffe9a8');
    c.globalAlpha = 1;
  }
  if (pose === 'night') {
    // Phone glow on the face.
    const { x, y } = SPOT.sleep;
    for (const [rad, a] of [[10, 0.08], [6, 0.14]] as [number, number][]) {
      c.globalAlpha = a * (0.85 + 0.15 * Math.sin(t / 300));
      disc(c, x + 23, y + 28, rad, Math.round(rad * 0.8), '#7fc8ff');
    }
    c.globalAlpha = 1;
    r(c, x + 21, y + 26, 4, 4, '#4f7fa8');
  }
  c.globalCompositeOperation = 'source-over';

  // The sky, untinted, then the window frame tinted to match the room.
  sky(c, look, plan.light, t);
  const tf = (h: string) => css(hex(h).map((v, i) => (v * look.tint[i]) / 255) as RGB);
  windowFrame(c, tf('#6b4a32'), tf('#8a6343'));

  // Due-now glow and the ✓ on done Habits, drawn last so they read at any time of day.
  const pulse = 0.45 + 0.35 * Math.sin(t / 350);
  for (const a of Object.keys(o) as ObjectAction[]) {
    const p = o[a]!;
    const s = SPOT[a];
    if (p.done) check(c, s.x + s.w - 5, s.y - 1);
    else if (p.dueNow && !yesterday) outline(c, s, pulse);
  }
  plan.notes.slice(0, 6).forEach((n, i) => {
    const nx = SPOT.board.x + 3 + (i % 3) * 9;
    const ny = SPOT.board.y + 3 + Math.floor(i / 3) * 10;
    if (n.done) check(c, nx + 2, ny + 1);
    else if (n.dueNow && !yesterday) outline(c, { x: nx, y: ny, w: 7, h: 8 }, pulse);
  });
}

function outline(c: Ctx, s: Rect, a: number) {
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

/** A small night sky with a moon, clouds and a lit town over water, scaled up behind the room on desktop. */
export function drawBackdrop(c: Ctx, w: number, h: number, t: number) {
  c.imageSmoothingEnabled = false;
  const bands = 10;
  for (let i = 0; i < bands; i++) {
    c.fillStyle = css(mix([10, 14, 44], [36, 44, 100], i / (bands - 1)));
    c.fillRect(0, Math.floor((h * 0.75 * i) / bands), w, Math.ceil((h * 0.75) / bands) + 1);
  }
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (w * h) / 90; i++) {
    const sx = Math.floor(rnd() * w);
    const sy = Math.floor(rnd() * h * 0.6);
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + i));
    c.fillStyle = '#ffffff';
    c.fillRect(sx, sy, 1, 1);
  }
  c.globalAlpha = 1;
  // Moon.
  const mx = Math.floor(w * 0.86);
  const my = Math.floor(h * 0.08);
  for (let y = -9; y <= 9; y++) {
    const half = Math.round(9 * Math.sqrt(1 - (y * y) / 81));
    c.fillStyle = '#e9dfb2';
    c.fillRect(mx - half, my + y, half * 2, 1);
  }
  c.fillStyle = '#cfc497';
  c.fillRect(mx - 4, my - 3, 3, 2);
  c.fillRect(mx + 2, my + 3, 2, 2);
  // Clouds drifting.
  c.fillStyle = '#2c3a7a';
  for (const [cx0, cy, cw] of [[0.1, 0.2, 40], [0.55, 0.3, 54], [0.3, 0.42, 34], [0.8, 0.5, 46]] as [number, number, number][]) {
    const cx = Math.floor(((cx0 * w + t / 300) % (w + cw)) - cw / 2);
    c.fillRect(cx, Math.floor(cy * h), cw, 4);
    c.fillRect(cx + 6, Math.floor(cy * h) - 3, cw - 16, 3);
  }
  // Town silhouette with lit windows, then water.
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
  for (let i = 0; i < w / 3; i++) {
    c.fillStyle = rnd() < 0.5 ? '#f2c46a' : '#2a3570';
    c.globalAlpha = 0.5;
    c.fillRect(Math.floor(rnd() * w), ground + 2 + Math.floor(rnd() * (h - ground - 3)), 2 + Math.floor(rnd() * 3), 1);
  }
  c.globalAlpha = 1;
}
