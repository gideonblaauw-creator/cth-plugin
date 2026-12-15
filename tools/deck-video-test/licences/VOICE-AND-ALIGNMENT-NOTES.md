# Voice and alignment (POC) — commercial-use notes

| Component | ID | Licence | Production note |
|-----------|-----|---------|-----------------|
| Piper TTS engine | `piper-tts` 1.9.x | MIT | `licences/Piper-MIT.txt` |
| Voice model | `es_ES-davefx-medium` (rhasspy/piper-voices) | See [Hugging Face model card](https://huggingface.co/rhasspy/piper-voices) | ONNX weights gitignored; confirm voice terms before external use |
| **Subtitle timing** | Phoneme-count proportional per word (espeak via Piper), scaled to measured slide WAV | MIT (Piper); espeak-ng phonemizer (GPL) inside Piper | **No ASR.** Text is `scripts/narration_script.py`; durations match Piper audio per slide |
| HyperFrames | `hyperframes` npm | Apache-2.0 | `licences/Hyperframes-Apache-2.0.txt` |

**Removed (PR #237 fix pass):** WhisperX + `wav2vec2_voxpopuli_base_10k_asr_es` forced alignment (CC BY-NC 4.0). Do not reintroduce for commercial subtitle pipelines without a permissive aligner.

WhisperX BSD-2-Clause text is kept only as archival reference (`WhisperX-BSD-2-Clause.txt`); it is **not** used in this POC after the fix pass.