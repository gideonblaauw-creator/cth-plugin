#!/usr/bin/env python3
"""Build subtitles.srt from words.json with ~42 chars/line, max 2 lines per cue."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORDS = json.loads((ROOT / "output/words.json").read_text(encoding="utf-8"))["words"]
MAX_CHARS = 42
MAX_LINES = 2


def format_time(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def chunk_words(words: list[dict]) -> list[tuple[float, float, str]]:
    cues: list[tuple[float, float, str]] = []
    buf: list[str] = []
    start: float | None = None
    end: float = 0.0

    def flush():
        nonlocal buf, start, end
        if not buf or start is None:
            buf = []
            start = None
            return
        text = " ".join(buf)
        # split into lines up to MAX_CHARS
        lines: list[str] = []
        while text:
            if len(text) <= MAX_CHARS:
                lines.append(text)
                break
            cut = text.rfind(" ", 0, MAX_CHARS + 1)
            if cut < 10:
                cut = MAX_CHARS
            lines.append(text[:cut].strip())
            text = text[cut:].strip()
        if len(lines) > MAX_LINES:
            lines = [" ".join(lines[:MAX_LINES - 1]), lines[MAX_LINES - 1][:MAX_CHARS]]
        cues.append((start, end, "\n".join(lines)))
        buf = []
        start = None

    for w in WORDS:
        token = w["word"]
        if start is None:
            start = w["start"]
        end = w["end"]
        candidate = (" ".join(buf + [token])).strip()
        lines_est = (len(candidate) + MAX_CHARS - 1) // MAX_CHARS
        if len(buf) >= 8 or lines_est > MAX_LINES or (end - (start or 0)) > 5.5:
            flush()
            start = w["start"]
            buf = [token]
        else:
            buf.append(token)
    flush()
    return cues


def main() -> None:
    cues = chunk_words(WORDS)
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