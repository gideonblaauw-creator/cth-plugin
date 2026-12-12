# Infra assessment: LiteLLM + xAI public repos

**Date:** 2026-12-03  
**Requestor context:** CleantechHUB Infra (Gideon Blaauw)  
**Ask:** Which of the three repos from [maestrooth’s post](https://x.com/maestrooth/status/2127871141792579618) should CleantechHUB adopt?  
**Method:** Read-only. Public GitHub API + `raw.githubusercontent.com` for README and LICENSE only. No installs, no execution, no secrets.  
**Scope:** `BerriAI/litellm`, `xai-org/plugin-marketplace`, `xai-org/xai-cookbook` only.

## CleantechHUB baseline (overlap frame)

| Layer | Current |
| --- | --- |
| Hands | Cursor Cloud Agents (`composer-2.5`, Fast off per Gideon 17 Nov 2026 lock) + VPS worker |
| OSS lane | OpenCode / OpenRouter |
| Harness | Hermes (`cth-plugin` skills, tickets, HITL) |
| VPS | ~46 GiB RAM; OOM 2026-12-02; render queue concurrency 1 + memory caps |
| Secrets | Infisical |
| Desks | Video, Voice (local STT for voice notes) |
| Connectors | Gmail, Drive, Calendar, Notion, Canva, X, Granola, Monday, Replit, Cloudflare, Resend, Slack, GitHub, n8n, Vercel, Appwrite docs, YouTube (Grok Bot / Cursor MCP) |
| Policy | Zero net new spend, low tokens, GitHub SoT, HITL before send/post/pay, client Chinese walls |

---

## Source post (read-only summary)

Post author **maestrooth** (2026-12-01) lists 14 “free” repos, claims **“SpaceXAI open-sourced their internal Grok tooling”** and that **seven come directly from SpaceXAI**. In that list, items **03** (`xai-org/xai-cookbook`), **09** (`xai-org/plugin-marketplace`), and **14** (`BerriAI/litellm`) are in scope here.

**Fact check on “internal” / “SpaceXAI” wording (public evidence only):**

| Claim | Evidence |
| --- | --- |
| Repos exist and are public | Both `xai-org` repos resolve; `visibility: public` on GitHub API (2026-12-03). |
| Owner of `xai-org` | GitHub org **`xai-org`**, description “Understand the Universe”, blog `https://x.ai/`, created 2023-04-09, 12 public repos. This is xAI’s official GitHub org—not a separate “SpaceXAI” org slug. |
| “Internal tooling” | READMEs describe **official / customer-facing** artifacts (`Official xAI plugin marketplace`; cookbook examples for Grok API). They are **open source on GitHub**, not evidence of private internal-only systems. |
| “Seven from SpaceXAI” | Only repos under **`xai-org`** count as xAI-published; **`BerriAI/litellm` is third-party** (BerriAI / YC W23), not `xai-org`. |
| Branding | `xai-cookbook` README titles the project **“SpaceXSI Cookbook”** and links **console.x.ai** / **@xai-official/sdk**—marketing naming on a **public** repo, not proof of SpaceX-internal provenance. |

**Post accuracy (scoped):** Recommending these three URLs is valid. Calling all of them “SpaceXAI internal tooling” **overstates** what GitHub shows: **public, xAI-associated OSS and one unrelated gateway project**.

---

## `xai-org` verification (hard gate)

| Repo | Exists | Public | Stars (API) | Last push (API) | LICENSE file | SPDX (file text) |
| --- | --- | --- | --- | --- | --- | --- |
| `xai-org/plugin-marketplace` | Yes | Yes | 402 | 2026-12-03T16:15:56Z | **No** `LICENSE` at repo root (404) | **None declared** on GitHub API (`license: null`) |
| `xai-org/xai-cookbook` | Yes | Yes | 711 | 2026-10-26T19:22:32Z | Yes | Custom **“Beta Testing License”** (X.AI LLC, 2025)—permissive grant with beta / no-support disclaimers; **not** standard SPDX MIT/Apache |

---

## 1. `BerriAI/litellm`

### What it does

Open-source **AI gateway** and Python SDK: call **100+ LLM providers** through an **OpenAI-compatible** surface; proxy features include virtual keys, spend tracking, guardrails, load balancing, admin UI. README positions Rust core + Python SDK; proxy is optional but is the main ops story.

### Licence

| Surface | SPDX / text |
| --- | --- |
| GitHub API | `NOASSERTION` (“Other”) |
| `LICENSE` (main) | **MIT** for content outside `litellm/enterprise/`; **separate license** for `litellm/enterprise/` tree |

### Overlap with CleantechHUB

| Fit | Notes |
| --- | --- |
| OpenCode / OpenRouter lane | Single OpenAI base URL, model aliases, fallbacks across OpenRouter + local Ollama |
| Hermes / Hands | Central place to enforce budgets and log spend per key/team |
| Infisical | Provider keys stay in Infisical; proxy holds **master key** + DB encryption salt—another secrets blast radius |
| Cursor Hands | **No**—Cursor routes models via Cursor; gateway does not replace composer-2.5 |
| Existing | No LiteLLM in `cth-plugin`; OpenRouter smoke paths in `skills/harness/test-bench.py` only |

### OpenCode / Hermes gateway question

**Would a self-hosted proxy help?** **Yes, in principle**, for:

- **Cost tracking** and per-virtual-key budgets on the OSS lane  
- **Fallbacks** (OpenRouter model → cheaper model → local Ollama)  
- **One OpenAI client** for n8n/OpenCode scripts

**RAM / Postgres footprint (from public `docker-compose.quickstart.yml` only):**

- Stack is **`litellm` container + `postgres:16`**, with `DATABASE_URL` and `STORE_MODEL_IN_DB=True` for models, virtual keys, and spend logs  
- **Postgres** baseline is often **~100–300 MiB** empty; grows with spend logs  
- **LiteLLM** image adds another long-running Python/Rust service (order of **hundreds of MiB to 1+ GiB** under load—not benchmarked here; **not installed**)  
- On a **46 GiB VPS that OOM’d yesterday**, adding Postgres + proxy **competes** with BookStack, n8n, MariaDB, render queue, etc.

**Lighter path (documented in proxy README):** SDK / minimal proxy without full DB store reduces features (limited spend DB, admin UI)—tradeoff for RAM.

### Verdict: **PILOT**

| Value | Risk |
| --- | --- |
| Unified gateway, budgets, fallbacks for OSS lane; aligns with Infisical-first keys | Extra **Postgres + proxy** RAM; **master key** handling; enterprise feature split; operator burden on already memory-constrained VPS |

---

## 2. `xai-org/plugin-marketplace`

### What it does

**Catalog index** for **Grok Build** (not Cursor): `.grok-plugin/marketplace.json` points at first-party (`plugins/`) and third-party (`external_plugins/`) plugin sources. Components: skills, commands, agents, hooks, MCP, LSP. Strong third-party disclaimer in README.

### Licence

No root **LICENSE** file (404). GitHub: **no license metadata**. Catalog entries are **per-plugin** licenses (README).

### Overlap with CleantechHUB

| Fit | Notes |
| --- | --- |
| Grok Bot MCP | Many plugins duplicate **already installed** connectors (see table below) |
| `cth-plugin` | CleantechHUB already ships **skills/** + `.mcp.json` stubs for Cursor/Claude—different packaging model |
| Harness | **Grok Build** plugin runtime ≠ Cursor Cloud Hands harness |

### Plugins in marketplace **not** already in the Grok Bot connector set (37 catalog entries; relevant gaps)

**Already covered (skip):** `cloudflare`, `vercel`, `stripe` (if needed), `netlify`, `railway`, `supabase`, `mongodb`/`mongodb-atlas`, `neon`, `figma` (partial vs Canva), `exa`/`tavily`/`octen`/`firecrawl` (web search/scrape overlap with Composio + X tools).

**Potentially relevant, not in current connector list:**

| Plugin | Why it might matter |
| --- | --- |
| `sentry` | Production error triage (complements Doctor_Bot) |
| `datadog` / `axiom` | Observability on VPS |
| `pi-security` | Security review / posture skills |
| `videogen` | Video desk media generation |
| `chrome-devtools` | Deeper browser debug than headless screenshot |
| `browser-use` / `skyvern` | Browser automation (overlap with Cursor computer use) |
| `pstack` | Engineering playbooks (overlap with harness / poteto-mode ecosystem) |
| `superpowers` | TDD/debug skills (overlap internal skills) |
| `html-css-to-image` | OG images / render assets |
| `calcom` | Scheduling (overlap Google Calendar MCP) |
| `unity` / `expo` / `wix` / `tableau` / `helena` / `omneky` | Niche; no current desk driver |

**Adoption path:** These target **Grok Build install flow**, not CleantechHUB’s Cursor `.mcp.json` without a **desk decision** to standardize on Grok Build for some roles.

### Verdict: **SKIP** (adopt as product), **PILOT** (catalog patterns only)

| Value | Risk |
| --- | --- |
| Curated MCP+skills index; SHA-pinned remote sources; good **reference** for marketplace hygiene | Wrong runtime (Grok Build); duplicate MCPs; third-party code execution disclaimer; **no repo LICENSE** |

---

## 3. `xai-org/xai-cookbook`

### What it does

**Runnable Grok API examples**: podcast-from-link, voice agents (web, phone/Twilio, mobile), video/Imagine workflows, X search/sentiment, etc. TypeScript SDK (`@xai-official/sdk`) + Python notebooks.

### Licence

**Beta Testing License** (X.AI LLC, 2025)—broad permission with beta/no-support disclaimer. GitHub SPDX: `NOASSERTION`.

### Voice / Video desk relevance

| Example | Desk | API dependency |
| --- | --- | --- |
| `examples/podcast-from-a-link/` | Video / audio content | **`XAI_API_KEY`**; models e.g. `grok-4.7`; TTS + structured streaming |
| `examples/voice-agent-web/` | Voice | **`XAI_API_KEY`**; realtime voice WebSocket |
| `examples/topics-to-morning-briefing/` | Comms | API + cost-cap pattern in README |
| `examples/video-dubbing/`, `product-video-ad/`, etc. | Video | Higher spend; Imagine/video endpoints |

**Paid xAI keys:** README and example frontmatter require **`XAI_API_KEY` from console.x.ai**—usage is **metered API spend**, not “free repo = free inference.” Conflicts with **zero net new spend** unless an existing xAI contract/budget already exists (not verified here).

**Voice desk note:** CleantechHUB Voice desk uses **local STT** for voice notes; cookbook voice agents are **cloud realtime Grok**—complementary pattern only, not a drop-in replacement.

### Verdict: **PILOT** (patterns only), not production deploy

| Value | Risk |
| --- | --- |
| End-to-end recipes for podcast-from-link and voice UI architecture; HITL-friendly refund-agent example | **API spend**; beta license; examples explicitly **not production-ready**; client data must not hit xAI without Chinese-wall review |

---

## Comparative summary

| Repo | Licence (practical) | Verdict | One-line |
| --- | --- | --- | --- |
| `BerriAI/litellm` | MIT (+ enterprise carve-out) | **PILOT** | OSS lane gateway worth a **scoped VPS pilot**, not full stack until RAM headroom is proven. |
| `xai-org/plugin-marketplace` | None at repo root | **SKIP** adopt / **PILOT** reference | **Grok Build** catalog; duplicate MCPs—mine ideas, don’t install wholesale. |
| `xai-org/xai-cookbook` | Beta Testing License | **PILOT** | **Reference architecture** for Video/Voice; **requires paid `XAI_API_KEY`** for runnable demos. |

---

## Ranked adopt list (action order)

1. **`BerriAI/litellm` (PILOT)** — Ticket: Infra evaluates **SDK-only or proxy-with-Postgres** on VPS staging; caps DB retention; keys only via Infisical; OpenRouter + Ollama routes only. **Do not** add to production compose until post-OOM memory budget is signed.  
   **GO:** Gideon GO to open a **scoped Infra ticket** for LiteLLM pilot design (no production merge).

2. **`xai-org/xai-cookbook` (PILOT)** — Ticket: Video/Voice desk **architecture digest** from `podcast-from-a-link` + `voice-agent-web` READMEs; implement CleantechHUB-native OSS path (local TTS/STT where possible). No API keys in repo.  
   **GO:** Gideon GO for **desk pattern extraction** only (no xAI API spend).

3. **`xai-org/plugin-marketplace` (SKIP)** — Optional: maintain an internal **connector gap matrix** (sentry, pi-security, videogen) for Cursor/MCP roadmap—not Grok Build installs.  
   **GO:** Gideon GO to **SKIP install**; optional GO to **log connector gaps** in Infra backlog.

4. **Post narrative (INFO)** — Treat “SpaceXAI internal tooling” as **marketing**; trust **`xai-org` public OSS** labels only.  
   **GO:** Gideon GO to **share this assessment** with Infra; no repo adoption required.

---

## Assessment metadata

| Step | Source |
| --- | --- |
| GitHub API repo + org | `api.github.com` |
| README / LICENSE | `raw.githubusercontent.com/.../main/` |
| Post text | `api.fxtwitter.com` (read-only mirror) |
| `marketplace.json` | 25,628 bytes; 37 plugin entries |
| LiteLLM compose | `litellm/deploy/docker/docker-compose.quickstart.yml` |

**Awaiting Gideon's approval** for any production adoption or spend-bearing API use.