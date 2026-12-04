# Hands ticket — 17:00 COT pre-checker (Action Item Lifecycle stage 0)

Copy the block below into a nightly ticket file. Lane A or VPS write per Infra lock.

```
desk: Orchestrator
folder: /opt/claude-files/Lanes/YYYY-MM-DD/precheck/
cursor_project: CTH-Infrastructure
cursor_workspace: cth-plugin
done-when: Every tonight Action Item for each owning desk is judged; flagged items have one .flag file; clean items have no file; precheck/stats/DESK-SLUG and precheck/summary.txt exist; summary flagged counts match open .flag files.
model: composer-2.5 (fast=false)
files:
  - /opt/claude-files/Lanes/YYYY-MM-DD/queue.md
  - /opt/claude-files/Lanes/YYYY-MM-DD/candidates-1600.md
  - /opt/claude-files/Lanes/YYYY-MM-DD/precheck/context/*.md
  - scripts/precheck/write_flag.sh
  - scripts/precheck/list_flags.sh
  - scripts/precheck/summarize.sh
  - skills/precheck-flags/SKILL.md
read-budget: queue + desk context digests only; no file over 200 KB; about 60 read steps cap
lane: drive-folder
tier: 0
hitl: no change to 16:00 check-in outputs; no 22:00 nightly execution; Gideon GO/NO GO only in 17:00 walkthrough
reviewer: Orchestrator
context: |
  Goal: Run stage-0 pre-check for tonight's Action Items. Read skills/precheck-flags/SKILL.md.

  Inputs:
  - Primary queue: Lanes/YYYY-MM-DD/queue.md
  - If queue is empty or stale, use candidates-1600.md from the 16:00 check-in (do not edit that file).
  - One digest per desk: precheck/context/DESK-SLUG.md

  Work:
  - For each item, use the owning desk digest. Flag only when issue, context, or fix is unclear.
  - Write flags with scripts/precheck/write_flag.sh (never hand-roll paths).
  - Per desk, write precheck/stats/DESK-SLUG as one line: CHECKED CLEAN FLAGGED (integers).
  - Run scripts/precheck/summarize.sh DATE.

  Out of scope:
  - Editing 16:00 desk check-in skills, scripts, or candidates files beyond read.
  - Running or changing the 22:00 nightly routine.
  - Posting flag text into Desk chats as the system of record.
  - Gideon GO/NO GO (Orchestrator walkthrough only).

  Done when:
  - summary.txt lists each desk with checked/clean/flagged.
  - list_flags.sh shows only intended open flags.
  - No .flag file over 400 chars or with pipe characters inside fields.
```

## Goal

Judge tonight's Action Items against per-desk digests. Write VPS flag files for ambiguous items only.

## Inputs

- `Lanes/YYYY-MM-DD/queue.md` or `candidates-1600.md`
- `precheck/context/DESK-SLUG.md` per owning desk

## Done when

- Flag files exist only for flagged items under `precheck/flags/DESK-SLUG/`.
- `precheck/stats/*` and `precheck/summary.txt` are written.
- Scripts validate; open flag count matches stats.

## Out of scope

- 16:00 desk check-in craft or edits.
- 22:00 nightly routine files or skills.
- Chat transcripts as Desk-facing output.