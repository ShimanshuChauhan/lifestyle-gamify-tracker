import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate';
import { DEFAULT_RULES as rules } from './rules';
import { TZ, WEEKDAYS, at, history, weekly } from './testing';

describe('Character', () => {
  it('a fresh Character starts at Level 1 with 100 HP and 0 Coins', () => {
    const s = evaluate(history().build(), rules, at('2026-12-05'), TZ);
    expect(s.character).toMatchObject({ level: 1, totalXp: 0, hp: 100, coins: 0, exhausted: false });
  });

  it('a Completion earns XP by Difficulty, half as many Coins, and the XP goes to the Habit’s Stat', () => {
    const records = history()
      .habit('gym', { from: '2026-12-05', difficulty: 'Hard', stat: 'Strength', target: weekly(4) })
      .habit('meditate', { from: '2026-12-05', difficulty: 'Easy', stat: 'Mind' })
      .complete('gym', '2026-12-05')
      .complete('meditate', '2026-12-05')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.character.totalXp).toBe(50);
    expect(s.character.coins).toBe(25);
    expect(s.character.stats.Strength.xp).toBe(40);
    expect(s.character.stats.Mind.xp).toBe(10);
  });
});

describe('Commitments', () => {
  it('every final applicable Day a Commitment is kept earns 5 Discipline XP and 2 Coins', () => {
    // Weekdays only, from Monday 23 Nov. On Sat 5 Dec the final Days run to Thu 3 Dec:
    // 23–27 Nov and 30 Nov–3 Dec are 9 weekdays, one of them broken.
    const records = history()
      .commitment('junk', { from: '2026-11-23', weekdays: WEEKDAYS })
      .breakCommitment('junk', '2026-11-25')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.character.stats.Discipline.xp).toBe(40);
    expect(s.character.coins).toBe(16);
  });
});

describe('Levels', () => {
  it('each Level needs 100 × the current Level in XP, and Stats use the same curve', () => {
    const records = history()
      .habit('gym', { from: '2026-11-01', difficulty: 'Hard', stat: 'Strength' })
      .completeEvery('gym', '2026-11-01', '2026-11-08') // 8 × 40 = 320 XP
      .build();
    const s = evaluate(records, rules, at('2026-11-08'), TZ);
    expect(s.character.level).toBe(3);
    expect(s.character.progress).toMatchObject({ xpIntoLevel: 20, xpForNextLevel: 300 });
    expect(s.character.stats.Strength.level).toBe(3);
    expect(s.character.stats.Mind.level).toBe(1);
  });
});

describe('Today', () => {
  it('lists each Habit due today, in the owner’s order, with its Completion state', () => {
    const records = history()
      .habit('read', { from: '2026-12-01', name: 'Read 20 min' })
      .habit('steps', { from: '2026-12-01', name: '8k steps', difficulty: 'Medium', stat: 'Vitality' })
      .habit('meditate', { from: '2026-12-01', name: 'Meditate', difficulty: 'Easy' })
      .order('steps', 'read')
      .complete('read', '2026-12-05')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.today.day).toBe('2026-12-05');
    expect(s.today.habits.map((h) => [h.name, h.completed])).toEqual([
      ['8k steps', false],
      ['Read 20 min', true],
      ['Meditate', false],
    ]);
    expect(s.today.habits[0]).toMatchObject({ xp: 20, coins: 10, stat: 'Vitality' });
  });

  it('carries each Habit’s Action into the Today view and the Habit list, defaulting to generic', () => {
    const records = history()
      .habit('guitar', { from: '2026-12-01', action: 'guitar' })
      .habit('misc', { from: '2026-12-01' })
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.today.habits.map((h) => [h.habitId, h.action])).toEqual([
      ['guitar', 'guitar'],
      ['misc', 'generic'],
    ]);
    expect(s.habits.map((h) => [h.habitId, h.action])).toEqual([
      ['guitar', 'guitar'],
      ['misc', 'generic'],
    ]);
  });

  it('an edit to a Habit’s Action applies from its Day onward, and the Habit list shows the latest', () => {
    const records = history()
      .habit('steps', { from: '2026-12-01' })
      .editHabit('steps', '2026-12-05', { action: 'walk' })
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.yesterday.habits[0].action).toBe('generic');
    expect(s.today.habits[0].action).toBe('walk');
    expect(s.habits[0].action).toBe('walk');
  });

  it('the Yesterday view shows yesterday’s Completions', () => {
    const records = history().habit('sleep', { from: '2026-12-01' }).complete('sleep', '2026-12-04').build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.yesterday.day).toBe('2026-12-04');
    expect(s.yesterday.habits[0].completed).toBe(true);
    expect(s.today.habits[0].completed).toBe(false);
  });

  it('a Habit created today is not due yesterday, and an archived Habit leaves Today', () => {
    const records = history()
      .habit('new', { from: '2026-12-05' })
      .habit('old', { from: '2026-11-01' })
      .archiveHabit('old', '2026-12-05')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.today.habits.map((h) => h.habitId)).toEqual(['new']);
    expect(s.yesterday.habits.map((h) => h.habitId)).toEqual(['old']);
  });

  it('a weekly Habit shows progress this week, and weeks start on Monday', () => {
    // Saturday 5 Dec 2026; the week started Monday 30 Nov.
    const records = history()
      .habit('gym', { from: '2026-11-20', target: weekly(4), difficulty: 'Hard', stat: 'Strength' })
      .complete('gym', '2026-11-28', '2026-11-30', '2026-12-02')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.today.habits[0].week).toEqual({ done: 2, times: 4 });
  });

  it('a weekly Habit stays on Today after its Target is met for the week, showing the count', () => {
    const b = history()
      .habit('gym', { from: '2026-11-20', target: weekly(2) })
      .complete('gym', '2026-11-30', '2026-12-01');
    expect(evaluate(b.build(), rules, at('2026-12-05'), TZ).today.habits[0]).toMatchObject({ completed: false, week: { done: 2, times: 2 } });
    // Met today: it stays, shown as completed, so the tap can be undone.
    const s = evaluate(history().habit('gym', { from: '2026-11-20', target: weekly(2) }).complete('gym', '2026-11-30', '2026-12-05').build(), rules, at('2026-12-05'), TZ);
    expect(s.today.habits[0]).toMatchObject({ completed: true, week: { done: 2, times: 2 } });
  });

  it('shows each Commitment that applies today with its broken state, and hides ones that don’t apply', () => {
    // Friday 4 Dec and Saturday 5 Dec 2026.
    const records = history()
      .commitment('junk', { from: '2026-11-01', name: 'No junk food', weekdays: WEEKDAYS })
      .commitment('phone', { from: '2026-11-01', name: 'No phone in bed' })
      .breakCommitment('junk', '2026-12-04')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.today.commitments.map((c) => [c.name, c.broken])).toEqual([['No phone in bed', false]]);
    expect(s.yesterday.commitments.map((c) => [c.name, c.broken])).toEqual([
      ['No junk food', true],
      ['No phone in bed', false],
    ]);
  });
});

describe('HP', () => {
  it('a broken Commitment costs 15 HP once its Day is final, not while it can still be fixed', () => {
    const records = history().commitment('junk', { from: '2026-12-01' }).breakCommitment('junk', '2026-12-03').build();
    // The 3rd can still be logged as yesterday on the 4th, and becomes final at the start of the 5th.
    expect(evaluate(records, rules, at('2026-12-04'), TZ).character.hp).toBe(100);
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character.hp).toBe(85);
  });

  it('a daily Habit with no Completion on a final Day costs 5 HP', () => {
    const records = history().habit('read', { from: '2026-12-02' }).complete('read', '2026-12-02').build();
    // The 3rd is final on the 5th and was missed; the 4th and 5th can still be logged.
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character.hp).toBe(95);
  });

  it('a terrible Day loses at most 30 HP', () => {
    const b = history().commitment('junk', { from: '2026-12-03' }).commitment('phone', { from: '2026-12-03' });
    for (const id of ['a', 'b', 'c']) b.habit(id, { from: '2026-12-03' });
    b.breakCommitment('junk', '2026-12-03').breakCommitment('phone', '2026-12-03');
    // 2 × 15 + 3 × 5 = 45 HP of penalties on the 3rd, capped at 30.
    expect(evaluate(b.build(), rules, at('2026-12-05'), TZ).character.hp).toBe(70);
  });

  it('a weekly Habit short of its Target costs 5 HP once, when the week’s last Day is final', () => {
    const records = history()
      .habit('gym', { from: '2026-11-16', target: weekly(4) })
      .complete('gym', '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19') // met
      .complete('gym', '2026-11-24', '2026-11-26') // 2 of 4: one missed period, not two
      .build();
    expect(evaluate(records, rules, at('2026-11-30'), TZ).character.hp).toBe(100);
    expect(evaluate(records, rules, at('2026-12-01'), TZ).character.hp).toBe(95);
  });

  it('each Completion heals 2 HP, up to 100', () => {
    const records = history()
      .commitment('junk', { from: '2026-12-01' })
      .habit('a', { from: '2026-12-05' })
      .habit('b', { from: '2026-12-05' })
      .breakCommitment('junk', '2026-12-01')
      .complete('a', '2026-12-05')
      .complete('b', '2026-12-05')
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character.hp).toBe(89);
  });

  it('on one Day, healing applies before penalties, so it can’t be wasted above 100', () => {
    const records = history()
      .commitment('junk', { from: '2026-12-01' })
      .habit('a', { from: '2026-12-01' })
      .completeEvery('a', '2026-12-01', '2026-12-03')
      .breakCommitment('junk', '2026-12-03')
      .build();
    // At 100 HP on the 3rd: heal to 100 (capped), then lose 15.
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character.hp).toBe(85);
  });
});

describe('Exhausted', () => {
  /** Four terrible Days (2 broken Commitments each) take the Character from 100 to 0 HP by 4 Nov. */
  const terribleStart = () =>
    history()
      .commitment('c1', { from: '2026-11-01' })
      .commitment('c2', { from: '2026-11-01' })
      .breakCommitment('c1', '2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04')
      .breakCommitment('c2', '2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04')
      .editCommitment('c1', '2026-11-05', { archived: true })
      .editCommitment('c2', '2026-11-05', { archived: true });

  it('the Character becomes Exhausted at 0 HP and earns half Coins, but full XP', () => {
    const records = terribleStart().habit('a', { from: '2026-11-07' }).complete('a', '2026-11-07').build();
    const s = evaluate(records, rules, at('2026-11-07'), TZ);
    expect(s.character).toMatchObject({ exhausted: true, hp: 2, hpToRecover: 48, coins: 5, totalXp: 20 });
    expect(s.today.habits[0].coins).toBe(5);
  });

  it('Exhausted halves Coin earnings until HP reaches 50', () => {
    const b = terribleStart();
    for (let i = 1; i <= 26; i++) b.habit(`h${i}`, { from: '2026-11-07' }).complete(`h${i}`, '2026-11-07');
    const s = evaluate(b.build(), rules, at('2026-11-07'), TZ);
    // 25 Completions at 5 Coins bring HP from 0 to 50; the 26th earns the full 10.
    expect(s.character).toMatchObject({ exhausted: false, hp: 52, coins: 135, hpToRecover: 0 });
  });
});


describe('Rest', () => {
  it('missed Targets and broken Commitments during Rest cost no HP, and Completions still earn', () => {
    const records = history()
      .habit('read', { from: '2026-11-30' })
      .habit('steps', { from: '2026-11-30' })
      .commitment('junk', { from: '2026-11-30' })
      .completeEvery('read', '2026-11-30', '2026-12-05')
      .completeEvery('steps', '2026-11-30', '2026-11-30')
      .breakCommitment('junk', '2026-12-01')
      .rest('2026-12-01', '2026-12-05')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.character.hp).toBe(100);
    expect(s.character.totalXp).toBe(7 * 20 + 3 * 5); // 7 Completions, 3 kept Commitment Days (30 Nov, 2 and 3 Dec)
    expect(s.today.rest).toBe(true);
  });

  it('a weekly period that overlaps Rest by a single Day costs no HP', () => {
    const records = history()
      .habit('gym', { from: '2026-11-23', target: weekly(4) })
      .rest('2026-11-29', '2026-11-29')
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character.hp).toBe(100);
  });

  it('shows the active and upcoming Rest periods', () => {
    const records = history()
      .rest('2026-11-01', '2026-11-03')
      .rest('2026-12-04', '2026-12-06')
      .rest('2026-12-20', '2026-12-24')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.rest.active).toMatchObject({ start: '2026-12-04', end: '2026-12-06' });
    expect(s.rest.upcoming.map((r) => r.start)).toEqual(['2026-12-20']);
  });
});

describe('Consistency', () => {
  it('shows no Consistency for a Habit with no finished periods yet', () => {
    const records = history().habit('read', { from: '2026-12-04' }).complete('read', '2026-12-04').build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.habits[0].consistency).toBeNull();
    expect(s.consistency).toBeNull();
  });

  it('is the share of finalised periods in the last 30 Days whose Target was met', () => {
    // Today is 5 Dec; the window is 6 Nov – 5 Dec, and the finalised Days in it run to 3 Dec (28 Days).
    const records = history()
      .habit('read', { from: '2026-10-01' })
      .completeEvery('read', '2026-10-01', '2026-11-30') // 25 met Days inside the window (6–30 Nov)
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.habits[0].consistency).toBeCloseTo(25 / 28);
  });

  it('counts a weekly Habit by weeks, not Days', () => {
    const records = history()
      .habit('gym', { from: '2026-11-02', target: weekly(2) })
      .complete('gym', '2026-11-09', '2026-11-10') // met week of 9 Nov
      .complete('gym', '2026-11-16', '2026-11-17') // met week of 16 Nov
      .build(); // week of 23 Nov missed; week of 2 Nov starts before the window, so it doesn't count
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.habits[0].consistency).toBeCloseTo(2 / 3);
  });

  it('Rest Days are excluded from Consistency', () => {
    const records = history()
      .habit('read', { from: '2026-11-26' })
      .complete('read', '2026-11-26', '2026-11-27')
      .rest('2026-11-28', '2026-12-03')
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).habits[0].consistency).toBe(1);
  });

  it('the garden-wide Consistency pools every Habit’s periods', () => {
    const records = history()
      .habit('a', { from: '2026-12-02' })
      .habit('b', { from: '2026-12-02' })
      .complete('a', '2026-12-02', '2026-12-03')
      .complete('b', '2026-12-02')
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).consistency).toBeCloseTo(3 / 4);
  });
});

describe('Streak', () => {
  it('counts met periods back from the most recent finalised one', () => {
    const records = history().habit('read', { from: '2026-11-28' }).completeEvery('read', '2026-11-28', '2026-12-05').build();
    // Finalised Days run to 3 Dec: 28 Nov – 3 Dec is 6 met Days; today and yesterday don't count yet.
    expect(evaluate(records, rules, at('2026-12-05'), TZ).habits[0].streak).toBe(6);
  });

  it('a single missed week doesn’t reset the Streak', () => {
    const records = history()
      .habit('gym', { from: '2026-11-02', target: weekly(1) })
      .complete('gym', '2026-11-02', '2026-11-09', '2026-11-25')
      .build(); // weeks of 2 Nov ✓, 9 Nov ✓, 16 Nov ✗, 23 Nov ✓
    expect(evaluate(records, rules, at('2026-12-05'), TZ).habits[0].streak).toBe(3);
  });

  it('two missed periods in a row end the Streak', () => {
    const records = history()
      .habit('read', { from: '2026-11-25' })
      .complete('read', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-30', '2026-12-02', '2026-12-03')
      .build(); // 28 and 29 Nov missed in a row; 1 Dec is a single miss
    expect(evaluate(records, rules, at('2026-12-05'), TZ).habits[0].streak).toBe(3);
  });

  it('Streaks pause during Rest rather than break', () => {
    const records = history()
      .habit('read', { from: '2026-11-25' })
      .completeEvery('read', '2026-11-25', '2026-11-27')
      .rest('2026-11-28', '2026-12-01')
      .complete('read', '2026-12-02', '2026-12-03')
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).habits[0].streak).toBe(5);
  });
});

describe('Edits and archiving', () => {
  it('editing a Target leaves past weeks judged by the old Target', () => {
    const records = history()
      .habit('gym', { from: '2026-11-16', target: weekly(2) })
      .complete('gym', '2026-11-16', '2026-11-17', '2026-11-23', '2026-11-24')
      .editHabit('gym', '2026-11-23', { target: weekly(4) })
      .build();
    // Week of 16 Nov met 2/2 under the old Target; week of 23 Nov is 2/4 under the new one.
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.habits[0].consistency).toBeCloseTo(1 / 2);
    expect(s.habits[0].target).toEqual(weekly(4));
    expect(s.character.hp).toBe(95);
  });

  it('editing a Habit’s Difficulty changes what new Completions earn, not old ones', () => {
    const records = history()
      .habit('read', { from: '2026-12-04', difficulty: 'Easy' })
      .complete('read', '2026-12-04', '2026-12-05')
      .editHabit('read', '2026-12-05', { difficulty: 'Hard' })
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character.totalXp).toBe(50);
  });

  it('an archived Habit keeps its XP but stops producing periods and penalties', () => {
    const records = history()
      .habit('read', { from: '2026-11-20' })
      .completeEvery('read', '2026-11-20', '2026-11-25')
      .archiveHabit('read', '2026-11-26')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.character).toMatchObject({ totalXp: 120, hp: 100 });
    expect(s.habits[0]).toMatchObject({ archived: true, streak: 6 });
    expect(s.today.habits).toEqual([]);
  });

  it('archiving a Habit the same Day it was completed keeps that Day’s XP and Coins', () => {
    const records = history()
      .habit('gym', { from: '2026-12-01', difficulty: 'Hard' })
      .completeEvery('gym', '2026-12-01', '2026-12-05')
      .archiveHabit('gym', '2026-12-05')
      .build();
    expect(evaluate(records, rules, at('2026-12-05'), TZ).character).toMatchObject({ totalXp: 200, coins: 100 });
  });

  it('a Commitment’s weekdays can change from today without changing past Days', () => {
    const records = history()
      .commitment('junk', { from: '2026-11-30' }) // every Day
      .editCommitment('junk', '2026-12-03', { weekdays: [6, 7] })
      .breakCommitment('junk', '2026-12-01')
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    // Kept 30 Nov and 2 Dec; broken 1 Dec; 3 Dec is a Thursday and no longer applies.
    expect(s.character.stats.Discipline.xp).toBe(10);
    expect(s.character.hp).toBe(85);
    expect(s.commitments[0]).toMatchObject({ weekdays: [6, 7], archived: false });
  });
});

describe('Rewards', () => {
  it('buying a Reward spends Coins but never XP or Level, and every Purchase is logged', () => {
    const records = history()
      .habit('gym', { from: '2026-12-05', difficulty: 'Hard', stat: 'Strength' })
      .complete('gym', '2026-12-05') // 40 XP, 20 Coins
      .reward('movie', 'Movie night', 8)
      .buy('movie', 8, at('2026-12-05', '18:00'))
      .buy('movie', 8, at('2026-12-05', '19:00'))
      .build();
    const s = evaluate(records, rules, at('2026-12-05', '20:00'), TZ);
    expect(s.character).toMatchObject({ coins: 4, totalXp: 40 });
    expect(s.rewards).toEqual([{ rewardId: 'movie', name: 'Movie night', price: 8, archived: false, timesBought: 2 }]);
    expect(s.purchases.map((p) => [p.rewardName, p.price, p.at])).toEqual([
      ['Movie night', 8, at('2026-12-05', '19:00').toISOString()],
      ['Movie night', 8, at('2026-12-05', '18:00').toISOString()],
    ]);
  });

  it('a Purchase keeps the price paid after the Reward is repriced', () => {
    const records = history()
      .habit('gym', { from: '2026-12-04', difficulty: 'Hard' })
      .complete('gym', '2026-12-04', '2026-12-05') // 40 Coins
      .reward('book', 'New book', 30)
      .buy('book', 30, at('2026-12-05', '09:00'))
      .reward('book', 'New book', 50)
      .build();
    const s = evaluate(records, rules, at('2026-12-05'), TZ);
    expect(s.rewards[0]).toMatchObject({ price: 50, timesBought: 1 });
    expect(s.character.coins).toBe(10);
  });
});

describe('Rules', () => {
  it('retuning the game numbers recalculates the whole history the same way', () => {
    const records = history()
      .habit('read', { from: '2026-11-30', difficulty: 'Medium' })
      .complete('read', '2026-11-30', '2026-12-01')
      .build();
    const retuned = { ...rules, xpPerDifficulty: { ...rules.xpPerDifficulty, Medium: 25 }, missedTargetCost: 10 };
    const s = evaluate(records, retuned, at('2026-12-05'), TZ);
    // 2 Completions at 25 XP; 2 and 3 Dec missed at 10 HP each.
    expect(s.character).toMatchObject({ totalXp: 50, coins: 24, hp: 80 });
  });
});
