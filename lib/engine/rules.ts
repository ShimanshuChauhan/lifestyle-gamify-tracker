import type { Rules } from './types';

/**
 * Every game number lives here. Retuning them and redeploying recalculates the whole history,
 * because nothing derived is stored (ADR 0002).
 */
export const DEFAULT_RULES: Rules = {
  xpPerDifficulty: { Easy: 10, Medium: 20, Hard: 40 },
  coinRatio: 0.5,
  keptCommitmentXp: 5,
  keptCommitmentCoins: 2,
  hpMax: 100,
  healPerCompletion: 2,
  brokenCommitmentCost: 15,
  missedTargetCost: 5,
  dailyHpLossCap: 30,
  exhaustedRecoveryHp: 50,
  levelCurveFactor: 100,
  restCapPerMonth: 14,
  consistencyWindowDays: 30,
};
