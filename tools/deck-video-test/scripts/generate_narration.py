#!/usr/bin/env python3
"""Generate per-slide WAV with Piper and concat to narration.wav + segment timings JSON."""
from __future__ import annotations

import json
import subprocess
import sys
import wave
from pathlib import Path

from piper_tts import PiperVoice

SCRIPTS = Path(__file__).resolve().parent
if str(SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCRIPTS))
from narration_script import SLIDES  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
VOICE = ROOT / "assets/piper-voices/es_ES-davefx-medium.onnx"
OUT_DIR = ROOT / "output"
SEGMENTS_JSON = OUT_DIR / "slide_segments.json"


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


def write_wav(path: Path, sample_rate: int, audio_float) -> None:
    import numpy as np

    pcm = (np.clip(audio_float, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    voice = PiperVoice.load(str(VOICE))
    sr = voice.config.sample_rate

    slide_wavs: list[Path] = []
    segments: list[dict] = []
    video_t = 0.0
    audio_t = 0.0
    pad = 0.35

    for i, (slide_id, text) in enumerate(SLIDES):
        wav = OUT_DIR / f"{slide_id}.wav"
        audio_parts = []
        for chunk in voice.synthesize(text, include_alignments=True):
            audio_parts.append(chunk.audio_float_array)
        import numpy as np

        audio = np.concatenate(audio_parts) if audio_parts else np.zeros(0, dtype=np.float32)
        write_wav(wav, sr, audio)
        dur = len(audio) / sr
        segments.append(
            {
                "id": slide_id,
                "text": text,
                "file": wav.name,
                "audio_start": round(audio_t, 3),
                "audio_duration": round(dur, 3),
                "audio_end": round(audio_t + dur, 3),
                "video_start": round(video_t, 3),
                "video_duration": round(dur + (pad if i < len(SLIDES) - 1 else 0), 3),
                "duration": round(dur, 3),
                "start": round(video_t, 3),
                "end": round(video_t + dur, 3),
            }
        )
        audio_t += dur
        video_t += dur + (pad if i < len(SLIDES) - 1 else 0)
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
            str(sr),
            "-ac",
            "1",
            str(narration),
        ],
        check=True,
        capture_output=True,
    )

    total = ffprobe_duration(narration)
    timeline_dur = video_t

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