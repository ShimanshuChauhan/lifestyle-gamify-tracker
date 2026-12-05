// PROTOTYPE - throwaway. In-memory game state for the Today/Character UI prototype.
// Not the real rules engine: just enough of the agreed numbers to make one-tap logging feel real.
import { useMemo, useRef, useState } from 'react';

export type Stat = 'Strength' | 'Vitality' | 'Mind' | 'Discipline';
export const STATS: Stat[] = ['Strength', 'Vitality', 'Mind', 'Discipline'];
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type DayKey = 'today' | 'yesterday';

// One tunable config (the user expects to retune after two weeks).
export const CONFIG = {
  xp: { Easy: 10, Medium: 20, Hard: 40 } as Record<Difficulty, number>,
  coinRatio: 0.5,
  commitmentKept: { xp: 5, coins: 2 },
  hp: { start: 100, max: 100, broken: 15, missedTarget: 5, completionHeal: 2, maxLossPerDay: 30, exhaustedRecoverAt: 50 },
  levelStep: 100,
};

export type Habit = { id: string; name: string; stat: Stat; difficulty: Difficulty; weeklyTimes?: number; hint?: string };
export const HABITS: Habit[] = [
  { id: 'gym', name: 'Gym', stat: 'Strength', difficulty: 'Hard', weeklyTimes: 4 },
  { id: 'steps', name: '8k steps', stat: 'Vitality', difficulty: 'Medium' },
  { id: 'read', name: 'Read 20 min', stat: 'Mind', difficulty: 'Medium' },
  { id: 'sleep', name: 'Asleep by 11:30pm', stat: 'Vitality', difficulty: 'Medium', hint: 'Log it the next morning' },
  { id: 'meditate', name: 'Meditate 10 min', stat: 'Mind', difficulty: 'Easy' },
];

export type Commitment = { id: string; name: string; weekdays: number[]; scheduleLabel: string };
export const COMMITMENTS: Commitment[] = [{ id: 'junk', name: 'No junk food', weekdays: [1, 2, 3, 4, 5], scheduleLabel: 'Weekdays' }];

export function levelInfo(xp: number) {
  let level = 1;
  let need = CONFIG.levelStep;
  let into = xp;
  while (into >= need) {
    into -= need;
    level++;
    need = CONFIG.levelStep * level;
  }
  return { level, into, need, pct: into / need };
}

// A Day runs 4am to 4am.
export function logicalDate(daysAgo = 0) {
  const d = new Date(Date.now() - 4 * 3600e3);
  d.setDate(d.getDate() - daysAgo);
  return d;
}
export const isoWeekday = (d: Date) => ((d.getDay() + 6) % 7) + 1;
export const dayLabel = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

type HabitHistory = { streak: number; consistency: number | null; weekBefore: number };
export type Preset = {
  label: string;
  xp: Record<Stat, number>;
  coins: number;
  hp: number;
  exhausted: boolean;
  history: Record<string, HabitHistory>;
  yesterdayDone: string[];
  // share of Habits done on each earlier Day this week (Mon..Sun); null = before you started
  weekPattern: (number | null)[];
};

const blankHistory = (): Record<string, HabitHistory> =>
  Object.fromEntries(HABITS.map((h) => [h.id, { streak: 0, consistency: null, weekBefore: 0 }]));

export const PRESETS: Record<string, Preset> = {
  fresh: {
    label: 'Fresh start',
    xp: { Strength: 0, Vitality: 0, Mind: 0, Discipline: 0 },
    coins: 0,
    hp: 100,
    exhausted: false,
    history: blankHistory(),
    yesterdayDone: [],
    weekPattern: [null, null, null, null, null, null, null],
  },
  twoweeks: {
    label: 'Two weeks in',
    xp: { Strength: 240, Vitality: 360, Mind: 290, Discipline: 50 },
    coins: 385,
    hp: 84,
    exhausted: false,
    history: {
      gym: { streak: 2, consistency: 0.75, weekBefore: 2 },
      steps: { streak: 3, consistency: 0.64, weekBefore: 0 },
      read: { streak: 6, consistency: 0.79, weekBefore: 0 },
      sleep: { streak: 1, consistency: 0.5, weekBefore: 0 },
      meditate: { streak: 4, consistency: 0.57, weekBefore: 0 },
    },
    yesterdayDone: ['steps', 'read', 'gym'],
    weekPattern: [0.8, 0.6, 1, 0.4, 0.6, 0.8, 0.4],
  },
  rough: {
    label: 'Rough patch (Exhausted)',
    xp: { Strength: 120, Vitality: 160, Mind: 110, Discipline: 20 },
    coins: 140,
    hp: 6,
    exhausted: true,
    history: {
      gym: { streak: 0, consistency: 0.25, weekBefore: 0 },
      steps: { streak: 0, consistency: 0.29, weekBefore: 0 },
      read: { streak: 1, consistency: 0.36, weekBefore: 0 },
      sleep: { streak: 0, consistency: 0.14, weekBefore: 0 },
      meditate: { streak: 0, consistency: 0.21, weekBefore: 0 },
    },
    yesterdayDone: [],
    weekPattern: [0.2, 0, 0.4, 0, 0, 0.2, 0],
  },
};
export type PresetKey = keyof typeof PRESETS;

export type Logs = { done: Record<DayKey, string[]>; broken: Record<DayKey, string[]> };

export type GameEvent = {
  id: number;
  kind: 'complete' | 'undo' | 'broken' | 'unbroken';
  day: DayKey;
  targetId: string;
  label: string;
  stat: Stat;
  xp: number;
  coins: number;
  hp: number;
  levelUp?: number;
  statLevelUp?: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
export const habitById = (id: string) => HABITS.find((h) => h.id === id)!;

export function derive(preset: Preset, logs: Logs) {
  const days: Record<DayKey, Date> = { today: logicalDate(0), yesterday: logicalDate(1) };
  const xp = { ...preset.xp };
  let coins = preset.coins;
  let hp = preset.hp;
  const coinMult = preset.exhausted ? 0.5 : 1;

  for (const day of ['yesterday', 'today'] as DayKey[]) {
    const loss = Math.min(logs.broken[day].length * CONFIG.hp.broken, CONFIG.hp.maxLossPerDay);
    let heal = 0;
    for (const id of logs.done[day]) {
      const h = habitById(id);
      const x = CONFIG.xp[h.difficulty];
      xp[h.stat] += x;
      coins += Math.floor(x * CONFIG.coinRatio * coinMult);
      heal += CONFIG.hp.completionHeal;
    }
    hp = clamp(hp - loss + heal, 0, CONFIG.hp.max);
  }

  const totalXp = STATS.reduce((s, k) => s + xp[k], 0);
  const exhausted = hp === 0 || (preset.exhausted && hp < CONFIG.hp.exhaustedRecoverAt);
  const yesterdaySameWeek = isoWeekday(days.today) !== 1;

  const habits = HABITS.map((h) => {
    const done = { today: logs.done.today.includes(h.id), yesterday: logs.done.yesterday.includes(h.id) };
    const hist = preset.history[h.id];
    const weekCount = h.weeklyTimes
      ? hist.weekBefore + (done.today ? 1 : 0) + (yesterdaySameWeek && done.yesterday ? 1 : 0)
      : undefined;
    const streak = h.weeklyTimes ? hist.streak : hist.streak + (done.yesterday ? 1 : 0) + (done.today ? 1 : 0);
    return { ...h, done, weekCount, streak, consistency: hist.consistency, xpValue: CONFIG.xp[h.difficulty] };
  });

  const commitments = COMMITMENTS.map((c) => ({
    ...c,
    applies: { today: c.weekdays.includes(isoWeekday(days.today)), yesterday: c.weekdays.includes(isoWeekday(days.yesterday)) },
    broken: { today: logs.broken.today.includes(c.id), yesterday: logs.broken.yesterday.includes(c.id) },
  }));

  const todayWd = isoWeekday(days.today);
  const week = [1, 2, 3, 4, 5, 6, 7].map((wd) => {
    const label = ['M', 'T', 'W', 'T', 'F', 'S', 'S'][wd - 1];
    if (wd > todayWd) return { wd, label, ratio: null as number | null, future: true, isToday: false };
    const ratio =
      wd === todayWd ? logs.done.today.length / HABITS.length : wd === todayWd - 1 ? logs.done.yesterday.length / HABITS.length : preset.weekPattern[wd - 1];
    return { wd, label, ratio, future: false, isToday: wd === todayWd };
  });

  const known = habits.filter((h) => h.consistency !== null);
  const consistency = known.length ? known.reduce((s, h) => s + (h.consistency ?? 0), 0) / known.length : null;

  return {
    days,
    xp,
    totalXp,
    level: levelInfo(totalXp),
    statLevels: Object.fromEntries(STATS.map((s) => [s, levelInfo(xp[s])])) as Record<Stat, ReturnType<typeof levelInfo>>,
    coins,
    hp,
    exhausted,
    coinMult,
    habits,
    commitments,
    consistency,
    week,
  };
}
export type Derived = ReturnType<typeof derive>;

export function useGame(presetKey: PresetKey) {
  const preset = PRESETS[presetKey] ?? PRESETS.twoweeks;
  const [logs, setLogs] = useState<Logs>({
    done: { today: [], yesterday: [...preset.yesterdayDone] },
    broken: { today: [], yesterday: [] },
  });
  const [event, setEvent] = useState<GameEvent | null>(null);
  const seq = useRef(0);
  const d = useMemo(() => derive(preset, logs), [preset, logs]);

  function commit(next: Logs, kind: GameEvent['kind'], day: DayKey, targetId: string, label: string, stat: Stat) {
    const before = derive(preset, logs);
    const after = derive(preset, next);
    setLogs(next);
    setEvent({
      id: ++seq.current,
      kind,
      day,
      targetId,
      label,
      stat,
      xp: after.totalXp - before.totalXp,
      coins: after.coins - before.coins,
      hp: after.hp - before.hp,
      levelUp: after.level.level > before.level.level ? after.level.level : undefined,
      statLevelUp: after.statLevels[stat].level > before.statLevels[stat].level ? after.statLevels[stat].level : undefined,
    });
  }

  const toggle = (arr: string[], id: string) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

  return {
    preset,
    logs,
    d,
    event,
    toggleHabit(day: DayKey, id: string) {
      const h = habitById(id);
      const wasDone = logs.done[day].includes(id);
      commit({ ...logs, done: { ...logs.done, [day]: toggle(logs.done[day], id) } }, wasDone ? 'undo' : 'complete', day, id, h.name, h.stat);
    },
    toggleBroken(day: DayKey, id: string) {
      const c = COMMITMENTS.find((x) => x.id === id)!;
      const wasBroken = logs.broken[day].includes(id);
      commit({ ...logs, broken: { ...logs.broken, [day]: toggle(logs.broken[day], id) } }, wasBroken ? 'unbroken' : 'broken', day, id, c.name, 'Discipline');
    },
  };
}
export type Game = ReturnType<typeof useGame>;
