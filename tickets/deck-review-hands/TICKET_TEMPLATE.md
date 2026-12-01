# Deck Review Hands — standing ticket (one deck)

Copy this block into `tickets/YYYY-MM-DD-deck-review-{company-slug}.md`. One ticket = one deck. **CTH International** desk owns subject and review unless Gideon routes otherwise.

Canonical rubric: `docs/deck-review/RUBRIC.md`  
Lane skill: `skills/deck-review-hands/SKILL.md`

---

```
desk: CTH International
folder: /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/
cursor_project:
cursor_workspace: cth-plugin
done-when: Filled scorecard (CSV + MD) with 0–5 scores, weighted total, verdict, evidence lines per criterion, red flags, top 3 IR gaps, and open questions; checker PASS on every evidence line; bc-ids reported to Orchestrator (5dc64ea4)
model: composer-2.5 (fast=false)
model_params:
  fast: false
lane: drive-folder | github-pr
tier: 0
hitl: No outreach to any startup; no merge to main without Gideon GO; no investor/lender names or client financials in repo artifacts
reviewer: CTH International desk
context:
  deck_source: Drive file id OR VPS/archive path (exactly one primary deck)
  deck_hash_or_size: verify before score (sha256 or byte size)
  rubric: docs/deck-review/RUBRIC.md
  exclusive_write_paths:
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/extracted-facts.md
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/scorecard.csv
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/scorecard.md
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/checker-report.md
  sub_agents:
    - id: extract
      prompt: tickets/deck-review-hands/prompts/extract.md
      fresh_agent: true
    - id: score
      prompt: tickets/deck-review-hands/prompts/score.md
      fresh_agent: true
    - id: check
      prompt: tickets/deck-review-hands/prompts/check.md
      fresh_agent: true
      maker_ne_checker: false
files:
  - {deck file — read only}
  - docs/deck-review/RUBRIC.md
  - templates/deck-review/scorecard.csv
  - templates/deck-review/scorecard.md
read-budget: deck PDF ≤ 200 KB text extract equivalent; ≤ 12 supporting files; stop at read-budget
```

## Model routing (lane lock)

- **composer-2.5**, **Fast OFF** (`model_params: { fast: false }`).
- **One fresh small Cloud Hands agent per deck** for the orchestrating maker workflow.
- **Sub-agents:** three separate fresh agents — EXTRACT → SCORE → CHECKER. The CHECKER must never be the same bc-id as EXTRACT or SCORE (**maker ≠ checker**).
- Report all bc-ids to **Orchestrator** (`5dc64ea4`).

## Inputs

| Input | Required |
| --- | --- |
| Deck | Drive file id or archive path on ticket |
| Rubric | `docs/deck-review/RUBRIC.md` |

## Outputs

| Output | Path (under exclusive write) |
| --- | --- |
| Extracted facts (verbatim + page refs) | `extracted-facts.md` |
| Scorecard CSV | `scorecard.csv` |
| Scorecard Markdown | `scorecard.md` |
| Checker report | `checker-report.md` |

## Workflow

1. **EXTRACT** — Run `prompts/extract.md`. Output `extracted-facts.md` only.
2. **SCORE** — Run `prompts/score.md` using **only** `extracted-facts.md`. Fill scorecard templates.
3. **CHECK** — Run `prompts/check.md`. Independent agent re-reads the deck and flags unsupported scores or evidence lines.

## Exclusive write path

Only the paths listed under `exclusive_write_paths` may be created or overwritten. Do not write elsewhere on the VPS or repo unless the ticket adds an explicit path.

## HITL

- No contact with the startup.
- Strong fit does **not** trigger Investor Matching until **Gideon GO**.
- Draft PRs for `cth-plugin` lane docs only when ticket says `lane: github-pr`.