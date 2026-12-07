# PROTOTYPE verdict: the room home screen

**Question:** does a code-drawn pixel-art room, where tapping an object logs the Habit and the Character performs its Action, feel good enough to become the home screen? See `docs/adr/0004-room-home-screen.md`.

**Answer (2026-12-07): style B, 16-bit isometric.** The six Actions and two rooms are enough for the first version; no more are added for now (decided 2026-12-07).

## How to run

```
pnpm install
pnpm dev
```

Then open http://localhost:3101/prototype/home-room?variant=A. The yellow strip at the top is prototype chrome: A/B/C or the ←/→ keys switch variants, the dropdown switches the sample data (`?data=great|low|exhausted`), "+1" adds a generic Habit (`?generic=1`) and "state" shows the state.

## Variants (round 4): three pixel-art styles of the one-room design

- **A, 16-bit top-down:** a cosy SNES-era RPG interior seen from above and in front.
- **B, 16-bit isometric:** two diorama rooms stacked, upstairs and downstairs, joined by stairs.
- **C, 8-bit side view:** a two-floor house cut open, with a ladder, in a strict 16-colour palette.

Round 3 tried layouts instead (one room, three rooms, close-up + item bar). They are still reachable in style A through the "layout" dropdown in the yellow strip (`?layout=A|B|C`), but the question now is the art style.

## What to try

- Tap each object: bed, book on the desk, guitar, shoes by the door, treadmill, mat. Tap again to undo.
- Tap two objects quickly: the Character cuts to the newest one.
- Tap a Commitment on the poster and confirm "Broke it?".
- Tap the calendar to log yesterday, then tap it again to come back.
- Switch the sample data to see the idle pose follow HP.

## Known limits

- One room only. Round 1 (flat rectangles, side-on) was rejected as "not pixel art"; round 2 is a 16-bit style room seen from above and in front, still drawn in code with no bought assets.
- The Character walks in a straight line and can pass through furniture.
- The Character sheet, tab bar and numbers are placeholders.

**Outcome (2026-12-07):** style B was polished and built into the real app as the home screen (`components/room/`, ADR 0004). This folder is kept only as the record of the three styles tried.
