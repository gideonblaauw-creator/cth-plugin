#!/usr/bin/env python3
"""Programmatic white-margin QA for Desk Brief page PNGs (150 DPI).

Canonical spec: docs/standards/DESK-BRIEF-PROTOCOL.md §8
"""
from __future__ import annotations

import sys
from pathlib import Path

Y0 = 320
Y1 = 1550
MARGIN_BAND = 100  # ~20mm at 150 DPI (118px); require white through x=100
WHITE = 250


def verify_png(path: Path) -> tuple[bool, int, int, str | None]:
    from PIL import Image

    img = Image.open(path).convert("RGB")
    w, h = img.size
    y_end = min(Y1, h)
    pixels = img.load()
    min_nw = w
    max_nw = -1

    for y in range(Y0, y_end):
        for x in range(w):
            r, g, b = pixels[x, y]
            if r < WHITE or g < WHITE or b < WHITE:
                min_nw = min(min_nw, x)
                max_nw = max(max_nw, x)

    for y in range(Y0, y_end):
        for x in range(0, MARGIN_BAND + 1):
            r, g, b = pixels[x, y]
            if r < WHITE or g < WHITE or b < WHITE:
                return False, min_nw, max_nw, f"left margin non-white at ({x},{y}) rgb=({r},{g},{b})"
        for x in range(w - MARGIN_BAND - 1, w):
            r, g, b = pixels[x, y]
            if r < WHITE or g < WHITE or b < WHITE:
                return False, min_nw, max_nw, f"right margin non-white at ({x},{y}) rgb=({r},{g},{b})"

    if max_nw < 0:
        return False, min_nw, max_nw, "no content pixels found in body zone (unexpected)"

    return True, min_nw, max_nw, None


def main(argv: list[str]) -> int:
    paths = [Path(p) for p in argv[1:]]
    if not paths:
        print("usage: verify-desk-brief-margins.py page1.png [page2.png ...]", file=sys.stderr)
        return 2

    failed = False
    for path in paths:
        ok, min_x, max_x, err = verify_png(path)
        label = path.name
        if ok:
            print(f"{label}: PASS min_nonwhite_x={min_x} max_nonwhite_x={max_x} size={path.stat().st_size}")
        else:
            failed = True
            print(f"{label}: FAIL min_nonwhite_x={min_x} max_nonwhite_x={max_x} — {err}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))