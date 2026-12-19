# PROTOTYPE verdict: top-down room and time-of-day lighting

**Question:** does the one top-down bedroom at 180×320 art pixels, with Morning / Day / Night lighting, the MENU panel and the dark-panel HUD and tab bar, look right before the real room is rebuilt? (Issue #7, spec #6.)

**Answer (owner, 2026-12-19):** approved to go ahead. The placement of every object looks good. The placeholder art drawn in code is far below the reference look. It is only a stand-in: the real room needs real pixel-art images (the route is still open: owner-generated with prompts, a licensed asset pack, or an image API). The open questions below were not answered one by one, so the real build keeps the prototype's choices: the fade starts at the boundary, a pulsing outline plus dimming, a green ✓, the real clock in the bubble, one TIME list in a card over the room, text tabs with the arrow, a night-sky desktop backdrop, and these three poses.

## How to run

```
cd prototype/top-down-room
pnpm install
pnpm dev
```

Then open http://localhost:3101/prototype/top-down-room (a phone on the same Wi-Fi can use the computer's LAN address).

The white **PROTOTYPE · clock** box is not part of the design. Drag its slider across the 24 hours, press ▶ play (2–120 game minutes per second), or jump to 03:50, 10:50 or 17:50 to watch a crossfade. It also lists the plan's state: Time of Day, the blend, the override, and each fake Habit as ● Due now, ○ dimmed or ✓ done. "hide" folds it into a small chip.

## What is in it

- **One bedroom, placeholder art drawn in code** at 180×320 art pixels, scaled by whole device pixels. Wall: wall calendar (yesterday), window (sky), Commitments poster, corkboard of generic notes over the desk, bookshelf (Read). Floor: bed (Sleep) with the nightstand and its clock bubble, desk with lamp and chair, rug with a cushion (Meditate), guitar on a stand (Guitar), treadmill along the bottom wall (Treadmill), shoes by the door (Walk). No dumbbells.
- **Lighting:** a multiplied tint per Time of Day, a window sky (dawn sun, day sun and clouds, night moon, stars and lit town windows), a light pool from the window, and the desk lamp's glow at Night only. Every value crossfades over 30 minutes. Yesterday is always Night with nothing dimmed.
- **Due now:** Due-now objects get a pulsing yellow outline. Objects for another Time of Day are drawn duller but can still be tapped and logged. A done Habit shows a green ✓ whatever the time. Notes on the board follow the same rule. The hit areas carry `data-due-now`.
- **Character, idle per Time of Day:** stretching beside the bed (Morning), sitting at the desk typing (Day), in bed lit by a phone (Night). Action animations are not in the prototype.
- **MENU** (HUD button): TIME (Auto / Morning / Day / Night, with the current pick marked by the orange arrow), CHARACTER (a placeholder sheet) and LOG YESTERDAY. ↑/↓/Enter/Esc work on a keyboard, and the focused card gets the orange border and the arrow outside it. A manual pick shows its name under MENU in the HUD.
- **HUD and tab bar** use the same panel: navy, a cream double border, orange labels, and an orange arrow cursor on the active tab.
- **Desktop:** the column is centred at the largest whole-number scale over a pixel night sky (moon, drifting clouds, a lit town over the water).

## Open questions for the owner

1. **Lighting strength.** Is Morning dark and cool enough to read as dawn without feeling like Night? Is Night navy enough, or should the floor go bluer, as in the reference?
2. **Where the 30-minute fade sits.** Should it start at the boundary (04:00–04:30, the default here) or be centred on it (03:45–04:15)? With "starts at", the room still looks like Night for the first minutes of Morning, although Morning Habits are already Due now. Try both with the radio buttons.
3. **Due-now treatment.** Is a pulsing yellow outline plus dimming the rest the right weight, or too much (several objects glow at once at Night)? Would a softer glow, or a small "!" marker, be better?
4. **Done look.** Is the green ✓ in the corner enough, or should a done object also change (a made bed, a closed book)?
5. **Layout.** Does every object sit where you expect? In particular, the poster and the calendar share the wall with the window and corkboard, and the treadmill along the bottom wall takes a lot of floor.
6. **Clock bubble.** Should it always show the real clock (as here), even when MENU → TIME is set by hand, or the picked time?
7. **MENU layout.** Is a vertical TIME list inside one card right, or should Auto / Morning / Day / Night each be its own card like the "select a file" rows? Should the MENU open over the room (as here) or as a full screen?
8. **HUD content.** Is the HUD's portrait, Level and title line, HP and XP bars and Coins the right set, and is the MENU button easy enough to find on the right?
9. **Tab bar.** Text-only labels with the arrow cursor (as here), or small pixel icons above the labels?
10. **Desktop backdrop.** Is a night sky with a town right at every time of day, or should the backdrop follow the room's Time of Day too?
11. **Character poses.** Do stretching by the bed, sitting at the desk and lying in bed with a phone read clearly at this size? At Night, should the phone glow stay, given the "No phone in bed" Commitment on the poster?

## Not in the prototype

Real data, the schema and engine, localStorage for the manual pick (it lives in memory here, and the 4am lapse is only shown as text), Action animations, PNG art layers, and the Progress / Shop / Manage tabs (they only show a toast).
