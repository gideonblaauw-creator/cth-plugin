# CTH Ops v6 changelog (OPS-AT26, 11 Dec 2026)

## Summary

Promotes six OPS-AT26 upgrades (G1–G6) from research into live harness standards on the VPS archive. **Cutover (Gideon GO, 11 Dec 2026, immediate):** `schema_version: "6.0"` is **mandatory** for all **new** run manifests and nightly/daytime runs effective **2026-12-11**. Historical on-disk v5 rows are not rewritten; they remain valid only when validated against `RUN-FILE-SCHEMA.v5.json` for audit replay.

## Files touched

| Path | Action |
|------|--------|
| `standards/RUN-FILE-SCHEMA.v6.json` | **Created** |
| `standards/RUN-FILE-SCHEMA.json` | **Updated** (must match `.v6.json`) |
| `standards/RUN-FILE-SCHEMA.v4.json` | Untouched |
| `standards/RUN-FILE-SCHEMA.v5.json` | Untouched |
| `standards/CONTROL-FILE-SCHEMA.json` | **Updated** (backup: `.bak-20261211`) |
| `nightly-runs-process.md` | **Updated** (backup: `.bak-20261211`) |
| `standards/NIGHTLY-BATCHES-PROPOSAL.md` | **Updated** (backup: `.bak-20261211`) |
| `standards/validate-schemas.py` | **Created** |
| `standards/fixtures/run-v6-sample.json` | **Created** (v6 validation fixture) |

## v5 → v6 compatibility

| Rule | Detail |
|------|--------|
| **Mandatory (new work)** | From **2026-12-11**, every new manifest row and every new nightly/daytime run **must** include `schema_version: "6.0"` and satisfy `RUN-FILE-SCHEMA.v6.json` (active `RUN-FILE-SCHEMA.json`). Gate 0 / 21:30 selection **reject** new rows without `6.0`. |
| Historical | Pre-cutover run files on disk without `schema_version` may still be checked against `RUN-FILE-SCHEMA.v5.json` for replay only; do not clone that pattern for new tickets. |
| v6 rows | `schema_version: "6.0"` → all v5.1 required fields **plus** G1–G6 requirements in `RUN-FILE-SCHEMA.v6.json`. |

## Field additions (G1–G6)

| Gap | New / promoted fields |
|-----|------------------------|
| G1 | `action_verb` |
| G2 | `scope_plan`, `confidence`, `split_reason`, `micro_parent` |
| G3 | `owner`, `routing_team`, `client_id` (batch key) |
| G4 | `close_condition`, `outcome`, `next_run_id` |
| G5 | `batch_id`, `batch_index`, `fix_round`, `validation_contract`; control `fix_round`, `validation_contract`, `status=abandoned` |
| G6 | `session_state` |

## Notion `Action Items: lanes` mapping

| Notion column | Run-file field | Type / notes |
|---------------|----------------|--------------|
| `ticket_type` | `action_verb` | Enum: research, draft, send, schedule, summarize, review, triage, code |
| `close_condition` | `close_condition` | String; copy to Notion on close |
| `client_batch_id` | `client_id` | Optional string; batch sweep key with `owner` + `routing_team` |
| `micro_parent` | `micro_parent` | Parent `run_id` when this row is a G2 split child |

**Inverse rule:** `run_type` has **no** Notion `ticket_type` equivalent — it remains the output-family dimension (asset, pr, email, …).

### Suggested `action_verb` ↔ `run_type` hints (not strict bijection)

| `action_verb` | Typical `run_type` |
|---------------|-------------------|
| research | research |
| draft | asset, email, socials, whatsapp |
| send | email, socials, whatsapp (post-HITL) |
| schedule | email, socials (queued publish) |
| summarize | research, categorization |
| review | asset (checker-facing) |
| triage | categorization, data_export |
| code | pr |

## G2 confidence thresholds

| Range | Nightly behaviour |
|-------|-------------------|
| ≥ 0.75 | Proceed to batch after `scope_plan` recorded |
| 0.60 – 0.74 | Split (`split_reason`) or Orchestrator clarification |
| < 0.60 | No launch; `session_state=awaitingInput` |

## G5 fix loop

1. `validation_contract` written with all `result: pending` before maker.
2. Deterministic + checker updates contract and `checks[]`.
3. Fail + `fix_round` 0 or 1 → re-run maker/checker with `fix_round+1`.
4. Fail + `fix_round` 2 → **abandon** (no Gideon HITL on bad artifact). See `CONTROL-FILE-SCHEMA.json` → `x-g5-fix-loop`.

## Validation

```bash
python3 /opt/claude-files/Ops/standards/validate-schemas.py
```

Expected: meta-schema OK for v6 + control; v6 sample passes; `fixtures/run-v5-historical.json` passes v5 schema.

## Plugin sync (11 Dec 2026)

Gideon GO: merge into **`gideonblaauw-creator/cth-plugin`** under `ops/` (repo SoT); deploy to VPS `/opt/claude-files/Ops/` after merge.