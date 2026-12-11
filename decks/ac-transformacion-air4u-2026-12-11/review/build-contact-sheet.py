#!/usr/bin/env python3
"""Build review/contact-sheet.png from review/slide-NN.png captures."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
slides = sorted(ROOT.glob("slide-*.png"))
if not slides:
    raise SystemExit("No slide-*.png files in review/")
imgs = [Image.open(p) for p in slides]
w, h = imgs[0].size
cols, rows = 4, 3
gap = 8
bg = (244, 247, 250)
sheet = Image.new("RGB", (cols * w + (cols + 1) * gap, rows * h + (rows + 1) * gap), bg)
for i, im in enumerate(imgs):
    r, c = divmod(i, cols)
    sheet.paste(im, (gap + c * (w + gap), gap + r * (h + gap)))
out = ROOT / "contact-sheet.png"
sheet.save(out)
print(f"contact-sheet: {out} ({sheet.size[0]}x{sheet.size[1]}, {len(imgs)} slides)")