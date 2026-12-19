// The Time of Day a Habit can have (GLOSSARY.md): one of the room's Times of Day, or Anytime. The Habit form and
// the server actions both read this list.
import type { TimeOfDay } from './types';

export const HABIT_TIMES = [
  { id: 'anytime', label: 'Anytime' },
  { id: 'morning', label: 'Morning' },
  { id: 'day', label: 'Day' },
  { id: 'night', label: 'Night' },
] as const satisfies readonly { id: TimeOfDay | 'anytime'; label: string }[];

export type HabitTime = (typeof HABIT_TIMES)[number]['id'];

/** A Habit's Time of Day until the owner picks one: it is Due now all Day. */
export const DEFAULT_HABIT_TIME: HabitTime = 'anytime';

export const isHabitTime = (value: unknown): value is HabitTime => HABIT_TIMES.some((t) => t.id === value);
