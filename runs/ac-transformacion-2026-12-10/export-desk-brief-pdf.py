#!/usr/bin/env python3
"""Export AC Transformación Desk Brief HTML to PDF (A4) via Playwright."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

RUN_DIR = Path(__file__).resolve().parent
HTML = RUN_DIR / "AC_Transformacion_Desk_Brief.html"
PDF = RUN_DIR / "AC-06-AC-Transformacion-Desk-Brief.pdf"


def ensure_playwright() -> None:
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
        subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])


def main() -> int:
    if not HTML.is_file():
        print(f"Missing HTML: {HTML}", file=sys.stderr)
        return 1
    ensure_playwright()
    from playwright.sync_api import sync_playwright

    url = HTML.as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-gpu"])
        page = browser.new_page()
        page.goto(url, wait_until="networkidle")
        page.pdf(
            path=str(PDF),
            format="A4",
            print_background=True,
            prefer_css_page_size=True,
            margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
        )
        browser.close()
    print(PDF)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())