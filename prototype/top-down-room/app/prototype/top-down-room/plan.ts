// PROTOTYPE - throwaway. A stand-in for the real `roomAt(view, now, timezone, override)` seam from spec #6:
// fake Habits, the Time of Day from a minute-of-day, the crossfade blend, and which objects are Due now.

export type TimeOfDay = 'morning' | 'day' | 'night';
export type HabitTime = TimeOfDay | 'anytime';
export type Override = 'auto' | TimeOfDay;
/** Where the ~30-minute crossfade sits: starting at the boundary, or centred on it (15 min each side). */
export type FadeMode = 'after' | 'centered';

export const TODS: TimeOfDay[] = ['morning', 'day', 'night'];
/** Morning starts at the Day rollover (4am), Day at 11:00, Night at 18:00. In minutes after midnight. */
export const START: Record<TimeOfDay, number> = { morning: 4 * 60, day: 11 * 60, night: 18 * 60 };
export const FADE_MIN = 30;

const NEXT: Record<TimeOfDay, TimeOfDay> = { morning: 'day', day: 'night', night: 'morning' };
const PREV: Record<TimeOfDay, TimeOfDay> = { morning: 'night', day: 'morning', night: 'day' };

export function timeOfDayAt(min: number): TimeOfDay {
  if (min >= START.night || min < START.morning) return 'night';
  if (min >= START.day) return 'day';
  return 'morning';
}

/** Minutes since `start`, wrapping past midnight. */
const since = (min: number, start: number) => (min - start + 1440) % 1440;

export type Light = { from: TimeOfDay; to: TimeOfDay; blend: number };

/** Lighting at a minute: which two looks are mixed and how far (0 = all `from`, 1 = all `to`). */
export function lightAt(min: number, fade: FadeMode): Light {
  const tod = timeOfDayAt(min);
  if (fade === 'after') {
    const t = since(min, START[tod]);
    return t < FADE_MIN ? { from: PREV[tod], to: tod, blend: t / FADE_MIN } : { from: tod, to: tod, blend: 1 };
  }
  const half = FADE_MIN / 2;
  const intoThis = since(min, START[tod]);
  if (intoThis < half) return { from: PREV[tod], to: tod, blend: (intoThis + half) / FADE_MIN };
  const untilNext = (START[NEXT[tod]] - min + 1440) % 1440;
  if (untilNext <= half) return { from: tod, to: NEXT[tod], blend: (half - untilNext) / FADE_MIN };
  return { from: tod, to: tod, blend: 1 };
}

export const fmtClock = (min: number) => {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export const fmt24 = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// ---------------- fake Habits ----------------

export type ObjectAction = 'sleep' | 'read' | 'meditate' | 'guitar' | 'treadmill' | 'walk';
export type Habit = { id: string; name: string; action: ObjectAction | 'generic'; time: HabitTime };

export const HABITS: Habit[] = [
  { id: 'sleep', name: 'Sleep by 11', action: 'sleep', time: 'night' },
  { id: 'read', name: 'Read 20 pages', action: 'read', time: 'night' },
  { id: 'meditate', name: 'Meditate', action: 'meditate', time: 'morning' },
  { id: 'guitar', name: 'Guitar practice', action: 'guitar', time: 'day' },
  { id: 'treadmill', name: 'Treadmill 30 min', action: 'treadmill', time: 'morning' },
  { id: 'walk', name: 'Evening walk', action: 'walk', time: 'night' },
  { id: 'water', name: 'Drink 2L water', action: 'generic', time: 'anytime' },
  { id: 'stretch', name: 'Stretch', action: 'generic', time: 'morning' },
  { id: 'inbox', name: 'Inbox zero', action: 'generic', time: 'day' },
  { id: 'journal', name: 'Journal', action: 'generic', time: 'night' },
];
export const COMMITMENTS = ['No phone in bed', 'No sugar after 8pm'];

/** Fake "yesterday" with a couple of gaps left to log. */
export const YESTERDAY_DONE = new Set(['sleep', 'read', 'guitar', 'water', 'inbox']);

export type Mode = 'today' | 'yesterday';
export type PlannedHabit = Habit & { dueNow: boolean; done: boolean };

export type RoomPlan = {
  timeOfDay: TimeOfDay;
  light: Light;
  overrideActive: boolean;
  objects: Partial<Record<ObjectAction, PlannedHabit>>;
  notes: PlannedHabit[];
};

export function roomAt(mode: Mode, min: number, override: Override, fade: FadeMode, done: Set<string>): RoomPlan {
  const manual = mode === 'today' && override !== 'auto';
  // Yesterday is always shown at Night, with nothing dimmed.
  const timeOfDay: TimeOfDay = mode === 'yesterday' ? 'night' : manual ? (override as TimeOfDay) : timeOfDayAt(min);
  const light: Light = mode === 'yesterday' || manual ? { from: timeOfDay, to: timeOfDay, blend: 1 } : lightAt(min, fade);
  const plan: RoomPlan = { timeOfDay, light, overrideActive: manual, objects: {}, notes: [] };
  for (const h of HABITS) {
    const p: PlannedHabit = { ...h, done: done.has(h.id), dueNow: mode === 'yesterday' || h.time === 'anytime' || h.time === timeOfDay };
    if (h.action === 'generic') plan.notes.push(p);
    else plan.objects[h.action] = p;
  }
  return plan;
}
