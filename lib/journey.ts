// The journey map's Stars and Chests (docs/adr/0003-journey-map-home-screen.md). Display only: they are worked
// out from the Snapshot on every render and never change XP, Coins or HP, so retuning them needs no migration.

import { addDays, weekStartOf, type Day, type DayView, type Snapshot } from '@/lib/engine';

export type Stars = 0 | 1 | 2 | 3;

/** One Day on the map. `due` counts daily Habits, plus weekly Habits only on Days they were done. */
export interface MapDay {
  day: Day;
  done: number;
  due: number;
  stars: Stars;
  rest: boolean;
  /** A Day later this week, not yet played. */
  locked: boolean;
}

export interface MapWeek {
  weekStart: Day;
  /** Monday first. The current week runs to Sunday, with Days after today locked. */
  days: MapDay[];
  stars: number;
  /** Stars needed to open the Chest: two per Day that isn't Rest. */
  chestAt: number;
  chestOpen: boolean;
}

/** All due Habits done earns 3 Stars, at least 60% earns 2, any earns 1. */
export function starsFor(done: number, due: number): Stars {
  if (due === 0 || done === 0) return 0;
  const r = done / due;
  return r >= 1 ? 3 : r >= 0.6 ? 2 : 1;
}

/** Done and due for today or yesterday, from the Day's live view, so a tap shows before the server answers. */
export function dayViewCount(view: DayView) {
  const due = view.habits.filter((h) => h.target.kind === 'daily' || h.completed);
  const done = due.filter((h) => h.completed).length;
  return { done, due: due.length, stars: starsFor(done, due.length) };
}

/**
 * The Consistency window's Days grouped into Monday-start weeks, oldest first. Days before any Habit was
 * tracked are left off, and the current week is padded to Sunday with locked Days.
 */
export function mapWeeks(s: Snapshot): MapWeek[] {
  const window = s.habits[0]?.history.map((h) => h.day) ?? [];
  const counted = window.map((day, i) => {
    let done = 0;
    let due = 0;
    let rest = false;
    let tracked = false;
    for (const h of s.habits) {
      const mark = h.history[i].mark;
      if (mark !== 'untracked') tracked = true;
      if (mark === 'rest') rest = true;
      if (mark === 'done') done++;
      if (mark === 'done' || mark === 'missed' || mark === 'open') due++;
    }
    return { day, done, due, rest, tracked };
  });
  const first = counted.findIndex((d) => d.tracked);
  const days: MapDay[] = (first === -1 ? [] : counted.slice(first)).map(({ day, done, due, rest }) => ({
    day,
    done,
    due,
    rest,
    stars: rest ? 0 : starsFor(done, due),
    locked: false,
  }));
  if (!days.some((d) => d.day === s.today.day)) days.push({ day: s.today.day, done: 0, due: 0, stars: 0, rest: s.today.rest, locked: false });

  const weekEnd = addDays(weekStartOf(s.today.day), 6);
  for (let d = addDays(s.today.day, 1); d <= weekEnd; d = addDays(d, 1)) days.push({ day: d, done: 0, due: 0, stars: 0, rest: false, locked: true });

  const weeks = new Map<Day, MapDay[]>();
  for (const d of days) weeks.set(weekStartOf(d.day), [...(weeks.get(weekStartOf(d.day)) ?? []), d]);
  return [...weeks.entries()].map(([weekStart, list]) => {
    const stars = list.reduce((n, d) => n + d.stars, 0);
    const chestAt = list.filter((d) => !d.rest).length * 2;
    return { weekStart, days: list, stars, chestAt, chestOpen: chestAt > 0 && stars >= chestAt };
  });
}
