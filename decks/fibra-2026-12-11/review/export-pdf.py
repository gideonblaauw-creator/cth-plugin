#!/usr/bin/env python3
"""Export fibra-2026-12-11.pdf at 1920×1080, one page per slide."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"
PDF_OUT = ROOT / "fibra-2026-12-11.pdf"
PNG_DIR = ROOT / "review" / "slides"


def ensure_deps():
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
        subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])
    try:
        import img2pdf  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "img2pdf", "-q"])


def main():
    ensure_deps()
    import img2pdf
    from playwright.sync_api import sync_playwright

    PNG_DIR.mkdir(parents=True, exist_ok=True)
    url = INDEX.as_uri()

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox", "--disable-gpu"])
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(url, wait_until="networkidle")
        page.emulate_media(media="screen")
        page.evaluate(
            """() => {
              document.body.classList.remove('reader-mode');
              document.body.style.margin = '0';
              document.body.style.overflow = 'visible';
              document.querySelector('.deck-topbar').style.display = 'none';
              document.querySelector('.deck-chrome-bottom').style.display = 'none';
              document.querySelector('.pdf-dl-fixed').style.display = 'none';
              const vp = document.querySelector('.deck-viewport');
              vp.style.cssText = 'position:static;width:1920px;height:1080px;overflow:visible;display:block;padding:0;';
              const frame = document.querySelector('.deck-frame');
              frame.style.cssText = 'width:1920px;height:1080px;position:relative;';
              const stage = document.querySelector('.deck-stage');
              stage.style.cssText = 'position:relative;width:1920px;height:1080px;transform:none;';
              const deck = document.querySelector('.deck');
              deck.style.cssText = 'position:relative;width:1920px;height:1080px;';
            }"""
        )
        slides = page.locator(".deck .slide")
        count = slides.count()
        if count < 1:
            raise SystemExit("No slides found")
        paths = []
        for i in range(count):
            page.evaluate(
                """(idx) => {
                  document.querySelectorAll('.deck .slide').forEach((s, j) => {
                    const on = j === idx;
                    s.style.display = on ? 'flex' : 'none';
                    s.style.position = on ? 'relative' : 'absolute';
                    s.style.inset = on ? 'auto' : '0';
                    s.classList.toggle('active', on);
                  });
                }""",
                i,
            )
            out = PNG_DIR / f"slide-{i + 1:02d}.png"
            slides.nth(i).screenshot(path=str(out))
            paths.append(out)
            print("wrote", out)
        # 1920×1080 screenshots at 96 CSS px → 1440×810 pt
        layout = img2pdf.get_layout_fun((1440, 810))
        with open(PDF_OUT, "wb") as f:
            f.write(img2pdf.convert([str(p) for p in paths], layout_fun=layout))
        print("wrote", PDF_OUT, f"({count} pages)")
        browser.close()


if __name__ == "__main__":
    main()