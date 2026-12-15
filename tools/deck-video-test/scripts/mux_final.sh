#!/usr/bin/env bash
# Mux HyperFrames video + narration; pad video clone-frames if shorter than audio.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/output"
HF="$OUT/deck-hyperframes.mp4"
NAR="$OUT/narration.wav"
FINAL="$OUT/final.mp4"

VDUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$HF")
ADUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$NAR")
PAD=$(python3 -c "print(max(0.0, float('$ADUR')-float('$VDUR')))")

if python3 -c "exit(0 if float('$PAD')>0.0005 else 1)"; then
  ffmpeg -y -i "$HF" -i "$NAR" \
    -filter_complex "[0:v]tpad=stop_mode=clone:stop_duration=${PAD}[v]" \
    -map "[v]" -map 1:a -c:v libx264 -preset fast -pix_fmt yuv420p -c:a aac -b:a 128k \
    -t "$ADUR" "$FINAL" -loglevel warning
else
  ffmpeg -y -i "$HF" -i "$NAR" \
    -map 0:v:0 -map 1:a:0 -c:v libx264 -preset fast -pix_fmt yuv420p -c:a aac -b:a 128k \
    -shortest "$FINAL" -loglevel warning
fi

echo "mux_final pad_s=${PAD} -> $FINAL"