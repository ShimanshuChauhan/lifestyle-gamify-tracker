// PROTOTYPE - throwaway. Round 2: a 16-bit style room, seen from above and in front like a SNES-era RPG interior.
// Everything is drawn in code on a 128x204 canvas: sprites are character grids, furniture is outlined, shaded boxes.

export type Action = 'walk' | 'treadmill' | 'sleep' | 'meditate' | 'read' | 'guitar' | 'generic';
export type Act = Action | 'slump';
export type Mood = 'great' | 'ok' | 'low' | 'exhausted';

export type Scene = {
  t: number;
  evening: boolean;
  done: Partial<Record<Action, boolean>>;
  showCalendar: boolean;
  showBoard: boolean;
  mood: Mood;
  char: { x: number; y: number; moving: boolean; acting: Act | null; actT: number };
  hideChar?: boolean;
};

// A Layout places the same furniture in different arrangements. Offsets are relative to the one-room coordinates.
export type Obj = 'poster' | 'calendar' | 'board' | 'door' | 'bed' | 'table' | 'guitar' | 'mat' | 'treadmill';
type Off = [number, number];
export type Layout = { w: number; h: number; rooms: number; off: Record<Obj, Off>; windows: Off[]; plants: Off[]; rugs: Off[]; homes: { x: number; y: number }[] };
export const ROOM_W = 128;
const Z0: Off = [0, 0];
export const LAYOUT_ONE: Layout = {
  w: 128, h: 204, rooms: 1,
  off: { poster: Z0, calendar: Z0, board: Z0, door: Z0, bed: Z0, table: Z0, guitar: Z0, mat: Z0, treadmill: Z0 },
  windows: [Z0], plants: [Z0], rugs: [Z0], homes: [{ x: 64, y: 150 }],
};
export const LAYOUT_ROOMS: Layout = {
  w: 384, h: 176, rooms: 3,
  off: { poster: Z0, calendar: Z0, bed: Z0, mat: [68, -38], table: [128, 0], board: [146, 0], guitar: [132, -18], door: [256, 0], treadmill: [194, -30] },
  windows: [Z0, [128, 0], [236, 0]], plants: [[0, -28], [128, -28]], rugs: [[128, -6]],
  homes: [{ x: 58, y: 134 }, { x: 192, y: 146 }, { x: 342, y: 134 }],
};
export const OBJ_OF: Record<Action, Obj> = { walk: 'door', treadmill: 'treadmill', sleep: 'bed', meditate: 'mat', read: 'table', guitar: 'guitar', generic: 'board' };
const ANCHOR_X: Record<Obj, number> = { poster: 24, calendar: 75, board: 91, door: 112, bed: 22, table: 66, guitar: 18, mat: 27, treadmill: 103 };
export const roomOf = (L: Layout, obj: Obj) => Math.floor((ANCHOR_X[obj] + L.off[obj][0]) / ROOM_W);

// Where the Character stands for each Action (centre x, feet y) in the one-room coordinates.
const SPOT: Record<Exclude<Action, 'generic'>, { x: number; y: number }> = {
  walk: { x: 112, y: 66 },
  treadmill: { x: 103, y: 185 },
  sleep: { x: 47, y: 92 },
  meditate: { x: 27, y: 183 },
  read: { x: 66, y: 110 },
  guitar: { x: 37, y: 136 },
};
export function spotOf(L: Layout, action: Action) {
  if (action === 'generic') return L.homes[roomOf(L, 'board')];
  const [dx, dy] = L.off[OBJ_OF[action]];
  return { x: SPOT[action].x + dx, y: SPOT[action].y + dy };
}
export const DURATION: Record<Act, number> = { walk: 2400, treadmill: 2200, sleep: 2200, meditate: 2200, read: 2200, guitar: 2200, generic: 1300, slump: 1600 };

type Ctx = CanvasRenderingContext2D;
export const O = '#2a1f2d'; // outline

export const PAL: Record<string, string> = {
  o: O,
  h: '#6b3e26', H: '#9a5f3c',
  s: '#f6cfa6', S: '#dba47c',
  t: '#3bb3a0', T: '#2a8577',
  p: '#5364ad', P: '#3c4a86',
  b: '#4a3434',
  w: '#ffffff',
  g: '#e09a48', G: '#b56f2c', n: '#5a3a22', N: '#3d2616',
  y: '#ffe066',
  l: '#5fae5a', L: '#3d8a48', k: '#c9744a', K: '#9a5232',
  c: '#f0a25a', C: '#c97a3a',
};

export const r = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
// An outlined box: the building block of the furniture.
export const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string) => {
  r(c, x, y, w, h, O);
  r(c, x + 1, y + 1, w - 2, h - 2, fill);
};
export function put(c: Ctx, rows: string[], x: number, y: number, flip = false) {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  rows.forEach((row, j) => {
    const n = row.length;
    for (let i = 0; i < n; i++) {
      const ch = row[flip ? n - 1 - i : i];
      if (ch === '.') continue;
      c.fillStyle = PAL[ch];
      c.fillRect(x0 + i, y0 + j, 1, 1);
    }
  });
}

// ---------- Character sprites (16 wide) ----------

export const HEAD = [
  '....oooooooo....',
  '..oohhhhhhhhoo..',
  '.ohhhHHHHhhhhho.',
  '.ohhHHhhhhhhhho.',
  'ohhhhhhhhhhhhhho',
  'ohhhhsshhhsshhho',
  'ohhsssssssssshho',
  'ohsssssssssssSho',
  '.ossssssssssSSo.',
  '.osssssssssssSo.',
  '..osssssssssSo..',
  '...oossssssoo...',
];
export const TORSO = ['..oottttttttoo..', '.otottttttttoto.', '.otottttttttoto.', '.osotttttttToso.', '...oTTTTTTTTo...'];
export const TORSO_RUN = ['..oottttttttoo..', '.otottttttttoto.', '.osottttttttoto.', '.oootttttttToso.', '...oTTTTTTTTo...'];
export const TORSO_NOARMS = ['...otttttttto...', '...otttttttto...', '...otttttttto...', '...ottttttTTo...', '...oTTTTTTTTo...'];
export const TORSO_LAP = ['..oottttttttoo..', '.otottttttttoto.', '.otottttttttoto.', '.ototttttttToto.'];
const ARM_UP = ['.oo.', 'oso.', 'oto.', '.oto', '.oto', '..oo'];
export const LEGS = ['...oppppppppo...', '...opppoopppo...', '...oPppooPppo...', '..obbbboobbbbo..', '..oooooooooooo..'];
export const LEGS_STEP = ['...oppppppppo...', '...opppoopppo...', '..obbbbooPppo...', '..ooooooobbbbo..', '........oooooo..'];
export const LEGS_CROSS = ['.ospPppppppPpso.', 'obbpppPPPPpppbbo', '.oooooooooooooo.'];
export const LEGS_FLOOR = ['...oppppppppo...', '..opppPooPpppo..', '..obbbboobbbbo..', '..oooooooooooo..'];
export const HELD_GUITAR = [
  '..........oo..',
  '.........onno.',
  '.ooooo..onno..',
  'ogggggoonno...',
  'oggNNggnno....',
  'oggNNgGoo.....',
  '.oggGGGo......',
  '..ooooo.......',
];

type Face = 'open' | 'closed' | 'sad' | 'happy';
function face(c: Ctx, x: number, y: number, kind: Face) {
  const px = (i: number, j: number, col: string) => r(c, x + i, y + j, 1, 1, col);
  if (kind === 'closed') {
    for (const i of [4, 5, 10, 11]) px(i, 8, O);
  } else if (kind === 'sad') {
    px(5, 8, O);
    px(10, 8, O);
    px(4, 7, '#b98562');
    px(11, 7, '#b98562');
  } else {
    for (const i of [5, 10]) (px(i, 7, O), px(i, 8, O));
    px(5, 7, '#4a3a5a');
    px(10, 7, '#4a3a5a');
  }
  if (kind !== 'sad') for (const i of [3, 4, 11, 12]) px(i, 9, '#f0a090');
  if (kind === 'happy') (px(7, 9, '#b5524a'), px(8, 9, '#b5524a'));
  else if (kind === 'sad') (px(7, 10, '#a86a52'), px(8, 10, '#a86a52'));
  else px(7, 9, '#c98a72'), px(8, 9, '#c98a72');
}
export function head(c: Ctx, x: number, y: number, kind: Face) {
  put(c, HEAD, x, y);
  face(c, x, y, kind);
}

type Pose = { torso?: string[]; legs?: string[]; flip?: boolean; face: Face; bob?: number; headDy?: number; armsUp?: boolean };
// cx is the centre, base is the y of the floor under the feet. Returns the torso position for overlays.
export function person(c: Ctx, cx: number, base: number, p: Pose) {
  const x = Math.round(cx) - 8;
  const b = Math.round(base);
  const legs = p.legs ?? LEGS;
  const torso = p.torso ?? TORSO;
  r(c, x + 2, b - 1, 12, 2, 'rgba(40,20,30,.25)');
  r(c, x + 4, b + 1, 8, 1, 'rgba(40,20,30,.25)');
  const ly = b - legs.length;
  const ty = ly - torso.length + (p.bob ?? 0);
  put(c, legs, x, ly, p.flip);
  put(c, torso, x, ty, p.flip);
  const hy = ty - 12 + (p.headDy ?? 0);
  head(c, x, hy, p.face);
  if (p.armsUp) {
    put(c, ARM_UP, x - 1, ty - 5);
    put(c, ARM_UP, x + 13, ty - 5, true);
  }
  return { x, ty, hy };
}

// ---------- Room ----------

const at = (c: Ctx, [dx, dy]: Off, paint: () => void) => {
  c.save();
  c.translate(dx, dy);
  paint();
  c.restore();
};

export function draw(c: Ctx, s: Scene, L: Layout) {
  const o = L.off;
  background(c, L);
  at(c, o.poster, () => poster(c));
  L.windows.forEach((w) => at(c, w, () => windowPane(c, s)));
  at(c, o.calendar, () => calendar(c, s));
  at(c, o.board, () => board(c, s));
  at(c, o.door, () => (door(c, s), doorMat(c, s)));
  L.rugs.forEach((w) => at(c, w, () => rug(c)));
  at(c, o.mat, () => medMat(c, s));
  at(c, o.treadmill, () => treadmillBase(c, s));
  const items: { y: number; paint: () => void }[] = [
    { y: 106 + o.bed[1], paint: () => at(c, o.bed, () => bed(c, s)) },
    { y: 99 + o.table[1], paint: () => at(c, o.table, () => table(c, s)) },
    { y: 134 + o.guitar[1], paint: () => at(c, o.guitar, () => guitarStand(c, s)) },
    { y: 162 + o.treadmill[1], paint: () => at(c, o.treadmill, () => treadmillConsole(c, s)) },
    ...L.plants.map((p) => ({ y: 120 + p[1], paint: () => at(c, p, () => plant(c)) })),
  ];
  if (!s.hideChar) items.push({ y: s.char.y, paint: () => character(c, s) });
  items.sort((a, b) => a.y - b.y).forEach((i) => i.paint());
  if (!s.hideChar) effects(c, s, L);
  if (s.evening) {
    r(c, 0, 0, L.w, L.h, 'rgba(30,22,80,0.42)');
    at(c, o.table, () => {
      r(c, 70, 58, 20, 22, 'rgba(255,224,102,0.16)');
      r(c, 73, 55, 14, 28, 'rgba(255,224,102,0.16)');
    });
  }
  // each room's own edge
  for (let i = 0; i < L.rooms; i++) {
    r(c, i * ROOM_W, 0, 3, L.h, '#30242f');
    r(c, i * ROOM_W + ROOM_W - 3, 0, 3, L.h, '#30242f');
  }
  r(c, 0, L.h - 3, L.w, 3, '#30242f');
}

function background(c: Ctx, L: Layout) {
  // back wall
  r(c, 0, 0, L.w, 52, '#f3e4c4');
  for (let x = 5; x < L.w; x += 8) r(c, x, 4, 3, 40, '#ecd8b0');
  for (let x = 6; x < L.w; x += 8) for (let y = 8; y < 42; y += 8) r(c, x, y, 1, 1, '#d9bf8f');
  r(c, 0, 0, L.w, 3, '#30242f');
  r(c, 0, 3, L.w, 1, '#d0b98c');
  r(c, 0, 44, L.w, 1, O);
  r(c, 0, 45, L.w, 6, '#a86f43');
  r(c, 0, 45, L.w, 1, '#cf9460');
  r(c, 0, 50, L.w, 1, '#8a5a33');
  r(c, 0, 51, L.w, 1, O);

  // plank floor
  for (let y = 52, i = 0; y < L.h; y += 8, i++) {
    r(c, 0, y, L.w, 8, i % 2 ? '#cc965f' : '#c48c56');
    r(c, 0, y, L.w, 1, '#d9a56e');
    r(c, 0, y + 7, L.w, 1, '#a57246');
    for (let x = (i * 23) % 38; x < L.w; x += 38) {
      r(c, x, y, 1, 7, '#a57246');
      r(c, x + 1, y + 1, 1, 6, '#d9a56e');
      r(c, x + 12, y + 3, 5, 1, '#b98050');
    }
  }
  r(c, 0, 52, L.w, 2, 'rgba(60,30,20,.28)');
  r(c, 0, 54, L.w, 1, 'rgba(60,30,20,.12)');

}

function poster(c: Ctx) {
  box(c, 6, 8, 36, 30, '#fbf0d3');
  r(c, 40, 9, 1, 28, '#e6d6ae');
  r(c, 7, 36, 34, 1, '#e6d6ae');
  box(c, 21, 6, 6, 4, '#e8845c');
  r(c, 7, 38, 36, 1, 'rgba(60,30,20,.2)');

}

function windowPane(c: Ctx, s: Scene) {
  box(c, 46, 9, 20, 28, '#a86f43');
  r(c, 47, 10, 18, 1, '#cf9460');
  r(c, 48, 11, 16, 24, O);
  if (s.evening) {
    r(c, 49, 12, 14, 22, '#28306b');
    r(c, 49, 26, 14, 8, '#3a3f85');
    r(c, 57, 14, 4, 4, '#fff4d6');
    r(c, 59, 14, 2, 2, '#28306b');
    for (const [sx, sy] of [[51, 15], [54, 22], [61, 24], [52, 29]]) r(c, sx, sy, 1, 1, '#fff');
  } else {
    r(c, 49, 12, 14, 22, '#7ec8f2');
    r(c, 49, 22, 14, 6, '#a9dcf7');
    r(c, 49, 28, 14, 6, '#7cc46a');
    r(c, 49, 28, 6, 1, '#a9dcf7');
    r(c, 58, 14, 4, 4, '#ffe066');
    const cx = 49 + (Math.floor(s.t / 1200) % 9);
    r(c, cx, 19, 6, 2, '#fff');
    r(c, cx + 1, 18, 3, 1, '#fff');
    r(c, 50, 13, 1, 3, 'rgba(255,255,255,.6)');
    r(c, 51, 13, 1, 1, 'rgba(255,255,255,.6)');
  }
  r(c, 55, 11, 2, 24, '#8a5a33');
  r(c, 48, 22, 16, 2, '#8a5a33');
  box(c, 45, 36, 22, 3, '#cf9460');
  // curtains
  box(c, 44, 7, 24, 3, '#8a5a33');
  for (const x of [44, 64]) {
    box(c, x, 9, 5, 26, '#d1495b');
    r(c, x + 2, 10, 1, 24, '#a8324a');
    r(c, x + 1, 10, 1, 24, '#e8707c');
  }

}

function calendar(c: Ctx, s: Scene) {
  if (s.showCalendar) {
    box(c, 69, 11, 12, 15, '#fffdf5');
    r(c, 70, 12, 10, 3, '#d1495b');
    r(c, 72, 10, 1, 2, O);
    r(c, 77, 10, 1, 2, O);
    r(c, 73, 17, 4, 1, O);
    r(c, 76, 18, 1, 2, O);
    r(c, 75, 20, 1, 3, O);
    r(c, 70, 26, 12, 1, 'rgba(60,30,20,.2)');
  }

}

function board(c: Ctx, s: Scene) {
  if (s.showBoard) {
    box(c, 84, 9, 15, 17, '#a86f43');
    r(c, 86, 11, 11, 13, '#d9ac6a');
    box(c, 87, 13, 9, 9, s.done.generic ? '#b9e4a8' : '#ffe066');
    r(c, 91, 12, 1, 2, '#d1495b');
    r(c, 89, 16, 5, 1, 'rgba(60,30,20,.35)');
    r(c, 89, 18, 4, 1, 'rgba(60,30,20,.35)');
  }

}

function door(c: Ctx, s: Scene) {
  const open = s.char.acting === 'walk' && s.char.actT < 2200;
  box(c, 101, 11, 22, 41, '#8a5a33');
  r(c, 102, 12, 20, 1, '#a86f43');
  r(c, 103, 13, 18, 39, O);
  if (open) {
    r(c, 104, 14, 16, 38, s.evening ? '#1d1f4d' : '#cfeeff');
    r(c, 104, 40, 16, 12, s.evening ? '#2f5d3a' : '#7cc46a');
    r(c, 109, 40, 6, 12, s.evening ? '#77778a' : '#e6dccb');
    r(c, 104, 14, 16, 2, 'rgba(0,0,0,.25)');
    r(c, 118, 14, 3, 38, '#b0703f');
    r(c, 117, 14, 1, 38, O);
  } else {
    r(c, 104, 14, 16, 38, '#b9763f');
    r(c, 104, 14, 16, 1, '#d79458');
    r(c, 104, 14, 1, 38, '#d79458');
    for (const [py, ph] of [[17, 13], [33, 16]]) {
      r(c, 106, py, 12, ph, '#8a5a33');
      r(c, 107, py + 1, 11, ph - 1, '#a36838');
      r(c, 107, py + ph - 1, 11, 1, '#c58449');
    }
    box(c, 105, 30, 3, 3, '#ffe066');
  }
}

// Things that lie flat on the floor: nothing passes behind them.
function doorMat(c: Ctx, s: Scene) {
  box(c, 102, 54, 20, 8, '#6b8f71');
  r(c, 104, 56, 16, 1, '#8fb394');
  r(c, 104, 59, 16, 1, '#557a5c');
  if (s.char.acting !== 'walk') {
    for (const x of [105, 113]) {
      box(c, x, 55, 6, 5, '#e63946');
      r(c, x + 1, 58, 4, 1, '#fff');
      r(c, x + 2, 56, 2, 1, '#ff7a85');
    }
  }
}

function rug(c: Ctx) {
  for (let x = 45; x < 84; x += 2) (r(c, x, 127, 1, 2, '#f0dcb4'), r(c, x, 159, 1, 2, '#f0dcb4'));
  box(c, 44, 128, 40, 32, '#b4533c');
  r(c, 46, 130, 36, 28, '#e8b06a');
  r(c, 47, 131, 34, 26, '#c8603f');
  r(c, 50, 134, 28, 20, '#b4533c');
  for (let i = 0; i < 5; i++) r(c, 62 - i, 140 + i, 4 + i * 2, 1, '#e8b06a');
  for (let i = 0; i < 4; i++) r(c, 59 + i, 145 + i, 10 - i * 2, 1, '#e8b06a');
}

function medMat(c: Ctx, s: Scene) {
  const using = s.char.acting === 'meditate';
  if (s.done.meditate && !using) {
    r(c, 11, 185, 32, 1, 'rgba(40,20,30,.25)');
    box(c, 9, 174, 36, 11, '#7b5ea7');
    r(c, 10, 175, 34, 2, '#9d83c4');
    r(c, 10, 182, 34, 2, '#5d4585');
    box(c, 9, 174, 7, 11, '#9d83c4');
    r(c, 11, 177, 3, 5, '#7b5ea7');
    r(c, 12, 178, 1, 3, '#5d4585');
    box(c, 26, 174, 4, 11, '#f0a25a');
  } else {
    box(c, 8, 164, 38, 24, '#7b5ea7');
    r(c, 9, 165, 36, 1, '#9d83c4');
    r(c, 9, 186, 36, 1, '#5d4585');
    r(c, 11, 167, 32, 1, '#9d83c4');
    r(c, 11, 184, 32, 1, '#9d83c4');
    r(c, 11, 167, 1, 18, '#9d83c4');
    r(c, 42, 167, 1, 18, '#9d83c4');
    if (!using) {
      put(c, ['...oooooooooo...', '.oocccccccccCoo.', 'occccccccccccCCo', 'occccccccccccCCo', 'oCccccccccccCCCo', '.ooCCCCCCCCCCoo.', '...oooooooooo...'], 19, 172);
      r(c, 26, 174, 2, 1, '#ffd0a0');
    }
  }
}

function treadmillBase(c: Ctx, s: Scene) {
  box(c, 87, 158, 32, 36, '#4a4a58');
  r(c, 88, 159, 2, 34, '#9d9fb5');
  r(c, 116, 159, 2, 34, '#6c6e84');
  r(c, 90, 159, 26, 31, O);
  r(c, 91, 160, 24, 29, '#3a3a46');
  const off = s.char.acting === 'treadmill' ? Math.floor(s.t / 45) : 0;
  for (let k = 0; k < 5; k++) r(c, 91, 160 + ((k * 6 + off) % 29), 24, 1, '#55566a');
  r(c, 88, 190, 30, 3, '#2f2f3a');
  r(c, 89, 195, 28, 1, 'rgba(40,20,30,.25)');
}

function bed(c: Ctx, s: Scene) {
  const sleeping = s.char.acting === 'sleep';
  r(c, 8, 106, 30, 2, 'rgba(40,20,30,.25)');
  // headboard
  box(c, 6, 39, 32, 13, '#a86f43');
  r(c, 7, 40, 30, 1, '#cf9460');
  r(c, 7, 48, 30, 3, '#8a5a33');
  r(c, 12, 42, 20, 5, '#b9763f');
  // mattress and sheet
  box(c, 6, 51, 32, 50, '#f4efe6');
  r(c, 36, 52, 1, 48, '#d9d4cc');
  if (sleeping) {
    box(c, 11, 53, 22, 10, '#ffffff');
    head(c, 14, 51, 'closed');
    const breathe = Math.floor(s.t / 650) % 2;
    box(c, 6, 62, 32, 39, '#4f7cac');
    r(c, 7, 63, 30, 3, '#a9c7e8');
    r(c, 7, 66, 30, 1, '#3d6690');
    r(c, 34, 67, 3, 33, '#3d6690');
    r(c, 13 - breathe, 70, 18 + breathe * 2, 24, '#5d8cbf');
    r(c, 15, 71, 12, 2, '#79a5d4');
  } else if (s.done.sleep) {
    box(c, 11, 53, 22, 9, '#ffffff');
    r(c, 12, 60, 20, 1, '#d9d4e0');
    r(c, 31, 54, 1, 7, '#d9d4e0');
    box(c, 6, 63, 32, 38, '#4f7cac');
    r(c, 7, 64, 30, 4, '#a9c7e8');
    r(c, 7, 68, 30, 1, '#3d6690');
    r(c, 34, 69, 3, 31, '#3d6690');
    for (let y = 73; y < 98; y += 6) for (let x = 10 + ((y / 6) % 2 ? 3 : 0); x < 33; x += 6) r(c, x, y, 2, 2, '#6f9bc9');
  } else {
    // unmade: pillow askew, blanket pushed down in a heap
    box(c, 9, 54, 21, 9, '#ffffff');
    r(c, 10, 61, 19, 1, '#d9d4e0');
    box(c, 27, 52, 7, 6, '#ffffff');
    r(c, 12, 68, 14, 1, '#d9d4cc');
    r(c, 18, 73, 12, 1, '#d9d4cc');
    box(c, 6, 80, 32, 21, '#4f7cac');
    box(c, 8, 76, 12, 7, '#4f7cac');
    box(c, 22, 78, 13, 5, '#4f7cac');
    r(c, 9, 81, 10, 2, '#4f7cac');
    r(c, 23, 81, 11, 2, '#4f7cac');
    r(c, 9, 77, 10, 2, '#a9c7e8');
    r(c, 23, 79, 11, 1, '#a9c7e8');
    r(c, 34, 84, 3, 16, '#3d6690');
    r(c, 12, 88, 8, 1, '#3d6690');
    r(c, 22, 93, 9, 1, '#3d6690');
  }
  // foot of the frame
  box(c, 6, 100, 32, 7, '#a86f43');
  r(c, 7, 101, 30, 1, '#cf9460');
  r(c, 7, 104, 30, 2, '#8a5a33');
}

function table(c: Ctx, s: Scene) {
  const reading = s.char.acting === 'read';
  r(c, 48, 99, 36, 2, 'rgba(40,20,30,.25)');
  if (reading) {
    head(c, 58, 54, Math.floor(s.t / 1100) % 4 === 3 ? 'closed' : 'open');
    put(c, TORSO.slice(0, 4), 58, 66);
  } else {
    // empty chair
    box(c, 58, 59, 16, 13, '#7b5ea7');
    r(c, 59, 60, 14, 2, '#9d83c4');
    r(c, 62, 64, 1, 7, '#5d4585');
    r(c, 66, 64, 1, 7, '#5d4585');
    r(c, 70, 64, 1, 7, '#5d4585');
  }
  // top
  box(c, 46, 70, 40, 13, '#dba06a');
  r(c, 47, 71, 38, 1, '#f2c692');
  r(c, 51, 76, 9, 1, '#c98a58');
  r(c, 64, 80, 12, 1, '#c98a58');
  // front and legs
  box(c, 46, 82, 40, 8, '#a86f43');
  r(c, 47, 83, 38, 1, '#c08552');
  box(c, 62, 85, 8, 3, '#8a5a33');
  box(c, 47, 89, 5, 10, '#8a5a33');
  box(c, 80, 89, 5, 10, '#8a5a33');
  r(c, 48, 90, 1, 8, '#a86f43');
  r(c, 81, 90, 1, 8, '#a86f43');
  // lamp
  const lit = s.evening || reading;
  box(c, 76, 75, 8, 4, '#55566a');
  r(c, 77, 76, 6, 1, '#8d8fa3');
  box(c, 79, 67, 3, 9, '#55566a');
  box(c, 75, 60, 11, 4, lit ? '#ffe066' : '#e0a458');
  box(c, 74, 63, 13, 5, lit ? '#ffd23f' : '#c98a3a');
  r(c, 76, 61, 3, 1, lit ? '#fff7c2' : '#f0c078');
  if (reading) {
    box(c, 57, 72, 18, 8, '#ffffff');
    r(c, 65, 72, 2, 8, '#b23a48');
    for (const y of [74, 76]) (r(c, 59, y, 5, 1, '#bdb6a8'), r(c, 68, y, 5, 1, '#bdb6a8'));
    r(c, 58, 78, 7, 1, '#d9d4cc');
    r(c, 67, 78, 7, 1, '#d9d4cc');
    r(c, 56, 75, 2, 2, PAL.s);
    r(c, 74, 75, 2, 2, PAL.s);
    if (Math.floor(s.t / 550) % 3 === 0) (r(c, 66, 69, 3, 3, O), r(c, 67, 70, 1, 2, '#fff'));
  } else {
    box(c, 49, 72, 11, 8, '#b23a48');
    r(c, 50, 73, 9, 1, '#d1596a');
    r(c, 50, 78, 9, 1, '#fff');
    r(c, 52, 75, 5, 1, '#ffe066');
    if (s.done.read) (r(c, 56, 79, 3, 4, O), r(c, 57, 79, 1, 3, '#ffe066'));
  }
}

export const GUITAR = [
  '....oooo....',
  '...onnnno...',
  '...onNNno...',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '....onno....',
  '...oonnoo...',
  '..ogggnnggo.',
  '.ogggggggGGo',
  '.oggoNNoggGo',
  '.oggoNNoggGo',
  '..oggggggGo.',
  '.oggggggggGo',
  'ogggggggggGo',
  'oggnnnnnngGo',
  'ogggggggGGGo',
  '.oggggGGGGo.',
  '..oooooooo..',
];
function guitarStand(c: Ctx, s: Scene) {
  r(c, 11, 134, 14, 2, 'rgba(40,20,30,.25)');
  box(c, 16, 118, 3, 16, '#55566a');
  box(c, 11, 132, 13, 3, '#55566a');
  r(c, 12, 133, 11, 1, '#8d8fa3');
  if (s.char.acting === 'guitar') return;
  put(c, GUITAR, 12, 109);
  if (s.done.guitar) {
    // a note sticker on the body
    r(c, 20, 126, 1, 3, '#fff');
    r(c, 19, 128, 1, 1, '#fff');
  }
}

export const PLANT = [
  '.....ll..l....',
  '..l.lLl.lLl...',
  '.lLllLllLLl.l.',
  '.lLLlLlLLl.lLl',
  '..lLLLLLLllLl.',
  '.l.lLLLLLLLl..',
  'lLllLLoLLLl...',
  '.lLLLoooLl....',
  '...oooooooo...',
  '...okkkkkko...',
  '...okkkkKKo...',
  '....okkkKo....',
  '....okkKKo....',
  '....oooooo....',
];
function plant(c: Ctx) {
  r(c, 109, 119, 10, 2, 'rgba(40,20,30,.25)');
  put(c, PLANT, 107, 106);
}

function treadmillConsole(c: Ctx, s: Scene) {
  const running = s.char.acting === 'treadmill';
  box(c, 87, 142, 4, 20, '#8d8fa3');
  box(c, 115, 142, 4, 20, '#8d8fa3');
  r(c, 88, 143, 1, 18, '#c5c7d9');
  r(c, 116, 143, 1, 18, '#c5c7d9');
  box(c, 88, 136, 30, 11, '#3a3a46');
  r(c, 89, 137, 28, 1, '#6c6e84');
  box(c, 93, 138, 20, 6, running ? '#7cfc8a' : '#3d5a4a');
  if (running) {
    const n = Math.floor(s.t / 200) % 5;
    for (let i = 0; i <= n; i++) r(c, 95 + i * 3, 142 - i, 2, 1 + i, '#1f7a3a');
  } else r(c, 95, 140, 6, 1, '#5d8a6c');
  box(c, 90, 147, 26, 3, '#8d8fa3');
  if (s.done.treadmill && !running) {
    box(c, 85, 147, 7, 10, '#f4efe6');
    r(c, 86, 154, 5, 1, '#d1495b');
    r(c, 86, 152, 5, 1, '#d1495b');
  }
}

export function character(c: Ctx, s: Scene) {
  const { x, y, moving, acting, actT } = s.char;
  const f = (ms: number, n = 2) => Math.floor(s.t / ms) % n;
  if (acting === 'sleep' || acting === 'read') return; // drawn as part of the bed and the table
  if (acting === 'walk') {
    if (actT > 350 && actT < 1900) return; // outside
    person(c, x, y, { legs: LEGS_STEP, flip: !!f(140), face: 'happy' });
    return;
  }
  if (acting === 'treadmill') {
    const a = f(120);
    person(c, x, y - a, { legs: LEGS_STEP, torso: TORSO_RUN, flip: !!a, face: f(700) ? 'open' : 'happy' });
    return;
  }
  if (acting === 'meditate') {
    person(c, x, y - f(800), { legs: LEGS_CROSS, torso: TORSO_LAP, face: 'closed' });
    return;
  }
  if (acting === 'guitar') {
    const p = person(c, x, y, { face: f(900) ? 'happy' : 'closed', bob: f(300) });
    put(c, HELD_GUITAR, p.x + 2, p.ty - 1);
    r(c, p.x + 5, p.ty + 2 + f(150) * 2, 2, 1, PAL.s);
    r(c, p.x + 12, p.ty + 1, 1, 1, PAL.s);
    return;
  }
  if (acting === 'generic') {
    person(c, x, y - (f(170) ? 3 : 0), { torso: TORSO_NOARMS, armsUp: true, face: 'happy' });
    return;
  }
  if (acting === 'slump') {
    person(c, x, y, { face: 'sad', bob: 1, headDy: 1 });
    return;
  }
  if (moving) {
    person(c, x, y, { legs: LEGS_STEP, torso: TORSO_RUN, flip: !!f(130), face: 'open', bob: f(130) });
    return;
  }
  // Idle follows HP.
  const blink = s.t % 3200 < 140;
  if (s.mood === 'exhausted') person(c, x, y, { legs: LEGS_FLOOR, torso: TORSO_LAP, face: 'closed', headDy: 1 + f(1600) });
  else if (s.mood === 'low') person(c, x, y, { face: blink ? 'closed' : 'sad', bob: f(1400), headDy: 1 });
  else if (s.mood === 'ok') person(c, x, y, { face: blink ? 'closed' : 'open', bob: f(800) });
  else person(c, x, y, { face: blink ? 'closed' : 'happy', bob: f(420) });
}

// A small glyph with a dark drop shadow, so particles read on any background.
export function glyph(c: Ctx, rows: string[], x: number, y: number, col: string) {
  for (const [dx, dy, colour] of [[1, 1, O], [0, 0, col]] as const) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && r(c, x + i + dx, y + j + dy, 1, 1, colour)));
  }
}
const Z = ['xxxx', '..x.', '.x..', 'xxxx'];
const NOTE = ['..xx', '..x.', '..x.', 'xxx.', 'xxx.'];
const SPARK = ['.x.', 'xxx', '.x.'];
const DROP = ['x', 'x'];

export function effects(c: Ctx, s: Scene, L: Layout) {
  const { x, y, acting, actT } = s.char;
  const rise = (period: number, offset = 0) => ((actT + offset) % period) / period;
  if (acting === 'sleep') {
    for (const o of [0, 550]) {
      const k = rise(1100, o);
      glyph(c, Z, L.off.bed[0] + 30 + k * 6, L.off.bed[1] + 50 - k * 12, '#fff');
    }
  }
  if (acting === 'guitar') {
    for (const o of [0, 450]) {
      const k = rise(900, o);
      glyph(c, NOTE, x + 8 + (o ? 6 : 0) + Math.sin(k * 6) * 2, y - 26 - k * 14, o ? '#ffe066' : '#fff');
    }
  }
  if (acting === 'treadmill') {
    glyph(c, DROP, x - 10, y - 18 + rise(500) * 6, '#8fd3f4');
    glyph(c, DROP, x + 9, y - 16 + rise(500, 250) * 6, '#8fd3f4');
  }
  if (acting === 'meditate') {
    const a = actT / 400;
    for (let i = 0; i < 3; i++) {
      if (Math.floor(a * 2 + i) % 3) glyph(c, SPARK, x - 1 + Math.cos(a + i * 2.1) * 13, y - 14 + Math.sin(a + i * 2.1) * 9, '#ffe066');
    }
  }
  if (acting === 'generic') {
    const k = rise(650);
    for (const [dx, dy] of [[-12, -22], [10, -24], [-1, -31]]) glyph(c, SPARK, x + dx * (0.7 + k * 0.4), y + dy * (0.8 + k * 0.3), '#ffe066');
  }
  if (acting === 'slump') {
    box(c, x - 6, y - 30, 12, 5, '#8d8fa3');
    box(c, x - 3, y - 32, 7, 4, '#8d8fa3');
    r(c, x - 5, y - 29, 10, 3, '#8d8fa3');
    glyph(c, DROP, x - 4 + (Math.floor(actT / 220) % 3) * 3, y - 25, '#6fa8dc');
  }
  if (acting === 'walk' && actT > 350 && actT < 1900) {
    const n = Math.floor((actT - 350) / 250) % 4;
    for (let i = 0; i <= n; i++) r(c, L.off.door[0] + 110 + (i % 2) * 3, L.off.door[1] + 48 - i * 3, 2, 1, s.evening ? '#b8b8c8' : '#8a7a66');
  }
  if (!acting && !s.char.moving && s.mood === 'exhausted') {
    const n = Math.floor(s.t / 500) % 4;
    for (let i = 0; i < n; i++) glyph(c, ['x'], x + 8 + i * 3, y - 22, '#fff');
  }
}
