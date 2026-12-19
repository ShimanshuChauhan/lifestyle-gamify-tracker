# Room art: sprite list and image prompts

The home screen's bedroom (`docs/adr/0005-top-down-room.md`) is drawn from the PNG layers in `public/art/room/`. To change a piece, replace its file. Nothing in code needs to change, as long as the file follows the rules below. `lib/room-layout.test.ts` checks that every layer is there and the right size.

## Rules for every layer

- **Size:** exactly 180×320 pixels, one image pixel per art pixel. The app scales it up by whole numbers, so no anti-aliasing, blur or soft shadows with partial transparency. Use hard pixel edges.
- **Transparency:** a PNG with alpha. Everything outside the piece is fully transparent. Each piece is drawn *in place* on the full canvas, where it sits in the room (positions below), not cropped to its own size.
- **Lighting:** draw everything in flat, neutral daylight. The app adds the Morning, Day and Night lighting, the lamp glow and the dimming on top. Don't paint night, shadows from the lamp, or glows into the art.
- **Style:** top-down 3/4 view (you see the tops of things and a little of their fronts), a cosy 16-bit look like the reference image: a dark outline (around `#2a1f2d`), 2 to 3 tones per colour, wooden floor planks, an orange checked blanket and a teal round rug.
- **The window glass stays transparent** in `room.png`: the app draws the sky (dawn, sun and clouds, moon and stars) behind it.

## Layers, in drawing order

Positions are in art pixels from the top-left: x, y, width, height. Keep each piece inside its box so the tap targets line up.

| File | What | Where (x, y, w, h) | Drawn when |
| --- | --- | --- | --- |
| `room.png` | Back wall (0–48) with skirting, wooden floor (52–304), bottom wall (304–320) with the door at 20–58 and its mat, and the window frame at 30, 6, 48, 38 with the glass (33, 9, 42, 32) left transparent | the whole canvas | always |
| `rug.png` | Round teal rug | centred on 86, 192, about 82×58 | always |
| `desk.png` | Desk with a laptop and mug, a desk lamp on its right (bulb at 135, 38) and a chair in front | 104, 38, 36, 50 | always |
| `nightstand.png` | Nightstand with an alarm clock (red digits) | 52, 54, 18, 20 | always |
| `calendar.png` | Wall calendar (yesterday) | 6, 11, 18, 23 | yesterday has open Habits, or in the yesterday view |
| `poster.png` | Commitments poster: a promise or mountain-and-flag motif | 84, 8, 20, 28 | Commitments apply |
| `board.png` | Empty corkboard; the app pins the notes on it | 108, 8, 30, 24 | there are notes |
| `bookshelf.png` | Tall bookshelf full of books (Read) | 142, 0, 34, 62 | always |
| `bed.png` | Single bed, headboard at the top, pillow, orange checked blanket (Sleep) | 4, 52, 46, 90 | always |
| `cushion.png` | Round meditation cushion (Meditate), on the rug | centred on 86, 190, about 18×12 | a Habit uses Meditate |
| `guitar.png` | Acoustic guitar on a stand (Guitar) | 150, 112, 24, 56 | a Habit uses Guitar |
| `treadmill.png` | Treadmill seen from above, belt running left to right, console on the right (Treadmill) | 94, 266, 80, 36 | a Habit uses Treadmill |
| `shoes.png` | A pair of running shoes (Walk), by the door | 58, 286, 20, 12 | a Habit uses Walk |

The board's notes, the clock bubble, the ✓ marks, the Due-now outlines and the Character are drawn by the app and are not in these layers.

## Character

The transparent sheet `public/art/character.png` uses 40×36 cells. In `public/art/character.json`, each `frames[name]` array lists source rectangles (`x`, `y`, `w`, `h`) in playback order at `fps[name]` frames per second. Draw the crop at `(point.x - ax, point.y - ay)` in room pixels, then scale with nearest-neighbour sampling. The local anchor marks the feet for standing poses, the seat for meditation and the pillow for `bed`. Use the matching `IDLE` points for `stretch`, `desk` and `bed`, and `STAND.treadmill` for `run`.

Run `python3 scripts/character-art.py` with Pillow 10.1+ to regenerate both files and the [4× animation and room preview](character-preview.png).

The app refuses a sheet that lacks any of these animations, a frame's anchor or a frame rate (`lib/character-sprites.ts`):

| Animation | When it plays | Where its anchor goes | Frames |
| --- | --- | --- | --- |
| `stretch` | idle in the Morning | `IDLE.morning`, beside the bed | 2 |
| `desk` | idle by Day, back to the viewer | `IDLE.day`, on the desk chair | 2 |
| `bed` | idle at Night, and the sleep Action, with a phone; the app adds the phone's glow | `IDLE.night`, the pillow | 2 |
| `walk-down`, `walk-up`, `walk-left`, `walk-right` | walking between places, facing the way it goes; also the walk Action, out to the door from the shoes and back | the feet | 4 each |
| `read` | the read Action | `STAND.read`, by the bookshelf | 2 |
| `guitar` | the guitar Action | `STAND.guitar`, beside the stand | 2 |
| `meditate` | the meditate Action, cross-legged | `STAND.meditate`, the cushion | 2 |
| `run` | the treadmill Action, facing the console | `STAND.treadmill`, on the belt | 4 |
| `generic` | a generic Habit's Action, holding a note | `STAND.generic`, below the board | 2 |
| `idle-down` | slumping after a broken Commitment | where it stands | 2 |
| `exhausted` | resting while Exhausted, lying on the floor | by the bed | 1 |

### Character prompts

Generate the whole sheet in one image so the frames match, then cut it to 40×36 cells and write the JSON anchors as above.

> Pixel art sprite sheet of one young person with short messy dark navy hair, a royal blue long-sleeve top, dark blue trousers and white socks, top-down 3/4 view matching a cosy 16-bit bedroom, crisp hard pixel edges, no anti-aliasing, dark purple-brown outline, about 16 colours, on a transparent background, each frame in a 40×36 pixel cell, the figure about 28 pixels tall. Rows: standing facing down breathing (2 frames); stretching with both arms up (2); seen from behind sitting at a desk typing (2); lying in bed under an orange checked blanket with only the head and hands showing, holding a glowing phone over the face (2); standing reading an open book (2); playing an orange acoustic guitar at the hip (2); sitting cross-legged on a cushion with eyes closed (2); holding up a sticky note (2); walking down, up, left and right (4 frames each); running to the right (4); lying face down on the floor, exhausted (1). Same character, same scale and same light in every frame.

Negative prompt (if supported): *blurry, anti-aliased, 3D render, isometric diamond grid, different outfits between frames, background, floor, furniture except the blanket, text, watermark, drop shadows.*

## Making the art

One way that keeps the pieces consistent:

1. Generate the **whole room** first from the master prompt, at a 9:16 portrait ratio.
2. Scale it to 180×320 with nearest-neighbour (no smoothing), and clean it up in a pixel editor (Aseprite, Pixelorama or Libresprite): fix the outlines, reduce the palette to about 32 colours and remove stray semi-transparent pixels.
3. Move each piece onto its own layer at the position in the table, erase it from the room layer, and fill the floor and wall behind it.
4. Export each layer as a 180×320 PNG with the file name in the table, and drop it into `public/art/room/`.
5. Run `pnpm test`, then open the app at Morning, Day and Night (MENU → TIME) to check the lighting and the dimming.

The current layers are hand-authored pixel art drawn in code by `scripts/room-art.py` (needs Python with Pillow: `python3 scripts/room-art.py public/art/room`). To go back to the first placeholders, run `pnpm art:placeholders` (it overwrites every layer; pass layer names, such as `pnpm art:placeholders bed`, to export only those).

## Prompts

### Master prompt (whole room)

> Top-down 3/4 view pixel art of a cosy single bedroom, 16-bit SNES-era style, crisp hard pixel edges, no anti-aliasing, dark purple-brown outlines, limited palette of about 32 colours, flat neutral daylight with no cast shadows and no night lighting. Portrait 9:16 composition seen from above. Along the top: a blue painted back wall with faint vertical wallpaper stripes; from left to right a small wall calendar with a red header, a wooden window with four panes (the glass a flat solid magenta so it can be cut out), a small navy poster with an orange stripe and a mountain-and-flag picture, a cork pinboard, and a tall wooden bookshelf with rows of colourful book spines in the top-right corner. Below the wall, warm honey-brown wooden floor planks. On the left, a single bed with a wooden frame, a white pillow at the top and an orange checked blanket, and beside it a small wooden nightstand with a black alarm clock with red digits. Under the window to the right, a wooden desk with a laptop, a mug and a yellow desk lamp, with a blue chair in front. In the middle of the floor, a round teal rug with a purple round meditation cushion on it. On the right wall, an acoustic guitar on a black stand. Along the bottom wall on the right, a dark grey treadmill with its belt running left to right and its console on the right. At the bottom left, a wooden door in the bottom wall with a doormat, and a pair of red running shoes beside it. No people, no text, no UI.

Negative prompt (if supported): *blurry, anti-aliased, smooth gradients, 3D render, isometric diamond grid, perspective distortion, people, characters, text, watermark, night, moonlight, lamp glow, drop shadows.*

### Per-piece prompts

Use these to redo a single piece, adding: *"top-down 3/4 view pixel art, 16-bit style, hard pixel edges, dark purple-brown outline, flat neutral daylight, on a transparent background, sized to fit W×H pixels"* with the piece's size from the table.

- **room:** an empty bedroom shell seen from above: blue back wall with faint vertical stripes and a dark blue skirting board, honey-brown wooden floor planks, a strip of blue wall along the bottom with a closed wooden door and a beige doormat, a wooden four-pane window frame on the back wall with the glass cut out.
- **rug:** a round teal rug with a darker teal border ring.
- **desk:** a small wooden desk seen from above with a closed grey laptop, a cream mug and a yellow desk lamp on the right corner, and a blue padded chair tucked in front.
- **nightstand:** a small wooden nightstand with one drawer and a black alarm clock with red digits on top.
- **calendar:** a small paper wall calendar with a red header strip and a grid of days, one day circled in red.
- **poster:** a small navy wall poster with an orange title stripe and a simple light-blue mountain with a cream-and-orange flag on top.
- **board:** an empty cork pinboard with a thin wooden frame.
- **bookshelf:** a tall wooden bookshelf with four shelves of colourful book spines of different heights.
- **bed:** a single bed seen from above, headboard at the top, white pillow, orange-and-rust checked blanket folded back at the top.
- **cushion:** a round purple zafu meditation cushion with a lighter top.
- **guitar:** an acoustic guitar in warm orange wood standing upright on a black stand.
- **treadmill:** a dark grey home treadmill seen from above, black belt running left to right with faint slats, a console with a small green screen on the right end and short handrails.
- **shoes:** a pair of red running shoes with white soles and laces, side by side, slightly staggered.

## Sources

- The style reference: the owner's top-down night bedroom image (window, bed with a checked blanket, nightstand clock, desk, bookshelf, round rug, door).
- The placement: `prototype/top-down-room`, approved by the owner on 2026-12-19 (`VERDICT.md` on that branch).
