# CleantechHUB Infra — Agent Tooling Repo Assessment

**Date:** 2026-12-03  
**Author:** Cloud Hands (read-only)  
**Trigger:** [Sammy Capital post](https://x.com/sammy_capital/status/2128173964484628718) (rea-agents MCP, pstack, one-person-company tooling wave)  
**Scope:** 17 public GitHub repos — README + LICENSE only  
**Constraints:** No installs, no clones-to-run, no VPS changes; token budget zero-spend; OOM-sensitive 46 GiB VPS  

**CTH overlap sources skimmed:** `cth-plugin` README, `skills/harness/SKILL.md`, `FLEET_REGISTRY.yaml` (browser_cua, Scraper desk, tier/token locks).

---

## Executive summary

| Verdict | Count | Repos |
|---------|------:|-------|
| **ADD** | 2 | `vercel-labs/agent-browser`, `caveman` (patterns only) |
| **PILOT** | 8 | `ChromeDevTools/chrome-devtools-mcp`, `D4Vinci/Scrapling`, `Tracer-Cloud/opensre`, `HKUDS/CLI-Anything`, `mvanhorn/last30days-skill`, `google-labs-code/stitch-skills`, `NousResearch/hermes-agent`, `career-ops-hq/career-ops` |
| **SKIP** | 7 | `browser-use/browser-use`, `trycua/cua`, `Panniantong/Agent-Reach`, `paperclipai/paperclip`, `dream-num/univer`, `CopilotKit/CopilotKit`, `ag-ui-protocol/ag-ui` |

**Theme:** The highest leverage for CTH is **disciplined browser automation for agents** (shell/MCP, no extra Chrome on VPS), **lighter public scraping** for the Scraper desk, and **token-frugal harness text** — not another orchestration product or hosted browser bill.

---

## Per-repo assessments

### 1. `browser-use/browser-use`

| Field | Assessment |
|-------|------------|
| **What** | Open-source browser agent: model writes Python in a REPL against CDP; optional Browser Use Cloud (paid browser-hours, CAPTCHA/proxy). CLI/MCP via `browser-use==1.0.11`. |
| **License** | **MIT** (OSI) |
| **Overlap** | Grok Bot box **computer-use** subagents; fleet `browser_cua`; aligns with Sammy-style “browser as tool” but CTH already routes browser work to the **box**, not VPS. |
| **Verdict** | **SKIP** |
| **Value** | Strong skill install story for Hermes/Cursor; domain allowlists and judge hooks are worth **reading** for ticket design. |
| **Risk** | Default cloud path spends money; local Chrome is RAM-heavy post-OOM; `sensitive_data` is not a sandbox; X/LinkedIn automation still needs **Colombia Tailscale** exit + HITL. |

---

### 2. `vercel-labs/agent-browser`

| Field | Assessment |
|-------|------------|
| **What** | Rust CLI + daemon: `snapshot` → ref-based clicks; MCP server; skills.sh integration; optional CDP attach / cloud providers. |
| **License** | **Apache-2.0** (OSI) |
| **Overlap** | Same lane as box browser + future **Hands** scripted checks; complements harness “Tools not chats” (one shell command per step). |
| **Verdict** | **ADD** |
| **Value** | Fits **Grok Bot box** or a **dedicated small VM** better than VPS: explicit refs reduce token burn vs screenshots; auth vault + domain allowlists match CTH security posture. |
| **Risk** | Daemon + Chrome RAM; session persistence can retain cookies/credentials — isolate profile, no shared Slack/Ops logins on same profile. |

---

### 3. `ChromeDevTools/chrome-devtools-mcp`

| Field | Assessment |
|-------|------------|
| **What** | Google MCP/CLI over Puppeteer: perf traces, a11y, network, screenshots; `--slim` for smaller tool surface. |
| **License** | **Apache-2.0** (OSI) |
| **Overlap** | Cursor already has browser/DevTools paths; useful for **Nexus/proposal HITL preview** and Scraper **debug**, not daily Grok browsing. |
| **Verdict** | **PILOT** |
| **Value** | Best for **Hands** tickets: “verify LCP / fix a11y on static HTML artifact” with evidence screenshot — no new product. |
| **Risk** | **Telemetry on by default** (Google); browser content exposed to MCP client; headless Chrome on VPS worsens OOM — run on Hands cloud agent or box only. |

---

### 4. `trycua/cua`

| Field | Assessment |
|-------|------------|
| **What** | Cua Spaces (team desktops for agents), Cua Driver, Lume (Apple Silicon VMs), CUA-S1 models, Cua Bench. |
| **License** | **MIT** (OSI) |
| **Overlap** | Direct competitor lane to **Grok Bot box** + `browser_cua` fleet entries; not aligned with “n8n must never control Docker” simplicity on VPS. |
| **Verdict** | **SKIP** |
| **Value** | Reference for **evaluating** computer-use agents (Cua Bench); Spaces is org-scale infra CTH does not need at 95-bot registry scale today. |
| **Risk** | VM/desktop sprawl = RAM + credential surfaces; macOS-centric Lume does not map to OVH Linux VPS. |

---

### 5. `HKUDS/CLI-Anything`

| Field | Assessment |
|-------|------------|
| **What** | Framework + CLI-Hub to wrap arbitrary software as JSON/human CLIs for agents (Pi, Cursor, Claude Code, etc.). |
| **Overlap** | CTH **Tools** doctrine (Hands call tools; n8n orchestrates without being a chat); could wrap Mail Finder, datalab render, Archive scripts. |
| **Verdict** | **PILOT** |
| **Value** | One **wrapped CLI** per high-churn script beats ad-hoc bash in n8n; fits Software Factory / `factory: yes` tickets. |
| **Risk** | Large dependency tree if hub installs many CLIs; keep pilots **one tool, one repo path**; no broad `cli-hub install` on VPS without ticket. |

---

### 6. `D4Vinci/Scrapling`

| Field | Assessment |
|-------|------------|
| **What** | Modern Python scraping: resilient fetchers, parsing, agent skill + MCP; anti-bot / proxy ecosystem in docs. |
| **License** | **BSD-3-Clause** (OSI) |
| **Overlap** | **Scraper** desk, Mail Finder public-source discovery, CPU-only datalab-adjacent fetch — **not** Hunter/LinkedIn. |
| **Verdict** | **PILOT** |
| **Value** | Structured fetch layer for grant pages, company sites, careers HTML — concurrency 1 friendly if invoked from n8n job steps. |
| **Risk** | Sponsor docs push residential proxies and Turnstile bypass — **forbid** for client walls; LinkedIn/X require **Colombia exit** + legal review; RAM if browser fetcher used — prefer HTTP fetcher mode. |

---

### 7. `mvanhorn/last30days-skill`

| Field | Assessment |
|-------|------------|
| **What** | Agent skill: parallel social/search (Reddit, HN, X, YouTube, TikTok, patents, etc.) with BYO keys/sessions; scored brief. |
| **License** | **MIT** (OSI) |
| **Overlap** | **Socials** research and cleantech trend scans — overlaps Composio/TubeAlfred but adds **cross-platform scoring**. |
| **Verdict** | **PILOT** |
| **Value** | Cheap research briefs for campaigns/grants when keys already exist; good **Desk ticket** template. |
| **Risk** | X/TikTok sessions on VPS violate exit policy unless routed via **Colombia Tailscale**; API spend if keys added; not zero-spend default. |

---

### 8. `Panniantong/Agent-Reach`

| Field | Assessment |
|-------|------------|
| **What** | Python toolkit for agents to read X, Reddit, YouTube, 小红书, etc.; heavy Bright Data / BrowserAct / proxy sponsorship. |
| **License** | **MIT** (OSI) |
| **Overlap** | Same as last30days + Agent-Reach **LinkedIn** marketing in README — conflicts with CTH scraping rules. |
| **Verdict** | **SKIP** |
| **Value** | Low incremental vs curated MCPs (TubeAlfred, Composio) already in harness. |
| **Risk** | **LinkedIn/X ToS**, credential sharing with third-party proxy vendors; unacceptable for client Chinese walls. |

---

### 9. `JuliusBrussee/caveman`

| Field | Assessment |
|-------|------------|
| **What** | “Caveman” terse agent dialect + CLI/wrapper to cut tokens (blocks, summaries); Caveman Code desktop app optional. |
| **License** | **Apache-2.0** (OSI) |
| **Overlap** | **FLEET_REGISTRY** token caps, Hands `composer-2.5` fast-off, harness read-budget fields — direct alignment. |
| **Verdict** | **ADD** (patterns; not necessarily the desktop app) |
| **Value** | Adopt **output style rules** in tickets and Desk prompts; measurable token reduction without new runtime on VPS. |
| **Risk** | Over-compression can drop HITL nuance — gate with reviewer field on external-facing desks. |

---

### 10. `paperclipai/paperclip`

| Field | Assessment |
|-------|------------|
| **What** | Open-source “company OS” for agent teams: goals, budgets, org chart, React UI, Node server. |
| **License** | **MIT** (OSI) |
| **Overlap** | CTH **Harness** (Orchestrator, Desks, Tickets, FLEET_REGISTRY, Slack HITL) — duplicate control plane. |
| **Verdict** | **SKIP** |
| **Value** | Borrow **UX ideas** for Monday/logging, not deploy second orchestrator. |
| **Risk** | Another long-running Node service on RAM-constrained VPS; splits GitHub SoT vs Paperclip state. |

---

### 11. `NousResearch/hermes-agent`

| Field | Assessment |
|-------|------------|
| **What** | Self-improving agent: skills loop, cron, multi-channel gateway (Telegram, Slack, WhatsApp…), subagents, many terminal backends. |
| **License** | **MIT** (OSI) |
| **Overlap** | **CTH already runs Hermes harness** — this is upstream product, not greenfield. |
| **Verdict** | **PILOT** (upstream diff only) |
| **Value** | Track skill-learning + `browser-use` install recipes in release notes; cherry-pick for Grok Bot only when ticketed. |
| **Risk** | WhatsApp/WABO path must stay on **device-cap workbench**; do not second gateway on VPS without HITL review. |

---

### 12. `career-ops-hq/career-ops`

| Field | Assessment |
|-------|------------|
| **What** | Open AI job-search agent: listing scrape, fit score, CV tailor, draft answers; local dashboard. |
| **License** | **MIT** (OSI) |
| **Overlap** | **Careers desk** — similar outcome, different product (B2C job seeker vs CTH ops). |
| **Verdict** | **PILOT** (patterns) |
| **Value** | Scoring rubric + “do not apply” guardrails could inform **internal** hiring workflows only. |
| **Risk** | Automated job applications = HITL violation if wired to send; heavy browser scrape RAM. |

---

### 13. `dream-num/univer`

| Field | Assessment |
|-------|------------|
| **What** | Univer Office SDK — embeddable Sheets/Docs, agent Facade APIs; commercial extensions for advanced features. |
| **License** | **Apache-2.0** (OSI core; commercial modules per docs) |
| **Overlap** | Grant spreadsheets mostly Google Sheets/Monday today; no active “embedded office” product lane. |
| **Verdict** | **SKIP** |
| **Value** | Revisit if Nexus or client portals need **in-browser editable grids** with agent undo/redo. |
| **Risk** | Large JS footprint; licensing split for commercial features. |

---

### 14. `Tracer-Cloud/opensre`

| Field | Assessment |
|-------|------------|
| **What** | Self-hosted CLI agent: ingest failed CI run, trace root cause, propose fix PR (public alpha). |
| **License** | **Apache-2.0** (OSI) |
| **Overlap** | Cloud **Hands** + GitHub SoT + optional `ship_review: pr-agent`; complements ci-investigator subagent. |
| **Verdict** | **PILOT** |
| **Value** | Narrow pilot on **cth-plugin** / low-risk repos — draft PR only, Gideon merge. |
| **Risk** | Alpha stability; auto-fix can leak secrets into PRs — mandatory Infisical scan + HITL; needs GitHub token scope discipline. |

---

### 15. `CopilotKit/CopilotKit`

| Field | Assessment |
|-------|------------|
| **What** | React/Angular/Vue kit for in-app agents (chat, generative UI, HITL); AG-UI co-author; OpenBot/Soar commercial lines. |
| **License** | **MIT** (OSI) |
| **Overlap** | CTH ships HTML artifacts and Nexus pages, not embedded copilots in customer SaaS. |
| **Verdict** | **SKIP** |
| **Value** | Reference if a **client** product needs embedded agent UI later. |
| **Risk** | Scope creep into product engineering; ongoing npm CVE surface. |

---

### 16. `ag-ui-protocol/ag-ui`

| Field | Assessment |
|-------|------------|
| **What** | Event-based wire protocol connecting any agent framework to any client (streaming, shared state, HITL). |
| **License** | **MIT** (OSI) |
| **Overlap** | Harness uses tickets + MCP, not AG-UI streams; CopilotKit/enterprise adopters elsewhere. |
| **Verdict** | **SKIP** (monitor) |
| **Value** | Bookmark if **live-artifact** or Workbench UIs need standard agent event streams. |
| **Risk** | Low near-term; integration effort **L** without product pull. |

---

### 17. `google-labs-code/stitch-skills`

| Field | Assessment |
|-------|------------|
| **What** | Agent skills/plugins for **Google Stitch** via Stitch MCP (`stitch.googleapis.com`); design generation workflows. |
| **License** | **Apache-2.0** (OSI) |
| **Overlap** | **Canva** skill is CTH standard; Stitch is alternate design MCP when Google stack preferred. |
| **Verdict** | **PILOT** |
| **Value** | Optional design lane for proposals/decks if API key approved and stored in Infisical. |
| **Risk** | Google API key in MCP config — never in git; spend/quota; not zero-spend. |

---

## Ranked build proposal (top 5)

| Rank | Initiative | Where | Effort | Success metric | GO line (Gideon approve) |
|------|------------|-------|--------|----------------|--------------------------|
| **1** | **agent-browser harness** — install on Grok Bot box only; skill stub in `cth-plugin` pointing to `agent-browser skills get core`; domain allowlist for grant/nexus QA URLs | **Grok Bot box** (not VPS) | **M** | 5 ticketed flows complete with ref-based snapshots, zero VPS Chrome RAM delta | `GO: Box agent-browser pilot — profile isolated, Colombia exit unchanged, document in Archive Infra/` |
| **2** | **Caveman-style ticket/output spec** — add harness appendix: terse Handoff blocks, `read-budget` examples, Desk prompt templates (no caveman CLI install required) | **Hands + cth-plugin docs** | **S** | 10 Hands tickets show ≥15% lower read tokens vs baseline week (Doctor_Bot log) | `GO: Caveman output rules v1 in harness SKILL — report-only measurement 2 weeks` |
| **3** | **Scrapling public fetch pilot** — one n8n workflow step calling Scrapling HTTP fetcher for Mail Finder / Scraper allowlisted domains only | **VPS n8n** (script invoke, no browser fetcher) | **M** | 20 allowlisted URLs/day, concurrency 1, no proxy vendors | `GO: Scrapling HTTP-only pilot — domain list in ticket, no LinkedIn/X, Colombia rule unchanged` |
| **4** | **OpenSRE CI triage pilot** — read-only + draft PR on `cth-plugin` failed checks | **Hands** (cloud agent + GitHub) | **M** | 3 consecutive CI failures get root-cause note + draft PR, all merged only after HITL | `GO: OpenSRE alpha on cth-plugin CI — draft PRs only, Infisical secret scan required` |
| **5** | **CLI-Anything wrap** — single CLI wrapper for one Archive script (e.g. `workbench-pdf-read` or datalab enqueue) with JSON output for n8n | **VPS** (Python venv in existing project tree, no new system packages) | **L** | n8n calls one documented `cli-anything` command; Hands owns wrapper repo path | `GO: CLI-Anything one-tool wrap — name script in ticket, no cli-hub bulk install` |

**Honorable mention (PILOT later):** `chrome-devtools-mcp --slim` on Hands for a11y/LCP on deployed Nexus HTML; `stitch-skills` if a design API key is budgeted; Hermes upstream release notes review quarterly.

---

## Repos not read

All **17** slugs resolved on `main` or `master` (README + LICENSE). No unresolved slugs.

---

## Status (Gideon workflow)

| # | Step | Status | Notes |
|---|------|--------|-------|
| 1 | Public README/LICENSE fetch | ✅ Done | ~2 files/repo |
| 2 | CTH overlap skim | ✅ Done | README, harness, FLEET_REGISTRY |
| 3 | Archive write | ✅ Done | This file |
| 4 | cth-plugin draft PR | ✅ Done | Branch `cursor/repo-assessments-0dd3`, published via GitHub API (worker push had no credentials) |

**Open TODOs:** Gideon GO lines for ranked items 1–5.

---

*Assessment read-only. No VPS services, containers, or secrets were modified.*