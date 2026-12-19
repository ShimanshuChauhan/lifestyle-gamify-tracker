"""Draw the character atlas and its contact sheet. Run with Python + Pillow."""

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from room_art_px import C, hx, outline

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public/art"
W, H = 40, 36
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
.....nn...h.
..n.nllnnnhh
.nnlnnnnnhh.
nnllnnhnnnhh
nlnnhhnnnhhh
nnhhnnnhhhhh
"""
FACE = """
hhhnnhhsnhhh
hhssnfffsshh
ssfkffffkfss
rsfkffffkfsr
.srrffffrrs.
..ssffffss..
....rrrr....
"""
BACK = """
hnnnhhnnhhhh
nhhhnnhhhhnh
shnnhhhhnhhs
rhhhhhhhhhhr
.hhhhhhhhhh.
..hhkhhhkh..
....rrrs....
"""
PROFILE = """
hnnnhhhnnhhs
nhhhhhhhsnhf
hhhsshhffkff
hhhrshsffkff
.hhhhsfffrsf
..hhrssfffss
...rrrsrsss
"""
SHIRT = """
..aabddddbb..
.aabbbddbbbb.
aabbabbbbbbbd
abbabbbbbbbbd
bbdbbbbbbbdbd
bddbbbbbbbddd
..dabbbbbbd..
..dbbbbbddd..
..ddddddddd..
"""


def head(c, y, view="front", closed=False, x=14):
    stamp(c, x, y, CROWN)
    stamp(c, x, y + 6, {"front": FACE, "back": BACK, "side": PROFILE}[view])
    if closed:
        stamp(c, x + 2, y + 8, "ffffffff kkffffkk")


def legs(c, phase, back=False):
    for i, x in enumerate((16, 21)):
        step = (phase + 2 * i) % 4
        if back:
            step = (step + 2) % 4
        y = 23 if step == 3 else 24
        stamp(c, x, y, "qqpp qppp qppt pppt pptt")
        if step == 3:
            stamp(c, x, 27, "tttt gggg" if back else "gggg wwww")
        else:
            stamp(c, x, 28, "tttt gwwg gggg" if back else "gggg wwwg")
            if step == 1:
                stamp(c, x, 30, "wwww")


def front(c, name, frame):
    back = name == "walk-up"
    walking = name.startswith("walk")
    phase = frame if walking else 0
    bob = int(phase % 2 == 1) if walking else frame
    seated = name == "meditate"
    y = 16 + bob - seated
    if not seated:
        legs(c, phase, back)
    stamp(c, 14, y, SHIRT)
    if name == "stretch":
        for x, flip in [(9, False), (23, True)]:
            stamp(
                c,
                x,
                5 + bob,
                """
            .ff..... fffs.... .ssr.... .kkk....
            .aab.... .abb.... .abbd... ..abb...
            ..abbd.. ...abb.. ...abbd. ....abb.
            ....aabb .....bbb ......bd
            """,
                flip,
            )
    else:
        for i, x in enumerate((13, 24)):
            swing = [0, -2, 0, 1][(phase + 2 * i) % 4]
            stamp(c, x, y + 2 + swing, "abb abb bbd bbd ddd kkk ffs ssr", bool(i))
    head(c, y - 10, "back" if back else "front", seated or name == "stretch")
    if walking and frame == 2:
        stamp(
            c, 13, y + 6, "ddd........ddd ffs........fss ssr........ssr rrr........rrr"
        )
    if seated:
        stamp(
            c,
            12,
            23,
            """
        .qqpp......pppp.
        qqppppkkkkpppppt
        qpppttppppptttpt
        ppttggqqqqggtttt
        .ttgwwppppwwgtt.
        ...tttppppttt...
        """,
        )
        stamp(c, 13, 21, "dddk......kddd ffss......ssff ssrr......rrss")
    elif name == "read":
        stamp(
            c,
            13,
            y + 3,
            """
        .wwwww..wwwww.
        ewwwwwggwwwgwe
        ewgggwwwgwwwge
        ewwwwwggwgggwe
        effwwwggwwwsse
        kssseekkeesssk
        .rkkkeeeekkkr.
        """,
        )
        if frame:
            stamp(c, 19, y + 2, ".w. .ww gww gww gg.")
    elif name == "generic":
        stamp(
            c,
            15,
            y + 3,
            "eeeeeeeeee ewwwwwwwge ewgggggwge ewwwwwwwge ewggwwwwge ewwwwwwwge eeeeeeeeee",
        )
        stamp(c, 13, y + 6, "ffs ssr")
        stamp(c, 19 + frame, y + 3, ".....r ....y. ...yfs ..offs .okssr k.....")
    elif name == "guitar":
        stamp(
            c,
            12,
            19,
            """
        ..yyy..............yy
        .yooook..yy......yyou
        yoooooyyyook...yyuuk.
        yoooooookooyyyuuk....
        oooooookkkyuuk.......
        ooouyyyyyyyyu........
        .uooooookoou.........
        ..uooooouuu..........
        ...uuuuu.............
        """,
        )
        stamp(c, 14, 20 + frame * 2, "bbd. kffs .ssr")
        stamp(c, 25, 20, ".ff. ssfs .rrk")


def side(c, phase, run):
    stride = phase % 2
    y = 16 - stride if run else 16 + stride
    if stride:
        stamp(
            c,
            10 if run else 12,
            22 if run else 23,
            """
        .......pppppp....
        ......ppptpqqq...
        .g...pppt..pqqp..
        wg..pppt....pqqp.
        wgppppt......pppg
        .ggppt........ggw
        ...............ww
        """
            if run
            else """
        ......ppppp....
        .....ppppqqp...
        ....pppt..qqp..
        ...pppt....qpp.
        .gpppt......ppg
        wggt........ggw
        wg..........www
        ............www
        """,
        )
        if run:
            stamp(c, 25, 28, "gww wwww")
    else:
        stamp(
            c,
            13,
            23,
            "....pppqqp ....tpppqp ...ppt.pqp .ggpt..pqp wggt...ppp wg.....ppt .......gggg .......wwwww",
        )
    stamp(
        c,
        16,
        y,
        ".aaabbbd. aabbbbbbd abbbbbbbd bbbbbbbbd bbbbbbbbd dbbbbbbbd dbbbbbbd. ddbbbbbb. dddddddd.",
    )
    # Trade the lit and shadowed legs as the near foot swings through.
    if phase >= 2:
        for j in range(23, 31):
            for i in range(10, 30):
                pixel = c.get(i, j)
                if pixel in (INK["q"], INK["p"], INK["t"]):
                    c.px(i, j, INK["q" if i < 19 else "t"])
    forward = phase >= 2
    if run and not forward:
        stamp(c, 23, y + 2, "....fs ...ffs ..bbd. .bbd.. bbd...")
    if not stride and not run:
        stamp(c, 18, y + 2, "aab abb abb bbd bbd ddd ffs ssr")
    elif run:
        stamp(
            c,
            20 if forward else 13,
            y + 2,
            """
        abb....fs bbb...ffs .bbd.bbr. ..bbbbb.. ...ddd...
        """
            if forward
            else """
        ...baabb .bbbbbbd bbbdd... bbd..... .ss..... .ff.....
        """,
        )
    else:
        stamp(
            c,
            20 if forward else 14,
            y + 2,
            """
        abb... abb... .bbd.. .bbd.. ..bbd. ...ffs ...ssr
        """
            if forward
            else """
        ...abb ...abb ..bbd. ..bbd. .bbd.. ffs... ssr...
        """,
        )
    head(c, y - 10, "side", x=16 if run else 14)


def desk(c, frame):
    # The top of the chair is at room y=70. Leave its backrest visible.
    stamp(
        c,
        13,
        12,
        " .aabbbbbbbbd. aabbbbbbbbbbd abbbbbbbbbbbd abbbbbbbbbbbd bbbbbbbbbbbbd dbbbbbbbbbbbd ddbbbbbbbbbdd ddddddddddddd",
    )
    for x, shift in ((9, frame), (24, 1 - frame)):
        stamp(
            c,
            x,
            5 + shift,
            ".ffs .ssr .kkk abb. abb. abbd abbd .bbd .bbd .ddd",
            x == 24,
        )
    head(c, 2, "back", x=12)


def bed(c, frame):
    stamp(
        c,
        13,
        15,
        ".aabbbbbbbbd. aabbbbbbbbbbd abbbbbbbbbbbd bbbbbbbbbbbbd dbbbbbbbbbbbd",
    )
    head(c, 5 + frame)
    stamp(c, 16, 15 + frame, "sfiiiifs .sccccs.")
    for x in range(5, 39):
        fold = max(0, 3 - abs(x - 20) // 4)
        top = 22 - fold
        for dy, color in enumerate(
            ("ffffff", "e3e6f4", "e3e6f4", "e3e6f4", "959cc0", "a8461f")
        ):
            c.px(x, top + dy, "#" + color)
        for j in range(top + 6, 32):
            c.px(x, j, "#e57d3e" if ((x - 4) // 6 + (j - 22) // 6) % 2 else "#cc5f2c")
    stamp(
        c,
        12,
        16 + frame,
        "....kkkkkkkk.... ...dkicccickd... ..bbkiiiiickbb.. .abfskcccksfbbd. abffskkkkksffbbd dbssrkkkkkrssdbd .ddd........ddd.",
    )


def draw(name, frame):
    c = C(W, H)
    anchor = (20, 31)
    if name == "bed":
        bed(c, frame)
        anchor = (20, 12)
    elif name == "desk":
        desk(c, frame)
        anchor = (20, 31)
    elif name in ("walk-left", "walk-right", "run"):
        side(c, frame, name == "run")
        if name == "walk-left":
            c.im = c.im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    elif name == "exhausted":
        front(c, "idle-down", 0)
        head(c, 6, closed=True)
        c.im = c.im.rotate(90, translate=(1, 4))
        anchor = (20, 29)
    else:
        front(c, name, frame)
        if name == "meditate":
            anchor = (20, 27)
    sprite = outline(c.im).crop((1, 1, W + 1, H + 1))
    if name == "bed":
        # Keep the quilt seamless where it meets the existing checks.
        sprite.paste(c.im.crop((1, 22, 40, 33)), (1, 22))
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
    preview = Image.new("RGB", (2160, 2480), "#1a1b30")
    pen = ImageDraw.Draw(preview)
    font = ImageFont.load_default(size=24)
    room = Image.new("RGBA", (180, 320), "#86bce2")
    for layer in "room rug desk nightstand calendar poster board bookshelf bed cushion guitar treadmill shoes".split():
        room.alpha_composite(Image.open(ART / "room" / f"{layer}.png"))
    index = 0
    for row, (name, (count, rate)) in enumerate(ANIMS.items()):
        frames[name], fps[name] = [], rate
        left, top = (row // 7) * 1080, (row % 7) * 160
        pen.rectangle(
            (left + 12, top + 6, left + 1068, top + 154),
            "#353951" if row % 2 else "#414765",
        )
        pen.text((left + 36, top + 62), name, "#ffe1ab", font)
        for frame in range(count):
            sprite, (ax, ay) = draw(name, frame)
            x, y = index % 8 * W, index // 8 * H
            atlas.paste(sprite, (x, y))
            frames[name].append(dict(x=x, y=y, w=W, h=H, ax=ax, ay=ay))
            large = sprite.resize((W * 4, H * 4), Image.Resampling.NEAREST)
            preview.paste(large, (left + 248 + frame * 210, top + 8), large)
            index += 1
    for j, (name, x, y) in enumerate(
        [("stretch", 80, 161), ("desk", 136, 151), ("bed", 34, 106)]
    ):
        scene = room.copy()
        sprite, (ax, ay) = draw(name, 0)
        scene.alpha_composite(sprite, (x - ax, y - ay))
        pen.text((720 * j + 32, 1144), name, "#ffe1ab", font)
        preview.paste(
            scene.resize((720, 1280), Image.Resampling.NEAREST), (720 * j, 1200)
        )
    atlas.save(ART / "character.png")
    (ART / "character.json").write_text(
        json.dumps(dict(frames=frames, fps=fps), indent=2) + "\n"
    )
    preview.save(ROOT / "docs/art/character-preview.png")


if __name__ == "__main__":
    export()
