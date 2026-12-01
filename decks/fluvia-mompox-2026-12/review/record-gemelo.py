#!/usr/bin/env python3
"""Record 15–20s Mompox flood twin walkthrough (1280×800) via Playwright."""
from __future__ import annotations

import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
URL = "https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/?flood=2"
RAW_WEBM = ASSETS / "gemelo-walkthrough-raw.webm"
MP4 = ASSETS / "gemelo-walkthrough.mp4"
WEBM = ASSETS / "gemelo-walkthrough.webm"
POSTER = ASSETS / "gemelo-walkthrough-poster.jpg"
DURATION_S = 18


def ensure_playwright() -> None:
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
        subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])


def main() -> None:
    ensure_playwright()
    from playwright.sync_api import sync_playwright

    ASSETS.mkdir(parents=True, exist_ok=True)
    tmp_video = ASSETS / "_record_tmp"
    tmp_video.mkdir(exist_ok=True)

    note = "Orbit at flood level +2 m (?flood=2); page has no scripted water-rise animation in capture."
    print(note)

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--no-sandbox", "--disable-gpu", "--autoplay-policy=no-user-gesture-required"],
        )
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            record_video_dir=str(tmp_video),
            record_video_size={"width": 1280, "height": 800},
            color_scheme="light",
            device_scale_factor=1,
        )
        page = context.new_page()
        page.goto(URL, wait_until="networkidle", timeout=180000)
        page.wait_for_timeout(4000)

        canvas = page.locator("canvas").first
        if canvas.count():
            box = canvas.bounding_box()
            if box:
                cx = box["x"] + box["width"] * 0.55
                cy = box["y"] + box["height"] * 0.5
                page.mouse.move(cx, cy)
                page.mouse.down()
                steps = 36
                for i in range(steps):
                    angle = (i / steps) * 6.283
                    page.mouse.move(cx + 120 * __import__("math").cos(angle), cy + 40 * __import__("math").sin(angle))
                    page.wait_for_timeout(int((DURATION_S * 1000) / steps))
                page.mouse.up()
        else:
            page.wait_for_timeout(DURATION_S * 1000)

        page.screenshot(path=str(POSTER), type="jpeg", quality=88)
        video_path = page.video.path() if page.video else None
        context.close()
        browser.close()

    if not video_path or not Path(video_path).exists():
        raise SystemExit("Playwright did not produce a video file")

    Path(video_path).rename(RAW_WEBM)
    for old in tmp_video.glob("*"):
        old.unlink(missing_ok=True)
    tmp_video.rmdir()

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(RAW_WEBM),
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "28",
            "-pix_fmt",
            "yuv420p",
            "-an",
            "-movflags",
            "+faststart",
            str(MP4),
        ],
        check=True,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(RAW_WEBM),
            "-c:v",
            "libvpx-vp9",
            "-b:v",
            "0",
            "-crf",
            "35",
            "-an",
            str(WEBM),
        ],
        check=True,
    )
    RAW_WEBM.unlink(missing_ok=True)

    mb = MP4.stat().st_size / (1024 * 1024)
    print(f"MP4: {MP4} ({mb:.2f} MB)")
    if mb >= 8:
        raise SystemExit("MP4 exceeds 8 MB — re-encode with higher CRF")
    print(f"WEBM: {WEBM}")
    print(f"Poster: {POSTER}")


if __name__ == "__main__":
    main()