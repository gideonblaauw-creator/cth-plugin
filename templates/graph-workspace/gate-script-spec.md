# Script gate specification (do not implement in cth-plugin)

**Status:** Spec only. Runtime environment runs this gate before PR #227 judge.

## Inputs

- One JSON file from `10-returns/`
- `return-schema.json`
- Graph `SCHEMA.md` threshold and allowed `type` values
- `CONSTRAINTS.md` dead-link policy

## Checks (in order)

1. **JSON parse** — fail if invalid JSON.
2. **Schema** — validate against `return-schema.json` (draft 2020-12).
3. **Required fields** — non-empty `node_id`, `label`, `type`.
4. **Source count** — length ≤ 3; each `url` and `date` present.
5. **Confidence** — number in [0, 1].
6. **Dead links** — for each source URL, request HEAD (or GET if CONSTRAINTS requires); fail on configured status codes/timeouts.
7. **Launch caps** — increment counters for launch id; fail if `max_nodes_touched`, `max_edges_proposed`, or `max_hands` exceeded.

## Outcomes

| Outcome | Next step |
|---------|-----------|
| PASS | Fresh-context judge (PR #227) |
| FAIL | Log to `40-runs/`; append `needs-human.md`; **no retry** |

## Stub in repo

`validate-return-stub.py` is an **unused** local draft-check helper; not wired to any agent.