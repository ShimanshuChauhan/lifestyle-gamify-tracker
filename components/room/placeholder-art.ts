// Placeholder art for the top-down bedroom, drawn in code and exported once as the PNG layers in public/art/room/
// (pnpm art:placeholders). The app never runs this file: it only draws the PNGs. Replace a PNG with final art and
// leave this file alone. Ported from the approved prototype (prototype/top-down-room).
//
// Only fillRect, clearRect and a solid fillStyle are used, so scripts/export-room-art.ts can paint it without a browser.
// Only relative imports with extensions: it runs in plain Node.
import { GLASS, LAMP, NIGHTSTAND, WINDOW, W, type Layer } from '../../lib/room-layout.ts';

/** The little of a 2D canvas the placeholder art needs. */
export interface Paint {
  fillStyle: string;
  fillRect(x: number, y: number, w: number, h: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
}

const O = '#2a1f2d'; // outline

const r = (c: Paint, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
const box = (c: Paint, x: number, y: number, w: number, h: number, fill: string) => {
  r(c, x, y, w, h, O);
  r(c, x + 1, y + 1, w - 2, h - 2, fill);
};
/** A filled ellipse drawn as whole-pixel rows, so its edge stays crisp. */
function disc(c: Paint, cx: number, cy: number, rx: number, ry: number, col: string) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    if (half > 0) r(c, cx - half, cy + y, half * 2, 1, col);
  }
}

function room(c: Paint) {
  // Back wall, with faint wallpaper stripes and a skirting board.
  r(c, 0, 0, W, 48, '#7f9ee0');
  r(c, 0, 0, W, 2, '#5a74b4');
  for (let x = 6; x < W; x += 12) r(c, x, 4, 1, 42, '#7593d6');
  r(c, 0, 46, W, 2, '#5a74b4');
  r(c, 0, 48, W, 4, '#6a5040');
  // Floor planks.
  r(c, 0, 52, W, 252, '#b38962');
  for (let y = 52, row = 0; y < 304; y += 10, row++) {
    r(c, 0, y, W, 1, '#94694a');
    for (let x = (row % 3) * 22 + 8; x < W; x += 60) r(c, x, y, 1, 10, '#94694a');
    if (row % 2) r(c, 0, y + 1, W, 1, '#bd9470');
  }
  // Bottom wall with the door and its mat.
  r(c, 0, 304, W, 16, '#6a83c4');
  r(c, 0, 302, W, 2, '#4f6299');
  const d = { x: 22, y: 300, w: 34, h: 20 };
  r(c, d.x - 2, d.y, d.w + 4, d.h, '#4a3322');
  r(c, d.x, d.y + 2, d.w, d.h - 2, '#7a5234');
  r(c, d.x + 3, d.y + 5, d.w - 6, 5, '#6b4a32');
  r(c, d.x + 3, d.y + 12, d.w - 6, 6, '#6b4a32');
  r(c, d.x + d.w - 6, d.y + 10, 2, 2, '#e0a82e');
  r(c, d.x - 4, d.y - 6, d.w + 8, 4, '#a07a58');
  // The window frame; the glass stays empty, as the sky is drawn behind this layer.
  const { x, y, w, h } = WINDOW;
  c.clearRect(GLASS.x, GLASS.y, GLASS.w, GLASS.h);
  const frame = (fx: number, fy: number, fw: number, fh: number) => r(c, fx, fy, fw, fh, '#6b4a32');
  frame(x, y, w, 3);
  frame(x, y + h - 3, w, 3);
  frame(x, y, 3, h);
  frame(x + w - 3, y, 3, h);
  frame(x + w / 2 - 1, y, 2, h); // muntins
  frame(x, y + h / 2 - 1, w, 2);
  r(c, x - 1, y + h - 1, w + 2, 2, '#8a6343'); // sill
}

function rug(c: Paint) {
  disc(c, 86, 192, 41, 29, '#1e5a62');
  disc(c, 86, 192, 39, 27, '#2f8a8c');
  disc(c, 86, 192, 33, 22, '#267a7d');
  disc(c, 86, 192, 31, 20, '#2f8a8c');
}

function desk(c: Paint) {
  const x = 104;
  const y = 40;
  r(c, x, y + 6, 36, 16, O);
  r(c, x + 1, y + 7, 34, 13, '#9c6b45');
  r(c, x + 1, y + 20, 34, 4, '#7a5234');
  r(c, x + 2, y + 24, 3, 6, '#5e3d25');
  r(c, x + 31, y + 24, 3, 6, '#5e3d25');
  // Laptop and a mug.
  box(c, x + 8, y + 9, 14, 9, '#3b3f55');
  r(c, x + 9, y + 10, 12, 5, '#5e7fb8');
  r(c, x + 25, y + 12, 4, 4, '#f3ead2');
  // Desk lamp; its glow at Night is drawn in code.
  r(c, LAMP.x - 1, LAMP.y + 6, 3, 8, '#3b3f55');
  box(c, LAMP.x - 4, LAMP.y, 9, 7, '#e0a82e');
  // Chair.
  box(c, 114, 72, 16, 12, '#4f6db0');
  r(c, 115, 82, 14, 2, '#3a5290');
  r(c, 116, 84, 2, 4, '#3b3f55');
  r(c, 126, 84, 2, 4, '#3b3f55');
}

function nightstand(c: Paint) {
  const { x, y } = NIGHTSTAND;
  box(c, x, y, 18, 20, '#7a5234');
  r(c, x + 1, y + 1, 16, 8, '#9c6b45');
  r(c, x + 2, y + 13, 14, 1, '#5e3d25');
  r(c, x + 8, y + 15, 2, 1, '#e0a82e');
  box(c, x + 4, y + 2, 10, 6, '#3b3f55');
  r(c, x + 6, y + 4, 2, 2, '#ff5a5a');
  r(c, x + 10, y + 4, 2, 2, '#ff5a5a');
}

function calendar(c: Paint) {
  const x = 6;
  const y = 12;
  box(c, x, y, 18, 22, '#f5efe0');
  r(c, x + 1, y + 1, 16, 5, '#d1495b');
  r(c, x + 5, y - 1, 1, 3, O);
  r(c, x + 12, y - 1, 1, 3, O);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) r(c, x + 2 + i * 4, y + 8 + j * 4, 2, 2, i + j * 4 === 9 ? '#d1495b' : '#b9b0a0');
}

function poster(c: Paint) {
  const x = 84;
  const y = 8;
  box(c, x, y, 20, 28, '#2e3a6e');
  r(c, x + 2, y + 2, 16, 3, '#f08a2c');
  // A mountain with a flag: keeping your promises.
  for (let i = 0; i < 7; i++) r(c, x + 10 - i, y + 10 + i, i * 2 + 1, 1, '#8fd3f4');
  r(c, x + 10, y + 6, 1, 5, '#f3ead2');
  r(c, x + 11, y + 6, 3, 2, '#f08a2c');
  for (let i = 0; i < 3; i++) r(c, x + 3 + i * 6, y + 21, 3, 2, '#f3ead2');
  r(c, x + 9, y + 1, 2, 1, '#c9c2b0');
}

function board(c: Paint) {
  const x = 108;
  const y = 8;
  box(c, x, y, 30, 24, '#c08a52');
  r(c, x + 1, y + 1, 28, 1, '#a0703e');
}

function bookshelf(c: Paint) {
  const x = 142;
  const y = 0;
  const w = 34;
  const h = 62;
  box(c, x, y, w, h, '#7a5234');
  r(c, x + 1, y + h - 6, w - 2, 5, '#5e3d25');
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

function bed(c: Paint) {
  const x = 4;
  const y = 52;
  const w = 46;
  const h = 90;
  box(c, x, y, w, h, '#6b4a32');
  r(c, x + 1, y + 1, w - 2, 6, '#8a6343');
  box(c, x + 3, y + 8, w - 6, h - 12, '#e8eef8');
  box(c, x + 7, y + 10, w - 14, 12, '#ffffff');
  r(c, x + 8, y + 19, w - 16, 2, '#cfd8ea');
  // An orange checked blanket, like the reference.
  const by = y + 28;
  for (let j = 0; by + j * 5 < y + h - 4; j++)
    for (let i = 0; i < 8; i++) r(c, x + 3 + i * 5, by + j * 5, i === 7 ? w - 41 : 5, Math.min(5, y + h - 4 - (by + j * 5)), (i + j) % 2 ? '#d9783a' : '#c4612b');
  r(c, x + 3, by, w - 6, 2, '#f0a060');
}

function cushion(c: Paint) {
  disc(c, 86, 191, 9, 6, '#4a2f60');
  disc(c, 86, 190, 8, 5, '#8a5a9e');
  disc(c, 86, 189, 4, 2, '#a679b8');
}

function guitar(c: Paint) {
  const x = 162;
  const y = 116;
  r(c, x - 7, y + 48, 14, 2, '#3b3f55');
  r(c, x - 1, y + 30, 2, 18, '#3b3f55');
  r(c, x - 1, y, 3, 22, '#5e3d25');
  box(c, x - 2, y - 2, 5, 6, '#3d2616');
  disc(c, x, y + 30, 8, 7, O);
  disc(c, x, y + 30, 7, 6, '#d98f3a');
  disc(c, x, y + 22, 6, 5, O);
  disc(c, x, y + 22, 5, 4, '#d98f3a');
  disc(c, x, y + 25, 2, 2, '#3d2616');
  r(c, x - 3, y + 32, 7, 1, '#3d2616');
  r(c, x, y + 3, 1, 28, '#e8e0c8');
}

function treadmill(c: Paint) {
  const x = 94;
  const y = 266;
  box(c, x, y + 8, 70, 24, '#4a4e66');
  r(c, x + 3, y + 11, 64, 18, '#1f2130');
  for (let i = 0; i < 64; i += 6) r(c, x + 3 + i, y + 11, 1, 18, '#2c2f42');
  box(c, x + 70, y, 10, 34, '#5b607d');
  r(c, x + 72, y + 4, 6, 4, '#8fe3a1');
  r(c, x + 72, y + 12, 6, 2, '#3b3f55');
  r(c, x + 66, y + 6, 4, 2, '#3b3f55');
  r(c, x + 66, y + 30, 4, 2, '#3b3f55');
}

function shoes(c: Paint) {
  const x = 58;
  const y = 286;
  for (const [dx, dy] of [[1, 1], [10, 3]]) {
    r(c, x + dx, y + dy, 8, 5, O);
    r(c, x + dx + 1, y + dy + 1, 6, 3, '#d1495b');
    r(c, x + dx + 1, y + dy + 3, 6, 1, '#f3ead2');
    r(c, x + dx + 2, y + dy + 1, 2, 1, '#f3ead2');
  }
}

/** How each layer's placeholder is painted, on a transparent W×H canvas. */
export const PLACEHOLDER: Record<Layer, (c: Paint) => void> = { room, rug, desk, nightstand, calendar, poster, board, bookshelf, 'book-gap': () => {}, bed, cushion, 'guitar-stand': () => {}, guitar, treadmill, shoes };
