#!/usr/bin/env python3
"""Crop letterhead bands, export AC Transformación Desk Brief HTML to A4 PDF.

Canonical layout: docs/standards/DESK-BRIEF-PROTOCOL.md
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

RUN_DIR = Path(__file__).resolve().parent
BRAND = RUN_DIR / "brand-assets"
HTML = RUN_DIR / "AC_Transformacion_Desk_Brief.html"
PDF = RUN_DIR / "AC-06-AC-Transformacion-Desk-Brief.pdf"

HEADER_SRC = BRAND / "CTH_header.png"
FOOTER_SRC = BRAND / "CTH_footer.png"
HEADER_BAND = BRAND / "CTH_header_band.png"
FOOTER_BAND = BRAND / "CTH_footer_band.png"

# Full-page letterhead PNGs: artwork only in top/bottom strips (see Gideon 10 Dec layout review).
HEADER_CROP = (0, 0, 1275, 290)
FOOTER_CROP = (0, 1595, 1275, 1650)


def ensure_pillow() -> None:
    try:
        from PIL import Image  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow", "-q"])


def crop_letterhead_bands() -> None:
    ensure_pillow()
    from PIL import Image

    if not HEADER_SRC.is_file() or not FOOTER_SRC.is_file():
        raise FileNotFoundError(f"Missing letterhead sources in {BRAND}")

    header = Image.open(HEADER_SRC)
    header.crop(HEADER_CROP).save(HEADER_BAND, optimize=True)

    footer = Image.open(FOOTER_SRC)
    footer.crop(FOOTER_CROP).save(FOOTER_BAND, optimize=True)

    print(f"Wrote {HEADER_BAND.name} ({HEADER_BAND.stat().st_size} bytes)")
    print(f"Wrote {FOOTER_BAND.name} ({FOOTER_BAND.stat().st_size} bytes)")


def ensure_playwright() -> None:
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
        subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])


def rasterize_pages() -> list[Path]:
    prefix = RUN_DIR / "qa-page"
    subprocess.run(
        ["pdftoppm", "-png", "-r", "150", str(PDF), str(prefix)],
        check=True,
    )
    pages = sorted(RUN_DIR.glob("qa-page-*.png"))
    for i, src in enumerate(pages, start=1):
        dest = RUN_DIR / f"AC-06-AC-Transformacion-Desk-Brief-page{i}.png"
        dest.write_bytes(src.read_bytes())
    for src in pages:
        src.unlink(missing_ok=True)
    return [RUN_DIR / f"AC-06-AC-Transformacion-Desk-Brief-page{i}.png" for i in range(1, len(pages) + 1)]


def verify_margins(pngs: list[Path]) -> None:
    script = RUN_DIR / "verify-desk-brief-margins.py"
    cmd = [sys.executable, str(script), *[str(p) for p in pngs]]
    subprocess.run(cmd, check=True)


def export_pdf() -> None:
    if not HTML.is_file():
        raise FileNotFoundError(f"Missing HTML: {HTML}")
    ensure_playwright()
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-gpu"])
        page = browser.new_page()
        page.goto(HTML.as_uri(), wait_until="networkidle")
        # Top/bottom clearance comes from page-shell thead/tfoot spacers in HTML.
        page.pdf(
            path=str(PDF),
            format="A4",
            print_background=True,
            prefer_css_page_size=True,
            margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
        )
        browser.close()
    print(PDF)


def main() -> int:
    try:
        crop_letterhead_bands()
        export_pdf()
        before = PDF.stat().st_size
        pngs = rasterize_pages()
        print(f"PDF bytes: {before}")
        verify_margins(pngs)
    except Exception as exc:
        print(exc, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())