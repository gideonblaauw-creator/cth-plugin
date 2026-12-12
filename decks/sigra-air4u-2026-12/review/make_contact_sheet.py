#!/usr/bin/env python3
from pathlib import Path
from PIL import Image
import sys

review = Path(__file__).resolve().parent
subdir = sys.argv[1] if len(sys.argv) > 1 else ""
base = review / subdir if subdir else review
slides = sorted(base.glob("slide-*.png"))
if not slides:
    raise SystemExit("No slide-*.png in " + str(base))
tile_w, tile_h = 360, 202
cols = 4
rows = (len(slides) + cols - 1) // cols
gap = 4
canvas = Image.new(
    "RGB",
    (cols * (tile_w + gap) + gap, rows * (tile_h + gap) + gap),
    "white",
)
for i, path in enumerate(slides):
    im = Image.open(path).convert("RGB")
    im = im.resize((tile_w, tile_h), Image.Resampling.LANCZOS)
    c, r = i % cols, i // cols
    x = gap + c * (tile_w + gap)
    y = gap + r * (tile_h + gap)
    canvas.paste(im, (x, y))
out_name = "contact-sheet-en.png" if subdir == "en" else "contact-sheet.png"
out = review / out_name
canvas.save(out)
print(out, len(slides), "slides")