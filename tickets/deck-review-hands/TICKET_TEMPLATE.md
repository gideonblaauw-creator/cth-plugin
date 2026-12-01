# Deck Review Hands — standing ticket (one deck)

Copy this block into `tickets/YYYY-MM-DD-deck-review-{company-slug}.md`. One ticket = one deck. **CTH International** desk owns subject and review unless routed otherwise.

Canonical rubric: `docs/deck-review/RUBRIC.md` (**v2**)  
Lane skill: `skills/deck-review-hands/SKILL.md`

---

```
desk: CTH International
folder: /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/
cursor_project:
cursor_workspace: cth-plugin
done-when: Filled v2 scorecard (CSV + MD) with gates, 1–5 criteria (half steps), total, verdict, strengths/gaps, cth_sell; checker PASS on gates, scores, and arithmetic; one-pager PDF+PNG rendered; bc-ids reported to Orchestrator (5dc64ea4)
model: composer-2.5 (fast=false)
model_params:
  fast: false
lane: drive-folder | github-pr
tier: 0
hitl: No outreach to any startup; no merge to main without desk GO; no investor/lender names or client financials in repo artifacts
reviewer: CTH International desk
context:
  deck_source: Drive file id OR VPS/archive path (exactly one primary deck)
  deck_hash_or_size: verify before score (sha256 or byte size)
  rubric: docs/deck-review/RUBRIC.md
  rubric_version: v2
  exclusive_write_paths:
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/extracted-facts.md
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/scorecard.csv
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/scorecard.md
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/checker-report.md
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/scorecard-{company-slug}-v2.pdf
    - /opt/claude-files/Projects/CTH-International/deck-reviews/{company-slug}/scorecard-{company-slug}-v2.png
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
      maker_ne_checker: true
    - id: render
      note: After checker PASS, run scripts/deck-review/render_onepager.py (same maker or fresh agent per ticket)
files:
  - {deck file — read only}
  - docs/deck-review/RUBRIC.md
  - templates/deck-review/scorecard.csv
  - templates/deck-review/scorecard.md
  - templates/deck-review/onepager.html
  - scripts/deck-review/render_onepager.py
read-budget: deck PDF ≤ 200 KB text extract equivalent; ≤ 12 supporting files; stop at read-budget
```

## Model routing (lane lock)

- **composer-2.5**, **Fast OFF** (`model_params: { fast: false }`).
- **One fresh small Cloud Hands agent per deck** for the orchestrating maker workflow.
- **Sub-agents:** EXTRACT → SCORE → CHECKER (fresh agents; checker ≠ maker).
- **Render:** after checker **PASS**, fill one-pager from CSV (Playwright PDF + PNG).
- Report all bc-ids to **Orchestrator** (`5dc64ea4`).

## Inputs

| Input | Required |
| --- | --- |
| Deck | Drive file id or archive path on ticket |
| Rubric v2 | `docs/deck-review/RUBRIC.md` |

## Outputs

| Output | Path (under exclusive write) |
| --- | --- |
| Extracted facts (verbatim + page refs) | `extracted-facts.md` |
| Scorecard CSV (v2 schema) | `scorecard.csv` |
| Scorecard Markdown | `scorecard.md` |
| Checker report | `checker-report.md` |
| One-pager PDF + PNG | `scorecard-{slug}-v2.pdf`, `.png` |

## Workflow

1. **EXTRACT** — `prompts/extract.md` → `extracted-facts.md` (include hard-gate facts).
2. **SCORE** — `prompts/score.md` using **only** extract → v2 scorecards + strengths/gaps/cth_sell.
3. **CHECK** — `prompts/check.md` → gates, arithmetic, verdict vs v2.
4. **RENDER** (on PASS) — `python3 scripts/deck-review/render_onepager.py --csv scorecard.csv --out-dir {folder}`.

## Exclusive write path

Only the paths listed under `exclusive_write_paths` may be created or overwritten.

## HITL

- No contact with the startup.
- Strong fit does **not** trigger Investor Matching until **desk GO**.
- Draft PRs for `cth-plugin` lane docs only when ticket says `lane: github-pr`.