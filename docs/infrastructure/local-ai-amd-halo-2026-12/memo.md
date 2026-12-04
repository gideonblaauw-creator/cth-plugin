# Local AI on AMD Gorgon Halo — CTH infrastructure memo

**Audience:** Gideon (Infra owner)  
**Date:** December 2026  
**Scope:** Research only — no purchase, deploy, or credential changes implied.  
**Sources:** Public AMD pages, ROCm docs, and cited community benchmarks (Strix Halo proxy where Gorgon data is thin).

---

## 1. What “Gorgon Halo” is

**Gorgon Halo** is AMD’s marketing/codename for the **Ryzen AI Max PRO 400 Series** APUs — described by AMD as a next step on the same “Halo” developer-platform line that launched with **Strix Halo** (`Ryzen AI Max+ 395`). Press and leak coverage treat Gorgon Halo as a **Strix Halo refresh**: same **Zen 5** CPU class and **RDNA 3.5** integrated graphics family, with **more unified memory** and slightly updated GPU SKUs (`Radeon 8065S` on the flagship vs `8060S` on Strix Halo).

| Item | Gorgon Halo (flagship **Ryzen AI Max+ PRO 495**) | Strix Halo proxy (**Ryzen AI Max+ 395**) when Gorgon-specific data missing |
| --- | --- | --- |
| Former codename | Gorgon Halo ([AMD product page](https://www.amd.com/en/products/processors/laptop/ryzen-pro/ai-max-pro-400-series/amd-ryzen-ai-max-plus-pro-495.html)) | Strix Halo ([AMD 395 page](https://www.amd.com/en/products/processors/laptop/ryzen/ai-300-series/amd-ryzen-ai-max-plus-395.html)) |
| CPU | Up to **16C / 32T**, Zen 5; 495 up to **5.2 GHz** boost ([AMD PRO 400 blog table](https://www.amd.com/en/blogs/2026/amd-powers-next-generation-agent-computers-with-new-ryzen-ai-hal.html)) | 16C / 32T, up to **5.1 GHz** |
| GPU | **Radeon 8065S**, **40 CUs**, up to **3.0 GHz** iGPU ([495 product page](https://www.amd.com/en/products/processors/laptop/ryzen-pro/ai-max-pro-400-series/amd-ryzen-ai-max-plus-pro-495.html)) | **Radeon 8060S**, 40 CUs, up to **2.9 GHz** |
| NPU | **Up to 55 TOPS** (XDNA 2) on 495; 490/485 **50 TOPS** ([AMD blog](https://www.amd.com/en/blogs/2026/meet-the-next-amd-ryzen-ai-halo.html)) | Up to **50 TOPS** NPU |
| Unified memory | Up to **192 GB** LPDDR5x; AMD claims up to **160 GB** can be treated as GPU-accessible ([AMD blog GRHP-01](https://www.amd.com/en/blogs/2026/meet-the-next-amd-ryzen-ai-halo.html)) | Up to **128 GB** LPDDR5x-8000 |
| Memory bandwidth | **273 GB/s** on 495 developer platform spec ([495 Halo dev platform](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-pro-495.html)) | **256 GB/s** ([395 Halo dev platform](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html)) |
| FP16 GPU AI (vendor) | Up to **61 TFLOPS** (495) | Up to **60 TFLOPS** (395) |
| Linux / ROCm | **gfx1151**; listed in ROCm **10.2** matrix as Gorgon Halo ([ROCm compatibility](https://rocm.docs.amd.com/en/latest/compatibility/compatibility-matrix.html)); **ROCm 7.14+** adds explicit PRO 400 support ([VideoCardz summary of AMD release](https://videocardz.com/newz/amd-rocm-7-14-adds-gorgon-halo-support-before-ryzen-ai-max-pro-400-systems-launch)) | **gfx1151** in ROCm **7.2.1** ([Ryzen matrix](https://rocm.docs.amd.com/projects/radeon-ryzen/en/latest/docs/compatibility/compatibilityryz/native_linux/native_linux_compatibility.html)) |
| Kernel note | Same RDNA3.5 unified-memory rules as Strix; needs **6.18.4+** (or distro backports) for stable prebuilt ROCm ([RDNA3.5 optimization doc](https://rocm.docs.amd.com/en/latest/reference/system-optimization/rdna3-5.html)) | [Strix Halo optimization](https://rocm.docs.amd.com/en/docs-7.2.0/how-to/system-optimization/strixhalo.html) — GTT vs firmware “VRAM” is **mapped**, not a discrete pool |
| Ryzen AI software | AMD positions Halo for **PyTorch, vLLM, llama.cpp, Ollama, ComfyUI, LM Studio** with ROCm ([AMD agent-computers blog](https://www.amd.com/en/blogs/2026/amd-powers-next-generation-agent-computers-with-new-ryzen-ai-hal.html)) | Same stack on 395 developer kit |
| Launch / availability | PRO 400 systems **Q3 2026** from OEMs; **next Halo dev platform** with 495 announced Oct 2026 ([Meet the next Halo](https://www.amd.com/en/blogs/2026/meet-the-next-amd-ryzen-ai-halo.html)) | 395 Halo dev kit pre-orders from **June 2026** ([Micro Center preorder article](https://www.microcenter.com/site/mc-news/article/amd-ryzen-ai-halo-preorder.aspx)) |
| Typical mini-PC price (cited retail) | **$7,299.99** — 495 Linux Halo dev platform at Micro Center ([Micro Center Gorgon launch article](https://www.microcenter.com/site/mc-news/article/amd-ryzen-ai-halo-gorgon-launch-benchmarks.aspx)) | **$3,999.99** — 395 Halo dev kit ([Micro Center](https://www.microcenter.com/product/711962/amd-ryzen-ai-halo-developer-platform-windows-11-pro), [HotHardware](https://hothardware.com/news/amd-ryzen-ai-halo-dev-kits-hit-retail-128gb-ram-3999-price-tag)) |

**Takeaway for Infra:** Gorgon Halo is primarily a **memory-capacity upgrade path** (192 GB / 160 GB GPU map) on the same **gfx1151** ROCm line as Strix Halo. Expect **similar tokens-per-second** to Strix for the same model and quant until independent **495** `llama-bench` tables appear.

---

## 2. CTH workload inventory (context from this repo)

CleantechHUB runs **long-lived services on one Debian VPS** (Docker: reverse proxy, wiki, database, vector store for one client RAG, etc.) per `CLAUDE.md` / `PROTOCOLS.md`. **AI today** mixes:

- **VPS CPU:** automation (n8n), crawlers/scrapers, headless **Blender** (`blender -b`, EEVEE on CPU), **faster-whisper** STT for voice notes, Cognee/graph ingestion with “zero spend” models, Chroma for one RAG analog, OCR/PDF pipelines via Cloud Hands.
- **Cloud LLM APIs + Cursor Cloud Hands:** inbox classification, summarization, night-lane **maker/checker** coding agents on **Composer 2.5** (`docs/hands-model-routing.md`); coordination bots stay separate from Hands execution.
- **Not AI:** SMTP address verification, TLS/health checks (Doctor_Bot), public web properties, credential fetch from **Infisical** (names only in repo).

This memo rates **what could move inference/embeddings/STT** to a **Tailscale-reachable local box**; it does **not** propose moving MariaDB, BookStack, Caddy, or n8n itself unless separately justified.

---

## 3. Benchmarks (cited only — all Strix Halo / gfx1151 unless noted)

No public **Gorgon 495**-specific `llama-bench` suite was found; numbers below are **Strix Halo (395) proxies**.

| Model / setup | Metric | Value | Source |
| --- | --- | --- | --- |
| Qwen3-4B Q4_K_XL | pp512 / tg128 | 1388 / **69.7** tok/s | [halo-llamacpp](https://github.com/bkpaine1/halo-llamacpp) (ROCm 7.2.4, 128 GB) |
| Qwen3-30B-A3B-Instruct Q4_K_M | pp512 / tg128 | 843 / **73.7** tok/s | Same |
| Llama-2-7B Q4_0 | pp512 / tg128 (HIP) | 349 / **48.7** tok/s | [llm-tracker Strix Halo](https://llm-tracker.info/AMD-Strix-Halo-%28Ryzen-AI-Max%2B-395%29-GPU-Performance) |
| Qwen3-Coder-30B-A3B Q4_K_S | pp512 / tg128 | ROCm 1345 / **73.7** vs Vulkan 1115 / **97.7** | [Soot/Silicon Vulkan vs ROCm](https://www.soothill.io/blog/2026/08/03/llamacpp-vulkan-vs-rocm-strix-halo/) |
| Qwen3-30B-A3B Q4_K_XL | pp512 / tg128 (ROCm + hipBLASLt) | ~650 / **64** tok/s | [Strix Halo wiki](https://strixhalo.wiki/AI/llamacpp-performance/) |
| Whisper / faster-whisper on Halo | real-time factor | **no cited benchmark** | — |
| Gorgon 495 vs 395 inference uplift | tok/s | **UNCONFIRMED** (Micro Center article claims “solid” gains but no tables in public HTML) | [Micro Center Gorgon benchmarks article](https://www.microcenter.com/site/mc-news/article/amd-ryzen-ai-halo-gorgon-launch-benchmarks.aspx) |

**Rough capacity planning (AMD marketing, not independent):** 495 — **300B+ params at 4-bit** with 160 GB GPU map ([GRHP-01](https://www.amd.com/en/blogs/2026/meet-the-next-amd-ryzen-ai-halo.html)); 395 — **200B** class at 128 GB ([AMD Halo landing](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo.html)).

---

## 4. Placement pattern: Tailscale node beside the VPS

Recommended pattern (aligned with `PROTOCOLS.md` secrets and HITL rules):

1. **Hardware:** Gorgon-class **Ryzen AI Halo** mini PC at a trusted site (office/home), **Debian or Ubuntu LTS** with kernel/ROCm combo from AMD matrix, **no public inbound ports**.
2. **Network:** **Tailscale** only; VPS (and approved agents) call `http://100.x.x.x:PORT/v1` OpenAI-compatible API (Ollama, llama.cpp server, vLLM, or LiteLLM gateway).
3. **Secrets:** API keys for *outbound* SaaS stay in **Infisical** on VPS; local inference endpoint uses **tailnet ACL + mTLS or static bearer** rotated via Infisical — never committed to this public repo.
4. **Uptime:** Treat the box as **best-effort compute**, not tier-1 HA. VPS keeps running CPU fallbacks (whisper on CPU, cloud LLM). Queue or degrade gracefully when the node is offline.
5. **Backups:** Model weights and `models/` cache are reproducible; backup **custom fine-tunes, eval sets, and gateway config** to VPS Archive policy — not necessarily the multi‑hundred‑GB weight files.
6. **HITL:** **Unchanged.** Local models must **not** receive Gmail send, n8n activate, social post, or payment tools. They serve **infer-only** steps (classify, summarize, embed, transcribe) called by existing workflows that still stop at Gideon GO for external effects (`PROTOCOLS.md`, harness Hands rules).

---

## 5. What should stay on cloud (and why)

| Stay cloud | Reason |
| --- | --- |
| **Cursor Cloud Hands** (repo edits, decks, multi-step coding) | Needs Cursor harness, frontier models, and PR workflow; local 30–70B models are far below Composer-class agentic coding on complex repos. |
| **Coordination / desk bots** (Grok Bot policy) | Token lock: coordination only; not a Halo workload. |
| **Public properties & TLS edge** | Must stay on VPS with stable IP and existing Caddy stack. |
| **Primary databases & n8n execution** | Single SoT VPS; moving DBs to a desktop box worsens backup/DR without gain. |
| **High-stakes client-facing copy** | Quality and accountability; optional local *draft* only with cloud/checker review. |

**Cost (cited hardware only):** Strix Halo dev kit **~$4k** vs Gorgon 495 Halo **~$7.3k** at Micro Center (links above). Cloud API savings depend on volume — **not quantified here** (no cited CTH spend). Break-even is a separate finance exercise.

---

## 6. Recommended phasing — hybrid first (opinion for Infra discussion)

1. **Phase 0 — hybrid (default):** Keep **hosted desk/orchestrator** and **Cursor Cloud Hands**; add one Halo node for **STT, embeddings, and batch classify** (Section 4). Lowest risk, preserves HITL and PR workflow.
2. **Phase A — infer-only on Halo:** Voice **faster-whisper**, **Cognee** embed API, optional inbox labels via **Qwen3-30B-A3B**; summarization still cloud until signed off.
3. **Phase B — partial local coding experiments:** **OpenCode** on a Halo or spare box against OSS repos only; **no** production merge path without Composer-class checker (Section 8.3).
4. **Phase C — internal drafts:** Overnight local generation for notes; **never** wire local endpoints to send/post/pay tools.
5. **Do not phase without a full-local program:** Primary **n8n**, **MariaDB/BookStack**, Caddy edge, fleet **94-bot** orchestration replacement, or secrets activation.

**Rough cost ranges (ESTIMATE — cited list prices only, no cloud spend modeled):**

| Phase | Hardware (cited retail where available) | Notes |
| --- | --- | --- |
| Hybrid Phase 0–A | **$3,999.99** (395 Halo) or **$7,299.99** (495 Halo) | [Micro Center](https://www.microcenter.com/site/mc-news/article/amd-ryzen-ai-halo-gorgon-launch-benchmarks.aspx) |
| Full-local coding farm (Section 8.2) | **~$14,600–$22,000** ESTIMATE = 2×495 Halos **or** 1×495 + 1× dual-GPU server | Server GPU: **UNCONFIRMED** retail; Halo prices cited above |
| UPS + networking | **$200–$800** ESTIMATE | No cited CTH quote — generic retail band |

---

## 7. Full local: running all agents on local AI

This section answers: *what would it take to replace the hosted assistant fleet and Cloud Hands with local inference?* Same rules: **no client names**, cited numbers only, everything else marked **ESTIMATE** or **UNCONFIRMED**.

### 7.1 What cannot run locally today (dependencies)

| Cloud dependency | What it does in CTH (repo context) | Open-source stand-ins | What you lose |
| --- | --- | --- | --- |
| **Hosted assistant orchestrator + desk layer** — SaaS bot platform with routines, connectors, and per-bot memory (`PROTOCOLS.md`: Orchestrator, 94 bots, tiers, WorkOrders) | Routes Gideon-facing desks/workbenches, enforces token-share targets, hosts Grok-tier coordination bots, stores bot profiles and routines | **n8n** on the existing VPS for schedules and webhooks (already in fleet); **LangGraph** + **LangSmith** (self-hosted) or **LibreChat** for multi-user chat UI; **LiteLLM** or **OpenRouter-compatible gateway** pointing at local vLLM/Ollama; **Postgres** + **Cognee** / **Chroma** / **Mem0** for memory graphs (`FLEET_REGISTRY` / Vault workbench pattern); **local MCP servers** (Gmail, Slack, Drive connectors per `CONNECTORS.md` — each needs OAuth care) | Managed fleet registry, per-bot budget caps, clone-and-reset automation, vendor connector maintenance, and the current **≤33% Grok / ≥67% Hands** spend governance without rebuilding observability |
| **Cursor Cloud Hands** (`composer-2.5`, PR workflow, sandboxes) | Tier 4 execution: multi-file repos, decks, scrapers, HTML/PDF, checker jobs (`PROTOCOLS.md` §1) | **OpenCode** OSS path (`skills/harness/SKILL.md`: `opencode-go/kimi-k2.7-code` when Gideon specifies OSS); **SWE-agent** / **mini-SWE-agent** harness; **Aider** or **opencode** CLI with local **Qwen3-Coder-30B-A3B** or **Kimi K2** weights **if** they fit hardware; git push from self-hosted runner | **Cursor** merge UI, Cloud Agent sandboxes, integrated PR + CI subscriptions, **Composer 2.5** quality (Section 7.3), and harness-enforced **draft-PR-only** lane unless you rebuild it on GitHub Actions |

**Critical fit note:** **Kimi K2** (~1T total / 32B active per [Kimi blog](https://www.kimi.ai/blog/kimi-k2)) and **Qwen3-Coder-480B-A35B** do **not** load on a single Halo box for inference. Full-local coding at frontier-open quality likely requires **multi-GPU servers** or accepting **30B-class** coders on Halo ([AMD 495 claims 300B+ at 4-bit](https://www.amd.com/en/blogs/2026/meet-the-next-amd-ryzen-ai-halo.html) — marketing, not Hands-quality proof).

### 7.2 Hardware sizing — ~60 coding-agent jobs/day

**Workload definition (from Gideon ask + repo):**

- **60** Cloud-Hands-style jobs per day (**ESTIMATE** workload; harness Token budget protocol cites **40** jobs/day max in `docs/hands-model-routing.md` rule 7 — treat 60 as stress case).
- **~60 steps** per job (step cap in `docs/hands-model-routing.md` rule 6).
- **Long context** assumed (full repo files under 200 KB read budget per job).

**Token arithmetic (ESTIMATE — no cited CTH telemetry):**

| Variable | Value | Source |
| --- | --- | --- |
| Steps per job | 60 | `docs/hands-model-routing.md` |
| Jobs per day | 60 | Gideon stress assumption |
| Generated tokens per step | 2,000 | **ESTIMATE** (planning only) |
| Prefill tokens per step | 8,000 | **ESTIMATE** (planning only) |

**Daily totals (ESTIMATE):**

- Generated: `60 × 60 × 2,000` = **7.2M tokens/day**
- Prefill: `60 × 60 × 8,000` = **28.8M tokens/day**

**Single-model inference time (cited tok/s, Strix Halo proxy):**

Model: **Qwen3-30B-A3B-Instruct Q4_K_M** at **73.7 tok/s** generation ([halo-llamacpp](https://github.com/bkpaine1/halo-llamacpp)).

- Gen wall time (serial): `7,200,000 ÷ 73.7 ≈ 97,693 s` ≈ **27.1 hours/day** (exceeds one 24 h box).
- Prefill at **843 tok/s** (same source, pp512 proxy): `28,800,000 ÷ 843 ≈ 34,162 s` ≈ **9.5 hours/day**.

**Combined serial lower bound (ESTIMATE):** ≈ **36.6 h/day** on one Halo if one job used the GPU at a time → need **at least 2** Halo-class nodes for gen alone (`⌈27.1 / 24⌉ = 2`), **3** for headroom + routines (**ESTIMATE** concurrency factor — **UNCONFIRMED**).

**Add desk routines (ESTIMATE):** Fleet **94** logical bots (`PROTOCOLS.md`) do not equal 94 concurrent LLMs; most coordination is lightweight. Budget **one** shared **Qwen3-4B** on Halo for routing/classify at **69.7 tok/s** ([halo-llamacpp](https://github.com/bkpaine1/halo-llamacpp)) — routine token load **UNCONFIRMED** without production metrics.

**Halo vs GPU server (same 7.2M gen tokens/day, cited throughput only):**

| Platform | Cited decode throughput | Serial gen hours for 7.2M tokens | Boxes / GPUs (⌈hours/24⌉) |
| --- | --- | --- | --- |
| **Strix/Gorgon Halo** — Qwen3-30B-A3B Q4 | **73.7 tok/s** | **27.1 h** | **2** Halo (ESTIMATE) |
| **A100 80GB** — Llama 3.3 70B Q4_K_M via vLLM, batch 1, 128-out | **134 tok/s** p50 ([Markaicode single-node benchmark](https://markaicode.com/benchmarks/vllm-llama-33-a100-80gb-latency-benchmark/)) | `7,200,000 ÷ 134 ≈ 53,731 s` ≈ **14.9 h** | **1** GPU (**ESTIMATE** — different model family; agentic quality gap Section 7.3) |
| **4× A100 40GB** — Llama 3.1 70B 8-bit, short outputs | **14.59 output tok/s** ([vLLM GitHub discussion #10678](https://github.com/vllm-project/vllm/discussions/10678)) | `7,200,000 ÷ 14.59 ≈ 493,489 s` ≈ **137 h** | **6+** GPUs — poor fit for this token math |

**Memory fit (cited / vendor):**

- **Qwen3-30B-A3B** Q4 ~**17.3 GiB** ([halo-llamacpp table](https://github.com/bkpaine1/halo-llamacpp)) → fits **128 GB** Strix with KV for long context; **192 GB** Gorgon adds room for **second model** or larger KV (**ESTIMATE**).
- **Qwen3-Coder-480B** / **Kimi K2** full weights → **not** single-Halo (**UNCONFIRMED** partial offload strategies).

**Rough capital (ESTIMATE, sources as noted):**

- **2× Gorgon 495 Halo:** `2 × $7,299.99` = **$14,599.98** ([Micro Center](https://www.microcenter.com/site/mc-news/article/amd-ryzen-ai-halo-gorgon-launch-benchmarks.aspx)).
- **1× Gorgon 495 + 1× A100 80GB server:** **$7,299.99** + **UNCONFIRMED** server price (cloud A100 hourly not used — would be Opex, not cited here).

### 7.3 Model quality gaps (cited evals)

Harness today launches **Composer 2.5** for Hands (`PROTOCOLS.md` §2.8). Open models on Halo are closer to **Qwen3-Coder-30B-A3B** or **gpt-oss-20b** class.

**SWE-bench Verified** (% resolved — compare harness/agent columns before trusting a number):

| Model | Score | Agent / harness | Source |
| --- | --- | --- | --- |
| Composer 2.5 | **79.6%** | Cursor CLI | [Vals AI leaderboard](https://www.vals.ai/benchmarks/swebench) |
| Claude Sonnet 4 | **64.9%** | mini-SWE-agent | [SWE-bench](https://www.swebench.com/) / [Benchmark Registry](https://benchmarkregistry.org/benchmarks/swe-bench/verified-mini-swe-agent) |
| Kimi K2 Instruct | **65.8%** | Agentic single attempt (vendor table) | [Kimi blog](https://www.kimi.ai/blog/kimi-k2) |
| Kimi K2-Instruct-0905 | **69.2%** | Moonshot in-house harness | [Hugging Face model card](https://huggingface.co/moonshotai/Kimi-K2-Instruct-0905) |
| Qwen3-Coder-480B-A35B | **69.6%** | OpenHands | [SWE-bench](https://www.swebench.com/) |
| Qwen3-Coder-30B-A3B | **51.6%–60.4%** | OpenHands / EntroPO + R2E | [SWE-bench](https://www.swebench.com/) |

**Gap (ESTIMATE interpretation):** Replacing Composer with **30B-A3B** on Halo is roughly **~20–28 percentage points** lower on SWE-bench Verified under listed harnesses — expect more failed Hands jobs, shorter tickets, or more checker rework (**UNCONFIRMED** on CTH repos).

**Terminal-Bench** (Kimi card, cited):

| Model | ACC | Source |
| --- | --- | --- |
| Kimi K2-Instruct-0905 | **44.5%** | [HF Kimi K2-0905 card](https://huggingface.co/moonshotai/Kimi-K2-Instruct-0905) |
| Composer 2.5 | **76.0%** | [BenchmarkList](https://benchmarklist.com/models/cursor-composer-2.5/) |
| Qwen3-Coder-480B | **37.5%** | Kimi card (asterisk: vendor cross-cite) |

**BFCL v4** (holistic tool use, overall accuracy):

| Model | Score | Source |
| --- | --- | --- |
| GPT-4.1 (FC) | **54.0%** | [aimap BFCL leaderboard](https://aimap.page/en/benchmarks/bfcl/) |
| Qwen3-235B-A22B | **52.1%** | Same |
| Qwen3-30B-A3B-Instruct | **41.4%** | Same |
| Qwen3-8B | **42.6%** | Same |

**τ-bench** (tool + policy following; pass@1):

| Domain | GPT-4o (ICLR paper) | GPT-OSS-120B high | Qwen3-Next-80B-A3B | Source |
| --- | --- | --- | --- | --- |
| Retail | **61.2%** | **67.8%** | **69.6%** | [τ-bench paper](https://proceedings.iclr.cc/paper_files/paper/2025/file/1b126cc38b8638e07bef37e7b2bb72bf-Paper-Conference.pdf); [Open LLM Radar retail](https://open-llm-radar.com/benchmarks/tau-bench-retail) |
| Airline | **35.2%** | **49.2%** | **49.0%** | [Paper](https://proceedings.iclr.cc/paper_files/paper/2025/file/1b126cc38b8638e07bef37e7b2bb72bf-Paper-Conference.pdf); [Open LLM Radar airline](https://open-llm-radar.com/benchmarks/tau-bench-airline) |

**Long context (RULER 128K, non-thinking):**

| Model | 128K score | Source |
| --- | --- | --- |
| Qwen3-30B-A3B | **79.2%** | [Qwen3 technical report](https://arxiv.org/html/arXiv:2505.09388) |
| Qwen3-235B-A22B | **90.6%** | Same |

**UNCONFIRMED for CTH:** Composer 2.5 on BFCL, τ-bench, or RULER (no public rows found). Real Hands threads may exceed 128K **cumulative** context across steps — RULER does not measure multi-step agent trajectories.

### 7.4 Full-local ops (Tailscale, backups, power, security, HITL)

| Area | Full-local pattern |
| --- | --- |
| **Placement** | **2–3** Halo nodes (Section 7.2) + **existing VPS** for n8n, DB, Caddy, Infisical cache; Halos are **Tailscale** peers; **no public inference ports** |
| **Backups** | VPS unchanged; Halos: config + small datasets to Archive; **re-download** GGUF weights (**ESTIMATE** — weight backup optional) |
| **Power / UPS** | **120W** cTDP class per AMD Halo spec ([395 platform](https://www.amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html)); **2–3** boxes ≈ **240–360W** **ESTIMATE** sustained — **UNCONFIRMED** under load; **UPS** for clean shutdown (**ESTIMATE** $200–$800) |
| **Uptime** | Home/office power + ISP < VPS SLA; queue Hands jobs when Halos offline; Doctor_Bot alerts |
| **Security** | Tailscale ACLs; local inference bearer from Infisical; **no** training on client mail; secrets never in git |
| **HITL** | **Unchanged:** Gideon GO for merge, deploy, send, post, pay, n8n activate, credential rotation (`PROTOCOLS.md` §2.4). Local agents get **read/classify/transcribe/embed** only unless a **separate checker** job passes |

### 7.5 Full-local phased path (hybrid default)

| Stage | Scope | Cost band (ESTIMATE) |
| --- | --- | --- |
| **H0 Hybrid** | Halo for STT + embeddings; cloud Hands + hosted desks | **$4k–$7.3k** one-time ([Micro Center](https://www.microcenter.com/site/mc-news/article/amd-ryzen-ai-halo-gorgon-launch-benchmarks.aspx)) |
| **H1 Partial local LLM** | Inbox/Cognee on **30B-A3B** API; desks still SaaS | Same box |
| **H2 OpenCode pilot** | OSS coding on non-prod repos; Kimi/Qwen coder **if** weights fit | +**$0** software; ops time **UNCONFIRMED** |
| **H3 Second Halo** | Meet **~60×60** token stress (Section 7.2) | +**$4k–$7.3k** |
| **H4 Replace hosted fleet** | Rebuild orchestration (LangGraph + n8n + MCP); **loses** vendor fleet features (7.1) | Engineering cost **UNCONFIRMED** |
| **H5 Full Hands replacement** | Only if SWE-bench parity acceptable on chosen local harness | GPU server **UNCONFIRMED** $ |

**Recommendation:** Stop at **H0–H2** unless Gideon accepts **quality regression** (7.3) and **ops burden** (7.4). Full **H4–H5** is a product rewrite, not a hardware purchase.

---

## 8. UNCONFIRMED items (track before purchase)

See `workloads.csv` column `confidence_notes` and this list:

- **Gorgon 495** independent `llama-bench` vs 395 (only vendor/retail narrative today).
- **Exact** BIOS “160 GB VRAM” behavior on 495 under Linux vs AMD footnote GRHP-01.
- **NPU** uptake on Linux for Whisper/LLM (most cited benchmarks are **GPU ROCm**, not XDNA).
- **OEM** mini-PC pricing for 490/485 (only flagship 495 and 395 dev kits have cited US retail).
- **Power draw under 24/7** inference + thermal throttling in compact 5.9″ chassis (UNCONFIRMED for sustained loads).
- **Electricity cost vs cloud API** (no cited comparison).
- **Per-Hands-job token counts** (Section 7.2 uses planning ESTIMATEs only).
- **Concurrent Hands jobs** at night-lane peak (**UNCONFIRMED**).
- **Composer 2.5** on open benchmarks beyond SWE-bench / Terminal-Bench aggregators.
- **Gorgon 495** `llama-bench` vs 395 for coder models.
- **Retail price** of A100 80GB inference servers (Section 7.2 comparison).
- **Full-local fleet** rebuilt observability matching `FLEET_REGISTRY.yaml` enforcement.

---

*Research memo — Awaiting Gideon's approval before any Infra ticket or spend.*