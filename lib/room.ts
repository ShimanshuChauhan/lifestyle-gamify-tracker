// Where each Habit goes in the room home screen (docs/adr/0004-room-home-screen.md). Pure, so the rules for real
// Habit lists (missing Actions, several Habits with one Action, generic Habits) are tested without drawing anything.

import type { DayView, DueHabit, HabitAction } from '@/lib/engine';

/** The Actions that have their own object in the room. Generic Habits are notes on the wall board. */
export type ObjectAction = Exclude<HabitAction, 'generic'>;
export const OBJECT_ACTIONS: readonly ObjectAction[] = ['sleep', 'read', 'guitar', 'walk', 'treadmill', 'meditate'];

export interface RoomPlan {
  /** The Habit each object stands for: the first Habit with that Action, in the owner's Habit order. */
  objects: Partial<Record<ObjectAction, DueHabit>>;
  /** Notes on the wall board, in Habit order: generic Habits, and Habits whose Action's object is already taken. */
  notes: DueHabit[];
}

export function planRoom(view: DayView): RoomPlan {
  const objects: RoomPlan['objects'] = {};
  const notes: DueHabit[] = [];
  for (const h of view.habits) {
    if (h.action !== 'generic' && !objects[h.action]) objects[h.action] = h;
    else notes.push(h);
  }
  return { objects, notes };
}

/** Notes the board shows before it needs a "+N" note; the "+N" note then takes the last place. */
export const BOARD_PLACES = 3;

/** The notes drawn on the board, and how many go behind a "+N" note. */
export function boardNotes(notes: DueHabit[]): { shown: DueHabit[]; more: DueHabit[] } {
  if (notes.length <= BOARD_PLACES) return { shown: notes, more: [] };
  return { shown: notes.slice(0, BOARD_PLACES - 1), more: notes.slice(BOARD_PLACES - 1) };
}

/** Daily Habits still undone on a Day: the wall calendar shows while yesterday has any. */
export const openDailyHabits = (view: DayView) => view.habits.filter((h) => h.target.kind === 'daily' && !h.completed).length;

/** The name label on an object or note: a tick once done, and the week's count for a weekly Habit. */
export const habitLabel = (h: DueHabit) => `${h.completed ? '✓ ' : ''}${h.name}${h.week ? ` ${h.week.done}/${h.week.times}` : ''}`;
