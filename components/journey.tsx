// The journey map (docs/adr/0003-journey-map-home-screen.md), shown on the Progress tab since the room became the home
// screen (docs/adr/0004-room-home-screen.md), drawn in the room's pixel-art style. Every Day is a stop on a path that
// climbs upward: the Character stands on today, the rest of the week waits above with its Chest, and past weeks fall
// away below. Display only: Stars and Chests are worked out from the Snapshot and nothing here logs anything.
import { weekdayOf, type Day, type Snapshot } from '@/lib/engine';
import { mapWeeks, type MapDay, type MapWeek, type Stars } from '@/lib/journey';
import { GLYPH, Glyph, StarRow } from './pixel';
import { PixelCharacter } from './pixel-character';

const WEEKDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Each week gets a region of the map; the theme follows the calendar week, so a week keeps its look as the window slides. */
const REGIONS = [
  { name: 'Meadow', a: '#5fae5a', b: '#57a453' },
  { name: 'Dunes', a: '#e0b070', b: '#d8a664' },
  { name: 'Frost', a: '#a9d8e8', b: '#9fcfe0' },
  { name: 'Ember', a: '#c9744a', b: '#bf6b42' },
  { name: 'Grove', a: '#8a6fb0', b: '#8066a6' },
];
const regionOf = (weekStart: Day) => REGIONS[Math.floor(Date.parse(weekStart) / (7 * 864e5)) % REGIONS.length];

/** How far a stop sits from the centre line, in percent, snapped to steps so the path winds like tiles. */
const sway = (row: number) => Math.round(Math.sin(row * 0.95) * 6) * 5;
const ROW = 84;

const STOP_FILL: Record<Stars, string> = { 0: '#7a7186', 1: '#e09a48', 2: '#7cc46a', 3: '#ffe066' };

export function JourneyMap({ snapshot }: { snapshot: Snapshot }) {
  const weeks = mapWeeks(snapshot);
  let row = 0;
  return (
    <section className="font-pixel bg-[#2b2233]" aria-label="Journey map">
      {[...weeks].reverse().map((w) => {
        const region = regionOf(w.weekStart);
        const current = w.days.some((d) => d.day === snapshot.today.day);
        return (
          <section
            key={w.weekStart}
            className="relative border-b-[3px] border-[#2b2233]"
            style={{ background: `repeating-conic-gradient(${region.a} 0 25%, ${region.b} 0 50%) 0 0 / 16px 16px` }}
            aria-label={current ? 'This week' : `Week of ${w.weekStart}`}
          >
            <div className="relative z-10 flex items-center justify-between border-b-2 border-[#2b2233] bg-[#2b2233]/85 px-3 py-1.5 text-[#fff4d6]">
              <div>
                <h3 className="text-base leading-none">{current ? 'This week' : `${region.name} · ${shortDate(w.weekStart)}`}</h3>
                <div className="mt-0.5 text-[11px] text-[#fff4d6]/70">
                  {w.stars}★ · Chest at {w.chestAt}★
                </div>
              </div>
              <Chest w={w} />
            </div>
            <ol className="relative">
              {[...w.days].reverse().map((d, k) => {
                const i = row++;
                const x = sway(i);
                const isToday = d.day === snapshot.today.day;
                return (
                  <li key={d.day} className="relative" style={{ height: ROW }} data-today={isToday || undefined}>
                    {k > 0 && <Path from={sway(i - 1)} to={x} />}
                    <div className="absolute top-1/2 z-[1] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${50 + x}%` }}>
                      {isToday && (
                        <span className="absolute -top-[86px] left-1/2 -translate-x-1/2">
                          <PixelCharacter snapshot={snapshot} />
                        </span>
                      )}
                      <Stop d={d} size={isToday ? 54 : 42} />
                      <span className="mt-1 bg-[#2b2233] px-1 text-[10px] leading-tight text-[#fff4d6]">
                        {isToday ? 'TODAY' : `${WEEKDAY[weekdayOf(d.day) - 1]} ${Number(d.day.slice(8))}`}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <div className="px-4 py-5 text-center text-sm text-[#fff4d6]/80">Your journey starts here</div>
    </section>
  );
}

/** Stepping stones from the stop below up to this one, eased along an S-curve. */
function Path({ from, to }: { from: number; to: number }) {
  const n = 5;
  return (
    <div className="pointer-events-none absolute inset-x-0" style={{ top: -ROW / 2, height: ROW }} aria-hidden>
      {Array.from({ length: n }).map((_, k) => {
        const t = (k + 1) / (n + 1);
        const e = t * t * (3 - 2 * t);
        return <span key={k} className="absolute h-2 w-3 -translate-x-1/2 bg-[#fff4d6] shadow-[2px_2px_0_rgba(43,34,51,.5)]" style={{ left: `${50 + from + (to - from) * e}%`, top: t * ROW }} />;
      })}
    </div>
  );
}

/** One Day on the map: locked, a Rest camp, or its Stars and done/due count. */
function Stop({ d, size }: { d: MapDay; size: number }) {
  const box = { width: size, height: size };
  const base = 'relative grid place-items-center border-[3px] border-[#2b2233] shadow-[0_4px_0_#2b2233]';
  if (d.locked)
    return (
      <div style={box} className={`${base} border-dashed bg-[#2b2233]/40`} aria-label={`${d.day}, ahead`}>
        <Glyph rows={GLYPH.lock} />
      </div>
    );
  if (d.rest)
    return (
      <div style={{ ...box, background: '#8fd3f4' }} className={base} aria-label={`${d.day}, Rest`}>
        <Glyph rows={GLYPH.tent} />
      </div>
    );
  return (
    <div style={{ ...box, background: STOP_FILL[d.stars] }} className={base} aria-label={`${d.day}, ${d.stars} Stars, ${d.done} of ${d.due} done`}>
      <span className="text-sm leading-none text-[#2b2233]" aria-hidden>
        {d.done}/{d.due}
      </span>
      <span className="absolute -top-3">
        <StarRow stars={d.stars} />
      </span>
    </div>
  );
}

function Chest({ w }: { w: MapWeek }) {
  return (
    <span className={w.chestOpen ? 'anim-bob' : ''}>
      <Glyph rows={w.chestOpen ? GLYPH.chestOpen : GLYPH.chest} label={w.chestOpen ? 'Chest opened' : `Chest: ${w.stars} of ${w.chestAt} Stars`} />
    </span>
  );
}

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (day: Day) => `${Number(day.slice(8))} ${MONTH[Number(day.slice(5, 7)) - 1]}`;
