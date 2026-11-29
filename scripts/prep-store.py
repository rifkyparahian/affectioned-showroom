"""
AFFECTIONED — store product photos → garment cutouts for the rack.

The store (affectioned.com) shoots every product flat on the brand's cream
sweep (#F2F1EC). Keying it out has three traps, all handled here:

1. HALO — the sweep carries a soft shadow right around the garment, so a tight
   colour match leaves a cream rim. The flood fill therefore runs with a wide
   tolerance; a garment's own white print is interior, so it is never reached.
2. BLACK BLOTCHES — on a dark theme any transparent hole inside a garment shows
   the page colour through the fabric. Small enclosed holes get filled.
3. RAGGED EDGE — a 2-3px erode plus a light blur gives a clean silhouette.

Run: ~/.venv-aff/bin/python scripts/prep-store.py
"""

from PIL import Image, ImageDraw, ImageFilter
import os

SRC = os.path.expanduser("~/aff-store")
OUT = os.path.expanduser("~/affectioned-showroom/public/garments")
os.makedirs(OUT, exist_ok=True)

TOL = 12          # tight: a white henley's fabric is only ~29 away from the sweep
ERODE = 11        # px pulled inside (source res) — kills the lit rim on dark garments
BAND = 6          # px of edge whose colour is rebuilt from the garment interior
HOLE_MAX = 0.012  # enclosed pockets smaller than this fraction get filled


def fill_enclosed_holes(alpha: Image.Image) -> Image.Image:
    """Any transparent pocket that does not reach the image border is a hole
    (collar gaps, keyed-through creases) and must become opaque again."""
    w, h = alpha.size
    ap = alpha.load()
    holes = Image.new("L", (w, h), 0)
    hp = holes.load()
    seen = bytearray(w * h)
    limit = w * h * HOLE_MAX

    for y0 in range(h):
        for x0 in range(w):
            if seen[y0 * w + x0] or ap[x0, y0] != 0:
                continue
            stack = [(x0, y0)]
            seen[y0 * w + x0] = 1
            pocket = []
            touches_edge = False
            while stack:
                x, y = stack.pop()
                pocket.append((x, y))
                if x == 0 or y == 0 or x == w - 1 or y == h - 1:
                    touches_edge = True
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx]:
                        if ap[nx, ny] == 0:
                            seen[ny * w + nx] = 1
                            stack.append((nx, ny))
            if not touches_edge and len(pocket) <= limit:
                for x, y in pocket:
                    hp[x, y] = 255

    return Image.composite(Image.new("L", (w, h), 255), alpha, holes)


def key_background(path: str) -> Image.Image:
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    br, bgc, bb = px[1, 1]

    mask = Image.new("L", (w, h), 0)
    mp = mask.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if abs(r - br) + abs(g - bgc) + abs(b - bb) < TOL:
                mp[x, y] = 255

    # only the background connected to the border is really background
    for seed in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if mask.getpixel(seed) == 255:
            ImageDraw.floodfill(mask, seed, 128, thresh=2)

    alpha = mask.point(lambda v: 0 if v == 128 else 255)
    alpha = fill_enclosed_holes(alpha)
    alpha = alpha.filter(ImageFilter.MinFilter(ERODE))   # eat the halo

    # rebuild the colour of the outer band from the garment's own interior:
    # without this the cream sweep stays baked into the edge pixels and shows up
    # as a bright rim on a dark page
    inner = alpha.filter(ImageFilter.MinFilter(BAND * 2 + 1))
    band = alpha.point(lambda v: 255 if v == 255 else 0)
    band = Image.composite(
        band, Image.new("L", (w, h), 0), inner.point(lambda v: 0 if v == 255 else 255)
    )
    rgb = Image.composite(im.filter(ImageFilter.MedianFilter(9)), im, band)
    rgb = rgb.filter(ImageFilter.GaussianBlur(0.4))

    alpha = alpha.filter(ImageFilter.GaussianBlur(1.4))

    out = rgb.convert("RGBA")
    out.putalpha(alpha)
    return out


def trim(im: Image.Image) -> Image.Image:
    a = im.getchannel("A").point(lambda v: 255 if v > 24 else 0)
    bbox = a.getbbox()
    return im.crop(bbox) if bbox else im


def main():
    files = sorted(f for f in os.listdir(SRC) if f.lower().endswith((".jpg", ".jpeg", ".png")))
    print(f"{'slug':32s} {'size':>13s}  ratio")
    for f in files:
        slug = os.path.splitext(f)[0]
        im = trim(key_background(os.path.join(SRC, f)))
        w, h = im.size
        scale = 520 / w if w > 520 else 1.0
        resized = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
        resized.save(f"{OUT}/{slug}-520.webp", "WEBP", quality=90, method=6)
        print(f"{slug:32s} {w:5d}x{h:<7d} {w / h:.3f}")


if __name__ == "__main__":
    main()
