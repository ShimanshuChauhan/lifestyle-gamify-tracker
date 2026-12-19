'use server';
// The action layer: thin. Each action loads the records, validates with the engine's helpers and
// snapshot, writes raw records, and returns the new snapshot. No game logic lives here.
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { endSession, requireOwner, startSession } from '@/lib/auth';
import {
  DEFAULT_RULES,
  DIFFICULTIES,
  STATS,
  isHabitAction,
  isHabitTime,
  checkRestCap,
  dayOf,
  isLoggable,
  type Day,
  type Difficulty,
  type HabitAction,
  type HabitTime,
  type Snapshot,
  type Stat,
  type Target,
  type Weekday,
} from '@/lib/engine';
import * as repo from '@/lib/repository';
import type { Owner } from '@/lib/repository';
import { currentSnapshot, snapshotFor } from '@/lib/snapshot';

export type ActionResult = { ok: true; snapshot: Snapshot } | { ok: false; error: string };
/** For forms driven by useActionState. */
export type FormState = { ok: boolean; error?: string; at?: number } | null;

async function load() {
  const now = new Date();
  return { now, ...(await currentSnapshot()) };
}

/** After a write: keep the session fresh, refresh pages, and return the new snapshot. */
async function finish(ownerId: string): Promise<ActionResult> {
  await startSession(ownerId);
  revalidatePath('/', 'layout');
  const owner = (await repo.findOwnerById(ownerId))!;
  return { ok: true, snapshot: (await snapshotFor(owner)).snapshot };
}

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

function dayView(snapshot: Snapshot, day: Day) {
  return day === snapshot.today.day ? snapshot.today : day === snapshot.yesterday.day ? snapshot.yesterday : null;
}

// --- Logging ---

export async function toggleCompletion(habitId: string, day: Day): Promise<ActionResult> {
  const { owner, now, snapshot } = await load();
  if (!isLoggable(day, now, owner.timezone)) return fail('Only today and yesterday can be logged.');
  const habit = dayView(snapshot, day)?.habits.find((h) => h.habitId === habitId);
  if (!habit) return fail('That Habit isn’t due on this Day.');
  if (habit.completed) await repo.removeCompletion(owner.id, habitId, day);
  else await repo.addCompletion(owner.id, habitId, day);
  return finish(owner.id);
}

export async function toggleBreak(commitmentId: string, day: Day): Promise<ActionResult> {
  const { owner, now, snapshot } = await load();
  if (!isLoggable(day, now, owner.timezone)) return fail('Only today and yesterday can be logged.');
  const commitment = dayView(snapshot, day)?.commitments.find((c) => c.commitmentId === commitmentId);
  if (!commitment) return fail('That Commitment doesn’t apply on this Day.');
  if (commitment.broken) await repo.removeBreak(owner.id, commitmentId, day);
  else await repo.addBreak(owner.id, commitmentId, day);
  return finish(owner.id);
}

// --- Form helpers ---

const text = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const int = (f: FormData, k: string) => Number.parseInt(text(f, k), 10);
const today = (owner: Owner) => dayOf(new Date(), owner.timezone);

async function formResult(run: () => Promise<ActionResult>): Promise<FormState> {
  const r = await run();
  return r.ok ? { ok: true, at: Date.now() } : { ok: false, error: r.error };
}

// --- Habits ---

type HabitForm = { name: string; target: Target; difficulty: Difficulty; stat: Stat; action: HabitAction; timeOfDay: HabitTime };

function parseHabit(f: FormData): HabitForm | string {
  const name = text(f, 'name');
  const difficulty = text(f, 'difficulty') as Difficulty;
  const stat = text(f, 'stat') as Stat;
  if (!name) return 'Give the Habit a name.';
  if (!DIFFICULTIES.includes(difficulty)) return 'Pick a Difficulty.';
  if (!STATS.includes(stat)) return 'Pick a Stat.';
  const action = text(f, 'action');
  if (!isHabitAction(action)) return 'Pick an Action.';
  const timeOfDay = text(f, 'timeOfDay');
  if (!isHabitTime(timeOfDay)) return 'Pick a Time of Day.';
  if (text(f, 'targetKind') === 'weekly') {
    const times = int(f, 'times');
    if (!(times >= 1 && times <= 7)) return 'A weekly Target is 1 to 7 times.';
    return { name, target: { kind: 'weekly', times }, difficulty, stat, action, timeOfDay };
  }
  return { name, target: { kind: 'daily' }, difficulty, stat, action, timeOfDay };
}

/** Creates a Habit, or edits one from today onward. */
export async function saveHabit(_: FormState, f: FormData): Promise<FormState> {
  return formResult(async () => {
    const { owner, snapshot } = await load();
    const parsed = parseHabit(f);
    if (typeof parsed === 'string') return fail(parsed);
    const habitId = text(f, 'habitId');
    if (habitId) {
      const existing = snapshot.habits.find((h) => h.habitId === habitId);
      if (!existing || existing.archived) return fail('That Habit no longer exists.');
      await repo.putHabitVersion(owner.id, habitId, today(owner), { ...parsed, archived: false });
    } else {
      const id = randomUUID();
      await repo.putHabitVersion(owner.id, id, today(owner), { ...parsed, archived: false });
      await repo.updateOwner(owner.id, { habitOrder: [...snapshot.habits.map((h) => h.habitId), id] });
    }
    return finish(owner.id);
  });
}

export async function setHabitArchived(habitId: string, archived: boolean): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  const h = snapshot.habits.find((x) => x.habitId === habitId);
  if (!h || h.archived === archived) return fail(archived ? 'That Habit is already archived.' : 'That Habit is not archived.');
  const { name, target, difficulty, stat, action, timeOfDay } = h;
  await repo.putHabitVersion(owner.id, habitId, today(owner), { name, target, difficulty, stat, action, timeOfDay, archived });
  return finish(owner.id);
}

export async function moveHabit(habitId: string, direction: -1 | 1): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  const order = snapshot.habits.map((h) => h.habitId);
  const active = snapshot.habits.filter((h) => !h.archived).map((h) => h.habitId);
  const i = active.indexOf(habitId);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= active.length) return fail('Can’t move that Habit further.');
  const a = order.indexOf(active[i]);
  const b = order.indexOf(active[j]);
  [order[a], order[b]] = [order[b], order[a]];
  await repo.updateOwner(owner.id, { habitOrder: order });
  return finish(owner.id);
}

// --- Commitments ---

/** Creates a Commitment, or edits one from today onward. */
export async function saveCommitment(_: FormState, f: FormData): Promise<FormState> {
  return formResult(async () => {
    const { owner, snapshot } = await load();
    const name = text(f, 'name');
    const weekdays = f
      .getAll('weekdays')
      .map((w) => Number(w))
      .filter((w): w is Weekday => Number.isInteger(w) && w >= 1 && w <= 7)
      .sort();
    if (!name) return fail('Give the Commitment a name.');
    if (weekdays.length === 0) return fail('Pick at least one weekday.');
    const commitmentId = text(f, 'commitmentId');
    if (commitmentId) {
      const existing = snapshot.commitments.find((c) => c.commitmentId === commitmentId);
      if (!existing || existing.archived) return fail('That Commitment no longer exists.');
    }
    await repo.putCommitmentVersion(owner.id, commitmentId || randomUUID(), today(owner), { name, weekdays, archived: false });
    return finish(owner.id);
  });
}

export async function setCommitmentArchived(commitmentId: string, archived: boolean): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  const c = snapshot.commitments.find((x) => x.commitmentId === commitmentId);
  if (!c || c.archived === archived) return fail('Nothing to change.');
  await repo.putCommitmentVersion(owner.id, commitmentId, today(owner), { name: c.name, weekdays: c.weekdays, archived });
  return finish(owner.id);
}

// --- Rewards ---

export async function saveReward(_: FormState, f: FormData): Promise<FormState> {
  return formResult(async () => {
    const { owner, snapshot } = await load();
    const name = text(f, 'name');
    const price = int(f, 'price');
    if (!name) return fail('Give the Reward a name.');
    if (!(price >= 1)) return fail('The price is at least 1 Coin.');
    const rewardId = text(f, 'rewardId');
    if (rewardId) {
      const existing = snapshot.rewards.find((r) => r.rewardId === rewardId);
      if (!existing || existing.archived) return fail('That Reward no longer exists.');
    }
    await repo.putRewardVersion(owner.id, rewardId || randomUUID(), { name, price, archived: false });
    return finish(owner.id);
  });
}

export async function setRewardArchived(rewardId: string, archived: boolean): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  const r = snapshot.rewards.find((x) => x.rewardId === rewardId);
  if (!r || r.archived === archived) return fail('Nothing to change.');
  await repo.putRewardVersion(owner.id, rewardId, { name: r.name, price: r.price, archived });
  return finish(owner.id);
}

export async function buyReward(rewardId: string): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  const r = snapshot.rewards.find((x) => x.rewardId === rewardId);
  if (!r || r.archived) return fail('That Reward isn’t in the shop.');
  if (snapshot.character.coins < r.price) return fail(`You need ${r.price - snapshot.character.coins} more Coins.`);
  await repo.addPurchase(owner.id, rewardId, r.price);
  return finish(owner.id);
}

// --- Rest ---

export async function createRest(_: FormState, f: FormData): Promise<FormState> {
  return formResult(async () => {
    const { owner, records, snapshot } = await load();
    const start = text(f, 'start');
    const end = text(f, 'end');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return fail('Pick a start and end date.');
    if (end < start) return fail('The end can’t be before the start.');
    if (start < snapshot.yesterday.day) return fail('Rest can start yesterday at the earliest.');
    const overlaps = records.rest.some((r) => r.start <= end && start <= r.end);
    if (overlaps) return fail('That overlaps a Rest period you already have.');
    const cap = checkRestCap(records.rest, { start, end }, DEFAULT_RULES.restCapPerMonth);
    if (!cap.ok) return fail(`That makes ${cap.days} Rest Days in ${cap.month}; the cap is ${DEFAULT_RULES.restCapPerMonth}.`);
    await repo.addRest(owner.id, start, end);
    return finish(owner.id);
  });
}

/** Ends the active Rest period so that today counts normally again. */
export async function endRest(id: string): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  const active = snapshot.rest.active;
  if (!active || active.id !== id) return fail('That Rest period isn’t active.');
  const yesterday = snapshot.yesterday.day;
  if (active.start > yesterday) await repo.deleteRest(owner.id, id);
  else await repo.setRestEnd(owner.id, id, yesterday);
  return finish(owner.id);
}

export async function cancelRest(id: string): Promise<ActionResult> {
  const { owner, snapshot } = await load();
  if (!snapshot.rest.upcoming.some((r) => r.id === id)) return fail('Only a Rest period that hasn’t started can be cancelled.');
  await repo.deleteRest(owner.id, id);
  return finish(owner.id);
}

// --- Settings ---

function isTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function saveSettings(_: FormState, f: FormData): Promise<FormState> {
  return formResult(async () => {
    const owner = await requireOwner();
    const timezone = text(f, 'timezone');
    const reminderTime = text(f, 'reminderTime');
    if (!isTimezone(timezone)) return fail('That isn’t a timezone I know.');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(reminderTime)) return fail('Pick a reminder time.');
    await repo.updateOwner(owner.id, { timezone, reminderTime, reminderEnabled: f.get('reminderEnabled') === 'on' });
    return finish(owner.id);
  });
}

export async function savePushSubscription(sub: { endpoint: string; keys: { p256dh: string; auth: string } }): Promise<{ ok: boolean }> {
  const owner = await requireOwner();
  if (!sub?.endpoint?.startsWith('https://') || !sub.keys?.p256dh || !sub.keys?.auth) return { ok: false };
  await repo.savePushSubscription(owner.id, { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth });
  return { ok: true };
}

export async function signOut() {
  await endSession();
  redirect('/login');
}

