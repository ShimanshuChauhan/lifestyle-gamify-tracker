-- Habit changes asked for, matched by name and safe to run twice (a second run matches nothing new).
-- Renames add a new version effective today, like an edit in the Manage screen, so past Days keep their old names.
INSERT INTO "habit_versions" ("owner_id", "habit_id", "effective_from", "name", "target_kind", "target_times", "difficulty", "stat", "action", "archived")
SELECT l."owner_id", l."habit_id",
  GREATEST(l."effective_from", (now() AT TIME ZONE o."timezone" - interval '4 hours')::date),
  '10k steps', l."target_kind", l."target_times", l."difficulty", l."stat", l."action", l."archived"
FROM (SELECT DISTINCT ON ("habit_id") * FROM "habit_versions" ORDER BY "habit_id", "effective_from" DESC) l
JOIN "owners" o ON o."id" = l."owner_id"
WHERE l."name" = '8k steps'
ON CONFLICT ("habit_id", "effective_from") DO UPDATE SET "name" = EXCLUDED."name";
--> statement-breakpoint
INSERT INTO "habit_versions" ("owner_id", "habit_id", "effective_from", "name", "target_kind", "target_times", "difficulty", "stat", "action", "archived")
SELECT l."owner_id", l."habit_id",
  GREATEST(l."effective_from", (now() AT TIME ZONE o."timezone" - interval '4 hours')::date),
  'Treadmill', 'weekly', 4, 'Hard', 'Strength', l."action", l."archived"
FROM (SELECT DISTINCT ON ("habit_id") * FROM "habit_versions" ORDER BY "habit_id", "effective_from" DESC) l
JOIN "owners" o ON o."id" = l."owner_id"
WHERE l."name" = 'Gym'
ON CONFLICT ("habit_id", "effective_from") DO UPDATE SET
  "name" = EXCLUDED."name", "target_kind" = EXCLUDED."target_kind", "target_times" = EXCLUDED."target_times",
  "difficulty" = EXCLUDED."difficulty", "stat" = EXCLUDED."stat";
--> statement-breakpoint
-- Actions by the Habit's current name. The Action is cosmetic, so every version of the Habit gets it (a
-- Habit's history in the room then shows the same Action); only versions still on 'generic' are touched.
UPDATE "habit_versions" v SET "action" = m."action"
FROM (SELECT DISTINCT ON ("habit_id") "habit_id", "name" FROM "habit_versions" ORDER BY "habit_id", "effective_from" DESC) l
JOIN (VALUES
  ('10k steps', 'walk'),
  ('Treadmill', 'treadmill'),
  ('Asleep by 11:30pm', 'sleep'),
  ('Read 20 min', 'read'),
  ('Meditate 10 min', 'meditate')
) AS m("name", "action") ON m."name" = l."name"
WHERE v."habit_id" = l."habit_id" AND v."action" = 'generic';
--> statement-breakpoint
-- Guitar: 4 times a week, Medium, Mind. One per owner (single-user app), only if the owner has no Habit by that name.
WITH added AS (
  INSERT INTO "habit_versions" ("owner_id", "habit_id", "effective_from", "name", "target_kind", "target_times", "difficulty", "stat", "action", "archived")
  SELECT o."id", gen_random_uuid(), (now() AT TIME ZONE o."timezone" - interval '4 hours')::date,
    'Guitar', 'weekly', 4, 'Medium', 'Mind', 'guitar', false
  FROM "owners" o
  WHERE NOT EXISTS (SELECT 1 FROM "habit_versions" h WHERE h."owner_id" = o."id" AND h."name" = 'Guitar')
  RETURNING "owner_id", "habit_id"
)
UPDATE "owners" o SET "habit_order" = o."habit_order" || to_jsonb(added."habit_id"::text)
FROM added WHERE o."id" = added."owner_id";
