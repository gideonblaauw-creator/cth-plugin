#!/usr/bin/env python3
"""Build subtitles.srt from known-script words.json — whole words only, no truncation."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
if str(SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCRIPTS))
from narration_script import SLIDES  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
WORDS = json.loads((ROOT / "output/words.json").read_text(encoding="utf-8"))["words"]
MAX_CHARS = 42
MAX_LINES = 2


def canonical_script() -> str:
    return " ".join(text.strip() for _, text in SLIDES)


def normalize_text(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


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


def layout_two_lines(word_tokens: list[str]) -> list[str] | None:
    if not word_tokens:
        return None
    lines: list[str] = []
    current: list[str] = []
    for w in word_tokens:
        trial = " ".join(current + [w])
        if len(trial) <= MAX_CHARS:
            current.append(w)
            continue
        if current:
            lines.append(" ".join(current))
            current = [w]
            if len(lines) >= MAX_LINES:
                return None
        else:
            return None
    if current:
        if len(lines) >= MAX_LINES:
            return None
        lines.append(" ".join(current))
    if not lines or len(lines) > MAX_LINES:
        return None
    if len(lines) == 2 and len(lines[1].split()) < 2:
        merged = " ".join(lines)
        if len(merged) <= MAX_CHARS:
            return [merged]
        return None
    return lines


def is_sentence_end(token: str) -> bool:
    return bool(re.search(r"[.!?][\"'»»]*$", token))


def last_clause_break_index(word_tokens: list[str]) -> int | None:
    for i in range(len(word_tokens), 1, -1):
        if re.search(r"[,;:][\"'»»]*$", word_tokens[i - 1]):
            return i
    return None


def cue_end_index(tokens: list[str], start: int) -> int:
    n = len(tokens)
    i = start
    buf: list[str] = []
    last_fit = start + 1

    while i < n:
        buf.append(tokens[i])
        if layout_two_lines(buf) is None:
            if len(buf) == 1:
                raise ValueError(f"Word too long for one cue line: {buf[0]!r}")
            brk = last_clause_break_index(buf[:-1])
            return start + brk if brk else last_fit
        last_fit = i + 1
        if is_sentence_end(tokens[i]):
            return last_fit
        if len(buf) >= 12:
            brk = last_clause_break_index(buf)
            if brk and brk < len(buf):
                return start + brk
            return last_fit
        i += 1
    return last_fit


def build_cues(words: list[dict]) -> list[tuple[float, float, str]]:
    tokens = [w["word"] for w in words]
    cues: list[tuple[float, float, str]] = []
    idx = 0
    while idx < len(tokens):
        end_idx = cue_end_index(tokens, idx)
        chunk = tokens[idx:end_idx]
        lines = layout_two_lines(chunk)
        assert lines is not None
        st = float(words[idx]["start"])
        en = float(words[end_idx - 1]["end"])
        cues.append((st, en, "\n".join(lines)))
        idx = end_idx

    for i in range(len(cues) - 1):
        st, en, txt = cues[i]
        nst = cues[i + 1][0]
        if en > nst:
            cues[i] = (st, max(st + 0.02, nst - 0.001), txt)
    return cues


def srt_plaintext(srt_body: str) -> str:
    blocks = re.split(r"\n\s*\n", srt_body.strip())
    parts: list[str] = []
    for block in blocks:
        lines = [ln for ln in block.splitlines() if ln.strip()]
        if len(lines) >= 3:
            parts.append(" ".join(lines[2:]))
    return normalize_text(" ".join(parts))


def clamp_last_cue(cues: list[tuple[float, float, str]], video_dur: float) -> None:
    if not cues:
        return
    st, en, txt = cues[-1]
    if en > video_dur:
        cues[-1] = (st, video_dur, txt)


def verify_srt_file(path: Path) -> None:
    recovered = srt_plaintext(path.read_text(encoding="utf-8"))
    expected = normalize_text(canonical_script())
    if recovered != expected:
        raise SystemExit(f"SRT text mismatch: expected {len(expected)} chars, got {len(recovered)} chars")


def main() -> None:
    if "--verify-only" in sys.argv:
        verify_srt_file(ROOT / "output/subtitles.srt")
        print("verify-only: PASS")
        return

    cues = build_cues(WORDS)
    out_lines: list[str] = []
    for i, (st, en, txt) in enumerate(cues, 1):
        out_lines.append(str(i))
        out_lines.append(f"{format_time(st)} --> {format_time(en)}")
        out_lines.append(txt)
        out_lines.append("")
    srt_body = "\n".join(out_lines)
    path = ROOT / "output/subtitles.srt"
    path.write_text(srt_body, encoding="utf-8")

    recovered = srt_plaintext(srt_body)
    expected = normalize_text(canonical_script())
    if recovered != expected:
        diff_path = ROOT / "output/srt-script-diff.txt"
        diff_path.write_text(
            f"EXPECTED ({len(expected)} chars):\n{expected}\n\nGOT ({len(recovered)} chars):\n{recovered}\n",
            encoding="utf-8",
        )
        raise SystemExit(f"SRT text does not match script — wrote {diff_path}")

    print(f"Wrote {path} ({len(cues)} cues); script integrity OK ({len(expected)} chars)")


if __name__ == "__main__":
    main()