'use client';
// The home screen (docs/adr/0004-room-home-screen.md, laid out by docs/adr/0005-top-down-room.md): one top-down
// pixel-art bedroom where every Habit is an object, and the object is the button. A tap records the Completion at
// once and the Character walks over and performs the Habit's Action; a second tap removes it. Commitments are on the
// wall poster, yesterday is behind the wall calendar, and Habits without an object of their own are notes on the
// corkboard. The room is lit for the Time of Day, and Habits that aren't Due now are dimmed.
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { toggleBreak, toggleCompletion, type ActionResult } from '@/app/actions';
import { DEFAULT_RULES, weekStartOf, type ApplicableCommitment, type Day, type DayView, type DueHabit, type Snapshot } from '@/lib/engine';
import { moodOf } from '@/lib/format';
import { lightingOf } from '@/lib/lighting';
import { habitLabel, keptTimePick, OBJECT_ACTIONS, pickTime, type ObjectAction, type RoomHabit, openDailyHabits, roomAt, TIME_PICK_KEY, type TimePick } from '@/lib/room';
import { ACT_MS, homeOf, placeOf, poseOf, type Act } from '@/lib/character-sprites';
import { clockText, fitScale, H, NIGHTSTAND, TARGETS, W, type Box, type Pt } from '@/lib/room-layout';
import { CharacterSheet } from '../character-sheet';
import { burst, buzz, chime } from '../fx';
import { Hud } from '../hud';
import { Menu, type TimeChoice } from '../menu';
import { STAT_STYLE } from '../ui';
import { characterBox, drawBackdrop, drawRoom, loadCharacterArt, loadRoomArt, type CharacterArt, type RoomArt, type RoomFrame } from './scene';

type Mode = 'today' | 'yesterday';
/** CSS pixels per art pixel on the stage before it is fitted to the screen; overlays are laid out at this size. */
const U = 2;

/** Where each object's name label hangs, in art pixels: under the object, or above it along the bottom wall. */
const LABELS: Record<ObjectAction, { x: number; y: number; align: 'center' | 'right' }> = {
  sleep: { x: 27, y: 144, align: 'center' },
  read: { x: 177, y: 50, align: 'right' },
  meditate: { x: 86, y: 200, align: 'center' },
  guitar: { x: 177, y: 169, align: 'right' },
  treadmill: { x: 134, y: 257, align: 'center' },
  walk: { x: 68, y: 276, align: 'center' },
};

/** Flips a Habit's Completion on a Day, and its week's count on both Days when they share a week. */
function flipCompletion(s: Snapshot, day: Day, habitId: string): Snapshot {
  const was = (s.today.day === day ? s.today : s.yesterday).habits.find((h) => h.habitId === habitId)?.completed;
  if (was === undefined) return s;
  const delta = was ? -1 : 1;
  const week = weekStartOf(day);
  const flip = (v: DayView): DayView => ({
    ...v,
    habits: v.habits.map((h) =>
      h.habitId !== habitId
        ? h
        : {
            ...h,
            completed: v.day === day ? !was : h.completed,
            week: h.week && weekStartOf(v.day) === week ? { ...h.week, done: h.week.done + delta } : h.week,
          },
    ),
  });
  return { ...s, today: flip(s.today), yesterday: flip(s.yesterday) };
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(q.matches);
    on();
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** The stage's scale: whole device pixels per canvas pixel where the space allows it, so the art stays crisp. */
function useFit(area: React.RefObject<HTMLDivElement | null>) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const fit = () => {
      setScale(fitScale(el.clientWidth, el.clientHeight, window.devicePixelRatio || 1) / U);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [area]);
  return scale;
}

export function Room({ initial, timezone }: { initial: Snapshot; timezone: string }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [mode, setMode] = useState<Mode>('today');
  // The clock the lighting follows; it ticks each minute so a crossfade plays out while the room is open.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    // On the minute, so the clock bubble turns over with the owner's real clock.
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(new Date());
      id = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    id = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    return () => clearTimeout(id);
  }, []);
  // The Menu's time pick, kept on this device until the Day rolls over; read after mounting, as the server can't see it.
  const [pick, setPick] = useState<TimePick | null>(null);
  useEffect(() => {
    const kept = keptTimePick(localStorage.getItem(TIME_PICK_KEY), new Date(), timezone);
    if (kept) setPick(kept);
    else localStorage.removeItem(TIME_PICK_KEY);
  }, [timezone]);
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [confirming, setConfirming] = useState<ApplicableCommitment | null>(null);
  const [list, setList] = useState<'notes' | 'commitments' | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const seq = useRef(0);
  const request = useRef(0);
  const confirmed = useRef(initial);
  const reduced = useReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const scale = useFit(area);

  const view = mode === 'today' ? snapshot.today : snapshot.yesterday;
  const plan = roomAt(view, now, timezone, pick);
  // A pick from an earlier Day has lapsed, so the Menu shows Auto again.
  const timeChoice: TimeChoice = pick && plan.overridden ? pick.timeOfDay : 'auto';
  const yesterdayLeft = openDailyHabits(snapshot.yesterday);
  const showCalendar = yesterdayLeft > 0 || mode === 'yesterday';
  const c = snapshot.character;
  const hasHabits = snapshot.habits.some((h) => !h.archived);

  // ---------- the canvas, outside React: it redraws every frame ----------
  const canvas = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const charHit = useRef<HTMLButtonElement>(null);
  const [art, setArt] = useState<RoomArt | null>(null);
  const [character, setCharacter] = useState<CharacterArt | null>(null);
  useEffect(() => {
    loadRoomArt().then(setArt, (e: Error) => setError(e.message));
    loadCharacterArt().then(setCharacter, (e: Error) => setError(e.message));
  }, []);
  const rest = homeOf(plan.timeOfDay, c.exhausted);
  const anim = useRef({ x: rest.x, y: rest.y, heading: { dx: 0, dy: 1 }, path: [] as Pt[], pending: null as Act | null, acting: null as Act | null, actStart: 0, last: 0 });
  const mark = (h: RoomHabit) => ({ dueNow: h.dueNow, done: h.completed });
  const frame: Omit<RoomFrame, 't' | 'char'> & { home: Pt; timeOfDay: typeof plan.timeOfDay; exhausted: boolean } = {
    art,
    character,
    light: lightingOf(plan),
    objects: Object.fromEntries(OBJECT_ACTIONS.flatMap((a) => (plan.objects[a] ? [[a, mark(plan.objects[a])]] : []))),
    notes: plan.notes.map(mark),
    calendar: showCalendar,
    poster: view.commitments.length > 0,
    yesterday: mode === 'yesterday',
    mood: moodOf(c.hp, c.exhausted),
    home: rest,
    timeOfDay: plan.timeOfDay,
    exhausted: c.exhausted,
  };
  const live = useRef(frame);
  live.current = frame;

  const paint = (now: number) => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const a = anim.current;
    const l = live.current;
    const dt = Math.max(0, Math.min(50, now - a.last)); // the first frame can report a time before the effect started
    a.last = now;
    if (a.acting && now - a.actStart > ACT_MS[a.acting]) a.acting = null;
    // Idle and away from home (after an Action, or when the Time of Day changed): walk back.
    if (!a.acting && !a.pending && !a.path.length && (a.x !== l.home.x || a.y !== l.home.y)) a.path = [l.home];
    let moving = false;
    if (!a.acting && a.path.length) {
      // Furniture is laid out so every place can be reached in a straight line (lib/room-layout.test.ts).
      const next = a.path[0];
      const dx = next.x - a.x;
      const dy = next.y - a.y;
      const dist = Math.hypot(dx, dy);
      const step = (dt / 1000) * 70;
      if (dist > 0) a.heading = { dx, dy };
      if (dist > step && dist > 0) {
        a.x += (dx / dist) * step;
        a.y += (dy / dist) * step;
      } else {
        a.x = next.x;
        a.y = next.y;
        a.path.shift();
      }
      moving = a.path.length > 0;
    }
    if (!a.acting && !a.path.length && a.pending) {
      a.acting = a.pending;
      a.pending = null;
      a.actStart = now;
    }
    const actT = a.acting ? now - a.actStart : 0;
    const pose = poseOf({ x: a.x, y: a.y, moving, heading: a.heading, acting: a.acting, actT, t: now, timeOfDay: l.timeOfDay, exhausted: l.exhausted });
    drawRoom(ctx, { ...l, t: now, char: { x: a.x, y: a.y, moving, acting: a.acting, actT, pose } });
    // What the Character is doing and the animation drawn, for tests and screenshots to wait on.
    ctx.canvas.dataset.act = a.acting ?? (moving ? 'moving' : 'idle');
    ctx.canvas.dataset.anim = pose.anim;
    const b = charHit.current;
    if (b) {
      const box = characterBox(pose);
      Object.assign(b.style, { left: `${box.x * U}px`, top: `${box.y * U}px`, width: `${box.w * U}px`, height: `${box.h * U}px` });
    }
    // The night sky behind the room on a wide screen, drawn at a quarter of the window's size and scaled up.
    const bd = backdrop.current;
    const bc = bd?.getContext('2d');
    if (bd && bc) {
      const bw = Math.ceil(window.innerWidth / 4);
      const bh = Math.ceil(window.innerHeight / 4);
      if (bd.width !== bw || bd.height !== bh) Object.assign(bd, { width: bw, height: bh });
      drawBackdrop(bc, bw, bh, now);
    }
  };
  const paintRef = useRef(paint);
  paintRef.current = paint;

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const frame = (now: number) => {
      paintRef.current(now);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  // With reduced motion the room is a still picture, redrawn when something changes, with the Character at rest.
  useEffect(() => {
    if (!reduced) return;
    Object.assign(anim.current, { x: rest.x, y: rest.y, path: [], pending: null, acting: null });
    paintRef.current(0);
  });

  /** Sends the Character to perform an Action; a new one cuts off whatever it was doing. Nothing queues. */
  const perform = (act: Act) => {
    if (reduced) return;
    const a = anim.current;
    a.acting = null;
    const place = placeOf(act);
    a.path = place ? [place] : [];
    a.pending = act;
  };
  /** Stops an Action whose Completion was just removed, and sends the Character home. */
  const stop = (act: Act) => {
    const a = anim.current;
    if (a.acting !== act && a.pending !== act) return;
    a.acting = null;
    a.pending = null;
    a.path = [];
  };

  // ---------- logging ----------
  const show = (text: string) => setToast({ id: ++seq.current, text });

  /** Runs a server action. Only the latest request's answer replaces the screen, so quick taps don't flicker back. */
  function send(run: () => Promise<ActionResult>, onDone?: (before: Snapshot, after: Snapshot) => void) {
    const id = ++request.current;
    setError(null);
    startTransition(async () => {
      const r = await run();
      if (!r.ok) {
        setError(r.error);
        if (id === request.current) setSnapshot(confirmed.current);
        return;
      }
      const before = confirmed.current;
      confirmed.current = r.snapshot;
      if (id === request.current) setSnapshot(r.snapshot);
      onDone?.(before, r.snapshot);
    });
  }

  function tapHabit(h: DueHabit, el: Element | null) {
    const day = view.day;
    setSnapshot((s) => flipCompletion(s, day, h.habitId));
    if (h.completed) {
      // A second tap undoes: no confirmation, no animation.
      buzz(8);
      stop(h.action);
    } else {
      buzz(15);
      burst(el, STAT_STYLE[h.stat].hex, 12);
      chime('up');
      perform(h.action);
    }
    send(
      () => toggleCompletion(h.habitId, day),
      (before, after) => {
        const xp = after.character.totalXp - before.character.totalXp;
        const coins = after.character.coins - before.character.coins;
        if (after.character.level > before.character.level) {
          chime('big');
          show(`Level ${after.character.level}!`);
        } else if (xp > 0) show(`+${xp} XP · +${coins} 🪙`);
      },
    );
  }

  function tapCommitment(cm: ApplicableCommitment) {
    if (cm.broken) send(() => toggleBreak(cm.commitmentId, view.day));
    else setConfirming(cm);
  }

  function breakIt(cm: ApplicableCommitment) {
    setConfirming(null);
    chime('down');
    buzz(40);
    perform('slump');
    send(() => toggleBreak(cm.commitmentId, view.day));
  }

  function switchDay() {
    setMode(mode === 'today' ? 'yesterday' : 'today');
    setConfirming(null);
    setList(null);
  }

  function chooseTime(choice: TimeChoice) {
    const next = pickTime(choice, new Date(), timezone);
    setPick(next);
    setNow(new Date());
    if (next) localStorage.setItem(TIME_PICK_KEY, JSON.stringify(next));
    else localStorage.removeItem(TIME_PICK_KEY);
  }

  // ---------- layout helpers, in canvas pixels ----------
  const box = ({ x, y, w, h }: Box): React.CSSProperties => ({ left: x * U, top: y * U, width: w * U, height: h * U });
  const at = (x: number, y: number): React.CSSProperties => ({ left: x * U, top: y * U });

  return (
    <div className="flex h-dvh flex-col bg-[#0b0d22] pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      {/* A pixel night sky fills a wide window around the room; later positioned elements paint over it. */}
      <canvas ref={backdrop} aria-hidden className="pixelated fixed inset-0 h-full w-full" />
      <Hud snapshot={snapshot} onCharacter={() => setSheet(true)} onMenu={() => setMenu(true)} menuOpen={menu} />

      <div ref={area} className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <div className="relative shrink-0" style={{ width: W * U * scale, height: H * U * scale }}>
          <div className="font-pixel absolute left-0 top-0 select-none" style={{ width: W * U, height: H * U, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <canvas ref={canvas} width={W} height={H} className="pixelated absolute inset-0 h-full w-full" aria-hidden />

            {/* The clock bubble over the nightstand: always the owner's real time, whatever the Menu's TIME says. */}
            <div
              data-testid="clock"
              className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap bg-[#f3ead2] px-1 py-px text-[11px] leading-tight text-[#0b0d22] shadow-[0_0_0_2px_#0b0d22]"
              style={at(NIGHTSTAND.x + NIGHTSTAND.w / 2, NIGHTSTAND.y - 15)}
            >
              {clockText(now, timezone)}
              <span aria-hidden className="absolute left-1/2 top-full h-1.5 w-1.5 -translate-x-1/2 bg-[#f3ead2] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            </div>

            {OBJECT_ACTIONS.map((action) => {
              const h = plan.objects[action];
              if (!h) return null;
              return <HabitObject key={h.habitId} habit={h} hit={box(TARGETS[action])} label={LABELS[action]} onTap={tapHabit} />;
            })}

            {plan.notes.length > 0 && (
              <button
                onClick={() => setList('notes')}
                aria-label={`Notes board, ${plan.notes.length} ${plan.notes.length === 1 ? 'Habit' : 'Habits'}`}
                className="absolute cursor-pointer active:bg-white/10"
                style={box(TARGETS.board)}
              />
            )}

            {view.commitments.length > 0 && (
              <button onClick={() => setList('commitments')} aria-label={`Commitments poster, ${view.commitments.length} today`} className="absolute cursor-pointer active:bg-white/10" style={box(TARGETS.poster)} />
            )}

            {showCalendar && (
              <>
                <button onClick={switchDay} aria-label={mode === 'today' ? `Log yesterday: ${yesterdayLeft} left` : 'Back to today'} className="absolute" style={box(TARGETS.calendar)} />
                <span
                  aria-hidden
                  onClick={switchDay}
                  className="absolute -translate-x-1/2 cursor-pointer whitespace-nowrap border border-black/30 bg-[#d1495b] px-1 py-px text-[10px] leading-tight text-white"
                  style={at(TARGETS.calendar.x + TARGETS.calendar.w / 2, TARGETS.calendar.y + TARGETS.calendar.h + 1)}
                >
                  {mode === 'today' ? `${yesterdayLeft} left` : '← today'}
                </span>
              </>
            )}

            <button ref={charHit} onClick={() => setSheet(true)} aria-label="Open Character" className="absolute" />

            <div className="pointer-events-none absolute inset-x-0 top-[100px] flex flex-col items-center gap-1">
              {mode === 'yesterday' && <span className="bg-[#2b2233] px-2 py-0.5 text-xs text-[#fff4d6]">Yesterday</span>}
              {view.rest && <span className="bg-sky-200 px-2 py-0.5 text-[11px] text-sky-900">Resting: no penalties on this Day</span>}
            </div>
            {!hasHabits && (
              <Link href="/manage" className="absolute inset-x-6 bottom-2 border-2 border-[#2b2233] bg-[#fff4d6] px-2 py-1 text-center text-xs text-[#2b2233]">
                No Habits yet. Add one in Manage and it appears here.
              </Link>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="fixed inset-x-4 top-20 z-40 mx-auto max-w-sm rounded-2xl bg-rose-600 px-4 py-3 text-sm text-white shadow-xl" onClick={() => setError(null)}>
          {error}
        </div>
      )}
      {toast && (
        // Just under the status bar, so it never covers the Character performing upstairs.
        <div key={toast.id} className="anim-toast pointer-events-none fixed inset-x-0 top-[calc(4.25rem+env(safe-area-inset-top))] z-40 flex justify-center" aria-live="polite">
          <span className="font-game rounded-3xl bg-white px-5 py-2 text-xl text-[#2e1065] shadow-2xl">{toast.text}</span>
        </div>
      )}

      {confirming && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-6" onClick={() => setConfirming(null)}>
          <div role="dialog" aria-modal="true" aria-label="Broke it?" className="font-pixel anim-bounce-in w-full max-w-xs border-4 border-[#2b2233] bg-[#fff4d6] p-4 text-center text-[#2b2233]" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg">Broke it?</p>
            <p className="mt-1 text-sm">
              “{confirming.name}” costs {DEFAULT_RULES.brokenCommitmentCost} HP when the Day closes.
            </p>
            <div className="mt-3 flex gap-2">
              <button className="flex-1 border-2 border-[#2b2233] py-2" onClick={() => setConfirming(null)}>
                No, kept it
              </button>
              <button className="flex-1 border-2 border-[#2b2233] bg-[#d1495b] py-2 text-white" onClick={() => breakIt(confirming)}>
                Yes, broke it
              </button>
            </div>
          </div>
        </div>
      )}

      {list && (
        <ListSheet title={list === 'notes' ? 'On the board' : 'I keep'} onClose={() => setList(null)}>
          {list === 'notes'
            ? plan.notes.map((h) => (
                <li key={h.habitId}>
                  <button
                    onClick={(e) => (setList(null), tapHabit(h, e.currentTarget))}
                    aria-pressed={h.completed}
                    aria-label={h.name}
                    {...dueNowProps(h)}
                    className={`w-full border-2 border-[#2b2233] px-3 py-2.5 text-left ${h.completed ? 'bg-[#b9e4a8]' : 'bg-[#ffe066]'} ${dimmed(h) ? 'opacity-50' : ''}`}
                  >
                    {habitLabel(h)}
                  </button>
                </li>
              ))
            : view.commitments.map((cm) => (
                <li key={cm.commitmentId}>
                  <button
                    onClick={() => (setList(null), tapCommitment(cm))}
                    aria-pressed={cm.broken}
                    aria-label={`${cm.name}, ${cm.broken ? 'broken, tap to undo' : 'kept, tap if broken'}`}
                    className={`w-full border-2 border-[#2b2233] bg-[#fbf0d3] px-3 py-2.5 text-left ${cm.broken ? 'text-[#d1495b] line-through' : ''}`}
                  >
                    {cm.broken ? '✗' : '•'} {cm.name}
                  </button>
                </li>
              ))}
        </ListSheet>
      )}

      {menu && (
        <Menu
          time={timeChoice}
          onTime={chooseTime}
          onCharacter={() => (setMenu(false), setSheet(true))}
          onYesterday={() => (setMenu(false), setMode('yesterday'), setConfirming(null), setList(null))}
          onClose={() => setMenu(false)}
        />
      )}
      {sheet && <CharacterSheet snapshot={snapshot} onClose={() => setSheet(false)} />}
    </div>
  );
}

const chip = (done: boolean, dim: boolean) =>
  `absolute max-w-[110px] cursor-pointer truncate whitespace-nowrap border px-1 py-px text-[10px] leading-tight ${done ? 'border-lime-200/60 bg-[#2f7d3b] text-white' : 'border-[#fff4d6]/40 bg-[#2b2233]/90 text-[#fff4d6]'} ${dim ? 'opacity-50' : ''}`;

/** A Habit not Due now is dimmed (the canvas dims its object and outlines the Due-now ones); done keeps its ✓ look. */
const dimmed = (h: RoomHabit) => !h.dueNow && !h.completed;

/** Due now, for screen readers and tests: an accessible description, and a data attribute to select on. */
const dueNowProps = (h: RoomHabit) => ({ 'aria-description': h.dueNow ? 'Due now' : 'Not due now', 'data-due-now': h.dueNow });

/** An object in the room: the button is the object, and its name label can be tapped too. */
function HabitObject({ habit: h, hit, label, onTap }: { habit: RoomHabit; hit: React.CSSProperties; label: { x: number; y: number; align: 'center' | 'right' }; onTap: (h: DueHabit, el: Element | null) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={ref}
        onClick={() => onTap(h, ref.current)}
        aria-pressed={h.completed}
        aria-label={h.name}
        {...dueNowProps(h)}
        className="absolute cursor-pointer active:bg-white/10"
        style={hit}
      />
      <span
        aria-hidden
        onClick={() => onTap(h, ref.current)}
        className={`${chip(h.completed, dimmed(h))} ${label.align === 'right' ? '-translate-x-full' : '-translate-x-1/2'}`}
        style={{ left: label.x * U, top: label.y * U }}
      >
        {habitLabel(h)}
      </span>
    </>
  );
}

/** A plain slide-up list, for what doesn't fit on the board or the poster. */
function ListSheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="font-pixel anim-sheet max-h-[70dvh] w-full max-w-md overflow-y-auto border-t-4 border-[#2b2233] bg-[#fff4d6] px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 text-[#2b2233]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="text-lg">{title}</p>
          <button onClick={onClose} className="border-2 border-[#2b2233] px-2 text-sm">
            Close
          </button>
        </div>
        <ul className="space-y-2">{children}</ul>
      </div>
    </div>
  );
}
