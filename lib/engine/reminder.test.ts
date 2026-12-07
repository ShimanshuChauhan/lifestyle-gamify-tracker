import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate';
import { reminderFor } from './reminder';
import { DEFAULT_RULES as rules } from './rules';
import { TZ, at, history, weekly } from './testing';

const settings = { enabled: true, time: '21:00', lastSentDay: null };

const garden = () =>
  history()
    .habit('read', { from: '2026-12-01', name: 'Read 20 min' })
    .habit('steps', { from: '2026-12-01', name: '8k steps' })
    .commitment('junk', { from: '2026-12-01', name: 'No junk food' });

describe('Evening reminder', () => {
  it('lists the Habits not yet done today and asks about Commitments', () => {
    const records = garden().complete('steps', '2026-12-05').build();
    const now = at('2026-12-05', '21:10');
    const r = reminderFor(evaluate(records, rules, now, TZ), settings, now, TZ);
    expect(r).toEqual({
      day: '2026-12-05',
      title: '1 Habit left today',
      body: 'Read 20 min. Any Commitments broken today?',
    });
  });

  it('waits until the reminder time', () => {
    const now = at('2026-12-05', '20:50');
    expect(reminderFor(evaluate(garden().build(), rules, now, TZ), settings, now, TZ)).toBeNull();
  });

  it('a reminder time is still past after midnight, until the Day rolls over at 4:00am', () => {
    const now = at('2026-12-06', '00:30'); // still the 5 Dec Day
    const r = reminderFor(evaluate(garden().build(), rules, now, TZ), settings, now, TZ);
    expect(r?.day).toBe('2026-12-05');
  });

  it('sends at most one reminder per Day', () => {
    const now = at('2026-12-05', '22:00');
    const sent = { ...settings, lastSentDay: '2026-12-05' };
    expect(reminderFor(evaluate(garden().build(), rules, now, TZ), sent, now, TZ)).toBeNull();
  });

  it('sends nothing when the reminder is off', () => {
    const now = at('2026-12-05', '22:00');
    expect(reminderFor(evaluate(garden().build(), rules, now, TZ), { ...settings, enabled: false }, now, TZ)).toBeNull();
  });

  it('sends nothing when every Habit is done and a broken Commitment is already logged', () => {
    const records = garden().complete('read', '2026-12-05').complete('steps', '2026-12-05').breakCommitment('junk', '2026-12-05').build();
    const now = at('2026-12-05', '22:00');
    expect(reminderFor(evaluate(records, rules, now, TZ), settings, now, TZ)).toBeNull();
  });

  it('with every Habit done, still asks about Commitments when no break is recorded', () => {
    const records = garden().complete('read', '2026-12-05').complete('steps', '2026-12-05').build();
    const now = at('2026-12-05', '22:00');
    expect(reminderFor(evaluate(records, rules, now, TZ), settings, now, TZ)).toEqual({
      day: '2026-12-05',
      title: 'All Habits done today',
      body: 'Any Commitments broken today?',
    });
  });

  it('leaves out a weekly Habit whose Target is already met this week', () => {
    const records = history()
      .habit('read', { from: '2026-12-01', name: 'Read 20 min' })
      .habit('gym', { from: '2026-12-01', name: 'Gym', target: weekly(2) })
      .complete('gym', '2026-12-01', '2026-12-02')
      .build();
    const now = at('2026-12-05', '22:00');
    expect(reminderFor(evaluate(records, rules, now, TZ), settings, now, TZ)?.body).toBe('Read 20 min.');
  });

  it('sends nothing when every Habit is done and no Commitment applies today', () => {
    const records = history().habit('read', { from: '2026-12-01' }).complete('read', '2026-12-05').build();
    const now = at('2026-12-05', '22:00');
    expect(reminderFor(evaluate(records, rules, now, TZ), settings, now, TZ)).toBeNull();
  });
});
