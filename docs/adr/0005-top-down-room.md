# One top-down bedroom, lit by the clock

Replaces the layout part of `0004-room-home-screen.md`: the 16-bit isometric scene with a bedroom above and a living room below, joined by stairs. Everything else in 0004 stays: every **Habit** is an object and the object is the button, a tap logs at once and a second tap undoes, extra Habits with a taken Action and generic Habits are notes on a board, **Commitments** are on a poster and yesterday is behind a wall calendar.

The home screen is one top-down bedroom, seen from above in the 3/4 style of the owner's reference image, at 180×320 art pixels. It is scaled by the largest whole number of device pixels that fits, so every art pixel is the same size and stays sharp; on a wide screen it sits centred over a pixel night sky. The placement is the one the owner approved in `prototype/top-down-room`:

- along the back wall: the wall calendar (yesterday), the window (sky), the Commitments poster, the corkboard of notes over the desk, and the bookshelf (Read);
- on the floor: the bed (Sleep) with the nightstand and its clock bubble, the desk with its lamp and chair, a rug with a cushion on it (Meditate), a guitar on a stand (Guitar), the treadmill along the bottom wall (Treadmill), and shoes by the door (Walk). There are no dumbbells, since no Action uses them.

The bed and bookshelf are furniture and always drawn; the cushion, guitar, treadmill and shoes appear only when a Habit uses them, as in 0004. The clock bubble always shows the owner's real local time, even when the **Menu**'s TIME is set by hand. Tapping the board or the poster opens its list. Positions, tap targets and where the **Character** stands for each Action live in `lib/room-layout.ts`, laid out so the Character can walk in a straight line between any two of them; its tests check that, that no two tap targets overlap, and that every art layer is in place.

## Lighting follows the clock

The room is lit for the **Time of Day** that `roomAt` gives: a cool, darker dawn in the Morning, the brightest light by Day, and navy with the desk lamp's warm glow at Night, with a 30-minute eased crossfade that starts at each boundary. The yesterday view is always Night. The lighting is a colour multiplied over the room, a pool of light from the window, the window's sky (dawn glow, sun and clouds, or moon, stars and lit town windows) and the lamp; `lib/lighting.ts` holds the numbers. Objects whose Habit isn't **Due now** are dulled toward navy but stay tappable; Due-now objects carry no extra mark (the owner found the pulsing outlines noisy, 2026-12-21), and a done Habit shows a green ✓ whatever the time. This replaces the old `evening` flag.

## Art is PNG layers; what changes is drawn in code

The room and each piece of furniture are separate PNG layers in `public/art/room/`, each the full 180×320 with transparency, drawn at 0,0 in a fixed order (`LAYERS` in `lib/room-layout.ts`, listed in `docs/art/room.md`). Each Habit object is its own layer, so it can be dimmed alone. Only what changes with time or data is drawn in code on top: the sky behind the transparent window glass, the lighting, the notes on the board, the ✓ marks, and the Character. Changing a piece of art is a file drop: replace its PNG, with no code change.

The first PNGs are placeholders drawn in code (`components/room/placeholder-art.ts`) and exported once with `pnpm art:placeholders`. The owner's verdict on the prototype was that this placeholder art is far below the reference look, so final art will replace it, from the prompts in `docs/art/room.md` or another source.

The Character is a sprite sheet too (`public/art/character.png` and `.json`, #13), drawn in code on top because where it stands and what it does change. The sheet's JSON is checked on load: every animation the room plays must be there. Its idle pose follows the Time of Day, and an Action plays its animation at its object (`lib/character-sprites.ts`). Replacing the sheet with final art is a file drop, like the room layers.

## Considered Options

- **Keep drawing all art in code (0004's choice)**: no assets to manage, but the owner judged code-drawn art far below the reference look. Rejected for the room and furniture; kept for what changes with time and data.
- **One flat PNG for the whole room**: the simplest drop-in, but an object could not be dimmed or hidden on its own. Rejected.
- **Small sprite PNGs placed by coordinates**: smaller files, but every art change would also need its offsets updated in code. Full-size layers let the artist draw each piece in place.
- **Draw the sky into the PNG**: rejected, as the sky changes with the Time of Day and crossfades.
- **Keep the isometric two-room scene and only add lighting**: rejected by the owner in favour of the reference's single top-down bedroom.
