# Grant Graph schema (DRAFT)

**Owner:** CTH Grants Desk (review required).  
**Status:** DRAFT seed aligned with `skills/cth-grant` lifecycle and `docs/grant-graph/spec.md` spine.

## Global parameters

| Parameter | Value (proposal) |
|-----------|------------------|
| `confidence_threshold` | `0.80` |
| `fresh_window_days` | `14` |
| `stale_window_days` | `90` |
| `verified_min_sources` | `2` |

## CTH entities

| Entity | Applicant of record | Use |
|--------|---------------------|-----|
| `funder` | — | Multilateral, bilateral, philanthropic, corporate programme |
| `call` | — | Open or closed funding call (maps to spine N1) |
| `programme` | — | Umbrella programme containing calls |
| `eligibility_rule` | — | Constraint from RFP (consortium, geography, match) |
| `deadline` | — | Hard or soft date; links to `call` |
| `cth_entity` | See legal rule | CleantechHUB org node |
| `pipeline_stage` | — | N2–N9 spine stage label on an opportunity |

**Legal entity rule:**

- **Fundación CleantechHUB** (Colombia) — `cth_entity` for grants, donor proposals, convenios, bids, licitaciones.
- **CLEANTECHHUB INTERNATIONAL S.L.** — commercial work only; not default applicant on grant `call` nodes.

## Node types (knowledge graph layer)

| Type | Key fields | Notes |
|------|------------|-------|
| `funder` | `label`, `funder_class` | `multilateral` \| `bilateral` \| `philanthropic` \| `corporate` \| `climate_innovation` |
| `call` | `label`, `status`, `amount_band` | `status`: `open` \| `closed` \| `EXAMPLE` |
| `programme` | `label`, `geography` | LatAm focus when applicable |
| `eligibility_rule` | `label`, `severity` | `critical` if below threshold stops fit (e.g. climate alignment &lt; 4/5) |
| `deadline` | `label`, `date` | ISO date; link to `call` |
| `cth_entity` | `label`, `jurisdiction` | EXAMPLE: Fundación CleantechHUB |
| `fit_score` | `label`, `score`, `max_score` | 9 criteria, /45 per grant procedure |
| `budget_rule` | `label` | EXAMPLE: personnel ≤ 40% of grant total |

## Edge types

| Edge | From → To | Meaning |
|------|-----------|---------|
| `issued_by` | `call` → `funder` | Call owner |
| `part_of` | `call` → `programme` | Programme umbrella |
| `requires` | `call` → `eligibility_rule` | RFP constraint |
| `has_deadline` | `call` → `deadline` | Submission timing |
| `submitted_by` | `call` → `cth_entity` | Applicant of record (must be Fundación for grants) |
| `at_stage` | `call` → `pipeline_stage` | Spine N1–N9 |
| `scores` | `call` → `fit_score` | Desk or Hands fit scorecard |
| `constrained_by` | `budget_rule` → `call` | Budget narrative linkage |

## Fit scorecard (reference)

Nine criteria, 1–5 each, /45. **GO** ≥35, no criterion below 3. **Conditional GO** 25–34 or one criterion at 2. **NO-GO** &lt;25 or any criterion at 1. Details: grant procedure in `skills/cth-grant` and Grants Desk playbook.

## EXAMPLE nodes (placeholder only)

| node_id | type | label |
|---------|------|-------|
| `EXAMPLE-funder-01` | `funder` | EXAMPLE — Climate Innovation Programme |
| `EXAMPLE-call-01` | `call` | EXAMPLE — Open call 2026 |
| `EXAMPLE-cth-co` | `cth_entity` | Fundación CleantechHUB |
| `EXAMPLE-deadline-01` | `deadline` | EXAMPLE — 2099-12-31 |

Do not merge EXAMPLE nodes into production graph without relabeling.