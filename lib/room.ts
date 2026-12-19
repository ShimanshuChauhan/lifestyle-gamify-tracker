// Where each Habit goes in the room home screen (docs/adr/0004-room-home-screen.md). Pure, so the rules for real
// Habit lists (missing Actions, several Habits with one Action, generic Habits) are tested without drawing anything.

import { dayOf, minutesIntoDay, type Day, type DayView, type DueHabit, type HabitAction, type TimeOfDay } from '@/lib/engine';

/** The Actions that have their own object in the room. Generic Habits are notes on the wall board. */
export type ObjectAction = Exclude<HabitAction, 'generic'>;
export const OBJECT_ACTIONS: readonly ObjectAction[] = ['sleep', 'read', 'guitar', 'walk', 'treadmill', 'meditate'];

export interface RoomPlan<H extends DueHabit = DueHabit> {
  /** The Habit each object stands for: the first Habit with that Action, in the owner's Habit order. */
  objects: Partial<Record<ObjectAction, H>>;
  /** Notes on the wall board, in Habit order: generic Habits, and Habits whose Action's object is already taken. */
  notes: H[];
}

export function planRoom(view: DayView): RoomPlan {
  return place(view.habits);
}

function place<H extends DueHabit>(habits: H[]): RoomPlan<H> {
  const objects: RoomPlan<H>['objects'] = {};
  const notes: H[] = [];
  for (const h of habits) {
    if (h.action !== 'generic' && !objects[h.action]) objects[h.action] = h;
    else notes.push(h);
  }
  return { objects, notes };
}

/** Notes the board shows before it needs a "+N" note; the "+N" note then takes the last place. */
export const BOARD_PLACES = 3;

/** The notes drawn on the board, and how many go behind a "+N" note. */
export function boardNotes<H extends DueHabit>(notes: H[]): { shown: H[]; more: H[] } {
  if (notes.length <= BOARD_PLACES) return { shown: notes, more: [] };
  return { shown: notes.slice(0, BOARD_PLACES - 1), more: notes.slice(BOARD_PLACES - 1) };
}

/** Daily Habits still undone on a Day: the wall calendar shows while yesterday has any. */
export const openDailyHabits = (view: DayView) => view.habits.filter((h) => h.target.kind === 'daily' && !h.completed).length;

/** The name label on an object or note: a tick once done, and the week's count for a weekly Habit. */
export const habitLabel = (h: DueHabit) => `${h.completed ? '✓ ' : ''}${h.name}${h.week ? ` ${h.week.done}/${h.week.times}` : ''}`;

/** Where each Time of Day starts, in minutes after the Day's 4:00am rollover: Morning at 4:00, Day at 11:00, Night at 18:00. */
const STARTS: readonly [TimeOfDay, number][] = [
  ['morning', 0],
  ['day', 7 * 60],
  ['night', 14 * 60],
];

/** How long the lighting takes to cross over after a change of Time of Day. */
export const CROSSFADE_MINUTES = 30;

/** A Time of Day the owner picked in the Menu, kept on this device with the Day it was picked on. */
export interface TimePick {
  timeOfDay: TimeOfDay;
  day: Day;
}

/** What to keep for a pick in the Menu's TIME list: Auto keeps nothing and the room follows the clock again. */
export function pickTime(choice: TimeOfDay | 'auto', now: Date, timezone: string): TimePick | null {
  return choice === 'auto' ? null : { timeOfDay: choice, day: dayOf(now, timezone) };
}

/** The localStorage key the Menu keeps its time pick under, on this device only. */
export const TIME_PICK_KEY = 'lgt.timePick';

/** The time pick saved on this device, as long as it is from today: it lapses when the Day rolls over at 4:00am. */
export function keptTimePick(saved: string | null, now: Date, timezone: string): TimePick | null {
  if (!saved) return null;
  let pick: unknown;
  try {
    pick = JSON.parse(saved);
  } catch {
    return null;
  }
  if (typeof pick !== 'object' || pick === null) return null;
  const { timeOfDay, day } = pick as Record<string, unknown>;
  if (timeOfDay !== 'morning' && timeOfDay !== 'day' && timeOfDay !== 'night') return null;
  return day === dayOf(now, timezone) ? { timeOfDay, day } : null;
}

/** A Habit in the room: Due now when it fits the Time of Day the room shows; the rest are dimmed but still tappable. */
export type RoomHabit = DueHabit & { dueNow: boolean };

export interface RoomAt extends RoomPlan<RoomHabit> {
  timeOfDay: TimeOfDay;
  /** The Time of Day before this one, which the lighting crossfades from. */
  from: TimeOfDay;
  /** 0 at the change, 1 once the crossfade is over: how far the lighting has moved from `from` to `timeOfDay`. */
  blend: number;
  /** Whether the owner's time pick is still in force: it lapses when the Day rolls over at 4:00am. */
  overridden: boolean;
}

/**
 * The room at an instant, in the owner's timezone: which Time of Day it shows, how far the lighting is through a
 * crossfade, and which Habits are Due now. A time pick from today wins over the clock. Yesterday is shown at Night
 * with every Habit Due now, so catching up isn't filtered by today's clock.
 */
export function roomAt(view: DayView, now: Date, timezone: string, pick: TimePick | null): RoomAt {
  const today = dayOf(now, timezone);
  const overridden = pick?.day === today;
  const yesterday = view.day !== today;
  const lit = yesterday ? still('night') : overridden ? still(pick.timeOfDay) : byClock(minutesIntoDay(now, timezone));
  const dueNow = (h: DueHabit) => yesterday || h.timeOfDay === 'anytime' || h.timeOfDay === lit.timeOfDay;
  return { ...lit, overridden, ...place(view.habits.map((h) => ({ ...h, dueNow: dueNow(h) }))) };
}

const still = (timeOfDay: TimeOfDay) => ({ timeOfDay, from: timeOfDay, blend: 1 });

function byClock(minutesIntoDay: number) {
  const i = STARTS.findLastIndex(([, start]) => minutesIntoDay >= start);
  const [timeOfDay, start] = STARTS[i];
  return { timeOfDay, from: STARTS.at(i - 1)![0], blend: Math.min(1, (minutesIntoDay - start) / CROSSFADE_MINUTES) };
}
