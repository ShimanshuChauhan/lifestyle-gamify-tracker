"""Paint the bedroom layers and a four-panel character proof at integer scale."""

import sys, json, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
from room_art_px import C, outline, with_shadow

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public/art"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ART / "room"
OUT.mkdir(parents=True, exist_ok=True)
R = random.Random(11)
ink = "#1a1424"
wood = ["#402334", "#693849", "#93503e", "#be734b", "#e59960", "#ffcb84"]
cream = "#ffedc2"
metal = ["#242035", "#35334d", "#514f69", "#777995", "#b0bdd0"]
gold = "#ffc460"
layers = []


def layer(name, c, x=0, y=0, shadow=3):
    im = Image.new("RGBA", (180, 320))
    sprite = c.im
    if name != "room":
        sprite = outline(sprite)
        if shadow:
            sprite = with_shadow(sprite, shadow, shadow + 1, 85)
    im.alpha_composite(sprite, (x, y))
    im.save(OUT / f"{name}.png")
    layers.append(im)


def panel(c, x, y, w, h, t=3):
    c.rect(x, y, w, h, wood[0])
    c.rect(x, y, w - 1, h - 1, wood[t - 1])
    c.rect(x + 1, y + 1, w - 3, h - 3, wood[t])
    c.hl(x, y, w - 1, wood[t + 1])
    c.vl(x, y + 1, h - 2, wood[t])


def drawer(c, x, y, w, h):
    panel(c, x, y, w, h)
    c.rect(x + w // 2 - 3, y + h // 2, 6, 3, wood[0])
    c.rect(x + w // 2 - 2, y + h // 2, 4, 2, gold)
    c.hl(x + w // 2 - 2, y + h // 2, 3, cream)


def plant():
    c = C(30, 38)
    for x, y, w, h in [
        (1, 9, 12, 8),
        (10, 0, 8, 15),
        (18, 4, 10, 12),
        (0, 16, 13, 7),
        (17, 16, 13, 7),
        (7, 8, 12, 12),
    ]:
        c.poly([(14, 26), (x + 2, y + 2), (x + w - 2, y + 2)], "#204449")
        c.ellipse([x, y, x + w - 1, y + h - 1], "#20524a")
        c.ellipse([x + 1, y, x + w - 3, y + h - 3], "#42945a")
        c.hl(x + 3, y + 1, w // 2, "#9ac962")
    c.poly([(5, 25), (24, 25), (21, 37), (8, 37)], wood[1])
    c.poly([(6, 25), (21, 25), (19, 35), (9, 35)], "#d66443")
    c.rect(10, 27, 3, 7, "#fc9662")
    panel(c, 4, 23, 22, 5, 4)
    c.hl(6, 22, 18, wood[0])
    return outline(c.im)


def room():
    c = C(180, 320)
    c.rect(0, 0, 180, 320, ink)
    for y in range(67, 304, 13):
        x = -R.randrange(50)
        while x < 180:
            w = R.randint(45, 74)
            col = R.choice(["#ab684f", "#b16e51", "#b67554", "#a86750"])
            c.rect(x, y, w, 13, "#63394a")
            c.rect(x, y, w - 1, 12, col)
            c.hl(x, y, w - 1, "#cf895e")
            c.hl(x, y + 11, w - 1, "#945645")
            for _ in range(3):
                c.hl(
                    x + R.randint(2, w - 16),
                    y + R.randint(3, 9),
                    R.randint(3, 14),
                    R.choice(["#c48059", "#a05e49"]),
                )
            x += w
    c.rect(0, 4, 180, 56, "#4463a0")
    c.rect(0, 4, 180, 5, "#31457b")
    for x in range(5, 180, 12):
        c.rect(x, 9, 3, 50, "#496caa")
        c.vl(x + 3, 9, 50, "#3c5790")
    for y in (0, 57, 302):
        c.rect(0, y, 180, 10, ink)
        panel(c, 1, y + 1, 178, 7, 2)
    c.rect(0, 67, 180, 3, "#70404a")
    for x in (0, 176):
        c.rect(x, 0, 4, 310, ink)
        c.vl(x + 2, 4, 300, wood[1])
    # Recessed window, bevelled sash and projecting sill
    c.rect(56, 10, 44, 47, "#293964")
    c.rect(55, 9, 44, 46, ink)
    panel(c, 56, 10, 42, 44)
    c.rect(58, 12, 38, 40, wood[0])
    c.rect(59, 13, 36, 38, (0, 0, 0, 0))
    panel(c, 59, 30, 36, 3, 2)
    panel(c, 75, 13, 4, 38, 2)
    panel(c, 53, 8, 48, 5)
    panel(c, 53, 51, 48, 5, 4)
    # Mat and door
    c.rect(17, 282, 44, 18, wood[0])
    c.rect(18, 283, 42, 16, "#cc925d")
    c.dither(19, 284, 40, 14, "#eeb675", 2)
    for x in (21, 23, 54, 56):
        c.vl(x, 284, 14, wood[1])
    c.rect(16, 296, 46, 24, ink)
    panel(c, 22, 298, 34, 24, 2)
    for x in (17, 56):
        panel(c, x, 297, 5, 24)
    for x in (25, 40):
        panel(c, x, 301, 12, 17, 2)
    c.ellipse([49, 306, 54, 311], wood[0])
    c.ellipse([49, 305, 53, 309], gold)
    c.hl(50, 306, 2, cream)
    c.blit(with_shadow(plant(), 3, 3), 8, 230)
    return c


def rug():
    c = C(105, 86)
    for i, col in [
        (0, "#183348"),
        (2, "#225361"),
        (5, "#3ba09a"),
        (7, "#266979"),
        (10, "#2b898d"),
        (13, "#27747e"),
        (17, "#268388"),
    ]:
        c.ellipse([i, i, 104 - i, 85 - i], col)
    for x in range(5, 100):
        for y in range(4, 82):
            d = ((x - 52) / 44) ** 2 + ((y - 42) / 35) ** 2
            if 0.92 < d < 1.03 and (x + y) % 4 < 2:
                c.px(x, y, "#81caae")
            if 0.60 < d < 0.68 and (x - y) % 4 < 2:
                c.px(x, y, "#4aafa2")
    return c


def desk():
    c = C(59, 67)
    for x in (2, 34, 53):
        panel(c, x, 32, 5, 18, 2)
    panel(c, 1, 30, 57, 9, 2)
    panel(c, 37, 30, 21, 20, 2)
    for y in (33, 41):
        drawer(c, 38, y, 19, 8)
    panel(c, 0, 14, 59, 19, 4)
    for y in (19, 25):
        c.hl(1, y, 56, wood[3])
        c.hl(5, y + 1, 16, wood[5])
    # laptop, keyboard, mug
    c.rect(9, 7, 23, 16, ink)
    c.rect(10, 8, 21, 14, metal[3])
    c.rect(11, 9, 19, 12, "#243255")
    for i, w in enumerate([8, 12, 6, 9]):
        c.hl(13 + i % 2 * 2, 11 + i * 2, w, ["#7de0de", "#f19a73"][i % 2])
    c.rect(8, 23, 25, 6, metal[1])
    c.rect(8, 23, 25, 5, metal[4])
    for y in (23, 25):
        c.dither(10, y, 21, 1, metal[2], 2)
    c.hl(18, 27, 5, metal[3])
    c.ellipse([39, 20, 44, 25], cream)
    c.rect(40, 22, 3, 2, wood[3])
    c.rect(35, 19, 6, 8, "#c69b83")
    c.rect(35, 19, 4, 7, cream)
    c.hl(36, 19, 4, wood[1])
    for y, col in [(23, "#453e83"), (20, "#bb4243")]:
        c.rect(1, y, 6, 3, col)
        c.hl(2, y + 1, 5, cream)
    c.ellipse([45, 16, 55, 20], metal[0])
    c.hl(47, 17, 6, metal[3])
    c.rect(49, 7, 3, 11, metal[1])
    c.vl(49, 8, 10, metal[4])
    c.poly([(47, 0), (53, 0), (57, 8), (43, 8)], "#d76c30")
    c.poly([(47, 0), (51, 0), (52, 7), (44, 7)], gold)
    c.hl(47, 1, 4, cream)
    c.hl(46, 8, 9, cream)
    # upholstered chair
    ch = C(24, 26)
    for x in (0, 20):
        panel(ch, x, 0, 4, 26, 2)
    panel(ch, 2, 0, 20, 17)
    ch.rect(4, 1, 16, 13, "#274484")
    ch.rect(4, 1, 16, 10, "#417acc")
    ch.hl(5, 1, 14, "#88c8ed")
    panel(ch, 0, 12, 24, 8, 2)
    ch.hl(2, 14, 19, wood[3])
    c.blit(outline(ch.im), 7, 40)
    return c


def nightstand():
    c = C(23, 30)
    for x in (1, 18):
        panel(c, x, 14, 4, 16, 2)
    panel(c, 1, 12, 21, 15, 2)
    drawer(c, 2, 15, 19, 10)
    panel(c, 0, 4, 23, 11, 4)
    c.rect(4, 1, 15, 10, ink)
    c.rect(5, 0, 13, 3, metal[2])
    c.hl(6, 0, 10, metal[4])
    for x in (6, 13):
        c.rect(x, 4, 4, 5, "#ff5360")
        c.rect(x + 1, 5, 2, 3, ink)
        c.hl(x, 4, 3, "#ffb39c")
    for y in (5, 7):
        c.px(11, y, cream)
    return c


def walls():
    c = C(21, 27)
    c.rect(0, 2, 21, 25, "#ceab97")
    c.rect(0, 2, 20, 23, cream)
    c.rect(0, 2, 21, 6, "#cb4043")
    c.hl(0, 2, 21, "#ff8861")
    for x in (4, 15):
        c.rect(x, 0, 2, 5, metal[1])
    for y in range(10, 24, 4):
        for x in range(2, 19, 4):
            c.rect(x, y, 2, 2, "#bb9990")
    c.ellipse([9, 13, 13, 17], "#e74942")
    c.px(11, 15, cream)
    layer("calendar", c, 6, 17, 2)
    c = C(21, 32)
    c.rect(0, 0, 21, 32, cream)
    c.rect(1, 1, 19, 30, "#263268")
    c.ellipse([3, 6, 13, 16], "#f79152")
    c.poly([(1, 22), (12, 8), (19, 18), (19, 26), (1, 26)], "#689ecd")
    c.poly([(12, 8), (8, 14), (11, 13), (13, 15), (14, 13), (16, 14)], cream)
    c.poly([(1, 25), (11, 15), (8, 21), (19, 18), (19, 26), (1, 26)], "#354d87")
    c.vl(12, 3, 6, cream)
    c.rect(13, 3, 5, 3, "#ff654a")
    c.hl(5, 28, 11, gold)
    layer("poster", c, 30, 13, 2)
    c = C(32, 29)
    panel(c, 0, 0, 32, 29)
    c.rect(2, 2, 28, 25, wood[1])
    c.rect(3, 3, 27, 24, "#cf9261")
    c.dither(3, 3, 27, 24, "#e0ab74", 5)
    layer("board", c, 100, 13, 2)


def bookshelf():
    c = C(39, 71)
    panel(c, 1, 4, 37, 67, 2)
    panel(c, 0, 0, 39, 8)
    c.rect(4, 8, 31, 58, "#382135")
    for y in (20, 35, 50, 65):
        x = 5
        while x < 32:
            w = R.choice([3, 4, 5])
            h = R.randint(8, 12)
            col = R.choice(
                ["#b43e50", "#39867b", "#e78246", "#4366a2", "#8a5792", "#ddbd82"]
            )
            c.rect(x, y - h, w - 1, h, col)
            c.hl(x, y - h, w - 1, cream)
            if h >= 10:
                c.hl(x, y - 3, w - 1, gold)
            x += w
        panel(c, 3, y, 33, 3)
    return c


def bed():
    c = C(57, 104)
    panel(c, 1, 0, 55, 21, 2)
    panel(c, 5, 3, 47, 14)
    for x in (0, 51):
        panel(c, x, 0, 6, 104, 2)
        panel(c, x, 0, 6, 5, 4)
    panel(c, 1, 92, 55, 9, 2)
    d = ImageDraw.Draw(c.im)
    d.rounded_rectangle((1, 11, 55, 96), 5, "#8983ac", ink)
    d.rounded_rectangle((2, 12, 53, 92), 4, "#c0c4df")
    d.rounded_rectangle((7, 12, 49, 33), 5, "#827da4")
    d.rounded_rectangle((7, 11, 48, 31), 5, "#e3e5fa", "#9f9ecb")
    d.rounded_rectangle((9, 12, 46, 27), 4, "#fffbef")
    for x in (9, 41):
        c.hl(x, 22, 6, "#d6d8ef")
        c.hl(x + 1, 23, 4, "#e3e5fa")
    # Darken each check as the quilt wraps around the mattress.
    tones = ["#852e33", "#ad3d31", "#d9502e", "#ef713a", "#ff9147", "#ffac60"]
    for y in range(36, 98):
        for x in range(57):
            k = 3 + ((x // 7 + y // 7) % 2)
            if x < 3:
                k += 1
            if x > 51:
                k -= 1
            if x > 54:
                k -= 1
            if y >= 91:
                k -= 1
            if y >= 96:
                k -= 1
            c.px(x, y, tones[max(k, 0)])
    c.rect(0, 31, 57, 6, "#aaa5c5")
    c.rect(1, 31, 53, 4, "#fff3da")
    c.hl(1, 37, 55, tones[1])
    c.hl(2, 90, 49, tones[4])
    return c


def cushion():
    c = C(24, 16)
    for box, col in [
        ([0, 3, 23, 15], "#572e61"),
        ([0, 0, 23, 12], "#9553a1"),
        ([2, 0, 20, 9], "#c078b3"),
        ([6, 2, 16, 8], "#a35291"),
    ]:
        c.ellipse(box, col)
    c.hl(7, 1, 8, "#ffb5cf")
    c.rect(10, 4, 3, 2, gold)
    return c


def guitar():
    c = C(30, 59)
    d = ImageDraw.Draw(c.im)
    for x in (1, 28):
        d.line((14, 38, x, 56), metal[0], 4)
        d.line((14, 38, x, 56), metal[3], 1)
        c.rect(max(0, x - 2), 56, 4, 3, ink)
    c.rect(13, 20, 4, 37, metal[0])
    c.rect(8, 19, 14, 4, metal[1])
    c.hl(9, 19, 12, metal[3])
    # Sculpt both bouts and the waist, with binding over a rosewood rim.
    widths = [
        4,
        6,
        7,
        8,
        8,
        8,
        8,
        7,
        6,
        6,
        7,
        8,
        10,
        11,
        11,
        12,
        12,
        12,
        12,
        11,
        11,
        10,
        9,
        8,
        6,
        4,
    ]
    for y, w in enumerate(widths, 25):
        c.hl(16 - w, y + 2, 2 * w, wood[0])
    for y, w in enumerate(widths, 25):
        c.hl(15 - w, y, 2 * w, "#8e3928")
        c.hl(15 - w, y, 2 * w - 1, "#ffd483")
        if w > 4:
            c.hl(16 - w, y, 2 * w - 3, "#da642c")
            c.hl(17 - w, y, 2 * w - 6, "#f39942")
    c.ellipse([6, 39, 16, 47], "#ffb454")
    c.hl(7, 40, 4, cream)
    c.ellipse([16, 34, 20, 40], "#89352a")
    c.ellipse([10, 31, 18, 39], wood[1])
    c.ellipse([11, 32, 17, 38], gold)
    c.ellipse([12, 33, 16, 37], ink)
    c.rect(12, 6, 5, 26, wood[0])
    for y in range(9, 32, 3):
        c.hl(12, y, 5, "#c68f64")
    c.rect(11, 0, 7, 8, wood[1])
    c.hl(12, 0, 5, wood[4])
    for y in (1, 4, 7):
        for x in (9, 17):
            c.rect(x, y, 3, 2, metal[4])
    c.rect(10, 43, 9, 3, wood[0])
    c.hl(11, 43, 7, cream)
    for x in (13, 15):
        c.vl(x, 6, 37, "#d6ac78")
    for x in (6, 21):
        c.rect(x, 48, 3, 5, metal[1])
        c.hl(x, 48, 3, metal[4])
    return c


def treadmill():
    c = C(86, 55)
    d = ImageDraw.Draw(c.im)
    for x in (6, 74):
        c.ellipse([x, 47, x + 6, 54], ink)
    d.rounded_rectangle((0, 21, 85, 51), 4, metal[1])
    d.rounded_rectangle((0, 19, 84, 48), 3, metal[3], ink)
    c.rect(3, 23, 67, 21, ink)
    c.rect(5, 24, 63, 18, "#27263b")
    for x in range(7, 67, 4):
        c.vl(x, 24, 18, "#353449")
    for y in (20, 44):
        c.hl(3, y, 64, metal[4])
        c.hl(7, y + 2, 48, metal[2])
        c.hl(4, y + 1, 7, "#ff6d47")
    c.rect(68, 21, 15, 25, metal[2])
    for y in range(29, 41, 2):
        c.hl(72, y, 9, metal[0])
    # Rear and near rails rise above the belt toward the sloping console.
    for y in (7, 24):
        for width, col in [(7, ink), (5, metal[2]), (2, metal[4])]:
            d.line([(78, y + 17), (72, y), (53, y)], col, width)
        c.rect(50, y - 2, 12, 6, metal[0])
        c.hl(51, y - 2, 10, metal[3])
        c.vl(61, y - 2, 6, "#f45a43")
    d.rounded_rectangle((64, 0, 84, 19), 3, metal[1], ink)
    c.hl(67, 1, 15, metal[4])
    c.rect(67, 3, 15, 9, ink)
    d.line([(68, 8), (71, 8), (73, 5), (75, 10), (77, 7), (80, 7)], "#59f1c2")
    for x, col in [(67, "#42c89b"), (73, "#fa5346"), (79, gold)]:
        c.rect(x, 14, 3, 3, col)
    c.hl(10, 49, 55, metal[2])
    c.hl(49, 49, 16, "#e54c42")
    for x in (4, 79):
        c.rect(x, 45, 2, 2, metal[0])
    return c


def shoes():
    c = C(27, 19)
    shoe = C(17, 11)
    colors = dict(
        r="#bf3340", s="#84243a", h="#fd6352", w="#fff2d3", b="#b9bad3", d=ink
    )
    for y, row in enumerate(
        [
            "       rhh   rr",
            "       rwwrddshr",
            "      rhrrddddhr",
            "     rhwwhrssshr",
            "   rhhrhhhrwwhhr",
            " rhhhwwrrwwrrhhr",
            "hwwwhhwwwrrrsssr",
            "wbbwwrrrrsssbbbw",
            "wwwwwwwwwwwwwwww",
            " bbbbbbbbbbbbbb",
            "   dddddd  ddd",
        ]
    ):
        for x, k in enumerate(row):
            if k != " ":
                shoe.px(x, y, colors[k])
    for x, y in ((8, 0), (0, 6)):
        c.blit(outline(shoe.im), x, y)
    return c


layer("room", room())
layer("rug", rug(), 36, 162, 1)
layer("desk", desk(), 116, 94)
layer("nightstand", nightstand(), 65, 72)
walls()
layer("bookshelf", bookshelf(), 135, 7)
layer("bed", bed(), 5, 83)
layer("cushion", cushion(), 77, 196, 2)
layer("guitar", guitar(), 143, 165)
layer("treadmill", treadmill(), 86, 241)
layer("shoes", shoes(), 54, 272, 1)


def proof():
    sheet = Image.open(ART / "character.png")
    frames = json.loads((ART / "character.json").read_text())["frames"]
    preview = Image.new("RGB", (732, 320), ink)
    for i, (name, x, y) in enumerate(
        [("desk", 136, 151), ("guitar", 128, 214), ("run", 124, 276), ("bed", 34, 106)]
    ):
        night = name == "bed"
        scene = Image.new("RGBA", (180, 320), "#111d50" if night else "#81c9ff")
        d = ImageDraw.Draw(scene)
        top, bottom = (
            ((10, 16, 52), (34, 46, 104))
            if night
            else ((92, 170, 240), (196, 232, 255))
        )
        for band in range(8):
            rgb = tuple(round(a + (b - a) * band / 7) for a, b in zip(top, bottom))
            d.rectangle((59, 13 + band * 38 // 8, 94, 12 + (band + 1) * 38 // 8), rgb)
        if night:
            for sx, sy in [
                (63, 17),
                (71, 21),
                (80, 17),
                (68, 30),
                (84, 36),
                (91, 27),
                (64, 37),
                (81, 25),
            ]:
                d.point((sx, sy), cream)
        else:
            d.rectangle((62, 27, 73, 29), "white")
            d.rectangle((65, 25, 69, 27), "white")
        d.ellipse([83, 17, 91, 25] if night else [65, 17, 73, 25], cream)
        for j in range(59, 95, 4):
            d.rectangle((j, 46 - j % 5, j + 3, 51), "#24345a")
            if night:
                d.point((j + 1, 47), gold)
        for layer_image in layers:
            scene.alpha_composite(layer_image)
        for j, col in enumerate(
            ["#ffe066", "#8fd3f4", "#f7a1c4", "#a8e6a1", "#f6c28b", "#ffe066"]
        ):
            u, v = 104 + 9 * (j % 3), 19 + 10 * (j // 3)
            d.rectangle((u, v, u + 6, v + 7), col)
            d.point((u + 3, v), "#d1495b")
            d.line((u + 1, v + 3, u + 5, v + 3), wood[2])
            d.line((u + 1, v + 5, u + 3, v + 5), wood[2])
        f = frames[name][0]
        u, v = f["x"], f["y"]
        scene.alpha_composite(
            sheet.crop((u, v, u + 40, v + 36)), (x - f["ax"], y - f["ay"])
        )
        scene = scene.convert("RGB")
        light = Image.new("RGB", scene.size)
        ImageDraw.Draw(light).polygon(
            [(59, 67), (84, 67), (119, 134), (81, 134)],
            (10, 12, 18) if night else (51, 48, 38),
        )
        scene = ImageChops.add(scene, light)
        tint = Image.new(
            "RGB", scene.size, (92, 104, 214) if night else (255, 250, 238)
        )
        ImageDraw.Draw(tint).rectangle((59, 13, 94, 50), "white")
        scene = ImageChops.multiply(scene, tint)
        if night:
            for radius, a in [(70, 0.05), (50, 0.06), (32, 0.08), (16, 0.12)]:
                glow = Image.new("RGB", scene.size)
                dy = int(radius * 0.75)
                ImageDraw.Draw(glow).ellipse(
                    (167 - radius, 111 - dy, 167 + radius, 111 + dy),
                    tuple(round(k * a) for k in (255, 179, 92)),
                )
                scene = ImageChops.add(scene, glow)
            ImageDraw.Draw(scene).rectangle((164, 102, 170, 103), cream)
            for r, a in [(10, 0.08), (6, 0.12), (3, 0.2)]:
                glow = Image.new("RGB", scene.size)
                dy = round(r * 0.7)
                ImageDraw.Draw(glow).ellipse(
                    (x - r, y + 3 - dy, x + r, y + 3 + dy),
                    tuple(round(k * a) for k in (143, 243, 255)),
                )
                scene = ImageChops.add(scene, glow)
        preview.paste(scene, (184 * i, 0))
    preview.resize((2928, 1280), Image.Resampling.NEAREST).save(
        ROOT / "docs/art/room-preview.png"
    )


proof()
