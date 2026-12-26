#!/usr/bin/env python3
"""Turns a heading painting (art/bg/<name>.png) into the picture the web app shows.
Does: crops and shapes one painting for PageHero. Reads: art/bg/<name>.png (local, git-ignored). Writes: the output path you give.

    python3 tools/art/hero.py art/bg/hero-lead.png apps/ui/public/hero-lead.jpg [top]

`top` is the share of any extra height cut from the top (default 0.5). Portraits use 0.1 so heads stay in.

Every painting comes back with its own dark margin of a different size, so the same heading looked
different from page to page. This cuts each one down to its painted area and to one fixed shape, so
the PageHero component can treat them all alike and do the fading itself. Needs Pillow.
"""
import sys
from PIL import Image, ImageFilter

SHAPE = 2.6          # width / height of every heading picture
WIDTH = 2000
LIT = 7              # how far above the margin colour a row or column must be to count as painted
INSET = 0.0          # the component does the fading; nothing more is cut


def painted_box(img):
    grey = img.convert("L").filter(ImageFilter.GaussianBlur(6))
    w, h = grey.size
    ground = max(grey.getpixel(p) for p in [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)])
    cols = grey.resize((w, 1), Image.BOX).load()
    rows = grey.resize((1, h), Image.BOX).load()
    # a column or row belongs to the painting when its average is clearly lighter than the margin
    xs = [x for x in range(w) if cols[x, 0] > ground + LIT]
    ys = [y for y in range(h) if rows[0, y] > ground + LIT]
    return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1


def main(src, out, top=0.5):
    img = Image.open(src).convert("RGB")
    l, t, r, b = painted_box(img)
    dx, dy = (r - l) * INSET, (b - t) * INSET
    l, t, r, b = l + dx, t + dy, r - dx, b - dy
    w, h = r - l, b - t
    if w / h > SHAPE:                       # too wide: cut both sides evenly
        cut = (w - h * SHAPE) / 2
        l, r = l + cut, r - cut
    else:                                   # too tall: cut top and bottom evenly
        cut = h - w / SHAPE
        t, b = t + cut * top, b - cut * (1 - top)
    img = img.crop((round(l), round(t), round(r), round(b))).resize((WIDTH, round(WIDTH / SHAPE)), Image.LANCZOS)
    img.save(out, quality=92, optimize=True, progressive=True, subsampling=0)
    print(f"{out}: painted area {round(w)}x{round(h)} of {Image.open(src).size}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.5)
