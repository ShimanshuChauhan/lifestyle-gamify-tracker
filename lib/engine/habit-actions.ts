// The fixed list of Actions a Habit can have (GLOSSARY.md, ADR 0004). This is the one place to edit
// to add an Action: the Habit form and the room both read this list. A new Action also needs an
// animation and an object in the room, so add one only when a real Habit needs it.

export const HABIT_ACTIONS = [
  { id: 'walk', label: 'Walk' },
  { id: 'treadmill', label: 'Treadmill' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'meditate', label: 'Meditate' },
  { id: 'read', label: 'Read' },
  { id: 'guitar', label: 'Guitar' },
  { id: 'generic', label: 'Generic' },
] as const;

export type HabitAction = (typeof HABIT_ACTIONS)[number]['id'];

/** What a Habit does in the room when it fits no other Action. */
export const DEFAULT_HABIT_ACTION: HabitAction = 'generic';

export const isHabitAction = (value: unknown): value is HabitAction => HABIT_ACTIONS.some((a) => a.id === value);

export const habitActionLabel = (id: HabitAction): string => HABIT_ACTIONS.find((a) => a.id === id)?.label ?? id;
