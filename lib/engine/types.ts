// Public types for the game engine. Vocabulary follows GLOSSARY.md.
import type { HabitAction } from './habit-actions';
import type { HabitTime } from './habit-times';

/** A Day, written as its calendar date 'YYYY-MM-DD'. A Day runs from 4:00am to 4:00am local time. */
export type Day = string;

export type Stat = 'Strength' | 'Vitality' | 'Mind' | 'Discipline';
export const STATS: readonly Stat[] = ['Strength', 'Vitality', 'Mind', 'Discipline'];

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export const DIFFICULTIES: readonly Difficulty[] = ['Easy', 'Medium', 'Hard'];

export type Target = { kind: 'daily' } | { kind: 'weekly'; times: number };

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** The part of a Day the room is lit for: Morning from the 4:00am rollover, Day from 11:00, Night from 18:00. */
export type TimeOfDay = 'morning' | 'day' | 'night';

/** One version of a Habit's definition, in force from `effectiveFrom` until the next version. */
export interface HabitVersion {
  habitId: string;
  effectiveFrom: Day;
  name: string;
  target: Target;
  difficulty: Difficulty;
  stat: Stat;
  action: HabitAction;
  /** When in the Day the Habit is meant to be done; it is Due now then, or all Day when Anytime. */
  timeOfDay: HabitTime;
  archived: boolean;
}

export interface CommitmentVersion {
  commitmentId: string;
  effectiveFrom: Day;
  name: string;
  weekdays: Weekday[];
  archived: boolean;
}

export interface Completion {
  habitId: string;
  day: Day;
}

export interface CommitmentBreak {
  commitmentId: string;
  day: Day;
}

/** A Rest period, both ends inclusive. */
export interface RestPeriod {
  id: string;
  start: Day;
  end: Day;
}

/** One version of a Reward. Later `version` numbers replace earlier ones. */
export interface RewardVersion {
  rewardId: string;
  version: number;
  name: string;
  price: number;
  archived: boolean;
}

export interface Purchase {
  id: string;
  rewardId: string;
  price: number;
  /** ISO timestamp. */
  at: string;
}

/** The raw history the engine replays. Nothing derived is ever stored. */
export interface Records {
  habits: HabitVersion[];
  commitments: CommitmentVersion[];
  completions: Completion[];
  breaks: CommitmentBreak[];
  rest: RestPeriod[];
  rewards: RewardVersion[];
  purchases: Purchase[];
  /** Habit ids in the owner's chosen order for Today. Habits not listed come after, by creation. */
  habitOrder: string[];
}

/** The single tunable set of game numbers. */
export interface Rules {
  xpPerDifficulty: Record<Difficulty, number>;
  /** Coins earned per XP from a Completion. */
  coinRatio: number;
  keptCommitmentXp: number;
  keptCommitmentCoins: number;
  hpMax: number;
  healPerCompletion: number;
  brokenCommitmentCost: number;
  missedTargetCost: number;
  dailyHpLossCap: number;
  exhaustedRecoveryHp: number;
  /** Reaching Level L+1 from L takes levelCurveFactor × L XP. */
  levelCurveFactor: number;
  restCapPerMonth: number;
  consistencyWindowDays: number;
}

export interface LevelProgress {
  level: number;
  xp: number;
  /** XP earned since reaching this level. */
  xpIntoLevel: number;
  /** XP this level needs in total to reach the next one. */
  xpForNextLevel: number;
}

export interface Character {
  level: number;
  totalXp: number;
  progress: LevelProgress;
  hp: number;
  hpMax: number;
  exhausted: boolean;
  /** HP still needed to stop being Exhausted (0 when not Exhausted). */
  hpToRecover: number;
  coins: number;
  stats: Record<Stat, LevelProgress>;
}

export interface DueHabit {
  habitId: string;
  name: string;
  target: Target;
  difficulty: Difficulty;
  stat: Stat;
  action: HabitAction;
  timeOfDay: HabitTime;
  completed: boolean;
  /** XP a Completion on this Day earns. */
  xp: number;
  /** Coins a Completion on this Day would earn at the current Exhausted state. */
  coins: number;
  /** For weekly Habits: Completions so far in this Day's week. */
  week?: { done: number; times: number };
}

export interface ApplicableCommitment {
  commitmentId: string;
  name: string;
  weekdays: Weekday[];
  broken: boolean;
}

export interface DayView {
  day: Day;
  rest: boolean;
  habits: DueHabit[];
  commitments: ApplicableCommitment[];
}

/**
 * How a Day looks in a Habit's history. 'untracked': the Habit didn't exist or was Archived.
 * 'empty': a Day of a weekly Habit with no Completion, which on its own is neither met nor missed.
 */
export type HistoryMark = 'done' | 'missed' | 'open' | 'rest' | 'untracked' | 'empty';

export interface HabitProgress {
  habitId: string;
  name: string;
  target: Target;
  difficulty: Difficulty;
  stat: Stat;
  action: HabitAction;
  timeOfDay: HabitTime;
  archived: boolean;
  /** Share of finalised periods in the window whose Target was met; null when there are none yet. */
  consistency: number | null;
  streak: number;
  /** The Consistency window's Days, oldest first. */
  history: { day: Day; mark: HistoryMark }[];
}

export interface CommitmentSummary {
  commitmentId: string;
  name: string;
  weekdays: Weekday[];
  archived: boolean;
}

export interface RewardSummary {
  rewardId: string;
  name: string;
  price: number;
  archived: boolean;
  timesBought: number;
}

export interface Snapshot {
  today: DayView;
  yesterday: DayView;
  character: Character;
  /** Pooled Consistency across all Habits; null when no period has finished yet. */
  consistency: number | null;
  habits: HabitProgress[];
  commitments: CommitmentSummary[];
  rewards: RewardSummary[];
  rest: { active: RestPeriod | null; upcoming: RestPeriod[] };
  /** Newest first. */
  purchases: (Purchase & { rewardName: string })[];
}
