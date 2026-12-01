#!/usr/bin/env python3
"""Strategy 5 CPU smoke: depth parallax clip + RIFE keyframe fallback."""

from __future__ import annotations

import json
import os
import sys
import time
from pathlib import Path

import cv2
import imageio.v3 as iio
import numpy as np
import torch

ROOT = Path(os.environ.get("DATALAB_AI_MOTION_ROOT", Path(__file__).resolve().parent))
VENDOR_DA = ROOT / "vendor" / "Depth-Anything-V2"
VENDOR_RIFE = ROOT / "vendor" / "Practical-RIFE"
WEIGHTS = ROOT / "weights" / "depth_anything_v2_vits.pth"
RIFE_MODEL = VENDOR_RIFE / "train_log"

OUT_W, OUT_H = 1280, 720
FPS = 30
DURATION_S = 5
NUM_FRAMES = FPS * DURATION_S


def log_system() -> dict:
    import multiprocessing

    nproc = multiprocessing.cpu_count()
    mem = {}
    try:
        with open("/proc/meminfo") as f:
            for line in f:
                if line.startswith(("MemTotal:", "MemAvailable:")):
                    k, v = line.split()[:2]
                    mem[k.rstrip(":")] = int(v) * 1024
    except OSError:
        pass
    return {"nproc": nproc, "mem_bytes": mem}


def run_depth(image_path: Path, device: str) -> tuple[np.ndarray, np.ndarray, float]:
    sys.path.insert(0, str(VENDOR_DA))
    from depth_anything_v2.dpt import DepthAnythingV2

    t0 = time.perf_counter()
    cfg = {"encoder": "vits", "features": 64, "out_channels": [48, 96, 192, 384]}
    model = DepthAnythingV2(**cfg)
    model.load_state_dict(torch.load(WEIGHTS, map_location="cpu", weights_only=True))
    model = model.to(device).eval()

    bgr = cv2.imread(str(image_path))
    if bgr is None:
        raise RuntimeError(f"Could not read image: {image_path}")

    from parallax import prepare_canvas_bgr, normalize_depth

    canvas = prepare_canvas_bgr(bgr, OUT_W, OUT_H)
    with torch.no_grad():
        depth = model.infer_image(canvas, input_size=518)
    depth01 = normalize_depth(depth)
    elapsed = time.perf_counter() - t0
    return canvas, depth01, elapsed


def encode_mp4(frames: list[np.ndarray], out_path: Path, fps: int = FPS) -> float:
    t0 = time.perf_counter()
    rgb = [cv2.cvtColor(f, cv2.COLOR_BGR2RGB) for f in frames]
    iio.imwrite(out_path, rgb, fps=fps, codec="libx264", quality=8)
    return time.perf_counter() - t0


def load_rife_model(device: torch.device):
    sys.path.insert(0, str(VENDOR_RIFE))
    from train_log.RIFE_HDv3 import Model

    model = Model()
    model.load_model(str(RIFE_MODEL), -1)
    model.eval()
    model.device()
    return model


def _tensor_bgr(frame_bgr: np.ndarray, device: torch.device, scale: float = 0.5):
    from torch.nn import functional as F

    h, w = frame_bgr.shape[:2]
    nh, nw = max(2, int(h * scale)), max(2, int(w * scale))
    small = cv2.resize(frame_bgr, (nw, nh), interpolation=cv2.INTER_AREA)
    t = torch.tensor(small.transpose(2, 0, 1), device=device, dtype=torch.float32) / 255.0
    t = t.unsqueeze(0)
    ph = ((nh - 1) // 64 + 1) * 64
    pw = ((nw - 1) // 64 + 1) * 64
    t = F.pad(t, (0, pw - nw, 0, ph - nh))
    return t, h, w, nh, nw


def rife_between(model, a_bgr: np.ndarray, b_bgr: np.ndarray, steps: int, device: torch.device, scale: float):
    img0, h, w, nh, nw = _tensor_bgr(a_bgr, device, scale)
    img1, _, _, _, _ = _tensor_bgr(b_bgr, device, scale)
    mids: list[np.ndarray] = [a_bgr]
    for i in range(1, steps):
        ratio = i / steps
        if hasattr(model, "version") and model.version >= 3.9:
            mid = model.inference(img0, img1, ratio)
        else:
            mid = model.inference(img0, img1)
        mid_np = (mid[0, :, :nh, :nw].clamp(0, 1) * 255).byte().cpu().numpy().transpose(1, 2, 0)
        mids.append(cv2.resize(mid_np, (w, h), interpolation=cv2.INTER_LINEAR))
    mids.append(b_bgr)
    return mids


def build_rife_fallback(keyframes: list[np.ndarray], device: torch.device, scale: float = 0.5) -> tuple[list[np.ndarray], float]:
    t0 = time.perf_counter()
    model = load_rife_model(device)
    out: list[np.ndarray] = []
    segments = len(keyframes) - 1
    per_seg = NUM_FRAMES // segments
    extra = NUM_FRAMES - per_seg * segments
    for si in range(segments):
        need = per_seg + (1 if si < extra else 0)
        chunk = rife_between(model, keyframes[si], keyframes[si + 1], need, device, scale)
        if si > 0:
            chunk = chunk[1:]
        out.extend(chunk)
    out = out[:NUM_FRAMES]
    while len(out) < NUM_FRAMES:
        out.append(out[-1])
    return out, time.perf_counter() - t0


def contact_sheet(paths: list[Path], labels: list[str], out_path: Path, cols: int = 6) -> None:
    thumbs = []
    for p in paths:
        cap = cv2.VideoCapture(str(p))
        ok, frame = cap.read()
        cap.release()
        if not ok:
            continue
        thumbs.append(cv2.resize(frame, (320, 180)))
    if not thumbs:
        return
    rows = []
    for i in range(0, len(thumbs), cols):
        row = thumbs[i : i + cols]
        while len(row) < cols:
            row.append(np.zeros_like(thumbs[0]))
        rows.append(np.hstack(row))
    sheet = np.vstack(rows)
    for i, lab in enumerate(labels[: len(thumbs)]):
        x = (i % cols) * 320 + 8
        y = (i // cols) * 180 + 24
        cv2.putText(sheet, lab, (x, y), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 2)
    cv2.imwrite(str(out_path), sheet)


def main() -> int:
    wall0 = time.perf_counter()
    image_path = ROOT / "assets" / "gemelo-walkthrough-poster.jpg"
    out_dir = ROOT / "output"
    art_dir = Path(os.environ.get("DATALAB_ARTIFACTS_DIR", ""))
    out_dir.mkdir(parents=True, exist_ok=True)
    if art_dir:
        art_dir.mkdir(parents=True, exist_ok=True)

    timings: dict = {"stages": {}, "system": log_system()}

    device = "cpu"
    sys.path.insert(0, str(ROOT))
    from parallax import render_sequence

    canvas, depth01, t_depth = run_depth(image_path, device)
    timings["stages"]["depth_anything_v2_small"] = round(t_depth, 3)

    cv2.imwrite(str(out_dir / "depth_vis.png"), (depth01 * 255).astype(np.uint8))

    t0 = time.perf_counter()
    parallax_frames = render_sequence(canvas, depth01, NUM_FRAMES)
    timings["stages"]["parallax_render"] = round(time.perf_counter() - t0, 3)

    t_enc = encode_mp4(parallax_frames, out_dir / "mompox-parallax-720p.mp4")
    timings["stages"]["encode_parallax"] = round(t_enc, 3)

    key_idx = [int(round(x)) for x in np.linspace(0, NUM_FRAMES - 1, 6)]
    keyframes = [parallax_frames[i] for i in key_idx]
    t_fb = 0.0
    fb_frames = parallax_frames
    try:
        fb_frames, t_fb = build_rife_fallback(keyframes, torch.device("cpu"), scale=0.5)
    except Exception as exc:  # noqa: BLE001
        print("RIFE fallback error:", exc, file=sys.stderr)
    timings["stages"]["rife_keyframe_fallback"] = round(t_fb, 3)

    t_enc2 = encode_mp4(fb_frames, out_dir / "mompox-rife-keyframes-720p.mp4")
    timings["stages"]["encode_fallback"] = round(t_enc2, 3)

    timings["total_wall_s"] = round(time.perf_counter() - wall0, 3)
    (out_dir / "timings.json").write_text(json.dumps(timings, indent=2))

    contact_sheet(
        [out_dir / "mompox-parallax-720p.mp4", out_dir / "mompox-rife-keyframes-720p.mp4"],
        ["parallax", "rife-6kf"],
        out_dir / "mompox-contact-sheet.jpg",
    )

    if art_dir:
        import shutil

        for name in ("mompox-parallax-720p.mp4", "mompox-rife-keyframes-720p.mp4", "mompox-contact-sheet.jpg"):
            src = out_dir / name
            if src.exists():
                shutil.copy2(src, art_dir / name)

    print(json.dumps(timings, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
