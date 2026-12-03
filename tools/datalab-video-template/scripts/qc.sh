#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/out"
ART="/opt/cursor/artifacts/datalab-video-template"
mkdir -p "$ART"

shopt -s nullglob
masters=("$OUT"/*_master.mp4)
if ((${#masters[@]} == 0)); then
  echo "No *_master.mp4 in $OUT — run npm run render:all first"
  exit 1
fi

PROBE="$ART/ffprobe-table.txt"
: >"$PROBE"
printf "| file | duration | wxh | bitrate | size |\n|------|----------|-----|---------|------|\n" >>"$PROBE"

for f in "$OUT"/*.mp4; do
  base=$(basename "$f")
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  br=$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 "$f")
  sz=$(stat -c%s "$f")
  wh=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$f")
  printf "| %s | %ss | %s | %skbps | %s bytes |\n" "$base" "$dur" "$wh" "$((br / 1000))" "$sz" >>"$PROBE"
done

FREEZE="$ART/freezedetect.txt"
: >"$FREEZE"
for f in "${masters[@]}"; do
  echo "=== $(basename "$f") ===" >>"$FREEZE"
  ffmpeg -hide_banner -i "$f" -vf freezedetect=n=0.003:d=2 -f null - 2>>"$FREEZE" || true
done

for f in "${masters[@]}"; do
  base=$(basename "$f" .mp4)
  sheet="$ART/${base}-contact-sheet.png"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  interval=$(python3 -c "print(max(1, int(float('${dur}') * 30 / 6)))")
  ffmpeg -y -i "$f" -vf "select='not(mod(n\,${interval}))',scale=640:-2,tile=3x2:padding=6:color=0x0C498A" -vsync vfr -frames:v 1 -update 1 "$sheet"
done

# 390 px width readability preview (hero web if present, else master)
PREVIEW_SRC="$OUT/hero_web.mp4"
[[ -f $PREVIEW_SRC ]] || PREVIEW_SRC="$OUT/hero_web.mp4.mp4"
[[ -f $PREVIEW_SRC ]] || PREVIEW_SRC="$OUT/hero_master.mp4"
if [[ -f $PREVIEW_SRC ]]; then
  ffmpeg -y -ss 4 -i "$PREVIEW_SRC" -vf "scale=390:-2" -frames:v 1 "$ART/readability-390px.png"
fi

cp "$OUT"/*.mp4 "$ART/" 2>/dev/null || true
cp "$PROBE" "$OUT/ffprobe-table.md"
echo "QC artifacts in $ART"