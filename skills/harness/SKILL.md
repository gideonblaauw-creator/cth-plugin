---
name: harness
description: >
  CTH Harness rulebook — Workbench, Tools, Tickets, Cloud Hands, Desks. Use when:
  harness, ticket, Cloud Hands, lane, Desk/Hands boundary, Understanding Lab
  tier, token budget. Read before any Cloud Hands ticket.
license: MIT
metadata:
  version: "3.10.0"
  category: infrastructure
  adopted: "2026-08-16"
---

# CTH Harness

**Owner:** Gideon Blaauw
**Date:** 2026-08-16
**Status:** adopted in Grok Bot; `cth-plugin` update via Cloud Hands
**Source of truth:** VPS Archive `/opt/claude-files/` and GitHub Repos. The Mac `~/Documents/Claude/` tree is a leftover mirror, not a layer.

This file is the rulebook. Orchestrator routes. Desks ticket. Workbench talks to people. Cloud Hands writes files. Tools are not chats.

## 1. Why v3

Grok Bot is the expensive brain. It was also doing the grind (inventories, docx, HTML, dumps). That burns Ultra. About 70% of the 13–15 Aug week can run on cheaper Cursor models or scripts. v3 makes that the default.

Gideon talks to Orchestrator and to Desks. He does not talk to every social channel. Socials is a Desk. LinkedIn / Instagram / Facebook / Ads sit under it.

## 2. Five terms

### i) Workbench
A **Workbench** owns one outside channel. It has the login. It pulls and it draft-sends. It reports to a Desk, not to Gideon, except WhatsApp (cross-desk, reports to Orchestrator). HITL before any send, post, event create, or Ads spend.

Current Workbench:
- WhatsApp → Orchestrator (device cap: max 2 boxes besides Mac and phone)
- LinkedIn, Instagram, Facebook, Google Ads → Socials Desk
- Gmail → Inbox Desk
- Calendar → Meetings Desk

Not a Workbench: Drive, GitHub, Buffer, Monday, Airtable, Notion, OpenCode.

### ii) Tools
A **Tool** is not a chat. Hands, Workbench, or a script call it.

- Box (Grok Bot computer): browser, QR, WhatsApp Web
- Composio connectors
- Drive (fetch / export / share). Archive stays source of truth
- Buffer, `gh`, rsync, 10pm session dump, 2am `claude_sync.sh`
- Monday, Airtable, Notion until a Desk is drowning in that UI
- GitHub is a Tool (`gh` / Cloud Hands PRs), not a chat

Drive, GitHub, Buffer, Monday, Airtable, Notion stay Tools. No extra chats.

### iii) Tickets
A **Ticket** is the contract, not a bot. Desk or Orchestrator writes it. Cloud Hands executes it.

Required fields:
- `desk:` who owns the subject (free-form Desk name; no enum)
- `folder:` Archive path under `/opt/claude-files/Projects/…` and/or repo
- `done-when:` one sentence
- `model:` `composer-2.5` (`fast=true`) — every Cloud Hands job (Token budget protocol 22 Oct 2026). **Superseded (25 Nov 2026):** use `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).
- `files:` exact files and paths the job may open
- `read-budget:` read cap for the job (file count, or a byte cap)
- `lane:` `github-pr` | `drive-folder` — store lane (Lane A vs Lane B)
- `hitl:` what must not go out
- `reviewer:` which Desk reviews

Optional Lane A field: `tier:` `0` | `1` | `2` (omit → **Tier 0**). Escalation needs `escalate:` one-liner. Tier 2 must be named. Tier 1–2 also need this build’s Notion lab URLs (`lab_notion:` or `lab_context_url` / `lab_playground_url` / `lab_shared_decisions_url`). See `tickets/TEMPLATE.md` and `docs/understanding-lab-tiers.md`.

Optional Lane A field: `langgraph: yes` — production / client agent graph. Hands follows `skills/langgraph-production/SKILL.md` on the owning product repo. OpenCode is OSS experiments only.

Optional Lane A field: `factory: yes` — Apps+Software build follows the **Software Factory v0** conveyor (`docs/software-factory.md`, `skills/software-factory/SKILL.md`). Default `ship_review: pr-agent` (PR-Agent + visual CI on product repos). Optional `prove_eng: pytest+smoke | before-after`. Tier 0 skips factory step 5 (Understanding Lab); Tier 1–2 make step 5 a hard gate before Gideon merge.

Optional Lane A field: `eve: yes` — **product-agent-loop** on the owning Lane A repo. Hands plants under locked `agent/` paths (`agent/instructions.md`, `agent/tools/*.ts`, `agent/skills/*.md`, optional `agent/agent.ts`, optional `agent/tasks/`). Canonical: `docs/eve-convention.md`. **Not** Vercel Agent Runs; **not** desk/pack/Drive/session-dump trees. GitHub Lane A = SSOT — never Archive or box scratch as SoT.

### iv) Cloud Hands
**Cloud Hands** writes files. Not a Desk. Not a Workbench. Gideon does not DM Hands for strategy.

Cloud Hands model lanes (Cursor cloud agents — **Token lock 2026-08-26**; repo/code **Fast ON** — BUILDING lock **t1263u 2026-09-13**):
- `gemini-3.7-flash` — mechanical copy, file packs, inventories, research grind, unspecified mechanical
- `composer-2.5` (`fast=true`) — repo / code / build Hands (**Fast ON**)

**Token budget protocol (22 Oct 2026):** launch every Cloud Hands job on `composer-2.5` (`fast=true`). Do not launch Flash. Do not HOLD a review job for a missing model. The two bullets above are the 26 Aug and 13 Sep record. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

That is the whole Cloud Hands model list. Anything more advanced (Sonnet, Opus, Haiku as Hands, etc.) → HOLD and flag Gideon. Do not silently fill.

OpenCode Go (`opencode-go/kimi-k2.7-code`) is an OSS coding path named in OSS-first (2026-08-20). It is not a Cloud Hands model fill-in under the 26 Aug token lock. Never launch Kimi as a second cloud agent.

OpenCode is a Hands path, not a Workbench, not a Desk, not a chat.

Cursor cloud agents on a GitHub repo (PRs). Archive writes need a Cursor worker on the VPS. Do not clone the Claude tree onto the Grok Bot computer or treat the Air as source of truth.

Images, Video, Presentations, Researcher, Scraper are Hands tickets (or a live Box pull), not extra Desks.

### v) Desks
A **Desk** owns a subject. It reports to Orchestrator. It writes tickets and reviews output. It has no login. It does not grind the first draft on the expensive model.

Gideon may open a Desk chat. Workbench chats under Socials should stay out of his daily sidebar.

## 3. Talking layers and stores

| Layer | Role | Gideon opens it? |
|---|---|---|
| Orchestrator | Route, HITL, high strategy, browser judgment | Yes |
| Desks | Subject, ticket, review | Yes |
| Workbench | Channel I/O | Only WhatsApp and, if needed, Gmail/Calendar |
| Cloud Hands | Write the file | No — ticket only |
| Tools | Invoked, not staffed | No |
| Archive | VPS `/opt/claude-files/` | Via Cursor / SSH |
| Repos | GitHub | Via Cloud Hands PR |

Box is a Tool used by Workbench. It is not a layer Gideon names.

### Cursor Projects ↔ Desks (Infra lock)

**One Cursor Project ≈ one durable workstream** (desk / client / product), not one chat. Orchestrator is **not** a Project. OpenCode is Hands lane chat, not a Project. No Project per inbox/scratch.

| Lane | Workspace |
|---|---|
| A — product code | Owning repo on Lane A allowlist (`cth-plugin`, `signal-radar`, `cth-data-room-scanner`, `fabfloow-lexiscan`, `sustenttia-v2`, `americas-innovation-hub`, `almendra`, …) |
| B — Drive/Archive packs | `cth-matters` + Hands worker `{type: machine, name: vps}` |

Create Project modal defaulting to `cth-matters` is correct for packs, **wrong** for product code. Project name = desk slug; align with Grok Bot sidebar and VPS `/opt/claude-files/Projects/…`. Isolated grant desks = chats inside CTH-Grants, not separate Projects.

**Ownership:** Orchestrator → **Infrastructure** → Hands. Gideon creates/merges Cursor IDE Projects; Infra seeds map + Grok Bot shards; Hands plants docs. Optional ticket fields: `cursor_project`, `cursor_workspace` — see `tickets/TEMPLATE.md`.

Full desk → Project → workspace tables, pods, rollout: **`docs/cursor-projects.md`**.

## 4. Org

### Orchestrator
Routes. Does not draft grants, decks, or posts. Picks Desk, Workbench, or Hands lane. HITL before send/post/pay.

### Desks that exist
Grants (plus isolated live drafts: CTCN Suriname, GRP, TNS VerdeXcelerate — max two live drafts), Proposals, Meetings, Inbox, Socials (was CTH Social Media), Strategy, GTM, Energy Coop, Mubon, Sustenttia, AIC, AURA, Legal (`legal-comms`, `legal-eval`; owner **4b96b1e8**; first matter AURA), Teclogi, Embassy, REIN Hubs, Almendra.

### Desks to stand up when a ticket hits (Claude folders already exist)
Budget (`CTH - 2026 Budget`), Academy/CLP (`CTH - Academy`, `CTH - CLP 2026`), Origo/Data (`CTH - Climate_Data_Platform`, Nexus, WIKI), Investor Matching, Newsletter (`CTH Newsletter System`), Ruta Verde, Apps, Bosque Soberano, Run Up parent, Infrastructure (`Claude Infrastructure`, Chief of Staff).

### Workbench map
| Workbench | Reports to | HITL |
|---|---|---|
| WhatsApp | Orchestrator | send / reply |
| Gmail | Inbox | send |
| Calendar | Meetings | create / move |
| LinkedIn | Socials | post / DM |
| Instagram | Socials | post |
| Facebook | Socials | post |
| Google Ads | Socials | spend / launch / pause |

Shared by every Desk: WhatsApp, Gmail, Calendar. Drive is a Tool.

## 5. Collaboration

1. Gideon asks Orchestrator (or a Desk).
2. Desk writes a Ticket.
3. People-channel → Workbench → Box → HITL if outbound.
4. Write-a-file → Cloud Hands (lane) → Archive or Repo → Desk reviews → Orchestrator ready-ping.
5. Nothing sent, posted, or paid without Gideon's yes in the owning chat.

OpenCode is a Hands lane, not a Desk.

### Operating protocol — Desk / Hands boundary (hard gate)

Desks ticket Cursor Cloud Hands workers. Desks review and escalate. They do not first-draft file packs, inventory-grind, or write code. Researcher/Scraper file writes are Hands tickets. Drive packs use Drive MCP/Tool, not a GitHub repo unless Gideon marked a repo row.

### Hands-ticket HARD (24 Sep 2026)

**Every Desk and every Workbench (+ capability agents) tickets craft to Cursor Cloud Hands.** Local Grok `executor` / box grind for research, crawl, packs, code, copy, HTML/PDF, or scrape is a **protocol miss** (Mail Finder incident). Capability agents ticket Hands for file packs; they do not first-draft Archive trees in Grok chat.

**Narrow exception:** channel connector I/O (Gmail, Calendar, LinkedIn, Instagram, Facebook, Ads, WhatsApp/Babo, Monday stamps) **only when Hands cannot** — never to run crawl, research, or pack grind locally. **HITL** before send / post / pay / activate / cutover.

**Orchestrator verify:** on miss, stop local grind, re-ticket Hands, patch profile/skill if needed; ready-ping Gideon only for HITL or blockers. Ready-ping carries PR/URL/**bc-id**/paths, not process notes. **Plan first + parallel jobs (MANDATORY, Gideon 12 Oct 2026):** before any Hands launch the desk writes an ASD-STE100 plan in the ticket (Goal / Audience / Deliverable / Done when / Constraints / Out of scope / Open questions; context check; smallest independent jobs; risks + mandatory push back). More than one code job = one Hands per independent code job, launched at once, each with a bc-id; content work uses one job per wave under Token budget protocol (22 Oct 2026); never work one code job and queue the rest; above ~8 live per desk, ping Orchestrator. Protocol changes ship as a PR to main in cth-plugin (HITL merge by Gideon). Lane A = owning repo PR; Lane B = `{type: machine, name: vps}` for Archive/Drive/packs (no `repo_url` when packs-only).

Full playbook: **`skills/harness/references/hands-ticket-hard.md`**. Cross-link: **`skills/harness/references/harness-engineering.md`** (maker≠checker, autonomy bands). Model fill-in: `docs/hands-model-routing.md`. Ticket tip: `tickets/TEMPLATE.md` (exclusive write path + bc-id).

### Ops run files (v6 — mandatory 11 Dec 2026)

Every **new** nightly or daytime run row on the VPS run sheet must use **`schema_version: "6.0"`** and validate against **`ops/standards/RUN-FILE-SCHEMA.json`** (deployed to `/opt/claude-files/Ops/standards/`). OPS-AT26 fields include `action_verb`, `scope_plan`, `confidence`, `owner` / `routing_team` / `client_id`, `close_condition`, `outcome`, `batch_id` / `fix_round` / `validation_contract`, and **`session_state`** (`pending`, `active`, `awaitingInput`, `stale`, `error`, `complete`). Use **`session_state`** for Hands visibility — do not overload run **`status=held`** for “agent waiting on Gideon” or stale sessions; reserve `held` for orchestrator policy holds. Max **2** automated fix rounds; after round 2 fail, drop before Gideon HITL (`ops/standards/CONTROL-FILE-SCHEMA.json` `x-g5-fix-loop`). Process: **`ops/nightly-runs-process.md`**; batches: **`ops/standards/NIGHTLY-BATCHES-PROPOSAL.md`**. Validate: `python3 ops/standards/validate-schemas.py`.

**Content waves amend the 12 Oct parallel-jobs rule.** Batch Nexus pages, wiki entries, and Datalab tasks into one job per wave. Do not open one Hands job per content item. Code builds may still split. The seven rules are in **Token budget protocol (22 Oct 2026)** below.

### Fresh context per task (Gideon usage fix A — 25 Nov 2026)

**Goal:** Stop long desk chats and old agent threads from re-reading full history on every step (cached-prompt churn). **Rollout:** `docs/rollout/2026-11-25-fresh-context-per-task.md`.

This amends the Token budget protocol (22 Oct 2026) and BUILDING model-lock text: every Hands launch uses `composer-2.5` with `fast:false`, canonical with `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

1. **One task, one fresh context.** Start each new piece of work from a short handover note, not the long chat history. Launch every Hands ticket as a fresh small agent (`composer-2.5`, `fast:false`) with a self-contained brief. Never reply into an old long-running agent for unrelated work. Cap fix-run follow-ups on one PR at three; then write a fresh, re-scoped ticket.
2. **Desk thread cap.** Before a desk chat gets long (proxy: about 40 turns, or any context-compaction notice), the desk must: **(a)** write a handover note of 15 lines or fewer covering open items, decisions (with dates, ids, and paths), and what each item waits on — store it in the desk's tracked tasks or memory, never in secrets; **(b)** tell Gideon in one line that the thread is ready to be cleared or summarised. After a clear, resume from the handover note and the task list only.
3. **Waiting.** Wait for completion wakes. Do not run polling loops or repeated status checks on running Hands or subagents.
4. **Craft still goes to Hands.** Ticket file, research, code, and copy to Cursor Cloud Hands; do not grind locally.

### Grok tool-round cap per user turn (fix 1 — 14 Dec 2026, pending Gideon GO)

**Goal:** Cut Grok cached-prompt re-reads. Each extra tool round in one Grok Bot turn re-bills the full warm context (~50k–200k cached tokens per event on `grok-bot-default`; **92.3%** of Grok tokens are cached re-reads in the 7–14 Dec export). **Rollout:** Gideon GO on `docs/rollout/` entry + profile paste (see `/opt/claude-files/Infra/usage-review/2026-12-14/fix1-tool-round-cap.md`).

**Applies to:** Orchestrator and every Desk (and capability agents that run in Grok Bot chats). **Does not** apply to Cursor Cloud Hands (Hands keep the ~60 **step** cap in Token budget protocol).

**Hard cap:** **5 tool rounds per user message** (one Gideon or system-initiated user turn).

**Counting rules:**
1. **Tool round** = one assistant generation in the same user turn that invokes one or more tools. Parallel tool calls in a single generation count as **one** round.
2. Reset the counter when a **new user message** arrives in that chat.
3. At round **5**, **stop calling tools**. Do not start round 6 on Grok. Finish with a short user-visible summary and either (a) a Cursor Cloud Hands ticket for the rest, or (b) a single clarifying question if the user must choose before Hands can run.

**Exceptions (no cap on that turn):**
1. **HITL GO relay** — Orchestrator (or owning Desk) relaying Gideon’s yes/no/go/hold on send, post, pay, activate, or cutover, including reading the minimum channel/thread context to phrase the relay.
2. **Single-skill card turn** — the user opened one skill workflow card and the turn stays inside that skill’s steps only (one skill name in the turn; no cross-skill grind).
3. **Pure route / ping** — Orchestrator names the Desk or Hands lane with no file read, no research, and no ticket body draft (typically ≤2 tool rounds; if more are needed, default cap applies).
4. **Workbench connector I/O** — narrow harness exception (Gmail, Calendar, social, WhatsApp, Monday stamps) **only when Hands cannot**, per § Hands-ticket HARD; never for crawl, research, or pack grind.

**Overflow → Hands (mandatory when cap binds before done-when):** Write a Cloud Hands ticket (do not continue tooling on Grok). The ticket **`context:`** must include a block:

```
overflow: grok-tool-round-cap
grok_rounds_used: <1–5>
handover: <≤15 lines — decisions, paths, ids, what was verified>
remaining_work: <bullets — only what Grok did not do>
blocked_on: <HITL question id OR none>
```

Plus the normal ASD-STE100 plan, `done-when`, `files:`, `read-budget:`, `lane:`, `model:` (`composer-2.5`, `fast:false`), and exclusive write path. Launch Hands fresh (§ Fresh context). Ready-ping with **bc-id** when Hands finishes.

**Orchestrator verify:** Treat local grind past the cap as a **protocol miss** — same as Hands-ticket HARD miss: stop Grok tools, re-ticket Hands, patch profile if the bot ignored the cap.

**Profile one-liner (paste into Orchestrator + Desk Grok profiles; do not fan out other rules):**

> Grok tool-round cap: max **5** tool rounds per user message (parallel tools = 1 round). At cap, stop tools and ticket Cursor Cloud Hands with `overflow: grok-tool-round-cap` handover. Exceptions: HITL GO relay, single-skill card turn, pure Orchestrator route, Workbench connector I/O when Hands cannot.

### Fleet proactiveness (draft — 2 Dec 2026)

Weekday desk sweeps, ready-to-approve outputs, stale escalation, and the Orchestrator digest playbook live in **`skills/fleet-proactiveness/SKILL.md`**. Rollout waves and **NOT LIVE** routine prompts live in **`docs/fleet-proactiveness-rollout.md`**. Do not enable Grok routines from the harness rulebook alone — Gideon GO per wave.

## Token budget protocol (22 Oct 2026)

**Locked:** Gideon **22 Oct 2026**
**Goal:** Cut Cloud Hands token spend.
**Canonical:** this section. Repeat it in the Hands-ticket, harness-engineering, and model-routing files. Do not drift.

This section amends the 12 Oct 2026 parallel-jobs rule for content work. It amends maker ≠ checker for low-risk jobs. Desk comms §5 tables that still name Flash keep the 13 Sep record. This section is the launch rule.

**Model rule (Gideon, 22 Oct 2026).** Run every Cloud Hands job on Composer 2.5 Fast. Set `model:` to `composer-2.5` (`fast=true`). This replaces Flash on mechanical jobs. This replaces a HOLD when a review job has no model. Do not mark Composer 2.5 Fast on a content job as a miss. Private data that must stay on 127.0.0.1 still uses local Ollama `LFM2.5-VL-3B`. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

1. **One job per wave, not per item.** Batch content work into one job per wave. Put about 10 to 20 items in one wave. Content work means Nexus pages, wiki entries, and Datalab tasks. This replaces "one Hands per smallest independent job" for content work. Code builds may still split.
2. **Checker by risk.** Launch a separate read-only checker job only for high-risk work. High-risk work is a merge, a deploy, a live change, a key, a credential, or a client-facing deliverable. A low-risk content job checks its own result. A low-risk file job checks its own result. Attach proof on that job. Use a hash, an HTTP status code, or test output.
3. **Scoped tickets.** Name the exact files to open on every ticket. Name the exact paths to open on every ticket. Name a read budget on every ticket. Do not crawl the VPS with an open-ended search. Do not crawl a whole repo.
4. **Big-file rule.** Do not read a file larger than 200 KB into the job. Decks, PDFs, transcripts, and dumps follow this rule. Verify a large file by its hash. Verify it by its size. Verify it with grep.
5. **No duplicate launches.** Check for a running job with the same title before you launch. Do not relaunch a failed job until you fix its blocker.
6. **Step cap.** Stop the job at about 60 steps. Report the result at that stop. Split long work into planned phases.
7. **Daily budget.** Launch at most 40 jobs a day across all desks. The Orchestrator counts each launch. Gideon sets the Cursor dashboard spend limit. Gideon sets the spend alert.

### Hands-shift lock — Gideon 2026-08-17 (hard gate)

**1. Any first-draft file pack (md, html, docx, png, csv, svg, xlsx) = a seven-field ticket to Cursor Cloud Hands.** No bc-id = miss. Desk reviews only. Desks do not write file packs themselves.

**2. Two stores, three lanes.**
- Lane A — GitHub PR: code, skills, harness, repo-tracked assets.
- Lane B — Drive folder: grant packs, client packs (official Drive MCP → Composio Drive → VPS `gws`, in that order; all via Hands, all must return a bc-id).
- Box: scratch only.
- Archive (`/opt/claude-files`): only via a VPS Cursor worker. mac-scan is not a jump host.
- All Drive writes (official MCP, Composio, VPS `gws`) go through Hands and must return a bc-id. Desks do not write Drive.

Drive MCP fallback order (Hands only):
1. **Official Google Drive MCP** — attempt first; still often needsAuth / cursor:// OAuth bug.
2. **Composio Drive** — only if connector available on the Hands worker.
3. **`gws` on the VPS** (`/home/debian/.local/bin/gws`, account `gideon.blaauw@cleantechhub.net`) — only if a Cursor worker exists on the VPS. mac-scan is not a jump host. Default cloud VM must not SSH-grind the VPS.

**3. Mechanical jobs** (session dump, 2am VPS push, Friday Mac hygiene, SECOP scrape) = Hands ticket or a Cloud Agent Automation. Not a Desk task.

**4. Researcher / Scraper / Infra inventories = Hands tickets (Haiku/Flash lane).** Desk tickets and reviews. Desk does not run the scrape or inventory itself.

**5. Stay on desks (never below ~30% of work):** Orchestrator routing, go/no-go, HITL send/post/pay, channel I/O, PR review, merge, credentials, two-draft cap, REIN HOLD. Desks own these; Hands does not touch them.

**Do not:** launch a second Sustenttia instance; use mac-scan as a jump host; move HITL off desks; invent new nodes or repos; open Grant Graph or TNS packs until gates A–C clear (Drive MCP auth, VPS Archive worker, Cloud Agent healthy).

### Lane A repo lock — Gideon 2026-08-19 (hard gate)

Desks cannot ticket Cloud Hands on the wrong GitHub repo. Lane A = GitHub PR on the **owning** repo. Match `repo_url` to the subject before launch. Wrong repo = miss. Do not launch.

| Subject | Lane A `repo_url` |
|---|---|
| Teclogi / dataroom scanner **ONLY** | `https://github.com/gideonblaauw-creator/cth-data-room-scanner` |
| AIC / Bravo Bridge / Americas Innovation Council | `https://github.com/gideonblaauw-creator/americas-innovation-hub` (private, already exists) |
| Almendra / Run Up coffee / house of brands | `https://github.com/gideonblaauw-creator/almendra` (private, just created) |
| CTH harness / Grant Graph / plugin rulebook | `https://github.com/gideonblaauw-creator/cth-plugin` |

**`cth-data-room-scanner` is Teclogi-only.** Never launch AIC splash/Lovable work on it. Never launch Almendra QBO / file-pack work on it.

In-flight Teclogi remirror `bc-ddf632e2` stays on `cth-data-room-scanner`. Do not move it.

If AIC work needs Archive or VPS `gws`, also pass environment `{type: machine, name: vps}`.

Lane B Drive packs still Drive (Hands writes, bc-id required). Empty bc-id = miss. Box = scratch. Archive only via worker `vps`. mac-scan is not a jump host.

### View Understanding Lab — tier lock (Gideon 2026-09-12)

**Default Tier 0.** Do not plant a lab, PR footer, or Infra CTA on every Lane A merge. CTA **View Understanding Lab** and full five-beat PASS apply **only** to tickets that name Tier 1 or Tier 2 (or a one-line escalate reason). Canonical lock: `docs/understanding-lab-tiers.md`.

**One-liner:** Push product at Tier 0; earn trust at Tier 1; prove it at Tier 2.

| Tier | Ticket signal | Hands duty |
|---|---|---|
| **0 — Ship (DEFAULT)** | `tier:` omitted or `0`. Internal, familiar, low blast radius. | Normal **draft** PR + short what/why. **No lab. No CTA.** Anti-blackbox: explainable in ~1 minute if asked. |
| **1 — Light Understanding** | `tier: 1` **and** `escalate:` one-liner. Agent-heavy, client-facing, or “don’t fully feel this.” | Plant light lab: Context ≤½ page; Playground light (one scenario, 2–3 options with tradeoffs, choose); one Shared decision row / locks file with rationale + `locked_at`. Skip full Explanation essay, quiz, stable host, event-store projector. **CTA** footer + Infra chat. Light PASS only. |
| **2 — Full Lab + ledger (rare)** | Ticket **MUST** name `tier: 2` (never default, never infer) **and** `escalate:` one-liner. Donor/audit, unfamiliar domain, production agent permissions, or decision will be cited later. | Full five beats + append `events.jsonl` (VPS Archive ledger path) + Notion promote + GH run artifact on close. **CTA** footer + Infra chat. **Full five-beat PASS** only. |

`major: yes` without `tier:` is a **miss** — do not infer a lab from scope. Flag the Desk to name a tier or escalate reason; ship as Tier 0 until they do.

**5-beat flow (locked, Tier 2):** `Context → Explanation (quiz) → Playground → Shared decisions → Next cycle`. **Playground hard lock (Tier 1–2):** `scenario → consequences → options → choose` — not scrub-only or single-suggestion override. Tier 1 uses one scenario and 2–3 options. Full definition: `skills/notion/SKILL.md`.

**Playground format lock (Gideon t1268u):** Tier 1–2 repo playgrounds = **LexiScan house-tour HTML standard**. Canonical template — Repo: https://github.com/gideonblaauw-creator/fabfloow-lexiscan · Path: `understanding-lab/playground/` (PR #16 MERGED) · Files: `index.html`, `app.js`, `data.js`, `styles.css`, `README.md`, `smoke.sh` · Notion Playground: https://app.notion.com/p/3d9dfee50be981e08a7bfffe2cc2f33f · Shared decisions: https://app.notion.com/p/3d9dfee50be981a39107ef7854ec3ce8 · Public host (LIVE — UL playground; LexiScan example): https://fabfloow-ul-playground.vercel.app · **Not** LexiScan product apps: DEMO https://fabfloow-lexiscan.vercel.app · PROD https://fabfloow-lexiscan-app.vercel.app · Brand: LexiScan chrome = FabFloow cream/mustard/copper; other products use their own brand — never CTH lime on non-CTH products · Ownership: Infra = UL harness + format lock; FabFloow = internal client; LexiScan = product craft only (format example). Do not invent a third layout per product. Legacy Scanner tabbed microworld shells migrate on separate remediation tickets. Checklist: `docs/understanding-lab-playground-standard.md`. Optional ticket field: `playground_standard: lexiscan-html-v2`.

**View Understanding Lab PR footer:** Tier 1–2 draft PR bodies **must** end with the matching block in `docs/view-understanding-lab-footer.md` (not Tier 0). Fill placeholders from **this ticket’s** `lab_notion:` URLs (or the three flat `lab_*_url` fields). See `skills/notion/SKILL.md` § View Understanding Lab delivery.

**Per-build Notion lab pages (Gideon 2026-09-12 via FabFloow):** every build / product gets its own Understanding Lab Notion page(s). Do **not** reuse Scanner (Dataroom / VertiGreen) lab pages for LexiScan, Sustenttia, or any other product. Footer templates use placeholders, not Scanner page IDs as a universal default. If a Tier 1–2 ticket omits lab URLs, Infra posts the Tier label + View PR only and flags missing lab pages — **does not** paste Scanner VertiGreen / Dataroom links and **does not** post View Understanding Lab until the Desk supplies this build’s pages. Scanner / Teclogi: the Desk may supply existing Scanner lab pages **on that Scanner ticket only**. Creating LexiScan Notion pages is out of scope for Hands (FabFloow owns).

**Operating rules:** (1) Default Tier 0. (2) Playground > paperwork (if budget for one beat: options→choose). (3) Ledger follows tier: Tier 1 = disk/Notion row; Tier 2 = `events.jsonl`. (4) CTA only on Tier 1–2 PRs **and only with this build’s lab URLs**. (5) Kill: Tier 1 >30 min human time with no clearer decision → strip; Tier 0 ship you can’t re-explain in a week → next similar job Tier 1.

**Stable HTML host:** `HITL_HTML_STABLE_URL` — Infra-planted UL stable-host reference (live; exemplified by LexiScan product example): https://fabfloow-ul-playground.vercel.app. **Not** LexiScan product demos (`fabfloow-lexiscan.vercel.app` DEMO frozen, `fabfloow-lexiscan-app.vercel.app` PROD). Other products: Infra plants per-product host; until then Hands leaves the stable-host line as the placeholder token or `[PENDIENTE — Infra plants HITL_HTML_STABLE_URL]`. Do not invent fake URLs. Required for Tier 2; **skip** as a requirement on Tier 1.

**Cursor product limit:** Cloud-agent **View PR** is not a second lab button. Infra **must** lead Gideon chat with the Tier label (`**Tier 0** — Ship` / `**Tier 1** — Light Understanding` / `**Tier 2** — Full Lab + ledger`) before View PR / View Understanding Lab (`skills/infrastructure-comms/SKILL.md` §7). Tier 0 announces Tier 0 then View PR only — no lab CTA. Tier 1–2 announce the tier, then View PR, then **View Understanding Lab** as its own prominent chat link **only when the ticket supplied this build’s Notion lab URLs**. Never lead with the lab CTA. Never paste Scanner lab URLs onto another product’s chat.

**URLs and beats:** `skills/notion/SKILL.md` and `skills/notion/references/hitl-understanding-loops.md`. Maker ≠ checker: Hands plants; Infrastructure reviews; Gideon merges. Merge after **light PASS** (Tier 1) or **full five-beat PASS** (Tier 2). Tier 0: short what/why — no lab PASS.

### Software Factory — v0 lock (Gideon 2026-09-14)

**Owner:** Infrastructure. **Canonical:** `docs/software-factory.md` · **Skill:** `skills/software-factory/SKILL.md` · **Infra review:** `skills/infrastructure-comms/SKILL.md` § Software Factory.

**Locked conveyor:** `1 Isolate → 2 Build → 3 Prove(eng) → 4 Ship → 5 Understanding Lab → Gideon merge`

| Step | Hands / Infra | v0 rule |
|---|---|---|
| **1 Isolate** | Hands | Cloud Hands branch off `main` on owning Lane A repo. Local worktree skill = later. |
| **2 Build** | Hands | Ticket scope on branch. `composer-2.5` (`fast=true`) for repo/code/build. |
| **3 Prove (eng)** | Hands | **pytest + smoke** always. UI/behavior PRs **+ before/after** (screenshot/video/metrics in PR). Not the Understanding Lab. |
| **4 Ship** | Hands auto-loop + Infra | Draft PR + **PR-Agent** + **visual CI** (Playwright + Argos/Lost Pixel) on product repos. Hands fix until review loop clears, then **Infra PASS**. Infra PASS **before** step 5. Templates: `docs/examples/software-factory/`. After three fix runs on one PR, write a fresh re-scoped ticket instead of continuing the loop (§ Fresh context per task). |
| **5 Understanding Lab** | Gideon + Infra | Tier-gated. **Tier 0:** skip. **Tier 1–2:** hard gate — no merge without UL PASS. |
| **Merge** | Gideon | After step 4; + step 5 when Tier 1–2. Hands never merges. |

**Tier 0:** skip step 5; ship what/why after Infra PASS. **Tier 1–2:** step 5 = Understanding Lab (LexiScan house-tour standard — canonical example); Shared decisions required (Tier 1: ≥1 lock row; Tier 2: full beat). **UL public host (Infra):** LexiScan product example: https://fabfloow-ul-playground.vercel.app — not LexiScan DEMO/PROD; FabFloow = internal client, not UL harness.

**Ship CI (t267u):** PR-Agent + visual before/after CI. Auto-loop on fail/comments → fix → re-Prove(eng) → Infra PASS. `docs/software-factory-ship-ci.md`.

**Out of scope in v0:** Signal Radar product (separate build), grant packs (Lane B), socials, enabling Ship CI org-wide from `cth-plugin` alone.

Ticket: `factory: yes`, default `ship_review: pr-agent`, optional `prove_eng: pytest+smoke | before-after`. See `tickets/TEMPLATE.md`.

### Eve — file convention (Gideon t1423u)

**Owner:** Infrastructure. **Canonical:** `docs/eve-convention.md`.

**Eve** = **file convention only** for Lane A **product-agent** repos (Signal Radar, dataroom-scanner agent loops, LexiScan runner, Origo agent loops, new “app is an agent” products). **Not** runtime / Vercel Agent Runs. **Not** Desks, Archive, Drive packs, or session dumps.

**Locked paths (product repo root):** `agent/instructions.md` (required); optional `agent/agent.ts`; `agent/tools/*.ts` (Zod schemas); `agent/skills/*.md`; optional `agent/tasks/`. Auto-discovery — **no** central tool registry.

**SSOT:** GitHub Lane A repo. **Never** plant Eve under `/opt/claude-files/` or box scratch as SoT.

**Playground vs Eve:** Tier 1–2 HITL UI = LexiScan house-tour HTML (`docs/understanding-lab-playground-standard.md`). Eve = agent runtime files — not the playground UI.

**Ticket gate:** product-agent-loop tickets **must** use Eve paths (`eve: yes`). Desk / pack / channel jobs **must not** invent Eve trees.

**Non-goals (t1423u):** no Vercel Eve deploy; no Signal Radar remap in this lock.

### Token lock — Gideon 2026-08-26 (hard gate; supersedes Sonnet-default, Haiku-default, review-auto-Sonnet for Cloud Hands)

**Grok Bot is coordination only.** No craft, first-draft, long research, or file grind in Grok chats. Route, HITL, go/no-go, browser judgment, channel I/O escalation.

**File / research / code / copy → Cloud Hands.** Desk tickets. A separate checker job is for high-risk work only (maker ≠ checker). A low-risk content or file job checks its own result. See **Token budget protocol (22 Oct 2026)**. Grok does not write the pack.

**Launch model after 22 Oct 2026:** every Cloud Hands job runs on `composer-2.5` (`fast=true`). See **Token budget protocol (22 Oct 2026)**. The table below records the 26 Aug lock. It is not the launch fill-in after 22 Oct 2026. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

**Allowed Cloud Hands models (26 Aug record):**
| Job | Model id | Notes |
|---|---|---|
| Mechanical copy, file packs, inventories, research grind, unspecified mechanical | `gemini-3.7-flash` | Empty mechanical model still fills here |
| Repo / code / build Hands | `composer-2.5` (`fast=true`) | **Fast ON** (BUILDING t1263u) |

**Anything more advanced** (Sonnet, Opus, Haiku as Hands, Fable, Sol, Grok, second cloud Kimi) → **HOLD and flag Gideon.** Do not silently fill Sonnet, Haiku, Auto, Grok, or Kimi-cloud.

**Forbidden on Cloud Hands** (remap or hold): Grok, Grok Fast, Opus, Fable, Sol, second cloud Kimi, Muse Spark 1.2 Contributor. Composer 2.5 Fast is the launch model for every job after 22 Oct 2026, including content packs. Do not remap it to Flash. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

**Review / eval / brand** with no model → `composer-2.5` (`fast=true`) (**Token budget protocol, 22 Oct 2026**). Do not HOLD for a missing model. Do not auto-fill Sonnet. (22 Oct 2026 replaces the 26 Aug review HOLD. 26 Aug had replaced review-auto-Sonnet from 19 Aug.)

**Repo / code / build** with no model → `composer-2.5` (`fast=true`). Do **not** default builds to Flash. Do not silent-fill OpenCode or Sonnet.

Canonical fill-in copy: `docs/hands-model-routing.md`.

**Private residency** (must not leave 127.0.0.1) → local Ollama `LFM2.5-VL-3B` only. If it does not fit 3B, hold for Gideon. Private overrides Composer 2.5 Fast.

Machine-readable skill inventory: `skills/harness/references/skill-toolkit.json` (canonical + Cursor stub paths, skip list).

Do not weaken Lane A repo lock, Hands-shift lock, Tools-session lock, media-generation routing, or tiny/private axes from 19–21 Aug. Do not expand OSS/OpenCode Go beyond what OSS-first (20 Aug) already names.

### BUILDING model lock — Gideon t1263u 2026-09-13 (hard gate; supersedes t1242u and repo/code `fast=false` default)

**BUILDING = Composer 2.5 Fast ON.** Never silently launch a build with Fast off. HITL: no silent model swap to Fast off. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

**Amended 22 Oct 2026:** every Cloud Hands job, including mechanical work and review, launches `composer-2.5` (`fast=true`). Fast ON stays. Flash is not the launch fill-in. See **Token budget protocol (22 Oct 2026)**. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

**Explicit build surfaces:** repo/code, LangGraph lane, Lane A product apps, **Signal Radar**, **LexiScan**, **scanner** (e.g. `cth-data-room-scanner`), harness code (`skills/harness/`, `tickets/`, desk routing), skill plant, app graph.

| Job class | Model | Empty `model:` fill-in |
|---|---|---|
| Every Cloud Hands job (mechanical, content, review, repo/code/build) | `composer-2.5` (`fast=true`) | Empty ticket → Fast ON (22 Oct 2026) |
| Private residency | local Ollama `LFM2.5-VL-3B` | Overrides Composer. Must stay on 127.0.0.1 |

The 13 Sep rows named `gemini-3.7-flash` for mechanical work and HOLD for review. **Token budget protocol (22 Oct 2026)** replaces both.

**22 Oct 2026:** do not fill Flash, including when the ticket says mechanical. High-tier models still HOLD. Composer 2.5 Fast on content jobs is allowed. Do not remap it to Flash. `composer-2.5 (fast=false)` on any Cloud Hands job → **miss** — remap to `fast=true` and flag. Canonical: `docs/hands-model-routing.md`. **Superseded (25 Nov 2026):** `fast:false` is the required launch — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

### Model routing — Gideon 2026-08-19 (hard gate; $ table and usage scrape — historical)

**Cloud Hands model fill-in** is governed by Token lock 2026-08-26 above. Table rows below that name Sonnet, Haiku, or Auto as Hands defaults are superseded for fill-in.

Cursor usage is not efficient unless the Desk names the model on the Hands ticket. Empty `model:` after 22 Oct 2026 = `composer-2.5` (`fast=true`). The 19 Aug mechanical fill-in was `gemini-3.7-flash`. One complete Hands ticket per code artifact. Content work uses one ticket per wave. Do not run a second pass for the same artifact.

Historical note (19 Aug): Ultra pools and never-list context below. Do not spend Opus, Grok 4.6, or GPT 5.6 Sol on pack writes. Do not run a second Kimi as a cloud agent.

**Sourced — two Ultra pools** (`https://cursor.com/docs/models-and-pricing`, 19 Aug 2026):
- **Cursor Models** = Grok 4.6 / Grok 4.5 / Composer 2.5 (generous included)
- **Other Models** = $400/mo at API rate (Ultra included Other Models usage)

Official $ are per 1M tokens (input / output) from that same page, 19 Aug 2026. Do not invent prices. The 19 Aug mechanical fill-in was `gemini-3.7-flash`. After 22 Oct 2026, empty `model:` launches `composer-2.5` (`fast=true`).

| Job type | Model id | $ in / $ out | Notes |
|---|---|---|---|
| Mechanical Drive/Docs/Sheets/HTML copy, MD→Doc sweep, indexes, trackers, receipts lists | `claude-haiku-4-5` | $1 / $5 | Other Models. Not Sonnet. Not Opus. |
| Mechanical (same jobs) | `gemini-3.7-flash` | $0.75 / $3.50 | Other Models |
| Cheapest Flash fallback | `gemini-2.5-flash` | $0.30 / $2.50 | Other Models |
| Cheapest Flash fallback | `gemini-3-flash` | $0.50 / $3 | Other Models |
| Tiny transforms | `gpt-5.6-luna` | $0.20 / $1.20 | Other Models |
| Tiny transforms | `gpt-5.4-nano` | $0.20 / $1.25 | Other Models |
| Repo / code / build Hands | `composer-2.5` (`fast=true`) | $3 / $15 Fast | Cursor Models pool. **Fast ON** for builds (t1263u). Cursor Hands fallback when Go is blocked (VPS CF 1010), over quota, hung, or Gideon says Hands. |
| Review / eval / brand / Grant Graph spec | `claude-sonnet-4-6` | $3 / $15 | Other Models. Keep as review default. |
| Review note only | `claude-sonnet-5` | $2 / $10 | Cheaper. Do not lock unless Gideon says. |
| Mixed / unspecified | `default` (Auto) | — | Do not invent an Auto Cost $. Official models-and-pricing does not publish one. |
| OSS | `opencode-go/kimi-k2.7-code` | — | Coding default (20 Aug). Do not launch `kimi-k2.7-code` / `kimi-k3` as a cloud agent. Never a second Kimi cloud agent. |
| Tiny (not private) | `gemini-3.7-flash` or local 3B | $0.75 / $3.50 for Flash | Job-size axis. One artifact, mechanical, no architecture, no grant/eval/brand. Empty mechanical still Flash. |
| Private (residency) | local Ollama `LFM2.5-VL-3B` | — | Must stay on 127.0.0.1. Client raw, unsigned, QBO staging, credentials, unpublished packs. If it does not fit 3B, hold for Gideon. No Cursor $. |
| Tiny + private | local Ollama `LFM2.5-VL-3B` | — | Both axes. Local 3B only. |
| Forbidden | `muse-spark-1.2-contributor` | — | Trains on prompts. Official Go privacy: model training = Yes (`https://opencode.ai/docs/go/`). Miss if used. |
| Forbidden on pack writes | `grok-4.6` | $2 / $6 | Orchestrator chat only. Not pack Hands. |
| Forbidden on pack writes | `grok-4.6` Fast | $4 / $12 | Especially never Fast on packs. Miss if used. |
| Forbidden on pack writes | `grok-4.5` Fast | $4 / $12 | Official table $4/$12 (not the help-page $18 out). Miss if used. |
| Cloud Hands launch model (22 Oct 2026) | `composer-2.5` Fast | $3 / $15 | Every Cloud Hands job, including mechanical packs. The 13 Sep "miss on pack writes" line is retired. |
| Forbidden on pack writes | any Opus | $5 / $25 | Opus 5 official rate. Miss if used. |
| Forbidden on pack writes | `claude-fable-5` | $10 / $50 | Miss if used. |
| Forbidden on pack writes | `gpt-5.6-sol` | $5 / $30 | Miss if used. |
| Forbidden unless the ticket says so | thinking=high / 1M context | — | Miss unless the ticket says so. |
| Tools (Lovable, HeyGen, WhatsApp, Vercel) | session Tool (not a model slot) | — | Launch allowed when the session exists. No-access / NEED_LOGIN / blocked auth → escalate to the Desk (HITL login), then the same Hands run (same bc-id) continues. Not a Flash fill-in. |

**MISS node — Gideon 2026-08-19 (fill-in, not a stop).** The MISS node must have a model. Desk should still name the model. After 22 Oct 2026 the fill-in is Composer 2.5 Fast, not Flash.

- Empty `model:` on any Cloud Hands ticket → launch `composer-2.5` (`fast=true`) (**Token budget protocol, 22 Oct 2026**). Do not refuse. Do not fall through to Sonnet, Grok, or Flash. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).
- Ticket names a forbidden model (`grok-4.6` / Fast, any Opus, `claude-fable-5`, `gpt-5.6-sol`, `muse-spark-1.2-contributor`) → remap to `composer-2.5` (`fast=true`). Do not remap Composer 2.5 Fast to Flash.
- Review / eval / brand with no model → `composer-2.5` (`fast=true`). Do not HOLD for a missing model. (22 Oct 2026 replaces the 26 Aug review HOLD.)
- Repo / code / build with no model → `composer-2.5` (`fast=true`). **Fast ON** (t1263u). Never a second Kimi cloud agent. Do not silent-fill OpenCode, Sonnet, or Flash on builds. Never silently launch with Fast off. (BUILDING lock t1263u 2026-09-13 supersedes t1242u and 26 Aug `fast=false` default for builds.) **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).
- Private residency (must not leave 127.0.0.1) → local Ollama `LFM2.5-VL-3B` only. Do not fill Flash. If it does not fit 3B, hold for Gideon.

**Tools session — Gideon 2026-08-19 (launch allowed).** Lovable, HeyGen, WhatsApp, and Vercel are Tools Hands uses. They are not a do-not-launch dead end.

- Hands may use Lovable, HeyGen, WhatsApp, Vercel when the session exists.
- If no access / NEED_LOGIN / blocked auth: do not retry in a loop. Escalate back to the Desk that wrote the ticket. Desk owns getting the session (HITL login). Then the same Hands run (same bc-id) continues.
- Do not rewrite this as “do not launch.” Launch is allowed. No-access is an escalate-to-Desk, not a miss-and-stop and not a second Hands.
- Still not a model slot. Do not fill `gemini-3.7-flash` for a missing session.

One complete Hands ticket per artifact. Two Teclogi Hands for one job (eval then remirror) is a miss unless Gideon asked for a second. Desk ping-pong / second Sketch-fix passes = miss.

**Sourced fact — billed headline.** Source: `cursor.com/dashboard/usage`, Gideon Blaauw / Ultra, 13–19 Aug 2026. Do not mix billed headline with raw event tokens.

- Total 221.2M
- Included 221.2M
- On-demand 0
- 221.2M is the dashboard weighted figure, not the sum of the log.

**Sourced fact — raw event tokens (export, different scale).** Same source. Do not add billed 221.2M to these totals. Do not invent extra numbers.

- Raw event tokens: 1,643,210,180
- Kind=Included 1,299,295,852 + Kind=Free 343,914,328

Per-model raw (7d):

| Model | Raw tokens | Share (sourced) |
|---|---|---|
| `grok-4.6-high-fast` | 1,519,836,465 | 92.5% |
| `grok-4.6-high` | 35,470,135 | 2.16% |
| `opus-5-low` | 35,085,697 | 2.14% |
| `gemini-2.5-flash` | 24,431,762 | 1.49% |
| `sonnet-4.6-medium-thinking` | 11,906,809 | 0.72% |
| `opus-5-thinking-low` | 7,250,763 | — |
| `opus-4-8-thinking-high` | 6,764,598 | — |
| `sonnet-5-thinking-high` | 993,195 | — |
| `grok-4.5-high` | 824,720 | — |
| `gpt-5.6-sol-medium` | 471,672 | — |
| `auto` | 174,364 | — |

By day UTC raw: 13=457.3M, 14=382.0M, 15=27.8M, 16=162.0M, 17=252.1M, 18=59.0M, 19=303.0M (partial, latest 20:15 UTC).

Feature: no UI group. Cloud Agent column = 228,601,182 raw; rest 1,414,608,998 undifferentiated. Chat/Tab/Composer split [PENDIENTE].

Never-list already burning: Opus 5, Opus 4.8 thinking-high, GPT-5.6 Sol. `composer-2.5-fast` and `default` appear in the chart legend but have zero export rows.

**Lock from that fact (usage context; Cloud Hands launch model is Token budget protocol 22 Oct 2026):**
- `grok-4.6-high-fast` is Orchestrator coordination chat, not pack Hands. Empty `model:` after 22 Oct 2026 = `composer-2.5` (`fast=true`). The 19 Aug mechanical fill-in was `gemini-3.7-flash`. NEVER Opus / Grok 4.6 Fast / GPT-5.6 Sol on pack writes (remap to Composer 2.5 Fast; do not refuse).
- Mechanical Cloud Hands after 22 Oct 2026 = `composer-2.5` (`fast=true`). Haiku/Luna/Nano in the table are historical $ context, not fill-in. The string `gemini-3.7-flash` stays in this file as that 19 Aug record.
- Review/eval/brand with no model → `composer-2.5` (`fast=true`). Do not HOLD for a missing model (22 Oct 2026). Do not auto-fill Sonnet.
- Repo / code / build Cloud Hands = `composer-2.5` (`fast=true`). **Fast ON** (t1263u). No second Kimi cloud agent. Never Muse Spark 1.2 Contributor.
- One Hands ticket per code artifact. Content work uses one ticket per wave of about 10 to 20 items (**Token budget protocol, 22 Oct 2026**). Do not open one ticket per Nexus page, wiki entry, or Datalab task.
- Lovable, HeyGen, WhatsApp, Vercel: Tools Hands uses when the session exists. No-access → escalate to Desk (HITL login), same bc-id continues. Not a model slot. Presenter video stays HeyGen primary. Do not invert HeyGen to fallback.

Live docs check (19 Aug 2026): ticket $ match official `models-and-pricing` for every named model. Two disagreements, live docs win where they publish $: (1) official page does **not** publish an Auto Cost dollar rate — do not invent one (a help page lists $1.25/$6; not planted). (2) official Grok 4.5 Fast is $4/$12; a help page listed $18 out — table uses official $4/$12. Composer 2.5 Fast ($3/$15): **BUILDING lock t1263u** launched repo/code/build Hands **Fast ON**. **Token budget protocol (22 Oct 2026)** launches every Cloud Hands job Fast ON, including mechanical packs. The 19 Aug line "mechanical pack writes still Flash" is retired. Cloud Agent API List Models example uses `composer-2` + `fast` and `claude-4.6-sonnet-thinking`. This run's launch catalog includes `composer-2.5`, `composer-2.5-fast`, `cursor-grok-4.6-high-fast`, `gemini-3.7-flash-high`, `gpt-5.6-luna-high`, `default`. Ticket model ids in the table are the Hands `model` field.

### Secrets SoT — Gideon 2026-09-07 (hard gate)

**Infisical = sole durable secrets SoT** for service credentials (API keys, tokens, OAuth client secrets used by automation).

- **No durable secret storage** on VPS disk (`.env` as SoT), Mac plaintext, Grok Bot box-secrets, chat, Drive Docs, Notion, or git.
- **Hands tickets:** fetch from Infisical by **project / environment / key name** — never paste token values into prompts, PRs, tickets, or chat.
- **Prefer Infisical machine identity** for Hands/VPS workers. Do not rely on user JWTs pasted in chat.
- **Runtime injection only** (process env from Infisical sync / agent identity). Short-lived runtime env is OK; durable SoT is Infisical.
- VPS `.env` files may exist as **regenerable runtime cache** (`chmod 600`, gitignored) — never as authoritative SoT. If disk disagrees with Infisical, Infisical wins.

Full protocol: `skills/secrets/SKILL.md`. Desk pointer: `skills/infisical/SKILL.md`.

**Supersedes** any prior wording that treats VPS `.env`, Beehiiv-in-Lovable, connector-secrets boxes, or Grok box-secrets as durable SoT.

**Carve-out:** Obsidian vault (Air + Tailscale daily copy to VPS) is allowed for **personal/work narrative notes** and non-API sensitive docs — **not** for API keys/tokens (those go Infisical).

**Migration gaps (HITL — document in tickets; do not delete live secrets without Gideon):** Grok box-secrets → Infisical; Orch connector-secrets (e.g. OpenRouter); Lovable env (e.g. Beehiiv); VPS leftover `infisical-creds` / OPENROUTER env files. See `skills/secrets/SKILL.md` § Migration gaps.

### OSS-first + tiny/private — Gideon 2026-08-20 (Orchestrator) (hard gate)

Do not weaken Lane A, the official $ table, the billed-vs-raw scrape, or the Tools-session lock (Lovable / HeyGen / WhatsApp / Vercel escalate to Desk, same bc-id). **Token budget protocol (22 Oct 2026)** replaces the Flash fill-in. Empty `model:` on a Cloud Hands job = `composer-2.5` (`fast=true`). The 20 Aug Flash fill-in was `gemini-3.7-flash`. Official prices stay `https://cursor.com/docs/models-and-pricing`. Do not invent prices.

**1. Coding is OSS-first.** OpenCode Go default is `opencode-go/kimi-k2.7-code`. `composer-2.5` (`fast=true`) is the Cursor Hands path when Go is blocked (current VPS CF 1010), over quota, hung, or Gideon says Hands. **Fast ON for every Cloud Hands job** (22 Oct 2026), including mechanical packs. Never a second Kimi cloud agent. Never Muse Spark 1.2 Contributor (trains on prompts — official Go privacy table, `https://opencode.ai/docs/go/`).

**2. Go has no image/video/voice generation weights.** Official list is coding-only (verified 20 Aug 2026, `https://opencode.ai/docs/go/`). Do not invent models. Current official list: Grok 4.5, GLM-5.3, GLM-5.2, GLM-5.1, GPT 5.6 Luna, Kimi K3, Kimi K2.7 Code, Kimi K2.6, MiMo-V2.5, MiMo-V2.5-Pro, MiniMax M3, MiniMax M2.7, Muse Spark 1.2 Contributor (limited regions — forbidden), Qwen3.8 Max, Qwen3.7 Max, Qwen3.7 Plus, Qwen3.6 Plus, DeepSeek V4 Pro, DeepSeek V4 Flash, Hy3. MiniMax M3 / MiMo / Kimi may read image/video (text out). Presenter video stays HeyGen primary. Image generate stays Images desk. Do not invert HeyGen to fallback.

**3. tiny vs private are two axes.** They are not the same gate.
- **Tiny** = job size: one artifact, mechanical, no architecture, no grant/eval/brand. On Cloud Hands, tiny jobs use `composer-2.5` (`fast=true`) (22 Oct 2026). The 20 Aug Cloud Hands fill-in was `gemini-3.7-flash`.
- **Private** = residency: must not leave 127.0.0.1 (client raw, unsigned, QBO staging, credentials, unpublished packs) → local Ollama `LFM2.5-VL-3B` only. If private does not fit 3B, hold for Gideon.
- **Tiny + private** = local 3B.

Empty `model:` on a Cloud Hands job = `composer-2.5` (`fast=true`) (22 Oct 2026). Private residency overrides Composer — private does not leave 127.0.0.1.

### Media generation routing — Gideon 2026-08-21 (HITL lock)

Do not connect fal.ai, `FAL_KEY`, or ElevenLabs. Official prices still `https://cursor.com/docs/models-and-pricing`. Do not invent prices.

- **IMAGE primary:** Images desk (no real people). Fallback: Canva brand layouts (not diffusion). **OSS self-host stills (when GPU host live):** ComfyUI + Flux.1-Dev + CTH LoRA per `skills/oss-stills/SKILL.md` — brand DNA in `skills/cleantechhub-brand/brand_dna.yaml`; `host: HOLD` until Gideon stands up a dedicated GPU box or confirms Air GPU. Never Flux weights on VPS-4. Later HITL only: fal.ai via Composio + `FAL_KEY`. fal generate tools are currently restricted/not Active — do not connect now.
- **VIDEO primary:** HeyGen presenter (avatar + ES translate). Auth the existing plugin first (needsAuth). Prefer Composio HeyGen only if plugin session fails. Do not add a second HeyGen plugin. B-roll: OpenRouter `POST /api/v1/videos` (`minimax/hailuo-3`, `hailuo-2.3`, `alibaba/wan-2.7`, `google/veo-3.1-lite`; not ZDR). Later HITL: MiniMax hosted Hailuo 2.3 / H3 API (NOT Go M3, NOT local H3 weights). GPU later (not on VPS-4): Wan-Animate-2 Apache or LTX-2.5 (community license under $10M ARR, official min 16GB VRAM). Never download video weights onto VPS-4. Never local H3 for US-facing AIC/Frank (US/EU/UK/KR excluded).
- **VOICE primary:** HeyGen Starfish inside presenter. Standalone TTS/clone/STT: hold. ElevenLabs Composio exists, not Active — do not connect until Gideon says. No Voice desk.

**OpenRouter media generate bus — Gideon GO 2026-08-20 7:10pm COT (one-key bus):**
- OpenRouter is the media-generate bus (Hands HTTP). Do not add a Cursor OpenRouter plugin (none in catalog). Prefer Composio later only if a toolkit exists. Do not connect fal.ai, `FAL_KEY`, or ElevenLabs.
- **IMAGE generate (cloud bus):** OpenRouter `POST /api/v1/images` (`FLUX` / `Qwen-Image`). Images desk stays throwaway mocks. Canva stays brand layouts. **OSS self-host track (parallel, not replacement):** `skills/oss-stills/SKILL.md` — ComfyUI + Flux.1-Dev + CTH LoRA on named GPU host; OpenRouter rows stay.
- **VIDEO B-roll:** OpenRouter `POST /api/v1/videos` (`minimax/hailuo-3`, `hailuo-2.3`, `alibaba/wan-2.7`, `google/veo-3.1-lite`). Not ZDR.
- **VIDEO presenter:** HeyGen stays presenter (`avatar` + `ES translate` + `Starfish`). Auth existing plugin first (`needsAuth`).
- **VOICE / STT:** OpenRouter `POST /api/v1/audio/speech` and `/audio/transcriptions` (`minimax/speech-2.8-hd` ES, `fish-audio/s2.1-pro` clone, `hexgrad/kokoro-82m` cheap EN).
- **Coding default UNCHANGED:** OpenCode Go `opencode-go/kimi-k2.7-code`. Do not point OpenCode coding at OpenRouter.
- **Private payloads:** Still `127.0.0.1` only (`LFM2.5-VL-3B` local Ollama). Never video weights on VPS-4. Never local H3 for US-facing AIC/Frank.

## 6. Skill toolkit (machine-readable inventory)

**Source:** repo evidence on `main`, 2026-08-26. Do not invent skills.

| Path | Role |
|---|---|
| `skills/<name>/SKILL.md` | Canonical playbook (Claude Desktop + read-through for Cursor) |
| `.cursor/skills/<name>/SKILL.md` | Cursor discovery stub → canonical |
| `skills/harness/references/skill-toolkit.json` | Full inventory: names, categories, canonical paths, Cursor stub parity, skip list |
| `skills/skill-template/SKILL.md` | Skill authoring template and quality rules |
| `skills/skill-template/references/SKILL-TEMPLATE.md` | Copy-paste skeleton for new skills |
| `HARNESS.md` | Cowork/CLI/Cursor **setup** docs (not this rulebook) |
| `AGENTS.md` | Cursor pointer + Skip list |
| `CLAUDE.md` | Claude Desktop plugin pointer |

**Planted on main (58 canonical skills):** 30 core/plugin skills (brand, programs, operations, infrastructure — includes `skill-template`, `socials-loop`, `oss-stills`, `infisical`, `mac-scan-worker`, `langgraph-production`, `legal-eval`) + 28 desk comms skills (`*-comms`, includes `legal-comms`) — see `skill-toolkit.json`.

**Cursor stubs (57):** all canonical except `secrets`.

**Authoring:** new or updated skills follow `skills/skill-template/SKILL.md` and `skills/skill-template/references/SKILL-TEMPLATE.md`.

**Skipped (intentional):**
- `secrets` — playbook at `skills/secrets/SKILL.md`; Claude Desktop only; no Cursor stub (`AGENTS.md` Skip list).
- `dual-desktop-macos` — Claude Desktop only; not on `main`; do not invent.

Human-readable category tables also live in `README.md` § Skill Inventory (may lag `skill-toolkit.json`).

## 6b. Harness engineering patterns (CTH-adapted)

**Reference (not a second rulebook):** `skills/harness/references/harness-engineering.md` — adapted from [jonzarecki/harness-engineering-skill](https://github.com/jonzarecki/harness-engineering-skill): verification loops, context map, multi-session progress, debug catalog, Hashimoto “fix the harness once,” mapped to **Orchestrator · Desks · Workbench · Cloud Hands**, graph-first → loops (heartbeat, skill, maker≠checker, connectors, verifier), autonomy bands **1 Silent / 2 Desk / 3 Orch / 4 HITL** (send/post/pay/activate/cutover), and **SMART + n8n-li verifiers** on **18 live pilots**. **Buffer stays dead/inactive.** **WA-Voice untouched** (`/opt/cth-voice`). Hands do not activate n8n, merge, send, or deploy from this doc alone.

## 7. File structure

Do not invent a new tree.

- Archive: `/opt/claude-files/Projects/<Claude project name>/`
- Sessions: `/opt/claude-files/sessions/YYYY-MM-DD/`
- Repos: GitHub as already connected (including `cth-plugin`)
- Mac `~/Documents/Claude/` is optional mirror only
- Plugin rulebook: this harness as `skills/harness` in `cth-plugin`, plus `tickets/TEMPLATE.md`
- Repo `HARNESS.md` is Cowork/CLI/Cursor setup docs, not this rulebook

## 8. What stays expensive vs cheap

Stay on Orchestrator / Box: route, HITL, QR, logged-in browser, GO/NO-GO, tone, REIN HOLD, send.

Cloud Hands or script: inventories, folder maps, docx/HTML/SVG drafts, Lucio-style guides, session dumps, disk sweep, 2am sync.

About 70% of 13–15 Aug work is Hands/script. Token spend follows **Token budget protocol (22 Oct 2026)**.

## 9. Gates and blockers

1. **VPS Cursor worker** — not installed. Hands can PR to GitHub today. Hands cannot write Archive in place until a worker runs on the VPS.
2. **`gh` on Grok Bot computer** — not logged in. Cloud Hands launch uses Gideon's Cursor GitHub connection instead.
3. **Mac / Grok Bot desktop** — often asleep at 10pm and 2am. Session dump and `claude_sync` wait. Do not treat Mac as required for Hands.
4. **WhatsApp QR** — session drops. Device cap still 2 extra boxes.
5. **Gmail / Calendar Workbench** — Composio toolkits exist; bots must use them. Do not open extra Google sessions on Box if Composio is enough.
6. **Drive** — Tool only. Do not spin a Drive chat.
7. **Two live grant drafts** — still the cap.
8. **REIN HOLD** — no outbound to REIN/Pvblic until after Monday 17 Aug Lucio.
9. **Do not fan out** profile rules to every bot. Put the rule in the profile once.
10. **Do not hide** Isolated grant draft chats. Do hide Socials Workbench from Gideon's daily sidebar so he talks to Socials.
11. **Desks send tickets to Hands. They do not first-draft, inventory-grind, or write files.** Isolated grant agents review; Hands writes. Infrastructure tickets Hands; it does not SSH-inventory or grind maps itself.

## 10. War stories

Facts from the first week. Do not repeat these mistakes.

1. **Desks ticket; Desks do not grind file packs.** Grant Desks were writing docx and xlsx themselves instead of writing a Ticket for Hands. Infrastructure was SSH-inventorying and grinding maps instead of ticketing Hands. Isolated grant agents review; Hands writes. First-draft grind on the expensive model was the miss.

2. **Grant outputs may be Drive-only. Drive is a Tool.** A donor pack that lives in Google Drive is not a reason to open a GitHub repo. Do not create a repo for a grant output unless Gideon marks a repo row. Drive packs (docx/xlsx on Google Drive) are a Tool job — Composio or GDrive connector — not a Cloud Hands run. Hands writes GitHub PRs. A Desk that needs a donor pack on Drive does not ask for a repo and does not launch Hands.

3. **Mac Hands: worker must be running AND visible in Cursor Agents (My Machines) before ticketing.** `agent login` is not `agent worker start`. Do not paste both commands on one line. Leave the worker window open. If Gideon cannot see the machine in My Machines, the ticket will fail silently.

4. **In Orchestrator chat, Desk names are tap-links, not bare names.** Bare names do not route. Link the Desk.

5. **Tools are not Workbenches or chats.** Drive, GitHub, Buffer, Monday, Airtable, Notion stay Tools. OpenCode is a Hands lane, not a Desk or Workbench. No extra chats for any of them.

6. **The default Cursor cloud VM cannot see the Air or write Archive.** Archive writes need a VPS Cursor worker. Do not clone `/opt/claude-files`. Cloud Hands can only PR to GitHub until that worker exists.

7. **When planting this rulebook: do not invent Desk enums, do not rewrite gates.** Fan-out, REIN HOLD, and the five terms must stay verbatim. If a Hands agent is updating this skill, plant the text — do not compress it.

## 11. First tickets Cloud Hands should accept

- Add this file as `skills/harness/SKILL.md` (or the repo's existing skill layout)
- Add `tickets/TEMPLATE.md`
- Point `CLAUDE.md` / plugin readme at the harness
- Do not embed Grok Bot UUIDs
- Do not clone Archive onto a cloud VM

## 12. Ticket template (copy)

```
desk:
folder:
done-when:
model: composer-2.5 (fast=true)
files:
read-budget:
lane: github-pr | drive-folder
tier: 0 | 1 | 2
escalate:
langgraph: yes
lab_notion:
  lab_context_url:
  lab_playground_url:
  lab_shared_decisions_url:
hitl: nothing sent/posted/paid
reviewer:
context:
```

`model` — every Cloud Hands job uses `composer-2.5` (`fast=true`) (**Token budget protocol, 22 Oct 2026**). Private data that must stay on 127.0.0.1 still uses local Ollama `LFM2.5-VL-3B`. **Superseded (25 Nov 2026):** launch `composer-2.5` with `fast:false` — § Fresh context per task; canonical `skills/hands-model-routing/SKILL.md` (Gideon lock, 17 Nov 2026).

`files` — exact files and paths the job may open. Do not leave this open.

`read-budget` — how much the job may read. Use a file count or a byte cap. Stop at the cap.

`tier` — Lane A Understanding Lab. Omit or `0` = default Ship (no lab, no CTA). `1` or `2` requires `escalate:` one-liner. Tier 2 must be named. See `docs/understanding-lab-tiers.md`.

`lab_notion` — required on Tier 1–2. This build’s Notion lab URLs (flat aliases: `lab_context_url` / `lab_playground_url` / `lab_shared_decisions_url`). Every build gets its own pages. Do not reuse Scanner / VertiGreen / Dataroom URLs for other products. If omitted: Infra posts Tier label + View PR only and flags missing lab pages.

`langgraph` — optional. `langgraph: yes` routes production / client agent graphs to `skills/langgraph-production/SKILL.md`. OpenCode is OSS experiments only.
