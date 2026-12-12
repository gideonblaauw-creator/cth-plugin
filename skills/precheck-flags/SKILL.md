---
name: precheck-flags
description: >
  Writes VPS flag files for the 17:00 COT Action Item pre-checker (stage 0). Use when:
  pre-check flags, 17:00 prechecker, Action Item Lifecycle stage 0, ITEM-ID.flag output.
  Do not use when: 16:00 desk check-in, 22:00 nightly run, or chat-only handoffs to Desks.
license: MIT
metadata:
  version: "1.0.0"
  category: operations
---

# Pre-check flag files (17:00 COT)

Stage 0 of the Action Item Lifecycle. Cloud Hands **maker** runs judgment on `composer-2.5` with **Fast OFF** (`fast:false`). Output is **files on the VPS Archive**, not chat. Desks read flags only. Gideon keeps the final GO / NO GO in the 17:00 walkthrough (Orchestrator shows counts plus a GO widget).

## Purpose

Find misunderstood or ambiguous Action Items before the 22:00 run. Each flagged item gets one short flag file. Clean items get **no** file.

## Inputs

| Input | Path |
|-------|------|
| Tonight's queue | `/opt/claude-files/Lanes/YYYY-MM-DD/queue.md` |
| Fallback queue | `/opt/claude-files/Lanes/YYYY-MM-DD/candidates-1600.md` (from 16:00 check-in) |
| Per-desk context digest | `/opt/claude-files/Lanes/YYYY-MM-DD/precheck/context/DESK-SLUG.md` |

Digest rules: about 2 KB max; open items, decisions, constraints, owner. One digest per desk that owns queue items tonight.

## Output

| Artifact | Path |
|----------|------|
| Flag file (flagged items only) | `/opt/claude-files/Lanes/YYYY-MM-DD/precheck/flags/DESK-SLUG/ITEM-ID.flag` |
| Per-desk counts (maker) | `/opt/claude-files/Lanes/YYYY-MM-DD/precheck/stats/DESK-SLUG` — one line: `CHECKED CLEAN FLAGGED` |
| Run summary | `/opt/claude-files/Lanes/YYYY-MM-DD/precheck/summary.txt` — from `scripts/precheck/summarize.sh` |

### Flag line format

Exactly **one line**, max **400** characters. Pipe-separated fields. **No pipe character inside a field.**

```text
ITEM-ID | ISSUE: what is misunderstood or ambiguous | CONTEXT: what the desk digest says | FIX: suggested fix
```

Use `scripts/precheck/write_flag.sh` for atomic writes and validation.

## Desk reader rules

Before **22:00** each owning Desk:

1. List its flags dir (or run `scripts/precheck/list_flags.sh DATE DESK-SLUG`).
2. Fix the Action Item in queue or digest context.
3. Rename `ITEM-ID.flag` → `ITEM-ID.fixed` and append **one** line: `FIXED: what changed`.

An open `.flag` at **21:45** holds that item out of the 22:00 run.

## Hard rules

- Do not put pre-check results in Desk chat transcripts as the source of truth.
- Do not change 16:00 check-in artifacts or 22:00 nightly skills in this playbook.
- Do not print or write secrets into flag files.
- `DESK-SLUG` and `ITEM-ID` use `a-z`, `0-9`, and `-` only.
- Clean items: **no** flag file.

## Scripts (cth-plugin)

| Script | Role |
|--------|------|
| `scripts/precheck/write_flag.sh` | Args: date desk item-id issue context fix |
| `scripts/precheck/list_flags.sh` | Args: date `[desk]` — open `.flag` lines and counts |
| `scripts/precheck/summarize.sh` | Args: date — write `summary.txt` |

Tests: `tests/precheck/test_flags.sh` with `PRECHECK_ROOT` pointing at a temp tree.

## Related skills

- `skills/harness/SKILL.md` — tickets and Cloud Hands boundaries
- `skills/hands-model-routing/SKILL.md` — `composer-2.5`, Fast OFF for this maker job