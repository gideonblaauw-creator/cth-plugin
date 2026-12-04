---
name: autonomy-ramp
description: >
  Nightly Runs autonomy ramp for Orchestrator: launch and HITL card budgets, L0–L3 levels,
  promotion gates, quality gates, and measurement. Use when: night launch budget, autonomy
  level, promote or demote an action class, autonomy ledger, overnight Autonomy section,
  or 06:30 close-out metrics. Do not use when: Action Items row shape only (use
  action-item-protocol) or night maker git push rules (use night-lanes).
license: MIT
metadata:
  version: "1.0.0"
  category: operations
  desk: Orchestrator
  approved: "2026-12-04T13:44 America/Bogota"
  approver: Gideon Blaauw
---

# Nightly Runs autonomy ramp

**Approved:** Gideon Blaauw, 4 Dec 2026, 13:44 COT.

## Goal

Over time, more actions run fully on their own without HITL.

- Night **launches** go from **40** to **100**.
- HITL **review cards** go from **40** to **20**.
- **Target date:** 31 Jan 2027, but only if the quality gates hold. Otherwise the last step moves to February.

## Autonomy levels

Levels apply by **Output type** and **action class**.

| Level | Name | Action classes |
| --- | --- | --- |
| **L0** | Auto | Research, internal documents, data refresh, Notion status updates, test-only code. |
| **L1** | Auto plus digest | Internal code changes with checker PASS, CI green, and before/after screenshots, listed in the **06:30** report. Merging to `main` without a typed GO needs Gideon's explicit rule change per repo. Until he gives it, L1 code stays at L2. |
| **L2** | Batch GO | Similar items on one card (for example 10 outreach emails). |
| **L3** | Always single HITL | Anything sent or posted under Gideon's name, payments, keys and credentials, legal documents, client-facing decks, and public deploys. **L3 never moves.** |

## Promotion and demotion

1. An action class moves **up one level** after **10 Gideon approvals in a row** with no edits.
2. **One reject** or **one incident** moves it **down one level** at once.
3. Gideon confirms every promotion at the **17:00** walkthrough. No agent promotes a class itself.

## Quality gates

Check these on the **last 7 nights** before each step up:

| Gate | Threshold |
| --- | --- |
| First-pass checker PASS | At least **75%** |
| Unpushed makers | **0** |
| Gideon approve-unchanged | At least **80%** |
| Disk, swap, and load | Within limits |

If a gate is red, hold the step.

## Ramp schedule

| Window | Launches | HITL cards (about) |
| --- | ---: | ---: |
| Baseline at **40** launches until **11 Dec 2026** | 40 | 40 |
| **11 to 24 Dec 2026** | 55 | 35 |
| **5 to 18 Jan 2027** | 75 | 28 |
| **19 to 31 Jan 2027** | 100 | 20 |

During baseline, every card gets an outcome: `approved_unchanged`, `edited`, `rejected`, or `no_go`.

## Rework fixes

These are the first-pass quality levers:

1. Every ticket states **audience**, **goal**, and **recipient**.
2. Makers render and self-check their output (PNG or PDF) for blank bands, clipping, and placeholders before handoff.
3. The standing pre-checker runs before a card reaches Gideon.

## Measurement

**Ledger.** Orchestrator appends one JSON line per answered GO card to `/workspace/nightly-lanes/autonomy-ledger.jsonl` on the box. Each line includes `date`, `output_type`, `item`, and `outcome`.

**06:30 close-out.** The close-out writes an **Autonomy** section in `overnight.md`. It includes:

- Launches
- First-pass PASS rate
- Cards by Output type
- 7-day outcomes per type
- 10-in-a-row streaks
- Current step
- Gate status

Report only. The budget changes only on Gideon's GO.

## OPEN (decisions for Gideon)

1. Which classes he will stop reviewing first (merges to internal repos).
2. Whether **100** counts checker runs.
3. The monthly Cursor spend ceiling.

## Related skills

| Skill | When instead |
| --- | --- |
| `action-item-protocol` | Output column, HITL card shape, and review packs |
| `nightly-lanes` | Lane queue, waves, and morning close-out paths |
| `night-lanes` | Night maker push to own `cursor/*` branch |
| `pre-checker` | Standing pre-check before cards reach Gideon |
| `harness` | Cloud Hands tickets and HITL locks |