import 'server-only';
import { and, asc, eq, max } from 'drizzle-orm';
import { getDb } from '@/lib/db/client';
import * as t from '@/lib/db/schema';
import type {
  CommitmentVersion,
  Day,
  Difficulty,
  HabitAction,
  HabitTime,
  HabitVersion,
  Records,
  Stat,
  Target,
  Weekday,
} from '@/lib/engine';

export type Owner = typeof t.owners.$inferSelect;

/** Loads one owner's full raw record set, ready for `evaluate`. */
export async function loadRecords(owner: Owner): Promise<Records> {
  const db = getDb();
  const id = owner.id;
  const [habits, commitments, completions, breaks, rest, rewards, purchases] = await Promise.all([
    db.select().from(t.habitVersions).where(eq(t.habitVersions.ownerId, id)).orderBy(asc(t.habitVersions.effectiveFrom)),
    db.select().from(t.commitmentVersions).where(eq(t.commitmentVersions.ownerId, id)).orderBy(asc(t.commitmentVersions.effectiveFrom)),
    db.select().from(t.completions).where(eq(t.completions.ownerId, id)),
    db.select().from(t.commitmentBreaks).where(eq(t.commitmentBreaks.ownerId, id)),
    db.select().from(t.restPeriods).where(eq(t.restPeriods.ownerId, id)),
    db.select().from(t.rewardVersions).where(eq(t.rewardVersions.ownerId, id)),
    db.select().from(t.purchases).where(eq(t.purchases.ownerId, id)),
  ]);
  return {
    habits: habits.map(
      (h): HabitVersion => ({
        habitId: h.habitId,
        effectiveFrom: h.effectiveFrom,
        name: h.name,
        target: h.targetKind === 'weekly' ? { kind: 'weekly', times: h.targetTimes ?? 1 } : { kind: 'daily' },
        difficulty: h.difficulty,
        stat: h.stat,
        action: h.action,
        timeOfDay: h.timeOfDay,
        archived: h.archived,
      }),
    ),
    commitments: commitments.map(
      (c): CommitmentVersion => ({
        commitmentId: c.commitmentId,
        effectiveFrom: c.effectiveFrom,
        name: c.name,
        weekdays: c.weekdays,
        archived: c.archived,
      }),
    ),
    completions: completions.map((c) => ({ habitId: c.habitId, day: c.day })),
    breaks: breaks.map((b) => ({ commitmentId: b.commitmentId, day: b.day })),
    rest: rest.map((r) => ({ id: r.id, start: r.start, end: r.end })),
    rewards: rewards.map((r) => ({ rewardId: r.rewardId, version: r.version, name: r.name, price: r.price, archived: r.archived })),
    purchases: purchases.map((p) => ({ id: p.id, rewardId: p.rewardId, price: p.price, at: p.at.toISOString() })),
    habitOrder: owner.habitOrder,
  };
}

export async function findOwnerById(id: string): Promise<Owner | undefined> {
  const [owner] = await getDb().select().from(t.owners).where(eq(t.owners.id, id));
  return owner;
}

export async function findOwnerByEmail(email: string): Promise<Owner | undefined> {
  const [owner] = await getDb().select().from(t.owners).where(eq(t.owners.email, email));
  return owner;
}

export async function updateOwner(
  id: string,
  changes: Partial<Pick<Owner, 'timezone' | 'reminderEnabled' | 'reminderTime' | 'reminderLastSentDay' | 'habitOrder'>>,
) {
  await getDb().update(t.owners).set(changes).where(eq(t.owners.id, id));
}

// --- Habits and Commitments: every edit is a new version effective from a Day ---

export interface HabitFields {
  name: string;
  target: Target;
  difficulty: Difficulty;
  stat: Stat;
  action: HabitAction;
  timeOfDay: HabitTime;
  archived: boolean;
}

/** Writes the Habit's version for a Day, replacing one already made that Day. */
export async function putHabitVersion(ownerId: string, habitId: string, effectiveFrom: Day, f: HabitFields) {
  const row = {
    ownerId,
    habitId,
    effectiveFrom,
    name: f.name,
    targetKind: f.target.kind,
    targetTimes: f.target.kind === 'weekly' ? f.target.times : null,
    difficulty: f.difficulty,
    stat: f.stat,
    action: f.action,
    timeOfDay: f.timeOfDay,
    archived: f.archived,
  };
  await getDb()
    .insert(t.habitVersions)
    .values(row)
    .onConflictDoUpdate({ target: [t.habitVersions.habitId, t.habitVersions.effectiveFrom], set: row });
}

export interface CommitmentFields {
  name: string;
  weekdays: Weekday[];
  archived: boolean;
}

export async function putCommitmentVersion(ownerId: string, commitmentId: string, effectiveFrom: Day, f: CommitmentFields) {
  const row = { ownerId, commitmentId, effectiveFrom, ...f };
  await getDb()
    .insert(t.commitmentVersions)
    .values(row)
    .onConflictDoUpdate({ target: [t.commitmentVersions.commitmentId, t.commitmentVersions.effectiveFrom], set: row });
}

// --- Logging ---

export async function addCompletion(ownerId: string, habitId: string, day: Day) {
  await getDb().insert(t.completions).values({ ownerId, habitId, day }).onConflictDoNothing();
}

export async function removeCompletion(ownerId: string, habitId: string, day: Day) {
  await getDb()
    .delete(t.completions)
    .where(and(eq(t.completions.ownerId, ownerId), eq(t.completions.habitId, habitId), eq(t.completions.day, day)));
}

export async function addBreak(ownerId: string, commitmentId: string, day: Day) {
  await getDb().insert(t.commitmentBreaks).values({ ownerId, commitmentId, day }).onConflictDoNothing();
}

export async function removeBreak(ownerId: string, commitmentId: string, day: Day) {
  await getDb()
    .delete(t.commitmentBreaks)
    .where(
      and(eq(t.commitmentBreaks.ownerId, ownerId), eq(t.commitmentBreaks.commitmentId, commitmentId), eq(t.commitmentBreaks.day, day)),
    );
}

// --- Rest ---

export async function addRest(ownerId: string, start: Day, end: Day) {
  await getDb().insert(t.restPeriods).values({ ownerId, start, end });
}

export async function setRestEnd(ownerId: string, id: string, end: Day) {
  await getDb().update(t.restPeriods).set({ end }).where(and(eq(t.restPeriods.ownerId, ownerId), eq(t.restPeriods.id, id)));
}

export async function deleteRest(ownerId: string, id: string) {
  await getDb().delete(t.restPeriods).where(and(eq(t.restPeriods.ownerId, ownerId), eq(t.restPeriods.id, id)));
}

// --- Rewards ---

export async function putRewardVersion(ownerId: string, rewardId: string, f: { name: string; price: number; archived: boolean }) {
  const db = getDb();
  await db.transaction(async (tx) => {
    const [{ latest }] = await tx
      .select({ latest: max(t.rewardVersions.version) })
      .from(t.rewardVersions)
      .where(eq(t.rewardVersions.rewardId, rewardId));
    await tx.insert(t.rewardVersions).values({ ownerId, rewardId, version: (latest ?? 0) + 1, ...f });
  });
}

export async function addPurchase(ownerId: string, rewardId: string, price: number) {
  await getDb().insert(t.purchases).values({ ownerId, rewardId, price });
}

// --- Push ---

export async function savePushSubscription(ownerId: string, s: { endpoint: string; p256dh: string; auth: string }) {
  await getDb()
    .insert(t.pushSubscriptions)
    .values({ ownerId, ...s })
    .onConflictDoUpdate({ target: t.pushSubscriptions.endpoint, set: { ownerId, p256dh: s.p256dh, auth: s.auth } });
}

export async function listPushSubscriptions(ownerId: string) {
  return getDb().select().from(t.pushSubscriptions).where(eq(t.pushSubscriptions.ownerId, ownerId));
}

export async function deletePushSubscription(endpoint: string) {
  await getDb().delete(t.pushSubscriptions).where(eq(t.pushSubscriptions.endpoint, endpoint));
}

export async function listOwners(): Promise<Owner[]> {
  return getDb().select().from(t.owners);
}
