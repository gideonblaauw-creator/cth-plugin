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

# 6-frame contact sheet at 0,2,4,6,8,10 s
rm -f /tmp/mompox_tile_*.png
for i in 0 2 4 6 8 10; do
  ffmpeg -y -hide_banner -loglevel error -ss "$i" -i "$MP4" -vf scale=320:-1 -vframes 1 "/tmp/mompox_tile_${i}.png"
done
ffmpeg -y -hide-banner -loglevel error \
  -i /tmp/mompox_tile_0.png -i /tmp/mompox_tile_2.png -i /tmp/mompox_tile_4.png \
  -i /tmp/mompox_tile_6.png -i /tmp/mompox_tile_8.png -i /tmp/mompox_tile_10.png \
  -filter_complex "[0][1][2]hstack=inputs=3[row1];[3][4][5]hstack=inputs=3[row2];[row1][row2]vstack=inputs=2" \
  -frames:v 1 "$CONTACT"

ls -lh "$MP4" "$POSTER" "$CONTACT" 2>/dev/null || true
python3 - <<PY
import json
from pathlib import Path
p = Path("$OUT/render_stats.json")
if p.exists():
    print(p.read_text())
PY