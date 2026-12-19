"""Shared placement proof for the atlas and bedroom generators."""

import json
from PIL import Image, ImageDraw, ImageChops

ink = "#1a1424"
cream = "#ffedc2"
gold = "#ffc460"
wood_line = "#93503e"


def proof(art, layers):
    sheet = Image.open(art / "character.png")
    frames = json.loads((art / "character.json").read_text())["frames"]
    preview = Image.new("RGB", (916, 644), ink)
    details = Image.new("RGB", (600, 320), ink)
    for i, (name, x, y) in enumerate(
        [
            ("stretch", 88, 161),
            ("desk", 136, 151),
            ("read", 103, 130),
            ("guitar", 119, 214),
            ("meditate", 90, 206),
            ("generic", 101, 150),
            ("walk-left", 68, 274),
            ("run", 119, 277),
            ("exhausted", 88, 161),
            ("bed", 34, 105),
        ]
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
            d.line((u + 1, v + 3, u + 5, v + 3), wood_line)
            d.line((u + 1, v + 5, u + 3, v + 5), wood_line)
        f = frames[name][1 if name in ("run", "walk-left") else 0]
        u, v = f["x"], f["y"]
        scene.alpha_composite(
            sheet.crop((u, v, u + f["w"], v + f["h"])), (x - f["ax"], y - f["ay"])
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
                    (x - r, y + 6 - dy, x + r, y + 6 + dy),
                    tuple(round(k * a) for k in (143, 243, 255)),
                )
                scene = ImageChops.add(scene, glow)
        preview.paste(scene, (184 * (i % 5), 324 * (i // 5)))
        left = max(0, min(60, x - 60))
        top = max(0, min(160, y - 88))
        details.paste(
            scene.crop((left, top, left + 120, top + 160)),
            (120 * (i % 5), 160 * (i // 5)),
        )
    return preview, details
