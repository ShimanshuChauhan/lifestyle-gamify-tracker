import { describe, expect, it } from 'vitest';
import { DEFAULT_HABIT_ACTION, HABIT_ACTIONS, habitActionLabel, isHabitAction } from './habit-actions';

describe('Habit Actions', () => {
  it('is the fixed list from the glossary, each with a label', () => {
    expect(HABIT_ACTIONS.map((a) => a.id)).toEqual(['walk', 'treadmill', 'sleep', 'meditate', 'read', 'guitar', 'generic']);
    expect(HABIT_ACTIONS.every((a) => a.label.length > 0)).toBe(true);
    expect(new Set(HABIT_ACTIONS.map((a) => a.id)).size).toBe(HABIT_ACTIONS.length);
  });

  it('defaults to generic', () => {
    expect(DEFAULT_HABIT_ACTION).toBe('generic');
    expect(isHabitAction(DEFAULT_HABIT_ACTION)).toBe(true);
  });

  it('recognises only listed ids', () => {
    expect(isHabitAction('guitar')).toBe(true);
    expect(isHabitAction('piano')).toBe(false);
    expect(isHabitAction(undefined)).toBe(false);
  });

  it('finds a label by id', () => {
    expect(habitActionLabel('treadmill')).toBe('Treadmill');
  });
});
