# CTH Harness: nightly runs process

---

## PART 1 — Plain-language intro

CleantechHUB runs a **nightly build** that turns the day’s approved plans into real deliverables: slide decks and documents, fixes to servers and deployment plumbing, and drafts for email, social media, and WhatsApp. The goal is steady progress across **Programs**, **Growth**, **Datalab**, and **Nexus** (the four main product lines), plus **Others** when there is capacity—without mixing up who each piece is for or which brand it carries.

Work is split between **makers** (who produce) and **checkers** (who review). They are always different people or roles. Assets are tagged against a living **map** of product lines, sub-products, and audiences so nothing ships in the wrong lane. Technical **pull-request** work can run ahead of content when it unblocks a product line; content that depends on unfinished infra waits until that infra is merged or deployed.

External communication never goes out on its own: emails and posts are prepared overnight but stay in **pending approval** until Gideon says go. A larger **~100-run** night (mix of assets, infra, and comms) and a fixed **run sheet at 21:30** are documented as a **draft plan** still awaiting Gideon’s GO; from **9 Dec 2026** a **40 maker launches per day** cap may force batching or a limit change.

---

## PART 2 — Technical detail (VPS structure)

### File paths (`/opt/claude-files/Ops`)

Verified on VPS with `ls` (8 Dec 2026):

| Path | Status |
|------|--------|
| `/opt/claude-files/Ops/nightly-runs-process.md` | present (this file) |
| `/opt/claude-files/Ops/standards/RUN-FILE-SCHEMA.json` | present |
| `/opt/claude-files/Ops/standards/RUN-TYPES.md` | present |
| `/opt/claude-files/Ops/standards/CONTROL-FILE-SCHEMA.json` | present |
| `/opt/claude-files/Ops/standards/NIGHTLY-PREP-100.md` | present (DRAFT) |
| `/opt/claude-files/Ops/standards/AUDIENCE-FIELD.md` | **[not found]** |
| `/opt/claude-files/Ops/asset-map-2026-12-08.json` | present |
| `/opt/claude-files/Ops/nightly/ASSET-MAP.md` | present |
| `/opt/claude-files/Ops/run-types-2026-12-08.md` | present (catalogue, human) |
| `/opt/claude-files/Ops/run-types-2026-12-08.json` | present (catalogue, machine) |
| `/opt/claude-files/Ops/nightly/checker-v5-flashy-standard.md` | present |
| `/opt/claude-files/Ops/nightly/<YYYY-MM-DD>/` | present, e.g. `.../nightly/2026-12-08/` (per-run subfolders, no manifest yet that date) |
| `/opt/claude-files/Ops/nightly/<YYYY-MM-DD>/manifest.json` | **[not found]** for `2026-12-08` (path specified in `NIGHTLY-PREP-100.md`) |
| `/opt/claude-files/Ops/nightly/<YYYY-MM-DD>/manifest.md` | **[not found]** for `2026-12-08` |
| `/opt/claude-files/Ops/runs-input/queue-2026-12-09.md` | present |
| `/opt/claude-files/Ops/runs-input/product-page-run-shape.md` | present |
| `/opt/claude-files/Ops/runs-input/orchestrator-routines-2026-12-08.json` | present (partial export per catalogue note) |
| Per-asset `asset.control.json` under Ops | **[not found]** in tree search (schema requires same folder as asset on VPS) |
| Checker reports | pattern `/opt/claude-files/Ops/checks/` (example: `checks/2026-12-05/closeout-14-00-rerun.md`) |

---

### Asset map JSON (`asset-map-2026-12-08.json`)

**Top-level keys:** `version`, `owner`, `status_note`, `audiences`, `pillars`, `cross_pillar_or_unassigned`, `checker_rule`, `brand_rule`, `infra_dependency`.

**`infra_dependency` section:**

| Key | Content |
|-----|---------|
| `rule` | Infra-type runs (VPS, harness, CI, deploy keys, DNS, other supporting systems) build out the four core pillars; infra runs carry no pillar on the run row; they link via `enables_pillars` in the run file. |
| `core_pillars_requiring_infra` | `datalab`, `nexus`, `programs`, `growth` |
| `not_required_for` | `others` |
| `run_file_schema` | `/opt/claude-files/Ops/standards/RUN-FILE-SCHEMA.json` |
| `report_field` | `blocked_on_infra` |

**`requires_infra` / `blocked_on_infra` per core pillar** (on each pillar object in `pillars[]`):

| Pillar id | `requires_infra` | `blocked_on_infra` (8 Dec map) |
|-----------|------------------|-------------------------------|
| `programs` | `true` | `[]` |
| `growth` | `true` | `[]` |
| `datalab` | `true` | `[]` |
| `nexus` | `true` | `[]` |
| `others` | *(no `requires_infra` key on pillar)* | — |

Run-file reporting rule (`RUN-FILE-SCHEMA.json` `x-report-rule`): for each core pillar, **blocked** = asset runs in that pillar whose `blocked_by` points at infra runs not yet `merged`/`deployed`, plus pending infra runs whose `enables_pillars` contains the pillar.

---

### Control file schema (asset runs)

**Standard:** `/opt/claude-files/Ops/standards/CONTROL-FILE-SCHEMA.json` — file name **`asset.control.json`**, same directory as the asset (`asset.path` under `/opt/claude-files`).

**Root required:** `control_version`, `asset`, `target`, `brand`, `maker`, `checks`, `timestamps`, `status`.

| Field | Required / notes |
|-------|------------------|
| `control_version` | const `"1"` |
| `asset` | `name`, `path`, `type`; optional `commit` |
| `target` | `asset_map` (const path to asset map), `pillar`, `sub_product`, `audience`; optional `sub_sub_product`, `secondary_audience`, `client_pillars` (required when audience is `client`) |
| `brand` | `standard` (`REIN` \| `CTH`), `reference`; `checker_standard` const → `checker-v5-flashy-standard.md` |
| `maker` | `agent_id`, `model`, `ticket` |
| `checker` | optional object; `agent_id` **must differ** from `maker.agent_id` |
| `checks` | array of `{ step, result, at }` — steps include gate0, 1..11, 6b, 6c; `result` ∈ `pending`, `pass`, `fail`, `n/a` |
| `timestamps` | required: `ticketed`, `maker_started`; optional: `maker_done`, `checker_started`, `checker_done`, `gideon_review` |
| `status` | `making`, `made`, `checking`, `pass`, `fail`, `held` |

**Not in schema yet (enforced in checker text):** `new_type_pending_map_approval` → held per AM-1(4) in `type-dimensions-2026-12-08.md` **[to confirm when added to CONTROL-FILE-SCHEMA.json]**.

---

### Run file schema (`standards/RUN-FILE-SCHEMA.json` v4)

**`$id`:** `cth-harness/run-file/v4`

**Always required:** `run_id`, `run_type`, `maker`, `status`, `timestamps`. **`checker`:** must differ from `maker` when set.

**`run_type` enum:** `asset` | `pr` | `email` | `socials` | `whatsapp` (extensible per `x-run-types._extend`).

**`run_family` (derived):** `asset` → `asset`; `pr` → `infrastructure`; `email` \| `socials` \| `whatsapp` → `communication`.

**`status` enum:** `queued`, `making`, `made`, `checking`, `pass`, `fail`, `held`.

**`x-run-types` requires / forbids:**

| `run_type` | Required | Forbids |
|------------|----------|---------|
| `asset` | `product_type`, `asset_type`, `audience_type`, `brand`, `control_file` | `infrastructure_type` |
| `pr` | `infrastructure_type`, `enables_pillars`, `pr_url` | `product_type`, `audience_type`, `asset_type` |
| `email` | `audience_type`, `brand`, `channel`, `hitl_gate` | `infrastructure_type` |
| `socials` | same as email | `infrastructure_type` |
| `whatsapp` | same as email | `infrastructure_type` |

**Conditional (schema `allOf`):**

- **`asset`:** `product_type.pillar` ∈ `programs`|`growth`|`datalab`|`nexus`|`others`; `audience_type` + `brand` strings; `control_file` path.
- **`pr`:** `infrastructure_type` ∈ `vps`|`harness`|`ci`|`deploy-keys`|`dns`|`other-supporting-system`; `enables_pillars` min 1, items ∈ core four ids; `pr_url`.
- **`email`:** `channel` = `gmail`.
- **`socials`:** `channel` ∈ `linkedin`|`instagram`|`facebook`|`google-ads`.
- **`whatsapp`:** `channel` = `whatsapp`.
- **`audience_type` = `client`:** `client_pillars` required (items ∈ `programs`|`datalab`|`nexus`).

**Dependency / infra fields:**

| Field | Use |
|-------|-----|
| `enables_pillars` | PR track: which core pillars this infra run enables (unique array). |
| `enables_sub_products` | Optional PR: `pillar>sub_product` keys from asset map. |
| `blocked_by` | Asset track: `run_id`s of infra runs this asset waits on; empty = not blocked. |
| `infra_status_for_dependents` | PR track: dependents unblock only at `merged` or `deployed` (`pending`|`merged`|`deployed`|`abandoned`). |

**Communication:**

| Field | Values |
|-------|--------|
| `channel` | `linkedin`, `instagram`, `facebook`, `google-ads`, `gmail`, `whatsapp`, `null` |
| `hitl_gate` | `pending`, `approved`, `rejected`, `null` — nothing sent/posted until `approved` |

**Other fields:** `brand` (`CTH`|`REIN`|`null`); `run_mode` optional (how triggered: nightly wave, maker-checker loop, reclaim, heavy-tail, closeout, 06:00 sweep, … per catalogue); `product_type` `{ pillar, sub_product }`; `asset_type` (48 inventory types or new type flagged); `infrastructure_type`, `infra_target`, `pr_url`, `control_file`.

**Definitive run-type table:** `/opt/claude-files/Ops/standards/RUN-TYPES.md`.

---

### Checker configuration

| Layer | Definition file | Behaviour |
|-------|-----------------|-----------|
| **Gate 0** | `/opt/claude-files/Ops/nightly/checker-v5-flashy-standard.md` (GATE 0) | Read `asset.control.json` first; validate against `CONTROL-FILE-SCHEMA.json`; target ids must exist on asset map; checker ≠ maker. Missing/invalid → **fail**, no further checks. |
| **AM-1** | Same file (RULE AM-1) | Load `asset-map-2026-12-08.json` + control `target`: (1) pillar/sub_product/(sub_sub_product) on map; (2) audience ∈ six (+ `client_pillars` for client); (3) `brand.standard` matches map; (4) `asset.type` listed or `new_type_pending_map_approval` → **held**. Mismatch → **fail**. |
| **Brand standard** | Checker §4; references REIN flashy-v2 + CTH flashy-deck-2026 paths; `skills/rein-hubs-brand/SKILL.md`, `skills/cleantechhub-brand/SKILL.md` | Palette, typography, logos, no cross-brand content. |
| **Source tracing** | Checker §6b, §6 (SOURCES.md) | Every number/stat on page/PDF must have SOURCES.md row; `[POR CONFIRMAR]` only in SOURCES.md per checker text. |
| **Selection Gate S** (pre-maker) | `/opt/claude-files/Ops/standards/NIGHTLY-PREP-100.md` § Step 4 | Validate run row + control file against RUN-FILE-SCHEMA + AM-1; asset rows must not have pending `blocked_by` infra → else `held`. |

**Outcomes:** run file `status` / control `status`: `pass`, `fail`, `held` (plus in-progress: `queued`, `making`, `made`, `checking` on run file).

**Reports:** written under `/opt/claude-files/Ops/checks/`.

**Queue protocol refs:** `/opt/claude-files/Ops/runs-input/queue-2026-12-09.md` (ND-4 Gate 0, ND-5 AM-1).

---

### Five pillars and sub-products (asset map)

| Pillar | Core | Brand | Sub-products (`id`) |
|--------|------|-------|------------------------|
| **Programs** | yes | CTH | `ideation`, `incubation`, `acceleration`, `datacom` |
| **Growth** | yes | CTH | `client-description`, `funder-card-debt`, `funder-card-equity`, `funder-card-hybrid` |
| **Datalab** | yes | CTH | `sandbox`, `living-lab`, `vitrina` |
| **Nexus** | yes | CTH | `startup-card`, `startup-micro-page`, `startup-wiki` |
| **Others** | no | CTH | `energy-coop`, `academy` → nested: `certificates`, `courses`, `moocs` |

**Notes from map:** `datacom` gaps say name/scope **[to confirm with Gideon]**; `vitrina` overlap Nexus **[to confirm]**; entries with `proposed: true` or `status: proposed` await confirmation.

**Cross-pillar / unassigned:** `cross_pillar_or_unassigned[]` (e.g. CTH YIR, REIN YIR assets, DHL deck pillar unknown).

---

### Six audiences

From `asset-map-2026-12-08.json` → `audiences` (no separate `AUDIENCE-FIELD.md` on VPS):

| `audience_type` | Definition |
|-----------------|------------|
| `client` | Organisation engaged through one or more pillars (Programs, Datalab, Nexus); asset must name pillar(s) via `client_pillars`. |
| `lead` | Prospect that wants to become a client. |
| `startup` | Ventures in CTH programmes. |
| `funder` | Investors and grant funders putting money into startups. |
| `internal` | The CTH desks. |
| `mixed` | Serves more than one audience. |

---

### Five run types and required fields

(Summary; see `RUN-TYPES.md` + `RUN-FILE-SCHEMA.json`.)

| `run_type` | Produces | Required fields (beyond global) |
|------------|----------|----------------------------------|
| `asset` | Presentations, documentation | `product_type`, `asset_type`, `audience_type`, `brand`, `control_file` |
| `pr` | Infra / tech-stack PRs | `infrastructure_type`, `enables_pillars`, `pr_url` |
| `email` | Emails | `audience_type`, `brand`, `channel=gmail`, `hitl_gate` |
| `socials` | LinkedIn, Instagram, Facebook, Ads | `audience_type`, `brand`, `channel`, `hitl_gate` |
| `whatsapp` | WhatsApp messages | `audience_type`, `brand`, `channel=whatsapp`, `hitl_gate` |

**Global on all runs:** `run_id`, `run_type`, `maker`, `checker` (≠ maker), `status`, `timestamps`.

**Optional on comms:** `product_type`, `asset_type`, `control_file` where applicable per `x-run-types.applicable`.

---

### Catalogue groups (`run-types-2026-12-08.*`)

**49** distinct trigger kinds in **8** groups (`run-types-2026-12-08.json` `categories`):

| Category | Count | Produces runs? |
|----------|------:|----------------|
| Day pipeline (action items) | 6 | Mostly **decide / doc-only** (close-out, pre-checker, walkthroughs, 21:45 status report) |
| Fleet proactiveness | 2 | **Watch / draft** (desk sweep, digest) |
| Health & outage watch | 6 | **Monitor** |
| Infra audit & validation | 4 | **Read-only audit** |
| Maker–checker & Hands | 13 | **Produces runs** (makers, checkers, content waves, checker v5, loops) |
| Nightly action lanes | 9 | **Produces runs** (waves A/B/C, 06:00 sweep, 06:30 close-out, health gate, HOLD-HEAVY) |
| Paused / legacy routines | 2 | **Inactive** |
| Scheduled reports & sync | 7 | **Reports/sync** (partly operational, not primary run producers) |

**Distinction:** catalogue = **when/how** work is **started** (triggers, schedules); `run_type` on each run row = **what** it **produces** (`asset`|`pr`|`email`|`socials`|`whatsapp`). Optional `run_mode` on run file links back to catalogue trigger.

**Source caveat:** orchestrator routines export **partial (20/34)** per catalogue header **[to confirm full routine set]**.

---

### Nightly wave schedule

**Source:** `/opt/claude-files/Ops/standards/NIGHTLY-PREP-100.md` — **DRAFT, Orchestrator 8 Dec 2026, needs Gideon GO.**

| Step | Time / artifact |
|------|-----------------|
| Candidate intake | Day until ~20:15; 17:00 walkthrough GO/NO GO; 20:15 re-check |
| Selection | 20:15–21:30 (priority: unblock PRs, carry-overs cap 3, empty sub-products, deadlines, comms T+7/14/30, Others last) |
| **Manifest** | **21:30** → `/opt/claude-files/Ops/nightly/YYYY-MM-DD/manifest.json` + `manifest.md` |
| Status report | 21:45 (counts, roll-forward; no questions) |
| **Wave A** | ~22:00, **~40** runs (PR + carry-overs + top core) |
| **Wave B** | ~01:00, **~35** |
| **Wave C** | ~04:00, **~25** (comms + Others) |
| Pre-wave health | Can yield HOLD-HEAVY before launches |
| **06:00** | Checker sweep |
| **06:30** | Close-out |
| **07:15** | Scoreboard (pillar floor vs actual) |

**Proposed ~100-run mix (tune weekly):**

| `run_type` | Target count |
|------------|-------------:|
| `asset` | 50 |
| `pr` | 15 |
| `email` | 15 |
| `socials` | 15 |
| `whatsapp` | 5 |

**Pillar floor:** each core pillar **≥ 10** runs/night if candidates exist.

**Comms:** `hitl_gate = pending` (drafts only); unused comms slots roll to `asset`.

**Cap (from 9 Dec 2026):** **40** Hands maker launches/day → 100 runs needs **batching** (content-wave jobs 10–20 rows) or **cap change by Gideon** (`NIGHTLY-PREP-100.md` § Open constraint).
## Cursor-only execution (HARD, Gideon 8 Dec 2026 13:30)
- Every run (asset, pr, email, socials, whatsapp, research, categorization, data_export) is made AND checked by Cursor Cloud Hands only. No Grok model does maker or checker work.
- Models: Cursor Sonnet default; Haiku or Flash for mechanical rows; OpenCode Kimi only when Gideon explicitly says OSS (oss_go = true).
- Run file must carry executor = cursor-cloud-hands, maker_model, bc_id; checkers carry checker_executor = cursor-cloud-hands and checker_model.
- The Cursor job may run on the vps worker; VPS workers still never push to GitHub.
- Grok bots (Orchestrator, desks, workbenches) only select, ticket, log and review.

---

## Part 3 - Batch model and call decisions (8 Dec 2026, 13:29-13:40 call with Gideon)

Source research: XD-13 "nightly-runs-agent-fleets-2026-12-08.md" (X Desk). Full proposal: `Ops/standards/NIGHTLY-BATCHES-PROPOSAL.md`.
Status: decided on the call; **v6 mandatory from 2026-12-11** (Gideon GO immediate). All new manifests/daytime runs use `schema_version: "6.0"`. Launch lock and batch routines follow `NIGHTLY-BATCHES-PROPOSAL.md` (live v6).

### 3.1 Batch-based launching
- A batch is the launch unit: one Cursor Hands job. A run is still the tracking and checking unit.
- Batch size: 8 rows, capped at 10. Only light mechanical rows (Haiku/Flash) may go 15-20. PR runs and heavy runs (decks) are always single jobs.
- All rows in a batch share run_type, pillar, sub_product, audience, brand and lane.
- Context: the rows in one batch share one context window. Each new batch starts with a fresh context. Nothing carries over between sessions except files.
- Hand-off between sessions: each job reads the run sheet, its batch file and the row control files; it writes each row's output and control file before starting the next row; at the end it updates the run sheet. Rows left over when a job runs out of steps (Hands jobs are ~60 steps max) go back to the run sheet. They are not retried in the same context.
- Each row keeps its own run file, with batch_id, batch_index, bc_id and its own checker verdict. One checker per batch gives a verdict per row. At most 2 fix rounds, then the row is held. Deterministic checks run first.
- Research basis (XD-13): one fresh session per wave (Terry Li), staggered starts and a ledger (ZSL), a validation contract written before the maker starts (Factory), deterministic nodes (Stripe), a morning review queue (Tian Pan), checkpoints (Anthropic), and a watchdog, step budget and kill switch (Codex, guardrails).

### 3.2 Launch lock transition
- Tonight: row lock only (key = run_id + role). In-flight runs finish under it.
- Cutover night (Gideon GO): dual key for one night. The batch lock (batch_id + role) is checked first, then every row in the batch is checked against the row locks. Lock entries carry lock_scope = row | batch (default row).
- After one clean night (no duplicates, no false skips): the batch key is the main lock. The row check stays as the inner safety net.
- Rows already row-locked when batches form are never relaunched:
  - live or finished run: the row is left out of batches (it stays a single on its existing bc_id);
  - finished and passed: the row goes on the do-not-recreate list;
  - failed: the row may join a batch only as a fix round linked to the old bc_id, and it counts toward the 2-round limit;
  - lock with no live Hands job: the row is held as stale-row-lock for the Control Tower Infra pre-wave gate. It is never released automatically.

### 3.3 Cursor-only execution (HARD, Gideon 8 Dec 13:30)
- Every run is executed by Cursor Cloud Hands, maker and checker alike. No Grok model executes, makes or checks any run.
- Models: Cursor Sonnet is the default, Haiku or Flash for mechanical rows, and OpenCode Kimi only when Gideon says OSS (oss_go = true).
- Open point: the hands-model-routing skill still says composer-2.5 is the default. Both are allowed in schema v5.1 until Gideon decides.
- Gate 0 in the checker fails any run with a non-cursor executor, a grok-* model, a missing bc_id, or Kimi without oss_go. At 21:30, any such row is held with held_reason non-cursor-executor.

### 3.4 Research run type (knowledge family)
- Schema v5 (Gideon GO 13:28) added a knowledge family with three types: research, categorization and data_export, alongside asset, pr, email, socials and whatsapp.
- research is for autonomous, recursive agent research work. It needs output_path and at least one source. No infrastructure_type, no channel.
- Checker reviews are not runs of their own. Health gates and ops scans are pr runs (run_mode health-gate or ops-scan).

### 3.5 The 21:30 run sheet with batch assignments
- The run sheet adds a batch table. Columns: batch_id | wave | run_type | pillar | sub_product | audience | brand | lane | run_ids | contract | maker (model) | checker | step budget | idempotency key | planned start.
- Every row on the run sheet names its batch_id, or "single" for PR and heavy runs.
- Per-batch file: `Ops/nightly/<date>/batches/<batch_id>.json` (schema v6).
- Waves start about 10 minutes apart. The ledger tracks planned, launched and finished batches, with a heartbeat alert if a wave doesn't start.

### 3.6 Duplicate guard at batch level
- Before each launch, check the full Hands agent list (finished agents included) and the run sheet.
- Batch key taken: skip the whole batch.
- A row whose idempotency key (run_id + output_path) already matches a launched or finished output is taken out. The rest of the batch still launches.
- Daily limit: from 9 Dec, 40 Hands launches per day. Each maker batch counts 1 and each PR or heavy single counts 1. A batch that would make it 41 is held as cap-reached and moved to the next night, never split to fit. Checkers: proposed outside the limit, pending Gideon.

---

## PART 4 — Ops v6 (OPS-AT26, 11 Dec 2026)

Research: `/opt/claude-files/Ops/research/OPS-AT26-agent-ticketing-2026.md`. Changelog: `/opt/claude-files/Ops/standards/OPS-V6-CHANGELOG-2026-12-11.md`.

### 4.1 Compatibility and mandatory cutover
| Artifact | Role |
|----------|------|
| `standards/RUN-FILE-SCHEMA.json` / `.v6.json` | **Active standard.** All **new** runs and manifests (**mandatory from 2026-12-11**, Gideon GO). |
| `schema_version: "6.0"` | **Required** on every new nightly/daytime run row and 21:30 manifest entry; Gate 0 rejects missing or wrong version. |
| `standards/RUN-FILE-SCHEMA.v5.json` | **Replay only** for historical on-disk rows; not for new tickets. |
| `standards/RUN-FILE-SCHEMA.v4.json` | Historical; do not edit. |

### 4.2 Six upgrades (G1–G6) on the run row
| ID | Field(s) | Behaviour |
|----|----------|-----------|
| **G1** | `action_verb` | Verb-level typing (`research`, `draft`, `send`, `schedule`, `summarize`, `review`, `triage`, `code`) aligned with Notion **`ticket_type`**. **`run_type`** stays the output family. |
| **G2** | `scope_plan`, `confidence`, `split_reason`, `micro_parent` | Pre-execution micro-ticket plan. Thresholds: **≥0.75** auto-run, **0.60–0.74** split or clarify, **<0.60** hold. Split when client, input type, owner, due time, blast radius, or ~60-step limit would be exceeded. |
| **G3** | `owner`, `routing_team`, `client_id` | Batch key adds owner routing + optional client id (Notion **`client_batch_id`**) for client-by-client desk sweeps. **[PENDIENTE]** for industry proof; CTH prototype per OPS-AT26. |
| **G4** | `close_condition`, `outcome`, `next_run_id` | Explicit done definition (Notion **`close_condition`**). **`outcome`**: `resolved` \| `handoff` \| `spawns_run`; **`next_run_id`** required for handoff/spawns. |
| **G5** | `batch_id`, `batch_index`, `fix_round`, `validation_contract` | Live batch + automated fix loop (max **2** rounds). Control file v1.1 mirrors `fix_round` / `validation_contract`. **Round-2 fail → abandon** before Gideon HITL (`CONTROL-FILE-SCHEMA.json` `x-g5-fix-loop`). |
| **G6** | `session_state` | Linear six-state visibility: `pending`, `active`, `awaitingInput`, `stale`, `error`, `complete`. Reserve **`status=held`** for orchestrator policy holds, not agent idle/waiting. |

### 4.3 Notion Action Items: lanes alignment
| Notion property | Run-file field | Notes |
|-----------------|----------------|-------|
| `ticket_type` | `action_verb` | Same enum intent; `run_type` still drives schema conditionals. |
| `close_condition` | `close_condition` | Free text + machine-checkable prefix (`resolved:`, `handoff:`, …). |
| `client_batch_id` | `client_id` | Optional; use on client-audience batches for sweep grouping. |
| `micro_parent` | `micro_parent` | Parent `run_id` when row is split from a larger ticket. |

Orchestrator copies these on ticket close; **this run does not edit Notion rows.**

### 4.4 Selection & manifest (v6 night — mandatory 2026-12-11)
1. **20:15–21:15:** For each candidate, write `scope_plan` + `confidence`; split or clarify per G2 before batching. **Reject** any new row without `schema_version: "6.0"`.
2. **21:30 run sheet:** Every row has `schema_version: "6.0"`, `action_verb`, `close_condition`, `session_state=pending`, `fix_round=0`, and at least one `validation_contract` assertion.
3. **Batch table:** Batch key = v6 fields in `NIGHTLY-BATCHES-PROPOSAL.md` §2 (includes `owner`, `routing_team`, optional `client_id`).
4. **Gate 0:** Reject v6 rows missing required fields; reject `executor` ≠ `cursor-cloud-hands` (unchanged HARD rule).

### 4.5 Validation
Run on VPS: `python3 /opt/claude-files/Ops/standards/validate-schemas.py`
