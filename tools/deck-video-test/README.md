# Deck → video POC (Hyperframes + WhisperX + Piper)

Proof-of-concept only (Gideon-approved test). Renders a **non-confidential** public CleantechHUB overview deck to MP4 with Spanish Piper narration and WhisperX word-aligned subtitles.

## Source deck (why it is public)

| Path | Rationale |
|------|-----------|
| `deck/index.html` | Built for this POC from public CTH programme copy only (CleantechHUB, Bogotá; Programs, Growth, Datalab, Nexus). No client, investor, financial, or partner-confidential material. Mirrors text on cleantechhub.net / public Nexus positioning. |

HyperFrames composition: `hyperframes-project/index.html` (visual port of the same four slides).

## Requirements

- Node.js 22+, FFmpeg, Chrome or `chrome-headless-shell` (optional, faster)
- Python 3.12 + user packages: `piper-tts`, `whisperx`, `torch` (CPU)
- **No GPU, no paid APIs.**

## Exact run commands (measured on this VM, 2026-12-03)

```bash
cd tools/deck-video-test

# 1) Piper voice (once; ~61 MB, gitignored)
mkdir -p assets/piper-voices
curl -fsSL -o assets/piper-voices/es_ES-davefx-medium.onnx.json \
  "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx.json"
curl -fsSL -L -o assets/piper-voices/es_ES-davefx-medium.onnx \
  "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx"

# 2) Narration (~5 s CPU)
export PATH="$HOME/.local/bin:$PATH"
python3 scripts/generate_narration.py

# 3) Build HF composition
cp output/narration.wav hyperframes-project/assets/
python3 scripts/build_hyperframes_index.py
cd hyperframes-project && npm install

# 4) Hyperframes render — 1280×720 @ 30 fps (**14.8 s** render wall; 41 s timeline)
export HYPERFRAMES_BROWSER_PATH="$PWD/chrome-headless-shell/linux-131.0.6778.204/chrome-headless-shell-linux64/chrome-headless-shell"
# install shell once: npx @puppeteer/browsers install chrome-headless-shell@131.0.6778.204
npx hyperframes check --json
npx hyperframes render --output ../output/deck-hyperframes.mp4

# 5) WhisperX align — base, int8, CPU (**~14 s** wall on ~40 s audio)
cd ..
export CUDA_VISIBLE_DEVICES=""
python3 scripts/run_whisperx.py
python3 scripts/srt_from_words.py

# 6) Mux (narration-led -shortest) + QC
ffmpeg -y -i output/deck-hyperframes.mp4 -i output/narration.wav \
  -map 0:v:0 -map 1:a:0 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest output/final.mp4
bash scripts/qc.sh output/final.mp4
```

### CPU timings summary

| Step | Wall time |
|------|-----------|
| Piper TTS (4 slides) | ~5 s |
| Hyperframes `render` | **14.8 s** |
| WhisperX `base` + es alignment | **~14 s** |
| FFmpeg mux + QC | ~4 s |

Resolution: **1280×720** (chosen to keep CPU render time low; HF project `data-width`/`data-height` = 1280×720).

## Outputs

| File | Description |
|------|-------------|
| `output/final.mp4` | H.264 + AAC, narrated deck (~40 s) |
| `output/subtitles.srt` | Spanish cues (~42 chars/line, 2 lines) |
| `output/words.json` | Word-level timings from WhisperX |
| `output/slide_segments.json` | Slide timing vs narration |
| `output/qc-report.txt` | ffprobe + freeze + contact sheet |
| `output/contact-sheet.png` | 6-frame stills |

## Licences

See `licences/` and `licences/VOICE-AND-ALIGNMENT-NOTES.md`. **Non-commercial flag:** Spanish alignment model `wav2vec2_voxpopuli_base_10k_asr_es` is CC BY-NC 4.0 — not cleared for commercial subtitle burn-in without a different aligner.