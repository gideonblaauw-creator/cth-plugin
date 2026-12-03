#!/usr/bin/env python3
"""Generate per-slide WAV with Piper and concat to narration.wav + segment timings JSON."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOICE = ROOT / "assets/piper-voices/es_ES-davefx-medium.onnx"
OUT_DIR = ROOT / "output"
SEGMENTS_JSON = OUT_DIR / "slide_segments.json"

SLIDES = [
    (
        "slide-1-cover",
        "Bienvenido a CleantechHUB. Somos un hub de innovación verde con sede en Bogotá. "
        "Conectamos programas, talento y datos para acelerar la transición climática en la región.",
    ),
    (
        "slide-2-programs",
        "En Programs reunimos convocatorias, mentorías y competencias como ClimateLaunchpad. "
        "Abrimos puertas para que equipos pasen de la idea al mercado con apoyo práctico y comunidad.",
    ),
    (
        "slide-3-growth",
        "Growth impulsa escalamiento: pilotos con aliados, métricas claras y rutas hacia inversión responsable. "
        "Acompañamos startups cuando necesitan crecer sin perder impacto.",
    ),
    (
        "slide-4-datalab-nexus",
        "Datalab convierte territorios y sensores en gemelos útiles para decisiones públicas. "
        "Nexus muestra el portafolio de startups y su impacto. Visítanos en cleantechhub punto net.",
    ),
]


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    piper = "/home/ubuntu/.local/bin/piper"
    if not Path(piper).exists():
        piper = "piper"

    slide_wavs: list[Path] = []
    segments: list[dict] = []
    t_cursor = 0.0
    pad = 0.35  # short pause between slides

    for slide_id, text in SLIDES:
        wav = OUT_DIR / f"{slide_id}.wav"
        subprocess.run(
            [piper, "--model", str(VOICE), "--output_file", str(wav)],
            input=text.encode("utf-8"),
            check=True,
        )
        dur = ffprobe_duration(wav)
        segments.append(
            {
                "id": slide_id,
                "text": text,
                "file": wav.name,
                "start": round(t_cursor, 3),
                "duration": round(dur, 3),
                "end": round(t_cursor + dur, 3),
            }
        )
        t_cursor += dur + pad
        slide_wavs.append(wav)

    list_file = OUT_DIR / "concat_list.txt"
    list_file.write_text("\n".join(f"file '{w.name}'" for w in slide_wavs), encoding="utf-8")
    narration = OUT_DIR / "narration.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-ar",
            "22050",
            "-ac",
            "1",
            str(narration),
        ],
        check=True,
        capture_output=True,
    )

    # Re-measure full narration and fix segment ends to match concat (no pad in file)
    total = ffprobe_duration(narration)
    # Timeline for video uses padded scene durations (audio plays continuously without inter-slide silence in concat)
    # For hyperframes we use segment durations from individual files + pad between scenes visually only
    segments[-1]["end"] = segments[-1]["start"] + segments[-1]["duration"]
    timeline_dur = sum(s["duration"] + (pad if i < len(segments) - 1 else 0) for i, s in enumerate(segments))

    meta = {
        "narration_wav": str(narration.relative_to(ROOT)),
        "narration_duration_s": round(total, 3),
        "timeline_duration_s": round(timeline_dur, 3),
        "slide_pad_s": pad,
        "voice_model": "es_ES-davefx-medium (Piper)",
        "segments": segments,
    }
    SEGMENTS_JSON.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(meta, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())