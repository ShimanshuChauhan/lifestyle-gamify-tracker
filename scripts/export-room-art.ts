// Paints the placeholder art for each room layer and writes it to public/art/room/<layer>.png (docs/art/room.md).
// Run with `pnpm art:placeholders`. Plain Node: a tiny RGBA canvas and PNG encoder, no browser and no dependencies.
// Don't run it once final art is in public/art/room/: it would overwrite it. Pass layer names to export only those.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { PLACEHOLDER, type Paint } from '../components/room/placeholder-art.ts';
import { artFile, H, LAYERS, W, type Layer } from '../lib/room-layout.ts';

/** Just enough of a canvas for the placeholder art: solid fills over a transparent RGBA buffer. */
class Raster implements Paint {
  readonly px = new Uint8Array(W * H * 4);
  private rgba: [number, number, number, number] = [0, 0, 0, 255];
  set fillStyle(css: string) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(css);
    if (!m) throw new Error(`Placeholder art uses #rrggbb colours only, got ${css}`);
    this.rgba = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 255];
  }
  get fillStyle() {
    return '#' + this.rgba.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  private each(x: number, y: number, w: number, h: number, set: (i: number) => void) {
    for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) set((j * W + i) * 4);
  }
  fillRect(x: number, y: number, w: number, h: number) {
    this.each(Math.round(x), Math.round(y), Math.round(w), Math.round(h), (i) => this.px.set(this.rgba, i));
  }
  clearRect(x: number, y: number, w: number, h: number) {
    this.each(Math.round(x), Math.round(y), Math.round(w), Math.round(h), (i) => this.px.fill(0, i, i + 4));
  }
}

function png(px: Uint8Array): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA, no interlace
  const rows = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) rows.set(px.subarray(y * W * 4, (y + 1) * W * 4), y * (W * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const only = process.argv.slice(2) as Layer[];
for (const layer of LAYERS) {
  if (only.length && !only.includes(layer)) continue;
  const canvas = new Raster();
  PLACEHOLDER[layer](canvas);
  const file = path.join(import.meta.dirname, '..', 'public', artFile(layer));
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, png(canvas.px));
  console.log(`wrote ${path.relative(process.cwd(), file)}`);
}
