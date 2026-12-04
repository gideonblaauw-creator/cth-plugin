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

## 6. Recommended phasing (opinion for Infra discussion)

1. **Phase A — infer-only, low risk:** Point VPS **voice STT** and **embedding** jobs at Halo (Whisper + `bge-small` / `nomic-embed-text` class models) while keeping summarization on cloud until quality is signed off.
2. **Phase B — batch LLM:** Inbox **classification** and Cognee **ingestion** via local **Qwen3-30B-A3B** or **gpt-oss-20b** MXFP4 (fits 128 GB comfortably; more headroom on 192 GB).
3. **Phase C — selective experimentation:** Overnight **local** draft generation for internal notes only; **never** wire local endpoints to send/post paths.
4. **Do not phase:** Blender farm (CPU-bound by policy), primary n8n, Cloud Hands lane, or secrets activation.

---

## 7. UNCONFIRMED items (track before purchase)

See `workloads.csv` column `confidence_notes` and this list:

- **Gorgon 495** independent `llama-bench` vs 395 (only vendor/retail narrative today).
- **Exact** BIOS “160 GB VRAM” behavior on 495 under Linux vs AMD footnote GRHP-01.
- **NPU** uptake on Linux for Whisper/LLM (most cited benchmarks are **GPU ROCm**, not XDNA).
- **OEM** mini-PC pricing for 490/485 (only flagship 495 and 395 dev kits have cited US retail).
- **Power draw under 24/7** inference + thermal throttling in compact 5.9″ chassis (UNCONFIRMED for sustained loads).
- **Electricity cost vs cloud API** (no cited comparison).

---

*Research memo — Awaiting Gideon's approval before any Infra ticket or spend.*