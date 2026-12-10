#!/usr/bin/env python3
"""Pillow composites for contact sheet (4×3) and interactive proof (2×2)."""
from __future__ import annotations

import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    import subprocess

    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow", "-q"])
    from PIL import Image

REVIEW = Path(__file__).resolve().parent
BG = (26, 36, 32)


def contact_sheet(slide_count: int = 11, cols: int = 4, rows: int = 3, out_w: int = 2400, out_h: int = 1012) -> Path:
    cell_w, cell_h = out_w // cols, out_h // rows
    canvas = Image.new("RGB", (out_w, out_h), BG)
    for i in range(slide_count):
        src = REVIEW / f"slide-{i + 1:02d}.png"
        if not src.is_file():
            raise FileNotFoundError(src)
        img = Image.open(src).convert("RGB")
        img = img.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        canvas.paste(img, (c * cell_w, r * cell_h))
    out = REVIEW / "contact-sheet.png"
    canvas.save(out, format="PNG", optimize=True)
    size = out.stat().st_size
    if size < 400_000:
        raise SystemExit(f"contact-sheet.png too small ({size} bytes); tiles may be broken")
    return out


def interactive_proof(names: list[str], out_w: int = 2400, out_h: int = 1350) -> Path:
    if len(names) != 4:
        raise ValueError("need exactly 4 proof images")
    cell_w, cell_h = out_w // 2, out_h // 2
    canvas = Image.new("RGB", (out_w, out_h), BG)
    for i, name in enumerate(names):
        src = REVIEW / name
        if not src.is_file():
            raise FileNotFoundError(src)
        img = Image.open(src).convert("RGB")
        img = img.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        r, c = divmod(i, 2)
        canvas.paste(img, (c * cell_w, r * cell_h))
    out = REVIEW / "interactive-proof.png"
    canvas.save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    contact_sheet()
    interactive_proof(
        [
            "proof-ecosystem.png",
            "proof-roadmap.png",
            "proof-op-drawer.png",
            "proof-es.png",
        ]
    )
    print("composites_ok")


if __name__ == "__main__":
    main()