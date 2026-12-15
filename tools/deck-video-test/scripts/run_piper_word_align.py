#!/usr/bin/env python3
"""Word-level timings for the KNOWN narration script (no ASR).

Uses Piper/espeak phoneme counts per word, scaled to each slide's measured WAV
duration from generate_narration.py (MIT Piper stack).
"""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

from piper_tts import PiperVoice

SCRIPTS = Path(__file__).resolve().parent
if str(SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCRIPTS))
from narration_script import SKIP_PHONEMES, SLIDES, tokenize_words  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
VOICE_PATH = ROOT / "assets/piper-voices/es_ES-davefx-medium.onnx"
OUT = ROOT / "output"
SEG_JSON = OUT / "slide_segments.json"


def phoneme_weight(voice: PiperVoice, word: str) -> int:
    count = 0
    for sentence in voice.phonemize(word):
        for p in sentence:
            if p not in SKIP_PHONEMES:
                count += 1
    return max(count, 1)


def words_for_slide(
    voice: PiperVoice, text: str, audio_offset: float, audio_duration: float
) -> list[dict]:
    words = tokenize_words(text)
    weights = [phoneme_weight(voice, w) for w in words]
    total_w = sum(weights)
    t = audio_offset
    result: list[dict] = []
    for w, wt in zip(words, weights):
        dur = audio_duration * (wt / total_w)
        result.append({"word": w, "start": round(t, 3), "end": round(t + dur, 3)})
        t += dur
    if result:
        result[-1]["end"] = round(audio_offset + audio_duration, 3)
    return result


def main() -> None:
    t0 = time.time()
    OUT.mkdir(parents=True, exist_ok=True)
    segments_meta = json.loads(SEG_JSON.read_text(encoding="utf-8"))
    voice = PiperVoice.load(str(VOICE_PATH))

    all_words: list[dict] = []
    segment_records = []
    for slide_id, text in SLIDES:
        seg = next(s for s in segments_meta["segments"] if s["id"] == slide_id)
        audio_start = float(seg["audio_start"])
        audio_dur = float(seg["audio_duration"])
        wds = words_for_slide(voice, text, audio_start, audio_dur)
        all_words.extend(wds)
        segment_records.append({"id": slide_id, "text": text, "word_count": len(wds)})

    payload = {
        "aligner": "piper-espeak phoneme-count proportional (known script; measured slide WAV durations)",
        "aligner_licence": "MIT — piper-tts engine + espeak phonemization; no WhisperX / no NC wav2vec2",
        "voice_model": "es_ES-davefx-medium",
        "script_source": "scripts/narration_script.py",
        "elapsed_s": round(time.time() - t0, 2),
        "segments": segment_records,
        "words": all_words,
    }
    (OUT / "words.json").write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Piper phoneme-proportional align: {len(all_words)} words in {payload['elapsed_s']}s")


if __name__ == "__main__":
    main()