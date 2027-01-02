"""Draw the subject icons and recolor the jaguar for dark surfaces, where CSS filters and tints are not portable."""
from pathlib import Path

from PIL import Image, ImageDraw

base = Path(__file__).resolve().parent
out = base / "src" / "assets"
SCALE = 8


def jaguar(name):
    image = Image.open(base.parent / "public" / "zete" / f"{name}.png").convert("RGBA")
    image.quantize(64).save(out / f"{name}.png", optimize=True)
    pixels = image.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = pixels[x, y]
            if b > r and b > g:
                pixels[x, y] = (163, 180, 255, a)
    image.quantize(64).save(out / f"{name}-night.png", optimize=True)


def icon(name, color, draw):
    size = 24 * SCALE
    image = Image.new("RGBA", (size, size), color[:3] + (0,))
    pen = ImageDraw.Draw(image)
    draw(image, lambda *points: stroke(pen, points, color), color)
    image.resize((96, 96), Image.LANCZOS).save(out / f"{name}.png", optimize=True)


def stroke(pen, points, color):
    scaled = [(x * SCALE, y * SCALE) for x, y in points]
    pen.line(scaled, fill=color, width=2 * SCALE, joint="curve")
    for x, y in (scaled[0], scaled[-1]):
        pen.ellipse((x - SCALE, y - SCALE, x + SCALE, y + SCALE), fill=color)


def curve(*p):
    """Sample a quadratic (3 points) or cubic (4 points) Bezier curve."""
    steps = [i / 32 for i in range(33)]
    if len(p) == 3:
        weights = lambda t: ((1 - t) ** 2, 2 * t * (1 - t), t * t)
    else:
        weights = lambda t: ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
    return [tuple(sum(w * q[axis] for w, q in zip(weights(t), p)) for axis in (0, 1)) for t in steps]


def pi(_, line, __):
    line((4, 7), (20, 7))
    line((5, 7), (5, 9))
    line((10, 7), (10, 13), *curve((10, 13), (10, 17), (7, 18)))
    line((16, 7), (16, 16), *curve((16, 16), (16, 19), (20, 17)))


def atom(image, _, color):
    for angle in (44, -44):
        layer = Image.new("RGBA", image.size, color[:3] + (0,))
        ImageDraw.Draw(layer).ellipse([v * SCALE for v in (1, 7.8, 23, 16.2)], outline=color, width=2 * SCALE)
        image.alpha_composite(layer.rotate(-angle, Image.BICUBIC))
    ImageDraw.Draw(image).ellipse([v * SCALE for v in (10.4, 10.4, 13.6, 13.6)], fill=color)


def flask(_, line, __):
    line((8, 3), (16, 3))
    line((10, 3), (10, 10), (4, 19), *curve((4, 19), (3, 21), (6, 21)), (18, 21), *curve((18, 21), (21, 21), (20, 19)), (14, 10), (14, 3))
    line(*curve((7, 15), (9, 14), (12, 15)), *curve((12, 15), (15, 16), (17, 15)))


def leaf(_, line, __):
    line((4, 21), (15, 10))
    line(*curve((6, 18), (0, 5), (15, 7), (20, 3)), *curve((20, 3), (21, 12), (20, 23), (6, 18)))


def poly(image, points, color):
    ImageDraw.Draw(image).polygon([(x * SCALE, y * SCALE) for x, y in points], fill=color)


def box(image, area, radius, color, width=0):
    shape = [v * SCALE for v in area]
    look = {"outline": color, "width": width * SCALE} if width else {"fill": color}
    ImageDraw.Draw(image).rounded_rectangle(shape, radius * SCALE, **look)


def house(image, line, color):
    roof = [(12, 3), (21.2, 10.8), (19, 10.8), (19, 20), (14.3, 20), (14.3, 14), (9.7, 14), (9.7, 20), (5, 20), (5, 10.8), (2.8, 10.8)]
    poly(image, roof, color)
    line(*roof, roof[0])


def book(image, line, color):
    for side in (1, -1):
        x = lambda v: 12 + side * v
        page = [(x(1.2), 6.5), *curve((x(1.2), 6.5), (x(5), 3.6), (x(10), 4.6)), (x(10), 18), *curve((x(10), 18), (x(5), 17), (x(1.2), 20))]
        poly(image, page, color)


def clipboard(image, line, color):
    box(image, (4, 4, 20, 22), 3.5, color)
    box(image, (7.5, 1.5, 16.5, 7), 2, CLEAR)
    box(image, (8.5, 2, 15.5, 6), 1.6, color)
    for y in (11, 14.3, 17.6):
        box(image, (7.5, y, 16.5, y + 1.6), 0.8, CLEAR)


def pencil(image, line, color):
    poly(image, [(3, 21), (4.6, 15.4), (14.6, 5.4), (18.6, 9.4), (8.6, 19.4)], color)
    poly(image, [(15.9, 4.1), (17, 3), (21, 7), (19.9, 8.1)], color)
    line((17.4, 4), (20, 6.6))


def bars(image, _, color):
    for left, top in ((3, 13), (9.5, 8), (16, 3)):
        box(image, (left, top, left + 5, 21), 1.6, color)


def sliders(image, line, color):
    for y, x in ((6.5, 15.5), (17.5, 8.5)):
        line((3, y), (21, y))
        ImageDraw.Draw(image).ellipse([v * SCALE for v in (x - 3.4, y - 3.4, x + 3.4, y + 3.4)], fill=color)


def person(image, _, color):
    pen = ImageDraw.Draw(image)
    pen.ellipse([v * SCALE for v in (7.6, 3, 16.4, 11.8)], fill=color)
    pen.pieslice([v * SCALE for v in (3.4, 13.4, 20.6, 29)], 180, 360, fill=color)


def document(image, line, color):
    poly(image, [(5, 3.5), (13, 3.5), (19, 9.5), (19, 20.5), (5, 20.5)], color)
    line((5.5, 3.5), (13, 3.5), (18.5, 9), (18.5, 20.5), (5.5, 20.5), (5.5, 3.5))
    for y in (12, 15.4):
        box(image, (8, y, 16, y + 1.6), 0.8, CLEAR)


def sparkle(image, _, color):
    for cx, cy, r in ((10, 13, 9), (19, 5, 4.4)):
        tips = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
        edge = [p for a, b in zip(tips, tips[1:] + tips[:1]) for p in curve(a, (cx, cy), b)]
        poly(image, edge, color)


def calendar(image, _, color):
    box(image, (3, 4.5, 21, 21), 3.6, color)
    for x in (7.5, 14.7):
        box(image, (x, 2, x + 1.8, 7), 0.9, color)
    for x in (6.6, 10.9, 15.2):
        for y in (11, 15.4):
            box(image, (x, y, x + 2.2, y + 2.2), 0.7, CLEAR)


def check(_, line, __):
    line((4.5, 12.5), (10, 18), (19.5, 6.5))


def up(_, line, __):
    line((12, 20), (12, 4.5))
    line((5, 11), (12, 4), (19, 11))


def minus(_, line, __):
    line((5, 12), (19, 12))


def plus(_, line, __):
    line((5, 12), (19, 12))
    line((12, 5), (12, 19))


def sprite():
    """One row per color, one column per icon. Keep both lists in step with Icon.tsx."""
    icons = [house, book, clipboard, pencil, bars, sliders, person, document, sparkle, calendar, check, up, minus, plus]
    tones = ["#000000", "#ffffff", "#0f22a8", "#a3b4ff", "#765000", "#ffd75a", "#b01560", "#ff9fca", "#00633f", "#58d6a0"]
    sheet = Image.new("RGBA", (72 * len(icons), 72 * len(tones)), CLEAR)
    for column, draw in enumerate(icons):
        image = Image.new("RGBA", (24 * SCALE, 24 * SCALE), CLEAR)
        pen = ImageDraw.Draw(image)
        draw(image, lambda *points: stroke(pen, points, (0, 0, 0, 255)), (0, 0, 0, 255))
        alpha = image.getchannel("A").resize((72, 72), Image.LANCZOS)
        for row, tone in enumerate(tones):
            tile = Image.new("RGBA", (72, 72), tone)
            tile.putalpha(alpha)
            sheet.paste(tile, (72 * column, 72 * row))
    sheet.quantize(256, method=Image.Quantize.FASTOCTREE).save(out / "icons.png", optimize=True)


def celebration():
    """The site's 16 frames, small enough to travel inside the bundle."""
    image = Image.open(base.parent / "public" / "zete" / "sheet.png").convert("RGBA").resize((720, 720), Image.LANCZOS)
    image.quantize(48).save(out / "cheer.png", optimize=True)
    pixels = image.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = pixels[x, y]
            if b > r and b > g:
                pixels[x, y] = (163, 180, 255, a)
    image.quantize(48).save(out / "cheer-night.png", optimize=True)


WHITE, CLEAR = (255, 255, 255, 255), (0, 0, 0, 0)
for mood in ("focus", "proud", "curious", "rest"):
    jaguar(mood)
icon("matematica", WHITE, pi)
icon("fisica", WHITE, atom)
icon("quimica", WHITE, flask)
icon("biologia", WHITE, leaf)
sprite()
celebration()
