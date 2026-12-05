// Pure display helpers, usable from server and client components alike.

export function hpMood(hp: number, exhausted: boolean) {
  if (exhausted) return 'Exhausted';
  if (hp >= 70) return 'Feeling great';
  if (hp >= 40) return 'Doing okay';
  return 'Running low';
}

/** A share as a whole percentage, or a dash when there is nothing to measure yet. */
export const percent = (n: number | null) => (n === null ? '—' : `${Math.round(n * 100)}%`);
