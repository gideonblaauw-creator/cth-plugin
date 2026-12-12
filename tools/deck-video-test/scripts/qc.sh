#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/output"
VIDEO="${1:-$OUT/final.mp4}"
AUDIO="$OUT/narration.wav"
SRT="$OUT/subtitles.srt"
REPORT="$OUT/qc-report.txt"

VDUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$VIDEO")
ADUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$AUDIO")
DIFF=$(python3 -c "print(f'{abs(float('$VDUR')-float('$ADUR')):.4f}')")

{
  echo "video=$VIDEO duration_s=$VDUR"
  echo "audio=$AUDIO duration_s=$ADUR"
  echo "duration_delta_s=$DIFF (max 0.2)"
  if python3 -c "import sys; sys.exit(0 if float('$DIFF')<=0.2 else 1)"; then echo "duration_match=PASS"; else echo "duration_match=FAIL"; fi
  echo "--- last SRT cue end vs video ---"
  python3 - "$SRT" "$VDUR" <<'PY'
import re, sys
from pathlib import Path
srt = Path(sys.argv[1]).read_text(encoding="utf-8")
times = re.findall(r"(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})", srt)
def parse(t):
    h,m,s = t.split(":")
    s,ms = s.split(",")
    return int(h)*3600+int(m)*60+int(s)+int(ms)/1000
last = max(parse(b) for _,b in times)
vd = float(sys.argv[2])
print(f"last_cue_end_s={last:.3f} video_duration_s={vd:.3f}")
print("srt_inside_video=PASS" if last <= vd + 0.05 else "srt_inside_video=FAIL")
PY
  echo "--- freezedetect ---"
  ffmpeg -v error -i "$VIDEO" -vf "freezedetect=n=0.003:d=1.5,metadata=print" -f null - 2>&1 | grep -E 'freeze_start|freeze_end|lavfi.freezedetect' || echo "no_freeze_events"
  echo "--- contact sheet ---"
  ffmpeg -y -i "$VIDEO" -vf "select='not(mod(n\,61))',scale=320:-1,tile=6x1" -frames:v 1 "$OUT/contact-sheet.png" -loglevel error
  echo "contact_sheet=$OUT/contact-sheet.png"
} | tee "$REPORT"