# Deck review scorecard — rubric v2

**Company:** _{name}_  
**Deck:** _{path or Drive id}_  
**Reviewed:** _{ISO date, America/Bogota}_  
**Lane:** Deck Review Hands · **scorer bc-id:** _{id}_ · **checker bc-id:** _{id}_

## Verdict

**{Strong fit | Maybe | No}** — total: **_{0–100}_** / 100 (benchmark: Teclogi-like profile = **85**)

### Hard gates

| Gate | Status | Evidence (one line) |
| --- | --- | --- |
| Stage ≤ Series A | Pass / Fail / Not found | |
| LatAm HQ or operations | Pass / Fail / Not found | |
| Cleantech / CTH sector | Pass / Fail / Not found | |
| Cash-flow positive | Pass / Fail / Not found | |
| ARR growth ≥ 2x | Pass / Fail / Not found | |

_Any gate **Fail** → **No**. Gate **Not found** caps at **Maybe** unless desk rules otherwise._

### Willingness to work with CTH

**{Pass | Fail | Not found}** — _{evidence}_

If **not found** and total ≥ 80, verdict is **Maybe**.

### Red flags

| Severity | Flag | Evidence |
| --- | --- | --- |
| hard / soft / none | _{description}_ | _{page or not found}_ |

## Scores

| Criterion | Weight | Score (1–5, half steps) | Points | Evidence (one line) |
| --- | ---: | ---: | ---: | --- |
| Team | 20 | | | |
| Impact | 20 | | | |
| Investors | 20 | | | |
| Market | 20 | | | |
| Finance | 20 | | | |
| **Total** | **100** | _{avg / 5}_ | **_{sum}_** | |

_Rubric:_ `docs/deck-review/RUBRIC.md` v2

## Strengths and gaps

**Top strengths**

1. _{strength}_ — _{evidence}_
2. _{strength}_ — _{evidence}_
3. _{strength}_ — _{evidence}_

**Top gaps**

1. _{gap}_ — _{evidence}_
2. _{gap}_ — _{evidence}_
3. _{gap}_ — _{evidence}_

## What CTH could sell them

_{Three to five lines: investor-readiness, Series A / IR support, introductions after desk GO — or what must change before a second look if verdict is No.}_

## Open questions (for desk)

- _{question}_

## One-pager artifact

After checker **PASS**, render branded one-pager:

```bash
python3 scripts/deck-review/render_onepager.py \
  --csv scorecard.csv \
  --out-dir /opt/claude-files/Projects/CTH-International/deck-reviews/{slug}/
```

Outputs: `scorecard-{slug}-v2.pdf` and `.png` (plus filled HTML). Template: `templates/deck-review/onepager.html`.

## Investor Matching handoff (Strong fit + desk GO only)

| Field | Value |
| --- | --- |
| Company name | |
| Stage | |
| Sector | |
| Deck location | |

_No startup outreach from this lane._