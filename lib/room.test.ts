import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES as rules, evaluate } from '@/lib/engine';
import { TZ, at, history, weekly } from '@/lib/engine/testing';
import { boardNotes, habitLabel, openDailyHabits, planRoom } from './room';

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
