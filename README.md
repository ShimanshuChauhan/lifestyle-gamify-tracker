# Questline — Lifestyle Gamify Tracker

A personal, phone-first habit tracker wrapped in a light role-playing game. Spec: issue #1. Domain language: `GLOSSARY.md`. Decisions: `docs/adr/`.

## How it fits together

- `lib/engine/` — the game engine: `evaluate(records, rules, now, timezone) → Snapshot`, plus date helpers and the reminder decision. Pure, no I/O. All game numbers live in `lib/engine/rules.ts`; retuning them and redeploying recalculates the whole history (ADR 0002).
- `lib/db/schema.ts` — Postgres stores raw records only. `lib/repository.ts` loads one owner's record set for `evaluate`.
- `app/actions.ts` — thin server actions: load records → validate with the engine → write raw records → return the new snapshot.
- `lib/auth.ts` — magic-link sign-in limited to `ALLOWED_EMAIL`, long-lived signed session cookie.
- `app/api/schedules/reminder` — Vercel Schedule (every 15 min, `vercel.json`) that sends the evening web push.

## Local development

```sh
cp .env.example .env.local      # fill in ALLOWED_EMAIL and AUTH_SECRET at least
docker run -d --name lgt-pg -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=tracker -p 54329:5432 postgres:17-alpine
pnpm install
pnpm db:migrate
pnpm dev
```

Without `RESEND_API_KEY`, the sign-in link is printed to the dev server log.

## Tests

```sh
pnpm test        # engine scenarios (Vitest)
pnpm test:e2e    # one Playwright smoke test against the local Postgres; it truncates the database
pnpm typecheck
```

## Deploying

1. Provision Postgres (Neon) and email (Resend) through the Vercel Marketplace; `vercel env pull`.
2. Set `ALLOWED_EMAIL`, `AUTH_SECRET`, `EMAIL_FROM`, and the VAPID keys (`pnpm dlx web-push generate-vapid-keys`).
3. Run `pnpm db:migrate` against the production database.
4. Deploy. Check with `vercel build` that the schedule's `function` path (`api/schedules/reminder`) matches the build output.
