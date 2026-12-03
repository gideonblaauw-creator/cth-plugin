# Graph schema (template)

Replace placeholders when copying to a live graph workspace.

## Global parameters

| Parameter | Default (proposal) | Notes |
|-----------|-------------------|--------|
| `confidence_threshold` | `0.75` | Merges below this → human queue |
| `fresh_window_days` | `14` | Skip full pass when verified and fresh |
| `stale_window_days` | `90` | Beyond fresh → delta check until stale window exceeded → thin/full |
| `verified_min_sources` | `2` | Independent publishers/domains |

## Node types

Define `type` enum for your graph. Example skeleton:

| Type | Required fields | Notes |
|------|-----------------|-------|
| `entity` | `label`, `sources` | Generic |
| `edge_stub` | — | Use `candidate_edges` on returns only |

Grant graph uses extended types in `graphs/grant-graph/SCHEMA.md`.

## Edge types

| Edge type | From → To | Evidence required |
|-----------|-----------|-------------------|
| `relates_to` | any → any | One line in return |

Add typed edges in the graph-specific SCHEMA.

## State machine

Maps to `docs/standards/graph-workspace.md` Rule 4: `new`, `thin`, `stale`, `fresh`, `verified`, `contradicted`.