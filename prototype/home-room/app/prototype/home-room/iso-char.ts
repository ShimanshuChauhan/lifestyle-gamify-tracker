// PROTOTYPE - throwaway. The Character for art style B, drawn for the isometric room: three-quarter view,
// turned about 45 degrees like the furniture. Every grid faces down-right; facing down-left is the same grid mirrored.
// A few poses (the treadmill, walking away) need the back, which is a second hand-drawn set facing up-right.
import { O, type Scene } from './art';

type Ctx = CanvasRenderingContext2D;

// Three tones per colour: light, base, shade. The light comes from the upper left, like the room.
const PAL: Record<string, string> = {
  o: O,
  H: '#9a5f3c', h: '#6b3e26', d: '#4a2818', // hair
  s: '#f6cfa6', S: '#dba47c', k: '#b98562', // skin
  u: '#74d6c4', t: '#3bb3a0', T: '#2a8577', // shirt
  q: '#7486cc', p: '#5364ad', P: '#3c4a86', // trousers
  B: '#7a5a5a', b: '#4a3434', // shoes
  E: '#4a3a5a', r: '#f0a090', m: '#c98a72', M: '#b5524a', // face
  w: '#ffffff', W: '#d9d4cc', x: '#bdb6a8', R: '#b23a48', // book
  g: '#e09a48', G: '#b56f2c', n: '#7a4a2a', N: '#3d2616', y: '#ffe066', c: '#d9d4cc', // guitar
  f: '#e8eef4', // breath
};

// ---------- parts (all facing down-right) ----------

const HEAD = [
  '.....oooooo.....',
  '...ooHHHHhhoo...',
  '..oHHHHhhhhhho..',
  '.oHHhhhhhhhhhho.',
  '.ohhhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhshhhsshho',
  'ohhhhkSsssssssho',
  'ohhhhkSsssssssso',
  '.ohhhdSsssssssSo',
  '.ohhdSssssssssSo',
  '..odSssssssssSo.',
  '...ooSSssssSoo..',
];
// The back of the head, facing up-right: hair, the right ear and a sliver of cheek.
const HEAD_BACK = [
  '.....oooooo.....',
  '...ooHHHHhhoo...',
  '..oHHHHhhhhhho..',
  '.oHHhhhhhhhhhho.',
  '.ohHhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhhhhhkShho',
  'ohhhhhhhhhhkSsso',
  '.ohhhhhhhhhdSsSo',
  '.ohhhhhhhhhdSSo.',
  '..ohhhhhhhdoSo..',
  '...ooddddooSo...',
];
// Head hung forward: mostly the crown, the face tucked under it with the eyes shut.
const HEAD_BOWED = [
  '.....oooooo.....',
  '...ooHHHHhhoo...',
  '..oHHHHHhhhhho..',
  '.oHHHhhhhhhhhho.',
  '.ohHhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhhhhhhhhho',
  'ohhhhhhhhshhhsho',
  '.ohhhdSsssssssSo',
  '.ohhdSkoosssooSo',
  '..oodSSssssSSoo.',
  '....ooooooooo...',
];

const TORSO = [
  '....oottTToo....',
  '...outttttTTo...',
  '..ouotttttTTo...',
  '..ototttttTTo...',
  '..osotttttTTo...',
  '..oooTTTTTTo....',
];
// walking, facing the camera: the near arm swings forward, then back while the far hand swings forward
const TORSO_SWING_F = [
  '....oottTToo....',
  '...outttttTTo...',
  '..ouotttttTTo...',
  '...otottttTTo...',
  '....osotttTTo...',
  '....oooTTTTo....',
];
const TORSO_SWING_B = [
  '....oottTToo....',
  '...outttttTTo...',
  '..ouotttttTTo...',
  '.otootttttTTTo..',
  'oso.otttttTTso..',
  '.o..oTTTTTToo...',
];
const TORSO_BACK = [
  '....ooTttToo....',
  '...otttttTTuo...',
  '...otttttTToto..',
  '...otttttTToTo..',
  '...otttttTToso..',
  '....oTTTTTTooo..',
];
// walking away: the near arm swings forward (hand up, half hidden), then back towards the camera
const TORSO_BACK_F = [
  '....ooTttToo....',
  '...otttttTTuo...',
  '...otttttTToto..',
  '..ootttttTToso..',
  '.osotttttTTTo...',
  '..ooTTTTTTTo....',
];
const TORSO_BACK_B = [
  '....ooTttToo....',
  '...otttttTTuo...',
  '...otttttTToto..',
  '...otttttTToTo..',
  '...otttttToto...',
  '....oTTTTosoo...',
  '.........oo.....',
];
// both arms raised for the cheer: the body, then each arm drawn over the head
const TORSO_UP = [
  '....oottTToo....',
  '...outttttTTo...',
  '....otttttTTo...',
  '....otttttTTo...',
  '....otttttTTo...',
  '....oTTTTTTo....',
];
const ARM_UP_NEAR = ['.oo...', 'osso..', 'oSso..', '.oSso.', '.ouuo.', '..outo', '...ott'];
const ARM_UP_FAR = ['...oo.', '..osso', '..oSso', '.oSso.', '.oTTo.', 'oTTo..', 'tTo...'];
// sitting cross-legged, hands resting on the knees
const TORSO_MED = [
  '....oottTToo....',
  '...outttttTTo...',
  '..ouotttttTTTo..',
  '.ouo.otttTTo.To.',
  '.oso.otttTTo.so.',
  '.oo..oTTTTTo..o.',
];
// Shoulders dropped and both arms hanging limp, the hands down by the thighs.
const TORSO_SLUMP = [
  '.....ottTTo.....',
  '...oouttttToo...',
  '..ouotttttTTTo..',
  '..ototttttTTTo..',
  '..ototttttTTTo..',
  '..otoTTTTTTTTo..',
  '..oso.......so..',
  '..oSo.......oo..',
  '...o............',
];
// arms forward around an open book; the book is drawn over the hands
const TORSO_HOLD = [
  '....oottTToo....',
  '...outttttTTo...',
  '..ouotttttTTo...',
  '..otoottttTTo...',
  '...otuoottTTo...',
  '...ooooTTTTo....',
];
// standing with a guitar: the near arm crosses the body to strum, the far arm reaches along the neck
const TORSO_GUITAR = [
  '....oottTToo....',
  '...outttttTTo...',
  '..ouotttttTTTo..',
  '..otootttTTTTo..',
  '...otuootTTTTo..',
  '....ooooTTTTo...',
];

const LEGS = [
  '....oppppPPo....',
  '....oqpppPPo....',
  '....oqpooPPo....',
  '....oqpo.oPo....',
  '....oqpo.oPo....',
  '....obbBo.obbo..',
  '....ooooo.oooo..',
];
// walking: front leg reaching forward (right), back leg trailing
const LEGS_STRIDE = [
  '....oppppPPo....',
  '....oqpooPPo....',
  '...oqpo.oPPo....',
  '...oqpo..oPPo...',
  '..oqpo...oPPo...',
  '..obbBo..obbBo..',
  '..ooooo..ooooo..',
];
const LEGS_PASS = [
  '....oppppPPo....',
  '....oqppPPPo....',
  '.....oqpPPo.....',
  '.....oqpPPo.....',
  '.....oqpoo......',
  '.....obbBo......',
  '.....ooooo......',
];
// the other stride: the far leg now trails, the near leg reaches forward in front of it
const LEGS_STRIDE_B = [
  '....oppppPPo....',
  '....oqpppPPo....',
  '...oPPoqpo......',
  '...oPPooqpo.....',
  '..oPPo..oqpo....',
  '..obbBo.obbBo...',
  '..ooooo.ooooo...',
];
// knees a little bent, for the slump
const LEGS_SAG = [
  '....oppppPPo....',
  '....oqpppPPo....',
  '.....oqpoPPo....',
  '.....oqpooPo....',
  '....oqpo.oPo....',
  '....obbBo.obbo..',
  '....ooooo.oooo..',
];
const LEGS_CROSS = [
  '..ooppppppppoo..',
  '.oqqpppPPPpppPo.',
  'obbqqppoooPPPbbo',
  '.ooooooo.oooooo.',
];

// ---------- faces ----------
type Face = 'open' | 'happy' | 'closed' | 'sad' | 'down';
type Buf = string[][];
const FACES: Record<Face, [number, number, string][]> = {
  open: [[8, 8, 'E'], [8, 9, 'o'], [12, 8, 'E'], [12, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
  happy: [[8, 8, 'E'], [8, 9, 'o'], [12, 8, 'E'], [12, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [10, 11, 'M'], [11, 11, 'M']],
  closed: [[7, 9, 'o'], [8, 9, 'o'], [12, 9, 'o'], [13, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
  sad: [[7, 8, 'k'], [8, 9, 'o'], [12, 9, 'o'], [13, 8, 'k'], [10, 12, 'm'], [11, 12, 'm']],
  // eyes lowered, looking at something held in front
  down: [[8, 9, 'o'], [9, 9, 'o'], [12, 9, 'o'], [13, 9, 'o'], [7, 10, 'r'], [13, 10, 'r'], [11, 11, 'm']],
};

// ---------- composing ----------
const blank = (w: number, h: number): Buf => Array.from({ length: h }, () => Array(w).fill('.'));
function stamp(b: Buf, rows: string[], dx: number, dy: number) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const y = dy + j;
      const x = dx + i;
      if (row[i] !== '.' && b[y] && x >= 0 && x < b[y].length) b[y][x] = row[i];
    }
  });
}
function paint(c: Ctx, b: Buf, x: number, y: number, flip: boolean) {
  const w = b[0].length;
  b.forEach((row, j) => {
    for (let i = 0; i < w; i++) {
      const ch = row[flip ? w - 1 - i : i];
      if (ch === '.') continue;
      c.fillStyle = PAL[ch];
      c.fillRect(x + i, y + j, 1, 1);
    }
  });
}
function shadow(c: Ctx, x: number, y: number, w = 12) {
  c.fillStyle = 'rgba(40,20,30,.25)';
  c.fillRect(x - w / 2, y - 1, w, 2);
  c.fillRect(x - w / 2 + 2, y + 1, w - 4, 1);
}

type Fig = {
  legs?: string[];
  torso?: string[];
  head?: string[];
  back?: boolean;
  face?: Face;
  bob?: number; // body and head down by this many pixels
  headDy?: number; // head only
  headDx?: number;
  lift?: number; // whole figure up (jumping)
  over?: [string[], number, number][]; // extra parts, positioned from the top-left of the torso
};
// Body parts are 16 wide, placed PX in from the left so a held guitar or raised arms fit beside them.
const FIG_W = 28;
const PX = 6;
const FIG_H = 30;
// Builds one frame. The feet stand on the bottom row; the figure is centred in FIG_W columns.
function figure(f: Fig): Buf {
  const b = blank(FIG_W, FIG_H);
  const legs = f.legs ?? LEGS;
  const torso = f.torso ?? (f.back ? TORSO_BACK : TORSO);
  const lift = f.lift ?? 0;
  const ly = FIG_H - legs.length - lift;
  const ty = ly - 6 + (f.bob ?? 0);
  const hy = ty - 12 + (f.headDy ?? 0);
  const hx = PX + (f.headDx ?? 0);
  stamp(b, legs, PX, ly);
  stamp(b, torso, PX, ty);
  stamp(b, f.head ?? (f.back ? HEAD_BACK : HEAD), hx, hy);
  if (!f.back && f.face) for (const [i, j, ch] of FACES[f.face]) if (b[hy + j]) b[hy + j][hx + i] = ch;
  for (const [rows, dx, dy] of f.over ?? []) stamp(b, rows, PX + dx, ty + dy);
  return b;
}
function show(c: Ctx, x: number, y: number, f: Fig, left: boolean, shadowW = 12) {
  shadow(c, Math.round(x), Math.round(y), shadowW);
  paint(c, figure(f), Math.round(x) - FIG_W / 2, Math.round(y) - FIG_H, left);
}

// ---------- facing ----------
// The Character faces the way it last walked: left or right, and away from the camera while walking up the screen.
const face = { x: 0, y: 0, left: false, back: false };
function track(x: number, y: number, moving: boolean) {
  const dx = x - face.x;
  const dy = y - face.y;
  if (moving && Math.hypot(dx, dy) < 8) {
    if (Math.abs(dx) > 0.05) face.left = dx < 0;
    if (Math.abs(dy) > 0.05) face.back = dy < 0;
  }
  if (!moving) face.back = false;
  face.x = x;
  face.y = y;
}

const frame = (t: number, ms: number, n = 2) => Math.floor(t / ms) % n;

// Which way each Action faces: left means the mirrored grid.
const LEFT: Partial<Record<string, boolean>> = { meditate: false, guitar: false };

// Held objects, drawn over the body.
// A guitar played at the hip: the body low on the near side, the neck rising away from the face.
const GUITAR_HELD = [
  '.....................ooo.',
  '..................oooNcNo',
  '...............ooonnnNNNo',
  '............ooonnnGGGooo.',
  '...ooo...ooonnnGGGooo....',
  '..oogggggnnnGGGooo.......',
  '.ogggggggGGGooo..........',
  'oggggNNgggGo.............',
  'oggggNNggGGo.............',
  'ognnnggggGo..............',
  '.oggggggGo...............',
  '..ooGGGoo................',
];
// the strumming hand, over the sound hole
const STRUM = ['.oo.', 'osso', 'oSSo', '.oo.'];
// the far hand, wrapped round the neck
const FRET = ['oso', '.o.'];

export function isoCharacter(c: Ctx, s: Scene) {
  const { x, y, moving, acting, actT } = s.char;
  track(x, y, moving);
  const t = s.t;
  const blink = t % 3200 < 140;
  if (acting === 'sleep' || acting === 'read') return; // drawn with the bed and the stool
  if (acting === 'walk') {
    if (actT > 350 && actT < 1900) return; // outside
    // out through the door in the right-hand wall (up-right), then back in facing the room (down-left)
    walk(c, x, y, t, actT < 1000, actT >= 1000);
    return;
  }
  if (acting === 'treadmill') {
    // on the belt, facing the console (up-right), from behind, arms pumping
    const k = frame(t, 110, 4);
    const legs = [LEGS_STRIDE, LEGS_PASS, LEGS_STRIDE_B, LEGS_PASS][k];
    const torso = [TORSO_BACK_B, TORSO_BACK, TORSO_BACK_F, TORSO_BACK][k];
    show(c, x, y, { legs, torso, back: true, bob: k % 2, lift: k % 2 ? 0 : 1 }, false, 10);
    return;
  }
  const left = LEFT[acting ?? ''] ?? face.left;
  if (acting === 'meditate') {
    show(c, x, y, { legs: LEGS_CROSS, torso: TORSO_MED, face: 'closed', bob: frame(t, 800) }, left, 14);
    return;
  }
  if (acting === 'guitar') {
    const strum = frame(t, 150);
    show(
      c,
      x,
      y,
      {
        face: frame(t, 900) ? 'happy' : 'closed',
        bob: frame(t, 300),
        headDx: frame(t, 600),
        torso: TORSO_GUITAR,
        over: [[GUITAR_HELD, -2, 0], [STRUM, 3, 6 + strum], [FRET, 12, 2]],
      },
      left,
      14,
    );
    return;
  }
  if (acting === 'generic') {
    const up = frame(t, 170);
    show(c, x, y, { torso: TORSO_UP, face: 'happy', lift: up ? 3 : 0, over: [[ARM_UP_NEAR, -1, -6], [ARM_UP_FAR, 11, -6]] }, left);
    return;
  }
  if (acting === 'slump') {
    slump(c, x, y, actT, left);
    return;
  }
  if (moving) {
    walk(c, x, y, t, face.back, face.left);
    return;
  }
  // Idle follows HP.
  if (s.mood === 'exhausted') collapsed(c, x, y, t);
  else if (s.mood === 'low') show(c, x, y, { face: blink ? 'closed' : 'sad', bob: frame(t, 1400), headDy: 1 }, left);
  else if (s.mood === 'ok') show(c, x, y, { face: blink ? 'closed' : 'open', bob: frame(t, 800) }, left);
  else show(c, x, y, { face: blink ? 'closed' : 'happy', bob: frame(t, 420) }, left);
}

function walk(c: Ctx, x: number, y: number, t: number, back: boolean, left: boolean) {
  const k = frame(t, 130, 4);
  const legs = [LEGS_STRIDE, LEGS_PASS, LEGS_STRIDE_B, LEGS_PASS][k];
  // arms swing against the legs
  const torso = back ? [TORSO_BACK_B, TORSO_BACK, TORSO_BACK_F, TORSO_BACK][k] : [TORSO_SWING_F, TORSO, TORSO_SWING_B, TORSO][k];
  show(c, x, y, { legs, torso, back, face: 'open', bob: k % 2 ? 0 : 1 }, left);
}

// After a broken Commitment: a sharp breath in, then everything drops, head hung, arms limp, and a sigh.
const SIGH = [
  ['.oo.', 'offo', '.oo.'],
  ['.ooo.', 'offfo', 'offfo', '.ooo.'],
  ['..oo..', '.offo.', 'offffo', '.offo.', '..oo..'],
];
function slump(c: Ctx, x: number, y: number, actT: number, left: boolean) {
  if (actT < 260) {
    show(c, x, y, { face: 'sad', lift: actT > 80 ? 1 : 0 }, left);
    return;
  }
  const b = figure({ legs: LEGS_SAG, torso: TORSO_SLUMP, head: HEAD_BOWED, bob: 2, headDy: 3, headDx: 1 });
  // the sigh leaves the mouth and drifts down and away
  if (actT > 360 && actT < 1200) {
    const k = Math.min(2, Math.floor((actT - 360) / 280));
    stamp(b, SIGH[k], PX + 15 + k, 15 + k);
  }
  shadow(c, Math.round(x), Math.round(y), 12);
  paint(c, b, Math.round(x) - FIG_W / 2, Math.round(y) - FIG_H, left);
}

// Exhausted: flat out on the floor, face down, only the slow breathing moves.
const LYING = [
  '.....................oooooo...',
  '...................ooHHHHhhoo.',
  '..........ooooooo.oHHhhhhhhhho',
  '.......oootttttttoHhhhhhhhhhho',
  '.oo..ootttttttttTohhhhhhhhhhho',
  'obBooqpottttttttTohhhhhhhhhkSo',
  'obbopqpppoTTTTTTTodhhhhhhhdSso',
  '.oooqppppPPPoTTTTTTodhhhhhdoso',
  'obBoqqpppPPPPooTTTTToodddoosso',
  'obbooopppPPPPPPoooooooooooooo.',
  '.oo...ooooooooo...............',
];
// the back as it rises with a breath in: one more row over the shoulders
const LYING_IN = ['...ooooooo', 'oootttttto'];
// the near hand flopped on the floor in front of the face
const LYING_HAND = ['.oo.', 'osso', 'oSSo', '.oo.'];
// Always head to the left, so at home the head lies clear of the treadmill; iso.ts puts the tired dots over it.
function collapsed(c: Ctx, x: number, y: number, t: number) {
  const w = LYING[0].length;
  const b = blank(w, LYING.length + 1);
  const breath = Math.floor(t / 1300) % 2;
  if (breath) stamp(b, LYING_IN, 7, 1);
  stamp(b, LYING, 0, 1);
  stamp(b, LYING_HAND, w - 9, LYING.length - 3);
  c.fillStyle = 'rgba(40,20,30,.25)';
  c.fillRect(Math.round(x) - 18, Math.round(y) - 1, 30, 2);
  c.fillRect(Math.round(x) - 16, Math.round(y) + 1, 26, 1);
  paint(c, b, Math.round(x) - w / 2 - 3, Math.round(y) - b.length + 1, true);
}

// Sitting on the stool with an open book, facing down-right. (x, y) is the middle of the seat.
// The book is held up under the chin so the bent legs show below it; the pages turn now and then and the head nods.
const LEGS_SEATED = [
  '....oppppPPPoo....',
  '....oqqqqqqqPPo...',
  '.....oqqqqqqqPPo..',
  '......oooooooqPPo.',
  '............oqpPo.',
  '............oqpPo.',
  '............oqpPo.',
  '...........obbBBo.',
  '...........oooooo.',
];
const BOOK = [
  '.oooo.oooo.',
  'owwwwowwwxo',
  'owxwxowxwxo',
  'owwwwowwwxo',
  'oRRRRoRRRRo',
  '.ooooooooo.',
];
// a page lifting off the right-hand side
const BOOK_TURN = [
  '.oooo.ooo..',
  'owwwwowwwoo',
  'owxwxowwwwo',
  'owwwwowxwxo',
  'oRRRRoRRRRo',
  '.ooooooooo.',
];
export function isoReader(c: Ctx, x: number, y: number, t: number) {
  const turning = t % 2400 < 300;
  const nod = Math.floor(t / 700) % 2;
  const b = blank(FIG_W, FIG_H);
  const ty = 12; // torso top; the hips sit on the seat at row ty + 6
  stamp(b, LEGS_SEATED, PX, ty + 6);
  stamp(b, TORSO, PX, ty);
  const hy = ty - 12 + nod;
  stamp(b, HEAD, PX, hy);
  for (const [i, j, ch] of FACES.down) b[hy + j][PX + i] = ch;
  stamp(b, turning ? BOOK_TURN : BOOK, PX + 4, ty + 1);
  stamp(b, ['.oo', 'osso', '.oo'], PX + 2, ty + 2); // near hand on the left edge of the book
  stamp(b, ['oo.', 'sso', 'oo.'], PX + 14, ty + 2); // far hand on the right edge
  paint(c, b, Math.round(x) - FIG_W / 2, Math.round(y) - (ty + 6), false);
}

// Asleep: the head on the pillow at the normal size, the blanket pulled up to the chin.
// (x, y) is the chin; the bed has drawn the blanket already, and this adds the fold of it under the chin.
const FOLD = [
  '..oooooooooooo..',
  '.oAAAAAAAAAAAAAo',
  'oaaaaaaaaaaaaaao',
  '.oooooooooooooo.',
];
const BLANKET: Record<string, string> = { A: '#7fa5cc', a: '#4f7cac' };
export function isoSleeper(c: Ctx, x: number, y: number, breath = 0) {
  const b = blank(18, 16);
  stamp(b, HEAD, 1, 0);
  for (const [i, j, ch] of FACES.closed) b[j][1 + i] = ch;
  stamp(b, FOLD, 1, 12 - breath);
  const x0 = Math.round(x) - 9;
  const y0 = Math.round(y) - 12;
  b.forEach((row, j) =>
    row.forEach((ch, i) => {
      if (ch === '.') return;
      c.fillStyle = BLANKET[ch] ?? PAL[ch];
      c.fillRect(x0 + i, y0 + j, 1, 1);
    }),
  );
}
