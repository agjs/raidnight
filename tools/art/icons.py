#!/usr/bin/env python3
"""Does: turns a painted icon sheet into the picture the app shows. Reads: art/ui/<sheet>.png (local, git-ignored). Writes: the output path you give.
Turn a painted icon sheet into the picture the app shows: the dark ground made see-through, so an icon sits
on any surface (the dark page or an ivory button), and the sheet scaled to a set width.

  python3 tools/art/icons.py art/ui/<sheet>.png apps/ui/public/<sheet>.png [width]

Needs Pillow. The ground is whatever colour the sheet's corners have; a pixel is kept by how far it is from it.
"""
import sys
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 768
im = Image.open(src).convert("RGB")
ground = im.getpixel((2, 2))
px = im.load()
alpha = Image.new("L", im.size)
ap = alpha.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b = px[x, y]
        far = max(abs(r - ground[0]), abs(g - ground[1]), abs(b - ground[2]))
        # fully see-through near the ground colour, solid a little way from it
        ap[x, y] = max(0, min(255, (far - 10) * 9))
im.putalpha(alpha)
im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
im.save(out, optimize=True)
print(f"wrote {out}: {im.size[0]}x{im.size[1]}")
