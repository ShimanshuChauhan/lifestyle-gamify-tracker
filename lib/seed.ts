import 'server-only';
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { getDb } from '@/lib/db/client';
import * as t from '@/lib/db/schema';
import { dayOf, type Difficulty, type HabitAction, type Stat, type Weekday } from '@/lib/engine';
import { findOwnerByEmail, type Owner } from '@/lib/repository';

/** The starting list from the spec, so the first Day needs no setup. */
const STARTING_HABITS: { name: string; times?: number; difficulty: Difficulty; stat: Stat; action: HabitAction }[] = [
  { name: 'Treadmill', times: 4, difficulty: 'Hard', stat: 'Strength', action: 'treadmill' },
  { name: '10k steps', difficulty: 'Medium', stat: 'Vitality', action: 'walk' },
  { name: 'Read 20 min', difficulty: 'Medium', stat: 'Mind', action: 'read' },
  { name: 'Asleep by 11:30pm', difficulty: 'Medium', stat: 'Vitality', action: 'sleep' },
  { name: 'Meditate 10 min', difficulty: 'Easy', stat: 'Mind', action: 'meditate' },
  { name: 'Guitar', times: 4, difficulty: 'Medium', stat: 'Mind', action: 'guitar' },
];
const STARTING_COMMITMENTS: { name: string; weekdays: Weekday[] }[] = [{ name: 'No junk food', weekdays: [1, 2, 3, 4, 5] }];

/**
 * Finds the owner for this email, creating and seeding them on first sign-in. Creating the
 * owner row and seeding happen in one transaction, and only the call that creates the row seeds,
 * so seeding runs exactly once. The Character's starting state needs no rows: no records means
 * Level 1, 100 HP and 0 Coins.
 */
export async function signInOwner(email: string, timezone: string): Promise<Owner> {
  const existing = await findOwnerByEmail(email);
  if (existing) return existing;

  return getDb().transaction(async (tx) => {
    const [created] = await tx.insert(t.owners).values({ email, timezone }).onConflictDoNothing().returning();
    if (!created) return (await findOwnerByEmail(email))!;

    const today = dayOf(new Date(), timezone);
    const habits = STARTING_HABITS.map((h) => ({
      ownerId: created.id,
      habitId: randomUUID(),
      effectiveFrom: today,
      name: h.name,
      targetKind: h.times ? ('weekly' as const) : ('daily' as const),
      targetTimes: h.times ?? null,
      difficulty: h.difficulty,
      stat: h.stat,
      action: h.action,
    }));
    await tx.insert(t.habitVersions).values(habits);
    await tx.insert(t.commitmentVersions).values(
      STARTING_COMMITMENTS.map((c) => ({ ownerId: created.id, commitmentId: randomUUID(), effectiveFrom: today, ...c })),
    );
    const habitOrder = habits.map((h) => h.habitId);
    await tx.update(t.owners).set({ habitOrder }).where(eq(t.owners.id, created.id));
    return { ...created, habitOrder };
  });
}
