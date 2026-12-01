#!/usr/bin/env bash
# Mompox Blender CPU pilot — run on Cloud VM or later on VPS with blender -b
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$ROOT/../.." && pwd)"
BLENDER="${BLENDER_BIN:-${HOME}/blender/blender}"
OUT="${CTH_BLENDER_OUT:-/opt/cursor/artifacts}"
FPS="${CTH_BLENDER_FPS:-30}"
SECONDS="${CTH_BLENDER_SECONDS:-13}"
LOG="$OUT/pilot_run.log"

mkdir -p "$OUT"
{
  echo "=== Mompox Blender pilot $(date -Is) ==="
  echo "Blender: $BLENDER"
  "$BLENDER" --version
  python3 "$ROOT/fetch_data.py" || CTH_SKIP_OVERPASS=1 python3 "$ROOT/fetch_data.py"
  export CTH_BLENDER_OUT="$OUT"
  export CTH_BLENDER_FPS="$FPS"
  export CTH_BLENDER_SECONDS="$SECONDS"
  export CTH_LOGO="$REPO/decks/fluvia-mompox-2026-12/assets/cth-logo.png"
  START_TS=$(date +%s)
  "$BLENDER" -b --python "$ROOT/render_mompox.py" -- --output-dir "$OUT"
  echo "Blender wall seconds: $(($(date +%s) - START_TS))"
} 2>&1 | tee "$LOG"

FRAMES="$OUT/frames"
MP4="$OUT/mompox-blender.mp4"
POSTER="$OUT/mompox-blender-poster.png"
CONTACT="$OUT/mompox-blender-contact.png"

ffmpeg -y -hide_banner -loglevel error -framerate "$FPS" -i "$FRAMES/frame_%04d.png" \
  -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 23 "$MP4"

ffmpeg -y -hide_banner -loglevel error -i "$MP4" -vf "select=eq(n\,$((${FPS}*6)))" -vframes 1 "$POSTER"

# 6-frame contact sheet (evenly spaced across the clip)
TOTAL=$((SECONDS * FPS))
ffmpeg -y -hide-banner -loglevel error -i "$MP4" \
  -vf "select='eq(mod(n\,max(floor(${TOTAL}/5)\,1)),0)',scale=320:-1,tile=3x2" -frames:v 1 "$CONTACT"

ls -lh "$MP4" "$POSTER" "$CONTACT" 2>/dev/null || true
python3 - <<PY
import json
from pathlib import Path
p = Path("$OUT/render_stats.json")
if p.exists():
    print(p.read_text())
PY