import { dayOf, minutesIntoDay, minutesIntoDayOfClock } from './days';
import type { Day, Snapshot } from './types';

export interface ReminderSettings {
  enabled: boolean;
  /** Local wall-clock time 'HH:MM'. */
  time: string;
  lastSentDay: Day | null;
}

export interface Reminder {
  day: Day;
  title: string;
  body: string;
}

const COMMITMENT_QUESTION = 'Any Commitments broken today?';

/**
 * The one evening reminder for today, or null when none is due: the reminder is off, it isn't
 * time yet, one was already sent today, or nothing is left open.
 */
export function reminderFor(snapshot: Snapshot, settings: ReminderSettings, now: Date, timezone: string): Reminder | null {
  const day = dayOf(now, timezone);
  if (!settings.enabled || settings.lastSentDay === day) return null;
  if (minutesIntoDay(now, timezone) < minutesIntoDayOfClock(settings.time)) return null;

  // A weekly Habit whose Target is already met this week isn't left to do.
  const open = snapshot.today.habits.filter((h) => !h.completed && !(h.week && h.week.done >= h.week.times));
  const askAboutCommitments = snapshot.today.commitments.length > 0 && !snapshot.today.commitments.some((c) => c.broken);
  if (open.length === 0 && !askAboutCommitments) return null;

  if (open.length === 0) return { day, title: 'All Habits done today', body: COMMITMENT_QUESTION };
  const title = `${open.length} ${open.length === 1 ? 'Habit' : 'Habits'} left today`;
  const list = `${open.map((h) => h.name).join(', ')}.`;
  return { day, title, body: askAboutCommitments ? `${list} ${COMMITMENT_QUESTION}` : list };
}
