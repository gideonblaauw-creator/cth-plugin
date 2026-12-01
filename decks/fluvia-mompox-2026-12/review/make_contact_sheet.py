#!/usr/bin/env python3
import sys
from pathlib import Path
from PIL import Image

review = Path(__file__).resolve().parent
lang = (sys.argv[1] if len(sys.argv) > 1 else "es").lower()
pattern = f"slide-{lang}-*.png" if (review / f"slide-{lang}-01.png").exists() else "slide-*.png"
slides = sorted(review.glob(pattern))
if not slides:
    raise SystemExit("Run pdftoppm first")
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
out = review / ("contact-sheet-en.png" if lang == "en" else "contact-sheet.png")
canvas.save(out)
print(out, len(slides), "slides")