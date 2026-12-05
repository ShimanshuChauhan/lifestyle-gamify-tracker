import type { Day, RestPeriod } from './types';

/** A Day rolls over at this local hour, not at midnight. */
export const DAY_ROLLOVER_HOUR = 4;

interface LocalParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function localParts(instant: Date, timezone: string): LocalParts {
  let f = formatters.get(timezone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
    formatters.set(timezone, f);
  }
  const parts: Record<string, number> = {};
  for (const p of f.formatToParts(instant)) if (p.type !== 'literal') parts[p.type] = Number(p.value);
  return { year: parts.year, month: parts.month, day: parts.day, hour: parts.hour, minute: parts.minute };
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');
const toDay = (y: number, m: number, d: number): Day => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;

/** The Day an instant belongs to in the given timezone, with the 4:00am rollover. */
export function dayOf(instant: Date, timezone: string): Day {
  const p = localParts(instant, timezone);
  const date = toDay(p.year, p.month, p.day);
  return p.hour < DAY_ROLLOVER_HOUR ? addDays(date, -1) : date;
}

export function addDays(day: Day, n: number): Day {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** ISO weekday of a Day: 1 = Monday … 7 = Sunday. */
export function weekdayOf(day: Day): 1 | 2 | 3 | 4 | 5 | 6 | 7 {
  const wd = new Date(`${day}T00:00:00Z`).getUTCDay();
  return (wd === 0 ? 7 : wd) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
}

/** The Monday that starts the Day's week. Weeks start on Monday at 4:00am. */
export function weekStartOf(day: Day): Day {
  return addDays(day, 1 - weekdayOf(day));
}

/** Only today and yesterday can be logged; older Days are read-only. */
export function isLoggable(day: Day, now: Date, timezone: string): boolean {
  const today = dayOf(now, timezone);
  return day === today || day === addDays(today, -1);
}

/** Every Day from start to end, both inclusive. */
export function daysBetween(start: Day, end: Day): Day[] {
  const out: Day[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}

export type RestCapResult = { ok: true } | { ok: false; month: string; days: number };

/**
 * Checks a new or changed Rest period against the cap of Rest Days per calendar month.
 * A period spanning two months counts each month's share towards that month.
 */
export function checkRestCap(
  existing: RestPeriod[],
  candidate: { id?: string; start: Day; end: Day },
  capPerMonth: number,
): RestCapResult {
  const restDays = new Set<Day>();
  for (const p of existing) if (p.id !== candidate.id) for (const d of daysBetween(p.start, p.end)) restDays.add(d);
  for (const d of daysBetween(candidate.start, candidate.end)) restDays.add(d);
  const perMonth = new Map<string, number>();
  for (const d of restDays) perMonth.set(d.slice(0, 7), (perMonth.get(d.slice(0, 7)) ?? 0) + 1);
  for (const [month, days] of [...perMonth].sort()) if (days > capPerMonth) return { ok: false, month, days };
  return { ok: true };
}

/** Minutes since the Day started at 4:00am, for a local wall-clock time 'HH:MM'. */
export function minutesIntoDayOfClock(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (((h - DAY_ROLLOVER_HOUR) * 60 + m) % 1440 + 1440) % 1440;
}

/** Minutes since the current Day started at 4:00am local time. */
export function minutesIntoDay(instant: Date, timezone: string): number {
  const p = localParts(instant, timezone);
  return minutesIntoDayOfClock(`${p.hour}:${p.minute}`);
}
