// Pixel-art pieces shared outside the room canvas: the room's palette and tiny glyphs drawn as SVG rects, so they
// stay crisp at any size. No client code here, so server components can use the constants too.

export const PX = {
  bg: '#30242f', // the room's background
  ink: '#2b2233',
  shade: '#1c1520',
  cream: '#fff4d6',
  yellow: '#ffe066',
  red: '#d1495b',
  green: '#2f7d3b',
  sky: '#8fd3f4',
};

const PAL: Record<string, string> = {
  o: PX.ink,
  y: PX.yellow,
  Y: '#e0a82e',
  g: '#cf9460',
  G: '#8a5a33',
  W: '#d9d4cc',
  r: PX.red,
  c: PX.sky,
  C: '#4f7cac',
  k: 'rgba(0,0,0,.25)',
};

export const GLYPH = {
  star: ['...o...', '..oyo..', 'oooyooo', 'oyyyyyo', '.oyyyo.', '.oyoyo.', 'oo...oo'],
  starEmpty: ['...o...', '..oko..', 'oookooo', 'okkkkko', '.okkko.', '.okoko.', 'oo...oo'],
  chest: ['.oooooooooo.', 'oggggggggggo', 'oGGGGGGGGGGo', 'oooooyyooooo', 'oggggyyggggo', 'oggggggggggo', 'oGGGGGGGGGGo', 'oooooooooooo'],
  chestOpen: ['.oooooooooo.', 'oGGGGGGGGGGo', 'oooooooooooo', 'oyYyYyyYyYyo', 'oooooooooooo', 'oggggyyggggo', 'oGGGGGGGGGGo', 'oooooooooooo'],
  lock: ['..ooo..', '.o...o.', '.o...o.', 'ooooooo', 'oWWWWWo', 'oWWoWWo', 'oWWWWWo', 'ooooooo'],
  tent: ['....o....', '...oco...', '..occco..', '.occoCco.', 'occoCCcco', 'ooooooooo'],
  flame: ['..o..', '.oro.', '.orro', 'orryo', 'oryyo', 'oryyo', '.ooo.'],
};

export function Glyph({ rows, px = 3, label }: { rows: string[]; px?: number; label?: string }) {
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {rows.flatMap((row, y) => [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[ch]} /> : null)))}
    </svg>
  );
}

export function StarRow({ stars, px = 2 }: { stars: number; px?: number }) {
  return (
    <span className="flex gap-px" aria-hidden>
      {[1, 2, 3].map((i) => (
        <Glyph key={i} rows={i <= stars ? GLYPH.star : GLYPH.starEmpty} px={px} />
      ))}
    </span>
  );
}
