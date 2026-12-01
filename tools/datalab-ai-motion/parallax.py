"""2.5D depth parallax renderer (no external parallax-anything dependency)."""

from __future__ import annotations

import numpy as np
import cv2


def prepare_canvas_bgr(image_bgr: np.ndarray, out_w: int, out_h: int) -> np.ndarray:
    """Center-crop or letterbox-free crop to exact output size."""
    h, w = image_bgr.shape[:2]
    if w == out_w and h == out_h:
        return image_bgr.copy()
    scale = max(out_w / w, out_h / h)
    nw, nh = int(round(w * scale)), int(round(h * scale))
    resized = cv2.resize(image_bgr, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
    x0 = (nw - out_w) // 2
    y0 = (nh - out_h) // 2
    return resized[y0 : y0 + out_h, x0 : x0 + out_w]


def normalize_depth(depth: np.ndarray) -> np.ndarray:
    d = depth.astype(np.float32)
    lo, hi = np.percentile(d, 2), np.percentile(d, 98)
    if hi <= lo:
        hi = lo + 1e-6
    d = (d - lo) / (hi - lo)
    return np.clip(d, 0.0, 1.0)


def render_parallax_frame(
    image_bgr: np.ndarray,
    depth01: np.ndarray,
    t: float,
    *,
    pan_px: float = 28.0,
    lift_px: float = 6.0,
    orbit: float = 1.0,
    dolly: float = 0.035,
) -> np.ndarray:
    """Single frame at normalized time t in [0, 1]."""
    h, w = image_bgr.shape[:2]
    cx, cy = w * 0.5, h * 0.5

    angle = 2.0 * np.pi * t * orbit
    tx = pan_px * np.sin(angle) + pan_px * 0.15 * (t - 0.5)
    ty = lift_px * np.cos(angle * 0.5) + lift_px * 0.25 * np.sin(2.0 * np.pi * t)
    zoom = 1.0 + dolly * t

    rel = depth01 - float(np.median(depth01))
    rel = rel / (float(np.std(rel)) + 1e-3)

    grid_x, grid_y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    map_x = grid_x - tx * rel
    map_y = grid_y - ty * rel

    map_x = cx + (map_x - cx) / zoom
    map_y = cy + (map_y - cy) / zoom

    map_xy = np.ascontiguousarray(np.stack([map_x, map_y], axis=-1), dtype=np.float32)
    warped = cv2.remap(
        image_bgr,
        map_xy,
        None,
        interpolation=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REFLECT101,
    )

    edge = cv2.Laplacian(cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY), cv2.CV_16S)
    edge = np.abs(edge).astype(np.float32)
    if edge.max() > 0:
        edge = edge / edge.max()
        blur = cv2.GaussianBlur(warped, (0, 0), 1.2)
        mask = (edge > 0.35).astype(np.float32)[..., None]
        warped = (warped * (1 - mask) + blur * mask).astype(np.uint8)

    return warped


def render_sequence(
    image_bgr: np.ndarray,
    depth01: np.ndarray,
    num_frames: int,
) -> list[np.ndarray]:
    frames: list[np.ndarray] = []
    for i in range(num_frames):
        t = i / max(num_frames - 1, 1)
        frames.append(render_parallax_frame(image_bgr, depth01, t))
    return frames
