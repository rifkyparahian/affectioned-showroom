"""
Fix the three white garments on the cream sweep.

White fabric and the brand's cream background are the same colour in places, so
a colour key cannot separate them — the fill walks straight through the fabric.
Two honest fixes instead:

* never-ending-tee / white-henley-tee : the brand's own alpha cutouts already
  exist in the studio catalogue (Asset 14 / Asset 8), so use those.
* kindness-tee-white : shot on the identical rig as the black colourway, so the
  black tee's silhouette is lifted and applied to the white photo.
"""
from PIL import Image, ImageDraw, ImageFilter
import os

SRC = os.path.expanduser("~/aff-store")
CAT = os.path.expanduser("~/aff-catalog")
OUT = os.path.expanduser("~/affectioned-showroom/public/garments")


def save(im: Image.Image, slug: str):
    a = im.getchannel("A").point(lambda v: 255 if v > 24 else 0)
    im = im.crop(a.getbbox())
    w, h = im.size
    im = im.resize((520, round(h * 520 / w)), Image.LANCZOS)
    im.save(f"{OUT}/{slug}-520.webp", "WEBP", quality=90, method=6)
    print(f"{slug:26s} {im.size} ratio {im.size[0] / im.size[1]:.3f}")


def from_catalog(png: str, slug: str):
    im = Image.open(os.path.join(CAT, png)).convert("RGBA")
    # some exports carry a faint matte; clean it up a little
    a = im.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    im.putalpha(a)
    save(im, slug)


def silhouette_from(alpha_src_slug: str, target_slug: str):
    """Re-use the mask of a colourway shot on the same rig."""
    from PIL import ImageDraw as D

    src = Image.open(os.path.join(SRC, f"{alpha_src_slug}.jpg")).convert("RGB")
    target = Image.open(os.path.join(SRC, f"{target_slug}.jpg")).convert("RGB")
    if src.size != target.size:
        target = target.resize(src.size, Image.LANCZOS)

    w, h = src.size
    px = src.load()
    br, bgc, bb = px[1, 1]
    mask = Image.new("L", (w, h), 0)
    mp = mask.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if abs(r - br) + abs(g - bgc) + abs(b - bb) < 12:
                mp[x, y] = 255
    for seed in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if mask.getpixel(seed) == 255:
            D.floodfill(mask, seed, 128, thresh=2)
    alpha = mask.point(lambda v: 0 if v == 128 else 255)
    alpha = alpha.filter(ImageFilter.MedianFilter(7))
    alpha = alpha.filter(ImageFilter.MinFilter(9))
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.0))

    out = target.convert("RGBA")
    out.putalpha(alpha)
    save(out, target_slug)


if __name__ == "__main__":
    from_catalog("Asset 14.png", "never-ending-tee")
    silhouette_from("selective-kindness-tee-black", "kindness-tee-white")
