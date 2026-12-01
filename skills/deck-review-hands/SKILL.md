---
name: deck-review-hands
description: >
  Standing Cursor Cloud Hands lane for CTH International: score startup pitch decks
  as growth-services clients (investor readiness, Series A, IR) using Next-Teclogi
  rubric v2 and branded one-pager export. Use when: deck review, next-Teclogi screener,
  pitch deck scorecard, CTH International deck ticket. Do not use when: Investor
  Matching fundability mapping, client outreach, or grant proposals.
license: MIT
metadata:
  version: "2.0.0"
  category: operations
  desk: CTH International
---

# Deck Review Hands

Scores one startup pitch deck per ticket against **`docs/deck-review/RUBRIC.md` (v2)**. **Next Teclogi** means a strong fit for CTH International growth services. **Teclogi-like profile = 85** is the numeric benchmark only (no client figures in repo artifacts).

## When to launch

| Actor | Action |
| --- | --- |
| **CTH International desk** | Opens one ticket per deck after desk GO to screen |
| **Orchestrator** (`5dc64ea4`) | Routes lane; collects bc-ids from every sub-agent |
| **Investor Matching** | Handoff packet only after **Strong fit** + **desk GO** |

Do not use this lane for investor lists, outreach, or fundability scoring.

## Launch checklist

1. Read `skills/harness/SKILL.md` and `skills/hands-model-routing/SKILL.md`.
2. Copy `tickets/deck-review-hands/TICKET_TEMPLATE.md` into a dated ticket file.
3. Set `deck_source`, `exclusive_write_paths`, and `read-budget`.
4. Launch **composer-2.5** with **`model_params: { fast: false }`** — **Fast OFF**.
5. Run **fresh** sub-agents per workflow:
   - **EXTRACT** — `tickets/deck-review-hands/prompts/extract.md`
   - **SCORE** — `tickets/deck-review-hands/prompts/score.md` (maker; v2 gates + five criteria)
   - **CHECK** — `tickets/deck-review-hands/prompts/check.md` (**checker ≠ maker**)
6. On checker **PASS**, run **`scripts/deck-review/render_onepager.py`** → PDF + PNG from `templates/deck-review/onepager.html`.
7. Report all **bc-ids** to Orchestrator (`5dc64ea4`).

## Rubric v2 (short)

- **Five criteria** at 20 points each: Team, Impact, Investors, Market, Finance. Scores **1–5**, half steps.
- **Hard gates:** stage ≤ Series A; LatAm HQ/ops; cleantech/CTH; cash-flow positive; ARR growth ≥ 2×. **Fail → No.** **Not found → Maybe cap.**
- **Bands:** Strong ≥ 80 (all gates Pass, willingness to work with CTH); Maybe 56–79; No &lt; 56 or gate Fail.
- **One-pager:** CTH brand colours only (no red); Open Sans; benchmark tick at **85**.

## HITL (hard)

- **No outreach** to any startup.
- **No merge** to `main` without **desk GO**.
- No client financials, term-sheet numbers, fee rates, or investor/lender names in committed artifacts.

## Handoff to Investor Matching

When verdict is **Strong fit** and desk says GO, send the packet in `RUBRIC.md` (company, stage, sector, deck location). Investor Matching owns fundability criteria.

## Model and fleet

| Field | Value |
| --- | --- |
| Model | `composer-2.5` |
| Fast | **OFF** (`fast: false`) |
| Fleet entry | `FLEET_REGISTRY.yaml` — Deck Review Hands (proposed) |
| Parent | Orchestrator `5dc64ea4` |

## Related skills

| Skill | When instead |
| --- | --- |
| `investor-matching-comms` | Mapping investors, post-GO outreach flows |
| `harness` | Ticket fields, lanes, token protocol |
| `hands-model-routing` | Default Hands model policy |
| `cleantechhub-brand` | One-pager colour and typography rules |
| `html-to-pdf` | General HTML→PDF patterns (Playwright) |