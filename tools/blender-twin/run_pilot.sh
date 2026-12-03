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
  rm -rf "$OUT/frames"
  mkdir -p "$OUT/frames"
  export CTH_LOGO="$REPO/decks/fluvia-mompox-2026-12/assets/cth-logo.png"
  export CTH_SKIP_COMPOSITOR=1
  START_TS=$(date +%s)
  "$BLENDER" -b --python "$ROOT/render_mompox.py" -- --output-dir "$OUT"
  echo "Blender wall seconds: $(($(date +%s) - START_TS))"
} 2>&1 | tee "$LOG"

FRAMES="$OUT/frames"
MP4="$OUT/mompox-blender.mp4"
POSTER="$OUT/mompox-blender-poster.png"
CONTACT="$OUT/mompox-blender-contact.png"

RAW_MP4="${MP4%.mp4}-raw.mp4"
TOTAL=$((SECONDS * FPS))
ffmpeg -y -hide_banner -loglevel error -framerate "$FPS" -start_number 1 -i "$FRAMES/frame_%04d.png" \
  -frames:v "$TOTAL" -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 23 "$RAW_MP4"

INTRO_END=$(python3 -c "print(min(int(1.8*$FPS), int($SECONDS*$FPS//5)))")
OUTRO_START=$(python3 -c "ie=min(int(1.8*$FPS), int($SECONDS*$FPS//5)); print(max(int($SECONDS*$FPS)-int(2.2*$FPS), ie+10))")
OUTRO_START_SEC=$(python3 -c "print($OUTRO_START/$FPS)")
INTRO_END_SEC=$(python3 -c "print($INTRO_END/$FPS)")
DUR=$(python3 -c "print($SECONDS)")

# Logo: premultiplied alpha overlay, top-right, on title windows only (skill §5.1).
LOGO_PATH="$REPO/decks/fluvia-mompox-2026-12/assets/cth-logo.png"
ffmpeg -y -hide_banner -loglevel error -i "$RAW_MP4" -i "$LOGO_PATH" -filter_complex \
  "[1:v]format=rgba,scale=132:-1[lg];[0:v][lg]overlay=W-w-36:36:enable='between(t,0,${INTRO_END_SEC})+between(t,${OUTRO_START_SEC},${DUR})'[v]" \
  -map "[v]" -c:v libx264 -pix_fmt yuv420p -movflags +faststart -crf 23 "$MP4"

ffmpeg -y -hide_banner -loglevel error -i "$MP4" -vf "select=eq(n\,$((${FPS}*6)))" -vframes 1 "$POSTER"

LABELLED="${OUT}/mompox-blender-contact-labelled.png"
python3 "$ROOT/make_contact_sheet.py" "$MP4" "$LABELLED" "$FPS"
cp -f "$LABELLED" "$CONTACT"
FREEZE_LOG="$OUT/freezedetect.log"
if ffmpeg -i "$MP4" -vf "freezedetect=n=0.003:d=1.5" -f null - 2>&1 | tee "$FREEZE_LOG" | grep -qi freeze_start; then
  echo "QC FAIL: freezedetect reported freezes" >&2
  exit 1
fi

REPO_OUT="$ROOT/output"
mkdir -p "$REPO_OUT"
cp -f "$MP4" "$REPO_OUT/mompox-blender.mp4"
cp -f "$LABELLED" "$REPO_OUT/mompox-blender-contact-labelled.png"
cp -f "$POSTER" "$REPO_OUT/mompox-blender-poster.png" 2>/dev/null || true

ls -lh "$MP4" "$POSTER" "$LABELLED" "$REPO_OUT"/* 2>/dev/null || true
python3 - <<PY
import json
from pathlib import Path
p = Path("$OUT/render_stats.json")
if p.exists():
    print(p.read_text())
PY