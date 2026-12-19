// Record builder for engine tests: keeps fixtures short and in glossary terms.
import { daysBetween, weekdayOf } from './days';
import type { HabitAction } from './habit-actions';
import type { HabitTime } from './habit-times';
import type {
  CommitmentVersion,
  Day,
  Difficulty,
  HabitVersion,
  Records,
  Stat,
  Target,
  Weekday,
} from './types';

/** Tests run in Kolkata (UTC+5:30, no daylight saving) unless they say otherwise. */
export const TZ = 'Asia/Kolkata';

/** The instant at a local wall-clock time in Kolkata. */
export const at = (day: Day, time = '12:00') => new Date(`${day}T${time}:00+05:30`);

export const daily: Target = { kind: 'daily' };
export const weekly = (times: number): Target => ({ kind: 'weekly', times });

const EVERY_DAY: Weekday[] = [1, 2, 3, 4, 5, 6, 7];
export const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5];

interface HabitOptions {
  from: Day;
  name?: string;
  target?: Target;
  difficulty?: Difficulty;
  stat?: Stat;
  action?: HabitAction;
  timeOfDay?: HabitTime;
}

export function history() {
  const r: Records = {
    habits: [],
    commitments: [],
    completions: [],
    breaks: [],
    rest: [],
    rewards: [],
    purchases: [],
    habitOrder: [],
  };

  const latestHabit = (id: string) => r.habits.filter((v) => v.habitId === id).at(-1)!;
  const latestCommitment = (id: string) => r.commitments.filter((v) => v.commitmentId === id).at(-1)!;

  const b = {
    habit(id: string, o: HabitOptions) {
      r.habits.push({
        habitId: id,
        effectiveFrom: o.from,
        name: o.name ?? id,
        target: o.target ?? daily,
        difficulty: o.difficulty ?? 'Medium',
        stat: o.stat ?? 'Mind',
        action: o.action ?? 'generic',
        timeOfDay: o.timeOfDay ?? 'anytime',
        archived: false,
      });
      return b;
    },
    /** A new version of a Habit, in force from `from`. */
    editHabit(id: string, from: Day, changes: Partial<Omit<HabitVersion, 'habitId' | 'effectiveFrom'>>) {
      r.habits.push({ ...latestHabit(id), ...changes, effectiveFrom: from });
      return b;
    },
    archiveHabit(id: string, from: Day) {
      return b.editHabit(id, from, { archived: true });
    },
    commitment(id: string, o: { from: Day; name?: string; weekdays?: Weekday[] }) {
      r.commitments.push({
        commitmentId: id,
        effectiveFrom: o.from,
        name: o.name ?? id,
        weekdays: o.weekdays ?? EVERY_DAY,
        archived: false,
      });
      return b;
    },
    editCommitment(id: string, from: Day, changes: Partial<Omit<CommitmentVersion, 'commitmentId' | 'effectiveFrom'>>) {
      r.commitments.push({ ...latestCommitment(id), ...changes, effectiveFrom: from });
      return b;
    },
    complete(id: string, ...days: Day[]) {
      for (const day of days) r.completions.push({ habitId: id, day });
      return b;
    },
    /** A Completion on every Day in the range (optionally only on some weekdays). */
    completeEvery(id: string, start: Day, end: Day, onlyOn?: Weekday[]) {
      for (const day of daysBetween(start, end)) if (!onlyOn || onlyOn.includes(weekdayOf(day))) b.complete(id, day);
      return b;
    },
    breakCommitment(id: string, ...days: Day[]) {
      for (const day of days) r.breaks.push({ commitmentId: id, day });
      return b;
    },
    rest(start: Day, end: Day) {
      r.rest.push({ id: `rest-${r.rest.length + 1}`, start, end });
      return b;
    },
    reward(id: string, name: string, price: number) {
      const version = r.rewards.filter((v) => v.rewardId === id).length + 1;
      r.rewards.push({ rewardId: id, version, name, price, archived: false });
      return b;
    },
    buy(id: string, price: number, when: Date) {
      r.purchases.push({ id: `p-${r.purchases.length + 1}`, rewardId: id, price, at: when.toISOString() });
      return b;
    },
    order(...ids: string[]) {
      r.habitOrder = ids;
      return b;
    },
    build(): Records {
      return structuredClone(r);
    },
  };
  return b;
}
