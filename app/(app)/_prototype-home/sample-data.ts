// PROTOTYPE - throwaway. Sample record sets so the variants can be judged with real history.
// Every preset is plain Records run through the real engine; nothing here touches the database.
import { addDays, daysBetween, weekdayOf, type Day, type Records, type Weekday } from '@/lib/engine';

export const PRESETS = {
  real: 'Your real data',
  month: 'Good month',
  rough: 'Rough patch',
  fresh: 'Day 1',
} as const;
export type Preset = keyof typeof PRESETS;

const HABITS = [
  { habitId: 'gym', name: 'Gym', target: { kind: 'weekly', times: 4 }, difficulty: 'Hard', stat: 'Strength' },
  { habitId: 'steps', name: '8k steps', target: { kind: 'daily' }, difficulty: 'Medium', stat: 'Vitality' },
  { habitId: 'read', name: 'Read 20 min', target: { kind: 'daily' }, difficulty: 'Medium', stat: 'Mind' },
  { habitId: 'sleep', name: 'Asleep by 11:30pm', target: { kind: 'daily' }, difficulty: 'Medium', stat: 'Vitality' },
  { habitId: 'meditate', name: 'Meditate 10 min', target: { kind: 'daily' }, difficulty: 'Easy', stat: 'Mind' },
] as const;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleRecords(preset: Exclude<Preset, 'real'>, today: Day): Records {
  const start = preset === 'fresh' ? today : addDays(today, -44);
  const weekdays: Weekday[] = [1, 2, 3, 4, 5];
  const r: Records = {
    habits: HABITS.map((h) => ({ ...h, target: { ...h.target }, effectiveFrom: start, archived: false })),
    commitments: [{ commitmentId: 'junk', name: 'No junk food', weekdays, effectiveFrom: start, archived: false }],
    completions: [],
    breaks: [],
    rest: [],
    rewards: [],
    purchases: [],
    habitOrder: HABITS.map((h) => h.habitId),
  };
  if (preset === 'fresh') return r;

  const rand = rng(preset === 'month' ? 7 : 13);
  const past = daysBetween(start, addDays(today, -1));
  past.forEach((day, i) => {
    const recent = past.length - i; // days ago
    // Good month: steady ~85%. Rough patch: decent start, then a slump over the last 12 days.
    const p = preset === 'month' ? 0.86 : recent <= 12 ? 0.22 : 0.7;
    for (const h of HABITS) {
      const chance = h.target.kind === 'weekly' ? p * 0.62 : p;
      if (rand() < chance) r.completions.push({ habitId: h.habitId, day });
    }
    const breakChance = preset === 'month' ? 0.05 : recent <= 12 ? 0.5 : 0.12;
    if (weekdays.includes(weekdayOf(day)) && rand() < breakChance) r.breaks.push({ commitmentId: 'junk', day });
  });
  if (preset === 'month') r.rest.push({ id: 'trip', start: addDays(today, -26), end: addDays(today, -24) });
  // A couple already done today so the mixed state shows.
  r.completions.push({ habitId: 'steps', day: today });
  if (preset === 'month') r.completions.push({ habitId: 'meditate', day: today });
  return r;
}
