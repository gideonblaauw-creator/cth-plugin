# Deck → video POC (Hyperframes + Piper align + Piper TTS)

Proof-of-concept only (Gideon-approved test). Renders a **non-confidential** public CleantechHUB overview deck to MP4 with Spanish Piper narration and **script-driven** subtitles (Piper phoneme durations; no ASR).

## Source deck (why it is public)

| Path | Rationale |
|------|-----------|
| `deck/index.html` | Public CTH programme copy only (CleantechHUB, Bogotá; Programs, Growth, Datalab, Nexus). No client/investor confidential material. |

Canonical narration text: `scripts/narration_script.py` (same strings fed to Piper).

HyperFrames composition: `hyperframes-project/index.html`.

## Requirements

- Node.js 22+, FFmpeg, Chrome or `chrome-headless-shell` (optional)
- Python 3.12 + `pip install --user piper-tts` (and `numpy`)
- **No GPU, no paid APIs, no WhisperX.**

## Exact run commands

```bash
cd tools/deck-video-test
export PATH="$HOME/.local/bin:$PATH"

# 1) Piper voice (once; ~61 MB, gitignored)
mkdir -p assets/piper-voices
curl -fsSL -o assets/piper-voices/es_ES-davefx-medium.onnx.json \
  "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx.json"
curl -fsSL -L -o assets/piper-voices/es_ES-davefx-medium.onnx \
  "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx"

python3 scripts/generate_narration.py
python3 scripts/run_piper_word_align.py
python3 scripts/srt_from_words.py

cp output/narration.wav hyperframes-project/assets/
python3 scripts/build_hyperframes_index.py
cd hyperframes-project && npm install
export HYPERFRAMES_BROWSER_PATH="$PWD/chrome-headless-shell/linux-131.0.6778.204/chrome-headless-shell-linux64/chrome-headless-shell"
npx hyperframes render --output ../output/deck-hyperframes.mp4
cd ..
ffmpeg -y -i output/deck-hyperframes.mp4 -i output/narration.wav \
  -map 0:v:0 -map 1:a:0 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest output/final.mp4
bash scripts/qc.sh output/final.mp4
```

## Outputs

| File | Description |
|------|-------------|
| `output/final.mp4` | H.264 + AAC (~40 s) |
| `output/subtitles.srt` | Known script; Piper word timings |
| `output/words.json` | Word-level timings |
| `output/qc-report.txt` | A/V drift, cue rules, freeze, contact sheet |

## Licences

See `licences/VOICE-AND-ALIGNMENT-NOTES.md` — Piper MIT alignments (commercial-friendly engine); voice ONNX terms on Hugging Face.