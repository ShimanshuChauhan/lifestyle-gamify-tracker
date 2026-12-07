# PROTOTYPE verdict: home-screen status bar (HUD) style

**Question:** what should the status bar above the pixel-art room look like so it belongs with the room?

**Answer (2026-12-07): Variant C, "Portrait card".** Chosen after checking all five on a phone.

## How to run

```
pnpm exec next dev -p 3457
```

Open http://localhost:3457/?hud=A..E and add `&hudState=full|low|exhausted|levelup|big` for sample data. ←/→ switch styles, ↑/↓ switch sample states, or use the floating switcher.

## What was tried

- A: Current (green translucent mobile-game bar). Clashes with the pixel room.
- B: Pixel RPG frame (plum panel, segmented XP blocks, pixel hearts).
- **C: Portrait card (chosen).** JRPG party-status window: the Character's pixel portrait with an Lv badge (opens the Character sheet), mood word, thin HP and XP gauges with numbers, coin chip.
- D: Minimal floating chips. Freed height doesn't enlarge the room (whole-pixel scaling), and the chips overlap the wall.
- E: Wooden sign hanging from a ceiling beam.

## Settled

- The HUD is pixel styled (Pixelify Sans, hard-edged borders), not a generic rounded game bar.
- HP shows as a number gauge alongside the mood word, which revisits the earlier "mood word, not a number" decision from the Today/Character prototype.
