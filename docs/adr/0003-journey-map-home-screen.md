# A journey map is the home screen

Supersedes `0002-garden-home-screen.md`.

The home screen is a game map that climbs upward. Every **Day** in the Consistency window is a stop on a winding path, grouped into Monday-start weeks shown as coloured regions. The **Character** stands on today's stop; the rest of the current week sits above it, locked, with the week's **Chest** at the top, so the week's goal is always in sight. Past weeks fall away below. Each past Day shows its **Stars** and done/due count, and Rest Days show as a tent. Logging happens in a tray pinned above the tab bar: tapping a Habit records its Completion, and a Commitment asks "Broke it?" before it costs HP. Tapping yesterday's stop switches the tray to yesterday. Tapping the Character or the Level badge opens the Character sheet. Level, XP, HP (as hearts with the mood word) and Coins sit in a status bar at the top.

We chose this because the Garden looked like a drawing rather than a game. Prototyping (branch `prototype/home-journey`) tried a quest log, a skill tree, a journey map and a weekly boss in round one; the journey map won, and round two tried three takes on it. "Climb" won over a map that trails down from a card, weeks as separate worlds, and a road measured in XP rather than Days.

Stars and Chests are display only: they are worked out from the Snapshot (`lib/journey.ts`) and never change XP, Coins or HP. This keeps the game rules in one place (`0002-derive-game-state-from-raw-records.md`) and lets them be retuned without touching history. The Progress tab stays for each Habit's 30-day record and Consistency.

## Considered Options

- **Chests that grant Coins**: more rewarding, but a new game rule in the engine and one more number to balance. Rejected for now; revisit if the map alone stops motivating.
- **Drop the Progress tab**: the map shows each Day, but not each Habit's record, so the tab stays.
- **Keep the Garden reachable**: rejected; one home screen.
