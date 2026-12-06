// PROTOTYPE - throwaway. Display-only numbers the variants derive from the engine's Snapshot.
import { addDays, weekStartOf, type Day, type Snapshot } from '@/lib/engine';

export const DIFF_STARS = { Easy: 1, Medium: 2, Hard: 3 } as const;

/** Per Day in the Consistency window: how many due Habits were done. Weekly Habits only count when done. */
export function dayRecords(s: Snapshot) {
  const days = s.habits[0]?.history.map((h) => h.day) ?? [];
  return days.map((day, i) => {
    let done = 0;
    let due = 0;
    let rest = false;
    for (const h of s.habits) {
      const mark = h.history[i]?.mark;
      if (mark === 'rest') rest = true;
      if (mark === 'done') (done++, due++);
      else if (mark === 'missed' || mark === 'open') due++;
    }
    const ratio = due ? done / due : 0;
    const stars = rest ? 0 : ratio >= 0.999 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;
    return { day, done, due, rest, stars };
  });
}

/** Days in a row, ending today or yesterday, with at least one Completion (Rest Days are skipped, not broken). */
export function dayStreak(s: Snapshot) {
  const days = dayRecords(s);
  let n = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    if (d.rest) continue;
    if (d.done > 0) n++;
    else if (i === days.length - 1) continue; // today still open
    else break;
  }
  return n;
}

/**
 * Variant D's weekly boss. Its max HP is every Completion this week could hold, weighted by XP;
 * each Completion deals its XP as damage, and each broken Commitment heals it.
 */
export function bossFor(s: Snapshot, weekStart: Day = weekStartOf(s.today.day)) {
  const weekEnd = addDays(weekStart, 6);
  let max = 0;
  let damage = 0;
  for (const h of s.habits.filter((x) => !x.archived)) {
    const xp = { Easy: 10, Medium: 20, Hard: 40 }[h.difficulty];
    const inWeek = h.history.filter((m) => m.day >= weekStart && m.day <= weekEnd);
    const rest = inWeek.filter((m) => m.mark === 'rest').length;
    max += (h.target.kind === 'daily' ? 7 - rest : h.target.times) * xp;
    damage += inWeek.filter((m) => m.mark === 'done').length * xp;
  }
  const heal = s.today.commitments.filter((c) => c.broken).length * 15 + s.yesterday.commitments.filter((c) => c.broken).length * 15;
  const hp = Math.max(0, max - damage + (weekStart === weekStartOf(s.today.day) ? heal : 0));
  return { max, damage, hp, defeated: max > 0 && hp <= max * 0.2, weekStart };
}

export const daysLeftInWeek = (today: Day) => 7 - Math.round((Date.parse(today) - Date.parse(weekStartOf(today))) / 864e5);
