// The journey map (docs/adr/0003-journey-map-home-screen.md), shown on the Progress tab since the room became the home
// screen (docs/adr/0004-room-home-screen.md). Every Day is a stop on a path that climbs upward: the Character stands
// on today, the rest of the week waits above with its Chest, and past weeks fall away below. Display only: Stars and
// Chests are worked out from the Snapshot and nothing here logs anything.
import { Lock, Package, Star, Tent } from 'lucide-react';
import { DEFAULT_RULES, weekdayOf, type Day, type Snapshot } from '@/lib/engine';
import { percent } from '@/lib/format';
import { mapWeeks, type MapDay, type Stars } from '@/lib/journey';
import { Portrait } from './ui';

const WEEKDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Each week gets a region of the map; the theme follows the calendar week, so a week keeps its look as the window slides. */
const REGIONS = [
  { name: 'Meadow', bg: 'linear-gradient(#bbf7d0,#4ade80)', blob: '#16a34a', ink: '#14532d' },
  { name: 'Dunes', bg: 'linear-gradient(#fef3c7,#fbbf24)', blob: '#d97706', ink: '#78350f' },
  { name: 'Frost', bg: 'linear-gradient(#e0f2fe,#7dd3fc)', blob: '#0284c7', ink: '#0c4a6e' },
  { name: 'Ember', bg: 'linear-gradient(#ffe4e6,#fb7185)', blob: '#e11d48', ink: '#881337' },
  { name: 'Grove', bg: 'linear-gradient(#ede9fe,#a78bfa)', blob: '#7c3aed', ink: '#3b0764' },
];
const regionOf = (weekStart: Day) => REGIONS[Math.floor(Date.parse(weekStart) / (7 * 864e5)) % REGIONS.length];

/** How far a stop sits from the centre line, in percent, so the path winds. */
const sway = (row: number) => Math.sin(row * 0.95) * 30;

export function JourneyMap({ snapshot }: { snapshot: Snapshot }) {
  const weeks = mapWeeks(snapshot);
  let row = 0;
  return (
    <section className="bg-[#14532d]" aria-label="Journey map">
      {[...weeks].reverse().map((w) => {
        const region = regionOf(w.weekStart);
        const current = w.days.some((d) => d.day === snapshot.today.day);
        return (
          <section key={w.weekStart} className="relative overflow-hidden" style={{ background: region.bg }} aria-label={current ? 'This week' : `Week of ${w.weekStart}`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                aria-hidden
                className="absolute rounded-full opacity-25"
                style={{ background: region.blob, width: 40 + ((i * 37) % 50), height: 26 + ((i * 23) % 30), left: `${(i * 41 + w.days.length * 13) % 92}%`, top: `${(i * 29 + 7) % 90}%` }}
              />
            ))}
            <div className="relative flex items-center justify-between px-4 pb-1 pt-4">
              <div>
                <h3 className="font-game text-xl" style={{ color: region.ink }}>
                  {current ? 'This week' : `${region.name} · week of ${shortDate(w.weekStart)}`}
                </h3>
                <div className="text-[11px] font-bold opacity-70" style={{ color: region.ink }}>
                  {w.stars}★ · Chest at {w.chestAt}★
                </div>
              </div>
              <Chest open={w.chestOpen} stars={w.stars} need={w.chestAt} ink={region.ink} />
            </div>
            <ol className="relative">
              {[...w.days].reverse().map((d) => {
                const i = row++;
                const x = sway(i);
                const isToday = d.day === snapshot.today.day;
                return (
                  <li key={d.day} className="relative h-[86px]" data-today={isToday || undefined}>
                    {i > 0 && <PathSegment from={sway(i - 1)} to={x} />}
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + x}%` }}>
                      {isToday && (
                        <span className="anim-bob absolute -top-16 left-1/2 block -translate-x-1/2 drop-shadow-[0_6px_4px_rgba(0,0,0,.25)]">
                          <Portrait size={52} exhausted={snapshot.character.exhausted} />
                        </span>
                      )}
                      <Stop d={d} size={isToday ? 64 : 48} />
                      <div className="mt-1 text-center text-[10px] font-bold" style={{ color: region.ink }}>
                        {isToday ? 'TODAY' : `${WEEKDAY[weekdayOf(d.day) - 1]} ${Number(d.day.slice(8))}`}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <div className="bg-[#14532d] px-4 py-6 text-center text-sm text-white/80">
        {snapshot.consistency === null ? 'Your journey starts here' : `${percent(snapshot.consistency)} of your Targets met over the last ${DEFAULT_RULES.consistencyWindowDays} Days`}
      </div>
    </section>
  );
}

function PathSegment({ from, to }: { from: number; to: number }) {
  return (
    <svg className="absolute inset-x-0 -top-[43px] h-[86px] w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 86" aria-hidden>
      <path
        d={`M${50 + from} 0 C ${50 + from} 43, ${50 + to} 43, ${50 + to} 86`}
        stroke="#fff"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
        vectorEffect="non-scaling-stroke"
        opacity=".55"
      />
    </svg>
  );
}

const STOP_COLOURS: Record<Stars, string> = {
  0: 'bg-zinc-400 shadow-[0_5px_0_#52525b]',
  1: 'bg-amber-400 shadow-[0_5px_0_#b45309]',
  2: 'bg-lime-400 shadow-[0_5px_0_#4d7c0f]',
  3: 'bg-yellow-300 shadow-[0_5px_0_#ca8a04]',
};

/** One Day on the map: locked, a Rest camp, or its Stars and done/due count. */
function Stop({ d, size }: { d: MapDay; size: number }) {
  const box = { width: size, height: size };
  if (d.locked)
    return (
      <div style={box} className="grid place-items-center rounded-full bg-white/30 shadow-[0_5px_0_rgba(0,0,0,.15)] ring-2 ring-white/50" aria-label={`${d.day}, ahead`}>
        <Lock className="h-5 w-5 text-white" aria-hidden />
      </div>
    );
  if (d.rest)
    return (
      <div style={box} className="grid place-items-center rounded-full bg-sky-300 shadow-[0_5px_0_#0369a1]" aria-label={`${d.day}, Rest`}>
        <Tent className="h-6 w-6 text-sky-900" aria-hidden />
      </div>
    );
  return (
    <div style={box} className={`relative grid place-items-center rounded-full ${STOP_COLOURS[d.stars]}`} aria-label={`${d.day}, ${d.stars} Stars, ${d.done} of ${d.due} done`}>
      <span className="font-game text-sm text-black/60" aria-hidden>
        {d.done}/{d.due}
      </span>
      <span className="absolute -top-2.5 flex" aria-hidden>
        {[1, 2, 3].map((i) => (
          <Star key={i} className={`h-3.5 w-3.5 ${i <= d.stars ? 'fill-yellow-300 text-amber-600' : 'fill-black/25 text-transparent'}`} />
        ))}
      </span>
    </div>
  );
}

function Chest({ open, stars, need, ink }: { open: boolean; stars: number; need: number; ink: string }) {
  return (
    <div className={`flex flex-col items-center ${open ? 'anim-bob' : ''}`} aria-label={open ? 'Chest opened' : `Chest: ${stars} of ${need} Stars`}>
      <div className={`grid h-12 w-12 place-items-center rounded-lg ${open ? 'bg-yellow-300 shadow-[0_4px_0_#a16207,0_0_20px_#fde047]' : 'bg-black/20 ring-2 ring-white/40'}`}>
        <Package className={`h-7 w-7 ${open ? 'text-amber-800' : 'text-white'}`} aria-hidden />
      </div>
      <span className="font-game mt-0.5 text-[10px]" style={{ color: ink }} aria-hidden>
        {open ? 'Opened' : `${stars}/${need}★`}
      </span>
    </div>
  );
}

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (day: Day) => `${Number(day.slice(8))} ${MONTH[Number(day.slice(5, 7)) - 1]}`;
