# Replit fit for CleantechHUB (Tier 0 research)

**Date:** 2026-12-07  
**Author:** Cloud Hands (Tier 0)  
**Scope:** Public-web research only. No purchases, sign-ups, or outreach sent.

## TL;DR

Replit is now an AI-first browser platform (chat/agent → code → publish) with Core at **$20/mo** and Pro at **$100/mo**, effort-based Agent billing, and solid **GitHub import/sync**. It can help **non-technical founders** prototype during Ideation/Incubation, but CTH should treat it as a **sandbox**: export to **GitHub** early, keep **production on the OVH VPS**, and cap Agent spend. Replit’s **legacy Teams for Education** was shut down in **2024**; a newer **replit.com/edu** offer exists but program stability is a concern. **No public climate-specific Replit program** was found. **Recommendation:** run a **single free-tier pilot cohort** while Gideon decides whether to **ask Replit Education/Partners** for credits—or standardize on **GitHub + Cursor/Codespaces** for delivery aligned with CTH’s GitHub-first rule.

---

## 1. What Replit is today

| Area | Summary (public sources, accessed 2026-12-07) |
|------|-----------------------------------------------|
| **Product** | Browser “Project Editor” where users describe apps in natural language; Replit plans, builds, tests, and publishes. Modes: Free, Power, Max (paid work with confirmation). [Replit docs — Replit](https://docs.replit.com/replitai/agent) |
| **Agent** | Autonomous building with checkpoints/rollback; task system and connectors (e.g. BigQuery, Slack). Core: 1 parallel background task; Pro: 10. [Same](https://docs.replit.com/replitai/agent) |
| **Workspaces** | Unlimited workspaces on paid plans; Core allows up to **5 collaborators**; Pro up to **15 builders**, pooled credits. [Replit blog — Pro plan](https://replit.com/blog/pro-plan) |
| **Deployments** | Autoscale ($2/mo base + usage), Reserved VM ($15–130/mo), Scheduled, Static (hosting free, $0.05/GB transfer). Credits apply first. [Deployment pricing](https://docs.replit.com/billing/deployment-pricing) |
| **Pricing** | **Starter** closed to new builders (Nov 2026); eligible new users get **3-day Core trial**. **Core** ~$20/mo, $20 monthly credits. **Pro** $100/mo, tiered credits, rollover. Agent uses **effort-based** pricing (simple tasks ~$0.06; complex can exceed $1 per checkpoint). [Plans docs](https://docs.replit.com/help/pricing-and-plans), [Effort-based pricing](https://replit.com/blog/effort-based-pricing-recap) |
| **Teams** | Commercial **Teams plan sunset** → migration to Pro (from Mar 2026). [Pro blog](https://replit.com/blog/pro-plan) |
| **GitHub** | Import via `replit.com/import` or URL shortcut; Git pane + checkpoints sync with GitHub; secrets **not** imported from GitHub. [Import](https://docs.replit.com/build/import-from-providers), [Version control](https://docs.replit.com/learn/projects-and-artifacts/version-control) |

---

## 2. Entrepreneurs, education, climate, LatAm

| Program | What Replit publishes | Relevance to CTH |
|---------|----------------------|------------------|
| **Replit for Startups** | Up to **$25K credits** (Select Partner funds); broader network gets **free Pro ~1 year**. Requires company email; VC/accelerator backing. [replit.com/startups](https://replit.com/startups) |
| **Partner / hackathon** | Partner hub mentions **credits for hackathons/buildathons**; Education, Government, Solution tracks. [replit.com/partners](https://replit.com/partners) |
| **Replit for Education (2026 site)** | Free Replit for **verified educators**, student credits, classroom management. [replit.com/edu](https://replit.com/edu), [Educators](https://replit.com/edu/educators) |
| **Teams for Education (legacy)** | Deprecated Nov 2023; **removed 1 Aug 2024** with data deletion. [Bucknell KB citing Replit](https://bucknell.teamdynamix.com/TDClient/40/IT/KB/Article/529/Replit-FAQ) |
| **Nonprofit** | No dedicated nonprofit discount page found in this scan. |
| **Climate / impact** | **No** Replit-branded climate accelerator or impact credits found. General AI/cloud energy debate only in third-party media—not Replit policy. |
| **LatAm / Spanish** | Product and docs are **English-first**; LatAm presence is indirect (e.g. media interviews with leadership). No Colombia-specific program found. [Example: Startupeable podcast listing](https://podscan.fm/podcasts/startupeable-emprendimiento-tecnologia-venture-capital-1/episodes/cto-de-replit-nuestro-plan-para-ganarle-a-anthropic-y-openai) |

**Implication:** CTH may qualify for **Education** (train-the-trainer) or **Partner/events** asks, not for startup credits unless portfolio companies have qualifying investors. Historical **education deprecation** is a material trust risk.

---

## 3. Fit for CTH Programs (Ideation / Incubation)

**Can non-technical founders build MVPs?** Yes, for **scoped** web/mobile prototypes: Replit explicitly targets no-code users and validates with tests/checkpoints. [Agent docs](https://docs.replit.com/replitai/agent) Quality and cost depend on prompt discipline and Agent mode (Free vs paid).

**Workshop sketch — “Climate MVP Sprint” (12 hours)**  
- **Cohort:** 10–12 founders (teams of 2–3).  
- **Module:** (1) Problem storyboard + success metric; (2) Agent builds landing + fake-door or simple data form; (3) User test + **export repo to GitHub** + handoff doc.  
- **Facilitation:** 1 technical mentor, 1 Replit org or shared Core workspace for templates.  
- **Per-founder cost (indicative):**  
  - **Free-tier-only:** **$0** subscription; limits—Lite build, **one** 30-day published app, tight Free Mode; no full build/connectors on Starter. [Starter plan](https://docs.replit.com/billing/plans/starter-plan)  
  - **Facilitator Core:** **~$20/mo** (~$1.70/founder for 12 founders if one bill).  
  - **Risk buffer for paid Agent/deploy:** assume **$0–15/founder** if Power/Max or autoscale used without caps. [Effort-based pricing](https://replit.com/blog/effort-based-pricing-recap)  
- **Free-tier-only playbook:** Build in editor + demo via `replit.dev`; avoid production deploy; **mandatory GitHub export** each session; no client secrets in Replit for real data.

---

## 4. Fit for Datalab

| Need | Replit | CTH-aligned approach |
|------|--------|----------------------|
| **Python / dashboards** | Full Linux workspace; Agent can add SQL DB and viz artifacts. [Database docs](https://docs.replit.com/cloud-services/storage-and-databases/replit-database) Streamlit is feasible but not singled out in official docs—treat as generic Python app. |
| **Secrets** | AES-256 at rest; dev vs **deployment** secrets separated; env vars in code. [Secrets](https://docs.replit.com/core-concepts/project-editor/app-setup/secrets) |
| **DB** | Managed SQL per app; dev + production DBs; 20GB dev free (50GB Pro). [Database](https://docs.replit.com/cloud-services/storage-and-databases/replit-database) |
| **Data residency** | Privacy policy: hosted **primarily in the United States**; cross-border transfer disclosed. [Privacy Policy](https://replit.com/privacy-policy) **Not suitable** for sensitive client climate datasets without legal review. |
| **Production** | Replit publish is **SaaS egress**; CTH rule: **GitHub SoT + OVH VPS** for long-running services. Use Replit only for **throwaway prototypes**; production Streamlit/simulations on Docker/Caddy on VPS. |

---

## 5. Risks

| Risk | Notes |
|------|--------|
| **Cost blowups** | Effort-based Agent + autoscale after credits; confirm-before-paid helps but workshops need spend caps. [Pricing](https://docs.replit.com/help/pricing-and-plans) |
| **Lock-in** | Hosted DB, deployments, and Agent history live on Replit; mitigate via **Git mirror on every milestone**. [Version control](https://docs.replit.com/learn/projects-and-artifacts/version-control) |
| **IP** | ToS: users **retain rights** to submitted content; grant Replit license to operate service. Pro: optional **opt-out** of model training on Customer Content. [ToS](https://replit.com/terms-of-service), [Pro Agreement](https://replit.com/pro-agreement) |
| **Privacy** | US hosting; prompts/code processed for service improvement unless opted out (Pro). Client PII in prompts is a **no-go** without DPA. [Privacy Policy](https://replit.com/privacy-policy) |
| **Outages / churn** | Education product **already retired once**; commercial Teams sunset in 2026. [Bucknell KB](https://bucknell.teamdynamix.com/TDClient/40/IT/KB/Article/529/Replit-FAQ) |
| **GitHub export** | Supported via Git pane/push; CI/CD on GitHub still required for VPS deploy. |

---

## 6. Alternatives (short)

| Tool | Best for CTH | Free / low-cost | GitHub / self-host |
|------|----------------|-----------------|-------------------|
| **Lovable** | Prompt → React MVP; Git sync on free tier | 5 credits/day cap [Lovable pricing via tracker](https://aibuildersuse.com/prices) (vendor: lovable.dev) | Git sync; hosted cloud |
| **Bolt.new** | Full-stack from chat + hosting | 1M tokens/mo [bolt.new/pricing](https://bolt.new/pricing) | Export workflows; bolt.host |
| **v0** | UI → Next.js; Vercel deploy | Free tier 7 msgs/day [v0.dev/pricing](https://v0.dev/pricing) | GitHub sync |
| **GitHub Codespaces** | Real dev env, Git-native | 120 compute-hrs/mo Free [GitHub docs](https://docs.github.com/en/billing/managing-billing-for-github-codespaces/about-billing-for-github-codespaces) | Repo is SoT; no prod host |
| **Cursor** | Staff/founders with repo literacy | Limited free; Plus $8/mo [aibuildersuse.com/prices](https://aibuildersuse.com/prices) | Local + Git; matches CTH plugin skills |
| **code-server / VPS** | Datalab, zero SaaS rent | OSS MIT [code-server](https://github.com/coder/code-server) | Full control on OVH |

---

## 7. Recommendation (needs Gideon GO)

| Option | Tradeoffs |
|--------|-----------|
| **A — Pilot (preferred)** | One **Ideation** cohort on **free tier + GitHub export**; CTH pays **$0–20** unless Agent overages. Low cost; uneven founder experience; no prod deploy. |
| **B — Partner ask** | Request **Education** or **hackathon credits** via [partners](https://replit.com/partners) / edu application. Possible $25K only via startup fund path—not CTH core. |
| **C — Do not adopt platform-wide** | Standardize **GitHub + Codespaces or Cursor + VPS**; Replit optional for individuals. Best SoT alignment; higher mentor load. |

**Next steps (GO-gated):**  
1. Pick pilot cohort (Q1 Ideation).  
2. Draft facilitator guide: Free Mode only, no real client data, GitHub export checklist.  
3. Decide partner outreach (Option B) vs skip.  
4. Datalab: document “prototype on Replit → PR to GitHub → Docker on VPS” in one internal runbook (separate ticket).

### Draft outreach (do not send)

> **Subject:** Education / innovation partnership — CleantechHUB (Bogotá)  
>  
> Hi Replit Education / Partnerships team,  
>  
> CleantechHUB Foundation runs entrepreneur programmes (Ideation through Growth) and ClimateLaunchpad Colombia. We train founders who need to ship credible MVPs quickly without a dev team.  
>  
> We are evaluating Replit for facilitator-led workshops with mandatory GitHub export and self-hosted production elsewhere. Could you share whether verified nonprofit / university partners in Colombia qualify for educator access, student credits, or hackathon/event credits? We would commit to publishing curriculum artifacts and cohort outcomes if helpful.  
>  
> Happy to jump on a short call.  
>  
> [Name], CleantechHUB Foundation — programs.cleantechhub.net

---

## Source index (all accessed 2026-12-07)

Primary: [docs.replit.com](https://docs.replit.com), [replit.com/pricing](https://replit.com/pricing), [replit.com/startups](https://replit.com/startups), [replit.com/edu](https://replit.com/edu), [replit.com/partners](https://replit.com/partners), [replit.com/terms-of-service](https://replit.com/terms-of-service), [replit.com/privacy-policy](https://replit.com/privacy-policy), [GitHub Codespaces billing](https://docs.github.com/en/billing/managing-billing-for-github-codespaces/about-billing-for-github-codespaces), [v0 pricing](https://v0.dev/pricing), [Bolt pricing](https://bolt.new/pricing).

Secondary (education deprecation): [Bucknell Replit FAQ](https://bucknell.teamdynamix.com/TDClient/40/IT/KB/Article/529/Replit-FAQ).

Third-party price compendium (cross-check only): [aibuildersuse.com/prices](https://aibuildersuse.com/prices).