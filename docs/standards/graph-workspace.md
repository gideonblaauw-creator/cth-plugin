# Per-graph workspace standard (WORKSPACE STANDARD)

**Status:** DRAFT — spec only; no agent launcher in this repo.  
**Pilot graph:** `graphs/grant-graph/` (CTH Grants Desk).  
**Approval:** Gideon Blaauw GO, 3 Dec 2026 13:54 COT.  
**Inspiration (relayed):** Mr_Buzzoni, *"300 agents, one graph, and a loop that edits the loop"* — cited as relayed; not fetched from source if blocked.

## Purpose

CleantechHUB runs multiple **knowledge graphs** (grant pipeline, mail discovery, investor research) under the Harness. Each graph gets an identical **workspace layout** and **gate order** so Cloud Hands can read/write predictable paths, tickets carry count-based stops, and humans review exceptions in one queue.

This standard lives in `cth-plugin` as docs and templates only. Runtime graphs may live on VPS or app repos; the **contract** is versioned here.

## Related drafts (merge before this standard goes live)

| PR | Topic |
|----|--------|
| [#227](https://github.com/gideonblaauw-creator/cth-plugin/pull/227) | Cross-provider fresh-context judge, 6-criterion rubric, max 2 loops |
| [#229](https://github.com/gideonblaauw-creator/cth-plugin/pull/229) | Arena of competing Hands |

**Note for reviewers:** Land #227 and #229 first; this PR assumes their judge and arena semantics without redefining them.

## Workspace layout

Copy `templates/graph-workspace/` to the graph’s root (e.g. `graphs/grant-graph/` or a VPS path outside this public repo). Required files and folders:

| Path | Role |
|------|------|
| `SKILL.md` | Procedure: launches, returns, merges, meta-review |
| `SCHEMA.md` | Node and edge types, confidence threshold, **verified** rule |
| `CONSTRAINTS.md` | Dated corrections; **loaded at the start of every run** |
| `aliases.csv` | `canonical,alias` — checked before any node merge |
| `return-schema.json` | JSON Schema for Hand returns |
| `00-launches/` | Launch tickets (query + caps); one file per launch |
| `10-returns/` | Raw Hand returns (immutable after write) |
| `20-graph/` | Canonical graph snapshot or merge staging |
| `30-queries/` | Saved queries; includes `needs-human.md` queue |
| `40-runs/` | Append-only run log (one line or file per completed gate) |

Use `.gitkeep` or short README stubs in empty folders. Do not store secrets, client names (beyond CleantechHUB), investor lists, or contact data in this public repo.

## Rule 1 — Stop conditions

Every launch ticket **must** declare count-based stops plus hard caps, for example:

- `max_hands: N` (per launch, ≤ fleet remainder)
- `max_nodes_touched: N`
- `max_edges_proposed: N`
- `max_judge_retries: 1` (after script pass; see Rule 3)
- `fleet_daily_cap: 40` (CleantechHUB-wide Hands **launches** per calendar day; shared across graphs)

When any cap hits, the launch **stops**; partial returns stay in `10-returns/`; status goes to `40-runs/`. No silent continuation.

## Rule 2 — Fixed return schema

Each Hand return must validate against `return-schema.json` in the workspace template:

- `node_id`, `label`, `type`
- `sources`: at most **3** entries, each with `url` and `date` (ISO 8601 date)
- `candidate_edges`: each with `target_id`, `edge_type`, `evidence` (one line)
- `confidence`: number in `[0, 1]`

See template file for the machine-readable schema.

## Rule 3 — Gate order

Processing order is **fixed** and **deterministic**:

1. **Script gate (spec)** — schema validation, required fields, dead-link check (HTTP HEAD or GET policy per graph CONSTRAINTS), count caps. **Script fail is never retried.** Failures append to `30-queries/needs-human.md`.
2. **Fresh-context judge** — cross-provider rubric from PR #227 (6 criteria, max 2 loops **globally** for that judge product; per-return retry policy below).
3. **Threshold gate** — merge only if `confidence ≥` graph threshold in `SCHEMA.md` and type rules pass.
4. **Human queue** — anything still failing lands in `needs-human.md` with reason chain.

**Judge retry (per return):** one retry with judge reason appended to the launch context; second judge fail → `needs-human.md` (no further automatic retry).

The script’s checks are specified in `templates/graph-workspace/gate-script-spec.md`. Implementation belongs in the runtime environment, not in `cth-plugin`, except the optional unused validator stub marked in the template.

## Rule 4 — Route by node state

| State | Definition (proposal) | Action |
|-------|----------------------|--------|
| **verified** | Label in graph; ≥2 independent sources per SCHEMA | **skip** enrichment |
| **fresh** | `last_verified` within **fresh window** (default proposal: 14 days) | **skip** full pass |
| **stale** | verified but `last_verified` older than fresh window, inside **stale window** (default proposal: 90 days) | **delta check** only (deadlines, URL, amount fields) |
| **thin** | Node exists; &lt;2 sources or missing required fields | **sources only** pass |
| **contradicted** | Conflicting claims on same node | **2 independent agents** (different provider or run id); no auto-merge |
| **new** | No `node_id` in graph | **full pass** (schema + judge + threshold) |

Windows are **proposals** until Grants Desk or graph owner locks them in `SCHEMA.md`.

## Rule 5 — Launch model

A **launch** is a **query over the graph** (from `30-queries/` or ticket text) plus caps from Rule 1. It is not a swarm: one launch file in `00-launches/`, bounded Hand count, subject to **40 launches/day** fleet cap. Orchestrator or Desk refuses launch when the cap is exhausted.

## Rule 6 — Weekly meta-review

A **meta-review** agent (fresh context, no graph task baggage) reads **only** `40-runs/` for the past week and **proposes** a unified diff to `SKILL.md`, `SCHEMA.md`, `CONSTRAINTS.md`, and `aliases.csv`. It **never writes** those files. Gideon approves; Grants Desk or Infra applies the merge.

Meta-review output lives in `30-queries/` as `meta-review-YYYY-MM-DD-proposal.md` (append-only proposals).

## Verified rule

A node may be marked **verified** only when **two independent sources** support the same label and key fields. Independence means different domains or different publisher organizations—not two URLs on the same PDF mirror.

## Pilot: Grant Graph

See `graphs/grant-graph/` seeds (DRAFT — CTH Grants Desk). Spine N1–N9 and harness band remain documented in `docs/grant-graph/spec.md`; the workspace standard adds the per-graph folder contract and entity types for funders, calls, programmes, eligibility, deadlines, and CTH entities.

**Legal entity rule (grants vs commercial):**

- **Fundación CleantechHUB** (Colombia) — grants, donor proposals, convenios, competitive bids.
- **CLEANTECHHUB INTERNATIONAL S.L.** — commercial client work only; grant graph nodes must not tag SL entities as applicant of record unless explicitly dual-purpose and approved.

## Next applications

### Mail Finder (person-at-firm email discovery)

Apply the same workspace under a dedicated graph root (not in this public repo). Node types: `person`, `organization`, `email_candidate`, `smtp_observation`. Returns cite every email hypothesis with URL and date. **SMTP check rules:** valid MX + deliverable pattern ≠ verified send; **catch-all domains = UNCERTAIN** (never verified). **HITL before any send** — outbound mail is not a graph merge; it is a separate Desk action after human approval. Contradicted emails use Rule 4 two-agent path.

### Investor lists (portfolio client fundraise)

Generic graph: `investor`, `fund`, `thesis_tag`, `check_size_band`, `geo_focus` — **no client name and no contact rows in `cth-plugin`**. Workspace runs in a private store or VPS path. Sources max 3 per node; verified = 2 independent public sources (Crunchbase + SEC filing class sources, not scraped personal emails). Threshold higher (e.g. 0.85) for `investor` merges. All outreach remains HITL; graph only informs list quality.

## What this repo does not contain

- Agent launchers, cron, or API keys
- Live graph databases or Hand execution
- Client-specific investor or mail data

Implementation tickets reference this standard by path and graph id.