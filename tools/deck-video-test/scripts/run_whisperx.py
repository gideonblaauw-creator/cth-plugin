#!/usr/bin/env python3
"""WhisperX CPU alignment → words.json + raw segments."""
from __future__ import annotations

import json
import os
import time
from pathlib import Path

# Force CPU before torch imports elsewhere
os.environ["CUDA_VISIBLE_DEVICES"] = ""

import torch
import whisperx

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "output/narration.wav"
OUT = ROOT / "output"
DEVICE = "cpu"
COMPUTE = "int8"
MODEL = "base"
LANG = "es"


def main() -> None:
    t0 = time.time()
    model = whisperx.load_model(MODEL, device=DEVICE, compute_type=COMPUTE, language=LANG)
    audio = whisperx.load_audio(str(AUDIO))
    result = model.transcribe(audio, batch_size=4)
    align_model, metadata = whisperx.load_align_model(language_code=LANG, device=DEVICE)
    aligned = whisperx.align(
        result["segments"],
        align_model,
        metadata,
        audio,
        DEVICE,
        return_char_alignments=False,
    )
    elapsed = time.time() - t0
    words: list[dict] = []
    for seg in aligned.get("segments", []):
        for w in seg.get("words", []) or []:
            if w.get("word") and w.get("start") is not None:
                words.append(
                    {
                        "word": w["word"].strip(),
                        "start": round(float(w["start"]), 3),
                        "end": round(float(w["end"]), 3),
                        "score": w.get("score"),
                    }
                )
    payload = {
        "model": MODEL,
        "compute_type": COMPUTE,
        "device": DEVICE,
        "language": LANG,
        "align_model_metadata": str(metadata)[:200],
        "elapsed_s": round(elapsed, 2),
        "segments": aligned.get("segments", []),
        "words": words,
    }
    (OUT / "words.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"WhisperX done in {elapsed:.1f}s, {len(words)} words")


if __name__ == "__main__":
    main()