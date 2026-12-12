# CleantechHUB Infra — Usability eval (Context7, Promptfoo, Langfuse, Firecrawl)

**Date:** 2026-12-03  
**Author:** Cloud Hands (read-only usability check)  
**Requester:** Gideon Blaauw (CleantechHUB Infra)  
**Trigger:** [X post — eval for usability](https://x.com/akarixbt/status/2128123630114480399)  
**Repos (only these four):** `upstash/context7`, `promptfoo/promptfoo`, `langfuse/langfuse`, `firecrawl/firecrawl`  
**Method:** Public GitHub README + LICENSE (+ Langfuse/Firecrawl `docker-compose` / self-host docs under 200 KB). No installs, no repo execution, no secrets printed.

**CTH overlap (fixed context):** Cursor Hands (`composer-2.5`, Fast off) + VPS worker; Hermes harness; n8n on **46 GiB VPS** (recent OOM — render queue concurrency **1**, render worker cap **18 GiB**, cursor-worker cap **10 GiB**); Infisical for keys; skills/prompts in this repo (`skills/`); Scraper desk + Mail Finder (public sources only; no LinkedIn/X scraping); proposed **Scrapling HTTP-only** pilot ([`docs/assessments/2026-12-03-agent-tooling-repos.md`](https://github.com/cleantechhub/cth-plugin/blob/cursor/repo-assessments-0dd3/docs/assessments/2026-12-03-agent-tooling-repos.md) on branch `cursor/repo-assessments-0dd3` when merged); proposed **LiteLLM gateway** pilot (`docs/assessments/2026-12-03-litellm-xai-repos.md` on same branch if present). **Rules:** zero spend by default, low tokens, GitHub SoT, HITL before send/post/pay, client Chinese walls (no client data to third-party clouds without approval).

**Last push (API visibility):** all four public; latest activity **2026-12-03** on each at time of check.

---

## Executive summary

| Rank | Repo | Verdict | Effort | License (SPDX) |
|------|------|---------|--------|----------------|
| 1 | `promptfoo/promptfoo` | **PILOT** | M | MIT |
| 2 | `upstash/context7` | **PILOT** | S | MIT (MCP OSS; backend hosted only) |
| 3 | `langfuse/langfuse` | **SKIP** (self-host on VPS); optional **PILOT** cloud internal-only | L (self-host) / S (cloud trial) | MIT + **open-core** (`ee/` separate license) |
| 4 | `firecrawl/firecrawl` | **SKIP** (VPS + AGPL stack); use Scrapling / Hands local paths | L (self-host) | **AGPL-3.0** |

**Theme:** Favor **GitHub Actions + local/static checks** for harness quality, **optional hosted MCP** for public library docs (quota-bound), and **defer heavy Docker scraping/observability stacks** on the OOM-sensitive VPS. Prefer the **Scrapling HTTP-only** pilot over Firecrawl self-host for Scraper desk.

---

## 1. `upstash/context7`

| Field | Assessment |
|-------|------------|
| **What** | Injects **version-specific library documentation** into coding agents via **hosted** Context7 platform; OSS repo ships **MCP server** (`@upstash/context7-mcp`), **CLI** (`ctx7`), and SDKs. README: API backend, parsing, and crawling engines are **private** — not self-hostable from this repo alone. |
| **License** | **MIT** (repo + MCP). No AGPL. Enterprise/on-prem is a commercial offer, not this tree. |
| **Overlap** | Hands/Cursor already have web fetch, Composio, and in-repo `skills/` as SoT. Context7 helps when Hands tickets touch **fast-moving third-party APIs** (n8n nodes, Vercel, etc.) without pasting full docs into tickets. Does **not** replace CleantechHUB skill playbooks in `skills/`. |
| **Verdict** | **PILOT** |
| **Usability for CTH** | **Good** for individual Hands desks that already use MCP; **weak** as org-wide VPS service (no self-host on Free/Pro). Fits **low-volume** “fetch docs for library X” steps on cloud agents. |
| **Effort** | **S** — add optional MCP URL + Infisical-stored API key on Cursor marketplace path; document “use only for public libs” in harness ticket template. |
| **Risk** | **Data leaving:** every `query-docs` / CLI call sends task text to **Upstash Context7 cloud** (SOC 2 Type II per their pricing doc — still third party). **Keys:** free API key via dashboard/OAuth (`ctx7 setup`); store in Infisical, never in repo. **RAM/spend:** no VPS footprint; **spend** zero on Free tier until quota exhausted. **Rate limits:** see below. |

### Specific questions (Context7)

| Question | Answer (from public docs in repo) |
|----------|-------------------------------------|
| **MCP usable free for Hands tickets?** | **Yes**, with a **free account + API key**. README: remote MCP at `https://mcp.context7.com/mcp` with `Authorization: Bearer` header; Cursor marketplace install supported. |
| **Rate limits / API key?** | **`docs/plans-pricing.mdx`:** **1,000 API calls/month** included on Free; when exhausted, requests stop until next month, with **20 bonus calls/day** until reset. **API key recommended** for higher limits (README). Pro adds per-seat allowances and paid overage; **self-hosted deployment only on Enterprise**. |
| **Self-host option?** | **Not** for standard plans. README disclaimer: backend is private. **Enterprise/on-prem** only (`Self-hosted deployment` row in plan table — contact sales). |

**GO:** `GO: Context7 PILOT — optional Cursor MCP on Hands only, Infisical API key, public-library queries, no client prompts in queries, stay within 1k calls/mo.`

---

## 2. `promptfoo/promptfoo`

| Field | Assessment |
|-------|------------|
| **What** | CLI/library for **LLM evals**, **red teaming**, and CI integration. Declarative configs; providers for OpenAI, Anthropic, Bedrock, **Ollama**, etc. Emphasizes **local/private** eval execution (prompts need not leave machine if providers are local). Now **OpenAI-owned**; remains **MIT** per README. |
| **License** | **MIT** (OSI). Some features labeled **Promptfoo Enterprise** in docs (e.g. SonarQube direct import) — open-core adjacent, not AGPL. |
| **Overlap** | Complements existing harness **checker** discipline and AGENTS.md validation (JSON/`SKILL.md` parity). Does **not** overlap Infisical, n8n, or LiteLLM gateway pilots — different layer (test harness for prompts/agents). |
| **Verdict** | **PILOT** |
| **Usability for CTH** | **Strong** for `cth-plugin`: start with **non-LLM** or **fixture-based** evals (skill frontmatter, stub parity, banned phrases, grant/proposal separation) via `npx promptfoo@latest eval` in GitHub Actions. **LLM regression** on full skill bodies is possible but conflicts with **zero-spend** unless using **private Ollama** or gated manual workflow. |
| **Effort** | **M** — add `promptfooconfig.yaml`, small dataset of skill IDs, workflow on `skills/**` path filters; secrets via GitHub Actions secrets backed by Infisical sync (no keys in repo). |
| **Risk** | **Data leaving:** LLM provider calls leave the runner to the chosen provider (README: “100% locally” = execution on your machine, not that OpenAI never sees data if configured). **Keys:** LLM keys required for semantic evals; static checks need none. **RAM:** modest on GA runners. **Spend:** default PILOT must use **no paid API** tier — static/assertion tests only; red-team jobs **HITL + schedule** only. |

### Specific questions (Promptfoo)

| Question | Answer |
|----------|--------|
| **Regression-test skills/prompts in CI on GitHub Actions free tier?** | **Yes, mechanically.** Official CI/CD doc: `npx promptfoo@latest eval` on `ubuntu-latest`, Node **≥22.22.0**, JUnit/JSON artifacts, `actions/cache` for `PROMPTFOO_CACHE_PATH`. Fits **public repo** Actions minutes. |
| **Fit for CTH skills?** | **Phase 1:** deterministic checks (YAML frontmatter, required sections, “never cite REIN Hubs dollar amounts”, CleantechHUB capitalization). **Phase 2 (optional):** Ollama or single cheap model with **no client fixtures**. Red-team plugins are **L** effort + spend — defer. |

**GO:** `GO: Promptfoo PILOT — GitHub Actions on skills/**, static evals only first wave, no LLM provider secrets until Gideon approves spend tier.`

---

## 3. `langfuse/langfuse`

| Field | Assessment |
|-------|------------|
| **What** | **Open-source AI engineering platform**: traces/observability (OpenTelemetry), evals, prompt management, **AI gateway** (beta). Self-host or **Langfuse Cloud** (generous free tier, no card per README). |
| **License** | **Open-core:** root `LICENSE` — **MIT Expat** for code **outside** `ee/`, `web/src/ee/`, `worker/src/ee/`, `packages/shared/src/server/ee/`; those trees under **`ee/LICENSE`** (enterprise). GitHub API shows `license: other` — use repo LICENSE file, not SPDX badge alone. |
| **Overlap** | LiteLLM gateway pilot (if adopted) + Infisical for keys; Doctor_Bot / n8n monitoring today. Langfuse adds **trace UI + eval loops** for production LangGraph (`skills/langgraph-production`) — mostly future lane unless Hands/cloud tracing is centralized. |
| **Verdict** | **SKIP** on **OVH VPS self-host** near term; treat **Langfuse Cloud free tier** as a **conditional PILOT** only for **non-client** internal traces (see GO). |
| **Usability for CTH** | **High** product fit for agent shops; **low** immediate fit on **RAM-constrained VPS** and **client privacy** rules. |
| **Effort** | **L** self-host (multi-container ops, upgrades, backups). **S** cloud signup + OTEL exporter on one internal service. |
| **Risk** | **Data leaving:** Cloud = traces/prompts on Langfuse EU/US/JP/HIPAA regions. **Self-host:** data stays local but **many moving parts**. **RAM:** `docker-compose.yml` (~18 KB) defines **langfuse-web**, **langfuse-worker**, **langfuse-ai-gateway**, **postgres**, **clickhouse**, **redis**, **minio** (S3-compatible blobs) — realistic **several GB** idle, worse under ingest; **unsafe** stacked with n8n + MariaDB + BookStack + render worker on 46 GiB after OOM. **Keys:** `ENCRYPTION_KEY`, DB passwords, S3 keys — Infisical-only. **Spend:** Cloud free tier reduces ops cost; self-host is infra cost only. `TELEMETRY_ENABLED` defaults true in compose — disable for privacy if self-hosted later. |

### Specific questions (Langfuse)

| Question | Answer |
|----------|--------|
| **Self-host footprint vs VPS?** | **Postgres + ClickHouse + Redis + MinIO (S3)** + web + worker + optional AI gateway — not a single container. Expect **well above 8–12 GiB** under load; conflicts with **cursor-worker 10 G** and **render 18 G** caps. |
| **vs free cloud tier?** | README pushes **Langfuse Cloud** “generous free tier” for fast start. **Trade-off:** zero VPS RAM, but **client Chinese wall** requires **no client prompts/traces** without approval; internal CleantechHUB/Harness traces only. |
| **Data-privacy** | Self-host = best for regulated client work; Cloud = acceptable only for **non-client** telemetry with documented retention and region choice. |

**GO:** `GO: Langfuse — SKIP VPS self-host until separate VM or RAM headroom ticket; IF cloud PILOT, internal CleantechHUB traces only, EU region, HITL before any client project.`

---

## 4. `firecrawl/firecrawl`

| Field | Assessment |
|-------|------------|
| **What** | Web **scrape/crawl/map/search** for agents; **Firecrawl Local** (Rust binary, localhost MCP); **Firecrawl Cloud** (scale + Alexandria data providers); **self-host** = full API stack from `apps/api`. |
| **License** | **AGPL-3.0** — network SaaS / internal multi-user API triggers copyleft review for CleantechHUB client-facing or SaaS-style exposure. |
| **Overlap** | **Scraper desk**, Mail Finder public HTML, Composio/web fetch on Hands. Proposed **Scrapling HTTP-only** pilot is **lighter**, **BSD-3-Clause**, and aligned with “no browser on VPS” (`cursor/repo-assessments-0dd3` assessment). |
| **Verdict** | **SKIP** for VPS self-host and **SKIP** paid Cloud under **zero-spend** default; **Firecrawl Local** on a **Hands cloud agent** is a optional one-off scrape path (not org VPS). |
| **Usability for CTH** | **High** as a product; **low** for current infra policy. Keyless Cloud offers **1,000 credits/month** (README) but still **third-party** and credit-metered. |
| **Effort** | **L** self-host: `SELF_HOST.md` + `docker-compose.yaml` — **Playwright** service (`mem_limit: 4G`), **API** (`mem_limit: 8G`), Redis, RabbitMQ, NuQ Postgres, optional FoundationDB; default API **unauthenticated** unless fully wired. |
| **Risk** | **Data leaving:** Cloud sends URLs/content to Firecrawl. **AGPL** compliance if offering scrape API to clients/users. **RAM:** compose limits alone **12 GiB** on api+playwright before queues/DB — **OOM risk** on shared VPS. **Spend:** Cloud credits; self-host needs ops time + possible OpenAI for AI features. |

### Specific questions (Firecrawl)

| Question | Answer |
|----------|--------|
| **Self-host vs paid cloud?** | Self-host = full control, **heavy** stack (see compose). Cloud = ops-free, **metered**; keyless free credits still **off-VPS** egress. |
| **vs Scrapling HTTP-only pilot?** | Scrapling **PILOT** already queued: HTTP fetcher, allowlisted domains, concurrency 1, no LinkedIn/X. Firecrawl adds JS rendering and search — **more RAM and AGPL**; only justified if Scrapling fails on allowlisted **static** pages. |
| **Licence** | **AGPL-3.0** — legal review before any client-facing or multi-tenant deployment; prefer BSD/MIT Scrapling for internal fetch pilot. |

**GO:** `GO: Firecrawl SKIP for VPS — continue Scrapling HTTP-only pilot; Firecrawl Local only on Hands for ad-hoc public markdown scrape if Scrapling misses, no Cloud API without spend approval.`

---

## Ranked recommendations (with GO lines)

1. **`promptfoo/promptfoo`** — **PILOT** — **M** — **MIT**  
   `GO: Promptfoo PILOT — GitHub Actions static skill regression on skills/**, zero LLM spend wave 1.`

2. **`upstash/context7`** — **PILOT** — **S** — **MIT** (hosted backend)  
   `GO: Context7 PILOT — optional Hands MCP + Infisical key, public libs only, 1k calls/mo cap.`

3. **`langfuse/langfuse`** — **SKIP** VPS self-host; cloud **PILOT** internal-only if needed — **L/S** — **MIT + ee/**  
   `GO: Langfuse SKIP on VPS; cloud PILOT only for non-client OTEL traces with region + retention locked in ticket.`

4. **`firecrawl/firecrawl`** — **SKIP** (prefer Scrapling) — **L** — **AGPL-3.0**  
   `GO: Firecrawl SKIP on VPS — Scrapling HTTP pilot is default public fetch path.`

---

## Method note (~30 read-only steps)

1. Record trigger URL and CTH overlap constraints.  
2–5. GitHub API: visibility, license key, `pushed_at` for each repo.  
6–9. Raw README fetch per repo.  
10–13. Raw LICENSE / root license file (Langfuse composite).  
14–15. Context7 `docs/plans-pricing.mdx` for quotas and self-host rule.  
16–17. Context7 README disclaimer on private backend.  
18. Promptfoo README CI pointer + public CI doc fetch for GA pattern.  
19–20. Langfuse `docker-compose.yml` service list and dependency graph.  
21–22. Langfuse README cloud vs self-host and OpenTelemetry positioning.  
23–24. Firecrawl `SELF_HOST.md` operational warnings.  
25–26. Firecrawl `docker-compose.yaml` memory limits and services.  
27. Cross-read Scrapling pilot verdict on `cursor/repo-assessments-0dd3`.  
28. Map overlap to Infisical, OOM caps, Scraper desk policy.  
29. Assign verdicts, effort, risk, GO lines.  
30. Write this file; **no installs, no secrets.**

---

**Awaiting Gideon's approval** on any GO line before MCP install, cloud signup, or CI spend.