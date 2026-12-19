"""Draw the character atlas and its contact sheet. Run with Python + Pillow."""

import json
from room_proof import proof
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from room_art_px import C, hx, outline

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public/art"
W, H = 56, 56
INK = {
    "k": "1a1424",
    "h": "171d33",
    "n": "263356",
    "l": "405379",
    "s": "e0a07c",
    "f": "ffcca0",
    "r": "af5d50",
    "b": "2e4a9a",
    "d": "203065",
    "a": "577fdb",
    "p": "2a2a43",
    "q": "424560",
    "t": "1e1d33",
    "w": "fff8e6",
    "g": "a1b2d1",
    "c": "86edff",
    "i": "d8ffff",
    "o": "e68a38",
    "y": "ffd375",
    "u": "993f25",
    "e": "3c947e",
}
INK = {key: hx(value) for key, value in INK.items()}


def stamp(canvas, x, y, rows, flip=False):
    for j, row in enumerate(rows.split()):
        for i, key in enumerate(row[::-1] if flip else row):
            if key != ".":
                canvas.px(x + i, y + j, INK[key])


CROWN = """
.......nnn....n...
....n.nllnn..nh...
...nnnlllnnnnnhhh.
..nnlllnnnnnnhhh..
.nlllnnnnnnhnnnhh.
nnlnnnnhhnnnnnhhhh
nlnnnhhnnnnhhnnhhh
nnnhhnnnnhhhnnhhhh
nhhnnnnhhhnnnhhhhh
"""
FACE = """
hhnnnhhhshhnnhhhhh
hhnhhhsssfshhhsshh
.hhssffffffssffhh.
sshfkkffffffkkfhss
fsffkkffffffkkfffs
rsffkkffffffkkfffr
.srssffffffffffss.
..ssffffrrffffss..
....ssffffffss....
......rrrrrr......
"""
BACK = """
hnnnnhhhnnhhhhhnhh
nhhhhnnnnhhhnnhhhh
hhhhnnhhhhhhhhhhhh
shhnnhhhhhhhhhhhsr
rhhhhhhhhhhhhhhhhr
.hhhhhhhhhhhhhhhh.
..hhkhhhhhkhhhhh..
...hkhhhkhhhkhh...
......rrrssr......
"""
PROFILE = """
hnnnhhnnhhhhnhhhhs
nhhhhnnhhhhshhhssf
hhhhhhhhhhsfshfffs
hhhhhssshhfffkkff.
hhhhfsrshsfffkkfff
.hhhhsrshffffkkffs
.hhhhhsfffffssffs.
..hhhrrssffffffss.
....rrrssssssss...
"""
SHIRT = """
...aaabddddbbbbb..
..aaabbbaabbbbbbd.
.aabbbbbbbbbbbbbbd
aabbbbbbbbbbbbbbbd
abdbabbbbbbbbbbdbd
bbdbbbbbbbbbbbbdbd
..daabbbbbbbbbbd..
..dbbbbbbbbbbdbd..
..dbbbbbbbbddbbd..
..daabbbbbbbbbdd..
..dbbaabbbbbddbd..
..ddbbbbbbbbbbdd..
..dddddddddddddd..
"""
HAND = ".ffs. ffffs ffsfs .ssr."
SHOE = ".gggg.. gwgggg. wwwwwwg ggggggg"


def head(c, y, view="front", closed=False, x=19):
    stamp(c, x, y, CROWN)
    stamp(c, x, y + 9, {"front": FACE, "back": BACK, "side": PROFILE}[view])
    if closed:
        for dx in (4, 12):
            stamp(c, x + dx, y + 12, "fff fff kkk")


def limb(c, points, light="a", base="b", shade="d"):
    # One-pixel rim on the lit side, deeper shadow underneath.
    d = ImageDraw.Draw(c.im)
    for offset, width, key in [
        (0, 7, "k"),
        (0, 5, shade),
        (-1, 4, base),
        (-2, 2, light),
    ]:
        path = [(x, y + offset) for x, y in points]
        d.line(path, INK[key], width, joint="curve")
        for x, y in path:
            r = width // 2
            d.ellipse((x - r, y - r, x + r, y + r), INK[key])


def legs(c, phase, back):
    c.rect(21, 36, 14, 5, INK["p"])
    for i, x in enumerate((21, 29)):
        step = (phase + 2 * i + 2 * back) % 4
        lift = 3 if step == 3 else 0
        stamp(c, x, 38, "qqpppt qppppt qppppt ppqqpt qppptt pppttt tttttt")
        stamp(
            c,
            x,
            45 - lift,
            ".ttttt. ggggggg gwwwwwg ggggggg" if back else SHOE,
            bool(i),
        )


def instrument(c, frame):
    # Two bouts, a bound rim and a fretted neck rising past the shoulder.
    d = ImageDraw.Draw(c.im)
    for inset, key in enumerate("kuyo"):
        for l, t, r, b in [(8, 28, 26, 45), (20, 27, 34, 41)]:
            d.ellipse((l + inset, t + inset, r - inset, b - inset), INK[key])
    for r, key in [(5, "u"), (4, "y"), (3, "k")]:
        c.ellipse((23 - r, 35 - r, 23 + r, 35 + r), INK[key])
    for width, key in [(6, "k"), (4, "u")]:
        d.line((27, 34, 49, 23), INK[key], width)
    for x in range(31, 48, 4):
        c.vl(x, 46 - x // 2, 4, INK["o"])
    stamp(c, 45, 19, "...g.g.. ..kuuuuk .kuoyouk gkuuuuk. .kuukk.g ..kk.g..")
    c.rect(15, 35, 2, 5, INK["u"])
    d.line((16, 37, 47, 23), INK["y"])
    stamp(c, 37, 28, HAND)
    limb(c, [(20, 29), (16, 32), (19, 33 + frame * 3)])
    stamp(c, 18, 33 + frame * 3, HAND)


def front(c, name, frame):
    back = name == "walk-up"
    seated = name == "meditate"
    walking = name.startswith("walk")
    phase = frame if walking else 0
    y = 25 + (phase % 2 if walking else frame) - seated
    if not seated:
        legs(c, phase, back)
    stamp(c, 19, y, SHIRT)
    for i, sign in enumerate((-1, 1)):
        x = 28 - i + sign * 9
        if name == "stretch":
            limb(c, [(x, y + 4), (x + sign * 4, y - 3), (x + sign * 6, y - 13)])
            stamp(c, x + sign * 6 - 2, y - 18, HAND)
        elif name == "guitar":
            if sign > 0:
                limb(c, [(35, 29), (38, 35), (40, 31)])
        elif name in ("read", "generic", "meditate"):
            limb(c, [(x - sign, y + 4), (x + sign, y + 9)])
        else:
            swing = [0, -3, -1, 2][(phase + 2 * i) % 4]
            end = y + 10 + swing
            limb(c, [(x - sign, y + 4), (x, end)])
            stamp(c, x - 2, end + 2, HAND, bool(i))
    head(c, y - 16, "back" if back else "front", seated or name == "stretch")
    if seated:
        for sign in (-1, 1):
            limb(
                c,
                [(28 + sign * 4, 37), (28 + sign * 10, 38), (28 - sign * 3, 43)],
                "q",
                "p",
                "t",
            )
            stamp(c, 25 - sign * 6, 40, SHOE)
            stamp(c, 26 + sign * 10, 34 + frame, HAND)
    elif name == "read":
        for i in (0, 1):
            stamp(
                c,
                17 + i * 11,
                y + 4,
                """
            .wwwwwww... ewwwwwwwww. ewgggggwwwg ewwwwwwwgwg
            ewggwggggwg ewwwwwwwwwg ewgggggwwwg ewwwwwwwwwg
            eeeeeeeewwg ........eee
            """,
                bool(i),
            )
            stamp(c, 16 + i * 19, y + 9, HAND)
        if frame:
            stamp(c, 27, y + 3, "...w ..ww .wwg .wwg wwwg wwg. ww.. wg.. g...")
    elif name == "generic":
        c.rect(20, y + 4, 16, 11, INK["e"])
        c.rect(21, y + 5, 14, 9, INK["w"])
        for j, w in enumerate((10, 7, 9)):
            c.hl(23, y + 7 + 2 * j, w, INK["g"])
        stamp(c, 17, y + 9, HAND)
        stamp(
            c,
            28 + frame * 2,
            y + 4,
            "......r .....yo ....yo. ...yo.. ..yo... .yo.... k......",
        )
        stamp(c, 32 + frame * 2, y + 8, HAND)
    elif name == "guitar":
        instrument(c, frame)


def side(c, phase, run):
    stride = phase % 2
    y = 25 + (-stride if run else stride)
    # Alternate which leg passes in front. The planted sole stays at row 48.
    if stride:
        paths = [
            [(26, 37), (20, 42), (14, 39 if run else 44)],
            [(29, 37), (36, 39), (40, 45)],
        ]
    else:
        paths = [
            [(26, 37), (29, 41), (20 if run else 23, 42)],
            [(29, 37), (31, 41), (29, 45)],
        ]
    for near in (False, True):
        i = int(near) ^ (phase // 2)
        path = paths[i]
        limb(c, path, *("qpt" if near else "ptt"))
        x, foot = path[-1]
        stamp(c, x - 3, foot, SHOE if i else ".ggg.. gwggg. gwwwgg .gwwwg")
    forward = phase >= 2
    if run and forward:
        limb(c, [(25, y + 4), (19, y + 6), (16, y + 10)], "b", "b", "d")
        stamp(c, 13, y + 11, HAND)
    elif run:
        limb(c, [(29, y + 4), (35, y + 9), (40, y + 4)], "b", "b", "d")
        stamp(c, 39, y + 1, HAND)
    stamp(c, 19, y, SHIRT)
    if run:
        arm = (
            [(27, y + 4), (33, y + 9), (38, y + 4)]
            if forward
            else [(27, y + 4), (18, y + 6), (15, y + 11)]
        )
    else:
        swing = (7 if forward else -7) * stride
        arm = [(27, y + 4), (27 + swing, y + 11)]
    limb(c, arm)
    x, v = arm[-1]
    stamp(c, x - 2, v + (-3 if run and forward else 2), HAND)
    head(c, y - 16, "side", x=22 if run else 19)


def desk(c, frame):
    # The keyboard is at y=118–123 and the chair's top rail starts at 135.
    stamp(c, 19, 28, SHIRT)
    for sign in (-1, 1):
        x = 28 + sign * 11
        y = 19 + (frame if sign < 0 else 1 - frame)
        limb(c, [(28 + sign * 7, 30), (x + sign * 2, 28), (x, y + 3)])
        stamp(c, x - 2, y - 1, HAND)
    head(c, 14, "back")
    stamp(c, 21, 41, "qqppppptpppppt ppppttttttpppt tttttttttttttt")


def bed(c, frame):
    # Pillow centre at row 19. The room's cream quilt hem begins ten rows below.
    stamp(
        c,
        19,
        25,
        "...aaabddddbbbbb.. ..aaabbbbbbbbbbbd. .aabbbbbbbbbbbbbbd abbbbbbbbbbbbbbbbd",
    )
    head(c, 10)
    # The bed layer supplies the uninterrupted quilt hem.
    for sign in (-1, 1):
        limb(c, [(28 + sign * 10, 32), (28 + sign * 6, 30 + frame)])
        stamp(c, 26 + sign * 5, 29 + frame, HAND)
    stamp(
        c,
        24,
        26 + frame,
        ".kkkkkk. kicccick kiiiiick kicccick kicccick kcccccck knnnnnnk .kkkkkk.",
    )


def draw(name, frame):
    c = C(W, H)
    anchor = (28, 49)
    if name == "bed":
        bed(c, frame)
        anchor = (28, 19)
    elif name == "desk":
        desk(c, frame)
    elif name in ("walk-left", "walk-right", "run"):
        side(c, frame, name == "run")
        if name == "walk-left":
            c.im = c.im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    elif name == "exhausted":
        front(c, "walk-up", 0)
        c.im = c.im.transpose(Image.Transpose.ROTATE_90)
        anchor = (28, 40)
    else:
        front(c, name, frame)
        if name == "meditate":
            anchor = (28, 42)
    sprite = outline(c.im).crop((1, 1, W + 1, H + 1))
    return sprite, anchor


ANIMS = {
    "idle-down": (2, 1),
    "stretch": (2, 1),
    "desk": (2, 4),
    "bed": (2, 1),
    "read": (2, 1),
    "guitar": (2, 4),
    "meditate": (2, 1),
    "generic": (2, 3),
    "walk-down": (4, 7),
    "walk-up": (4, 7),
    "walk-left": (4, 7),
    "walk-right": (4, 7),
    "run": (4, 10),
    "exhausted": (1, 1),
}


def export():
    atlas = Image.new("RGBA", (W * 8, H * 5))
    frames, fps = {}, {}
    preview = Image.new("RGB", (2400, 2980), "#1a1b30")
    pen = ImageDraw.Draw(preview)
    font = ImageFont.load_default(size=24)
    index = 0
    for row, (name, (count, rate)) in enumerate(ANIMS.items()):
        frames[name], fps[name] = [], rate
        left, top = (row // 7) * 1200, (row % 7) * 240
        pen.rectangle(
            (left + 12, top + 6, left + 1188, top + 234),
            "#353951" if row % 2 else "#414765",
        )
        pen.text((left + 36, top + 104), name, "#ffe1ab", font)
        for frame in range(count):
            sprite, (ax, ay) = draw(name, frame)
            x, y = index % 8 * W, index // 8 * H
            atlas.paste(sprite, (x, y))
            frames[name].append(dict(x=x, y=y, w=W, h=H, ax=ax, ay=ay))
            large = sprite.resize((W * 4, H * 4), Image.Resampling.NEAREST)
            preview.paste(large, (left + 248 + frame * 232, top + 8), large)
            index += 1
    atlas.save(ART / "character.png")
    (ART / "character.json").write_text(
        json.dumps(dict(frames=frames, fps=fps), indent=2) + "\n"
    )
    layers = [
        Image.open(ART / "room" / f"{layer}.png")
        for layer in "room rug desk nightstand calendar poster board bookshelf bed cushion guitar treadmill shoes".split()
    ]
    room, details = proof(ART, layers)
    room.resize((3664, 2576), Image.Resampling.NEAREST).save(
        ROOT / "docs/art/room-preview.png"
    )
    preview.paste(details.resize((2400, 1280), Image.Resampling.NEAREST), (0, 1700))
    preview.save(ROOT / "docs/art/character-preview.png")


if __name__ == "__main__":
    export()
