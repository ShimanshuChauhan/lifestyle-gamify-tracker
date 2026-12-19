// Raw records only (ADR 0002): nothing derived — HP, XP, Coins, Level — is ever stored.
import { boolean, date, integer, jsonb, pgTable, primaryKey, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import type { Difficulty, HabitAction, HabitTime, Stat, Weekday } from '@/lib/engine';

const day = (name: string) => date(name, { mode: 'string' });

export const owners = pgTable('owners', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  timezone: text('timezone').notNull(),
  reminderEnabled: boolean('reminder_enabled').notNull().default(true),
  reminderTime: text('reminder_time').notNull().default('21:00'),
  reminderLastSentDay: day('reminder_last_sent_day'),
  habitOrder: jsonb('habit_order').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const habitVersions = pgTable(
  'habit_versions',
  {
    ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
    habitId: uuid('habit_id').notNull(),
    effectiveFrom: day('effective_from').notNull(),
    name: text('name').notNull(),
    targetKind: text('target_kind').$type<'daily' | 'weekly'>().notNull(),
    targetTimes: integer('target_times'),
    difficulty: text('difficulty').$type<Difficulty>().notNull(),
    stat: text('stat').$type<Stat>().notNull(),
    action: text('action').$type<HabitAction>().notNull().default('generic'),
    timeOfDay: text('time_of_day').$type<HabitTime>().notNull().default('anytime'),
    archived: boolean('archived').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.habitId, t.effectiveFrom] })],
);

export const commitmentVersions = pgTable(
  'commitment_versions',
  {
    ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
    commitmentId: uuid('commitment_id').notNull(),
    effectiveFrom: day('effective_from').notNull(),
    name: text('name').notNull(),
    weekdays: jsonb('weekdays').$type<Weekday[]>().notNull(),
    archived: boolean('archived').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.commitmentId, t.effectiveFrom] })],
);

export const completions = pgTable(
  'completions',
  {
    ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
    habitId: uuid('habit_id').notNull(),
    day: day('day').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.habitId, t.day] })],
);

export const commitmentBreaks = pgTable(
  'commitment_breaks',
  {
    ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
    commitmentId: uuid('commitment_id').notNull(),
    day: day('day').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.commitmentId, t.day] })],
);

export const restPeriods = pgTable('rest_periods', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
  start: day('start').notNull(),
  end: day('end').notNull(),
});

export const rewardVersions = pgTable(
  'reward_versions',
  {
    ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
    rewardId: uuid('reward_id').notNull(),
    version: integer('version').notNull(),
    name: text('name').notNull(),
    price: integer('price').notNull(),
    archived: boolean('archived').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.rewardId, t.version] })],
);

export const purchases = pgTable('purchases', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
  rewardId: uuid('reward_id').notNull(),
  price: integer('price').notNull(),
  at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
});

export const pushSubscriptions = pgTable(
  'push_subscriptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerId: uuid('owner_id').notNull().references(() => owners.id, { onDelete: 'cascade' }),
    endpoint: text('endpoint').notNull(),
    p256dh: text('p256dh').notNull(),
    auth: text('auth').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique().on(t.endpoint)],
);

/** One-use magic-link tokens; only a hash of the token is stored. */
export const loginTokens = pgTable('login_tokens', {
  tokenHash: text('token_hash').primaryKey(),
  email: text('email').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
});
