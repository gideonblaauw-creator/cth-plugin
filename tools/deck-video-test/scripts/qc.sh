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
  echo "--- SRT cue checks ---"
  python3 - "$SRT" "$VDUR" <<'PY'
import re, sys
from pathlib import Path

srt = Path(sys.argv[1]).read_text(encoding="utf-8")
vd = float(sys.argv[2])
blocks = re.split(r"\n\s*\n", srt.strip())
overlaps = 0
length_fail = 0
orphan_fail = 0
last_end = 0.0

def parse(t):
    h,m,s = t.split(":")
    s,ms = s.split(",")
    return int(h)*3600+int(m)*60+int(s)+int(ms)/1000

for block in blocks:
    lines = [ln for ln in block.splitlines() if ln.strip()]
    if len(lines) < 3:
        continue
    st, en = parse(lines[1].split(" --> ")[0]), parse(lines[1].split(" --> ")[1])
    if st < last_end - 1e-4:
        overlaps += 1
    last_end = en
    if en > vd + 0.05:
        length_fail += 1
    body = lines[2:]
    for ln in body:
        if len(ln) > 42:
            length_fail += 1
        if len(ln.split()) < 2 and len(body) > 1:
            orphan_fail += 1
    if len(body) > 2:
        length_fail += 1

print(f"cue_count={len(blocks)}")
print(f"cue_overlap_violations={overlaps} ({'PASS' if overlaps==0 else 'FAIL'})")
print(f"cue_length_violations={length_fail} ({'PASS' if length_fail==0 else 'FAIL'})")
print(f"cue_orphan_line_violations={orphan_fail} ({'PASS' if orphan_fail==0 else 'FAIL'})")
print(f"last_cue_end_s={last_end:.3f} video_duration_s={vd:.3f}")
print("srt_inside_video=PASS" if last_end <= vd + 0.05 else "srt_inside_video=FAIL")
PY
  echo "--- freezedetect ---"
  ffmpeg -v error -i "$VIDEO" -vf "freezedetect=n=0.003:d=1.5,metadata=print" -f null - 2>&1 | grep -E 'freeze_start|freeze_end|lavfi.freezedetect' || echo "no_freeze_events"
  echo "--- contact sheet (6 frames evenly across duration) ---"
  python3 - "$VDUR" "$OUT/contact-sheet.png" "$VIDEO" <<'PY'
import subprocess, sys
vdur, out_png, video = sys.argv[1], sys.argv[2], sys.argv[3]
d = float(vdur)
times = [d * i / 5.0 for i in range(6)]
inputs = []
for t in times:
    inputs.extend(["-ss", f"{t:.3f}", "-i", video])
filter_parts = []
for i in range(6):
    filter_parts.append(f"[{i}:v]scale=320:-1,setsar=1[f{i}]")
filter_parts.append("".join(f"[f{i}]" for i in range(6)) + "hstack=inputs=6[out]")
fc = ";".join(filter_parts)
subprocess.run(
    ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[out]", "-frames:v", "1", out_png],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
print(f"contact_sheet_times_s={','.join(f'{t:.2f}' for t in times)}")
print(f"contact_sheet={out_png}")
PY
} | tee "$REPORT"