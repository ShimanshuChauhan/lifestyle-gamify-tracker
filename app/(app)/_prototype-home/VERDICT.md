# PROTOTYPE verdict: gamified home screen

**Question:** the Garden "looks like a drawing". What should a real game-style home screen look like, one that both logs today and shows progress?

**Answer (2026-12-06): Variant C2, "Climb"** (round 2). See `docs/adr/0003-journey-map-home-screen.md`.

## How to run

On this branch, with the app's normal dev setup (`pnpm dev`, signed in), open http://localhost:3000/?variant=C2. Switch with the bar on the right edge or ←/→, and pick sample data with its dropdown (`?data=real|month|rough|fresh`). Taps change in-memory records that are re-run through the real engine; nothing is written to the database.

## What was tried

- **Round 1** (`VariantA/B/C/D.tsx`, A, B and D no longer wired in): A Quest log (RPG status bar and quest cards), B Skill tree (stats-first), **C Journey map (liked)**, D Weekly boss.
- **Round 2:** C, **C2 Climb (chosen)**, C3 Worlds (weeks as worlds), C4 XP road (path is Level, not calendar).

## Settled by the prototype

- **Real game UI, not a scene.** Bright, chunky, beveled game styling with a game display font.
- **Every Day is a stage on a map that runs upward.** Today's stage carries the Character; the rest of the week sits above, locked, with the week's chest at the top. Past weeks fall away below as themed regions.
- **Stars and chests are display only** (user decision): a Day earns 0–3 stars from the share of its due Habits done; a week's chest opens at an average of 2 stars per Day. Neither changes XP, Coins or HP.
- **Logging lives in a tray pinned above the tab bar**, in thumb reach.
- **The Garden is replaced; the Progress tab stays** for per-Habit detail (user decision).
- **Yesterday, Commitments and the Character sheet** (user decision): tapping yesterday's stage switches the tray to yesterday; a Commitment in the tray asks "Broke it?" first; tapping the Character or the Level badge opens the Character sheet.
