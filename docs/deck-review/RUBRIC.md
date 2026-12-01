# Deck Review — Next-Teclogi rubric

**Lane:** Deck Review Hands (Cursor Cloud Hands)  
**Owner desk:** CTH International (ticketed on Gideon GO)  
**Purpose:** Score a startup pitch deck as a possible client for CleantechHUB (CTH) International growth services — investor readiness, Series A support, and investor relations (IR). “Next Teclogi” means a strong commercial fit for those services, not a copy of any one prior client.

**Status:** Adopted for the standing lane (draft PR). Do not merge to `main` without Gideon GO.

## Scope and handoffs

- This screener scores the startup and its deck as a **CTH growth-services client**.
- Investor mapping (angels, funds, family offices, DFIs, lists, events) belongs to the **Investor Matching** desk (58782071), after Gideon greenlights a company.
- Contracting entity for international growth services is **CLEANTECHHUB INTERNATIONAL S.L.**, not the Colombian foundation.
- **Investor appetite / fundability** is **not scored** in this version. Criteria for that factor are owed by Investor Matching. Do not invent weights or anchors here.

### Handoff to Investor Matching (after Strong fit + Gideon GO)

Send a minimal packet:

| Field | Source |
| --- | --- |
| Company name | Deck or ticket |
| Stage | Rubric Stage score + evidence |
| Raise size | Rubric Raise size score + evidence |
| Sector | Rubric Sector fit score + evidence |
| Deck location | Drive file id and/or archive path from the ticket |

No outreach to the startup. Investor Matching picks up fundability and mapping only after Gideon GO.

## HITL rules

- **No outreach** to any startup (no email, DM, or contact) from this lane.
- **No merge** of lane artifacts or registry activation to `main` without **Gideon GO**.
- Score only from the deck and paths named on the ticket. Do not invent figures, fee rates, valuations, or investor or lender names.
- Missing facts: score the gap honestly and mark evidence **not found**.

## How the score is built

Each criterion is scored **0–5** from evidence in the deck (and cited supporting files allowed on the ticket). Weighted points = `(score / 5) × weight`. Sum weighted points. **Maximum 100.**

Every score needs a one-line **evidence** note (deck page or slide ref, file path, or `not found`).

| Criterion | Weight |
| --- | ---: |
| Stage | 15 |
| Traction | 15 |
| Raise size | 10 |
| Sector fit (cleantech / LATAM) | 15 |
| Team | 10 |
| Ability to pay | 20 |
| Investor-readiness gaps CTH can fill | 15 |
| Investor appetite / fundability | *reserved — Investor Matching desk* |
| **Total of scored weights** | **100** |

Red flags are a **gate**, not a weighted criterion.

### Verdict bands

| Band | Rule |
| --- | --- |
| **Strong fit** | Weighted score ≥ 70, no hard red flag, and Ability to pay ≥ 3 |
| **Maybe** | Weighted score 45–69, or score ≥ 70 but Ability to pay is 2, or only soft red flags |
| **No** | Weighted score < 45, or any hard red flag, or Ability to pay ≤ 1 |

## Criteria — anchors (0–5)

### 1. Stage (weight 15)

Is the startup in, or clearly preparing, an institutional growth round?

| Score | Anchor |
| ---: | --- |
| 5 | Live Series A (or equivalent growth equity) process, or a parallel institutional mezzanine / debt raise already in market |
| 4 | Clearly preparing a Series A or equivalent in the next two quarters, with a current investor deck |
| 3 | Later-stage (for example Series B/C) still needing IR, or a growth raise that is real but paused or being re-sequenced (equity deferred for debt, or similar) |
| 2 | Seed or pre-A; institutional raise is a stretch |
| 1 | Accelerator, prize, or competition stage only (for example a short Climate Launchpad or hackathon pitch) |
| 0 | Pre-product idea, or no raise planned (`not found`) |

### 2. Traction (weight 15)

| Score | Anchor |
| ---: | --- |
| 5 | Post-revenue and profitable at EBITDA (or equivalent), with recent growth cited to a dated source |
| 4 | Post-revenue at meaningful scale, growth evidenced, profitability not yet shown but not contradicted |
| 3 | Early revenue or contracted backlog, figures internally consistent |
| 2 | Pilot, users, or letters of intent only; little or no revenue |
| 1 | Traction claimed but figures conflict or lack a source |
| 0 | No traction, or `not found` |

### 3. Raise size (weight 10)

| Score | Anchor |
| ---: | --- |
| 5 | Ask of US$10M+ or a staged plan with a first close of at least US$5M plus a clearly larger facility behind it |
| 4 | Ask of at least US$5M |
| 3 | Ask of US$2M–under US$5M |
| 2 | Ask under US$2M |
| 1 | Grant-only, prize, or unspecified ticket |
| 0 | No raise stated (`not found`) |

### 4. Sector fit — cleantech / LATAM (weight 15)

| Score | Anchor |
| ---: | --- |
| 5 | LATAM operator in cleantech / climate, with proprietary operating or underwriting data |
| 4 | LATAM + clear climate or cleantech fit, or a climate-adjacent model (logistics, mobility, embedded finance) with a stated climate hook |
| 3 | Either a strong LATAM base or a strong climate fit, but not both |
| 2 | Loose adjacency only (generic tech with a green label) |
| 1 | Outside LATAM and outside climate / cleantech |
| 0 | Sector and geography `not found` |

### 5. Team (weight 10)

| Score | Anchor |
| ---: | --- |
| 5 | Named founders plus a finance / data-room lead, with roles clear in the deck |
| 4 | Named founders who are clearly running the raise; finance lead implied or named elsewhere |
| 3 | Founders named, roles thin, bios missing |
| 2 | One founder only, or team described without names |
| 1 | Team slide missing or generic |
| 0 | `not found` |

### 6. Ability to pay (weight 20)

Commercial gate for growth services (generic patterns from prior engagements — no client names or fee rates in this doc).

| Score | Anchor |
| ---: | --- |
| 5 | Evidence the company can support a success-only mandate (post-revenue and profitable, or equivalent capacity) and is willing to contract across equity / mezzanine / debt |
| 4 | Clear capacity and willingness to pay a retainer plus success fee, or success-only with only minor structure gaps |
| 3 | Capacity exists (operations, a live raise, or a sponsor) but the fee structure is unsigned or still in negotiation |
| 2 | Verbal interest only; no mandate and weak evidence of capacity |
| 1 | Prior unpaid or stalled billing on comparable work, or only a grant close-out relationship |
| 0 | No mandate found, or explicit refusal to contract (`not found` counts as 0 unless a path to a mandate is documented) |

### 7. Investor-readiness gaps CTH can fill (weight 15)

CTH growth-services offer (generic): data-room evaluation and Q&A lists; investor data room; locked positioning and IR narrative; financial-model or debt-coverage support; funds-flow diagrams; investor CRM; term-sheet negotiation support.

| Score | Anchor |
| ---: | --- |
| 5 | Clear, named gaps (data room, model, narrative, CRM, or term-sheet support) and a willingness to let CTH fill them |
| 4 | Several standard IR gaps; company is cooperative |
| 3 | Some gaps, or a partially built data room that still needs work |
| 2 | Either almost nothing is ready and the company cannot supply basics, or almost everything is already done |
| 1 | Core facts conflict and there is no agreed path to reconcile them |
| 0 | No IR need found, or CTH has no role |

### Reserved: Investor appetite / fundability

Not scored. Ask **Investor Matching** (58782071) for criteria if this factor is required later.

## Red flags

### Hard (force **No**)

- No identifiable contracting party, or a refusal to put a mandate in writing.
- Core traction or financial figures that cannot be reconciled, with no owner committed to fix them.
- Not a company (idea, student project, or one-off competition entry with no operating entity).
- Another advisor already has exclusivity over the same growth-services / IR mandate.
- The only relationship on offer is grant administration or audit close-out, with no growth-services mandate.

### Soft (cap at **Maybe** unless the rest of the score is strong and the flag is owned)

- Engagement is cooling: unsigned amendments, “readiness” (updated deck and data room) not delivered, or contact only through third parties.
- Billing entity does not match the contract party, or invoices have gone unpaid or un-reconciled.
- A corporate spin-off or group reorganisation leaves the counterparty unclear.
- Existing-investor fee benchmarks are likely to cap success-fee leverage; flag for commercial negotiation (do not invent a rate).

## Templates and ticket

- Scorecard CSV: `templates/deck-review/scorecard.csv`
- Scorecard Markdown: `templates/deck-review/scorecard.md`
- Standing ticket: `tickets/deck-review-hands/TICKET_TEMPLATE.md`
- Lane skill: `skills/deck-review-hands/SKILL.md`