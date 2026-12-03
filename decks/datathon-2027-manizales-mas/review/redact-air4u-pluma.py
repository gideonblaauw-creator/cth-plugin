#!/usr/bin/env python3
"""Track plume centroid + heavy blur to hide moving map labels (air4u-pluma)."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

DECK = Path(__file__).resolve().parents[1]
RAW = Path("/tmp/air4u-raw.mp4")
OUT = DECK / "assets/video/air4u-pluma.mp4"
POSTER = DECK / "assets/video/air4u-pluma-poster.jpg"

CROP_BOTTOM = 230
OUT_W, OUT_H = 1280, 720
PAD_COLOR = (0, 37, 85)
BLUR_K = 55


def plume_contour(bgr: np.ndarray):
    h, w = bgr.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    warm = cv2.inRange(hsv, (0, 70, 70), (42, 255, 255))
    warm = cv2.morphologyEx(warm, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cnts, _ = cv2.findContours(warm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    best = None
    best_a = 0.0
    for c in cnts:
        a = cv2.contourArea(c)
        if a < 800 or a > h * w * 0.25:
            continue
        x, y, bw, bh = cv2.boundingRect(c)
        mx, my = x + bw // 2, y + bh // 2
        if mx < w * 0.12 or mx > w * 0.88 or my < h * 0.08 or my > h * 0.82:
            continue
        if a > best_a:
            best_a = a
            best = c
    if best is None:
        return None
    return best


def plume_label_mask(bgr: np.ndarray) -> np.ndarray:
    h, w = bgr.shape[:2]
    mask = np.zeros((h, w), dtype=np.uint8)
    c = plume_contour(bgr)
    if c is not None:
        x, y, bw, bh = cv2.boundingRect(c)
        pad_x, pad_top, pad_bot = 70, 55, int(bh * 0.9) + 120
        x0 = max(0, x - pad_x)
        y0 = max(0, y - pad_top)
        x1 = min(w, x + bw + pad_x)
        y1 = min(h, y + bh + pad_bot)
        cv2.rectangle(mask, (x0, y0), (x1, y1), 255, -1)
    return mask


def white_callout_mask(bgr: np.ndarray) -> np.ndarray:
    h, w = bgr.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, (0, 0, 215), (180, 55, 255))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    out = np.zeros((h, w), dtype=np.uint8)
    for c in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]:
        x, y, bw, bh = cv2.boundingRect(c)
        area = bw * bh
        if area < 3500 or area > 90000 or bh < 35:
            continue
        if bw / max(bh, 1) < 1.2:
            continue
        cv2.rectangle(out, (x - 16, y - 16), (x + bw + 16, y + bh + 16), 255, -1)
    return out


def apply_blur_mask(bgr: np.ndarray, mask: np.ndarray) -> None:
    if not mask.any():
        return
    k = BLUR_K if BLUR_K % 2 else BLUR_K + 1
    blurred = cv2.GaussianBlur(bgr, (k, k), 0)
    m3 = cv2.merge([mask, mask, mask])
    np.copyto(bgr, np.where(m3 > 0, blurred, bgr))


def bright_glyph_mask(bgr: np.ndarray) -> np.ndarray:
    h, w = bgr.shape[:2]
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    _, t = cv2.threshold(gray, 232, 255, cv2.THRESH_BINARY)
    t = cv2.morphologyEx(t, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    t = cv2.morphologyEx(t, cv2.MORPH_CLOSE, np.ones((5, 3), np.uint8))
    out = np.zeros((h, w), dtype=np.uint8)
    for c in cv2.findContours(t, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]:
        x, y, bw, bh = cv2.boundingRect(c)
        area = bw * bh
        if bh < 12 or bh > 58 or bw < 28 or area > 22000 or area < 180:
            continue
        if y > h * 0.88:
            continue
        pad = 22
        cv2.rectangle(out, (x - pad, y - pad), (x + bw + pad, y + bh + pad), 255, -1)
    if out.any():
        out = cv2.dilate(out, np.ones((9, 9), np.uint8), iterations=1)
    return out


def small_white_text_mask(gray: np.ndarray, y0: int, y1: int) -> np.ndarray:
    roi = gray[y0:y1, :]
    h, w = roi.shape
    mask = np.zeros((h, w), dtype=np.uint8)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 3))
    blackhat = cv2.morphologyEx(roi, cv2.MORPH_BLACKHAT, kernel)
    _, th = cv2.threshold(blackhat, 14, 255, cv2.THRESH_BINARY)
    th = cv2.dilate(th, np.ones((5, 5), np.uint8), 1)
    for c in cv2.findContours(th, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]:
        x, y, bw, bh = cv2.boundingRect(c)
        if 45 <= bw <= 220 and 10 <= bh <= 36:
            cv2.rectangle(mask, (x - 12, y - 8), (x + bw + 12, y + bh + 8), 255, -1)
    full = np.zeros_like(gray)
    full[y0:y1, :] = mask
    return full


def redact_frame(canvas: np.ndarray) -> None:
    ch = int(canvas.shape[0] * 0.92)
    roi = canvas[:ch, :]
    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    plume_m = plume_label_mask(roi)
    glyph_m = bright_glyph_mask(roi)
    plume_d = cv2.dilate(plume_m, np.ones((25, 25), np.uint8))
    glyph_m = cv2.bitwise_and(glyph_m, plume_d)
    mask = cv2.bitwise_or(plume_m, white_callout_mask(roi))
    mask = cv2.bitwise_or(mask, glyph_m)
    mask = cv2.bitwise_or(mask, small_white_text_mask(gray, 0, ch))
    if not mask.any():
        cx, cy = roi.shape[1] // 2, int(roi.shape[0] * 0.45)
        cv2.rectangle(mask, (cx - 220, cy - 120), (cx + 220, cy + 160), 255, -1)
    apply_blur_mask(roi, mask)
    canvas[:ch, :] = roi


def main() -> int:
    if not RAW.exists():
        print("fetch raw first", file=sys.stderr)
        return 1
    cap = cv2.VideoCapture(str(RAW))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    tmp = OUT.with_suffix(".tmp.mp4")
    writer = cv2.VideoWriter(
        str(tmp),
        cv2.VideoWriter_fourcc(*"mp4v"),
        fps,
        (OUT_W, OUT_H),
    )
    n = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        cropped = frame[: max(0, frame.shape[0] - CROP_BOTTOM), :]
        ch, cw = cropped.shape[:2]
        scale = OUT_H / ch
        nw = min(OUT_W, int(cw * scale))
        canvas = cv2.resize(cropped, (nw, OUT_H), interpolation=cv2.INTER_LINEAR)
        if nw < OUT_W:
            padded = np.full((OUT_H, OUT_W, 3), PAD_COLOR, dtype=np.uint8)
            padded[:, :nw] = canvas
            canvas = padded
        redact_frame(canvas)
        writer.write(canvas)
        n += 1
    cap.release()
    writer.release()
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(tmp),
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "22",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-an",
            str(OUT),
        ],
        check=True,
    )
    tmp.unlink(missing_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-ss", "1", "-i", str(OUT), "-frames:v", "1", "-q:v", "2", str(POSTER)],
        check=True,
    )
    print(f"wrote {OUT} frames={n} crop_bottom={CROP_BOTTOM} method=plume-track-blur")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())