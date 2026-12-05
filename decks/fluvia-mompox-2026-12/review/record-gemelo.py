#!/usr/bin/env python3
"""Record Mompox flood twin walkthrough (1280×800) via Playwright + MapLibre API."""
from __future__ import annotations

import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
URL = "https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/?flood=0"
RAW_WEBM = ASSETS / "gemelo-walkthrough-raw.webm"
MP4 = ASSETS / "gemelo-walkthrough.mp4"
WEBM = ASSETS / "gemelo-walkthrough.webm"
POSTER = ASSETS / "gemelo-walkthrough-poster.jpg"
DURATION_S = 22

GL_ARGS = [
    "--no-sandbox",
    "--use-angle=swiftshader",
    "--use-gl=swiftshader",
    "--enable-unsafe-swiftshader",
    "--autoplay-policy=no-user-gesture-required",
]

ORBIT_JS = """
() => {
  const map = window.__mompoxMap;
  const ctl = window.__mompoxMapCtl;
  if (!map || !ctl) return { ok: false, reason: "missing map or ctl" };
  if (window.__mompoxOrbitTimer) {
    clearInterval(window.__mompoxOrbitTimer);
    window.__mompoxOrbitTimer = null;
  }
  ctl.stopRotate && ctl.stopRotate();
  ctl.flyMagdalena();
  const durationMs = %d;
  const waitFly = () => new Promise((resolve) => {
    const start = performance.now();
    const tick = () => {
      if (performance.now() - start > 2800) return resolve();
      requestAnimationFrame(tick);
    };
    tick();
  });
  return waitFly().then(() => {
    const startBearing = map.getBearing();
    const startPitch = map.getPitch();
    const startZoom = map.getZoom();
  ctl.setFloodLevel(0);
    const slider = document.getElementById("flood-slider");
    const setSlider = (lv) => {
      if (!slider) return;
      slider.value = String(lv);
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    };
    setSlider(0);
    const t0 = performance.now();
    window.__mompoxOrbitTimer = setInterval(() => {
      const t = Math.min(1, (performance.now() - t0) / durationMs);
      map.setBearing(startBearing + t * 360);
      map.setPitch(startPitch);
      map.setZoom(startZoom);
      let lv = 0;
      if (t < 0.12) lv = 0;
      else if (t < 0.45) lv = Math.min(2, Math.round(((t - 0.12) / 0.33) * 2));
      else if (t < 0.78) lv = 2;
      else lv = Math.max(0, Math.round(2 - ((t - 0.78) / 0.22) * 2));
      ctl.setFloodLevel(lv);
      setSlider(lv);
      if (t >= 1) {
        clearInterval(window.__mompoxOrbitTimer);
        window.__mompoxOrbitTimer = null;
        map.setBearing(startBearing);
        ctl.setFloodLevel(0);
        setSlider(0);
      }
    }, 50);
    return { ok: true, startBearing, startPitch, startZoom };
  });
}
""" % (DURATION_S * 1000,)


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

    print(
        "Controls: __mompoxMapCtl.flyMagdalena(), setFloodLevel(0–3), map.setBearing(); "
        "#flood-slider 0–3 m; btn-rotate uses built-in spin (not used — manual 360° orbit)."
    )

    mid_poster = [False]

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=GL_ARGS)
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            record_video_dir=str(tmp_video),
            record_video_size={"width": 1280, "height": 800},
            color_scheme="light",
            device_scale_factor=1,
        )
        page = context.new_page()
        page.goto(URL, wait_until="networkidle", timeout=180000)
        page.wait_for_timeout(3500)
        page.evaluate(ORBIT_JS)
        # poster at mid-orbit (~11 s)
        for _ in range(int(DURATION_S * 10)):
            page.wait_for_timeout(100)
            if not mid_poster[0] and _ >= int(DURATION_S * 5):
                page.screenshot(path=str(POSTER), type="jpeg", quality=88)
                mid_poster[0] = True
        page.wait_for_timeout(500)

        video_path = page.video.path() if page.video else None
        context.close()
        browser.close()

    if not mid_poster[0]:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-ss",
                str(DURATION_S / 2),
                "-i",
                str(video_path or MP4),
                "-vframes",
                "1",
                "-q:v",
                "2",
                str(POSTER),
            ],
            check=False,
        )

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
    wb = WEBM.stat().st_size / (1024 * 1024)
    print(f"MP4: {MP4} ({mb:.2f} MB)")
    print(f"WEBM: {WEBM} ({wb:.2f} MB)")
    if mb > 4:
        print("WARNING: MP4 exceeds 4 MB target")
    if wb > 5:
        print("WARNING: WEBM exceeds 5 MB target")
    print(f"Poster: {POSTER}")


if __name__ == "__main__":
    main()