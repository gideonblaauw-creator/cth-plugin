# Deck Review — Next-Teclogi rubric v2

**Lane:** Deck Review Hands (Cursor Cloud Hands)  
**Owner desk:** CTH International  
**Version:** 2.0 (adopted 30 Nov 2026 — Gideon GO)  
**Purpose:** Score a startup pitch deck as a possible client for CleantechHUB International growth services (investor readiness, Series A support, investor relations). **Next Teclogi** means a strong commercial fit for those services. **Teclogi-like profile = 85** (benchmark score out of 100; no client figures in this doc).

**Status:** v2 on draft PR `feat/deck-review-hands`. Do not merge to `main` without desk GO.

## v1 changelog (summary)

v1 used seven weighted criteria (Stage 15, Traction 15, Raise size 10, Sector fit 15, Team 10, Ability to pay 20, IR gaps 15) and bands at **70 / 45**. v2 replaces them with **five equal criteria at 20 points each** (Team, Impact, Investors, Market, Finance), scores **1–5 in half steps**, and moves stage, geography, sector, cash-flow, and growth into **hard gates**. Ability to pay is a **Strong-fit commercial condition** (capacity + willingness to work with CTH), not a weight. Raise size is evidence only. IR gaps are folded into Investors. Traction is folded into Finance and Market.

## Scope and handoffs

- This screener scores the startup and its deck as a **CTH growth-services client**.
- Investor mapping (angels, funds, family offices, DFIs, lists, events) belongs to the **Investor Matching** desk after desk GO on a Strong fit.
- Contracting entity for international growth services is **CLEANTECHHUB INTERNATIONAL S.L.**
- **Investor appetite / fundability** is **not scored** here (criteria owed by Investor Matching).

### Handoff to Investor Matching (Strong fit + desk GO)

| Field | Source |
| --- | --- |
| Company name | Deck or ticket |
| Stage | Gate + Investors evidence |
| Sector | Gate + Impact / Market evidence |
| Deck location | Drive file id and/or archive path from the ticket |

No outreach to the startup from this lane.

## HITL rules

- **No outreach** to any startup from this lane.
- **No merge** of lane artifacts to `main` without desk GO.
- Score only from the deck and paths named on the ticket. Do not invent figures, fee rates, valuations, or investor or lender names.
- Missing facts: mark **not found**; do not invent.

## How the score is built

1. Run **hard gates** first. Any gate **Fail** forces verdict **No**, even if the numeric score is high. Record each gate as **Pass**, **Fail**, or **Not found**.
2. Score each of the five criteria on **1–5** (half points allowed, e.g. 3.5). Use **1** when evidence is very weak; use **not found** in the evidence line and score **1** unless the company does not exist as a contracting party (hard red flag).
3. Points per criterion = `(score / 5) × 20`. **Total maximum = 100** (simple average × 20).
4. Apply **verdict bands** and **red flags**.
5. Every score needs a one-line **evidence** note (slide/page ref or `not found`).

### Weights

| Criterion | Weight | Points formula |
| --- | ---: | --- |
| Team | 20 | score / 5 × 20 |
| Impact | 20 | score / 5 × 20 |
| Investors | 20 | score / 5 × 20 |
| Market | 20 | score / 5 × 20 |
| Finance | 20 | score / 5 × 20 |
| **Total** | **100** | |

## Hard gates

Apply before or alongside the score.

| Gate | Pass | Fail |
| --- | --- | --- |
| Stage ≤ Series A | Pre-seed through Series A, or a clearly labelled preparing-Series-A process | Series B or later as the current round |
| LatAm HQ or operations | HQ or material operations in Latin America or the Caribbean | No LatAm HQ and no LatAm operations |
| Cleantech / CTH sector | Climate, clean energy, circular economy, resilience, or climate-adjacent model with a stated climate hook CTH can stand behind | Generic tech with only a green label, or outside CTH sector |
| Cash-flow positive | Deck or file shows cash-flow positive or EBITDA-positive with a dated source | Still burning cash with no path shown, or pre-revenue |
| ARR growth ≥ 2x | ARR (or clearly equivalent annual revenue run-rate) grew ≥ 2× vs prior year, dated | Growth below 2×, or only projection without trailing evidence |

**Gate Not found:** does not automatically Fail; it **caps the verdict at Maybe** until confirmed (unless another rule forces **No**).

**Any gate Fail → No.**

### Strong-fit commercial condition

Ability to pay is not a sixth weight. For **Strong fit** the company must show:

- **Capacity** to pay for growth services (usually implied when Finance is strong and the cash-flow gate passes); and
- **Willingness** to work with CTH (Team / collaboration evidence). If capacity is clear but willingness is **not found**, cap the verdict at **Maybe**, even when total ≥ 80.

## Verdict bands

| Band | Rule |
| --- | --- |
| **Strong fit** | Total ≥ **80**, **all hard gates Pass**, no hard red flag, willingness to work with CTH evidenced; **85** is the Teclogi-like benchmark, not a second cut |
| **Maybe** | Total **56–79** with no gate **Fail** (gates may be Pass or **Not found**); **or** total ≥ 80 but willingness **not found**; **or** any gate **Not found** when score would otherwise be Strong |
| **No** | Any gate **Fail**; or any hard red flag; or total **< 56** |

## Criteria — anchors (1–5, half steps)

### 1. Team (weight 20)

Commitment, coachability, collaboration with CTH. If leaders are not named, use a scale proxy (headcount, prior institutional rounds, named finance or ops roles).

| Score | Anchor |
| ---: | --- |
| 5 | Named founders plus finance / data-room counterpart; clear commitment; evidence they will work with an advisor |
| 4 | Named founders running the company or raise; collaboration plausible but not yet evidenced |
| 3 | Real team (names or solid proxy) but thin bios, coachability, or willingness |
| 2 | One founder only, or team without names and weak proxy |
| 1 | Team slide missing or generic, and no proxy |

### 2. Impact (weight 20)

Quality of the impact case (not the sector gate alone). Do not award 5 on narrative alone without measured or clearly measurable impact.

| Score | Anchor |
| ---: | --- |
| 5 | Material climate problem plus measured indicators (or credible sourced method in use) plus hard-to-copy approach |
| 4 | Clear climate problem and measured indicators or well-specified measurement plan |
| 3 | Relevant problem but indicators generic or missing |
| 2 | Loose green claim; impact doubtful |
| 1 | No climate or impact case found |

### 3. Investors (weight 20)

IR readiness and CTH’s role. If the pack is complete and CTH has no role, cap at 3 and say so.

| Score | Anchor |
| ---: | --- |
| 5 | Raise type clear; core documents exist; CTH can improve the pack and make aligned introductions |
| 4 | Credible raise and usable deck; standard IR gaps; clear CTH role |
| 3 | Raise stated but documents thin, or pack complete with little for CTH to add |
| 2 | Vague ask, no instrument, or no realistic CTH network fit |
| 1 | No raise intent, or not found |

### 4. Market (weight 20)

| Score | Anchor |
| ---: | --- |
| 5 | Large, well-specified market; demonstrated necessity; clear differentiation in mapped competition |
| 4 | Credible market and differentiation; customer evidence; competition acknowledged |
| 3 | Market described but TAM / competition / differentiation generic |
| 2 | Crowded market with no edge, or niche too small |
| 1 | Market not found or not believable |

### 5. Finance (weight 20)

Consistent with hard gates: a company that fails cash-flow or ARR gates should not receive 5 here.

| Score | Anchor |
| ---: | --- |
| 5 | Cash-flow or EBITDA positive at meaningful scale, with sourced growth at or above 2× ARR equivalent |
| 4 | Post-revenue and profitable or clearly near it, with strong sub-2× growth, or 2× growth shy of proven cash-flow positivity |
| 3 | Real sales and viable model; profitability or growth uneven or partly evidenced |
| 2 | Pre-sales, pilots, or very small revenue; scale still a plan |
| 1 | No sales, no usable financials, or irreconcilable figures |

### Reserved: Investor appetite / fundability

Not scored. Investor Matching owns criteria if needed later.

## Benchmark

**Teclogi-like profile = 85** out of 100: LatAm climate-adjacent operator at or preparing Series A, cash-generative, strong growth, real IR pack CTH can still improve—without embedding any client figures in repo artifacts.

## Red flags

### Hard (force **No**)

- No identifiable contracting party, or refusal to put a mandate in writing.
- Core financial figures irreconcilable, with no owner committed to fix.
- Not a company (idea, student project, competition entry only).
- Another advisor has exclusivity on the same growth-services / IR mandate.
- Only grant administration or audit close-out, with no growth-services mandate.

### Soft (cap at **Maybe** unless owned)

- Engagement cooling: unsigned amendments, readiness materials not delivered, contact only via third parties.
- Billing entity mismatches contract party, or unpaid invoices.
- Group reorganisation leaves counterparty unclear.

## Templates and one-pager

| Artifact | Path |
| --- | --- |
| Scorecard CSV | `templates/deck-review/scorecard.csv` |
| Scorecard Markdown | `templates/deck-review/scorecard.md` |
| One-pager HTML template | `templates/deck-review/onepager.html` |
| Render script (PDF + PNG) | `scripts/deck-review/render_onepager.py` |
| Standing ticket | `tickets/deck-review-hands/TICKET_TEMPLATE.md` |
| Lane skill | `skills/deck-review-hands/SKILL.md` |

Layout rules for the one-pager: CTH palette (Deep Blue `#0C498A`, Light Cyan `#B2EEFA`, Light Green `#9DC384`, Forest Green `#669348`, Sky Blue `#69B5FA`), Open Sans, **no red** for Fail or No. Mark **Confidential — internal CTH**. Show benchmark tick at **85** only.