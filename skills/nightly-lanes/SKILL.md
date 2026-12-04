---
name: nightly-lanes
description: >
  Orchestrator nightly lane routines: launch queue, waves, scoreboard, and 06:30 close-out.
  Use when: 22:00 night runs, nightly launches, queue.md, overnight.md, or autonomy ledger
  on the box. Do not use when: day-time Hands without a night lane ticket (use harness).
license: MIT
metadata:
  version: "0.1.0"
  category: operations
  desk: Orchestrator
---

# Nightly lanes

Orchestrator runs nightly lanes on the box. Lane artifacts live under `/workspace/nightly-lanes/` (for example `queue.md`, `overnight.md`, and scoreboard JSON).

Autonomy ramp (launch and HITL card budgets, promotion gates): `skills/autonomy-ramp/SKILL.md`.

Night maker git rules (push to own `cursor/*` branch): `skills/night-lanes/SKILL.md` when present on `main`.

## Related skills

| Skill | When instead |
| --- | --- |
| `autonomy-ramp` | L0–L3 levels, ramp schedule, quality gates, and ledger fields |
| `action-item-protocol` | Action Items rows, Output type, and review packs for HITL cards |
| `harness` | Cloud Hands ticket contract and daily job budget locks |