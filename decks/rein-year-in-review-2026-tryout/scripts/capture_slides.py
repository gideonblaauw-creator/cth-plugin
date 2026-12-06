#!/usr/bin/env python3
"""Capture PNGs for each slide (ES default + EN for slides 0–2) via headless Chrome."""
from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist" / "index.html"
OUT = Path("/opt/cursor/artifacts/rein-yir-2026-slides")
OUT.mkdir(parents=True, exist_ok=True)

SLIDES = 9
EN_SLIDES = {0, 1, 2}


def shot(url: str, path: Path) -> None:
    subprocess.run(
        [
            "google-chrome-stable",
            "--headless",
            "--no-sandbox",
            "--disable-gpu",
            f"--window-size=1920,1080",
            f"--screenshot={path}",
            url,
        ],
        check=True,
        capture_output=True,
    )


def main() -> None:
    if not DIST.exists():
        raise SystemExit("Run tools/reveal/build.sh first")
    base = DIST.as_uri()
    for i in range(SLIDES):
        shot(f"{base}#/{i}", OUT / f"slide-{i+1:02d}-es.png")
    for i in sorted(EN_SLIDES):
        shot(f"{base}?lang=en#/{i}", OUT / f"slide-{i+1:02d}-en.png")
    print("wrote", OUT)


if __name__ == "__main__":
    main()