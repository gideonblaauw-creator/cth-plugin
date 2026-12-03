# Voice and alignment model licences (POC)

| Component | ID | Licence | Notes |
|-----------|-----|---------|-------|
| Piper TTS engine | piper-tts 1.9.0 | MIT | See Piper-MIT.txt |
| Voice model | `es_ES-davefx-medium` (rhasspy/piper-voices) | See model card on Hugging Face | Community voice; verify commercial use on HF before production |
| WhisperX | 3.8.6 | BSD-2-Clause | See WhisperX-BSD-2-Clause.txt |
| Whisper ASR weights | `base` (Systran/faster-whisper) | MIT | Downloaded via faster-whisper on first run |
| Forced-alignment | `wav2vec2_voxpopuli_base_10k_asr_es` (torchaudio) | CC BY-NC 4.0 (Meta Wav2Vec2 family) | **Non-commercial flag:** alignment checkpoint is NC-licensed; replace for commercial burn-in |
| Hyperframes npm | hyperframes 0.10.10 | Apache-2.0 | See Hyperframes-Apache-2.0.txt |

CleantechHUB POC only — not cleared for external distribution without licence review.
