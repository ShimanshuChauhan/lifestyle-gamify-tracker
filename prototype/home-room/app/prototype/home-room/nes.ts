// PROTOTYPE - throwaway. Art style C: an 8-bit side-view house, two floors and a ladder, in a strict 16-colour palette.
import type { Scene } from './art';
import type { Pt, Style } from './styles';

const W = 112;
const H = 168;
const F1 = 78; // upper floor line
const F2 = 156; // lower floor line
const LAD = 103; // ladder x

const K = ['#000000', '#1D2B53', '#7E2553', '#008751', '#AB5236', '#5F574F', '#C2C3C7', '#FFF1E8', '#FF004D', '#FFA300', '#FFEC27', '#00E436', '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'];
type Ctx = CanvasRenderingContext2D;
const r = (c: Ctx, x: number, y: number, w: number, h: number, k: number) => {
  c.fillStyle = K[k];
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
// a box with a black outline around it
const ob = (c: Ctx, x: number, y: number, w: number, h: number, k: number) => {
  r(c, x - 1, y - 1, w + 2, h + 2, 0);
  r(c, x, y, w, h, k);
};

const INK: Record<string, number> = { o: 0, h: 4, s: 15, t: 8, p: 12, b: 4, e: 0 };
function put(c: Ctx, rows: string[], x: number, y: number) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && r(c, x + i, y + j, 1, 1, INK[ch])));
}
const BODY = [
  '...oooooo...',
  '..ohhhhhho..',
  '.ohhhhhhhho.',
  '.ohhsssshho.',
  '.osssssssso.',
  '.osssssssso.',
  '..osssssso..',
  '.oottttttoo.',
  '.osttttttso.',
  '.osttttttso.',
  '..otttttto..',
];
const BODY_UP = [...BODY.slice(0, 8), '..otttttto..', '..otttttto..', '..otttttto..'];
const LEGS_A = ['..oppppppo..', '..oppooppo..', '..oppooppo..', '.obbo..obbo.'];
const LEGS_B = ['..oppppppo..', '...oppppo...', '...oppppo...', '...obbbbo...'];
const LEGS_X = ['oppppppppppo', 'obboooooobbo'];

type Eyes = 'open' | 'closed' | 'sad';
function face(c: Ctx, x: number, y: number, eyes: Eyes) {
  if (eyes === 'closed') (r(c, x + 3, y + 4, 2, 1, 4), r(c, x + 7, y + 4, 2, 1, 4));
  else if (eyes === 'sad') (r(c, x + 3, y + 5, 1, 1, 0), r(c, x + 8, y + 5, 1, 1, 0));
  else (r(c, x + 3, y + 4, 1, 1, 0), r(c, x + 8, y + 4, 1, 1, 0));
}
function person(c: Ctx, cx: number, base: number, p: { legs?: string[]; eyes?: Eyes; up?: boolean }) {
  const legs = p.legs ?? LEGS_A;
  const x = Math.round(cx) - 6;
  const y = Math.round(base) - legs.length - BODY.length;
  put(c, p.up ? BODY_UP : BODY, x, y);
  put(c, legs, x, y + BODY.length);
  face(c, x, y, p.eyes ?? 'open');
  if (p.up) for (const ax of [0, 11]) (r(c, x + ax, y + 3, 1, 2, 15), r(c, x + ax, y + 5, 1, 2, 8), r(c, x + (ax ? 10 : 1), y + 7, 1, 1, 8));
  return { x, y };
}

function draw(c: Ctx, s: Scene) {
  const { x, y, moving, acting, actT } = s.char;
  const f = (ms: number, n = 2) => Math.floor(s.t / ms) % n;
  const night = s.evening;

  // shell: roof, walls, floors, ladder
  r(c, 0, 0, W, H, 0);
  r(c, 2, 0, W - 4, 6, 8);
  for (let i = 4; i < W - 4; i += 8) r(c, i, 2, 4, 1, 14);
  r(c, 4, 6, W - 8, F2 - 6, night ? 0 : 1);
  for (let j = 12; j < F2; j += 8) for (let i = 8 + ((j / 8) % 2) * 4; i < W - 6; i += 8) r(c, i, j, 1, 1, night ? 1 : 13);
  r(c, 0, 6, 4, H - 6, 5);
  r(c, W - 4, 6, 4, H - 6, 5);
  for (let j = 10; j < H; j += 6) (r(c, 1, j, 2, 1, 6), r(c, W - 3, j + 3, 2, 1, 6));
  r(c, 4, F1, W - 8, 6, 4);
  r(c, 4, F1, W - 8, 1, 9);
  r(c, LAD - 5, F1, 11, 6, night ? 0 : 1);
  r(c, 0, F2, W, H - F2, 4);
  r(c, 0, F2, W, 1, 9);
  for (let i = 3; i < W; i += 7) r(c, i, F2 + 4 + (i % 2) * 3, 2, 1, 0);
  r(c, LAD - 4, F1 - 3, 1, F2 - F1 + 3, 9);
  r(c, LAD + 4, F1 - 3, 1, F2 - F1 + 3, 9);
  for (let j = F1; j < F2; j += 6) r(c, LAD - 3, j, 7, 1, 10);

  // upper wall: poster, window, calendar, board
  ob(c, 8, 14, 30, 26, 7);
  r(c, 21, 12, 4, 3, 8);
  ob(c, 46, 16, 16, 16, 6);
  r(c, 48, 18, 12, 12, night ? 1 : 12);
  if (night) (r(c, 56, 19, 3, 3, 10), r(c, 50, 25, 1, 1, 7));
  else (r(c, 49 + f(1500, 5), 20, 5, 2, 7), r(c, 56, 19, 3, 3, 10));
  r(c, 53, 18, 2, 12, 6);
  r(c, 48, 23, 12, 2, 6);
  if (s.showCalendar) {
    ob(c, 71, 17, 10, 12, 7);
    r(c, 71, 17, 10, 3, 8);
    r(c, 74, 22, 4, 1, 0);
    r(c, 77, 23, 1, 2, 0);
    r(c, 76, 25, 1, 2, 0);
  }
  if (s.showBoard) {
    ob(c, 87, 17, 10, 10, 4);
    r(c, 89, 19, 6, 6, s.done.generic ? 11 : 10);
    r(c, 91, 18, 1, 1, 8);
  }

  // bed
  const sleeping = acting === 'sleep';
  r(c, 7, 74, 2, 4, 4);
  r(c, 33, 74, 2, 4, 4);
  ob(c, 6, 58, 3, 16, 4);
  ob(c, 6, 70, 30, 4, 4);
  r(c, 6, 70, 30, 1, 9);
  ob(c, 9, 66, 27, 4, 7);
  if (sleeping) {
    ob(c, 10, 63, 9, 3, 6);
    put(c, BODY.slice(0, 7), 8, 57);
    face(c, 8, 57, 'closed');
    ob(c, 19, 63 - f(650), 17, 7 + f(650), 12);
    r(c, 19, 63 - f(650), 17, 1, 7);
  } else if (s.done.sleep) {
    ob(c, 10, 63, 8, 3, 6);
    r(c, 10, 63, 8, 1, 7);
    ob(c, 19, 64, 17, 6, 12);
    r(c, 19, 64, 17, 1, 7);
    r(c, 22, 67, 2, 1, 1), r(c, 28, 67, 2, 1, 1), r(c, 33, 67, 2, 1, 1);
  } else {
    ob(c, 12, 63, 8, 3, 6);
    ob(c, 25, 65, 11, 5, 12);
    ob(c, 28, 62, 5, 3, 12);
    r(c, 25, 65, 3, 1, 7);
  }

  // desk, lamp, book, stool
  const reading = acting === 'read';
  if (reading) {
    put(c, BODY.slice(0, 10), 49, 52);
    face(c, 49, 52, f(1100, 4) === 3 ? 'closed' : 'open');
  } else ob(c, 52, 72, 6, 6, 13);
  r(c, 46, 65, 2, 13, 4);
  r(c, 62, 65, 2, 13, 4);
  ob(c, 44, 62, 22, 3, 9);
  r(c, 44, 62, 22, 1, 10);
  r(c, 63, 57, 1, 5, 6);
  ob(c, 61, 54, 5, 3, night || reading ? 10 : 9);
  if (reading) {
    ob(c, 51, 59, 9, 3, 7);
    r(c, 55, 59, 1, 3, 8);
    if (f(550, 3) === 0) r(c, 55, 57, 1, 2, 7);
  } else {
    ob(c, 47, 59, 6, 3, 8);
    r(c, 47, 61, 6, 1, 7);
    if (s.done.read) r(c, 51, 59, 1, 4, 10);
  }

  // guitar on its stand
  r(c, 78, 72, 1, 6, 5);
  r(c, 75, 77, 7, 1, 5);
  if (acting !== 'guitar') {
    r(c, 77, 54, 4, 2, 0);
    r(c, 78, 56, 2, 10, 4);
    ob(c, 76, 66, 6, 8, 9);
    r(c, 78, 68, 2, 2, 0);
    r(c, 76, 66, 1, 8, 10);
  }

  // lower floor: picture, door, shoes
  ob(c, 30, 98, 14, 10, 12);
  r(c, 30, 104, 14, 4, 3);
  r(c, 38, 100, 3, 3, 10);
  const open = acting === 'walk' && actT < 2200;
  ob(c, 7, 124, 14, 32, open ? (night ? 1 : 12) : 9);
  if (open) (r(c, 7, 148, 14, 8, 3), r(c, 19, 124, 2, 32, 4));
  else (r(c, 9, 127, 10, 10, 4), r(c, 9, 141, 10, 12, 4), r(c, 17, 139, 2, 2, 10));
  if (acting !== 'walk') for (const sx of [24, 30]) (ob(c, sx, 153, 4, 3, 8), r(c, sx, 155, 4, 1, 7));

  // treadmill
  const running = acting === 'treadmill';
  ob(c, 50, 150, 30, 5, 5);
  r(c, 52, 149, 26, 1, 6);
  for (let i = 0; i < 4; i++) r(c, 52 + ((i * 7 + 26 - ((running ? Math.floor(s.t / 45) : 0) % 26)) % 25), 149, 2, 1, 0);
  ob(c, 76, 128, 2, 22, 6);
  ob(c, 71, 124, 10, 5, 13);
  r(c, 73, 125, 6, 2, running ? 11 : 3);
  r(c, 68, 133, 9, 1, 6);
  if (s.done.treadmill && !running) (ob(c, 69, 134, 3, 6, 7), r(c, 69, 138, 3, 1, 8));

  // meditation mat
  const meditating = acting === 'meditate';
  if (s.done.meditate && !meditating) {
    ob(c, 85, 150, 9, 6, 2);
    r(c, 87, 152, 2, 2, 14);
    r(c, 91, 150, 1, 6, 9);
  } else {
    ob(c, 82, 154, 16, 2, 2);
    r(c, 82, 154, 16, 1, 14);
    if (!meditating) (ob(c, 87, 151, 7, 3, 9), r(c, 88, 151, 4, 1, 10));
  }

  // Character
  const blink = s.t % 3200 < 140;
  if (acting === 'sleep' || acting === 'read') {
    // drawn with the furniture
  } else if (acting === 'walk') {
    if (!(actT > 350 && actT < 1900)) person(c, x, y, { legs: f(140) ? LEGS_A : LEGS_B });
  } else if (acting === 'treadmill') person(c, x, y - f(120), { legs: f(120) ? LEGS_A : LEGS_B });
  else if (acting === 'meditate') person(c, x, y - f(800), { legs: LEGS_X, eyes: 'closed' });
  else if (acting === 'guitar') {
    const p = person(c, x, y, { eyes: f(900) ? 'open' : 'closed' });
    ob(c, p.x + 3, p.y + 8, 4, 3, 9);
    r(c, p.x + 4, p.y + 9, 1, 1, 0);
    r(c, p.x + 7, p.y + 8, 2, 1, 4), r(c, p.x + 9, p.y + 7, 2, 1, 4), r(c, p.x + 11, p.y + 6, 2, 1, 4);
    r(c, p.x + 3, p.y + 8 + f(150) * 2, 1, 1, 15);
  } else if (acting === 'generic') person(c, x, y - (f(170) ? 2 : 0), { up: true });
  else if (acting === 'slump') person(c, x, y, { eyes: 'sad', legs: LEGS_B });
  else if (moving) person(c, x, y, { legs: f(130) ? LEGS_A : LEGS_B });
  else if (s.mood === 'exhausted') person(c, x, y, { legs: LEGS_X, eyes: 'closed' });
  else if (s.mood === 'low') person(c, x, y, { eyes: blink ? 'closed' : 'sad', legs: LEGS_B });
  else person(c, x, y - (s.mood === 'great' && f(420) ? 1 : 0), { eyes: blink ? 'closed' : 'open', legs: LEGS_B });

  // particles
  const rise = (period: number, o = 0) => ((actT + o) % period) / period;
  if (acting === 'sleep') {
    for (const o of [0, 550]) {
      const zx = 18 + rise(1100, o) * 6;
      const zy = 52 - rise(1100, o) * 10;
      r(c, zx, zy, 3, 1, 7), r(c, zx + 1, zy + 1, 1, 1, 7), r(c, zx, zy + 2, 3, 1, 7);
    }
  }
  if (acting === 'guitar') {
    for (const o of [0, 450]) {
      const nx = x + 6 + (o ? 5 : 0);
      const ny = y - 20 - rise(900, o) * 10;
      r(c, nx + 2, ny, 1, 4, 10), r(c, nx, ny + 3, 2, 2, 10), r(c, nx + 2, ny, 2, 1, 10);
    }
  }
  if (acting === 'treadmill') (r(c, x - 8, y - 13 + rise(500) * 5, 1, 2, 12), r(c, x + 7, y - 11 + rise(500, 250) * 5, 1, 2, 12));
  if (acting === 'meditate' || acting === 'generic') {
    for (let i = 0; i < 3; i++) {
      const a = actT / 400 + i * 2.1;
      const sx = x + Math.cos(a) * 10;
      const sy = y - 10 + Math.sin(a) * 7;
      r(c, sx, sy - 1, 1, 3, 10), r(c, sx - 1, sy, 3, 1, 10);
    }
  }
  if (acting === 'slump') (ob(c, x - 5, y - 23, 10, 3, 6), r(c, x - 3 + f(220, 3) * 3, y - 19, 1, 2, 12));
}

// The night look is a palette swap done in draw(); this wrapper only keeps the dimming honest for an 8-bit screen.
function drawNes(c: Ctx, s: Scene) {
  if (!s.evening) return draw(c, s);
  const real = c.globalAlpha;
  draw(c, { ...s, evening: false });
  c.globalAlpha = 0.45;
  r(c, 0, 0, W, H, 1);
  c.globalAlpha = real;
  // moon in the window, lamp on
  r(c, 48, 18, 12, 12, 1);
  r(c, 56, 19, 3, 3, 10);
  r(c, 53, 18, 2, 12, 6);
  r(c, 48, 23, 12, 2, 6);
  r(c, 61, 54, 5, 3, 10);
}

const floorOf = (p: Pt) => (p.y < 110 ? F1 : F2);
export const NES: Style = {
  w: W,
  h: H,
  bg: '#000000',
  charBox: [12, 15],
  home: { x: 40, y: F2 },
  spot: {
    sleep: { x: 42, y: F1 },
    read: { x: 55, y: F1 },
    guitar: { x: 70, y: F1 },
    walk: { x: 14, y: F2 },
    treadmill: { x: 64, y: 149 },
    meditate: { x: 90, y: 154 },
    generic: { x: 40, y: F2 },
  },
  target: {
    sleep: { hit: [5, 56, 32, 24], label: [21, 86] },
    read: { hit: [43, 50, 24, 30], label: [56, 86] },
    guitar: { hit: [72, 52, 12, 28], label: [85, 86] },
    walk: { hit: [5, 122, 30, 36], label: [19, 160] },
    treadmill: { hit: [48, 122, 34, 36], label: [62, 160] },
    meditate: { hit: [81, 146, 18, 12], label: [91, 160] },
    generic: { hit: [85, 15, 14, 14], label: [92, 32] },
  },
  poster: { box: [8, 14, 30, 26] },
  calendar: { hit: [69, 15, 14, 16], label: [76, 33] },
  // The floors are joined by the ladder.
  route: (from, to) => (floorOf(from) === floorOf(to) ? [to] : [{ x: LAD, y: floorOf(from) }, { x: LAD, y: floorOf(to) }, to]),
  draw: drawNes,
};
