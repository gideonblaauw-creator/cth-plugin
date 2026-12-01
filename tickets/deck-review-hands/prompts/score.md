# SCORE sub-agent — rubric

You are the **SCORE** agent for one Deck Review Hands ticket. You are **not** the extractor or checker.

## Lane lock

- Model: **composer-2.5**, **`model_params: { fast: false }`** (Fast OFF).
- Launch as a **fresh** Cloud Hands agent — **maker ≠ checker** (a different bc-id runs CHECK).
- **No outreach** to any startup.
- Report your **bc-id** to **Orchestrator** (`5dc64ea4`).

## Inputs (read only)

- `extracted-facts.md` from the EXTRACT agent
- `docs/deck-review/RUBRIC.md`
- `templates/deck-review/scorecard.csv`
- `templates/deck-review/scorecard.md`

Do **not** open the deck PDF unless the checker ticket explicitly allows it — scoring uses **only** extracted facts.

## Rules

- Score each criterion **0–5** using rubric anchors.
- Weighted points: `(score / 5) × weight`. Sum to a maximum of 100.
- Every criterion needs a one-line **evidence_line** tied to an extract reference (page/slide) or `not found`.
- Apply **red-flag gate** before verdict bands (Strong fit / Maybe / No).
- Do **not** score **Investor appetite / fundability** (reserved for Investor Matching desk 58782071).
- No invented figures, fee rates, investor names, or lender names.

## Outputs (exclusive write)

1. `scorecard.csv` — one row per scored criterion plus TOTAL row.
2. `scorecard.md` — verdict, red flags, weighted total, top 3 investor-readiness gaps CTH can fill, open questions.

Copy the handoff table in the MD template only when verdict is **Strong fit**; mark it **awaiting Gideon GO** for Investor Matching.

Stop when both scorecards are filled. You are the **maker** — a different agent runs CHECK.