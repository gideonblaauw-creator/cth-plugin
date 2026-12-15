#!/usr/bin/env python3
"""Build subtitles.srt from known-script words.json (Piper timings)."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORDS = json.loads((ROOT / "output/words.json").read_text(encoding="utf-8"))["words"]
MAX_CHARS = 42
MAX_LINES = 2
MIN_WORDS_PER_LINE = 2


def format_time(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    if ms >= 1000:
        ms = 0
        s += 1
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def wrap_lines(text: str) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current: list[str] = []
    for w in words:
        trial = (" ".join(current + [w])).strip()
        if len(trial) <= MAX_CHARS:
            current.append(w)
        else:
            if current:
                lines.append(" ".join(current))
            current = [w]
    if current:
        lines.append(" ".join(current))
    if len(lines) <= MAX_LINES:
        return lines
    merged = " ".join(lines[: MAX_LINES - 1])
    tail = lines[MAX_LINES - 1] + " " + " ".join(lines[MAX_LINES:])
    return [merged[:MAX_CHARS].rstrip(), tail[:MAX_CHARS].rstrip()]


def fix_orphan_lines(lines: list[str]) -> list[str]:
    if len(lines) != 2:
        return lines
    a, b = lines
    if len(a.split()) < MIN_WORDS_PER_LINE and b:
        merged = (a + " " + b).strip()
        return wrap_lines(merged)[:MAX_LINES]
    if len(b.split()) < MIN_WORDS_PER_LINE:
        merged = (a + " " + b).strip()
        return wrap_lines(merged)[:MAX_LINES]
    return lines


def build_cues(words: list[dict]) -> list[tuple[float, float, str]]:
    cues: list[tuple[float, float, str]] = []
    buf: list[str] = []
    start: float | None = None
    end = 0.0

    def flush():
        nonlocal buf, start
        if not buf or start is None:
            buf, start = [], None
            return
        text = " ".join(buf)
        lines = fix_orphan_lines(wrap_lines(text))
        cues.append((start, end, "\n".join(lines)))
        buf, start = [], None

    for w in words:
        token = w["word"]
        if start is None:
            start = float(w["start"])
        end = float(w["end"])
        trial = (" ".join(buf + [token])).strip()
        lines = fix_orphan_lines(wrap_lines(trial))
        too_long = len(lines) > MAX_LINES or any(len(ln) > MAX_CHARS for ln in lines)
        too_slow = (end - start) > 5.0
        if buf and (too_long or too_slow):
            flush()
            start = float(w["start"])
            buf = [token]
        else:
            buf.append(token)
    flush()

    # Enforce non-overlap: cue i ends before cue i+1 starts
    for i in range(len(cues) - 1):
        st, en, txt = cues[i]
        nst, nen, ntxt = cues[i + 1]
        if en > nst:
            en = max(st + 0.05, nst - 0.001)
            cues[i] = (st, en, txt)
    return cues


def main() -> None:
    cues = build_cues(WORDS)
    out_lines: list[str] = []
    for i, (st, en, txt) in enumerate(cues, 1):
        out_lines.append(str(i))
        out_lines.append(f"{format_time(st)} --> {format_time(en)}")
        out_lines.append(txt)
        out_lines.append("")
    path = ROOT / "output/subtitles.srt"
    path.write_text("\n".join(out_lines), encoding="utf-8")
    print(f"Wrote {path} ({len(cues)} cues)")


if __name__ == "__main__":
    main()