#!/usr/bin/env python3
"""Labelled 6-frame contact sheet + ffmpeg freezedetect QC."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path


def main() -> int:
    mp4 = Path(sys.argv[1] if len(sys.argv) > 1 else "/opt/cursor/artifacts/mompox-blender.mp4")
    out = Path(sys.argv[2] if len(sys.argv) > 2 else "/opt/cursor/artifacts/mompox-blender-contact-labelled.png")
    fps = int(sys.argv[3] if len(sys.argv) > 3 else "30")

    labels = [
        (0, "t=0s — título + logo (alfa)"),
        (2, "t=2s — vista establecimiento"),
        (4, "t=4s — inundación en ascenso"),
        (6, "t=6s — agua ~+1 m"),
        (8, "t=8s — agua ~+1.5 m"),
        (10, "t=10s — pico +2 m"),
    ]
    tiles: list[Path] = []
    for i, (sec, text) in enumerate(labels):
        raw = out.parent / f"_tile_{i}.png"
        labelled = out.parent / f"_tile_{i}_lbl.png"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-ss",
                str(sec),
                "-i",
                str(mp4),
                "-vf",
                "scale=400:-1",
                "-vframes",
                "1",
                str(raw),
            ],
            check=True,
        )
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(raw),
                "-vf",
                f"drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='{text}':fontsize=18:fontcolor=white:box=1:boxcolor=0x0B2A4A@0.85:boxborderw=6:x=12:y=12",
                str(labelled),
            ],
            check=True,
        )
        tiles.append(labelled)

    inputs = []
    for t in tiles:
        inputs.extend(["-i", str(t)])
    filt = "[0][1][2]hstack=inputs=3[row1];[3][4][5]hstack=inputs=3[row2];[row1][row2]vstack=inputs=2"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *inputs, "-filter_complex", filt, "-frames:v", "1", str(out)],
        check=True,
    )

    fd = subprocess.run(
        ["ffmpeg", "-i", str(mp4), "-vf", "freezedetect=n=0.003:d=1.5", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    freeze_lines = [ln for ln in (fd.stderr + fd.stdout).splitlines() if "freeze" in ln.lower()]
    qc = out.parent / "freezedetect.log"
    qc.write_text("\n".join(freeze_lines) if freeze_lines else "no_freeze_detected\n", encoding="utf-8")
    print(json.dumps({"contact": str(out), "freezedetect_lines": len(freeze_lines), "freeze_log": str(qc)}))
    return 1 if any("freeze_start" in ln for ln in freeze_lines) else 0


if __name__ == "__main__":
    raise SystemExit(main())