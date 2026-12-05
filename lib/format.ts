// Pure display helpers, usable from server and client components alike.

import type { Weekday } from '@/lib/engine';

export type Mood = 'great' | 'okay' | 'low' | 'exhausted';

/** The Character's mood from HP; the garden's weather and the mood word both follow it. */
export function moodOf(hp: number, exhausted: boolean): Mood {
  if (exhausted) return 'exhausted';
  if (hp >= 70) return 'great';
  if (hp >= 40) return 'okay';
  return 'low';
}

const MOOD_WORD: Record<Mood, string> = { great: 'Feeling great', okay: 'Doing okay', low: 'Running low', exhausted: 'Exhausted' };

export const hpMood = (hp: number, exhausted: boolean) => MOOD_WORD[moodOf(hp, exhausted)];

const WEEKDAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** "Every day", "Weekdays", "Weekends", or the days by name. */
export function weekdaysLabel(weekdays: Weekday[]): string {
  const key = [...weekdays].sort().join(',');
  if (key === '1,2,3,4,5,6,7') return 'Every day';
  if (key === '1,2,3,4,5') return 'Weekdays';
  if (key === '6,7') return 'Weekends';
  return [...weekdays].sort().map((w) => WEEKDAY_NAMES[w - 1]).join(' ');
}

/** A share as a whole percentage, or a dash when there is nothing to measure yet. */
export const percent = (n: number | null) => (n === null ? '—' : `${Math.round(n * 100)}%`);
