import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES as rules, evaluate } from '@/lib/engine';
import { TZ, at, history, weekly } from '@/lib/engine/testing';
import { dayViewCount, mapWeeks, starsFor } from './journey';

// Sat 5 Dec 2026; that week runs Mon 30 Nov – Sun 6 Dec.
const NOW = at('2026-12-05');

describe('Stars', () => {
  it('all due Habits done earns 3, at least 60% earns 2, any earns 1, none earns 0', () => {
    expect([starsFor(3, 3), starsFor(2, 3), starsFor(3, 5), starsFor(1, 5), starsFor(0, 5), starsFor(0, 0)]).toEqual([3, 2, 2, 1, 0, 0]);
  });

  it('a weekly Habit counts towards a Day only when it was done that Day', () => {
    const records = history()
      .habit('read', { from: '2026-12-01' })
      .habit('gym', { from: '2026-12-01', target: weekly(3) })
      .complete('read', '2026-12-02', '2026-12-03')
      .complete('gym', '2026-12-03')
      .build();
    const days = mapWeeks(evaluate(records, rules, NOW, TZ)).at(-1)!.days;
    expect(days.find((d) => d.day === '2026-12-02')).toMatchObject({ done: 1, due: 1, stars: 3 });
    expect(days.find((d) => d.day === '2026-12-03')).toMatchObject({ done: 2, due: 2, stars: 3 });
    expect(days.find((d) => d.day === '2026-12-04')).toMatchObject({ done: 0, due: 1, stars: 0 });
  });

  it('today’s live count follows the same rule, so the tray and the map agree', () => {
    const records = history()
      .habit('read', { from: '2026-12-01' })
      .habit('steps', { from: '2026-12-01' })
      .habit('gym', { from: '2026-12-01', target: weekly(3) })
      .complete('read', '2026-12-05')
      .build();
    const s = evaluate(records, rules, NOW, TZ);
    expect(dayViewCount(s.today)).toEqual({ done: 1, due: 2, stars: 1 });
    expect(s.today.day).toBe('2026-12-05');
    expect(mapWeeks(s).at(-1)!.days.find((d) => d.day === '2026-12-05')).toMatchObject({ done: 1, due: 2, stars: 1 });
  });
});

describe('The map', () => {
  it('starts at the first tracked Day and pads the current week to Sunday with locked Days', () => {
    const s = evaluate(history().habit('read', { from: '2026-12-03' }).build(), rules, NOW, TZ);
    const weeks = mapWeeks(s);
    expect(weeks).toHaveLength(1);
    expect(weeks[0].days.map((d) => [d.day, d.locked])).toEqual([
      ['2026-12-03', false],
      ['2026-12-04', false],
      ['2026-12-05', false],
      ['2026-12-06', true],
    ]);
  });

  it('groups earlier Days into Monday-start weeks, oldest first', () => {
    const s = evaluate(history().habit('read', { from: '2026-11-25' }).build(), rules, NOW, TZ);
    expect(mapWeeks(s).map((w) => w.weekStart)).toEqual(['2026-11-23', '2026-11-30']);
  });
});

describe('Chests', () => {
  it('open at two Stars per Day that isn’t Rest', () => {
    const records = history()
      .habit('read', { from: '2026-11-23' })
      .completeEvery('read', '2026-11-23', '2026-11-26')
      .rest('2026-11-28', '2026-11-29')
      .build();
    const week = mapWeeks(evaluate(records, rules, NOW, TZ))[0];
    // 7 Days, 2 of them Rest: the Chest needs 10 Stars; 4 full Days earn 12.
    expect(week).toMatchObject({ weekStart: '2026-11-23', stars: 12, chestAt: 10, chestOpen: true });
  });

  it('stay shut below that', () => {
    const records = history().habit('read', { from: '2026-11-23' }).completeEvery('read', '2026-11-23', '2026-11-25').build();
    expect(mapWeeks(evaluate(records, rules, NOW, TZ))[0]).toMatchObject({ stars: 9, chestAt: 14, chestOpen: false });
  });
});
