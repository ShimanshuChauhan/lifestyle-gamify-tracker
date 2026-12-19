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
| `room.png` | Blue wall and skirting through row 66, floor through row 301, plant, mat and door centred at x=39. Window at 53, 8, 48, 48 with clear panes in 59, 13, 36, 38 | whole canvas | always |
| `rug.png` | Braided teal rug | 36, 162, 107, 88 | always |
| `desk.png` | Open laptop, books, mug, lamp and blue chair. The lamp glow starts at 167, 97 | 116, 94, 61, 69 | always |
| `nightstand.png` | Drawer and alarm clock | 65, 72, 25, 32 | always |
| `calendar.png` | Paper calendar | 6, 17, 23, 29 | yesterday has open Habits, or in the yesterday view |
| `poster.png` | Mountain and summit flag | 30, 13, 23, 34 | Commitments apply |
| `board.png` | Corkboard with room for six 7×8 notes starting at 104, 19 and spaced by 9 horizontally and 10 vertically | 100, 13, 34, 31 | there are notes |
| `bookshelf.png` | Four shelves of books | 135, 7, 41, 73 | always |
| `book-gap.png` | The bare back of the shelf where one book stood, drawn over the bookshelf only while the Character reads that book | inside the bookshelf | while reading |
| `bed.png` | Pillow, wood frame and orange checked quilt | 5, 83, 59, 106 | always |
| `cushion.png` | Plum zafu | 77, 196, 26, 18 | a Habit uses Meditate |
| `guitar-stand.png` | The guitar's tripod stand alone, drawn under the guitar; it stays, empty, while the Character plays the guitar | same box as the guitar | a Habit uses Guitar |
| `guitar.png` | Acoustic guitar in a tripod cradle | 143, 165, 32, 61 | a Habit uses Guitar |
| `treadmill.png` | Running belt with raised handrails and console on the right | 86, 241, 88, 57 | a Habit uses Treadmill |
| `shoes.png` | Red lace-up trainers beside the doormat | 54, 272, 29, 21 | a Habit uses Walk |

These bounds include outlines and exclude cast shadows. In `lib/room-layout.ts`, `TARGETS` adds tap padding and `FURNITURE` marks blocked floor space. The raised treadmill controls extend above the belt. The chair is accessible from the front.

The Character stretches at (88, 161), sits at (136, 151) and sleeps at (34, 105). The action points for reading, playing guitar, meditation, running and walking are (103, 130), (119, 214), (90, 206), (119, 277) and (68, 274). The walk heads to (39, 302) and back. The generic action plays at (101, 150). Sleep uses the pillow.

See the [4× room preview](room-preview.png) for all idle and action spots in daylight and the phone glow in bed at Night. The proof shows all layers with sample notes and approximate lighting. The app adds live labels, effects and habit status.

While the Character plays the guitar the `guitar` layer is left out (the stand stays), and while it is out on a walk the `shoes` layer is left out: it is holding the guitar or wearing the shoes, and its shoes are drawn red like the pair by the door. While it reads, `book-gap.png` shows the gap its book left on the shelf. The board's notes, the clock bubble, the ✓ marks, the Due-now outlines and the Character are drawn by the app and are not in these layers.

## Character

The transparent sheet `public/art/character.png` uses 56×56 cells on a 448×280 atlas. The standing figure measures 26×42 pixels including its outline, with a 20-pixel-wide head. In `public/art/character.json`, each `frames[name]` array lists source rectangles (`x`, `y`, `w`, `h`) in playback order at `fps[name]` frames per second. Draw the crop at `(point.x - ax, point.y - ay)` in room pixels, then scale with nearest-neighbour sampling. The local anchor marks the feet (28, 49) for standing poses, the chair base (28, 49) for `desk`, the seat (28, 42) for meditation and the pillow (28, 19) for `bed`. Use the matching `IDLE` points for `stretch`, `desk` and `bed`, and `STAND.treadmill` for `run`.

Run `python3 scripts/character-art.py` with Pillow 10.1+ to regenerate both files, the [4× animation sheet with close-ups](character-preview.png) and the full room preview.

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

Generate the whole sheet in one image so the frames match, then cut it to 56×56 cells and write the JSON anchors as above.

> Pixel art sprite sheet of one young person with short messy dark navy hair, a royal blue long-sleeve top, dark blue trousers and white sneakers, top-down 3/4 view matching a cosy 16-bit bedroom, crisp hard pixel edges, no anti-aliasing, dark purple-brown outline, about 16 colours, on a transparent background, each frame in a 56×56 pixel cell, the figure about 42 pixels tall. Rows: standing facing down breathing (2 frames); stretching with both arms up (2); seen from behind sitting at a desk typing (2); lying in bed under an orange checked blanket with only the head and hands showing, holding a glowing phone over the face (2); standing reading an open book (2); playing an orange acoustic guitar at the hip (2); sitting cross-legged on a cushion with eyes closed (2); holding up a sticky note (2); walking down, up, left and right (4 frames each); running to the right (4); lying face down on the floor, exhausted (1). Same character, same scale and same light in every frame.

Negative prompt (if supported): *blurry, anti-aliased, 3D render, isometric diamond grid, different outfits between frames, background, floor, furniture except the blanket, text, watermark, drop shadows.*

## Making the art

One way that keeps the pieces consistent:

1. Generate the **whole room** first from the master prompt, at a 9:16 portrait ratio.
2. Scale it to 180×320 with nearest-neighbour (no smoothing), and clean it up in a pixel editor (Aseprite, Pixelorama or Libresprite): fix the outlines, reduce the palette to about 32 colours and remove stray semi-transparent pixels.
3. Move each piece onto its own layer at the position in the table, erase it from the room layer, and fill the floor and wall behind it.
4. Export each layer as a 180×320 PNG with the file name in the table, and drop it into `public/art/room/`.
5. Run `pnpm test`, then open the app at Morning, Day and Night (MENU → TIME) to check the lighting and the dimming.

The current layers are hand-authored pixel art drawn in code by `scripts/room-art.py` (needs Python with Pillow: `python3 scripts/room-art.py public/art/room`). This also updates the room preview. Run `python3 scripts/character-art.py` afterwards to refresh the character preview. To go back to the first placeholders, run `pnpm art:placeholders` (it overwrites every layer; pass layer names, such as `pnpm art:placeholders bed`, to export only those).

## Prompts

### Master prompt (whole room)

> Top-down 3/4 view pixel art of a cosy single bedroom, 16-bit SNES-era style, crisp hard pixel edges, no anti-aliasing, dark purple-brown outlines, limited palette of about 32 colours, flat neutral daylight with no cast shadows and no night lighting. Portrait 9:16 composition seen from above. Along the top: a blue painted back wall with faint vertical wallpaper stripes; from left to right a small wall calendar with a red header, a navy mountain-and-flag poster, a wooden window with four clear panes, a cork pinboard, and a tall wooden bookshelf with rows of colourful book spines in the top-right corner. Below the wall, warm honey-brown wooden floor planks. On the left, a single bed with a wooden frame, a white pillow at the top and an orange checked blanket, and beside it a small wooden nightstand with a black alarm clock with red digits. Below the bookshelf, a wooden desk with a laptop, a mug and a yellow desk lamp, with a blue chair in front. In the middle of the floor, a round teal rug with a purple round meditation cushion on it. On the right wall, an acoustic guitar on a black stand. Along the bottom wall on the right, a dark grey treadmill with its belt running left to right and its console on the right. At the bottom left, a wooden door in the bottom wall with a doormat, and a pair of red running shoes beside it. No people, no text, no UI.

Negative prompt (if supported): *blurry, anti-aliased, smooth gradients, 3D render, isometric diamond grid, perspective distortion, people, characters, text, watermark, night, moonlight, lamp glow, drop shadows.*

### Per-piece prompts

Use these to redo a single piece, adding: *"top-down 3/4 view pixel art, 16-bit style, hard pixel edges, dark purple-brown outline, flat neutral daylight, on a transparent background, sized to fit W×H pixels"* with the piece's size from the table.

- **room:** an empty bedroom shell seen from above: blue back wall with faint vertical stripes and a dark blue skirting board, honey-brown wooden floor planks, a strip of blue wall along the bottom with a closed wooden door and a beige doormat, a wooden four-pane window frame on the back wall with the glass cut out.
- **rug:** a round teal rug with a darker teal border ring.
- **desk:** a wooden desk seen from above with an open grey laptop, a cream mug and a yellow desk lamp on the right corner, and a blue padded chair tucked in front.
- **nightstand:** a small wooden nightstand with one drawer and a black alarm clock with red digits on top.
- **calendar:** a small paper wall calendar with a red header strip and a grid of days, one day circled in red.
- **poster:** a navy wall poster with a sunset and a simple light-blue mountain with a cream-and-orange flag on top.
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
