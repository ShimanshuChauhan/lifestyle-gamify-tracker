# PROTOTYPE verdict: Today and Character screens

**Question:** what should the Today and Character screens look like, and how should logging in one tap feel?

**Answer (2026-12-05): Variant B, "Garden"** (round 2). The full garden is in v1. See `docs/adr/0002-garden-home-screen.md`.

## How to run

```
pnpm install
pnpm dev
```

Then open http://localhost:3100/prototype/today-character?variant=B. Use the A/B/C buttons or ←/→ to switch variants, and `?data=fresh|twoweeks|rough` (or the dropdown) for the sample data.

## What was tried

- **Round 1** (`app/prototype/today-character/round1/`, not wired in): A checklist + HUD, B hero card + tiles, C stat sheet. All rejected as generic, too busy, not game enough, and flat to log in.
- **Round 2:** A Campfire, **B Garden (chosen)**, C Room + notebook.

## Settled by the prototype

- **Progress first.** The headline is Consistency ("N% of your garden in bloom"). Level and Coins are small pills.
- **Habits are plants, not list rows.** Tapping the plant is the one-tap log. Its growth stage comes from Consistency, and a seed sprouts on its first watering.
- **HP is weather plus a mood word** ("Feeling great", "Doing okay", "Running low", "Exhausted"), not a number on the home screen.
- **A Commitment is a hedge.** Breaking it asks "Broke it?" before it costs HP; undoing needs no confirmation.
- **Yesterday is a mode,** reached by the "🪣 N unwatered from yesterday" button. There is no permanent day switch.
- **Character is a slide-up sheet** from the gardener or the Level pill, not its own tab.
- **Feedback on each tap:** a soft chime, haptic buzz (Android only), rain on the plant, a burst of petals, and the flower opening. Level up gets a bigger chime.

## Open, for the spec

- When is the kept-Commitment reward (+5 Discipline XP, +2 Coins) granted, given that yesterday can still be edited? The prototype shows it as "when the Day closes".
- Where do the Shop, Progress and Manage screens live? The garden has no tab bar.
- iOS gives web apps no haptics, so on an iPhone the chime and animation carry the feedback alone.
