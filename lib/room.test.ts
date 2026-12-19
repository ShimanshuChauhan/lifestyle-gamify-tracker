import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES as rules, evaluate } from '@/lib/engine';
import { TZ, at, history, weekly } from '@/lib/engine/testing';
import { type TimePick, boardNotes, habitLabel, keptTimePick, openDailyHabits, pickTime, planRoom, roomAt } from './room';

const NOW = at('2026-12-05');
const names = (hs: { name: string }[]) => hs.map((h) => h.name);

describe('The room plan', () => {
  it('gives each Action’s object to its Habit, and leaves objects without a Habit empty', () => {
    const records = history()
      .habit('read', { from: '2026-12-01', name: 'Read 20 min', action: 'read' })
      .habit('sleep', { from: '2026-12-01', name: 'Asleep by 11:30pm', action: 'sleep' })
      .build();
    const plan = planRoom(evaluate(records, rules, NOW, TZ).today);
    expect(plan.objects.read?.name).toBe('Read 20 min');
    expect(plan.objects.sleep?.name).toBe('Asleep by 11:30pm');
    expect(plan.objects.treadmill).toBeUndefined();
    expect(plan.notes).toEqual([]);
  });

  it('gives a shared Action’s object to the first Habit in Habit order, and the rest become notes', () => {
    const records = history()
      .habit('novel', { from: '2026-12-01', name: 'Novel', action: 'read' })
      .habit('call', { from: '2026-12-01', name: 'Call home', action: 'generic' })
      .habit('paper', { from: '2026-12-01', name: 'Paper', action: 'read' })
      .build();
    const plan = planRoom(evaluate({ ...records, habitOrder: ['paper', 'call', 'novel'] }, rules, NOW, TZ).today);
    expect(plan.objects.read?.name).toBe('Paper');
    expect(names(plan.notes)).toEqual(['Call home', 'Novel']);
    expect(plan.notes[1].action).toBe('read');
  });

  it('shows up to three notes, and past that two notes and a "+N" note for the rest', () => {
    const notes = Array.from({ length: 10 }, (_, i) => ({ name: `Note ${i + 1}` }) as never);
    expect(boardNotes(notes.slice(0, 3))).toEqual({ shown: notes.slice(0, 3), more: [] });
    const { shown, more } = boardNotes(notes);
    expect(names(shown)).toEqual(['Note 1', 'Note 2']);
    expect(more).toHaveLength(8);
    expect(boardNotes([])).toEqual({ shown: [], more: [] });
  });

  it('counts only undone daily Habits as left over from a Day', () => {
    const records = history()
      .habit('read', { from: '2026-12-01' })
      .habit('steps', { from: '2026-12-01' })
      .habit('gym', { from: '2026-12-01', target: weekly(3) })
      .complete('read', '2026-12-04')
      .build();
    expect(openDailyHabits(evaluate(records, rules, NOW, TZ).yesterday)).toBe(1);
  });

  it('labels a weekly Habit with its count for the week, and a done Habit with a tick', () => {
    const records = history().habit('gym', { from: '2026-12-01', name: 'Guitar', target: weekly(4) }).complete('gym', '2026-12-01', '2026-12-05').build();
    expect(habitLabel(evaluate(records, rules, NOW, TZ).today.habits[0])).toBe('✓ Guitar 2/4');
  });
});

describe('The room at a time', () => {
  const records = history().habit('read', { from: '2026-12-01', name: 'Read', action: 'read' }).build();
  /** Today's room at a local Kolkata wall-clock time on 5 Dec, before 4am counting as the night of 4 Dec. */
  const roomAtClock = (time: string, override: TimePick | null = null) => {
    const now = at(time < '04:00' ? '2026-12-06' : '2026-12-05', time);
    return roomAt(evaluate(records, rules, now, TZ).today, now, TZ, override);
  };

  it.each([
    ['03:59', 'night'],
    ['04:00', 'morning'],
    ['10:59', 'morning'],
    ['11:00', 'day'],
    ['17:59', 'day'],
    ['18:00', 'night'],
    ['23:30', 'night'],
  ])('at %s it is %s', (time, timeOfDay) => {
    expect(roomAtClock(time).timeOfDay).toBe(timeOfDay);
  });

  it('reads the clock in the owner’s timezone', () => {
    const now = at('2026-12-05', '12:00'); // 06:30 in London, 01:30 in New York
    const view = evaluate(records, rules, now, TZ).today;
    expect(roomAt(view, now, TZ, null).timeOfDay).toBe('day');
    expect(roomAt(view, now, 'Europe/London', null).timeOfDay).toBe('morning');
    expect(roomAt(view, now, 'America/New_York', null).timeOfDay).toBe('night');
  });

  it.each([
    ['11:00', 'morning', 0],
    ['11:15', 'morning', 0.5],
    ['11:30', 'morning', 1],
    ['14:00', 'morning', 1],
    ['18:06', 'day', 0.2],
    ['04:15', 'night', 0.5],
    ['03:59', 'day', 1],
  ])('at %s it blends in from %s by %s over the half hour after a change', (time, from, blend) => {
    const room = roomAtClock(time);
    expect(room.from).toBe(from);
    expect(room.blend).toBeCloseTo(blend);
  });

  it('makes a Habit Due now when its Time of Day is the one the room shows, and dims it otherwise', () => {
    const records = history()
      .habit('run', { from: '2026-12-01', name: 'Run', action: 'walk', timeOfDay: 'morning' })
      .habit('read', { from: '2026-12-01', name: 'Read', action: 'read', timeOfDay: 'night' })
      .build();
    const roomAtTime = (time: string) => {
      const now = at('2026-12-05', time);
      return roomAt(evaluate(records, rules, now, TZ).today, now, TZ, null);
    };
    expect(roomAtTime('08:00').objects).toMatchObject({ walk: { dueNow: true }, read: { dueNow: false } });
    expect(roomAtTime('21:00').objects).toMatchObject({ walk: { dueNow: false }, read: { dueNow: true } });
    expect(roomAtTime('14:00').objects).toMatchObject({ walk: { dueNow: false }, read: { dueNow: false } });
  });

  it('makes Habits Due now by the time pick when one is in force', () => {
    const records = history().habit('read', { from: '2026-12-01', name: 'Read', action: 'read', timeOfDay: 'night' }).build();
    const now = at('2026-12-05', '08:00');
    const room = roomAt(evaluate(records, rules, now, TZ).today, now, TZ, pickTime('night', now, TZ));
    expect(room.objects.read?.dueNow).toBe(true);
  });

  it('gives board notes the same Due now rule as objects', () => {
    const records = history()
      .habit('call', { from: '2026-12-01', name: 'Call home', timeOfDay: 'night' })
      .habit('plan', { from: '2026-12-01', name: 'Plan the day', timeOfDay: 'morning' })
      .habit('water', { from: '2026-12-01', name: 'Water plants' })
      .build();
    const now = at('2026-12-05', '08:00');
    expect(roomAt(evaluate(records, rules, now, TZ).today, now, TZ, null).notes).toMatchObject([
      { name: 'Call home', dueNow: false },
      { name: 'Plan the day', dueNow: true },
      { name: 'Water plants', dueNow: true },
    ]);
  });

  it('applies a change of Time of Day only from its effective date', () => {
    const records = history()
      .habit('read', { from: '2026-12-01', name: 'Read', action: 'read', timeOfDay: 'night' })
      .editHabit('read', '2026-12-05', { timeOfDay: 'morning' })
      .build();
    const now = at('2026-12-05', '08:00');
    const view = evaluate(records, rules, now, TZ);
    expect(view.yesterday.habits[0].timeOfDay).toBe('night');
    expect(view.today.habits[0].timeOfDay).toBe('morning');
    expect(roomAt(view.today, now, TZ, null).objects.read?.dueNow).toBe(true);
  });

  it('keeps the tick on a done Habit that is not Due now', () => {
    const records = history().habit('read', { from: '2026-12-01', name: 'Read', action: 'read', timeOfDay: 'night' }).complete('read', '2026-12-05').build();
    const now = at('2026-12-05', '08:00');
    const read = roomAt(evaluate(records, rules, now, TZ).today, now, TZ, null).objects.read!;
    expect(read.dueNow).toBe(false);
    expect(habitLabel(read)).toBe('✓ Read');
  });

  it('places objects and board notes as the plan does, an Anytime Habit always Due now', () => {
    const records = history()
      .habit('novel', { from: '2026-12-01', name: 'Novel', action: 'read' })
      .habit('call', { from: '2026-12-01', name: 'Call home', action: 'generic' })
      .build();
    const now = at('2026-12-05', '21:00');
    const room = roomAt(evaluate(records, rules, now, TZ).today, now, TZ, null);
    expect(room.objects.read).toMatchObject({ name: 'Novel', dueNow: true });
    expect(room.objects.sleep).toBeUndefined();
    expect(room.notes).toMatchObject([{ name: 'Call home', dueNow: true }]);
  });

  it('shows yesterday at Night, with nothing dimmed', () => {
    const records = history()
      .habit('read', { from: '2026-12-01', name: 'Read', action: 'read', timeOfDay: 'morning' })
      .habit('plan', { from: '2026-12-01', name: 'Plan', timeOfDay: 'day' })
      .build();
    const now = at('2026-12-05', '11:10');
    const room = roomAt(evaluate(records, rules, now, TZ).yesterday, now, TZ, null);
    expect(room).toMatchObject({ timeOfDay: 'night', blend: 1, objects: { read: { dueNow: true } }, notes: [{ dueNow: true }] });
  });

  it('shows a manual time pick instead of the clock, at once and with no crossfade', () => {
    const night = pickTime('night', at('2026-12-05', '09:00'), TZ);
    expect(roomAtClock('11:10', night)).toMatchObject({ timeOfDay: 'night', blend: 1, overridden: true });
    expect(roomAtClock('11:10')).toMatchObject({ timeOfDay: 'day', overridden: false });
  });

  it('keeps a time pick through the night, and lets it lapse when the Day rolls over at 4am', () => {
    const night = pickTime('night', at('2026-12-05', '09:00'), TZ);
    expect(roomAtClock('03:59', night)).toMatchObject({ timeOfDay: 'night', overridden: true });
    const next = at('2026-12-06', '04:00');
    expect(roomAt(evaluate(records, rules, next, TZ).today, next, TZ, night)).toMatchObject({ timeOfDay: 'morning', blend: 0, overridden: false });
    const day = pickTime('day', at('2026-12-06', '02:00'), TZ); // picked after midnight, still the Day of 5 Dec
    expect(roomAtClock('03:00', day)).toMatchObject({ timeOfDay: 'day', overridden: true });
  });

  it('follows the clock again once Auto is picked', () => {
    expect(pickTime('auto', at('2026-12-05', '09:00'), TZ)).toBeNull();
    expect(roomAtClock('09:00', pickTime('auto', at('2026-12-05', '09:00'), TZ))).toMatchObject({ timeOfDay: 'morning', overridden: false });
  });

  it('shows yesterday at Night even with a time pick in force', () => {
    const now = at('2026-12-05', '12:00');
    const room = roomAt(evaluate(records, rules, now, TZ).yesterday, now, TZ, pickTime('morning', now, TZ));
    expect(room).toMatchObject({ timeOfDay: 'night', overridden: true, objects: { read: { dueNow: true } } });
  });
});

describe('A time pick kept on this device', () => {
  const morning = at('2026-12-05', '09:00');

  it('reads back a pick saved today', () => {
    const saved = JSON.stringify(pickTime('night', morning, TZ));
    expect(keptTimePick(saved, at('2026-12-05', '23:00'), TZ)).toEqual({ timeOfDay: 'night', day: '2026-12-05' });
    expect(keptTimePick(saved, at('2026-12-06', '03:59'), TZ)).toEqual({ timeOfDay: 'night', day: '2026-12-05' });
  });

  it('is gone once the Day rolls over at 4am', () => {
    const saved = JSON.stringify(pickTime('night', morning, TZ));
    expect(keptTimePick(saved, at('2026-12-06', '04:00'), TZ)).toBeNull();
  });

  it('is nothing when none was saved, or what was saved is not a pick', () => {
    expect(keptTimePick(null, morning, TZ)).toBeNull();
    expect(keptTimePick('not json', morning, TZ)).toBeNull();
    expect(keptTimePick(JSON.stringify({ timeOfDay: 'noon', day: '2026-12-05' }), morning, TZ)).toBeNull();
    expect(keptTimePick(JSON.stringify({ timeOfDay: 'anytime', day: '2026-12-05' }), morning, TZ)).toBeNull();
  });
});
