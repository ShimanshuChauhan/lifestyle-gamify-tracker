import { addDays, dayOf, daysBetween, weekdayOf, weekStartOf } from './days';
import type {
  Character,
  CommitmentVersion,
  Day,
  DayView,
  DueHabit,
  HabitProgress,
  HabitVersion,
  HistoryMark,
  LevelProgress,
  Records,
  Rules,
  Snapshot,
  Stat,
} from './types';
import { STATS } from './types';

/** Level progress on the curve where reaching Level L+1 from L takes factor × L XP. */
export function levelFor(xp: number, factor: number): LevelProgress {
  let level = 1;
  let floor = 0;
  while (xp >= floor + factor * level) {
    floor += factor * level;
    level++;
  }
  return { level, xp, xpIntoLevel: xp - floor, xpForNextLevel: factor * level };
}

/** The version in force on a Day: the latest one whose effectiveFrom is on or before it. */
function versionOn<V extends { effectiveFrom: Day }>(versions: V[], day: Day): V | undefined {
  let found: V | undefined;
  for (const v of versions) if (v.effectiveFrom <= day && (!found || v.effectiveFrom >= found.effectiveFrom)) found = v;
  return found;
}

function groupBy<T, K>(items: T[], key: (t: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const it of items) {
    const k = key(it);
    const list = m.get(k);
    if (list) list.push(it);
    else m.set(k, [it]);
  }
  return m;
}

/** A Day after every possible record, for reading an item's latest version. */
const LATEST: Day = '9999-12-31';

interface Period {
  habitId: string;
  start: Day;
  /** The Day the period is judged on. */
  end: Day;
  met: boolean;
  /** Overlaps Rest, so it counts for neither penalties, Consistency nor Streaks. */
  rest: boolean;
}

/**
 * Met periods counted back from the most recent finalised one. A single miss is stepped over
 * without counting; two misses in a row end the Streak. Rest periods are skipped entirely.
 */
function streakOf(periods: Period[]): number {
  let streak = 0;
  let missedLast = false;
  for (let i = periods.length - 1; i >= 0; i--) {
    const p = periods[i];
    if (p.rest) continue;
    if (p.met) {
      streak++;
      missedLast = false;
    } else if (missedLast) {
      break;
    } else {
      missedLast = true;
    }
  }
  return streak;
}

/** Habit ids in the owner's chosen order; any not placed come after, oldest first. */
function orderedHabitIds(records: Records): string[] {
  const created = new Map<string, Day>();
  for (const v of records.habits) {
    const seen = created.get(v.habitId);
    if (!seen || v.effectiveFrom < seen) created.set(v.habitId, v.effectiveFrom);
  }
  const placed = records.habitOrder.filter((id) => created.has(id));
  const rest = [...created.keys()]
    .filter((id) => !placed.includes(id))
    .sort((a, b) => created.get(a)!.localeCompare(created.get(b)!) || a.localeCompare(b));
  return [...placed, ...rest];
}

/**
 * Works out the whole game state by replaying the raw records Day by Day.
 * Pure: no I/O and no clock; `now` and `timezone` are passed in.
 */
export function evaluate(records: Records, rules: Rules, now: Date, timezone: string): Snapshot {
  const today = dayOf(now, timezone);
  const yesterday = addDays(today, -1);
  const statXp = Object.fromEntries(STATS.map((s) => [s, 0])) as Record<Stat, number>;
  let hp = rules.hpMax;
  let coins = 0;
  let exhausted = false;

  const habitVersions = groupBy(records.habits, (v) => v.habitId);
  const activeHabitOn = (habitId: string, day: Day): HabitVersion | undefined => {
    const v = versionOn(habitVersions.get(habitId) ?? [], day);
    return v && !v.archived ? v : undefined;
  };
  const commitmentVersions = groupBy(records.commitments, (v) => v.commitmentId);
  const commitmentIds = [...commitmentVersions.keys()];
  /** The Commitment's version on a Day, if it is active and applies on that weekday. */
  const applicableOn = (commitmentId: string, day: Day): CommitmentVersion | undefined => {
    const v = versionOn(commitmentVersions.get(commitmentId) ?? [], day);
    return v && !v.archived && v.weekdays.includes(weekdayOf(day)) ? v : undefined;
  };
  const broken = new Set(records.breaks.map((b) => `${b.commitmentId}|${b.day}`));
  const isBroken = (commitmentId: string, day: Day) => broken.has(`${commitmentId}|${day}`);
  const completed = new Set(records.completions.map((c) => `${c.habitId}|${c.day}`));
  const isCompleted = (habitId: string, day: Day) => completed.has(`${habitId}|${day}`);
  const completionsInWeek = (habitId: string, weekStart: Day) => {
    let n = 0;
    for (let i = 0; i < 7; i++) if (isCompleted(habitId, addDays(weekStart, i))) n++;
    return n;
  };
  const restDays = new Set(records.rest.flatMap((r) => daysBetween(r.start, r.end)));
  const isRest = (day: Day) => restDays.has(day);
  const completionsByDay = groupBy(records.completions, (c) => c.day);
  const habitIds = orderedHabitIds(records);

  /** Coins actually earned, halved (rounded down) while Exhausted. */
  const coinsFor = (base: number) => (exhausted ? Math.floor(base / 2) : base);

  const firstDay =
    [
      ...records.habits.map((v) => v.effectiveFrom),
      ...records.commitments.map((v) => v.effectiveFrom),
      ...records.completions.map((c) => c.day),
    ].sort()[0] ?? today;
  /** A Day is final once it can no longer be logged: from the start of the Day after tomorrow. */
  const lastFinalDay = addDays(today, -2);

  /**
   * The finalised periods of a Habit, oldest first. A daily period is a Day on which the Habit is
   * active and daily. A weekly period is a Monday-to-Sunday week on which the Habit is active and
   * weekly every Day; it is judged by the Target in force on the week's last Day.
   */
  const finalPeriodsOf = (habitId: string): Period[] => {
    const versions = habitVersions.get(habitId) ?? [];
    const created = versions.map((v) => v.effectiveFrom).sort()[0];
    const out: Period[] = [];
    if (!created) return out;
    for (let day = created; day <= lastFinalDay; day = addDays(day, 1)) {
      const v = activeHabitOn(habitId, day);
      if (v?.target.kind === 'daily') {
        out.push({ habitId, start: day, end: day, met: isCompleted(habitId, day), rest: isRest(day) });
      }
      if (weekdayOf(day) !== 7) continue;
      const start = weekStartOf(day);
      if (start < created) continue;
      let weeklyAllWeek = true;
      for (let i = 0; i < 7; i++) if (activeHabitOn(habitId, addDays(start, i))?.target.kind !== 'weekly') weeklyAllWeek = false;
      if (!weeklyAllWeek || v?.target.kind !== 'weekly') continue;
      out.push({
        habitId,
        start,
        end: day,
        met: completionsInWeek(habitId, start) >= v.target.times,
        rest: daysBetween(start, day).some(isRest),
      });
    }
    return out;
  };
  const periodsByHabit = new Map(habitIds.map((id) => [id, finalPeriodsOf(id)]));
  const finalPeriodsEndingOn = groupBy([...periodsByHabit.values()].flat(), (p) => p.end);

  for (let day = firstDay; day <= today; day = addDays(day, 1)) {
    for (const c of completionsByDay.get(day) ?? []) {
      // A Completion keeps its earnings even if the Habit was archived later that Day.
      const habit = versionOn((habitVersions.get(c.habitId) ?? []).filter((v) => !v.archived), day);
      if (!habit) continue;
      const xp = rules.xpPerDifficulty[habit.difficulty];
      statXp[habit.stat] += xp;
      coins += coinsFor(Math.floor(xp * rules.coinRatio));
      hp = Math.min(rules.hpMax, hp + rules.healPerCompletion);
      if (hp >= rules.exhaustedRecoveryHp) exhausted = false;
    }

    if (day > lastFinalDay) continue;
    for (const commitmentId of commitmentIds) {
      if (applicableOn(commitmentId, day) && !isBroken(commitmentId, day)) {
        statXp.Discipline += rules.keptCommitmentXp;
        coins += coinsFor(rules.keptCommitmentCoins);
      }
    }

    if (isRest(day)) continue;
    let loss = 0;
    for (const commitmentId of commitmentIds) {
      if (applicableOn(commitmentId, day) && isBroken(commitmentId, day)) loss += rules.brokenCommitmentCost;
    }
    for (const p of finalPeriodsEndingOn.get(day) ?? []) if (!p.met && !p.rest) loss += rules.missedTargetCost;
    hp = Math.max(0, hp - Math.min(loss, rules.dailyHpLossCap));
    if (hp === 0) exhausted = true;
  }

  const totalXp = STATS.reduce((sum, s) => sum + statXp[s], 0);
  const progress = levelFor(totalXp, rules.levelCurveFactor);
  const character: Character = {
    level: progress.level,
    totalXp,
    progress,
    hp,
    hpMax: rules.hpMax,
    exhausted,
    hpToRecover: exhausted ? rules.exhaustedRecoveryHp - hp : 0,
    coins: coins - records.purchases.reduce((sum, p) => sum + p.price, 0),
    stats: Object.fromEntries(STATS.map((s) => [s, levelFor(statXp[s], rules.levelCurveFactor)])) as Record<Stat, LevelProgress>,
  };


  const markOn = (habitId: string, day: Day): HistoryMark => {
    const v = activeHabitOn(habitId, day);
    if (isCompleted(habitId, day) && v) return 'done';
    if (!v) return 'untracked';
    if (isRest(day)) return 'rest';
    if (v.target.kind === 'weekly') return 'empty';
    return day <= lastFinalDay ? 'missed' : 'open';
  };

  const view = (day: Day): DayView => ({
    day,
    rest: isRest(day),
    habits: habitIds.flatMap((habitId) => {
      const v = activeHabitOn(habitId, day);
      if (!v) return [];
      const xp = rules.xpPerDifficulty[v.difficulty];
      const done = isCompleted(habitId, day);
      let week: DueHabit['week'];
      // A weekly Habit stays on the Day after its Target is met, so it can still be logged (ADR 0004).
      if (v.target.kind === 'weekly') week = { done: completionsInWeek(habitId, weekStartOf(day)), times: v.target.times };
      return [
        {
          habitId,
          name: v.name,
          target: v.target,
          difficulty: v.difficulty,
          stat: v.stat,
          action: v.action,
          timeOfDay: v.timeOfDay,
          completed: done,
          xp,
          coins: coinsFor(Math.floor(xp * rules.coinRatio)),
          ...(week && { week }),
        },
      ];
    }),
    commitments: commitmentIds.flatMap((commitmentId) => {
      const v = applicableOn(commitmentId, day);
      return v ? [{ commitmentId, name: v.name, weekdays: v.weekdays, broken: isBroken(commitmentId, day) }] : [];
    }),
  });

  const windowStart = addDays(today, 1 - rules.consistencyWindowDays);
  const countedInWindow = (p: Period) => !p.rest && p.start >= windowStart;
  const share = (periods: Period[]) => (periods.length ? periods.filter((p) => p.met).length / periods.length : null);

  const habits: HabitProgress[] = habitIds.map((habitId) => {
    const versions = habitVersions.get(habitId)!;
    const latest = versionOn(versions, LATEST)!;
    const periods = periodsByHabit.get(habitId)!;
    return {
      habitId,
      name: latest.name,
      target: latest.target,
      difficulty: latest.difficulty,
      stat: latest.stat,
      action: latest.action,
      timeOfDay: latest.timeOfDay,
      archived: latest.archived,
      consistency: share(periods.filter(countedInWindow)),
      streak: streakOf(periods),
      history: daysBetween(windowStart, today).map((day) => ({ day, mark: markOn(habitId, day) })),
    };
  });

  const rewardNames = new Map<string, string>();
  for (const r of [...records.rewards].sort((a, b) => a.version - b.version)) rewardNames.set(r.rewardId, r.name);

  return {
    today: view(today),
    yesterday: view(yesterday),
    character,
    consistency: share([...periodsByHabit.values()].flat().filter(countedInWindow)),
    habits,
    commitments: commitmentIds.map((commitmentId) => {
      const latest = versionOn(commitmentVersions.get(commitmentId)!, LATEST)!;
      return { commitmentId, name: latest.name, weekdays: latest.weekdays, archived: latest.archived };
    }),
    rewards: [...groupBy(records.rewards, (r) => r.rewardId)].map(([rewardId, versions]) => {
      const latest = versions.reduce((a, b) => (b.version > a.version ? b : a));
      const timesBought = records.purchases.filter((p) => p.rewardId === rewardId).length;
      return { rewardId, name: latest.name, price: latest.price, archived: latest.archived, timesBought };
    }),
    rest: {
      active: records.rest.find((r) => r.start <= today && today <= r.end) ?? null,
      upcoming: records.rest.filter((r) => r.start > today).sort((a, b) => a.start.localeCompare(b.start)),
    },
    purchases: records.purchases
      .map((p) => ({ ...p, rewardName: rewardNames.get(p.rewardId) ?? 'Reward' }))
      .sort((a, b) => b.at.localeCompare(a.at)),
  };
}
