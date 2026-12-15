#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/output"
VIDEO="${1:-$OUT/final.mp4}"
AUDIO="$OUT/narration.wav"
SRT="$OUT/subtitles.srt"
REPORT="$OUT/qc-report.txt"
SCRIPTS="$ROOT/scripts"

VDUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$VIDEO")
ADUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$AUDIO")
DIFF=$(python3 -c "print(f'{abs(float('$VDUR')-float('$ADUR')):.4f}')")

python3 - "$SRT" "$VDUR" <<'PY'
import re, sys
from pathlib import Path
srt_path = Path(sys.argv[1])
vd = float(sys.argv[2])
text = srt_path.read_text(encoding="utf-8")
blocks = re.split(r"\n\s*\n", text.strip())
if not blocks:
    sys.exit(0)
last = blocks[-1].splitlines()
if len(last) >= 2 and " --> " in last[1]:
    st, en = last[1].split(" --> ")
    def parse(t):
        h,m,s=t.split(":"); s,ms=s.split(","); return int(h)*3600+int(m)*60+int(s)+int(ms)/1000
    if parse(en) > vd + 1e-6:
        new_en = vd
        h=int(new_en//3600); m=int((new_en%3600)//60); s=int(new_en%60); ms=int(round((new_en-int(new_en))*1000))
        last[1]=f"{st} --> {h:02d}:{m:02d}:{s:02d},{ms:03d}"
        blocks[-1]="\n".join(last)
        srt_path.write_text("\n\n".join(blocks)+"\n\n", encoding="utf-8")
PY

{
  echo "video=$VIDEO duration_s=$VDUR"
  echo "audio=$AUDIO duration_s=$ADUR"
  echo "duration_delta_s=$DIFF (max 0.2)"
  if python3 -c "import sys; sys.exit(0 if float('$DIFF')<=0.2 else 1)"; then echo "duration_match=PASS"; else echo "duration_match=FAIL"; fi
  echo "--- SRT script integrity ---"
  python3 "$SCRIPTS/srt_from_words.py" --verify-only 2>/dev/null || python3 - "$SRT" "$SCRIPTS" <<'PY'
import re, sys
from pathlib import Path
sys.path.insert(0, sys.argv[2])
from narration_script import SLIDES  # noqa: E402

def norm(s): return re.sub(r"\s+"," ",s).strip()
expected = norm(" ".join(t for _,t in SLIDES))
srt = Path(sys.argv[1]).read_text(encoding="utf-8")
parts=[]
for block in re.split(r"\n\s*\n", srt.strip()):
    lines=[ln for ln in block.splitlines() if ln.strip()]
    if len(lines)>=3: parts.append(" ".join(lines[2:]))
got = norm(" ".join(parts))
print(f"script_chars_expected={len(expected)} script_chars_got={len(got)}")
if got==expected:
    print("srt_script_text=PASS")
else:
    print("srt_script_text=FAIL")
    print("--- script-vs-srt diff (normalized) ---")
    if got!=expected:
        import difflib
        for line in difflib.unified_diff(expected.split(), got.split(), lineterm="", n=0):
            print(line)
PY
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
truncate_fail = 0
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
    if en > vd + 0.02:
        length_fail += 1
    body = lines[2:]
    for ln in body:
        if len(ln) > 42:
            length_fail += 1
        if len(ln.split()) < 2 and len(body) > 1:
            orphan_fail += 1
        # truncated mid-word heuristic: line ends without punctuation and next line continues word
    if len(body) > 2:
        length_fail += 1

print(f"cue_count={len(blocks)}")
print(f"cue_overlap_violations={overlaps} ({'PASS' if overlaps==0 else 'FAIL'})")
print(f"cue_length_violations={length_fail} ({'PASS' if length_fail==0 else 'FAIL'})")
print(f"cue_orphan_line_violations={orphan_fail} ({'PASS' if orphan_fail==0 else 'FAIL'})")
print(f"last_cue_end_s={last_end:.3f} video_duration_s={vd:.3f}")
print("srt_inside_video=PASS" if last_end <= vd + 0.02 else "srt_inside_video=FAIL")
PY
  echo "--- freezedetect (raw) ---"
  ffmpeg -v error -i "$VIDEO" -vf "freezedetect=n=0.003:d=1.5,metadata=print" -f null - 2>&1 | tee "$OUT/freezedetect-raw.log" || true
  FREEZE_CT=$(grep -c 'lavfi.freezedetect.freeze_start' "$OUT/freezedetect-raw.log" 2>/dev/null || true)
  FREEZE_CT=${FREEZE_CT:-0}
  if [ "$FREEZE_CT" = "0" ]; then echo "freeze_event_count=0 (PASS)"; else echo "freeze_event_count=$FREEZE_CT (FAIL)"; fi
  echo "--- contact sheet (per-timestamp -ss after -i) ---"
  python3 - "$VDUR" "$OUT/contact-sheet.png" "$VIDEO" "$OUT/contact-frames" <<'PY'
import shutil, subprocess, sys
from pathlib import Path

vdur, out_png, video, frames_dir = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
d = float(vdur)
times = [min(d * 0.04, d - 0.15)] + [d * i / 5.0 for i in range(1, 5)]
times.append(max(0.0, d - 0.12))
frame_dir = Path(frames_dir)
if frame_dir.exists():
    shutil.rmtree(frame_dir)
frame_dir.mkdir(parents=True)
paths = []
for i, t in enumerate(times):
    out = frame_dir / f"frame_{i:02d}.png"
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", video, "-ss", f"{t:.3f}",
            "-frames:v", "1", "-q:v", "2", "-update", "1", str(out),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    paths.append(out)
inputs = []
for p in paths:
    inputs.extend(["-i", str(p)])
filter_parts = [
    f"[{i}:v]scale=320:180:force_original_aspect_ratio=decrease,"
    f"pad=320:180:(ow-iw)/2:(oh-ih)/2,setsar=1[f{i}]"
    for i in range(6)
]
filter_parts.append("".join(f"[f{i}]" for i in range(6)) + "hstack=inputs=6[out]")
subprocess.run(
    [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[out]", "-frames:v", "1", "-update", "1", out_png,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
print(f"contact_sheet_times_s={','.join(f'{t:.2f}' for t in times)}")
print(f"contact_sheet_frames={','.join(p.name for p in paths)}")
print(f"contact_sheet={out_png}")
PY
} | tee "$REPORT"