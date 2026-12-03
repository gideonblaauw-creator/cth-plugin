# Graph workspace procedure (template)

**Copy** this tree when instantiating a new graph. Replace `GRAPH_ID` and owner Desk name.

## Boot (every run)

1. Read `CONSTRAINTS.md` (dated corrections apply in order).
2. Load `aliases.csv` into memory; no merge without alias check.
3. Read `SCHEMA.md` for types, threshold, verified rule, freshness windows.
4. Confirm fleet launches today &lt; 40 (Harness cap); abort if exhausted.

## Launch workflow

1. Desk or Orchestrator writes `00-launches/YYYYMMDD-HHMM-<slug>.md` with:
   - graph query (nodes/edges filter)
   - caps: `max_hands`, `max_nodes_touched`, `max_edges_proposed`
   - route hint: new | thin | stale | contradicted
2. Each Hand writes one JSON file to `10-returns/` matching `return-schema.json`.
3. Gate order per `docs/standards/graph-workspace.md` Rule 3.
4. Accepted merges update `20-graph/`; rejections append `30-queries/needs-human.md`.
5. Append one record to `40-runs/` (timestamp, launch id, counts, gate outcomes).

## Merge rules

- Normalize labels through `aliases.csv` (`canonical,alias`).
- **verified** requires 2 independent sources (see SCHEMA.md).
- Contradicted nodes: hold in `20-graph/pending/` until two-agent reconcile or human decision.

## Weekly meta-review

Friday (or Desk schedule): trigger meta-review ticket with fresh context. Output: `30-queries/meta-review-YYYY-MM-DD-proposal.md` only. Gideon GO required before editing SKILL, SCHEMA, CONSTRAINTS, or aliases.

## References

- Standard: `docs/standards/graph-workspace.md`
- Judge: PR #227 (fresh-context rubric)
- Arena: PR #229 (competing Hands)