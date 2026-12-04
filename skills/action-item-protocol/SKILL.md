---
name: action-item-protocol
description: >
  Action Item Protocol for Notion Action Items rows, HITL cards, review packs, and evidence.
  Use when: creating or updating action items, shaping HITL or overnight lines, or packing
  work for Gideon review. Do not use when: Pre-Checker compliance flags only (use pre-checker)
  or meeting intake without Action Items rows (use meeting-protocol).
license: MIT
metadata:
  version: "2.4.0"
  category: operations
  desk: Orchestrator
---

# Action Item Protocol

**Version:** v2.4 (4 Dec 2026)

This playbook rules Notion **Action Items** rows, HITL cards, and review packs for Orchestrator and desks. Row-column compliance checks live in `skills/pre-checker/SKILL.md`. VPS archive mirror (source of truth on OVH): `/opt/claude-files/Ops/protocols/action-item-protocol-v2.4-2026-12-04.md`. Do not clone archive protocol files into this repo.

Nightly autonomy levels and launch ramp: `skills/autonomy-ramp/SKILL.md`.

## Output type and review pack

1. Every action item has one **Output** value: **Code change**, **Deck / PDF**, **Document**, **Email draft**, **Research / data**, **Config / infra**, or **Decision only**. Set the value when you create the row. The Notion Action Items database has an **Output** column.

2. Every HITL card and every Daily Note or overnight line shows the **Output** value first. Gideon sees what he will review before other detail.

3. A **Code change** review pack always has: the PR link, one line that states the expected visible change, and before/after screenshots (desktop 1440×900 and mobile 390×844) of each changed page. A Hands agent renders screenshots from the branch and from live. A checker markdown report is internal. It never counts as the review asset.

4. A **Deck / PDF** or **Document** review pack has the actual file (a PDF or a link). It does not use a checker report as the review asset.

## Related skills

| Skill | When instead |
| --- | --- |
| `pre-checker` | Daily rule-compliance flags and Note proposals only |
| `meeting-protocol` | Meeting PRE/DURING/POST without full Action Items lifecycle |
| `harness` | Cloud Hands ticket fields and lanes |