'use client';
// The home screen, as a journey map (docs/adr/0003-journey-map-home-screen.md). Every Day is a stop on a path that
// climbs upward: the Character stands on today, the rest of the week waits above with its Chest, and past weeks fall
// away below. Logging happens in a tray pinned above the tab bar.
import { Check, Coins, Heart, Lock, Package, Shield, ShieldOff, Star, Tent } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import { toggleBreak, toggleCompletion, type ActionResult } from '@/app/actions';
import { DEFAULT_RULES, weekdayOf, type Day, type DayView, type DueHabit, type Snapshot } from '@/lib/engine';
import { hpMood, percent } from '@/lib/format';
import { dayViewCount, mapWeeks, type MapDay, type Stars } from '@/lib/journey';
import { CharacterSheet } from './character-sheet';
import { burst, buzz, chime } from './fx';
import { Portrait, STAT_STYLE } from './ui';

type Mode = 'today' | 'yesterday';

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

export function Journey({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [mode, setMode] = useState<Mode>('today');
  const [sheet, setSheet] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const seq = useRef(0);
  const todayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    todayRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  const view = mode === 'today' ? snapshot.today : snapshot.yesterday;
  const show = (text: string) => setToast({ id: ++seq.current, text });

  function apply(before: Snapshot, run: () => Promise<ActionResult>, onDone?: (after: Snapshot) => void) {
    setError(null);
    startTransition(async () => {
      const r = await run();
      if (!r.ok) {
        setSnapshot(before);
        setError(r.error);
        return;
      }
      setSnapshot(r.snapshot);
      onDone?.(r.snapshot);
    });
  }

  /** Flips a Habit's Completion in the local snapshot so the tap responds instantly. */
  const optimistic = (day: Day, habitId: string): Snapshot => {
    const flip = (v: DayView) =>
      v.day !== day
        ? v
        : { ...v, habits: v.habits.map((h) => (h.habitId === habitId ? { ...h, completed: !h.completed, week: h.week && { ...h.week, done: h.week.done + (h.completed ? -1 : 1) } } : h)) };
    return { ...snapshot, today: flip(snapshot.today), yesterday: flip(snapshot.yesterday) };
  };

  function toggleHabit(h: DueHabit, el: Element) {
    const before = snapshot;
    setSnapshot(optimistic(view.day, h.habitId));
    buzz(h.completed ? 8 : 15);
    if (!h.completed) {
      burst(el, STAT_STYLE[h.stat].hex, 12);
      chime('up');
    }
    apply(
      before,
      () => toggleCompletion(h.habitId, view.day),
      (after) => {
        const xp = after.character.totalXp - before.character.totalXp;
        const coins = after.character.coins - before.character.coins;
        if (after.character.level > before.character.level) {
          chime('big');
          show(`Level ${after.character.level}!`);
        } else if (xp > 0) {
          show(`+${xp} XP · +${coins} 🪙`);
        }
      },
    );
  }

  function toggleBroken(commitmentId: string, broken: boolean) {
    setConfirming(null);
    if (!broken) {
      chime('down');
      buzz(40);
    }
    apply(snapshot, () => toggleBreak(commitmentId, view.day));
  }

  // Today and yesterday use their live views, so the map moves with a tap before the server answers.
  const live: Record<Day, ReturnType<typeof dayViewCount>> = {
    [snapshot.today.day]: dayViewCount(snapshot.today),
    [snapshot.yesterday.day]: dayViewCount(snapshot.yesterday),
  };
  const weeks = mapWeeks(snapshot).map((w) => {
    const days = w.days.map((d) => (live[d.day] && !d.rest ? { ...d, ...live[d.day] } : d));
    const stars = days.reduce((n, d) => n + d.stars, 0);
    return { ...w, days, stars, chestOpen: w.chestAt > 0 && stars >= w.chestAt };
  });
  const viewCount = dayViewCount(view);
  let row = 0;

  return (
    <div className="min-h-dvh bg-[#14532d] pb-[260px]">
      <Hud snapshot={snapshot} onCharacter={() => setSheet(true)} />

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
                <h2 className="font-game text-xl" style={{ color: region.ink }}>
                  {current ? 'This week' : `${region.name} · week of ${shortDate(w.weekStart)}`}
                </h2>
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
                const isYesterday = d.day === snapshot.yesterday.day;
                const selected = d.day === view.day;
                return (
                  <li key={d.day} className="relative h-[86px]">
                    {i > 0 && <PathSegment from={sway(i - 1)} to={x} />}
                    <div ref={isToday ? todayRef : undefined} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + x}%` }}>
                      {isToday && (
                        <button onClick={() => setSheet(true)} aria-label="Open Character" className="absolute -top-16 left-1/2 -translate-x-1/2 drop-shadow-[0_6px_4px_rgba(0,0,0,.25)]">
                          <span className="anim-bob block">
                            <Portrait size={52} exhausted={snapshot.character.exhausted} />
                          </span>
                        </button>
                      )}
                      {isToday || isYesterday ? (
                        <button
                          onClick={() => (setMode(isToday ? 'today' : 'yesterday'), setConfirming(null))}
                          aria-label={isToday ? 'Log today' : 'Log yesterday'}
                          aria-pressed={selected}
                          className={`block rounded-full ${selected ? 'anim-pulse-ring' : ''}`}
                        >
                          <Stop d={d} size={isToday ? 64 : 48} />
                        </button>
                      ) : (
                        <Stop d={d} size={48} />
                      )}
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

      {/* The tray */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-md px-2">
        <div className="rounded-t-[26px] bg-white px-3 pb-3 pt-2.5 text-[#2e1065] shadow-[0_-10px_30px_rgba(0,0,0,.25)]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-game truncate text-lg">
                {mode === 'today' ? 'Today' : 'Yesterday'} · {view.habits.filter((h) => h.completed).length} of {view.habits.length} done
              </div>
              {mode === 'yesterday' && (
                <button onClick={() => setMode('today')} className="text-xs font-bold text-violet-500 underline underline-offset-2">
                  Back to today
                </button>
              )}
              {view.rest && <div className="text-xs text-sky-700">Resting: no penalties on this Day</div>}
            </div>
            <StarRow stars={viewCount.stars} />
          </div>

          {confirming ? (
            <ConfirmBreak
              name={view.commitments.find((c) => c.commitmentId === confirming)?.name ?? ''}
              onYes={() => toggleBroken(confirming, false)}
              onNo={() => setConfirming(null)}
            />
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {view.habits.length === 0 && view.commitments.length === 0 && <p className="py-4 text-sm text-violet-400">Nothing to log on this Day.</p>}
              {view.habits.map((h) => {
                const st = STAT_STYLE[h.stat];
                const Icon = st.icon;
                return (
                  <button
                    key={h.habitId}
                    onClick={(e) => toggleHabit(h, e.currentTarget)}
                    aria-pressed={h.completed}
                    aria-label={`${h.name}${h.completed ? ', done' : ''}`}
                    className="flex w-[64px] shrink-0 flex-col items-center gap-1 active:scale-95"
                  >
                    <span
                      className={`grid h-14 w-14 place-items-center rounded-2xl transition ${h.completed ? 'translate-y-1 bg-green-500 shadow-[0_1px_0_#15803d]' : 'shadow-[0_5px_0_#ddd6fe]'}`}
                      style={h.completed ? undefined : { background: `${st.hex}1f` }}
                    >
                      {h.completed ? <Check className="h-7 w-7 text-white" strokeWidth={3} /> : <Icon className="h-7 w-7" style={{ color: st.hex }} />}
                    </span>
                    <span className="line-clamp-1 w-full text-center text-[10px] font-bold leading-tight">{h.name}</span>
                    <span className="font-game text-[10px] text-violet-400">{h.week ? `${h.week.done}/${h.week.times} wk` : `+${h.xp} XP`}</span>
                  </button>
                );
              })}
              {view.commitments.map((cm) => (
                <button
                  key={cm.commitmentId}
                  onClick={() => (cm.broken ? toggleBroken(cm.commitmentId, true) : setConfirming(cm.commitmentId))}
                  aria-pressed={cm.broken}
                  aria-label={`${cm.name}, ${cm.broken ? 'broken, tap to undo' : 'kept, tap if broken'}`}
                  className="flex w-[64px] shrink-0 flex-col items-center gap-1"
                >
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl ${cm.broken ? 'bg-rose-100' : 'bg-sky-100'}`}>
                    {cm.broken ? <ShieldOff className="h-7 w-7 text-rose-500" /> : <Shield className="h-7 w-7 text-sky-600" />}
                  </span>
                  <span className="line-clamp-1 w-full text-center text-[10px] font-bold leading-tight">{cm.name}</span>
                  <span className="text-[10px] text-violet-400">{cm.broken ? 'broken' : 'kept'}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="fixed inset-x-4 top-20 z-40 rounded-2xl bg-rose-600 px-4 py-3 text-sm text-white shadow-xl" onClick={() => setError(null)}>
          {error}
        </div>
      )}
      {toast && (
        <div key={toast.id} className="anim-toast pointer-events-none fixed inset-x-0 top-1/3 z-40 flex justify-center" aria-live="polite">
          <span className="font-game rounded-3xl bg-white px-6 py-3 text-2xl text-[#2e1065] shadow-2xl">{toast.text}</span>
        </div>
      )}
      {sheet && <CharacterSheet snapshot={snapshot} onClose={() => setSheet(false)} />}
    </div>
  );
}

function Hud({ snapshot, onCharacter }: { snapshot: Snapshot; onCharacter: () => void }) {
  const c = snapshot.character;
  const hearts = 5;
  const filled = (c.hp / c.hpMax) * hearts;
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-[#14532d]/90 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] text-white backdrop-blur">
      <button
        onClick={onCharacter}
        aria-label={`Level ${c.level}`}
        className="font-game grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 text-lg shadow-[0_3px_0_#9a3412] [text-shadow:0_2px_0_#9a3412]"
      >
        {c.level}
      </button>
      <div className="min-w-0 flex-1">
        <div
          className="h-3.5 overflow-hidden rounded-full bg-black/30 ring-2 ring-black/20"
          role="meter"
          aria-label="XP to next Level"
          aria-valuemin={0}
          aria-valuemax={c.progress.xpForNextLevel}
          aria-valuenow={c.progress.xpIntoLevel}
        >
          <div className="bar-fill h-full rounded-full bg-gradient-to-b from-lime-300 to-green-500" style={{ width: `${(c.progress.xpIntoLevel / c.progress.xpForNextLevel) * 100}%` }} />
        </div>
        <div className="mt-1 flex items-center gap-0.5" role="meter" aria-label={`HP, ${hpMood(c.hp, c.exhausted)}`} aria-valuemin={0} aria-valuemax={c.hpMax} aria-valuenow={c.hp}>
          {Array.from({ length: hearts }).map((_, i) => (
            <span key={i} className="relative h-4 w-4" aria-hidden>
              <Heart className="absolute h-4 w-4 fill-black/30 text-black/30" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, filled - i)) * 100}%` }}>
                <Heart className="h-4 w-4 fill-rose-500 text-rose-600" />
              </span>
            </span>
          ))}
          <span className="ml-1 truncate text-[11px] font-bold text-white/80">
            {hpMood(c.hp, c.exhausted)}
            {c.exhausted ? ` · Coins halved · ${c.hpToRecover} HP to recover` : ''}
          </span>
        </div>
      </div>
      <span className="font-game flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-sm" aria-label={`${c.coins} Coins`}>
        <Coins className="h-4 w-4 text-yellow-300" aria-hidden /> {c.coins}
      </span>
    </header>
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

function StarRow({ stars }: { stars: Stars }) {
  return (
    <div className="flex shrink-0" aria-label={`${stars} of 3 Stars`}>
      {[1, 2, 3].map((i) => (
        <Star key={`${i}-${i <= stars}`} className={`h-6 w-6 ${i <= stars ? 'anim-pop fill-yellow-300 text-amber-500' : 'fill-violet-100 text-violet-200'}`} aria-hidden />
      ))}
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

function ConfirmBreak({ name, onYes, onNo }: { name: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="anim-bounce-in flex items-center gap-2 rounded-2xl bg-rose-50 px-3 py-3 text-sm text-rose-900">
      <span className="flex-1">
        Broke “{name}”? It costs {DEFAULT_RULES.brokenCommitmentCost} HP when the Day closes.
      </span>
      <button className="rounded-full bg-rose-500 px-3 py-1 font-semibold text-white" onClick={onYes}>
        Yes
      </button>
      <button className="px-2 py-1" onClick={onNo}>
        No
      </button>
    </div>
  );
}

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (day: Day) => `${Number(day.slice(8))} ${MONTH[Number(day.slice(5, 7)) - 1]}`;
