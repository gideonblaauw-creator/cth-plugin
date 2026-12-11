# Nightly runs in batches (LIVE v6 rules, Ops v6 cutover 11 Dec 2026)

Inputs: NIGHTLY-PREP-100.md (draft), RUN-FILE-SCHEMA.json **v6** (`schema_version: "6.0"`), OPS-AT26 research (`Ops/research/OPS-AT26-agent-ticketing-2026.md`), X Desk XD-13 "Top 10 nightly run processes" (8 Dec 2026).

**Mandatory (11 Dec 2026):** all **new** manifest rows and runs require `schema_version: "6.0"`. Historical v5 files on disk validate on `RUN-FILE-SCHEMA.v5.json` for audit only — Orchestrator must not add new rows without `6.0`.

## 1. The core change
- A **run** stays the unit of work, tracking and checking (one row, one control file, one verdict).
- A **batch** becomes the unit of launch: one maker job builds several runs of the same kind.
- The 40-per-day cap counts **maker batches**, not runs. Checker jobs sit outside the cap (to confirm).

## 2. What goes in one batch (G3 + G5 live)
Rows batch together only if they share: **run_type**, pillar, sub_product, audience, brand, lane (repo or VPS archive), **`owner`**, **`routing_team`**, and (when client work) the same optional **`client_id`** (Notion `client_batch_id`). This lets desks clear one client's open tickets in a single focused sweep.

**Pre-execution splitting (G2)** runs **before** batch formation when any row would exceed ~60 Hands steps or fails confidence gates:
| Signal | Rule |
|---|---|
| `confidence` ≥ **0.75** | Auto-run after `scope_plan` is written (Coinbase/Devin-style). |
| `confidence` **0.60–0.74** | Split by `split_reason` or hold for Orchestrator clarification. |
| `confidence` < **0.60** | Do not launch; `session_state=awaitingInput` for Gideon. |
| Split triggers | `client`, `input_type`, `owner`, `due_time`, `blast_radius`, `step_limit` — child rows carry `micro_parent` + new `run_id`. |

Each row carries **`scope_plan`** (steps, open_questions, files, optional `estimated_steps`) before the maker batch launches.

| Run type | Batch size | Rule |
|---|---|---|
| asset | 5 to 10 rows (light pages 10 to 20) | Same pillar + sub-product + audience |
| research, categorization, data_export | 5 to 10 rows | Same pillar or same map |
| email, socials, whatsapp | 5 to 10 drafts | Same channel + audience + brand; every row keeps its own hitl_gate = pending |
| pr | 1 (never batched) | Own review, own checker |
| heavy runs | 1 per wave | Existing 4 Dec rule |

## 3. ~100 runs as ~28 maker batches
| Wave | Time | Batches | Content |
|---|---|---|---|
| A | 22:00 | ~12 | PR singles first (blocked_by order), carry-over batch, core-pillar asset batches |
| B | 01:00 | ~9 | Remaining asset batches, knowledge batches |
| C | 04:00 | ~7 | Comms draft batches, Others |

Example split: 50 asset = ~6 batches; 15 PR = up to 15 singles; 15 email = 2; 15 socials = 2; 5 WhatsApp = 1; knowledge as candidates allow. Pillar floor (10+ runs per core pillar) is met by at least one batch per core pillar.
If PR count is high, PR singles beyond the cap roll to the next night (PRs are not batched).

## 4. Manifest at 21:30 (batch table)
Columns: batch_id | wave | run_type | pillar | sub_product | audience | brand | lane | run_ids | contract | maker | checker | step budget | idempotency key | planned start.
- **contract**: the checks written before the maker starts (Gate 0, AM-1, brand, source tracing, plus row-specific acceptance lines). (XD-13 #3 Factory)
- **do-not-recreate list**: existing assets per pillar, so batches do not duplicate files. (XD-13 #1: ~30% duplicates)
- **idempotency key**: run_id + output_path, so a re-run overwrites, not duplicates. (XD-13 #9)

## 5. Launch and run
- Routines launch batches; the Orchestrator logs only (launch lock unchanged).
- Staggered starts inside a wave, about 10 minutes apart. (XD-13 #2, #8)
- Ledger: planned vs launched vs finished per wave in the manifest. Heartbeat alert if a wave did not start. (XD-13 #2, #9)
- A row blocked by pending infra is dropped from its batch and deferred; the batch continues. (XD-13 #2)
- Step budget per batch; a stuck batch is stopped by a watchdog. Single kill switch pauses all lanes. (XD-13 #8, #9, #10)

## 6. Checking (G5 automated fix loop — live)
- One checker job per batch, verdict per row (pass / fail / held). Maker never checks.
- One failed row does not fail the batch; passed rows move on.
- Each row has **`validation_contract`** (assertions with `pending|pass|fail`) written **before** the maker starts (Factory milestone / Uber abandon-on-fail).
- **`fix_round`** on run file + control file: **0 → 2** automated maker/checker loops. On fail with `fix_round < 2`, re-queue same `run_id` with `fix_round+1`.
- **After `fix_round == 2` and any contract/check still fails:** **drop before HITL** — control `status=abandoned`, artifact not staged for Gideon; row surfaces on morning scoreboard as abandoned (not `held` for review).
- Deterministic checks (Gate 0, schema, AM-1 field match) run as code before the checker job and update `validation_contract` rows. (XD-13 #4)

**G6 session visibility:** long Hands jobs publish **`session_state`** (`pending`, `active`, `awaitingInput`, `stale`, `error`, `complete`) on the run row; do not overload `status=held` for "waiting on Gideon" vs "stale agent."

## 7. Morning
- 06:00 sweep and 06:30 close-out per batch.
- 07:15 scoreboard: per pillar floor vs actual, plus per batch rows passed, kill rate and triage time. (XD-13 #5)
- Corrections go into the next manifest ("produce, review, encode"). (XD-13 #1)

## 8. Schema (v6 — live 11 Dec 2026)
Run rows with **`schema_version: "6.0"`** require OPS-AT26 fields (see `Ops/standards/OPS-V6-CHANGELOG-2026-12-11.md`):

| Gap | Run-file fields | Notion Action Items: lanes |
|-----|-----------------|----------------------------|
| G1 | `action_verb` | `ticket_type` |
| G2 | `scope_plan`, `confidence`, `split_reason`, `micro_parent` | `micro_parent` on child splits |
| G3 | `owner`, `routing_team`, `client_id` (batch key) | `client_batch_id` |
| G4 | `close_condition`, `outcome`, `next_run_id` | `close_condition` |
| G5 | `batch_id`, `batch_index`, `fix_round`, `validation_contract` | (batch + loop on run row) |
| G6 | `session_state` | (human scan / Orchestrator dashboard) |

**Batch file:** `nightly/<date>/batches/<batch_id>.json` with manifest columns + shared `validation_contract` template.
**Control file v1.1:** `fix_round`, `validation_contract`, optional `batch_id` per `CONTROL-FILE-SCHEMA.json`.

## 9. Decisions for Gideon
1. Cap counts maker batches; checkers outside the cap.
2. Batch sizes as in section 2.
3. Comms drafts may batch (each row still needs its own approval).
4. PR never batched.

## Cursor-only execution (HARD, Gideon 8 Dec 2026 13:30)
- Every run (asset, pr, email, socials, whatsapp, research, categorization, data_export) is made AND checked by Cursor Cloud Hands only. No Grok model does maker or checker work.
- Models: Cursor Sonnet default; Haiku or Flash for mechanical rows; OpenCode Kimi only when Gideon explicitly says OSS (oss_go = true).
- Run file must carry executor = cursor-cloud-hands, maker_model, bc_id; checkers carry checker_executor = cursor-cloud-hands and checker_model.
- The Cursor job may run on the vps worker; VPS workers still never push to GitHub.
- Grok bots (Orchestrator, desks, workbenches) only select, ticket, log and review.
- Batches: one Cursor Cloud Hands job per batch; batch file carries executor and model.
