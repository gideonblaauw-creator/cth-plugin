---
name: deck-review-hands
description: >
  Standing Cursor Cloud Hands lane for CTH International: score startup pitch decks
  as growth-services clients (investor readiness, Series A, IR). Use when: deck review,
  next-Teclogi screener, pitch deck scorecard, CTH International deck ticket. Do not
  use when: Investor Matching fundability mapping, client outreach, or grant proposals.
license: MIT
metadata:
  version: "1.0.0"
  category: operations
  desk: CTH International
  owner: Gideon Blaauw
---

# Deck Review Hands

Scores one startup pitch deck per ticket against `docs/deck-review/RUBRIC.md`. **“Next Teclogi”** means a strong fit for CTH International growth services, not a literal client clone.

## When to launch

| Actor | Action |
| --- | --- |
| **CTH International desk** | Opens one ticket per deck after Gideon GO to screen |
| **Orchestrator** (`5dc64ea4`) | Routes lane; collects bc-ids from every sub-agent |
| **Investor Matching** (`58782071`) | Receives handoff packet only after **Strong fit** + **Gideon GO** |

Do not use this lane for investor lists, outreach, or fundability scoring (reserved criteria owed by Investor Matching).

## Launch checklist

1. Read `skills/harness/SKILL.md` and `skills/hands-model-routing/SKILL.md`.
2. Copy `tickets/deck-review-hands/TICKET_TEMPLATE.md` into a dated ticket file.
3. Set `deck_source`, `exclusive_write_paths`, and `read-budget`.
4. Launch **composer-2.5** with **`model_params: { fast: false }`** — **Fast OFF** for this lane.
5. Run **one fresh small agent per deck** for coordination; run three **fresh** sub-agents per workflow:
   - **EXTRACT** — `tickets/deck-review-hands/prompts/extract.md`
   - **SCORE** — `tickets/deck-review-hands/prompts/score.md` (maker)
   - **CHECK** — `tickets/deck-review-hands/prompts/check.md` (**checker ≠ maker**)
6. Fill `templates/deck-review/scorecard.csv` and `scorecard.md` under the VPS folder named on the ticket.
7. Report all **bc-ids** to Orchestrator (`5dc64ea4`) in the ready-ping.

## HITL (hard)

- **No outreach** to any startup from this lane.
- **No merge** of lane registry activation or rubric changes to `main` without **Gideon GO**.
- No client financials, valuations, term-sheet numbers, fee rates, or investor/lender names in committed artifacts.

## Handoff to Investor Matching

When verdict is **Strong fit** and Gideon says GO, send the packet defined in `docs/deck-review/RUBRIC.md` (company name, stage, raise size, sector, deck location). Investor Matching owns fundability criteria — do not invent them here.

## Model and fleet

| Field | Value |
| --- | --- |
| Model | `composer-2.5` |
| Fast | **OFF** (`fast: false`) |
| Fleet entry | `FLEET_REGISTRY.yaml` — Deck Review Hands (proposed; id `TBD-on-registration`) |
| Parent | Orchestrator `5dc64ea4` |

**Note:** `tickets/TEMPLATE.md` still documents Fast ON globally; this lane intentionally uses Fast OFF until Gideon reconciles the template text.

## Related skills

| Skill | When instead |
| --- | --- |
| `investor-matching-comms` | Mapping investors, post-GO outreach flows |
| `harness` | Ticket fields, lanes, token protocol |
| `hands-model-routing` | Default Hands model policy |
| `cth-proposal-build` | Paid commercial proposals, not deck screening |