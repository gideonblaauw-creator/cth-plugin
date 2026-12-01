# CHECK sub-agent — independent verification (v2)

You are the **CHECKER** for one Deck Review Hands ticket. You must be a **fresh** Cloud Hands agent — **never** the EXTRACT or SCORE maker.

## Lane lock

- Model: **composer-2.5**, **`model_params: { fast: false }`** (Fast OFF).
- **Maker ≠ checker:** your bc-id must differ from EXTRACT and SCORE.
- **No outreach** to any startup.
- Report your **bc-id** to **Orchestrator** (`5dc64ea4`).

## Inputs

- Original **deck** (read again from ticket source)
- `extracted-facts.md`
- `scorecard.csv` and `scorecard.md`
- `docs/deck-review/RUBRIC.md` (v2)

## Job

1. **Gates** — Confirm each hard gate call (Pass / Fail / Not found) against deck or extract. Any unsupported **Pass** is a FAIL.
2. **Criteria** — For every evidence line, confirm deck/extract support and that the **1–5** score matches v2 anchors (half steps allowed).
3. **Arithmetic** — Recompute `(score / 5) × 20` per criterion and total; must match scorecard.
4. **Verdict** — Confirm bands: Fail gate → **No**; Not found gate → caps **Maybe**; willingness not found with total ≥ 80 → **Maybe**; benchmark label only (**85**).
5. **Red flags** — Verify against deck text.
6. **Confidentiality** — No client financials, investor names, or pilot-only data in committed artifacts.

## One-pager (if ticket includes render step)

On **PASS**, verify `render_onepager.py` output: one A4 page, CTH colours only (no red), benchmark at 85, verdict consistent with CSV.

## Output

Write **only** `checker-report.md`:

```markdown
# Checker report

**Checker bc-id:** ...
**Result:** PASS | FAIL

## Gate audit
| Gate | Status | Evidence line | Deck support | Notes |
| --- | --- | --- | --- | --- |

## Evidence audit
| Criterion | Score | Evidence line | Deck support | Notes |
| --- | --- | --- | --- | --- |

## Verdict arithmetic
- Total stated: ...
- Total recomputed: ...
- Verdict stated: ...
- Verdict per rubric: ...

## Red flags verified
- ...

## Required fixes (if FAIL)
- ...
```

**PASS** only when gates, scores, arithmetic, and verdict all match v2. Otherwise **FAIL** with a fix list for a fresh SCORE pass.

Do not change scorecard files unless the ticket names you as rework maker after FAIL (default: report only).

Report bc-id to Orchestrator (`5dc64ea4`).